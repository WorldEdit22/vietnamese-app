import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { englishWords, allStrings } from './english.js';
import { turkishWords } from './turkish.js';
import { gaps } from './vietnamese.js';
import { WORDS, CATEGORIES, TYPES } from '../data/words.js';
import { PATTERNS, GROUPS } from '../data/patterns.js';
import { LETTERS, COMBOS, TONES } from '../data/alfabet.js';
import { BOK } from '../data/bok.js';
import { HJALP } from '../data/hjalp.js';

// Nothing left over from the copy of the Svenska app, which taught Swedish in Turkish.

const ROOT = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, ROOT), 'utf8');
const inDir = (dir) => readdirSync(new URL(`${dir}/`, ROOT)).map((f) => `${dir}/${f}`);
// What a person or a reader of the code sees: the modules, the data, the page and the manifest.
// Comments count.
const FILES = [...inDir('js'), ...inDir('data'), 'index.html', 'manifest.webmanifest'];

// "file:line: text" for every line of `files` that matches `re`.
const hits = (re, files = FILES) =>
  files.flatMap((f) => read(f).split('\n').flatMap((line, i) => (re.test(line) ? [`${f}:${i + 1}: ${line.trim().slice(0, 100)}`] : [])));

test('no Turkish-only letter anywhere, comments included', () => {
  assert.deepEqual(hits(/[ıİşŞğĞ]/), []);
});

test('no Turkish dates and no tr field', () => {
  assert.deepEqual(hits(/tr-TR|\btr['"]?\s*:/), []);
});

test('nothing imports or caches a module of the Svenska app', () => {
  // sw.js too: a cached file that is gone makes the offline install fail.
  assert.deepEqual(hits(/\b(grammar|uttal|kitap|yardim)\.js\b/, [...FILES, 'sw.js']), []);
});

test('every file the service worker caches exists', () => {
  const context = { self: { addEventListener() {} } };
  vm.runInNewContext(`${read('sw.js')}\nself.ASSETS = ASSETS;`, context);
  const assets = [...context.self.ASSETS]; // an array of this realm, for deepEqual
  assert.ok(assets.includes('data/hjalp.js'));
  assert.deepEqual(assets.filter((f) => f !== './' && !existsSync(new URL(f, ROOT))), []);
});

// Words of the Svenska app's Turkish interface, which turkishWords cannot know: they have no
// Turkish-only letter.
const TURKISH_UI = ['tekrar', 'yeni', 'dene', 'kelime', 'kelimeler', 'cevap', 'sonraki', 'ayarlar'];

test('no Turkish in the comments or anywhere else in the code and data', () => {
  const words = (line) => [...turkishWords(line), ...line.split(/[^\p{L}]+/u).filter((t) => TURKISH_UI.includes(t.toLowerCase()))];
  const bad = FILES.flatMap((f) => read(f).split('\n').flatMap((line, i) => words(line).map((w) => `${f}:${i + 1}: ${w}`)));
  assert.deepEqual(bad, []);
});

// Class names that name a language must hold it: -vi the Vietnamese, -sv the Swedish. The
// copy's -tr (Turkish) and -en (English) names are gone; head-tr is the translate button.
const CLASS_FILES = [...inDir('js'), 'css/app.css', 'index.html'];
const classNames = (src) => [
  ...[...src.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)),
  ...[...src.matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]),
];

test('no class is named for Turkish or English', () => {
  const bad = CLASS_FILES.flatMap((f) => classNames(read(f)).filter((c) => /-(tr|en)$/.test(c) && c !== 'head-tr').map((c) => `${f}: ${c}`));
  assert.deepEqual([...new Set(bad)], []);
});

test('Vietnamese text never sits in a class named for Swedish', () => {
  assert.deepEqual(hits(/class="[^"]*-sv\b[^"]*"[^>]*\blang="vi"/, inDir('js')), []);
});

test('the package is this app', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.name, 'vietnamese-app');
  assert.match(pkg.description, /Vietnamese/);
  assert.doesNotMatch(JSON.stringify(pkg), /Turkish|swedish-app/i);
});

// The Swedish of everything the app shows from data/: the Vietnamese is left out, since it is
// the thing being taught.
const swedish = () =>
  allStrings([
    CATEGORIES.map((c) => c.label),
    Object.values(TYPES),
    Object.values(GROUPS),
    WORDS.map((w) => [w.sv, w.svcl, w.gloss, w.note, w.ex?.[1]]),
    PATTERNS.map((p) => [p.sv, p.variants.map((v) => [v.sv, v.note, v.ex.map((e) => e[1]), v.t.map((t) => gaps(t[1]))])]),
    [...LETTERS, ...COMBOS, ...TONES].map((x) => [x.sound, (Array.isArray(x.ex[0]) ? x.ex : [x.ex]).map((e) => e[1])]),
    BOK.map((s) => [s.title, s.sub, s.chapter, s.blocks.map((b) => (b.ex ? b.ex.map((e) => e[1]) : b))]),
    HJALP.intro,
    HJALP.sections.map(({ id, ...rest }) => rest),
  ]);

test('the Swedish of all visible data has no English and no Turkish', () => {
  const strings = swedish();
  assert.ok(strings.length > 3000);
  assert.deepEqual(strings.flatMap((s) => englishWords(s).map((w) => `${w} ← ${s}`)), []);
  assert.deepEqual(strings.flatMap((s) => turkishWords(s).map((w) => `${w} ← ${s}`)), []);
});
