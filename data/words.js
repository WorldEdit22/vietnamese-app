// Word list. Each row: [vietnamese, swedish, options].
//
// type  noun | verb | adj | adv | phrase | other
// kind  decides which patterns a word can be combined with (see the slots in data/patterns.js):
//       nouns   food, drink, table (things on the table), elder (older relatives you greet:
//               Con chào dì ạ), parent (ba, má), kin (the other relatives and the in-laws: anh,
//               em, con, cháu, vợ), person (people outside the family), country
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
//         ex [vietnamese, swedish] a fixed example; nc (never combine with patterns: fixed
//         phrases, and words that need something after them)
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
// Fixed phrases never go into a pattern.
const fixed = (rows) => rows.map(([vi, sv, o]) => [vi, sv, { ...o, nc: 1 }]);

export const WORDS = [
  // ---------- phrases ----------
  ...G('phrases', 'phrase', null, fixed([
    ['dạ', 'ja', { p: 1, gloss: 'ja (artigt)', north: 'vâng', note: 'Det artiga ja-ordet till äldre, och svaret när någon äldre ropar på dig. Börja gärna ett svar med dạ.' }],
    ['dạ không', 'nej', { p: 1, gloss: 'nej (artigt)', note: `Det artiga nej-ordet till äldre. Tackar du nej till mer mat: Dạ thôi, ${A.me} no rồi ạ.` }],
    ['cám ơn', 'tack', { p: 1, note: `Till äldre: ${cap(`${A.me} cám ơn ${A.you} ạ`)}. Skrivs också cảm ơn.` }],
    ['cám ơn nhiều', 'tack så mycket', { p: 1, note: `Till äldre: ${cap(`${A.me} cám ơn ${A.you} nhiều ạ`)}.` }],
    ['không có chi', 'ingen orsak', { p: 2, north: 'không có gì', note: 'Svaret när någon tackar. không có gì hörs också i söder.' }],
    ['xin lỗi', 'förlåt', { p: 1, gloss: 'förlåt, ursäkta' }],
    ['không sao', 'det gör inget', { p: 1, gloss: 'det gör inget, ingen fara', note: 'Också: không sao đâu.' }],
    ['khỏe không?', 'hur mår du?', { p: 1, note: `Till äldre: ${cap(`${A.you} khỏe không ạ?`)} Svaret: Dạ, ${A.me} khỏe ạ.` }],
    ['ngon quá!', 'vad gott!', { p: 1, note: 'quá betyder väldigt. Säg det gärna vid bordet.' }],
    ['no rồi', 'jag är mätt', { p: 1, note: `Säg det när de vill lägga mer mat i din skål: Dạ, ${A.me} no rồi ạ.` }],
    ['đủ rồi', 'det räcker', { p: 2, note: 'Dạ, đủ rồi ạ. Också thôi: nog nu.' }],
    ['ăn nhiều vô', 'ät mer!', { p: 1, gloss: 'ät mer, ta mer!', note: `Det hör du vid varje måltid; vô (in) gör uppmaningen ivrig. Du kan svara: Dạ, ${A.me} ăn nhiều rồi ạ.` }],
    ['mời cả nhà ăn cơm', 'varsågoda allihop', { p: 1, gloss: 'varsågoda och ät, allihop', note: `Innan maten bjuder de yngre de äldre att börja, äldst först: ${cap(`${A.me} mời ông bà ăn cơm`)}. Den här frasen bjuder alla på en gång.` }],
    ['đúng rồi', 'precis', { p: 1, gloss: 'precis, det stämmer' }],
    ['được rồi', 'okej', { p: 1, gloss: 'okej, det blir bra' }],
    ['không biết', 'jag vet inte', { p: 1, note: `Till äldre: Dạ, ${A.me} không biết ạ.` }],
    ['chờ một chút', 'vänta lite', { p: 2, note: 'Också chờ chút xíu. đợi betyder detsamma som chờ.' }],
    ['chúc ngủ ngon', 'god natt', { p: 1, note: `Till äldre: ${cap(`${A.me} chúc ${A.you} ngủ ngon ạ`)}.` }],
    ['chúc mừng năm mới', 'gott nytt år', { p: 1, note: `Hälsningen till Tết, det vietnamesiska nyåret. Till äldre önskar man också god hälsa: ${cap(`${A.me} chúc ${A.you} năm mới mạnh khỏe ạ`)}.` }],
    ['xin chào', 'hej', { p: 2, gloss: 'hej (formellt)', note: `Formellt, som i en lärobok. Till släktingar säger du ${cap(`${A.me} chào ${A.you} ạ`)}.` }],
    ['ừ', 'ja', { p: 2, gloss: 'ja (till yngre)', note: 'Så svarar äldre dig, och så svarar du din flickvän eller yngre kusiner. Till äldre säger du alltid dạ.' }],
    ['có gì đâu', 'det var så lite', { p: 2, note: 'Ett vardagligt svar på tack.' }],
    ['lâu quá không gặp', 'det var länge sedan', { p: 2, gloss: 'det var länge sedan vi sågs' }],
    ['rất vui được gặp', 'trevligt att träffas', { p: 2, note: `Till äldre: ${cap(`${A.me} rất vui được gặp ${A.you} ạ`)}.` }],
    ['từ từ', 'ta det lugnt', { p: 2, gloss: 'ta det lugnt, sakta', note: 'Det hör du när du har bråttom: từ từ thôi! Det betyder också sakta: nói từ từ, tala långsamt.' }],
    ['tạm biệt', 'hej då', { p: 2, note: `Lite formellt. Till äldre när du går: ${cap(`${A.me} chào ${A.you}, ${A.me} về ạ`)}.` }],
    ['hẹn gặp lại', 'vi ses', { p: 2 }],
    ['đi cẩn thận', 'kör försiktigt', { p: 2, gloss: 'kör försiktigt, ta hand om dig', note: 'Till den som åker, ofta med nha sist: đi cẩn thận nha!' }],
    ['vậy hả?', 'jaså?', { p: 2, north: 'thế à?', note: 'Söderns sätt att visa att du lyssnar.' }],
    ['thiệt hả?', 'verkligen?', { p: 2, north: 'thật à?', note: 'thiệt är söderns uttal av thật, sant. Också thật hả?' }],
    ['trời ơi!', 'herregud!', { p: 2, gloss: 'herregud!, oj då!', note: 'Hörs hela tiden, av glädje som av förtret.' }],
    ['giỏi quá!', 'vad duktig!', { p: 2, note: `Det säger de när du pratar vietnamesiska. Svara blygsamt: Dạ, ${A.me} nói chưa giỏi ạ.` }],
    ['đẹp quá!', 'vad vackert!', { p: 2 }],
    ['dễ thương quá!', 'vad gulligt!', { p: 2, gloss: 'vad gulligt!, vad söt!', note: 'dễ thương, gullig och söt, är ett av söderns favoritord, om barn som om vuxna.' }],
    ['vui quá!', 'vad roligt!', { p: 2 }],
    ['đi đâu đó?', 'vart ska du?', { p: 2, note: `Mer en hälsning än en fråga. Svara kort: Dạ, ${A.me} đi chơi ạ.` }],
    ['cẩn thận!', 'akta dig!', { p: 2, gloss: 'akta dig!, var försiktig!' }],
    ['chúc ngon miệng', 'smaklig måltid', { p: 2, note: 'Hörs på restaurang. Hemma bjuder man hellre de äldre att äta: mời.' }],
    ['một, hai, ba, dô!', 'skål!', { p: 2, gloss: 'ett, två, tre, skål!', note: 'Så skålar man i söder, gärna många gånger. dô är söderns uttal av vô, in: drick!' }],
    ['chúc mừng', 'grattis', { p: 2 }],
    ['hay quá!', 'vad bra!', { p: 3, gloss: 'vad bra!, vad intressant!' }],
    ['chúc sức khỏe', 'god hälsa!', { p: 3, gloss: 'skål, god hälsa!', note: 'En önskan om god hälsa, när man skålar eller säger adjö.' }],
    ['chúc mừng sinh nhật', 'grattis på födelsedagen', { p: 3 }],
    ['chúc may mắn', 'lycka till', { p: 3 }],
  ])),

  // ---------- family and forms of address ----------
  // elder: the older relatives he greets (Con chào dì ạ). Relatives you can have several of
  // are counted with người (hai người cô), children and younger relatives with đứa (hai đứa
  // em); ông, bà, ba and má work as titles and are not. Who is called what differs between
  // families; the notes give the common Southern use.
  ...G('family', 'noun', 'elder', [
    ['ông', 'farfar', en({ p: 1, gloss: 'farfar, morfar', def: 'farfadern', pl: 'farfäder', pld: 'farfäderna', note: 'ông nội är farfar, ông ngoại morfar. Också det artiga ordet för en äldre man.' })],
    ['bà', 'farmor', en({ p: 1, gloss: 'farmor, mormor', def: 'farmodern', pl: 'farmödrar', pld: 'farmödrarna', note: 'bà nội är farmor, bà ngoại mormor. Också det artiga ordet för en äldre kvinna.' })],
    ['cô', 'faster', en({ p: 1, cl: 'người', note: 'Pappas syster, i söder både äldre och yngre (i norr kallas den äldre bác). Också det artiga ordet för en kvinna i dina föräldrars ålder. Människor räknas med người: hai người cô, två fastrar.' })],
    ['chú', 'farbror', en({ p: 1, gloss: 'farbror (yngre än pappa)', cl: 'người', def: 'farbrodern', pl: 'farbröder', pld: 'farbröderna', note: 'Pappas yngre bror; hans fru är thím. Också det artiga ordet för en man i dina föräldrars ålder.' })],
    ['dì', 'moster', en({ p: 1, cl: 'người', note: 'Mammas syster, i söder både äldre och yngre. Hennes man är dượng.' })],
    ['cậu', 'morbror', en({ p: 1, cl: 'người', def: 'morbrodern', pl: 'morbröder', pld: 'morbröderna', note: 'Mammas bror, i söder både äldre och yngre. Hans fru är mợ.' })],
    ['bác', 'farbror', en({ p: 2, gloss: 'farbror (äldre än pappa)', cl: 'người', def: 'farbrodern', pl: 'farbröder', pld: 'farbröderna', note: 'Pappas äldre bror, och hans fru: bác gái. Också det artiga ordet för någon som är äldre än dina föräldrar. Familjer gör olika: en del säger bác också om mammas äldre syskon.' })],
    ['ông nội', 'farfar', en({ p: 2, def: 'farfadern', pl: 'farfäder', pld: 'farfäderna', note: 'Pappas pappa.' })],
    ['bà nội', 'farmor', en({ p: 2, def: 'farmodern', pl: 'farmödrar', pld: 'farmödrarna', note: 'Pappas mamma.' })],
    ['ông ngoại', 'morfar', en({ p: 2, def: 'morfadern', pl: 'morfäder', pld: 'morfäderna', note: 'Mammas pappa.' })],
    ['bà ngoại', 'mormor', en({ p: 2, def: 'mormodern', pl: 'mormödrar', pld: 'mormödrarna', note: 'Mammas mamma.' })],
  ]),
  ...G('family', 'noun', 'parent', [
    ['ba', 'pappa', en({ p: 1, north: 'bố', note: 'Så säger man i söder.' })],
    ['má', 'mamma', en({ p: 1, north: 'mẹ', note: 'Så säger man i söder; mẹ hörs också.' })],
  ]),
  // kin: the aunts' and uncles' husbands and wives, relatives of his own generation or
  // younger, and the in-laws. mợ, thím and dượng are greeted like the elders (Con chào mợ ạ),
  // but Swedish greets nobody as "morbrors fru", so they have their own example instead.
  ...G('family', 'noun', 'kin', [
    ['mợ', 'morbrors fru', en({ p: 2, cl: 'người', def: 'morbrors fru', pl: 'morbröders fruar', pld: 'morbröders fruar', note: 'Gift med cậu, mammas bror.', ex: [cap(`${A.me} chào mợ ạ.`), 'Hej! (till morbrors fru)'] })],
    ['thím', 'farbrors fru', en({ p: 2, cl: 'người', def: 'farbrors fru', pl: 'farbröders fruar', pld: 'farbröders fruar', note: 'Gift med chú, pappas yngre bror.', ex: [cap(`${A.me} chào thím ạ.`), 'Hej! (till farbrors fru)'] })],
    ['dượng', 'onkel', en({ p: 2, gloss: 'fasters eller mosters man', cl: 'người', note: 'Gift med cô eller dì. Också styvpappa.', ex: [cap(`${A.me} chào dượng ạ.`), 'Hej! (till fasters eller mosters man)'] })],
    ['anh', 'storebror', en({ p: 1, gloss: 'storebror, äldre kusin', cl: 'người', def: 'storebrodern', pl: 'storebröder', pld: 'storebröderna', note: 'Storebror eller äldre kusin. Också till en man som är lite äldre än du, till exempel en servitör. Din flickvän kallar dig anh.' })],
    ['chị', 'storasyster', en({ p: 1, gloss: 'storasyster, äldre kusin', cl: 'người', note: 'Storasyster eller äldre kusin. Också till en kvinna som är lite äldre än du.' })],
    ['em', 'yngre syskon', ett({ p: 1, gloss: 'yngre syskon, yngre kusin', cl: 'đứa', def: 'det yngre syskonet', pld: 'de yngre syskonen', note: 'Lillebror, lillasyster eller yngre kusin. Också till den som är yngre än du, och vad din flickvän kallar sig med dig. Med hennes äldre kusiner brukar du kalla dig em.' })],
    ['con', 'barn', ett({ p: 1, gloss: 'barn (ens eget)', cl: 'đứa', note: `Ens eget barn. Barn räknas med đứa: hai đứa con, två barn. Med äldre kallar du dig själv ${A.me}, som deras barn.` })],
    ['cháu', 'barnbarn', ett({ p: 1, gloss: 'barnbarn, syskonbarn', cl: 'đứa', note: 'Barnbarn och syskonbarn. Med hennes ông och bà kan du kalla dig cháu.' })],
    ['anh chị em', 'syskon', ett({ p: 1, note: `En vanlig fråga: ${cap(`${A.me} có mấy anh chị em?`)} Hur många syskon har du?` })],
    ['anh trai', 'storebror', en({ p: 2, cl: 'người', def: 'storebrodern', pl: 'storebröder', pld: 'storebröderna', note: 'trai är man: en bror, inte en kusin.' })],
    ['chị gái', 'storasyster', en({ p: 2, cl: 'người', note: 'gái är kvinna: en syster, inte en kusin.' })],
    ['em trai', 'lillebror', en({ p: 2, cl: 'đứa', def: 'lillebrodern', pl: 'lillebröder', pld: 'lillebröderna', note: 'Yngre bror.' })],
    ['em gái', 'lillasyster', en({ p: 2, cl: 'đứa', note: 'Yngre syster.' })],
    ['con trai', 'son', en({ p: 2, cl: 'đứa', pl: 'söner', pld: 'sönerna', note: 'Son. Också pojke eller kille i allmänhet.' })],
    ['con gái', 'dotter', en({ p: 2, cl: 'đứa', pl: 'döttrar', pld: 'döttrarna', note: 'Dotter. Också flicka eller tjej i allmänhet.' })],
    ['anh em họ', 'kusin', en({ p: 2, cl: 'người', pl: 'kusiner', pld: 'kusinerna', note: 'Bland kusiner räknas ofta föräldrarnas ordning, inte åldern: barnet till din förälders äldre syskon är anh eller chị, även om det är yngre än du. Många familjer går ändå efter ålder.' })],
    ['vợ', 'fru', en({ p: 2, gloss: 'fru, hustru', cl: 'người', pl: 'fruar', pld: 'fruarna', note: 'lấy vợ: gifta sig (om mannen).' })],
    ['chồng', 'make', en({ p: 2, gloss: 'man, make', cl: 'người', note: 'lấy chồng: gifta sig (om kvinnan).' })],
    ['vợ chồng', 'äkta par', ett({ p: 2, gloss: 'man och hustru', cl: 'cặp', def: 'det äkta paret', pld: 'de äkta paren', note: 'hai vợ chồng: paret, de två. Par räknas med cặp: một cặp vợ chồng, ett gift par.' })],
    ['ba vợ', 'svärfar', en({ p: 2, gloss: 'svärfar (hustruns pappa)', def: 'svärfadern', pl: 'svärfäder', pld: 'svärfäderna', north: 'bố vợ', note: 'Hustruns pappa. Efter bröllopet kallar du honom ba.' })],
    ['má vợ', 'svärmor', en({ p: 2, gloss: 'svärmor (hustruns mamma)', def: 'svärmodern', pl: 'svärmödrar', pld: 'svärmödrarna', north: 'mẹ vợ', note: 'Hustruns mamma. Efter bröllopet kallar du henne má.' })],
    ['con rể', 'svärson', en({ p: 2, pl: 'svärsöner', pld: 'svärsönerna', note: 'Det blir du för hennes föräldrar om ni gifter er.' })],
    ['ba chồng', 'svärfar', en({ p: 3, gloss: 'svärfar (mannens pappa)', def: 'svärfadern', pl: 'svärfäder', pld: 'svärfäderna', north: 'bố chồng', note: 'Mannens pappa.' })],
    ['má chồng', 'svärmor', en({ p: 3, gloss: 'svärmor (mannens mamma)', def: 'svärmodern', pl: 'svärmödrar', pld: 'svärmödrarna', north: 'mẹ chồng', note: 'Mannens mamma.' })],
    ['con dâu', 'svärdotter', en({ p: 3, pl: 'svärdöttrar', pld: 'svärdöttrarna', note: 'Sonens fru.' })],
    ['anh rể', 'svåger', en({ p: 3, gloss: 'svåger (systerns man)', note: 'Storasysters man. Lillasysters man är em rể.' })],
    ['chị dâu', 'svägerska', en({ p: 3, gloss: 'svägerska (broderns fru)', note: 'Storebrors fru. Lillebrors fru är em dâu.' })],
    ['vợ sắp cưới', 'fästmö', en({ p: 3, note: 'Den man ska gifta sig med. Om honom: chồng sắp cưới.' })],
    ['ông xã', 'make', en({ p: 3, gloss: 'gubben (om maken)', note: 'Vardagligt och ömt: så kallar en kvinna sin man.' })],
    ['bà xã', 'fru', en({ p: 3, gloss: 'frugan', pl: 'fruar', pld: 'fruarna', note: 'Vardagligt och ömt: så kallar en man sin fru.' })],
  ]),
  // The family as a whole, its two sides and the generations.
  ...G('family', 'noun', null, [
    ['gia đình', 'familj', en({ p: 1, pl: 'familjer', pld: 'familjerna', note: `${cap(`gia đình ${A.me} ở Thụy Điển`)}: min familj bor i Sverige.` })],
    ['ba má', 'föräldrar', { p: 1, m: 1, def: 'föräldrarna', north: 'bố mẹ', note: 'Söderns ord för föräldrarna. I skrift också cha mẹ.' }],
    ['bà con', 'släktingar', { p: 2, m: 1, def: 'släktingarna', note: 'Söderns vardagliga ord för släkten. Också grannar och folk man känner: bà con lối xóm.' }],
    ['ông bà', 'far- och morföräldrar', { p: 2, m: 1, def: 'far- och morföräldrarna', note: 'Farfar och farmor, morfar och mormor. Också förfäderna, som familjen hedrar vid husaltaret: cúng ông bà.' }],
    ['ông bà nội', 'farföräldrar', { p: 2, m: 1, def: 'farföräldrarna', note: 'Pappas föräldrar.' }],
    ['ông bà ngoại', 'morföräldrar', { p: 2, m: 1, def: 'morföräldrarna', note: 'Mammas föräldrar.' }],
    ['cả nhà', 'hela familjen', { p: 2, m: 1, def: 'hela familjen', pld: 'hela familjen', note: 'Alla hemma: Cả nhà khỏe không? Hur mår alla hemma?' }],
    ['họ hàng', 'släkt', en({ p: 2, pl: 'släkter', pld: 'släkterna', note: 'Hela släkten. I vardagligt tal i söder: bà con.' })],
    ['bên nội', 'pappas sida', { p: 2, nc: 1, gloss: 'släkten på pappas sida', def: 'pappas sida', pld: 'pappas sidor', note: 'nội, den inre, är pappas sida: ông nội, bà nội, cô, chú och bác.' }],
    ['bên ngoại', 'mammas sida', { p: 2, nc: 1, gloss: 'släkten på mammas sida', def: 'mammas sida', pld: 'mammas sidor', note: 'ngoại, den yttre, är mammas sida: ông ngoại, bà ngoại, dì och cậu.' }],
    ['ông cố', 'gammelfarfar', en({ p: 3, gloss: 'gammelfarfar, gammelmorfar', def: 'gammelfarfadern', pl: 'gammelfarfäder', pld: 'gammelfarfäderna', north: 'cụ ông', note: 'Far- eller morföräldrarnas pappa.' })],
    ['bà cố', 'gammelfarmor', en({ p: 3, gloss: 'gammelfarmor, gammelmormor', def: 'gammelfarmodern', pl: 'gammelfarmödrar', pld: 'gammelfarmödrarna', north: 'cụ bà', note: 'Far- eller morföräldrarnas mamma.' })],
    ['người nhà', 'familjemedlem', en({ p: 3, def: 'familjemedlemmen', pl: 'familjemedlemmar', pld: 'familjemedlemmarna', note: 'De som hör till familjen, de egna.' })],
  ]),
  // Southern birth-order names: brothers and sisters are numbered together from Hai (two)
  // for the eldest. The name follows the kinship word (chú Ba, cô Tư) or stands alone.
  ...G('family', 'noun', null, [
    ['Hai', 'äldsta barnet', { p: 1, prop: 1, note: 'I söder får syskonen namn efter födelseordningen, pojkar och flickor i samma följd, och räkningen börjar på hai, två: den äldsta är Hai. Ingen kallas Một. Namnet kommer efter släktordet: anh Hai, chị Hai, cô Hai, cậu Hai. Den ingifta får sin makes eller makas nummer: chú Ba och thím Ba, cô Tư och dượng Tư. Gifter du dig med en Ba blir du anh Ba (för barnen dượng Ba). I norr säger man i stället anh cả, chị cả.' }],
    ['Út', 'yngsta barnet', { p: 2, prop: 1, note: 'Den yngsta, hur många syskonen än är: cô Út, cậu Út. Också ett smeknamn: Út ơi!' }],
    ['Ba', 'andra barnet', { p: 2, prop: 1, note: 'Det andra barnet; ba är tre, eftersom räkningen börjar på Hai: chú Ba, dì Ba. Som namn skrivs det med stor bokstav; ba med liten bokstav är pappa.' }],
    ['Tư', 'tredje barnet', { p: 2, prop: 1, note: 'Det tredje barnet. Fyra heter tư här, som i thứ tư, inte bốn: cô Tư, cậu Tư.' }],
    ['Năm', 'fjärde barnet', { p: 2, prop: 1, note: 'Det fjärde barnet (năm är fem): dì Năm.' }],
    ['Sáu', 'femte barnet', { p: 2, prop: 1, note: 'Det femte barnet (sáu är sex).' }],
    ['Bảy', 'sjätte barnet', { p: 3, prop: 1, note: 'Det sjätte barnet (bảy är sju).' }],
    ['Tám', 'sjunde barnet', { p: 3, prop: 1, note: 'Det sjunde barnet (tám är åtta).' }],
    ['Chín', 'åttonde barnet', { p: 3, prop: 1, note: 'Det åttonde barnet (chín är nio).' }],
    ['Mười', 'nionde barnet', { p: 3, prop: 1, note: 'Det nionde barnet (mười är tio).' }],
  ]),

  // ---------- people ----------
  ...G('people', 'noun', 'person', [
    ['bạn trai', 'pojkvän', en({ p: 1, def: 'pojkvännen', pl: 'pojkvänner', pld: 'pojkvännerna', ex: [cap(`${A.me} là bạn trai của Lan.`), 'Jag är Lans pojkvän.'] })],
    ['bạn gái', 'flickvän', en({ p: 1, def: 'flickvännen', pl: 'flickvänner', pld: 'flickvännerna', ex: [cap(`bạn gái ${A.me} dạy ${A.me} tiếng Việt.`), 'Min flickvän lär mig vietnamesiska.'] })],
    ['bạn', 'vän', en({ p: 1, gloss: 'vän, kompis', cl: 'người', def: 'vännen', pl: 'vänner', pld: 'vännerna', note: 'Bland jämnåriga betyder bạn också du, men aldrig till äldre.' })],
    ['người Thụy Điển', 'svensk', en({ p: 1, ex: [cap(`${A.me} là người Thụy Điển.`), 'Jag är svensk.'] })],
    ['người', 'människa', en({ p: 2, gloss: 'människa, person', note: 'Också klassordet för människor: hai người, två personer.' })],
    ['người Việt', 'vietnames', en({ p: 2, pl: 'vietnameser', pld: 'vietnameserna', note: 'Också người Việt Nam.' })],
    ['Việt kiều', 'utlandsvietnames', en({ p: 2, cl: 'người', pl: 'utlandsvietnameser', pld: 'utlandsvietnameserna', note: 'Vietnameser som bor utomlands, till exempel i Sverige.' })],
    ['người nước ngoài', 'utlänning', en({ p: 2, note: 'nước ngoài är utlandet: đi nước ngoài, resa utomlands.' })],
    ['Tây', 'västerlänning', en({ p: 2, cl: 'người', note: 'Vardagligt om västerlänningar, inte illa ment: ông Tây, anh Tây. miền Tây är däremot Mekongdeltat.' })],
    ['khách', 'gäst', en({ p: 2, cl: 'người', pl: 'gäster', pld: 'gästerna', note: 'Som gäst blir du bjuden på mer än du orkar äta.' })],
    ['hàng xóm', 'granne', en({ p: 2, cl: 'người', note: 'I söder också lối xóm, grannskapet.' })],
    ['đàn ông', 'man', en({ p: 2, cl: 'người', def: 'mannen', pl: 'män', pld: 'männen', note: 'một người đàn ông, en man.' })],
    ['phụ nữ', 'kvinna', en({ p: 2, cl: 'người', note: 'Neutralt ord; i vardagligt tal också đàn bà.' })],
    ['người yêu', 'käresta', en({ p: 2, gloss: 'pojkvän eller flickvän', note: 'Den man är tillsammans med; yêu är att älska.' })],
    ['người lớn', 'vuxen', en({ p: 2, def: 'den vuxna', pl: 'vuxna', pld: 'de vuxna', note: 'Barnen får lära sig att hälsa på de vuxna: chào người lớn đi!' })],
    ['em bé', 'bebis', en({ p: 2, note: 'En bebis eller ett litet barn: một em bé.' })],
    ['bé', 'småbarn', ett({ p: 2, gloss: 'litet barn', cl: 'đứa', note: 'Så tilltalar du ett litet barn: Bé tên gì? Vad heter du?' })],
    ['con nít', 'barn', ett({ p: 2, gloss: 'barn (i allmänhet)', cl: 'đứa', north: 'trẻ con', note: 'Söderns ord för barn: mấy đứa con nít, barnen.' })],
    ['người già', 'äldre person', en({ p: 3, def: 'den äldre personen', pl: 'äldre personer', pld: 'de äldre personerna', note: 'Artigare: người lớn tuổi.' })],
    ['bạn thân', 'bästa vän', en({ p: 3, cl: 'người', def: 'den bästa vännen', pl: 'bästa vänner', pld: 'de bästa vännerna', note: 'thân är nära: en nära vän.' })],
    ['người quen', 'bekant', en({ p: 3, def: 'den bekanta', pl: 'bekanta', pld: 'de bekanta', note: 'Någon man känner; quen är att känna.' })],
    ['người lạ', 'främling', en({ p: 3, note: 'lạ är främmande.' })],
    ['người miền Nam', 'sydvietnames', en({ p: 3, pl: 'sydvietnameser', pld: 'sydvietnameserna', note: 'miền Nam är södern, där din flickväns familj kommer ifrån.' })],
    ['người Bắc', 'nordvietnames', en({ p: 3, pl: 'nordvietnameser', pld: 'nordvietnameserna', note: 'I söder säger man người Bắc om folk från norr; deras dialekt är giọng Bắc.' })],
  ]),
  ...G('people', 'noun', null, [
    ['tên', 'namn', ett({ p: 1, note: `Jag heter …: ${cap(`${A.me} tên là …`)} Till ett barn: Bé tên gì? Vad heter du?` })],
    ['tuổi', 'ålder', en({ p: 1, gloss: 'ålder, år', note: `Åldern avgör vem som är anh, chị eller em, så frågan kommer tidigt: ${cap(`${A.me} bao nhiêu tuổi?`)} Hur gammal är du?` })],
    ['bạn bè', 'vänner', { p: 2, m: 1, def: 'vännerna', note: 'Vänner och kompisar i allmänhet.' }],
  ]),

  // ---------- little words ----------
  ...G('basics', 'other', null, [
    ['ạ', 'artighetsord', { p: 1, gloss: 'artigt ord sist i meningen', note: `Sist i en mening till äldre gör det meningen artig: ${cap(`${A.me} không hiểu ạ`)}.` }],
    ['không', 'inte', { p: 1, gloss: 'inte, nej', note: `Före ett verb betyder det inte: ${cap(`${A.me} không hiểu`)}. Sist i en mening gör det en fråga: Có cay không?` }],
    ['chưa', 'inte än', { p: 1, note: 'Sist i en fråga: har det hänt än? Ăn cơm chưa? Svaret är rồi (ja, redan) eller chưa (inte än).' }],
    ['có', 'ha', { p: 1, gloss: 'ha, det finns; ja', note: 'Có … không? gör en ja- eller nej-fråga, och có är svaret ja. Det betyder också det finns: Có nước không? Finns det vatten?' }],
    ['là', 'är', { p: 1, gloss: 'är (mellan två ord)', note: `Binder två substantiv: ${cap(`${A.me} là người Thụy Điển`)}, jag är svensk. Inte före ett beskrivande ord: Má đẹp, mamma är vacker.` }],
    ['được', 'kunna', { p: 1, gloss: 'kunna, få; okej', note: 'Efter verbet: kunna, nói được, kan prata. Được không? Går det? Svaret: Được!' }],
    ['ơi', 'hallå', { p: 1, gloss: 'hallå (när du ropar)', note: 'Efter namnet när du ropar på någon: Má ơi! Dì Tư ơi! Den som ropas på svarar dạ.' }],
    ['nha', 'okej?', { p: 1, gloss: 'okej? (mjukt, sist)', north: 'nhé', note: 'Söderns mjuka slutord för förslag, löften och uppmaningar: Mai gặp nha! Vi ses i morgon! Till äldre är ạ artigare.' }],
    ['gì', 'vad', { p: 1, note: 'Sist i frågan: Cái này là gì? Vad är det här?' }],
    ['ai', 'vem', { p: 1, note: 'Đây là ai? Vem är det här?' }],
    ['đâu', 'var', { p: 1, note: 'Nhà vệ sinh ở đâu? Var är toaletten? Sist efter không blir det ett starkt nej: không sao đâu.' }],
    ['nào', 'vilken', { p: 2, note: 'Efter ordet: cái nào? vilken?' }],
    ['sao', 'varför', { p: 2, gloss: 'varför, hur', note: 'Sao vậy? Vad är det? Thấy sao? Vad tycker du? Också tại sao, varför.' }],
    ['bao nhiêu', 'hur mycket', { p: 1, gloss: 'hur mycket, hur många', note: 'Bao nhiêu tiền? Hur mycket kostar det?' }],
    ['mấy', 'hur många', { p: 2, gloss: 'hur många (få)', note: 'För små tal: Mấy giờ rồi? Vad är klockan? Också några: mấy ngày, några dagar.' }],
    ['đây', 'det här', { p: 1, gloss: 'det här, här', note: `${cap(`đây là ba má ${A.me}`)}: det här är mina föräldrar.` }],
    ['đó', 'det där', { p: 2, gloss: 'det där, där', north: 'đấy', note: 'Efter ordet: người đó, den personen. Sist gör det frågan vänligare: Đi đâu đó?' }],
    ['này', 'den här', { p: 2, gloss: 'den här (efter ordet)', note: 'Efter ordet: cái này, det här; món này, den här rätten.' }],
    ['cái này', 'det här', { p: 1, gloss: 'det här (saken)', note: 'Peka och fråga: Cái này là gì?' }],
    ['và', 'och', { p: 1, note: 'I tal säger man ofta với: ba với má.' }],
    ['với', 'med', { p: 2, gloss: 'med, och', note: `${cap(`${A.me} đi với Lan`)}: jag går med Lan.` }],
    ['nhưng', 'men', { p: 2 }],
    ['hay', 'eller', { p: 2, gloss: 'eller (i frågor)', note: 'Cà phê hay trà? Kaffe eller te? hay betyder också bra, intressant: hay quá!' }],
    ['của', 'av', { p: 2, gloss: '-s, av (ägande)', note: `bạn gái của ${A.me}: min flickvän. Ofta faller của bort: ba má ${A.me}, mina föräldrar.` }],
    ['một chút', 'lite', { p: 1, gloss: 'lite, en stund', note: 'I söder också chút xíu, eller bara xíu: chờ xíu, vänta lite.' }],
    ['nhiều', 'mycket', { p: 1, gloss: 'mycket, många' }],
    ['ít', 'lite', { p: 2, gloss: 'lite, få', note: 'ít thôi: bara lite.' }],
    ['thêm', 'mer', { p: 1, gloss: 'mer, extra', note: `Före ordet: ${cap(`cho ${A.me} xin thêm cơm ạ`)}, kan jag få lite mer ris?` }],
    ['thôi', 'bara', { p: 1, gloss: 'bara; det räcker', note: `Sist: một chút thôi, bara lite. Först: det räcker, nej tack: Thôi, ${A.me} no rồi.` }],
    ['mọi người', 'alla', { p: 2, gloss: 'alla (människor)', note: 'Chào mọi người! Hej allihop!' }],
    ['tôi', 'jag', { p: 2, gloss: 'jag (neutralt)', note: `Neutralt, till främlingar och i skrift. Med äldre släktingar kallar du dig ${A.me}.` }],
    ['tui', 'jag', { p: 2, gloss: 'jag (vardagligt, söder)', note: 'Söderns vardagliga tôi, bland vänner och jämnåriga.' }],
    ['mình', 'vi', { p: 2, gloss: 'vi, jag (nära)', note: 'Vi, du och jag: Mình đi nha! Ska vi gå? Mellan två som står varandra nära också jag eller du.' }],
    ['nó', 'han', { p: 2, gloss: 'han, hon, den (om yngre och saker)', note: 'Om barn, djur och saker, och om den som är yngre. Aldrig om äldre: det låter nedlåtande.' }],
    ['ảnh', 'han', { p: 2, gloss: 'han (om anh)', note: 'I söder blir anh ấy ofta ảnh, med frågetonen. Likadant chỉ (chị ấy), cổ (cô ấy), ổng (ông ấy) och bả (bà ấy).' }],
    ['khi nào', 'när', { p: 2, note: 'I söder också chừng nào, om det som ska hända, och hồi nào, om det som har hänt.' }],
    ['làm sao', 'hur', { p: 2, gloss: 'hur (gör man)', note: 'Làm sao đi tới đó? Hur kommer man dit?' }],
    ['kia', 'där borta', { p: 2, note: 'cái kia: den där borta.' }],
    ['phải', 'måste', { p: 2, gloss: 'måste; rätt', note: 'Före verbet: måste, phải đi, måste gå. Phải không? Eller hur? Không phải: det stämmer inte.' }],
    ['nên', 'borde', { p: 2, gloss: 'borde; därför', note: 'Före verbet: borde. Mellan två led: så, därför.' }],
    ['có thể', 'kan', { p: 2, gloss: 'kan (kanske)', note: 'Có thể mưa: det kan regna. Om vad någon kan göra säger man oftare được: nói được.' }],
    ['bị', 'drabbas', { p: 2, gloss: 'drabbas av (något dåligt)', note: `Före något dåligt som händer en: ${cap(`${A.me} bị cảm`)}, jag är förkyld.` }],
    ['vì', 'eftersom', { p: 2, gloss: 'eftersom, för att', note: 'I söder ofta tại eller tại vì: tại trời mưa, för att det regnar.' }],
    ['nếu', 'om', { p: 2, gloss: 'om (ifall)', note: 'Nếu … thì …: om … så …' }],
    ['thì', 'så', { p: 2, gloss: 'så, då', note: 'Mellan villkor och följd: nếu mưa thì ở nhà, om det regnar stannar vi hemma.' }],
    ['từ', 'från', { p: 2, note: `${cap(`${A.me} từ Thụy Điển qua`)}: jag har kommit hit från Sverige.` }],
    ['trong', 'i', { p: 2, gloss: 'i, inne i', note: 'ở trong nhà: inne i huset.' }],
    ['ngoài', 'ute', { p: 2, gloss: 'ute, utanför', note: 'ở ngoài, ute; ra ngoài, gå ut.' }],
    ['trên', 'på', { p: 2, gloss: 'på, uppe, ovanför', note: 'trên bàn: på bordet.' }],
    ['dưới', 'under', { p: 2, gloss: 'under, nere', note: 'dưới đất: på marken, på golvet.' }],
    ['trước', 'före', { p: 2, gloss: 'före, framför', note: 'trước nhà, framför huset; đi trước, gå före.' }],
    ['sau', 'efter', { p: 2, gloss: 'efter, bakom', note: 'sau nhà, bakom huset; ăn sau, äta senare.' }],
    ['hả', 'va?', { p: 2, gloss: 'va? (förvånad fråga)', note: 'Sist när du blir förvånad eller vill kolla: Vậy hả? Jaså?' }],
    ['vậy', 'så', { p: 2, gloss: 'så, så där', north: 'thế', note: 'Sao vậy? Vad är det? Vậy hả? Jaså?' }],
    ['ủa', 'oj', { p: 2, gloss: 'oj, va? (förvånat)', note: `Söderns förvånade början: Ủa, ${A.me} nói tiếng Việt được hả? Oj, kan du vietnamesiska?` }],
    ['hông', 'inte', { p: 2, gloss: 'inte (vardagligt, söder)', note: 'I snabbt tal blir không ofta hông eller hổng: hông biết, vet inte; được hông? går det?' }],
    ['tất cả', 'allt', { p: 2, gloss: 'allt, alla' }],
    ['cái', 'sak', { p: 2, gloss: 'sak; klassordet', note: 'Klassordet för de flesta saker: cái muỗng, en sked; cái này, det här.' }],
    ['hơn', 'mer än', { p: 2, gloss: 'mer än, -are', note: 'Efter ordet: ngon hơn, godare; lớn hơn, större.' }],
    ['nhất', 'mest', { p: 2, gloss: 'mest, -ast', note: 'Efter ordet: ngon nhất, godast.' }],
    ['mỗi', 'varje', { p: 2, note: 'mỗi ngày: varje dag.' }],
    ['tụi mình', 'vi', { p: 3, gloss: 'vi (vardagligt, söder)', north: 'chúng mình', note: 'tụi är söderns chúng, flera: tụi mình, vi; tụi nó, de.' }],
    ['họ', 'de', { p: 3, gloss: 'de (om andra)', note: 'họ är också efternamnet: Nguyễn, Trần, Lê.' }],
    ['ổng', 'han', { p: 3, gloss: 'han (om ông)', note: 'ông ấy, om en äldre man. Vardagligt; artigare är ông ấy.' }],
    ['bả', 'hon', { p: 3, gloss: 'hon (om bà)', note: 'bà ấy, om en äldre kvinna. Vardagligt; artigare är bà ấy.' }],
    ['cổ', 'hon', { p: 3, gloss: 'hon (om cô)', note: 'cô ấy, om en kvinna i föräldrarnas ålder eller en ung kvinna.' }],
    ['nè', 'här', { p: 3, gloss: 'här!, titta! (söder)', note: 'Söderns này, sist: Đây nè! Här är det!' }],
    ['người ta', 'man', { p: 3, gloss: 'man, folk', note: 'Người ta nói …: det sägs att …' }],
  ]),
  ...G('basics', 'adv', null, [
    ['rồi', 'redan', { p: 1, gloss: 'redan, klart', note: `Efter verbet säger det att något har hänt: ${cap(`${A.me} ăn rồi`)} = Jag har ätit.` }],
    ['rất', 'mycket', { p: 2, gloss: 'mycket (före ordet)', note: 'Före ordet: rất ngon. I tal hellre lắm eller quá efter: ngon lắm.' }],
    ['lắm', 'mycket', { p: 1, gloss: 'mycket (efter ordet)', note: 'Efter ordet: ngon lắm, mycket gott.' }],
    ['quá', 'väldigt', { p: 1, gloss: 'väldigt, för', note: 'Efter ordet: ngon quá!, vad gott! Före ordet: för, quá cay, för stark.' }],
    ['cũng', 'också', { p: 1, note: `Före verbet: ${cap(`${A.me} cũng thích`)}, jag tycker också om det.` }],
    ['nữa', 'mer', { p: 2, gloss: 'mer, till', note: 'Sist: Ăn nữa đi! Ät mer! Một ly nữa: ett glas till.' }],
    ['ở đây', 'här', { p: 2, note: 'ở är i, på: ở đây, här; ở đó, där.' }],
    ['hơi', 'lite', { p: 2, gloss: 'lite (för)', note: 'Före ordet: hơi cay, lite stark.' }],
    ['chỉ', 'bara', { p: 2, note: 'Ofta med thôi sist: chỉ một chút thôi, bara lite.' }],
    ['luôn', 'alltid', { p: 2, gloss: 'alltid; direkt', note: 'Före verbet: alltid, också luôn luôn. I söder ofta efter verbet: direkt, med en gång: đi luôn, gå direkt.' }],
    ['đang', 'håller på', { p: 2, gloss: 'håller på att', note: `Före verbet: ${cap(`${A.me} đang ăn`)}, jag äter just nu.` }],
    ['sẽ', 'ska', { p: 2, note: 'Före verbet: sẽ đi, ska gå.' }],
    ['đã', 'har', { p: 2, gloss: 'har (redan gjort)', note: `Före verbet: det har hänt. I tal räcker oftast rồi sist: ${cap(`${A.me} ăn rồi`)}.` }],
    ['sắp', 'snart', { p: 2, gloss: 'snart, strax', note: 'Sắp tới rồi! Snart framme!' }],
    ['vừa', 'nyss', { p: 2, gloss: 'nyss, just', note: `Före verbet: vừa tới, har just kommit. Också mới: ${cap(`${A.me} mới tới`)}.` }],
    ['lại', 'igen', { p: 2, gloss: 'igen, tillbaka', note: 'Efter verbet: nói lại, säga igen.' }],
    ['chắc', 'nog', { p: 2, gloss: 'nog, säkert', note: 'Chắc vậy: antagligen. Chắc chắn: helt säkert.' }],
  ]),

  // ---------- everyday verbs ----------
  ...G('actions', 'verb', null, [
    ['ăn', 'äta', { p: 1, kind: 'act|done', vf: ['äter', 'åt', 'ätit'] }],
    ['uống', 'dricka', { p: 1, kind: 'act', vf: ['dricker', 'drack', 'druckit'] }],
    ['ngủ', 'sova', { p: 1, kind: 'act', vf: ['sover', 'sov', 'sovit'] }],
    ['dậy', 'vakna', { p: 1, kind: 'done', vg: 1, gloss: 'vakna, gå upp' }],
    ['tắm', 'duscha', { p: 1, kind: 'act|done', vg: 1, gloss: 'duscha, bada', note: 'tắm är att tvätta sig, i dusch eller bad. I värmen duschar man ofta flera gånger om dagen.' }],
    ['đi', 'gå', { p: 1, kind: 'act', vf: ['går', 'gick', 'gått'], gloss: 'gå, åka', note: 'Sist i en mening är đi en uppmaning: Ăn đi! Ät nu!' }],
    ['nói chuyện', 'prata', { p: 1, kind: 'act', vg: 1, gloss: 'prata, småprata' }],
    ['nói', 'säga', { p: 1, vf: ['säger', 'sa', 'sagt'], gloss: 'säga, tala', nc: 1, ex: [cap(`${A.me} nói tiếng Việt được một chút.`), 'Jag kan tala lite vietnamesiska.'] }],
    ['hiểu', 'förstå', { p: 1, vf: ['förstår', 'förstod', 'förstått'], nc: 1, ex: [cap(`dạ, ${A.me} hiểu rồi ạ.`), 'Ja, nu förstår jag.'] }],
    ['thích', 'tycka om', { p: 1, vg: 2, obj: 'det', nc: 1, ex: [cap(`${A.me} thích lắm.`), 'Jag tycker mycket om det.'] }],
    ['muốn', 'vilja', { p: 1, vf: ['vill', 'ville', 'velat'], nc: 1, ex: [cap(`${A.me} muốn đi ngủ.`), 'Jag vill gå och lägga mig.'] }],
    ['về', 'åka hem', { p: 1, kind: 'act', vg: 2, gloss: 'åka hem, komma hem', note: `Hem, dit man hör till: về nhà, hem; về quê, till hembyn. När du går: ${cap(`${A.me} về ạ`)}.` }],
    ['tới', 'komma', { p: 2, vf: ['kommer', 'kom', 'kommit'], gloss: 'komma (fram)', note: 'Söderns vanliga ord; đến betyder detsamma. Också till: từ sáng tới tối, från morgon till kväll.' }],
    ['vô', 'gå in', { p: 2, vf: ['går', 'gick', 'gått'], gloss: 'gå in, komma in', north: 'vào', note: 'Söderns uttal av vào. Vô nhà đi! Kom in!' }],
    ['ngồi', 'sitta', { p: 1, kind: 'act', vf: ['sitter', 'satt', 'suttit'], note: 'Ngồi đi! Sätt dig! Vô nhà ngồi chơi: kom in och sitt en stund.' }],
    ['nghỉ', 'vila', { p: 1, kind: 'act', vg: 1, gloss: 'vila, ta ledigt', note: 'nghỉ một chút, vila en stund; nghỉ làm, vara ledig från jobbet.' }],
    ['chờ', 'vänta', { p: 2, vg: 1, note: 'Söderns vanliga ord; đợi betyder detsamma. Chờ chút! Vänta lite!' }],
    ['đi ngủ', 'lägga sig', { p: 1, vf: ['lägger', 'la', 'lagt'], gloss: 'gå och lägga sig', nc: 1, ex: [cap(`${A.me} đi ngủ đây ạ.`), 'Nu går jag och lägger mig.'] }],
    ['đi vệ sinh', 'gå på toaletten', { p: 1, kind: 'done', vf: ['går', 'gick', 'gått'], note: `Artigt vid bordet: ${cap(`${A.me} xin phép đi vệ sinh ạ`)}. Toaletten heter nhà vệ sinh.` }],
    ['làm', 'göra', { p: 1, vf: ['gör', 'gjorde', 'gjort'], gloss: 'göra, arbeta', nc: 1, note: `Làm gì? Vad gör du? Om jobbet: ${cap(`${A.me} làm ở …`)}, jag jobbar på …` }],
    ['gặp', 'träffa', { p: 2, vg: 1, gloss: 'träffa, möta', nc: 1, ex: [cap(`${A.me} rất vui được gặp ${A.you} ạ.`), 'Jag är så glad att få träffa er.'] }],
    ['thăm', 'hälsa på', { p: 1, vg: 1, gloss: 'hälsa på, besöka', ex: [cap(`${A.me} qua Việt Nam thăm gia đình.`), 'Jag reser till Vietnam och hälsar på familjen.'] }],
    ['ở', 'bo', { p: 1, vg: 3, gloss: 'bo, vara (någonstans)', note: `Också i, på: ở Sài Gòn, i Saigon. ${cap(`${A.me} ở Thụy Điển`)}: jag bor i Sverige.` }],
    ['biết', 'veta', { p: 1, vf: ['vet', 'visste', 'vetat'], gloss: 'veta, kunna', note: 'Före ett verb: kunna. Biết bơi không? Kan du simma? Không biết: vet inte.' }],
    ['nghe', 'höra', { p: 2, vg: 2, gloss: 'höra, lyssna', note: 'Nghe không? Hör du? Nghe nói …: det sägs att …' }],
    ['coi', 'se på', { p: 2, vf: ['ser', 'såg', 'sett'], gloss: 'se på, titta på', north: 'xem', note: 'Söderns xem: coi tivi, titta på tv. Coi chừng! Se upp!' }],
    ['thấy', 'se', { p: 2, vf: ['ser', 'såg', 'sett'], gloss: 'se; tycka', note: 'Thấy không? Ser du? Thấy sao? Vad tycker du?' }],
    ['học', 'plugga', { p: 1, vg: 1, gloss: 'lära sig, plugga', ex: [cap(`${A.me} đang học tiếng Việt.`), 'Jag håller på att lära mig vietnamesiska.'] }],
    ['cần', 'behöva', { p: 2, vg: 2, note: `${cap(`${A.me} cần …`)}: jag behöver … Không cần đâu! Det behövs inte!` }],
    ['mua', 'köpa', { p: 2, vg: 2, ex: [cap(`${A.me} mua cái này.`), 'Jag köper den här.'] }],
    ['lấy', 'ta', { p: 2, vf: ['tar', 'tog', 'tagit'], gloss: 'ta, hämta', nc: 1, note: 'lấy thêm: ta mer. lấy vợ: gifta sig (om mannen); lấy chồng (om kvinnan).' }],
    ['cho', 'ge', { p: 1, vf: ['ger', 'gav', 'gett'], gloss: 'ge; åt, till', nc: 1, note: `${cap(`cho ${A.me} xin …`)}: kan jag få …? Efter ett verb: åt någon, mua cho má, köpa åt mamma.` }],
    ['mời', 'bjuda', { p: 1, vf: ['bjuder', 'bjöd', 'bjudit'], gloss: 'bjuda, be (artigt)', nc: 1, note: 'Innan maten bjuder de yngre de äldre att börja.', ex: [cap(`${A.me} mời ${A.you} ăn cơm ạ.`), 'Varsågoda och ät!'] }],
    ['xin phép', 'be om lov', { p: 1, vf: ['ber', 'bad', 'bett'], gloss: 'be om lov, ursäkta sig', ex: [cap(`${A.me} xin phép về trước ạ.`), 'Ursäkta, jag går hem nu.'] }],
    ['chào', 'hälsa', { p: 1, vg: 1, gloss: 'hälsa, säga hej', note: `Hälsa på de äldre när du kommer och när du går: ${cap(`${A.me} chào ${A.you} ạ`)}. Barn får höra: chào ông bà đi!` }],
    ['hỏi', 'fråga', { p: 2, vg: 1, ex: [cap(`cho ${A.me} hỏi chút ạ.`), 'Får jag fråga en sak?'] }],
    ['giúp', 'hjälpa', { p: 1, vg: 2, note: `Erbjud dig: ${cap(`để ${A.me} giúp`)}! Låt mig hjälpa till! I söder också phụ.` }],
    ['rửa chén', 'diska', { p: 1, vg: 1, north: 'rửa bát', ex: [cap(`để ${A.me} rửa chén cho.`), 'Låt mig diska.'] }],
    ['chụp hình', 'ta kort', { p: 1, kind: 'act', vf: ['tar', 'tog', 'tagit'], gloss: 'ta kort, fotografera', north: 'chụp ảnh' }],
    ['thử', 'prova', { p: 1, kind: 'act', vg: 1, gloss: 'prova, smaka', note: 'Efter verbet: ăn thử, smaka; mặc thử, prova kläder. Ăn thử đi! Smaka!' }],
    ['ngủ trưa', 'sova middag', { p: 2, kind: 'act|done', vf: ['sover', 'sov', 'sovit'], note: 'Efter lunch vilar nästan alla en stund i värmen.' }],
    ['đi dạo', 'ta en promenad', { p: 2, kind: 'act', vf: ['tar', 'tog', 'tagit'] }],
    ['đi bộ', 'gå till fots', { p: 2, kind: 'act', vf: ['går', 'gick', 'gått'] }],
    ['đi chơi', 'hitta på något', { p: 2, kind: 'act', vg: 1, gloss: 'gå ut, hitta på något', note: 'Att gå ut för nöjes skull: en utflykt, ett besök, en kaffe. Đi chơi đâu? Vart ska ni?' }],
    ['đi chợ', 'handla', { p: 2, kind: 'act', vg: 1, gloss: 'handla (mat), gå till marknaden', note: 'På marknaden, chợ, handlar man mat, ofta tidigt på morgonen.' }],
    ['đánh răng', 'borsta tänderna', { p: 2, kind: 'done', vg: 1 }],
    ['rửa tay', 'tvätta händerna', { p: 2, kind: 'done', vg: 1 }],
    ['thay đồ', 'byta om', { p: 2, kind: 'done', vg: 2, note: 'đồ är kläder i söder.' }],
    ['giặt đồ', 'tvätta kläderna', { p: 2, kind: 'done', vg: 1, gloss: 'tvätta (kläder)' }],
    ['gọi điện', 'ringa', { p: 2, kind: 'done', vg: 2, note: 'gọi điện cho má: ringa mamma.' }],
    ['qua', 'komma över', { p: 2, vf: ['kommer', 'kom', 'kommit'], gloss: 'komma över, åka över', north: 'sang', note: `I söder: qua nhà, komma hem till någon; ${cap(`${A.me} qua Việt Nam`)}, jag reser till Vietnam.` }],
    ['ra', 'gå ut', { p: 2, vf: ['går', 'gick', 'gått'], gloss: 'gå ut, komma ut', note: 'ra ngoài, gå ut; ra chợ, gå bort till marknaden.' }],
    ['lên', 'gå upp', { p: 2, vf: ['går', 'gick', 'gått'], gloss: 'gå upp, åka upp', note: 'lên lầu, gå upp en trappa; lên xe, stiga på.' }],
    ['xuống', 'gå ner', { p: 2, vf: ['går', 'gick', 'gått'], gloss: 'gå ner, åka ner', note: 'xuống xe, kliva av; xuống miền Tây, åka ner till Mekongdeltat.' }],
    ['đứng', 'stå', { p: 2, vf: ['står', 'stod', 'stått'], note: 'đứng dậy: resa sig.' }],
    ['nằm', 'ligga', { p: 2, vf: ['ligger', 'låg', 'legat'], note: 'nằm võng, ligga i hängmattan: söderns sätt att vila.' }],
    ['đón', 'hämta', { p: 2, vg: 1, gloss: 'hämta (någon), möta', note: 'đón ở sân bay: hämta på flygplatsen.' }],
    ['đưa', 'räcka', { p: 2, vg: 2, gloss: 'räcka, ge; följa', nc: 1, note: 'Räck saker till äldre med båda händerna. đưa đi: följa eller skjutsa någon.' }],
    ['chở', 'skjutsa', { p: 2, vg: 1, gloss: 'skjutsa (på moped)', note: 'Oftast på moped: chở bà đi chợ, skjutsa mormor till marknaden.' }],
    ['mặc', 'ha på sig', { p: 2, vf: ['har', 'hade', 'haft'], gloss: 'ha på sig, ta på sig', note: 'mặc đồ, klä på sig; mặc thử, prova kläder.' }],
    ['nấu ăn', 'laga mat', { p: 2, vg: 1, note: 'nấu är koka: nấu cơm, koka ris.' }],
    ['dọn dẹp', 'städa', { p: 2, vg: 1, note: 'dọn cơm, duka fram maten; dọn dẹp, städa.' }],
    ['phụ', 'hjälpa till', { p: 2, vg: 2, gloss: 'hjälpa till (söder)', note: `Söderns vardagliga ord: ${cap(`để ${A.me} phụ`)}, låt mig hjälpa till.` }],
    ['mở', 'öppna', { p: 2, vg: 1, gloss: 'öppna; sätta på', note: 'Också sätta på: mở đèn, tänd lampan; mở quạt, sätt på fläkten. I norr säger man bật.' }],
    ['đóng', 'stänga', { p: 2, vg: 2, note: 'đóng cửa: stäng dörren.' }],
    ['tắt', 'stänga av', { p: 2, vg: 2, gloss: 'stänga av, släcka', note: 'tắt đèn: släck lampan.' }],
    ['bán', 'sälja', { p: 2, vf: ['säljer', 'sålde', 'sålt'], note: 'Ở đây có bán … không? Säljer ni …?' }],
    ['trả', 'betala', { p: 2, vg: 1, gloss: 'betala; lämna tillbaka', note: 'trả tiền, betala; trả lại, lämna tillbaka.' }],
    ['xài', 'använda', { p: 2, vg: 2, gloss: 'använda; spendera', north: 'dùng', note: 'Söderns vardagliga ord; dùng betyder detsamma. xài tiền: göra av med pengar.' }],
    ['mang', 'ta med', { p: 2, vf: ['tar', 'tog', 'tagit'], gloss: 'ta med, bära', note: 'mang theo: ta med sig. I söder också đem.' }],
    ['kêu', 'ropa', { p: 2, vg: 1, gloss: 'ropa på, kalla på; beställa', north: 'gọi', note: 'Söderns gọi: Má kêu kìa! Mamma ropar på dig. kêu món: beställa mat.' }],
    ['nhìn', 'titta', { p: 2, vg: 1, note: 'Nhìn kìa! Titta där!' }],
    ['đọc', 'läsa', { p: 2, vg: 2, note: 'đọc sách: läsa en bok.' }],
    ['viết', 'skriva', { p: 2, vf: ['skriver', 'skrev', 'skrivit'], note: `Viết giùm ${A.me} được không ạ? Kan ${A.youSv} skriva det åt mig? giùm är söderns ord för åt någon.` }],
    ['dạy', 'lära', { p: 2, vg: 2, gloss: 'lära (någon), undervisa', note: `Dạy ${A.me} nói … được không ạ? Kan ${A.youSv} lära mig att säga …?` }],
    ['nhớ', 'minnas', { p: 2, vf: ['minns', 'mindes', 'mints'], gloss: 'minnas; sakna', note: 'Både minnas och sakna: nhớ nhà, längta hem.' }],
    ['quên', 'glömma', { p: 2, vg: 2, note: `${cap(`${A.me} quên rồi`)}: jag har glömt.` }],
    ['nghĩ', 'tänka', { p: 2, vg: 2, gloss: 'tänka, tro', note: `${cap(`${A.me} nghĩ là được`)}: jag tror att det går.` }],
    ['thương', 'älska', { p: 2, vg: 1, gloss: 'älska, hålla av (söder)', nc: 1, note: `I söder kärleken till familjen och den man håller av: ${cap(`${A.me} thương ba má`)}. yêu är mer romantiskt.` }],
    ['yêu', 'älska', { p: 2, vg: 1, gloss: 'älska (romantiskt)', nc: 1, ex: ['Anh yêu em.', 'Jag älskar dig.'] }],
    ['cười', 'skratta', { p: 2, vg: 1, gloss: 'skratta, le', note: 'Man ler och skrattar också när man är generad, inte bara när något är roligt.' }],
    ['chơi', 'leka', { p: 2, vg: 2, gloss: 'leka, spela', note: 'chơi với con nít, leka med barnen; chơi bài, spela kort.' }],
    ['nhậu', 'dricka ihop', { p: 2, vf: ['dricker', 'drack', 'druckit'], gloss: 'dricka öl ihop (med tilltugg)', nc: 1, note: 'Männen i familjen bjuder gärna in dig: öl med is och smårätter. Man skålar ofta: Một, hai, ba, dô!' }],
    ['hát', 'sjunga', { p: 2, vf: ['sjunger', 'sjöng', 'sjungit'], note: 'På fester blir det ofta karaoke: Hát một bài đi! Sjung en sång!' }],
    ['bắt đầu', 'börja', { p: 2, vg: 1, note: 'bắt đầu học: börja plugga.' }],
    ['xong', 'bli klar', { p: 2, vf: ['blir', 'blev', 'blivit'], gloss: 'bli klar; klar', note: 'Xong chưa? Är du klar? Xong rồi! Klart!' }],
    ['tìm', 'leta', { p: 2, vg: 1, gloss: 'leta efter, söka', note: 'Tìm gì vậy? Vad letar du efter?' }],
    ['cưới', 'gifta sig', { p: 2, vg: 2, nc: 1, note: 'De frågar säkert: Chừng nào cưới? När ska ni gifta er? Bröllopet heter đám cưới.' }],
    ['rửa mặt', 'tvätta ansiktet', { p: 3, kind: 'done', vg: 1 }],
    ['hút thuốc', 'röka', { p: 3, vg: 2, note: `${cap(`${A.me} không hút thuốc`)}: jag röker inte.` }],
    ['mất', 'tappa bort', { p: 3, vg: 1, gloss: 'tappa bort; gå bort; ta (tid)', note: 'Ông mất rồi: farfar har gått bort. Mất hai tiếng: det tar två timmar.' }],
    ['kể', 'berätta', { p: 3, vg: 1, note: 'kể chuyện: berätta en historia.' }],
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
