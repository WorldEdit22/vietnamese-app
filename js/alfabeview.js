// The alphabet section's body, for the book: every letter with its name, its sound and an
// example word, then the tricky sounds. The book supplies the title bar.

import { esc, SPEAKER } from './html.js';
import { T } from './metin.js';

const A = T.alphabet;
const say = (text) => `<button class="say" data-say="${esc(text)}" aria-label="${esc(T.aria.listen)}">${SPEAKER}</button>`;

function exampleHtml(sv, tr) {
  return `<div class="abc-ex"><span class="abc-ex-sv" lang="sv">${esc(sv)}</span>` + `<div class="abc-ex-tr">${esc(tr)}</div></div>${say(sv)}`;
}

export function alfabeBodyHtml(letters, combos) {
  const rows = letters
    .map(
      (l) =>
        `<div class="abc-row">` +
        // The small letter: for a capital, the iPhone's Swedish voice says "versal A".
        `<button class="abc-letter" data-say="${esc(l.ch.toLocaleLowerCase('sv'))}" lang="sv" aria-label="${esc(`${T.aria.listen}: ${l.ch}`)}">${esc(l.ch)} ${esc(l.ch.toLocaleLowerCase('sv'))}</button>` +
        `<div class="abc-info"><div class="abc-name">[${esc(l.name)}]</div><div class="abc-sound">${esc(l.sound)}</div></div>` +
        exampleHtml(l.ex[0], l.ex[1]) +
        `</div>`,
    )
    .join('');
  const tricky = combos
    .map(
      (c) =>
        `<div class="abc-combo"><div class="abc-combo-title">${esc(c.title)}</div><p class="abc-sound">${esc(c.sound)}</p>` +
        c.ex.map(([sv, tr]) => `<div class="abc-combo-ex">${exampleHtml(sv, tr)}</div>`).join('') +
        `</div>`,
    )
    .join('');
  return `<div class="abc-list">${rows}</div>` + `<h3 class="abc-head">${esc(A.combos)}</h3>${tricky}`;
}
