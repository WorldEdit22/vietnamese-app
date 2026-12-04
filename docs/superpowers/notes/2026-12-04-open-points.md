# Tiếng Việt: open points after the first build

The app was built on branch `initial-app` in 15 reviewed tasks, then a whole-branch review and one fix wave (suite 394/394).
This file keeps what is still open, so it can be done together with the girlfriend's corrections.

## 1. Small fixes still open (found by the last review)

- **Unlabelled advice:** `data/patterns.js` should#1 `Con nên mang theo áo mưa.` is an elder's advice to him.
  - Add "(en äldre säger till dig)".
  - Add it to the list of hand-checked lines at `tests/content.test.js` (~:1039).
- **Book and patterns disagree:**
  - days#0 `Hôm nay thứ mấy?` lacks `ạ`; the book has `Hôm nay thứ mấy ạ?`.
  - price#0 `Cái này bao nhiêu tiền?` lacks the book's "(till en försäljare)" label.
- **Questions without `ạ`** in elder variants (by the convention, his lines to an elder):
  - understand#2 headline `Cái này tiếng Việt gọi là gì?`;
  - buy#3 `Có cỡ lớn hơn không?`;
  - the price#0 and price#1 market lines. These may rather need a "(till en försäljare)" label.
- **Gear button:** the pressed settings gear is hard to see on the light teal bar (`css/app.css` ~:171, about 1.3–1.7:1). Give it a lighter fill or keep a white outline.
- **Wording:**
  - `data/bok.js` ~:1186 glosses *kẹt xe* as "bilkö", but the example below says "mycket trafik"; use one.
  - married#1 labels "När ska ni gifta er?" "(en äldre frågar dig)", where "dig" and "ni" disagree.
- **The *Ăn cơm chưa?* headline** is the elders' greeting, kept on purpose (the spec lists it). Ask her whether he should say it too.
- **Code tidy-up:** unreachable code from the copy: the `vi.learned` migration, `{learned}` backup parsing, and old sort values in `sanitiseUi`.

## 2. For his girlfriend's check

Make the spreadsheet with `"/c/Program Files/nodejs/node.exe" tools/review.mjs` (see README). Every word, pattern line, book example, book table row and book phrase is in it. Points worth a closer look:

- **Address:**
  - *cô chú* vs *hai bác* for her parents' generation. This is one edit in `data/address.js`.
  - *con* vs *cháu* to grandparents.
  - *nha* vs *ạ* to elders.
  - *ạ* that may sound stiff in praise ("Cô nấu ăn ngon quá ạ!").
- **Words:**
  - *cám ơn* vs *cảm ơn*;
  - *người* as the classifier for relatives;
  - containers as classifiers (*ly cà phê*, *chén cơm*);
  - kinship meanings in her family (*cậu*, *dượng*, *mợ*, *thím*);
  - *dĩa* (South: plate; North: fork);
  - *xe đò*, *thối tiền*, *bãi giữ xe*;
  - the slang *xị / lít / củ* and *chém*.
- **Notes:**
  - "Tân Sơn Nhất är Saigons flygplats": Long Thành airport may be open now;
  - *chẳng* called mostly Northern;
  - *hen* ≈ Northern *nhỉ*;
  - the kh → f rule (only kh + o/u + another vowel, as in *khỏe → phẻ*; never in *không*);
  - "Con thích Mỹ / Pháp lắm" as praise to relatives.
- **The notes column:** Vietnamese inside the Swedish notes (the Anteckning column) needs her eye too; the README asks her.

## 3. To check on his Android phone

- Installing from Chrome: the Swedish menu wording (*Lägg till på startskärmen* / *Installera app*) that the help names.
- **Back:**
  - from a book section returns to the list;
  - from a scan;
  - during a photo read;
  - with the translator open over the scans.
- Settings is a tab, so back there leaves the app (a decision, see below).
- The Vietnamese voice: most phones' voice sounds Northern. With none installed, the app says so.
- Gboard's Vietnamese input (Telex), as the book's tip describes.
- The Google Sheets import menu names in the README.
- Also worth a look on an iPhone: home-screen swipe-back.

## 4. Decisions made during the build (rulings)

| Decision | Cost if wrong |
|---|---|
| Task 1 had no base commit; its review covered the commits after the plain copy, and the copied suite verified the copy. | A copy slip is caught only by tests. |
| Task 2 translated the hint strings, which Task 3 then removed with their code. The translator `names` key went `tr` → `vi` in Task 4. | None. |
| The phone's back first does the window's own ‹ step (book or help section → list; scan sentence → scan → scans list), and only then closes the window. | Slightly more history handling. |
| Homonyms may share a spelling across topics (*đường* = sugar in meal, road in travel), listed in `HOMONYMS`. | Two cards with the same front, told apart by their meaning. |
| Models: sonnet for the code tasks, opus for the core refactor, every content task and every content review. | Higher spend. |
| Android back on the Settings tab exits the app. The spec promises back only for windows, and reopening restores the state. | If he finds it annoying, give Settings a history layer. |

## 5. Polish noted along the way, still open

- **Words:**
  - missing `north`: *hình* (ảnh), *mãng cầu* (na), *khăn giấy* (giấy ăn), *lồng đèn*, *giăng mùng* (mắc màn), *cơm chiên* (cơm rang), *mì gói* (mì tôm), *bánh kem*, *hột vịt lộn*, *bánh tráng*, *tiệm vàng* (hiệu vàng), *thợ hớt tóc* (thợ cắt tóc);
  - missing `cl` on household nouns: *máy lạnh*, *tủ lạnh*, *tivi*, *nồi cơm điện*, *nệm*… and *con rể / con dâu*;
  - *găng tay* → Southern *bao tay*;
  - *ốc* by the plate;
  - *trăm phần trăm* and *an khang thịnh vượng* p 3 → 2;
  - *sinh ra* (older Southerners say *sanh ra*);
  - the 20 000 and 500 000 notes look alike.
- **Patterns:**
  - "Räkan smakar så gott" (plural reads better);
  - "Jag åker flygplan" → "flyger";
  - "Jag behöver en luftkonditionering";
  - *mua cơm* glossed as rice (it is a cooked meal);
  - praising the toilet or stairs;
  - "Con chán quá" to the hosts;
  - "ont i magsäcken" → "magen";
  - the `like` places variant takes foreign countries;
  - "Ừ, không nên uống nước máy" → "Ja, …".
- **Letters page:**
  - *ă* "som i katt";
  - *đ* not hedged;
  - *y* after *a* (tay vs tai);
  - *v* as *j* among older relatives;
  - *bánh* glossed as bread.
- **Interface wording:** "3 att repetera · 12 nya"; the tab bar aria label "Flikar".
- **Code:**
  - Rapid taps on two speakers during the voice wait both speak later.
  - An empty `voiceschanged` event shows the no-voice toast at once.
  - `cancel` listeners don't check `e.cancelable`.
  - A forward traversal on desktop is treated as back.
  - The *tôi/bạn* note also shows under VI → SV results.
- **Spreadsheet:**
  - a variant that is its own example is named twice in `Var`;
  - mixed table cells keep Swedish glosses in the Vietnamesiska column.
- **Tests:**
  - `toHim` is a heuristic and catches *cô/chú* only as a joined pair;
  - `HOMONYMS` is a flat list;
  - a few store-test spacing nits.
