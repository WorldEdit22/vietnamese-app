// Word list. Each row: [vietnamese, swedish, options].
//
// type  noun | verb | adj | adv | phrase | other
// kind  decides which patterns a word can be combined with (see the slots in data/patterns.js):
//       nouns   food, drink, table (things on the table), elder (older relatives you greet),
//               parent, person, country
//       verbs   act (everyday things you want to do or offer: ăn, ngủ, đi), done (what you may
//               have done already: ăn, tắm, dậy)
//       adjs    taste (food), weather
//       Kinds no pattern uses yet go with their own example or a note.
// p     how soon he needs the word on a visit: 1 essential, 2 useful, 3 later. "Most common"
//       is p, then the order in this file.
//
// Vietnamese (see js/viet.js):
//   cl     the classifier the noun is counted with (con chó, cái muỗng, trái xoài); for a mass
//          noun, the container or piece it is served in (ly nước, chén cơm). A note on one of
//          the words that use a classifier says what it is.
//   svcl   with a mass noun's cl: the Swedish for it, with en/ett (ett glas, en skål), so that
//          the Swedish {w:cl} says "ett glas vatten" where the Vietnamese says "ly nước"
//   m      mass noun: never counted, and no article in Swedish either. Also for a Swedish
//          meaning that is only used in the plural (ätpinnar)
//   north  the Northern word, when the North says something else (shown as "I norr: …")
// Swedish, for the meaning sv (see js/svenska.js):
//   nouns   g 'en' | 'ett' (required unless prop or m), prop (a name: every form is sv);
//           overrides def, pl, pld; gen: 1 when a general statement takes the bare word
//           (Jag tycker om mango), not the plural
//   verbs   vg 1 | 2 | 3, or vf [present, past, supine] for irregular verbs; imp override;
//           obj for verbs Swedish never uses without an object (Jag tycker om det): it follows
//           the verb in every Swedish sentence, while Vietnamese can leave it out
//   adjs    overrides t, a, komp [comparative, superlative]
// Other:  gloss is what the block shows when sv should say more; note (Swedish);
//         ex [vietnamese, swedish] a fixed example; nc (never combine with patterns)
//
// The forms of address in examples and notes come from data/address.js (A.me, A.you …), never
// spelled out. The id is topic:vi, so keep them out of vi: the id would change with them.

import { ADDRESS as A } from './address.js';
import { capVi as cap } from '../js/viet.js';

export const CATEGORIES = [
  { id: 'phrases', label: 'Fraser', icon: '💬' },
  { id: 'family', label: 'Familj och tilltal', icon: '👪' },
  { id: 'people', label: 'Människor', icon: '🧑' },
  { id: 'basics', label: 'Småord', icon: '🔤' },
  { id: 'actions', label: 'Vardagliga verb', icon: '🏃' },
  { id: 'describe', label: 'Beskrivande ord', icon: '🎨' },
  { id: 'food', label: 'Mat', icon: '🍜' },
  { id: 'drinks', label: 'Dryck', icon: '🥤' },
  { id: 'meal', label: 'Vid bordet', icon: '🥢' },
  { id: 'home', label: 'Hemma', icon: '🏠' },
  { id: 'occasions', label: 'Högtider och fester', icon: '🧧' },
  { id: 'body', label: 'Kropp och hälsa', icon: '🩺' },
  { id: 'feelings', label: 'Känslor', icon: '💛' },
  { id: 'time', label: 'Tid och dagar', icon: '🕒' },
  { id: 'numbers', label: 'Siffror', icon: '🔢' },
  { id: 'weather', label: 'Väder', icon: '🌦️' },
  { id: 'travel', label: 'Att ta sig fram', icon: '🛵' },
  { id: 'market', label: 'Marknad och pengar', icon: '🛒' },
  { id: 'countryside', label: 'På landet', icon: '🌾' },
  { id: 'sweden', label: 'Sverige och jag', icon: '❄️' },
  { id: 'work', label: 'Arbete och skola', icon: '💼' },
];

export const TYPES = {
  noun: { label: 'Substantiv', one: 'substantiv' },
  verb: { label: 'Verb', one: 'verb' },
  adj: { label: 'Adjektiv', one: 'adjektiv' },
  adv: { label: 'Adverb', one: 'adverb' },
  phrase: { label: 'Fraser', one: 'fras' },
  other: { label: 'Småord', one: 'småord' },
};

const G = (cat, type, kind, rows) =>
  rows.map(([vi, sv, o]) => ({ id: `${cat}:${vi}`, vi, sv, cat, type, ...(kind ? { kind } : {}), ...o }));

const en = (o) => ({ g: 'en', ...o });
const ett = (o) => ({ g: 'ett', ...o });

export const WORDS = [
  // ---------- phrases ----------
  ...G('phrases', 'phrase', null, [
    ['dạ', 'ja', { p: 1, gloss: 'ja (artigt)', north: 'vâng', note: 'Det artiga ja-ordet till äldre, och svaret när någon äldre ropar på dig. Börja gärna ett svar med dạ.' }],
    ['cám ơn', 'tack', { p: 1, note: `Till äldre: ${cap(`${A.me} cám ơn ${A.you} ạ`)}. Skrivs också cảm ơn.` }],
    ['xin lỗi', 'förlåt', { p: 1, gloss: 'förlåt, ursäkta' }],
    ['không sao', 'det gör inget', { p: 1, gloss: 'det gör inget, ingen fara', note: 'Också: không sao đâu.' }],
    ['ngon quá!', 'vad gott!', { p: 1, note: 'quá betyder väldigt. Säg det gärna vid bordet.' }],
    ['xin chào', 'hej', { p: 2, gloss: 'hej (formellt)', note: `Formellt, som i en lärobok. Till släktingar säger du ${cap(`${A.me} chào ${A.you} ạ`)}.` }],
  ]),

  // ---------- family and forms of address ----------
  // elder: the older relatives he greets (Con chào dì ạ). Relatives you can have several of
  // are counted with người (hai người cô); ông, bà, ba and má work as titles and are not.
  ...G('family', 'noun', 'elder', [
    ['ông', 'farfar', en({ p: 1, gloss: 'farfar, morfar', def: 'farfadern', pl: 'farfäder', pld: 'farfäderna', note: 'ông nội är farfar, ông ngoại morfar. Också det artiga ordet för en äldre man.' })],
    ['bà', 'farmor', en({ p: 1, gloss: 'farmor, mormor', def: 'farmodern', pl: 'farmödrar', pld: 'farmödrarna', note: 'bà nội är farmor, bà ngoại mormor. Också det artiga ordet för en äldre kvinna.' })],
    ['cô', 'faster', en({ p: 1, cl: 'người', note: 'Pappas syster. Också det artiga ordet för en kvinna i dina föräldrars ålder. Släktingar räknas med người: hai người cô, två fastrar.' })],
    ['chú', 'farbror', en({ p: 1, gloss: 'farbror (yngre än pappa)', cl: 'người', def: 'farbrodern', pl: 'farbröder', pld: 'farbröderna', note: 'Pappas yngre bror. Också det artiga ordet för en man i dina föräldrars ålder.' })],
    ['dì', 'moster', en({ p: 1, cl: 'người', note: 'Mammas syster.' })],
    ['cậu', 'morbror', en({ p: 1, cl: 'người', def: 'morbrodern', pl: 'morbröder', pld: 'morbröderna', note: 'Mammas bror.' })],
    ['bác', 'farbror', en({ p: 2, gloss: 'farbror (äldre än pappa)', cl: 'người', def: 'farbrodern', pl: 'farbröder', pld: 'farbröderna', note: 'Pappas äldre bror. Också det artiga ordet för någon som är äldre än dina föräldrar.' })],
  ]),
  ...G('family', 'noun', 'parent', [
    ['ba', 'pappa', en({ p: 1, north: 'bố', note: 'Så säger man i söder.' })],
    ['má', 'mamma', en({ p: 1, north: 'mẹ', note: 'Så säger man i söder; mẹ hörs också.' })],
  ]),

  // ---------- people ----------
  ...G('people', 'noun', 'person', [
    ['bạn trai', 'pojkvän', en({ p: 1, cl: 'người', def: 'pojkvännen', pl: 'pojkvänner', pld: 'pojkvännerna', ex: [cap(`${A.me} là bạn trai của Lan.`), 'Jag är Lans pojkvän.'] })],
    ['bạn gái', 'flickvän', en({ p: 1, cl: 'người', def: 'flickvännen', pl: 'flickvänner', pld: 'flickvännerna', ex: [cap(`bạn gái ${A.me} dạy ${A.me} tiếng Việt.`), 'Min flickvän lär mig vietnamesiska.'] })],
  ]),

  // ---------- little words ----------
  ...G('basics', 'other', null, [
    ['ạ', 'artighetsord', { p: 1, gloss: 'artigt ord sist i meningen', note: `Sist i en mening till äldre gör det meningen artig: ${cap(`${A.me} không hiểu ạ`)}.` }],
    ['không', 'inte', { p: 1, gloss: 'inte, nej', note: `Före ett verb betyder det inte: ${cap(`${A.me} không hiểu`)}. Sist i en mening gör det en fråga: Có cay không?` }],
    ['chưa', 'inte än', { p: 1, note: 'Sist i en fråga: har det hänt än? Ăn cơm chưa? Svaret är rồi (ja, redan) eller chưa (inte än).' }],
  ]),
  ...G('basics', 'adv', null, [
    ['rồi', 'redan', { p: 1, gloss: 'redan, klart', note: `Efter verbet säger det att något har hänt: ${cap(`${A.me} ăn rồi`)} = Jag har ätit.` }],
  ]),

  // ---------- everyday verbs ----------
  ...G('actions', 'verb', null, [
    ['ăn', 'äta', { p: 1, kind: 'act|done', vf: ['äter', 'åt', 'ätit'] }],
    ['uống', 'dricka', { p: 1, kind: 'act', vf: ['dricker', 'drack', 'druckit'] }],
    ['ngủ', 'sova', { p: 1, kind: 'act', vf: ['sover', 'sov', 'sovit'] }],
    ['dậy', 'vakna', { p: 1, kind: 'done', vg: 1, gloss: 'vakna, gå upp' }],
    ['tắm', 'duscha', { p: 1, kind: 'act|done', vg: 1, gloss: 'duscha, bada', note: 'tắm är att tvätta sig, i dusch eller bad. I värmen duschar man ofta flera gånger om dagen.' }],
    ['đi', 'gå', { p: 1, kind: 'act', vf: ['går', 'gick', 'gått'], gloss: 'gå, åka' }],
    ['nói chuyện', 'prata', { p: 1, kind: 'act', vg: 1, gloss: 'prata, småprata' }],
    ['nói', 'säga', { p: 1, vf: ['säger', 'sa', 'sagt'], gloss: 'säga, tala', nc: 1, ex: [cap(`${A.me} nói tiếng Việt được một chút.`), 'Jag kan tala lite vietnamesiska.'] }],
    ['hiểu', 'förstå', { p: 1, vf: ['förstår', 'förstod', 'förstått'], nc: 1, ex: [cap(`dạ, ${A.me} hiểu rồi ạ.`), 'Ja, nu förstår jag.'] }],
    ['thích', 'tycka om', { p: 1, vg: 2, obj: 'det', nc: 1, ex: [cap(`${A.me} thích lắm.`), 'Jag tycker mycket om det.'] }],
    ['muốn', 'vilja', { p: 1, vf: ['vill', 'ville', 'velat'], nc: 1, ex: [cap(`${A.me} muốn đi ngủ.`), 'Jag vill gå och lägga mig.'] }],
  ]),

  // ---------- describing words ----------
  ...G('describe', 'adj', 'taste', [
    ['ngon', 'god', { p: 1, gloss: 'god (om mat)', komp: ['godare', 'godast'] }],
    ['cay', 'stark', { p: 1, gloss: 'stark (kryddig)' }],
    ['nóng', 'varm', { p: 1, kind: 'taste|weather', gloss: 'varm, het' }],
    ['ngọt', 'söt', { p: 2, t: 'sött' }],
  ]),

  // ---------- food ----------
  ...G('food', 'noun', 'food', [
    ['cơm', 'ris', ett({ p: 1, m: 1, cl: 'chén', svcl: 'en skål', gloss: 'ris (kokt), mat', note: 'Ăn cơm betyder att äta en måltid, inte bara ris. Riset äts ur en chén, en liten skål.' })],
    ['phở', 'nudelsoppa', en({ p: 1, m: 1, cl: 'tô', svcl: 'en skål', note: 'Vietnams kända nudelsoppa. En tô är en stor soppskål: một tô phở.' })],
    ['bánh mì', 'baguette', en({ p: 1, cl: 'ổ', pl: 'baguetter', pld: 'baguetterna', gloss: 'baguette, smörgås', note: 'I söder räknas bröd med ổ: một ổ bánh mì. Med fyllning är det en smörgås.' })],
    ['xoài', 'mango', en({ p: 1, cl: 'trái', gen: 1, note: 'I söder räknas frukt med trái (i norr quả): một trái xoài.' })],
    ['thịt heo', 'fläskkött', ett({ p: 2, m: 1, cl: 'miếng', svcl: 'en bit', north: 'thịt lợn', note: 'heo är gris i söder. En miếng är en bit.' })],
    ['trái cây', 'frukt', en({ p: 2, m: 1, north: 'hoa quả' })],
  ]),

  // ---------- drinks ----------
  ...G('drinks', 'noun', 'drink', [
    ['nước', 'vatten', ett({ p: 1, m: 1, cl: 'ly', svcl: 'ett glas', def: 'vattnet', note: 'ly är ett glas: một ly nước, ett glas vatten. nước betyder också dryck och land. Is heter nước đá i söder.' })],
    ['cà phê', 'kaffe', ett({ p: 1, m: 1, cl: 'ly', svcl: 'ett glas', note: 'Kaffet kommer ofta i ett glas, ly: một ly cà phê. Cà phê sữa đá är iskaffe med kondenserad mjölk, Saigons favorit.' })],
    ['trà', 'te', ett({ p: 1, m: 1, cl: 'ly', svcl: 'ett glas', def: 'teet', note: 'ly är ett glas: một ly trà. Trà đá, iste, bjuds ofta gratis till maten.' })],
  ]),

  // ---------- at the table ----------
  ...G('meal', 'noun', 'table', [
    ['muỗng', 'sked', en({ p: 1, cl: 'cái', north: 'thìa', note: 'De flesta saker räknas med cái: một cái muỗng, en sked.' })],
    ['đũa', 'ätpinnar', en({ p: 1, m: 1, cl: 'đôi', svcl: 'ett par', def: 'ätpinnarna', note: 'Räknas i par: một đôi đũa, ett par ätpinnar. Låt dem inte stå upprätt i riset; det liknar rökelse för de döda.' })],
  ]),

  // ---------- Sweden and me ----------
  ...G('sweden', 'noun', 'country', [
    ['Thụy Điển', 'Sverige', { p: 1, prop: 1, ex: [cap(`${A.me} ở Thụy Điển.`), 'Jag bor i Sverige.'], note: `En svensk är người Thụy Điển: ${cap(`${A.me} là người Thụy Điển`)}.` }],
  ]),
];
