// Patterns, most useful first (the ORDER at the end is the "most useful" ranking).
//
// Each pattern has one block in the app and one or more variants: different common ways to
// say the same thing, or the same thing said to someone else. A variant has
//   vi / sv  how it is shown (Vietnamese, Swedish)
//   to       who it is said to: elder (the default: her parents' generation), grand (her
//            grandparents, ông bà), peer, partner (his girlfriend), child
//   ex       fixed example sentences [vietnamese, swedish]
//   t        templates [vietnamese, swedish] combined with your words (see js/combine.js)
//   slot     which words fit the gap (type:kind|kind, "!count" for countable words only).
//            Defaults to the pattern's slot.
//   note     optional tip, in Swedish
//
// The forms of address come from data/address.js (A.me, A.you, A.youF, A.youM, A.youSv),
// never spelled out, so one edit there changes every sentence. Templates may start in lower
// case: fill() gives the sentence its capital; fixed text uses cap().

import { ADDRESS as A } from './address.js';
import { capVi as cap } from '../js/viet.js';

export const GROUPS = { family: 'Familjen', everyday: 'Vardag', time: 'Verb och tid', questions: 'Frågor', connectors: 'Bindeord' };

const FAMILY = [
  {
    id: 'greet', vi: cap(`${A.me} chào ${A.you} ạ`), sv: 'Hej! (till äldre)', slot: 'noun:elder',
    variants: [
      {
        vi: cap(`${A.me} chào ${A.you} ạ`), sv: 'Hej! (till äldre)',
        note: `Så hälsar du på äldre släktingar, när du kommer och när du går. Du kallar dig ${A.me} och dem ${A.youF} (en kvinna) och ${A.youM} (en man); ạ sist gör det artigt.`,
        ex: [[cap(`${A.me} chào ${A.youF} ạ.`), 'Hej! (till en kvinna)'], [cap(`${A.me} chào ${A.youM} ạ.`), 'Hej! (till en man)']],
        t: [],
      },
      {
        vi: cap(`${A.me} chào ông bà ạ`), sv: 'Hej! (till far- och morföräldrar)', to: 'grand',
        note: 'ông är farfar eller morfar, bà farmor eller mormor. Med dem kan du också kalla dig cháu, barnbarn.',
        ex: [[cap(`${A.me} chào ông bà ạ.`), 'Hej, farmor och farfar!'], [cap(`${A.me} chào bà ạ.`), 'Hej, mormor!']],
        t: [],
      },
      {
        vi: cap(`${A.me} chào ___ ạ`), sv: 'Hej, ___!',
        note: 'Hälsa med ordet för släktingen: dì, cậu, bác …',
        ex: [[cap(`${A.me} chào dì ạ.`), 'Hej, moster!']],
        t: [[`${A.me} chào {w} ạ.`, 'Hej, {w}!']],
      },
    ],
  },
  {
    id: 'eaten', vi: 'Ăn cơm chưa?', sv: 'Har du ätit?', slot: 'verb:done',
    variants: [
      {
        vi: 'Ăn cơm chưa?', sv: 'Har du ätit?',
        note: 'En vardaglig hälsning, ungefär ”hur är det?”. De äldre frågar dig, och du svarar med rồi (ja, redan) eller chưa (inte än).',
        ex: [[cap(`${A.me} ăn cơm chưa?`), 'Har du ätit?'], [`Dạ, ${A.me} ăn rồi ạ.`, 'Ja, jag har ätit.'], [`Dạ, ${A.me} chưa ăn ạ.`, 'Nej, inte än.']],
        t: [],
      },
      {
        vi: cap(`${A.you} ăn cơm chưa ạ?`), sv: `Har ${A.youSv} ätit?`,
        note: 'Samma fråga till de äldre, med ạ sist.',
        ex: [[cap(`${A.you} ăn cơm chưa ạ?`), `Har ${A.youSv} ätit?`], [cap(`${A.youF} ăn cơm chưa ạ?`), 'Har du ätit?']],
        t: [],
      },
      {
        vi: '___ chưa?', sv: 'Har du ___?',
        note: 'chưa sist frågar om något redan har hänt.',
        ex: [[cap(`${A.me} tắm chưa?`), 'Har du duschat?'], [`Dạ, ${A.me} tắm rồi ạ.`, 'Ja, jag har duschat.']],
        t: [[`${A.me} {w} chưa?`, 'Har du {w:sup}?'], [`dạ, ${A.me} {w} rồi ạ.`, 'Ja, jag har {w:sup}.'], [`dạ, ${A.me} chưa {w} ạ.`, 'Nej, jag har inte {w:sup} än.']],
      },
    ],
  },
];

const EVERYDAY = [
  {
    id: 'want', vi: cap(`${A.me} muốn ___`), sv: 'Jag vill ___', slot: 'verb:act',
    variants: [
      {
        vi: cap(`${A.me} muốn ___`), sv: 'Jag vill ___',
        note: 'muốn står före verbet, som vill på svenska. Verbet ändras aldrig.',
        ex: [[cap(`${A.me} muốn nghỉ một chút.`), 'Jag vill vila en stund.'], [cap(`${A.me} muốn đi ngủ.`), 'Jag vill gå och lägga mig.']],
        t: [[`${A.me} muốn {w}.`, 'Jag vill {w}.'], [`${A.me} không muốn {w}.`, 'Jag vill inte {w}.'], [`${A.you} muốn {w} không ạ?`, `Vill ${A.youSv} {w}?`]],
      },
      {
        vi: cap(`${A.me} muốn ăn ___`), sv: 'Jag vill äta ___', slot: 'noun:food',
        note: 'Räknar du, kommer một och klassordet först: một trái xoài, một ổ bánh mì.',
        ex: [[cap(`${A.me} muốn ăn phở.`), 'Jag vill äta nudelsoppa.']],
        t: [[`${A.me} muốn ăn {w:mot}.`, 'Jag vill äta {w:en}.']],
      },
      {
        vi: cap(`${A.me} muốn uống ___`), sv: 'Jag vill dricka ___', slot: 'noun:drink',
        ex: [[cap(`${A.me} muốn uống nước.`), 'Jag vill dricka vatten.']],
        t: [[`${A.me} muốn uống {w:mot}.`, 'Jag vill dricka {w:en}.'], [`${A.you} muốn uống {w:mot} không ạ?`, `Vill ${A.youSv} ha {w:en}?`]],
      },
      {
        vi: cap(`cho ${A.me} xin ___`), sv: 'Kan jag få ___?', slot: 'noun:food|drink|table',
        note: `Det artiga sättet att be om något, med ạ sist till äldre. Lägg till thêm för mer: ${cap(`cho ${A.me} xin thêm cơm ạ`)}.`,
        ex: [[cap(`cho ${A.me} xin ly nước ạ.`), 'Kan jag få ett glas vatten?'], [cap(`cho ${A.me} xin thêm cơm ạ.`), 'Kan jag få lite mer ris?']],
        t: [[`cho ${A.me} xin {w:cl} ạ.`, 'Kan jag få {w:cl}?']],
      },
    ],
  },
  {
    id: 'like', vi: cap(`${A.me} thích ___`), sv: 'Jag tycker om ___', slot: 'noun:food|drink',
    variants: [
      {
        vi: cap(`${A.me} thích ___`), sv: 'Jag tycker om ___',
        note: 'Säger du det i allmänhet räcker ordet ensamt, utan klassord.',
        ex: [[cap(`${A.me} thích cà phê sữa đá.`), 'Jag tycker om iskaffe med mjölk.'], [cap(`${A.me} thích ăn cay không?`), 'Tycker du om stark mat?']],
        t: [[`${A.me} thích {w}.`, 'Jag tycker om {w:gen}.'], [`${A.me} không thích {w}.`, 'Jag tycker inte om {w:gen}.'], [`${A.you} thích {w} không ạ?`, `Tycker ${A.youSv} om {w:gen}?`]],
      },
      {
        vi: cap(`${A.me} thích ___ lắm`), sv: 'Jag tycker mycket om ___',
        note: 'lắm efter ordet förstärker: mycket.',
        ex: [[cap(`${A.me} thích món này lắm.`), 'Jag tycker mycket om den här rätten.']],
        t: [[`${A.me} thích {w} lắm.`, 'Jag tycker mycket om {w:gen}.']],
      },
    ],
  },
  {
    id: 'understand', vi: cap(`${A.me} không hiểu`), sv: 'Jag förstår inte',
    variants: [
      {
        vi: cap(`${A.me} không hiểu`), sv: 'Jag förstår inte',
        note: 'không före verbet: inte. Till äldre lägger du till ạ sist.',
        ex: [[cap(`${A.me} không hiểu ạ.`), 'Jag förstår inte.'], [`Dạ, ${A.me} hiểu rồi ạ.`, 'Ja, nu förstår jag.']],
        t: [],
      },
      {
        vi: cap(`${A.you} nói chậm chậm được không ạ?`), sv: `Kan ${A.youSv} prata lite långsammare?`,
        note: 'Ett dubblat ord mildrar: chậm chậm, lite långsamt.',
        ex: [[cap(`${A.you} nói chậm chậm được không ạ?`), `Kan ${A.youSv} prata lite långsammare?`], [cap(`${A.youF} nói lại được không ạ?`), 'Kan du säga det igen?']],
        t: [],
      },
      {
        vi: 'Cái này tiếng Việt gọi là gì?', sv: 'Vad heter det här på vietnamesiska?',
        ex: [['Cái này tiếng Việt gọi là gì ạ?', 'Vad heter det här på vietnamesiska?'], ['Cái này là cái muỗng.', 'Det här är en sked.']],
        t: [],
      },
    ],
  },
];

const QUESTIONS = [
  {
    id: 'isthere', vi: 'Có ___ không?', sv: 'Finns det ___?', slot: 'noun:food|drink|table',
    variants: [
      {
        vi: 'Có ___ không?', sv: 'Finns det ___?',
        note: 'có … không runt ordet gör en ja- eller nej-fråga. Svara có (ja) eller không (nej), gärna med dạ först.',
        ex: [['Có nước đá không?', 'Finns det is?'], ['Dạ, có.', 'Ja, det finns.']],
        t: [['có {w} không?', 'Finns det {w:gen}?'], ['ở đây có {w} không?', 'Finns det {w:gen} här?']],
      },
      {
        vi: 'Có ___ không?', sv: 'Är det ___?', slot: 'adj:taste',
        note: 'Med ett beskrivande ord: är det …? I söder hörs ofta bara … không?',
        ex: [['Có cay không?', 'Är det starkt?'], [`Ngon không ${A.me}?`, 'Är det gott?']],
        t: [['có {w} không?', 'Är det {w:t}?'], ['có {w} lắm không?', 'Är det väldigt {w:t}?']],
      },
    ],
  },
];

export const PATTERNS = [
  ...FAMILY.map((p) => ({ ...p, group: 'family' })),
  ...EVERYDAY.map((p) => ({ ...p, group: 'everyday' })),
  ...QUESTIONS.map((p) => ({ ...p, group: 'questions' })),
];

// "Most useful" order: what he needs first on a visit to her family.
export const ORDER = ['greet', 'eaten', 'want', 'like', 'isthere', 'understand'];
PATTERNS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
