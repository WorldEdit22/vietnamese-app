# Tiếng Việt — a Southern Vietnamese app explained in Swedish — design

Date: 2026-11-28. A new, separate app next to Türkçe (`c:\dev\hobby\turkish-app`) and Svenska (`c:\dev\hobby\swedish-app`).

## Why

The user's friend is Swedish. His girlfriend's family is from southern Vietnam. Her parents have lived in Sweden for a
long time and may well speak Swedish, so the app is mainly for **her relatives who still live in Vietnam**: the couple
visits them often. Success is not passing a course: it is holding a polite, warm conversation with her grandparents,
aunts, uncles and cousins when they visit, at the table, at family gatherings, and answering their questions about
him and about Sweden. He uses an **Android** phone. His girlfriend speaks Vietnamese and will check the words and
phrases. The user wants it to "work the same as the Turkish and Swedish apps", as separate code, and hopes it is the
last language app.

## Goals

- A third app that works like the other two: Practice (spaced repetition in both directions, daily dose, More),
  Browse (words and patterns by topic, selecting blocks), the word / pattern window with examples, search, the
  translator, the grammar book in chapters with "Next", Help, AI examples (free Gemini key), photo scan, settings and
  backup.
- **Southern Vietnamese** everywhere (Saigon words and usage), **explained in Swedish**. Only Swedish and Vietnamese
  are ever visible.
- Full size from the start (the user chose this over two rounds): about 1,000 words, about 80 patterns, a grammar book
  of about 40 pages in 7 chapters, an alphabet and tones page, Help.
- Built around his situation: visiting her relatives in Vietnam and talking with them.
- Works as an installed app in **Chrome on Android**, and still works on iPhone, so the user can try it on their own
  phone.
- His girlfriend can check all the Vietnamese in one list, and her corrections go back into the app.

## Non-goals

- Teaching Northern Vietnamese. Northern words appear only as short notes ("i norr: quả").
- Sharing code with the other two apps, accounts, or syncing between phones.
- A Southern voice: no phone has one built in (see Constraints).
- Pronunciation hints written in Swedish letters (Svenska has them for Swedish; Türkçe has none). Tones can't be
  written in Swedish letters, and a wrong hint is worse than none; the letters and tones pages explain the sounds
  instead. *(My call.)*
- Chinese characters and Sino-Vietnamese word origins.

## Anti-goals (a failure even if it works)

- **Wrong forms of address**, e.g. teaching *tôi* or *bạn* for talking to an older relative. This is the most
  noticeable mistake he could make, so the app must model the right forms by default.
- Northern words or Northern usage presented as Southern.
- Leftovers from the copy: Turkish text, Turkish-only letters, the Turkish suffix engine, `tr-TR` dates.
- English or Turkish anywhere in the interface.
- Breaking the other two apps, which share the same github.io address (see Constraints).

## Constraints

- Plain HTML, CSS and ES modules; no build step; tests with `node --test`, like the other two.
- **Its own folder and git repo**: `c:\dev\hobby\vietnamese-app`. It starts as a copy of the Svenska app and has no
  link to it afterwards. Work happens on a branch and is merged locally into `main`; the user pushes. The user creates
  the GitHub repo and turns on Pages.
- Same github.io address as the other apps, so localStorage is shared: every storage key starts with `vi.`; the cache
  is `vietnamese-v1` and the service worker deletes only `vietnamese-*` caches.
- **Android, installed from Chrome**: the manifest has `display: standalone` and 192/512 icons, including a maskable
  one so Android's round icon looks right. The service worker keeps it working offline.
- **Speech**: the browser's own text-to-speech with `vi-VN`. On Android that is Google's Vietnamese voice (it may have
  to be downloaded in the phone's settings); like the iPhone voice, it speaks with a Northern (Hanoi) accent. Help says
  so in one line. When the phone has no Vietnamese voice, the speaker says so instead of reading the text with a
  Swedish voice.
- Nobody here can test on an Android device; Android behaviour is covered by tests and confirmed on the friend's phone.

## Approaches (decided with the user)

- **Separate code, copied from Svenska (chosen).** Sharing code with the other two apps was rejected by the user, and
  building from scratch would not "work the same". Svenska is the better base: all its interface text is in one file
  (`js/metin.js`), and its Swedish grammar engine (`js/svenska.js`) can now produce the Swedish meanings.
- **Everything at once (chosen).** The other option was two rounds (a starter app with about 300 words, then the full
  size); the user prefers one round, since he won't see his friend for some days. His girlfriend checks it all at the
  end.

## The design

### What changes from the Svenska copy

| Part | In Svenska | In Tiếng Việt |
|---|---|---|
| Interface text (`js/metin.js`) | Turkish | Swedish |
| Language taught | Swedish, inflected by `svenska.js` | Vietnamese: words don't change; a small new module handles classifiers (*con*, *cái*, *chiếc*, *trái*…) and plural words (*những*, *các*) in pattern sentences |
| Meanings | Turkish, built by the suffix engine `grammar.js` | Swedish, built by `svenska.js` (articles, en/ett, definite and plural, verb forms) |
| Removed | — | `grammar.js`, `uttal.js` and the hints setting, the Turkish-only tests |
| Translator | sv ↔ tr | sv ↔ vi, with one Swedish line under each result: the translation is standard Vietnamese (*tôi* / *bạn*); with older relatives say *con* and *cô / chú* *(my call, after the builder check)* |
| AI prompts | Swedish examples, Turkish explanations | Southern Vietnamese examples, Swedish explanations, family forms of address |
| Speech | `sv-SE` | `vi-VN` |
| Search | folds Turkish and Swedish letters | ignores every accent mark: "ca phe" finds *cà phê*, "dau" finds *đâu* |
| Dates | `tr-TR` | `sv-SE` |
| Name, icon, colour | Svenska | **Tiếng Việt** *(my call)*, a new icon and accent colour |
| Storage / cache | `sv.` / `swedish-` | `vi.` / `vietnamese-` |

Practice directions: **SV → VI** (say it in Vietnamese) and **VI → SV** (understand it).

### The Android back button

When any window opens (a word or pattern window, the book, Help, the translator, a scan), the app records it in the
browser history. The phone's back button or gesture then closes the topmost window instead of leaving the app. With no
window open, back behaves normally. On iPhone this changes nothing visible.

### Forms of address are the default

- Every pattern sentence and example that addresses someone models **talking to an older relative**: he calls himself
  *con*, calls them *cô* (a woman of his parents' generation) / *chú* (a man). He answers with *dạ* and ends polite
  sentences with *ạ*. Nobody knows yet whether her parents' generation is older than his parents (which would make it
  *bác*), so *cô / chú* is the default and his girlfriend confirms it in her check.
- The words for "me" and "you" in these sentences are kept **in one place in the code**, so changing them later (her
  answer, or an engagement) is a one-line edit, not hundreds of sentences. There is no switch in the app for it.
- Other relatives get their own patterns and examples: *ông / bà* for her grandparents (he calls himself *con* or
  *cháu*); *anh / chị / em* for cousins; *con* / *bé* for children; *anh / em* with his girlfriend; *tôi* / *tui* with
  strangers and friends.
- Southern families often call relatives by birth order, starting at *Hai* for the eldest (*chú Ba*, *cô Tư*); the
  book explains it, and examples use it.
- One early chapter of the book explains the system (see below), and the first patterns are the ones he will need on
  a visit.

### The words (about 1,000)

- Topics fit his situation, **visiting relatives in Vietnam**, roughly: phrases and politeness, family and forms of
  address, people, food, drinks, eating together, the family home and staying over, family occasions (*Tết*, *đám
  giỗ*, weddings, gifts), body and health (heat, mosquitoes, an upset stomach), feelings, time and days, numbers,
  weather (heat, rain, the rainy season), getting around (*xe máy*, *xe ôm*, Grab, the bus), the market and money in
  *đồng* (prices, haggling), the countryside (*quê*, the river, the fields), Sweden and his own life (his job, snow,
  winter, his family), small words, everyday actions, describing words. The exact topic list is the builder's.
- Present-day Southern usage, as her relatives in Vietnam speak it (*sân bay*, not the older *phi trường*).
- Order: most useful first for a visit to the family. There is no frequency list for Southern Vietnamese, so this is
  judgement *(my call)*.
- Each word: the Southern Vietnamese form; its Swedish meaning, with the Swedish grammar fields `svenska.js` needs
  (en/ett, verb group…); its type and kind (which patterns it fits, as in Svenska); its classifier for nouns; an
  optional Swedish note; an optional Northern word when it differs.

### The patterns (about 80)

- Groups like the other apps, roughly: talking with family, everyday needs, verbs and time, questions, connectors.
- The first patterns are what he needs on a visit, for example: greeting relatives (*Con chào cô chú ạ*, *Con chào
  ông bà ạ*), the everyday greeting *Ăn cơm chưa?*, inviting the elders to eat first (*Mời cô chú ăn cơm*), asking how
  they are (*Cô chú khỏe không ạ?*), thanking, praising the food (*Ngon quá!*), coping as a learner (*Con không hiểu*,
  *Nói chậm chậm được không ạ?*), answering questions about himself and Sweden (*Con ở Thụy Điển*, *Con làm …*),
  "I want / I like …", "Is there …?", "How much is …?", "Have you … yet?".
- Each pattern has variants with fixed examples and templates filled with his words, as in Svenska.

### The grammar book (about 40 pages, 7 chapters)

In Swedish, with Southern examples, the same page rules as the other books (120–250 words, 2–5 examples you can listen
to, one tip; tables at most 4 columns), chapter headings, and "Nästa: … ›". Topics per chapter; the builder splits them
into pages:

1. **Sounds and letters:** the alphabet (the letters page); the tones and their marks (the South has five, since hỏi
   and ngã sound alike); the vowels with marks (ă, â, ê, ô, ơ, ư); the consonants (*d / gi / v* sound like *j* in the
   South, *tr* / *ch*, *s* / *x*, *nh*, *ng* / *ngh*, *ph*, *th*, *kh*, *qu*); Southern and Northern sounds (final -n /
   -ng, -t / -c; why the phone's voice sounds different).
2. **The sentence:** word order (the describing word after the noun); one form for every word, with no endings; *là*
   (to be, with nouns); describing words work as verbs (*Cô khỏe*); *có* (have, there is).
3. **Forms of address:** words for people by age and relationship (*con, cháu, cô, chú, bác, anh, chị, em, ông, bà*);
   talking to older relatives; family words (Southern *ba / má*, Northern *bố / mẹ*; *cô, dì, chú, cậu, bác*…);
   Southern birth-order names (*Hai, Ba, Tư, Năm*…; the eldest is *Hai*); *dạ*, *ạ* and politeness; *tôi, tui, mình,
   bạn*; names.
4. **Nouns and describing:** classifiers; plural words (*những, các, mấy*); numbers with classifiers; *của*; *này,
   đó, kia, đây*; *rất, lắm, quá*; comparison (*hơn, nhất, bằng*).
5. **Questions and no:** yes / no questions (*… không?*, *có … không?*); *chưa* (yet); question words (*gì, ai, đâu,
   nào, sao, bao nhiêu, mấy*); saying no (*không, chưa, chẳng, đừng*); answering politely (*dạ có, dạ không, rồi,
   chưa*).
6. **Verbs and time:** no tenses, time words instead; *đã, đang, sẽ*; *rồi*; *vừa / mới, sắp*; the clock and dates;
   days, months, years; *muốn, thích, cần, phải, nên, có thể, được*; requests and commands (*đi, nhé*, Southern *nha*);
   *cho*; *bị* and *được*; direction verbs (*lên, xuống, ra, vào, về, qua*).
7. **Longer sentences:** *và, với, nhưng, hay, hoặc*; *vì … nên*; *nếu … thì*; *khi, lúc*; *mà*; the little words at the
   end of a sentence (*nha, nè, hả, hen, à*); doubled words (*đẹp đẹp*).

### Help

The same topics as the other apps, in Swedish, plus three Android lines: installing from Chrome, that back closes the
open window, and that the voice sounds Northern. The translator topic says its Vietnamese is standard (*tôi* / *bạn*).

### The list for his girlfriend

A small tool writes **one spreadsheet file** (opens in Google Sheets or Excel) with every piece of Vietnamese in the
app, each on its own row:
- the words, with their Swedish meaning and note;
- each pattern variant's fixed examples, plus a sample of the sentences built from templates;
- the grammar book's examples.

Each row has an empty "Rättelse" (correction) column. She fills it in, the file comes back, and the corrections go into
the data in one round. The headings are in Swedish. Swedish text is checked by the reviews, not by her. *(My calls:
spreadsheet format, one round.)*

### Tests

The same kinds as the other apps:
- engine tests for the classifier module and for the Swedish meanings;
- content tests (ids, chapters, page size, examples, coverage terms);
- **no English and no Turkish** anywhere visible, including no Turkish-only letters such as ı, ş or ğ;
- Vietnamese examples use only Vietnamese letters;
- app tests with the stub DOM, including back-button behaviour with a stubbed history;
- the service worker's cache name and its scope to `vietnamese-*`.

## Left to the builder

- The exact topic list, the word list and its order, and the patterns beyond the first table-talk ones.
- How the book's topics split into pages; exact titles; icons; the accent colour.
- The Swedish wording of the interface; field names; how the classifier module and the back-button history work inside.
- The spreadsheet's columns and how the sample sentences are chosen.
