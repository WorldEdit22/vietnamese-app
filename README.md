# Tiếng Việt – sydvietnamesiska på svenska

En liten, snabb webbapp som lär ut sydvietnamesiska, så som den talas i Vietnam i dag, med alla förklaringar på svenska. Den är gjord för dig som ska träffa och prata med släktingar från södra Vietnam, och den installeras på hemskärmen på en iPhone.

Allt som syns i appen är svenska och vietnamesiska. Koden, kommentarerna i koden och utvecklarnas anteckningar kan vara på engelska.

Appen är en omarbetad kopia av Svenska-appen (`../swedish-app`), som i sin tur kommer från den turkiska appen. Vi pratar som till en äldre släkting: du säger *con*, tilltalar med *cô* eller *chú*, svarar *dạ* och avslutar artiga meningar med *ạ*.

## Vad appen innehåller

- **Ord** och **Mönster**: vanliga ord och meningsmönster, med uttalshjälp och exempel.
- **Öva**: repetition med glömskekurva, som Anki. Båda riktningarna har egen takt: SV → VI (säga) och VI → SV (förstå).
- **Grammatik**: korta avsnitt med exempel du kan trycka på, från ljud och bokstäver till längre meningar.
- **Hjälp**: knappen **?** förklarar vad appen är till för och föreslår en daglig rutin.
- **Översättning** och **fler exempel** med gratis AI (valfritt, kräver nätet).

Inget ramverk, inget byggsteg och ingen serverkod: bara HTML, CSS och JavaScript-moduler.

## Köra testerna

Du behöver Node.js (valfri ny version). Själva appen behöver ingenting.

```sh
node --test tests/
```

Lokal server för att prova appen utan hosting:

```sh
node tools/serve.mjs 8091
```

Öppna adressen som skrivs ut i Safari på telefonen (samma wifi). Allt fungerar utom offlineläget.

Ikonerna ritas om med `node tools/make-icons.mjs`.

## Hosting på GitHub Pages

Appen måste serveras över HTTPS för att fungera offline från hemskärmen. GitHub Pages är gratis:

1. Skapa ett **publikt** GitHub-repo och lägg upp mappen på grenen `main`.
2. Öppna **Settings → Pages**, välj "Deploy from a branch", `main` och `/ (root)`, och spara.
3. Efter en minut är appen uppe på sin github.io-adress.
4. Öppna adressen i **Safari** på iPhone och tryck **Dela → Lägg till på hemskärmen**.

Framsteg sparas på varje telefon. Ta en säkerhetskopia i inställningarna då och då.

### Tillsammans med de andra apparna

Appen delar webbplats (`github.io`) med Svenska-appen och den turkiska appen, och därmed webbläsarens lagring. För att hålla isär dem:

- Lagringsnycklarna här börjar med `vi.` (Svenska använder `sv.`, den turkiska `tl.`).
- Offline-cachen heter `vietnamese-v…` och tjänstearbetaren tar bara bort cachar som börjar med `vietnamese-`.
- En säkerhetskopia från en app avvisas av de andra.

Höj `CACHE` i `sw.js` vid varje ny version.
