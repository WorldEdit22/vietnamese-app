// The letters and tones section's body, for the book: every letter with how it sounds and an
// example word, then the letter groups and final sounds, then the six tones. Every example has
// a speaker, read by the Vietnamese voice. The book supplies the title bar.

import { esc, SPEAKER } from './html.js';
import { T } from './metin.js';

const A = T.alphabet;
const say = (text) => `<button class="say" data-say="${esc(text)}" aria-label="${esc(T.aria.listen)}">${SPEAKER}</button>`;

// A Vietnamese example, its Swedish meaning under it, and its speaker.
function exampleHtml(vi, sv) {
  return `<div class="abc-ex"><span class="abc-ex-vi" lang="vi">${esc(vi)}</span><div class="abc-ex-sv">${esc(sv)}</div></div>${say(vi)}`;
}
const examplesHtml = (ex) => ex.map(([vi, sv]) => `<div class="abc-combo-ex">${exampleHtml(vi, sv)}</div>`).join('');

export function alfabetBodyHtml(letters, combos, tones) {
  const rows = letters
    .map(
      (l) =>
        `<div class="abc-row">` +
        `<div class="abc-letter" lang="vi">${esc(l.ch.toLocaleUpperCase('vi'))} ${esc(l.ch)}</div>` +
        `<p class="abc-sound abc-info">${esc(l.sound)}</p>` +
        exampleHtml(l.ex[0], l.ex[1]) +
        `</div>`,
    )
    .join('');
  const groups = combos
    .map(
      (c) =>
        `<div class="abc-combo"><div class="abc-combo-title" lang="vi">${esc(c.title)}</div><p class="abc-sound">${esc(c.sound)}</p>` +
        examplesHtml(c.ex) +
        `</div>`,
    )
    .join('');
  const toneRows = tones
    .map(
      (t) =>
        `<div class="abc-tone"><div class="abc-tone-head"><span class="abc-mark" lang="vi">${esc(t.mark)}</span>` +
        `<span class="abc-combo-title" lang="vi">${esc(t.name)}</span></div><p class="abc-sound">${esc(t.sound)}</p>` +
        examplesHtml(t.ex) +
        `</div>`,
    )
    .join('');
  return (
    `<div class="abc-list">${rows}</div>` +
    `<h3 class="abc-head">${esc(A.combos)}</h3>${groups}` +
    `<h3 class="abc-head">${esc(A.tones)}</h3>${toneRows}`
  );
}
