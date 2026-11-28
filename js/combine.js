// Fills a pattern's sentence template with a word: Vietnamese and its Swedish meaning.
//
// A template is { vi, sv }, two separate strings.
//
// Vietnamese: {w} the word as written, {w:cl} its classifier phrase (cái muỗng), {w:mot}
//             counted once (một trái xoài; a mass noun stays bare) — see viet.js.
//             Highlighted. The first letter of the sentence becomes a capital.
// Swedish:    {w} the meaning as written, {w:FORM} a form from svenska.js (en, def, pl, pld,
//             gen, at, to, from, inf, pres, past, sup, imp, t, a, komp, superl; FORM+word puts a
//             word after the verb: {w:pres+inte} → tycker inte om) — highlighted.
//             {art} {ingen} {min} {din} {den} {denhar} {adj:<base>} agree with the meaning's
//             gender — not highlighted.
//             A verb's object (obj: "det") follows every verb form, after its particle and any
//             inserted word — not highlighted: Idag tycker jag om det. Vietnamese can leave it out.

import { viForm, capVi } from './viet.js';
import { svForm, svAgree, capSv } from './svenska.js';

const VI_RE = /\{w(?::([a-z]*))?\}/g;
const SV_RE = /\{w(?::([a-z]*(?:\+[a-zåäö]+)?))?\}|\{(art|ingen|min|din|den|denhar|adj:[a-zåäö]+)\}/g;

function render(str, re, replace, cap) {
  const parts = [];
  const push = (text, hl) => {
    if (!text) return;
    const prev = parts[parts.length - 1];
    if (prev && !prev.hl && !hl) prev.text += text;
    else parts.push({ text, hl });
  };
  let last = 0;
  for (const m of str.matchAll(re)) {
    if (m.index > last) push(str.slice(last, m.index), false);
    const [text, hl, tail] = replace(m);
    push(text, hl);
    if (tail) push(tail, false);
    last = m.index + m[0].length;
  }
  if (last < str.length) push(str.slice(last), false);
  if (parts.length) parts[0].text = cap(parts[0].text);
  return parts;
}

const join = (parts) => parts.map((p) => p.text).join('');

const objOf = (word) => (word.type === 'verb' && word.obj ? ` ${word.obj}` : '');

export function fill(tpl, word) {
  const viParts = render(tpl.vi, VI_RE, (m) => [viForm(word, m[1] || ''), true], capVi);
  const svParts = render(tpl.sv, SV_RE, (m) => (m[2] ? [svAgree(word, m[2]), false] : [svForm(word, m[1] || ''), true, objOf(word)]), capSv);
  return { vi: join(viParts), sv: join(svParts), viParts, svParts };
}

// slot: "type" or "type:kind|kind"; type "*" matches any word type.
// A word may have several kinds ("taste|weather"); any one of them can match.
// A slot ending in "!count" takes only countable words (for plurals and en/ett).
export function fits(slot, word) {
  if (!slot || word.nc) return false;
  const countable = slot.endsWith('!count');
  if (countable && word.m) return false;
  const [type, kinds] = slot.replace(/!count$/, '').split(':');
  if (type !== '*' && word.type !== type) return false;
  if (!kinds) return true;
  const wanted = kinds.split('|');
  return String(word.kind || '').split('|').some((k) => wanted.includes(k));
}
