// The grammar book (Grammatik): Swedish pages with Southern Vietnamese examples, chapter by
// chapter in the spec's order; js/guideview.js draws them. A page has id, chapter, icon, title, sub and blocks,
// one kind per block:
//   p      a paragraph            list   a bulleted list        table  { head, rows }, at most 4 columns
//   ex     examples [vi, sv]      tip    the one tip            alphabet  the letters page (data/alfabet.js)
// In any text *x* shows as bold; the speaker reads an example without the stars.
// A cross-reference reads "sidan *Titel*" and names another page.
//
// Every example is said to an older relative of her parents' generation unless its Swedish
// ends by saying who else hears it: (till en främling), (bland jämnåriga), (till din flickvän),
// (till ett barn), (till barnen), (till en yngre). An older relative's line to him ends with
// (en äldre frågar dig) or (en äldre säger till dig): Con ăn cơm chưa?, where con is "du".
// tests/bok.test.js keeps these lists. The default forms of address come from data/address.js
// (A.me, A.you …), as in the words and patterns, so the book's model sentences change with
// them. The Tilltal chapter explains the address words themselves, so its prose and tables
// name them.

import { ADDRESS as A } from './address.js';
import { capVi as cap } from '../js/viet.js';

const SOUNDS = 'Ljud och bokstäver';
const SENTENCE = 'Meningen';
const ADDRESSING = 'Tilltal';
const NOUNS = 'Substantiv och beskrivningar';
const QUESTIONS = 'Frågor och nej';
const TIME = 'Verb och tid';
const LONGER = 'Längre meningar';

export const BOK = [
  // ---------- Ljud och bokstäver ----------
  {
    id: 'letters',
    chapter: SOUNDS,
    icon: '🔤',
    title: 'Bokstäver och toner',
    sub: '29 bokstäver, ljuden i söder och sex toner',
    blocks: [{ alphabet: true }],
  },
  {
    id: 'tones',
    chapter: SOUNDS,
    icon: '🎵',
    title: 'Tonerna',
    sub: 'Fem tecken, sex toner – fem i söder',
    blocks: [
      { p: 'Varje stavelse skrivs för sig och har sin egen ton: *cà phê* har två. Tonen hör till ordet lika mycket som bokstäverna. Ett annat tecken ger ett annat ord: *ma*, *mà* och *má* är tre olika ord. Tecknet står på vokalen, och utan tecken är tonen jämn.' },
      {
        table: {
          head: ['Tecken', 'Namn', 'Så låter det i söder'],
          rows: [
            ['a', 'ngang', 'jämnt, i mellanläge'],
            ['à', 'huyền', 'sjunker mjukt nedåt'],
            ['á', 'sắc', 'stiger tydligt'],
            ['ả', 'hỏi', 'sjunker lite och stiger igen'],
            ['ã', 'ngã', 'precis som hỏi'],
            ['ạ', 'nặng', 'lågt, sjunker och stiger lite'],
          ],
        },
      },
      { p: 'I norr låter *hỏi* och *ngã* olika: *ngã* stiger där med ett litet knarr i rösten. I söder låter de likadant, så där hörs bara fem toner. Skillnaden finns kvar i stavningen: *sữa* (mjölk) och *sửa* (reparera) låter likadant när familjen säger dem, men olika i telefonens röst, som talar som i norr. På sidan *Bokstäver och toner* kan du lyssna på varje ton.' },
      {
        ex: [
          ['ma, mà, má, mả, mã, mạ', 'spöke, men, mamma, grav, kod, risplanta'],
          ['sữa, sửa', 'mjölk; reparera'],
          [cap(`${A.me} cám ơn ${A.you} nhiều ạ.`), 'Tack så mycket!'],
        ],
      },
      { tip: 'Lär dig tonen samtidigt som ordet, aldrig efteråt. Fel ton ger ett annat ord: *ba* är pappa, men *bà* är farmor eller mormor.' },
    ],
  },
  {
    id: 'vowels',
    chapter: SOUNDS,
    icon: '✒️',
    title: 'Vokaler med tecken',
    sub: 'ă, â, ê, ô, ơ och ư',
    blocks: [
      { p: 'Sex vokaler har ett eget tecken: en båge (*ă*), en hatt (*â*, *ê*, *ô*) eller en krok (*ơ*, *ư*). Tecknet gör bokstaven till ett annat ljud. Det är alltså inget tontecken, och en vokal kan bära båda sorterna på en gång: *phở*, *rồi*, *sữa*.' },
      {
        table: {
          head: ['Bokstav', 'Låter ungefär som', 'Exempel'],
          rows: [
            ['ă', 'a i katt, kort och snabbt', '*ăn*, äta'],
            ['â', 'e i pojke, kort', '*cần*, behöva'],
            ['ê', 'e i vet', '*về*, åka hem'],
            ['ô', 'å i båt', '*cô*, faster'],
            ['ơ', 'e i pojke, långt', '*cơm*, ris'],
            ['ư', 'o i ko, med läpparna isär som i ett leende', '*chữ*, bokstav'],
          ],
        },
      },
      { p: 'Utan tecken är *e* öppet som ä i äta, *o* öppet som o i boll och *u* som o i ko. *a* och *ă* skiljer sig mest i längd, och likaså *ơ* och *â*.' },
      {
        ex: [
          ['nam, năm', 'söder; fem, år'],
          ['thu, thư', 'höst; brev'],
          [cap(`dạ, ${A.me} ăn cơm rồi ạ.`), 'Ja, jag har ätit.'],
        ],
      },
      { tip: 'Med ett vietnamesiskt tangentbord i telefonen (telex) skriver du tecknen med två bokstäver: aw blir ă, aa â, ee ê, oo ô, ow ơ, uw ư och dd đ. Tonen skriver du med en bokstav sist i ordet: s för sắc, f för huyền, r för hỏi, x för ngã och j för nặng.' },
    ],
  },
  {
    id: 'consonants',
    chapter: SOUNDS,
    icon: '👄',
    title: 'Konsonanterna',
    sub: 'd, gi och v låter som j i söder',
    blocks: [
      { p: 'De flesta konsonanter låter ungefär som på svenska. Här är de som lurar en svensk, så som de låter i söder:' },
      {
        table: {
          head: ['Stavning', 'Låter i söder som', 'Exempel'],
          rows: [
            ['d, gi, v', 'j (v hörs också som v)', '*dạ*, *gì*, *về*'],
            ['đ', 'svenskt d', '*đi*'],
            ['r', 'ett mjukt r, utan rullning', '*rồi*'],
            ['ch', 't och j på en gång', '*chợ*'],
            ['tr', 'rt i kort, eller som ch', '*trà*'],
            ['s, x', 's (s ibland som rs i fors)', '*sông*, *xe*'],
            ['nh', 'nj i Sonja', '*nhà*'],
            ['ng, ngh', 'ng i sång, också först', '*ngon*, *nghe*'],
            ['ph', 'f', '*phở*'],
            ['th', 't med luftpuff, som i tak', '*thích*'],
            ['t', 't utan luftpuff, som i stå', '*tay*'],
            ['kh', 'ch i tyska Bach', '*không*'],
            ['qu', 'ett kort, glidande u, utan k', '*quá*'],
          ],
        },
      },
      { p: 'Före i, e och ê skriver man gh i stället för g och ngh i stället för ng, och k i stället för c (också före y). I norr låter d, gi och r som ett surrande s, och tr som ch: mer om det på sidan *Söder och norr*.' },
      {
        ex: [
          [`Vô nhà đi ${A.me}!`, 'Kom in! (en äldre säger till dig)'],
          ['Trời nóng quá!', 'Det är så varmt!'],
          ['Dạ, không sao đâu ạ.', 'Det gör inget.'],
          [cap(`${A.me} thích phở.`), 'Jag tycker om nudelsoppa.'],
        ],
      },
      { tip: '*đ* med streck är svenskt d, men *d* utan streck är j i söder. *đi* (gå) och *dì* (moster) börjar alltså med helt olika ljud.' },
    ],
  },
  {
    id: 'southnorth',
    chapter: SOUNDS,
    icon: '🧭',
    title: 'Söder och norr',
    sub: 'Varför telefonens röst låter annorlunda',
    blocks: [
      { p: 'Vietnamesiska låter olika i norr och söder, lite som skånska och stockholmska. Familjen talar som i söder. Telefonens röst talar oftast som man gör i Hanoi, i norr, och därför låter den annorlunda. Den gör inte fel; den talar bara en annan dialekt.' },
      {
        list: [
          'Tonerna: i söder låter *hỏi* och *ngã* likadant, så där finns fem toner. I norr finns sex.',
          'Först i ordet: *d*, *gi* och ofta *v* låter som j i söder. I norr låter *d*, *gi* och *r* som ett surrande s.',
          'Sist i ordet: *-n* och *-ng* låter likadant i söder, oftast som ng. Likaså *-t* och *-c*, oftast som k. Bara efter i och ê hörs n och t. I norr hålls de isär.',
          'Orden: i söder säger man *ba*, *má* och *nha*, i norr *bố*, *mẹ* och *nhé*.',
        ],
      },
      {
        ex: [
          ['Sài Gòn', 'Saigon'],
          ['mắt, mắc', 'öga; dyr (i söder)'],
          [cap(`dạ, ${A.me} không biết ạ.`), 'Det vet jag inte.'],
          [cap(`${A.me} đi chợ với Lan nha.`), 'Jag går och handlar med Lan.'],
        ],
      },
      { tip: 'Låt telefonen visa dig tonerna, och lyssna sedan på hur familjen säger samma ord. Förstår du båda klarar du dig i hela landet.' },
    ],
  },

  // ---------- Meningen ----------
  {
    id: 'wordorder',
    chapter: SENTENCE,
    icon: '↔️',
    title: 'Ordföljden',
    sub: 'Huvudordet först, det som beskriver efter',
    blocks: [
      { p: `En mening börjar som på svenska: först vem, sedan verbet, sist resten. *${cap(`${A.me} uống trà`)}*: jag dricker te. Men inne i ett uttryck är ordningen omvänd jämfört med svenskan: huvudordet kommer först och det som beskriver det efter.` },
      {
        table: {
          head: ['Vietnamesiska', 'Ord för ord', 'Svenska'],
          rows: [
            ['nhà lớn', 'hus stort', 'ett stort hus'],
            ['trà đá', 'te is', 'iste'],
            ['cà phê sữa', 'kaffe mjölk', 'kaffe med mjölk'],
            ['món này', 'rätt den här', 'den här rätten'],
          ],
        },
      },
      { p: 'Tidsord som *hôm qua* (i går) står först eller sist. På svenska byter verbet då plats: i går *handlade jag*. På vietnamesiska flyttar inget annat ord på sig.' },
      {
        ex: [
          ['Nhà vệ sinh ở đâu ạ?', 'Var är toaletten?'],
          [cap(`${A.me} thích cà phê sữa đá.`), 'Jag tycker om iskaffe med mjölk.'],
          ['Món này ngon quá!', 'Den här rätten är så god!'],
          [cap(`hôm qua ${A.me} gặp chú Ba.`), 'I går träffade jag farbror Ba.'],
        ],
      },
      { tip: 'Översätt baklänges: *cà phê đen* är kaffe svart, alltså svart kaffe.' },
    ],
  },
  {
    id: 'noendings',
    chapter: SENTENCE,
    icon: '🧱',
    title: 'Inga ändelser',
    sub: 'Ett ord har en enda form',
    blocks: [
      { p: 'Ett vietnamesiskt ord böjs aldrig. Det finns inga ändelser för plural, för bestämd form eller för tid, och verbet är detsamma vem som än gör något.' },
      {
        table: {
          head: ['Svenska', 'Vietnamesiska'],
          rows: [
            ['äta, äter, åt, har ätit', 'ăn'],
            ['stor, stort, stora', 'lớn'],
            ['en mango, mangon, mangor', 'xoài'],
          ],
        },
      },
      { p: 'Det som svenskan säger med ändelser säger vietnamesiskan med småord, eller inte alls. Tid visar man med ord som *rồi* (redan) och *ngày mai* (i morgon), antal med siffror. Oftast räcker sammanhanget.' },
      { p: 'Det gör grammatiken lätt: ett ord du har lärt dig kan du använda direkt, i varje mening. Det svåra sitter i stället i tonerna och i småorden.' },
      {
        ex: [
          [cap(`${A.me} muốn ăn phở.`), 'Jag vill äta nudelsoppa.'],
          [cap(`dạ, ${A.me} ăn rồi ạ.`), 'Ja, jag har ätit.'],
          [cap(`ngày mai ${A.me} qua thăm ${A.you}.`), 'I morgon kommer jag och hälsar på er.'],
          [cap(`${A.me} lấy hai trái xoài.`), 'Jag tar två mangor.'],
        ],
      },
      { tip: 'Använd ordet precis som det står i ordlistan. Det behöver aldrig böjas, så det kan aldrig få fel form.' },
    ],
  },
  {
    id: 'la',
    chapter: SENTENCE,
    icon: '🟰',
    title: 'Att vara: là',
    sub: 'là före substantiv, inget före beskrivande ord',
    blocks: [
      { p: `Svenskans *är* blir *là* när det står mellan två substantiv, alltså ord för saker och personer, eller namn. *${cap(`${A.me} là người Thụy Điển`)}*: jag är svensk, ordagrant jag är svensk människa.` },
      { p: 'Före ett beskrivande ord står inget *là*. Det beskrivande ordet fungerar själv som verb: *Cô khỏe*, faster mår bra, ordagrant faster frisk. *Nhà đẹp quá!* Vilket fint hus! Med *là* där låter det fel.' },
      { p: 'Eftersom de beskrivande orden är verb tar de samma småord som verben: *không* före betyder inte, *rồi* efter betyder redan eller nu och *quá* efter betyder väldigt. *không cay*: inte stark; *no rồi*: mätt nu.' },
      {
        ex: [
          [cap(`dạ, ${A.me} là người Thụy Điển.`), 'Jag är svensk.'],
          [cap(`đây là ba má ${A.me}.`), 'Det här är mina föräldrar.'],
          [cap(`${A.you} khỏe không ạ?`), 'Hur mår ni?'],
          [cap(`dạ, ${A.me} no rồi ạ.`), 'Tack, jag är mätt.'],
        ],
      },
      { tip: 'Tumregel: står ett substantiv efter *är*, säg *là*. Står ett beskrivande ord där, säg ingenting.' },
    ],
  },
  {
    id: 'co',
    chapter: SENTENCE,
    icon: '📦',
    title: 'Ha och finnas: có',
    sub: 'Ett ord där svenskan har två',
    blocks: [
      { p: '*có* betyder både ha och finnas. Står det någon före *có* betyder det ha: jag har en flickvän. Står det ingen före betyder det finnas: *Có nước đá*, det finns is.' },
      { p: 'Med *không* före blir det har inte eller finns inte: *không có*. Med *không* sist blir det en fråga: *Có … không?*, finns det …? Svaret ja är *có* och nej *không*; till äldre *dạ có* och *dạ không*.' },
      { p: '*có* hörs också om familjen: *có vợ*, ha en fru, betyder att vara gift, och *có con* att ha barn.' },
      {
        ex: [
          [cap(`${A.me} có bạn gái rồi ạ.`), 'Jag har en flickvän.'],
          [cap(`dạ, ${A.me} chưa có vợ ạ.`), 'Nej, jag är inte gift än.'],
          ['Có nước đá không ạ?', 'Finns det is?'],
          ['Dạ, có.', 'Ja, det finns.'],
          ['Ở đây có wifi không ạ?', 'Finns det wifi här?'],
        ],
      },
      { tip: '*không có gì* betyder ingenting, och är också svaret när någon tackar: ingen orsak. I söder hörs oftare *không có chi*.' },
    ],
  },

  // ---------- Tilltal ----------
  {
    id: 'people',
    chapter: ADDRESSING,
    icon: '👪',
    title: 'Jag och du i familjen',
    sub: 'Släktord i stället för jag och du',
    blocks: [
      { p: 'Vietnamesiskan har inget vardagligt jag och du som passar alla. I stället väljer du ett släktord efter hur gammal den andra är jämfört med dig, och kallar dig själv med ordet som hör till. Samma ord använder du till främlingar: en servitör i din ålder blir *anh* eller *em*.' },
      {
        table: {
          head: ['Den andra är', 'Du kallar dem', 'Du kallar dig'],
          rows: [
            ['i far- och morföräldrarnas ålder', 'ông (man), bà (kvinna)', 'cháu eller con'],
            ['i föräldrarnas ålder', 'chú (man), cô (kvinna)', 'con'],
            ['äldre än dina föräldrar', 'bác', 'con'],
            ['lite äldre än du', 'anh (man), chị (kvinna)', 'em'],
            ['yngre än du', 'em', 'anh'],
          ],
        },
      },
      { p: 'Paret fungerar åt båda hållen. De äldre kallar sig *cô* eller *chú* och dig *con*: när *con* står i deras fråga betyder det du. Orden används också om någon annan: *chú Ba* är farbror Ba.' },
      {
        ex: [
          [cap(`${A.me} ăn cơm chưa?`), 'Har du ätit? (en äldre frågar dig)'],
          [cap(`${A.youF} ăn cơm chưa ạ?`), 'Har du ätit? (till en äldre kvinna)'],
          ['Ông bà khỏe không ạ?', 'Hur mår ni, farmor och farfar?'],
          ['Em chào anh Hai ạ.', 'Hej, Hai! (till en äldre kusin)'],
        ],
      },
      { tip: 'Folk frågar tidigt hur gammal du är. Det är inte nyfikenhet: de vill veta vilka ord de ska använda med dig. Hur du talar med hennes släkt står på sidan *Med äldre släktingar*.' },
    ],
  },
  {
    id: 'elders',
    chapter: ADDRESSING,
    icon: '🙏',
    title: 'Med äldre släktingar',
    sub: 'Du är con, de är cô och chú',
    blocks: [
      { p: 'Med hennes föräldrar och deras generation kallar du dig *con*, barn. En kvinna kallar du *cô* och en man *chú*, båda tillsammans *cô chú*. Den som är äldre än hennes föräldrar kallar du *bác*. Hennes mostrar, morbröder och andra nära släktingar kallar du som hon gör, till exempel *dì* och *cậu* (se sidan *Släktorden*).' },
      { p: 'Orden ersätter jag, du och ni i varje mening. Där svenskan har jag säger du *con*, och där den har du säger du *cô* eller *chú*, så ofta det behövs: *Cô ăn cơm chưa ạ?*, har du ätit?' },
      { p: 'Börja gärna med *dạ* och sluta med *ạ*, så blir meningen artig (se sidan *Dạ och ạ*). Säg aldrig *tôi* eller *bạn* till en äldre släkting: det låter kallt, som till en främling.' },
      {
        ex: [
          [cap(`${A.me} chào ${A.you} ạ.`), 'Hej! (till äldre)'],
          [cap(`${A.me} mời ${A.you} ăn cơm ạ.`), 'Varsågoda och ät!'],
          [cap(`${A.you} chờ ${A.me} một chút ạ.`), 'Vänta lite på mig.'],
          [cap(`dạ, ${A.me} cám ơn ${A.youF} ạ.`), 'Tack! (till en äldre kvinna)'],
        ],
      },
      { tip: `Hälsa på var och en när du kommer och när du går, den äldsta först: *${cap(`${A.me} chào ông bà ạ`)}*, och sedan de andra.` },
    ],
  },
  {
    id: 'kin',
    chapter: ADDRESSING,
    icon: '🌳',
    title: 'Släktorden',
    sub: 'ba och má, pappas och mammas sida',
    blocks: [
      { p: 'I söder heter pappa *ba* och mamma *má*, föräldrarna tillsammans *ba má*. I norr säger man *bố* och *mẹ*, och *mẹ* hörs också i söder. Hennes föräldrar kallar du *cô* och *chú*, eller *bác*, men efter ett bröllop *ba* och *má*.' },
      { p: 'Föräldrarnas syskon har olika ord på pappas sida, *bên nội*, och på mammas, *bên ngoại*:' },
      {
        table: {
          head: ['Släkting', 'Pappas sida', 'Mammas sida'],
          rows: [
            ['Far- och morföräldrar', 'ông nội, bà nội', 'ông ngoại, bà ngoại'],
            ['Äldre bror', 'bác', 'cậu'],
            ['Yngre bror', 'chú', 'cậu'],
            ['Syster', 'cô', 'dì'],
            ['Ingifta', 'bác gái (gift med bác), thím (gift med chú), dượng (gift med cô)', 'mợ (gift med cậu), dượng (gift med dì)'],
          ],
        },
      },
      { p: 'I söder används *cô*, *dì* och *cậu* för både äldre och yngre syskon till föräldrarna. Familjer gör olika, särskilt med *bác*, så fråga din flickvän vad hon kallar var och en, och säg som hon.' },
      {
        ex: [
          [cap(`dạ, ba má ${A.me} khỏe ạ.`), 'Mina föräldrar mår bra.'],
          [cap(`${A.me} chào dì ạ.`), 'Hej, moster!'],
          [cap(`${A.me} chào mợ ạ.`), 'Hej! (till morbrors fru)'],
          ['Đây là ông nội của Lan.', 'Det här är Lans farfar.'],
        ],
      },
      { tip: '*nội* betyder inre och *ngoại* yttre. Förr flyttade bruden in hos mannens familj, så pappas sida var den inre.' },
    ],
  },
  {
    id: 'birthorder',
    chapter: ADDRESSING,
    icon: '🔢',
    title: 'Födelseordningen',
    sub: 'Den äldsta heter Hai',
    blocks: [
      { p: 'I söder kallas syskon ofta efter sin plats i syskonskaran i stället för vid namn. Pojkar och flickor räknas i samma följd, och räkningen börjar på två: det äldsta barnet heter *Hai*. Ingen heter *Một*.' },
      {
        table: {
          head: ['Namn', 'Siffran', 'Barnet'],
          rows: [
            ['Hai', 'två', 'det äldsta'],
            ['Ba', 'tre', 'det andra'],
            ['Tư', 'fyra', 'det tredje'],
            ['Năm', 'fem', 'det fjärde'],
            ['Sáu', 'sex', 'det femte'],
            ['Út', '–', 'det yngsta'],
          ],
        },
      },
      { p: 'Namnet står efter släktordet: *anh Hai*, *chú Ba*, *cô Tư*. Fyra heter här *Tư*, inte *bốn*. Den ingifta får sin makes eller makas nummer: *chú Ba* och hans fru *thím Ba*.' },
      {
        ex: [
          ['Chú Ba ơi!', 'Farbror Ba!'],
          ['Đây là chú Ba.', 'Det här är farbror Ba.'],
          [cap(`${A.me} chào cô Tư ạ.`), 'Hej, faster Tư!'],
          [cap(`${A.me} là con út.`), 'Jag är yngst.'],
        ],
      },
      { tip: 'Gifter du dig med en *Ba* blir du själv *anh Ba* för hennes yngre syskon, och *dượng Ba* för deras barn.' },
    ],
  },
  {
    id: 'polite',
    chapter: ADDRESSING,
    icon: '💐',
    title: 'Dạ och ạ',
    sub: 'Artighet i varje mening till äldre',
    blocks: [
      { p: '*dạ* är det artiga ja till äldre. Det betyder också jag hör dig: svara *dạ* när någon äldre ropar på dig, och börja gärna varje svar med det, även ett nej: *dạ không*.' },
      { p: '*ạ* sist i meningen visar respekt. Det har ingen egen betydelse, ungefär som en vänlig ton i rösten, men det hör till nästan varje mening du säger till äldre: frågor, svar och tack.' },
      { p: 'Utan *dạ* och *ạ* låter du kort, nästan ohyfsad, även om orden är rätt. *ừ* är ja till yngre: så svarar de äldre dig, men säg det aldrig själv till dem. Ännu artigare är *thưa* först i meningen, när du går hemifrån och när du kommer hem.' },
      {
        ex: [
          [cap(`dạ, ${A.me} đây!`), 'Ja, här är jag!'],
          [cap(`dạ, ${A.me} hiểu rồi ạ.`), 'Ja, nu förstår jag.'],
          [cap(`dạ thôi, ${A.me} no rồi ạ.`), 'Nej tack, jag är mätt.'],
          [cap(`thưa ${A.you}, ${A.me} đi.`), 'Nu går jag.'],
        ],
      },
      { tip: '*Dạ?* med frågande ton betyder: förlåt, vad sa du? Säg aldrig *Gì?* till en äldre; det låter oartigt.' },
    ],
  },
  {
    id: 'pronouns',
    chapter: ADDRESSING,
    icon: '🪪',
    title: 'Tôi, bạn och namn',
    sub: 'Utanför familjen, och hur namn används',
    blocks: [
      { p: 'Läroböcker börjar ofta med *tôi* och *bạn*. De är bra att känna till, men säg dem aldrig till en äldre släkting:' },
      {
        list: [
          '*tôi*: jag, neutralt och lite distanserat. Till främlingar, på kontor och i skrift.',
          '*tui*: söderns vardagliga jag, bland vänner och jämnåriga.',
          '*bạn*: du, till en jämnårig. Det betyder också vän.',
          '*mình*: vi, du och jag tillsammans. Mellan två som står varandra nära också jag eller du.',
        ],
      },
      { p: 'Ett vietnamesiskt namn börjar med efternamnet: *Nguyễn Thị Lan*. Man kallas vid det sista namnet, Lan, och tilltalsordet står före: *chị Lan*, *cô Lan*, *anh Erik*.' },
      {
        ex: [
          ['Tôi là người Thụy Điển.', 'Jag är svensk. (till en främling)'],
          ['Bạn tên gì?', 'Vad heter du? (bland jämnåriga)'],
          [cap(`dạ, ${A.me} tên là Erik.`), 'Jag heter Erik.'],
          ['Dạ, đây là bạn trai con, anh Erik.', 'Det här är min pojkvän Erik. (så presenterar Lan dig)'],
        ],
      },
      { tip: 'Mer än hälften av alla vietnameser heter Nguyễn, Trần eller Lê, så ingen kallas vid efternamnet. Också äldre kallas vid förnamnet: *cô Lan*, aldrig *cô Nguyễn*.' },
    ],
  },

  // ---------- Substantiv och beskrivningar ----------
  {
    id: 'classifiers',
    chapter: NOUNS,
    icon: '🏷️',
    title: 'Klassord',
    sub: 'cái, con, trái och de andra',
    blocks: [
      { p: 'När du räknar saker eller pekar ut en bestämd sak sätter du ett klassord före substantivet. Det liknar svenskans ett glas vatten eller tre stycken bröd, men på vietnamesiska har nästan varje substantiv sitt klassord. Det visar vilken sorts sak det är:' },
      {
        table: {
          head: ['Klassord', 'Används för', 'Exempel'],
          rows: [
            ['cái', 'de flesta saker', 'cái ghế, en stol'],
            ['con', 'djur, och några saker: kniv, väg, öga', 'con gà, en höna'],
            ['trái', 'frukt (i norr quả)', 'trái xoài, en mango'],
            ['người', 'människor, främst vuxna', 'người khách, en gäst'],
            ['đứa', 'barn och yngre släktingar', 'đứa em, ett yngre syskon'],
            ['ly, chén, tô', 'det som serveras i dem', 'ly cà phê, ett glas kaffe'],
          ],
        },
      },
      { p: `Utan klassord betyder ordet saken i allmänhet: *${cap(`${A.me} thích xoài`)}*, jag tycker om mango. Med klassord blir det en bestämd sak, eller ett visst antal: *trái xoài này*, den här mangon.` },
      {
        ex: [
          [cap(`${A.me} muốn mua một cái nón.`), 'Jag vill köpa en hatt.'],
          [cap(`dạ, ${A.me} có một người anh trai với một đứa em gái.`), 'Jag har en storebror och en lillasyster.'],
          ['Cái này là trái chôm chôm.', 'Det här är en rambutan.'],
          [cap(`cho ${A.me} xin ly nước ạ.`), 'Kan jag få ett glas vatten?'],
        ],
      },
      { tip: 'Osäker? *cái* passar de flesta saker, och alla förstår dig. Bara djur och frukt vill gärna ha sina egna: *con* och *trái*.' },
    ],
  },
  {
    id: 'counting',
    chapter: NOUNS,
    icon: '🧮',
    title: 'Räkna',
    sub: 'Siffror med klassord, och söderns former',
    blocks: [
      { p: 'Siffran står först, sedan klassordet och sist saken: *hai trái xoài*, två mangor; *ba ly cà phê*, tre glas kaffe. *một* (ett) används som svenskans en och ett.' },
      { p: 'Talen är regelbundna: *mười* är tio, *hai mươi* tjugo, alltså två tior, och *hai mươi hai* tjugotvå. I tiotalen tappar tio sin ton och blir *mươi*. Några fler ändrar form:' },
      {
        list: [
          'Efter tiotalen blir *một* (1) *mốt*: *hai mươi mốt*, 21. Men 11 heter *mười một*.',
          'Efter tio och tiotalen blir *năm* (5) *lăm*: *mười lăm*, 15.',
          'Fyra heter ofta *tư* efter tiotalen: *hai mươi tư*, 24. I datum säger man *bốn*: *mùng bốn*.',
          'Tusen heter *ngàn* i söder (i norr *nghìn*), och ett tomt tiotal *lẻ*: *một trăm lẻ năm*, 105.',
        ],
      },
      { p: 'Hur många frågar du med *mấy* om små tal och med *bao nhiêu* om stora, som pengar.' },
      {
        ex: [
          [cap(`${A.me} có mấy anh chị em?`), 'Hur många syskon har du? (en äldre frågar dig)'],
          [cap(`dạ, ${A.me} ba mươi tuổi.`), 'Jag är trettio år.'],
          ['Cái này bao nhiêu tiền?', 'Hur mycket kostar den här? (till en försäljare)'],
          ['Hai mươi lăm ngàn.', 'Tjugofemtusen (đồng).'],
        ],
      },
      { tip: 'På marknaden säger man priser utan tusen: *năm chục* betyder femtio, alltså 50 000 đồng. Mer om klassorden på sidan *Klassord*.' },
    ],
  },
  {
    id: 'plural',
    chapter: NOUNS,
    icon: '👥',
    title: 'Flera',
    sub: 'những, các och mấy',
    blocks: [
      { p: `Ett substantiv ser likadant ut om det är en eller flera. *${cap(`${A.me} thích chuối`)}* betyder jag tycker om bananer, och sammanhanget räcker nästan alltid. Vill du ändå visa att det är flera har du tre småord före substantivet:` },
      {
        list: [
          '*những*: flera, ofta vissa bestämda: *những món này*, de här rätterna.',
          '*các*: alla de, hela gruppen. Hörs ofta när någon talar till flera: *các con*, ni barn.',
          '*mấy*: några få. I söder också om en hel grupp, som *các*: *mấy đứa nhỏ*, ungarna.',
        ],
      },
      { p: 'Mängd säger du med *nhiều* (många, mycket) och *ít* (få, lite), också de före substantivet: *nhiều người*, många människor.' },
      {
        ex: [
          ['Những món này ngon quá!', 'De här rätterna är så goda!'],
          [cap(`${A.me} chỉ ở lại mấy ngày thôi.`), 'Jag stannar bara några dagar.'],
          ['Mấy đứa ăn cơm chưa?', 'Har ni ätit, ungar? (till barnen)'],
          ['Ở chợ có nhiều trái cây lắm.', 'På marknaden finns det massor av frukt.'],
        ],
      },
      { tip: '*mấy* i en fråga betyder hur många: *Mấy giờ rồi?*, vad är klockan? Sammanhanget visar om det betyder några eller hur många.' },
    ],
  },
  {
    id: 'cua',
    chapter: NOUNS,
    icon: '🔑',
    title: 'Ägande: của',
    sub: 'Lans hus heter nhà của Lan',
    blocks: [
      { p: '*của* motsvarar svenskans -s eller av. Ägaren kommer efter saken, precis som allt annat som beskriver: *nhà của Lan*, Lans hus, ordagrant huset av Lan.' },
      { p: `Min och din säger du med samma ord som jag och du: *ba má của ${A.me}* är mina föräldrar när du talar med äldre, och *nhà của ${A.youF}* är ditt hus till en kvinna i föräldrarnas ålder.` },
      { p: `I tal faller *của* ofta bort när det är tydligt vem det gäller, särskilt om släkt och vänner: *ba má ${A.me}*, *bạn gái ${A.me}*. Om saker hörs *của* oftare.` },
      {
        ex: [
          [cap(`${A.youF} là má của Lan, phải không ạ?`), 'Du är Lans mamma, eller hur?'],
          [cap(`dạ, ${A.me} là bạn trai của Lan ạ.`), 'Jag är Lans pojkvän.'],
          [cap(`bạn gái ${A.me} làm y tá.`), 'Min flickvän är sjuksköterska.'],
        ],
      },
      { tip: 'Vems heter *của ai*, sist i frågan: *Cái này của ai vậy ạ?*, vems är den här? Bra att kunna när något ligger kvar på bordet.' },
    ],
  },
  {
    id: 'this',
    chapter: NOUNS,
    icon: '👉',
    title: 'Den här och den där',
    sub: 'này, đó, kia och đây',
    blocks: [
      { p: 'Pekorden står efter substantivet, ofta efter ett klassord: *cái này*, den här; *món này*, den här rätten.' },
      {
        table: {
          head: ['Ord', 'Betyder', 'Exempel'],
          rows: [
            ['này', 'den här', 'cái này, den här'],
            ['đó', 'den där', 'người đó, den personen'],
            ['kia', 'den där borta', 'cái kia, den där borta'],
            ['đây', 'här, det här', 'ở đây, här'],
          ],
        },
      },
      { p: '*đây* och *đó* kan också stå ensamma först i meningen: *Đây là* … betyder det här är …, när du visar eller presenterar något. I norr säger man *đấy* i stället för *đó*.' },
      { p: '*đó* sist i en fråga gör den vänligare: *Đi đâu đó?*, vart ska du?' },
      {
        ex: [
          ['Cái này là gì ạ?', 'Vad är det här?'],
          ['Cái đó là gì vậy ạ?', 'Vad är det där?'],
          [cap(`${A.me} lấy cái này.`), 'Jag tar den här.'],
          [cap(`đây là nhà ${A.me} ở Thụy Điển.`), 'Det här är mitt hus i Sverige.'],
        ],
      },
      { tip: 'Peka och fråga *Cái này là gì ạ?*, vad är det här? Det är den mest användbara frågan i början, vid bordet och på marknaden.' },
    ],
  },
  {
    id: 'very',
    chapter: NOUNS,
    icon: '🔥',
    title: 'Mycket: rất, lắm, quá',
    sub: 'Tre ord för mycket, på olika platser',
    blocks: [
      { p: 'Tre ord betyder mycket eller väldigt, och de står på olika ställen:' },
      {
        table: {
          head: ['Ord', 'Står', 'Exempel'],
          rows: [
            ['rất', 'före', 'rất ngon, mycket gott'],
            ['lắm', 'efter', 'ngon lắm, jättegott'],
            ['quá', 'efter', 'ngon quá!, vad gott!'],
          ],
        },
      },
      { p: '*rất* låter lite formellt; i tal säger man hellre *lắm* eller *quá*. *quá* är ett utrop som visar känsla: *Nóng quá!*, vad varmt det är! Står *quá* före ordet betyder det för: *quá cay*, för stark.' },
      { p: 'Mindre: *hơi* före ordet betyder lite, ofta lite för: *hơi cay*, lite stark. *không … lắm* betyder inte så: *không cay lắm*, inte så stark.' },
      {
        ex: [
          ['Ngon quá!', 'Vad gott!'],
          ['Dạ, ngon lắm ạ.', 'Ja, det är jättegott.'],
          [cap(`${A.me} nhớ ${A.you} lắm.`), 'Jag saknar er så mycket.'],
          [cap(`${A.me} rất vui được gặp ${A.you} ạ.`), 'Jag är så glad att få träffa er.'],
          [cap(`${A.me} không ăn cay lắm.`), 'Jag äter inte så stark mat.'],
        ],
      },
      { tip: 'Vid bordet kan du inte säga *Ngon quá!* för ofta. Det är det finaste beröm du kan ge den som har lagat maten.' },
    ],
  },
  {
    id: 'compare',
    chapter: NOUNS,
    icon: '⚖️',
    title: 'Jämförelser',
    sub: 'hơn, nhất och bằng',
    blocks: [
      { p: 'Tre småord efter det beskrivande ordet räcker för att jämföra. Ordet själv böjs aldrig, inte ens där svenskan är oregelbunden: *tốt hơn* är bättre och *tốt nhất* bäst.' },
      {
        table: {
          head: ['Småord', 'Betyder', 'Exempel'],
          rows: [
            ['hơn', '-are, mer', 'rẻ hơn, billigare'],
            ['nhất', '-ast, mest', 'rẻ nhất, billigast'],
            ['bằng', 'lika … som', 'lớn bằng, lika stor som'],
          ],
        },
      },
      { p: 'Det man jämför med kommer direkt efter: *rẻ hơn cái kia*, billigare än den där. Hur mycket kan stå sist: *lớn hơn Lan hai tuổi*, två år äldre än Lan.' },
      {
        ex: [
          ['Cái này rẻ hơn.', 'Den här är billigare.'],
          [cap(`anh Hai cao hơn ${A.me}.`), 'Hai är längre än jag.'],
          ['Cái này lớn bằng cái kia.', 'Den här är lika stor som den där.'],
          ['Bà là người lớn tuổi nhất nhà.', 'Farmor är äldst i familjen.'],
          ['Việt Nam nóng hơn Thụy Điển nhiều.', 'Vietnam är mycket varmare än Sverige.'],
        ],
      },
      { tip: `Om människor: beröm hellre andra än dig själv. Säg till exempel *Lan nói tiếng Việt giỏi hơn ${A.me} nhiều*: Lan pratar mycket bättre vietnamesiska än jag.` },
    ],
  },

  // ---------- Frågor och nej ----------
  {
    id: 'yesno',
    chapter: QUESTIONS,
    icon: '❓',
    title: 'Ja- och nej-frågor',
    sub: '… không? och có … không?',
    blocks: [
      { p: `Ett påstående blir en fråga med *không* sist. Ordföljden ändras inte, och till äldre kommer *ạ* allra sist: *${cap(`${A.youF} mệt`)}*, du är trött; *${cap(`${A.youF} mệt không ạ?`)}*, är du trött?` },
      {
        table: {
          head: ['Frågan', 'Betyder', 'Exempel'],
          rows: [
            ['… không?', 'den vanliga ja- eller nej-frågan', '*Ngon không?* Är det gott?'],
            ['có … không?', 'samma fråga, tydligare och artigare', '*Có cay không?* Är det starkt?'],
            ['…, phải không?', '…, eller hur?', '*Mai mình đi, phải không?* Vi åker i morgon, eller hur?'],
            ['có phải là … không?', 'är det …? (med ett substantiv)', '*Có phải là cá không?* Är det fisk?'],
          ],
        },
      },
      { p: 'Med *là* och ett substantiv frågar man alltså *có phải là … không?* Svaret upprepar oftast frågans verb eller beskrivande ord; annars är ja *có* och nej *không*. Mer om svaren på sidan *Svara ja och nej*.' },
      {
        ex: [
          [cap(`${A.you} có mệt không ạ?`), `Är ${A.youSv} trötta?`],
          [`Ngon không ${A.me}?`, 'Är det gott? (en äldre frågar dig)'],
          ['Cái này có phải là thịt bò không ạ?', 'Är det här nötkött?'],
          ['Mình không nên uống nước máy, phải không ạ?', 'Man ska inte dricka kranvatten, eller hur?'],
        ],
      },
      { tip: 'Lyssna efter var *không* står. *Ngon không?* frågar om maten är god, men *Không ngon* betyder att den inte är det, så säg aldrig det vid bordet.' },
    ],
  },
  {
    id: 'chua',
    chapter: QUESTIONS,
    icon: '⏳',
    title: 'Inte än: chưa',
    sub: 'Frågan om något har hänt',
    blocks: [
      { p: '*chưa* sist i en fråga betyder än: har det hänt än? Frågan räknar med att det händer förr eller senare, och den hörs hela tiden, om maten, om resor och om giftermål.' },
      { p: 'Svaret ja är *rồi*, redan, och svaret nej *chưa*, inte än. Före verbet betyder *chưa* inte än: *chưa ăn*, har inte ätit än.' },
      {
        table: {
          head: ['Frågan', 'Ja', 'Nej'],
          rows: [
            ['*Ăn cơm chưa?* Har du ätit?', '*Ăn rồi.*', '*Chưa ăn.*'],
            ['*Có vợ chưa?* Är du gift?', '*Có rồi.*', '*Chưa có.*'],
            ['*Đi Đà Lạt chưa?* Har du varit i Da Lat?', '*Đi rồi.*', '*Chưa đi.*'],
          ],
        },
      },
      { p: '*chưa* lämnar dörren öppen, *không* stänger den: *không ăn* betyder att du inte äter alls, *chưa ăn* att du inte har ätit ännu.' },
      {
        ex: [
          [cap(`${A.me} có vợ chưa?`), 'Är du gift? (en äldre frågar dig)'],
          ['Dạ, chưa ạ.', 'Nej, inte än.'],
          [cap(`${A.me} đi Đà Lạt chưa?`), 'Har du varit i Da Lat? (en äldre frågar dig)'],
          [cap(`dạ, ${A.me} đi rồi ạ.`), 'Ja, det har jag.'],
          [cap(`${A.you} ăn cơm chưa ạ?`), `Har ${A.youSv} ätit?`],
        ],
      },
      { tip: `*Ăn cơm chưa?* är ofta bara en hälsning, som hur är det. Svara *Dạ, ${A.me} ăn rồi ạ*, ja, jag har ätit, och fråga tillbaka.` },
    ],
  },
  {
    id: 'qwords',
    chapter: QUESTIONS,
    icon: '🔍',
    title: 'Frågeorden',
    sub: 'gì, ai, đâu, nào, sao, bao nhiêu och mấy',
    blocks: [
      { p: 'Frågeordet står där svaret ska stå, och resten av meningen ser ut som ett påstående: *Cái này là gì?*, ordagrant det här är vad? Svaret byter bara ut frågeordet: *Cái này là trái chôm chôm*, det här är en rambutan.' },
      {
        table: {
          head: ['Ord', 'Betyder', 'Exempel'],
          rows: [
            ['gì', 'vad', '*Ăn gì?* Vad vill du äta?'],
            ['ai', 'vem', '*Ai gọi?* Vem ringde?'],
            ['đâu', 'var, vart', '*Đi đâu?* Vart ska du?'],
            ['nào', 'vilken', '*Món nào?* Vilken rätt?'],
            ['sao', 'varför; hur', '*Sao vậy?* Varför då?'],
            ['bao nhiêu', 'hur mycket, hur många', '*Bao nhiêu tiền?* Vad kostar det?'],
            ['mấy', 'hur många (få)', '*Mấy giờ?* Hur dags?'],
          ],
        },
      },
      { p: '*sao* först betyder varför, men efter verbet hur: *Cái này ăn sao?*, hur äter man det här? Frågan när heter *chừng nào* om det som kommer och *hồi nào* om det som har hänt. Till äldre kommer *ạ* sist, gärna efter *vậy*, som gör frågan mjukare: *Đây là ai vậy ạ?*, vem är det här?' },
      {
        ex: [
          ['Nhà tắm ở đâu ạ?', 'Var är badrummet?'],
          [cap(`${A.youF} nấu món gì vậy ạ?`), 'Vad lagar du för mat?'],
          ['Món nào ngon nhất ạ?', 'Vilken rätt är godast?'],
          [cap(`chừng nào ${A.me} về Thụy Điển?`), 'När åker du hem till Sverige? (en äldre frågar dig)'],
          [cap(`${A.me} bao nhiêu tuổi?`), 'Hur gammal är du? (en äldre frågar dig)'],
        ],
      },
      { tip: 'Med *cũng được* blir ett frågeord ett artigt svar: *Dạ, gì cũng được ạ*, vad som helst går bra. Så svarar en gäst som inte vill vara till besvär.' },
    ],
  },
  {
    id: 'no',
    chapter: QUESTIONS,
    icon: '🚫',
    title: 'Att säga nej',
    sub: 'không, chưa, chẳng och đừng',
    blocks: [
      { p: `Ett nekande ord står före verbet eller det beskrivande ordet, inte efter som svenskans inte: *${cap(`${A.me} không hiểu`)}*, ordagrant jag inte förstår.` },
      {
        table: {
          head: ['Ord', 'Betyder', 'Exempel'],
          rows: [
            ['không', 'inte', '*không cay*, inte stark'],
            ['chưa', 'inte än', '*chưa ăn*, har inte ätit än'],
            ['chẳng', 'inte alls', '*chẳng biết*, vet inte alls'],
            ['đừng', 'gör inte!', '*đừng lo*, oroa dig inte'],
          ],
        },
      },
      { p: '*chẳng* är ett starkare inte. Det hörs mer i norr, i sånger och i skrift än i familjens vardag. I söder gör man hellre nejet starkare med *đâu* sist: *không sao đâu*, det gör verkligen inget. *đừng* ber någon att låta bli; till äldre med *ạ* sist.' },
      {
        ex: [
          [cap(`${A.me} không ăn thịt bò.`), 'Jag äter inte nötkött.'],
          [cap(`${A.me} cũng chưa ăn.`), 'Jag har inte heller ätit än.'],
          [cap(`không sao đâu ${A.me}.`), 'Det gör inget. (en äldre säger till dig)'],
          [cap(`${A.you} đừng lo, ${A.me} khỏe ạ.`), 'Oroa er inte, jag mår bra.'],
          ['Em đừng giận anh nha.', 'Var inte arg på mig. (till din flickvän)'],
        ],
      },
      { tip: 'I snabbt tal i söder blir *không* ofta *hông*: *hông biết*, vet inte. Du hör det hela tiden, och själv kan du alltid säga *không*.' },
    ],
  },
  {
    id: 'answers',
    chapter: QUESTIONS,
    icon: '🗣️',
    title: 'Svara ja och nej',
    sub: 'dạ có, dạ không, dạ rồi och dạ chưa',
    blocks: [
      { p: 'Ett ja eller nej på vietnamesiska tar oftast frågans eget ord, så det är slutet på frågan som avgör svaret. Till äldre börjar du med *dạ* och slutar gärna med *ạ*:' },
      {
        table: {
          head: ['Frågan slutar med', 'Ja', 'Nej'],
          rows: [
            ['có … không?', 'dạ có', 'dạ không'],
            ['… chưa?', 'dạ rồi', 'dạ chưa'],
            ['…, phải không?', 'dạ phải', 'dạ không phải'],
            ['… được không?', 'dạ được', 'dạ không được'],
          ],
        },
      },
      { p: 'Lika vanligt är att upprepa frågans verb eller beskrivande ord, som när svenskan svarar ja, det är det: *Ngon không?* – *Dạ, ngon lắm ạ.* Ett ensamt *dạ* är artigt men otydligt, eftersom det också betyder jag hör dig.' },
      {
        ex: [
          [cap(`${A.me} uống bia được không?`), 'Dricker du öl? (en äldre frågar dig)'],
          [cap(`dạ, ${A.me} uống được một chút ạ.`), 'Ja, lite grann.'],
          [cap(`${A.me} biết chạy xe máy không?`), 'Kan du köra moped? (en äldre frågar dig)'],
          [cap(`dạ, ${A.me} biết ạ.`), 'Ja, det kan jag.'],
          ['Dạ, không phải ạ.', 'Nej, det stämmer inte.'],
        ],
      },
      { tip: 'Osäker på vilket svar som passar? Upprepa frågans verb med *dạ* först och *ạ* sist, så blir det nästan alltid rätt.' },
    ],
  },

  // ---------- Verb och tid ----------
  {
    id: 'tense',
    chapter: TIME,
    icon: '🕰️',
    title: 'Tid utan böjning',
    sub: 'Tidsord, đã, đang och sẽ',
    blocks: [
      { p: 'Ett vietnamesiskt verb ändras aldrig efter tiden: *ăn* är äter, åt och ska äta. Oftast visar ett tidsord när det händer, först eller sist i meningen: *hôm qua* (i går), *bây giờ* (nu), *ngày mai* (i morgon). Mer behövs inte.' },
      { p: 'Utan tidsord kan ett av tre småord före verbet visa tiden:' },
      {
        table: {
          head: ['Småord', 'Betyder', 'Exempel'],
          rows: [
            ['đã', 'det har hänt', '*đã ăn*, har ätit, åt'],
            ['đang', 'det händer just nu', '*đang ăn*, äter just nu'],
            ['sẽ', 'det ska hända', '*sẽ ăn*, ska äta'],
          ],
        },
      },
      { p: 'De är inte tvingande som svenskans ändelser. Med ett tidsord faller de ofta bort, och i tal säger man hellre *rồi* sist än *đã* före (se sidan *Redan, nyss och snart*).' },
      {
        ex: [
          [cap(`năm ngoái ${A.me} qua Việt Nam.`), 'I fjol var jag i Vietnam.'],
          [cap(`dạ, ${A.me} đang tắm ạ!`), 'Jag duschar!'],
          ['Trời đang mưa.', 'Det regnar just nu.'],
          [cap(`${A.me} sẽ học tiếng Việt nhiều hơn.`), 'Jag ska plugga mer vietnamesiska.'],
          [cap(`${A.me} đã gọi cho ba má rồi.`), 'Jag har redan ringt mina föräldrar.'],
        ],
      },
      { tip: `Tiden finns i sammanhanget: *${cap(`${A.me} ăn cơm`)}* kan betyda jag äter, jag åt eller jag ska äta. Behöver det vara tydligt, lägg till ett tidsord.` },
    ],
  },
  {
    id: 'roi',
    chapter: TIME,
    icon: '⏱️',
    title: 'Redan, nyss och snart',
    sub: 'rồi, vừa, mới och sắp',
    blocks: [
      { p: 'Fyra småord säger att något händer nära nu: snart, nyss eller redan. Alla utom *rồi* står före verbet:' },
      {
        table: {
          head: ['Ord', 'Plats', 'Betyder', 'Exempel'],
          rows: [
            ['sắp', 'före verbet', 'snart', '*sắp đi*, ska snart gå'],
            ['vừa', 'före verbet', 'precis', '*vừa ăn*, har precis ätit'],
            ['mới', 'före verbet', 'nyss, just', '*mới dậy*, har just gått upp'],
            ['rồi', 'sist', 'redan, nu', '*ăn rồi*, har ätit'],
          ],
        },
      },
      { p: '*rồi* sist kan också betyda nu, att något har blivit så: *Mưa rồi!*, nu regnar det. *sắp* får ofta *rồi* sist: *Sắp Tết rồi!*, snart är det Tết.' },
      { p: '*mới* är vanligare än *vừa* i söder, och *vừa mới* betyder detsamma. Med ett tidsord betyder *mới* först, så sent som.' },
      {
        ex: [
          [cap(`${A.me} mới dậy.`), 'Jag har just gått upp.'],
          [cap(`${A.me} vừa ăn xong.`), 'Jag har precis ätit.'],
          [cap(`${A.me} mới tới hôm qua.`), 'Jag kom först i går.'],
          ['Trễ rồi!', 'Det är sent!'],
          [cap(`${A.me} sắp về Thụy Điển rồi.`), 'Snart åker jag hem till Sverige.'],
        ],
      },
      { tip: 'Tänk på en tidslinje: *sắp* (snart), *đang* (just nu), *vừa* och *mới* (nyss), *rồi* (redan). Med dem klarar du det mesta utan tidsord.' },
    ],
  },
  {
    id: 'clock',
    chapter: TIME,
    icon: '🕒',
    title: 'Klockan',
    sub: 'mấy giờ, rưỡi och lúc',
    blocks: [
      { p: 'Ett klockslag är talet och *giờ*: *hai giờ*, klockan två. Frågan är *Mấy giờ rồi?*, vad är klockan, och svaret får också *rồi*: *Hai giờ rồi.*' },
      {
        table: {
          head: ['Vietnamesiska', 'Svenska'],
          rows: [
            ['hai giờ', 'klockan två'],
            ['hai giờ mười lăm', 'kvart över två'],
            ['hai giờ rưỡi', 'halv tre'],
            ['ba giờ thiếu mười', 'tio i tre (i norr kém)'],
            ['tám giờ tối', 'klockan åtta på kvällen'],
          ],
        },
      },
      { p: '*lúc* före klockslaget betyder vid, klockan: *lúc sáu giờ*. Delen av dagen kommer efter: *sáng* (morgon), *trưa* (mitt på dagen), *chiều* (eftermiddag) och *tối* (kväll). Hur länge något tar säger man med *tiếng*: *hai tiếng*, två timmar.' },
      {
        ex: [
          ['Mấy giờ rồi ạ?', 'Vad är klockan?'],
          ['Hai giờ rưỡi rồi.', 'Den är halv tre. (en äldre säger till dig)'],
          ['Mấy giờ mình đi ạ?', 'Hur dags åker vi?'],
          [cap(`${A.me} dậy lúc sáu giờ sáng.`), 'Jag går upp klockan sex på morgonen.'],
          ['Mất hai tiếng.', 'Det tar två timmar.'],
        ],
      },
      { tip: 'Se upp med halv. Svenskans halv tre är *hai giờ rưỡi*, två och en halv. Säger du *ba giờ rưỡi* kommer du en timme för sent.' },
    ],
  },
  {
    id: 'dates',
    chapter: TIME,
    icon: '📅',
    title: 'Dagar, månader och år',
    sub: 'Veckodagar och månader har nummer',
    blocks: [
      { p: 'Veckodagar och månader har nummer i stället för namn. Veckan räknas från söndag, *chủ nhật*, som är den första dagen.' },
      {
        list: [
          'Veckodagarna: *thứ hai* (måndag, den andra), *thứ ba*, *thứ tư*, *thứ năm*, *thứ sáu* och *thứ bảy* (lördag).',
          'Månaderna: *tháng một* (januari), *tháng hai* och så vidare till *tháng mười hai* (december).',
          'Fyra heter *tư* i *thứ tư* (onsdag) och *tháng tư* (april), men *bốn* i datum: *mùng bốn*, den fjärde.',
          'Dag ett till tio i månaden får *mùng* före, de andra *ngày*: *ngày hai mươi*, den tjugonde.',
        ],
      },
      { p: 'Ordningen avgör: *tháng hai* är februari, men *hai tháng* två månader. Ett datum går från dag till år, som i svenskt tal: *mùng bốn tháng năm*, den fjärde maj. Åren: *năm nay* (i år), *năm ngoái* (i fjol), *sang năm* (nästa år).' },
      {
        ex: [
          ['Hôm nay thứ mấy ạ?', 'Vilken dag är det i dag?'],
          ['Hôm nay thứ hai.', 'I dag är det måndag.'],
          [cap(`thứ bảy ${A.me} rảnh.`), 'På lördag är jag ledig.'],
          [cap(`dạ, ${A.me} sinh tháng năm ạ.`), 'Jag är född i maj.'],
          ['Mùa mưa từ tháng năm tới tháng mười một.', 'Regnperioden varar från maj till november.'],
        ],
      },
      { tip: 'Tết och familjens minnesdagar, *đám giỗ*, räknas efter månkalendern, *âm lịch*. De hamnar på olika datum varje år, så fråga familjen när det blir.' },
    ],
  },
  {
    id: 'modals',
    chapter: TIME,
    icon: '🎯',
    title: 'Vilja, behöva och måste',
    sub: 'muốn, thích, cần, phải och nên',
    blocks: [
      { p: 'De här verben står före ett annat verb, som på svenska, och verbet efter ändras aldrig. Vietnamesiskan har inget ord för *att* här: *thích nấu ăn*, tycka om att laga mat.' },
      {
        table: {
          head: ['Ord', 'Betyder', 'Exempel'],
          rows: [
            ['muốn', 'vilja', '*muốn ăn*, vilja äta'],
            ['thích', 'tycka om (att)', '*thích đọc sách*, tycka om att läsa'],
            ['cần', 'behöva', '*cần nghỉ*, behöva vila'],
            ['phải', 'måste', '*phải về*, måste åka hem'],
            ['nên', 'borde', '*nên đi sớm*, borde åka tidigt'],
          ],
        },
      },
      { p: 'Med *không* före blir det nej: *không muốn*, vill inte; *không nên*, bör inte; *không cần*, behöver inte. Före ett verb betyder *không phải* också behöver inte, men som svar betyder det: det stämmer inte (se sidan *Svara ja och nej*). Till äldre frågar du artigt med *có … không ạ?*: *Bà có muốn nghỉ không ạ?*, vill du vila, farmor?' },
      {
        ex: [
          [cap(`${A.me} muốn nghỉ một chút.`), 'Jag vill vila en stund.'],
          [cap(`${A.me} cần đi nhà thuốc ạ.`), 'Jag behöver gå till apoteket.'],
          [cap(`trễ rồi, ${A.me} phải về ạ.`), 'Det är sent, jag måste åka hem.'],
          [cap(`mai ${A.me} không phải đi làm.`), 'I morgon behöver jag inte jobba.'],
          [cap(`${A.me} nên mua gì làm quà ạ?`), 'Vad borde jag köpa som present?'],
        ],
      },
      { tip: 'Tacka nej till hjälp med *Dạ, không cần đâu ạ*, det behövs inte. Det låter vänligare än ett rakt nej.' },
    ],
  },
  {
    id: 'can',
    chapter: TIME,
    icon: '💪',
    title: 'Kunna och få',
    sub: 'biết, được och có thể',
    blocks: [
      { p: 'Svenskans kan blir tre olika ord, efter vad du menar:' },
      {
        table: {
          head: ['Ord', 'Plats', 'Betyder', 'Exempel'],
          rows: [
            ['biết', 'före verbet', 'kan, har lärt sig', '*biết bơi*, kan simma'],
            ['được', 'efter verbet', 'kan, klarar, får', '*ăn cay được*, tål stark mat'],
            ['có thể', 'före verbet', 'det kan hända, kanske', '*có thể mưa*, det kan regna'],
          ],
        },
      },
      { p: `*được không?* sist frågar om något går eller är tillåtet: *${cap(`${A.me} ngồi đây được không ạ?`)}*, får jag sitta här? Nej blir *không được* efter verbet, eller *không* före och *được* sist. *có thể* kan också säga vad någon kan göra, men i tal säger man hellre *được*. *biết* betyder också veta: *không biết*, vet inte.` },
      {
        ex: [
          [cap(`${A.me} ăn cay được không?`), 'Tål du stark mat? (en äldre frågar dig)'],
          [cap(`dạ, ${A.me} ăn cay được ạ.`), 'Ja, jag tål stark mat.'],
          [cap(`tối qua ${A.me} ngủ không được.`), 'I natt kunde jag inte sova.'],
          [cap(`${A.me} biết nấu phở.`), 'Jag kan laga nudelsoppa.'],
          ['Chiều nay có thể mưa.', 'Det kanske regnar i eftermiddag.'],
        ],
      },
      { tip: '*Được!* ensamt betyder okej, det går bra, och *Được, được!* är ett glatt javisst. *Không được* betyder att något inte går.' },
    ],
  },
  {
    id: 'requests',
    chapter: TIME,
    icon: '🙋',
    title: 'Be och uppmana',
    sub: 'đi, nha och với sist',
    blocks: [
      { p: 'En uppmaning är bara verbet, men ensamt låter det kort. Ett småord sist gör den vänligare eller mer bestämd:' },
      {
        list: [
          '*đi*: en uppmaning, ungefär nu: *Ăn đi!*, ät nu! *Ngồi đi!*, sätt dig! Så säger de äldre till dig. Till dem blir det en vänlig uppmaning med *ạ* sist.',
          '*nha*: okej? Mjukt, för förslag och löften: *Mình đi nha!*, ska vi gå? I norr säger man *nhé*.',
          `*với*: snälla. Sist i en bön gör det bönen mjukare: *${cap(`${A.youF} chỉ ${A.me} với`)}*, visa mig, snälla.`,
        ],
      },
      { p: `Vill du själv be om något, börja med *cho ${A.me}*, låt mig: *cho ${A.me} xin* … betyder kan jag få … (se sidan *Ge och låta: cho*). Att be någon låta bli är *đừng* (se sidan *Att säga nej*).` },
      {
        ex: [
          [cap(`${A.me} ăn thêm đi!`), 'Ta lite till! (en äldre säger till dig)'],
          [cap(`${A.you} ăn thêm đi ạ.`), 'Ta lite mer.'],
          [cap(`${A.me} gọi cho ${A.you} nha.`), 'Jag ringer er, okej?'],
          [cap(`cho ${A.me} hỏi chút ạ.`), 'Får jag fråga en sak?'],
          ['Anh với em đi chơi nha.', 'Ska vi gå ut, du och jag? (till din flickvän)'],
        ],
      },
      { tip: `I söder säger man *nha* också till äldre, gärna med släktordet efter: *${cap(`${A.me} đi nha ${A.youF}`)}*, jag går nu, okej? Till dem är *ạ* ändå artigast.` },
    ],
  },
  {
    id: 'cho',
    chapter: TIME,
    icon: '🎁',
    title: 'Ge och låta: cho',
    sub: 'Ett ord för ge, låta och åt',
    blocks: [
      { p: '*cho* är ett av de vanligaste orden. Platsen visar vad det betyder:' },
      {
        table: {
          head: ['Plats', 'Betyder', 'Exempel'],
          rows: [
            ['som verb', 'ge', '*cho tiền*, ge pengar'],
            ['först i en bön', 'låt (mig)', `*cho ${A.me} xin*, kan jag få`],
            ['efter ett verb', 'åt, till', '*mua cho má*, köpa åt mamma'],
          ],
        },
      },
      { p: `Som bön är *cho ${A.me}* … det artiga sättet att be om något, med *ạ* sist till äldre: *cho ${A.me} xin*, kan jag få; *cho ${A.me} hỏi*, får jag fråga. Efter ett verb visar *cho* vem något görs för: *gọi cho ba má*, ringa till föräldrarna.` },
      { p: `Erbjuder du dig att göra något heter låt mig i stället *để ${A.me}*, ofta med *cho* sist: åt dig.` },
      {
        ex: [
          [cap(`cho ${A.me} xin thêm cơm ạ.`), 'Kan jag få lite mer ris?'],
          [cap(`cho ${A.me} ít thôi ạ.`), 'Bara lite, tack.'],
          [cap(`${A.me} muốn mua quà cho ba má.`), 'Jag vill köpa presenter till mina föräldrar.'],
          [cap(`để ${A.me} rửa chén cho.`), 'Låt mig diska.'],
          [cap(`${A.me} rót nước cho ${A.youF} nha.`), 'Jag häller upp vatten åt dig.'],
        ],
      },
      { tip: `Ger du något till äldre heter det *biếu*, inte *cho*: *${cap(`${A.me} có chút quà biếu ${A.you} ạ`)}*, jag har en liten present till er.` },
    ],
  },
  {
    id: 'bi',
    chapter: TIME,
    icon: '🌦️',
    title: 'Bị och được',
    sub: 'När något händer en, dåligt eller bra',
    blocks: [
      { p: 'Svenskan säger jag blev biten och jag fick ledigt. Vietnamesiskan sätter ett ord före det som händer en: *bị* när det är dåligt, *được* när det är bra.' },
      {
        table: {
          head: ['Ord', 'Betyder', 'Exempel'],
          rows: [
            ['bị', 'drabbas av (dåligt)', '*bị cảm*, bli förkyld'],
            ['được', 'få (bra)', '*được nghỉ*, få ledigt'],
          ],
        },
      },
      { p: '*bị* hörs om sjukdom och otur: *bị sốt*, ha feber; *bị kẹt xe*, fastna i trafiken; *bị lạc đường*, gå vilse. *được* hörs om tur och glädje: *rất vui được gặp*, glad att få träffa.' },
      { p: 'Det är samma *được* som i *ăn được*, kan äta. Efter verbet betyder det kan, före verbet att få, att ha turen att.' },
      {
        ex: [
          [cap(`${A.me} bị đau bụng.`), 'Jag har ont i magen.'],
          [cap(`${A.me} bị cảm.`), 'Jag är förkyld.'],
          [cap(`${A.me} bị muỗi chích quá trời.`), 'Jag har blivit så myggbiten.'],
          [cap(`tháng mười hai ${A.me} được nghỉ.`), 'I december får jag ledigt.'],
        ],
      },
      { tip: 'Hör du *bị* i en mening vet du redan att det är dåliga nyheter, även om du inte förstår resten.' },
    ],
  },
  {
    id: 'directions',
    chapter: TIME,
    icon: '↕️',
    title: 'Upp, ner, ut och in',
    sub: 'lên, xuống, ra, vô, về och qua',
    blocks: [
      { p: 'Sex korta verb visar riktningen, ensamma eller efter ett annat verb: *đi ra*, gå ut; *đem vô*, bära in. Platsen kommer direkt efter, utan något ord för *till*.' },
      {
        table: {
          head: ['Ord', 'Betyder', 'Exempel'],
          rows: [
            ['lên', 'upp', '*lên lầu*, gå upp en trappa'],
            ['xuống', 'ner', '*xuống xe*, kliva av'],
            ['ra', 'ut', '*ra chợ*, gå bort till marknaden'],
            ['vô', 'in', '*vô nhà*, gå in'],
            ['về', 'hem, tillbaka', '*về nhà*, åka hem'],
            ['qua', 'över, bort till', '*qua nhà*, komma hem till någon'],
          ],
        },
      },
      { p: '*vô* är söderns uttal av *vào*, som står i skrift och hörs i norr. Familjen säger *vô*. *về* är oftast hem, tillbaka dit man hör till: från Vietnam åker du *về Thụy Điển*.' },
      {
        ex: [
          [cap(`${A.me} từ Thụy Điển qua.`), 'Jag har kommit hit från Sverige.'],
          [cap(`trước khi vô nhà, ${A.me} cởi giày.`), 'Innan jag går in tar jag av skorna.'],
          [cap(`${A.me} chào ${A.you}, ${A.me} về ạ.`), 'Hej då, nu åker jag hem.'],
          ['Anh ơi, cho em ra sân bay.', 'Kan du köra mig till flygplatsen? (till en främling)'],
          ['Cho em xuống đây.', 'Jag kliver av här. (till en främling)'],
        ],
      },
      { tip: 'Om resor i landet säger man *ra* Hà Nội, norrut, och *vô* Sài Gòn, söderut. Upp till höglandet är *lên*, *lên Đà Lạt*, och ner till deltat *xuống*, *xuống miền Tây*.' },
    ],
  },

  // ---------- Längre meningar ----------
  {
    id: 'and',
    chapter: LONGER,
    icon: '🔗',
    title: 'Och, men och eller',
    sub: 'và, với, nhưng, hay och hoặc',
    blocks: [
      { p: 'Små bindeord sätter ihop ord och meningar, på samma plats som på svenska:' },
      {
        table: {
          head: ['Ord', 'Betyder', 'Exempel'],
          rows: [
            ['và', 'och', '*ba và má*, pappa och mamma'],
            ['với', 'och, med', '*đi với Lan*, gå med Lan'],
            ['nhưng', 'men', '*ngon nhưng hơi cay*, gott men lite starkt'],
            ['hay', 'eller (i frågor)', '*trà hay cà phê?*, te eller kaffe?'],
            ['hoặc', 'eller (i påståenden)', '*mai hoặc mốt*, i morgon eller i övermorgon'],
          ],
        },
      },
      { p: 'I tal säger man oftast *với*; *và* är lite högtidligare och vanligt i skrift. En fråga med *hay* behöver inget *không* sist, och i tal hörs *hay* också där skriften har *hoặc*.' },
      {
        ex: [
          [cap(`${A.me} với Lan đi chợ.`), 'Lan och jag ska till marknaden.'],
          [`Dạ, ba và má ${A.me} đều khỏe ạ.`, 'Både mamma och pappa mår bra.'],
          ['Tiếng Việt khó nhưng vui.', 'Vietnamesiska är svårt men roligt.'],
          ['Mình đi chơi hay ở nhà ạ?', 'Ska vi gå ut eller stanna hemma?'],
          [cap(`${A.me} về ngày mai hoặc ngày mốt.`), 'Jag åker hem i morgon eller i övermorgon.'],
        ],
      },
      { tip: 'Ett artigt svar för en gäst: *Dạ, trà hay cà phê cũng được ạ*, te eller kaffe, båda går bra.' },
    ],
  },
  {
    id: 'because',
    chapter: LONGER,
    icon: '🔀',
    title: 'Eftersom och om',
    sub: 'vì … nên och nếu … thì',
    blocks: [
      { p: 'Två ordpar binder ihop en orsak eller ett villkor med det som följer. Det första ordet står före orsaken eller villkoret, det andra före följden:' },
      {
        table: {
          head: ['Ordpar', 'Betyder', 'Exempel'],
          rows: [
            ['vì … nên', 'eftersom … så', '*vì mưa nên ở nhà*, det regnar, så vi stannar hemma'],
            ['nếu … thì', 'om … så', '*nếu mưa thì ở nhà*, om det regnar stannar vi hemma'],
          ],
        },
      },
      { p: `Svenskan kan också säga så: om det regnar, så stannar vi hemma. Vietnamesiskan gör det oftare, men i tal faller gärna ett av orden bort: *Trời mưa thì mình ở nhà.* Kommer orsaken sist räcker *vì*: *${cap(`${A.me} tới trễ vì kẹt xe`)}*, jag kom sent för att det var bilkö.` },
      { p: 'I söder säger man ofta *tại* i stället för *vì*, särskilt i svaret på en fråga med *sao*, varför.' },
      {
        ex: [
          [cap(`${A.me} xin lỗi, vì kẹt xe nên ${A.me} tới trễ ạ.`), 'Förlåt, det var mycket trafik, så jag kom sent.'],
          [cap(`sao ${A.me} ăn ít vậy?`), 'Varför äter du så lite? (en äldre frågar dig)'],
          [`Dạ, tại ${A.me} no rồi ạ.`, 'Det är för att jag är mätt.'],
          ['Nếu trời mưa thì mình ở nhà.', 'Om det regnar stannar vi hemma.'],
          [cap(`nếu ${A.you} rảnh thì mình đi uống cà phê nha.`), `Om ${A.youSv} har tid kan vi gå och dricka kaffe.`],
        ],
      },
      { tip: 'Ett förslag till de äldre blir mjukare med *nếu* först: om ni har tid, om ni vill. Då låter det som en fråga och inte som en order.' },
    ],
  },
  {
    id: 'when',
    chapter: LONGER,
    icon: '⌛',
    title: 'När, innan och efter',
    sub: 'khi, lúc, trước khi och sau khi',
    blocks: [
      { p: '*khi* och *lúc* betyder när och står först i meningen, som på svenska. *lúc* är lite vardagligare och står också före klockslag: *lúc ba giờ*, klockan tre.' },
      {
        table: {
          head: ['Ord', 'Betyder', 'Exempel'],
          rows: [
            ['khi', 'när', '*khi về Thụy Điển*, när jag är hemma i Sverige'],
            ['lúc', 'när, vid', '*lúc rảnh*, när jag har tid'],
            ['hồi', 'när (förr)', '*hồi nhỏ*, som liten'],
            ['trước khi', 'innan', '*trước khi ăn*, innan vi äter'],
            ['sau khi', 'efter att', '*sau khi ăn*, efter maten'],
          ],
        },
      },
      { p: 'Efter en del som börjar med när byter svenskan ordföljd: när vi har ätit *går vi*. Vietnamesiskan behåller sin vanliga ordning efter kommat. I tal binder man ofta ihop två händelser med *rồi*, sedan: *Ăn xong rồi mình đi nha*, när vi har ätit går vi, okej?' },
      {
        ex: [
          ['Khi ăn xong, mình đi.', 'När vi har ätit går vi.'],
          [cap(`khi về Thụy Điển, ${A.me} sẽ nhớ ${A.you} lắm.`), 'När jag är hemma i Sverige kommer jag att sakna er så mycket.'],
          [cap(`lúc rảnh, ${A.me} hay đọc sách.`), 'När jag har tid läser jag ofta.'],
          [cap(`hồi nhỏ ${A.me} ở gần biển.`), 'Som liten bodde jag nära havet.'],
          [cap(`sau khi về Thụy Điển, ${A.me} gọi cho ${A.you} nha.`), 'När jag har kommit hem till Sverige ringer jag er.'],
        ],
      },
      { tip: '*hồi* är söderns ord för förr: *hồi nhỏ*, som liten; *hồi xưa*, förr i tiden. Som fråga, *hồi nào?*, betyder det när hände det?' },
    ],
  },
  {
    id: 'ma',
    chapter: LONGER,
    icon: '🪢',
    title: 'Men, ju och som: mà',
    sub: 'Ett litet ord med tre jobb',
    blocks: [
      { p: 'Vilket jobb *mà* har visar platsen i meningen:' },
      {
        table: {
          head: ['Plats', 'Betyder', 'Exempel'],
          rows: [
            ['mellan två delar', 'men', '*ngon mà cay*, gott men starkt'],
            ['sist i meningen', 'ju', '*ngon mà!*, det är ju gott!'],
            ['efter ett substantiv', 'som', `*món mà ${A.me} thích*, rätten som jag tycker om`],
          ],
        },
      },
      { p: `Som men är *mà* vardagligt, och *nhưng mà* betyder detsamma. Sist i meningen gör *mà* något självklart: så är det ju. De äldre säger det gärna när du vill hjälpa till eller tackar nej till mat. I betydelsen som faller *mà* ofta bort i tal: *món ${A.me} thích*.` },
      {
        ex: [
          ['Ngon mà cay quá!', 'Gott, men så starkt!'],
          [cap(`${A.me} là khách mà!`), 'Du är ju gäst! (en äldre säger till dig)'],
          [`Ăn đi ${A.me}, ngon mà!`, 'Ät nu, det är ju gott! (en äldre säger till dig)'],
          [cap(`đây là món mà ${A.me} thích nhất.`), 'Det här är den rätt som jag tycker bäst om.'],
        ],
      },
      { tip: 'Säg *mà* sist med ett leende. Utan leende kan det låta som att du säger emot.' },
    ],
  },
  {
    id: 'particles',
    chapter: LONGER,
    icon: '🎈',
    title: 'Småorden sist',
    sub: 'nha, nè, hả, hen och à',
    blocks: [
      { p: 'Söderns tal är fullt av små ord sist i meningen, ungefär som svenskans va, ju och väl. De ändrar sällan vad meningen säger, men visar tonen; *hả* och *à* gör den till en fråga:' },
      {
        table: {
          head: ['Ord', 'Visar', 'Exempel'],
          rows: [
            ['nha', 'ett vänligt förslag eller löfte: okej?', '*Mai gặp nha!*, vi ses i morgon!'],
            ['nè', 'titta här!', '*Đây nè!*, här är det!'],
            ['hả', 'förvåning, eller att du kollar: va?', '*Vậy hả?*, jaså?'],
            ['hen', 'att du vill att den andra håller med: va?', '*Đẹp hen!*, fint, va?'],
            ['à', 'en kontrollfråga, lite mjukare än hả', '*Về rồi à?*, är du redan tillbaka?'],
          ],
        },
      },
      { p: '*hả* och *à* är vardagliga, och de äldre säger dem gärna till dig. Själv lägger du till *dạ* först och släktordet sist, så blir det artigt.' },
      {
        ex: [
          [cap(`${A.me} mới tới hả?`), 'Har du just kommit? (en äldre frågar dig)'],
          [cap(`${A.me} về rồi à?`), 'Är du redan tillbaka? (en äldre frågar dig)'],
          [`Ngon hen ${A.me}?`, 'Gott, va? (en äldre frågar dig)'],
          [`Dạ, vậy hả ${A.youF}?`, 'Jaså?'],
        ],
      },
      { tip: 'Läroböcker och telefonens röst säger *nhé* och *nhỉ*, som i norr. I familjen hör du *nha* och *hen* i stället (se sidan *Söder och norr*).' },
    ],
  },
  {
    id: 'doubled',
    chapter: LONGER,
    icon: '👯',
    title: 'Dubbla ord',
    sub: 'đẹp đẹp, chậm chậm och từ từ',
    blocks: [
      { p: 'Ett beskrivande ord kan sägas två gånger. Det mildrar ordet, ungefär som svenskans lite, rätt eller -aktig:' },
      {
        table: {
          head: ['Ordet', 'Dubblat', 'Betyder'],
          rows: [
            ['đẹp, fin', 'đẹp đẹp', 'rätt fin'],
            ['chậm, långsam', 'chậm chậm', 'lite långsamt'],
            ['nhỏ, liten', 'nho nhỏ', 'ganska liten'],
            ['đỏ, röd', 'đo đỏ', 'rödaktig'],
          ],
        },
      },
      { p: 'Ibland ändras den första stavelsen lite, som i *nho nhỏ* och *đo đỏ*. Några dubbla ord är fasta uttryck: *từ từ*, sakta, ta det lugnt; *luôn luôn*, alltid. Många vanliga ord är också byggda med ett ekande ljud: *vui vẻ*, glad; *sạch sẽ*, ren och snygg. Dem lär du dig som vanliga ord.' },
      {
        ex: [
          [cap(`${A.you} nói chậm chậm được không ạ?`), `Kan ${A.youSv} prata lite långsammare?`],
          [cap(`từ từ thôi ${A.me}!`), 'Ta det lugnt! (en äldre säger till dig)'],
          ['Cái này cũng đẹp đẹp.', 'Den här är också rätt fin.'],
        ],
      },
      { tip: 'Med *chậm chậm* ber du de äldre tala långsammare utan att det låter som ett klagomål: det dubbla ordet gör bönen mjuk.' },
    ],
  },
];
