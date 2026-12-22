// POST /api/chat: Steady's chat server (a Vercel Function on the Node.js runtime).
//
// The browser sends the conversation and a few checked fields; this function
// builds the instructions itself (lib/prompt.js), calls the Claude API with your
// ANTHROPIC_API_KEY, and streams back only the reply text as server-sent events:
//   data: {"d":"text"}            a piece of the reply
//   data: {"done":true}           the reply is complete
//   data: {"error":"code"}        something went wrong (see ERR in the page)
// Nothing the person writes is stored or logged here.

import Anthropic from '@anthropic-ai/sdk';
import CONTENT from '../lib/content.js';
import { staticPrompt, contextPrompt, chatMessages, thoughtSystem, thoughtEntries } from '../lib/prompt.js';
import { LIMITS, InputError, parseChat, parseThought, localTime } from '../lib/validate.js';
import { visitorKey, memoryLimited, siteLimited, firewallLimited } from '../lib/limits.js';
import { chatBlocked } from '../lib/regions.js';

const EFFORTS = new Set(['low', 'medium', 'high', 'xhigh', 'max']);
// Models with server-side refusal fallback. On a model without it, "default"
// just runs that model alone, so this list only needs to leave out Haiku.
const FALLBACK_MODELS = /^claude-(opus-5(-[5-9])?|sonnet-5-[5-9]|fable-5(-\d)?|mythos-5(-\d)?)$/;
// Give up and say "busy" before the platform stops the function (vercel.json maxDuration).
const DEADLINE_MS = 150 * 1000;
const posInt = (v, fallback) => (/^\d+$/.test(String(v ?? '')) ? Number(v) : fallback);

const json = (obj, status, headers = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });

function clientIp(request) {
  // Vercel overwrites x-forwarded-for with the real client address.
  const xff = request.headers.get('x-forwarded-for');
  return (xff && xff.split(',')[0].trim()) || request.headers.get('x-real-ip') || 'unknown';
}

const toOrigin = (s) => { try { return new URL(s).origin; } catch { return null; } };

function originAllowed(request, allowed) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const o = toOrigin(origin);
  if (!o || o === 'null') return false;
  if (allowed.length) return allowed.includes(o);
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  return !!host && new URL(o).host === host.toLowerCase();
}

function errorCode(e) {
  if (e instanceof Anthropic.APIUserAbortError) return 'cancelled';
  if (e instanceof Anthropic.RateLimitError) return 'busy';
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return 'unavailable';
  if (e instanceof Anthropic.BadRequestError) return 'unavailable';
  if (e instanceof Anthropic.APIConnectionError) return 'busy';
  // An error sent mid-stream (for example overloaded) has no HTTP status.
  if (e instanceof Anthropic.APIError && e.status === undefined && ['overloaded_error', 'api_error', 'rate_limit_error'].includes(e.type)) return 'busy';
  if (e instanceof Anthropic.APIError) return e.status >= 500 ? 'busy' : 'unavailable';
  return 'unavailable';
}

export function createHandler({ getClient, content = CONTENT, env = process.env, now = () => new Date(), log = console, deadlineMs = DEADLINE_MS } = {}) {
  const countryIds = content.countries.map((c) => c.id);
  // The long, unchanging instructions are cached for an hour, so repeat
  // requests pay about a twentieth of the normal input price for them.
  const system = [{ type: 'text', text: staticPrompt(content), cache_control: { type: 'ephemeral', ttl: '1h' } }];
  const model = env.CLAUDE_MODEL || 'claude-opus-5-5';
  const effort = EFFORTS.has(env.CLAUDE_EFFORT) ? env.CLAUDE_EFFORT : 'medium';
  const consentVersion = content.consentVersion;
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const o = toOrigin(s);
    if (!o) log.warn?.('allowed_origins_entry_ignored', { entry: s.slice(0, 100) });
    return o;
  }).filter(Boolean);
  const siteCaps = { hourly: posInt(env.CHAT_HOURLY_LIMIT, 60), daily: posInt(env.CHAT_DAILY_LIMIT, 400) };

  return async function handle(request) {
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, { Allow: 'POST' });
    if (!originAllowed(request, allowed)) return json({ error: 'forbidden' }, 403);
    if (!String(request.headers.get('content-type') || '').startsWith('application/json')) return json({ error: 'bad_request' }, 415);
    if (Number(request.headers.get('content-length') || 0) > LIMITS.bodyBytes) return json({ error: 'prompt_too_large' }, 413);

    let body;
    try {
      const raw = await request.text();
      if (raw.length > LIMITS.bodyBytes) return json({ error: 'prompt_too_large' }, 413);
      body = JSON.parse(raw);
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new InputError('bad_request');
    } catch (e) {
      return json({ error: 'bad_request' }, 400);
    }

    // The page shows the AI notice and asks for consent before the first message;
    // it sends the version of the notice the person accepted.
    if (body.consent !== consentVersion) return json({ error: 'consent_required', version: consentVersion }, 428);
    if (chatBlocked(request, env)) return json({ error: 'region_unavailable' }, 451);

    let params;
    try {
      if (body.kind === 'chat') {
        const c = parseChat(body, countryIds);
        const context = contextPrompt(content, {
          country: c.country, localTime: localTime(c.tz, now()), userCount: c.userCount, minutes: c.minutes, about: c.about, riskEarlier: c.riskEarlier,
        });
        params = { system, messages: chatMessages(context, c.turns), max_tokens: 6000 };
      } else if (body.kind === 'thought') {
        const f = parseThought(body, countryIds);
        params = { system: thoughtSystem(content, f.country), messages: [{ role: 'user', content: thoughtEntries(f) }], max_tokens: 3000 };
      } else {
        throw new InputError('bad_request', 'unknown kind');
      }
    } catch (e) {
      if (e instanceof InputError) return json({ error: e.code === 'message_too_long' ? 'message_too_long' : 'bad_request' }, e.code === 'message_too_long' ? 413 : 400);
      throw e;
    }

    const key = visitorKey(clientIp(request));
    if (memoryLimited(key) || (await firewallLimited(env.RATE_LIMIT_ID, request, { key, log }))) {
      return json({ error: 'rate_limited' }, 429, { 'Retry-After': '60' });
    }
    const cap = siteLimited(siteCaps) || ((await firewallLimited(env.GLOBAL_RATE_LIMIT_ID, request, { key: 'site', log })) ? 'hour' : null);
    if (cap) {
      log.warn?.('site_limit_reached', { window: cap });
      return json({ error: cap === 'day' ? 'paused' : 'busy' }, 503, { 'Retry-After': cap === 'day' ? '3600' : '300' });
    }

    const client = getClient();
    if (!client) return json({ error: 'unavailable' }, 503);

    // A random ID the browser made for itself (not linked to the person or their
    // network address), so Anthropic can tell visitors apart when fighting misuse.
    const cid = typeof body.cid === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(body.cid) ? body.cid : null;
    const request_ = {
      model, ...params,
      output_config: { effort },
      ...(cid ? { metadata: { user_id: cid } } : {}),
      ...(FALLBACK_MODELS.test(model) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
    };

    const abort = new AbortController();
    let timedOut = false;
    request.signal?.addEventListener?.('abort', () => abort.abort());
    const enc = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (obj) => { try { controller.enqueue(enc.encode(`data: ${JSON.stringify(obj)}\n\n`)); } catch {} };
        const timer = setTimeout(() => { timedOut = true; abort.abort(); }, deadlineMs);
        let text = '';
        try {
          const s = client.beta.messages.stream(request_, { signal: abort.signal });
          s.on('text', (d) => { text += d; send({ d }); });
          const msg = await s.finalMessage();
          if (msg.stop_reason === 'refusal') send({ error: 'refused' });
          else if (!text.trim()) send({ error: 'empty_completion' });
          else if (msg.stop_reason === 'max_tokens') { log.warn?.('reply_truncated', { model, effort }); send({ error: 'truncated' }); }
          else send({ done: true });
        } catch (e) {
          const code = timedOut ? 'busy' : errorCode(e);
          if (code !== 'cancelled') log.error('claude_error', { code, status: e?.status, type: e?.constructor?.name, errorType: e?.type, requestId: e?.requestID, timedOut });
          send({ error: code });
        } finally {
          clearTimeout(timer);
        }
        try { controller.close(); } catch {}
      },
      cancel() { abort.abort(); },
    });
    return new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' },
    });
  };
}

let client;
const handle = createHandler({
  getClient: () => {
    if (!process.env.ANTHROPIC_API_KEY) return null;
    // timeout covers the wait for the reply to start; the overall deadline is DEADLINE_MS.
    client ||= new Anthropic({ maxRetries: 1, timeout: 60 * 1000 });
    return client;
  },
});

export default { fetch: handle };
