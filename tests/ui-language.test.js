import { test } from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../js/metin.js';
import { englishWords, allStrings } from './english.js';
import { turkishWords } from './turkish.js';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

// The text a person can see or hear in an HTML file: text between tags, the aria-label,
// placeholder and title attributes, and the description and app-title meta tags.
// Scripts, SVG, comments and settings such as content="yes" are skipped.
function visibleText(html) {
  const clean = html.replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>|<!--[\s\S]*?-->/g, ' ');
  const attrs = [
    ...clean.matchAll(/(?:aria-label|placeholder|title)="([^"]*)"/g),
    ...clean.matchAll(/name="(?:description|apple-mobile-web-app-title)" content="([^"]*)"/g),
  ].map((m) => m[1]);
  const text = clean.replace(/<[^>]+>/g, ' ');
  return [text, ...attrs].join(' ');
}

const manifestText = () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  return [manifest.name, manifest.short_name, manifest.description].join(' ');
};

test('index.html and the manifest have no English and no Turkish', () => {
  const html = read('index.html');
  assert.match(html, /<html lang="sv">/);
  assert.match(html, /<title>Tiếng Việt<\/title>/);
  assert.deepEqual(englishWords(visibleText(html)), []);
  assert.deepEqual(turkishWords(visibleText(html)), []);
  assert.deepEqual(englishWords(manifestText()), []);
  assert.deepEqual(turkishWords(manifestText()), []);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.short_name, 'Tiếng Việt');
  assert.equal(manifest.lang, 'sv');
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'));
});

test('the English check finds English words and leaves Turkish and Swedish alone', () => {
  assert.deepEqual(englishWords('Please try again'), ['please', 'try', 'again']);
  assert.deepEqual(englishWords('Her gün kahve içerim. Jag kan tala svenska.'), []);
});

test('the Turkish check finds Turkish words and leaves Swedish and Vietnamese alone', () => {
  assert.deepEqual(turkishWords('Her gün kahve içerim'), ['gün', 'içerim']);
  assert.deepEqual(turkishWords('Jag dricker kaffe. Tôi uống cà phê.'), []);
  assert.deepEqual(turkishWords('Det är bra ve bir şey'), ['ve', 'bir', 'şey']);
});

test('every string in T is free of English and Turkish', () => {
  const strings = allStrings(T);
  assert.deepEqual(strings.flatMap((s) => englishWords(s).map((w) => `${w} ← ${s}`)), []);
  assert.deepEqual(strings.flatMap((s) => turkishWords(s).map((w) => `${w} ← ${s}`)), []);
});

test('the main labels are Swedish', () => {
  assert.deepEqual(T.practice.dirs, { say: 'SV → VI', understand: 'VI → SV' });
  assert.equal(T.book.title, 'Grammatik');
  assert.equal(T.book.next, 'Nästa');
  assert.equal(T.help.title, 'Hjälp');
  assert.deepEqual(T.translator.names, { sv: 'Svenska', tr: 'Vietnamesiska' });
});
