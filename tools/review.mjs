// The review spreadsheet for a native speaker: every piece of Vietnamese in the app, one per row,
// with where to find it in the app, its Swedish, its note, and an empty column for her correction.
//
// Usage: node tools/review.mjs [file]   (default: granskning.csv in the app folder, not in git)
//
// The file is UTF-8 with a BOM and ; between fields, so Swedish Excel and Google Sheets open it
// as columns. The data modules build their sentences from data/address.js when they load, so the
// forms of address come out as he says them (con, cô chú). Sentences built from templates are a
// sample: the same words every run (sampleWords in tools/sample.mjs), never random.
//
// Typ           Var                         one row for
// Ord           the topic                   every word; the note has its classifier phrase, note and Northern word
// Exempel       the topic / the pattern     every fixed example of a word or a pattern variant
// Mönster       the pattern's Swedish name  the pattern's headline and every variant, with its note
// Byggd mening  the pattern's Swedish name  each template filled with two of its words (one if only one fits);
//                                           the note names the word and the template
// Bok           the page title              every example of the grammar book, the letters and tones page too

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { WORDS, CATEGORIES } from '../data/words.js';
import { PATTERNS } from '../data/patterns.js';
import { BOK } from '../data/bok.js';
import { LETTERS, COMBOS, TONES } from '../data/alfabet.js';
import { fill } from '../js/combine.js';
import { viForm } from '../js/viet.js';
import { T } from '../js/metin.js';
import { sampleWords } from './sample.mjs';

export const HEAD = ['Typ', 'Var', 'Vietnamesiska', 'Svenska', 'Anteckning', 'Rättelse'];

// How many words each template is shown with.
const PER_TEMPLATE = 2;

const row = (typ, where, vi, sv = '', note = '') => [typ, where, vi, sv, note, ''];
const notes = (...parts) => parts.filter(Boolean).join(' · ');
// A template as she reads it: the word's gap is ___.
const gapped = (template) => template.replace(/\{[^}]*\}/g, '___');

function wordRows(words, categories) {
  return categories.flatMap((c) =>
    words
      .filter((w) => w.cat === c.id)
      .flatMap((w) => [
        row('Ord', c.label, w.vi, w.gloss || w.sv, notes(w.cl && `Klassord: ${viForm(w, 'cl')}`, w.note, w.north && T.north(w.north))),
        ...(w.ex ? [row('Exempel', c.label, w.ex[0], w.ex[1])] : []),
      ]),
  );
}

function patternRows(patterns, words) {
  const out = [];
  for (const p of patterns) {
    const where = p.sv;
    // The headline the pattern's window shows, when no variant says it the same way.
    if (!p.variants.some((v) => v.vi === p.vi)) out.push(row('Mönster', where, p.vi, p.sv));
    for (const v of p.variants) {
      out.push(row('Mönster', where, v.vi, v.sv, v.note || ''));
      for (const [vi, sv] of v.ex) out.push(row('Exempel', where, vi, sv));
      const sample = sampleWords(v.slot || p.slot, words, PER_TEMPLATE);
      for (const [vi, sv] of v.t) {
        for (const w of sample) {
          const built = fill({ vi, sv }, w);
          out.push(row('Byggd mening', where, built.vi, built.sv, `Ordet ${w.vi} i mallen: ${gapped(vi)}`));
        }
      }
    }
  }
  return out;
}

function bookRows(book, { LETTERS: letters, COMBOS: combos, TONES: tones }) {
  const out = [];
  for (const s of book) {
    for (const b of s.blocks) {
      if (b.alphabet) {
        for (const l of letters) out.push(row('Bok', s.title, l.ex[0], l.ex[1], `Bokstaven ${l.ch}`));
        for (const c of combos) {
          const what = c.title.startsWith('-') ? 'Slutljuden' : 'Bokstäverna';
          for (const [vi, sv] of c.ex) out.push(row('Bok', s.title, vi, sv, `${what} ${c.title}`));
        }
        for (const t of tones) for (const [vi, sv] of t.ex) out.push(row('Bok', s.title, vi, sv, `Tonen ${t.name}`));
      }
      for (const [vi, sv] of b.ex || []) out.push(row('Bok', s.title, vi, sv));
    }
  }
  return out;
}

// The rows, without the headings: words by topic, then the patterns, then the book, in app order.
export function reviewRows({ words = WORDS, patterns = PATTERNS, book = BOK, categories = CATEGORIES, alphabet = { LETTERS, COMBOS, TONES } } = {}) {
  return [...wordRows(words, categories), ...patternRows(patterns, words), ...bookRows(book, alphabet)];
}

// A field that starts like a formula (= + - @) gets a space first, or Excel would compute it
// (-s, av → #NAMN?). A field with ; " or a line break goes in quotes, its quotes doubled.
const field = (text) => {
  const s = /^[=+\-@]/.test(text) ? ` ${text}` : text;
  return /[;"\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};

// The whole file: BOM, headings, rows; CRLF line ends, as Excel writes them.
export const toCsv = (rows) => `﻿${[HEAD, ...rows].map((r) => r.map(field).join(';')).join('\r\n')}\r\n`;

// Run directly (not imported by a test): write the file. import.meta.main needs Node 22.18 or 24.2.
if (import.meta.main ?? process.argv[1]?.endsWith('review.mjs')) {
  const file = process.argv[2] || fileURLToPath(new URL('../granskning.csv', import.meta.url));
  const rows = reviewRows();
  writeFileSync(file, toCsv(rows));
  const counts = Object.entries(Object.groupBy(rows, (r) => r[0])).map(([typ, list]) => `${typ} ${list.length}`);
  console.log(`${rows.length} rows (${counts.join(', ')}) → ${file}`);
}
