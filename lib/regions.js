// Where the AI chat is switched off. Breathing, grounding, the journal, the
// guide and the crisis lines stay available everywhere.
//
// 1. Places where Anthropic doesn't offer its API. Its Supported Regions Policy
//    lists where the Claude API may be used, and its Usage Policy forbids giving
//    others access from anywhere else. This list was taken from
//    https://www.anthropic.com/supported-countries on 21 December 2026. It changes,
//    so check it again before relying on it.
// 2. Places you choose to leave out, set with CHAT_BLOCKED_COUNTRIES (ISO 3166-1
//    alpha-2 codes, comma-separated) or CHAT_BLOCKED_REGIONS (ISO 3166-2 codes
//    such as US-IL). See README.md for why you might.
//
// Vercel adds x-vercel-ip-country and x-vercel-ip-country-region to each request.
// They come from the visitor's IP address, so a VPN changes them.

export const UNSUPPORTED_COUNTRIES = [
  'AF', // Afghanistan
  'BY', // Belarus
  'CN', // China
  'CU', // Cuba
  'HK', // Hong Kong
  'IR', // Iran
  'KP', // North Korea
  'MM', // Myanmar
  'MO', // Macau
  'RU', // Russia
  'SY', // Syria
  'VE', // Venezuela
  'YE', // Yemen
];

// Occupied regions of Ukraine (Crimea, Sevastopol, Donetsk, Kherson, Luhansk, Zaporizhzhia).
export const UNSUPPORTED_REGIONS = ['UA-43', 'UA-40', 'UA-14', 'UA-65', 'UA-09', 'UA-23'];

const list = (s) => String(s || '').split(',').map((x) => x.trim().toUpperCase()).filter(Boolean);

export function chatBlocked(request, env = process.env) {
  const country = String(request.headers.get('x-vercel-ip-country') || '').toUpperCase();
  if (!country) return false; // not on Vercel (local development), or unknown
  const region = String(request.headers.get('x-vercel-ip-country-region') || '').toUpperCase();
  const fullRegion = region ? `${country}-${region}` : '';
  const countries = new Set([...UNSUPPORTED_COUNTRIES, ...list(env.CHAT_BLOCKED_COUNTRIES)]);
  const regions = new Set([...UNSUPPORTED_REGIONS, ...list(env.CHAT_BLOCKED_REGIONS)]);
  return countries.has(country) || (fullRegion !== '' && regions.has(fullRegion));
}
