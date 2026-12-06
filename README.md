# Tiếng Việt – sydvietnamesiska på svenska

En liten, snabb webbapp som lär ut sydvietnamesiska, så som den talas i Vietnam i dag, med alla förklaringar på svenska. Den är gjord för den som ska besöka och prata med släktingar i södra Vietnam. Den installeras från Chrome på Android och fungerar också på iPhone.

Allt som syns i appen är svenska och vietnamesiska. Koden, kommentarerna i koden och utvecklarnas anteckningar kan vara på engelska.

Appen är byggd från Svenska-appen. Den pratar som till en äldre släkting: du säger *con* om dig själv, tilltalar med *cô* eller *chú*, svarar *dạ* och avslutar artiga meningar med *ạ*. De orden finns bara i `data/address.js`, så de ändras på ett enda ställe.

## Vad appen innehåller

- **Ord** och **Mönster**: drygt tusen ord och ett åttiotal meningsmönster för ett besök hos familjen, med klassord, exempel och det nordliga ordet där norr säger något annat.
- **Öva**: repetition med glömskekurva, som Anki, med ord och mönster blandade i en hög. Båda riktningarna har egen takt: SV → VI (säga) och VI → SV (förstå). Ett nytt kort kommer en gång till samma dag, sedan efter 1 dag och sedan efter ungefär 3, 8 och 20 dagar; *Svårt* och *Glömde* gör det kortets uppehåll kortare från och med då.
- **Grammatik**: korta sidor i sju kapitel, från bokstäver och toner till längre meningar, med exempel att lyssna på.
- **Hjälp**: knappen **?** förklarar varje del av appen, telefonen och en daglig vana.
- **Översätt** (kräver internet), och **fler exempel** och fotoskanning med en gratis AI (frivilligt).

Inget ramverk, inget byggsteg och ingen serverkod: bara HTML, CSS och JavaScript-moduler.

## Köra testerna

Du behöver Node.js 22 eller nyare. Själva appen behöver ingenting.

```sh
node --test tests/
```

I Git Bash på Windows, om `node` inte finns i PATH: `"/c/Program Files/nodejs/node.exe" --test tests/`.

Lokal server för att prova appen utan hosting:

```sh
node tools/serve.mjs 8091
```

Öppna adressen som skrivs ut i Chrome på telefonen (samma wifi). Allt fungerar utom offlineläget.

Ikonerna ritas om med `node tools/make-icons.mjs`. `node tools/sample.mjs` skriver ut meningar byggda av mönstren, för korrläsning.

## Granskningslistan

En modersmålstalare kan granska all vietnamesiska i appen i ett enda kalkylark.

1. Skapa listan:

   ```sh
   node tools/review.mjs
   ```

   (I Git Bash på Windows: `"/c/Program Files/nodejs/node.exe" tools/review.mjs`.) Den skriver `granskning.csv` i appens mapp. Filen hör inte till git; ange en annan sökväg efter kommandot om du vill ha den någon annanstans.
2. Öppna filen i Excel, eller importera den i Google Kalkylark (**Arkiv → Importera**). Kalkylarket brukar hitta avgränsaren själv; hamnar allt i en kolumn, välj **Anpassad** som avgränsare och skriv `;`.
3. Granskaren skriver i kolumnen **Rättelse**: den rätta vietnamesiskan, eller en kort kommentar. En tom ruta betyder att raden är rätt. Svenskan granskas inte här. Också **Anteckning** har ofta vietnamesiska (ordens anteckningar, mönstrens tips): är den fel, skriv rättelsen i **Rättelse** och börja med *Anteckning:*. En ruta som börjar med ett mellanslag (till exempel ` -s, av`) har fått det för att kalkylarket inte ska läsa den som en formel; mellanslaget kan granskaren bortse från.

Kolumnerna:

| Kolumn | Innehåll |
|---|---|
| Typ | **Ord**, **Exempel**, **Mönster**, **Byggd mening** eller **Bok**; står raden på flera ställen, typen där den finns först |
| Var | var raden finns i appen: ämnet (ord), mönstrets svenska namn (mönster) eller sidans titel i Grammatik (bok). Samma vietnamesiska med samma svenska är en enda rad, och **Var** räknar då upp alla ställena med `\|` emellan; ett ställe av en annan typ har typen först, till exempel *Fraser \| Bok: Bokstäver och toner* |
| Vietnamesiska | texten som den står i appen, med tilltalet ifyllt (*con*, *cô chú*); för en tabellrad i boken radens vietnamesiska rutor, med `\|` emellan |
| Svenska | betydelsen; för en tabellrad de svenska rutorna; tom för en fras ur bokens text, där meningen i **Anteckning** visar vad den betyder |
| Anteckning | ordets klassord, anteckning och nordliga ord; mönstrets tips; för ett exempel *Exempel till* och ordet eller mönstret; för en byggd mening ordet och mallen; i boken *Bokstaven …*, *Tabell:* och tabellens rubriker, eller *I texten:* och meningen frasen står i. En rad på flera ställen har allas anteckningar, med `\|` emellan |
| Rättelse | tom, för granskaren |

En **byggd mening** är ett urval: varje mall i ett mönster fylld med två av sina ord (ett om bara ett passar), samma ord varje gång. Appen bygger många fler meningar av samma mall.

Från **Bok** kommer sidornas exempel, varje tabellrad med vietnamesiska i, och varje vietnamesisk fras som texten skriver i fetstil och som inte redan är en egen rad.

### Föra in rättelserna

Gå igenom raderna som har något i **Rättelse**. En rad kan stå för flera ställen, i flera filer: ändra på **varje** ställe som **Var** räknar upp.

- **Ord** och deras **Exempel**: `data/words.js`, under ämnet.
- **Mönster**, deras **Exempel** och **Byggd mening**: `data/patterns.js`, mönstret med det svenska namnet. En byggd mening rättas i mallen som **Anteckning** visar, så att alla meningar av den blir rätt, eller i ordet om felet sitter där.
- **Bok**: `data/bok.js`, sidan med titeln: i ett exempel, i tabellen (*Tabell:*) eller i texten (*I texten:*); exemplen på sidan *Bokstäver och toner* står i `data/alfabet.js`.
- Ska tilltalet vara ett annat (till exempel *bác* i stället för *cô chú*): ändra bara `data/address.js`.

Kör sedan testerna och skapa listan igen för att se att allt kom med.

## Hosting på GitHub Pages

Appen måste serveras över HTTPS för att fungera offline från startskärmen. GitHub Pages är gratis:

1. Skapa ett **publikt** GitHub-repo och lägg upp mappen på grenen `main`.
2. Öppna **Settings → Pages**, välj "Deploy from a branch", `main` och `/ (root)`, och spara.
3. Efter en minut är appen uppe på sin github.io-adress.
4. Android: öppna adressen i **Chrome**, tryck på menyn **⋮** och välj **Lägg till på startskärmen** eller **Installera app**. iPhone: öppna den i **Safari** och tryck **Dela → Lägg till på hemskärmen**.

Framsteg sparas på varje telefon. Ta en säkerhetskopia i inställningarna då och då.

### Samma adress som andra appar

Appen kan dela webbplats (`github.io`) med andra appar, och därmed webbläsarens lagring. För att hålla isär dem:

- Lagringsnycklarna här börjar med `vi.`.
- Offline-cachen heter `vietnamese-v…`, och tjänstearbetaren tar bara bort cachar som börjar med `vietnamese-`.
- En säkerhetskopia från en annan app avvisas.

Höj `CACHE` i `sw.js` vid varje ny version.
