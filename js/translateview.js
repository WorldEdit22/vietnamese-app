// The translator window's HTML. state = { text, from: 'sv' | 'vi', result, error }.
// The text box and the result are drawn separately, so typing never redraws the box.
// The speaker sits on whichever side is Vietnamese. Every result carries one line saying the
// translation is standard Vietnamese, not how he talks with older relatives.

import { esc, SPEAKER } from './html.js';
import { MAX_CHARS, other, googleLink } from './translate.js';
import { T } from './metin.js';

const L = T.translator;
const speaker = (attrs) => `<button class="say" ${attrs} aria-label="${esc(T.aria.listen)}">${SPEAKER}</button>`;
const note = `<p class="tr-note">${esc(L.standard)}</p>`;

export function resultHtml({ from, result, error }) {
  if (error) return `<p class="tr-msg err">${esc(error)}</p>`;
  if (!result) return `<p class="tr-msg">${esc(L.result)}</p>`;
  const lang = other(from);
  return (
    `<div class="tr-res"><p class="tr-text" lang="${lang}">${esc(result)}</p>${note}</div>` +
    (lang === 'vi' ? speaker(`data-say="${esc(result)}"`) : '')
  );
}

export function translatorHtml(state) {
  const { text, from } = state;
  return (
    `<div class="s-top"><div class="grabber"></div>` +
    `<div class="s-head"><h2>${esc(L.title)}</h2><button class="close" data-act="close" aria-label="${esc(T.aria.close)}">✕</button></div></div>` +
    `<div class="tr-langs"><span class="tr-lang">${esc(L.names[from])}</span>` +
    `<button class="tr-swap" data-act="swap" aria-label="${esc(T.aria.swap)}">⇄</button>` +
    `<span class="tr-lang">${esc(L.names[other(from)])}</span></div>` +
    `<div class="tr-box">` +
    `<textarea id="tr-input" maxlength="${MAX_CHARS}" autocorrect="off" autocapitalize="sentences" spellcheck="false" lang="${from}" placeholder="${esc(L.placeholder(L.names[from]))}">${esc(text)}</textarea>` +
    `<div class="tr-tools"><button class="tr-clear" data-act="clear" aria-label="${esc(T.aria.clearText)}">✕</button>` +
    (from === 'vi' ? speaker('data-act="say-text"') : '') +
    `</div></div>` +
    `<div id="tr-result" class="tr-out" aria-live="polite">${resultHtml(state)}</div>` +
    `<a id="tr-link" class="tr-link" href="${esc(googleLink(text, from))}" target="_blank" rel="noopener">${esc(L.link)}</a>`
  );
}
