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
// The pronouns between other people are written out: with a cousin, a driver or his
// girlfriend he is anh or em, to a child he is chú and the child is con or bé; when his
// girlfriend introduces him, con is her word for herself.

import { ADDRESS as A } from './address.js';
import { capVi as cap } from '../js/viet.js';

export const GROUPS = { family: 'Familjen', everyday: 'Vardag', time: 'Verb och tid', questions: 'Frågor', connectors: 'Bindeord' };

// The older relatives he greets, thanks and invites (Con mời dì ăn cơm), and ba, má: his own
// parents, and hers once they are married (the invite note says so).
const ELDERS = 'noun:elder|parent';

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
      {
        vi: 'Em chào anh ạ', sv: 'Hej! (till en äldre kusin)', to: 'peer',
        note: 'Hennes kusiner och andra som är lite äldre än du kallar du anh (en man) eller chị (en kvinna), och dig själv em. Till den som är yngre: Chào em!',
        ex: [['Em chào anh Hai ạ.', 'Hej, Hai!'], ['Em chào chị ạ.', 'Hej! (till en äldre kusin, kvinna)'], ['Chào em!', 'Hej! (till en yngre)']],
        t: [],
      },
    ],
  },
  {
    id: 'eaten', vi: 'Ăn cơm chưa?', sv: 'Har du ätit?', slot: 'verb:done',
    variants: [
      {
        vi: 'Ăn cơm chưa?', sv: 'Har du ätit?',
        note: 'En vardaglig hälsning, ungefär ”hur är det?”. De äldre frågar dig, och du svarar med rồi (ja, redan) eller chưa (inte än).',
        ex: [[cap(`${A.me} ăn cơm chưa?`), 'Har du ätit? (en äldre frågar dig)'], [`Dạ, ${A.me} ăn rồi ạ.`, 'Ja, jag har ätit.'], [`Dạ, ${A.me} chưa ăn ạ.`, 'Nej, inte än.']],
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
        ex: [[cap(`${A.me} tắm chưa?`), 'Har du duschat? (en äldre frågar dig)'], [`Dạ, ${A.me} tắm rồi ạ.`, 'Ja, jag har duschat.']],
        t: [[`${A.me} {w} chưa?`, 'Har du {w:sup}? (en äldre frågar dig)'],[`dạ, ${A.me} {w} rồi ạ.`, 'Ja, jag har {w:sup}.'], [`dạ, ${A.me} chưa {w} ạ.`, 'Nej, jag har inte {w:sup} än.']],
      },
    ],
  },
  {
    id: 'invite', vi: cap(`${A.me} mời ${A.you} ăn cơm`), sv: 'Varsågoda och ät! (till äldre)', slot: ELDERS,
    variants: [
      {
        vi: cap(`${A.me} mời ${A.you} ăn cơm`), sv: 'Varsågoda och ät! (till äldre)',
        note: `Innan någon äter bjuder de yngre de äldre att börja, äldst först och var och en för sig: ông bà, sedan ba má och de andra. Börja själv när de äldre har börjat. Hennes föräldrar kallar du ba och má först efter bröllopet; på besöket är de ${A.you} (eller hai bác) tills de själva säger något annat.`,
        ex: [[cap(`${A.me} mời ông bà ăn cơm.`), 'Varsågoda och ät, farmor och farfar.'], [cap(`${A.me} mời ${A.you} ăn cơm.`), 'Varsågoda och ät.'], ['Mời cả nhà ăn cơm!', 'Varsågoda allihop!']],
        t: [[`${A.me} mời {w} ăn cơm.`, 'Varsågod och ät, {w}!']],
      },
      {
        vi: cap(`${A.me} mời ${A.you} uống ___`), sv: 'Varsågoda, ta lite ___', slot: 'noun:drink',
        note: 'mời: bjuda, artigt. Så bjuder du de äldre på något att dricka.',
        ex: [[cap(`${A.me} mời ${A.you} uống trà.`), 'Varsågoda, ta lite te.'], [cap(`${A.me} rót nước cho ${A.youF} nha.`), 'Jag häller upp vatten åt dig.']],
        t: [[`${A.me} mời ${A.you} uống {w}.`, 'Varsågoda, ta lite {w}.']],
      },
      {
        vi: cap(`${A.me} mời ${A.youM} một ly`), sv: 'Får jag skåla med dig? (till en äldre man)',
        note: 'Vid bordet skålar de yngre med de äldre, en i taget. Håll glaset med båda händerna och lite lägre än deras. Alla tillsammans: một, hai, ba, dô!',
        ex: [[cap(`${A.me} mời ${A.youM} một ly.`), 'Får jag skåla med dig?'], ['Một, hai, ba, dô!', 'Ett, två, tre, skål!'], [`Dạ, ${A.me} uống ít thôi ạ.`, 'Jag dricker bara lite, tack.']],
        t: [],
      },
    ],
  },
  {
    id: 'howareyou', vi: cap(`${A.you} khỏe không ạ?`), sv: `Hur mår ${A.youSv}?`, slot: ELDERS,
    variants: [
      {
        vi: cap(`${A.you} khỏe không ạ?`), sv: `Hur mår ${A.youSv}?`,
        note: `Frågan när ni ses. Svaret: Dạ, ${A.me} khỏe ạ, jag mår bra. Fråga gärna efter var och en: Bà ngoại khỏe không ạ?`,
        ex: [[cap(`${A.you} khỏe không ạ?`), `Hur mår ${A.youSv}?`], [`Dạ, ${A.me} khỏe ạ.`, 'Jag mår bra.'], [cap(`dạo này ${A.youF} khỏe không ạ?`), 'Hur har du mått på sistone?']],
        t: [['{w} khỏe không ạ?', 'Hur mår {w}?']],
      },
      {
        vi: 'Ông bà khỏe không ạ?', sv: 'Hur mår ni, farmor och farfar?', to: 'grand',
        note: `Till far- och morföräldrarna. De kallar dig ${A.me} eller cháu.`,
        ex: [['Ông bà khỏe không ạ?', 'Hur mår ni, farmor och farfar?'], ['Ông bà vẫn khỏe. Cháu khỏe không?', 'Vi mår bra. Hur mår du? (en äldre frågar dig)']],
        t: [],
      },
      {
        vi: cap(`dạ, ba má ${A.me} khỏe ạ`), sv: 'Mina föräldrar mår bra',
        note: `Svaret när släkten frågar om din familj: ${cap(`ba má ${A.me} khỏe không?`)} Hur mår dina föräldrar? ba má: föräldrarna; cả nhà: hela familjen.`,
        ex: [[cap(`ba má ${A.me} khỏe không?`), 'Hur mår dina föräldrar? (en äldre frågar dig)'], [`Dạ, ba má ${A.me} khỏe ạ.`, 'Mina föräldrar mår bra.'], [cap(`cả nhà khỏe không ${A.me}?`), 'Mår alla bra hemma? (en äldre frågar dig)'], [`Dạ, cả nhà ${A.me} khỏe hết ạ.`, 'Alla mår bra.']],
        t: [],
      },
      {
        vi: 'Dạo này em sao rồi?', sv: 'Hur är läget?', to: 'peer',
        note: 'Till kusiner och jämnåriga, vardagligt. sao rồi: hur är det.',
        ex: [['Anh Hai khỏe không?', 'Hur mår du, Hai?'], ['Dạo này em sao rồi?', 'Hur är läget?'], ['Khỏe, cám ơn anh.', 'Bra, tack.']],
        t: [],
      },
    ],
  },
  {
    id: 'thanks', vi: cap(`${A.me} cám ơn ${A.you} ạ`), sv: 'Tack! (till äldre)', slot: ELDERS,
    variants: [
      {
        vi: cap(`${A.me} cám ơn ${A.you} ạ`), sv: 'Tack! (till äldre)',
        note: 'Till äldre säger du vem du tackar, med ạ sist. nhiều: tack så mycket. Skrivs också cảm ơn.',
        ex: [[cap(`${A.me} cám ơn ${A.you} nhiều ạ.`), 'Tack så mycket!'], [cap(`${A.me} cám ơn ông bà ạ.`), 'Tack, farmor och farfar!']],
        t: [[`${A.me} cám ơn {w} ạ.`, 'Tack, {w}!'], [`${A.me} cám ơn {w} nhiều ạ.`, 'Tack så mycket, {w}!']],
      },
      {
        vi: cap(`${A.me} cám ơn ${A.you}, cơm ngon lắm ạ`), sv: 'Tack för maten, det var jättegott!',
        note: 'Svenskans ”tack för maten” finns inte som fast fras på vietnamesiska. Tacka och beröm maten när ni har ätit.',
        ex: [[cap(`${A.me} cám ơn ${A.you}, cơm ngon lắm ạ.`), 'Tack för maten, det var jättegott!'], [cap(`${A.me} ăn no rồi, ${A.me} cám ơn ${A.youF} ạ.`), 'Jag är mätt, tack för maten.']],
        t: [],
      },
      {
        vi: 'Dạ, không có chi ạ', sv: 'Ingen orsak',
        note: 'Svaret när någon tackar dig. có gì đâu: det var så lite.',
        ex: [[cap(`cám ơn ${A.me} nha.`), 'Tack ska du ha! (en äldre säger till dig)'], ['Dạ, không có chi ạ.', 'Ingen orsak.'], ['Dạ, có gì đâu ạ.', 'Det var så lite!']],
        t: [],
      },
      {
        vi: 'Cám ơn em nha', sv: 'Tack, älskling', to: 'partner',
        note: 'Till din flickvän, eller till en yngre kusin. nha gör det varmt och mjukt.',
        ex: [['Cám ơn em nha.', 'Tack, älskling.'], ['Anh cám ơn em nhiều.', 'Tack så mycket, älskling.']],
        t: [],
      },
    ],
  },
  {
    id: 'delicious', vi: 'Ngon quá!', sv: 'Vad gott!', slot: 'noun:food|drink',
    variants: [
      {
        vi: 'Ngon quá!', sv: 'Vad gott!',
        note: 'quá efter ordet: så, väldigt. Beröm maten ofta; det gläder den som har lagat den.',
        ex: [['Ngon quá!', 'Vad gott!'], ['Món này ngon quá!', 'Den här rätten är så god!']],
        t: [['{w} ngon quá!', '{w:def} smakar så gott!']],
      },
      {
        vi: cap(`${A.youF} nấu ăn ngon quá ạ!`), sv: 'Du lagar så god mat!', slot: ELDERS,
        note: 'Beröm den som har lagat maten, med släktordet: dì, má, bà ngoại.',
        ex: [[cap(`${A.youF} nấu ăn ngon quá ạ!`), 'Du lagar så god mat!'], ['Món này ai nấu vậy ạ?', 'Vem har lagat den här rätten?']],
        t: [['{w} nấu ăn ngon quá ạ!', '{w} lagar så god mat!']],
      },
      {
        vi: 'Dạ, ngon lắm ạ', sv: 'Ja, det är jättegott',
        note: 'Svaret när de frågar om maten smakar. lắm efter ordet: mycket.',
        ex: [[`Ngon không ${A.me}?`, 'Är det gott? (en äldre frågar dig)'], ['Dạ, ngon lắm ạ.', 'Ja, det är jättegott.']],
        t: [],
      },
      {
        vi: '___ quá!', sv: 'Det är så ___!', slot: 'adj:tasty',
        note: 'Fler ord som berömmer maten. Kritisera aldrig värdens mat: säg inte lạt (smaklöst), mặn (salt) eller đắng (bittert) quá. Cay quá, så starkt, går bra att säga; det är ingen kritik.',
        ex: [['Ngọt quá!', 'Det är så sött!'], ['Giòn quá!', 'Det är så krispigt!']],
        t: [['{w} quá!', 'Det är så {w:t}!']],
      },
    ],
  },
  {
    id: 'aboutme', vi: cap(`${A.me} ở Thụy Điển`), sv: 'Jag bor i Sverige', slot: 'noun:country|city',
    variants: [
      {
        vi: cap(`${A.me} ở Thụy Điển`), sv: 'Jag bor i Sverige',
        note: `ở är att bo och att vara någonstans. Frågan du får: ${cap(`${A.me} ở đâu?`)} Var bor du?`,
        ex: [[cap(`${A.me} ở đâu?`), 'Var bor du? (en äldre frågar dig)'], [`Dạ, ${A.me} ở Thụy Điển.`, 'Jag bor i Sverige.']],
        t: [[`${A.me} ở {w}.`, 'Jag bor {w:at}.']],
      },
      {
        vi: cap(`${A.me} là người Thụy Điển`), sv: 'Jag är svensk',
        note: 'là binder två substantiv: jag är svensk.',
        ex: [[cap(`${A.me} là người nước nào?`), 'Vilket land kommer du från? (en äldre frågar dig)'],[`Dạ, ${A.me} là người Thụy Điển.`, 'Jag är svensk.']],
        t: [],
      },
      {
        vi: cap(`${A.me} từ Thụy Điển qua`), sv: 'Jag har kommit hit från Sverige', slot: 'noun:country',
        note: 'qua: komma över, till exempel över havet.',
        ex: [[cap(`${A.me} từ Thụy Điển qua.`), 'Jag har kommit hit från Sverige.'], [cap(`${A.me} qua đây chơi với gia đình.`), 'Jag är här för att hälsa på familjen.']],
        t: [[`${A.me} từ {w} qua.`, 'Jag har kommit hit {w:from}.']],
      },
    ],
  },
  {
    id: 'job', vi: cap(`${A.me} làm ___`), sv: 'Jag är ___ (till yrket)', slot: 'noun:job',
    variants: [
      {
        vi: cap(`${A.me} làm ___`), sv: 'Jag är ___ (till yrket)',
        note: `làm: göra, arbeta. Yrket kommer direkt efter, och svenskan säger det utan en: jag är lärare. Frågan du får: ${cap(`${A.me} làm nghề gì?`)}`,
        ex: [[cap(`${A.me} làm nghề gì?`), 'Vad jobbar du med? (en äldre frågar dig)'],[`Dạ, ${A.me} làm kỹ sư.`, 'Jag är ingenjör.'], [cap(`${A.me} làm việc ở văn phòng.`), 'Jag jobbar på ett kontor.']],
        t: [[`${A.me} làm {w}.`, 'Jag är {w}.'], [`dạ, ${A.me} làm {w} ở Thụy Điển.`, 'Jag jobbar som {w} i Sverige.']],
      },
      {
        vi: cap(`${A.me} là ___`), sv: 'Jag är ___',
        note: `là går också, som på svenska: ${cap(`${A.me} là bác sĩ`)}. Den som studerar säger alltid là: ${cap(`${A.me} là sinh viên`)}, jag är student.`,
        ex: [[cap(`${A.me} là bác sĩ.`), 'Jag är läkare.'], [cap(`${A.me} là sinh viên.`), 'Jag är student.']],
        t: [[`${A.me} là {w}.`, 'Jag är {w}.']],
      },
      {
        vi: cap(`bạn gái ${A.me} làm ___`), sv: 'Min flickvän är ___',
        note: `Om andra: ba ${A.me}, min pappa; bạn gái ${A.me}, min flickvän. của (av) faller ofta bort.`,
        ex: [[cap(`bạn gái ${A.me} làm y tá.`), 'Min flickvän är sjuksköterska.'], [cap(`ba ${A.me} làm giáo viên.`), 'Min pappa är lärare.']],
        t: [[`bạn gái ${A.me} làm {w}.`, 'Min flickvän är {w}.'], [`ba ${A.me} làm {w}.`, 'Min pappa är {w}.'], [`má ${A.me} làm {w}.`, 'Min mamma är {w}.']],
      },
    ],
  },
  {
    id: 'full', vi: cap(`dạ, ${A.me} no rồi ạ`), sv: 'Tack, jag är mätt',
    variants: [
      {
        vi: cap(`dạ, ${A.me} no rồi ạ`), sv: 'Tack, jag är mätt',
        note: 'Värdarna lägger mer mat i din skål så länge du äter. Säg det vänligt och tacka. thôi först: nej tack, det räcker.',
        ex: [[`Dạ, ${A.me} no rồi ạ.`, 'Tack, jag är mätt.'], [`Dạ thôi, ${A.me} ăn nhiều rồi ạ.`, 'Nej tack, jag har ätit mycket.'], [`Dạ, ${A.me} no lắm rồi ạ.`, 'Tack, jag är jättemätt.']],
        t: [],
      },
      {
        vi: cap(`dạ, ${A.me} ăn nhiều rồi ạ`), sv: 'Tack, jag har ätit mycket',
        note: 'Svaret på det du hör vid varje måltid: Ăn nhiều vô! Ät mer! Svara så, eller ta lite till och tacka.',
        ex: [['Ăn nhiều vô!', 'Ät mer! (en äldre säger till dig)'], [cap(`${A.me} ăn thêm đi!`), 'Ta lite till! (en äldre säger till dig)'], [`Dạ, ${A.me} ăn nhiều rồi ạ.`, 'Tack, jag har ätit mycket.'], [`Dạ, ${A.me} cám ơn ${A.youF} ạ.`, 'Tack.']],
        t: [],
      },
      {
        vi: cap(`cho ${A.me} ít thôi ạ`), sv: 'Bara lite, tack',
        note: 'När de öser upp åt dig. ít: lite; thôi sist: bara.',
        ex: [[cap(`cho ${A.me} ít thôi ạ.`), 'Bara lite, tack.'], [cap(`${A.me} lấy một chút thôi ạ.`), 'Jag tar bara lite.']],
        t: [],
      },
      {
        vi: cap(`${A.you} ăn thêm đi ạ`), sv: 'Ta lite mer! (till äldre)', slot: 'noun:food',
        note: 'Bjud de äldre också, och lägg upp mat åt dem med dina ätpinnar: gắp.',
        ex: [[cap(`${A.you} ăn thêm đi ạ.`), 'Ta lite mer.'], [cap(`${A.me} gắp cho ${A.youF} miếng cá nha.`), 'Jag lägger upp en bit fisk åt dig.']],
        t: [[`${A.you} ăn thêm {w} đi ạ.`, 'Ta lite mer {w:gen}.']],
      },
    ],
  },
  {
    id: 'bye', vi: cap(`${A.me} chào ${A.you}, ${A.me} về ạ`), sv: 'Hej då! (när du går hem)', slot: ELDERS,
    variants: [
      {
        vi: cap(`${A.me} chào ${A.you}, ${A.me} về ạ`), sv: 'Hej då! (när du går hem)',
        note: 'När du går hälsar du på de äldre igen, var och en, med chào. về: åka hem. Artigast: xin phép, be om lov.',
        ex: [[cap(`${A.me} chào ${A.you}, ${A.me} về ạ.`), 'Hej då, nu åker jag hem.'], [cap(`${A.me} xin phép về ạ.`), 'Nu ska jag gå hem, om det går bra.']],
        t: [[`${A.me} chào {w}, ${A.me} về ạ.`, 'Hej då, {w}!']],
      },
      {
        vi: cap(`${A.me} đi nha`), sv: 'Nu går jag!', slot: 'verb:go',
        note: 'När du går ut säger du vart, med nha sist, så vet de äldre var du är. I söder säger man nha också till äldre.',
        ex: [[cap(`${A.me} đi nha ${A.youF}.`), 'Nu går jag!'], [cap(`${A.me} đi chợ với Lan nha.`), 'Jag går och handlar med Lan.']],
        t: [[`${A.me} {w} nha.`, 'Nu ska jag {w}.']],
      },
      {
        vi: cap(`${A.you} đi cẩn thận nha`), sv: 'Kör försiktigt!',
        note: 'När de äldre åker hem. hẹn gặp lại: vi ses.',
        ex: [[cap(`${A.you} đi cẩn thận nha.`), 'Kör försiktigt!'], [cap(`hẹn gặp lại ${A.you}.`), 'Vi ses!']],
        t: [],
      },
      {
        vi: cap(`thưa ${A.you}, ${A.me} đi`), sv: 'Nu går jag (mycket artigt)',
        note: 'Söderns gamla, mycket artiga sätt, som barnen lär sig hemma: thưa när man går ut och när man kommer hem.',
        ex: [[cap(`thưa ${A.you}, ${A.me} đi.`), 'Nu går jag.'], [cap(`thưa ${A.you}, ${A.me} mới về.`), 'Nu är jag hemma igen.']],
        t: [],
      },
    ],
  },
  {
    id: 'sleep', vi: cap(`${A.me} đi ngủ nha ${A.you}`), sv: 'God natt! (till äldre)', slot: ELDERS,
    variants: [
      {
        vi: cap(`${A.me} đi ngủ nha ${A.you}`), sv: 'God natt! (till äldre)',
        note: 'Till äldre säger man i söder hellre att man går och lägger sig än chúc ngủ ngon. ngủ ngon: sov gott.',
        ex: [[cap(`${A.me} đi ngủ nha ${A.you}.`), 'Nu går jag och lägger mig. God natt!'], [cap(`${A.you} ngủ ngon nha.`), 'Sov gott!']],
        t: [[`${A.me} đi ngủ nha {w}.`, 'God natt, {w}!']],
      },
      {
        vi: cap(`dạ, ${A.me} ngủ ngon lắm ạ`), sv: 'Ja, jag sov jättegott',
        note: `Svaret när de frågar på morgonen: ${cap(`tối qua ${A.me} ngủ ngon không?`)} Sov du gott i natt?`,
        ex: [[cap(`tối qua ${A.me} ngủ ngon không?`), 'Sov du gott i natt? (en äldre frågar dig)'],[`Dạ, ${A.me} ngủ ngon lắm ạ.`, 'Ja, jag sov jättegott.'], ['Dạ, hơi nóng một chút ạ.', 'Det var lite varmt.']],
        t: [],
      },
      {
        vi: 'Ngủ ngon nha em', sv: 'Sov gott, älskling', to: 'partner',
        note: 'Till din flickvän.',
        ex: [['Ngủ ngon nha em.', 'Sov gott, älskling.'], ['Anh đi ngủ trước nha.', 'Jag går och lägger mig före dig.']],
        t: [],
      },
    ],
  },
  {
    id: 'call', vi: '___ ơi!', sv: '___! (när du ropar på någon)', slot: ELDERS,
    variants: [
      {
        vi: '___ ơi!', sv: '___! (när du ropar på någon)',
        note: 'ơi efter släktordet eller namnet när du ropar på någon: Dì ơi! Chú Ba ơi!',
        ex: [['Má ơi!', 'Mamma!'], ['Chú Ba ơi!', 'Farbror Ba!']],
        t: [['{w} ơi!', '{w}!'], [`{w} ơi, ${A.me} mời {w} vô ăn cơm ạ.`, '{w}, varsågod, maten är klar!']],
      },
      {
        vi: `Dạ, ${A.me} đây!`, sv: 'Ja, här är jag!',
        note: 'När någon äldre ropar på dig svarar du dạ, aldrig gì? (vad?). Sedan kommer du.',
        ex: [[cap(`${A.me} ơi, lại đây!`), 'Kom hit! (en äldre säger till dig)'],[`Dạ, ${A.me} đây!`, 'Ja, här är jag!'], [`Dạ, ${A.me} tới liền!`, 'Jag kommer strax!']],
        t: [],
      },
      {
        vi: 'Em ơi!', sv: 'Ursäkta! (till en servitör)', to: 'peer',
        note: 'Så ropar du på en servitör eller försäljare som är yngre än du. Är hon äldre: Chị ơi! Är han äldre: Anh ơi!',
        ex: [['Em ơi, tính tiền!', 'Ursäkta, kan jag få notan?'], ['Chị ơi, cho em hỏi.', 'Ursäkta, får jag fråga en sak?']],
        t: [],
      },
    ],
  },
  {
    id: 'name', vi: cap(`${A.me} tên là ___`), sv: 'Jag heter ___',
    variants: [
      {
        vi: cap(`${A.me} tên là ___`), sv: 'Jag heter ___',
        note: `tên: namn. Frågan du får: ${cap(`${A.me} tên gì?`)} Vietnameser använder förnamnet, som kommer sist: Nguyễn Thị Lan kallas Lan.`,
        ex: [[cap(`${A.me} tên gì?`), 'Vad heter du? (en äldre frågar dig)'],[`Dạ, ${A.me} tên là Erik.`, 'Jag heter Erik.']],
        t: [],
      },
      {
        vi: 'Bé tên gì?', sv: 'Vad heter du? (till ett litet barn)', to: 'child',
        note: 'Till ett litet barn säger du bé eller con, och om dig själv chú.',
        ex: [['Bé tên gì?', 'Vad heter du?'], ['Chú tên là Erik.', 'Jag heter Erik.']],
        t: [],
      },
    ],
  },
  {
    id: 'age', vi: cap(`dạ, ${A.me} ba mươi tuổi`), sv: 'Jag är trettio år',
    variants: [
      {
        vi: cap(`dạ, ${A.me} ba mươi tuổi`), sv: 'Jag är trettio år',
        note: `Svaret när de frågar: ${cap(`${A.me} bao nhiêu tuổi?`)} Hur gammal är du? Åldern avgör vem som är anh, chị eller em, så frågan kommer tidigt och är inte närgången. Svara med talet och tuổi.`,
        ex: [[cap(`${A.me} bao nhiêu tuổi?`), 'Hur gammal är du? (en äldre frågar dig)'], [`Dạ, ${A.me} ba mươi tuổi.`, 'Jag är trettio år.'], [cap(`${A.me} tuổi con gì?`), 'Vilket djurtecken är du född i? (en äldre frågar dig)']],
        t: [],
      },
      {
        vi: 'Anh lớn hơn em', sv: 'Jag är äldre än du', to: 'peer',
        note: 'Med kusinerna räknar ni ut vem som är äldst: den äldre är anh eller chị, den yngre em. Man frågar gärna efter födelseåret.',
        ex: [['Em sinh năm nào?', 'Vilket år är du född?'], ['Vậy anh lớn hơn em.', 'Då är jag äldre än du.'], ['Em kêu anh là anh nha.', 'Kalla mig anh, okej?']],
        t: [],
      },
      {
        vi: 'Con mấy tuổi rồi?', sv: 'Hur gammal är du? (till ett barn)', to: 'child',
        note: 'mấy frågar efter ett litet tal. Barnet svarar: Dạ, con năm tuổi.',
        ex: [['Con mấy tuổi rồi?', 'Hur gammal är du?'], ['Dạ, con năm tuổi.', 'Jag är fem.']],
        t: [],
      },
    ],
  },
  {
    id: 'married', vi: cap(`dạ, ${A.me} chưa có vợ ạ`), sv: 'Nej, jag är inte gift än',
    variants: [
      {
        vi: cap(`dạ, ${A.me} chưa có vợ ạ`), sv: 'Nej, jag är inte gift än',
        note: `Svaret när de frågar: ${cap(`${A.me} có vợ chưa?`)} Ordagrant: har du en fru än? Frågan är vanlig och vänligt menad. Kortare: Dạ, chưa ạ, inte än; eller Dạ, có rồi ạ, ja.`,
        ex: [[cap(`${A.me} có vợ chưa?`), 'Är du gift? (en äldre frågar dig)'],[`Dạ, ${A.me} chưa có vợ ạ.`, 'Nej, jag är inte gift än.'], [cap(`${A.me} có bạn gái rồi ạ.`), 'Jag har en flickvän.']],
        t: [],
      },
      {
        vi: cap(`dạ, tụi ${A.me} chưa biết ạ`), sv: 'Det vet vi inte än',
        note: `Svaret, med ett leende, när de frågar er två: Chừng nào hai đứa cưới? När ska ni gifta er? hai đứa: ni två (om yngre); vi är tụi ${A.me}.`,
        ex: [['Chừng nào hai đứa cưới?', 'När ska ni gifta er? (en äldre frågar dig)'], [`Dạ, tụi ${A.me} chưa biết ạ.`, 'Det vet vi inte än.']],
        t: [],
      },
      {
        vi: cap(`dạ, ${A.me} chưa có con ạ`), sv: 'Nej, jag har inga barn än',
        note: `Svaret när de frågar: ${cap(`${A.me} có con chưa?`)} Har du barn? Kortare: Dạ, chưa ạ, inte än.`,
        ex: [[cap(`${A.me} có con chưa?`), 'Har du barn? (en äldre frågar dig)'], [`Dạ, ${A.me} chưa có con ạ.`, 'Nej, jag har inga barn än.']],
        t: [],
      },
    ],
  },
  {
    id: 'siblings', vi: cap(`${A.me} có ___`), sv: 'Jag har ___ (syskon, barn)', slot: 'noun:sib',
    variants: [
      {
        vi: cap(`${A.me} có ___`), sv: 'Jag har ___ (syskon, barn)',
        note: `Svaret när de frågar: ${cap(`${A.me} có mấy anh chị em?`)} Hur många syskon har du? Syskon och barn räknas med klassord: người för äldre, đứa för yngre. một người anh trai, en storebror; một đứa em gái, en lillasyster.`,
        ex: [[cap(`${A.me} có mấy anh chị em?`), 'Hur många syskon har du? (en äldre frågar dig)'],[`Dạ, ${A.me} có một người anh trai với một đứa em gái.`, 'Jag har en storebror och en lillasyster.']],
        t: [[`${A.me} có {w:mot}.`, 'Jag har {w:en}.'], [`${A.me} không có {w}.`, 'Jag har {ingen} {w}.']],
      },
      {
        vi: cap(`${A.me} là con út`), sv: 'Jag är yngst (av syskonen)',
        note: 'con út: det yngsta barnet; con đầu: det äldsta; con một: enda barnet. I söder får syskonen också namn efter ordningen, från Hai.',
        ex: [[cap(`${A.me} là con út.`), 'Jag är yngst.'], [cap(`${A.me} là con một.`), 'Jag är enda barnet.']],
        t: [],
      },
    ],
  },
  {
    id: 'introduce', vi: cap(`đây là ba má ${A.me}`), sv: 'Det här är mina föräldrar', slot: 'noun:elder|parent|sib',
    variants: [
      {
        vi: cap(`đây là ___ của ${A.me}`), sv: 'Det här är min ___',
        note: `Bra när du visar bilder hemifrån. của (av) faller ofta bort: ba má ${A.me}, mina föräldrar.`,
        ex: [[cap(`đây là ba má ${A.me}.`), 'Det här är mina föräldrar.'], [cap(`đây là nhà ${A.me} ở Thụy Điển.`), 'Det här är mitt hus i Sverige.']],
        t: [[`đây là {w} của ${A.me}.`, 'Det här är {min} {w}.']],
      },
      {
        vi: 'Đây là chú Ba', sv: 'Det här är farbror Ba',
        note: `Så presenterar släkten folk för dig, ofta med namnet efter födelseordningen. Hälsa direkt: ${cap(`${A.me} chào chú Ba ạ`)}.`,
        ex: [['Đây là chú Ba.', 'Det här är farbror Ba.'], [cap(`${A.me} chào chú Ba đi.`), 'Säg hej till farbror Ba. (en äldre säger till dig)'],[cap(`${A.me} chào chú Ba ạ.`), 'Hej, farbror Ba!']],
        t: [],
      },
      {
        vi: 'Đây là bạn trai con', sv: 'Det här är min pojkvän',
        note: 'Så presenterar din flickvän dig för de äldre; med dem kallar hon sig con. Hälsa sedan på var och en.',
        ex: [['Dạ, đây là bạn trai con, anh Erik.', 'Det här är min pojkvän Erik.']],
        t: [],
      },
    ],
  },
  {
    id: 'speak', vi: cap(`${A.me} biết nói tiếng Việt một chút`), sv: 'Jag kan prata lite vietnamesiska', slot: 'noun:lang',
    variants: [
      {
        vi: cap(`${A.me} biết nói ___ một chút`), sv: 'Jag kan prata lite ___',
        note: 'biết nói: kunna tala. một chút sist: lite.',
        ex: [[cap(`${A.me} biết nói tiếng Việt một chút.`), 'Jag kan prata lite vietnamesiska.'], [cap(`${A.you} biết nói tiếng Anh không ạ?`), `Kan ${A.youSv} prata engelska?`]],
        t: [[`${A.me} biết nói {w} một chút.`, 'Jag kan prata lite {w}.'], [`${A.me} không biết nói {w}.`, 'Jag kan inte prata {w}.'], [`${A.you} biết nói {w} không ạ?`, `Kan ${A.youSv} prata {w}?`]],
      },
      {
        vi: cap(`${A.me} học ___`), sv: 'Jag lär mig ___',
        note: 'học: lära sig, plugga.',
        ex: [[cap(`${A.me} học tiếng Việt để nói chuyện với ${A.you}.`), 'Jag lär mig vietnamesiska för att kunna prata med er.'], [cap(`bạn gái ${A.me} dạy ${A.me} tiếng Việt.`), 'Min flickvän lär mig vietnamesiska.']],
        t: [[`${A.me} học {w}.`, 'Jag lär mig {w}.'], [`${A.me} muốn học {w}.`, 'Jag vill lära mig {w}.']],
      },
      {
        vi: 'Tiếng Việt khó quá!', sv: 'Vietnamesiska är så svårt!',
        note: 'Tonerna är det svåra: ma, má, mà, mả, mã och mạ är olika ord.',
        ex: [['Tiếng Việt khó quá!', 'Vietnamesiska är så svårt!'], ['Tiếng Thụy Điển có khó không?', 'Är svenska svårt? (en äldre frågar dig)']],
        t: [],
      },
    ],
  },
  {
    id: 'compliment', vi: cap(`dạ, ${A.me} mới học thôi ạ`), sv: 'Tack, jag har bara börjat lära mig',
    variants: [
      {
        vi: cap(`dạ, ${A.me} mới học thôi ạ`), sv: 'Tack, jag har bara börjat lära mig',
        note: 'Svaret när de berömmer din vietnamesiska: blygsamt, som det hör till. mới: nyss; thôi sist: bara.',
        ex: [[cap(`${A.me} nói tiếng Việt giỏi quá!`), 'Du pratar så bra vietnamesiska! (en äldre säger till dig)'],[`Dạ, ${A.me} mới học thôi ạ.`, 'Tack, jag har bara börjat lära mig.'], [`Dạ, ${A.me} nói chưa giỏi ạ.`, 'Tack, men jag pratar inte så bra än.']],
        t: [],
      },
      {
        vi: cap(`dạ, ${A.me} cám ơn ạ`), sv: 'Tack! (när de berömmer dig)',
        note: `Släkten säger rakt ut vad de ser, också om din längd och din vikt: ${cap(`${A.me} đẹp trai quá!`)} Vad stilig du är! Det är omtanke; tacka.`,
        ex: [[cap(`${A.me} đẹp trai quá!`), 'Vad stilig du är! (en äldre säger till dig)'], [cap(`${A.me} cao quá!`), 'Vad lång du är! (en äldre säger till dig)'], [`Dạ, ${A.me} cám ơn ạ.`, 'Tack!']],
        t: [],
      },
      {
        vi: 'Đẹp quá!', sv: 'Vad fint!', slot: 'noun:place',
        note: 'Beröm hemmet och barnen. dễ thương: gullig, söt.',
        ex: [['Nhà đẹp quá!', 'Vilket fint hus!'], ['Bé dễ thương quá!', 'Vad söt den lilla är!']],
        t: [['{w} đẹp quá!', '{w:def} är så {adj:fin}!']],
      },
    ],
  },
  {
    id: 'help', vi: cap(`để ${A.me} phụ ${A.youF}`), sv: 'Låt mig hjälpa dig', slot: 'verb:chore',
    variants: [
      {
        vi: cap(`để ${A.me} ___ cho`), sv: 'Låt mig ___',
        note: 'để: låt. phụ: hjälpa till (söder). Som gäst blir du ofta stoppad, men det uppskattas att du erbjuder dig.',
        ex: [[cap(`để ${A.me} phụ ${A.youF}.`), 'Låt mig hjälpa dig.'], [cap(`để ${A.me} rửa chén cho.`), 'Låt mig diska.']],
        t: [[`để ${A.me} {w} cho.`, 'Låt mig {w}.'], [`để ${A.me} phụ ${A.youF} {w}.`, 'Jag hjälper dig att {w}.']],
      },
      {
        vi: cap(`dạ, để ${A.me} phụ một chút ạ`), sv: 'Låt mig hjälpa till lite',
        note: `Värdarna svarar oftast: ${cap(`thôi, ${A.me} ngồi chơi đi`)}, nej då, sätt dig och vila. ngồi chơi: sitta och ta det lugnt. Erbjud dig en gång till; säger de nej igen, tacka och sätt dig.`,
        ex: [[cap(`thôi, ${A.me} ngồi chơi đi.`), 'Nej då, sätt dig och vila. (en äldre säger till dig)'], [cap(`${A.me} là khách mà!`), 'Du är ju gäst! (en äldre säger till dig)'], [`Dạ, để ${A.me} phụ một chút ạ.`, 'Låt mig hjälpa till lite.']],
        t: [],
      },
      {
        vi: cap(`${A.youF} chỉ ${A.me} ___ với`), sv: 'Kan du visa mig hur man ___?',
        note: 'chỉ: visa, lära ut. với sist gör en bön mjukare (söder).',
        ex: [[cap(`${A.youF} chỉ ${A.me} nấu món này với.`), 'Kan du lära mig att laga den här rätten?']],
        t: [[`${A.youF} chỉ ${A.me} {w} với.`, 'Kan du visa mig hur man {w:pres}?']],
      },
    ],
  },
  {
    id: 'permission', vi: cap(`${A.me} xin phép ___ ạ`), sv: 'Ursäkta, jag ska ___', slot: 'verb:go',
    variants: [
      {
        vi: cap(`${A.me} xin phép ___ ạ`), sv: 'Ursäkta, jag ska ___',
        note: 'xin phép: be om lov. Det artiga sättet att gå från bordet eller från ett besök.',
        ex: [[cap(`${A.me} xin phép đi vệ sinh ạ.`), 'Ursäkta, jag ska gå på toaletten.'], [cap(`${A.me} xin phép về trước ạ.`), 'Ursäkta, jag går hem lite före er.']],
        t: [[`${A.me} xin phép {w} ạ.`, 'Ursäkta, jag ska {w}.']],
      },
      {
        vi: cap(`${A.me} xin phép thắp nhang cho ông bà ạ`), sv: 'Får jag tända rökelse för förfäderna?',
        note: 'När du kommer hem till släkten första gången, till Tết eller på en minnesdag, đám giỗ: tänd rökelse vid husaltaret och buga. Fråga först. ông bà är här förfäderna.',
        ex: [[cap(`${A.me} xin phép thắp nhang cho ông bà ạ.`), 'Får jag tända rökelse för förfäderna?']],
        t: [],
      },
      {
        vi: cap(`${A.me} xin phép chụp hình ${A.you} ạ`), sv: 'Får jag ta ett kort på er?',
        note: 'Fråga först, särskilt vid husaltaret och i templet.',
        ex: [[cap(`${A.me} xin phép chụp hình ${A.you} ạ.`), 'Får jag ta ett kort på er?'], ['Cả nhà chụp chung một tấm nha!', 'Ska vi ta ett kort allihop?']],
        t: [],
      },
    ],
  },
  {
    id: 'gift', vi: cap(`${A.me} có chút quà biếu ${A.you}`), sv: 'Jag har en liten present till er', slot: ELDERS,
    variants: [
      {
        vi: cap(`${A.me} có chút quà biếu ${A.you}`), sv: 'Jag har en liten present till er',
        note: 'biếu: ge till äldre, artigare än tặng. Ge och ta emot med båda händerna. En present öppnas sällan direkt.',
        ex: [[cap(`${A.me} có chút quà biếu ${A.you} ạ.`), 'Jag har en liten present till er.'], ['Đây là sô cô la Thụy Điển.', 'Det här är svensk choklad.']],
        t: [[`${A.me} có chút quà biếu {w} ạ.`, 'Jag har en liten present till {w}.']],
      },
      {
        vi: `Dạ, ${A.me} xin`, sv: 'Tack, gärna (när du tar emot något)',
        note: `När en äldre ger dig något, mat, en present eller lì xì: ta emot med båda händerna och säg Dạ, ${A.me} xin, eller tacka.`,
        ex: [[cap(`${A.me} lấy cái này đi.`), 'Ta den här. (en äldre säger till dig)'],[`Dạ, ${A.me} xin. ${cap(A.me)} cám ơn ${A.youF} ạ.`, 'Tack så mycket.']],
        t: [],
      },
    ],
  },
  {
    id: 'wish', vi: cap(`${A.me} chúc ${A.you} năm mới mạnh khỏe`), sv: 'Gott nytt år och god hälsa! (till äldre)', slot: ELDERS,
    variants: [
      {
        vi: cap(`${A.me} chúc ${A.you} năm mới mạnh khỏe`), sv: 'Gott nytt år och god hälsa! (till äldre)',
        note: 'Till Tết önskar du de äldre hälsa och lycka, och de ger dig lì xì i ett rött kuvert. chúc: önska.',
        ex: [[cap(`${A.me} chúc ${A.you} năm mới mạnh khỏe ạ.`), 'Gott nytt år och god hälsa!'], [cap(`${A.me} chúc ${A.you} năm mới an khang thịnh vượng ạ.`), 'Gott nytt år, med hälsa och framgång!'], [cap(`${A.me} chúc ông bà sống lâu trăm tuổi ạ.`), 'Jag önskar er ett långt liv, farmor och farfar!']],
        t: [[`${A.me} chúc {w} năm mới mạnh khỏe ạ.`, 'Gott nytt år och god hälsa, {w}!']],
      },
      {
        vi: cap(`${A.me} chúc ${A.youF} sinh nhật vui vẻ`), sv: 'Grattis på födelsedagen!',
        note: 'Samma chúc för alla önskningar: sinh nhật vui vẻ, glad födelsedag; till ett brudpar trăm năm hạnh phúc.',
        ex: [[cap(`${A.me} chúc ${A.youF} sinh nhật vui vẻ ạ.`), 'Grattis på födelsedagen!'], ['Chúc cô dâu chú rể trăm năm hạnh phúc!', 'Jag önskar brudparet ett långt och lyckligt liv tillsammans!']],
        t: [[`${A.me} chúc {w} sinh nhật vui vẻ ạ.`, 'Grattis på födelsedagen, {w}!']],
      },
    ],
  },
  {
    id: 'sorry', vi: cap(`${A.me} xin lỗi ${A.you}`), sv: 'Förlåt! (till äldre)', slot: ELDERS,
    variants: [
      {
        vi: cap(`${A.me} xin lỗi ${A.you}`), sv: 'Förlåt! (till äldre)',
        note: 'xin lỗi: förlåt, ursäkta. Till äldre säger du vem du ber om förlåtelse, med ạ sist.',
        ex: [[cap(`${A.me} xin lỗi ${A.you} ạ.`), 'Förlåt!'], [cap(`${A.me} xin lỗi, ${A.me} không biết.`), 'Förlåt, jag visste inte.'], [cap(`${A.me} xin lỗi, ${A.me} tới trễ.`), 'Förlåt att jag är sen.']],
        t: [[`${A.me} xin lỗi {w} ạ.`, 'Förlåt, {w}!']],
      },
      {
        vi: 'Dạ, không sao đâu ạ', sv: 'Det gör inget',
        note: `Svaret du får när du ber om förlåtelse: ${cap(`không sao đâu ${A.me}`)}. Ber de äldre dig om förlåtelse, svarar du samma sak med dạ och ạ. đâu sist gör nejet starkare.`,
        ex: [[cap(`không sao đâu ${A.me}.`), 'Det gör inget. (en äldre säger till dig)'], ['Dạ, không sao đâu ạ.', 'Det gör inget.'], ['Dạ, không sao ạ.', 'Det är ingen fara.']],
        t: [],
      },
      {
        vi: 'Anh xin lỗi em', sv: 'Förlåt, älskling', to: 'partner',
        note: 'Till din flickvän.',
        ex: [['Anh xin lỗi em.', 'Förlåt, älskling.'], ['Em đừng giận anh nha.', 'Var inte arg på mig.']],
        t: [],
      },
    ],
  },
  {
    id: 'sweden', vi: 'Bên Thụy Điển lạnh lắm', sv: 'Det är väldigt kallt i Sverige', slot: 'adj:weather',
    variants: [
      {
        vi: 'Bên Thụy Điển lạnh lắm', sv: 'Det är väldigt kallt i Sverige',
        note: 'bên: på andra sidan, där borta. Släkten frågar gärna om kylan, snön och mörkret.',
        ex: [[cap(`bên đó lạnh không ${A.me}?`), 'Är det kallt där borta? (en äldre frågar dig)'],['Dạ, mùa đông lạnh lắm, có tuyết nữa ạ.', 'Ja, på vintern är det väldigt kallt, och det snöar.'], ['Dạ, mùa hè trời sáng tới khuya ạ.', 'På sommaren är det ljust till sent på kvällen.']],
        t: [['bên Thụy Điển có {w} không?', 'Är det {w:t} i Sverige? (en äldre frågar dig)']],
      },
      {
        vi: 'Việt Nam nóng hơn Thụy Điển', sv: 'Vietnam är varmare än Sverige',
        note: 'hơn efter ordet: mer än, -are.',
        ex: [['Việt Nam nóng hơn Thụy Điển nhiều.', 'Vietnam är mycket varmare än Sverige.'], ['Đồ ăn Việt Nam ngon hơn.', 'Vietnamesisk mat är godare.']],
        t: [],
      },
    ],
  },
  {
    id: 'keepintouch', vi: cap(`${A.me} gọi cho ${A.you} nha`), sv: 'Jag ringer er, okej?', slot: ELDERS,
    variants: [
      {
        vi: cap(`${A.me} gọi cho ${A.you} nha`), sv: 'Jag ringer er, okej?',
        note: 'Familjerna håller kontakt på Zalo, med samtal, video och meddelanden. gọi: ringa; nhắn tin: skriva ett meddelande.',
        ex: [[cap(`${A.me} gọi video cho ${A.you} nha.`), 'Jag ringer er på video, okej?'], [cap(`${A.you} có Zalo không ạ?`), `Har ${A.youSv} Zalo?`], [cap(`${A.me} nhắn tin cho ${A.youF} nha.`), 'Jag skickar ett meddelande till dig.']],
        t: [],
      },
      {
        vi: cap(`${A.me} nhớ ${A.you} lắm`), sv: 'Jag saknar er så mycket',
        note: 'nhớ: sakna, och minnas. Säg det när ni hörs från Sverige, eller när du åker.',
        ex: [[cap(`${A.me} nhớ ${A.you} lắm.`), 'Jag saknar er så mycket.'], [cap(`năm sau ${A.me} qua thăm ${A.you} nữa.`), 'Nästa år kommer jag och hälsar på igen.']],
        t: [[`${A.me} nhớ {w} lắm.`, 'Jag saknar {w} så mycket.']],
      },
    ],
  },
  {
    id: 'love', vi: 'Anh yêu em', sv: 'Jag älskar dig',
    variants: [
      {
        vi: 'Anh yêu em', sv: 'Jag älskar dig', to: 'partner',
        note: 'Med din flickvän är du anh och hon em. yêu: älska. I söder är thương varmare och vanligare: Anh thương em.',
        ex: [['Anh yêu em.', 'Jag älskar dig.'], ['Anh thương em nhiều lắm.', 'Jag älskar dig så mycket.']],
        t: [],
      },
      {
        vi: 'Anh nhớ em', sv: 'Jag saknar dig', to: 'partner',
        note: 'nhớ: sakna, och minnas.',
        ex: [['Anh nhớ em quá.', 'Jag saknar dig så.'], ['Em ở đâu vậy?', 'Var är du?']],
        t: [],
      },
      {
        vi: 'Em đẹp quá!', sv: 'Du är så vacker!', to: 'partner',
        note: 'dễ thương: söt, gullig, söderns favoritord.',
        ex: [['Em đẹp quá!', 'Du är så vacker!'], ['Em dễ thương quá!', 'Du är så söt!']],
        t: [],
      },
      {
        vi: 'Em muốn ___ không?', sv: 'Vill du ___?', to: 'partner', slot: 'verb:act',
        note: 'Vad ska ni hitta på? Samma fråga går till en yngre kusin.',
        ex: [['Em muốn đi chơi không?', 'Vill du hitta på något?'], ['Em muốn ăn gì?', 'Vad vill du äta?']],
        t: [['em muốn {w} không?', 'Vill du {w}?'], ['anh muốn {w}.', 'Jag vill {w}.']],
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
        note: 'muốn står före verbet, som vill på svenska. Verbet ändras aldrig. Till de äldre frågar du artigt med có … không ạ: Bà có muốn nghỉ không ạ? Vill du vila, farmor? Till bordet bjuder du dem med mời.',
        ex: [[cap(`${A.me} muốn nghỉ một chút.`), 'Jag vill vila en stund.'], [cap(`${A.me} muốn đi ngủ.`), 'Jag vill gå och lägga mig.']],
        t: [[`${A.me} muốn {w}.`, 'Jag vill {w}.'], [`${A.me} không muốn {w}.`, 'Jag vill inte {w}.']],
      },
      {
        vi: cap(`${A.me} muốn ăn ___`), sv: 'Jag vill äta ___', slot: 'noun:food',
        note: 'Räknar du, kommer một och klassordet först: một trái xoài, một ổ bánh mì.',
        ex: [[cap(`${A.me} muốn ăn phở.`), 'Jag vill äta nudelsoppa.']],
        t: [[`${A.me} muốn ăn {w:mot}.`, 'Jag vill äta {w:en}.']],
      },
      {
        vi: cap(`${A.me} muốn uống ___`), sv: 'Jag vill dricka ___', slot: 'noun:drink|water',
        ex: [[cap(`${A.me} muốn uống nước.`), 'Jag vill dricka vatten.']],
        t: [[`${A.me} muốn uống {w:mot}.`, 'Jag vill dricka {w:en}.'], [`${A.you} muốn uống {w:mot} không ạ?`, `Vill ${A.youSv} ha {w:en}?`]],
      },
      {
        vi: cap(`cho ${A.me} xin ___`), sv: 'Kan jag få ___?', slot: 'noun:food|drink|water|table',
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
        ex: [[cap(`${A.me} thích cà phê sữa đá.`), 'Jag tycker om iskaffe med mjölk.'], [cap(`${A.me} thích ăn cay không?`), 'Tycker du om stark mat? (en äldre frågar dig)']],
        t: [[`${A.me} thích {w}.`, 'Jag tycker om {w:gen}.'], [`${A.me} không thích {w}.`, 'Jag tycker inte om {w:gen}.'], [`${A.you} thích {w} không ạ?`, `Tycker ${A.youSv} om {w:gen}?`]],
      },
      {
        vi: cap(`${A.me} thích ___ lắm`), sv: 'Jag tycker mycket om ___',
        note: 'lắm efter ordet förstärker: mycket.',
        ex: [[cap(`${A.me} thích món này lắm.`), 'Jag tycker mycket om den här rätten.']],
        t: [[`${A.me} thích {w} lắm.`, 'Jag tycker mycket om {w:gen}.']],
      },
      {
        vi: cap(`${A.me} thích ___`), sv: 'Jag tycker om att ___', slot: 'verb:hobby',
        note: `Svaret när de frågar: ${cap(`${A.me} thích làm gì?`)} Vad tycker du om att göra? Efter thích kommer verbet direkt, utan något ”att”. với: och.`,
        ex: [[cap(`${A.me} thích làm gì?`), 'Vad tycker du om att göra? (en äldre frågar dig)'], [`Dạ, ${A.me} thích câu cá với chụp hình.`, 'Jag tycker om att fiska och fotografera.']],
        t: [[`${A.me} thích {w}.`, 'Jag tycker om att {w}.'], [`${A.me} thích {w} lắm.`, 'Jag tycker mycket om att {w}.']],
      },
      {
        vi: cap(`${A.me} thích Việt Nam lắm`), sv: 'Jag tycker mycket om Vietnam', slot: 'noun:country|city',
        note: 'Om landet, staden och hennes familjs hembygd säger du bara gott; det gläder släkten.',
        ex: [[cap(`${A.me} thích Việt Nam lắm.`), 'Jag tycker mycket om Vietnam.'], [cap(`${A.me} thích miền Tây lắm.`), 'Jag tycker mycket om Mekongdeltat.']],
        t: [[`${A.me} thích {w} lắm.`, 'Jag tycker mycket om {w}.']],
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
        ex: [['Cái này tiếng Việt gọi là gì ạ?', 'Vad heter det här på vietnamesiska?'], ['Cái này là cái muỗng.', 'Det här är en sked.'], ['Chữ này nghĩa là gì ạ?', 'Vad betyder det här ordet?']],
        t: [],
      },
    ],
  },
  {
    id: 'price', vi: 'Bao nhiêu tiền?', sv: 'Hur mycket kostar det?', slot: 'noun:goods!count',
    variants: [
      {
        vi: 'Cái này bao nhiêu tiền?', sv: 'Hur mycket kostar den här?',
        note: 'Peka och fråga. På marknaden räcker ofta: Bao nhiêu? Priset sägs ofta utan ngàn: năm chục, femtiotusen.',
        ex: [['Cái này bao nhiêu tiền?', 'Hur mycket kostar den här?'], ['Bao nhiêu một ký?', 'Hur mycket kostar ett kilo?'], ['Năm chục.', 'Femtiotusen.']],
        t: [['{w} này bao nhiêu tiền?', 'Hur mycket kostar {denhar} {w:def}?']],
      },
      {
        vi: 'Mắc quá!', sv: 'Det är för dyrt!',
        note: 'På marknaden prutar man, vänligt och med ett leende. bớt: sänka priset.',
        ex: [['Mắc quá! Bớt chút được không?', 'För dyrt! Kan du sänka lite?'], ['Một trăm được không?', 'Går det för hundratusen?']],
        t: [['{w} này mắc quá!', '{denhar} {w:def} är för {adj:dyr}!']],
      },
      {
        vi: 'Chị ơi, ___ bao nhiêu?', sv: 'Ursäkta, vad kostar ___?', to: 'peer', slot: 'noun:goods',
        note: 'Till en försäljare som är lite äldre än du: chị (en kvinna) eller anh (en man), och du är em. Till den som är yngre: em. Frukt och kött kostar per kilo.',
        ex: [['Chị ơi, cái này bao nhiêu?', 'Ursäkta, vad kostar den här?'], ['Chị ơi, xoài bao nhiêu một ký?', 'Ursäkta, vad kostar mangon per kilo?'], ['Em lấy cái này.', 'Jag tar den här.']],
        t: [['chị ơi, {w} bao nhiêu?', 'Ursäkta, vad kostar {w:def}?']],
      },
    ],
  },
  {
    id: 'toilet', vi: 'Nhà vệ sinh ở đâu ạ?', sv: 'Var är toaletten?',
    variants: [
      {
        vi: 'Nhà vệ sinh ở đâu ạ?', sv: 'Var är toaletten?',
        note: 'Bredvid toaletten sitter ofta en vòi xịt, en bidédusch.',
        ex: [['Nhà vệ sinh ở đâu ạ?', 'Var är toaletten?'], [cap(`${A.me} xin phép đi vệ sinh ạ.`), 'Ursäkta, jag ska gå på toaletten.']],
        t: [],
      },
      {
        vi: cap(`${A.me} đi tắm nha`), sv: 'Jag går och duschar',
        note: 'I värmen duschar man ofta flera gånger om dagen.',
        ex: [[cap(`${A.me} đi tắm nha.`), 'Jag går och duschar.'], ['Nhà tắm có nước nóng không ạ?', 'Finns det varmvatten i badrummet?']],
        t: [],
      },
      {
        vi: 'Hết giấy vệ sinh rồi ạ', sv: 'Toalettpappret är slut',
        note: 'hết: slut.',
        ex: [['Hết giấy vệ sinh rồi ạ.', 'Toalettpappret är slut.'], ['Hết nước nóng rồi ạ.', 'Varmvattnet är slut.']],
        t: [],
      },
    ],
  },
  {
    id: 'feel', vi: cap(`${A.me} mệt quá`), sv: 'Jag är så trött', slot: 'adj:feel',
    variants: [
      {
        vi: cap(`${A.me} ___ quá`), sv: 'Jag är så ___',
        note: 'Ett beskrivande ord fungerar som ett verb: inget ”är” behövs. quá eller lắm efter ordet: så, väldigt.',
        ex: [[cap(`${A.me} mệt quá.`), 'Jag är så trött.'], [cap(`${A.me} đói bụng rồi.`), 'Nu är jag hungrig.']],
        t: [[`${A.me} {w} quá.`, 'Jag är så {w}.'], [`${A.me} {w} lắm.`, 'Jag är väldigt {w}.']],
      },
      {
        vi: cap(`${A.you} có mệt không ạ?`), sv: `Är ${A.youSv} trötta?`,
        note: 'Fråga de äldre efter en lång dag. có … không: en ja- eller nej-fråga.',
        ex: [[cap(`${A.you} có mệt không ạ?`), `Är ${A.youSv} trötta?`], [cap(`${A.you} đói bụng chưa ạ?`), `Är ${A.youSv} hungriga?`]],
        t: [],
      },
      {
        vi: 'Em ___ không?', sv: 'Är du ___?', to: 'partner',
        note: 'Till din flickvän, eller till en yngre kusin.',
        ex: [['Em mệt không?', 'Är du trött?'], ['Anh hơi buồn ngủ.', 'Jag är lite sömnig.']],
        t: [['em {w} không?', 'Är du {w}?'], ['anh {w} quá.', 'Jag är så {w}.']],
      },
    ],
  },
  {
    id: 'sick', vi: cap(`${A.me} bị đau bụng`), sv: 'Jag har ont i magen', slot: 'noun:body',
    variants: [
      {
        vi: cap(`${A.me} bị đau ___`), sv: 'Jag har ont i ___',
        note: 'bị före något dåligt som drabbar en; đau: göra ont. Kroppsdelen kommer efter.',
        ex: [[cap(`${A.me} bị đau bụng.`), 'Jag har ont i magen.'], [cap(`${A.me} nhức đầu quá.`), 'Jag har så ont i huvudet.']],
        t: [[`${A.me} bị đau {w}.`, 'Jag har ont i {w:def}.'], [`${A.me} đau {w} quá.`, 'Jag har så ont i {w:def}.']],
      },
      {
        vi: cap(`${A.me} bị ___`), sv: 'Jag har ___', slot: 'noun:ailment',
        note: 'Samma bị före sjukdomen: bị sốt, bị cảm.',
        ex: [[cap(`${A.me} bị sốt.`), 'Jag har feber.'], [cap(`${A.me} bị cảm.`), 'Jag är förkyld.']],
        t: [[`${A.me} bị {w}.`, 'Jag har {w:en}.']],
      },
      {
        vi: cap(`dạ, ${A.me} hơi mệt thôi ạ`), sv: 'Jag är bara lite trött',
        note: `Svaret när de frågar: ${cap(`${A.me} bị sao vậy?`)} Vad är det med dig? hơi: lite; thôi sist: bara. De äldre har ofta ett råd: dầu gió, cạo gió, cháo. Säg till om du behöver en läkare, bác sĩ.`,
        ex: [[cap(`${A.me} bị sao vậy?`), 'Vad är det med dig? (en äldre frågar dig)'], [`Dạ, ${A.me} hơi mệt thôi ạ.`, 'Jag är bara lite trött.'], [cap(`${A.me} cần đi bác sĩ.`), 'Jag behöver gå till läkaren.'], [`Dạ, ${A.me} uống thuốc rồi ạ.`, 'Ja, jag har tagit medicin.']],
        t: [],
      },
    ],
  },
  {
    id: 'weather', vi: 'Trời nóng quá!', sv: 'Det är så varmt!', slot: 'adj:weather',
    variants: [
      {
        vi: 'Trời ___ quá!', sv: 'Det är så ___!',
        note: 'trời: himlen, vädret. Trời nóng: det är varmt ute.',
        ex: [['Trời nóng quá!', 'Det är så varmt!'], ['Hôm nay trời mát.', 'Det är svalt i dag.']],
        t: [['trời {w} quá!', 'Det är så {w:t}!'], ['hôm nay trời {w} quá.', 'Det är så {w:t} i dag.']],
      },
      {
        vi: 'Mưa rồi!', sv: 'Nu regnar det!',
        note: 'Under regnperioden kommer en kraftig skur nästan varje eftermiddag och går snart över. trú mưa: vänta under tak.',
        ex: [['Mưa rồi!', 'Nu regnar det!'], ['Chờ tạnh mưa rồi đi.', 'Vi väntar tills det slutar regna.']],
        t: [],
      },
      {
        vi: cap(`${A.me} thấy nóng quá`), sv: 'Jag är så varm',
        note: 'Om hur du själv har det: thấy, känna. mở quạt: sätta på fläkten.',
        ex: [[cap(`${A.me} thấy nóng quá.`), 'Jag är så varm.'], [cap(`${A.me} mở quạt được không ạ?`), 'Får jag sätta på fläkten?'], [cap(`${A.you} có lạnh không ạ?`), `Fryser ${A.youSv}?`]],
        t: [],
      },
    ],
  },
  {
    id: 'need', vi: cap(`${A.me} cần ___`), sv: 'Jag behöver ___', slot: 'noun:thing',
    variants: [
      {
        vi: cap(`${A.me} cần ___`), sv: 'Jag behöver ___',
        note: 'cần: behöva. Som gäst: säg till, värdarna vill att du har det bra.',
        ex: [[cap(`${A.me} cần một cái khăn tắm ạ.`), 'Jag behöver en badhandduk.'], [cap(`${A.me} cần đi nhà thuốc ạ.`), 'Jag behöver gå till apoteket.']],
        t: [[`${A.me} cần {w}.`, 'Jag behöver {w:en}.']],
      },
      {
        vi: 'Mật khẩu wifi là gì ạ?', sv: 'Vad är lösenordet till wifi?',
        note: 'Wifi finns nästan överallt, också på kaféer; lösenordet står ofta på väggen.',
        ex: [['Mật khẩu wifi là gì ạ?', 'Vad är lösenordet till wifi?'], ['Ở đây có wifi không ạ?', 'Finns det wifi här?']],
        t: [],
      },
    ],
  },
  {
    id: 'noteat', vi: cap(`${A.me} không ăn ___`), sv: 'Jag äter inte ___', slot: 'noun:food',
    variants: [
      {
        vi: cap(`${A.me} không ăn ___`), sv: 'Jag äter inte ___',
        note: 'không före verbet: inte. Säg det i god tid, så slipper värdarna laga fel.',
        ex: [[cap(`${A.me} không ăn thịt bò.`), 'Jag äter inte nötkött.'], [cap(`${A.me} không ăn cay lắm.`), 'Jag äter inte så stark mat.'], [cap(`${A.me} ăn chay.`), 'Jag äter vegetariskt.']],
        t: [[`${A.me} không ăn {w}.`, 'Jag äter inte {w:gen}.']],
      },
      {
        vi: cap(`${A.me} không uống ___`), sv: 'Jag dricker inte ___', slot: 'noun:drink',
        note: 'Vid bordet vill männen gärna skåla. Säg vänligt nej, eller ít thôi, bara lite.',
        ex: [[cap(`${A.me} không uống rượu.`), 'Jag dricker inte sprit.'], [`Dạ, ${A.me} uống ít thôi ạ.`, 'Jag dricker bara lite, tack.']],
        t: [[`${A.me} không uống {w}.`, 'Jag dricker inte {w:gen}.']],
      },
      {
        vi: cap(`${A.me} bị dị ứng ___`), sv: 'Jag är allergisk mot ___',
        note: 'Säg det tydligt; många rätter har jordnötter, räkor eller fisksås i sig.',
        ex: [[cap(`${A.me} bị dị ứng tôm.`), 'Jag är allergisk mot räkor.'], [cap(`${A.me} bị dị ứng đậu phộng.`), 'Jag är allergisk mot jordnötter.']],
        t: [],
      },
    ],
  },
  {
    id: 'goto', vi: cap(`${A.me} đi xe buýt`), sv: 'Jag åker buss', slot: 'noun:ride',
    variants: [
      {
        vi: cap(`${A.me} đi ___`), sv: 'Jag åker ___',
        note: 'đi: gå eller åka. Fordonet kommer direkt efter, som på svenska: đi xe buýt, åka buss.',
        ex: [[cap(`${A.me} đi Grab về.`), 'Jag tar en Grab hem.'], [cap(`${A.me} đi xe máy với Lan.`), 'Jag åker moped med Lan.']],
        t: [[`${A.me} đi {w}.`, 'Jag åker {w}.'], [`${A.me} đi {w} về.`, 'Jag åker {w} hem.']],
      },
      {
        vi: cap(`${A.me} muốn tới ___`), sv: 'Jag vill åka till ___', slot: 'noun:town',
        note: 'tới: komma till, åka till. Platsen kommer direkt efter, utan något till.',
        ex: [[cap(`${A.me} muốn tới chợ nổi.`), 'Jag vill åka till den flytande marknaden.'], [cap(`${A.me} muốn tới chợ nổi Cái Răng.`), 'Jag vill åka till den flytande marknaden i Cái Răng.']],
        t: [[`${A.me} muốn tới {w}.`, 'Jag vill åka {w:to}.']],
      },
      {
        vi: 'Anh ơi, cho em ra ___', sv: 'Kan du köra mig till ___?', to: 'peer', slot: 'noun:town',
        note: 'Till en förare på xe ôm eller Grab: han är anh, du är em. ra: ut till.',
        ex: [['Anh ơi, cho em ra sân bay.', 'Kan du köra mig till flygplatsen?'], ['Cho em xuống đây.', 'Jag kliver av här.']],
        t: [['anh ơi, cho em ra {w}.', 'Kan du köra mig {w:to}?']],
      },
    ],
  },
  {
    id: 'buy', vi: cap(`${A.me} muốn mua ___`), sv: 'Jag vill köpa ___', slot: 'noun:goods',
    variants: [
      {
        vi: cap(`${A.me} muốn mua ___`), sv: 'Jag vill köpa ___',
        note: 'mua: köpa. Räknar du, kommer một och klassordet först: một cái nón.',
        ex: [[cap(`${A.me} muốn mua một cái nón.`), 'Jag vill köpa en hatt.'], [cap(`${A.me} muốn mua quà cho ba má.`), 'Jag vill köpa presenter till mina föräldrar.']],
        t: [[`${A.me} muốn mua {w:mot}.`, 'Jag vill köpa {w:en}.']],
      },
      {
        vi: cap(`${A.me} đi mua ___`), sv: 'Jag går och köper ___', slot: 'noun:food',
        note: 'đi mua: gå och köpa. Mat köper man på marknaden, chợ, eller med sig från ett gatukök. Frukt, kött och fisk kostar per kilo: một ký, ett kilo.',
        ex: [[cap(`${A.me} đi chợ mua trái cây.`), 'Jag går och köper frukt på marknaden.'], [cap(`${A.me} lấy một ký xoài.`), 'Jag tar ett kilo mango.']],
        t: [[`${A.me} đi mua {w}.`, 'Jag går och köper {w:gen}.']],
      },
      {
        vi: cap(`${A.me} lấy ___`), sv: 'Jag tar ___',
        note: 'lấy: ta. Så säger du när du har bestämt dig.',
        ex: [[cap(`${A.me} lấy cái này.`), 'Jag tar den här.'], [cap(`${A.me} lấy hai trái xoài.`), 'Jag tar två mangor.']],
        t: [[`${A.me} lấy {w:mot}.`, 'Jag tar {w:en}.']],
      },
      {
        vi: 'Có cỡ lớn hơn không?', sv: 'Finns den i en större storlek?',
        note: 'cỡ: storlek. Kläderna i Vietnam är ofta sydda för kortare människor än svenskar.',
        ex: [['Có cỡ lớn hơn không?', 'Finns den i en större storlek?'], [cap(`cho ${A.me} mặc thử nha.`), 'Får jag prova den?']],
        t: [],
      },
    ],
  },
  {
    id: 'stay', vi: cap(`${A.me} ở lại hai tuần`), sv: 'Jag stannar i två veckor', slot: 'noun:period',
    variants: [
      {
        vi: cap(`${A.me} ở lại hai ___`), sv: 'Jag stannar i två ___',
        note: `ở lại: stanna. Frågan du får: ${cap(`${A.me} ở lại bao lâu?`)}`,
        ex: [[cap(`${A.me} ở lại bao lâu?`), 'Hur länge stannar du? (en äldre frågar dig)'],[`Dạ, ${A.me} ở lại một tháng.`, 'Jag stannar en månad.']],
        t: [[`${A.me} ở lại hai {w}.`, 'Jag stannar i två {w:pl}.'], [`${A.me} ở Việt Nam một {w}.`, 'Jag är i Vietnam {w:en}.']],
      },
      {
        vi: cap(`tối nay ${A.me} ngủ lại đây ạ`), sv: 'I kväll sover jag över här',
        note: 'Sover du över hos släkten blir du väl omhändertagen. Säg till om det du behöver.',
        ex: [[cap(`tối nay ${A.me} ngủ lại đây ạ.`), 'I kväll sover jag över här.'], [cap(`${A.me} ngủ ở đâu ạ?`), 'Var ska jag sova?']],
        t: [],
      },
      {
        vi: cap(`cho ${A.me} mượn ___ ạ`), sv: 'Kan jag få låna ___?', slot: 'noun:lend!count',
        note: 'mượn: låna. Det du kan behöva låna som gäst: en hjälm till mopeden, ett paraply, en handduk. Be aldrig att få låna pengar eller en plånbok.',
        ex: [[cap(`cho ${A.me} mượn cái khăn tắm ạ.`), 'Kan jag få låna en badhandduk?'], [cap(`cho ${A.me} mượn xe máy ạ.`), 'Kan jag få låna mopeden?']],
        t: [[`cho ${A.me} mượn {w:cl} ạ.`, 'Kan jag få låna {w:cl}?']],
      },
    ],
  },
  {
    id: 'wait', vi: cap(`${A.you} chờ ${A.me} một chút ạ`), sv: 'Vänta lite på mig',
    variants: [
      {
        vi: cap(`${A.you} chờ ${A.me} một chút ạ`), sv: 'Vänta lite på mig',
        note: 'chờ: vänta. một chút eller chút xíu: lite. liền: genast (söder).',
        ex: [[cap(`${A.you} chờ ${A.me} một chút ạ.`), 'Vänta lite på mig.'], [`Dạ, ${A.me} tới liền!`, 'Jag kommer strax!']],
        t: [],
      },
      {
        vi: cap(`${A.you} cứ từ từ ạ`), sv: `Ta den tid ${A.youSv} behöver`,
        note: `Har du bråttom säger de äldre: ${cap(`từ từ thôi ${A.me}`)}, ta det lugnt. Själv säger du cứ từ từ när de gör något för dig och du väntar; cứ: bara, gärna. Skynda dig heter lẹ lên i söder; det säger man bara till barn och jämnåriga.`,
        ex: [[cap(`từ từ thôi ${A.me}!`), 'Ta det lugnt! (en äldre säger till dig)'], [cap(`không cần vội đâu ${A.me}.`), 'Det är ingen brådska. (en äldre säger till dig)'], [cap(`${A.you} cứ từ từ ạ.`), `Ta den tid ${A.youSv} behöver.`]],
        t: [],
      },
    ],
  },
];

// Verbs and time. A Vietnamese verb never changes: time words (hôm qua, ngày mai) and the small
// words before the verb (đã, đang, sẽ, mới, sắp) say when. The modal verbs phải, nên, biết and
// có thể come before the verb, được after it.
const TIME = [
  {
    id: 'already', vi: cap(`${A.me} đã ___ rồi`), sv: 'Jag har redan ___', slot: 'verb:done',
    variants: [
      {
        vi: cap(`${A.me} đã ___ rồi`), sv: 'Jag har redan ___',
        note: `đã före verbet: det har hänt; rồi sist: redan, klart. Verbet ändras aldrig. I tal räcker ofta rồi ensamt: ${cap(`${A.me} ăn rồi`)}.`,
        ex: [[cap(`${A.me} ăn sáng chưa?`), 'Har du ätit frukost? (en äldre frågar dig)'],[`Dạ, ${A.me} đã ăn sáng rồi ạ.`, 'Ja, jag har redan ätit frukost.'], [cap(`${A.me} đã gọi cho ba má rồi.`), 'Jag har redan ringt mina föräldrar.']],
        t: [[`${A.me} đã {w} rồi.`, 'Jag har redan {w:sup}.']],
      },
      {
        vi: 'Trễ rồi', sv: 'Det är sent',
        note: 'rồi efter ett beskrivande ord eller ett verb: nu har det blivit så.',
        ex: [['Trễ rồi!', 'Det är sent!'], ['Tới rồi!', 'Nu är vi framme!'], [cap(`${A.me} đói bụng rồi.`), 'Nu är jag hungrig.']],
        t: [],
      },
    ],
  },
  {
    id: 'been', vi: cap(`${A.me} đi ___ rồi`), sv: 'Jag har varit i ___', slot: 'noun:city',
    variants: [
      {
        vi: cap(`${A.me} đi ___ rồi`), sv: 'Jag har varit i ___',
        note: `Släkten frågar gärna var du har varit: ${cap(`${A.me} đi Đà Lạt chưa?`)} Svara med rồi (ja, redan) eller chưa (inte än).`,
        ex: [[cap(`${A.me} đi Đà Lạt chưa?`), 'Har du varit i Da Lat? (en äldre frågar dig)'],[`Dạ, ${A.me} đi rồi ạ.`, 'Ja, det har jag.'], [`Dạ, ${A.me} chưa đi ạ.`, 'Nej, inte än.']],
        t: [[`${A.me} đi {w} rồi.`, 'Jag har varit {w:at}.'], [`${A.me} chưa đi {w}.`, 'Jag har inte varit {w:at} än.']],
      },
      {
        vi: cap(`${A.me} qua Việt Nam ba lần rồi`), sv: 'Jag har varit i Vietnam tre gånger',
        note: 'qua: komma över, från ett annat land. lần: gång. mấy frågar efter ett litet tal.',
        ex: [[cap(`${A.me} qua Việt Nam mấy lần rồi?`), 'Hur många gånger har du varit i Vietnam? (en äldre frågar dig)'],[`Dạ, ${A.me} qua đây ba lần rồi ạ.`, 'Jag har varit här tre gånger.'], ['Dạ, lần đầu tiên ạ.', 'Det är första gången.']],
        t: [],
      },
    ],
  },
  {
    id: 'doing', vi: cap(`${A.me} đang ___`), sv: 'Jag håller på att ___', slot: 'verb:busy',
    variants: [
      {
        vi: cap(`${A.me} đang ___`), sv: 'Jag håller på att ___',
        note: 'đang före verbet: håller på, just nu. Ropar någon äldre på dig och du inte kan komma, svarar du dạ och säger vad du gör.',
        ex: [[`Dạ, ${A.me} đang tắm ạ!`, 'Jag duschar!'], [cap(`${A.me} đang học tiếng Việt.`), 'Jag håller på att lära mig vietnamesiska.'], ['Trời đang mưa.', 'Det regnar just nu.']],
        t: [[`dạ, ${A.me} đang {w} ạ.`, 'Jag håller på att {w}.']],
      },
      {
        vi: 'Lan đang ___', sv: 'Lan ___ just nu',
        note: 'När de frågar efter någon. ông och bà är här Lans farfar och farmor.',
        ex: [[`Lan đâu rồi ${A.me}?`, 'Var är Lan? (en äldre frågar dig)'],['Dạ, Lan đang tắm ạ.', 'Lan duschar.'], ['Ông đang ngủ trưa.', 'Farfar sover middag.']],
        t: [['dạ, Lan đang {w} ạ.', 'Lan {w:pres} just nu.']],
      },
      {
        vi: cap(`${A.youF} đang làm gì vậy ạ?`), sv: 'Vad håller du på med?',
        note: 'Fråga, och erbjud dig att hjälpa till.',
        ex: [[cap(`${A.youF} đang làm gì vậy ạ?`), 'Vad håller du på med?'], [cap(`${A.youF} đang nấu cơm.`), 'Jag lagar mat. (en äldre säger till dig)'], [cap(`để ${A.me} phụ ${A.youF}.`), 'Låt mig hjälpa dig.']],
        t: [],
      },
      {
        vi: 'Em đang làm gì đó?', sv: 'Vad gör du, älskling?', to: 'partner',
        note: 'Till din flickvän, i telefon eller i ett meddelande. đó sist gör frågan mjuk.',
        ex: [['Em đang làm gì đó?', 'Vad gör du, älskling?'], ['Anh đang ăn cơm.', 'Jag äter.'], ['Em đang ở đâu?', 'Var är du?']],
        t: [],
      },
    ],
  },
  {
    id: 'will', vi: cap(`${A.me} sẽ ___`), sv: 'Jag ska ___', slot: 'verb:plan',
    variants: [
      {
        vi: cap(`${A.me} sẽ ___`), sv: 'Jag ska ___',
        note: 'sẽ före verbet: det ska hända. Står ett tidsord i meningen faller sẽ ofta bort.',
        ex: [[cap(`${A.me} sẽ học tiếng Việt nhiều hơn.`), 'Jag ska plugga mer vietnamesiska.'], [cap(`sang năm ${A.me} sẽ qua nữa ạ.`), 'Nästa år kommer jag tillbaka.']],
        t: [[`${A.me} sẽ {w}.`, 'Jag ska {w}.']],
      },
      {
        vi: cap(`ngày mai ${A.me} qua thăm ${A.you}`), sv: 'I morgon kommer jag och hälsar på er', slot: 'adv:future',
        note: 'Tidsordet först, som på svenska; verbet ändras inte. qua thăm: komma och hälsa på.',
        ex: [[cap(`ngày mai ${A.me} qua thăm ${A.you} ạ.`), 'I morgon kommer jag och hälsar på er.'], [cap(`tối nay ${A.me} gọi cho ba má.`), 'I kväll ringer jag mina föräldrar.']],
        t: [[`{w} ${A.me} qua thăm ${A.you}.`, '{w} kommer jag och hälsar på er.']],
      },
    ],
  },
  {
    id: 'soon', vi: cap(`${A.me} sắp về Thụy Điển rồi`), sv: 'Snart åker jag hem till Sverige', slot: 'verb:plan',
    variants: [
      {
        vi: cap(`${A.me} sắp về Thụy Điển rồi`), sv: 'Snart åker jag hem till Sverige',
        note: 'sắp före verbet: snart, strax; rồi sist hör ofta till. về: åka hem.',
        ex: [[cap(`${A.me} sắp về Thụy Điển rồi.`), 'Snart åker jag hem till Sverige.'], [cap(`${A.me} sắp đi chợ với Lan rồi.`), 'Jag ska snart till marknaden med Lan.']],
        t: [[`${A.me} sắp {w} rồi.`, 'Jag ska snart {w}.']],
      },
      {
        vi: 'Sắp tới rồi!', sv: 'Snart framme!', slot: 'noun:town',
        note: 'I bilen eller på mopeden. tới: komma fram.',
        ex: [['Sắp tới rồi!', 'Snart framme!'], ['Sắp tới nhà rồi.', 'Snart är vi hemma.']],
        t: [['sắp tới {w} rồi.', 'Snart är vi {w:at}.']],
      },
      {
        vi: 'Sắp Tết rồi', sv: 'Snart är det Tết',
        note: 'sắp går också före ett substantiv eller ett väderord: det kommer snart.',
        ex: [['Sắp Tết rồi!', 'Snart är det Tết!'], ['Sắp mưa rồi.', 'Det börjar snart regna.']],
        t: [],
      },
      {
        vi: 'Sắp tới chưa anh?', sv: 'Är vi snart framme?', to: 'peer',
        note: 'Till föraren på xe ôm eller Grab: han är anh, du är em.',
        ex: [['Sắp tới chưa anh?', 'Är vi snart framme?'], ['Sắp tới rồi em.', 'Snart framme.']],
        t: [],
      },
    ],
  },
  {
    id: 'just', vi: cap(`${A.me} mới ___`), sv: 'Jag har just ___', slot: 'verb:done',
    variants: [
      {
        vi: cap(`${A.me} mới ___`), sv: 'Jag har just ___',
        note: 'mới före verbet: nyss, just. I söder vanligare än vừa.',
        ex: [[cap(`${A.me} mới dậy.`), 'Jag har just gått upp.'], [cap(`${A.me} mới ăn cơm xong.`), 'Jag har just ätit.']],
        t: [[`${A.me} mới {w}.`, 'Jag har just {w:sup}.']],
      },
      {
        vi: cap(`${A.me} vừa ___ xong`), sv: 'Jag har precis ___', slot: 'verb:busy',
        note: 'vừa före verbet: precis; xong sist: klar. vừa mới betyder detsamma.',
        ex: [[cap(`${A.me} vừa ăn xong.`), 'Jag har precis ätit.'], [cap(`${A.me} vừa tắm xong.`), 'Jag har precis duschat.']],
        t: [[`${A.me} vừa {w} xong.`, 'Jag har precis {w:sup}.']],
      },
      {
        vi: cap(`${A.me} mới tới`), sv: 'Jag har just kommit',
        note: `Med ett tidsord betyder mới först, så sent som: ${cap(`${A.me} mới tới hôm qua`)}, jag kom först i går.`,
        ex: [[cap(`${A.me} mới tới hả?`), 'Har du just kommit? (en äldre frågar dig)'],[`Dạ, ${A.me} mới tới ạ.`, 'Ja, jag har just kommit.'], [cap(`${A.me} mới tới hôm qua.`), 'Jag kom först i går.']],
        t: [],
      },
    ],
  },
  {
    id: 'past', vi: cap(`hôm qua ${A.me} gặp chú Ba`), sv: 'I går träffade jag farbror Ba', slot: 'adv:past',
    variants: [
      {
        vi: cap(`hôm qua ${A.me} gặp chú Ba`), sv: 'I går träffade jag farbror Ba',
        note: 'Vietnamesiskan har inga tempus: tidsordet visar att det har hänt, och verbet ändras inte. Med ett tidsord behövs inget đã.',
        ex: [[cap(`hôm qua ${A.me} gặp chú Ba.`), 'I går träffade jag farbror Ba.'], [cap(`sáng nay ${A.me} đi chợ với Lan.`), 'I morse var jag på marknaden med Lan.'], [cap(`năm ngoái ${A.me} qua Việt Nam.`), 'I fjol var jag i Vietnam.']],
        t: [[`{w} ${A.me} gặp chú Ba.`, '{w} träffade jag farbror Ba.']],
      },
      {
        vi: cap(`hôm qua ${A.me} ___`), sv: 'I går ___ jag', slot: 'verb:went',
        note: `Frågan du får: ${cap(`hôm qua ${A.me} làm gì?`)} Vad gjorde du i går?`,
        ex: [[cap(`hôm qua ${A.me} làm gì?`), 'Vad gjorde du i går? (en äldre frågar dig)'],[`Dạ, hôm qua ${A.me} đi chơi với Lan ạ.`, 'I går var jag ute med Lan.']],
        t: [[`hôm qua ${A.me} {w}.`, 'I går {w:past+jag}.']],
      },
    ],
  },
  {
    id: 'days', vi: 'Hôm nay thứ hai', sv: 'I dag är det måndag', slot: 'noun:day',
    variants: [
      {
        vi: 'Hôm nay ___', sv: 'I dag är det ___',
        note: 'Veckodagarna har nummer från söndagen: thứ hai, den andra, är måndag. Frågan: Hôm nay thứ mấy? Vilken dag är det i dag?',
        ex: [['Hôm nay thứ mấy?', 'Vilken dag är det i dag?'], ['Hôm nay thứ hai.', 'I dag är det måndag.'], ['Mai chủ nhật.', 'I morgon är det söndag.']],
        t: [['hôm nay {w}.', 'I dag är det {w}.']],
      },
      {
        vi: cap(`thứ bảy ${A.me} rảnh`), sv: 'På lördag är jag ledig',
        note: 'Dagen först, utan något på: thứ bảy, på lördag. thứ bảy này: nu på lördag; thứ bảy tuần sau: lördag nästa vecka.',
        ex: [[cap(`thứ bảy ${A.me} rảnh.`), 'På lördag är jag ledig.'], [cap(`thứ bảy này ${A.me} đi Vũng Tàu với Lan.`), 'Nu på lördag åker jag till Vung Tau med Lan.']],
        t: [[`{w} ${A.me} rảnh.`, '{w:at} är jag ledig.'], [`{w} ${A.me} về Thụy Điển.`, '{w:at} åker jag hem till Sverige.']],
      },
    ],
  },
  {
    id: 'months', vi: cap(`${A.me} sinh tháng năm`), sv: 'Jag är född i maj', slot: 'noun:month',
    variants: [
      {
        vi: cap(`${A.me} sinh ___`), sv: 'Jag är född i ___',
        note: 'Månaderna har nummer: tháng một, januari; tháng hai, februari. tháng före talet är en månad i kalendern, efter talet en tid: hai tháng, två månader.',
        ex: [[cap(`${A.me} sinh tháng mấy?`), 'Vilken månad är du född? (en äldre frågar dig)'],[`Dạ, ${A.me} sinh tháng năm ạ.`, 'Jag är född i maj.']],
        t: [[`${A.me} sinh {w}.`, 'Jag är född {w:at}.']],
      },
      {
        vi: cap(`tháng tư năm sau ${A.me} qua nữa`), sv: 'I april nästa år kommer jag tillbaka',
        note: 'qua nữa: komma hit igen. Säg det när du åker; det gläder släkten.',
        ex: [[cap(`tháng tư năm sau ${A.me} qua nữa ạ.`), 'I april nästa år kommer jag tillbaka.'], [cap(`tháng mười hai ${A.me} được nghỉ.`), 'I december får jag ledigt.']],
        t: [[`{w} năm sau ${A.me} qua nữa ạ.`, '{w:at} nästa år kommer jag tillbaka.']],
      },
      {
        vi: 'Mùa mưa từ tháng năm tới tháng mười một', sv: 'Regnperioden varar från maj till november',
        note: 'I söder finns två årstider: mùa mưa, regnperioden, och mùa khô, torrperioden. từ … tới: från … till.',
        ex: [['Mùa mưa từ tháng năm tới tháng mười một.', 'Regnperioden varar från maj till november.'], ['Tháng tư nóng lắm.', 'I april är det väldigt varmt.']],
        t: [],
      },
    ],
  },
  {
    id: 'clock', vi: 'Mấy giờ mình đi ạ?', sv: 'Hur dags åker vi?',
    variants: [
      {
        vi: 'Mấy giờ mình đi ạ?', sv: 'Hur dags åker vi?',
        note: 'mấy giờ: hur dags, vilken tid. mình: vi, du och jag och familjen.',
        ex: [['Mấy giờ mình đi ạ?', 'Hur dags åker vi?'], ['Bảy giờ sáng mai.', 'Klockan sju i morgon bitti.'], ['Mấy giờ mình ăn cơm ạ?', 'Hur dags äter vi?']],
        t: [],
      },
      {
        vi: 'Mấy giờ rồi ạ?', sv: 'Vad är klockan?',
        note: 'Svaret har rồi sist: hai giờ rồi, klockan är två. rưỡi: halv; hai giờ rưỡi är halv tre.',
        ex: [['Mấy giờ rồi ạ?', 'Vad är klockan?'], ['Hai giờ rưỡi rồi.', 'Den är halv tre. (en äldre säger till dig)']],
        t: [],
      },
      {
        vi: cap(`${A.me} dậy lúc sáu giờ`), sv: 'Jag går upp klockan sex',
        note: 'lúc före klockslaget: klockan, vid. sáng, chiều eller tối efter: sáu giờ sáng, klockan sex på morgonen.',
        ex: [[cap(`${A.me} dậy lúc sáu giờ sáng.`), 'Jag går upp klockan sex på morgonen.'], ['Lúc ba giờ chiều mình đi nha.', 'Vi åker klockan tre i eftermiddag.']],
        t: [],
      },
    ],
  },
  {
    id: 'must', vi: cap(`${A.me} phải ___`), sv: 'Jag måste ___', slot: 'verb:must',
    variants: [
      {
        vi: cap(`${A.me} phải ___`), sv: 'Jag måste ___',
        note: 'phải före verbet: måste.',
        ex: [[cap(`${A.me} phải uống thuốc.`), 'Jag måste ta medicin.'], [cap(`mai ${A.me} phải đổi tiền.`), 'I morgon måste jag växla pengar.']],
        t: [[`${A.me} phải {w}.`, 'Jag måste {w}.']],
      },
      {
        vi: cap(`${A.me} phải đi rồi ạ`), sv: 'Nu måste jag gå',
        note: 'När du måste gå: be om ursäkt och tacka.',
        ex: [[`Trễ rồi, ${A.me} phải về ạ.`, 'Det är sent, jag måste åka hem.'], [cap(`mai ${A.me} phải dậy sớm.`), 'I morgon måste jag gå upp tidigt.']],
        t: [],
      },
      {
        vi: 'Dạ, không cần đâu ạ', sv: 'Nej tack, det behövs inte',
        note: `không phải före ett verb: behöver inte (Mai ${A.me} không phải đi làm, i morgon behöver jag inte jobba). Som svar: nej, det stämmer inte. Att tacka nej till hjälp: không cần đâu.`,
        ex: [[cap(`để ${A.youF} chở ${A.me} đi.`), 'Jag skjutsar dig. (en äldre säger till dig)'], [`Dạ, không cần đâu ạ, ${A.me} đi Grab được rồi.`, 'Det behövs inte, jag kan ta en Grab.']],
        t: [],
      },
    ],
  },
  {
    id: 'should', vi: 'Mình nên ___', sv: 'Vi borde ___', slot: 'verb:plan',
    variants: [
      {
        vi: 'Mình nên ___', sv: 'Vi borde ___',
        note: 'nên före verbet: borde. mình: vi, du och jag. Till de äldre blir det ett förslag; fråga gärna med có nên … không ạ?',
        ex: [['Mình nên đi sớm.', 'Vi borde åka tidigt.'], ['Mình có nên mang áo mưa không ạ?', 'Borde vi ta med regnjackor?']],
        t: [['mình nên {w}.', 'Vi borde {w}.'], ['mình có nên {w} không ạ?', 'Borde vi {w}?']],
      },
      {
        vi: cap(`${A.me} nên mua gì làm quà ạ?`), sv: 'Vad borde jag köpa som present?',
        note: 'Fråga de äldre om råd; det uppskattas.',
        ex: [[cap(`${A.me} nên mua gì làm quà ạ?`), 'Vad borde jag köpa som present?'], [cap(`${A.me} nên mang theo áo mưa.`), 'Du borde ta med en regnjacka.']],
        t: [],
      },
      {
        vi: 'Mình không nên uống nước máy, phải không ạ?', sv: 'Man ska inte dricka kranvatten, eller hur?',
        note: 'không nên: man ska inte, det är bäst att låta bli. Fråga de äldre; de ger gärna råd.',
        ex: [['Mình không nên uống nước máy, phải không ạ?', 'Man ska inte dricka kranvatten, eller hur?'], ['Ừ, không nên uống nước máy.', 'Nej, drick inte kranvatten. (en äldre säger till dig)'], ['Không nên ra nắng buổi trưa.', 'Man ska inte gå ut i solen mitt på dagen.']],
        t: [],
      },
    ],
  },
  {
    id: 'can', vi: cap(`${A.me} ăn cay được`), sv: 'Jag tål stark mat',
    variants: [
      {
        vi: cap(`${A.me} ăn cay được`), sv: 'Jag tål stark mat',
        note: `được efter verbet: kan, klarar. Frågan kommer vid första måltiden: ${cap(`${A.me} ăn cay được không?`)}`,
        ex: [[cap(`${A.me} ăn cay được không?`), 'Tål du stark mat? (en äldre frågar dig)'], [`Dạ, ${A.me} ăn cay được ạ.`, 'Ja, jag tål stark mat.'], [cap(`${A.me} ăn sầu riêng được không?`), 'Kan du äta durian? (en äldre frågar dig)']],
        t: [],
      },
      {
        vi: cap(`${A.me} uống được một chút`), sv: 'Jag dricker lite grann',
        note: 'Vid bordet frågar männen gärna om du dricker. Svara vänligt; ít thôi: bara lite.',
        ex: [[cap(`${A.me} uống bia được không?`), 'Dricker du öl? (en äldre frågar dig)'],[`Dạ, ${A.me} uống được một chút ạ.`, 'Ja, lite grann.']],
        t: [],
      },
      {
        vi: cap(`${A.me} ngủ không được`), sv: 'Jag kan inte sova',
        note: 'Inte kunna: không được efter verbet, eller không före och được sist.',
        ex: [[cap(`tối qua ${A.me} ngủ không được.`), 'I natt kunde jag inte sova.'], [cap(`${A.me} không ăn mắm được.`), 'Jag klarar inte fermenterad fisk.']],
        t: [],
      },
    ],
  },
  {
    id: 'know', vi: cap(`${A.me} biết ___`), sv: 'Jag kan ___', slot: 'verb:skill',
    variants: [
      {
        vi: cap(`${A.me} biết ___`), sv: 'Jag kan ___',
        note: `biết före verbet: kunna, ha lärt sig. Frågan du får: ${cap(`${A.me} biết chạy xe máy không?`)} Kan du köra moped?`,
        ex: [[cap(`${A.me} biết chạy xe máy không?`), 'Kan du köra moped? (en äldre frågar dig)'],[`Dạ, ${A.me} biết ạ.`, 'Ja, det kan jag.'], [cap(`${A.me} biết nấu phở.`), 'Jag kan laga nudelsoppa.']],
        t: [[`${A.me} biết {w}.`, 'Jag kan {w}.'], [`${A.me} không biết {w}.`, 'Jag kan inte {w}.']],
      },
      {
        vi: `Dạ, ${A.me} không biết ạ`, sv: 'Det vet jag inte',
        note: 'biết betyder också veta. Till de äldre: dạ först och ạ sist.',
        ex: [[cap(`${A.me} biết Lan ở đâu không?`), 'Vet du var Lan är? (en äldre frågar dig)'],[`Dạ, ${A.me} không biết ạ.`, 'Det vet jag inte.']],
        t: [],
      },
    ],
  },
  {
    id: 'may', vi: cap(`${A.me} ___ được không ạ?`), sv: 'Får jag ___?', slot: 'verb:may',
    variants: [
      {
        vi: cap(`${A.me} ___ được không ạ?`), sv: 'Får jag ___?',
        note: 'được không sist: går det, får jag? Det artiga sättet att be om lov hos släkten.',
        ex: [[cap(`${A.me} chụp hình được không ạ?`), 'Får jag ta ett kort?'], ['Được, được!', 'Javisst!']],
        t: [[`${A.me} {w} được không ạ?`, 'Får jag {w}?']],
      },
      {
        vi: cap(`${A.me} ngồi đây được không ạ?`), sv: 'Får jag sitta här?',
        note: 'đây: här. Vid bordet sitter de äldsta först; vänta tills någon visar dig en plats.',
        ex: [[cap(`${A.me} ngồi đây được không ạ?`), 'Får jag sitta här?'], [cap(`được, ${A.me} ngồi đi.`), 'Javisst, sätt dig. (en äldre säger till dig)']],
        t: [],
      },
      {
        vi: cap(`cho ${A.me} hỏi chút ạ`), sv: 'Får jag fråga en sak?',
        note: `cho: låta. Med cho ${A.me} … ber du artigt om något.`,
        ex: [[cap(`cho ${A.me} hỏi chút ạ, chợ ở đâu?`), 'Får jag fråga, var ligger marknaden?'], [cap(`cho ${A.me} coi với ạ.`), 'Får jag se?']],
        t: [],
      },
    ],
  },
  {
    id: 'maybe', vi: 'Chiều nay có thể mưa', sv: 'Det kanske regnar i eftermiddag',
    variants: [
      {
        vi: 'Chiều nay có thể mưa', sv: 'Det kanske regnar i eftermiddag',
        note: 'có thể: kanske, det kan hända. I söder säger man också chắc: chiều nay chắc mưa.',
        ex: [['Chiều nay có thể mưa.', 'Det kanske regnar i eftermiddag.'], [cap(`có thể tối nay ${A.me} về trễ.`), 'Jag kanske kommer hem sent i kväll.']],
        t: [],
      },
      {
        vi: cap(`sang năm có thể ${A.me} qua nữa`), sv: 'Jag kanske kommer tillbaka nästa år', slot: 'adv:future',
        note: 'có thể kan stå först eller före verbet.',
        ex: [[cap(`sang năm có thể ${A.me} qua nữa.`), 'Jag kanske kommer tillbaka nästa år.']],
        t: [[`{w} có thể ${A.me} qua nữa.`, 'Jag kanske kommer tillbaka {w}.']],
      },
      {
        vi: 'Có thể mai mình ___', sv: 'Vi kanske ___ i morgon', slot: 'verb:plan',
        note: 'mai: i morgon, kort för ngày mai.',
        ex: [['Có thể mai mình đi câu cá.', 'Vi kanske fiskar i morgon.']],
        t: [['có thể mai mình {w}.', 'Vi kanske {w:pres} i morgon.']],
      },
    ],
  },
];

const QUESTIONS = [
  {
    id: 'isthere', vi: 'Có ___ không ạ?', sv: 'Finns det ___?', slot: 'noun:food|drink|water|table|thing',
    variants: [
      {
        vi: 'Có ___ không ạ?', sv: 'Finns det ___?',
        note: 'có … không runt ordet gör en ja- eller nej-fråga; till de äldre med ạ sist. Vid ett gatukök eller till jämnåriga räcker Có … không? Svara có (ja) eller không (nej), gärna med dạ först.',
        ex: [['Có nước đá không ạ?', 'Finns det is?'], ['Dạ, có.', 'Ja, det finns.'], ['Chị ơi, có nước đá không?', 'Ursäkta, finns det is?']],
        t: [['có {w} không ạ?', 'Finns det {w:gen}?'], ['ở đây có {w} không ạ?', 'Finns det {w:gen} här?']],
      },
      {
        vi: 'Có ___ không ạ?', sv: 'Är det ___?', slot: 'adj:taste',
        note: 'Med ett beskrivande ord: är det …? Bland jämnåriga hörs ofta bara … không?',
        ex: [['Có cay không ạ?', 'Är det starkt?'], [`Ngon không ${A.me}?`, 'Är det gott? (en äldre frågar dig)']],
        t: [['có {w} không ạ?', 'Är det {w:t}?'], ['có {w} lắm không ạ?', 'Är det väldigt {w:t}?']],
      },
    ],
  },
  {
    id: 'where', vi: '___ ở đâu ạ?', sv: 'Var är ___?', slot: 'noun:place|town',
    variants: [
      {
        vi: '___ ở đâu ạ?', sv: 'Var är ___?',
        note: 'ở đâu sist: var. Platsen kommer först.',
        ex: [['Nhà tắm ở đâu ạ?', 'Var är badrummet?'], ['Chìa khóa để ở đâu ạ?', 'Var ligger nyckeln?']],
        t: [['{w} ở đâu ạ?', 'Var är {w:def}?']],
      },
      {
        vi: 'Anh ơi, cho em hỏi, ___ ở đâu vậy?', sv: 'Ursäkta, var ligger ___?', to: 'peer', slot: 'noun:town',
        note: 'Till en främling på gatan: anh eller chị, och du är em. cho em hỏi: får jag fråga.',
        ex: [['Anh ơi, cho em hỏi, chợ ở đâu vậy?', 'Ursäkta, var ligger marknaden?'], ['Đi thẳng rồi quẹo trái.', 'Gå rakt fram och sväng sedan vänster.']],
        t: [['anh ơi, cho em hỏi, {w} ở đâu vậy?', 'Ursäkta, var ligger {w:def}?']],
      },
      {
        vi: 'Mình đi đâu vậy ạ?', sv: 'Vart ska vi?',
        note: `Fråga när familjen tar med dig någonstans. Själv får du ofta höra ${cap(`${A.me} đi đâu đó?`)} Vart ska du? Det är mest en hälsning; svara kort: Dạ, ${A.me} đi chợ ạ.`,
        ex: [['Mình đi đâu vậy ạ?', 'Vart ska vi?'], ['Mình đi ăn đám cưới.', 'Vi ska på bröllop.'], [cap(`${A.me} đi đâu đó?`), 'Vart ska du? (en äldre frågar dig)']],
        t: [],
      },
    ],
  },
  {
    id: 'what', vi: 'Cái này là gì ạ?', sv: 'Vad är det här?', slot: 'noun:food',
    variants: [
      {
        vi: 'Cái này là gì ạ?', sv: 'Vad är det här?',
        note: 'gì sist: vad. Peka och fråga, vid bordet och på marknaden.',
        ex: [['Cái này là gì ạ?', 'Vad är det här?'], ['Cái này là trái chôm chôm.', 'Det här är en rambutan.'], ['Cái đó là gì vậy ạ?', 'Vad är det där?']],
        t: [],
      },
      {
        vi: 'Cái này có phải là ___ không ạ?', sv: 'Är det här ___?',
        note: 'có phải là … không: är det …? Svaret: dạ phải, ja; không phải, nej.',
        ex: [['Cái này có phải là thịt bò không ạ?', 'Är det här nötkött?'], ['Không phải, thịt heo đó.', 'Nej, det är fläskkött.']],
        t: [['cái này có phải là {w} không ạ?', 'Är det här {w:en}?']],
      },
      {
        vi: cap(`${A.youF} nấu món gì vậy ạ?`), sv: 'Vad lagar du för mat?',
        note: 'món: rätt. vậy sist gör frågan mjukare.',
        ex: [[cap(`${A.youF} nấu món gì vậy ạ?`), 'Vad lagar du för mat?'], ['Canh chua với cá kho.', 'Syrlig soppa och bräserad fisk.']],
        t: [],
      },
      {
        vi: 'Dạ?', sv: 'Förlåt, vad sa du?',
        note: 'Hörde du inte vad en äldre sa, fråga Dạ? med stigande ton. Säg aldrig Gì? till de äldre; det låter oartigt.',
        ex: [[`Dạ? ${cap(A.youF)} nói gì ạ?`, 'Förlåt, vad sa du?']],
        t: [],
      },
    ],
  },
  {
    id: 'who', vi: 'Đây là ai vậy ạ?', sv: 'Vem är det här?', slot: 'noun:elder',
    variants: [
      {
        vi: 'Đây là ai vậy ạ?', sv: 'Vem är det här?',
        note: 'ai: vem. Bra när ni tittar på bilder, eller vid husaltaret.',
        ex: [['Đây là ai vậy ạ?', 'Vem är det här?'], ['Đây là ông nội của Lan.', 'Det här är Lans farfar.']],
        t: [['{w} của Lan là ai vậy ạ?', 'Vem är Lans {w}?']],
      },
      {
        vi: 'Ai gọi vậy ạ?', sv: 'Vem ringde?',
        note: 'ai kan stå först, som vem på svenska.',
        ex: [['Ai gọi vậy ạ?', 'Vem ringde?'], ['Ai làm bánh này vậy ạ?', 'Vem har bakat den här kakan?']],
        t: [],
      },
      {
        vi: cap(`dạ, ${A.me} là bạn trai của Lan ạ`), sv: 'Jag är Lans pojkvän',
        note: `Svaret när någon som inte känner dig frågar: ${cap(`${A.me} là ai vậy?`)} Vem är du?`,
        ex: [[cap(`${A.me} là ai vậy?`), 'Vem är du? (en äldre frågar dig)'],[`Dạ, ${A.me} là bạn trai của Lan ạ.`, 'Jag är Lans pojkvän.']],
        t: [],
      },
    ],
  },
  {
    id: 'which', vi: 'Cái nào rẻ hơn ạ?', sv: 'Vilken är billigare?', slot: 'adj:comp',
    variants: [
      {
        vi: 'Cái nào ___ hơn ạ?', sv: 'Vilken är ___-are?',
        note: 'nào efter ordet: vilken. cái nào: vilken av dem. Med cũng: alla.',
        ex: [['Cái nào rẻ hơn ạ?', 'Vilken är billigare?'], ['Cái nào cũng đẹp.', 'Alla är fina.']],
        t: [['cái nào {w} hơn ạ?', 'Vilken är {w:komp}?'], ['cái nào {w} nhất ạ?', 'Vilken är {w:superl}?']],
      },
      {
        vi: 'Món nào ngon nhất ạ?', sv: 'Vilken rätt är godast?',
        note: 'Fråga på restaurangen eller hemma; svaret blir ofta en hel lista.',
        ex: [['Ở đây món nào ngon nhất ạ?', 'Vilken rätt är godast här?'], ['Món nào cũng ngon!', 'Allt är gott!']],
        t: [],
      },
      {
        vi: 'Bên nào ạ?', sv: 'Åt vilket håll?',
        note: 'bên: sida, håll. bên trái: till vänster; bên phải: till höger.',
        ex: [['Nhà vệ sinh bên nào ạ?', 'Åt vilket håll är toaletten?'], ['Bên trái.', 'Till vänster.']],
        t: [],
      },
    ],
  },
  {
    id: 'why', vi: 'Sao vậy ạ?', sv: 'Varför då?', slot: 'adj:tasty',
    variants: [
      {
        vi: 'Sao vậy ạ?', sv: 'Varför då?',
        note: 'sao eller tại sao: varför. Sao vậy betyder också vad är det? Svaret börjar ofta med tại, för att.',
        ex: [['Tại sao vậy ạ?', 'Varför då?'], [cap(`sao ${A.me} không ngủ?`), 'Varför sover du inte? (en äldre frågar dig)'], ['Dạ, tại nóng quá ạ.', 'För att det är så varmt.']],
        t: [],
      },
      {
        vi: cap(`dạ, ${A.me} thấy ___ lắm ạ`), sv: 'Jag tycker att det är väldigt ___',
        note: `sao betyder också hur. Frågan: ${cap(`${A.me} thấy sao?`)} Vad tycker du? thấy: se, tycka.`,
        ex: [[cap(`${A.me} thấy món này sao?`), 'Vad tycker du om den här rätten? (en äldre frågar dig)'], [`Dạ, ${A.me} thấy ngon lắm ạ.`, 'Jag tycker att den är jättegod.'], [cap(`${A.me} thấy Việt Nam sao?`), 'Vad tycker du om Vietnam? (en äldre frågar dig)']],
        t: [[`dạ, ${A.me} thấy {w} lắm ạ.`, 'Jag tycker att det är väldigt {w:t}.']],
      },
    ],
  },
  {
    id: 'how', vi: 'Cái này ăn sao ạ?', sv: 'Hur äter man det här?', slot: 'noun:town',
    variants: [
      {
        vi: 'Cái này ăn sao ạ?', sv: 'Hur äter man det här?',
        note: 'sao efter verbet: hur. Många rätter rullas in i sallad och doppas i en sås; fråga hellre än gissa.',
        ex: [['Cái này ăn sao ạ?', 'Hur äter man det här?'], [`Cuốn với rau rồi chấm nước mắm nha ${A.me}.`, 'Rulla in det i salladen och doppa i fisksåsen. (en äldre säger till dig)']],
        t: [],
      },
      {
        vi: 'Cái này xài sao ạ?', sv: 'Hur fungerar det här?',
        note: 'xài: använda (söder). Om duschen, fläkten eller AC:n.',
        ex: [['Cái này xài sao ạ?', 'Hur fungerar det här?'], ['Cái này mở sao ạ?', 'Hur öppnar man det här?']],
        t: [],
      },
      {
        vi: 'Tới ___ đi đường nào ạ?', sv: 'Hur hittar man till ___?',
        note: 'đi đường nào: vilken väg. Med bằng gì, med vad, frågar du efter fordonet: Đi tới chợ nổi bằng gì ạ?',
        ex: [['Tới chợ đi đường nào ạ?', 'Hur hittar man till marknaden?'], ['Đi tới chợ nổi bằng gì ạ?', 'Hur tar man sig till den flytande marknaden?'], ['Đi ghe.', 'Med båt.']],
        t: [['tới {w} đi đường nào ạ?', 'Hur hittar man {w:to}?']],
      },
    ],
  },
  {
    id: 'howlong', vi: 'Mất bao lâu ạ?', sv: 'Hur lång tid tar det?', slot: 'noun:town',
    variants: [
      {
        vi: 'Từ đây tới ___ mất bao lâu ạ?', sv: 'Hur lång tid tar det härifrån till ___?',
        note: 'bao lâu: hur länge. mất: ta (tid). Svaret: mất khoảng …, det tar ungefär …',
        ex: [['Mất bao lâu ạ?', 'Hur lång tid tar det?'], ['Mất khoảng ba mươi phút.', 'Det tar ungefär en halvtimme.']],
        t: [['từ đây tới {w} mất bao lâu ạ?', 'Hur lång tid tar det härifrån {w:to}?']],
      },
      {
        vi: 'Mất mấy ___ ạ?', sv: 'Hur många ___ tar det?', slot: 'noun:unit',
        note: 'mấy före ordet: hur många, om små tal.',
        ex: [['Mất mấy tiếng ạ?', 'Hur många timmar tar det?'], ['Mất hai tiếng.', 'Det tar två timmar.']],
        t: [['mất mấy {w} ạ?', 'Hur många {w:pl} tar det?']],
      },
      {
        vi: cap(`${A.you} chờ ${A.me} lâu không ạ?`), sv: `Har ${A.youSv} väntat länge på mig?`,
        note: 'lâu: länge. Säg det när du kommer sent, och be om ursäkt.',
        ex: [[cap(`${A.you} chờ ${A.me} lâu không ạ?`), `Har ${A.youSv} väntat länge på mig?`], [cap(`không lâu đâu ${A.me}.`), 'Nej, inte länge. (en äldre säger till dig)']],
        t: [],
      },
    ],
  },
  {
    id: 'when', vi: cap(`dạ, tuần sau ${A.me} về ạ`), sv: 'Jag åker hem nästa vecka', slot: 'adv:future',
    variants: [
      {
        vi: cap(`dạ, tuần sau ${A.me} về ạ`), sv: 'Jag åker hem nästa vecka',
        note: `Svaret när de frågar: ${cap(`chừng nào ${A.me} về Thụy Điển?`)} När åker du hem till Sverige? chừng nào frågar om det som kommer (söder), hồi nào om det som har hänt; khi nào går för båda.`,
        ex: [[cap(`chừng nào ${A.me} về Thụy Điển?`), 'När åker du hem till Sverige? (en äldre frågar dig)'],[`Dạ, tuần sau ${A.me} về ạ.`, 'Jag åker hem nästa vecka.']],
        t: [[`dạ, {w} ${A.me} về ạ.`, 'Jag åker hem {w}.']],
      },
      {
        vi: cap(`dạ, ${A.me} mới qua hôm qua ạ`), sv: 'Jag kom hit i går', slot: 'adv:past',
        note: `Svaret när de frågar: ${cap(`${A.me} qua hồi nào?`)} När kom du hit? mới: först, så sent som.`,
        ex: [[cap(`${A.me} qua hồi nào?`), 'När kom du hit? (en äldre frågar dig)'],[`Dạ, ${A.me} mới qua hôm qua ạ.`, 'Jag kom hit i går.']],
        t: [[`dạ, ${A.me} mới qua {w} ạ.`, 'Jag kom hit {w}.']],
      },
      {
        vi: 'Chừng nào mình đi ạ?', sv: 'När åker vi?',
        note: 'Din egen fråga till de äldre. Khi nào mình đi? betyder detsamma.',
        ex: [['Chừng nào mình đi ạ?', 'När åker vi?'], ['Khi nào mình ăn cơm ạ?', 'När äter vi?']],
        t: [],
      },
    ],
  },
  {
    id: 'whatever', vi: 'Dạ, gì cũng được ạ', sv: 'Vad som helst går bra',
    variants: [
      {
        vi: 'Dạ, gì cũng được ạ', sv: 'Vad som helst går bra',
        note: 'Ett frågeord med cũng được: vad som helst, vart som helst, när som helst. Så svarar en gäst som inte vill vara till besvär.',
        ex: [[cap(`${A.me} muốn ăn gì?`), 'Vad vill du äta? (en äldre frågar dig)'],[`Dạ, ${A.me} ăn gì cũng được ạ.`, 'Jag äter gärna vad som helst.']],
        t: [],
      },
      {
        vi: 'Dạ, đi đâu cũng được ạ', sv: 'Vart som helst går bra',
        note: 'đâu: var, vart.',
        ex: [['Mai mình đi đâu chơi?', 'Vart ska vi åka i morgon? (en äldre frågar dig)'], ['Dạ, đi đâu cũng được ạ.', 'Vart som helst går bra.']],
        t: [],
      },
      {
        vi: 'Dạ, lúc nào cũng được ạ', sv: 'När som helst går bra',
        note: 'lúc nào: när. Också khi nào cũng được.',
        ex: [['Mấy giờ mình đi?', 'Hur dags åker vi? (en äldre frågar dig)'], ['Dạ, lúc nào cũng được ạ.', 'När som helst går bra.']],
        t: [],
      },
    ],
  },
  {
    id: 'right', vi: cap(`${A.youF} là má của Lan, phải không ạ?`), sv: 'Du är Lans mamma, eller hur?', slot: ELDERS,
    variants: [
      {
        vi: cap(`${A.youF} là má của Lan, phải không ạ?`), sv: 'Du är Lans mamma, eller hur?',
        note: 'phải không sist: eller hur, stämmer det? Bra när du vill kolla att du har förstått rätt.',
        ex: [[cap(`${A.youF} là má của Lan, phải không ạ?`), 'Du är Lans mamma, eller hur?'], ['Ừ, đúng rồi.', 'Ja, det stämmer. (en äldre säger till dig)']],
        t: [['đây là {w} của Lan, phải không ạ?', 'Det här är Lans {w}, eller hur?']],
      },
      {
        vi: 'Dạ, phải ạ', sv: 'Ja, det stämmer',
        note: 'Svaret på en fråga med phải không: dạ phải, ja; dạ không phải, nej, det stämmer inte.',
        ex: [[cap(`${A.me} là bạn trai của Lan, phải không?`), 'Är du Lans pojkvän? (en äldre frågar dig)'], ['Dạ, phải ạ.', 'Ja, det stämmer.'], ['Dạ, không phải ạ.', 'Nej, det stämmer inte.']],
        t: [],
      },
    ],
  },
];

// Connectors tie two parts of a sentence together, often in pairs (vì … nên, nếu … thì), and
// comparison links two things (hơn, nhất, bằng: -are än, -ast, lika … som).
const CONNECTORS = [
  {
    id: 'because', vi: cap(`vì kẹt xe nên ${A.me} tới trễ`), sv: 'Eftersom det var mycket trafik kom jag sent', slot: 'verb:plan',
    variants: [
      {
        vi: cap(`vì kẹt xe nên ${A.me} tới trễ`), sv: 'Eftersom det var mycket trafik kom jag sent',
        note: 'vì … nên: eftersom … så. Orsaken först, följden efter nên. I söder säger man oftast tại: tại kẹt xe.',
        ex: [[cap(`${A.me} xin lỗi, vì kẹt xe nên ${A.me} tới trễ ạ.`), 'Förlåt, det var mycket trafik, så jag kom sent.'], [cap(`vì trời mưa nên ${A.me} ở nhà.`), 'Eftersom det regnar stannar jag hemma.']],
        t: [],
      },
      {
        vi: 'Vì trời mưa nên mình không ___ được', sv: 'Eftersom det regnar kan vi inte ___',
        note: 'không … được: kan inte.',
        ex: [['Vì trời mưa nên mình không đi chơi được.', 'Eftersom det regnar kan vi inte gå ut.']],
        t: [['vì trời mưa nên mình không {w} được.', 'Eftersom det regnar kan vi inte {w}.']],
      },
      {
        vi: cap(`dạ, tại ${A.me} no rồi ạ`), sv: 'Det är för att jag är mätt',
        note: 'tại: för att, därför att (söder). Så svarar du på en fråga med sao, varför.',
        ex: [[cap(`sao ${A.me} ăn ít vậy?`), 'Varför äter du så lite? (en äldre frågar dig)'], [`Dạ, tại ${A.me} no rồi ạ.`, 'Det är för att jag är mätt.']],
        t: [],
      },
      {
        vi: 'Anh xin lỗi, tại kẹt xe', sv: 'Förlåt, det var så mycket trafik', to: 'partner',
        note: 'Till din flickvän, när du är sen.',
        ex: [['Anh xin lỗi, tại kẹt xe quá.', 'Förlåt, det var så mycket trafik.'], ['Em chờ anh lâu không?', 'Har du väntat länge?']],
        t: [],
      },
    ],
  },
  {
    id: 'but', vi: cap(`${A.me} muốn ở lại, nhưng ${A.me} phải về`), sv: 'Jag vill stanna, men jag måste åka hem', slot: 'verb:plan',
    variants: [
      {
        vi: cap(`${A.me} muốn ___, nhưng ${A.me} mệt quá`), sv: 'Jag vill ___, men jag är så trött',
        note: 'nhưng: men. I tal också mà eller nhưng mà.',
        ex: [[cap(`${A.me} muốn ở lại, nhưng ${A.me} phải về ạ.`), 'Jag vill stanna, men jag måste åka hem.'], [cap(`${A.me} muốn đi, nhưng trời mưa.`), 'Jag vill gå, men det regnar.']],
        t: [[`${A.me} muốn {w}, nhưng ${A.me} mệt quá.`, 'Jag vill {w}, men jag är så trött.']],
      },
      {
        vi: cap(`${A.me} hiểu, nhưng ${A.me} nói chưa được`), sv: 'Jag förstår, men jag kan inte säga det än',
        note: 'chưa được: inte än.',
        ex: [[cap(`${A.me} hiểu, nhưng ${A.me} nói chưa được.`), 'Jag förstår, men jag kan inte säga det än.'], ['Tiếng Việt khó nhưng vui.', 'Vietnamesiska är svårt men roligt.']],
        t: [],
      },
      {
        vi: 'Ngon nhưng hơi cay', sv: 'Gott, men lite starkt',
        note: 'hơi före ordet: lite. Beröm först; cay går bra att säga.',
        ex: [['Ngon nhưng hơi cay.', 'Gott, men lite starkt.'], ['Ngon mà cay quá!', 'Gott, men så starkt!']],
        t: [],
      },
    ],
  },
  {
    id: 'more', vi: 'Cái này rẻ hơn', sv: 'Den här är billigare', slot: 'adj:comp',
    variants: [
      {
        vi: 'Cái này ___ hơn', sv: 'Den här är ___-are',
        note: 'hơn efter det beskrivande ordet: -are, mer. Det man jämför med kommer efter: hơn cái kia, än den där.',
        ex: [['Cái này rẻ hơn.', 'Den här är billigare.'], ['Cái này mắc hơn cái kia.', 'Den här är dyrare än den där.']],
        t: [['cái này {w} hơn.', 'Den här är {w:komp}.'], ['cái này {w} hơn cái kia.', 'Den här är {w:komp} än den där.']],
      },
      {
        vi: 'Cái này ___ bằng cái kia', sv: 'Den här är lika ___ som den där',
        note: 'bằng: lika … som.',
        ex: [['Cái này lớn bằng cái kia.', 'Den här är lika stor som den där.'], [cap(`${A.me} cao bằng anh Hai.`), 'Jag är lika lång som Hai.']],
        t: [['cái này {w} bằng cái kia.', 'Den här är lika {w} som den där.']],
      },
      {
        vi: cap(`anh Hai cao hơn ${A.me}`), sv: 'Hai är längre än jag',
        note: 'Om människor: säg hellre gott om andra än om dig själv.',
        ex: [[cap(`anh Hai cao hơn ${A.me}.`), 'Hai är längre än jag.'], [`Lan nói tiếng Việt giỏi hơn ${A.me} nhiều.`, 'Lan pratar mycket bättre vietnamesiska än jag.'], [cap(`${A.me} lớn hơn Lan hai tuổi.`), 'Jag är två år äldre än Lan.']],
        t: [],
      },
    ],
  },
  {
    id: 'most', vi: 'Cái này ngon nhất', sv: 'Den här är godast', slot: 'adj:comp',
    variants: [
      {
        vi: 'Cái này ___ nhất', sv: 'Den här är ___-ast',
        note: 'nhất efter det beskrivande ordet: -ast, mest.',
        ex: [['Cái này ngon nhất.', 'Den här är godast.'], ['Bà là người lớn tuổi nhất nhà.', 'Farmor är äldst i familjen.']],
        t: [['cái này {w} nhất.', 'Den här är {w:superl}.']],
      },
      {
        vi: cap(`${A.me} thích ___ nhất`), sv: 'Jag tycker bäst om ___', slot: 'noun:best',
        note: 'thích … nhất: tycka bäst om.',
        ex: [[cap(`${A.me} thích món gì nhất?`), 'Vilken rätt tycker du bäst om? (en äldre frågar dig)'], [`Dạ, ${A.me} thích bánh xèo nhất.`, 'Jag tycker bäst om krispiga pannkakor.']],
        t: [[`${A.me} thích {w} nhất.`, 'Jag tycker bäst om {w:gen}.']],
      },
      {
        vi: 'Tháng tư nóng nhất', sv: 'April är den varmaste månaden',
        note: 'I söder är april och maj varmast, före regnen.',
        ex: [['Tháng tư nóng nhất.', 'April är den varmaste månaden.'], [cap(`ở Việt Nam, ${A.me} thích miền Tây nhất.`), 'I Vietnam tycker jag bäst om Mekongdeltat.']],
        t: [],
      },
    ],
  },
  {
    id: 'and', vi: cap(`${A.me} với Lan đi chợ`), sv: 'Lan och jag ska till marknaden', slot: 'noun:elder',
    variants: [
      {
        vi: cap(`${A.me} với ___ đi chợ`), sv: '___ och jag ska till marknaden',
        note: 'với: och, med. I tal säger man oftast với; và är lite högtidligare och vanligt i skrift.',
        ex: [[cap(`${A.me} với Lan đi chợ.`), 'Lan och jag ska till marknaden.'], [cap(`${A.me} đi với Lan.`), 'Jag går med Lan.']],
        t: [[`${A.me} với {w} đi chợ.`, '{w} och jag ska till marknaden.']],
      },
      {
        vi: `Ba và má ${A.me} đều khỏe`, sv: 'Både mamma och pappa mår bra',
        note: 'và: och. đều: båda, alla.',
        ex: [[`Dạ, ba và má ${A.me} đều khỏe ạ.`, 'Både mamma och pappa mår bra.'], [cap(`${A.me} thích phở và bánh xèo.`), 'Jag tycker om nudelsoppa och krispiga pannkakor.']],
        t: [],
      },
      {
        vi: 'Anh với em đi chơi nha', sv: 'Ska vi gå ut, du och jag?', to: 'partner',
        note: 'Till din flickvän. nha sist gör det till ett förslag.',
        ex: [['Anh với em đi chơi nha.', 'Ska vi gå ut, du och jag?'], ['Tối nay anh với em đi ăn nha.', 'Ska vi gå ut och äta i kväll?']],
        t: [],
      },
    ],
  },
  {
    id: 'or', vi: 'Mình đi chơi hay ở nhà ạ?', sv: 'Ska vi gå ut eller stanna hemma?', slot: 'verb:plan',
    variants: [
      {
        vi: 'Mình ___ hay ở nhà ạ?', sv: 'Ska vi ___ eller stanna hemma?',
        note: 'hay: eller, i frågor. En fråga med hay behöver inget không.',
        ex: [['Mình đi chơi hay ở nhà ạ?', 'Ska vi gå ut eller stanna hemma?'], [cap(`${A.me} ở đây hay về khách sạn?`), 'Stannar du här eller åker du till hotellet? (en äldre frågar dig)']],
        t: [['mình {w} hay ở nhà ạ?', 'Ska vi {w} eller stanna hemma?']],
      },
      {
        vi: cap(`${A.me} về ngày mai hoặc ngày mốt`), sv: 'Jag åker hem i morgon eller i övermorgon', slot: 'noun:day',
        note: 'hoặc: eller, i ett påstående. I tal hörs hay också här.',
        ex: [[cap(`${A.me} về ngày mai hoặc ngày mốt.`), 'Jag åker hem i morgon eller i övermorgon.']],
        t: [[`${A.me} về ngày mai hoặc {w}.`, 'Jag åker hem i morgon eller {w:at}.']],
      },
      {
        vi: 'Dạ, trà hay cà phê cũng được ạ', sv: 'Te eller kaffe, båda går bra',
        note: 'hay … cũng được: vilket som, båda går bra. Ett artigt svar för en gäst.',
        ex: [[cap(`${A.me} uống trà hay cà phê?`), 'Vill du ha te eller kaffe? (en äldre frågar dig)'], ['Dạ, trà hay cà phê cũng được ạ.', 'Te eller kaffe, båda går bra.']],
        t: [],
      },
      {
        vi: 'Em uống cà phê hay trà?', sv: 'Vill du ha kaffe eller te, älskling?', to: 'partner',
        note: 'Till din flickvän.',
        ex: [['Em uống cà phê hay trà?', 'Vill du ha kaffe eller te?'], ['Em muốn đi xe máy hay đi Grab?', 'Vill du åka moped eller ta en Grab?']],
        t: [],
      },
    ],
  },
  {
    id: 'if', vi: 'Nếu trời mưa thì mình ở nhà', sv: 'Om det regnar stannar vi hemma', slot: 'verb:plan',
    variants: [
      {
        vi: 'Nếu trời không mưa thì mình ___ nha', sv: 'Om det inte regnar kan vi ___',
        note: 'nếu … thì: om … så. Villkoret först, följden efter thì.',
        ex: [['Nếu trời mưa thì mình ở nhà.', 'Om det regnar stannar vi hemma.'], ['Nếu trời không mưa thì mình đi chợ nổi nha.', 'Om det inte regnar kan vi åka till den flytande marknaden.']],
        t: [['nếu trời không mưa thì mình {w} nha.', 'Om det inte regnar kan vi {w}.']],
      },
      {
        vi: cap(`nếu ${A.you} rảnh thì mình ___ nha`), sv: `Om ${A.youSv} har tid kan vi ___`,
        note: 'Ett vänligt förslag till de äldre. rảnh: ledig, ha tid.',
        ex: [[cap(`nếu ${A.you} rảnh thì mình đi uống cà phê nha.`), `Om ${A.youSv} har tid kan vi gå och dricka kaffe.`]],
        t: [[`nếu ${A.you} rảnh thì mình {w} nha.`, `Om ${A.youSv} har tid kan vi {w}.`]],
      },
      {
        vi: 'Nếu em mệt thì mình về nha', sv: 'Om du är trött åker vi hem', to: 'partner',
        note: 'Till din flickvän.',
        ex: [['Nếu em mệt thì mình về nha.', 'Om du är trött åker vi hem.'], ['Nếu em thích thì anh mua cho em.', 'Om du vill ha den köper jag den åt dig.']],
        t: [],
      },
    ],
  },
  {
    id: 'whenclause', vi: 'Khi ăn xong, mình đi', sv: 'När vi har ätit går vi', slot: 'verb:busy',
    variants: [
      {
        vi: 'Khi ___ xong, mình đi', sv: 'När vi har ___ går vi',
        note: 'khi: när. xong: klar. I tal oftare med rồi: ăn xong rồi mình đi, vi äter klart och sedan går vi.',
        ex: [['Khi ăn xong, mình đi.', 'När vi har ätit går vi.'], ['Ăn xong rồi mình đi nha.', 'Vi äter klart, sedan går vi.']],
        t: [['khi {w} xong, mình đi.', 'När vi har {w:sup} går vi.']],
      },
      {
        vi: cap(`khi về Thụy Điển, ${A.me} sẽ nhớ ${A.you} lắm`), sv: 'När jag är hemma i Sverige kommer jag att sakna er så mycket',
        note: 'Säg det när du tar farväl; det betyder mycket för släkten.',
        ex: [[cap(`khi về Thụy Điển, ${A.me} sẽ nhớ ${A.you} lắm.`), 'När jag är hemma i Sverige kommer jag att sakna er så mycket.']],
        t: [],
      },
      {
        vi: cap(`lúc rảnh, ${A.me} hay đọc sách`), sv: 'När jag har tid läser jag ofta',
        note: 'lúc: när, vid; lúc ba giờ, klockan tre. hay före verbet: ofta. Om förr säger man i söder hồi: hồi nhỏ, som liten.',
        ex: [[cap(`lúc rảnh, ${A.me} hay đọc sách.`), 'När jag har tid läser jag ofta.'], [cap(`hồi nhỏ ${A.me} ở gần biển.`), 'Som liten bodde jag nära havet.']],
        t: [],
      },
    ],
  },
  {
    id: 'also', vi: cap(`${A.me} cũng vậy ạ`), sv: 'Jag också',
    variants: [
      {
        vi: cap(`${A.me} cũng vậy ạ`), sv: 'Jag också',
        note: 'cũng före verbet: också. cũng vậy: likaså, jag också.',
        ex: [[cap(`${A.youF} thích ăn cay lắm.`), 'Jag tycker mycket om stark mat. (en äldre säger till dig)'], [`Dạ, ${A.me} cũng vậy ạ.`, 'Jag också.']],
        t: [],
      },
      {
        vi: cap(`${A.me} cũng ___`), sv: 'Jag ___ också', slot: 'verb:act',
        note: 'cũng står före verbet, aldrig sist.',
        ex: [[cap(`${A.me} cũng đi.`), 'Jag följer med.'], [cap(`${A.me} cũng thích.`), 'Jag tycker också om det.']],
        t: [[`${A.me} cũng {w}.`, 'Jag {w:pres} också.']],
      },
      {
        vi: cap(`${A.me} cũng không biết`), sv: 'Jag vet inte heller',
        note: 'cũng không: inte heller.',
        ex: [[cap(`${A.me} cũng không biết.`), 'Jag vet inte heller.'], [cap(`${A.me} cũng chưa ăn.`), 'Jag har inte heller ätit än.']],
        t: [],
      },
      {
        vi: 'Anh cũng yêu em', sv: 'Jag älskar dig också', to: 'partner',
        note: 'Till din flickvän.',
        ex: [['Em yêu anh.', 'Jag älskar dig.'], ['Anh cũng yêu em.', 'Jag älskar dig också.']],
        t: [],
      },
    ],
  },
  {
    id: 'before', vi: cap(`trước khi vô nhà, ${A.me} cởi giày`), sv: 'Innan jag går in tar jag av skorna',
    variants: [
      {
        vi: cap(`trước khi vô nhà, ${A.me} cởi giày`), sv: 'Innan jag går in tar jag av skorna',
        note: 'trước khi: innan. Skorna står utanför dörren, i hemmen som i templet.',
        ex: [[cap(`trước khi vô nhà, ${A.me} cởi giày.`), 'Innan jag går in tar jag av skorna.'], [cap(`trước khi ăn, ${A.me} mời ông bà.`), 'Innan jag äter bjuder jag farmor och farfar att börja.']],
        t: [],
      },
      {
        vi: 'Sau khi ăn, mình uống trà', sv: 'Efter maten dricker vi te',
        note: 'sau khi: efter att. I tal oftare ăn xong rồi …',
        ex: [['Sau khi ăn, mình uống trà.', 'Efter maten dricker vi te.'], [cap(`sau khi về Thụy Điển, ${A.me} gọi cho ${A.you} nha.`), 'När jag har kommit hem till Sverige ringer jag er.']],
        t: [],
      },
    ],
  },
];

export const PATTERNS = [
  ...FAMILY.map((p) => ({ ...p, group: 'family' })),
  ...EVERYDAY.map((p) => ({ ...p, group: 'everyday' })),
  ...TIME.map((p) => ({ ...p, group: 'time' })),
  ...QUESTIONS.map((p) => ({ ...p, group: 'questions' })),
  ...CONNECTORS.map((p) => ({ ...p, group: 'connectors' })),
];

// "Most useful" order: what he needs first on a visit to her family. The spec's visit list
// comes first, with the gift right after the greeting (he gives it as he arrives), then what a
// guest in a Southern family needs (with the first days' questions and answers from verbs and
// time, questions and connectors among them: Mấy giờ mình đi ạ?, Con cũng vậy ạ), then the rest
// of verbs and time and questions, and last the connectors, which build longer sentences.
export const ORDER = [
  'greet', 'gift', 'eaten', 'invite', 'howareyou', 'thanks', 'delicious', 'understand', 'aboutme', 'job', 'want', 'like', 'isthere', 'price',
  'full', 'can', 'whatever', 'bye', 'toilet', 'where', 'may', 'sleep', 'call', 'doing', 'feel', 'also', 'name', 'age', 'married',
  'when', 'clock', 'speak', 'what', 'how', 'compliment', 'help', 'permission', 'must', 'sick', 'weather', 'need', 'noteat',
  'siblings', 'introduce', 'who', 'right', 'wish', 'sorry', 'goto', 'buy', 'stay', 'wait', 'sweden', 'been', 'keepintouch', 'love',
  'will', 'past', 'just', 'already', 'soon', 'days', 'months', 'why', 'which', 'howlong', 'know', 'should', 'maybe',
  'because', 'but', 'more', 'most', 'and', 'or', 'if', 'whenclause', 'before',
];
PATTERNS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
