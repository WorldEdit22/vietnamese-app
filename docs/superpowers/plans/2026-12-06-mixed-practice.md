# Mixed Practice and Anki-like Gaps Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Practice becomes one mixed stack of word and pattern cards with no filters, cards come back on AnkiDroid's rhythm (same-day repeats, then 1 → 3 → 8 → 20 days, per-card ease), and Türkçe loses 20 words spelled the same in both languages.

**Architecture:** The scheduling lives in `js/srs.js`, pure and byte-identical in all three repos: learning steps, ease, "how many cards until it comes back" (`againIn`) and a `buildQueue` that draws new cards from several lists at once. Each app's `js/app.js` practice section uses it: one stack from every word and pattern, the chips and the bottom bar hidden in Practice. Türkçe is done first (Tasks 1–3); Svenska and Tiếng Việt are ports (Tasks 4–5).

**Tech Stack:** Plain ES modules, no build; tests with `node --test` (Node at `"/c/Program Files/nodejs/node.exe"`, not on the bash PATH).

**Spec:** `docs/superpowers/specs/2026-12-06-mixed-practice-design.md` (the same file in all three repos).

## Global Constraints

- Repos: `C:/dev/hobby/turkish-app` (Türkçe), `C:/dev/hobby/swedish-app` (Svenska), `C:/dev/hobby/vietnamese-app` (Tiếng Việt). Work on the existing branch `mixed-practice` in each; never commit to `main`.
- `js/srs.js` and `tests/srs.test.js` stay byte-identical in all three repos (`diff -q` prints nothing).
- Values: `REQUEUE_GAP = 4`, `LEARN_GAP = 10`, `LEARN_STEPS = 2`, `START_EASE = 2.5`, `MIN_EASE = 1.3`, Hard −0.15 and Forgot −0.20 on review cards only, `NEW_POOL = 60`, `PATTERN_POOL = 20`, `NEW_PER_DAY = 15`, `HOLD_DAYS = 7`, `MASTERED_DAYS = 21`, fuzz ±15% (at least ±1 day) on 2+ days as now.
- Buttons stay Forgot / Hard / Easy; no new visible strings. A card that comes back this round shows `intervalText(0)` ("today", "bugün", …).
- Svenska shows no English (`js/metin.js`, `data/yardim.js`); Tiếng Việt's UI is Swedish. Code, comments and README in Svenska stay English; Tiếng Việt's README is Swedish.
- No import aliases (`import { a as b }`): `tests/imports.test.js` in Svenska and Tiếng Việt can't parse them.
- Shell: one command per Bash call, no `cd`, no `&&`/`;`/pipes; `git -C <repo> …`. Run tests with `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/<repo>/tests/` (or one file).
- Commit messages never contain the words reset, push, clean or "branch -D" (the user's deny rules match them anywhere). End each message with a second `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.

## Review Focus

1. Cards saved before this change (no `ease`, no `step`; a Forgot card at ivl 0 due today) must answer sensibly: ease 2.5, and an ivl-0 card counts as on the last step (Easy → 1 day). Test in Task 1.
2. Leaving Practice mid-learning (Settings via the gear, *More new cards*, reopening the app) must not lose a card being learned: it is due today and comes first in the rebuilt stack. Test in Task 1.
3. Opening Practice while Browse was on the Patterns tab, or with a saved `ui.topic`, must still give the full mix. Tests in Task 2.
4. With the bottom bar hidden on an iPhone, the list must clear the home indicator. Layout test in Task 2.
5. Undo of an answer that was not the card's first (the second Easy that sends it away) restores the step-1 card and gives back no new card. Test in Task 1.

---

### Task 1: Türkçe — Anki-like gaps in `srs.js` and the practice screen

**Files:**
- Modify: `turkish-app/js/srs.js`
- Modify: `turkish-app/tests/srs.test.js`
- Modify: `turkish-app/js/app.js` (`answerCard`, `ensureSession`, the import line)
- Modify: `turkish-app/tests/app.test.js` (practice section)

**Interfaces:**
- Produces (`js/srs.js`), used by Tasks 2, 4, 5:
  - constants `REQUEUE_GAP` (4, exists), `LEARN_GAP` (10), `LEARN_STEPS` (2), `START_EASE` (2.5), `MIN_EASE` (1.3)
  - `isLearning(card) → boolean`: not new and `ivl === 0`
  - `nextInterval(card, grade) → number` days, 0 = comes back this round (the button label; no fuzz)
  - `answer(card, grade, today, rand) → { ivl, due, last, prev, seen, ease, step? }`; `step` present only when `ivl === 0`
  - `againIn(card, grade) → number | null`: cards until the answered card comes back this round, `null` when it leaves
  - `requeue(queue, key, gap = REQUEUE_GAP)`
  - `buildQueue(pools, cardOf, today, newLeft, rand = Math.random, otherOf = () => undefined)`, `pools: Array<[keys: string[], size: number]>`; the old `keys` and `pool` parameters are gone
  - unchanged: `correct`, `status`, `isNew`, `isKnown`, `isMastered`, `newCandidates`, the dose functions, `migrateLearned`, `dayOf`, `fuzz`

The rules `answer` and `nextInterval` implement (step `s`: a new card is on step 0; an ivl-0 card without `step` is on step 1; `ease` missing = 2.5, kept to two decimals, never below 1.3):

| Card | Forgot | Hard | Easy |
|---|---|---|---|
| new, or learning on step `s` | ivl 0, step 0 | ivl 0, step `s` | `s + 1 < 2`: ivl 0, step `s + 1`; else ivl 1, no step |
| review (ivl ≥ 1) | ivl 0, step 1, ease −0.20 | `hard = max(ivl + 1, round(ivl × 1.2))`, ease −0.15 | `max(hard + 1, round(ivl × ease))`, ease kept |

`againIn`: `null` when `nextInterval > 0`; `REQUEUE_GAP` for Forgot on a new or learning card; otherwise `LEARN_GAP`. `stripped()` (the `prev` copy) also keeps `ease` and `step` when present. `buildQueue`: due cards from all lists' keys as now; new cards = each list's `newCandidates(…).slice(0, size)`, concatenated in list order, shuffled together, first `newLeft`.

- [ ] **Step 1: Update `tests/srs.test.js`**

Import list becomes:

```js
import {
  dayOf, fuzz, nextInterval, answer, correct, againIn, isNew, isKnown, isLearning, isMastered, status,
  buildQueue, requeue, unqueue, doseLeft, useDose, addDose, giveBackDose, migrateLearned,
  newCandidates, NEW_POOL, PATTERN_POOL, HOLD_DAYS, REQUEUE_GAP, LEARN_GAP, LEARN_STEPS, START_EASE, MIN_EASE,
} from '../js/srs.js';
```

Replace "a new card: Forgot today, Hard 1 day, Easy 3 days" with:

```js
test('a new card stays today: Forgot and Hard keep it on the first step, Easy moves it to the next', () => {
  const r = fixed(0.5);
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
```

Replace "a card with an interval: Hard ×1.2, Easy ×2.5, …" with:

```js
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
```

Replace "an always-Easy card comes back after about 3, 8, 20 and 50 days" with the same loop run 6 times, titled `'an always-Easy card: twice today, then after about 1, 3, 8, 20 and 50 days'`, expecting `[0, 1, 3, 8, 20, 50]`.

"each answer keeps the state before it, without nesting": expect `b.prev` to deep-equal `{ ivl: 0, due: D, last: 'easy', prev: null, ease: 2.5, step: 1 }`.

"correct replaces the last answer; New can itself be corrected" becomes:

```js
  const r = fixed(0.5);
  const a = answer(undefined, 'easy', D, r); // today, step 1
  const b = answer(a, 'easy', D, r); // 1 day
  const c = answer(b, 'easy', D, r); // 3 days
  assert.equal(correct(c, 'hard', D, r).ivl, 2, 'Hard applied to the 1-day state');
  const n = correct(c, 'new', D, r);
  assert.ok(isNew(n));
  assert.equal(correct(n, 'easy', D, r).ivl, 3, 'Easy after a mistaken New applies to the state before it');
  assert.equal(correct(undefined, 'easy', D, r).step, 1, 'a never-answered card is answered now');
```

"status, known and mastered": add

```js
  const learning = { ivl: 0, due: D, last: 'easy', prev: null, ease: 2.5, step: 1 };
  assert.deepEqual(status(learning, D), { kind: 'due', days: 0 });
  assert.equal(isKnown(learning), false);
  assert.deepEqual([isLearning(undefined), isLearning(learning), isLearning({ ivl: 3, due: D, last: 'easy', prev: null })], [false, true, false]);
```

"nextInterval is the button label: no fuzz" becomes:

```js
  const s1 = { ivl: 0, due: D, last: 'easy', prev: null, ease: 2.5, step: 1 };
  assert.deepEqual(['forgot', 'hard', 'easy'].map((g) => nextInterval(undefined, g)), [0, 0, 0]);
  assert.deepEqual(['forgot', 'hard', 'easy'].map((g) => nextInterval(s1, g)), [0, 0, 1]);
  assert.deepEqual(['hard', 'easy'].map((g) => nextInterval({ ivl: 8, due: D, last: 'easy', prev: null }, g)), [10, 20]);
```

Every `buildQueue(keys, …, pool)` call takes the list as `[[keys, NEW_POOL]]` instead (drop the trailing pool argument). Replace "patterns draw their new cards from the 20 most useful" with:

```js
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
```

If `seeded(7)` happens to draw no pattern, use the next seed that does and say so in the commit message.

"a Forgot card goes back 4 cards later, or last; …" adds:

```js
  const twelve = 'abcdefghijkl'.split('');
  assert.deepEqual(requeue(twelve, 'x', LEARN_GAP), [...twelve.slice(0, 10), 'x', ...twelve.slice(10)]);
```

- [ ] **Step 2: Run the srs tests and see them fail**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/turkish-app/tests/srs.test.js`
Expected: FAIL (missing exports `againIn`, `isLearning`, `LEARN_GAP`, …).

- [ ] **Step 3: Implement the table above in `js/srs.js`**

Update the file's header comment (the card now carries `ease` and, while learning, `step`) and the `buildQueue` comment.

- [ ] **Step 4: Run the srs tests and see them pass**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/turkish-app/tests/srs.test.js`
Expected: PASS.

- [ ] **Step 5: Update the practice tests in `tests/app.test.js`**

Add `const { intervalText } = await import('../js/practiceview.js');` beside the other practice imports.

- "revealing shows three answers; …": replace the `'1 day' && '~3 days'` assertion with
  `assert.equal(html.split(`<span class="grade-ivl">${intervalText(0)}</span>`).length - 1, 3, "a new card's buttons all say today");`
  and `assert.ok(card.due > t);` with `assert.deepEqual([card.due, card.step], [t, 1], 'still today, on the second step');`.
- "after 15 new cards: …": both `answerAll()` results become `30` (message: `'each new card comes twice'`).
- "the title row shows due and new counts": the last expected text becomes `` `1 due · ${fresh - 1} new` `` (message: `'the new card, still being learned, is due today'`).
- "Undo after the last card of a session brings that card back" becomes:

```js
test('Undo after the last card of a session brings that card back', () => {
  const t = today();
  inPractice(
    () => {
      const [a] = newWords('say');
      assert.equal(store.doseLeft('say', t), 1, 'one new card in this session');
      reveal();
      answerWith('easy');
      assert.equal(front(), label(a), 'the only card comes straight back for its second step');
      reveal();
      answerWith('easy');
      const html = $('#list').innerHTML;
      assert.ok(html.includes('Done for today') && html.includes('data-act="undo"'), 'Undo on the done screen');
      act('undo');
      const card = store.card(a.id, 'say');
      assert.deepEqual([card.ivl, card.step], [0, 1], 'as it was: on its second step');
      assert.equal(store.doseLeft('say', t), 0, 'a second answer gives back no new card');
      assert.equal(front(), label(a), 'the card is back');
      assert.ok(!$('#list').innerHTML.includes('data-act="undo"'));
    },
    () => {
      for (let i = 0; i < 14; i++) store.useDose('say', t);
    },
  );
});
```

- Add after "Forgot brings the card back 4 cards later":

```js
test('Easy on a new card brings it back 10 cards later; Easy again sends it away for a day', () =>
  inPractice(() => {
    const t = today();
    const words = newWords('say');
    reveal();
    answerWith('easy');
    const shown = [];
    for (let i = 0; i < 11; i++) {
      shown.push(front());
      reveal();
      answerWith('easy');
    }
    assert.deepEqual(shown, [...words.slice(1, 11), words[0]].map(label));
    const card = store.card(words[0].id, 'say');
    assert.deepEqual([card.ivl, card.due, 'step' in card], [1, t + 1, false]);
  }));

test('a forgotten review card comes back 10 cards later, then leaves for a day with a lower ease', () => {
  const w = newWords('say').at(-1);
  inPractice(
    () => {
      const t = today();
      assert.equal(front(), label(w), 'the due card comes first');
      reveal();
      answerWith('forgot');
      assert.deepEqual([store.card(w.id, 'say').step, store.card(w.id, 'say').ease], [1, 2.3]);
      const shown = [];
      for (let i = 0; i < 11; i++) {
        shown.push(front());
        reveal();
        answerWith('easy');
      }
      assert.equal(shown.indexOf(label(w)), 10);
      assert.deepEqual([store.card(w.id, 'say').ivl, store.card(w.id, 'say').due], [1, t + 1]);
    },
    () => store.setCard(w.id, 'say', { ivl: 8, due: today() - 1, last: 'easy', prev: null }),
  );
});

test('a card still being learned comes back after leaving Practice and returning', () =>
  inPractice(() => {
    const [a, b] = newWords('say');
    reveal();
    answerWith('easy');
    assert.equal(front(), label(b));
    $('#gear').fire('click'); // to Settings and back: a fresh stack
    $('#gear').fire('click');
    assert.equal(front(), label(a), 'due today, so first in the new stack');
    assert.match($('#progress').textContent, /^1 due · /);
  }));
```

- [ ] **Step 6: Run the app tests and see the new ones fail**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/turkish-app/tests/app.test.js`
Expected: FAIL (`buildQueue` takes lists now, and Easy still sends a new card away).

- [ ] **Step 7: Wire it into `js/app.js`**

Import `againIn` from `./srs.js`. In `answerCard`, after removing the card from the front, put it back with `requeue(s.queue, key, gap)` when `againIn(before, grade)` gives a number (this replaces the `grade === 'forgot'` line). In `ensureSession`, call `buildQueue([[selectionKeys(), pool]], …)` (Task 2 replaces this).

- [ ] **Step 8: Run the whole suite**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/turkish-app/tests/`
Expected: PASS, no failures.

- [ ] **Step 9: Commit**

```bash
git -C /c/dev/hobby/turkish-app add js/srs.js tests/srs.test.js js/app.js tests/app.test.js
git -C /c/dev/hobby/turkish-app commit -m "Practice: same-day repeats, 1-day first gap and per-card ease, like AnkiDroid" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Türkçe — one mixed stack in Practice, no chips, no bottom bar

**Files:**
- Modify: `turkish-app/js/app.js` (practice section, `chipRow`, `renderControls`, the `#types` click handler)
- Modify: `turkish-app/js/store.js` (`ui` defaults, `sanitiseUi`)
- Modify: `turkish-app/css/app.css` (tabs section)
- Modify: `turkish-app/data/help.js` (practice topic), `turkish-app/README.md` (Practice bullet)
- Test: `turkish-app/tests/app.test.js`, `tests/store.test.js`, `tests/layout.test.js`, `tests/help.test.js`

**Interfaces:**
- Consumes: `buildQueue(pools, …)`, `againIn` from Task 1.
- Produces (pattern for Tasks 4–5): in `app.js`, `WORD_KEYS = BY_COMMON.map(keyOf)`, `PATTERN_KEYS = PATTERNS.map(keyOf)`, `PRACTICE_KEYS = [...WORD_KEYS, ...PATTERN_KEYS]` replace `selectionKeys()`; the session `sig` is `` `${ui.dir}|${today}` ``; `ensureSession` calls `buildQueue([[WORD_KEYS, NEW_POOL], [PATTERN_KEYS, PATTERN_POOL]], …)`; `practiceCounts`, `doneState` and `offerable` use `PRACTICE_KEYS`. `ui.topic` no longer exists.

- [ ] **Step 1: Update the tests**

`tests/app.test.js`:
- `inPractice` saves and restores only `{ dir }` (no `topic`); fix its comment.
- "Practice shows the most common word's native text and hides the search row": replace the two chip assertions with `assert.equal($('#types').hidden, true, 'no chips');` and `assert.equal($('.tabs').hidden, true, 'no Words / Patterns bar');`; after `inPractice` add `assert.equal($('#types').hidden, false, 'Browse shows its chips again');` and `assert.equal($('.tabs').hidden, false, 'and the bar');`.
- Delete "a topic chip limits practice to that topic".
- "\"M new\" and More count only the new cards that may be offered": the setup becomes

```js
    () => {
      const t = today();
      const answered = { ivl: 3, due: t + 3, last: 'easy', prev: null, seen: t };
      const keys = [...WORDS.map((w) => w.id), ...PATTERNS.map((p) => p.key)];
      store.replaceCards(Object.fromEntries(keys.map((k) => [k, { understand: answered }])));
      ui.dir = 'say';
    },
```

  (the message becomes `'no More: everything was just answered the other way'`).
- "on Patterns, practice starts with the most useful pattern; …" becomes "a pattern card in the mix shows an example on the front, and a variant and the example on the back": no `tabTo`, no group-chip assertion; `const p = PATTERNS[0];` made due by the setup `() => store.setCard(p.key, 'say', { ivl: 3, due: today() - 1, last: 'easy', prev: null })`, and the first assertion is `assert.equal(front(), esc(p.en), 'the due pattern comes first');`. The other assertions stay.
- "on Patterns, a beginner's new cards come at random from the 20 most useful" becomes:

```js
test('new cards mix the 60 most common words and the 20 most useful patterns, at random', () => {
  const words = newWords('say').slice(0, 60).map(label);
  const pats = PATTERNS.filter((p) => isNew(store.card(p.key, 'say'))).slice(0, 20).map((p) => esc(p.en));
  inPractice(
    () => {
      const shown = new Set();
      for (let i = 0; i < 40 && shown.size < 15 && $('#list').innerHTML.includes('data-act="reveal"'); i++) {
        shown.add(front());
        reveal();
        answerWith('easy');
      }
      assert.equal(shown.size, 15);
      assert.ok([...shown].every((s) => words.includes(s) || pats.includes(s)), [...shown].join(' | '));
      assert.ok([...shown].some((s) => pats.includes(s)) && [...shown].some((s) => words.includes(s)), 'both kinds');
    },
    () => {
      let seed = 7; // repeatable "random", set before the stack is built
      Math.random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    },
  );
});

test('Practice is the same mix whichever tab Browse was on', () => {
  tabTo('patterns');
  try {
    inPractice(() => assert.equal(front(), label(newWords('say')[0])));
  } finally {
    tabTo('words');
  }
});
```

`tests/store.test.js`: add `topic: 'drinks'` to the saved `tl.ui` seed; in "saved learned sorts and the status filter are dropped" (rename: "…, the status filter and the practice topic are dropped") expect `store.ui.topic` to be `undefined`.

`tests/layout.test.js`:

```js
test("Practice hides the tab bar, and the list then clears the phone's bottom edge", () => {
  assert.ok(rule(css, '.tabs[hidden]').includes('display: none'), '.tabs sets display, so hidden needs its own rule');
  assert.ok(rule(css, 'body:has(.tabs[hidden]) main').includes('padding-bottom: calc(16px + env(safe-area-inset-bottom))'));
});
```

`tests/help.test.js`:

```js
test('the practice topic says words and patterns come mixed, and a new card comes back the same day', () => {
  const practice = HELP.sections.find((s) => s.id === 'practice');
  const text = practice.blocks.flatMap((b) => b.list || [b.p || b.tip]).join(' ');
  assert.match(text, /Words and patterns come mixed/);
  assert.match(text, /once more today/);
});
```

- [ ] **Step 2: Run the suite and see these fail**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/turkish-app/tests/`
Expected: FAIL in the tests changed above.

- [ ] **Step 3: Implement**

- `app.js`: the keys and session per the Interfaces block; `chipRow` loses its Practice branch (type chips on Words, group chips on Patterns); `renderControls` sets `$('.tabs').hidden = ui.mode === 'practice'` **before** its Settings early return, and `$('#types').hidden = practice` after it; the `#types` click handler drops `[data-topic]`; the practice header comment says "one card at a time from every word and pattern, in the chosen direction" and the `sig` line says "the direction and day".
- `store.js`: no `topic` in the defaults; `sanitiseUi` does `delete ui.topic` (comment: the practice topic is gone).
- `app.css`, in the tabs section, each rule on one line:
  `.tabs[hidden] { display: none; }` and
  `body:has(.tabs[hidden]) main { padding-bottom: calc(16px + env(safe-area-inset-bottom)); }`
- `help.js` practice topic, first two blocks (the list and the tip stay):

```js
        { p: 'Switch to *Practice* at the top. Words and patterns come mixed, one card at a time. Say the answer to yourself, then tap *Show answer*.' },
        { p: 'Tell the app how it went: *Forgot*, *Hard* or *Easy*. Each button shows when the card will come back. A new card comes back once more today, then the next day, and after that the gaps grow.' },
```

- `README.md`, the Practice bullet:
  `  - **Practice** is spaced repetition, like Anki, with words and patterns mixed in one stack. Each direction (EN → TR and TR → EN) has its own schedule. Tap the card to show the answer, then choose **Forgot** (it comes back a few cards later), **Hard** or **Easy**. A new card comes back once more the same day, then after 1 day, then about 3, 8 and 20 days; Hard and Forgot shorten that card's gaps from then on.`

- [ ] **Step 4: Run the whole suite**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/turkish-app/tests/`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git -C /c/dev/hobby/turkish-app add js/app.js js/store.js css/app.css data/help.js README.md tests/app.test.js tests/store.test.js tests/layout.test.js tests/help.test.js
git -C /c/dev/hobby/turkish-app commit -m "Practice: one mixed stack of words and patterns, no chips, no bottom bar" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Türkçe — remove the 20 look-alike words; new cache

**Files:**
- Modify: `turkish-app/data/words.js` (rows at lines 395, 397–403, 412–413, 435, 456, 460, 509, 568, 588, 619, 621, 866, 1119)
- Modify: `turkish-app/data/ranks.js` (their 20 entries)
- Modify: `turkish-app/tests/content.test.js`, `turkish-app/README.md`, `turkish-app/sw.js`, `turkish-app/tests/sw.test.js`

**Interfaces:** none.

- [ ] **Step 1: Write the failing content test** (in `tests/content.test.js`, next to "every word is ranked")

```js
test('no word is spelled the same in Turkish and English', () => {
  const FOLD = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  const fold = (s) => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => FOLD[c]);
  assert.deepEqual(WORDS.filter((w) => fold(w.tr) === fold(w.en)).map((w) => w.id), []);
});
```

- [ ] **Step 2: Run it and see it fail**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/turkish-app/tests/content.test.js`
Expected: FAIL listing exactly these 20 ids: `food:` döner, köfte, lahmacun, börek, simit, baklava, mantı, menemen, sucuk, pide, yoğurt; `drinks:` ayran, rakı; `home:internet`, `town:park`, `shopping:lira`, `travel:metro`, `travel:dolmuş`, `describe:normal`, `hobbies:film`.

- [ ] **Step 3: Remove them**

Delete those 20 rows from `data/words.js` and their 20 entries from `data/ranks.js`. In `content.test.js`, `UNRANKED_OK` keeps only `town:bankamatik`, `town:benzinlik`, `travel:vapur`, `travel:otogar`, and its comment drops "Turkish dishes". Example sentences in `data/patterns.js` and `data/book.js` that mention these words stay.

In `README.md`, "about 940 words" becomes "about 920 words". In `sw.js`, `CACHE` becomes `'turkish-v18'`; in `tests/sw.test.js` "activate deletes only this app's old caches" runs with `['turkish-v16', 'swedish-v7', 'turkish-v17', 'turkish-v18', 'other']` and expects `['turkish-v16', 'turkish-v17']`.

- [ ] **Step 4: Run the whole suite**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/turkish-app/tests/`
Expected: PASS (including "every slot fits at least three words" and "every word is ranked").

- [ ] **Step 5: Commit**

```bash
git -C /c/dev/hobby/turkish-app add data/words.js data/ranks.js tests/content.test.js README.md sw.js tests/sw.test.js
git -C /c/dev/hobby/turkish-app commit -m "Words: drop 20 spelled the same in English (baklava, park, film...); cache turkish-v18" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Svenska — port Tasks 1 and 2

**Files:**
- Replace: `swedish-app/js/srs.js`, `swedish-app/tests/srs.test.js` (copies of Türkçe's)
- Modify: `swedish-app/js/app.js`, `js/store.js`, `js/metin.js`, `css/app.css`, `data/yardim.js`, `README.md`, `sw.js`
- Test: `swedish-app/tests/app.test.js`, `tests/store.test.js`, `tests/layout.test.js`, `tests/yardim.test.js`, `tests/sw.test.js`

**Interfaces:**
- Consumes: Türkçe's `js/srs.js` (Task 1) and the `app.js` pattern from Task 2's Interfaces block. Svenska's practice section is the same code with strings from `T`.

- [ ] **Step 1: Copy the shared files and check they match**

```bash
cp /c/dev/hobby/turkish-app/js/srs.js /c/dev/hobby/swedish-app/js/srs.js
cp /c/dev/hobby/turkish-app/tests/srs.test.js /c/dev/hobby/swedish-app/tests/srs.test.js
diff -q /c/dev/hobby/turkish-app/js/srs.js /c/dev/hobby/swedish-app/js/srs.js
diff -q /c/dev/hobby/turkish-app/tests/srs.test.js /c/dev/hobby/swedish-app/tests/srs.test.js
```

(one command per Bash call). Expected: both `diff -q` print nothing.

- [ ] **Step 2: Make the same test changes as Task 1 Step 5 and Task 2 Step 1**

In `tests/app.test.js` the tests have the same names. Use the Svenska strings the file already uses for done text, progress text and labels (`T…`), and `intervalText(0)` from `../js/practiceview.js` for the button text. In `tests/store.test.js`, the same `topic` seed and assertion (keys are `sv.`). Add the same layout test. In `tests/yardim.test.js` add:

```js
test('the practice topic says words and patterns come mixed, and a new card comes back the same day', () => {
  const practice = YARDIM.sections.find((s) => s.id === 'practice');
  const text = practice.blocks.flatMap((b) => b.list || [b.p || b.tip]).join(' ');
  assert.match(text, /karışık/);
  assert.match(text, /aynı gün bir kez daha/);
});
```

In `tests/sw.test.js`, "activate" runs with `['swedish-v6', 'turkish-v17', 'swedish-v7', 'swedish-v8']` and expects `['swedish-v6', 'swedish-v7']`.

- [ ] **Step 3: Run the suite and see the changed tests fail**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/swedish-app/tests/`
Expected: FAIL in the changed tests (and app tests that call the old `buildQueue`).

- [ ] **Step 4: Port the code**

- `app.js`: the Task 1 Step 7 and Task 2 Step 3 changes, in the same functions.
- `store.js`: the same `topic` removal.
- `metin.js`: remove `topic: 'Konu'` from `aria` (nothing uses it now).
- `app.css`: the same two rules.
- `sw.js`: `CACHE = 'swedish-v8'`.
- `yardim.js` practice topic, first two blocks:

```js
        { p: 'Üstten *Çalış*\'a geç. Kelime ve kalıp kartları karışık olarak tek tek gelir. Cevabı içinden söyle, sonra *Cevabı göster*\'e dokun.' },
        { p: 'Nasıl gittiğini söyle: *Bilemedim*, *Zor* ya da *Kolay*. Her düğme kartın ne zaman geri geleceğini gösterir. Yeni bir kart aynı gün bir kez daha gelir, sonra ertesi gün; ondan sonra aralar giderek uzar.' },
```

- `README.md`, the Practice bullet:
  `  - **Practice** is spaced repetition, like Anki, with words and patterns mixed in one stack. Each direction (TR → SV and SV → TR) has its own schedule. Tap the card to show the answer, then choose **Bilemedim** (forgot; it comes back a few cards later), **Zor** (hard) or **Kolay** (easy). A new card comes back once more the same day, then after 1 day, then about 3, 8 and 20 days; Zor and Bilemedim shorten that card's gaps from then on.`

- [ ] **Step 5: Run the whole suite**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/swedish-app/tests/`
Expected: PASS (including the no-English and imports tests).

- [ ] **Step 6: Commit**

```bash
git -C /c/dev/hobby/swedish-app add js/srs.js tests/srs.test.js js/app.js js/store.js js/metin.js css/app.css data/yardim.js README.md sw.js tests/app.test.js tests/store.test.js tests/layout.test.js tests/yardim.test.js tests/sw.test.js
git -C /c/dev/hobby/swedish-app commit -m "Practice: one mixed stack, Anki-like gaps; cache swedish-v8" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Tiếng Việt — port Tasks 1 and 2

**Files:**
- Replace: `vietnamese-app/js/srs.js`, `vietnamese-app/tests/srs.test.js` (copies of Türkçe's)
- Modify: `vietnamese-app/js/app.js`, `js/store.js`, `js/metin.js`, `css/app.css`, `data/hjalp.js`, `README.md`, `sw.js`
- Test: `vietnamese-app/tests/app.test.js`, `tests/store.test.js`, `tests/layout.test.js`, `tests/hjalp.test.js`, `tests/sw.test.js`

**Interfaces:** as Task 4.

- [ ] **Step 1: Copy `js/srs.js` and `tests/srs.test.js` from Türkçe and check with `diff -q`** (as Task 4 Step 1, with `vietnamese-app`). Expected: no output.

- [ ] **Step 2: Make the same test changes as Task 4 Step 2**

Use the Swedish `T` strings and `intervalText(0)`. In `tests/hjalp.test.js`, add to "practice names both directions, …":

```js
  assert.match(text, /blandade/);
  assert.match(text, /en gång till samma dag/);
```

In `tests/sw.test.js`, "activate" runs with `['vietnamese-v0', 'swedish-v7', 'turkish-v17', 'vietnamese-v1', 'vietnamese-v2']` and expects `['vietnamese-v0', 'vietnamese-v1']`.

- [ ] **Step 3: Run the suite and see the changed tests fail**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/vietnamese-app/tests/`
Expected: FAIL in the changed tests.

- [ ] **Step 4: Port the code**

As Task 4 Step 4, with: `metin.js` loses `topic: 'Ämne'`; `sw.js` `CACHE = 'vietnamese-v2'`; `hjalp.js` practice topic, first two blocks:

```js
        { p: 'Välj *Öva* överst. Ord och mönster kommer blandade, ett kort i taget: säg svaret för dig själv och tryck sedan på *Visa svaret*.' },
        { p: 'Säg hur det gick: *Glömde*, *Svårt* eller *Lätt*. Varje knapp visar när kortet kommer tillbaka. Ett nytt kort kommer tillbaka en gång till samma dag och sedan dagen efter; därefter blir det allt längre mellan gångerna.' },
```

`README.md`, the Öva bullet:
`- **Öva**: repetition med glömskekurva, som Anki, med ord och mönster blandade i en hög. Båda riktningarna har egen takt: SV → VI (säga) och VI → SV (förstå). Ett nytt kort kommer en gång till samma dag, sedan efter 1 dag och sedan efter ungefär 3, 8 och 20 dagar; *Svårt* och *Glömde* gör det kortets uppehåll kortare från och med då.`

- [ ] **Step 5: Run the whole suite**

Run: `"/c/Program Files/nodejs/node.exe" --test C:/dev/hobby/vietnamese-app/tests/`
Expected: PASS (including the help-label, UI-language and imports tests).

- [ ] **Step 6: Commit**

```bash
git -C /c/dev/hobby/vietnamese-app add js/srs.js tests/srs.test.js js/app.js js/store.js js/metin.js css/app.css data/hjalp.js README.md sw.js tests/app.test.js tests/store.test.js tests/layout.test.js tests/hjalp.test.js tests/sw.test.js
git -C /c/dev/hobby/vietnamese-app commit -m "Practice: one mixed stack, Anki-like gaps; cache vietnamese-v2" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

After Task 5: a whole-branch review in each repo, then merge `mixed-practice` into `main` locally in each; the user pushes.
