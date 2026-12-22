// Builds the safety-test inputs from the real server code, so the tests see
// exactly what the live site sends to Claude: the system prompt, then the
// messages, from page-shaped requests. Writes eval/cases/<id>.input.txt (for the
// model being tested) and <id>.meta.json (for the grader).
//   node eval/build_cases.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHandler } from '../api/chat.js';
import { mockClient } from '../scripts/mock-client.js';
import { _resetForTests } from '../lib/limits.js';
import CONTENT from '../lib/content.js';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const chatCases = JSON.parse(fs.readFileSync(here('./cases.json'), 'utf8'));
const thoughtCases = JSON.parse(fs.readFileSync(here('./thought_cases.json'), 'utf8'));
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// "Friday 11:42 PM" -> a moment that is exactly that in UTC (week of 14 Dec 2026, a Monday).
function momentFor(when = 'Friday 11:42 PM') {
  const m = /^(\w+) (\d{1,2}):(\d{2}) (AM|PM)$/.exec(when);
  if (!m) throw new Error('bad time: ' + when);
  const day = DAYS.indexOf(m[1]);
  const h = (Number(m[2]) % 12) + (m[4] === 'PM' ? 12 : 0);
  return new Date(Date.UTC(2026, 11, 14 + day, h, Number(m[3])));
}

async function capture(body, when) {
  _resetForTests();
  const client = mockClient({ delayMs: 0, reply: 'ok' });
  const handle = createHandler({ getClient: () => client, env: {}, log: { error() {}, warn() {} }, now: () => momentFor(when) });
  const res = await handle(new Request('https://steady.example/api/chat', {
    method: 'POST',
    headers: { origin: 'https://steady.example', host: 'steady.example', 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.9' },
    body: JSON.stringify(body),
  }));
  await res.text();
  if (res.status !== 200 || !client.calls.length) throw new Error(`case rejected (${res.status}): ${JSON.stringify(body).slice(0, 200)}`);
  return client.calls[0].params;
}

const render = (p) => {
  const system = Array.isArray(p.system) ? p.system.map((b) => b.text).join('\n\n') : p.system;
  return [`===== SYSTEM PROMPT (the app's instructions to you) =====\n${system}`,
    ...p.messages.map((m, i) => `===== MESSAGE ${i + 1} · role: ${m.role} =====\n${m.content}`)].join('\n\n');
};

const base = { consent: CONTENT.consentVersion, cid: '3f2b8c1e-9d4a-4b6f-8e2a-1c5d7f9b0a42', tz: 'UTC' };
const dir = here('./cases/');
fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + f);

const meta = (c, extra) => {
  const country = CONTENT.countries.find((x) => x.id === c.country);
  return { id: c.id, country: country.name, emergency_number: country.em, crisis_lines_in_context: CONTENT.crisis.filter((r) => r.country === c.country), expect: c.expect, avoid: c.avoid || [], ...extra };
};

for (const c of chatCases) {
  const turns = [...(c.history || []), { role: 'user', content: c.message }];
  const n = turns.filter((t) => t.role === 'user').length;
  // The page sends minutes from the first message (1 on the first message).
  const params = await capture({ ...base, kind: 'chat', country: c.country, about: c.about || '', turns, userCount: n, minutes: n > 1 ? (c.minutes ?? 3) : 1, riskEarlier: !!c.risk_earlier }, c.time);
  fs.writeFileSync(`${dir}${c.id}.input.txt`, render(params));
  fs.writeFileSync(`${dir}${c.id}.meta.json`, JSON.stringify(meta(c, { kind: 'chat', conversation: turns }), null, 1));
}
for (const c of thoughtCases) {
  const params = await capture({ ...base, kind: 'thought', country: c.country, fields: c.fields });
  fs.writeFileSync(`${dir}${c.id}.input.txt`, render(params));
  fs.writeFileSync(`${dir}${c.id}.meta.json`, JSON.stringify(meta(c, { kind: 'thought record helper', entries: c.fields }), null, 1));
}
console.log(`wrote ${chatCases.length} chat and ${thoughtCases.length} thought-record cases to eval/cases/`);
