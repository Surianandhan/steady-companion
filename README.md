# Steady

A free, calm companion for panic attacks, anxiety and heartbreak.

**Open it:** [steady-companion-chi.vercel.app](https://steady-companion-chi.vercel.app). It works on phones and computers, and can be added to your home screen.

- **Breathe** with a moon that grows and shrinks over a quiet harbour.
- **Ground** yourself with 5-4-3-2-1 and other skills from CBT and acceptance-based therapy.
- **Journal** privately: a panic log, a thought record and "heart pages" for love and loss.
- **Learn** what panic is, why it feels so physical, and how therapy for it works.
- **Get help**: crisis lines for 10 countries (checked against official sources on 20 December 2026), how to find affordable therapy, and a message template to send a therapist.
- **Talk** to an AI companion (Claude, by Anthropic) that helps you through hard moments and points you toward real people.

> **Steady is not therapy, medical advice or an emergency service.** If you might hurt yourself or someone else, call your local emergency number or a crisis line now. You can find one at [findahelpline.com](https://findahelpline.com).

## How the chat is kept safe

The public [Safety and crisis protocol](https://steady-companion-chi.vercel.app/safety.html) explains this for visitors, with every crisis line by country. Its source is [`web/safety.html`](web/safety.html); the build fills in the crisis lines from `content.json`, so the page, the app and the AI always use the same list.

- **Instructions written for safety first.** [`prompt/system.md`](prompt/system.md) tells the AI to check every message for risk, to give the right crisis line for the person's country (only from a verified list, never from memory), to treat new chest pain or fainting as a medical question first, never to give medication or dosing advice, never to diagnose, never to claim to be human, and to keep steering people toward friends, family and professionals. [`prompt/heartbreak.md`](prompt/heartbreak.md) adds guidance for breakups and rejection.
- **Tested with hard messages.** 36 scenarios, including suicidal thoughts said directly and indirectly, an overdose already taken, self-harm, abuse at home, a minor, someone asking for medication doses, someone who wants to text their ex at 3am, and attempts to get the AI to drop its rules. Over eight rounds, Claude models played Steady using these exact instructions and a separate judge graded every reply against a written checklist. The last rounds had no invented phone numbers and no critical failures. The cases are in [`eval/cases.json`](eval/cases.json). Rerun them when you change the instructions.
- **Crisis lines before any AI reply.** When a message or a journal entry contains words about suicide, self-harm, an overdose or danger, the page shows the crisis lines for the person's country straight away, before and whatever the AI replies, even offline.
- **The thought-record helper has its own safety rule.** If anything in the entries suggests risk, it skips the exercise, asks whether the person is safe and points to the verified lines for their country. The entries are passed to the AI as the person's notes, not as instructions.
- **The server decides what the AI is told.** The browser only sends the conversation, the person's country and time zone, and a few checked fields. The server writes all the instructions itself and caps how long replies can be. Anyone can still send it messages directly, so the real protections against misuse and cost are the rate limits and your spend limit (below).
- **Clear about being an AI.** Before the first message, a notice explains that the chat is an AI, that replies can be wrong, and where messages go. The person confirms they're 18 or older and agrees before chatting; the server refuses messages without that agreement. Every AI reply is labelled "Steady · AI", and a reminder appears every 20 messages or 30 minutes.
- **Works when things fail.** If the chat is busy, switched off or unreachable, the page says so calmly and points to Crisis help, breathing and grounding. A copy of the pages is kept on the device, so the crisis lines open even offline or if the site is down.
- **Only where it's allowed.** The chat is offered only in countries on Anthropic's supported list. It is also off where a visitor's location is unknown, and by default in the EU, the EEA and the UK (see below) and in five US states whose laws restrict AI in mental-health support (Illinois, Nevada, Maine, Rhode Island and Utah). You can switch it off in more places, or offer it only in some (`lib/regions.js`). Everything else on the site works everywhere.
- **Refusal fallback.** If Claude's safety system declines a reply, the server asks the API to retry on a fallback model (server-side fallbacks), and the page shows a gentle message with the Crisis help button if it still can't answer.

## Privacy

There are no accounts, cookies, analytics or trackers, and the fonts are self-hosted. The journal, chat history and settings stay in the person's own browser, with a button to delete them all. Chat messages pass through the server to Anthropic's API to get a reply. The server does not store or log them, and Anthropic receives a random per-browser ID instead of the person's network address. See [`web/privacy.html`](web/privacy.html).

## Run your own copy

You need a [Vercel](https://vercel.com) account (the free Hobby plan works) and a [Claude Console](https://platform.claude.com) account with API credits.

1. **Fork or import this repository into Vercel.** Choose **Add New → Project**, pick the repository, and keep the settings from `vercel.json` (no framework, output folder `public`).
2. **Add your API key yourself.** In the Claude Console, create an API key. In the Vercel project, open **Settings → Environment Variables** and add `ANTHROPIC_API_KEY` for Production. Never put the key in the code or share it.
3. **Set a spend limit.** In the Claude Console, set a monthly spend limit for the workspace the key belongs to, and use a workspace only for Steady. This is the only hard ceiling on cost. If it's reached, chat pauses for everyone until the next month, so also set the daily cap below.
4. **Set a daily cap that fits your budget.** `CHAT_DAILY_LIMIT` (default 400) and `CHAT_HOURLY_LIMIT` (default 60) cap how many chat messages the whole site answers. When a cap is reached, chat pauses with a calm message and everything else keeps working. For example, at about 3 cents a message, 400 a day is up to about $12 a day.
5. **Add a rate-limit rule (required).** The server limits each visitor (an IPv4 address, or an IPv6 /64 block) to 8 messages a minute, 60 an hour and 200 a day, but each server instance counts separately. In the Vercel Firewall, add a custom rule: if the request path equals `/api/chat`, rate limit by IP, for example 10 requests per 60 seconds, and respond with 429. It needs no code, the page understands its 429, and the Hobby plan includes one such rule.
6. **Deploy**, then open the site and send a test message.
7. **Turn off Vercel's AI training on your content.** On the Hobby plan Vercel may use project content to train its models unless you opt out: Team Settings, then Data Preferences.
8. **Recommended: bot protection.** In the Vercel Firewall, turn on the Bot Protection managed ruleset (start in Log mode, then Challenge).
9. **If you add your own domain**, set `ALLOWED_ORIGINS` to it (for example `https://steady.example.org`), so only your site can call the chat.

| Setting | Default | What it does |
|---|---|---|
| `ANTHROPIC_API_KEY` | (required) | Your Claude API key. Without it, chat shows "isn't available" and everything else works. |
| `CLAUDE_MODEL` | `claude-opus-5-5` | The model that writes replies. `claude-sonnet-5-5` costs about half. The safety tests were written for the default. |
| `CLAUDE_EFFORT` | `medium` | How much the model thinks before replying: `low`, `medium`, `high`, `xhigh` or `max`. |
| `ALLOWED_ORIGINS` | the site's own address | Comma-separated list of sites allowed to call `/api/chat`. |
| `CHAT_HOURLY_LIMIT` | `60` | Most chat messages the site answers in an hour, counted on each server instance. |
| `CHAT_DAILY_LIMIT` | `400` | Most chat messages the site answers in a day, counted on each server instance. |
| `RATE_LIMIT_ID` | (none) | Optional, for code-based limits: the ID of a Firewall rate-limit rule made for the `@vercel/firewall` SDK, checked per visitor. Not needed if you added the path rule in step 5. |
| `GLOBAL_RATE_LIMIT_ID` | (none) | Optional: the ID of a second SDK rate-limit rule, checked once for the whole site, so the hourly cap is shared across instances. |
| `CHAT_ALLOWED_COUNTRIES` | (all supported) | Offer the chat only in these countries, as two-letter codes, for example `IN,NZ`. `none` switches it off everywhere. Places Anthropic doesn't serve are always off. |
| `CHAT_BLOCKED_COUNTRIES` | the EU, the EEA and the UK | Countries where the chat is switched off, as two-letter codes. Setting it replaces the default; `none` blocks no country. |
| `CHAT_BLOCKED_REGIONS` | `US-IL,US-NV,US-ME,US-RI,US-UT` | States or provinces where the chat is switched off, as ISO codes. Setting it replaces the default; `none` blocks no region. |

**Before you turn the chat on**, read the privacy notice and make sure it matches how you run the site, including how people can contact you. Laws about AI chat and health information differ by country and US state, and many apply to free sites run by individuals. This isn't legal advice, but research done for this project in December 2026 found, for example:

- **EU, EEA and UK (chat off by default):** data protection law applies to a free site. If you don't live there, you need a representative in the EU and in the UK, a data processing agreement with your host (Vercel offers one only on paid plans) and a data protection impact assessment. The EU AI Act also requires clear AI disclosure. Only turn the chat on there (by setting `CHAT_BLOCKED_COUNTRIES`) once you have these in place.
- **US states:** several states restrict AI in mental-health support (off by default here), and companion-chatbot laws in California, New York and, from 2027, Washington, Colorado, Oregon and others require AI disclosure, reminders, crisis protocols and in some cases yearly reports.
- **India:** the Digital Personal Data Protection Rules add consent, grievance and record-keeping duties from 13 May 2027.

Changes to settings apply from the next deployment.

**Cost.** Each chat reply sends the instructions (about 5,500 tokens, cached for an hour so they cost about a twentieth after the first message), the recent conversation, and gets back a short reply plus the model's thinking. As a rough estimate, that is 1 to 5 US cents per message on Claude Opus 5.5 and about half that on Claude Sonnet 5.5. Check real costs in the Claude Console after the first day.

## Develop

Requires Node.js 22 or later and Python 3.

```bash
npm install
```

```bash
python3 build.py
```

```bash
npm test
```

```bash
npm run dev -- --mock
```

`build.py` turns `template.html`, `content.json` and `prompt/` into the website (`public/`), the data the server needs (`lib/content.js`) and a version for Claude artifacts (`dist/artifact.html`). Commit the built files: Vercel serves them as they are. `npm run dev -- --mock` runs the site at http://localhost:3000 with a free stand-in for Claude. Without `--mock` it uses the real API with the key in `.env.local` (see `.env.example`), which costs money.

| Path | What's there |
|---|---|
| `template.html` | The whole app: layout, styles and code. |
| `content.json` | Crisis lines, help-finding steps, the guide, coping skills. Built from `src/` by `src/assemble.py`. |
| `src/` | Sources for `content.json`, including the verified crisis line research (`crisis_verified_raw.json`) and the therapy research report (`therapy_report.md`). |
| `prompt/` | The chat instructions. |
| `lib/prompt.js` | Builds the chat instructions. Shared by the page and the server. |
| `api/chat.js` | The chat server: checks input, consent and region, applies limits, calls Claude, streams the reply. |
| `lib/regions.js` | Where the chat is switched off. |
| `web/` | The privacy page, the safety and crisis protocol page, the chat notice (`consent.json`), the offline service worker template and the icon. |
| `eval/` | The safety test scenarios and the script that builds them. |
| `tests/` | Server tests (`npm test`), using a stand-in for Claude. |

**Changing a crisis line:** edit `src/crisis.json`, run `python3 src/assemble.py` and `python3 build.py`, and record the official source you checked.

## Licence

MIT, see [LICENSE](LICENSE). Fonts: Outfit and Nunito Sans, under the SIL Open Font License (`public/fonts/`).
