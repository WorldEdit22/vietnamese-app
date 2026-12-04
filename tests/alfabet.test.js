import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LETTERS, COMBOS, TONES } from '../data/alfabet.js';
import { alfabetBodyHtml } from '../js/alfabeview.js';
import { T } from '../js/metin.js';
import { esc } from '../js/html.js';
import { englishWords, allStrings } from './english.js';
import { turkishWords } from './turkish.js';

// Every example as [vi, sv]: one per letter, one or more per combination and per tone.
const examples = () => [...LETTERS.map((l) => l.ex), ...COMBOS.flatMap((c) => c.ex), ...TONES.flatMap((t) => t.ex)];
const text = (s) => typeof s === 'string' && s.trim() !== '';
const isPair = (e) => Array.isArray(e) && e.length === 2 && e.every(text);

test('the 29 Vietnamese letters, in order', () => {
  assert.equal(LETTERS.map((l) => l.ch).join(' '), 'a ă â b c d đ e ê g h i k l m n o ô ơ p q r s t u ư v x y');
});

test('every letter has a description and an example with its Swedish meaning', () => {
  for (const l of LETTERS) {
    assert.ok(text(l.sound), `${l.ch}: sound`);
    assert.ok(isPair(l.ex), `${l.ch}: example`);
  }
});

test('the letter groups and the final sounds, each with a description and examples', () => {
  assert.deepEqual(
    COMBOS.map((c) => c.title),
    ['ch', 'gi', 'kh', 'ng / ngh', 'nh', 'ph', 'qu', 'th', 'tr', '-n / -ng', '-t / -c'],
  );
  for (const c of COMBOS) {
    assert.ok(text(c.sound), `${c.title}: sound`);
    assert.ok(Array.isArray(c.ex) && c.ex.length >= 1 && c.ex.every(isPair), `${c.title}: examples`);
  }
});

// The tone of a syllable, read from its combining tone mark after NFD; no mark is ngang.
// The vowel marks (ă â ê ô ơ ư) are other combining marks and don't count.
const TONE_MARKS = { '̀': 'huyền', '́': 'sắc', '̉': 'hỏi', '̃': 'ngã', '̣': 'nặng' };
const toneOf = (syllable) => [...syllable.normalize('NFD')].map((c) => TONE_MARKS[c]).filter(Boolean).join('+') || 'ngang';
// Lower case without the tone marks, the vowel marks kept: cần → cân, Sài Gòn → sai gon.
const toneless = (s) => [...s.toLocaleLowerCase('vi').normalize('NFD')].filter((c) => !TONE_MARKS[c]).join('').normalize('NFC');

test('the tone check reads the tone mark and ignores the vowel marks', () => {
  assert.deepEqual(['ma', 'ăn', 'cơm', 'bà', 'cá', 'của', 'sữa', 'chị', 'người'].map(toneOf), ['ngang', 'ngang', 'ngang', 'huyền', 'sắc', 'hỏi', 'ngã', 'nặng', 'huyền']);
  assert.deepEqual(['cần', 'Sài Gòn', 'đẹp', 'ữa'].map(toneless), ['cân', 'sai gon', 'đep', 'ưa']);
});

test("every example shows its letter or group: a letter's in the word, a final sound at its end", () => {
  for (const l of LETTERS) assert.ok(toneless(l.ex[0]).includes(l.ch), `${l.ch}: ${l.ex[0]}`);
  for (const c of COMBOS) {
    const groups = c.title.split(' / ');
    const final = groups[0].startsWith('-');
    for (const [vi] of c.ex) {
      const word = toneless(vi);
      const shows = final ? groups.some((g) => word.endsWith(g.slice(1))) : groups.some((g) => word.includes(g));
      assert.ok(shows, `${c.title}: ${vi}`);
    }
  }
});

test('the six tones: mark, name, description, and examples in that tone, the ma set first', () => {
  assert.deepEqual(TONES.map((t) => t.name), ['ngang', 'huyền', 'sắc', 'hỏi', 'ngã', 'nặng']);
  assert.deepEqual(TONES.map((t) => t.mark), ['a', 'à', 'á', 'ả', 'ã', 'ạ']);
  assert.deepEqual(TONES.map((t) => t.ex[0][0]), ['ma', 'mà', 'má', 'mả', 'mã', 'mạ']);
  for (const t of TONES) {
    assert.ok(text(t.sound), `${t.name}: sound`);
    assert.equal(toneOf(t.mark), t.name, `${t.name}: mark`);
    assert.equal(toneOf(t.name), t.name, `${t.name}: every tone's name is said in its own tone`);
    assert.ok(Array.isArray(t.ex) && t.ex.length >= 1 && t.ex.every(isPair), `${t.name}: examples`);
    for (const [vi] of t.ex) {
      assert.ok(!/\s/.test(vi), `${t.name}: ${vi} is one syllable`);
      assert.equal(toneOf(vi), t.name, `${t.name}: ${vi}`);
    }
  }
});

test('the South: hỏi and ngã sound alike', () => {
  const tone = (name) => TONES.find((t) => t.name === name);
  assert.match(tone('hỏi').sound, /ngã/);
  assert.match(tone('ngã').sound, /hỏi/);
  for (const name of ['hỏi', 'ngã']) assert.match(tone(name).sound, /söder/, name);
});

test('Southern sounds: d, gi and v like j, r near g, the final sounds merge; the North is named', () => {
  const letter = (ch) => LETTERS.find((l) => l.ch === ch);
  const combo = (title) => COMBOS.find((c) => c.title === title);
  for (const s of [letter('d').sound, letter('v').sound, combo('gi').sound]) assert.match(s, /svenskt j/, s);
  assert.match(letter('r').sound, /\bg\b/);
  for (const s of [combo('-n / -ng').sound, combo('-t / -c').sound]) assert.match(s, /söder/, s);
  for (const s of [letter('d').sound, letter('r').sound, combo('-n / -ng').sound]) assert.match(s, /norr/, s);
  // The final -nh and -ch, and -t / -c: the phone's Northern voice says them otherwise.
  for (const s of [combo('ch').sound, combo('nh').sound, combo('-t / -c').sound]) assert.match(s, /I norr, och i telefonens röst/, s);
  // g is made where Swedish g is ("further back" makes a Swede say a uvular r).
  assert.match(letter('g').sound, /^Som svenskt g\b/);
});

// In the South kh can sound like f only where o or u glides into the next vowel (khỏe, khoai,
// khuya), never in không or khó. The note says so, every word it turns to f is such a word, and
// an example without the glide is named as never turning to f.
test('the kh note gives the f sound only where o or u glides into the next vowel', () => {
  const kh = COMBOS.find((c) => c.title === 'kh');
  const glide = (w) => /^kh[ou][aeiouy]/.test(w.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase());
  assert.ok(glide('khỏe') && glide('khoai') && glide('khuya') && !glide('không') && !glide('khó'));
  const toF = [...kh.sound.matchAll(/(kh\p{L}*) blir då ph\p{L}*/gu)].map((m) => m[1]);
  assert.ok(toF.length > 0, 'the note gives an example of the f sound');
  assert.deepEqual(toF.filter((w) => !glide(w)), []);
  assert.match(kh.sound, /o eller u glider/, 'and says where it happens');
  const neverF = (w) => new RegExp(`(?<!\\p{L})${w}(?!\\p{L})[^.]*aldrig f(?!\\p{L})`, 'u');
  assert.ok(neverF('không').test('I không blir det aldrig f.') && !neverF('không').test('không och khỏe: f.'));
  for (const [w] of kh.ex.filter(([w]) => !glide(w))) assert.match(kh.sound, neverF(w), `${w} never turns to f, and the note says so`);
});

test('the body: every letter, group and tone, and a speaker for every example', () => {
  const html = alfabetBodyHtml(LETTERS, COMBOS, TONES);
  assert.equal((html.match(/class="abc-row"/g) || []).length, 29);
  assert.equal((html.match(/class="abc-combo"/g) || []).length, COMBOS.length);
  assert.equal((html.match(/class="abc-tone"/g) || []).length, 6);
  assert.ok(html.includes(esc(T.alphabet.combos)) && html.includes(esc(T.alphabet.tones)));
  assert.ok(html.includes('>Đ đ<') && html.includes('>Ư ư<'), 'each letter as a capital and a small letter');
  const all = examples();
  assert.equal((html.match(/class="say"/g) || []).length, all.length, 'one speaker per example');
  for (const [vi, sv] of all) {
    assert.ok(html.includes(`data-say="${esc(vi)}"`), `speaker: ${vi}`);
    assert.ok(html.includes(`lang="vi">${esc(vi)}<`), `example: ${vi}`);
    assert.ok(html.includes(`>${esc(sv)}<`), `meaning: ${sv}`);
  }
  for (const t of TONES) assert.ok(html.includes(`lang="vi">${esc(t.mark)}<`) && html.includes(`lang="vi">${esc(t.name)}<`), t.name);
  assert.ok(!html.includes('s-top') && !html.includes('data-act="close"'), 'the book supplies the title bar');
  assert.ok(!html.includes('class="hint"'), 'no pronunciation hints');
  assert.ok(!html.includes('lang="sv"'), 'the Vietnamese is marked as Vietnamese');
});

test('text is escaped', () => {
  const html = alfabetBodyHtml(
    [{ ch: '<', sound: '<s>', ex: ['<e>', '<t>'] }],
    [{ title: '<c>', sound: '<d>', ex: [['<x>', '<y>']] }],
    [{ mark: '<m>', name: '<n>', sound: '<o>', ex: [['<p>', '<q>']] }],
  );
  for (const tag of ['<s>', '<e>', '<t>', '<c>', '<d>', '<x>', '<y>', '<m>', '<n>', '<o>', '<p>', '<q>']) assert.ok(!html.includes(tag), tag);
});

// The Swedish: the descriptions and the meanings. The Vietnamese examples are left out.
const swedish = () =>
  allStrings([
    LETTERS.map((l) => [l.sound, l.ex[1]]),
    COMBOS.map((c) => [c.sound, c.ex.map((e) => e[1])]),
    TONES.map((t) => [t.sound, t.ex.map((e) => e[1])]),
  ]);

test('the Swedish text has no English and no Turkish', () => {
  const strings = swedish();
  assert.ok(strings.length >= 29 + 11 + 6);
  assert.deepEqual(strings.flatMap((s) => englishWords(s).map((w) => `${w} ← ${s}`)), []);
  assert.deepEqual(strings.flatMap((s) => turkishWords(s).map((w) => `${w} ← ${s}`)), []);
});

// The Vietnamese alphabet (no f, j, w, z) with its vowel marks and the five tone marks, precomposed.
const MARKS = ['', '̀', '́', '̉', '̃', '̣'];
const VI = new Set([...'bcdđghklmnpqrstvx', ...[...'aăâeêioôơuưy'].flatMap((v) => MARKS.map((m) => (v + m).normalize('NFC')))]);
const NOT_A_LETTER = /[\s.,!?…:;'"()\-–/]/u;
const foreign = (s) => [...s].filter((c) => !VI.has(c.toLocaleLowerCase('vi')) && !NOT_A_LETTER.test(c));

test('the Vietnamese uses only Vietnamese letters: letters, groups, tones and examples', () => {
  assert.deepEqual(foreign('Sài Gòn, -n / -ng, Đ đ, ạ'), []);
  assert.deepEqual(foreign('smörgås, wifi, ı'), ['ö', 'å', 'w', 'f', 'ı']);
  assert.deepEqual(foreign('cà phê'.normalize('NFD')), ['̀', '̂'], 'marks must be precomposed');
  const vietnamese = [
    ...LETTERS.map((l) => l.ch),
    ...COMBOS.map((c) => c.title),
    ...TONES.flatMap((t) => [t.mark, t.name]),
    ...examples().map((e) => e[0]),
  ];
  assert.deepEqual(vietnamese.filter((s) => foreign(s).length).map((s) => `${s} (${foreign(s).join(' ')})`), []);
});
