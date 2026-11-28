import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_CHARS, other, translateUrl, googleLink, parseTranslation, translate, swapState, OFFLINE, FAILED } from '../js/translate.js';
import { T } from '../js/metin.js';

// Replaces fetch with canned replies, one per call; returns the requested URLs.
// A reply is { status, body } or an Error to reject with.
function stubFetch(...replies) {
  const urls = [];
  globalThis.fetch = async (url) => {
    urls.push(url);
    const r = replies[Math.min(urls.length, replies.length) - 1];
    if (r instanceof Error) throw r;
    return { ok: r.status === 200, status: r.status, json: async () => r.body };
  };
  return urls;
}

// Google's reply shape: segments of [translation, original, …].
const REPLY = [[['Tôi đi về nhà ngày mai. ', 'Jag går hem imorgon. ', null, null, 3], ['Bạn có đến không?', 'Kommer du?', null, null, 3]], null, 'sv'];

test('the endpoint URL carries both directions and the encoded text', () => {
  assert.equal(translateUrl('Kommer du?', 'sv'), 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=sv&tl=vi&dt=t&q=Kommer%20du%3F');
  assert.match(translateUrl('Xin chào', 'vi'), /sl=vi&tl=sv/);
  assert.equal(other('vi'), 'sv');
  assert.equal(other('sv'), 'vi');
});

test('the Google Translate link opens the same text and direction', () => {
  assert.equal(googleLink('Vatten', 'sv'), 'https://translate.google.com/?sl=sv&tl=vi&text=Vatten&op=translate');
  assert.equal(googleLink('Nước', 'vi'), 'https://translate.google.com/?sl=vi&tl=sv&text=N%C6%B0%E1%BB%9Bc&op=translate');
});

test('segments are joined into one translation', () => {
  assert.equal(parseTranslation(REPLY), 'Tôi đi về nhà ngày mai. Bạn có đến không?');
});

test('an unexpected reply is a failure', () => {
  for (const odd of [{}, [], [null], null]) assert.throws(() => parseTranslation(odd), { message: FAILED });
});

test('translate asks once and returns the text', async () => {
  const urls = stubFetch({ status: 200, body: REPLY });
  assert.equal(await translate(' Jag går hem imorgon. Kommer du? ', 'sv'), 'Tôi đi về nhà ngày mai. Bạn có đến không?');
  assert.deepEqual(urls, [translateUrl('Jag går hem imorgon. Kommer du?', 'sv')]);
});

test('blank text is not sent', async () => {
  const urls = stubFetch({ status: 200, body: REPLY });
  assert.equal(await translate('  ', 'sv'), '');
  assert.equal(urls.length, 0);
});

test('at most 1000 characters are sent', async () => {
  const urls = stubFetch({ status: 200, body: REPLY });
  await translate('a'.repeat(1500), 'sv');
  assert.equal(MAX_CHARS, 1000);
  assert.equal(new URL(urls[0]).searchParams.get('q'), 'a'.repeat(1000));
});

test('a failed request says so', async (t) => {
  const real = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  t.after(() => Object.defineProperty(globalThis, 'navigator', real));

  stubFetch({ status: 500, body: {} });
  await assert.rejects(translate('Kom', 'sv'), { message: FAILED });

  stubFetch({ status: 200, body: { error: 'nope' } });
  await assert.rejects(translate('Kom', 'sv'), { message: FAILED });

  stubFetch(new TypeError('Failed to fetch'));
  Object.defineProperty(globalThis, 'navigator', { value: { onLine: false }, configurable: true });
  await assert.rejects(translate('Kom', 'sv'), { message: OFFLINE });

  Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true });
  await assert.rejects(translate('Kom', 'sv'), { message: FAILED });
});

test('swap moves the translation into the box only when it belongs to the text', () => {
  const done = { text: 'Kom', from: 'sv', result: 'Đến', resultFor: 'Kom', error: null };
  assert.deepEqual(swapState(done), { text: 'Đến', from: 'vi', result: '', resultFor: '', error: null });
  assert.equal(swapState({ ...done, text: 'Kom ' }).text, 'Đến', 'a trailing space is the same text');
  // The newer request failed: the old translation is not on screen, so the typed text stays.
  assert.equal(swapState({ ...done, text: 'Kom hit', error: FAILED }).text, 'Kom hit');
  assert.equal(swapState({ ...done, error: OFFLINE }).text, 'Kom');
  // Edited, and the new answer has not arrived yet.
  assert.equal(swapState({ ...done, text: 'Kom hit' }).text, 'Kom hit');
  // Nothing translated yet.
  assert.deepEqual(swapState({ text: 'Nước', from: 'vi', result: '', resultFor: '', error: null }), { text: 'Nước', from: 'sv', result: '', resultFor: '', error: null });
});

test('the two messages are the app copy', () => {
  assert.equal(OFFLINE, T.translator.offline);
  assert.equal(FAILED, T.translator.failed);
});

test('the language names are Swedish and Vietnamese, and a standard-Vietnamese note exists', () => {
  assert.deepEqual(Object.keys(T.translator.names), ['sv', 'vi']);
  assert.equal(T.translator.names.vi, 'Vietnamesiska');
  for (const word of ['tôi', 'bạn', 'con', 'cô', 'chú']) assert.ok(T.translator.standard.includes(word), word);
});
