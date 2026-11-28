import { test } from 'node:test';
import assert from 'node:assert/strict';
import { patternExamples, wordExamples } from '../js/examples.js';

const drink = (id, vi, sv, o = {}) => ({ id, vi, sv, type: 'noun', g: 'ett', m: 1, kind: 'drink', ...o });
const tra = drink('trà', 'trà', 'te');
const nuoc = drink('nước', 'nước', 'vatten');
const caPhe = drink('cà phê', 'cà phê', 'kaffe');
const bia = drink('bia', 'bia', 'öl');
const sua = drink('sữa', 'sữa', 'mjölk', { g: 'en' });
const di = { id: 'đi', vi: 'đi', sv: 'gå', type: 'verb', vf: ['går', 'gick', 'gått'] };
const WORDS = [tra, nuoc, caPhe, bia, sua, di]; // most common first

const want = {
  key: 'p:want',
  vi: 'Con muốn uống ___',
  sv: 'Jag vill dricka ___',
  slot: 'noun:drink',
  variants: [
    {
      vi: 'Con muốn uống ___',
      sv: 'Jag vill dricka ___',
      ex: [['Con muốn uống nước dừa.', 'Jag vill dricka kokosvatten.'], ['Con muốn uống nước.', 'Jag vill dricka vatten.']],
      t: [['Con muốn uống {w}.', 'Jag vill dricka {w}.']],
    },
    { vi: 'Cho con xin ___', sv: 'Kan jag få ___?', ex: [['Cho con xin ly trà.', 'Kan jag få te?']], t: [] },
  ],
};

const order = {
  key: 'p:order',
  vi: 'Cho con xin ___',
  sv: 'Kan jag få ___?',
  slot: 'noun:drink',
  variants: [
    { vi: 'Cho con xin ___', sv: 'Kan jag få ___?', ex: [['Cho con xin nước.', 'Kan jag få vatten?']], t: [['Cho con xin {w}.', 'Kan jag få {w}?']] },
    { vi: 'Có ___ không?', sv: 'Finns det ___?', ex: [['Có nước không?', 'Finns det vatten?']], t: [['Có {w} không?', 'Finns det {w}?']] },
  ],
};

const where = {
  key: 'p:where',
  vi: '___ ở đâu?',
  sv: 'Var är ___?',
  slot: 'noun:place',
  variants: [{ vi: '___ ở đâu?', sv: 'Var är ___?', ex: [['Chợ ở đâu?', 'Var är marknaden?']], t: [['{w} ở đâu?', 'Var är {w:def}?']] }],
};

// A one-variant pattern that fits drinks, labelled "Mẫu N ___ · Mönster N".
const numbered = (i) => ({
  key: `p:${i}`,
  vi: `Mẫu ${i} ___`,
  sv: `Mönster ${i}`,
  slot: 'noun:drink',
  variants: [{ vi: `Mẫu ${i} ___`, sv: `___ ${i}`, ex: [[`Ví dụ ${i}.`, `Exempel ${i}.`]], t: [[`{w} ${i}.`, `{w} ${i}.`]] }],
});

const sel = (...items) => (x) => items.includes(x);
const none = () => false;
const generated = (rows) => rows.filter((r) => r.viParts);
const hlVi = (row) => row.viParts.find((p) => p.hl).text;
const all = (res) => [...res.selected, ...res.examples];

// ---------- pattern card ----------

test('pattern examples start with one sentence per selected word that fits, most common first', () => {
  const res = patternExamples(want, 0, { words: WORDS, isSelected: sel(nuoc, tra, di), isKnown: none });
  assert.deepEqual(res.selected.map((r) => [r.vi, r.sv]), [['Con muốn uống trà.', 'Jag vill dricka te.'], ['Con muốn uống nước.', 'Jag vill dricka vatten.']]);
  assert.ok(res.selected.every((r) => r.viParts.some((p) => p.hl) && r.svParts.some((p) => p.hl)));
  assert.ok(!all(res).some((r) => /uống đi/.test(r.vi)), 'a verb does not fit "Con muốn uống ___"');
});

test('a selected word that does not fit a form is listed as not used', () => {
  const res = patternExamples(want, 0, { words: WORDS, isSelected: sel(nuoc, di), isKnown: none });
  assert.deepEqual(res.notUsed, [di]);
  assert.deepEqual(res.selected.map((r) => r.vi), ['Con muốn uống nước.']);
});

test('with nothing selected there is no selection section', () => {
  const res = patternExamples(want, 0, { words: WORDS, isSelected: none, isKnown: none });
  assert.deepEqual(res.selected, []);
  assert.deepEqual(res.notUsed, []);
});

test('hand-written examples open the Examples section, without highlight', () => {
  const res = patternExamples(want, 0, { words: WORDS, isSelected: sel(tra), isKnown: none });
  assert.equal(res.selected[0].vi, 'Con muốn uống trà.');
  assert.deepEqual(res.examples[0], { vi: 'Con muốn uống nước dừa.', sv: 'Jag vill dricka kokosvatten.' });
});

test('a hand-written example equal to a generated one appears once, highlighted', () => {
  const res = patternExamples(want, 0, { words: WORDS, isSelected: sel(nuoc), isKnown: none });
  const same = all(res).filter((r) => r.vi === 'Con muốn uống nước.');
  assert.equal(same.length, 1);
  assert.ok(same[0].viParts, 'the highlighted, generated sentence is kept');
});

test('then up to 3 with learned words, never repeating a selected word', () => {
  for (let run = 0; run < 30; run++) {
    const res = patternExamples(want, 0, { words: WORDS, isSelected: sel(tra), isKnown: sel(tra, nuoc, caPhe, bia, sua) });
    assert.equal(generated(res.examples).length, 3, '3 learned extras');
    assert.equal(all(res).filter((r) => r.vi === 'Con muốn uống trà.').length, 1);
    assert.equal(new Set(all(res).map((r) => r.vi)).size, all(res).length, 'no sentence twice');
  }
});

test('with no fitting word learned, the extras come from the 15 most common fitting words', () => {
  const many = Array.from({ length: 20 }, (_, i) => drink(`d${i}`, `nước ${i}`, `dryck${i}`));
  const first15 = new Set(Array.from({ length: 15 }, (_, i) => `nước ${i}`));
  for (let run = 0; run < 50; run++) {
    const extras = generated(patternExamples(want, 0, { words: many, isSelected: none, isKnown: none }).examples);
    assert.equal(extras.length, 3);
    for (const r of extras) assert.ok(first15.has(hlVi(r)), `${hlVi(r)} is not among the 15 most common`);
  }
});

test('when every learned word is selected, the extras come from common words', () => {
  const res = patternExamples(want, 0, { words: WORDS, isSelected: sel(tra), isKnown: sel(tra) });
  assert.equal(res.selected.length, 1);
  assert.equal(generated(res.examples).length, 3, '3 common extras');
  assert.equal(all(res).filter((r) => r.vi === 'Con muốn uống trà.').length, 1);
});

test('a form without templates lists every selected word as not used', () => {
  const res = patternExamples(want, 1, { words: WORDS, isSelected: sel(tra, di), isKnown: sel(nuoc) });
  assert.deepEqual(res.selected, []);
  assert.deepEqual(res.notUsed, [tra, di]);
  assert.deepEqual(res.examples, [{ vi: 'Cho con xin ly trà.', sv: 'Kan jag få te?' }]);
});

// ---------- word card ----------

test('word examples start with each selected pattern, one sentence per variant the word fits', () => {
  const res = wordExamples(tra, { patterns: [want, order, where], isSelected: sel(order, where), isKnown: none });
  assert.deepEqual(res.selected.map((r) => [r.vi, r.sv, r.from]), [
    ['Cho con xin trà.', 'Kan jag få te?', 'Cho con xin ___ · Kan jag få ___?'],
    ['Có trà không?', 'Finns det te?', 'Có ___ không? · Kan jag få ___?'],
  ]);
  assert.ok(!all(res).some((r) => r.from?.includes('ở đâu')), 'tea does not fit "___ ở đâu?"');
});

test('a word card lists selected patterns the word fits in no form as not used', () => {
  const res = wordExamples(tra, { patterns: [want, order, where], isSelected: sel(order, where), isKnown: none });
  assert.deepEqual(res.notUsed, [where]);
  assert.equal(res.selected.length, 2);
});

test("then the word's own example, then up to 4 with learned patterns, skipping selected ones", () => {
  const tea = drink('trà', 'trà', 'te', { ex: ['Con uống trà đá.', 'Jag dricker iste.'] });
  const six = Array.from({ length: 6 }, (_, i) => numbered(i));
  for (let run = 0; run < 30; run++) {
    const res = wordExamples(tea, { patterns: six, isSelected: sel(six[2]), isKnown: () => true });
    assert.deepEqual(res.selected.map((r) => r.from), ['Mẫu 2 ___ · Mönster 2']);
    assert.deepEqual(res.examples[0], { vi: 'Con uống trà đá.', sv: 'Jag dricker iste.' });
    const extras = res.examples.slice(1);
    assert.equal(extras.length, 4);
    assert.ok(!extras.some((r) => r.from.endsWith('Mönster 2')), 'a selected pattern is not repeated');
  }
});

test('when every learned pattern is selected, the extras come from the most useful patterns', () => {
  const six = Array.from({ length: 6 }, (_, i) => numbered(i));
  const res = wordExamples(tra, { patterns: six, isSelected: sel(six[0]), isKnown: sel(six[0]) });
  assert.deepEqual(res.selected.map((r) => r.from), ['Mẫu 0 ___ · Mönster 0']);
  assert.equal(res.examples.length, 4, '4 common extras');
  assert.ok(!res.examples.some((r) => r.from.endsWith('Mönster 0')));
});

test('with no learned pattern, the extras come from the 15 most useful patterns', () => {
  const twenty = Array.from({ length: 20 }, (_, i) => numbered(i));
  const first15 = new Set(Array.from({ length: 15 }, (_, i) => `Mẫu ${i} ___ · Mönster ${i}`));
  for (let run = 0; run < 50; run++) {
    const res = wordExamples(tra, { patterns: twenty, isSelected: none, isKnown: none });
    assert.deepEqual(res.selected, []);
    assert.equal(res.examples.length, 4);
    for (const r of res.examples) assert.ok(first15.has(r.from), `${r.from} is not among the 15 most useful`);
  }
});
