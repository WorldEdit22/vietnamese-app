import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROVIDERS, parseExamples, parsePage, parseExplanation, readPage, explainSentence, generate, patternPrompt, wordPrompt } from '../js/ai.js';
import { T } from '../js/metin.js';
import { ADDRESS } from '../data/address.js';

// Replaces fetch with canned replies, one per call; returns the recorded calls.
function stubFetch(...replies) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    const r = replies[Math.min(calls.length, replies.length) - 1];
    return { ok: r.status === 200, status: r.status, json: async () => r.body };
  };
  return calls;
}
const gemini = (text) => ({ status: 200, body: { candidates: [{ content: { parts: [{ text }] } }] } });
const KEYS = { provider: 'groq', keys: { groq: 'g', gemini: 'k' }, models: {} };
const IMAGE = { data: 'QUJD', mimeType: 'image/jpeg' };
const PAGE = '{"paragraphs":[["Idag är det fint väder."]]}';
const promptOf = (call) => call.body.contents[0].parts.map((p) => p.text || '').join(' ');

test("provider names and instructions are the app's own text", () => {
  for (const id of ['gemini', 'groq', 'mistral', 'openrouter']) {
    assert.equal(PROVIDERS[id].label, T.providers[id].label);
    assert.equal(PROVIDERS[id].howTo, T.providers[id].howTo);
  }
  assert.equal(PROVIDERS.gemini.model, 'gemini-flash-lite-latest');
});

test('parseExamples reads the examples array as { vi, sv }', () => {
  const text = '{"examples":[{"vi":"Con muốn uống nước.","sv":"Jag vill dricka vatten."}]}';
  assert.deepEqual(parseExamples(text), [{ vi: 'Con muốn uống nước.', sv: 'Jag vill dricka vatten.' }]);
});

test('parseExamples tolerates code fences and chatter around the JSON', () => {
  const text = 'Sure!\n```json\n{"examples":[{"vi":"Con về nhà.","sv":"Jag går hem."}]}\n```\nEnjoy.';
  assert.deepEqual(parseExamples(text), [{ vi: 'Con về nhà.', sv: 'Jag går hem.' }]);
});

test('parseExamples accepts a bare array', () => {
  assert.deepEqual(parseExamples('[{"vi":"Đi!","sv":"Gå!"}]'), [{ vi: 'Đi!', sv: 'Gå!' }]);
});

test('parseExamples drops malformed entries and trims text', () => {
  const text = '{"examples":[{"vi":"  Đi! ","sv":" Gå! "},{"vi":""},{"sv":"x"},"nope",{"vi":5,"sv":"y"},{"sv":"Gå","tr":"Gel"}]}';
  assert.deepEqual(parseExamples(text), [{ vi: 'Đi!', sv: 'Gå!' }]);
});

test("parseExamples throws the app's own message when there is nothing usable", () => {
  assert.throws(() => parseExamples('I cannot help with that.'), { message: T.ai.parseExamples });
  assert.throws(() => parseExamples('{"examples":[]}'), { message: T.ai.parseExamples });
});

test('the example prompts name the pattern, the words and the reply fields vi and sv', () => {
  const words = [{ vi: 'cà phê', sv: 'kaffe' }];
  const p = patternPrompt({ variant: { vi: 'Con muốn uống ___', sv: 'Jag vill dricka ___' }, patternSv: 'Jag vill ___', words, existing: [{ vi: 'Con muốn uống trà.' }] });
  for (const part of ['"Con muốn uống ___"', '"Jag vill dricka ___"', '"Jag vill ___"', 'cà phê (kaffe)', 'Con muốn uống trà.', '"vi"', '"sv"']) assert.ok(p.includes(part), part);
  assert.ok(!p.includes('"tr"'));
  const w = wordPrompt({ word: 'uống', meaning: 'dricka', type: 'verb', patterns: [{ vi: 'Con muốn ___', sv: 'Jag vill ___' }] });
  for (const part of ['verb "uống" (dricka)', '"Con muốn ___" (Jag vill ___)']) assert.ok(w.includes(part), part);
  assert.ok(wordPrompt({ word: 'xin chào', meaning: 'hej', type: 'phrase', patterns: [] }).includes('phrase "xin chào" (hej)'));
});

test('the example prompts ask for present-day Southern Vietnamese with Swedish meanings, and address elders via ADDRESS', () => {
  const p = patternPrompt({ variant: { vi: 'Con muốn ___', sv: 'Jag vill ___' }, patternSv: 'Jag vill ___', words: [] });
  const w = wordPrompt({ word: 'ly', meaning: 'glas', type: 'noun', patterns: [] });
  for (const prompt of [p, w]) {
    assert.match(prompt, /Southern Vietnamese/);
    assert.match(prompt, /Swedish speaker/);
    for (const part of ['ly', 'muỗng', 'heo', 'trái', 'ba/má', 'dạ', 'Swedish', `"${ADDRESS.me}"`, `"${ADDRESS.you}"`]) assert.ok(prompt.includes(part), part);
    assert.ok(!/Turkish|Swedish sentence/.test(prompt), 'no Turkish, and the sentence is not Swedish');
    assert.match(prompt, /"vi":"Southern Vietnamese sentence","sv":"Swedish meaning"/);
  }
});

test('generate with Gemini parses the examples', async () => {
  stubFetch(gemini('{"examples":[{"vi":"Xin chào!","sv":"Hej!"}]}'));
  assert.deepEqual(await generate({ provider: 'gemini', keys: { gemini: 'k' }, models: {} }, 'x'), [{ vi: 'Xin chào!', sv: 'Hej!' }]);
  await assert.rejects(generate({ provider: '', keys: {} }, 'x'), { message: T.ai.needKey });
});

// ---------- reading a page ----------

test('parsePage keeps paragraphs and sentences, trimming blanks', () => {
  const text = '```json\n{"paragraphs":[["Idag är det fint väder."," Vi går till parken. ",""],[]]}\n```';
  assert.deepEqual(parsePage(text), [['Idag är det fint väder.', 'Vi går till parken.']]);
});

test('parsePage returns no paragraphs when the photo has no Swedish text', () => {
  assert.deepEqual(parsePage('{"paragraphs":[]}'), []);
});

test('parsePage throws on a reply without paragraphs', () => {
  assert.throws(() => parsePage('Sorry, I cannot read that.'), { message: T.ai.parsePage });
  assert.throws(() => parsePage('{"text":"Idag"}'), { message: T.ai.parsePage });
});

test('readPage sends the photo inline to Flash-Lite with the Gemini key and asks for Swedish', async () => {
  const calls = stubFetch(gemini(PAGE));
  const paragraphs = await readPage(KEYS, IMAGE, { retryMs: 0 });
  assert.deepEqual(paragraphs, [['Idag är det fint väder.']]);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /models\/gemini-flash-lite-latest:generateContent$/);
  assert.equal(calls[0].init.headers['x-goog-api-key'], 'k');
  assert.deepEqual(calls[0].body.contents[0].parts[0], { inline_data: { mime_type: 'image/jpeg', data: 'QUJD' } });
  const prompt = promptOf(calls[0]);
  assert.match(prompt, /Vietnamese text/);
  assert.match(prompt, /diacritic|tone marks/);
  assert.doesNotMatch(prompt, /Swedish text|Turkish/);
});

test('scans need a Gemini key', async () => {
  const calls = stubFetch(gemini(PAGE));
  await assert.rejects(readPage({ provider: 'groq', keys: { groq: 'g' } }, IMAGE), { message: T.ai.needGemini });
  assert.equal(calls.length, 0);
});

test('a 503 is retried once', async () => {
  let calls = stubFetch({ status: 503, body: {} }, gemini(PAGE));
  assert.deepEqual(await readPage(KEYS, IMAGE, { retryMs: 0 }), [['Idag är det fint väder.']]);
  assert.equal(calls.length, 2);
  calls = stubFetch({ status: 503, body: {} }, { status: 503, body: {} }, { status: 503, body: {} });
  await assert.rejects(readPage(KEYS, IMAGE, { retryMs: 0 }), { message: T.ai.service(T.ai.code(503, '')) });
  assert.equal(calls.length, 2);
});

// The service's own explanation is English, so the app's message names only the status.
test("a 400 is not retried, and its message is the app's own, without the service's English text", async () => {
  const calls = stubFetch({ status: 400, body: { error: { message: 'API key not valid.' } } });
  await assert.rejects(explainSentence(KEYS, 'Kom.', { retryMs: 0 }), { message: T.ai.badKey(T.ai.code(400)) });
  assert.equal(calls.length, 1);
  assert.ok(!T.ai.badKey(T.ai.code(400)).includes('API key'));
});

test("a Gemini reply that is not JSON gives the app's own message, not the parser's English one", async () => {
  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    json: async () => {
      throw new SyntaxError('Unexpected token < in JSON at position 0');
    },
  });
  await assert.rejects(generate({ provider: 'gemini', keys: { gemini: 'k' }, models: {} }, 'x'), { message: T.ai.failed });
});

// Gemini's 429 body names the quota that ran out.
const quota429 = (quotaId) => ({
  status: 429,
  body: {
    error: {
      code: 429,
      message: 'You exceeded your current quota.',
      details: [
        { '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId }] },
        { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '39s' },
      ],
    },
  },
});

test('a used-up daily limit says try again tomorrow', async () => {
  let calls = stubFetch(quota429('GenerateRequestsPerDayPerProjectPerModel-FreeTier'));
  await assert.rejects(readPage(KEYS, IMAGE, { retryMs: 0 }), { message: T.ai.scanLimit });
  assert.equal(calls.length, 1);
  calls = stubFetch({ status: 429, body: { error: { message: 'Quota exceeded' } } });
  await assert.rejects(readPage(KEYS, IMAGE, { retryMs: 0 }), { message: T.ai.scanLimit });
});

test('a per-minute limit says wait a minute, not tomorrow', async () => {
  const calls = stubFetch(quota429('GenerateRequestsPerMinutePerProjectPerModel-FreeTier'));
  await assert.rejects(explainSentence(KEYS, 'Kom.', { retryMs: 0 }), { message: T.ai.minute });
  assert.equal(calls.length, 1);
});

// ---------- explaining a sentence ----------

test('parseExplanation reads translation, structure and words, with the meanings in sv', () => {
  const text =
    'Here:\n{"sv":" Jag vill äta ris. ","structure":"Con är subjektet.",' +
    '"words":[{"w":"cơm","base":"cơm","sv":"ris","parts":"cơm"},{"w":"ăn"},{"base":"x"}]}';
  assert.deepEqual(parseExplanation(text), {
    sv: 'Jag vill äta ris.',
    structure: 'Con är subjektet.',
    words: [
      { w: 'cơm', base: 'cơm', sv: 'ris', parts: 'cơm' },
      { w: 'ăn', base: '', sv: '', parts: '' },
    ],
  });
});

test('parseExplanation throws without a translation', () => {
  assert.throws(() => parseExplanation('{"structure":"x","words":[]}'), { message: T.ai.parseExplanation });
  assert.throws(() => parseExplanation('{"tr":"Gel.","structure":"x","words":[]}'), { message: T.ai.parseExplanation });
});

test('explainSentence asks Gemini to explain the sentence, with the reply fields sv', async () => {
  const calls = stubFetch(gemini('{"sv":"Gå.","structure":"En uppmaning.","words":[{"w":"Đi","base":"đi","sv":"gå","parts":"đi"}]}'));
  const res = await explainSentence(KEYS, 'Đi.', { retryMs: 0 });
  assert.equal(res.sv, 'Gå.');
  assert.equal(res.words[0].base, 'đi');
  const prompt = promptOf(calls[0]);
  assert.match(prompt, /Đi\./);
  assert.match(prompt, /"sv"/);
  assert.doesNotMatch(prompt, /"tr"/);
  assert.match(prompt, /Vietnamese sentence/);
  assert.match(prompt, /in Swedish/);
  assert.match(prompt, /Southern/);
  assert.doesNotMatch(prompt, /Turkish/);
  for (const part of ['"con"', '"cô chú"', 'classifier', 'tone']) assert.ok(prompt.includes(part), part);
});
