import { test } from 'node:test';
import assert from 'node:assert/strict';
import { translatorHtml, resultHtml } from '../js/translateview.js';
import { googleLink } from '../js/translate.js';
import { esc } from '../js/html.js';
import { T } from '../js/metin.js';

const state = (o = {}) => ({ text: '', from: 'sv', result: '', error: null, ...o });
const EVIL = '<img src=x onerror=alert(1)> & "q"';
const NOTE = `<p class="tr-note">${esc(T.translator.standard)}</p>`;

test("Google's text and yours are escaped", () => {
  const html = translatorHtml(state({ text: EVIL, result: EVIL })) + translatorHtml(state({ text: EVIL, result: EVIL, from: 'vi' }));
  assert.ok(!html.includes('<img'), 'no raw tag');
  assert.ok(!html.includes('onerror=alert(1)>'), 'no raw attribute');
  const escaped = esc(EVIL);
  assert.ok(html.includes(`>${escaped}</textarea>`), 'text box holds the escaped text');
  assert.ok(html.includes(`>${escaped}</p>`), 'result holds the escaped text');
  assert.ok(html.includes(`data-say="${escaped}"`), 'speaker value is escaped');
});

test('Swedish to Vietnamese: the Vietnamese result has the speaker', () => {
  const html = translatorHtml(state({ text: 'En kaffe, tack.', result: 'Cho tôi một ly cà phê.' }));
  assert.match(html, /<h2>Översätt<\/h2>/);
  assert.match(html, /Svenska<\/span>\s*<button class="tr-swap" data-act="swap" aria-label="Byt språk">⇄<\/button>\s*<span[^>]*>Vietnamesiska/);
  assert.match(html, /placeholder="Skriv på svenska"/);
  assert.match(html, /<textarea[^>]*lang="sv"/);
  assert.ok(!html.includes('say-text'), 'no speaker on Swedish text');
  assert.match(html, /<p class="tr-text" lang="vi">Cho tôi một ly cà phê\.<\/p>/);
  assert.match(html, /data-say="Cho tôi một ly cà phê\." aria-label="Lyssna"/);
});

test('Vietnamese to Swedish: the Vietnamese text box has the speaker', () => {
  const html = translatorHtml(state({ from: 'vi', text: 'Xin chào', result: 'Hej' }));
  assert.match(html, /Vietnamesiska<\/span>\s*<button class="tr-swap"[^>]*>⇄<\/button>\s*<span[^>]*>Svenska/);
  assert.match(html, /placeholder="Skriv på vietnamesiska"/);
  assert.match(html, /<textarea[^>]*lang="vi"/);
  assert.match(html, /data-act="say-text" aria-label="Lyssna"/);
  assert.match(html, /<p class="tr-text" lang="sv">Hej<\/p>/);
  assert.ok(!html.includes('data-say'), 'Swedish result has no speaker');
});

test('the text box does not autocorrect and holds at most 1000 characters', () => {
  const box = translatorHtml(state()).match(/<textarea[^>]*>/)[0];
  assert.match(box, /id="tr-input"/);
  assert.match(box, /autocorrect="off"/);
  assert.match(box, /spellcheck="false"/);
  assert.match(box, /maxlength="1000"/);
  assert.match(translatorHtml(state()), /data-act="clear" aria-label="Rensa texten"/);
  assert.match(translatorHtml(state()), /<button class="close" data-act="close" aria-label="Stäng">✕<\/button>/);
});

test('the result area shows the placeholder, the error, or the translation', () => {
  assert.equal(resultHtml(state()), '<p class="tr-msg">Översättning</p>');
  assert.equal(resultHtml(state({ result: 'old', error: 'Ingen anslutning.' })), '<p class="tr-msg err">Ingen anslutning.</p>');
  assert.ok(resultHtml(state({ from: 'vi', result: 'Hej' })).includes('<p class="tr-text" lang="sv">Hej</p>'));
});

test('every translation result shows the standard-Vietnamese note; messages do not', () => {
  assert.ok(resultHtml(state({ result: 'Cho tôi nước' })).includes(NOTE), 'Swedish to Vietnamese');
  assert.ok(resultHtml(state({ from: 'vi', result: 'Vatten' })).includes(NOTE), 'Vietnamese to Swedish');
  assert.ok(translatorHtml(state({ result: 'Nước' })).includes(NOTE));
  assert.ok(!resultHtml(state()).includes('tr-note'));
  assert.ok(!resultHtml(state({ result: 'x', error: 'fel' })).includes('tr-note'));
  assert.ok(!resultHtml(state({ result: 'Nước' })).includes('class="hint"'), 'no pronunciation hint');
});

test('the Google link follows the text and direction', () => {
  const html = translatorHtml(state({ from: 'sv', text: 'Te & mjölk' }));
  const href = esc(googleLink('Te & mjölk', 'sv'));
  assert.ok(href.includes('&amp;'));
  assert.ok(html.includes(`<a id="tr-link" class="tr-link" href="${href}" target="_blank" rel="noopener">${esc(T.translator.link)}</a>`));
});
