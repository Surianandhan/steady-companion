// Rate limiting, in two layers:
//
// 1. Per visitor. When RATE_LIMIT_ID names a rate-limit rule in the Vercel
//    Firewall (see README), the limit is shared across all server instances. An
//    in-memory sliding window on each instance is always on as a backstop.
// 2. Site-wide. A cap on chat requests per hour and per day, so a flood from many
//    addresses becomes a short pause instead of using up the month's budget and
//    switching chat off for everyone. It's counted in memory on each instance
//    (CHAT_HOURLY_LIMIT, CHAT_DAILY_LIMIT), and shared across instances when
//    GLOBAL_RATE_LIMIT_ID names a second Firewall rule.
//
// The hard ceiling on cost is the spend limit you set in the Claude Console.

const MINUTE = 60 * 1000, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
const WINDOWS = [
  { ms: MINUTE, max: 8 },  // a burst: 8 messages a minute
  { ms: HOUR, max: 60 },   // 60 an hour
  { ms: DAY, max: 200 },   // 200 a day
];
const MAX_KEYS = 50000; // memory guard: forget the least recently seen visitors first

const hits = new Map(); // visitor key -> timestamps (ms), in least-recently-seen order
const site = [];        // timestamps of chat requests on this instance, last 24 hours
let lastSweep = 0;

// One visitor = one IPv4 address, or one IPv6 /64 block (a single home or phone
// usually controls a whole /64, so counting addresses would be easy to dodge).
export function visitorKey(ip) {
  if (!ip) return 'unknown';
  ip = String(ip).trim().toLowerCase().split('%')[0];
  if (!ip.includes(':')) return ip;
  if (ip.startsWith('::ffff:') && ip.includes('.')) return ip.slice(7);
  const [head, tail] = ip.split('::');
  const h = head ? head.split(':') : [];
  const t = tail ? tail.split(':') : [];
  const full = tail === undefined ? h : [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t];
  return full.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '') || '0').join(':') + '::/64';
}

export function memoryLimited(key, now = Date.now()) {
  if (now - lastSweep > 10 * MINUTE) {
    lastSweep = now;
    for (const [k, ts] of hits) if (!ts.length || now - ts[ts.length - 1] > DAY) hits.delete(k);
  }
  const ts = (hits.get(key) || []).filter((t) => now - t < DAY);
  hits.delete(key); // re-inserted below, which keeps the Map in least-recently-seen order
  let limited = false;
  for (const w of WINDOWS) if (ts.filter((t) => now - t < w.ms).length >= w.max) { limited = true; break; }
  if (!limited) ts.push(now);
  hits.set(key, ts);
  while (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value);
  return limited;
}

// Returns 'hour' or 'day' when this instance has reached the site-wide cap, else null.
export function siteLimited({ hourly, daily }, now = Date.now()) {
  while (site.length && now - site[0] >= DAY) site.shift();
  if (daily && site.length >= daily) return 'day';
  if (hourly) {
    let n = 0;
    for (let i = site.length - 1; i >= 0 && now - site[i] < HOUR; i--) n++;
    if (n >= hourly) return 'hour';
  }
  site.push(now);
  return null;
}

// Checks a Vercel Firewall rate-limit rule created with the @vercel/firewall
// condition. Fails open: people are never blocked because the limiter failed.
export async function firewallLimited(id, request, { key, log = console } = {}) {
  if (!id) return false;
  try {
    const { checkRateLimit } = await import('@vercel/firewall');
    const r = await checkRateLimit(id, { request, timeout: 1000, ...(key ? { rateLimitKey: key } : {}) });
    if (r.error && !r.rateLimited) log.warn?.('rate_limit_check', { id, error: r.error });
    return !!r.rateLimited;
  } catch (e) {
    log.warn?.('rate_limit_check', { id, error: e?.name || 'error' });
    return false;
  }
}

export function _resetForTests() { hits.clear(); site.length = 0; lastSweep = 0; }
