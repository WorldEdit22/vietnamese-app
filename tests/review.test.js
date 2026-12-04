import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewRows, toCsv, HEAD } from '../tools/review.mjs';
import { WORDS, CATEGORIES } from '../data/words.js';
import { PATTERNS } from '../data/patterns.js';
import { BOK } from '../data/bok.js';
import { LETTERS, COMBOS, TONES } from '../data/alfabet.js';
import { ADDRESS as A } from '../data/address.js';
import { fill, fits } from '../js/combine.js';
import { capVi } from '../js/viet.js';

// The spreadsheet his girlfriend checks: every piece of Vietnamese in the app, one per row.
const data = { words: WORDS, patterns: PATTERNS, book: BOK, categories: CATEGORIES, alphabet: { LETTERS, COMBOS, TONES } };
const rows = reviewRows(data);
const [TYP, VAR, VI, SV, NOTE, FIX] = [0, 1, 2, 3, 4, 5];
const ofType = (typ) => rows.filter((r) => r[TYP] === typ);
const has = (typ, where, vi, sv) => rows.some((r) => r[TYP] === typ && r[VAR] === where && r[VI] === vi && (sv === undefined || r[SV] === sv));

test('the headings are Swedish and every row has them all, as text', () => {
  assert.deepEqual(HEAD, ['Typ', 'Var', 'Vietnamesiska', 'Svenska', 'Anteckning', 'Rättelse']);
  assert.ok(rows.length > 1000);
  for (const r of rows) {
    assert.equal(r.length, HEAD.length, r.join(' | '));
    assert.ok(r.every((f) => typeof f === 'string'), r.join(' | '));
    assert.ok(r[TYP] && r[VAR] && r[VI], `type, place and Vietnamese: ${r.join(' | ')}`);
  }
  assert.deepEqual([...new Set(rows.map((r) => r[TYP]))].sort(), ['Bok', 'Byggd mening', 'Exempel', 'Mönster', 'Ord']);
});

test('the correction column is empty', () => {
  assert.deepEqual(rows.filter((r) => r[FIX] !== ''), []);
});

test('nothing is left unfilled: no template gaps, no ${, no undefined', () => {
  const bad = rows.filter((r) => r.some((f) => /\$\{|[{}]|undefined|null|NaN|\[object/.test(f)));
  assert.deepEqual(bad, []);
  // The forms of address come out as he says them.
  assert.ok(rows.some((r) => r[VI] === capVi(`${A.me} chào ${A.you} ạ`)));
});

const topicOf = (w) => CATEGORIES.find((c) => c.id === w.cat).label;

test('every word is a row, under its topic, with its Swedish, its note and its Northern word', () => {
  for (const w of WORDS) {
    const row = rows.find((r) => r[TYP] === 'Ord' && r[VAR] === topicOf(w) && r[VI] === w.vi);
    assert.ok(row, w.id);
    assert.equal(row[SV], w.gloss || w.sv, w.id);
    if (w.note) assert.ok(row[NOTE].includes(w.note), `${w.id}: note`);
    if (w.north) assert.ok(row[NOTE].includes(w.north), `${w.id}: north`);
  }
  assert.equal(ofType('Ord').length, WORDS.length);
});

test("a word's own example is a row under its topic", () => {
  const withEx = WORDS.filter((w) => w.ex);
  assert.ok(withEx.length > 0);
  for (const w of withEx) assert.ok(has('Exempel', topicOf(w), w.ex[0], w.ex[1]), w.id);
});

test('every pattern variant and every one of its examples is a row under the pattern headline', () => {
  for (const p of PATTERNS) {
    assert.ok(has('Mönster', p.sv, p.vi), `${p.id}: headline`);
    for (const v of p.variants) {
      assert.ok(has('Mönster', p.sv, v.vi, v.sv), `${p.id}: ${v.vi}`);
      for (const [vi, sv] of v.ex) assert.ok(has('Exempel', p.sv, vi, sv), `${p.id}: ${vi}`);
    }
  }
});

test('every template is shown filled with one or two of its words, so every variant with templates has a sample', () => {
  const built = ofType('Byggd mening');
  for (const p of PATTERNS) {
    for (const v of p.variants) {
      const words = WORDS.filter((w) => fits(v.slot || p.slot, w));
      for (const [vi, sv] of v.t) {
        const filled = new Set(words.map((w) => fill({ vi, sv }, w)).map((f) => `${f.vi}|${f.sv}`));
        const n = built.filter((r) => r[VAR] === p.sv && filled.has(`${r[VI]}|${r[SV]}`)).length;
        assert.ok(n >= 1 && n <= 2, `${p.id}: ${vi} has ${n}`);
      }
    }
  }
  assert.ok(built.every((r) => r[NOTE].includes('___')), 'the note shows the template');
});

test('every example of the book is a row under its page title, the letters page too', () => {
  for (const s of BOK) {
    for (const b of s.blocks.filter((x) => x.ex)) for (const [vi, sv] of b.ex) assert.ok(has('Bok', s.title, vi, sv), `${s.id}: ${vi}`);
  }
  const letters = BOK.find((s) => s.blocks.some((b) => b.alphabet)).title;
  const alphabet = [...LETTERS.map((l) => l.ex), ...COMBOS.flatMap((c) => c.ex), ...TONES.flatMap((t) => t.ex)];
  for (const [vi, sv] of alphabet) assert.ok(has('Bok', letters, vi, sv), vi);
});

test('the rows come out the same every time, with no randomness', () => {
  const random = Math.random;
  Math.random = () => {
    throw new Error('Math.random');
  };
  try {
    assert.deepEqual(reviewRows(data), rows);
  } finally {
    Math.random = random;
  }
});

test('the file is UTF-8 with a BOM and ; between fields, for Swedish Excel and Google Sheets', () => {
  const csv = toCsv([['Ord', 'Mat', 'phở', 'nudelsoppa', '', '']]);
  assert.ok(csv.startsWith('﻿'));
  const lines = csv.slice(1).split('\r\n');
  assert.equal(lines[0], HEAD.join(';'));
  assert.equal(lines[1], 'Ord;Mat;phở;nudelsoppa;;');
});

test('a field with ; or " or a line break is quoted, and its quotes doubled', () => {
  const csv = toCsv([['a;b', 'säg "hej"', 'rad\nrad', 'vanlig', '', '']]);
  assert.equal(csv.slice(1).split('\r\n')[1], '"a;b";"säg ""hej""";"rad\nrad";vanlig;;');
});

test('a field a spreadsheet would read as a formula gets a space first, so it stays text', () => {
  // The Swedish of của, "-s, av (ägande)", would show as #NAMN? in Excel.
  const csv = toCsv([['=1+1', '+46', '-s, av', '@x', 'a-b', '']]);
  assert.equal(csv.slice(1).split('\r\n')[1], ' =1+1; +46; -s, av; @x;a-b;');
});
