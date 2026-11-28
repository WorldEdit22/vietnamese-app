# Tiếng Việt Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A new PWA, *Tiếng Việt*, that teaches Southern Vietnamese to a Swedish speaker, explained in Swedish, working like the Svenska app and installable on Android.

**Architecture:** A copy of `c:\dev\hobby\swedish-app` in its own repo, changed in place. The target language becomes Vietnamese (field `vi`, a small classifier module `js/viet.js`); the meanings become Swedish (field `sv`, built by the existing `js/svenska.js`). The Turkish suffix engine and the pronunciation hints go. Then the content: words, patterns, alphabet, grammar book, help, and a review spreadsheet for the girlfriend.

**Tech Stack:** Plain HTML/CSS/ES modules, no build; tests with `node --test`. Node is not on PATH:
`"/c/Program Files/nodejs/node.exe" --test --test-reporter=dot /c/dev/hobby/vietnamese-app/tests/` (one file: pass its path).

**Spec:** `docs/superpowers/specs/2026-11-28-vietnamese-app-design.md` (approved 2026-11-28).

## Global Constraints

- Repo `c:\dev\hobby\vietnamese-app`, its own git, all work on branch `initial-app` (never commit to `main`; it is created at the end by the local merge). Use `git -C <repo>`; never `cd`. One command per Bash call: no pipes, `;`, `&&`, `$(...)`. Commit messages must not contain the words reset, push or clean. Never push.
- Field names: the Vietnamese is `vi`, the Swedish meaning is `sv`, everywhere (words, patterns, variants; pairs are `[vi, sv]`).
- Storage keys start with `vi.`; backups are marked `APP = 'vietnamese'`; the cache is `vietnamese-v1` for the whole branch, and the service worker deletes only caches starting with `vietnamese-`. Every file in `js/` and `data/` is in `sw.js` ASSETS (the sw test checks it), so add and remove entries as files change.
- Visible languages: Swedish interface, Vietnamese content. No English and no Turkish anywhere a person can see.
- Southern Vietnamese as spoken in Vietnam today. Talking to an older relative is the default: he says `con`, addresses `cô chú` (one: `cô` / `chú`), answers `dạ`, ends polite sentences with `ạ`. These words come from `data/address.js` only.
- App name `Tiếng Việt`; book title `Grammatik`, help title `Hjälp`, Next label `Nästa`; practice directions `SV → VI` (say) and `VI → SV` (understand).
- Book pages: 120–250 words, 2–5 examples `[vi, sv]`, one `tip`, tables at most 4 columns, every section has a `chapter`. Chapters, in order: `Ljud och bokstäver`, `Meningen`, `Tilltal`, `Substantiv och beskrivningar`, `Frågor och nej`, `Verb och tid`, `Längre meningar`.
- Sizes at the end: at least 950 words, at least 75 patterns, 38–45 book pages.
- The Swedish engine `js/svenska.js` and the scheduler `js/srs.js` stay as they are.

## Review Focus

1. A sentence that addresses an elder with `tôi`, `bạn`, `tao` or `mày` (while *bạn gái* about his girlfriend is fine), or a Northern-only word, in any content — pinned by the address and Northern-word tests in Task 3, which every later content task must pass. The tests only see listed words, so the reviewers still read for the rest.
2. Android back: back must close the topmost window (also a window opened on top of another), and closing a window with ✕, the backdrop or Esc must not leave a stale history entry that makes the next back do nothing — pinned in Task 5.
3. Turkish left behind from the copy (strings, `ı ş ğ`, `tr-TR`, a `tr` field, Turkish-only code paths) — pinned by the leftover test in Task 2, widened in Task 15.
4. Search with Vietnamese marks: `ca phe` → *cà phê*, `DAU` → *đâu*, a capital `Đ`, tone marks on capitals; Swedish `å ä ö` found with or without the marks — pinned in Task 4.
5. A phone with no Vietnamese voice: the speaker must say so, never read Vietnamese with a Swedish voice — pinned in Task 4.

---

### Task 1: The new repo, copied from Svenska, with its own identity

**Files:** create the repo from a copy of `c:\dev\hobby\swedish-app` *without* `.git`, `.superpowers`, `docs`, `proofread.txt`; keep this repo's `docs/superpowers/` (spec and plan). Modify `js/store.js`, `sw.js`, `manifest.webmanifest`, `index.html`, `tools/make-icons.mjs`, `icons/*`, `README.md`. Test: `tests/sw.test.js`, `tests/store.test.js`, `tests/turkce.test.js` (identity lines only).

**Interfaces:** Produces the repo on branch `initial-app`, the storage prefix `vi.`, `APP = 'vietnamese'`, cache `vietnamese-v1`.

- [ ] **Step 1:** `git init` the folder, check out branch `initial-app`, copy the files, run the suite (expect the Svenska suite to pass unchanged, 307), commit `chore: start from a copy of the Svenska app` (with the spec and plan).
- [ ] **Step 2: Tests first:** sw activate with keys `['vietnamese-v0', 'swedish-v7', 'turkish-v17', 'vietnamese-v1']` deletes only `['vietnamese-v0']`; every storage key starts with `vi.`; the manifest has `short_name: 'Tiếng Việt'`, `lang: 'sv'`, and an icon with `purpose: 'maskable'`; `index.html` has `<html lang="sv">` and title `Tiếng Việt`. Run: they fail.
- [ ] **Step 3:** Change the identity: KEYS prefix and APP in `store.js`; `CACHE` and the activate filter in `sw.js`; manifest name, short name, description (Swedish), `lang`, colours, a maskable 512 icon; `index.html` lang, title, app-title meta, theme colour; a new icon from `tools/make-icons.mjs` (a new accent colour, no national symbols); README rewritten in Swedish for this app.
- [ ] **Step 4:** Run the suite: all pass. Commit `feat: Tiếng Việt identity: storage, cache, manifest, icon`.

### Task 2: The interface in Swedish

**Files:** `js/metin.js` (every string to Swedish, same keys), `index.html` (visible text), `js/scanview.js` (`sv-SE` dates), `js/guideview.js` (aria from `T`), the views that hold literal text if any. Tests: replace `tests/turkce.test.js` with `tests/ui-language.test.js`; update the literal strings in `tests/app.test.js`, `tests/practiceview.test.js`, `tests/scanview.test.js`, `tests/translateview.test.js`, `tests/guideview.test.js`.

**Interfaces:** Produces `T` in Swedish; `tests/turkish.js` exporting `turkishWords(text)` (words with a Turkish-only letter `ı İ ş Ş ğ Ğ`, plus a small list of common Turkish words such as `ve, bir, için, değil, yok, var, gibi, çok`), used by later content tests next to `englishWords`.

- [ ] **Step 1: Tests first:** `ui-language.test.js`: every string in `T`, the visible text of `index.html` and the manifest's name / short name / description have no English (`englishWords`) and no Turkish (`turkishWords`); `index.html` is `lang="sv"`; `T.practice.dirs` is `{ say: 'SV → VI', understand: 'VI → SV' }`; `T.book.title` `Grammatik`, `T.book.next` `Nästa`, `T.help.title` `Hjälp`. Also a test that `turkishWords('Her gün kahve içerim')` finds `gün, içerim` and `turkishWords('Jag dricker kaffe. Tôi uống cà phê.')` finds nothing. Run: fail.
- [ ] **Step 2:** Translate `T` to natural, short Swedish, written for a beginner (`du`). The translator language names become `{ vi: 'Vietnamesiska', sv: 'Svenska' }` (the code still uses `tr` until Task 4 — the key moves there). Settings texts about voices name Vietnamese and give the Android path (Inställningar → Google Text-till-tal → installera vietnamesiska) and the iPhone path. Remove the strings for pronunciation hints and the alphabet "long sound" note (their code goes in Task 3). Dates use `sv-SE`.
- [ ] **Step 3:** Update the app/view tests that assert literal Turkish text to the new Swedish strings (prefer reading them from `T`).
- [ ] **Step 4:** Run the suite: all pass. Commit `feat: the interface in Swedish`.

### Task 3: The Vietnamese core and a small seed of content

**Files:** create `js/viet.js`, `data/address.js`; rewrite `data/words.js`, `data/patterns.js` (new shape, seed content), `js/combine.js`, `js/examples.js`, the `vi`/`sv` field use in `js/app.js`, `js/practiceview.js`, `js/ai.js` (field names only), `tools/sample.mjs`. Delete `js/grammar.js`, `js/uttal.js`, `data/ranks.js`, `tools/rank-words.mjs`, the hints setting and its code paths, `tests/grammar.test.js`, `tests/uttal.test.js`. Tests: `tests/viet.test.js`, rewrite `tests/content.test.js`, `tests/combine.test.js`, `tests/examples.test.js`, update `tests/app.test.js`.

**Interfaces:**
- Produces `data/address.js`: `export const ADDRESS = { me: 'con', you: 'cô chú', youF: 'cô', youM: 'chú', youSv: 'ni' }`. Data files build sentences with template literals from it (`${A.me} chào ${A.you} ạ`), so changing it changes every sentence.
- Produces `js/viet.js`: `viForm(word, form) → string` with form `''` (as written), `'cl'` (`${cl} ${vi}`, or `vi` without a classifier), `'mot'` (`một ${cl} ${vi}`, or `vi` for a mass noun `m`); `capVi(s)` (capital first letter, marks kept).
- Produces the word row `[vi, sv, opts]` and the word object `{ id: `${cat}:${vi}`, vi, sv, type, cat, p, kind, cl?, m?, g?, vg? | vf?, gloss?, note?, north?, ex?: [vi, sv], nc? }`. `p` is required: 1 essential, 2 useful, 3 later; the "most common" order is `p`, then file order. Swedish grammar fields (`g`, `vg`, `vf`…) are those `svenska.js` documents, for the meaning. `en()` / `ett()` helpers as in Svenska.
- Produces `CATEGORIES` (id: label, icon), in this order: `phrases` Fraser 💬, `family` Familj och tilltal 👪, `people` Människor 🧑, `basics` Småord 🔤, `actions` Vardagliga verb 🏃, `describe` Beskrivande ord 🎨, `food` Mat 🍜, `drinks` Dryck 🥤, `meal` Vid bordet 🥢, `home` Hemma 🏠, `occasions` Högtider och fester 🧧, `body` Kropp och hälsa 🩺, `feelings` Känslor 💛, `time` Tid och dagar 🕒, `numbers` Siffror 🔢, `weather` Väder 🌦️, `travel` Att ta sig fram 🛵, `market` Marknad och pengar 🛒, `countryside` På landet 🌾, `sweden` Sverige och jag ❄️, `work` Arbete och skola 💼. `TYPES` with Swedish labels.
- Produces the pattern `{ id, vi, sv, slot, group, variants: [{ vi, sv, to?, note?, ex: [[vi, sv]], t: [[vi, sv]], slot? }] }`; `to` is `'elder'` (default), `'grand'` (ông bà), `'peer'`, `'partner'`, `'child'`. `GROUPS = { family: 'Familjen', everyday: 'Vardag', time: 'Verb och tid', questions: 'Frågor', connectors: 'Bindeord' }`.
- Produces `fill(tpl, word) → { vi, sv, viParts, svParts }`: the Vietnamese side takes `{w}`, `{w:cl}`, `{w:mot}` (highlighted); the Swedish side keeps Svenska's syntax (`{w}`, `{w:FORM}`, `{art}`, …, via `svForm` / `svAgree`). `fits(slot, word)` unchanged.
- Produces in `tests/content.test.js`: `NORTH_ONLY = ['cốc', 'thìa', 'bát', 'lợn', 'ngô', 'dứa', 'bố', 'vâng', 'gầy', 'mũ', 'chăn', 'ô tô', 'hoa quả']` and `ELDER_FORBIDDEN = ['tôi', 'bạn', 'tao', 'mày']`, matched by whole syllables (split on spaces and punctuation; a multi-syllable entry matches as a sequence). `bạn` as a noun is fine: the sequences in `BAN_NOUNS = ['bạn gái', 'bạn trai', 'bạn bè', 'bạn thân', 'người bạn']` are skipped before the check. Later content tasks extend `NORTH_ONLY` and `BAN_NOUNS` when they meet another case, and say so in their report.

- [ ] **Step 1: Tests first.**
  - `viet.test.js`: `viForm({ vi: 'chó', cl: 'con' }, 'cl')` → `con chó`; `'mot'` → `một con chó`; a mass noun `{ vi: 'nước', m: 1 }` → `nước` for both; `capVi('đi chợ')` → `Đi chợ`.
  - `combine.test.js`: a template `['${A.me} muốn ăn {w:mot}.', 'Jag vill äta {w:en}.']` with the word *trái xoài* (`cl: 'trái'`, sv `mango`, `g: 'en'`) gives `Con muốn ăn một trái xoài.` / `Jag vill äta en mango.`, with the word parts highlighted.
  - `content.test.js`: ids unique; every word has `vi`, `sv`, a known type and category, `p` in 1–3; nouns that go into sentences have `g` (en/ett) unless `prop` or `m`; verbs have `vg` or `vf`; Vietnamese strings use only Vietnamese letters and punctuation; no `NORTH_ONLY` syllables in any Vietnamese string outside `north` and notes; no `ELDER_FORBIDDEN` syllable in any `vi` of a variant whose `to` is `'elder'` or `'grand'`, nor in its examples and templates; the source of `data/words.js` and `data/patterns.js` never spells out `cô chú` (it uses `ADDRESS`); every template fills without `undefined` for every word that fits it; no English or Turkish in the Swedish strings.
  - App tests: the existing behaviours (Browse, Practice, the word window, examples, search) keep their tests, now with seed words.
  Run: fail.
- [ ] **Step 2:** Write the modules and the seed: about 40 words across at least 8 categories (including `family`, `phrases`, `food`, `meal`) and 6 patterns, the first being greeting elders (`${A.me} chào ${A.you} ạ`), *Ăn cơm chưa?*, wanting, liking, *Có … không?* and *Con không hiểu*. Real, natural Southern Vietnamese; Swedish meanings that `svenska.js` inflects correctly.
- [ ] **Step 3:** Switch the app to the new shape: labels and fronts use `vi` / `sv`; the word window shows the classifier phrase (`con chó`) where Svenska showed Swedish forms; sorting `vi` uses `localeCompare(…, 'vi')`; remove the hints setting, `hints()` and `hintFor` paths, `RANKS`.
- [ ] **Step 4:** Run the suite: all pass. Commit `feat: Vietnamese core: viet.js, address forms, new word and pattern shape, seed content`.

### Task 4: Speech, translator, search, AI and scans for Vietnamese

**Files:** `js/app.js` (speech), `js/translate.js`, `js/translateview.js`, `js/html.js` (`fold`), `js/ai.js` (prompts), `js/metin.js` (new strings). Tests: `tests/translate.test.js`, `tests/translateview.test.js`, `tests/html.test.js`, `tests/ai.test.js`, `tests/app.test.js`.

**Interfaces:** Consumes Task 3's word shape and `ADDRESS`. Produces `fold(s)` (lower case, combining marks removed after NFD, `đ`/`Đ` → `d`; used on both `vi` and `sv`); translator languages `'vi'` / `'sv'` with `other(lang)`; `T.translator.standard` (the one-line note); `T.noVoice` text.

- [ ] **Step 1: Tests first:** `fold('Cà Phê')` → `ca phe`; `fold('ĐÂU')` → `dau`; `fold('Ổ bánh mì')` → `o banh mi`; `fold('Får')` → `far`; search `ca phe` finds the word *cà phê*; the translator URL uses `sl=sv&tl=vi` and the swap gives `sl=vi&tl=sv`; every translation result shows `T.translator.standard`; with no `vi` voice in `speechSynthesis.getVoices()`, tapping a speaker does not call `speak` and shows `T.noVoice`, while a `vi-VN` voice is used when present (`u.lang === 'vi-VN'`); `patternPrompt` and `wordPrompt` ask for Southern Vietnamese, Swedish meanings, and `ADDRESS.me` / `ADDRESS.you` for elders; `readPage` / `explainSentence` prompts read Vietnamese and explain in Swedish. Run: fail.
- [ ] **Step 2:** Implement: voice lookup by `vi`, `u.lang = 'vi-VN'`, the no-voice toast (the iPhone silent-mode toast stays for Apple devices); translator `sv ↔ vi` plus the note line; `fold`; the four prompts (in Swedish where they address the model about meanings; ask for Southern words and present-day usage; examples to elders use `ADDRESS`).
- [ ] **Step 3:** Run the suite: all pass. Commit `feat: Vietnamese speech, translator, search and AI prompts`.

### Task 5: The Android back button

**Files:** `js/app.js` (one helper used by every window: the word/pattern sheet, book, help, translator, scans), `js/metin.js` if text is needed. Test: `tests/app.test.js` (a stubbed `history` with `pushState`, `back` and a `popstate` dispatch).

**Interfaces:** Produces `openWindow(dialog)` / `closeWindow(dialog)` (or equivalent) that every window uses; history state `{ win: <dialog id> }`.

- [ ] **Step 1: Tests first:** opening the word window pushes one history entry; a `popstate` closes it; the book opened from a word window gives two entries, and back closes the book first, then the word window; closing with ✕ (and with the backdrop and Esc) consumes its own history entry, so the next back closes the next window (or leaves the app when none is open) instead of doing nothing; reopening after a close works. Run: fail.
- [ ] **Step 2:** Implement with `history.pushState` on open, a single `popstate` listener closing the topmost open window, and `history.back()` on a non-back close only when that window's entry is the current one (a flag prevents the popstate handler from acting on it twice).
- [ ] **Step 3:** Run the suite: all pass. Commit `feat: the phone's back button closes the open window`.

### Task 6: Letters and tones

**Files:** `data/alfabe.js` → `data/alfabet.js` (`LETTERS`, `COMBOS`, `TONES`), `js/alfabeview.js`, `js/app.js` import, `sw.js`. Test: `tests/alfabe.test.js` → `tests/alfabet.test.js`.

**Interfaces:** Produces `LETTERS` (the 29 letters `a ă â b c d đ e ê g h i k l m n o ô ơ p q r s t u ư v x y`, each with a Swedish sound description for the South and an example word), `COMBOS` (ch, gi, kh, ng / ngh, nh, ph, qu, th, tr, and final -n / -ng, -t / -c), `TONES` (the six marks with their names *ngang, huyền, sắc, hỏi, ngã, nặng*, a Swedish description, an example, and the note that hỏi and ngã sound alike in the South). `alfabetBodyHtml(letters, combos, tones)` with speaker buttons.

- [ ] **Step 1: Tests first:** exactly 29 letters in that order; every letter, combo and tone has a description, an example and a speaker; six tones with those names; no English or Turkish; Vietnamese only in the examples. Run: fail.
- [ ] **Step 2:** Write the data (Southern sounds: *d / gi / v* like Swedish *j*, *r* often like *r* or *g*-ish, final consonants merge) and the view.
- [ ] **Step 3:** Run the suite: all pass. Commit `feat: letters and tones`.

### Tasks 7–10: The words (about 950–1,000 in four batches)

The same steps for each:
1. **Tests first:** add a minimum count per category for this batch in `tests/content.test.js` (and the running total), run: fail.
2. **Write** the words for the batch's categories, Southern present-day usage, most useful first, each with `p`, Swedish meaning and its Swedish grammar fields, `cl` for countable nouns, `kind` so patterns can use them, a Swedish `note` where a learner needs it, `north` where the North says something else.
3. **Run** the content and app tests: pass (including the address, Northern-word, letter and no-English/Turkish checks).
4. **Accuracy pass:** re-read every word as a Southern native speaker and a Swedish native speaker would; list doubtful ones in the report.
5. **Run the suite; commit** `feat(words): <categories>`.

- **Task 7:** `phrases`, `family`, `people`, `basics`, `actions` — at least 250 words in total for the batch, with `family` covering *ông, bà, ba, má, cô, chú, dì, cậu, bác, anh, chị, em, con, cháu*, in-law words and the birth-order names (*Hai, Ba, Tư, Năm*…).
- **Task 8:** `food`, `drinks`, `meal`, `home`, `occasions` — at least 240 (Southern dishes and fruit, *Tết*, *đám giỗ*, weddings, gifts, staying over).
- **Task 9:** `describe`, `body`, `feelings`, `time`, `numbers`, `weather` — at least 230 (heat, rain, the rainy season, mosquitoes, an upset stomach; days, months, clock words; numbers with Southern forms).
- **Task 10:** `travel`, `market`, `countryside`, `sweden`, `work` — at least 230 (*xe máy, xe ôm*, Grab, buses; *đồng*, prices, haggling; *quê*, the river, the fields; his job, snow, winter, his family). After this task the total is at least 950.

### Tasks 11–12: The patterns (about 80)

Same steps as the word tasks (tests first with a minimum count per group, write, run, accuracy pass, commit `feat(patterns): <groups>`). Each pattern has 2–4 variants where natural, fixed examples and templates over the words; variants that talk to someone other than an elder set `to`.

- **Task 11:** `family` and `everyday` — at least 40, starting with the spec's visit list (greeting relatives and grandparents, *Ăn cơm chưa?*, inviting the elders to eat first, *Cô chú khỏe không ạ?*, thanking, *Ngon quá!*, *Con không hiểu*, *Nói chậm chậm được không ạ?*, about himself and Sweden, wanting, liking, *Có … không?*, *Bao nhiêu tiền?*).
- **Task 12:** `time`, `questions`, `connectors` — at least 35 (*đã / đang / sẽ*, *rồi / chưa*, *muốn, phải, nên, có thể, được*, question words, *vì … nên*, *nếu … thì*, *khi*). After this task the total is at least 75; the order of `PATTERNS` is most useful first.

### Tasks 13–14: The grammar book

**Files:** `data/kitap.js` → `data/bok.js` (`BOK`), `js/app.js`, `sw.js`. Test: `tests/kitap.test.js` → `tests/bok.test.js` (the Svenska content tests: `IDS`, `CHAPTERS`, page rules, `COVERAGE` terms, no English or Turkish in the Swedish text, Vietnamese letters only in examples, every cross-reference names an existing title).

Same steps as the content tasks (tests first with the `IDS` and `COVERAGE` for the batch; write; run; accuracy pass; commit `feat(book): <chapters>`). Pages follow the spec's chapter topics; the first page is the alphabet (`{ alphabet: true }`).

- **Task 13:** chapters 1–4 (`Ljud och bokstäver`, `Meningen`, `Tilltal`, `Substantiv och beskrivningar`), about 22 pages. `COVERAGE` must include at least: tones `['hỏi', 'ngã']`, address `['con', 'cô', 'chú', 'dạ', 'ạ']`, birth order `['Hai', 'Tư']`, classifiers `['con', 'cái', 'trái']`.
- **Task 14:** chapters 5–7 (`Frågor och nej`, `Verb och tid`, `Längre meningar`), about 20 pages, so the book has 38–45. `COVERAGE` must include at least `['chưa', 'không']`, `['đã', 'đang', 'sẽ']`, `['nha']`, `['nếu', 'thì']`.

### Task 15: Help, the review spreadsheet, and the leftover sweep

**Files:** `data/yardim.js` → `data/hjalp.js` (`HJALP`), `js/app.js`, `sw.js`, `tools/review.mjs`, `tools/sample.mjs`, `README.md`. Tests: `tests/yardim.test.js` → `tests/hjalp.test.js`, `tests/review.test.js`, `tests/leftovers.test.js`.

**Interfaces:** Produces `tools/review.mjs` exporting `reviewRows({ words, patterns, book }) → string[][]` and, when run, writing `granskning.csv` (UTF-8 with BOM, `;` separator so Swedish Excel opens it; Google Sheets too) with the columns `Typ; Var; Vietnamesiska; Svenska; Anteckning; Rättelse`.

- [ ] **Step 1: Tests first:**
  - `hjalp.test.js`: the Svenska help ids plus `phone` ("Din telefon"), each topic 2–6 lines; `phone` covers installing from Chrome, the back button and the Northern voice; `translate` mentions the standard *tôi / bạn*; no English or Turkish.
  - `review.test.js`: every word, every pattern variant's examples, a sample of at least one filled template per variant, and every book example appear as rows; the `Rättelse` column is empty; a field containing `;` or `"` is quoted.
  - `leftovers.test.js`: no file under `js/`, `data/`, `index.html`, `manifest.webmanifest` contains a Turkish-only letter (`ı İ ş Ş ğ Ğ`), `tr-TR`, a `tr:` field, or an import of `grammar.js` / `uttal.js` / `kitap.js` / `yardim.js`; all visible data (words, patterns, alphabet, book, help) passes `englishWords` and `turkishWords` on its Swedish text.
  Run: fail.
- [ ] **Step 2:** Write the help (Swedish, short, every feature, the three Android lines in `phone`), the review tool, and the README section on how to make the spreadsheet (`node tools/review.mjs`).
- [ ] **Step 3:** Run the suite: all pass. Commit `feat: help, the review spreadsheet, and no leftovers from the copy`.
