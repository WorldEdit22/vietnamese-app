# Mixed practice and Anki-like gaps — design (short)

Date: 2026-12-06. All three apps (Türkçe, Svenska, Tiếng Việt), the same change; `js/srs.js` stays
byte-identical. The word removal is Türkçe only. Approved in conversation.

## Why

- Practice should be clean: open it and go. Today it follows the bottom tab (word cards or pattern cards)
  and shows topic or group chips. The user wants one stack that mixes words and patterns, with no filters.
- Cards stay away much longer than in AnkiDroid. Reviews already grow like Anki's "Good", but a new card is
  seen once and then leaves for 3 days, so every card runs one step ahead of Anki (3 → 8 → 20 days instead
  of a same-day repeat, then 1 → 3 → 8 → 20).
- Some Türkçe words are the same in English (baklava → baklava). Those cards teach nothing.

## Design

### One mixed stack in Practice

- Practice draws from **all words and all patterns** together, in the chosen direction. No chips in Practice,
  and the bottom bar (Words / Patterns) is hidden there, since it would do nothing. The direction button stays.
- **Browse is unchanged:** tabs, search, sort, word-type and pattern-group chips.
- Due cards first, oldest first; those answered in the other direction today go last (as now). Then new cards.
- **New cards:** drawn at random from the 60 most common unseen words and the 20 most useful unseen patterns,
  taken together, so about 1 in 4 new cards is a pattern while patterns last. The one-week hold-back from the
  other direction stays. Still 15 new cards per direction per day, and *More new cards* adds 15.
- The title row's "N due · M new" counts the whole stack.
- The saved topic choice (`ui.topic`) is dropped. The app still opens in Practice.

### Gaps like AnkiDroid (three buttons kept: Forgot / Hard / Easy)

Short waits are counted in cards, not minutes. Easy plays the part of Anki's "Good".

- **Learning (new cards, and cards forgotten after being learned):** a card is learned in two steps on the
  same day.
  - *Forgot:* back to the first step, **4 cards** on (about a minute, like Anki's 1 min).
  - *Hard:* stays on its step, **10 cards** on.
  - *Easy:* next step, **10 cards** on; Easy on the last step sends it away for **1 day**.
  - A new card starts on the first step, so Easy, Easy shows it twice today and then after 1 day.
- **Reviews (cards with a gap of a day or more):**
  - *Forgot:* the card is relearned, starting on the last step (back **10 cards** on, like Anki's 10 min),
    then 1 day.
  - *Hard:* gap × 1.2 (at least one day more).
  - *Easy:* gap × the card's ease (at least one day more than Hard would give).
- **Ease** is per card: it starts at 2.5, drops by 0.15 on Hard and 0.20 on Forgot (for review cards), and
  never goes below 1.3. With Easy every time: 1 → 3 → 8 → 20 → 50 days, as in Anki.
- Gaps of 2 days or more keep the ±15% fuzz (at least ±1 day).
- A card that comes back this round shows "today" on its button; others show days, as now.
- If fewer cards are left than the wait, it comes at the end. A card still being learned is due today, so
  it comes back if Practice is left and opened again.
- Undo, *Mastered* (21 days or more) and the detail window's New / Forgot / Hard / Easy work as now, with
  these rules. A card still being learned today counts as neither known nor mastered.
- Cards already waiting keep their dates; the new gaps apply from their next answer. Old cards get ease 2.5.

### Fewer look-alike words (Türkçe only)

Remove the 20 words spelled the same in both languages:

- Food and drink, and dolmuş: döner, köfte, lahmacun, börek, simit, baklava, mantı, menemen, sucuk, pide,
  yoğurt, ayran, rakı, dolmuş.
- Everyday words: internet, park, lira, metro, normal, film.

Close cousins with a different spelling (doktor, otel, kebap, üniversite, …) stay: the Turkish spelling is
worth learning. Their ranks and the content test's unranked list are tidied. Example sentences in patterns and
the book that mention these words stay. Saved cards for removed words stay in storage and never come up.

### Also

- The Practice and Browse help topics are updated in each app's language.
- Each app's cache version is bumped.

## Approaches

- **Gaps:** *chosen:* keep three buttons and copy Anki's start (same-day repeats, then 1 day) plus per-card
  ease. *Not chosen:* four buttons (Again / Hard / Good / Easy) with Anki's numbers: closest to AnkiDroid,
  but one more button on every card, new button names in three languages, and the family already knows three.
- **Short waits:** *chosen:* counted in cards. *Not chosen:* minutes; the last forgotten card of a round would
  leave nothing to do but wait, and Anki itself shows such a card early when nothing else is left.
- **Mix:** *chosen:* both pools drawn together, so the share of patterns tapers as they run out. *Not chosen:*
  a fixed number of patterns a day, which keeps offering patterns at the same pace even when few remain.
- **Words:** *chosen:* remove exact matches, keep different spellings. *Not chosen:* only the dishes.

## Calls made (check these)

- Ease never goes up, as in Anki when Easy (above Good) is never pressed. A card pressed Hard many times grows
  slowly from then on (×1.3 at the floor).
- Hard on a learning card repeats its step rather than finishing it, as in Anki.
- Relearning a forgotten review card starts on the last step, so one Easy sends it away for a day.

## Left to the builder

Names, how `buildQueue` takes the two pools, how the wait in cards is returned to the app, and test seeds.
