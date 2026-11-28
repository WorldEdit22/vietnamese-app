import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cardHtml, doneHtml, recallHtml, intervalText, statusText, countsText } from '../js/practiceview.js';
import { T } from '../js/metin.js';

const face = (o = {}) => ({
  native: 'vatten',
  target: 'nước',
  say: 'nước',
  icon: '🥤',
  forms: null,
  note: null,
  variant: null,
  example: null,
  ...o,
});
const previews = { forgot: 0, hard: 1, easy: 3 };
const opts = (o = {}) => ({ dir: 'say', revealed: false, previews, canUndo: false, ...o });

test('the say side shows the native text and hides the answer until revealed', () => {
  const html = cardHtml(face(), opts());
  assert.ok(html.includes('vatten'));
  assert.ok(!html.includes('data-grade'));
  assert.ok(!html.includes('nước'));
});

// A tap beside the speaker must not reveal: only the Show answer button does.
test('only the Show answer button reveals, not the rest of the card', () => {
  for (const dir of ['say', 'understand']) {
    const html = cardHtml(face(), opts({ dir }));
    assert.equal((html.match(/data-act="reveal"/g) || []).length, 1, dir);
    assert.ok(html.includes(`<button class="pc-show" data-act="reveal">${T.practice.show}</button>`), dir);
  }
});

test('the topic icon sits in the corner and there is no word-type dot', () => {
  const html = cardHtml(face(), opts());
  assert.ok(html.startsWith('<div class="pc"><span class="pc-icon" aria-hidden="true">🥤</span>'));
  assert.ok(!html.includes('class="dot') && !html.includes('pc-meta'));
  assert.ok(!cardHtml(face({ icon: null }), opts()).includes('pc-icon'), 'a pattern card has no icon');
});

test('revealed: the other side, a speaker, the example and three answers with their intervals', () => {
  const html = cardHtml(face({ example: { native: 'Jag vill dricka vatten.', target: 'Con muốn uống nước.' } }), opts({ revealed: true }));
  assert.ok(!html.includes('data-act="reveal"'));
  assert.match(html, /<span class="pc-target" lang="vi">nước<\/span>/);
  assert.match(html, /<button class="say" data-say="nước" aria-label="Lyssna">/);
  assert.match(html, /<button class="say" data-say="Con muốn uống nước\." aria-label="Lyssna">/);
  assert.ok(html.includes('Jag vill dricka vatten.'));
  for (const g of ['forgot', 'hard', 'easy']) assert.match(html, new RegExp(`<button class="grade ${g}" data-grade="${g}">`));
  assert.ok(html.includes('Glömde') && html.includes('Svårt') && html.includes('Lätt'));
  assert.ok(html.includes('idag') && html.includes('1 dag') && html.includes('~3 dagar'));
});

test('the understand side starts from the target text with a speaker', () => {
  const html = cardHtml(face({ say: 'nước!' }), opts({ dir: 'understand' }));
  assert.match(html, /data-say="nước!"/);
  assert.match(html, /<span class="pc-target" lang="vi">nước<\/span>/);
  assert.ok(!html.includes('>vatten<'));
  const back = cardHtml(face(), opts({ dir: 'understand', revealed: true }));
  assert.ok(back.includes('>vatten<'));
});

test('forms render only when present, marked as Vietnamese; there is no pronunciation line', () => {
  assert.ok(!cardHtml(face(), opts({ revealed: true })).includes('pc-forms'));
  const html = cardHtml(face({ forms: 'ly nước' }), opts({ revealed: true }));
  assert.match(html, /<div class="pc-forms" lang="vi">ly nước<\/div>/);
  for (const dir of ['say', 'understand']) assert.ok(!cardHtml(face(), opts({ dir, revealed: true })).includes('pc-hint'), dir);
});

test("a pattern card's back shows the chosen variant's form", () => {
  const html = cardHtml(face({ variant: { native: 'Kan jag få ___?', target: 'Cho con xin ___' }, note: 'artigt' }), opts({ revealed: true }));
  assert.match(html, /class="pc-variant"/);
  assert.ok(html.includes('Kan jag få ___?') && html.includes('<span class="pc-target" lang="vi">Cho con xin ___</span>'));
  assert.match(html, /class="pc-note"[^>]*>artigt</);
  assert.ok(!cardHtml(face(), opts({ revealed: true })).includes('pc-variant'));
});

test("a pattern card's front adds an example sentence in the front's language; a word card's front does not", () => {
  const example = { native: 'Jag vill dricka vatten.', target: 'Con muốn uống nước.' };
  const pattern = face({ native: 'Jag vill dricka ___', target: 'Con muốn uống ___', say: 'Con muốn uống  ', icon: null, variant: { native: 'Jag vill dricka ___', target: 'Con muốn uống ___' }, example });
  const say = cardHtml(pattern, opts());
  assert.match(say, /class="pc-front-ex"><div class="pc-native">Jag vill dricka vatten\.<\/div>/);
  assert.ok(!say.includes('Con muốn') && !say.includes('data-grade'), 'the Vietnamese waits for the answer');

  const understand = cardHtml(pattern, opts({ dir: 'understand' }));
  assert.match(understand, /class="pc-front-ex"><div class="pc-line"><span class="pc-target" lang="vi">Con muốn uống nước\.<\/span><button class="say" data-say="Con muốn uống nước\."/);
  assert.ok(!understand.includes('Jag vill'), 'the Swedish waits for the answer');

  const back = cardHtml(pattern, opts({ revealed: true }));
  assert.match(back, /class="pc-ex"><div class="pc-line"><span class="pc-target" lang="vi">Con muốn uống nước\.<\/span><button class="say" data-say="Con muốn uống nước\."/, 'the back keeps the example in Vietnamese');
  assert.ok(!cardHtml(face({ example }), opts()).includes('pc-front-ex'), "a word card's front has no example");
});

test('the unrevealed card keeps the answer row\'s place: hidden, inert, no data-grade', () => {
  const html = cardHtml(face(), opts({ canUndo: true }));
  assert.match(html, /<div class="grades grades-hold" aria-hidden="true">/);
  assert.equal((html.match(/<button class="grade [a-z]+" disabled tabindex="-1">/g) || []).length, 3);
  assert.ok(!html.includes('data-grade'));
  assert.ok(html.indexOf('grades-hold') < html.indexOf('data-act="undo"'), 'the row sits above Undo');
  assert.ok(!cardHtml(face(), opts({ revealed: true })).includes('grades-hold'));
});

test('Undo shows only when there is something to undo', () => {
  assert.ok(!cardHtml(face(), opts()).includes('data-act="undo"'));
  const html = cardHtml(face(), opts({ canUndo: true }));
  assert.match(html, /data-act="undo"/);
  assert.ok(html.includes('↶ Ångra'));
});

test('done: More while unseen cards remain; otherwise when the next review is', () => {
  const more = doneHtml({ newToday: 15, canMore: true, nextIn: 2 });
  assert.ok(more.includes('Det räcker för idag'));
  assert.ok(more.includes('15 nya kort idag'));
  assert.match(more, /data-act="more"/);
  assert.ok(more.includes('Fler nya kort'));
  assert.ok(!more.includes('Allt är klart här'));
  const caught = doneHtml({ newToday: 0, canMore: false, nextIn: 4 });
  assert.ok(!caught.includes('data-act="more"'));
  assert.ok(caught.includes('Allt är klart här. Nästa repetition om 4 dagar.'));
  const none = doneHtml({ newToday: 0, canMore: false, nextIn: null });
  assert.ok(!none.includes('Allt är klart här'));
});

test('done: Undo shows while the last answer can be undone', () => {
  assert.ok(!doneHtml({ newToday: 1, canMore: true, nextIn: null }).includes('data-act="undo"'));
  const html = doneHtml({ newToday: 1, canMore: true, nextIn: null, canUndo: true });
  assert.ok(html.includes('<button class="pc-undo" data-act="undo">↶ Ångra</button>'));
});

test("the window's practice section highlights each direction's last answer", () => {
  const html = recallHtml([
    { dir: 'say', label: 'SV → VI', st: { kind: 'due', days: 0 }, last: 'hard' },
    { dir: 'understand', label: 'VI → SV', st: { kind: 'new', days: 0 }, last: undefined },
  ]);
  assert.ok(html.includes('Övning'));
  assert.equal(html.match(/data-act="recall"/g).length, 8);
  assert.equal(html.match(/class="on"/g).length, 2);
  assert.match(html, /<button class="on" data-act="recall" data-dir="say" data-grade="hard">/);
  assert.match(html, /<button class="on" data-act="recall" data-dir="understand" data-grade="new">/);
  assert.ok(html.includes('Repetera idag') && html.includes('SV → VI'));
});

test('long intervals read in months', () => {
  assert.equal(intervalText(90), '~3 mån');
  assert.equal(intervalText(59), '~59 dagar');
  assert.equal(intervalText(0), 'idag');
  assert.equal(intervalText(1), '1 dag');
});

test('status and counts text', () => {
  assert.equal(statusText({ kind: 'new', days: 0 }), 'Ny');
  assert.equal(statusText({ kind: 'due', days: 0 }), 'Repetera idag');
  assert.equal(statusText({ kind: 'later', days: 5 }), 'Om 5 dagar');
  assert.equal(statusText({ kind: 'mastered', days: 30 }), 'Inlärd · om 30 dagar');
  assert.equal(statusText({ kind: 'later', days: 1 }), 'Om 1 dag');
  assert.equal(statusText({ kind: 'mastered', days: 1 }), 'Inlärd · om 1 dag');
  assert.equal(T.practice.caughtUp(1), 'Allt är klart här. Nästa repetition om 1 dag.');
  assert.equal(countsText(3, 12), '3 repetitioner · 12 nya');
});

test('the practice strings exist in T', () => {
  assert.equal(T.practice.modes.practice, 'Öva');
  assert.equal(T.practice.dirs.understand, 'VI → SV');
});

test('text is escaped', () => {
  const E = '<img src=x onerror=alert(1)>';
  const f = face({
    native: E, target: E, say: E, icon: E, forms: E, note: E,
    variant: { native: E, target: E }, example: { native: E, target: E },
  });
  const html =
    cardHtml(f, opts({ revealed: true })) +
    cardHtml(f, opts({ dir: 'understand' })) +
    recallHtml([{ dir: 'say', label: E, st: { kind: 'new', days: 0 }, last: 'new' }]);
  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
});
