import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HJALP } from '../data/hjalp.js';
import { T } from '../js/metin.js';
import { BOK } from '../data/bok.js';
import { CATEGORIES, TYPES } from '../data/words.js';
import { GROUPS } from '../data/patterns.js';
import { NEW_PER_DAY, HOLD_DAYS } from '../js/srs.js';
import { englishWords, allStrings } from './english.js';
import { turkishWords } from './turkish.js';

// The help: one short page per feature, in Swedish, about this app.
const IDS = ['practice', 'browse', 'windows', 'search', 'translate', 'book', 'ai', 'settings', 'phone', 'routine'];

const topic = (id) => HJALP.sections.find((s) => s.id === id);
const textOf = (s) => s.blocks.flatMap((b) => b.list || [b.p ?? b.tip]).join(' ');

test('the help has an intro and the topics in order', () => {
  assert.ok(typeof HJALP.intro === 'string' && HJALP.intro.length > 10);
  assert.deepEqual(HJALP.sections.map((s) => s.id), IDS);
  assert.equal(topic('phone').title, 'Din telefon');
});

test('every topic has an icon, title, sub and 2 to 6 short lines, and no examples', () => {
  for (const s of HJALP.sections) {
    for (const k of ['id', 'icon', 'title', 'sub']) assert.ok(typeof s[k] === 'string' && s[k], `${s.id}: ${k}`);
    assert.ok(Array.isArray(s.blocks) && s.blocks.length > 0, `${s.id}: blocks`);
    assert.ok(!s.blocks.some((b) => b.ex), `${s.id}: no ex block`);
    const lines = s.blocks.reduce((n, b) => n + (b.list ? b.list.length : 1), 0);
    assert.ok(lines >= 2 && lines <= 6, `${s.id}: ${lines} lines`);
    for (const b of s.blocks) assert.ok(['p', 'list', 'tip'].some((k) => k in b), `${s.id}: block kind`);
  }
});

test('practice names both directions, the daily dose and the week before an item comes up new the other way', () => {
  const text = textOf(topic('practice'));
  assert.ok(text.includes(`*${T.practice.dirs.say}*`) && text.includes(`*${T.practice.dirs.understand}*`));
  assert.ok(text.includes(String(NEW_PER_DAY)), 'the new cards a day');
  assert.equal(HOLD_DAYS, 7);
  assert.match(text, /en vecka/);
  assert.match(text, /blandade/);
  assert.match(text, /en gång till samma dag/);
});

test('the book topic names the book, its chapters, the letters and tones on its first page, and Next', () => {
  const text = textOf(topic('book'));
  assert.ok(text.includes(`*${T.book.title}*`));
  assert.match(text, /kapitel/);
  assert.equal(BOK[0].id, 'letters');
  assert.ok(text.includes(`*${BOK[0].title}*`), 'the letters and tones page');
  assert.ok(text.includes(`*${T.book.next}*`));
});

test('the translate topic says the translator speaks standard Vietnamese, tôi and bạn, and points to Tilltal', () => {
  const text = textOf(topic('translate'));
  assert.match(text, /standardvietnamesiska/);
  assert.match(text, /tôi/);
  assert.match(text, /bạn/);
  assert.match(text, /äldre/);
  assert.ok(BOK.some((s) => s.chapter === 'Tilltal'));
  assert.ok(text.includes('*Tilltal*'));
});

test('the phone topic covers installing from Chrome, the back button and the Northern voice', () => {
  const text = textOf(topic('phone'));
  assert.match(text, /Chrome/);
  assert.match(text, /⋮/);
  assert.match(text, /\*Lägg till på startskärmen\*/);
  assert.match(text, /bakåt/i);
  assert.match(text, /fönstr?e/);
  assert.match(text, /oftast som i norr/);
  assert.ok(text.includes(`*${T.settings.voiceTitle}*`), 'where to add a voice');
});

test('the search topic names the marks you can leave out', () => {
  assert.match(textOf(topic('search')), /accenter och tontecken/);
});

// What the app shows a person: every string in T, the text, labels and placeholders of
// index.html, the book's chapters and page titles, the topics, word types and pattern groups.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const htmlText = [...html.matchAll(/aria-label="([^"]+)"|placeholder="([^"]+)"|>([^<>]+)</g)].map((m) => (m[1] || m[2] || m[3]).trim());
const SHOWN = [
  ...allStrings(T),
  ...htmlText,
  ...BOK.flatMap((s) => [s.title, s.chapter]),
  ...CATEGORIES.map((c) => c.label),
  ...Object.values(TYPES).map((t) => t.label),
  ...Object.values(GROUPS),
].filter(Boolean);
// Chrome's own menu on Android, which the phone topic names.
const CHROME = ['Lägg till på startskärmen', 'Installera app'];
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isShown = (label) => {
  const re = new RegExp(`(^|[^\\p{L}])${escapeRe(label)}($|[^\\p{L}])`, 'u');
  return SHOWN.some((s) => re.test(s));
};
const starred = (text) => [...text.matchAll(/\*([^*]+)\*/g)].map((m) => m[1]);

test('a help sentence that names a pattern group sends a person to Browse: Practice has no groups', () => {
  const browse = `*${T.practice.modes.browse}*`;
  const sentences = HJALP.sections.map(textOf).join(' ').split(/(?<=[.:!?])\s+/);
  const bad = sentences.filter((s) => Object.values(GROUPS).some((g) => s.includes(`*${g}*`)) && !s.includes(browse));
  assert.deepEqual(bad, []);
});

test('every *label* the help names is one the app shows (Chrome\'s menu only in the phone topic)', () => {
  const bad = [];
  for (const s of HJALP.sections) {
    for (const label of starred(textOf(s))) {
      if (!isShown(label) && !(s.id === 'phone' && CHROME.includes(label))) bad.push(`${s.id}: ${label}`);
    }
  }
  assert.deepEqual(bad, []);
  assert.deepEqual(starred(HJALP.intro).filter((l) => !isShown(l)), []);
  assert.ok(starred(HJALP.sections.map(textOf).join(' ')).length >= 30, 'the help names the buttons it talks about');
});

test('the help has no English and no Turkish', () => {
  // The ids are internal names, never shown.
  const visible = allStrings([HJALP.intro, HJALP.sections.map(({ id, ...rest }) => rest)]);
  assert.deepEqual(visible.flatMap((s) => englishWords(s).map((w) => `${w} ← ${s}`)), []);
  assert.deepEqual(visible.flatMap((s) => turkishWords(s).map((w) => `${w} ← ${s}`)), []);
});
