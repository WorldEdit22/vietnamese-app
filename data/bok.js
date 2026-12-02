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
          ['Không sao đâu.', 'Det gör inget.'],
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
          ['Ông bà khỏe không ạ?', 'Hur mår ni, farfar och farmor?'],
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
          ['Cái này bao nhiêu tiền?', 'Hur mycket kostar den här?'],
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
      { tip: 'Peka och fråga *Cái này là gì ạ?* Det är den mest användbara frågan i början, vid bordet och på marknaden.' },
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
];
