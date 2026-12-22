// Where the AI chat is offered. Breathing, grounding, the journal, the guide and
// the crisis lines send no personal data and stay available everywhere.
//
// 1. Only where Anthropic offers its API. Its Supported Regions Policy lists the
//    countries where Claude may be used, and its Usage Policy forbids giving
//    others access from anywhere else, including by people physically located in
//    an unsupported place. SUPPORTED_COUNTRIES below is that list, taken from
//    https://www.anthropic.com/legal/supported-regions (effective 12 November 2026),
//    checked on 22 December 2026. It changes, so check it again before relying on it.
//    Territories and dependencies of a listed country are also supported; IP
//    lookups report them under their own codes, so they are listed separately.
// 2. Not where the location is unknown. On Vercel every real request carries a
//    country, so a missing one is refused. Locally (no VERCEL variable) it's allowed.
// 3. Not in places the owner leaves out:
//    - CHAT_BLOCKED_REGIONS: ISO 3166-2 codes such as US-IL. When unset, it
//      defaults to DEFAULT_BLOCKED_REGIONS, US states whose laws restrict AI in
//      mental-health support (see README). Set it to "none" to block no region;
//      an empty value counts as unset, so it never lifts the default by accident.
//    - CHAT_BLOCKED_COUNTRIES: ISO 3166-1 alpha-2 codes. When unset, it defaults to
//      DEFAULT_BLOCKED_COUNTRIES, the EU, the EEA and the UK, where offering the
//      chat from outside needs legal representatives and a data processing
//      agreement with the host (see README). Set it to "none" to block no country.
//    - CHAT_ALLOWED_COUNTRIES: optional. If set, the chat is offered only in these
//      countries (still only where Anthropic supports it). "none" switches it off
//      everywhere.
//    Changes to these settings apply from the next deployment.
//
// Vercel adds x-vercel-ip-country and x-vercel-ip-country-region (the part of the
// ISO 3166-2 code after the dash) to each request. They come from the visitor's
// IP address, so a VPN changes them: this is a best effort, not a guarantee.

export const SUPPORTED_COUNTRIES = [
  'AL', 'DZ', 'AD', 'AO', 'AG', 'AR', 'AM', 'AU', 'AT', 'AZ', 'BS', 'BH',
  'BD', 'BB', 'BE', 'BZ', 'BJ', 'BT', 'BO', 'BA', 'BW', 'BR', 'BN', 'BG',
  'BF', 'BI', 'CV', 'KH', 'CM', 'CA', 'CF', 'TD', 'CL', 'CO', 'KM', 'CG',
  'CD', 'CR', 'CI', 'HR', 'CY', 'CZ', 'DK', 'DJ', 'DM', 'DO', 'EC', 'EG',
  'SV', 'GQ', 'ER', 'EE', 'SZ', 'ET', 'FJ', 'FI', 'FR', 'GA', 'GM', 'GE',
  'DE', 'GH', 'GR', 'GD', 'GT', 'GN', 'GW', 'GY', 'HT', 'HN', 'HU', 'IS',
  'IN', 'ID', 'IQ', 'IE', 'IL', 'IT', 'JM', 'JP', 'JO', 'KZ', 'KE', 'KI',
  'KW', 'KG', 'LA', 'LV', 'LB', 'LS', 'LR', 'LY', 'LI', 'LT', 'LU', 'MG',
  'MW', 'MY', 'MV', 'ML', 'MT', 'MH', 'MR', 'MU', 'MX', 'FM', 'MD', 'MC',
  'MN', 'ME', 'MA', 'MZ', 'NA', 'NR', 'NP', 'NL', 'NZ', 'NI', 'NE', 'NG',
  'MK', 'NO', 'OM', 'PK', 'PW', 'PS', 'PA', 'PG', 'PY', 'PE', 'PH', 'PL',
  'PT', 'QA', 'RO', 'RW', 'KN', 'LC', 'VC', 'WS', 'SM', 'ST', 'SA', 'SN',
  'RS', 'SC', 'SL', 'SG', 'SK', 'SI', 'SO', 'SB', 'ZA', 'KR', 'SS', 'ES',
  'LK', 'SD', 'SR', 'SE', 'CH', 'TW', 'TJ', 'TZ', 'TH', 'TL', 'TG', 'TO',
  'TT', 'TN', 'TR', 'TM', 'TV', 'UG', 'UA', 'AE', 'GB', 'US', 'UY', 'UZ',
  'VU', 'VA', 'VN', 'ZM', 'ZW',
];

// Territories and dependencies of listed countries, by their own ISO codes.
export const SUPPORTED_TERRITORIES = [
  'PR', 'GU', 'VI', 'AS', 'MP', 'UM', // United States
  'GI', 'BM', 'KY', 'VG', 'AI', 'MS', 'TC', 'FK', 'SH', 'IO', 'PN', 'GS', 'JE', 'GG', 'IM', // United Kingdom
  'GF', 'GP', 'MQ', 'RE', 'YT', 'PM', 'BL', 'MF', 'WF', 'PF', 'NC', 'TF', // France
  'AW', 'CW', 'SX', 'BQ', // Netherlands
  'GL', 'FO', // Denmark
  'SJ', 'BV', // Norway
  'CX', 'CC', 'NF', 'HM', // Australia
  'CK', 'NU', 'TK', // New Zealand
  'AX', // Finland
];

// Ukraine is supported except Crimea, Sevastopol, Donetsk, Kherson, Luhansk and
// Zaporizhzhia. A Ukrainian address with no region is refused too.
export const UNSUPPORTED_REGIONS = ['UA-43', 'UA-40', 'UA-14', 'UA-65', 'UA-09', 'UA-23'];
const REGION_REQUIRED = new Set(['UA']);

// US states with laws that restrict offering AI for mental-health support, or
// sharing what users type with third parties (Illinois 225 ILCS 155, Nevada AB 406,
// Maine LD 2082, Rhode Island H 7349, Utah HB 452). Off by default as the cautious
// choice; see README before changing it.
export const DEFAULT_BLOCKED_REGIONS = ['US-IL', 'US-NV', 'US-ME', 'US-RI', 'US-UT'];

// The EU (with its outermost regions and Åland, which IP lookups report under
// their own codes), the rest of the EEA (Iceland, Liechtenstein, Norway) and the
// United Kingdom. Off by default; see README before changing it.
export const DEFAULT_BLOCKED_COUNTRIES = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', // EU
  'GF', 'GP', 'MQ', 'RE', 'YT', 'MF', 'AX', // EU outermost regions and Åland
  'IS', 'LI', 'NO', // rest of the EEA
  'GB', // United Kingdom
];

const SUPPORTED = new Set([...SUPPORTED_COUNTRIES, ...SUPPORTED_TERRITORIES]);
const unset = (v) => v === undefined || String(v).trim() === '';
const list = (s) => String(s || '').split(',').map((x) => x.trim().toUpperCase()).filter((x) => x && x !== 'NONE');

export function chatBlocked(request, env = process.env) {
  const country = String(request.headers.get('x-vercel-ip-country') || '').trim().toUpperCase();
  if (!country) return Boolean(env.VERCEL); // unknown on Vercel: refuse; local development: allow
  if (!SUPPORTED.has(country)) return true;
  if (!unset(env.CHAT_ALLOWED_COUNTRIES)) {
    if (!list(env.CHAT_ALLOWED_COUNTRIES).includes(country)) return true;
  }
  const ownerCountries = unset(env.CHAT_BLOCKED_COUNTRIES) ? DEFAULT_BLOCKED_COUNTRIES : list(env.CHAT_BLOCKED_COUNTRIES);
  if (ownerCountries.includes(country)) return true;
  const region = String(request.headers.get('x-vercel-ip-country-region') || '').trim().toUpperCase();
  if (!region) return REGION_REQUIRED.has(country);
  const full = `${country}-${region}`;
  const owner = unset(env.CHAT_BLOCKED_REGIONS) ? DEFAULT_BLOCKED_REGIONS : list(env.CHAT_BLOCKED_REGIONS);
  return UNSUPPORTED_REGIONS.includes(full) || owner.includes(full);
}
