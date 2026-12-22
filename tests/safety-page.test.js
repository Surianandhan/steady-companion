// The public safety and crisis protocol page must list exactly the crisis lines
// the app and the AI use (content.json), be linked from the app, and work offline.
// Run `python3 build.py` first; `npm test` checks the built files in public/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const content = JSON.parse(read('content.json'));
const page = read('public/safety.html');
const unescape = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const section = (id) => {
  const m = page.match(new RegExp(`<section class="country" id="line-${id}"[\\s\\S]*?</section>`));
  return m ? unescape(m[0]) : null;
};

test('the safety page lists every checked crisis line, by country, with its emergency number', () => {
  assert.ok(!page.includes('<!--CRISIS_LINES-->') && !page.includes('<!--JUMP_LINKS-->'), 'build markers were filled in');
  for (const c of content.countries) {
    const s = section(c.id);
    assert.ok(s, `section for ${c.id}`);
    assert.ok(page.includes(`href="#line-${c.id}"`), `jump link for ${c.id}`);
    assert.ok(s.includes(`Call <strong>${c.em}</strong>`), `emergency number for ${c.id}`);
    const rows = content.crisis.filter((r) => r.country === c.id);
    assert.equal((s.match(/<li>/g) || []).length, rows.length, `number of lines for ${c.id}`);
    const text = s.replace(/<[^>]+>/g, '');
    for (const r of rows) {
      for (const v of [r.name, r.phone, r.text, r.hours, r.note].filter(Boolean)) {
        assert.ok(text.includes(v), `${c.id}: "${v}" on the page`);
      }
      assert.ok(s.includes(`href="${r.url}"`), `${c.id}: link to ${r.url}`);
    }
  }
  assert.equal((page.match(/class="country"/g) || []).length, content.countries.length, 'no extra sections');
});

test('every phone link dials only digits and +', () => {
  const tels = [...page.matchAll(/href="tel:([^"]*)"/g)].map((m) => m[1]);
  assert.ok(tels.length > 0);
  for (const t of tels) assert.match(t, /^\+?\d{3,}$/);
});

test('the page is linked from the app and the privacy page, and is saved for offline use', () => {
  const app = read('public/index.html');
  assert.ok((app.match(/href="\/safety\.html"/g) || []).length >= 3, 'chat, Get help and footer links');
  assert.ok(read('public/privacy.html').includes('href="/safety.html"'));
  assert.ok(read('public/sw.js').includes('"/safety.html"'));
  assert.ok(!read('dist/artifact.html').includes('/safety.html'), 'the claude.ai version has no broken link');
});
