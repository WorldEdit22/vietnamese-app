// The letters and tones page, the first page of the book: the 29 Vietnamese letters, each with
// how it sounds in the South (Saigon and the Mekong Delta) and an example word; then the letter
// groups and the final sounds; then the six tones. Everything is explained in Swedish for a
// Swedish speaker; where the North (and so the phone's voice) differs, it says so.
// An example is [vi, sv]. There are no pronunciation hints: the speaker reads every example.

export const LETTERS = [
  { ch: 'a', sound: 'Ett långt, öppet a, ljusare än i svenska mat: ungefär som a i katt, men utdraget.', ex: ['ba', 'pappa (i söder); tre'] },
  { ch: 'ă', sound: 'Samma a som i katt, men kort och snabbt. Står alltid före en konsonant, aldrig sist i ett ord.', ex: ['ăn', 'äta'] },
  { ch: 'â', sound: 'Som ơ, men kort: ungefär som e:et i pojke. Står aldrig sist i ett ord.', ex: ['cần', 'behöva'] },
  { ch: 'b', sound: 'Ungefär som svenskt b.', ex: ['bà', 'farmor, mormor'] },
  { ch: 'c', sound: 'Ett k utan luftpuff, som k:et i svenska sko. Skrivs c före a, ă, â, o, ô, ơ, u och ư, men k före i, y, e och ê.', ex: ['cá', 'fisk'] },
  { ch: 'd', sound: 'I söder som svenskt j. I norr, och därför i telefonens röst, låter det som ett surrande s. Inte samma ljud som đ.', ex: ['dạ', 'ja (artigt)'] },
  { ch: 'đ', sound: 'Som svenskt d. Strecket gör det till ett annat ljud än d utan streck.', ex: ['đi', 'gå, åka'] },
  { ch: 'e', sound: 'Ett öppet e, som ä i svenska äta.', ex: ['em', 'yngre syskon'] },
  { ch: 'ê', sound: 'Ett slutet e, som e i svenska vet.', ex: ['về', 'åka hem, komma hem'] },
  { ch: 'g', sound: 'Som svenskt g, men tungan stänger inte helt, så att det surrar lite. Ett vanligt svenskt g förstås. Före i, e och ê skrivs det gh.', ex: ['gà', 'höna, kyckling'] },
  { ch: 'h', sound: 'Som svenskt h.', ex: ['hai', 'två'] },
  { ch: 'i', sound: 'Som i i svenska vi.', ex: ['mì', 'nudlar'] },
  { ch: 'k', sound: 'Samma ljud som c: ett k utan luftpuff. Skrivs k före i, y, e och ê.', ex: ['kem', 'glass'] },
  { ch: 'l', sound: 'Som svenskt l.', ex: ['làm', 'göra; arbeta'] },
  { ch: 'm', sound: 'Som svenskt m.', ex: ['má', 'mamma (i söder)'] },
  { ch: 'n', sound: 'Som svenskt n. Sist i ett ord låter det i söder ofta som ng (se -n / -ng).', ex: ['nóng', 'varm, het'] },
  { ch: 'o', sound: 'Ett öppet o, som o i svenska boll, också när det är långt.', ex: ['có', 'ha; finnas'] },
  { ch: 'ô', sound: 'Ett slutet o, som å i svenska båt.', ex: ['cô', 'faster; kvinna i föräldrarnas ålder'] },
  { ch: 'ơ', sound: 'Ett långt ljud mitt i munnen, ungefär som e:et i pojke men långt och betonat. Det kan påminna om ö, men läpparna rundas inte.', ex: ['cơm', 'ris (kokt), mat'] },
  { ch: 'p', sound: 'Står nästan bara sist i ett ord, och där stängs läpparna tyst utan att ljudet släpps ut. Ph är ett annat ljud: f.', ex: ['đẹp', 'vacker, fin'] },
  { ch: 'q', sound: 'Står alltid ihop med u: qu (se qu).', ex: ['quê', 'hembygd (ofta på landet)'] },
  { ch: 'r', sound: 'I söder varierar det: ett mjukt svenskt r utan rullning, eller ett r med tungspetsen bakåtböjd. På landet i Mekongdeltat låter det ibland nästan som g. I norr, och oftast i telefonens röst, låter det som ett surrande s, samma ljud som d där.', ex: ['rồi', 'redan, klart'] },
  { ch: 's', sound: 'Som svenskt s. En del i söder säger det med tungspetsen bakåtböjd, som rs i svenska fors, men många säger samma s som för x.', ex: ['sông', 'flod'] },
  { ch: 't', sound: 'Ett t utan luftpuff, som t i svenska stå. Ett svenskt t i början av ett ord, med sin luftpuff, låter som vietnamesiskt th.', ex: ['tay', 'hand, arm'] },
  { ch: 'u', sound: 'Som o i svenska ko, med rundade läppar. Inte som svenskt u.', ex: ['ngủ', 'sova'] },
  { ch: 'ư', sound: 'Säg o som i ko och dra sedan isär läpparna som till ett leende, utan att flytta tungan. Låter som ett mörkt i.', ex: ['chữ', 'bokstav, skrift'] },
  { ch: 'v', sound: 'I söder ofta som svenskt j i vardagligt tal; många säger v när de talar vårdat. I norr, och i telefonens röst, som svenskt v.', ex: ['vui', 'glad, rolig'] },
  { ch: 'x', sound: 'Som svenskt s.', ex: ['xe', 'fordon (bil, moped)'] },
  { ch: 'y', sound: 'Samma ljud som i. Vissa ord skrivs med y, andra med i.', ex: ['ly', 'glas (att dricka ur)'] },
];

export const COMBOS = [
  {
    title: 'ch',
    sound: 'Ett t-ljud med tungryggen mot gommen, som t och j sagda på en gång, utan luftpuff. Sist i ett ord låter ch i söder som t. I norr, och i telefonens röst, glider vokalen före mot i och ch låter som k, så sách låter annorlunda där.',
    ex: [['chợ', 'marknad'], ['sách', 'bok']],
  },
  {
    title: 'gi',
    sound: 'I söder som svenskt j, samma ljud som d. I norr, och i telefonens röst, ett surrande s.',
    ex: [['gì', 'vad'], ['gia đình', 'familj']],
  },
  {
    title: 'kh',
    sound: 'Ett skrapigt, väsande ljud långt bak i munnen, som ch i tyska Bach. På landet i söder kan det låta nästan som f, men bara där o eller u glider över i nästa vokal: khỏe blir då phẻ. I không blir det aldrig f.',
    ex: [['không', 'inte; nej'], ['khỏe', 'frisk, kry']],
  },
  {
    title: 'ng / ngh',
    sound: 'Som ng i svenska sång, men det står också först i ett ord. Öva genom att säga långa utan lå-. Före i, e och ê skrivs det ngh.',
    ex: [['ngon', 'god (om mat)'], ['nghe', 'höra, lyssna']],
  },
  {
    title: 'nh',
    sound: 'Ungefär som nj i Sonja, men som ett enda ljud. Sist i ett ord låter nh i söder som n. I norr, och i telefonens röst, glider vokalen före mot i och nh låter som ng, så anh låter annorlunda där.',
    ex: [['nhà', 'hus, hem'], ['anh', 'storebror']],
  },
  {
    title: 'ph',
    sound: 'Som svenskt f.',
    ex: [['phở', 'nudelsoppa']],
  },
  {
    title: 'qu',
    sound: 'I söder oftast ett kort, glidande u före vokalen, utan k. I norr, och i telefonens röst, hörs ett k först.',
    ex: [['quá', 'så, väldigt']],
  },
  {
    title: 'th',
    sound: 'Ett t med luftpuff, som t i svenska tak. Alltså inte samma ljud som t, som saknar puffen.',
    ex: [['thích', 'tycka om'], ['thịt', 'kött']],
  },
  {
    title: 'tr',
    sound: 'I söder ofta som rt i svenska kort, med tungspetsen bakåtböjd; många säger det som ch. I norr, och i telefonens röst, alltid som ch.',
    ex: [['trà', 'te'], ['trời', 'himmel; väder']],
  },
  {
    title: '-n / -ng',
    sound: 'I söder låter -n och -ng sist i ett ord likadant, oftast som ng: bàn låter som bàng, och Sài Gòn som Sài Gòng. Bara efter i och ê (som i tin och bên) hörs ett n. I norr, och i telefonens röst, hålls de isär.',
    ex: [['bàn', 'bord'], ['Sài Gòn', 'Saigon']],
  },
  {
    title: '-t / -c',
    sound: 'Sist i ett ord släpps ljudet aldrig ut: munnen stängs tyst. I söder låter -t och -c likadant, oftast som k: mắt och mắc låter lika. Bara efter i och ê (som i ít och Tết) hörs ett t. I norr, och i telefonens röst, hålls de isär.',
    ex: [['mắt', 'öga'], ['mắc', 'dyr (i söder)']],
  },
];

// The six tones, in the order they are usually taught. The mark sits on the vowel (on a here).
// The first example of each is the classic set ma, mà, má, mả, mã, mạ.
export const TONES = [
  {
    mark: 'a',
    name: 'ngang',
    sound: 'Inget tecken. Rösten ligger jämn och lugn, i mellanläge, utan att stiga eller falla. Tonen hör till ordet: med ett annat tecken blir ma ett annat ord.',
    ex: [['ma', 'spöke'], ['con', 'barn; jag (till äldre släktingar)']],
  },
  {
    mark: 'à',
    name: 'huyền',
    sound: 'Börjar lite under mellanläget och sjunker mjukt nedåt. Avslappnat, utan tryck.',
    ex: [['mà', 'men'], ['tiền', 'pengar']],
  },
  {
    mark: 'á',
    name: 'sắc',
    sound: 'Stiger tydligt uppåt, ungefär som när man frågar Ja? på svenska.',
    ex: [['má', 'mamma (i söder); kind'], ['bánh', 'kaka, bröd']],
  },
  {
    mark: 'ả',
    name: 'hỏi',
    sound: 'I söder sjunker rösten först lite och stiger sedan igen, som en båge nedåt och upp; ngã låter likadant där. I norr, och i telefonens röst, sjunker hỏi mest nedåt.',
    ex: [['mả', 'grav'], ['ở', 'bo; vara (någonstans)']],
  },
  {
    mark: 'ã',
    name: 'ngã',
    sound: 'I söder låter ngã precis som hỏi: rösten sjunker och stiger igen. Skillnaden syns bara i stavningen, så i söder hörs fem toner. I norr, och i telefonens röst, stiger ngã med ett litet knarr eller avbrott i rösten mitt i.',
    ex: [['mã', 'kod'], ['sữa', 'mjölk']],
  },
  {
    mark: 'ạ',
    name: 'nặng',
    sound: 'Lågt. I söder ligger rösten lågt, sjunker lite och stiger sedan lite på slutet, men inte så högt som i hỏi. I norr, och i telefonens röst, är den kort och slutar med ett tvärt stopp i halsen.',
    ex: [['mạ', 'risplanta'], ['chị', 'storasyster']],
  },
];
