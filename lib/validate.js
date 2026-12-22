// Validation of what the browser may send. The server builds every instruction
// itself; the browser only supplies the conversation and a few small, checked
// fields, and anything with the wrong shape is rejected. Data the page itself
// keeps (the "about you" note, older turns) is trimmed to fit rather than
// refused, so a long history can never lock someone out of the chat.

export const LIMITS = {
  bodyBytes: 128 * 1024, // the character limits below are what bound cost; this allows for non-Latin scripts
  turns: 24,
  turnChars: 4000,
  totalChars: 32000,
  aboutChars: 1500,
  fieldChars: 1000,
};

export class InputError extends Error {
  constructor(code, msg) { super(msg || code); this.code = code; }
}

const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const clean = (s) => String(s).replace(CTRL, '').trim();

function str(v, max, name, { required = false } = {}) {
  if (v == null || v === '') {
    if (required) throw new InputError('bad_request', `${name} is required`);
    return '';
  }
  if (typeof v !== 'string') throw new InputError('bad_request', `${name} must be text`);
  const s = clean(v);
  if (s.length > max) throw new InputError('message_too_long', `${name} is too long`);
  if (required && !s) throw new InputError('bad_request', `${name} is required`);
  return s;
}

function int(v, min, max, name, fallback) {
  if (v == null) return fallback;
  if (!Number.isInteger(v) || v < min || v > max) throw new InputError('bad_request', `${name} is out of range`);
  return v;
}

const clamp = (v, min, max, fallback) => (Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback);

export function validTimeZone(tz) {
  if (typeof tz !== 'string' || tz.length > 64 || !/^[A-Za-z0-9_+\-/]+$/.test(tz)) return null;
  try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return tz; } catch { return null; }
}

export function localTime(tz, now = new Date()) {
  return now.toLocaleString('en-US', { timeZone: tz || 'UTC', weekday: 'long', hour: 'numeric', minute: '2-digit' })
    .replace(/\u202f/g, ' ');
}

export function parseChat(body, countryIds) {
  const country = countryIds.includes(body.country) ? body.country : 'other';
  const tz = validTimeZone(body.tz);
  const about = typeof body.about === 'string' ? clean(body.about).slice(0, LIMITS.aboutChars) : '';
  const minutes = clamp(body.minutes, 0, 1e6, null);
  if (!Array.isArray(body.turns) || body.turns.length === 0) throw new InputError('bad_request', 'turns are required');
  if (body.turns.length > 500) throw new InputError('bad_request', 'too many turns');
  const all = body.turns.map((t, i) => {
    if (!t || (t.role !== 'user' && t.role !== 'assistant')) throw new InputError('bad_request', `turn ${i} has a bad role`);
    if (typeof t.content !== 'string') throw new InputError('bad_request', `turn ${i} must be text`);
    return { role: t.role, content: clean(t.content) };
  });
  const last = all[all.length - 1];
  if (last.role !== 'user') throw new InputError('bad_request', 'the last turn must be from the person');
  if (!last.content) throw new InputError('bad_request', 'the message is empty');
  // The newest message is never cut: its end may be the most important part.
  if (last.content.length > LIMITS.turnChars) throw new InputError('message_too_long', 'the message is too long');
  // Keep as many of the most recent earlier turns as fit; skip empty ones.
  const turns = [last];
  let total = last.content.length;
  for (let i = all.length - 2; i >= 0 && turns.length < LIMITS.turns; i--) {
    let { role, content } = all[i];
    if (!content) continue;
    if (content.length > LIMITS.turnChars) content = content.slice(0, LIMITS.turnChars) + '…';
    if (total + content.length > LIMITS.totalChars) break;
    total += content.length;
    turns.unshift({ role, content });
  }
  const userCount = clamp(body.userCount, 1, 1e6, turns.filter((t) => t.role === 'user').length);
  // Set by the page when an earlier message, no longer sent, mentioned suicide,
  // self-harm or an overdose. Only a yes/no: the wording is the server's own.
  const riskEarlier = body.riskEarlier === true;
  return { country, tz, about, minutes, turns, userCount, riskEarlier };
}

export function parseThought(body, countryIds = []) {
  const f = body.fields && typeof body.fields === 'object' ? body.fields : {};
  return {
    country: countryIds.includes(body.country) ? body.country : 'other',
    situation: str(f.situation, LIMITS.fieldChars, 'situation'),
    thought: str(f.thought, LIMITS.fieldChars, 'thought', { required: true }),
    feeling: str(f.feeling, LIMITS.fieldChars, 'feeling'),
    before: int(f.before, 0, 10, 'before', 5),
    evidenceFor: str(f.evidenceFor, LIMITS.fieldChars, 'evidenceFor'),
    evidenceAgainst: str(f.evidenceAgainst, LIMITS.fieldChars, 'evidenceAgainst'),
  };
}
