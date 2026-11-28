import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fill, fits } from '../js/combine.js';
import { ADDRESS as A } from '../data/address.js';

const n = (vi, sv, o = {}) => ({ vi, sv, type: 'noun', g: 'en', ...o });
const v = (vi, sv, o = {}) => ({ vi, sv, type: 'verb', ...o });
const both = (r) => [r.vi, r.sv];
const tpl = (vi, sv) => ({ vi, sv });
const lit = (text) => ({ text, hl: false });
const hl = (text) => ({ text, hl: true });

const xoai = n('xoài', 'mango', { cl: 'trái' });
const muong = n('muỗng', 'sked', { cl: 'cái' });
const nuoc = n('nước', 'vatten', { g: 'ett', m: 1, def: 'vattnet', cl: 'ly', svcl: 'ett glas' });

test('a counted noun: một and its classifier in Vietnamese, the article in Swedish, both highlighted', () => {
  const r = fill(tpl(`${A.me} muốn ăn {w:mot}.`, 'Jag vill äta {w:en}.'), xoai);
  assert.deepEqual(both(r), ['Con muốn ăn một trái xoài.', 'Jag vill äta en mango.']);
  assert.deepEqual(r.viParts, [lit('Con muốn ăn '), hl('một trái xoài'), lit('.')]);
  assert.deepEqual(r.svParts, [lit('Jag vill äta '), hl('en mango'), lit('.')]);
});

test('a mass noun takes neither một nor an article', () => {
  assert.deepEqual(both(fill(tpl(`${A.me} muốn uống {w:mot}.`, 'Jag vill dricka {w:en}.'), nuoc)), ['Con muốn uống nước.', 'Jag vill dricka vatten.']);
});

test('{w:cl} gives the classifier phrase; {w} the bare word', () => {
  const t = tpl(`cho ${A.me} xin {w:cl}.`, 'Kan jag få {w:en}?');
  assert.deepEqual(both(fill(t, muong)), ['Cho con xin cái muỗng.', 'Kan jag få en sked?']);
  assert.deepEqual(both(fill(tpl('có {w} không?', 'Finns det {w:gen}?'), muong)), ['Có muỗng không?', 'Finns det skedar?']);
});

// Swedish has no classifiers, but it says the container: ly nước is "ett glas vatten".
test('the Swedish {w:cl} says the container a mass noun is served in, otherwise the word with its article', () => {
  const t = tpl(`cho ${A.me} xin {w:cl}.`, 'Kan jag få {w:cl}?');
  const r = fill(t, nuoc);
  assert.deepEqual(both(r), ['Cho con xin ly nước.', 'Kan jag få ett glas vatten?']);
  assert.deepEqual(r.svParts, [lit('Kan jag få '), hl('ett glas vatten'), lit('?')]);
  assert.deepEqual(both(fill(t, muong)), ['Cho con xin cái muỗng.', 'Kan jag få en sked?']);
  const dua = n('đũa', 'ätpinnar', { m: 1, cl: 'đôi', svcl: 'ett par' });
  assert.equal(fill(t, dua).sv, 'Kan jag få ett par ätpinnar?');
  const traiCay = n('trái cây', 'frukt', { m: 1 });
  assert.deepEqual(both(fill(t, traiCay)), ['Cho con xin trái cây.', 'Kan jag få frukt?'], 'no container: the bare mass noun');
});

test('a sentence that starts with the word gets a capital, marks kept', () => {
  const an = v('ăn', 'äta', { vf: ['äter', 'åt', 'ätit'] });
  const r = fill(tpl('{w} rồi.', 'Jag har {w:sup}.'), an);
  assert.deepEqual(both(r), ['Ăn rồi.', 'Jag har ätit.']);
  assert.deepEqual(r.viParts[0], hl('Ăn'));
});

test('an unknown Vietnamese form is an error', () => {
  assert.throws(() => fill(tpl('{w:pl}', '{w}'), xoai));
});

// The Swedish side keeps the Svenska syntax: forms from svenska.js, agreement words, objects.
test('agreement words follow the gender of the Swedish meaning and are not highlighted', () => {
  const nha = n('nhà', 'hus', { g: 'ett', cl: 'căn' });
  const r = fill(tpl(`đây là {w} của ${A.me}.`, 'Det här är {min} {w}.'), nha);
  assert.equal(r.sv, 'Det här är mitt hus.');
  assert.deepEqual(r.svParts, [lit('Det här är mitt '), hl('hus'), lit('.')]);
  assert.equal(fill(tpl('{w}', 'Det är {art} {adj:stor} {w}.'), nha).sv, 'Det är ett stort hus.');
});

test("a verb's Swedish object follows the verb and its particle, unhighlighted", () => {
  const thich = v('thích', 'tycka om', { vg: 2, obj: 'det' });
  const r = fill(tpl(`${A.me} {w}.`, 'Idag {w:pres+jag}.'), thich);
  assert.deepEqual(both(r), ['Con thích.', 'Idag tycker jag om det.']);
  assert.deepEqual(r.svParts, [lit('Idag '), hl('tycker jag om'), lit(' det.')]);
});

test('a word used twice is filled twice', () => {
  const r = fill(tpl('{w:cl} và {w:mot}', '{w:def} och {w:pl}'), xoai);
  assert.deepEqual(both(r), ['Trái xoài và một trái xoài', 'Mangon och mangor']);
  assert.equal(r.viParts.filter((p) => p.hl).length, 2);
  assert.equal(r.svParts.filter((p) => p.hl).length, 2);
});

test('fits accepts a word with several kinds', () => {
  const nong = { vi: 'nóng', sv: 'varm', type: 'adj', kind: 'taste|weather' };
  assert.equal(fits('adj:taste', nong), true);
  assert.equal(fits('adj:weather', nong), true);
  assert.equal(fits('adj:feel', nong), false);
});

test('a slot ending in !count leaves out mass nouns', () => {
  assert.equal(fits('noun:drink!count', { ...nuoc, kind: 'drink' }), false);
  assert.equal(fits('noun:drink', { ...nuoc, kind: 'drink' }), true);
  assert.equal(fits('noun:table!count', { ...muong, kind: 'table' }), true);
});

test('fits matches word type and optional kinds', () => {
  assert.equal(fits('verb', v('đi', 'gå')), true);
  assert.equal(fits('verb', n('nhà', 'hus')), false);
  assert.equal(fits('noun:food|drink', n('xoài', 'mango', { kind: 'food' })), true);
  assert.equal(fits('noun:food|drink', n('muỗng', 'sked', { kind: 'table' })), false);
  assert.equal(fits('*:time', { vi: 'mai', sv: 'imorgon', type: 'adv', kind: 'time' }), true);
  assert.equal(fits('noun', n('nhà', 'hus', { nc: 1 })), false);
});
