// The review spreadsheet for a native speaker: every piece of Vietnamese in the app, each once,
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
// Exempel       the topic / the pattern     every fixed example of a word or a pattern variant; the note says whose
// Mönster       the pattern's Swedish name  the pattern's headline and every variant, with its note
// Byggd mening  the pattern's Swedish name  each template filled with two of its words (one if only one fits);
//                                           the note names the word and the template
// Bok           the page title              every example of the grammar book, the letters and tones page too;
//                                           every table row (note: Tabell: and the headings); every Vietnamese
//                                           phrase the text marks with *stars* that is no other row (note:
//                                           I texten: and its sentence)
//
// The same Vietnamese and Swedish in several places is one row: the first place's Typ, every place
// in Var after a | (a place of another type has its type first, as in "Bok: Släktorden"), and the
// notes of all of them. One correction then covers every place.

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
// Between the places in Var, and between the notes of a row that stands for several places.
const AND = ' | ';

const row = (typ, where, vi, sv = '', note = '') => [typ, where, vi, sv, note, ''];
const notes = (...parts) => parts.filter(Boolean).join(' · ');
// A template as she reads it: the word's gap is ___.
const gapped = (template) => template.replace(/\{[^}]*\}/g, '___');
const unstar = (s) => s.replaceAll('*', '');
// Vietnamese as she would see it as the same: case and the closing punctuation do not count.
const norm = (s) => s.toLocaleLowerCase('vi').replace(/[\s.!?…,]+$/u, '').trim();

// A letter Swedish does not have, so the text around it is Vietnamese.
const VI_LETTER = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/iu;
const SWEDISH_LETTER = /[åäö]/iu;
// A letter Vietnamese does not use: a phrase with one is Swedish (handlade jag, går vi).
const NOT_VIETNAMESE = /[fjwzåäö]/iu;

function wordRows(words, categories) {
  return categories.flatMap((c) =>
    words
      .filter((w) => w.cat === c.id)
      .flatMap((w) => [
        row('Ord', c.label, w.vi, w.gloss || w.sv, notes(w.cl && `Klassord: ${viForm(w, 'cl')}`, w.note, w.north && T.north(w.north))),
        ...(w.ex ? [row('Exempel', c.label, w.ex[0], w.ex[1], `Exempel till ${w.vi}`)] : []),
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
      for (const [vi, sv] of v.ex) out.push(row('Exempel', where, vi, sv, `Exempel till ${v.vi}`));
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

// A table row as its Vietnamese cells and its Swedish cells, each joined with |. A cell goes
// with its column. A column is Vietnamese when most of its cells have a Vietnamese letter or
// *stars* (an example column: ăn, äta), or when some cell has one and none has å, ä or ö (con,
// em, anh have no marks). A Swedish column that names a Vietnamese word (precis som hỏi) stays
// Swedish.
function tableRows(title, { head, rows }) {
  const width = Math.max(...rows.map((r) => r.length));
  const viColumn = Array.from({ length: width }, (_, i) => {
    const cells = rows.map((r) => r[i] ?? '');
    const marked = cells.filter((c) => VI_LETTER.test(c) || c.includes('*')).length;
    return marked * 2 > cells.length || (marked > 0 && !cells.some((c) => SWEDISH_LETTER.test(c)));
  });
  const note = head ? `Tabell: ${head.join(AND)}` : 'Tabell';
  return rows.flatMap((cells) => {
    const vi = cells.filter((c, i) => viColumn[i]).map(unstar);
    const sv = cells.filter((c, i) => !viColumn[i]).map(unstar);
    return vi.length ? [row('Bok', title, vi.join(AND), sv.join(AND), note)] : [];
  });
}

function blockRows(title, b, { LETTERS: letters, COMBOS: combos, TONES: tones }) {
  if (b.alphabet) {
    return [
      ...letters.map((l) => row('Bok', title, l.ex[0], l.ex[1], `Bokstaven ${l.ch}`)),
      ...combos.flatMap((c) => {
        const what = c.title.startsWith('-') ? 'Slutljuden' : 'Bokstäverna';
        return c.ex.map(([vi, sv]) => row('Bok', title, vi, sv, `${what} ${c.title}`));
      }),
      ...tones.flatMap((t) => t.ex.map(([vi, sv]) => row('Bok', title, vi, sv, `Tonen ${t.name}`))),
    ];
  }
  if (b.ex) return b.ex.map(([vi, sv]) => row('Bok', title, vi, sv));
  if (b.table) return tableRows(title, b.table);
  return [];
}

const textsOf = (b) => b.list || [b.p, b.tip].filter((x) => typeof x === 'string');

// The sentences of a text, each with the phrases it marks with *stars*. A sentence ends at . ! or
// ? outside the stars, so a starred question stays whole.
function sentencesOf(text) {
  const out = [{ text: '', phrases: [] }];
  for (const [token] of text.matchAll(/\*[^*]+\*|[^*]+|\*/g)) {
    if (token.length > 2 && token.startsWith('*') && token.endsWith('*')) {
      out.at(-1).text += token.slice(1, -1);
      out.at(-1).phrases.push(token.slice(1, -1));
      continue;
    }
    token.split(/(?<=[.!?])\s+/).forEach((part, i) => {
      if (i > 0) out.push({ text: '', phrases: [] });
      out.at(-1).text += part;
    });
  }
  return out.map((s) => ({ text: s.text.trim(), phrases: s.phrases }));
}

// The book, page by page: its examples and tables, then the Vietnamese phrases of its text that
// are no other row. Left out of the text: cross-references (a page or chapter title), letters
// and letter groups (ă, gi, -ng: spelling, not language) and Swedish in stars. A phrase on several
// pages keeps the form it has first, so the rows merge.
function bookRows(book, alphabet, otherRows) {
  const pages = book.map((s) => ({ s, rows: s.blocks.flatMap((b) => blockRows(s.title, b, alphabet)) }));
  const known = new Set([...otherRows, ...pages.flatMap((p) => p.rows)].map((r) => norm(r[2])));
  const titles = new Set(book.flatMap((s) => [s.title, s.chapter]));
  const units = new Set([...alphabet.LETTERS.map((l) => l.ch), ...alphabet.COMBOS.flatMap((c) => c.title.split(' / '))]);
  const first = new Map();
  return pages.flatMap(({ s, rows }) => {
    const phrases = [];
    for (const sentence of s.blocks.flatMap(textsOf).flatMap(sentencesOf)) {
      for (const phrase of sentence.phrases) {
        if (titles.has(phrase) || units.has(phrase) || phrase.startsWith('-') || NOT_VIETNAMESE.test(phrase)) continue;
        const key = norm(phrase);
        if (known.has(key)) continue;
        if (!first.has(key)) first.set(key, phrase);
        phrases.push(row('Bok', s.title, first.get(key), '', `I texten: ${sentence.text}`));
      }
    }
    return [...rows, ...phrases];
  });
}

// One row per Vietnamese and Swedish pair, where the pair first comes, with its Typ. The places
// of the others join its Var, with their type first when it is another (Bok: Släktorden), and
// their notes join its note.
function merge(rows) {
  const groups = new Map();
  for (const [typ, where, vi, sv, note] of rows) {
    const key = `${vi}\n${sv}`;
    if (!groups.has(key)) groups.set(key, { typ, vi, sv, places: [], notes: [] });
    const g = groups.get(key);
    const place = typ === g.typ ? where : `${typ}: ${where}`;
    if (!g.places.includes(place)) g.places.push(place);
    if (note && !g.notes.includes(note)) g.notes.push(note);
  }
  return [...groups.values()].map((g) => row(g.typ, g.places.join(AND), g.vi, g.sv, g.notes.join(AND)));
}

// The rows, without the headings: words by topic, then the patterns, then the book page by page.
export function reviewRows({ words = WORDS, patterns = PATTERNS, book = BOK, categories = CATEGORIES, alphabet = { LETTERS, COMBOS, TONES } } = {}) {
  const rows = [...wordRows(words, categories), ...patternRows(patterns, words)];
  return merge([...rows, ...bookRows(book, alphabet, rows)]);
}

// A field that starts like a formula (= + - @) gets a space first, or Excel would compute it
// (-s, av → #NAMN?). A field with ; " or a line break goes in quotes, its quotes doubled.
const field = (text) => {
  const s = /^[=+\-@]/.test(text) ? ` ${text}` : text;
  return /[;"\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};

// The whole file: BOM, headings, rows; CRLF line ends, as Excel writes them.
export const toCsv = (rows) => `\u{FEFF}${[HEAD, ...rows].map((r) => r.map(field).join(';')).join('\r\n')}\r\n`;

// Run directly (not imported by a test): write the file. import.meta.main needs Node 22.18 or 24.2.
if (import.meta.main ?? process.argv[1]?.endsWith('review.mjs')) {
  const file = process.argv[2] || fileURLToPath(new URL('../granskning.csv', import.meta.url));
  const rows = reviewRows();
  writeFileSync(file, toCsv(rows));
  const counts = Object.entries(Object.groupBy(rows, (r) => r[0])).map(([typ, list]) => `${typ} ${list.length}`);
  const shared = rows.filter((r) => r[1].includes(AND)).length;
  console.log(`${rows.length} rows (${counts.join(', ')}; ${shared} in more than one place) → ${file}`);
}
