import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanTitle, scanDate, sentencesOf, scansListHtml, scanHtml, sentenceHtml } from '../js/scanview.js';
import { T } from '../js/metin.js';

const scan = (paragraphs, o = {}) => ({ id: 's1', date: '2026-11-21T10:00:00.000Z', paragraphs, ...o });
const EVIL = '<img src=x onerror=alert(1)> & "q"';
const S = T.scans;

test('AI text is escaped everywhere', () => {
  const s = scan([[EVIL]]);
  const data = { sv: '<i>sv</i>', structure: '<script>x</script>', words: [{ w: '<w>', base: '<base>', sv: '<b>', parts: '<u>' }] };
  const html = scanHtml(s, () => false) + sentenceHtml(EVIL, data, null) + scansListHtml([s], { hasKey: true, status: { error: '<e>' } });
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt; &amp; &quot;q&quot;'));
  for (const tag of ['<img', '<i>', '<script>', '<w>', '<base>', '<b>', '<u>', '<e>']) assert.ok(!html.includes(tag), `${tag} must be escaped`);
  assert.ok(html.includes('&lt;b&gt;'));
});

test('explained sentences are marked', () => {
  const html = scanHtml(scan([['Ett.', 'Två.']]), (s) => s === 'Ett.');
  assert.match(html, /class="sent done"[^>]*>Ett\./);
  assert.match(html, /class="sent"[^>]*>Två\./);
  assert.ok(html.includes(S.tap));
});

test('sentence numbers run across paragraphs', () => {
  const s = scan([['A.', 'B.'], ['C.']]);
  const html = scanHtml(s, () => false);
  assert.deepEqual([...html.matchAll(/data-si="(\d+)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]]), [['0', 'A.'], ['1', 'B.'], ['2', 'C.']]);
  assert.equal((html.match(/<p>/g) || []).length, 2, 'one paragraph each');
  assert.deepEqual(sentencesOf(s), ['A.', 'B.', 'C.']);
});

test('without a Gemini key the list offers Settings instead of the photo button', () => {
  const none = scansListHtml([], { hasKey: false, status: null });
  assert.ok(none.includes('data-act="setup"') && none.includes(S.openSettings));
  assert.ok(!none.includes('type="file"'));
  const withKey = scansListHtml([], { hasKey: true, status: null });
  assert.ok(withKey.includes('type="file"') && withKey.includes('accept="image/*"') && !withKey.includes('capture'));
  assert.ok(withKey.includes(S.take));
});

test('the list shows reading, empty and error states, and every saved scan', () => {
  assert.ok(scansListHtml([], { hasKey: true, status: 'reading' }).includes(S.reading));
  assert.ok(scansListHtml([], { hasKey: true, status: 'empty' }).includes(S.none));
  const err = scansListHtml([], { hasKey: true, status: { error: 'Något gick fel.' } });
  assert.ok(err.includes('Något gick fel.') && err.includes('data-act="retry-read"') && err.includes(S.retry));
  const list = scansListHtml([scan([['Ett.']], { id: 'a' }), scan([['Två.']], { id: 'b' })], { hasKey: true, status: null });
  assert.equal((list.match(/data-act="open-scan"/g) || []).length, 2);
  assert.ok(list.includes('data-act="delete-scan" data-id="b"'));
  assert.ok(list.includes(`aria-label="${T.aria.deleteScan}"`));
});

test('a sentence shows translation, structure and every word, or its loading and error states', () => {
  const data = { sv: 'Jag vill gå.', structure: 'Con är subjektet.', words: [{ w: 'đi', base: 'đi', sv: 'gå', parts: 'đi (verb)' }] };
  const html = sentenceHtml('Con muốn đi.', data, null);
  for (const text of ['Jag vill gå.', S.structure, 'Con är subjektet.', S.words, '>gå<', 'đi (verb)']) assert.ok(html.includes(text), text);
  assert.ok(html.includes('data-say="Con muốn đi."'));
  assert.ok(html.includes('<span lang="vi">Con muốn đi.</span>'), 'the sentence is marked as Vietnamese');
  assert.ok(html.includes('<div class="w-vi" lang="vi">đi</div>'));
  assert.ok(html.includes('<p class="sent-sv">Jag vill gå.</p>') && html.includes('<div class="w-sv">gå</div>'), 'the Swedish');
  assert.ok(sentenceHtml('Kom.', undefined, 'loading').includes(S.explaining));
  const err = sentenceHtml('Kom.', undefined, { error: 'Fel.' });
  assert.ok(err.includes('Fel.') && err.includes('data-act="retry-explain"'));
});

test('a sentence has no pronunciation line', () => {
  assert.ok(!sentenceHtml('Kom.', undefined, null).includes('class="hint"'));
  assert.ok(!sentenceHtml('Kom.', { sv: 'Kom.', structure: '', words: [] }, null).includes('class="hint"'));
});

test('scanTitle shortens a long first sentence; dates are Swedish', () => {
  assert.equal(scanTitle(scan([['Idag är det mycket fint väder och vi går till parken.']])), 'Idag är det mycket fint väder…');
  assert.equal(scanTitle(scan([['Hej!']])), 'Hej!');
  assert.equal(scanDate('2026-11-21T10:00:00.000Z'), '21 nov.');
});
