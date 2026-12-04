import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { reviewRows, toCsv, HEAD } from '../tools/review.mjs';
import { WORDS, CATEGORIES } from '../data/words.js';
import { PATTERNS } from '../data/patterns.js';
import { BOK } from '../data/bok.js';
import { LETTERS, COMBOS, TONES } from '../data/alfabet.js';
import { ADDRESS as A } from '../data/address.js';
import { fill, fits } from '../js/combine.js';
import { capVi } from '../js/viet.js';

// The spreadsheet his girlfriend checks: every piece of Vietnamese in the app, each once.
const data = { words: WORDS, patterns: PATTERNS, book: BOK, categories: CATEGORIES, alphabet: { LETTERS, COMBOS, TONES } };
const rows = reviewRows(data);
const [TYP, VAR, VI, SV, NOTE, FIX] = [0, 1, 2, 3, 4, 5];
const TYPES = ['Ord', 'Exempel', 'Mönster', 'Byggd mening', 'Bok'];

// The places a row stands for: Var lists them with | between, and a place of another type than
// the row's own starts with its type ("Bok: Släktorden").
const placesOf = (r) =>
  r[VAR].split(' | ').map((p) => {
    const typ = TYPES.find((t) => p.startsWith(`${t}: `));
    return typ ? [typ, p.slice(typ.length + 2)] : [r[TYP], p];
  });
const at = (r, typ, where) => placesOf(r).some(([t, w]) => t === typ && w === where);
const find = (typ, where, vi, sv) => rows.find((r) => r[VI] === vi && (sv === undefined || r[SV] === sv) && at(r, typ, where));
const has = (...args) => Boolean(find(...args));

test('the headings are Swedish and every row has them all, as text', () => {
  assert.deepEqual(HEAD, ['Typ', 'Var', 'Vietnamesiska', 'Svenska', 'Anteckning', 'Rättelse']);
  assert.ok(rows.length > 1000);
  for (const r of rows) {
    assert.equal(r.length, HEAD.length, r.join(' | '));
    assert.ok(r.every((f) => typeof f === 'string'), r.join(' | '));
    assert.ok(r[TYP] && r[VAR] && r[VI], `type, place and Vietnamese: ${r.join(' | ')}`);
  }
  assert.deepEqual([...new Set(rows.map((r) => r[TYP]))].sort(), [...TYPES].sort());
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

test('each Vietnamese and Swedish pair is one row, with every place it is in listed in Var', () => {
  const pairs = rows.map((r) => `${r[VI]}\n${r[SV]}`);
  assert.equal(new Set(pairs).size, rows.length);
  // dạ is a word and the example of d on the letters page: one row, two places.
  const da = find('Ord', 'Fraser', 'dạ', 'ja (artigt)');
  assert.equal(da[VAR], 'Fraser | Bok: Bokstäver och toner');
  assert.ok(da[NOTE].includes('Bokstaven d'), 'the notes of both places');
});

const topicOf = (w) => CATEGORIES.find((c) => c.id === w.cat).label;

test('every word is a row, under its topic, with its Swedish, its note and its Northern word', () => {
  for (const w of WORDS) {
    const row = find('Ord', topicOf(w), w.vi);
    assert.ok(row, w.id);
    assert.equal(row[SV], w.gloss || w.sv, w.id);
    if (w.note) assert.ok(row[NOTE].includes(w.note), `${w.id}: note`);
    if (w.north) assert.ok(row[NOTE].includes(w.north), `${w.id}: north`);
  }
});

test("a word's own example is a row under its topic, and says which word it is for", () => {
  const withEx = WORDS.filter((w) => w.ex);
  assert.ok(withEx.length > 0);
  for (const w of withEx) {
    const row = find('Exempel', topicOf(w), w.ex[0], w.ex[1]);
    assert.ok(row, w.id);
    assert.ok(row[NOTE].includes(`Exempel till ${w.vi}`), `${w.id}: ${row[NOTE]}`);
  }
});

test('every pattern variant and every one of its examples is a row under the pattern headline; an example names its variant', () => {
  for (const p of PATTERNS) {
    assert.ok(has('Mönster', p.sv, p.vi), `${p.id}: headline`);
    for (const v of p.variants) {
      assert.ok(has('Mönster', p.sv, v.vi, v.sv), `${p.id}: ${v.vi}`);
      for (const [vi, sv] of v.ex) {
        const row = find('Exempel', p.sv, vi, sv);
        assert.ok(row, `${p.id}: ${vi}`);
        assert.ok(row[NOTE].includes(`Exempel till ${v.vi}`), `${p.id}: ${vi}: ${row[NOTE]}`);
      }
    }
  }
});

test('every template is shown filled with one or two of its words, so every variant with templates has a sample', () => {
  const built = rows.filter((r) => placesOf(r).some(([t]) => t === 'Byggd mening'));
  for (const p of PATTERNS) {
    for (const v of p.variants) {
      const words = WORDS.filter((w) => fits(v.slot || p.slot, w));
      for (const [vi, sv] of v.t) {
        const filled = new Set(words.map((w) => fill({ vi, sv }, w)).map((f) => `${f.vi}|${f.sv}`));
        const n = built.filter((r) => at(r, 'Byggd mening', p.sv) && filled.has(`${r[VI]}|${r[SV]}`)).length;
        assert.ok(n >= 1 && n <= 2, `${p.id}: ${vi} has ${n}`);
      }
    }
  }
  assert.ok(built.every((r) => r[NOTE].includes('i mallen: ') && r[NOTE].includes('___')), 'the note shows the template');
});

test('every example of the book is a row under its page title, the letters page too', () => {
  for (const s of BOK) {
    for (const b of s.blocks.filter((x) => x.ex)) for (const [vi, sv] of b.ex) assert.ok(has('Bok', s.title, vi, sv), `${s.id}: ${vi}`);
  }
  const letters = BOK.find((s) => s.blocks.some((b) => b.alphabet)).title;
  const alphabet = [...LETTERS.map((l) => l.ex), ...COMBOS.flatMap((c) => c.ex), ...TONES.flatMap((t) => t.ex)];
  for (const [vi, sv] of alphabet) assert.ok(has('Bok', letters, vi, sv), vi);
});

// A letter Swedish does not have: Vietnamese, even in a cell with Swedish in it.
const VI_LETTER = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/iu;
const unstar = (s) => s.replaceAll('*', '');

// A row's cells as the tool split them: the Vietnamese ones and the Swedish ones.
const cellsOf = (r) => [r[VI].split(' | '), r[SV] ? r[SV].split(' | ') : []];
const sameCells = (a, b) => [...a].sort().join('\n') === [...b].sort().join('\n');

test('every table row of the book with Vietnamese in it is a row: its cells, under the page title, with the column headings', () => {
  let n = 0;
  for (const s of BOK) {
    for (const { table } of s.blocks.filter((b) => b.table)) {
      const sides = table.head.map(() => new Set());
      for (const cells of table.rows.filter((r) => r.some((c) => VI_LETTER.test(c)))) {
        n++;
        const want = cells.map(unstar);
        const row = rows.find((r) => at(r, 'Bok', s.title) && r[NOTE].includes(`Tabell: ${table.head.join(' | ')}`) && sameCells(cellsOf(r).flat(), want));
        assert.ok(row, `${s.id}: ${cells.join(' | ')}`);
        want.forEach((c, i) => sides[i].add(cellsOf(row)[0].includes(c) ? 'vi' : 'sv'));
      }
      // A column is Vietnamese or Swedish, the same in every row.
      assert.ok(sides.every((x) => x.size <= 1), `${s.id}: ${table.head.join(' | ')}: ${sides.map((x) => [...x]).join(' | ')}`);
      assert.ok(sides.some((x) => x.has('vi')), `${s.id}: a Vietnamese column`);
    }
  }
  assert.ok(n >= 130, `${n} table rows`);
  const tableRow = (title, vi, sv) => rows.some((r) => at(r, 'Bok', title) && r[NOTE].includes('Tabell: ') && r[VI] === vi && r[SV] === sv);
  // The address and kinship tables, and words with no marks: con, em, anh.
  const kin = rows.find((r) => r[VI].includes('thím (gift med chú)'));
  assert.ok(kin && at(kin, 'Bok', 'Släktorden'));
  assert.ok(tableRow('Jag och du i familjen', 'em | anh', 'yngre än du'));
  // A Swedish cell that names a Vietnamese word stays Swedish; a Vietnamese example with its Swedish stays Vietnamese.
  assert.ok(tableRow('Tonerna', 'ã | ngã', 'precis som hỏi'));
  assert.ok(tableRow('Klockan', 'ba giờ thiếu mười', 'tio i tre (i norr kém)'));
  assert.ok(tableRow('Klassord', 'trái | trái xoài, en mango', 'frukt (i norr quả)'));
  assert.ok(tableRow('Vokaler med tecken', 'ă | ăn, äta', 'a i katt, kort och snabbt'));
});

// The phrases a page's text marks with *stars*, the way she reads them.
const norm = (s) => s.toLocaleLowerCase('vi').replace(/[\s.!?…,]+$/u, '').trim();
const textsOf = (b) => b.list || [b.p, b.tip].filter((x) => typeof x === 'string');

test("every Vietnamese phrase in the book's text is a row once, unless it already is one", () => {
  const titles = new Set(BOK.flatMap((s) => [s.title, s.chapter]));
  // Letters and letter groups (ă, gi, -ng) are spelling, not phrases.
  const units = new Set([...LETTERS.map((l) => l.ch), ...COMBOS.flatMap((c) => c.title.split(' / '))]);
  const known = new Set(rows.map((r) => norm(r[VI])));
  const phrases = BOK.flatMap((s) => s.blocks.flatMap(textsOf).flatMap((t) => [...t.matchAll(/\*([^*]+)\*/g)].map((m) => m[1])));
  const vietnamese = phrases.filter((x) => VI_LETTER.test(x) && !titles.has(x) && !units.has(x) && !x.startsWith('-'));
  assert.ok(vietnamese.length > 100);
  assert.deepEqual(vietnamese.filter((x) => !known.has(norm(x))), []);

  const inText = rows.filter((r) => r[NOTE].startsWith('I texten: '));
  assert.ok(inText.length > 100, `${inText.length} phrases`);
  for (const r of inText) {
    assert.equal(rows.filter((x) => norm(x[VI]) === norm(r[VI])).length, 1, `${r[VI]} once`);
    assert.ok(placesOf(r).every(([t]) => t === 'Bok'), r[VAR]);
  }
  for (const vi of ['Cái này của ai vậy ạ?', 'một trăm lẻ năm', 'ba ly cà phê', 'anh Erik']) {
    const row = inText.find((r) => r[VI] === vi);
    assert.ok(row, vi);
    assert.ok(row[NOTE].includes(vi), `${vi}: the sentence it is in`);
  }
  // Swedish words in stars are not Vietnamese.
  for (const sv of ['handlade jag', 'går vi', 'är']) assert.ok(!rows.some((r) => r[VI] === sv), sv);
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

test('the BOM is written as an escape, never as an invisible character in the code', () => {
  const bom = String.fromCharCode(0xfeff);
  for (const file of ['../tools/review.mjs', './review.test.js']) {
    assert.ok(!readFileSync(new URL(file, import.meta.url), 'utf8').includes(bom), file);
  }
});

test('the file is UTF-8 with a BOM and ; between fields, for Swedish Excel and Google Sheets', () => {
  const csv = toCsv([['Ord', 'Mat', 'phở', 'nudelsoppa', '', '']]);
  assert.ok(csv.startsWith('\u{FEFF}'));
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
