// Hjälp: a short guide to each feature; a list of topics, each topic a page of plain blocks
// (js/guideview.js). Topics have no examples. In the text, *x* shows as bold: a *label* is the
// name of a button, tab or menu item exactly as the app shows it (tests/hjalp.test.js checks).

import { ADDRESS as A } from './address.js';

export const HJALP = {
  intro: 'Lär dig lite sydvietnamesiska varje dag, så som familjen talar. Tryck på ett ämne för att läsa om en del av appen.',
  sections: [
    {
      id: 'practice',
      icon: '🎯',
      title: 'Öva',
      sub: 'Kort som kommer tillbaka i rätt tid',
      blocks: [
        { p: 'Välj *Öva* överst och *Ord* eller *Mönster* längst ner. Med knapparna under *Öva* väljer du ett ämne eller en mönstergrupp. Korten kommer ett i taget: säg svaret för dig själv och tryck sedan på *Visa svaret*.' },
        { p: 'Säg hur det gick: *Glömde*, *Svårt* eller *Lätt*. Varje knapp visar när kortet kommer tillbaka. Ett glömt kort kommer snart igen, ett lätt mycket senare.' },
        {
          list: [
            'Tryckte du fel? *Ångra* tar tillbaka svaret.',
            'Knappen överst byter riktning: *SV → VI* (säg det på vietnamesiska) eller *VI → SV* (förstå vietnamesiskan).',
            'Ett ord eller mönster som du just har lärt dig i ena riktningen kommer som nytt kort i den andra först efter en vecka, när det inte längre är färskt i minnet.',
          ],
        },
        { tip: 'Du får 15 nya kort om dagen i varje riktning. När de är slut ger *Fler nya kort* 15 till.' },
      ],
    },
    {
      id: 'browse',
      icon: '🧱',
      title: 'Bläddra',
      sub: 'Ord och mönster efter ämne',
      blocks: [
        { p: 'I *Bläddra* finns alla block under *Ord* och *Mönster*. Knapparna under sökrutan väljer ordtyp under *Ord* och mönstergrupp under *Mönster*. Menyn sorterar listan, till exempel *Efter ämne*.' },
        { p: 'Tryck på ett block för att välja det, och en gång till för att ta bort valet. *Rensa* tar bort alla val på den flik du är på.' },
        { p: 'Exempelmeningarna byggs med de block du har valt. Välj därför de ord du lär dig just nu.' },
      ],
    },
    {
      id: 'windows',
      icon: 'ℹ️',
      title: 'ⓘ-fönstret',
      sub: 'Exempel och att rätta ett svar',
      blocks: [
        { p: 'Tryck på ⓘ på ett block så öppnas dess fönster. Där står vietnamesiskan med en högtalare, klassordet (för många substantiv), anteckningar och exempelmeningar. *I norr* visar ordet som sägs i norr, när det är ett annat.' },
        { p: 'Meningarna under *Från ditt val* är byggda med de block du har valt.' },
        { p: 'Delen *Övning* visar hur väl du kan ordet eller mönstret i varje riktning. Har du tryckt fel kan du rätta med *Ny*, *Glömde*, *Svårt* eller *Lätt*.' },
      ],
    },
    {
      id: 'search',
      icon: '🔍',
      title: 'Sök och skanna',
      sub: 'Hitta ord, läs ett foto',
      blocks: [
        { p: 'Skriv på svenska eller vietnamesiska i sökrutan under *Bläddra*. Listan visar bara det som passar. Du kan skriva utan accenter och tontecken: ca phe hittar cà phê.' },
        { p: 'Kameraknappen bredvid sökrutan läser vietnamesisk text på ett foto, till exempel en meny eller en skylt. Tryck sedan på en mening för att se hur den är uppbyggd och vad orden betyder.' },
        { tip: 'Skanningen behöver en gratis Gemini-nyckel. Den lägger du till under *Inställningar*; se ämnet om AI.' },
      ],
    },
    {
      id: 'translate',
      icon: '💬',
      title: 'Översätt',
      sub: 'Pratbubblan överst',
      blocks: [
        { p: 'Pratbubblan öppnar *Översätt*. Skriv eller klistra in text, så översätts den mellan svenska och vietnamesiska medan du skriver. Det kräver internet.' },
        { p: 'Knappen ⇄ byter riktning. Bubblan finns också i rubriken på varje ord-, mönster- och skanningsfönster, så att du kan översätta medan du läser.' },
        { tip: `Översättningen är standardvietnamesiska, med tôi (jag) och bạn (du). Säg aldrig så till äldre släktingar: kalla dig själv ${A.me} och dem ${A.youF} eller ${A.youM}. Läs kapitlet *Tilltal* i *Grammatik*.` },
      ],
    },
    {
      id: 'book',
      icon: '📖',
      title: 'Grammatik',
      sub: 'Den öppna boken överst',
      blocks: [
        { p: 'Den öppna boken överst öppnar *Grammatik*: korta sidor i sju kapitel, från ljud och bokstäver till längre meningar.' },
        { p: 'Första sidan, *Bokstäver och toner*, har alla bokstäver och de sex tonerna. Varje vietnamesiskt exempel i boken har en högtalare.' },
        { p: '*Nästa* längst ner på en sida går vidare till nästa sida. Boken finns också i rubriken på varje ord-, mönster- och skanningsfönster.' },
        { tip: 'Öppna den när du är nyfiken. Du behöver inte läsa i ordning.' },
      ],
    },
    {
      id: 'ai',
      icon: '✨',
      title: 'Fler exempel med AI',
      sub: 'Frivilligt och gratis, ställs in under Inställningar',
      blocks: [
        { p: 'De färdiga exemplen finns alltid, även utan internet. Ställer du in en gratis AI under *Inställningar* får ⓘ-fönstret också knappen *Fler exempel*: nya meningar på sydvietnamesiska med dina ord.' },
        { p: 'Välj en *Leverantör* under *Inställningar*, hämta en nyckel med *Skaffa nyckel* och klistra in den. Kontrollera med *Prova* att den fungerar. Nyckeln stannar på den här telefonen.' },
        { tip: 'Google Gemini rekommenderas. Fotoskanningen använder den också.' },
      ],
    },
    {
      id: 'settings',
      icon: '⚙️',
      title: 'Inställningar',
      sub: 'Kugghjulet överst',
      blocks: [
        {
          list: [
            '*Visa vietnamesiska på blocken*: låt den vara av för att testa dig själv. Läs svenskan, säg vietnamesiskan och kontrollera med ⓘ.',
            '*Röst* visar om telefonen har en vietnamesisk röst. Tryck på *Prova: Xin chào!* för att lyssna.',
            '*Kopiera säkerhetskopia* kopierar dina framsteg som text. Spara den då och då, till exempel i en anteckning; *Återställ* tar tillbaka den.',
          ],
        },
      ],
    },
    {
      id: 'phone',
      icon: '📱',
      title: 'Din telefon',
      sub: 'Installera, bakåt och rösten',
      blocks: [
        {
          list: [
            'Installera appen: öppna den i Chrome, tryck på menyn ⋮ och välj *Lägg till på startskärmen* eller *Installera app*. Sedan startar den från startskärmen och fungerar utan internet.',
            'Telefonens bakåtknapp eller bakåtgest stänger det öppna fönstret, ett steg i taget: från en sida i boken tillbaka till listan, sedan stängs boken.',
            'Telefonens vietnamesiska röst talar oftast som i norr, så en del ljud och toner låter annorlunda än när familjen talar. Sidan *Söder och norr* i *Grammatik* förklarar skillnaden.',
            'Saknar telefonen en vietnamesisk röst säger appen *Ingen vietnamesisk röst hittades*. Under *Inställningar* → *Röst* står hur du lägger till en.',
          ],
        },
      ],
    },
    {
      id: 'routine',
      icon: '🗓️',
      title: 'En bra vana',
      sub: 'Lite varje dag räcker',
      blocks: [
        { p: 'Öva 5 till 10 minuter om dagen. Kort och ofta är bättre än länge och sällan.' },
        { p: 'Inför ett besök: öva gruppen *Familjen* under *Mönster*. Hör du ett nytt ord hos familjen, sök efter det under *Bläddra*.' },
        { tip: 'Lyssna på hur familjen säger orden och härma dem. Så låter det i söder.' },
      ],
    },
  ],
};
