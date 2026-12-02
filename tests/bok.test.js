import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOK } from '../data/bok.js';
import { englishWords, allStrings } from './english.js';
import { turkishWords } from './turkish.js';
import { NORTH_ONLY, ELDER_FORBIDDEN, BAN_NOUNS, syllableHits, foreignIn } from './vietnamese.js';

// The grammar book: Swedish pages with Southern Vietnamese examples. The pages in order, one
// row per chapter; the alphabet page comes first. Task 14 adds the rows for chapters 5–7 here,
// in CHAPTERS and in COVERAGE.
const IDS = [
  'letters', 'tones', 'vowels', 'consonants', 'southnorth', // Ljud och bokstäver
  'wordorder', 'noendings', 'la', 'co', // Meningen
  'people', 'elders', 'kin', 'birthorder', 'polite', 'pronouns', // Tilltal
  'classifiers', 'counting', 'plural', 'cua', 'this', 'very', 'compare', // Substantiv och beskrivningar
];
const CHAPTERS = ['Ljud och bokstäver', 'Meningen', 'Tilltal', 'Substantiv och beskrivningar'];
const KINDS = ['p', 'list', 'table', 'ex', 'tip', 'alphabet'];
const grammar = BOK.filter((s) => !s.blocks.some((b) => b.alphabet));
const examplesOf = (s) => s.blocks.filter((b) => b.ex).flatMap((b) => b.ex);

// Every string anywhere inside a value.
const strings = (v) =>
  typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
const wordCount = (s) => strings(s.blocks).join(' ').split(/\s+/).filter(Boolean).length;

test("the book's pages in order, the alphabet first", () => {
  assert.deepEqual(BOK.map((s) => s.id), IDS);
  assert.deepEqual(BOK[0].blocks, [{ alphabet: true }]);
});

test('every page is in a chapter; the chapters come in order, each in one run', () => {
  const runs = BOK.map((s) => s.chapter).filter((c, i, all) => i === 0 || c !== all[i - 1]);
  assert.deepEqual(runs, CHAPTERS);
});

test('every page has an icon, title, sub, chapter and blocks of the known kinds', () => {
  for (const s of BOK) {
    for (const k of ['id', 'icon', 'title', 'sub', 'chapter']) assert.ok(typeof s[k] === 'string' && s[k].trim(), `${s.id}.${k}`);
    assert.ok(Array.isArray(s.blocks) && s.blocks.length, s.id);
    for (const b of s.blocks) {
      const keys = Object.keys(b);
      assert.equal(keys.length, 1, `${s.id}: one kind per block (${keys})`);
      assert.ok(KINDS.includes(keys[0]), `${s.id}: unknown block kind ${keys[0]}`);
      if (b.p !== undefined) assert.ok(typeof b.p === 'string' && b.p.trim(), `${s.id}: p`);
      if (b.tip !== undefined) assert.ok(typeof b.tip === 'string' && b.tip.trim(), `${s.id}: tip`);
      if (b.list) assert.ok(b.list.length && b.list.every((i) => typeof i === 'string' && i.trim()), `${s.id}: list`);
      if (b.table) {
        const { head, rows } = b.table;
        assert.ok(head === null || Array.isArray(head), `${s.id}: table head`);
        assert.ok(Array.isArray(rows) && rows.length, `${s.id}: table rows`);
        const width = head ? head.length : rows[0].length;
        assert.ok(width <= 4, `${s.id}: ${width} table columns`);
        for (const r of rows) assert.ok(r.length === width && r.every((c) => typeof c === 'string'), `${s.id}: table row ${r}`);
      }
      if (b.ex) assert.ok(Array.isArray(b.ex), `${s.id}: ex`);
      if (b.alphabet !== undefined) assert.ok(b.alphabet === true && s.id === IDS[0], `${s.id}: alphabet`);
    }
  }
  assert.equal(new Set(BOK.map((s) => s.id)).size, BOK.length, 'ids are unique');
  assert.equal(new Set(BOK.map((s) => s.title)).size, BOK.length, 'titles are unique');
});

test('every grammar page has 2–5 examples, each a Vietnamese sentence and its Swedish meaning', () => {
  assert.equal(grammar.length, IDS.length - 1);
  for (const s of grammar) {
    const examples = examplesOf(s);
    assert.ok(examples.length >= 2 && examples.length <= 5, `${s.id}: ${examples.length} examples`);
    for (const pair of examples) {
      assert.ok(Array.isArray(pair) && pair.length === 2, `${s.id}: ${pair}`);
      for (const text of pair) assert.ok(typeof text === 'string' && text.trim(), `${s.id}: ${pair}`);
    }
  }
});

test('every grammar page has one tip, in 120–250 words', () => {
  for (const s of grammar) {
    assert.equal(s.blocks.filter((b) => b.tip !== undefined).length, 1, `${s.id} has one tip`);
    const words = wordCount(s);
    assert.ok(words >= 120 && words <= 250, `${s.id}: ${words} words`);
  }
});

// Points the plan and the spec name for a page: each must appear in it as a whole word (any
// case, without the * marks).
const COVERAGE = {
  tones: ['ngang', 'huyền', 'sắc', 'hỏi', 'ngã', 'nặng'],
  vowels: ['ă', 'â', 'ê', 'ô', 'ơ', 'ư'],
  consonants: ['d', 'gi', 'v', 'j', 'tr', 'ch', 's', 'x', 'nh', 'ng', 'ngh', 'ph', 'th', 'kh', 'qu'],
  southnorth: ['-n', '-ng', '-t', '-c', 'telefonens röst'],
  wordorder: ['nhà lớn', 'hôm qua'],
  noendings: ['ăn', 'rồi'],
  la: ['là', 'cô khỏe'],
  co: ['có', 'không có'],
  people: ['con', 'cháu', 'cô', 'chú', 'bác', 'anh', 'chị', 'em', 'ông', 'bà'],
  elders: ['con', 'cô', 'chú', 'dạ', 'ạ', 'bác'],
  kin: ['ba', 'má', 'bố', 'mẹ', 'cô', 'dì', 'chú', 'cậu', 'bác', 'nội', 'ngoại'],
  birthorder: ['Hai', 'Ba', 'Tư', 'Út', 'Một'],
  polite: ['dạ', 'ạ', 'dạ không', 'ừ', 'thưa'],
  pronouns: ['tôi', 'tui', 'mình', 'bạn', 'Nguyễn'],
  classifiers: ['con', 'cái', 'trái', 'người', 'đứa', 'quả'],
  counting: ['một', 'mốt', 'lăm', 'tư', 'bốn', 'ngàn', 'lẻ', 'mấy', 'bao nhiêu'],
  plural: ['những', 'các', 'mấy'],
  cua: ['của'],
  this: ['này', 'đó', 'kia', 'đây'],
  very: ['rất', 'lắm', 'quá', 'hơi'],
  compare: ['hơn', 'nhất', 'bằng'],
};
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasWord = (text, term) => new RegExp(`(?<![\\p{L}])${escapeRe(term.toLowerCase())}(?![\\p{L}])`, 'u').test(text);

test('the whole-word search finds Vietnamese words and not parts of others', () => {
  assert.ok(hasWord('con chào cô ạ.', 'ạ'));
  assert.ok(!hasWord('chị hai', 'ai'));
  assert.ok(hasWord('-n och -ng', '-n') && !hasWord('-ng', '-n'));
});

test('every page covers the points the plan and the spec name', () => {
  for (const [id, terms] of Object.entries(COVERAGE)) {
    const s = BOK.find((x) => x.id === id);
    assert.ok(s, `${id} exists`);
    const text = strings(s.blocks).join(' ').replaceAll('*', '').toLowerCase();
    for (const t of terms) assert.ok(hasWord(text, t), `${id}: ${t}`);
  }
});

test('every * mark is closed', () => {
  for (const text of strings(BOK)) {
    assert.equal((text.match(/\*/g) || []).length % 2, 0, text);
    assert.ok(!text.includes('**'), `an empty mark: ${text}`);
  }
});

test('the Vietnamese side of each example uses Vietnamese letters only', () => {
  const bad = grammar.flatMap((s) => examplesOf(s).filter(([vi]) => foreignIn(vi.replaceAll('*', '')).length).map(([vi]) => `${s.id}: ${vi}`));
  assert.deepEqual(bad, []);
});

test('no example uses a Northern-only word', () => {
  const bad = grammar.flatMap((s) => examplesOf(s).flatMap(([vi]) => syllableHits(vi, NORTH_ONLY).map((n) => `${s.id}: ${n} ← ${vi}`)));
  assert.deepEqual(bad, []);
});

// An example is said to an older relative unless its Swedish ends by saying who else hears it.
const NOT_TO_ELDERS = ['(till en främling)', '(bland jämnåriga)', '(till din flickvän)', '(till ett barn)', '(till en yngre)'];
const toElders = ([, sv]) => !NOT_TO_ELDERS.some((m) => sv.endsWith(m));

test('no example to an older relative uses tôi, bạn, tao or mày', () => {
  assert.ok(toElders(['Con chào cô ạ.', 'Hej!']) && !toElders(['Tôi là người Thụy Điển.', 'Jag är svensk. (till en främling)']));
  const bad = grammar.flatMap((s) =>
    examplesOf(s).filter(toElders).flatMap(([vi]) => syllableHits(vi, ELDER_FORBIDDEN, BAN_NOUNS).map((w) => `${s.id}: ${w} ← ${vi}`)),
  );
  assert.deepEqual(bad, []);
});

test('the examples take the forms of address from ADDRESS', () => {
  const src = readFileSync(new URL('../data/bok.js', import.meta.url), 'utf8');
  assert.match(src, /import \{ ADDRESS as A \} from '\.\/address\.js';/);
});

// The Vietnamese examples (the first of each pair) are left out: they are the thing being taught.
test('the Swedish text of the book has no English and no Turkish', () => {
  const swedish = allStrings(BOK.map((s) => [s.title, s.sub, s.chapter, s.blocks.map((b) => (b.ex ? b.ex.map((e) => e[1]) : b))]));
  assert.deepEqual(swedish.flatMap((t) => englishWords(t).map((w) => `${w} ← ${t}`)), []);
  assert.deepEqual(swedish.flatMap((t) => turkishWords(t).map((w) => `${w} ← ${t}`)), []);
});

// A cross-reference reads "sidan *Titel*".
test('every cross-reference names a page of the book', () => {
  const titles = new Set(BOK.map((s) => s.title));
  const refs = strings(BOK.map((s) => s.blocks)).flatMap((t) => [...t.matchAll(/sidan \*([^*]+)\*/g)].map((m) => m[1]));
  assert.ok(refs.length >= 5, `${refs.length} cross-references`);
  assert.deepEqual(refs.filter((r) => !titles.has(r)), []);
});
