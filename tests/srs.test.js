import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dayOf, fuzz, nextInterval, answer, correct, againIn, isNew, isKnown, isLearning, isMastered, status,
  buildQueue, requeue, unqueue, doseLeft, useDose, addDose, giveBackDose, migrateLearned,
  newCandidates, NEW_POOL, PATTERN_POOL, HOLD_DAYS, REQUEUE_GAP, LEARN_GAP, LEARN_STEPS, START_EASE, MIN_EASE,
} from '../js/srs.js';

const fixed = (r) => () => r; // a rand that always returns r
const D = 20000; // any day number

test('a day starts at 4 a.m. local time', () => {
  const at = (d, h, m = 0) => dayOf(new Date(2026, 10, d, h, m).getTime());
  assert.equal(at(23, 3, 59), at(22, 12));
  assert.equal(at(23, 4), at(22, 12) + 1);
});

test('fuzz spreads 2+ day intervals by ±15%, at least ±1 day', () => {
  assert.equal(fuzz(1, fixed(0)), 1);
  assert.deepEqual([fuzz(3, fixed(0)), fuzz(3, fixed(0.5)), fuzz(3, fixed(0.999))], [2, 3, 4]);
  assert.deepEqual([fuzz(20, fixed(0)), fuzz(20, fixed(0.999))], [17, 23]);
});

test('a new card stays today: Forgot and Hard keep it on the first step, Easy moves it to the next', () => {
  const r = fixed(0.5); // no fuzz offset
  const today = (last, step) => ({ ivl: 0, due: D, last, prev: null, seen: D, ease: 2.5, step });
  assert.deepEqual(answer(undefined, 'forgot', D, r), today('forgot', 0));
  assert.deepEqual(answer(undefined, 'hard', D, r), today('hard', 0));
  assert.deepEqual(answer(undefined, 'easy', D, r), today('easy', 1));
  assert.deepEqual([REQUEUE_GAP, LEARN_GAP, LEARN_STEPS, START_EASE, MIN_EASE], [4, 10, 2, 2.5, 1.3]);
});

test('on the last step Easy sends it away for 1 day; Hard repeats the step; Forgot goes back to the first', () => {
  const r = fixed(0.5);
  const s1 = answer(undefined, 'easy', D, r);
  const out = answer(s1, 'easy', D, r);
  assert.deepEqual(out, { ivl: 1, due: D + 1, last: 'easy', prev: { ivl: 0, due: D, last: 'easy', prev: null, ease: 2.5, step: 1 }, seen: D, ease: 2.5 });
  assert.ok(!('step' in out), 'a card away for a day has no step');
  assert.deepEqual([answer(s1, 'hard', D, r).ivl, answer(s1, 'hard', D, r).step], [0, 1]);
  assert.equal(answer(s1, 'forgot', D, r).step, 0);
});

test('how many cards later a card comes back today, or null when it leaves', () => {
  const s1 = answer(undefined, 'easy', D, fixed(0.5));
  const review = { ivl: 8, due: D, last: 'easy', prev: null };
  assert.deepEqual(['forgot', 'hard', 'easy'].map((g) => againIn(undefined, g)), [4, 10, 10]);
  assert.deepEqual(['forgot', 'hard', 'easy'].map((g) => againIn(s1, g)), [4, 10, null]);
  assert.deepEqual(['forgot', 'hard', 'easy'].map((g) => againIn(review, g)), [10, null, null]);
});

test('a card forgotten before this change (no step, no ease) counts as on the last step', () => {
  const old = { ivl: 0, due: D, last: 'forgot', prev: null };
  assert.ok(isLearning(old));
  const out = answer(old, 'easy', D, fixed(0.5));
  assert.deepEqual([out.ivl, out.ease], [1, 2.5]);
});

// A small seeded generator, so "random" picks are repeatable.
const seeded = (seed) => () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const keys100 = Array.from({ length: 100 }, (_, i) => `k${i}`);

test('new cards are drawn at random from the 60 most common unseen', () => {
  assert.equal(NEW_POOL, 60);
  const q = buildQueue([[keys100, NEW_POOL]], () => undefined, D, 15, seeded(7));
  assert.equal(q.length, 15);
  assert.equal(new Set(q).size, 15);
  assert.ok(q.every((k) => keys100.indexOf(k) < 60), 'only from the 60 most common');
  assert.notDeepEqual(q, keys100.slice(0, 15), 'not simply the first 15');
  assert.deepEqual(buildQueue([[keys100, NEW_POOL]], () => undefined, D, 15, fixed(0.999)), keys100.slice(0, 15), 'rand near 1 keeps the order');
});

test('an item answered in the other direction within 7 days is held back as new', () => {
  assert.equal(HOLD_DAYS, 7);
  const other = { k0: { seen: D - 6 }, k1: { seen: D - 7 }, k2: { ivl: 7, due: D + 3, last: 'easy', prev: null } };
  const fresh = newCandidates(['k0', 'k1', 'k2', 'k3'], () => undefined, D, (k) => other[k]);
  assert.deepEqual(fresh, ['k1', 'k2', 'k3'], 'k0 is held back; k1 is a week old; k2 has no day (old card)');
  assert.ok(!buildQueue([[['k0', 'k1'], NEW_POOL]], () => undefined, D, 5, fixed(0.999), (k) => other[k]).includes('k0'));
});

test('a due card answered in the other direction today goes last, after the new cards', () => {
  const due = (d) => ({ ivl: 3, due: d, last: 'easy', prev: null });
  const cards = { a: due(D - 2), b: due(D - 1), c: due(D) };
  const other = { a: { seen: D } };
  const keys = ['a', 'b', 'c', 'n1', 'n2'];
  assert.deepEqual(buildQueue([[keys, NEW_POOL]], (k) => cards[k], D, 5, fixed(0.999), (k) => other[k]), ['b', 'c', 'n1', 'n2', 'a']);
});

test('words and patterns are drawn together: the 60 most common words and the 20 most useful patterns', () => {
  assert.equal(PATTERN_POOL, 20);
  const words = Array.from({ length: 100 }, (_, i) => `w${i}`);
  const pats = Array.from({ length: 50 }, (_, i) => `p:${i}`);
  const pools = [[words, NEW_POOL], [pats, PATTERN_POOL]];
  const q = buildQueue(pools, () => undefined, D, 15, seeded(7));
  assert.equal(new Set(q).size, 15);
  assert.ok(q.every((k) => (k.startsWith('p:') ? pats.indexOf(k) < 20 : words.indexOf(k) < 60)), q.join(' '));
  assert.ok(q.some((k) => k.startsWith('p:')) && q.some((k) => k.startsWith('w')), 'both kinds');
  assert.deepEqual(buildQueue(pools, () => undefined, D, 15, fixed(0.999)), words.slice(0, 15), 'rand near 1 keeps the order: words first');
  const due = { 'p:3': { ivl: 3, due: D - 1, last: 'easy', prev: null } };
  assert.equal(buildQueue(pools, (k) => due[k], D, 15, fixed(0.999))[0], 'p:3', 'a due card from either list comes first');
});

test('a review card: Hard ×1.2 and ease −0.15; Easy × ease; Forgot relearns from the last step with ease −0.20', () => {
  const r = fixed(0.5);
  const c = { ivl: 8, due: D, last: 'easy', prev: null }; // saved before ease existed: 2.5
  assert.deepEqual([answer(c, 'hard', D, r).ivl, answer(c, 'hard', D, r).ease], [10, 2.35]);
  assert.deepEqual([answer(c, 'easy', D, r).ivl, answer(c, 'easy', D, r).ease], [20, 2.5]);
  assert.equal(answer({ ...c, ivl: 1 }, 'hard', D, r).ivl, 2);
  const f = answer(c, 'forgot', D, r);
  assert.deepEqual([f.ivl, f.due, f.step, f.ease], [0, D, 1, 2.3]);
  assert.equal(answer(f, 'easy', D, r).ivl, 1, 'one Easy after relearning: 1 day');
  assert.equal(answer(f, 'forgot', D, r).step, 0);
});

test('ease never drops below 1.3, and Easy always beats Hard by a day', () => {
  const r = fixed(0.5);
  const low = { ivl: 10, due: D, last: 'hard', prev: null, ease: 1.35 };
  assert.equal(answer(low, 'forgot', D, r).ease, 1.3);
  assert.equal(answer(low, 'hard', D, r).ease, 1.3);
  assert.equal(answer({ ...low, ease: 1.3 }, 'easy', D, r).ivl, 13, 'Hard would give 12');
});

test('an always-Easy card: twice today, then after about 1, 3, 8, 20 and 50 days', () => {
  let c;
  const seen = [];
  for (let i = 0; i < 6; i++) seen.push((c = answer(c, 'easy', D, fixed(0.5))).ivl);
  assert.deepEqual(seen, [0, 1, 3, 8, 20, 50]);
});

test('each answer keeps the state before it, without nesting', () => {
  const a = answer(undefined, 'easy', D, fixed(0.5));
  const b = answer(a, 'hard', D, fixed(0.5));
  assert.deepEqual(b.prev, { ivl: 0, due: D, last: 'easy', prev: null, ease: 2.5, step: 1 });
});

test('correct replaces the last answer; New can itself be corrected', () => {
  const r = fixed(0.5);
  const a = answer(undefined, 'easy', D, r); // today, step 1
  const b = answer(a, 'easy', D, r); // 1 day
  const c = answer(b, 'easy', D, r); // 3 days
  assert.equal(correct(c, 'hard', D, r).ivl, 2, 'Hard applied to the 1-day state');
  const n = correct(c, 'new', D, r);
  assert.ok(isNew(n));
  assert.equal(correct(n, 'easy', D, r).ivl, 3, 'Easy after a mistaken New applies to the state before it');
  assert.equal(correct(undefined, 'easy', D, r).step, 1, 'a never-answered card is answered now');
});

test('status, known and mastered', () => {
  assert.deepEqual(status(undefined, D), { kind: 'new', days: 0 });
  assert.deepEqual(status({ ivl: 3, due: D, last: 'easy', prev: null }, D), { kind: 'due', days: 0 });
  assert.deepEqual(status({ ivl: 3, due: D + 2, last: 'easy', prev: null }, D), { kind: 'later', days: 2 });
  assert.deepEqual(status({ ivl: 21, due: D + 9, last: 'easy', prev: null }, D), { kind: 'mastered', days: 9 });
  assert.equal(isKnown({ ivl: 0, due: D, last: 'forgot', prev: null }), false);
  assert.equal(isMastered({ ivl: 20, due: D, last: 'easy', prev: null }), false);
  const learning = { ivl: 0, due: D, last: 'easy', prev: null, ease: 2.5, step: 1 };
  assert.deepEqual(status(learning, D), { kind: 'due', days: 0 });
  assert.equal(isKnown(learning), false);
  assert.deepEqual([isLearning(undefined), isLearning(learning), isLearning({ ivl: 3, due: D, last: 'easy', prev: null })], [false, true, false]);
});

test('nextInterval is the button label: no fuzz', () => {
  const s1 = { ivl: 0, due: D, last: 'easy', prev: null, ease: 2.5, step: 1 };
  assert.deepEqual(['forgot', 'hard', 'easy'].map((g) => nextInterval(undefined, g)), [0, 0, 0]);
  assert.deepEqual(['forgot', 'hard', 'easy'].map((g) => nextInterval(s1, g)), [0, 0, 1]);
  assert.deepEqual(['hard', 'easy'].map((g) => nextInterval({ ivl: 8, due: D, last: 'easy', prev: null }, g)), [10, 20]);
});

// rand near 1 leaves a shuffle in order, so the new cards here come in the given order.
test('the queue: due cards oldest first, then new cards up to the dose', () => {
  const cards = { a: { ivl: 3, due: D - 2, last: 'easy', prev: null }, c: { ivl: 3, due: D, last: 'easy', prev: null }, e: { ivl: 3, due: D + 1, last: 'easy', prev: null } };
  const q = buildQueue([[['a', 'b', 'c', 'd', 'e', 'f'], NEW_POOL]], (k) => cards[k], D, 2, fixed(0.999));
  assert.deepEqual(q, ['a', 'c', 'b', 'd']);
  assert.deepEqual(buildQueue([[['b', 'd'], NEW_POOL]], () => undefined, D, 0, fixed(0)), []);
});

test('a Forgot card goes back 4 cards later, or last; unqueue removes it', () => {
  assert.deepEqual(requeue(['a', 'b', 'c', 'd', 'e'], 'x'), ['a', 'b', 'c', 'd', 'x', 'e']);
  assert.deepEqual(requeue(['a'], 'x'), ['a', 'x']);
  const twelve = 'abcdefghijkl'.split('');
  assert.deepEqual(requeue(twelve, 'x', LEARN_GAP), [...twelve.slice(0, 10), 'x', ...twelve.slice(10)]);
  assert.deepEqual(unqueue(['a', 'x', 'b', 'x'], 'x'), ['a', 'b']);
});

test('the daily dose: 15 per direction, More adds 15, a new day starts over', () => {
  let d = null;
  assert.equal(doseLeft(d, 'say', D), 15);
  d = useDose(d, 'say', D);
  assert.equal(doseLeft(d, 'say', D), 14);
  assert.equal(doseLeft(d, 'understand', D), 15);
  d = addDose(d, 'say', D);
  assert.equal(doseLeft(d, 'say', D), 29);
  d = giveBackDose(d, 'say', D);
  assert.equal(doseLeft(d, 'say', D), 30);
  assert.equal(doseLeft(d, 'say', D + 1), 15);
});

test('old learned marks become known in both directions, due 1–21 days ahead', () => {
  const lo = migrateLearned({ 'food:x': 1 }, D, fixed(0));
  const hi = migrateLearned({ 'food:x': 1 }, D, fixed(0.999));
  assert.deepEqual(lo['food:x'].say, { ivl: 7, due: D + 1, last: 'easy', prev: null });
  assert.equal(hi['food:x'].understand.due, D + 21);
});
