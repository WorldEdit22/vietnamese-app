// Spaced-repetition scheduling for practice mode (shared byte for byte by all three apps),
// on AnkiDroid's rhythm: a card is learned in two steps on the same day, then comes back
// after 1 day, then about 3, 8, 20 days (Easy plays the part of Anki's "Good").
//
// A card is { ivl, due, last, prev, seen, ease, step }: ivl is the current interval in days
// (0 while the card is being learned today), due the day number it is next due (null for a
// card marked New), last the latest grade, prev the state before that answer (stored without
// its own prev, so it never nests), seen the day of the latest answer, ease how fast its
// interval grows, and step its learning step (only while ivl is 0). seen, ease and step are
// missing on cards from before they were recorded. A card that has never been answered is
// simply undefined. Everything here is pure; the random source and "today" are passed in so
// tests can fix them.

export const DIRS = ['say', 'understand'];
export const NEW_PER_DAY = 15;
export const MASTERED_DAYS = 21;
// Short waits are counted in cards: a card forgotten while being learned comes back this many
// cards later (about Anki's 1 minute)...
export const REQUEUE_GAP = 4;
// ...and one answered Hard or Easy while being learned, or a forgotten review card, this many
// (Anki's 10 minutes).
export const LEARN_GAP = 10;
export const LEARN_STEPS = 2;
export const START_EASE = 2.5;
export const MIN_EASE = 1.3;
const HARD_EASE = 0.15;
const FORGOT_EASE = 0.2;
// New cards are drawn at random from this many of the most common unseen items, so the
// two directions get different words while beginners still meet useful ones first.
export const NEW_POOL = 60;
// Patterns go from simple to advanced, so their new cards come from a smaller pool.
export const PATTERN_POOL = 20;
// An item answered in the other direction this recently is not offered as new here:
// it would still be fresh in memory.
export const HOLD_DAYS = 7;

// A day starts at 4 a.m., so a late-night session still counts as the same day.
export function dayOf(ms) {
  const d = new Date(ms - 4 * 3600e3);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
}

// Spreads long intervals so cards learned together don't all fall due together.
export function fuzz(days, rand = Math.random) {
  if (days < 2) return days;
  const spread = Math.max(1, Math.round(days * 0.15));
  return Math.max(1, days + Math.floor(rand() * (2 * spread + 1)) - spread);
}

export const isNew = (card) => !card || card.last === 'new';
// Being learned today: answered, but not yet away for a day.
export const isLearning = (card) => !isNew(card) && card.ivl === 0;
export const isKnown = (card) => !isNew(card) && card.ivl >= 1;
export const isMastered = (card) => !isNew(card) && card.ivl >= MASTERED_DAYS;

const easeOf = (card) => card?.ease ?? START_EASE;
// A new card starts on the first step; one being learned from before steps were recorded is on the last.
const stepOf = (card) => (isNew(card) ? 0 : card.step ?? LEARN_STEPS - 1);
const lowered = (ease, by) => Math.max(MIN_EASE, Math.round((ease - by) * 100) / 100);

// The interval before fuzz, 0 for a card that comes back today; also the number on the answer button.
export function nextInterval(card, grade) {
  if (isNew(card) || isLearning(card)) {
    if (grade !== 'easy') return 0;
    return stepOf(card) + 1 < LEARN_STEPS ? 0 : 1;
  }
  if (grade === 'forgot') return 0;
  const hard = Math.max(card.ivl + 1, Math.round(card.ivl * 1.2));
  if (grade === 'hard') return hard;
  return Math.max(hard + 1, Math.round(card.ivl * easeOf(card)));
}

const stripped = (card) => {
  if (!card) return null;
  const out = { ivl: card.ivl, due: card.due, last: card.last, prev: null };
  if (card.ease != null) out.ease = card.ease;
  if (card.step != null) out.step = card.step;
  return out;
};

export function answer(card, grade, today, rand = Math.random) {
  const learning = isNew(card) || isLearning(card);
  const ivl = fuzz(nextInterval(card, grade), rand);
  let ease = easeOf(card);
  if (!learning && grade === 'hard') ease = lowered(ease, HARD_EASE);
  if (!learning && grade === 'forgot') ease = lowered(ease, FORGOT_EASE);
  const out = { ivl, due: today + ivl, last: grade, prev: stripped(card), seen: today, ease };
  if (ivl === 0) {
    if (!learning) out.step = LEARN_STEPS - 1; // a forgotten review card relearns from the last step
    else out.step = grade === 'forgot' ? 0 : grade === 'hard' ? stepOf(card) : stepOf(card) + 1;
  }
  return out;
}

// How many cards later an answered card comes back in this round, or null when it leaves for a day or more.
export function againIn(card, grade) {
  if (nextInterval(card, grade) > 0) return null;
  return grade === 'forgot' && (isNew(card) || isLearning(card)) ? REQUEUE_GAP : LEARN_GAP;
}

// Replaces the last answer: the grade is applied to the state before it.
export function correct(card, grade, today, rand = Math.random) {
  const before = card && card.prev ? card.prev : undefined;
  if (grade === 'new') return { ivl: 0, due: null, last: 'new', prev: stripped(before) };
  return answer(before, grade, today, rand);
}

export function status(card, today) {
  if (isNew(card)) return { kind: 'new', days: 0 };
  const days = Math.max(0, card.due - today);
  if (days === 0) return { kind: 'due', days };
  return { kind: isMastered(card) ? 'mastered' : 'later', days };
}

function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const seenWithin = (card, today, days) => card?.seen != null && today - card.seen < days;

// The keys new in this direction that may be offered today, in the given order:
// not answered in the other direction (`otherOf`) within HOLD_DAYS.
export function newCandidates(keys, cardOf, today, otherOf = () => undefined) {
  return keys.filter((k) => isNew(cardOf(k)) && !seenWithin(otherOf(k), today, HOLD_DAYS));
}

// pools: [[keys, size], ...], each list in its own order (words most common first, patterns most
// useful first) with how many of its first new candidates go into the draw.
// Due cards from every list, oldest first (shuffled within a day, the sort is stable), then new
// cards, at random from all the lists' candidates together. Due cards answered in the other
// direction today go last, after the new cards, so they are not fresh in memory.
export function buildQueue(pools, cardOf, today, newLeft, rand = Math.random, otherOf = () => undefined) {
  const keys = pools.flatMap(([list]) => list);
  const due = keys.filter((k) => {
    const c = cardOf(k);
    return !isNew(c) && c.due <= today;
  });
  const sorted = shuffle(due, rand).sort((x, y) => cardOf(x).due - cardOf(y).due);
  const fresh = (k) => !seenWithin(otherOf(k), today, 1);
  const drawn = pools.flatMap(([list, size]) => newCandidates(list, cardOf, today, otherOf).slice(0, size));
  const news = shuffle(drawn, rand).slice(0, Math.max(0, newLeft));
  return [...sorted.filter(fresh), ...news, ...sorted.filter((k) => !fresh(k))];
}

export function requeue(queue, key, gap = REQUEUE_GAP) {
  const at = Math.min(gap, queue.length);
  return [...queue.slice(0, at), key, ...queue.slice(at)];
}

export const unqueue = (queue, key) => queue.filter((k) => k !== key);

// Daily dose of new cards. A stale or missing record counts as a fresh day.
function forToday(daily, today) {
  const fresh = { day: today, say: { used: 0, extra: 0 }, understand: { used: 0, extra: 0 } };
  if (!daily || daily.day !== today) return fresh;
  return { day: today, say: { ...daily.say }, understand: { ...daily.understand } };
}

export function doseLeft(daily, dir, today) {
  const d = forToday(daily, today)[dir];
  return NEW_PER_DAY + d.extra - d.used;
}

function change(daily, dir, today, fn) {
  const d = forToday(daily, today);
  d[dir] = fn(d[dir]);
  return d;
}

export const useDose = (daily, dir, today) => change(daily, dir, today, (x) => ({ ...x, used: x.used + 1 }));
export const addDose = (daily, dir, today) => change(daily, dir, today, (x) => ({ ...x, extra: x.extra + NEW_PER_DAY }));
export const giveBackDose = (daily, dir, today) => change(daily, dir, today, (x) => ({ ...x, used: Math.max(0, x.used - 1) }));

// One-time conversion of the old "learned" marks: known in both directions,
// spread over the next 1-21 days so they don't all come back at once.
export function migrateLearned(learned, today, rand = Math.random) {
  const out = {};
  for (const key of Object.keys(learned)) {
    const card = () => ({ ivl: 7, due: today + 1 + Math.floor(rand() * 21), last: 'easy', prev: null });
    out[key] = { say: card(), understand: card() };
  }
  return out;
}
