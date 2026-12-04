import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { WORDS, CATEGORIES, TYPES } from '../data/words.js';
import { PATTERNS, GROUPS, ORDER } from '../data/patterns.js';
import { BOK } from '../data/bok.js';
import { ADDRESS as A } from '../data/address.js';
import { svForm } from '../js/svenska.js';
import { viForm, capVi } from '../js/viet.js';
import { fill, fits } from '../js/combine.js';
import { englishWords, allStrings } from './english.js';
import { turkishWords } from './turkish.js';
import { NORTH_ONLY, ELDER_FORBIDDEN, BAN_NOUNS, BY_ELDERS, syllables, gaps, syllableHits, foreign, foreignIn, toHim } from './vietnamese.js';

// ---------- Southern words and forms of address ----------

// NORTH_ONLY (Northern words the South says otherwise), ELDER_FORBIDDEN, BAN_NOUNS, the
// syllable search and the letter check live in tests/vietnamese.js, shared with the book's test.

test('the syllable check finds whole syllables and sequences, and skips bạn as a noun', () => {
  assert.deepEqual(syllableHits('Tôi thích bạn gái của tôi.', ELDER_FORBIDDEN, BAN_NOUNS), ['tôi']);
  assert.deepEqual(syllableHits('Bạn ăn cơm chưa?', ELDER_FORBIDDEN, BAN_NOUNS), ['bạn']);
  assert.deepEqual(syllableHits('Đây là bạn gái con, còn đây là người bạn.', ELDER_FORBIDDEN, BAN_NOUNS), []);
  assert.deepEqual(syllableHits('Con đi ô tô.', NORTH_ONLY), ['ô tô']);
  assert.deepEqual(syllableHits('Ô của con đâu? Con thích tô phở.', NORTH_ONLY), [], 'ô and tô alone are not ô tô');
  assert.deepEqual(syllableHits('Cho con xin cái muỗng, không phải cái thìa.', NORTH_ONLY), ['thìa']);
  assert.deepEqual(syllableHits('Trái bơ, bơ sữa', ['bố']), [], 'marks count: bơ is not bố');
});

// Every piece of Vietnamese in the words and patterns, as [where, text]. Notes are Swedish and
// `north` is the Northern word, so both are left out.
function vietnameseStrings() {
  const out = [];
  for (const w of WORDS) {
    out.push([w.id, w.vi]);
    if (w.cl) out.push([`${w.id} cl`, w.cl]);
    if (w.ex) out.push([`${w.id} ex`, w.ex[0]]);
  }
  for (const p of PATTERNS) {
    out.push([p.id, p.vi]);
    for (const v of p.variants) {
      out.push([`${p.id} variant`, v.vi]);
      for (const [vi] of v.ex) out.push([`${p.id} ex`, vi]);
      for (const [vi] of v.t) out.push([`${p.id} template`, gaps(vi)]);
    }
  }
  return out;
}

// The letter check (foreign, foreignIn and its LOANWORDS) is in tests/vietnamese.js.
test('the letter check knows Vietnamese from Swedish and Turkish', () => {
  assert.deepEqual(foreign('Đường phố Sài Gòn, ngày 2/9! Ừ, được.'), []);
  assert.deepEqual(foreign('Tack så mycket, smörgås, şey, wifi'), ['å', 'ö', 'å', 'ş', 'w', 'f']);
  assert.deepEqual(foreign('cà phê'.normalize('NFD')), ['̀', '̂'], 'marks must be precomposed');
});

test('the letter check lets the listed loanwords through, and nothing else', () => {
  assert.deepEqual(foreignIn('Mật khẩu wifi là gì ạ? Có Wifi không? Có Zalo không?'), []);
  assert.deepEqual(foreignIn('Một, hai, ba, zô!'), ['z'], 'zô is not listed: the South writes dô');
  assert.deepEqual(foreignIn('Con xài Facebook.'), ['F'], 'Facebook is not listed');
  assert.deepEqual(foreignIn('wifiz'), ['w', 'f', 'z'], 'only the whole word');
});

test('Vietnamese strings use only Vietnamese letters and punctuation', () => {
  const north = WORDS.filter((w) => w.north).map((w) => [`${w.id} north`, w.north]);
  const bad = [...vietnameseStrings(), ...north].filter(([, s]) => foreignIn(s).length).map(([where, s]) => `${where}: ${s} (${foreignIn(s).join(' ')})`);
  assert.deepEqual(bad, []);
});

test('no Northern-only word outside `north` and the notes', () => {
  const bad = vietnameseStrings().flatMap(([where, s]) => syllableHits(s, NORTH_ONLY).map((n) => `${where}: ${n} ← ${s}`));
  assert.deepEqual(bad, []);
});

const TO = ['elder', 'grand', 'peer', 'partner', 'child'];
const toElders = (v) => !v.to || v.to === 'elder' || v.to === 'grand';

test("every variant's `to` is known; elder is the default", () => {
  const bad = PATTERNS.flatMap((p) => p.variants.filter((v) => v.to !== undefined && !TO.includes(v.to)).map((v) => `${p.id}: ${v.to}`));
  assert.deepEqual(bad, []);
});

test('nothing said to an older relative uses tôi, bạn, tao or mày', () => {
  const bad = [];
  for (const p of PATTERNS) {
    const texts = (v) => [v.vi, ...v.ex.map((e) => e[0]), ...v.t.map((t) => t[0])];
    const elderTexts = [...(toElders(p.variants[0]) ? [p.vi] : []), ...p.variants.filter(toElders).flatMap(texts)];
    for (const s of elderTexts) for (const hit of syllableHits(s, ELDER_FORBIDDEN, BAN_NOUNS)) bad.push(`${p.id}: ${hit} ← ${s}`);
  }
  assert.deepEqual(bad, []);
});

test('the data never spells out the forms of address; it takes them from ADDRESS', () => {
  for (const file of ['words.js', 'patterns.js']) {
    const src = readFileSync(new URL(`../data/${file}`, import.meta.url), 'utf8').toLocaleLowerCase('vi');
    assert.ok(!src.includes(A.you), `${file} spells out "${A.you}"`);
    assert.ok(src.includes('address.js'), `${file} imports ADDRESS`);
  }
});

// Only data/address.js and the book's Tilltal chapter, which teaches them, name the forms of
// address. Every other text, for a person or for the AI, builds them from ADDRESS, so one edit
// in address.js changes them everywhere. The woman's and the man's word named as a pair (cô /
// chú, cô eller chú, "cô" … "chú") tell the reader what to call them; in a phrase or a list of
// kin they are vocabulary (cô dâu chú rể, cô, chú och bác).
test('no module but address.js and the Tilltal chapter spells out the forms of address', () => {
  const word = (w) => `(?<!\\p{L})${w}(?!\\p{L})`;
  const pair = `${word(A.youF)}(?:\\s*(?:/|eller|och|or|and)\\s*|"[^"\\n]{0,30}")"?${word(A.youM)}`;
  const spelled = new RegExp(`${word(A.you)}|${pair}`, 'iu');
  assert.ok(['Cô chú khỏe không?', 'dem cô eller chú', '(tôi / bạn) och cô / chú', '"cô" for one woman, "chú"'].every((s) => spelled.test(s)));
  assert.ok(!['cô giáo, en lärare', 'chú ý, se upp', 'Chúc cô dâu chú rể!', 'ông nội, bà nội, cô, chú och bác'].some((s) => spelled.test(s)));
  const tilltal = new Set(BOK.filter((s) => s.chapter === 'Tilltal').map((s) => s.id));
  assert.ok(tilltal.has('elders'), 'the chapter is found');
  const bad = [];
  for (const dir of ['js', 'data']) {
    for (const file of readdirSync(new URL(`../${dir}/`, import.meta.url))) {
      if (`${dir}/${file}` === 'data/address.js') continue;
      let src = readFileSync(new URL(`../${dir}/${file}`, import.meta.url), 'utf8');
      // The book's pages each start with "  {" and "    id: '…'" on the next line.
      if (`${dir}/${file}` === 'data/bok.js') {
        const pages = src.split(/\r?\n(?= {2}\{\r?\n {4}id: ')/);
        assert.ok(pages.length > BOK.length, 'the book splits into its pages');
        src = pages.filter((page) => !tilltal.has(page.match(/^ {2}\{\r?\n {4}id: '([^']+)'/)?.[1])).join('\n');
      }
      for (const line of src.split(/\r?\n/)) if (spelled.test(line)) bad.push(`${dir}/${file}: ${line.trim()}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('talking to older relatives is the default', () => {
  assert.deepEqual(A, { me: 'con', you: 'cô chú', youF: 'cô', youM: 'chú', youSv: 'ni' });
  assert.equal(PATTERNS[0].id, 'greet');
  assert.equal(PATTERNS[0].vi, capVi(`${A.me} chào ${A.you} ạ`));
  assert.equal(PATTERNS[0].vi, 'Con chào cô chú ạ');
});

// ---------- words ----------

const catIds = new Set(CATEGORIES.map((c) => c.id));
const word = (id) => {
  const w = WORDS.find((x) => x.id === id);
  assert.ok(w, `missing word ${id}`);
  return w;
};

test('the topics, in order', () => {
  assert.deepEqual(
    CATEGORIES.map((c) => `${c.id} ${c.label} ${c.icon}`),
    [
      'phrases Fraser 💬', 'family Familj och tilltal 👪', 'people Människor 🧑', 'basics Småord 🔤',
      'actions Vardagliga verb 🏃', 'describe Beskrivande ord 🎨', 'food Mat 🍜', 'drinks Dryck 🥤',
      'meal Vid bordet 🥢', 'home Hemma 🏠', 'occasions Högtider och fester 🧧', 'body Kropp och hälsa 🩺',
      'feelings Känslor 💛', 'time Tid och dagar 🕒', 'numbers Siffror 🔢', 'weather Väder 🌦️',
      'travel Att ta sig fram 🛵', 'market Marknad och pengar 🛒', 'countryside På landet 🌾',
      'sweden Sverige och jag ❄️', 'work Arbete och skola 💼',
    ],
  );
  assert.deepEqual(Object.keys(TYPES), ['noun', 'verb', 'adj', 'adv', 'phrase', 'other']);
});

test('word ids are unique and made from topic and Vietnamese', () => {
  const seen = new Set();
  for (const w of WORDS) {
    assert.equal(w.id, `${w.cat}:${w.vi}`);
    assert.ok(!seen.has(w.id), `duplicate word id ${w.id}`);
    seen.add(w.id);
  }
});

test('every word has vi, sv, a known type and topic, and p 1–3', () => {
  for (const w of WORDS) {
    assert.ok(w.vi && w.sv, `${w.id} needs vi and sv`);
    assert.ok(TYPES[w.type], `${w.id} has unknown type ${w.type}`);
    assert.ok(catIds.has(w.cat), `${w.id} has unknown topic ${w.cat}`);
    assert.ok([1, 2, 3].includes(w.p), `${w.id} needs p 1, 2 or 3`);
  }
});

// What he calls himself and the relatives he will meet comes among the first words: bác too, for
// anyone older than her parents (the book's page *Med äldre släktingar*).
test('the words he addresses relatives with are p 1', () => {
  const kin = WORDS.filter((w) => w.cat === WORDS.find((x) => x.vi === A.youF).cat);
  const forms = [A.me, A.youF, A.youM, 'bác', 'ông', 'bà', 'dì', 'cậu', 'anh', 'chị', 'em', 'cháu'];
  assert.deepEqual(forms.filter((vi) => kin.find((w) => w.vi === vi)?.p !== 1).map((vi) => `${vi}: p ${kin.find((w) => w.vi === vi)?.p}`), []);
});

test('nouns that go into sentences have en/ett unless they are names or mass nouns', () => {
  const bad = WORDS.filter((w) => w.type === 'noun' && !w.nc && !w.prop && !w.m && !['en', 'ett'].includes(w.g)).map((w) => w.id);
  assert.deepEqual(bad, []);
  assert.deepEqual(WORDS.filter((w) => w.g !== undefined && !['en', 'ett'].includes(w.g)).map((w) => w.id), []);
});

test('verbs have vg 1/2/3 or a three-form vf', () => {
  const bad = WORDS.filter((w) => w.type === 'verb' && ![1, 2, 3].includes(w.vg) && !(Array.isArray(w.vf) && w.vf.length === 3)).map((w) => w.id);
  assert.deepEqual(bad, []);
});

test('a classifier is one Vietnamese syllable, on a noun', () => {
  const bad = WORDS.filter((w) => w.cl !== undefined && (w.type !== 'noun' || syllables(w.cl).length !== 1 || syllables(w.cl)[0] !== w.cl)).map((w) => w.id);
  assert.deepEqual(bad, []);
});

// The word window shows the classifier phrase (ly nước), so the learner must be told what it is.
test('every classifier a word shows is explained in a note of a word that uses it', () => {
  const classifiers = [...new Set(WORDS.filter((w) => w.cl).map((w) => w.cl))];
  const explained = (cl) => WORDS.some((w) => w.cl === cl && w.note && syllables(w.note).includes(cl));
  assert.deepEqual(classifiers.filter((cl) => !explained(cl)), []);
});

// A mass noun's container is said in Swedish too: ly nước is "ett glas vatten", never just "vatten".
test('a mass noun served in a container has its Swedish container, en/ett and a noun', () => {
  const bad = WORDS.filter((w) => (w.m && w.cl ? !/^(en|ett) [a-zåäö]+$/.test(w.svcl || '') : w.svcl !== undefined && !w.cl)).map((w) => w.id);
  assert.deepEqual(bad, []);
});

const SV_FORMS = { noun: ['en', 'def', 'pl', 'pld', 'gen'], verb: ['pres', 'past', 'sup', 'imp'], adj: ['t', 'a'] };

test('every Swedish form and every Vietnamese form of every word is a real string', () => {
  const bad = [];
  for (const w of WORDS) {
    for (const f of SV_FORMS[w.type] || []) {
      const s = svForm(w, f);
      if (!s || /undefined/.test(s)) bad.push(`${w.id} ${f}: ${s}`);
    }
    if (w.type === 'noun') for (const f of ['', 'cl', 'mot']) if (/undefined/.test(viForm(w, f))) bad.push(`${w.id} ${f}`);
  }
  assert.deepEqual(bad, []);
});

// A card's front shows the label (gloss, else sv): two words with the same label could not be
// told apart in SV → VI.
test('no two words share a Swedish label', () => {
  const seen = new Map();
  const bad = [];
  for (const w of WORDS) {
    const label = w.gloss || w.sv;
    if (seen.has(label)) bad.push(`${label}: ${seen.get(label)}, ${w.id}`);
    else seen.set(label, w.id);
  }
  assert.deepEqual(bad, []);
});

// Ids are topic:vi, so the same spelling in two topics makes two cards with the same front.
// Only real homonyms may do that: the numbers and the birth-order names (ba is also pappa,
// năm also a year), không (not; zero), cổ (hon; neck), thơm (pineapple; fragrant) and đường
// (sugar at the table; the road in travel).
const HOMONYMS = ['ba', 'hai', 'tư', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'không', 'cổ', 'thơm', 'đường'];

test('a Vietnamese spelling belongs to one topic, apart from the listed homonyms', () => {
  const topics = new Map();
  for (const w of WORDS) {
    const k = w.vi.toLocaleLowerCase('vi');
    topics.set(k, new Set([...(topics.get(k) || []), w.cat]));
  }
  const bad = [...topics].filter(([k, cats]) => cats.size > 1 && !HOMONYMS.includes(k)).map(([k, cats]) => `${k}: ${[...cats].join(', ')}`);
  assert.deepEqual(bad, []);
});

test('a Northern word differs from the Southern one', () => {
  assert.deepEqual(WORDS.filter((w) => w.north !== undefined && (!w.north || w.north === w.vi)).map((w) => w.id), []);
});

// ---------- patterns ----------

const pattern = (id) => {
  const p = PATTERNS.find((x) => x.id === id);
  assert.ok(p, `missing pattern ${id}`);
  return p;
};
const slotOf = (p, v) => v.slot || p.slot;
const allTemplates = () => PATTERNS.flatMap((p) => p.variants.flatMap((v) => v.t.map((t) => ({ p, v, t }))));
const render = (id, vi, ti, wordId) => {
  const [viT, svT] = pattern(id).variants[vi].t[ti];
  const r = fill({ vi: viT, sv: svT }, word(wordId));
  return [r.vi, r.sv];
};
// The words any of a pattern's templates can be filled with.
const wordsFor = (id) => {
  const p = pattern(id);
  return WORDS.filter((w) => p.variants.some((v) => v.t.length && fits(slotOf(p, v), w)));
};

test('pattern ids are unique', () => {
  const ids = PATTERNS.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('ORDER lists every pattern exactly once and PATTERNS follows it', () => {
  assert.deepEqual([...ORDER].sort(), PATTERNS.map((p) => p.id).sort());
  assert.deepEqual(PATTERNS.map((p) => p.id), ORDER);
});

test('the pattern groups', () => {
  assert.deepEqual(GROUPS, { family: 'Familjen', everyday: 'Vardag', time: 'Verb och tid', questions: 'Frågor', connectors: 'Bindeord' });
  for (const p of PATTERNS) assert.ok(GROUPS[p.group], `${p.id} has unknown group ${p.group}`);
});

test('every variant has examples, and a slot when it has templates', () => {
  for (const p of PATTERNS) {
    assert.ok(p.vi && p.sv && p.variants.length, p.id);
    for (const v of p.variants) {
      assert.ok(v.vi && v.sv, `${p.id}: a variant needs vi and sv`);
      assert.ok(v.ex.length > 0, `${p.id}: ${v.vi} needs examples`);
      assert.ok(v.ex.every((e) => e.length === 2 && e[0] && e[1]) && v.t.every((t) => t.length === 2 && t[0] && t[1]), `${p.id}: pairs are [vi, sv]`);
      if (v.t.length) assert.ok(slotOf(p, v), `${p.id}: ${v.vi} has templates but no slot`);
    }
  }
});

test('every slot fits at least three words', () => {
  for (const { p, v } of allTemplates()) {
    const n = WORDS.filter((w) => fits(slotOf(p, v), w)).length;
    assert.ok(n >= 3, `${p.id}: slot ${slotOf(p, v)} fits only ${n} words`);
  }
});

test('every template fills cleanly on both sides with every word that fits', () => {
  const problems = [];
  for (const { p, v, t } of allTemplates()) {
    for (const w of WORDS.filter((x) => fits(slotOf(p, v), x))) {
      const r = fill({ vi: t[0], sv: t[1] }, w);
      if (/[{}]|undefined/.test(r.vi + r.sv)) problems.push(`${p.id} ${w.id}: ${r.vi} | ${r.sv}`);
    }
  }
  assert.deepEqual(problems, []);
});

test('mass nouns never fill countable Swedish templates', () => {
  const bad = [];
  for (const { p, v, t } of allTemplates()) {
    if (!/\{w:(pl|pld)\}|\{art\}/.test(t[1])) continue;
    for (const w of WORDS.filter((x) => fits(slotOf(p, v), x) && x.m)) bad.push(`${p.id}: ${w.id}`);
  }
  assert.deepEqual(bad, []);
});

// Otherwise the highlight teaches that ly nước means "vatten".
test('a template that says the classifier phrase in Vietnamese says it in Swedish too', () => {
  const bad = allTemplates().filter(({ t }) => t[0].includes('{w:cl}') !== t[1].includes('{w:cl}')).map(({ p, t }) => `${p.id}: ${t.join(' | ')}`);
  assert.deepEqual(bad, []);
});

test('every noun, verb and adjective left out of patterns has its own example or a note', () => {
  const inSomePattern = (w) => allTemplates().some(({ p, v }) => fits(slotOf(p, v), w));
  const content = WORDS.filter((w) => ['noun', 'verb', 'adj'].includes(w.type));
  assert.deepEqual(content.filter((w) => !inSomePattern(w) && !w.ex && !w.note).map((w) => w.id), []);
});

// ---------- Swedish text ----------

test('the Swedish text has no English and no Turkish', () => {
  const text = [
    CATEGORIES.map((c) => c.label),
    Object.values(TYPES).map((t) => [t.label, t.one]),
    Object.values(GROUPS),
    ...WORDS.map((w) => [w.sv, w.svcl, w.gloss, w.note, w.ex?.[1]]),
    ...PATTERNS.map((p) => [p.sv, ...p.variants.map((v) => [v.sv, v.note, v.ex.map((e) => e[1]), v.t.map((t) => gaps(t[1]))])]),
  ];
  const strings = allStrings(text);
  assert.deepEqual(strings.flatMap((s) => englishWords(s).map((e) => `${e} ← ${s}`)), []);
  assert.deepEqual(strings.flatMap((s) => turkishWords(s).map((e) => `${e} ← ${s}`)), []);
});

// ---------- the seed ----------

// ---------- how many words ----------

// The word list grows in four batches (Tasks 7–10). Each batch sets a floor for its topics
// and for the batch as a whole; MIN_TOTAL is the running total of the whole list.
const MIN_WORDS = {
  // Task 7: at least 250 together
  phrases: 40, family: 60, people: 25, basics: 80, actions: 85,
  // Task 8: at least 240 together
  food: 70, drinks: 30, meal: 40, home: 60, occasions: 45,
  // Task 9: at least 230 together
  describe: 60, body: 45, feelings: 25, time: 60, numbers: 33, weather: 27,
  // Task 10: at least 230 together
  travel: 55, market: 45, countryside: 42, sweden: 40, work: 42,
};
const BATCHES = [
  { task: 7, topics: ['phrases', 'family', 'people', 'basics', 'actions'], min: 250 },
  { task: 8, topics: ['food', 'drinks', 'meal', 'home', 'occasions'], min: 240 },
  { task: 9, topics: ['describe', 'body', 'feelings', 'time', 'numbers', 'weather'], min: 230 },
  { task: 10, topics: ['travel', 'market', 'countryside', 'sweden', 'work'], min: 230 },
];
// After Task 7: 314 in its five topics + 16 seed words elsewhere = 330.
// After Task 8: about 590 (the 11 seed words of food, drinks and meal are now part of Task 8).
// After Task 9: 884 (298 in its six topics, including the 4 seed words of describe).
// After Task 10: about 1 130 (the five topics, including the seed word Thụy Điển). The spec
// asks for at least 950.
const MIN_TOTAL = 1100;

const countIn = (cat) => WORDS.filter((w) => w.cat === cat).length;

test('every topic written so far has its minimum number of words', () => {
  const short = Object.entries(MIN_WORDS).filter(([cat, n]) => countIn(cat) < n).map(([cat, n]) => `${cat}: ${countIn(cat)} < ${n}`);
  assert.deepEqual(short, []);
});

test('every batch has its minimum, and the whole list its running total', () => {
  for (const { task, topics, min } of BATCHES) {
    const n = topics.reduce((sum, cat) => sum + countIn(cat), 0);
    assert.ok(n >= min, `Task ${task} (${topics.join(', ')}): ${n} < ${min}`);
  }
  assert.ok(WORDS.length >= MIN_TOTAL, `${WORDS.length} words < ${MIN_TOTAL}`);
});

const viIn = (cat) => new Set(WORDS.filter((w) => w.cat === cat).map((w) => w.vi));

test('the family topic has every form of address, the in-laws and the birth-order names', () => {
  const need = [
    'ông', 'bà', 'ba', 'má', 'cô', 'chú', 'dì', 'cậu', 'bác', 'mợ', 'thím', 'dượng', 'anh', 'chị', 'em', 'con', 'cháu',
    'ông nội', 'bà nội', 'ông ngoại', 'bà ngoại', 'ông bà nội', 'ông bà ngoại',
    'vợ', 'chồng', 'ba vợ', 'má vợ', 'ba chồng', 'má chồng', 'con rể', 'con dâu', 'anh rể', 'chị dâu',
    'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Út',
  ];
  const have = viIn('family');
  assert.deepEqual(need.filter((vi) => !have.has(vi)), []);
});

test('the phrases a visit needs: greeting, thanks, yes and no, sorry, good night, the New Year', () => {
  const need = ['dạ', 'dạ không', 'cám ơn', 'cám ơn nhiều', 'không có chi', 'xin lỗi', 'không sao', 'khỏe không?', 'no rồi', 'chúc ngủ ngon', 'chúc mừng năm mới'];
  const have = viIn('phrases');
  assert.deepEqual(need.filter((vi) => !have.has(vi)), []);
  assert.deepEqual(WORDS.filter((w) => w.cat === 'phrases' && w.type !== 'phrase').map((w) => w.id), [], 'phrases are of type phrase');
});

test('the table, the house and the feasts: the words a stay with the family needs', () => {
  const need = {
    food: ['cơm', 'canh', 'cá', 'thịt', 'rau', 'chuối', 'thơm', 'bắp', 'hột gà', 'đậu hũ', 'chả giò', 'bánh xèo', 'hủ tiếu', 'cơm tấm'],
    drinks: ['nước', 'nước đá', 'trà đá', 'nước suối', 'bia', 'nước dừa', 'cà phê sữa đá'],
    meal: ['chén', 'tô', 'dĩa', 'ly', 'nĩa', 'nước mắm', 'ăn sáng', 'cụng ly', 'no', 'đói bụng', 'ăn thêm đi', 'trăm phần trăm'],
    home: ['nhà', 'nhà vệ sinh', 'nhà tắm', 'bàn thờ', 'mùng', 'võng', 'quạt', 'máy lạnh', 'mền', 'giường', 'cởi giày', 'ngủ lại'],
    occasions: ['Tết', 'lì xì', 'bánh tét', 'mứt', 'chúc Tết', 'đám giỗ', 'đám cưới', 'đám tang', 'sinh nhật', 'quà', 'nhang', 'thắp nhang'],
  };
  const missing = Object.entries(need).flatMap(([cat, list]) => list.filter((vi) => !viIn(cat).has(vi)).map((vi) => `${cat}:${vi}`));
  assert.deepEqual(missing, []);
});

test('spot checks: food, drinks, the table and the house in sentences', () => {
  // Served in a bowl, on a plate, in a bottle: the container is said on both sides.
  assert.deepEqual(render('want', 3, 0, 'food:canh'), ['Cho con xin chén canh ạ.', 'Kan jag få en skål soppa?']);
  assert.deepEqual(render('want', 3, 0, 'food:cơm tấm'), ['Cho con xin dĩa cơm tấm ạ.', 'Kan jag få en tallrik brutet ris?']);
  assert.deepEqual(render('want', 3, 0, 'drinks:bia'), ['Cho con xin chai bia ạ.', 'Kan jag få en flaska öl?']);
  assert.deepEqual(render('want', 3, 0, 'drinks:trà đá'), ['Cho con xin ly trà đá ạ.', 'Kan jag få ett glas iste?']);
  assert.deepEqual(render('want', 3, 0, 'meal:chén'), ['Cho con xin cái chén ạ.', 'Kan jag få en skål?']);
  assert.deepEqual(render('want', 3, 0, 'meal:nước mắm'), ['Cho con xin nước mắm ạ.', 'Kan jag få fisksås?']);
  assert.deepEqual(render('want', 1, 0, 'food:chuối'), ['Con muốn ăn một trái chuối.', 'Jag vill äta en banan.']);
  assert.deepEqual(render('want', 1, 0, 'food:hột gà'), ['Con muốn ăn một hột gà.', 'Jag vill äta ett ägg.']);
  assert.deepEqual(render('want', 2, 1, 'drinks:bia'), ['Cô chú muốn uống bia không ạ?', 'Vill ni ha öl?']);
  assert.deepEqual(render('like', 0, 0, 'food:bánh xèo'), ['Con thích bánh xèo.', 'Jag tycker om krispiga pannkakor.']);
  assert.deepEqual(render('like', 0, 0, 'food:thơm'), ['Con thích thơm.', 'Jag tycker om ananas.']);
  assert.deepEqual(render('isthere', 0, 0, 'meal:ly'), ['Có ly không ạ?', 'Finns det glas?']);
  assert.deepEqual(render('isthere', 0, 0, 'drinks:nước đá'), ['Có nước đá không ạ?', 'Finns det is?']);
  // Big fruit is eaten by the piece (miếng); the whole fruit is in the note.
  for (const id of ['food:dưa hấu', 'food:sầu riêng', 'food:mít', 'food:thơm', 'food:bưởi', 'food:đu đủ', 'food:chanh']) {
    const w = word(id);
    assert.deepEqual([w.m, w.cl, w.svcl, w.pl, w.gen], [1, 'miếng', 'en bit', undefined, undefined], `${id} is eaten by the piece`);
  }
  assert.deepEqual(render('want', 3, 0, 'food:dưa hấu'), ['Cho con xin miếng dưa hấu ạ.', 'Kan jag få en bit vattenmelon?']);
  assert.deepEqual(render('want', 1, 0, 'food:dưa hấu'), ['Con muốn ăn dưa hấu.', 'Jag vill äta vattenmelon.']);
  assert.deepEqual(render('want', 1, 0, 'food:mít'), ['Con muốn ăn mít.', 'Jag vill äta jackfrukt.']);
  assert.deepEqual(render('want', 3, 0, 'food:chanh'), ['Cho con xin miếng chanh ạ.', 'Kan jag få en bit lime?']);
  assert.match(word('food:dưa hấu').note, /một trái dưa hấu/);
  assert.ok(!fits('noun:drink', word('drinks:nước đá')), 'nobody drinks ice: "Jag vill dricka is"');
  assert.ok(!fits('noun:drink', word('drinks:nước máy')), 'tap water is not for drinking');
  // Meals and staying over.
  assert.deepEqual(render('eaten', 2, 0, 'meal:ăn sáng'), ['Con ăn sáng chưa?', 'Har du ätit frukost? (en äldre frågar dig)']);
  assert.deepEqual(render('love', 3, 0, 'meal:ăn sáng'), ['Em muốn ăn sáng không?', 'Vill du äta frukost?']);
  assert.deepEqual(render('eaten', 2, 1, 'home:cởi giày'), ['Dạ, con cởi giày rồi ạ.', 'Ja, jag har tagit av skorna.']);
  assert.deepEqual(render('want', 0, 0, 'home:ngủ lại'), ['Con muốn ngủ lại.', 'Jag vill sova över.']);
  // Swedish forms the window shows.
  assert.deepEqual(['def', 'pl', 'pld'].map((f) => svForm(word('meal:tô'), f)), ['den stora skålen', 'stora skålar', 'de stora skålarna']);
  assert.deepEqual(['def', 'pld'].map((f) => svForm(word('home:nhà tắm'), f)), ['badrummet', 'badrummen']);
  assert.deepEqual(['def', 'pld'].map((f) => svForm(word('home:cửa sổ'), f)), ['fönstret', 'fönstren']);
  assert.equal(svForm(word('meal:đường'), 'def'), 'sockret');
  assert.equal(svForm(word('food:chuối'), 'pl'), 'bananer');
  assert.equal(svForm(word('occasions:chú rể'), 'pl'), 'brudgummar');
  assert.equal(svForm(word('home:nhà vệ sinh'), 'at'), 'på toaletten');
  // Classifiers, and the Southern words the North says otherwise.
  assert.equal(viForm(word('occasions:bánh tét'), 'cl'), 'đòn bánh tét');
  assert.equal(viForm(word('home:nhà'), 'cl'), 'căn nhà');
  assert.equal(viForm(word('occasions:quà'), 'cl'), 'món quà');
  assert.equal(viForm(word('food:tôm'), 'mot'), 'một con tôm');
  assert.equal(word('meal:dĩa').north, 'đĩa');
  assert.equal(word('meal:nĩa').north, 'dĩa', 'in the North, dĩa is a fork');
  assert.equal(word('home:mùng').north, 'màn');
  assert.ok(!NORTH_ONLY.includes('sắn'), 'in the South củ sắn is jicama, and bột sắn dây is said everywhere');
  assert.equal(word('food:khoai mì').north, 'sắn');
  assert.equal(word('drinks:thức uống').north, 'đồ uống');
  assert.ok(!WORDS.some((w) => w.vi === 'đồ uống'), 'the South says thức uống');
});

test('describing, the body, feelings, time, numbers and the weather: the words a visit needs', () => {
  const need = {
    describe: ['tốt', 'đẹp', 'lớn', 'nhỏ', 'mặn', 'chua', 'lạt', 'mập', 'ốm', 'cao', 'dơ', 'sạch', 'lạnh', 'dễ thương'],
    body: ['đầu', 'bụng', 'bao tử', 'bệnh', 'khỏe', 'đau', 'đau bụng', 'tiêu chảy', 'nhức đầu', 'sốt', 'muỗi', 'bị muỗi chích', 'say nắng', 'thuốc', 'nhà thuốc', 'bác sĩ'],
    feelings: ['vui', 'mệt', 'buồn', 'buồn ngủ', 'giận', 'lo', 'sợ', 'nhớ nhà', 'mắc cỡ', 'hồi hộp'],
    time: [
      'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu', 'thứ bảy', 'chủ nhật',
      'tháng một', 'tháng hai', 'tháng ba', 'tháng tư', 'tháng năm', 'tháng sáu', 'tháng bảy', 'tháng tám', 'tháng chín',
      'tháng mười', 'tháng mười một', 'tháng mười hai', 'tháng giêng', 'tháng chạp',
      'giờ', 'phút', 'thiếu', 'mấy giờ rồi?', 'hôm nay', 'bữa nay', 'hôm qua', 'ngày mai', 'ngày mốt', 'bây giờ', 'hồi nãy', 'lát nữa',
      'buổi sáng', 'buổi trưa', 'buổi chiều', 'buổi tối', 'khuya', 'ngày', 'tuần', 'tháng', 'năm', 'dương lịch',
    ],
    numbers: [
      'không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười',
      'mười lăm', 'hai mươi', 'hai mươi mốt', 'hai mươi tư', 'hai mươi lăm', 'chục', 'trăm', 'ngàn', 'triệu', 'lẻ', 'rưỡi',
    ],
    weather: ['trời', 'nóng quá!', 'mưa', 'nắng', 'mát', 'oi', 'mưa rào', 'mùa mưa', 'mùa khô', 'ngập', 'bão', 'áo mưa', 'dù'],
  };
  const missing = Object.entries(need).flatMap(([cat, list]) => list.filter((vi) => !viIn(cat).has(vi)).map((vi) => `${cat}:${vi}`));
  assert.deepEqual(missing, []);
});

test('spot checks: describing words, the body, time and numbers', () => {
  // Taste words fit "Có ___ không ạ?"; the patterns' medicine and getting well fit "___ chưa?".
  assert.deepEqual(render('isthere', 1, 0, 'describe:mặn'), ['Có mặn không ạ?', 'Är det salt?']);
  assert.deepEqual(render('isthere', 1, 0, 'describe:lạt'), ['Có lạt không ạ?', 'Är det smaklöst?']);
  assert.deepEqual(render('isthere', 1, 1, 'describe:lạnh'), ['Có lạnh lắm không ạ?', 'Är det väldigt kallt?']);
  assert.ok(!wordsFor('isthere').includes(word('describe:dở')), 'nobody asks the cook "is it bad?"');
  assert.deepEqual(render('eaten', 2, 0, 'body:uống thuốc'), ['Con uống thuốc chưa?', 'Har du tagit medicin? (en äldre frågar dig)']);
  assert.deepEqual(render('eaten', 2, 1, 'body:hết bệnh'), ['Dạ, con hết bệnh rồi ạ.', 'Ja, jag har blivit frisk.']);
  // Irregular Swedish adjectives.
  const adj = (id) => ['', 't', 'a', 'komp', 'superl'].map((f) => svForm(word(id), f));
  assert.deepEqual(adj('describe:nhỏ'), ['liten', 'litet', 'små', 'mindre', 'minst']);
  assert.deepEqual(adj('describe:già'), ['gammal', 'gammalt', 'gamla', 'äldre', 'äldst']);
  assert.deepEqual(adj('describe:cũ'), ['gammal', 'gammalt', 'gamla', 'äldre', 'äldst']);
  assert.deepEqual(adj('describe:tốt'), ['bra', 'bra', 'bra', 'bättre', 'bäst']);
  assert.deepEqual(adj('describe:lớn'), ['stor', 'stort', 'stora', 'större', 'störst']);
  assert.deepEqual(adj('describe:trẻ'), ['ung', 'ungt', 'unga', 'yngre', 'yngst']);
  assert.deepEqual(adj('describe:cao'), ['lång', 'långt', 'långa', 'längre', 'längst']);
  assert.deepEqual(adj('describe:dở'), ['dålig', 'dåligt', 'dåliga', 'sämre', 'sämst']);
  assert.deepEqual(adj('describe:chậm'), ['långsam', 'långsamt', 'långsamma', 'långsammare', 'långsammast']);
  assert.deepEqual(adj('describe:trống'), ['tom', 'tomt', 'tomma', 'tommare', 'tommast']);
  assert.deepEqual(['komp', 'superl'].map((f) => svForm(word('describe:sai'), f)), ['mer fel', 'mest fel']);
  assert.equal(svForm(word('feelings:thoải mái'), 'komp'), 'mer avslappnad', 'no "avslappnadare"');
  assert.deepEqual(['t', 'a'].map((f) => svForm(word('describe:trắng'), f)), ['vitt', 'vita']);
  assert.deepEqual(['t', 'a'].map((f) => svForm(word('describe:xám'), f)), ['grått', 'grå']);
  assert.deepEqual(['t', 'a'].map((f) => svForm(word('feelings:sợ'), f)), ['rätt', 'rädda']);
  assert.deepEqual(['t', 'a'].map((f) => svForm(word('feelings:buồn'), f)), ['ledset', 'ledsna']);
  assert.deepEqual(['t', 'a'].map((f) => svForm(word('weather:ướt'), f)), ['blött', 'blöta']);
  // Nouns.
  assert.deepEqual(['def', 'pl', 'pld'].map((f) => svForm(word('body:mắt'), f)), ['ögat', 'ögon', 'ögonen']);
  assert.deepEqual(['pl', 'pld'].map((f) => svForm(word('body:răng'), f)), ['tänder', 'tänderna']);
  assert.deepEqual(['pl', 'pld'].map((f) => svForm(word('time:đêm'), f)), ['nätter', 'nätterna']);
  assert.equal(svForm(word('time:tháng'), 'pl'), 'månader');
  assert.equal(svForm(word('time:phút'), 'pl'), 'minuter');
  assert.equal(svForm(word('time:thứ hai'), 'at'), 'på måndag');
  assert.deepEqual([svForm(word('time:tháng tư'), 'en'), svForm(word('time:tháng tư'), 'at')], ['april', 'i april']);
  assert.equal(svForm(word('body:tiêu chảy'), 'def'), 'diarrén');
  // The South and the North.
  assert.equal(word('body:bệnh').north, 'ốm', 'the North is ill with ốm');
  assert.equal(word('describe:ốm').north, 'gầy', 'in the South ốm is thin');
  assert.equal(word('describe:ốm').sv, 'smal');
  assert.ok(!NORTH_ONLY.includes('ốm'), 'ốm is a Southern word too');
  const norths = { 'describe:mập': 'béo', 'describe:dơ': 'bẩn', 'describe:lạt': 'nhạt', 'feelings:mắc cỡ': 'xấu hổ', 'numbers:ngàn': 'nghìn',
    'numbers:lẻ': 'linh', 'time:thiếu': 'kém', 'time:ngày mốt': 'ngày kia', 'time:trễ': 'muộn', 'weather:dù': 'ô', 'body:ói': 'nôn', 'body:té': 'ngã' };
  assert.deepEqual(Object.keys(norths).map((id) => word(id).north), Object.values(norths));
  // The numbers in lower case; the birth-order names are capitalised in family.
  for (const n of ['hai', 'ba', 'tư', 'năm', 'sáu']) assert.ok(viIn('numbers').has(n) && viIn('family').has(capVi(n)), n);
  assert.match(word('numbers:ba').note, /pappa/);
  assert.match(word('numbers:ba').note, /\bBa\b/);
  assert.match(word('numbers:hai mươi mốt').note, /mốt/);
  // Dates say bốn (mùng bốn, ngày mười bốn); tư is for thứ tư, tháng tư and after the tens.
  assert.doesNotMatch(word('numbers:tư').gloss, /datum/);
  assert.match(word('numbers:tư').gloss, /onsdag, april och efter tiotalen/);
  assert.doesNotMatch(word('numbers:bốn').note, /I datum/);
  assert.match(word('numbers:bốn').note, /mùng bốn/);
  // The dengue mosquito bites in the daytime too, in town as much as in the country.
  for (const id of ['body:muỗi', 'body:thuốc chống muỗi']) {
    assert.doesNotMatch(word(id).note, /skymning|på landet/, `${id}: not only at dusk or in the country`);
    assert.match(word(id).note, /dagtid/, `${id}: the dengue mosquito bites in the daytime`);
  }
  assert.equal(word('body:thuốc chống muỗi').p, 2);
  // Coffee with milk is cà phê sữa in the South, nâu only in the North.
  assert.match(word('describe:nâu').note, /i norr cà phê nâu/);
  assert.match(word('describe:nâu').note, /i söder cà phê sữa/);
  // Classifiers.
  assert.equal(viForm(word('body:muỗi'), 'mot'), 'một con muỗi');
  assert.equal(viForm(word('weather:dù'), 'cl'), 'cây dù');
});

test('getting around, the market, the countryside, Sweden and work: the words a visit needs', () => {
  const need = {
    travel: [
      'xe', 'xe máy', 'xe ôm', 'Grab', 'xe buýt', 'taxi', 'xe hơi', 'máy bay', 'sân bay', 'bến xe', 'đường', 'quẹo',
      'quẹo trái', 'quẹo phải', 'đi thẳng', 'dừng ở đây', 'nón bảo hiểm', 'nón', 'kẹt xe', 'vé', 'hộ chiếu', 'địa chỉ',
      'bao xa?', 'Sài Gòn',
    ],
    market: [
      'tiền', 'đồng', 'bao nhiêu tiền?', 'mắc', 'rẻ', 'mắc quá!', 'bớt', 'bớt chút được không?', 'trả giá', 'giá', 'chợ',
      'siêu thị', 'tiệm', 'tiền mặt', 'tiền lẻ', 'đổi tiền', 'ngân hàng', 'chục ngàn', 'trăm ngàn',
    ],
    countryside: ['quê', 'dưới quê', 'miền Tây', 'sông', 'ruộng', 'lúa', 'ghe', 'cầu', 'chợ nổi', 'làng', 'gà', 'heo', 'chó', 'vịt'],
    sweden: [
      'Thụy Điển', 'Việt Nam', 'tuyết', 'mùa đông', 'mùa hè', 'tối', 'sáng', 'âm', 'bay', 'lương', 'thuế', 'bên đó',
      'tiếng Việt', 'tiếng Thụy Điển', 'Zalo',
    ],
    work: ['công việc', 'làm nghề gì?', 'đi làm', 'nghề', 'công ty', 'kỹ sư', 'giáo viên', 'y tá', 'sinh viên', 'trường', 'đại học'],
  };
  const missing = Object.entries(need).flatMap(([cat, list]) => list.filter((vi) => !viIn(cat).has(vi)).map((vi) => `${cat}:${vi}`));
  assert.deepEqual(missing, []);
  // The cold in Sweden is describe:lạnh, and the doctor body:bác sĩ: no second spelling.
  assert.ok(viIn('describe').has('lạnh') && !viIn('sweden').has('lạnh'));
  assert.ok(viIn('body').has('bác sĩ') && !viIn('work').has('bác sĩ'));
});

test('spot checks: getting around, money, the countryside, Sweden and jobs', () => {
  // The patterns there are already.
  assert.deepEqual(render('want', 0, 0, 'travel:đi du lịch'), ['Con muốn đi du lịch.', 'Jag vill resa.']);
  assert.deepEqual(render('love', 3, 0, 'countryside:câu cá'), ['Em muốn câu cá không?', 'Vill du fiska?']);
  assert.deepEqual(render('eaten', 2, 0, 'market:đổi tiền'), ['Con đổi tiền chưa?', 'Har du växlat pengar? (en äldre frågar dig)']);
  assert.deepEqual(render('eaten', 2, 1, 'travel:đổ xăng'), ['Dạ, con đổ xăng rồi ạ.', 'Ja, jag har tankat.']);
  assert.deepEqual(render('like', 0, 0, 'sweden:cá hồi'), ['Con thích cá hồi.', 'Jag tycker om lax.']);
  // What a later pattern will say with the new kinds.
  const say = (vi, sv, id) => {
    const r = fill({ vi, sv }, word(id));
    return [r.vi, r.sv];
  };
  // A profession takes no article in Swedish: the bare {w}.
  const jobs = WORDS.filter((w) => fits('noun:job', w));
  assert.ok(jobs.length >= 20, `${jobs.length} jobs`);
  assert.deepEqual(jobs.filter((w) => w.m || w.prop || /^(en|ett) /.test(w.sv)).map((w) => w.id), []);
  assert.deepEqual(say(`${A.me} làm {w}.`, 'Jag är {w}.', 'work:kỹ sư'), ['Con làm kỹ sư.', 'Jag är ingenjör.']);
  assert.deepEqual(say(`${A.me} làm {w}.`, 'Jag jobbar som {w}.', 'work:giáo viên'), ['Con làm giáo viên.', 'Jag jobbar som lärare.']);
  assert.deepEqual(say(`${A.me} là {w}.`, 'Jag är {w}.', 'body:bác sĩ'), ['Con là bác sĩ.', 'Jag är läkare.']);
  assert.deepEqual(say(`${A.me} là {w}.`, 'Jag är {w}.', 'countryside:nông dân'), ['Con là nông dân.', 'Jag är bonde.']);
  for (const id of ['work:sinh viên', 'work:học sinh']) {
    assert.ok(!fits('noun:job', word(id)), `${id}: a student says Con là sinh viên, never Con làm sinh viên`);
  }
  assert.ok(!wordsFor('want').includes(word('countryside:tắm sông')), 'nobody asks the elders "Cô chú muốn tắm sông không ạ?"');
  // What you travel by is bare too; places, countries and cities.
  assert.deepEqual(say(`${A.me} đi {w}.`, 'Jag åker {w}.', 'travel:xe buýt'), ['Con đi xe buýt.', 'Jag åker buss.']);
  assert.deepEqual(say(`${A.me} đi {w}.`, 'Jag åker {w}.', 'travel:xe máy'), ['Con đi xe máy.', 'Jag åker moped.']);
  assert.deepEqual(say(`${A.me} đi {w}.`, 'Jag åker {w}.', 'travel:Grab'), ['Con đi Grab.', 'Jag åker Grab.']);
  assert.deepEqual(say('{w} ở đâu ạ?', 'Var är {w:def}?', 'travel:sân bay'), ['Sân bay ở đâu ạ?', 'Var är flygplatsen?']);
  assert.deepEqual(say(`${A.me} ở {w}.`, 'Jag bor i {w}.', 'sweden:Thụy Điển'), ['Con ở Thụy Điển.', 'Jag bor i Sverige.']);
  assert.deepEqual(say(`quê ${A.me} ở {w}.`, 'Min familj kommer från {w}.', 'countryside:miền Tây'), ['Quê con ở miền Tây.', 'Min familj kommer från Mekongdeltat.']);
  assert.deepEqual(['at', 'to'].map((f) => svForm(word('market:chợ'), f)), ['på marknaden', 'till marknaden']);
  assert.equal(svForm(word('market:cây ATM'), 'at'), 'vid bankomaten');
  assert.equal(svForm(word('work:đại học'), 'at'), 'på universitetet');
  // Swedish forms the engine would get wrong.
  const pl = { 'travel:xe máy': 'mopeder', 'travel:sân bay': 'flygplatser', 'market:chợ': 'marknader', 'market:bóp': 'plånböcker',
    'countryside:cầu': 'broar', 'countryside:làng': 'byar', 'countryside:đảo': 'öar', 'countryside:thành phố': 'städer',
    'countryside:nông dân': 'bönder', 'countryside:mèo': 'katter', 'sweden:mùa hè': 'somrar', 'work:cảnh sát': 'poliser',
    'work:thợ điện': 'elektriker', 'work:học sinh': 'elever', 'market:giá': 'priser' };
  assert.deepEqual(Object.keys(pl).map((id) => svForm(word(id), 'pl')), Object.values(pl));
  assert.deepEqual(['def', 'pl', 'pld'].map((f) => svForm(word('market:đồng'), f)), ['dongen', 'dong', 'dongen']);
  assert.deepEqual(['t', 'a', 'komp'].map((f) => svForm(word('market:mắc'), f)), ['dyrt', 'dyra', 'dyrare']);
  assert.deepEqual(['t', 'a'].map((f) => svForm(word('sweden:tối'), f)), ['mörkt', 'mörka']);
  assert.equal(svForm(word('sweden:lệch múi giờ'), 'def'), 'jetlaggen');
  // The South and the North.
  const norths = { 'market:mắc': 'đắt', 'travel:quẹo': 'rẽ', 'travel:kẹt xe': 'tắc đường', 'travel:bóp kèn': 'bấm còi',
    'travel:xe hơi': 'ô tô', 'travel:xe lửa': 'tàu hỏa', 'travel:nón': 'mũ', 'travel:nón bảo hiểm': 'mũ bảo hiểm',
    'market:khuyến mãi': 'khuyến mại', 'market:áo thun': 'áo phông', 'market:kính mát': 'kính râm', 'market:bóp': 'ví',
    'countryside:heo': 'lợn', 'countryside:ghe': 'thuyền', 'sweden:phô mai': 'pho mát' };
  assert.deepEqual(Object.keys(norths).map((id) => word(id).north), Object.values(norths));
  // đường is the road here and the sugar at the table; each note says so.
  assert.match(word('travel:đường').note, /socker/);
  assert.match(word('meal:đường').note, /väg/);
  // Classifiers: vehicles take chiếc, rivers and animals con, bridges cây.
  assert.equal(viForm(word('travel:xe máy'), 'mot'), 'một chiếc xe máy');
  assert.equal(viForm(word('countryside:sông'), 'cl'), 'con sông');
  assert.equal(viForm(word('countryside:cầu'), 'cl'), 'cây cầu');
  assert.equal(viForm(word('countryside:rạch'), 'cl'), 'con rạch', 'waterways take con, like sông and kênh');
  // tài xế and đèn đỏ are said all over Vietnam, not only in the South.
  assert.doesNotMatch(word('work:tài xế').note, /Söderns/);
  assert.doesNotMatch(word('travel:đèn đỏ').note, /I söder/);
  // tối is also the evening, as sáng is also the morning.
  assert.match(word('sweden:tối').note, /tối nay/);
  assert.match(word('sweden:sáng').note, /buổi sáng/);
  assert.equal(viForm(word('countryside:gà'), 'mot'), 'một con gà');
  // Money in thousands, and the slang.
  assert.match(word('market:chục ngàn').note, /năm chục/);
  assert.match(word('market:xị').gloss, /100 000/);
});

test('the seed covers the visit: at least 8 topics and the first six patterns', () => {
  const topics = new Set(WORDS.map((w) => w.cat));
  assert.ok(topics.size >= 8, `${topics.size} topics`);
  for (const id of ['family', 'phrases', 'food', 'meal']) assert.ok(topics.has(id), id);
  for (const id of ['greet', 'eaten', 'want', 'like', 'isthere', 'understand']) pattern(id);
});

test('spot checks: sentences and their Swedish meanings', () => {
  assert.deepEqual(render('greet', 2, 0, 'family:dì'), ['Con chào dì ạ.', 'Hej, moster!']);
  assert.deepEqual(render('eaten', 2, 0, 'actions:tắm'), ['Con tắm chưa?', 'Har du duschat? (en äldre frågar dig)']);
  assert.deepEqual(render('eaten', 2, 1, 'actions:ăn'), ['Dạ, con ăn rồi ạ.', 'Ja, jag har ätit.']);
  assert.deepEqual(render('eaten', 2, 0, 'actions:dậy'), ['Con dậy chưa?', 'Har du gått upp? (en äldre frågar dig)']);
  assert.deepEqual(render('eaten', 2, 1, 'actions:dậy'), ['Dạ, con dậy rồi ạ.', 'Ja, jag har gått upp.']);
  assert.ok(!wordsFor('eaten').includes(word('actions:ngủ')), 'Con ngủ chưa? asks "are you in bed yet", not "have you slept"');
  // An everyday act is offered to his girlfriend; the elders are invited with mời instead.
  assert.deepEqual(render('love', 3, 0, 'actions:ngủ'), ['Em muốn ngủ không?', 'Vill du sova?']);
  assert.equal(pattern('love').variants[3].to, 'partner');
  assert.ok(!pattern('want').variants[0].t.some(([vi]) => vi.includes(A.you)), 'no everyday act offered to the elders');
  assert.deepEqual(render('want', 0, 0, 'actions:nói chuyện'), ['Con muốn nói chuyện.', 'Jag vill prata.']);
  assert.ok(!wordsFor('want').includes(word('actions:nói')), 'bare nói needs something after it');
  assert.ok(!wordsFor('want').includes(word('actions:dậy')), 'nobody asks "Cô chú muốn dậy không ạ?"');
  assert.deepEqual(render('want', 1, 0, 'food:xoài'), ['Con muốn ăn một trái xoài.', 'Jag vill äta en mango.']);
  assert.deepEqual(render('want', 1, 0, 'food:cơm'), ['Con muốn ăn cơm.', 'Jag vill äta ris.']);
  assert.deepEqual(render('want', 3, 0, 'meal:muỗng'), ['Cho con xin cái muỗng ạ.', 'Kan jag få en sked?']);
  assert.deepEqual(render('want', 3, 0, 'food:bánh mì'), ['Cho con xin ổ bánh mì ạ.', 'Kan jag få en baguette?']);
  assert.deepEqual(render('want', 3, 0, 'drinks:nước'), ['Cho con xin ly nước ạ.', 'Kan jag få ett glas vatten?']);
  assert.deepEqual(render('want', 3, 0, 'drinks:cà phê'), ['Cho con xin ly cà phê ạ.', 'Kan jag få ett glas kaffe?']);
  assert.deepEqual(render('want', 3, 0, 'food:cơm'), ['Cho con xin chén cơm ạ.', 'Kan jag få en skål ris?']);
  assert.deepEqual(render('want', 3, 0, 'food:thịt heo'), ['Cho con xin miếng thịt heo ạ.', 'Kan jag få en bit fläskkött?']);
  assert.deepEqual(render('want', 3, 0, 'meal:đũa'), ['Cho con xin đôi đũa ạ.', 'Kan jag få ett par ätpinnar?']);
  assert.deepEqual(render('like', 0, 0, 'drinks:cà phê'), ['Con thích cà phê.', 'Jag tycker om kaffe.']);
  assert.deepEqual(render('like', 0, 1, 'food:xoài'), ['Con không thích xoài.', 'Jag tycker inte om mango.']);
  assert.deepEqual(render('isthere', 0, 0, 'meal:đũa'), ['Có đũa không ạ?', 'Finns det ätpinnar?']);
  assert.deepEqual(render('isthere', 1, 0, 'describe:ngọt'), ['Có ngọt không ạ?', 'Är det sött?']);
  assert.deepEqual(render('isthere', 1, 0, 'describe:ngon'), ['Có ngon không ạ?', 'Är det gott?']);
});

test('spot checks: relatives, everyday verbs and what they mean in Swedish', () => {
  assert.deepEqual(render('greet', 2, 0, 'family:bà ngoại'), ['Con chào bà ngoại ạ.', 'Hej, mormor!']);
  for (const id of ['family:mợ', 'family:thím', 'family:dượng']) {
    assert.ok(!wordsFor('greet').includes(word(id)), `${id}: no Swede greets anyone "Hej, morbrors fru!"`);
  }
  assert.deepEqual(word('family:dượng').ex, ['Con chào dượng ạ.', 'Hej! (till fasters eller mosters man)']);
  assert.equal(word('family:dượng').gloss, 'fasters eller mosters man', 'dượng is married to cô or dì');
  assert.ok(!wordsFor('greet').includes(word('family:anh')), 'to an older cousin he says em, not con');
  assert.ok(!wordsFor('greet').includes(word('family:Hai')), 'a birth-order name goes after a kinship word');
  assert.deepEqual(render('want', 0, 0, 'actions:về'), ['Con muốn về.', 'Jag vill åka hem.']);
  assert.deepEqual(render('love', 3, 0, 'actions:ngồi'), ['Em muốn ngồi không?', 'Vill du sitta?']);
  assert.deepEqual(render('love', 3, 0, 'actions:ngủ trưa'), ['Em muốn ngủ trưa không?', 'Vill du sova middag?']);
  assert.deepEqual(render('want', 0, 1, 'actions:chụp hình'), ['Con không muốn chụp hình.', 'Jag vill inte ta kort.']);
  assert.ok(!wordsFor('want').includes(word('actions:nằm')), '"Vill ni ligga?" says something else in Swedish');
  assert.deepEqual(render('eaten', 2, 0, 'actions:đánh răng'), ['Con đánh răng chưa?', 'Har du borstat tänderna? (en äldre frågar dig)']);
  assert.deepEqual(render('eaten', 2, 2, 'actions:thay đồ'), ['Dạ, con chưa thay đồ ạ.', 'Nej, jag har inte bytt om än.']);
  assert.deepEqual(render('eaten', 2, 1, 'actions:đi vệ sinh'), ['Dạ, con đi vệ sinh rồi ạ.', 'Ja, jag har gått på toaletten.']);
  assert.equal(svForm(word('family:con'), 'pl'), 'barn');
  assert.equal(svForm(word('family:con gái'), 'pl'), 'döttrar');
  assert.equal(svForm(word('family:anh'), 'pld'), 'storebröderna');
  assert.equal(svForm(word('family:chị'), 'def'), 'storasystern');
  assert.equal(svForm(word('family:em'), 'en'), 'ett yngre syskon');
  // An adjective before the noun takes the front article in the definite forms.
  assert.deepEqual(['def', 'pld'].map((f) => svForm(word('family:em'), f)), ['det yngre syskonet', 'de yngre syskonen']);
  assert.deepEqual(['def', 'pld'].map((f) => svForm(word('people:người già'), f)), ['den äldre personen', 'de äldre personerna']);
  assert.deepEqual(['def', 'pld'].map((f) => svForm(word('people:bạn thân'), f)), ['den bästa vännen', 'de bästa vännerna']);
  assert.deepEqual(['def', 'pld'].map((f) => svForm(word('family:vợ chồng'), f)), ['det äkta paret', 'de äkta paren']);
  assert.deepEqual(['def', 'pl', 'pld'].map((f) => svForm(word('family:dượng'), f)), ['onkeln', 'onklar', 'onklarna']);
  assert.equal(svForm(word('people:bạn'), 'def'), 'vännen');
  assert.equal(svForm(word('people:khách'), 'pl'), 'gäster');
  assert.equal(svForm(word('actions:mua'), 'past'), 'köpte');
  assert.equal(svForm(word('actions:quên'), 'imp'), 'glöm');
  assert.equal(viForm(word('family:con'), 'cl'), 'đứa con');
  assert.equal(viForm(word('family:vợ chồng'), 'cl'), 'cặp vợ chồng');
  assert.equal(viForm(word('people:bạn gái'), 'cl'), 'bạn gái', '"người bạn gái" reads as "a female friend"');
  assert.match(word('family:Hai').note, /thím Ba/, 'the married-in take their spouse\'s number');
});

test('Swedish forms the meanings need', () => {
  assert.equal(svForm(word('family:dì'), 'def'), 'mostern');
  assert.equal(svForm(word('family:bà'), 'pl'), 'farmödrar');
  assert.equal(svForm(word('meal:đũa'), 'def'), 'ätpinnarna');
  assert.equal(svForm(word('food:bánh mì'), 'pl'), 'baguetter');
  assert.equal(svForm(word('drinks:nước'), 'def'), 'vattnet');
  assert.equal(svForm(word('actions:thích'), 'pres'), 'tycker om');
});

test('the classifier phrase the word window shows', () => {
  assert.equal(viForm(word('food:xoài'), 'cl'), 'trái xoài');
  assert.equal(viForm(word('food:bánh mì'), 'cl'), 'ổ bánh mì');
  assert.equal(viForm(word('meal:đũa'), 'cl'), 'đôi đũa');
  assert.equal(viForm(word('drinks:nước'), 'cl'), 'ly nước');
  assert.equal(viForm(word('drinks:nước'), 'mot'), 'nước');
});

// ---------- how many patterns ----------

// The patterns grow in two batches (Tasks 11–12). Each batch sets a floor for its groups and
// for the batch as a whole (the seed patterns count); MIN_PATTERN_TOTAL is the running total
// of the whole list.
const MIN_PATTERNS = {
  // Task 11: at least 40 together
  family: 25, everyday: 13,
  // Task 12: at least 35 together (the seed isthere counts in questions)
  time: 15, questions: 10, connectors: 10,
};
const PATTERN_BATCHES = [
  { task: 11, groups: ['family', 'everyday'], min: 40 },
  { task: 12, groups: ['time', 'questions', 'connectors'], min: 35 },
];
// After Task 12: the 42 of Task 11 and at least 35 more; the plan asks for at least 75.
const MIN_PATTERN_TOTAL = 77;

const inGroup = (g) => PATTERNS.filter((p) => p.group === g).length;

test('every pattern group written so far has its minimum number of patterns', () => {
  const short = Object.entries(MIN_PATTERNS).filter(([g, n]) => inGroup(g) < n).map(([g, n]) => `${g}: ${inGroup(g)} < ${n}`);
  assert.deepEqual(short, []);
});

test('every pattern batch has its minimum, and the whole list its running total', () => {
  for (const { task, groups, min } of PATTERN_BATCHES) {
    const n = groups.reduce((sum, g) => sum + inGroup(g), 0);
    assert.ok(n >= min, `Task ${task} (${groups.join(', ')}): ${n} < ${min}`);
  }
  assert.ok(PATTERNS.length >= MIN_PATTERN_TOTAL, `${PATTERNS.length} patterns < ${MIN_PATTERN_TOTAL}`);
});

// A practice card's front shows the pattern's Swedish: two patterns with the same could not be
// told apart in SV → VI.
test('no two patterns share a Swedish label', () => {
  const seen = new Map();
  const bad = [];
  for (const p of PATTERNS) {
    if (seen.has(p.sv)) bad.push(`${p.sv}: ${seen.get(p.sv)}, ${p.id}`);
    else seen.set(p.sv, p.id);
  }
  assert.deepEqual(bad, []);
});

// The plan: 2–4 variants where natural.
test('no pattern has more than four variants', () => {
  assert.deepEqual(PATTERNS.filter((p) => p.variants.length > 4).map((p) => `${p.id}: ${p.variants.length}`), []);
});

// The spec's visit list, in the order he needs it on a visit. The gift comes right after the
// greeting: it is what he does when he arrives.
const VISIT = ['greet', 'eaten', 'invite', 'howareyou', 'thanks', 'delicious', 'understand', 'aboutme', 'job', 'want', 'like', 'isthere', 'price'];

test("the first patterns are the spec's visit list, and each one says what the spec says", () => {
  assert.deepEqual(ORDER.slice(0, VISIT.length + 1).filter((id) => id !== 'gift'), VISIT);
  assert.equal(ORDER.indexOf('gift'), 1, 'the gift right after the greeting');
  const shown = (vi) => PATTERNS.some((p) => p.vi === vi || p.variants.some((v) => v.vi === vi));
  const need = [
    capVi(`${A.me} chào ${A.you} ạ`), capVi(`${A.me} chào ông bà ạ`), 'Ăn cơm chưa?', '___ chưa?', capVi(`${A.me} mời ${A.you} ăn cơm`),
    capVi(`${A.you} khỏe không ạ?`), capVi(`${A.me} cám ơn ${A.you} ạ`), 'Ngon quá!', capVi(`${A.me} không hiểu`),
    capVi(`${A.you} nói chậm chậm được không ạ?`), capVi(`${A.me} ở Thụy Điển`), capVi(`${A.me} làm ___`), capVi(`${A.me} muốn ___`),
    capVi(`${A.me} thích ___`), 'Có ___ không ạ?', 'Bao nhiêu tiền?',
  ];
  assert.deepEqual(need.filter((vi) => !shown(vi)), []);
  // As the spec writes them, with today's forms of address.
  for (const vi of ['Cô chú khỏe không ạ?', 'Con mời cô chú ăn cơm', 'Con ở Thụy Điển', 'Con không hiểu']) assert.ok(shown(vi), vi);
});

test("then what a visitor to a Southern family needs, in the family and everyday groups", () => {
  const need = {
    family: ['full', 'bye', 'sleep', 'call', 'name', 'age', 'married', 'siblings', 'introduce', 'speak', 'compliment', 'help', 'permission', 'gift', 'wish', 'sorry', 'sweden', 'keepintouch', 'love'],
    everyday: ['toilet', 'feel', 'sick', 'weather', 'need', 'noteat', 'goto', 'buy', 'stay', 'wait'],
  };
  const wrong = Object.entries(need).flatMap(([g, ids]) => ids.filter((id) => PATTERNS.find((p) => p.id === id)?.group !== g).map((id) => `${g}:${id}`));
  assert.deepEqual(wrong, []);
});

// He is con only with his elders. With a cousin or a driver he is anh or em, with his
// girlfriend anh, and a child is con or bé.
test("a variant to a peer, his girlfriend or a child uses that person's pronouns", () => {
  const bad = [];
  for (const p of PATTERNS) {
    for (const v of p.variants) {
      if (v.to === 'peer' || v.to === 'partner') {
        const texts = [v.vi, ...v.ex.map((e) => e[0]), ...v.t.map((t) => t[0])];
        for (const s of texts) for (const hit of syllableHits(s, [A.me, A.youF, A.youM])) bad.push(`${p.id} (${v.to}): ${hit} ← ${s}`);
        const own = v.to === 'partner' ? ['anh', 'em'] : ['anh', 'chị', 'em', 'bạn', 'mình', 'tui'];
        if (!syllableHits(v.vi, own).length) bad.push(`${p.id} (${v.to}): no ${own.join('/')} in ${v.vi}`);
      }
      if (v.to === 'child' && !syllableHits(v.vi, ['con', 'bé']).length) bad.push(`${p.id} (child): no con/bé in ${v.vi}`);
    }
  }
  assert.deepEqual(bad, []);
  const to = (id) => pattern(id).variants.map((v) => v.to || 'elder');
  assert.deepEqual(to('greet'), ['elder', 'grand', 'elder', 'peer']);
  assert.ok(to('love').every((x) => x === 'partner'));
  assert.ok(to('name').includes('child') && to('age').includes('child'));
});

test('spot checks: talking with the family', () => {
  assert.deepEqual(render('invite', 0, 0, 'family:dì'), ['Con mời dì ăn cơm.', 'Varsågod och ät, moster!']);
  assert.deepEqual(render('invite', 1, 0, 'drinks:trà'), ['Con mời cô chú uống trà.', 'Varsågoda, ta lite te.']);
  assert.deepEqual(render('howareyou', 0, 0, 'family:bà ngoại'), ['Bà ngoại khỏe không ạ?', 'Hur mår mormor?']);
  assert.deepEqual(render('thanks', 0, 1, 'family:cậu'), ['Con cám ơn cậu nhiều ạ.', 'Tack så mycket, morbror!']);
  // A plural-only meaning keeps "smakar gott", which never agrees.
  assert.deepEqual(render('delicious', 0, 0, 'food:cơm'), ['Cơm ngon quá!', 'Riset smakar så gott!']);
  assert.deepEqual(render('delicious', 0, 0, 'food:rau'), ['Rau ngon quá!', 'Grönsakerna smakar så gott!']);
  assert.deepEqual(render('delicious', 1, 0, 'family:má'), ['Má nấu ăn ngon quá ạ!', 'Mamma lagar så god mat!']);
  // Only praise under "Vad gott!": never "Lạt quá!" about the host's cooking.
  assert.deepEqual(render('delicious', 3, 0, 'describe:giòn'), ['Giòn quá!', 'Det är så krispigt!']);
  for (const id of ['describe:mặn', 'describe:lạt', 'describe:đắng', 'describe:chua']) assert.ok(!wordsFor('delicious').includes(word(id)), id);
  assert.deepEqual(render('aboutme', 0, 0, 'sweden:Thụy Điển'), ['Con ở Thụy Điển.', 'Jag bor i Sverige.']);
  assert.deepEqual(render('aboutme', 0, 0, 'countryside:miền Tây'), ['Con ở miền Tây.', 'Jag bor i Mekongdeltat.']);
  assert.deepEqual(render('aboutme', 2, 0, 'sweden:Thụy Điển'), ['Con từ Thụy Điển qua.', 'Jag har kommit hit från Sverige.']);
  // A profession takes no article in Swedish.
  assert.deepEqual(render('job', 0, 0, 'work:kỹ sư'), ['Con làm kỹ sư.', 'Jag är ingenjör.']);
  assert.deepEqual(render('job', 0, 1, 'work:nhân viên văn phòng'), ['Dạ, con làm nhân viên văn phòng ở Thụy Điển.', 'Jag jobbar som kontorsanställd i Sverige.']);
  assert.deepEqual(render('job', 1, 0, 'body:bác sĩ'), ['Con là bác sĩ.', 'Jag är läkare.']);
  assert.deepEqual(render('job', 2, 0, 'work:y tá'), ['Bạn gái con làm y tá.', 'Min flickvän är sjuksköterska.']);
  assert.ok(!wordsFor('job').includes(word('work:sinh viên')));
  assert.deepEqual(render('bye', 0, 0, 'family:bác'), ['Con chào bác, con về ạ.', 'Hej då, farbror!']);
  assert.deepEqual(render('bye', 1, 0, 'actions:về'), ['Con về nha.', 'Nu ska jag åka hem.']);
  assert.deepEqual(render('bye', 1, 0, 'actions:đi vệ sinh'), ['Con đi vệ sinh nha.', 'Nu ska jag gå på toaletten.']);
  assert.deepEqual(render('full', 3, 0, 'food:cơm'), ['Cô chú ăn thêm cơm đi ạ.', 'Ta lite mer ris.']);
  assert.deepEqual(render('full', 3, 0, 'food:tôm'), ['Cô chú ăn thêm tôm đi ạ.', 'Ta lite mer räkor.'], 'never "mer räka"');
  assert.deepEqual(render('sleep', 0, 0, 'family:ông'), ['Con đi ngủ nha ông.', 'God natt, farfar!']);
  // A guest calls the elders to the table with mời, never with a bare "vô ăn cơm!".
  assert.deepEqual(render('call', 0, 1, 'family:bà'), ['Bà ơi, con mời bà vô ăn cơm ạ.', 'Farmor, varsågod, maten är klar!']);
  // Siblings and children are counted with their classifier: một người anh trai, một đứa em gái.
  assert.deepEqual(render('siblings', 0, 0, 'family:em gái'), ['Con có một đứa em gái.', 'Jag har en lillasyster.']);
  assert.deepEqual(render('siblings', 0, 0, 'family:anh trai'), ['Con có một người anh trai.', 'Jag har en storebror.']);
  assert.deepEqual(render('siblings', 0, 1, 'family:anh trai'), ['Con không có anh trai.', 'Jag har ingen storebror.']);
  assert.ok(!wordsFor('siblings').includes(word('family:anh em họ')) && !wordsFor('siblings').includes(word('family:vợ chồng')));
  assert.deepEqual(render('introduce', 0, 0, 'family:ba'), ['Đây là ba của con.', 'Det här är min pappa.']);
  assert.deepEqual(render('introduce', 0, 0, 'family:con gái'), ['Đây là con gái của con.', 'Det här är min dotter.']);
  assert.deepEqual(render('speak', 0, 2, 'sweden:tiếng Thụy Điển'), ['Cô chú biết nói tiếng Thụy Điển không ạ?', 'Kan ni prata svenska?']);
  assert.deepEqual(render('compliment', 2, 0, 'home:vườn'), ['Vườn đẹp quá!', 'Trädgården är så fin!']);
  assert.deepEqual(render('compliment', 2, 0, 'home:nhà bếp'), ['Nhà bếp đẹp quá!', 'Köket är så fint!']);
  assert.deepEqual(render('help', 0, 0, 'actions:rửa chén'), ['Để con rửa chén cho.', 'Låt mig diska.']);
  assert.deepEqual(render('help', 0, 1, 'actions:nấu ăn'), ['Để con phụ cô nấu ăn.', 'Jag hjälper dig att laga mat.']);
  assert.deepEqual(render('help', 2, 0, 'home:giăng mùng'), ['Cô chỉ con giăng mùng với.', 'Kan du visa mig hur man sätter upp myggnätet?']);
  assert.deepEqual(render('permission', 0, 0, 'actions:đi vệ sinh'), ['Con xin phép đi vệ sinh ạ.', 'Ursäkta, jag ska gå på toaletten.']);
  assert.deepEqual(render('gift', 0, 0, 'family:dì'), ['Con có chút quà biếu dì ạ.', 'Jag har en liten present till moster.']);
  assert.deepEqual(render('wish', 0, 0, 'family:ông nội'), ['Con chúc ông nội năm mới mạnh khỏe ạ.', 'Gott nytt år och god hälsa, farfar!']);
  assert.deepEqual(render('sorry', 0, 0, 'family:cô'), ['Con xin lỗi cô ạ.', 'Förlåt, faster!']);
  assert.deepEqual(render('sweden', 0, 0, 'weather:nắng'), ['Bên Thụy Điển có nắng không?', 'Är det soligt i Sverige? (en äldre frågar dig)']);
  assert.deepEqual(render('keepintouch', 1, 0, 'family:bà ngoại'), ['Con nhớ bà ngoại lắm.', 'Jag saknar mormor så mycket.']);
  // Polish the word tasks left for the patterns.
  assert.match(word('phrases:chúc ngủ ngon').note, /đi ngủ nha/, 'a Southerner says Con đi ngủ nha to the elders');
  assert.match(word('phrases:giỏi quá!').note, /mới học thôi/);
});

test('spot checks: everyday needs', () => {
  assert.deepEqual(render('like', 2, 0, 'countryside:câu cá'), ['Con thích câu cá.', 'Jag tycker om att fiska.']);
  assert.deepEqual(render('like', 3, 0, 'countryside:miền Tây'), ['Con thích miền Tây lắm.', 'Jag tycker mycket om Mekongdeltat.']);
  // Goods whose Swedish is plural (byxor, solglasögon) never meet "den här".
  assert.deepEqual(render('price', 0, 0, 'market:áo'), ['Áo này bao nhiêu tiền?', 'Hur mycket kostar den här tröjan?']);
  assert.deepEqual(render('price', 1, 0, 'market:bóp'), ['Bóp này mắc quá!', 'Den här plånboken är för dyr!']);
  for (const id of ['market:quần', 'market:kính mát']) {
    const p = pattern('price');
    assert.ok([0, 1].every((i) => !fits(slotOf(p, p.variants[i]), word(id))), `${id}: not "den här byxorna"`);
  }
  assert.deepEqual(render('price', 2, 0, 'market:quần'), ['Chị ơi, quần bao nhiêu?', 'Ursäkta, vad kostar byxorna?']);
  assert.deepEqual(render('price', 2, 0, 'market:kính mát'), ['Chị ơi, kính mát bao nhiêu?', 'Ursäkta, vad kostar solglasögonen?']);
  assert.ok(!wordsFor('price').includes(word('food:tôm')), 'never "vad kostar räkan?"');
  assert.deepEqual(render('buy', 0, 0, 'travel:nón bảo hiểm'), ['Con muốn mua một cái nón bảo hiểm.', 'Jag vill köpa en hjälm.']);
  assert.deepEqual(render('buy', 0, 0, 'market:kính mát'), ['Con muốn mua kính mát.', 'Jag vill köpa solglasögon.']);
  // Food is bought by the lot or to take away: never "Jag vill köpa en räka".
  assert.deepEqual(render('buy', 1, 0, 'food:tôm'), ['Con đi mua tôm.', 'Jag går och köper räkor.']);
  assert.deepEqual(render('buy', 1, 0, 'food:xoài'), ['Con đi mua xoài.', 'Jag går och köper mango.']);
  assert.ok(!pattern('buy').variants.some((v) => v.t.some(([vi]) => vi.includes('{w:mot}')) && fits(slotOf(pattern('buy'), v), word('food:tôm'))));
  // How he feels: never "Jag är så frisk" or "Jag är så skön".
  assert.deepEqual(render('feel', 0, 0, 'meal:đói bụng'), ['Con đói bụng quá.', 'Jag är så hungrig.']);
  assert.deepEqual(render('feel', 0, 1, 'feelings:vui'), ['Con vui lắm.', 'Jag är väldigt glad.']);
  assert.deepEqual(render('feel', 2, 0, 'feelings:mệt'), ['Em mệt không?', 'Är du trött?']);
  for (const id of ['body:khỏe', 'body:bệnh', 'describe:rảnh', 'feelings:sướng']) assert.ok(!wordsFor('feel').includes(word(id)), id);
  // The body and what you can have.
  assert.deepEqual(render('sick', 0, 0, 'body:đầu'), ['Con bị đau đầu.', 'Jag har ont i huvudet.']);
  assert.deepEqual(render('sick', 0, 1, 'body:răng'), ['Con đau răng quá.', 'Jag har så ont i tanden.']);
  // A sore throat is "ont i halsen"; a sore neck "ont i nacken".
  assert.deepEqual(render('sick', 0, 0, 'body:cổ họng'), ['Con bị đau cổ họng.', 'Jag har ont i halsen.']);
  assert.deepEqual(render('sick', 0, 0, 'body:cổ'), ['Con bị đau cổ.', 'Jag har ont i nacken.']);
  assert.deepEqual(render('sick', 1, 0, 'body:sốt'), ['Con bị sốt.', 'Jag har feber.']);
  assert.deepEqual(render('sick', 1, 0, 'body:cảm'), ['Con bị cảm.', 'Jag har en förkylning.']);
  assert.deepEqual(render('weather', 0, 0, 'weather:oi'), ['Trời oi quá!', 'Det är så kvavt!']);
  assert.deepEqual(render('goto', 0, 0, 'travel:xe buýt'), ['Con đi xe buýt.', 'Jag åker buss.']);
  // tới: "Con muốn đi trường" is no Vietnamese, and "đi chợ" alone means to go shopping.
  assert.deepEqual(render('goto', 1, 0, 'market:chợ'), ['Con muốn tới chợ.', 'Jag vill åka till marknaden.']);
  assert.deepEqual(render('goto', 1, 0, 'work:trường'), ['Con muốn tới trường.', 'Jag vill åka till skolan.']);
  assert.deepEqual(render('goto', 2, 0, 'travel:sân bay'), ['Anh ơi, cho em ra sân bay.', 'Kan du köra mig till flygplatsen?']);
  assert.deepEqual(render('stay', 0, 0, 'time:tuần'), ['Con ở lại hai tuần.', 'Jag stannar i två veckor.']);
  // What a guest borrows: never the elders' wallet (it sounds like asking for money).
  assert.deepEqual(render('stay', 2, 0, 'travel:nón bảo hiểm'), ['Cho con mượn cái nón bảo hiểm ạ.', 'Kan jag få låna en hjälm?']);
  assert.deepEqual(render('stay', 2, 0, 'weather:dù'), ['Cho con mượn cây dù ạ.', 'Kan jag få låna ett paraply?']);
  assert.ok(!wordsFor('stay').includes(word('market:bóp')));
  assert.deepEqual(render('need', 0, 0, 'home:khăn tắm'), ['Con cần khăn tắm.', 'Jag behöver en badhandduk.']);
  assert.deepEqual(render('noteat', 0, 0, 'food:thịt bò'), ['Con không ăn thịt bò.', 'Jag äter inte nötkött.']);
  assert.deepEqual(render('noteat', 1, 0, 'drinks:bia'), ['Con không uống bia.', 'Jag dricker inte öl.']);
  // The house: "Có … không?" takes the things a guest asks for too.
  assert.deepEqual(render('isthere', 0, 1, 'home:máy lạnh'), ['Ở đây có máy lạnh không ạ?', 'Finns det luftkonditionering här?']);
  assert.deepEqual(render('isthere', 0, 0, 'home:khăn tắm'), ['Có khăn tắm không ạ?', 'Finns det badhanddukar?']);
});

// The Vietnamese of every sentence a pattern's templates make.
const filledVi = (id) => {
  const p = pattern(id);
  return p.variants.flatMap((v) => v.t.flatMap(([vi, sv]) => WORDS.filter((w) => fits(slotOf(p, v), w)).map((w) => fill({ vi, sv }, w).vi)));
};

test('nothing against her country, and plain water only where water reads right', () => {
  // A country or city is only praised: no "Con không thích Việt Nam", no "Cô chú thích Việt Nam không ạ?".
  const places = WORDS.filter((w) => fits('noun:country|city', w));
  const asks = allTemplates().filter(({ t }) => syllables(gaps(t[0])).includes('không') || t[0].includes('?'));
  const bad = asks.flatMap(({ p, v, t }) => places.filter((w) => fits(slotOf(p, v), w)).map((w) => `${p.id}: ${fill({ vi: t[0], sv: t[1] }, w).vi}`));
  assert.deepEqual(bad, []);
  // Water is asked for and offered, never praised, refused or served to the elders as a treat.
  assert.ok(!filledVi('noteat').includes(capVi(`${A.me} không uống nước.`)), 'Con không uống nước');
  for (const vi of ['Nước sôi ngon quá!', 'Nước lọc ngon quá!']) assert.ok(!filledVi('delicious').includes(vi), vi);
  assert.ok(!filledVi('invite').includes(capVi(`${A.me} mời ${A.you} uống nước sôi.`)), 'mời … uống nước sôi');
  assert.deepEqual(render('want', 2, 0, 'drinks:nước lọc'), ['Con muốn uống nước lọc.', 'Jag vill dricka vanligt vatten.']);
  assert.deepEqual(render('isthere', 0, 0, 'drinks:nước sôi'), ['Có nước sôi không ạ?', 'Finns det kokt vatten?']);
});

// A practice card drills the headline (SV → VI): it must be what he says, not what he is asked.
test("the family's questions about him are headlined by his answer, with the question as the first example", () => {
  const head = {
    age: [capVi(`dạ, ${A.me} ba mươi tuổi`), capVi(`${A.me} bao nhiêu tuổi?`)],
    married: [capVi(`dạ, ${A.me} chưa có vợ ạ`), capVi(`${A.me} có vợ chưa?`)],
    siblings: [capVi(`${A.me} có ___`), capVi(`${A.me} có mấy anh chị em?`)],
  };
  for (const [id, [answer, question]] of Object.entries(head)) {
    const p = pattern(id);
    assert.deepEqual([p.vi, p.variants[0].vi, p.variants[0].ex[0][0]], [answer, answer, question], id);
  }
});

// ---------- who says it ----------

// The book's rule, in the patterns: a line is his own, said to an older relative, unless its
// Swedish ends with BY_ELDERS, "(en äldre frågar dig)" or "(en äldre säger till dig)". A card
// drills the headline (SV → VI) and shows the variant's as his, so neither may be an older
// relative's line. toHim (tests/vietnamese.js) guesses those lines, as the book's test does.
const byElders = (sv) => BY_ELDERS.some((m) => sv.endsWith(m));

test("an older relative's line to him heads nothing, and its Swedish says an older relative says it", () => {
  assert.ok(toHim(`${A.me} ăn cơm chưa?`) && toHim(`Vô nhà đi ${A.me}!`), 'an elder asks him, an elder calls him');
  assert.ok(toHim(`Không sao đâu, ${A.me}.`) && toHim(`Ngon không ${A.me}?`), 'an elder calls him after a comma or a question');
  assert.ok(toHim(`Đẹp hen ${A.me}!`) && toHim(`Ngon mà ${A.me}!`), 'an elder calls him after the little words');
  assert.ok(!toHim(`${A.me} ngồi đây được không ạ?`) && !toHim(`${A.me} là con út.`) && !toHim(`Dạ, ${A.me} đây!`), 'his own lines');
  assert.ok(!toHim(`Đây là ba má ${A.me}.`) && !toHim(`Anh Hai cao hơn ${A.me}.`), 'him as "me" at the end');
  assert.ok(toHim(`${A.me} {w} chưa?`) && !toHim(`dạ, ${A.me} {w} rồi ạ.`) && !toHim(`đây là {w} của ${A.me}.`), 'templates, with their gaps');
  const bad = [];
  for (const p of PATTERNS) {
    if (toElders(p.variants[0]) && toHim(p.vi)) bad.push(`${p.id}: the headline ${p.vi}`);
    p.variants.forEach((v, i) => {
      // To a child he is the one who says con.
      if (!toElders(v)) return;
      if (toHim(v.vi)) bad.push(`${p.id}#${i}: the variant ${v.vi}`);
      for (const [vi, sv] of [...v.ex, ...v.t]) if (toHim(vi) && !byElders(sv)) bad.push(`${p.id}#${i}: ${vi} = ${sv}`);
    });
  }
  assert.deepEqual(bad, []);
});

// Where an older relative's question or remark headed a variant, his answer heads it now and the
// remark is its first example, labelled (as age, married and siblings above).
test("an older relative's remark to him is the variant's first example, his answer its headline", () => {
  const answered = {
    'howareyou#2': [capVi(`dạ, ba má ${A.me} khỏe ạ`), capVi(`ba má ${A.me} khỏe không?`)],
    'like#2': [capVi(`${A.me} thích ___`), capVi(`${A.me} thích làm gì?`)],
    'sleep#1': [capVi(`dạ, ${A.me} ngủ ngon lắm ạ`), capVi(`tối qua ${A.me} ngủ ngon không?`)],
    'married#1': [capVi(`dạ, tụi ${A.me} chưa biết ạ`), 'Chừng nào hai đứa cưới?'],
    'married#2': [capVi(`dạ, ${A.me} chưa có con ạ`), capVi(`${A.me} có con chưa?`)],
    'sick#2': [capVi(`dạ, ${A.me} hơi mệt thôi ạ`), capVi(`${A.me} bị sao vậy?`)],
    'full#1': [capVi(`dạ, ${A.me} ăn nhiều rồi ạ`), 'Ăn nhiều vô!'],
    'compliment#1': [capVi(`dạ, ${A.me} cám ơn ạ`), capVi(`${A.me} đẹp trai quá!`)],
    'help#1': [capVi(`dạ, để ${A.me} phụ một chút ạ`), capVi(`thôi, ${A.me} ngồi chơi đi.`)],
    'sorry#1': ['Dạ, không sao đâu ạ', capVi(`không sao đâu ${A.me}.`)],
    'wait#1': [capVi(`${A.you} cứ từ từ ạ`), capVi(`từ từ thôi ${A.me}!`)],
  };
  for (const [key, [answer, remark]] of Object.entries(answered)) {
    const [id, i] = key.split('#');
    const v = pattern(id).variants[Number(i)];
    assert.deepEqual([v.vi, v.ex[0][0]], [answer, remark], key);
    assert.ok(byElders(v.ex[0][1]), `${key}: ${v.ex[0][1]}`);
  }
  // Lines toHim cannot tell from his own: an older relative thanks him, tells him what to do,
  // praises him, speaks of herself as cô, answers with ừ, or asks without naming him.
  const saidToHim = [
    ['howareyou', 'Ông bà vẫn khỏe. Cháu khỏe không?'], ['thanks', capVi(`cám ơn ${A.me} nha.`)], ['full', capVi(`${A.me} ăn thêm đi!`)],
    ['call', capVi(`${A.me} ơi, lại đây!`)], ['introduce', capVi(`${A.me} chào chú Ba đi.`)], ['compliment', capVi(`${A.me} nói tiếng Việt giỏi quá!`)],
    ['compliment', capVi(`${A.me} cao quá!`)], ['help', capVi(`${A.me} là khách mà!`)], ['gift', capVi(`${A.me} lấy cái này đi.`)],
    ['speak', 'Tiếng Thụy Điển có khó không?'], ['doing', capVi(`${A.youF} đang nấu cơm.`)], ['must', capVi(`để ${A.youF} chở ${A.me} đi.`)],
    ['may', capVi(`được, ${A.me} ngồi đi.`)], ['should', 'Ừ, không nên uống nước máy.'], ['right', 'Ừ, đúng rồi.'],
    ['also', capVi(`${A.youF} thích ăn cay lắm.`)], ['whatever', 'Mai mình đi đâu chơi?'], ['whatever', 'Mấy giờ mình đi?'],
    ['clock', 'Hai giờ rưỡi rồi.'], ['sweden', 'bên Thụy Điển có {w} không?'],
  ];
  const bad = saidToHim.filter(([id, line]) => {
    const pairs = pattern(id).variants.flatMap((v) => [...v.ex, ...v.t]);
    const pair = pairs.find(([vi]) => vi === line);
    return !pair || !byElders(pair[1]);
  });
  assert.deepEqual(bad, []);
});

test('to the elders a guest says dạ, ạ and mời, never a bare command', () => {
  const thanks = pattern('thanks').variants[2].ex.map((e) => e[0]);
  assert.ok(thanks.includes('Dạ, có gì đâu ạ.') && !thanks.includes('Có gì đâu!'));
  const elderTexts = PATTERNS.flatMap((p) => p.variants.filter(toElders).flatMap((v) => [v.vi, ...v.ex.map((e) => e[0]), ...v.t.map((t) => t[0])].map((s) => `${p.id}: ${s}`)));
  assert.deepEqual(elderTexts.filter((s) => syllableHits(s, ['lẹ lên']).length || (/vô ăn cơm/.test(s) && !/mời/.test(s))), []);
  assert.equal(pattern('wait').vi, capVi(`${A.you} chờ ${A.me} một chút ạ`));
  // The words say ba and má only after the wedding; on a visit her parents are cô chú or hai bác.
  assert.match(pattern('invite').variants[0].note, /bröllopet/);
  assert.match(pattern('invite').variants[0].note, /hai bác/);
  // Asking an elder politely whether they want something is fine.
  assert.doesNotMatch(pattern('want').variants[0].note, /frågar du inte/);
  assert.match(pattern('want').variants[0].note, /có muốn nghỉ không ạ/);
  assert.ok(pattern('love').variants[0].ex.some(([vi, sv]) => vi === 'Anh thương em nhiều lắm.' && sv === 'Jag älskar dig så mycket.'));
});

// ---------- verbs and time, questions, connectors (Task 12) ----------

const BATCH12 = {
  time: ['already', 'been', 'doing', 'will', 'soon', 'just', 'past', 'days', 'months', 'clock', 'must', 'should', 'can', 'know', 'may', 'maybe'],
  questions: ['isthere', 'where', 'what', 'who', 'which', 'why', 'how', 'howlong', 'when', 'whatever', 'right'],
  connectors: ['and', 'but', 'or', 'because', 'if', 'whenclause', 'more', 'most', 'also', 'before'],
};

test('verbs and time, questions and connectors: each in its group, what a guest needs first early', () => {
  const wrong = Object.entries(BATCH12).flatMap(([g, ids]) => ids.filter((id) => PATTERNS.find((p) => p.id === id)?.group !== g).map((id) => `${g}:${id}`));
  assert.deepEqual(wrong, []);
  // The first days' needs (Con ăn cay được, gì cũng được, … ở đâu ạ?, Con … được không ạ?, Dạ,
  // con đang tắm ạ, Con cũng vậy ạ, the answer to Chừng nào con về?, Mấy giờ mình đi ạ?) come
  // among the family and everyday patterns.
  assert.deepEqual(['can', 'whatever', 'where', 'may', 'doing', 'also', 'when', 'clock'].filter((id) => ORDER.indexOf(id) >= 31), []);
  // The connectors that build longer sentences come after every family and everyday pattern.
  const lastVisit = Math.max(...PATTERNS.filter((p) => p.group === 'family' || p.group === 'everyday').map((p) => ORDER.indexOf(p.id)));
  assert.deepEqual(['because', 'but', 'and', 'or', 'if', 'whenclause', 'before'].filter((id) => ORDER.indexOf(id) < lastVisit), []);
});

// The plan's list for Task 12. The main words head a pattern of their group (the grammar book
// points to it); the others are shown in a variant or an example.
test('every word the plan lists for verbs and time, questions and connectors has a pattern that shows it', () => {
  const heads = {
    time: ['đã', 'đang', 'sẽ', 'mới', 'sắp', 'phải', 'nên', 'có thể', 'được', 'biết'],
    questions: ['gì', 'ai', 'đâu', 'nào', 'sao', 'bao lâu'],
    connectors: [['vì', 'nên'], ['nếu', 'thì'], 'khi', 'với', 'nhưng', 'hay', 'hơn', 'nhất', 'cũng', 'trước khi'],
  };
  const shows = {
    time: ['rồi', 'chưa', 'vừa', 'lúc'],
    questions: ['mấy', 'chừng nào', 'hồi nào', 'khi nào', 'tại sao'],
    connectors: ['và', 'hoặc', 'bằng', 'lúc', 'tại', 'sau khi'],
  };
  const texts = (g, deep) => PATTERNS.filter((p) => p.group === g).flatMap((p) => (deep ? [p.vi, ...p.variants.flatMap((v) => [v.vi, ...v.ex.map((e) => e[0])])] : [p.vi]));
  const missing = (list, deep) => Object.entries(list).flatMap(([g, words]) => words.map((w) => [].concat(w)).filter((ws) => !texts(g, deep).some((s) => ws.every((x) => syllableHits(s, [x]).length))).map((ws) => `${g}: ${ws.join(' … ')}`));
  assert.deepEqual(missing(heads, false), [], 'in a headline');
  assert.deepEqual(missing(shows, true), [], 'in a headline, a variant or an example');
  // bao nhiêu already heads price (everyday).
  assert.ok(syllableHits(pattern('price').vi, ['bao nhiêu']).length);
});

test('spot checks: verbs and time', () => {
  // đã … rồi, đang, sẽ, mới / vừa, sắp: the verb never changes; Swedish takes the tense.
  assert.deepEqual(render('already', 0, 0, 'meal:ăn sáng'), ['Con đã ăn sáng rồi.', 'Jag har redan ätit frukost.']);
  assert.deepEqual(render('doing', 0, 0, 'actions:tắm'), ['Dạ, con đang tắm ạ.', 'Jag håller på att duscha.']);
  assert.deepEqual(render('doing', 1, 0, 'actions:rửa chén'), ['Dạ, Lan đang rửa chén ạ.', 'Lan diskar just nu.']);
  assert.deepEqual(render('will', 0, 0, 'actions:đi chợ'), ['Con sẽ đi chợ.', 'Jag ska handla.']);
  assert.deepEqual(render('just', 0, 0, 'actions:dậy'), ['Con mới dậy.', 'Jag har just gått upp.']);
  assert.deepEqual(render('just', 1, 0, 'actions:ăn'), ['Con vừa ăn xong.', 'Jag har precis ätit.']);
  assert.deepEqual(render('soon', 0, 0, 'travel:đi du lịch'), ['Con sắp đi du lịch rồi.', 'Jag ska snart resa.']);
  assert.deepEqual(render('soon', 1, 0, 'travel:sân bay'), ['Sắp tới sân bay rồi.', 'Snart är vi på flygplatsen.']);
  // rồi and chưa with places he has been to.
  assert.deepEqual(render('been', 0, 0, 'travel:Đà Lạt'), ['Con đi Đà Lạt rồi.', 'Jag har varit i Da Lat.']);
  assert.deepEqual(render('been', 0, 1, 'countryside:miền Tây'), ['Con chưa đi miền Tây.', 'Jag har inte varit i Mekongdeltat än.']);
  // Time words instead of tenses: the Swedish verb comes second (I går träffade jag …).
  assert.deepEqual(render('past', 0, 0, 'time:hôm qua'), ['Hôm qua con gặp chú Ba.', 'I går träffade jag farbror Ba.']);
  assert.deepEqual(render('past', 0, 0, 'time:năm ngoái'), ['Năm ngoái con gặp chú Ba.', 'I fjol träffade jag farbror Ba.']);
  assert.deepEqual(render('past', 1, 0, 'countryside:đi câu cá'), ['Hôm qua con đi câu cá.', 'I går fiskade jag.']);
  assert.deepEqual(render('past', 1, 0, 'actions:đi dạo'), ['Hôm qua con đi dạo.', 'I går tog jag en promenad.']);
  assert.deepEqual(render('will', 1, 0, 'time:tuần sau'), ['Tuần sau con qua thăm cô chú.', 'Nästa vecka kommer jag och hälsar på er.']);
  assert.deepEqual(render('will', 1, 0, 'time:lát nữa'), ['Lát nữa con qua thăm cô chú.', 'Om en stund kommer jag och hälsar på er.']);
  assert.deepEqual(render('maybe', 1, 0, 'time:sang năm'), ['Sang năm có thể con qua nữa.', 'Jag kanske kommer tillbaka nästa år.']);
  assert.deepEqual(render('maybe', 2, 0, 'actions:đi dạo'), ['Có thể mai mình đi dạo.', 'Vi kanske tar en promenad i morgon.']);
  // Days and months: på måndag, i april.
  assert.deepEqual(render('days', 0, 0, 'time:thứ hai'), ['Hôm nay thứ hai.', 'I dag är det måndag.']);
  assert.deepEqual(render('days', 1, 0, 'time:thứ bảy'), ['Thứ bảy con rảnh.', 'På lördag är jag ledig.']);
  assert.deepEqual(render('days', 1, 1, 'time:chủ nhật'), ['Chủ nhật con về Thụy Điển.', 'På söndag åker jag hem till Sverige.']);
  assert.deepEqual(render('months', 0, 0, 'time:tháng năm'), ['Con sinh tháng năm.', 'Jag är född i maj.']);
  assert.deepEqual(render('months', 1, 0, 'time:tháng tư'), ['Tháng tư năm sau con qua nữa ạ.', 'I april nästa år kommer jag tillbaka.']);
  // The modal verbs: phải, nên, được, biết, có thể.
  assert.deepEqual(render('must', 0, 0, 'home:cởi giày'), ['Con phải cởi giày.', 'Jag måste ta av skorna.']);
  assert.deepEqual(render('should', 0, 0, 'actions:đi chơi'), ['Mình nên đi chơi.', 'Vi borde hitta på något.']);
  assert.deepEqual(render('should', 0, 1, 'countryside:đi câu cá'), ['Mình có nên đi câu cá không ạ?', 'Borde vi fiska?']);
  // không phải before a verb is "don't have to"; không cần đâu turns down help.
  assert.match(pattern('must').variants[2].note, /không phải före ett verb: behöver inte/);
  assert.ok(pattern('must').variants[2].note.includes(`Mai ${A.me} không phải đi làm`));
  assert.doesNotMatch(pattern('must').variants[2].note, /betyder något annat/);
  // The advice he gets, said as he would say it to the elders.
  assert.deepEqual([pattern('should').variants[2].vi, pattern('should').variants[2].sv], ['Mình không nên uống nước máy, phải không ạ?', 'Man ska inte dricka kranvatten, eller hur?']);
  assert.ok(pattern('soon').variants[2].ex.some(([vi, sv]) => vi === 'Sắp mưa rồi.' && sv === 'Det börjar snart regna.'));
  // được after the verb, không … được before and after it. No template: "Ja, jag kan dricka
  // smoothie" answers nobody's question.
  assert.deepEqual(pattern('can').variants.map((v) => [v.vi, v.sv]), [
    [capVi(`${A.me} ăn cay được`), 'Jag tål stark mat'], [capVi(`${A.me} uống được một chút`), 'Jag dricker lite grann'], [capVi(`${A.me} ngủ không được`), 'Jag kan inte sova'],
  ]);
  assert.deepEqual(render('know', 0, 0, 'countryside:bơi'), ['Con biết bơi.', 'Jag kan simma.']);
  assert.deepEqual(render('know', 0, 1, 'sweden:trượt tuyết'), ['Con không biết trượt tuyết.', 'Jag kan inte åka skidor.']);
  assert.deepEqual(render('know', 0, 0, 'travel:chạy xe'), ['Con biết chạy xe.', 'Jag kan köra moped.']);
  assert.deepEqual(render('may', 0, 0, 'home:ngủ lại'), ['Con ngủ lại được không ạ?', 'Får jag sova över?']);
  assert.deepEqual(render('may', 0, 0, 'actions:chụp hình'), ['Con chụp hình được không ạ?', 'Får jag ta kort?']);
});

test('spot checks: questions and connectors', () => {
  assert.deepEqual(render('where', 0, 0, 'home:nhà tắm'), ['Nhà tắm ở đâu ạ?', 'Var är badrummet?']);
  assert.deepEqual(render('where', 0, 0, 'market:chợ'), ['Chợ ở đâu ạ?', 'Var är marknaden?']);
  assert.deepEqual(render('where', 1, 0, 'market:ngân hàng'), ['Anh ơi, cho em hỏi, ngân hàng ở đâu vậy?', 'Ursäkta, var ligger banken?']);
  // "this one" is one: never "Är det här baguetter?"; a mass noun stays bare.
  assert.deepEqual(render('what', 1, 0, 'food:xoài'), ['Cái này có phải là xoài không ạ?', 'Är det här en mango?']);
  assert.deepEqual(render('what', 1, 0, 'food:bánh mì'), ['Cái này có phải là bánh mì không ạ?', 'Är det här en baguette?']);
  assert.deepEqual(render('what', 1, 0, 'food:rau'), ['Cái này có phải là rau không ạ?', 'Är det här grönsaker?']);
  assert.deepEqual(render('who', 0, 0, 'family:dì'), ['Dì của Lan là ai vậy ạ?', 'Vem är Lans moster?']);
  assert.equal(pattern('who').variants[2].vi, capVi(`dạ, ${A.me} là bạn trai của Lan ạ`));
  assert.deepEqual(render('right', 0, 0, 'family:bà ngoại'), ['Đây là bà ngoại của Lan, phải không ạ?', 'Det här är Lans mormor, eller hur?']);
  assert.deepEqual(render('why', 1, 0, 'describe:ngon'), ['Dạ, con thấy ngon lắm ạ.', 'Jag tycker att det är väldigt gott.']);
  // The way, not the vehicle: "Hur tar man sig till parkeringen?" asks nothing.
  assert.deepEqual(render('how', 2, 0, 'travel:sân bay'), ['Tới sân bay đi đường nào ạ?', 'Hur hittar man till flygplatsen?']);
  assert.deepEqual(render('how', 2, 0, 'travel:bãi giữ xe'), ['Tới bãi giữ xe đi đường nào ạ?', 'Hur hittar man till parkeringen?']);
  assert.deepEqual(render('howlong', 0, 0, 'market:chợ'), ['Từ đây tới chợ mất bao lâu ạ?', 'Hur lång tid tar det härifrån till marknaden?']);
  assert.deepEqual(render('howlong', 1, 0, 'time:tiếng'), ['Mất mấy tiếng ạ?', 'Hur många timmar tar det?']);
  assert.deepEqual(render('when', 0, 0, 'time:ngày mai'), ['Dạ, ngày mai con về ạ.', 'Jag åker hem i morgon.']);
  assert.deepEqual(render('when', 1, 0, 'time:hôm qua'), ['Dạ, con mới qua hôm qua ạ.', 'Jag kom hit i går.']);
  // Comparison: hơn, nhất, bằng, with the Swedish comparative and superlative.
  assert.deepEqual(render('more', 0, 0, 'market:rẻ'), ['Cái này rẻ hơn.', 'Den här är billigare.']);
  assert.deepEqual(render('more', 0, 0, 'describe:tốt'), ['Cái này tốt hơn.', 'Den här är bättre.']);
  assert.deepEqual(render('more', 0, 0, 'describe:nặng'), ['Cái này nặng hơn.', 'Den här är tyngre.']);
  assert.deepEqual(render('more', 0, 1, 'describe:lớn'), ['Cái này lớn hơn cái kia.', 'Den här är större än den där.']);
  assert.deepEqual(render('more', 1, 0, 'describe:lớn'), ['Cái này lớn bằng cái kia.', 'Den här är lika stor som den där.']);
  assert.deepEqual(render('most', 0, 0, 'describe:ngon'), ['Cái này ngon nhất.', 'Den här är godast.']);
  assert.deepEqual(render('most', 0, 0, 'describe:tốt'), ['Cái này tốt nhất.', 'Den här är bäst.']);
  assert.deepEqual(render('most', 1, 0, 'food:tôm'), ['Con thích tôm nhất.', 'Jag tycker bäst om räkor.']);
  assert.deepEqual(render('which', 0, 0, 'market:rẻ'), ['Cái nào rẻ hơn ạ?', 'Vilken är billigare?']);
  assert.deepEqual(render('which', 0, 1, 'describe:ngon'), ['Cái nào ngon nhất ạ?', 'Vilken är godast?']);
  // The connectors.
  assert.deepEqual(render('and', 0, 0, 'family:dì'), ['Con với dì đi chợ.', 'Moster och jag ska till marknaden.']);
  assert.deepEqual(render('but', 0, 0, 'actions:đi dạo'), ['Con muốn đi dạo, nhưng con mệt quá.', 'Jag vill ta en promenad, men jag är så trött.']);
  assert.deepEqual(render('or', 0, 0, 'actions:đi chợ'), ['Mình đi chợ hay ở nhà ạ?', 'Ska vi handla eller stanna hemma?']);
  assert.deepEqual(render('or', 0, 0, 'countryside:đi bơi'), ['Mình đi bơi hay ở nhà ạ?', 'Ska vi bada eller stanna hemma?']);
  assert.deepEqual(render('or', 1, 0, 'time:thứ bảy'), ['Con về ngày mai hoặc thứ bảy.', 'Jag åker hem i morgon eller på lördag.']);
  assert.deepEqual(render('because', 1, 0, 'actions:đi chợ'), ['Vì trời mưa nên mình không đi chợ được.', 'Eftersom det regnar kan vi inte handla.']);
  assert.deepEqual(render('if', 0, 0, 'countryside:đi câu cá'), ['Nếu trời không mưa thì mình đi câu cá nha.', 'Om det inte regnar kan vi fiska.']);
  assert.deepEqual(render('if', 1, 0, 'actions:đi chơi'), ['Nếu cô chú rảnh thì mình đi chơi nha.', 'Om ni har tid kan vi hitta på något.']);
  assert.deepEqual(render('whenclause', 0, 0, 'meal:ăn sáng'), ['Khi ăn sáng xong, mình đi.', 'När vi har ätit frukost går vi.']);
  assert.deepEqual(render('also', 1, 0, 'actions:chụp hình'), ['Con cũng chụp hình.', 'Jag tar kort också.']);
});

// Every word a slot takes must make a sentence a Southerner would say and a Swede would write.
test('the slots of verbs and time, questions and connectors take only the words that read right', () => {
  const none = (id, ids) => ids.filter((x) => wordsFor(id).includes(word(x)));
  // Comparison: no "mer rätt", "fullare av folk", "underbarare".
  for (const id of ['more', 'most', 'which']) assert.deepEqual(none(id, ['describe:đúng', 'describe:sai', 'describe:đông', 'describe:tuyệt vời', 'describe:bình thường', 'describe:mập']), [], id);
  // A thing is dài (längre), never cao ("Den här är längre"); dễ and nhẹ would both say "lättare".
  for (const id of ['more', 'most', 'which']) assert.deepEqual(none(id, ['describe:cao', 'describe:thấp', 'describe:dễ']), [], id);
  assert.ok(wordsFor('more').includes(word('describe:nhẹ')) && wordsFor('more').includes(word('describe:dài')));
  assert.equal(svForm(word('describe:nặng'), 'komp'), 'tyngre');
  // Plans are outings: never "Con sẽ đi vệ sinh" or "Vi borde gå till jobbet"; an outing is
  // đi câu cá, đi bơi ("Mình bơi hay ở nhà ạ?" is no suggestion).
  for (const id of ['will', 'soon', 'should', 'maybe', 'but', 'or', 'because', 'if']) {
    assert.deepEqual(none(id, ['actions:đi vệ sinh', 'actions:đi', 'work:đi làm', 'actions:ngồi', 'countryside:câu cá', 'countryside:bơi']), [], id);
  }
  // What he did yesterday: never "I går hittade jag på något" or "I går reste jag".
  assert.deepEqual(none('past', ['actions:đi chơi', 'travel:đi du lịch']), []);
  // He has to take his medicine, never "Con phải hết bệnh" or "Con phải tốt nghiệp".
  assert.deepEqual(none('must', ['body:hết bệnh', 'work:tốt nghiệp']), []);
  // His favourite food is never spirits or instant noodles.
  assert.deepEqual(none('most', ['drinks:rượu', 'drinks:rượu đế', 'drinks:rượu vang', 'food:mì gói']), []);
  // Before the wedding her parents are not ba and má.
  assert.deepEqual(none('and', ['family:ba', 'family:má']), []);
  // Asking leave: never "Får jag åka skidor?" or "Får jag shoppa?"; going home and the toilet
  // are said with xin phép (permission), never "Con về được không ạ?" like a child at school.
  assert.deepEqual(none('may', ['sweden:trượt tuyết', 'market:đi mua sắm', 'actions:ngồi', 'actions:nói chuyện', 'actions:đi chơi', 'actions:về', 'actions:đi vệ sinh']), []);
  // biết is a skill: never "Con biết đi dạo".
  assert.deepEqual(none('know', ['actions:đi dạo', 'actions:đi bộ', 'travel:đi du lịch', 'market:đi mua sắm']), []);
  // đang is what he is busy with when someone calls: never "Jag håller på att gå".
  assert.deepEqual(none('doing', ['actions:đi', 'actions:ngồi', 'actions:thử', 'actions:về']), []);
  // hồi xưa (long ago) is no time for meeting chú Ba; the lunar months are no birthday for a Swede.
  assert.deepEqual(none('past', ['time:hồi xưa']), []);
  assert.deepEqual(none('when', ['time:hồi xưa']), []);
  assert.deepEqual(none('months', ['time:tháng giêng', 'time:tháng chạp']), []);
});

// His own questions to the elders end politely in ạ (or are the polite Dạ? for "pardon?").
test('in verbs and time, questions and connectors, every question he asks the elders ends politely', () => {
  const bad = [];
  for (const p of PATTERNS.filter((x) => BATCH12[x.group])) {
    for (const v of p.variants.filter(toElders)) {
      for (const s of [v.vi, ...v.t.map((t) => t[0])]) {
        if (s.trim().endsWith('?') && !syllableHits(s, ['ạ', 'dạ']).length) bad.push(`${p.id}: ${s}`);
      }
    }
  }
  assert.deepEqual(bad, []);
  // At a stall or with a cousin the bare Có … không? is enough; the note says so.
  assert.match(pattern('isthere').variants[0].note, /Có … không\?/);
  // And each pattern that has a way of saying it to his girlfriend or a cousin says so with `to`.
  const to = (id) => pattern(id).variants.map((v) => v.to || 'elder');
  for (const id of ['doing', 'or', 'because', 'if', 'also']) assert.ok(to(id).includes('partner'), id);
  for (const id of ['where', 'soon']) assert.ok(to(id).includes('peer'), id);
});
