# Lärdomar

Teamets minne. Varje fel som gjorts i det här projektet står här, tillsammans
med en regel som ska hindra att det görs om.

**Regler för filen**

- Bara fel som faktiskt inträffat. Inget tyckande, inga gissningar.
- Radera aldrig en post. Slå ihop dubbletter om det blir rörigt.
- "Regel framåt" måste gå att följa bokstavligt av någon som inte var med.
- Har samma fel dykt upp 3 gånger — gör om det till ett automatiskt test
  och skriv `LÖST MED TEST` i posten.

**Mall**

```
### YYYY-MM-DD — <område>: <kort titel>
**Vad gick fel:** <konkret, en mening>
**Varför:** <grundorsaken, inte symtomet>
**Regel framåt:** <handlingsbar instruktion>
```

---

## Generella regler (destillerade ur tidigare projekt)

Bindande från start: mönster som gått fel flera gånger tidigare, översatta till Grannbos stack.

### Process och överlämning

- Nästa paket startar först när granskarens skriftliga besked (godkänt eller
  tillbaka) om föregående paket finns. (Parallellt bygge gjorde granskningar ogiltiga.)
- Byggaren fattar inga egna beslut. Ett fall som specen inte avgör (statuskod,
  svarsfält, gränsvärde) lämnas tillbaka till arkitekten innan något test skrivs för det.
- Skiljer sig `docs/ARKITEKTUR.md` från det koden faktiskt gör lämnas paketet tillbaka
  till arkitekten. En notering i en testkommentar räknas inte som åtgärd.
- Ändras vad ett paket ska leverera skrivs hela paketets rad i `docs/plan.md` om, både
  "Uppgift" och "Klar när", i samma ändring. Byter användaren ett begrepp: sök det
  gamla ordet i `docs/plan.md` och `docs/ARKITEKTUR.md` och skriv om varje träff.
- Rätta efter regeln, inte efter fyndets radnummer: sök på den felaktiga meningens
  egna ord i hela trädet (kod, tester, docs, README) före och efter rättningen.
  (Halva rättningar var den vanligaste orsaken till nya granskningsrundor.)
- Ändra bara det uppdraget gäller. Oombedda omformuleringar görs inte; krävs en
  ändå redovisas den som egen rad. (En "språkputs" gjorde en korrekt mening fel.)
- En lärdom som föreskriver en konkret konstruktion byggs eller avfärdas med skäl
  i beslutsloggen. Obesvarad räknas den som ej åtgärdad.
- Dör en agent utan slutrapport gör nästa agent om kontrollerna från de ändrade
  filerna i stället för att anta att de är gjorda.
- Utredningsskript, mutationer och instrumentering görs i en kopia eller i en
  katalog som står i `.gitignore`, aldrig i källträdet.

### Verifiering och körning av kommandon

- Ett kommando får skrivas in i `docs/ARKITEKTUR.md`, README, CI eller `package.json`
  först när det har körts i den här miljön med exit 0. Klistra in utdatan.
- Den körning som redovisas ska vara den sista, med antal fallerade test och
  exitkod inklistrade ordagrant. (Ett paket lämnades vidare med "fail 1".)
- Exit ≠ 0 av vilket skäl som helst, även ett som ser ut att komma från OS eller
  Docker, betyder ej klart, tills orsaken är hittad eller tre gröna körningar i rad visats.
- Varje körning en agent startar har en yttre tidsgräns, t.ex. `timeout 900 dotnet test`
  och `timeout 300 npx vitest run`. Exit 124 eller vänteläge mitt i körningen gör
  den ogiltig; kör om. (En testkörning stod i åtta timmar.)
- Ett påstående om exakthet eller en gräns ("exakt", "högst", "marginalen är noll")
  skrivs först när gränsvärdet och värdena precis på båda sidor körts och de
  oavrundade utfallen klistrats in.
- Ett påstående av formen "ingen X gör Y" står tillsammans med den sökning som
  skulle ha hittat ett motexempel, körd.
- Ord som "uppmätt", "bindande" eller "fångas av X" i en kommentar kräver en körd
  mutation som visar det: `mutation: <gammalt> -> <nytt> ger EXIT=<kod>`.

### Tester

**Mutation och täckning**
- Varje villkor paketet lägger till eller ändrar prövas med mutation: ta bort eller
  ändra det i en kopia, kör testerna och kräv fail. Listan genereras ur diffen, inte
  ur dokumentet. Överlever villkoret: skriv ett test som bara det kan klara, eller ta bort det.
- Ett villkor med n led i `||`/`&&` har n mutationer och n testfall där bara det
  ledet avgör. (Det andra ledet glömdes gång på gång.) En mutation som bara fälls
  ibland är inget skydd; kör den minst 10 gånger.
- En gren som ingen indata når tas bort. Kör täckning (`coverlet`/`vitest --coverage`)
  på nya filer och avgör per otäckt rad: onåbar (ta bort) eller oprövad (skriv test).
- Varje ny modul/klass får en egen testfil i samma paket. Indirekt täckning via en
  annan moduls tester räcker inte.

**Gränsfall och testdata**
- Varje gräns testas på båda sidor och precis på gränsen. Ett villkor som pekar ut
  ett värde (`== null`, `GET`) testas med grannvärdet (`undefined`, `HEAD`, `PATCH`).
- Testdata väljs så att fälten skiljer sig åt (t.ex. startdatum ≠ slutdatum,
  namn ≠ id). Är två fält lika i all testdata prövar assertionen inte vilket som läses.
- Ett test av att något töms eller ersätts startar i motsatt läge. En funktion som
  skriver om ett tillstånd anropas två gånger: längre lista följd av kortare, tom följd av icke-tom.
- Ett undantagstest asserterar hela meddelandet, inte bara typen. (Typen delas av
  alla spärrar i modulen.)
- Jämför svaret mot en literal i testfilen, aldrig mot en konstant importerad från
  koden under test. Två konstanter som beskriver samma domän får ett test som kräver att de stämmer.
- Varje format appen visar och läser får ett rundgångstest: formatera, läs in igen,
  kräv samma värde eller ett vägledande felmeddelande.

**Tid, språk och determinism**
- Tidsberoende logik testas med en injicerad klocka (`TimeProvider` i .NET,
  `vi.setSystemTime` i Vitest). Inget test läser den riktiga klockan eller asserterar på körtid.
- Kultur och tidszon sätts explicit (`sv-SE`, `Europe/Stockholm`) i kod och test,
  och testet ska falla om de tas bort även på en svensk maskin.
- Ett test som kan bli rött på oförändrad kod är ett fel. Har ett osäkert utfall
  en omförsöksväg ska den ha ett tak som asserteras; övriga osäkra utfall är hårda fel.

**Tidsgränser och hängande tester**
- Varje väntan på något externt (container, process, port, meddelande) kapplöper
  mot en tidsgräns och mot att motparten dör. Felmeddelandet tar med motpartens
  exitkod och stderr. Tidsgränser är namngivna konstanter, inte literaler.
- Ett test som startar en process eller container körs en gång medvetet trasigt
  (fel sökväg, Docker stoppad) och ska då falla inom sekunder, inte hänga.
- Testhjälpare som ändrar globalt tillstånd (miljövariabler, klocka, kultur) ska tåla
  två anrop i samma test och återställa korrekt; det prövas med ett eget test.

**Spärrar som läser källkod som text**
- Föredra beteendetest. En textspärr prövas med varje stavning språket tillåter
  (skiftläge, blanktecken, alias, citattecken, uttryck i stället för literal) och har
  ett avsnitt "Det spärren inte fångar". Kommentarborttagning hoppar över strängar.
- En spärr som ska gälla "varje fil" väljer filer rekursivt, aldrig ur en fast lista,
  och följer inte symboliska länkar.

### Dokumentation som stämmer med koden

- `docs/ARKITEKTUR.md` har exakt ett facit per fråga. Skrivs ett påstående om en funktion:
  sök funktionsnamnet i hela filen och få varje träff att ge samma svar.
- Beslutsloggen innehåller beslut, inte påståenden om hur koden ser ut i dag.
  Mätvärden skrivs i dåtid med datum eller paket. (Presens åldrades utan att någon rörde raden.)
- Innan ett paket lämnas vidare söks åldrade markörer upp ("kvar i paket", "inte
  körd", "i dag", "ska ersättas", "byggaren ska", "förrän") och varje träff skrivs
  om i dåtid med utfallet eller stryks.
- Skriv inga antal i löptext eller kommentarer när uppräkningen står intill ("dessa
  fält:", inte "fem fält:"). Måste ett antal stå: skriv kommandot som räknar det och kör det efteråt.
- Peka inte med radnummer in i filer som ändras. Använd ett sökbart ankare som ger
  exakt en träff; samma krav gäller kodcitat och mutationer i specen.
- Byter ett namn, en text eller ett värde: sök det gamla i `docs/ARKITEKTUR.md`, `docs/plan.md`,
  README, källkod och tester, och rätta varje träff i samma ändring.
- En tabell över svar för en endpoint räknar upp alla statuskoder koden kan ge.
- Varje modul som kastar eller returnerar fel har en tabell i `docs/ARKITEKTUR.md` med
  villkor och svensk text per rad, skriven innan koden.
- README och användarguide lovar bara det som finns. Läs varje mening mot koden,
  inte bara meningar som nämner ett funktionsnamn.
- Osynliga tecken (U+00A0, U+2212, U+FEFF, U+200B) skrivs alltid som escape
  (`\u00A0`) i kod, tester och docs. Sök efter icke-ASCII i strängliteraler före
  överlämning. (Felet återkom sju gånger, även i meningen som förbjöd det.)

### Validering och indata

- Normalisera först värdet till en typ, kör sedan alla regler i en enda ordnad
  kedja. Intervall kontrolleras på det tolkade värdet, aldrig enbart med regex.
- Validera på servern även när klienten validerar. Okända fält avvisas
  (strikt deserialisering), och värden från injicerade beroenden valideras som indata.
- Kontrollera gränser igen på den form som lagras (efter avrundning). Belopp
  hanteras som `decimal` eller heltal i öre, aldrig som flyttal.
- Textlängd mäts i tecken som användaren ser, inte UTF-16-enheter, och testas med
  emoji. Avvisa orimligt lång indata billigt innan dyr räkning.
- Ett uppslag med en ovaliderad nyckel (enum, dictionary) har en explicit spärr
  (`Enum.IsDefined`, `TryGetValue`). Ingen publik funktion returnerar NaN, -0 eller ∞.
- Alla publika funktioner i en modul har samma ingångskontroll och samma feltyp.
- Innan ett typvillkor skrivs: sök efter en befintlig hjälpare som avgör samma sak
  och återanvänd den. (En svagare kopia släppte igenom fel indata.)

### Samtidighet och lagring

- Läs-ändra-skriv görs i ett steg: transaktion eller optimistisk samtidighet
  (concurrency token) i EF Core. Dubbelbokning stoppas av en unik constraint i
  databasen, inte bara av en kontroll i koden.
- Varje samtidighetsskydd testas med parallella anrop (minst 20 omgångar): två
  lyckade svar ska ge två rader, annars ska minst ett anrop ge fel. Beskriv
  samtidighet som vad användaren förlorar, inte vad databasen blir.
  (Två snabba klick tappade data medan båda fick "lyckades".)
- Ett lås i processen skyddar inte mot flera instanser. Skriv i `docs/ARKITEKTUR.md`
  vilken nivå skyddet gäller, och lägg det i databasen om flera instanser kan köras.
- Validera hela indatan innan något skrivs. En misslyckad skrivning lämnar
  befintlig data oförändrad, och det testas.
- Temporära resurser får unika namn per anrop och städas i `finally`/`using`.

### Git

- Kör aldrig `git checkout --`, `git restore` eller `git reset --hard` mot
  okommitterat arbete. Kopiera först. Misstänks radslut: jämför `git diff` med `git diff -w`.
- Före och efter en granskning tas kontrollsummor av alla filer, även ospårade
  (`git status --porcelain -uall`). Ändrades något under granskningen görs den om.
  Samma kontroll, inte en tom `git diff`, visar att ett paket "inte ändrar källkoden".
- Läs `git diff` rad för rad före överlämning. Felsökningsutskrifter, `TODO` och
  `FIXME` i källkoden stoppar paketet.

### Felmeddelanden till användaren

- Inget undantag når användaren rått: en global felhanterare svarar 500 med en
  svensk text ur en namngiven konstant, och en otolkbar förfrågan ger 400. Inga stackspår.
- Fel vid uppstart (port upptagen, databas nås inte) ger ett kort svenskt besked
  som säger vad användaren ska göra, och testas.
- Fel från disk, databas och nätverk fångas och kastas om med svensk text och det
  ursprungliga felet som inre undantag.
- Ett felmeddelande får aldrig råda användaren till något skadligt (som att starta en instans till).
- En användarsträng skrivs tecken för tecken likadant i kod och test, så att en
  sökning hittar alla ställen den prövas.

### Kodhygien

- När en ny funktion tar över en gammal tas den gamla bort i samma paket, eller
  märks med skälet. Sök efter anropare för varje publik medlem före överlämning.
- Skriv ingen tredje kopia av ett mönster eller en hjälpare; gör en gemensam.
- Sökvägar byggs från programmets egen plats (`AppContext.BaseDirectory`,
  `import.meta.url`), aldrig från arbetskatalogen.
- Tas en export eller konstant bort: sök efter det den refererade till och ta
  bort det som blivit oanvänt.

---

## Poster

<!-- Nya lärdomar från Grannbo läggs till här nedanför, nyast sist. -->

### 2026-11-20 — dokumentation (P0): ersatta beslut ligger kvar i decisions.md, plan.md och ARKITEKTUR.md (återfall av generell regel)
**Vad gick fel:** När F5 (Fraunces i stället för General Sans), F1 (inget namn i footern) och A11 (orange aldrig text) besvarades stod de gamla beskeden kvar: A2 säger fortfarande "General Sans", A6, plan 1.19 och planens risklista väntar fortfarande på ett namn, A1 säger "cirka 2,6:1" och att stor text är tillåten, skuggorna i ARKITEKTUR 4.4 använder den gamla primärfärgen `rgb(30 42 68)` (#1E2A44), och källhänvisningarna säger "A1-A10, F1-F4" respektive "A1–A8".
**Varför:** Det nya beslutet skrevs som en ny post, men ingen sökte efter det gamla ordet och värdet i alla tre dokumenten.
**Regel framåt:** När ett beslut i `docs/decisions.md` ersätter ett annat: skriv om den gamla postens "Beslut"-rad till "Ersatt av <id>", och sök sedan det gamla värdet (namn, hex, siffra, typsnitt) i hela `docs/` och rätta varje träff i samma ändring; klistra in sökningen med noll träffar i redovisningen.

### 2026-11-20 — dokumentation (P0): användarnamn i dokument som ska checkas in
**Vad gick fel:** `docs/ARKITEKTUR.md` innehåller Windows-användarnamnet i en lokal sökväg (avsnitt 1, logotypens källa) och repo-URL:en med GitHub-användarnamnet (avsnitt 12), och `docs/decisions.md` F2 innehåller samma lokala sökväg, trots kravet att inget namn får finnas någonstans.
**Varför:** Lokala sökvägar och URL:er klistrades in som belägg utan att de lästes som personuppgifter.
**Regel framåt:** Skriv aldrig `C:\Users\<namn>\...` i en fil som kan checkas in; skriv `%USERPROFILE%\OneDrive\Desktop\...`. Repo-URL:en får bara stå i `docs/decisions.md` F4. Före överlämning: kör `grep -rniE "<användarnamn>|<efternamn>|C:.Users" docs/ README.md web/ api/` och klistra in sökningen; enda tillåtna träff är F4.

### 2026-11-20 — plan (P0): förkrav som skapas först i en senare uppgift
**Vad gick fel:** 1.12 kräver att `make-placeholders.mjs` ger exit 0 och att `media-files.test.ts` är grönt för *alla* filer i mediatabellen, men lokalbilderna skapas i 1.14 och `og-image.jpg` i 1.21; Playwright beskrivs som "bara för 1.22" men behövs redan i 1.8 (logojämförelse) och i medieskriptet; och router, `SiteHeader`, `LandingPage` och `/demo` (som herons knapp i 1.12 länkar till) är inte tilldelade någon uppgift i avsnitt 11, och sidan `/demo` hamnar i 1.19.
**Varför:** Kraven skrevs per avsnitt och mappades sedan till uppgifter, utan att någon gick igenom uppgifterna i ordning och frågade "finns allt detta redan när uppgiften körs?".
**Regel framåt:** Efter att avsnitt "Krav per uppgift" skrivits: gå igenom uppgifterna i nummerordning och lista för varje uppgift varje fil, paket och route den använder samt vilken uppgift som skapar den; ett skapande-nummer högre än uppgiftens eget är ett fel. Varje fil i mappstrukturen ska ha exakt en skapande uppgift.

### 2026-11-20 — arkitektur (P0): krav som inte kan uppfyllas som de står
**Vad gick fel:** Avsnitt 9.1 kräver att `/integritet` och `/demo` rullas tills "alla sex `SectionId`" är monterade, vilket de sidorna aldrig har; avsnitt 1 kräver `@vitest-environment node` för alla tester i `web/tests/`, men `logo-colors.test.ts` (4.5) ska rendera `Logo` med `getByRole` och är en `.ts`-fil; och footern ska ligga i en "`LazySection`-liknande omslutning" som saknar gränssnitt, fast `LazySection` kräver ett `SectionId`.
**Varför:** Testkraven skrevs för huvudfallet (landningssidan, filtester) och prövades inte mot varje sida och fil de räknar upp.
**Regel framåt:** För varje testkrav som gäller flera sidor eller filer: skriv kravet per sida/fil, eller kontrollera att varje förutsättning i kravet finns på varje sida/fil i listan. Varje komponent som byggaren ska skriva har ett TS-gränssnitt i ARKITEKTUR.md; "X-liknande" är inget gränssnitt.

### 2026-11-20 — arkitektur (P0): oangiven ignorering ger rött `format:check` lokalt
**Vad gick fel:** K9 (`prettier --check .`) och K8 (`eslint .`) körs från `web/`, men innehållet i `web/.prettierignore` och ESLints ignoreringar är inte angivna, och rotens `.gitignore` läses inte av Prettier när arbetskatalogen är `web/`; efter K10/K12/K13 kontrolleras därför `dist/`, `.lighthouse/` och `playwright-report/`.
**Varför:** Ignoreringsfilerna listades i mappstrukturen men fick inget innehåll, och CI:s ordning (format före build) döljer felet.
**Regel framåt:** Varje konfigurationsfil i mappstrukturen har sitt innehåll angivet i ARKITEKTUR.md. Varje genererad katalog under `web/` (bygge, rapporter, testutdata) står i `.gitignore`, `.prettierignore` och ESLints `globalIgnores`, och K8 och K9 körs en gång efter K10–K13 lokalt.

### 2026-11-20 — dokumentation (P0): fel faktauppgifter och antal i ARKITEKTUR.md (återfall av generell regel)
**Vad gick fel:** Logotypens källa anges som 520×332 px men är 520×360 px (läst ur PNG-huvudet), och avsnitt 2 säger "Fem enkla ikoner" medan avsnitt 3.1 och 1 räknar upp sju (tre stegikoner, chevron, stäng, paus, spela).
**Varför:** Värdena skrevs in utan att mätas eller räknas, i strid med regeln om antal i löptext.
**Regel framåt:** Ett mått eller antal i ARKITEKTUR.md skrivs bara tillsammans med kommandot som mätte det och dess utdata; antal skrivs inte alls när uppräkningen står i samma fil.

### 2026-11-20 — plan (P0): planen och ARKITEKTUR.md säger olika och hänvisar till poster som inte finns
**Vad gick fel:** Plan 1.14 kräver att reglerna på korten är "ordagrant" specens tabell medan ARKITEKTUR 7.3 föreskriver en avvikelse; plan 1.12 nämner bara `hero-drone.mp4` fast specen kräver WebM + MP4; plan.md "Lärdomar som gäller här" och ARKITEKTUR:s beslutslogg (D2, D3, D8, D10, D20) hänvisar till daterade poster och regler som bara finns i `LARDOMAR.arkiv.md`, inte i `LARDOMAR.md`.
**Varför:** Planen skrevs före arkitekturen och mot den gamla lärdomsfilen, och skrevs inte om när arkitekturen och den destillerade `LARDOMAR.md` kom.
**Regel framåt:** När ARKITEKTUR.md ändrar vad en uppgift levererar skrivs uppgiftens hela rad i `docs/plan.md` om i samma ändring. En hänvisning till en lärdom citerar en rad som finns i `LARDOMAR.md` (sök den och få en träff); hänvisningar till `LARDOMAR.arkiv.md` är förbjudna.

### 2026-11-20 — plan (P0): blockering som strider mot ett beslut och inte är ställd som fråga
**Vad gick fel:** ARKITEKTUR 13 säger att Docker "måste installeras innan 1.4" och att det inte är en fråga till användaren, medan F7 säger att ingen programvara installeras i systemet; ingen uppgift eller fråga äger installationen, så P2 kan inte bli godkänt och alla senare paket blockeras.
**Varför:** En förutsättning som kräver användarens handling bokfördes som teknisk risk i stället för som en öppen fråga.
**Regel framåt:** Varje förutsättning som kräver att något installeras eller att användaren gör något skrivs som en F-fråga i `docs/decisions.md` med vilka uppgifter den blockerar, och planen anger vad som händer med paketordningen tills den är besvarad.

### 2026-11-20 — dokumentation (P0, omgranskning): en fil kallas vektorfil utan att någon öppnat den
**Vad gick fel:** A3, A13, F2, ARKITEKTUR 4.5 och D21 säger att `K4 · Rutnätet.pdf` är en vektorfil som är "facit för form" och ger "exakt geometri", men PDF:en innehåller en enda JPEG-bild (`/Subtype /Image`, `/Filter /DCTDecode`, 1560×1080) som täcker hela sidan, osynlig text (`3 Tr`) och inga ritade banor; granskarens förra rapport kallade den också "sannolikt en vektorfil".
**Varför:** Filens format slöts ur filändelsen och filnamnet, och ingen öppnade filen innan beslutet skrevs.
**Regel framåt:** Innan ett dokument säger vilket format en källfil har (vektor, upplösning, färgrymd) öppnas filen med ett kommando och utdatan klistras in; för PDF körs `grep -a -c "/Subtype */Image"` och sidans innehållsström läses, och finns en bild-XObject som täcker sidan är PDF:en en rasterbild.

### 2026-11-20 — plan (P0, omgranskning): plan.md och ARKITEKTUR.md ger olika "Klar när" för 1.6 (återfall av posten om att planen och ARKITEKTUR.md säger olika)
**Vad gick fel:** Plan 1.6 kräver att en körning på GitHub är grön, medan ARKITEKTUR avsnitt 11, rad 1.6, fortfarande tillåter att uppgiften märks "ej kört på GitHub" om pushen inte görs.
**Varför:** Projektledaren skrev om planens rad men arkitekten skrev inte om sin rad i avsnitt 11, och ingen jämförde de två raderna för samma uppgift.
**Regel framåt:** Efter varje ändring i `docs/plan.md` eller avsnitt 11 i `docs/ARKITEKTUR.md`: lägg de två raderna för varje uppgift bredvid varandra och kräv att villkoret för att uppgiften är klar är detsamma; redovisa jämförelsen per uppgiftsnummer.

### 2026-11-20 — arkitektur (P0, omgranskning): två facit för samma sak i ARKITEKTUR.md (återfall av generell regel)
**Vad gick fel:** Avsnitt 5.2 föreskriver först `builder.Services.AddProblemDetails()` utan argument och några rader senare `AddProblemDetails(o => o.CustomizeProblemDetails = …)` (D30); och strukturreglerna i avsnitt 1 säger att tester som läser filer från disk ligger i `web/tests/`, medan `src/components/brand/Logo.test.tsx` ska jämföra geometrin med innehållet i `public/favicon.svg`.
**Varför:** Nya krav (D30, geometrijämförelsen) lades till i ett avsnitt utan att samma anrop eller regel söktes upp i resten av filen.
**Regel framåt:** När ett krav läggs till i ARKITEKTUR.md: sök anropets namn (t.ex. `AddProblemDetails`) och varje strukturregel som kravet berör, och skriv om varje träff så att alla ger samma svar i samma ändring.

### 2026-11-20 — process (P1): commitmeddelanden följer inte formen i planen
**Vad gick fel:** `docs/plan.md` ("Arbetsgång") kräver formen `typ(område): beskrivning`, men commit d459b28 heter `chore: monorepo-skelett` och 6b6ecde `chore: .gitignore, .gitattributes och .env.example`, alltså utan område (samma sak gällde P0:s commit `docs: ...`).
**Varför:** Byggaren skrev rubriken efter vana och jämförde den aldrig med formen i planen före commit.
**Regel framåt:** Före varje commit: kontrollera rubriken med `git log -1 --format=%s | grep -E '^[a-z]+\([a-z0-9-]+\): .+'` och kräv exit 0; område är katalogen eller delen som ändras (`repo`, `api`, `web`, `docs`, `ci`).

### 2026-11-20 — web (P3): testfiler i `web/tests/` typkontrolleras inte av något kommando
**Vad gick fel:** `tsconfig.app.json` har `"include": ["src"]` och `tsconfig.node.json` bara `vite.config.ts`, så en fil `web/tests/typeerr.test.ts` med `const n: number = 'text';` gav EXIT=0 i `npm run build` (K10), `npm run lint` (K8) och `npm test` (K11), lokalt och därmed i CI, fast ARKITEKTUR avsnitt 1 lägger repo-nivåtesterna där från 1.7.
**Varför:** tsconfig-filerna togs oförändrade från create-vite-mallen, som bara känner till `src/`, och ingen jämförde `include` med katalogerna i mappstrukturen; Vitest tar bort typerna utan att kontrollera dem.
**Regel framåt:** Varje katalog i ARKITEKTUR avsnitt 1 som innehåller `.ts`/`.tsx` (enligt avsnitt 1: `src/`, `tests/`, `e2e/` samt `vite.config.ts` och `playwright.config.ts` i `web/`) ska ingå i `include` i exakt en tsconfig som `tsc -b` bygger; bevisa det per katalog genom att lägga en fil med ett typfel där i en kopia och kräva att K10 ger EXIT≠0.

### 2026-11-22 — arkitektur (P2b): Compose-kommandon och -konfiguration skrevs in i specen utan att ha körts (återfall av generell regel)
**Vad gick fel:** K16 i ARKITEKTUR 5.1 gav `curl: (52) Empty reply from server`, EXIT=52, i 5 av 5 körningar direkt efter K15 (API:t svarade först efter cirka 0,4 s och K16 försöker en gång, så `timeout 60` väntar aldrig), och formen `ports: "${API_PORT:-8080}:8080"` i 5.3 avvisas av Compose med `services.db.ports must be a array`, EXIT=1.
**Varför:** K14–K17 och compose-formen i 5.3 skrevs in medan Docker saknades, i strid med regeln att ett kommando skrivs in först när det körts med exit 0, och ingen tänkte på att `up -d` returnerar när containern har startat, inte när tjänsten svarar.
**Regel framåt:** Ett kontrollkommando som anropar en tjänst som just startats ska själv försöka igen inom sin tidsgräns (t.ex. `curl.exe -fsS --retry 30 --retry-delay 1 --retry-all-errors <url>`), och det körs fem gånger i rad direkt efter startkommandot med EXIT=0 varje gång innan det skrivs in i ARKITEKTUR.md; YAML/JSON-konfiguration i specen skrivs som ett block som har klarat `docker compose config --quiet` (eller motsvarande validerare) med EXIT=0.

### 2026-11-22 — dokumentation (P2b): 1.4 lämnades till granskning med "Okörda" kvar i avsnitt 12 och utan inklistrad utdata (återfall av generell regel)
**Vad gick fel:** Efter commit 62777bc säger ARKITEKTUR avsnitt 12 fortfarande "K14-K17 … Okörda. `docker` saknas" och "Docker … inte installerat än", avsnitt 13 säger fortfarande "Finns Docker inte när 1.3 är klar blir 1.4 ett eget paket", och utdatan från K14–K17 som plan 1.4 kräver ("utdata inklistrad") finns varken i commitmeddelandet, i `docs/` eller i en logg (`.scratch/compose/` har bara `k15.log` och `nopw.env`).
**Varför:** Byggaren får inte ändra ARKITEKTUR.md, och paketet skickades till granskning innan arkitekten skrivit in utfallet, så sökningen efter åldrade markörer gjordes aldrig.
**Regel framåt:** En uppgift med K-kommandon lämnas till granskaren först när avsnitt 12 har en rad per K-id med datum, commit, sista körningens utdata och `EXIT=<kod>` ordagrant; före överlämning körs `grep -nE "Okörd|inte installerat|saknas|Finns .* inte när" docs/ARKITEKTUR.md` och varje träff som gäller uppgiften skrivs om i dåtid med utfallet.

### 2026-11-22 — plan (P2b, omgranskning): plan 1.4 kräver en loggform som 5.1 och den faktiska loggen motsäger (återfall av posten om att planen och ARKITEKTUR.md säger olika)
**Vad gick fel:** Plan 1.4 "Klar när" kräver att varje rad `K16 körning <n> EXIT=0` står "direkt efter en rad `Healthy`", men 5.1 ("Beviset för K16") säger att en tom rad står emellan och att raden före den är `Healthycurl: (52) Empty reply from server`, och så ser både `.scratch/compose/k16-x5.log` och granskarens egen körning ut; ARKITEKTUR avsnitt 11 rad 1.4 nämner inte loggformen alls.
**Varför:** Arkitekten skrev om kriteriet i 5.1 efter byggarens körning (D61), men projektledarens rad i plan.md skrevs efter den tidigare formuleringen och ingen lade raderna bredvid varandra efteråt.
**Regel framåt:** Ett "Klar när" i `docs/plan.md` som gäller ett bevis i ARKITEKTUR.md hänvisar till beviset ("kraven i 5.1, 'Beviset för K16', är uppfyllda") i stället för att skriva av dess loggform; ändras kriteriet i ARKITEKTUR.md körs `grep -n "<kriteriets nyckelord>" docs/plan.md docs/ARKITEKTUR.md` och varje träff jämförs med den loggfil som finns.

### 2026-11-22 — arkitektur (P2b, omgranskning): omförsöken i K16 ryms inte i den yttre tidsgränsen
**Vad gick fel:** D61 och K16 säger att `curl` försöker "högst 30 gånger" inom `timeout 60`, men ett vägrat anslutningsförsök till `localhost:8080` tog 2232 ms på Windows (`curl: (7) Failed to connect … after 2232 ms`), så med stoppad stack avbröt `timeout` K16 efter 61 s med `Terminated`, EXIT=124, utan att curls eget fel skrevs ut.
**Varför:** Omförsöksbudgeten räknades som antal × `--retry-delay` och tiden för varje misslyckat försök mättes inte.
**Regel framåt:** När ett kommando har en inre omförsöksgräns och en yttre `timeout`: mät tiden för ett misslyckat försök mot en stoppad tjänst, kräv att (försökstid + väntetid) × antal försök är mindre än den yttre gränsen, och kör kommandot en gång mot stoppad tjänst och klistra in att det slutar med verktygets eget fel och dess exitkod, inte 124.

### 2026-11-22 — dokumentation (P2b, omgranskning): avsnitt 12 har en rad för K14-K17 i stället för en per K-id
**Vad gick fel:** Avsnitt 12 har en enda tabellrad `K14-K17`, fast posten från 2026-11-22 kräver "en rad per K-id med datum, commit, sista körningens utdata och `EXIT=<kod>`"; dessutom står raderna K22 och K23 på samma textrad (`… og-image.jpg`). || K23 | …`), så att K23 inte blir en egen tabellrad.
**Varför:** Regeln tillämpades på innehållet (utdatablocket) men inte på tabellens form, och tabellen granskas som text i stället för renderad.
**Regel framåt:** Efter varje ändring i avsnitt 12: kör `grep -nE '\|\| *K[0-9]' docs/ARKITEKTUR.md` och kräv 0 träffar, och kör `grep -nE '^\| K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` och dela varje träff som gäller den aktuella uppgiften i en rad per K-id.

### 2026-11-22 — verifiering (P2b, slutgranskning): beviset skrev över sin egen tidigare logg och loggen visar inte vilket kommando som kördes
**Vad gick fel:** Beviset för K16 skriver med `tee` till den fasta filen `.scratch/compose/k16-x5.log`, så körningen med D63:s kommando 17:20 skrev över loggen från körningen med D61:s kommando 17:01, som avsnitt 12, rad K16, fortfarande hänvisar till; och varken `k16-x5.log` eller `k30.log` innehåller datum, HEAD eller curl-kommandot, så påståendet "kördes med kommandot från D63" går inte att belägga ur loggen.
**Varför:** Beviskommandot i 5.1 skrevs med ett fast loggnamn och utan rubrikrader, och med samma kommandorad före och efter D63 gick loggarna inte att skilja åt.
**Regel framåt:** Ett beviskommando i ARKITEKTUR.md skriver till en logg vars namn innehåller id och tidsstämpel (t.ex. `.scratch/compose/k16-x5-$(date +%Y%m%dT%H%M%S).log`), och loggens första rader är `DATUM:`, `HEAD:` (`git rev-parse HEAD`) och det exakta kommandot (`KOMMANDO: <kommandot>`); avsnitt 12 hänvisar till loggens fullständiga namn.

### 2026-11-22 — plan (P2b, slutgranskning): framtidsform kvar efter att körningen gjorts (återfall av generell regel)
**Vad gick fel:** Efter byggarens körning 17:20 säger `docs/plan.md` fortfarande, både i "Arbetsgång" och på rad 1.4, att "Beviset för K16, K14–K17 och K30 körs om med K16 från D63", fast avsnitt 12 redovisar körningarna.
**Varför:** Avsnitt 12 och planen uppdaterades vid olika tillfällen, och sökningen efter åldrade markörer gjordes inte i plan.md efter att utfallen klistrats in.
**Regel framåt:** När utfall skrivs in i avsnitt 12 körs `grep -nE "körs om|körs i|ska köras|inte godkänd" docs/plan.md docs/ARKITEKTUR.md` i samma ändring, och varje träff som gäller uppgiften skrivs om i dåtid med utfallet eller stryks.

### 2026-11-22 — plan (P4, 1.8): plan 1.8 och ARKITEKTUR avsnitt 11 rad 1.8 ger olika "Klar när" (återfall av posten om att planen och ARKITEKTUR.md säger olika)
**Vad gick fel:** Avsnitt 11 rad 1.8 kräver också att "kontrollen av `*.pdf` i avsnitt 10 och beviset för `setup.ts` i 5.1 är redovisade med utdata och exitkod" och räknar upp D57 och D60 i uppgiften, medan plan 1.8 saknar båda (`grep -nE "D57|D60|pdf binary|setup\.ts" docs/plan.md` gav EXIT=1, 0 träffar).
**Varför:** Arkitekten lade till D57 och D60 i avsnitt 11 efter granskningen av e5237ad, men raden i `docs/plan.md` skrevs inte om i samma ändring och de två raderna lades inte bredvid varandra.
**Regel framåt:** När ett D-beslut läggs till som gäller en uppgift: skriv in samma villkor i uppgiftens rad i `docs/plan.md` ("Uppgift" och "Klar när") i samma commit, och kör `grep -n "<D-id>" docs/plan.md` med minst en träff på uppgiftens rad innan ändringen lämnas.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (t.ex. ett skript som för varje uppgift jämför mängden D-id och K-id på raden i `docs/plan.md` med raden i avsnitt 11 och ger exit 1 vid skillnad).

### 2026-11-22 — verifiering (P4, 1.8): 1.8 lämnades till granskning utan redovisning i avsnitt 12 (återfall av posten om att 1.4 lämnades med "Okörda" kvar)
**Vad gick fel:** Efter cca8e39 säger avsnitt 12 fortfarande att utdatan från `npm view`/`npm install` "redovisas när K29 körs igen efter `setup.ts`" och att kontrollen av `*.pdf` är "Okört"; ingen körning av K8–K11 och K29 efter cca8e39 (beviset för `setup.ts` i 5.1) finns redovisad, och ingen logg i `.scratch/logo/` eller `.scratch/setup-mut/k11-mut.log` innehåller en exitkod, fast commit cca8e39 påstår `ger EXIT=1`.
**Varför:** Rättningen i cca8e39 committades och skickades vidare utan att någon förde in utfallen i avsnitt 12, och loggarna skrevs med omdirigering av utdata utan att `$?` skrevs till loggen.
**Regel framåt:** Varje körning som ska redovisas skrivs med `cmd > logg 2>&1; echo "EXIT=$?" >> logg`, och en uppgift lämnas till granskaren först när `grep -nE "redovisas när|Okört|Okörd|körs igen" docs/ARKITEKTUR.md` inte ger någon träff som gäller uppgiften och varje K-id i uppgiftens "Klar när" har en rad i avsnitt 12 med datum, commit och `EXIT=<kod>` efter uppgiftens sista commit.

### 2026-11-22 — logotyp (P4, 1.8): commitmeddelandet säger "mätt" och "kontrollerade" men måtten och jämförelserna finns inte redovisade
**Vad gick fel:** Commit e5237ad säger att märket "ritats efter mått i den inbäddade JPEG:en" och att "färgerna kontrollerats mot PNG:n", men måttabellen, skalan, den textade formjämförelsen mot JPEG:en, färgjämförelsen mot PNG:n och `Get-FileHash` för `docs/brand/` (4.5, avsnitt 1) finns varken i commitmeddelandet, i `docs/` eller i någon logg; bara okommenterade skript och bilder ligger i `.scratch/logo/`.
**Varför:** Byggaren räknade mätskriptens körning som redovisning och skrev slutsatsen i commitmeddelandet utan att klistra in skriptens utdata.
**Regel framåt:** Ett verb som "mätt", "kontrollerad" eller "jämförd" i ett commitmeddelande eller i `docs/` skrivs bara tillsammans med kommandot och dess utdata ordagrant (för 1.8: en tabell per ruta, ring och hus med JPEG-pixlar och SVG-koordinater, skalan, en rad per färgyta `<yta>: PNG <hex> token <namn> <hex> diff R,G,B`, och SHA256 för källfil och kopia); saknas utdatan stryks verbet.

### 2026-11-22 — test (P4, 1.8): mutationerna C5–C7 kördes aldrig och `\b` i `HEX_COLOR` överlever
**Vad gick fel:** `.scratch/mutate.mjs` avbröt vid C5 (`ANKARE GER 0 TRÄFFAR`), så C5, C6 och C7 kördes inte och avsnitt 12 nämner bara C5; granskarens körning i en kopia gav EXIT=1 för C5, C6 och C7, men mutationen `/#[0-9a-f]{3,8}\b/gi -> /#[0-9a-f]{3,8}/gi` gav EXIT=0 (123 passed), så inget test prövar `\b` i regexen som 4.5 anger som facit.
**Varför:** Ankaret skrevs med `String.raw` och matchade inte filens text, skriptet avslutades med `process.exit(2)` utan att resterande mutationer kördes, och mutationslistan skrevs för hand i stället för att genereras ur varje del av villkoret.
**Regel framåt:** Ett mutationsskript loggar ett avbrutet ankare och fortsätter med nästa mutation, och sista raden i loggen är `KÖRDA: <n> AV <m>`; uppgiften är inte klar förrän n = m. Varje del av ett regex (kvantifierare, flaggor, `\b`, ankare) får en egen mutation, och en överlevande del får ett testfall som bara den klarar eller tas bort ur både koden och specen.

### 2026-11-22 — arkitektur (P4, 1.8): K29 ger EXIT=0 även när ingen fil mättes
**Vad gick fel:** `npm run test:coverage -- --coverage.include=src/components/brand/Nope.tsx` (fil som inte finns) gav `All files | 0 | 0 | 0 | 0`, `Statements : Unknown% ( 0/0 )` och EXIT=0, så kravet "K29 har körts ... med EXIT=0" i plan 1.8 och avsnitt 11 uppfylls också av en felstavad sökväg som inte mäter något.
**Varför:** Kriteriet för K29 skrevs som en exitkod, och Vitest ger inget fel när `--coverage.include` inte matchar någon fil.
**Regel framåt:** Redovisningen av K29 ska innehålla raden `<n> files fully covered.` eller en tabellrad per fil i urvalet, där antalet filer är lika med antalet `--coverage.include`; `Unknown%` eller `0/0` i utdatan betyder ej klart oavsett exitkod.

### 2026-11-22 — logotyp (P4, 1.8): taglinen i Logo.tsx skiljer sig från logotypkällan utan beslut
**Vad gick fel:** Den inbäddade JPEG:en i `docs/brand/logo-source.pdf` har taglinen "Bokning för föreningar och fastigheter", men ARKITEKTUR 4.5, `Logo.tsx` och `Logo.test.tsx` använder "Bokningssystem för fastigheter och föreningar", och ingen D- eller A-post motiverar skillnaden, fast byggarens mutation L16 i `.scratch/mutate.mjs` använder källans text.
**Varför:** Ordmärke och tagline undantogs från jämförelsen mot JPEG:en (4.5, "jämförs inte geometriskt"), så ingen läste texten i källbilden, och byggaren lämnade inte tillbaka skillnaden till arkitekten.
**Regel framåt:** Varje text som syns i en källbild (ordmärke, tagline, etiketter) skrivs av ordagrant ur bilden och jämförs tecken för tecken med specens text innan koden skrivs; skiljer de sig lämnas det till arkitekten och avgörs med en D-post innan något test skrivs för texten.

### 2026-11-23 — test (P4, 1.8 tredje varvet): mutationerna C5, C6 och C9–C15 körde en annan mutant än specen (återfall av posten om att C5–C7 aldrig kördes)
**Vad gick fel:** I `.scratch/mutate.mjs` står ersättningarna som vanliga strängar (`'/#[0-9a-f]{6}\b/gi'`), där `\b` blir tecknet U+0008 (backsteg) i stället för `\b` (`node -e` gav längden 17, inte 18), så de nio mutanterna hittade ingen hex alls och gav alla samma `7 failed | 127 passed`; loggen `mutationer-20261123T112113.log` redovisar ändå `KÖRDA: 42 AV 42`. Granskarens körning med rätt ersättning i en kopia gav EXIT=1 för alla nio, med fallet som specen anger bland de fallerade (C9 `#abc`, C10 `#1b2a41cc`, C11 `#123456789`, C13 `className="fill-primary-900"`, C14 `#1b2a41`, C15 `#abc`).
**Varför:** Skriptet kontrollerar bara att ankaret ger rätt antal träffar, inte att den muterade filen innehåller ersättningen som specen anger, och en ersättning med `\` i en vanlig JS-sträng tolkas som escape. Det var samma escapefel som fick C5 att avbrytas i första varvet.
**Regel framåt:** Ankare och ersättningar som innehåller `\` skrivs med `String.raw` i mutationsskript. Före varje körning skriver skriptet `<id> ERSÄTTNING: <JSON.stringify(to)>` i loggen och avbryter posten som `EJ KÖRD` om ersättningen innehåller ett styrtecken (`/[\u0000-\u0008\u000b-\u001f]/`). Ger flera mutanter av olika delar exakt samma testräkning, öppnas loggen och de fallerade testnamnen jämförs med fallet som specen säger ska fälla mutanten, innan loggen räknas som bevis.

### 2026-11-23 — plan (P4, 1.8 tredje varvet): plan 1.8 säger att villkoren är "desamma" som i avsnitt 11 men ger ett annat krav på HEAD (återfall av posten om att planen och ARKITEKTUR.md säger olika)
**Vad gick fel:** Plan 1.8 (8) kräver att varje logg "är körd efter 1.8:s sista kodcommit", medan avsnitt 11 rad 1.8 (8) och 5.1 ("`HEAD` ska vara 1.8:s sista kodcommit") kräver att `HEAD` är kodcommiten. Loggarna i `.scratch/logo/r3/` har `HEAD: 3c940ab…` och inte ac4a9c4, så de uppfyller planen men inte avsnitt 11. Samtidigt säger 5.1 i samma avsnitt "Allt körs … efter 1.8:s sista kodcommit".
**Varför:** Kravet skrevs med två olika ord ("efter" och "ska vara") i två meningar i 5.1, och planens rad skrevs av efter den ena. Ingen prövade kravet mot att docs committas mellan kodcommiten och körningen.
**Regel framåt:** Ett krav på vilken commit en logg är körd mot skrivs på exakt ett ställe i ARKITEKTUR.md, som ett kommando med exitkod (t.ex. "`HEAD` är kodcommiten `<k>`, eller `git diff --quiet <k> HEAD -- web docs/brand .gitattributes` ger EXIT=0"). Planen hänvisar till det stället i stället för att skriva om kravet med egna ord.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test.

### 2026-11-23 — process (P4, 1.8 tredje varvet): 1.8 lämnades till granskning innan utfallen fördes in i 4.5 och avsnitt 12 (återfall av posterna om 1.4 och 1.8 från 2026-11-22)
**Vad gick fel:** 5.1 ("Redovisning") säger att arkitekten för in måttabellen, skalan, form- och färgjämförelsen och SHA256 i 4.5 och resten i avsnitt 12 "innan 1.8 lämnas till granskaren". Ändå lämnades 1.8 till granskning 2026-11-23 med avsnitt 12, rad "Logotypen, 1.8", och 4.5 ("Utfall i 1.8") som fortfarande beskriver e5237ad och JPEG:en. Formjämförelsen i text ("`<form>: stämmer`" per form) finns inte i någon fil i repot eller i `.scratch/logo/r3/`.
**Varför:** Koordinatorn lät granskningen gå före arkitektens införande för att spara ett varv, och ingen bevisrad för formjämförelsen krävdes som logg.
**Regel framåt:** Följ ordningen som specen anger: byggarens loggar, sedan arkitektens införande i ARKITEKTUR.md, sedan granskning. Vill koordinatorn byta ordning skrivs det först om i specen och i planen. Text som specen kallar "byggarens text" (som formjämförelsen) sparas som en fil i loggkatalogen med loggrubriken, så att granskaren kan läsa den.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (t.ex. ett skript som ger exit 1 om avsnitt 12 saknar en rad med uppgiftens sista kodcommit när uppgiften lämnas till granskning).

### 2026-11-23 — dokumentation (P4, 1.8 slutgranskning): avsnitt 12 tillskriver granskaren ett underkännande av fel logg
**Vad gick fel:** Avsnitt 12, raden "Logotypen, 1.8", räknar upp de ogiltiga mutationsloggarna "111152, 111418, 111748, 112113 och 113225" och fortsätter "Den sista av dem underkände granskaren, eftersom C5, C6 och C9-C15 körde fel mutant". Men granskaren underkände `mutationer-20261123T112113.log`. Loggen 113225 kördes efter rättningen (HEAD 3128995) och har giltiga räkningar för C5–C15, till exempel `C10 … 1 failed` och `C12 … 6 failed`.
**Varför:** Arkitekten lade till 113225 sist i en uppräkning som redan hade en hänvisning till "den sista", och läste inte om meningen mot loggarna efteråt.
**Regel framåt:** Hänvisa till en logg med dess fullständiga namn (`mutationer-20261123T112113.log`), aldrig med "den sista", "den förra" eller liknande. När en uppräkning av loggar ändras, öppnar du varje logg som meningen säger något om och kontrollerar påståendet mot loggens `HEAD` och räknerader.

### 2026-11-23 — dokumentation (P5, 1.9): utfallet för 1.9 lades till i den sammanslagna raden `K7-K11` i avsnitt 12 (återfall av posten om att avsnitt 12 har en rad för K14-K17)
**Vad gick fel:** Commit 2a043be lade till 1.9:s utfall för K8–K11 i tabellraden `| K7-K11 | webbkommandona | …` i stället för en rad per K-id (`grep -nE '^\| K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` gav träffarna `3353:| K7-K11` och `3366:| K24-K26`). Samma rad fick 1.8:s utfall i 3e6016f på samma sätt.
**Varför:** Arkitekten lade till text sist i den befintliga raden och körde inte grep-kontrollen som posten från 2026-11-22 föreskriver efter varje ändring i avsnitt 12.
**Regel framåt:** Den som för in utfall i avsnitt 12 kör först `grep -nE '^\| K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md`. Varje träff vars K-id uppgiften kör delas i en rad per K-id i samma commit, innan något utfall skrivs in. Klistra in sökningen med 0 träffar för uppgiftens K-id i redovisningen.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (t.ex. ett skript som ger exit 1 om en rad i avsnitt 12 börjar med `| K<n>-K<m> `).

### 2026-11-23 — arkitektur (P5, 1.9): avsnitt 6 kräver `ref` på komponenterna, men typerna i 6.1 och 6.2 avvisar `ref`
**Vad gick fel:** Avsnitt 6 säger att komponenterna har "`forwardRef` där ett DOM-element exponeras (React 19: `ref` som vanlig prop)". Men `ButtonProps` och `InputProps` utökar `ButtonHTMLAttributes` och `InputHTMLAttributes`, som saknar `ref`. Granskarens sond i en kopia, `<Input label="E" ref={r} />` och `<Button ref={b}>B</Button>`, gav vid körning `INPUT` och `BUTTON` i `ref.current`. `tsc -b` gav däremot `TS2322 … Property 'ref' does not exist on type 'IntrinsicAttributes & InputProps'` och samma fel för `ButtonProps`.
**Varför:** Kravet i inledningen till avsnitt 6 skrevs utan att gränssnitten i 6.1 och 6.2 prövades mot det. Byggaren följde gränssnitten ordagrant, och inget test använder `ref`.
**Regel framåt:** Ett krav i inledningen till avsnitt 6 som gäller alla komponenter (`ref`, `className` sist, export) prövas för varje komponent med ett test i komponentens testfil. Om komponenten exponerar ett DOM-element ska `ref` ingå i props-typen (t.ex. `React.ComponentProps<'input'>`), och testet kräver `ref.current` = elementet och ger EXIT=0 i K10. Motsäger gränssnittet kravet lämnas det till arkitekten innan koden skrivs.

### 2026-11-23 — test (P5, 1.9): grannvärdet `''` prövas inte för `idProp ?? generatedId` och `to !== undefined`
**Vad gick fel:** `<Input label="E-post" id="" hint="Hjälp" />` gav `id=""`, `for=""` och `aria-describedby="-hint"`, så att `queryByLabelText('E-post')` inte hittade fältet. I en kopia överlevde mutationerna `idProp ?? generatedId` -> `idProp || generatedId` och `if (to !== undefined) {` -> `if (to) {` med `Tests  173 passed (173)` och EXIT=0. `ButtonLink to=""` under `/integritet` gav `href="/"`.
**Varför:** D78 tillämpade grannvärdesregeln på `hint` och `error` men inte på `id` och `to`. Specen säger inte vad `''` ska ge, och "Mutationerna i 1.9" har bara en mutation per villkor, inte en mutation för operatorn som skiljer `undefined` från `''`.
**Regel framåt:** Varje `??`, `!== undefined` och `=== null` i ett paket får en rad i specen som säger vad `''` (och för tal `0`) ska ge, ett testfall med det värdet, och mutationen `??` -> `||` (respektive `!== undefined` -> sanningsvärdet). Avgör specen inte värdet lämnas det till arkitekten innan testet skrivs.

### 2026-11-23 — test (P5, 1.9): typexporterna i `ui/index.ts` prövas inte, och listan följer inte regel 7
**Vad gick fel:** Regel 7 i 5.1 ("varje exportrad som uppgiften lägger till i `ui/index.ts`: tas bort") ger sex mutationer för 1.9, men "Mutationerna i 1.9" har bara U31 (`Input`). I en kopia gav borttagning av var och en av `export type { InputProps } …`, `export type { ButtonLinkProps, ButtonProps } …` och `export type { ButtonSize, ButtonVariant } …` EXIT=0 i både `npx vitest run` (173 passed), `npx tsc -b` och `npx eslint . --max-warnings 0`.
**Varför:** Listan skrevs för hand och stämdes bara av mot villkoren i diffen (`VILLKOR`-raderna), inte mot regel 2–7. `index.test.ts` jämför bara körtidsnycklar, och typer finns inte vid körning.
**Regel framåt:** Mutationsskriptet skriver för varje regel i 5.1 en avstämningsrad (`REGEL <n> <fil>: <post> -> <id>`), också för exportrader, standardvärden och klasser, inte bara för villkor. Varje `export type` i en barrel-fil prövas av en testfil som importerar typen från barrel-filen och använder den i ett typuttryck som K10 typkontrollerar (t.ex. `const p: InputProps = { label: 'E' };`). Borttagning av raden ska då ge EXIT≠0 i K10.

### 2026-11-23 — test (P5, 1.9): mutationsskriptet kontrollerar fel fall för U21
**Vad gick fel:** I `.scratch/1.9/mutate.mjs` har U21 (`Boolean(hint)` -> `hint !== undefined`) det förväntade fallet `'error=""'`, men "Fångas av" i 5.1 är `hint=""`. Loggen visar `U21 … FALL "error=""": ja`. Det stämmer bara därför att testnamnet `hint="" och error="" ger samma resultat som när de saknas` innehåller båda strängarna.
**Varför:** Raden kopierades från U20 och ändrades inte, och skriptet läser inte kolumnen "Fångas av" ur specen.
**Regel framåt:** Det förväntade fallet per mutation i skriptet skrivs av ordagrant ur kolumnen "Fångas av", och skriptet kontrollerar före körningen att varje fallsträng finns i `ARKITEKTUR.md` på mutationens rad. Saknas den skrivs `<id> EJ KÖRD (fall)`.

### 2026-11-23 — test (P5, 1.9 omgranskning): högra ledet i `idProp || generatedId` prövas inte, och avstämningen döljer det
**Vad gick fel:** I en kopia av aefaccb gav mutationen `const id = idProp || generatedId;` -> `const id = idProp || 'x';` `Tests  183 passed (183)` och EXIT=0. Två `Input` utan `id` på samma sida skulle då få samma `id`, och etiketterna och `aria-describedby` skulle peka på fel fält. Ändå skriver `mutationer-20261123T172316.log` raden `REGEL 1 … const id = idProp || generatedId; -> U17` och `REGEL UTAN ID: 0`, fast U17 bara muterar det vänstra ledet.
**Varför:** Detektorn i `.scratch/1.9/mutate.mjs` knyter en regel 1-träff (post `null`) till ett id så snart radens text innehåller en post i `REGLER` (`t.includes(p)`). En rad räknas därför som täckt av en enda mutation, oavsett hur många led den har. Testet `får ett eget id utan id i props` kräver bara ett id som inte är tomt, inte ett unikt.
**Regel framåt:** För regel 1 skriver detektorn en träff per led (per operand till `&&`, `||` och `??` och per gren i `?:`), med ledets text som post. Varje post kräver ett eget id eller ett undantag i tabellen. Ett genererat id (`useId()`) prövas med två instanser utan `id` i samma rendering, och testet kräver att deras `id` skiljer sig åt.

### 2026-11-23 — plan (P5, 1.9 omgranskning): plan 1.9 pekar på ett ankare som inte finns i avsnitt 11
**Vad gick fel:** Plan rad 1.9 hänvisar till "avsnitt 11 rad 1.9 ("Tredje varvet")". Men `grep "^| 1.9 " docs/ARKITEKTUR.md | grep -c "Tredje varvet"` ger 0, eftersom raden skriver "I tredje varvet" med litet t. Ankaret "Tredje varvet" med stort T finns bara i avsnitt 12 ("Gällande bevis, tredje varvet" har också litet t).
**Varför:** Hänvisningen skrevs som ett citerat ankare utan att någon sökte på det skiftlägeskänsligt i målraden.
**Regel framåt:** Ett citerat ankare i `docs/plan.md` eller `docs/ARKITEKTUR.md` söks med `grep -c "<ankaret>"` (skiftlägeskänsligt) i målstället innan det committas, och sökningen ska ge exakt 1. Annars skrivs ankaret om ordagrant efter målets text.

### 2026-11-23 — web (P5, 1.10, nästa uppgift): Tailwind läser testfilerna och lägger klasser som bara finns i tester i produktions-CSS:en
**Vad gick fel:** Efter K10 på cb73c11 innehåller `web/dist/assets/*.css` regeln `.animate-pulse{animation:var(--animate-pulse)}` utan prefixet `motion-safe:`, och dessutom `.h-24{…}`. Båda kommer från strängar i `Skeleton.test.tsx` (`not.toContain('animate-pulse')` och `className="h-24"`). Ingen fil i `src/` utom testerna innehåller dem (`grep -rn "animate-pulse\|h-24" web/src | grep -v test` gav bara `motion-safe:animate-pulse` i `Skeleton.tsx`). Inget element får klassen, så sidan rör sig inte vid `reduce`. Felet gör att en kontroll av den byggda CSS:en, till exempel "inget fristående `animate-pulse`", ger falskt utslag.
**Varför:** Tailwind 4 hittar källor automatiskt i alla filer som inte är ignorerade, också `*.test.tsx`, och `web/src/index.css` (eller motsvarande) har ingen `@source not` för testfiler.
**Regel framåt:** Lägg `@source not "./**/*.test.ts";` och `@source not "./**/*.test.tsx";` (sökvägarna relativt CSS-filen) i Tailwinds CSS-ingång, och lägg en kontroll i beviset efter K10: `grep -oE '(^|\})\.animate-pulse\{' dist/assets/*.css` ska ge EXIT=1. Den ändringen går till arkitekten innan den görs.

### 2026-11-23 — test (P5, 1.10, nästa uppgift): klasserna i EmptyState prövas inte alls
**Vad gick fel:** I en kopia av cb73c11 överlevde tre mutanter med `Tests  80 passed (80)` och EXIT=0 (`npx vitest run src/components/ui`):
- rubrikens `text-primary-900` borttagen (T1 prövas inte);
- beskrivningens `text-neutral-600` borttagen (T3 prövas inte);
- omslagets `"flex flex-col items-center gap-4 py-16 text-center"` -> `"flex flex-col"`.
**Varför:** 6.6 och D84 undantar klasser i JSX från regel 3 ("prövas inte per sträng"), och testlistan i 6.6 kräver ingen klasslista. Därför jämför inget test EmptyStates klasser med en literal, fast 6.6 skriver dem ordagrant och anger kontrastparen T1 och T3.
**Regel framåt:** Varje element vars klasser specen skriver ordagrant får ett test som jämför elementets klasslista som mängd med en literal i testfilen, också när klasserna står direkt i JSX. Regel 3 i 5.1 ändras så att en klasssträng direkt i JSX räknas som en post på samma sätt som en konstant.

### 2026-11-23 — web (P5, 1.11, blockerande): `durationMs` över 2147483647 stänger notisen direkt
**Vad gick fel:** `show({ title: 'Lång', durationMs: 3_000_000_000 })` i 7d242c3 klarar kontrollen (`Number.isInteger` och `>= 0`), men med riktiga timers var notisen borta efter 50 ms. Node skrev `TimeoutOverflowWarning: 3000000000 does not fit into a 32-bit signed integer.`, och webbläsare kör också `setTimeout` direkt när fördröjningen är större än 2147483647. En anropare som skickar `Number.MAX_SAFE_INTEGER` för att mena "i praktiken aldrig" får alltså motsatsen.
**Varför:** Felreglerna i 6.7 räknar upp `-1`, `1.5`, `NaN` och `Infinity`, men ingen övre gräns. Gränsvärdet för `setTimeout` (2^31 − 1 ms) prövades aldrig, och testerna kör bara falska timers.
**Regel framåt:** Varje tal som går till `setTimeout` eller `setInterval` har en övre gräns i specen och i koden, 2147483647 eller lägre, och värdet över gränsen kastar med ett eget meddelande i feltabellen. Testerna prövar gränsen och gränsen + 1, och det kontrolleras med riktiga timers.

### 2026-11-23 — process (P5, 1.11, nästa uppgift): kontrollen `css-testklasser` gäller bara `.animate-pulse`
**Vad gick fel:** Utan `@source not` gav bygget av 7d242c3 fyra selektorer som bara finns i testfiler: `.animate-pulse`, `.container`, `.h-24` och `.mt-4`. Granskaren jämförde selektormängderna med och utan raderna, i en kopia. `css-testklasser` söker bara efter `.animate-pulse{` och hade inte upptäckt om `@source not` slutade gälla för de tre andra. Med raderna tas inget bort som produktionskoden använder: `grep -rnw` utanför testfilerna hittade bara `motion-safe:animate-pulse` i `Skeleton.tsx` och `--container-content` i `tokens.css`.
**Varför:** Kontrollen skrevs efter det enda symtom som var känt i 1.10.
**Regel framåt:** När något ändras i Tailwinds källor (`@source`) körs bygget med och utan ändringen. Differensen mellan selektormängderna skrivs i loggen, och varje selektor som försvinner ska ha 0 träffar med `grep -rnw` i `src/` utanför testfilerna.

### 2026-11-24 — test (P5, 1.5b, nästa uppgift): kraven på routerns lata gränser, `fallback` och `ButtonLink`-varianten prövas inte
**Vad gick fel:** I en kopia av 09585fd överlevde fem mutanter med `Tests  307 passed (307)` och EXIT=0 i `npx vitest run`: `NotFoundPage` importerad direkt i stället för med `lazy` (tsc EXIT=0), samma sak för `DemoPlaceholderPage` (tsc EXIT=0), `fallback={null}` -> `fallback={<p>Laddar</p>}` (tsc EXIT=0), `variant="primary"` -> `variant="secondary"` på `Till startsidan` i `MessagePage.tsx` (tsc EXIT=0) och en `<nav>` runt logotypens `Link` i `SiteHeader.tsx` (tsc EXIT=0). Att `<Suspense>` togs bort fälldes bara av att importen blev oanvänd (tsc EXIT=2), inte av något test. Koden följer 5.6, 5.7 och 7.9, och K10 gav egna chunkar för `NotFoundPage` och `DemoPlaceholderPage`, så det är en lucka i testerna och inte en bugg.
**Varför:** Mutationsregeln i 5.1 räknar villkor, klasssträngar och ARIA, men inte importform, JSX-props till delade komponenter (`variant`) eller element som specen förbjuder (`<nav>`), och "extra"-posterna R1–R29 skrevs bara för det testerna redan prövade.
**Regel framåt:** Varje rad i specen som säger hur något laddas (`lazy`, "direkt"), vilket värde en prop till en delad komponent har (`variant`, `fallback`) eller att ett element inte ska finnas (`ingen <nav>`) får en extra-post i mutationslistan och ett test som bara den klarar: för `lazy` ett test som kräver att sidan inte finns i DOM:en synkront efter `render` men hittas med `findByRole`, för `variant` en klasslista som literal, och för "ingen `<nav>`" `queryByRole('navigation')` som `null`.

### 2026-11-24 — verifiering (P5, 1.5b, nästa uppgift): `k29_filer` underkänner ett helt täckt urval med en enda fil
**Vad gick fel:** `npm run test:coverage -- --coverage.include=src/App.tsx` gav `No files with missing coverage.`, `1 file fully covered.`, `Statements   : 100% ( 1/1 )` och EXIT=0, men `k29_filer <logg> 1` gav EXIT=1, eftersom funktionen söker `1 files fully covered.` och Vitest 5.1.1 skriver `file` i singular (`fileNoun(e) { return e === 1 ? "file" : "files"; }` i `node_modules/@vitest/istanbul-lib-report/dist/reports/text/index.mjs`). Provet `k29-kontroll-prov` prövade bara N=7, N=5 och en tom mätning med N=1, så felet syntes inte. För 1.5b gav kontrollen rätt utfall: rätt urval gav EXIT=0, och en felstavad include (`SiteHedaer.tsx`, `useDocumentTitle.tsx`, `src/app.tsx`) gav `6 files fully covered.` och EXIT=1.
**Varför:** Mönstret skrevs efter utdatan från körningar med flera filer, och verktygets egen text för gränsvärdet N=1 lästes aldrig.
**Regel framåt:** En kontroll som läser ett verktygs utskrift med ett tal i prövas med talet 0, 1 och 2 innan den skrivs in i ARKITEKTUR.md. För `k29_filer`: byt mönstret till `"$2 files\? fully covered\."` (eller `file`/`files` efter N), och lägg till ett prov med en helt täckt körning med N=1 i `k29-kontroll-prov` som väntar EXIT=0. Den ändringen går till arkitekten innan den görs.

### 2026-11-24 — web (P5, 1.5b, nästa uppgift): dubbelklick på `Till startsidan` lägger två historikposter
**Vad gick fel:** I Chrome mot `vite preview` av 09585fd gav ett dubbelklick på `Till startsidan` från `/demo` `history.length` 2 -> 4, och efter Bakåt stod användaren kvar på `/`. Ett enkelklick gav 2 -> 3 och Bakåt till `/demo`.
**Varför:** Båda klicken når den gamla `Link` innan React Router har renderat den nya sidan, och var och en anropar `navigate('/')` med `push`. Specen 5.7 säger inget om upprepade klick på länkar som byter sida.
**Regel framåt:** Specen för varje länk eller knapp som byter sida anger vad ett dubbelklick ska ge (till exempel "en historikpost", med `replace` när målet är den sida man redan är på eller väg till), och det prövas med `user.dblClick` och en kontroll av `window.history.length`. Avgör specen inte det lämnas det till arkitekten innan testet skrivs.

### 2026-11-24 — process (P5, 1.12, nästa uppgift): 1.12 lämnades till granskning innan utfallen fördes in i avsnitt 12 (återfall av posten "1.8 lämnades till granskning innan utfallen fördes in", 2026-11-23)
**Vad gick fel:** När granskningen av 3ebdf6f startade (rent träd) saknade avsnitt 12 raden "Hero 1.12", K21 och K31 stod som `Okörd. Körs i 1.12`, och 5.1 sa fortfarande `Bara i 1.12 (D90). Loggarna nedan är skrivna okörda.`, fast 5.1 ("Redovisning") och villkor (7) på rad 1.12 kräver att arkitekten för in utfallen innan uppgiften lämnas till granskaren. Under granskningen ändrades `docs/ARKITEKTUR.md` i arbetskatalogen (519 rader in, 39 ut: raden "Hero 1.12" och spec för 1.13, D92), okommitterat. `web/` ändrades inte (`git diff --quiet HEAD -- web` gav EXIT=0), så kodgranskningen gäller.
**Varför:** Koordinatorn startade granskningen och arkitektens införande samtidigt, och arkitekten började specificera nästa uppgift innan granskarens besked fanns.
**Regel framåt:** Granskningen av en uppgift startas först när `git status --porcelain` är tom och `grep -n "<uppgiftens rad i avsnitt 12, t.ex. Hero 1.12>" docs/ARKITEKTUR.md` ger en träff i den committade filen. Ingen agent ändrar en spårad fil medan granskningen pågår; granskaren jämför `git status --porcelain -uall` och kontrollsummorna före och efter och skriver skillnaden i rapporten.

### 2026-11-24 — test (P5, 1.12, nästa uppgift): avstämningen slår ihop två lika regel 5-träffar till ett id (återfall av posten "högra ledet i `idProp || generatedId` prövas inte, och avstämningen döljer det", 2026-11-23)
**Vad gick fel:** `Hero.tsx` har två `aria-hidden="true"` (på `<video>` och på gradientens `<div>`), men `mutationer-20261124T120150.log` har bara raden `REGEL 5 src/features/landing/sections/Hero.tsx: aria-hidden="true" -> H37`. I `.scratch/1.12/mutate.mjs` knyts varje träff till alla poster med samma text (`p === post`), och `seen` deduplicerar på nyckeln `regel|fil|post`, så H39 skrivs aldrig i avstämningen. Ett tredje `aria-hidden="true"` utan mutation skulle också knytas till H37 och ge `REGEL UTAN ID: 0`. H39 kördes ändå som post och fälldes, så ingen bugg döljs i 1.12.
**Varför:** Detektorn räknar inte antalet träffar per text mot antalet poster med samma text; nyckeln i `seen` saknar träffens ordningsnummer.
**Regel framåt:** Detektorn numrerar träffar med samma regel, fil och text i ordning (`aria-hidden="true" #1`, `#2`), och varje post i `REGLER` anger vilket nummer den gäller. Skriptet skriver `REGEL UTAN ID` > 0 när antalet träffar för en text är större än antalet poster för den. Prova det före körningen med en kopia där ett extra attribut lagts till, och kräv `REGEL UTAN ID: 1`.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (ett prov av detektorn i varje mutationsskript: en kopia med en extra träff av en befintlig text ska ge `REGEL UTAN ID: 1`). Tidigare gånger: typexporterna i 1.9 och högra ledet i `idProp || generatedId` i 1.9.

### 2026-11-24 — web (P5, 1.12, blockerande): pausknappen fastnar på "Pausa bakgrundsvideon" efter byte poster -> video
**Vad gick fel:** I Chrome (Playwright, `channel: 'chrome'`, `vite preview` av 3ebdf6f) gav sekvensen video spelar -> `emulateMedia({ reducedMotion: 'reduce' })` -> mediet blockeras (`route.abort`) -> `reducedMotion: 'no-preference'` en ny `<video>` med `paused: true` men knappen `Pausa bakgrundsvideon`; två klick gav fortfarande `paused: true` och samma text, så användaren kan inte starta videon. Samma tillstånd uppstår när webbläsaren blockerar automatisk uppspelning av den nya videon. Koden följer 7.1 ordagrant, så felet ligger i specen.
**Varför:** `paused` i `Hero` överlever att `<video>` avmonteras i läge `poster`; `pause`-händelsen från den borttagna videon når inte React, och den nya videon får det gamla `false`. 7.1 lovar att knappen "följer videons faktiska tillstånd" men prövar bara en montering.
**Regel framåt:** Tillstånd i React som speglar ett DOM-elements tillstånd (`paused`, `open`) nollställs när elementet monteras på nytt (t.ex. `setPaused(true)` när `mode` blir `video`, eller tillståndet i en egen komponent som avmonteras med elementet). Det prövas med ett test som renderar video -> `fireEvent.play` -> `setMatches(true)` -> `setMatches(false)` utan ny `play` och kräver knappen `Spela upp bakgrundsvideon`. Ändringen går till arkitekten innan koden ändras.

### 2026-11-24 — test (P5, 1.12, nästa uppgift): inget test kräver att `<video>` aldrig monteras när reduce gäller från start
**Vad gick fel:** I en kopia av 3ebdf6f överlevde mutanten `useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches)` -> `useState(() => false)` plus `setReducedMotion(query.matches);` först i `useEffect`, med `Tests  370 passed (370)` och EXIT=0. Med mutanten monteras `<video autoPlay>` i första renderingen och börjar laddas, fast 7.1 ("Metoden", D90) kräver att matchMedia läses före första renderingen "så att `<video>` aldrig monteras när `reduce` gäller".
**Varför:** `useHeroMediaMode ger poster när reduce gäller från start` läser bara resultatet efter att effekterna körts, och mutationslistan har ingen post för var läsningen görs.
**Regel framåt:** När specen säger att något gäller "före första renderingen" eller "aldrig monteras": skriv ett test som registrerar varje rendering (t.ex. en spion på `HTMLMediaElement.prototype.load` eller en `renderHook` som samlar varje `result.current`) och kräver att inget mellanläge förekommer, och lägg en extra-post i mutationslistan som flyttar läsningen till `useEffect`.

### 2026-11-24 — web (P5, 1.12, nästa uppgift): postern förladdas på varje sida, också där heron saknas
**Vad gick fel:** Raden `<link rel="preload" as="image" href="/media/hero-poster.jpg" fetchpriority="high">` står i `index.html`, som alla routes delar. I Chrome mot `vite preview` av 3ebdf6f hämtade en direkt laddning av `/demo` `hero-poster.jpg` (181 439 byte) med hög prioritet, och konsolen skrev `The resource http://localhost:4391/media/hero-poster.jpg was preloaded using link preload but not used within a few seconds from the window's load event.` Samma sak gäller 404-sidan och `/integritet` (1.19).
**Varför:** 7.1 och D90 valde förladdning i `index.html` för startsidans LCP, men tog inte med att en SPA har en enda `index.html` för alla routes.
**Regel framåt:** En förladdning i `index.html` gäller varje route. Innan en sådan rad skrivs in i specen listar arkitekten routerna och avgör för var och en om resursen används där; används den inte på alla, skrivs ett beslut (förladdning bara för `/`, eller godtagen kostnad) med mätningen från en direkt laddning av en annan route.

### 2026-11-24 — web (P5, 1.12 andra varvet, blockerande): sidhuvudet flödar över vid 320 px bredd (WCAG 1.4.10)
**Vad gick fel:** I Chrome mot `vite preview` av 0595c9e gav `/` och `/finns-inte` vid 320×640 `document.documentElement.scrollWidth` 327, alltså 7 px vågrät rullning. Sidhuvudets `Logga in` (`L257 R327 W70`) står direkt mot logotypen (`16–257`), bryts över två rader och klipps i högerkanten. Vid 360 och 375 px flödade inget över (`scrollWidth` 360 respektive 375).
**Varför:** A17/D93 lade `LoginButton` bredvid logotypen (`h-12 w-auto`, 241 px bred) utan regel för smala skärmar, och responsivitetskraven i 9.1 mäter bara från 375 px, fast WCAG 1.4.10 kräver att innehållet flödar om vid 320 CSS-px (det motsvarar också 400 % zoom på 1280 px).
**Regel framåt:** Varje ändring av sidhuvudet eller heron mäts i Chrome vid 320 px bredd på varje route, med `document.documentElement.scrollWidth <= innerWidth` och `getBoundingClientRect().right <= innerWidth` för varje element i `<header>`. 320 läggs till som projekt i 9.1 (K12). Ändringen av sidhuvudets layout går till arkitekten innan koden ändras.

### 2026-11-24 — web (P5, 1.12 andra varvet, nästa uppgift): pausknappen flyttades före heronas knappar i tabbordningen utan att specen säger det
**Vad gick fel:** I första varvet var tabbordningen på `/` `Hoppa till innehållet`, logotypen, `Testa demon`, `Se hur det fungerar`, `Pausa bakgrundsvideon`. Efter 0595c9e är den `Hoppa till innehållet`, logotypen, `Logga in` (sidhuvudet), `Pausa bakgrundsvideon`, `Logga in` (heron), `Se hur det fungerar`, fast pausknappen syns nere till höger. Ordningen är begriplig och underkänner inte WCAG 2.4.3, men varken D93 eller 7.1 nämner bytet, och inget test prövar ordningen i heron.
**Varför:** Pausknappen flyttades in i `HeroVideo`, som renderas före innehållet. Flytten valdes för tillståndets skull, och ingen jämförde DOM-ordningen före och efter.
**Regel framåt:** När ett element flyttas till en annan komponent eller en annan plats i JSX: skriv tabbordningen för sidan före och efter i specen, och lägg ett test med `user.tab()` som kräver den ordning specen anger.

### 2026-11-24 — plan (P5, 1.12 tredje varvet, nästa uppgift): D96 och D97 saknas på planens rad 1.12 (återfall av posten "plan 1.8 och ARKITEKTUR avsnitt 11 rad 1.8 ger olika 'Klar när'", 2026-11-22)
**Vad gick fel:** D96 (H96, m = 94, ny start av preview i `bredd-320.mjs`) och D97 (H95:s fall i `Hero.test.tsx`, 240 s per mutation) gäller 1.12 och står på rad 1.12 i ARKITEKTUR avsnitt 11 (`KÖRDA: 94 AV 94`, D96 och D97), men `grep -c "D96\|D97" docs/plan.md` gav 0. Planens rad räknar bara upp D90, D91, D93 och D95, och "Klar när" listar D-id till och med D95.
**Varför:** Arkitekten committade D96 (1489648) och D97 (8a03bed) bara i `docs/ARKITEKTUR.md`. Planens rad skrevs senast i 7de3781, före de två besluten.
**Regel framåt:** Varje commit som lägger till ett D-beslut som gäller en uppgift ändrar också uppgiftens rad i `docs/plan.md` i samma commit, och `grep -n "<D-id>" docs/plan.md` ska ge minst en träff på uppgiftens rad innan uppgiften lämnas till granskning. Posten från 2026-11-22 är redan märkt ÅTERKOMMANDE, så skriptet som jämför D-id per uppgift mellan planen och avsnitt 11 ska byggas.

### 2026-11-25 — web (P5, 1.13, blockerande): en länk till `/#sa-fungerar-det` öppnar sidan högst upp
**Vad gick fel:** I Chrome (Playwright, `channel: 'chrome'`, `vite preview` av 861ea17) gav en ny flik med `/#sa-fungerar-det` `scrollY` 0, fast sidan kunde rullas 428 px och omslaget låg vid `top` 800. En statisk sida i samma körning med `#x` rullade till 2008. Klick på `Se hur det fungerar` (2026-11-25, `scrollY` 428) och omladdning (scroll-restoration, 428) fungerade.
**Varför:** Webbläsaren försöker rulla till fragmentet när HTML:en tolkas, men omslaget `<div id="sa-fungerar-det">` skapas först när React renderar. 6.9 och D92 tog bort omrullningen och antog att webbläsaren rullar till omslaget ("`minHeightClass` håller ankarets läge"), men det prövades inte med en sida som öppnas med ankare. Punkt (c) i 6.9 monterar sektionerna, men ingenting rullar dit.
**Regel framåt:** Varje funktion som ska ge ett beteende "när sidan öppnas med `#<id>`" prövas i Chrome med en ny flik på `/#<id>`, och kräver `getBoundingClientRect().top` för målet nära `scroll-margin-top` (eller `scrollY` lika med största möjliga rullning). I en SPA rullar appen själv till `location.hash` efter första renderingen (t.ex. `document.getElementById(hash)?.scrollIntoView()` en gång vid montering), och det prövas med ett test som stubbar `scrollIntoView`. Ändringen går till arkitekten innan koden ändras.

### 2026-11-25 — plan (P5, 1.13, nästa uppgift): D97 saknas på planens rad 1.13 (återfall av posten från 2026-11-24, P5, 1.12 tredje varvet, och från 2026-11-22)
**Vad gick fel:** Rad 1.13 i ARKITEKTUR avsnitt 11 räknar upp D92, D93, D95 och D97 (240 s per mutation). `grep "^| 1.13 " docs/plan.md | grep -c "D97"` gav 0, och planens rad har bara D83, D92, D93 och D95, fast commit 8e9b565 säger "D-id som avsnitt 11".
**Varför:** Raderna jämfördes för hand, och skriptet som posten från 2026-11-22 kräver (ÅTERKOMMANDE) har fortfarande inte byggts.
**Regel framåt:** Bygg skriptet innan nästa uppgift lämnas till granskning: för varje uppgift ska mängden D-id på raden i `docs/plan.md` vara lika med mängden på raden i avsnitt 11, annars exit 1. Skriptet körs i beviset för varje uppgift, med en egen logg.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test.

### 2026-11-25 — test (P5, 1.13, nästa uppgift): självtestet `PROBE=1` står i D98 men finns inte i beviset
**Vad gick fel:** D98 säger att `PROBE=1` "ska ge `REGEL UTAN ID: 1`", men ingen logg i `.scratch/1.13/` innehåller `PROV` eller `SAKNAR ID`. Granskaren körde provet: `node .scratch/1.13/mutate.mjs --regel` gav `REGEL UTAN ID: 0`, och `PROBE=1` gav `REGEL 5 src/components/icons/LoginIcon.tsx: aria-hidden="true" #2 -> SAKNAR ID` och `REGEL UTAN ID: 1`, båda med EXIT=0. Detektorn fungerar alltså, men utfallet var inte loggat.
**Varför:** D98 skrevs efter byggarens körning, och tabellen över loggar i 5.1 ("Beviset för UI-paketen") har ingen rad för provet.
**Regel framåt:** Ett självtest som specen kräver får en rad i tabellen över loggar (id `detektor-prov`, kommandot `PROBE=1 timeout 120 node .scratch/<U>/mutate.mjs --regel`, krav `REGEL UTAN ID: 1`) och körs med `logrun` i varje uppgift.

### 2026-11-25 — verifiering (P5, 1.13 andra varvet, nästa uppgift): `ankare` mäter i ett fönster där målet inte kan nå överkanten
**Vad gick fel:** `ankare-20261125T113045.log` mäter vid 1280×800 och ger `TOP 372 MARGIN 16 SCROLLY 428 MAX 428 ok` för `ny-flik` och `reduce`. Sidan kan alltså bara rullas till botten, och en mutant som rullar till sidans slut (`scrollTo(0, scrollHeight)`) i stället för till elementet hade gett samma rad. I granskarens körning mot `vite preview` av 36dc8cb gav 1280×400 `scrollY 524`, `MAX 568` och `top 16`, alltså exakt `scroll-mt-4`, både med och utan `reduce`. Vid 390×700 var `top` 60, eftersom sidan bara var 640 px rullbar när effekten kördes: reservytan är `min-h-[40rem]`, och sektionen blev högre först när den laddat.
**Varför:** Fönsterhöjden i skriptet kopierades från `bredd-320.mjs`, och ingen kontrollerade att målet kunde rullas till överkanten. Kravet "ok" godtar `SCROLLY = MAX`.
**Regel framåt:** En mätning av rullning till ett mål görs i ett fönster där `scrollHeight - innerHeight` är större än målets läge i dokumentet minus `scroll-margin-top`, och kravet är `top` lika med `scroll-margin-top` (±1 px), inte `SCROLLY = MAX`. Skriv fönstrets mått och båda talen i loggen.

### 2026-11-26 — web (P5, 1.14, blockerande): en lat chunk som inte går att hämta byter hela startsidan mot React Routers felsida (brott mot den generella regeln "Inget undantag når användaren rått")
**Vad gick fel:** I Chrome mot `vite preview` av affaa14 gav `page.route(/Premises-.*\.js/, r => r.abort())` på `/`, med eller utan `#lokalerna`, inom 2,5 s en sida med bara `Unexpected Application Error!`, `Failed to fetch dynamically imported module: http://localhost:4391/assets/Premises-BTT3utql.js` och `TypeError: …` på engelska. Heron, rubriken (0 `<h1>`) och sidhuvudet försvann (`#root` 354 tecken). Samma sak gav `HowItWorks-*.js`, alltså fanns felet redan i 1.13. Granskaren missade det i granskningarna av 1.13, eftersom ingen körning lät en chunk fallera. Samma risk finns för `NotFoundPage` (`lazy` i `App.tsx`, 1.5b). Felet uppstår också när en ny version publiceras och en öppen flik försöker hämta en gammal chunk som inte längre finns.
**Varför:** `LazySection` har bara `Suspense` och ingen felgräns, och routerns rutt har ingen `errorElement`. Ett avvisat `lazy()`-löfte bubblar då upp till React Routers standardfelsida. 6.9, 7.2 och 7.3 säger inget om vad en misslyckad laddning ska ge, och `ankare` och `bredd-320` prövar bara lyckade och fördröjda hämtningar.
**Regel framåt:** Varje `lazy()` har en felgräns i specen som säger vad användaren ser: för en sektion en svensk text i sektionens omslag, där `aria-busy` tas bort, och för en rutt ett `errorElement` med svensk text och utan stackspår. Det prövas med ett Vitest-test där importen avvisas, och i Chrome med `route.abort()` på chunken, och kräver att `<h1>` och övriga sektioner finns kvar. Ändringen går till arkitekten innan koden ändras.

### 2026-11-26 — web (P5, 1.14, nästa uppgift): en lat sektion som aldrig laddar lämnar observer och lyssnare kvar tills användaren rör sidan
**Vad gick fel:** Med `/#lokalerna` och en `Premises`-chunk som aldrig besvaras (`page.route(…, () => {})`) gav Chrome efter 3,5 s `aria-busy="true"` på ett omslag, 1 `MutationObserver` som inte kopplats bort och 4 fönsterlyssnare som inte tagits bort (`made 1, disc 0`, `add 4, rem 0`). Sidan hänger inte, och första `wheel`, `keydown`, `touchstart` eller `pointerdown` städar bort allt. Laddar sektionen till slut utan att användaren har rört sidan, rullar sidan dit långt senare.
**Varför:** `scrollToHashWhenLoaded` (D102) har ingen tidsgräns, och specen avgör inte hur länge den får vänta.
**Regel framåt:** Varje väntan i webbläsaren på något externt (en modul, en bild, ett attribut) har en namngiven tidsgräns i specen. När den har passerat städar koden bort observer och lyssnare utan att rulla, och det prövas med falska timers och i Chrome med en chunk som aldrig besvaras.

### 2026-11-29 — dokumentation (P5, 1.16, nästa uppgift): specen säger att `NotificationExample` "finns", men typen fanns inte i koden
**Vad gick fel:** 7.5 (D108) säger "`NotificationExample` finns i 3.1; `MobileAppContent` läggs till där", och facit för `content.ts` i 7.5 har bara `MobileAppContent` och `MOBILE_APP`. `git show 0d35070:web/src/features/landing/content.ts | grep -c NotificationExample` gav 0. Byggaren lade själv till typen ordagrant från 3.1 i 15cfc5b, utan att lämna tillbaka det. Resultatet stämmer med 3.1, så ingen bugg uppstod.
**Varför:** Arkitekten läste "finns i 3.1" som "finns i koden", eftersom 3.1 beskriver typer som läggs till i den uppgift som först använder dem (D92). Ingen sökte i den commit som var diffbas.
**Regel framåt:** När specen säger att en typ, konstant eller funktion "finns", körs `git show <diffbas>:<fil> | grep -c "<namn>"` innan raden skrivs, och sökningen klistras in. Ger den 0 tas definitionen med i uppgiftens facit-block. Byggaren som hittar en sådan lucka lämnar den till arkitekten, enligt den generella regeln "Byggaren fattar inga egna beslut", även när svaret står någon annanstans i specen.

### 2026-12-01 — dokumentation (P5, 1.18b, nästa uppgift): rad 1.18b säger fortfarande att `d-id` "kräver en ny körning", och två facit för `ÄNDRADE` (återfall av posterna "framtidsform kvar efter att körningen gjorts", 2026-11-22, och den generella regeln "exakt ett facit per fråga")
**Vad gick fel:** Efter 1a5d52b säger inledningen till rad 1.18b i avsnitt 11 att "`d-id` kördes före D116 och kräver en ny körning med D116 i planen", fast villkor (5) i samma rad och avsnitt 12 redovisar den nya körningen `d-id-20261130T224442.log`. Samtidigt säger både villkor (5) och avsnitt 12, "Borttagningen 1.18b", att "alla utom `finns`" har `ÄNDRADE: 0`, medan samma stycken redovisar `d-id-20261130T224442.log` med `ÄNDRADE: 2`.
**Varför:** Utfallet för den nya `d-id`-körningen lades till sist i villkor (5) och i avsnitt 12, men varken inledningen till raden eller meningen "alla utom `finns`" skrevs om, och ingen sökning efter åldrade markörer gjordes i samma ändring.
**Regel framåt:** När ett utfall förs in i avsnitt 11 eller 12, kör `grep -nE "kräver en ny körning|körs om|ska köras|alla utom" docs/ARKITEKTUR.md docs/plan.md` i samma commit. Skriv om varje träff som gäller uppgiften i dåtid med utfallet. En mening med "alla utom X" räknar upp varje undantag som samma stycke redovisar, och det kontrolleras med `grep -c "ÄNDRADE: [1-9]" <loggarna>`.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (ett skript som ger exit 1 om raden i avsnitt 11 eller 12 för uppgiften innehåller "kräver en ny körning", "körs om" eller "ska köras" när uppgiften lämnas till granskning). Tidigare gånger: "1.4 lämnades till granskning med 'Okörda' kvar" (2026-11-22), "framtidsform kvar efter att körningen gjorts" (2026-11-22) och "1.8 lämnades till granskning utan redovisning i avsnitt 12" (2026-11-22).

### 2026-12-01 — verifiering (P5, 1.18b, nästa uppgift): stderr-filen från D116 visar inte orsaken när Vitest ger EXIT=1 med `success: true`
**Vad gick fel:** D116 och 5.1 ("Vid `fel` skrivs orsaken") säger att orsaken syns i stderr om en körning av `instabil` ger `fel`. Men med bara `--reporter=json` skriver Vitest 5.1.1 inte ut ohanterade fel någonstans. Granskarens prov med en `setupFiles` som kastar (`throw new Error('PROV-UNHANDLED-1.18b')`) och `instabil.mjs`:s eget `spawnSync`-anrop gav EXIT=1, en stderr-fil på 0 byte, bara `JSON report written to …` på stdout och `success: true` i JSON-filen, alltså samma bild som `instabil/20261130T210135-1.json` (32 av 45 filer, `success: true`, EXIT=1). Pooltidsgränsen `[vitest-pool]: Timeout starting … runner.` (`WORKER_START_TIMEOUT = 9e4` i `node_modules/vitest/dist/chunks/index.ER9afepi.js`) går samma väg, via `state.catchError(err, "Unhandled Error")`. Med `--reporter=json --reporter=dot` skrev samma prov `Unhandled Errors` och `Error: PROV-UNHANDLED-1.18b` till stderr.
**Varför:** Ohanterade fel skrivs bara ut av rapportörer som ärver den vanliga rapportören, och JSON-rapportören gör inte det. D116 skrevs utan att felvägen prövades: raderna `STDERR` och `SAKNADE FILER` kördes aldrig, eftersom ingen körning gav `fel`.
**Regel framåt:** Ett skript som startar Vitest för att kunna visa orsaken till ett fel kör `--reporter=json --outputFile=<json> --reporter=dot` och sparar stderr. Innan specen skriver att orsaken "syns" eller "skrivs", körs skriptets felväg en gång medvetet trasig (en `setupFiles` i en kopia eller i en temporär katalog som kastar). Kravet är att loggen har raden `STDERR <i> BÖRJAR`, felets text och `STDERR <i> SLUTAR`, och provet klistras in. Ändringen av `instabil.mjs` går till arkitekten innan `instabil` körs nästa gång (1.18c).

### 2026-12-01 — verifiering (P5, 1.18b, nästa uppgift): `d-id` kan inte uppfylla kravet på samma `HEAD` och `ÄNDRADE: 0` när ett D-beslut kommer efter kodcommiten
**Vad gick fel:** Specen kräver samma `HEAD` (kodcommiten 3b63c27) och `ÄNDRADE: 0` för alla loggar efter commit (D113), men D116 kom efter kodcommiten. `d-id` läser `docs/plan.md` och `docs/ARKITEKTUR.md`, så `d-id-20261130T224442.log` kördes mot okommitterade docs (`ÄNDRADE: 2`, ` M docs/ARKITEKTUR.md`, ` M docs/plan.md`). Granskarens körning mot den committade `HEAD` 1a5d52b med `git status --porcelain` tom gav samma utfall (19 D-id på båda raderna, `BARA I PLAN: -`, `BARA I ARKITEKTUR: -`, EXIT=0).
**Varför:** Kravet på samma `HEAD` skrevs för loggar som prövar koden, och `d-id`, som prövar dokumenten, fick det också utan undantag.
**Regel framåt:** `d-id` undantas från kravet på samma `HEAD` på samma sätt som `finns`. Den körs sist, mot den docs-commit som lämnas till granskning, med `ÄNDRADE: 0`, och avsnitt 12 anger den commitens hash för loggen. En logg med `ÄNDRADE` > 0 räknas aldrig som bevis.

### 2026-12-01 — verifiering (P5, 1.18c, nästa uppgift): `kontrast.mjs` avbryter vid väntan på `<h1>` och knappen i stället för att skriva en rad med `fel` (återfall av posten "en lat sektion som aldrig laddar lämnar observer och lyssnare kvar", 2026-11-26)
**Vad gick fel:** I `.scratch/1.18c/kontrast.mjs` har `page.waitForSelector('h1')` (i `videoPage` och `posterPage`) och `page.getByRole('button', { name: PAUSE_NAME }).waitFor()` (i `posterPage`) ingen namngiven gräns och ingen `catch`. Playwrights inbyggda gräns gäller då, och granskarens prov i Chrome (`waitForSelector('h1')` på en sida utan rubrik) gav `TimeoutError page.waitForSelector: Timeout 30000ms exceeded.` efter 30011 ms. Felet fångas bara av den yttre `catch`, som skriver `INFRA: …` och ger EXIT=2. 5.1 ("`kontrast.mjs` (D119)") kräver att "En väntan som inte når fram inom sin gräns ger raden med `fel`, inte ett avbrott". D120 godtog `VIDEO_READY_TIMEOUT_MS` för `seeked` med skälet att "specen krävde en gräns för varje väntan", men tog inte med de här väntningarna. Loggen `kontrast-20261201T112750.log` påverkas inte, eftersom ingen väntan passerade sin gräns.
**Varför:** Specen räknade upp gränser bara för `readyState` och `Tab`, och varken arkitekten eller byggaren gick igenom varje `await` i skriptet och frågade vilken gräns som gäller och vad som skrivs när den passeras.
**Regel framåt:** När specen säger att en passerad väntan ger en rad med `fel`, listar specen varje väntan i skriptet (`goto`, `waitForSelector`, `waitFor`, `waitForFunction`, händelser) med en namngiven konstant och raden som skrivs. Varje sådan väntan i skriptet har `{ timeout: <KONSTANT> }` och en egen `.catch(() => …)` som skriver raden. Före överlämning körs `grep -nE "waitFor(Selector|Function)?\(|\.waitFor\(" <skript>`, och varje träff utan `timeout:` och `.catch` är ett fel.

### 2026-12-01 — process (P5, 1.18c, nästa uppgift): byggaren avgjorde två fall som specen inte avgjorde, och de godtogs i efterhand (återfall av den generella regeln "Byggaren fattar inga egna beslut" och av posten "specen säger att `NotificationExample` finns", 2026-11-29)
**Vad gick fel:** I 1.18c valde byggaren själv gränsen 30 s för väntan på `seeked` i `kontrast.mjs` och att köra `kontrast-prov` och `instabil-prov` i ett eget steg `prov` mellan `k11` och `instabil` i `run-logs.sh`, utan att lämna frågorna till arkitekten innan loggarna kördes; arkitekten godtog båda i efterhand i D120 (05f03cb).
**Varför:** Specen för `kontrast.mjs` angav ingen gräns för `seeked` och "Ordningen" i 5.1 angav ingen plats för proven, och byggaren prioriterade att få loggarna körda framför att stanna vid luckan.
**Regel framåt:** Byggaren skriver före första körningen en lista `LUCKOR:` med varje värde eller ordning som skriptet behöver men specen inte anger (sök i specen efter varje konstant och varje steg i skriptet), och lämnar listan till arkitekten. Ingen logg som räknas som bevis körs förrän listan är tom eller varje punkt har ett D-beslut. Är listan tom skrivs `LUCKOR: inga` i byggarens rapport.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (till exempel ett skript som jämför de namngivna konstanterna i `.scratch/<U>/*.mjs` med specens text och ger exit 1 för en konstant som specen inte nämner). Tidigare gånger: taglinen i `Logo.tsx` (2026-11-22) och `NotificationExample` (2026-11-29).

### 2026-12-01 — dokumentation (P5, 1.18c, nästa uppgift): D117–D120 infogades mitt i D116, så att D116:s sista underpunkter står under D120
**Vad gick fel:** I bae90d7 lades D117, D118 och D119 in efter underpunkten "Delvis ersatt av D117" i D116, och i 05f03cb lades D120 in på samma ställe efter D119. D116:s underpunkter `**Bortvalt:** att godta den gamla loggen för att körning 2–10 var gröna …`, `**Följd för planen:** D116 står på rad 1.18b …` och den andra `(påverkat av lärdom: …)` står därför nu sist i D120 (`docs/ARKITEKTUR.md`, sök "att godta den gamla loggen för att körning 2–10"). D120 ser ut att ha två `(påverkat av lärdom …)`-punkter och valde bort saker som gäller D116. I 1a5d52b stod de underpunkterna direkt under D116.
**Varför:** Arkitekten infogade de nya besluten efter den senaste ändrade raden i D116 (tillägget "Delvis ersatt av D117") i stället för efter beslutets sista underpunkt, och läste inte diffen för beslutsloggen efteråt.
**Regel framåt:** Ett nytt D-beslut läggs efter det föregående beslutets sista underpunkt, alltså direkt före nästa rad som börjar med `- D` eller sist i filen. Efter ändringen körs `git diff -U3 HEAD -- docs/ARKITEKTUR.md`, och de tillagda raderna med `- D<n>:` ska ha en sammanhangsrad före sig som hör till beslutet `D<n-1>`:s sista underpunkt och ingen oförändrad underpunkt (`  - **`) efter sig före nästa `- D`. Flytta tillbaka D116:s tre underpunkter till D116.

### 2026-12-01 — plan (P9, 2.0): filer utan exakt en skapande uppgift, och ändringar som ingen uppgift äger (återfall av posten "förkrav som skapas först i en senare uppgift", 2026-11-20)
**Vad gick fel:** I a2a249a har `AssociationAccess` och `GuestPeriod` (14.2, skapas i 2.1) ingen fil i 14.1; `BankIdModels.cs`, `BankIdException.cs` och `BankIdHintMessages.cs` står som "(3.2, 3.3)" och `TestLogSink.cs` som "(3.2, 3.4)" i 15.1, fast meddelandetabellen i `BankIdHintMessages` prövas först i 3.4 och rad 3.3 bara skapar `BankIdQrCode.cs`; `GrannboApiFactory.cs` måste få testnyckeln `HashKey` redan i 3.1 (`AuthConfigurationCheck` kräver den "alltid från 3.1" och körs under `WebApplicationFactory`, så alla API-tester faller annars), men 14.1 säger "ändras i 2.2, 2.7, 3.4" och 14.10 "från 3.2"; `Program.cs` får `catch (AuthConfigurationException …)` "från 3.1" enligt 14.8, men 14.1 räknar inte upp 3.1 bland uppgifterna som ändrar `Program.cs`; och ingen uppgift i Fas 3 äger ändringen av `docker-compose.yml` (de nya variablerna, `BankId:Enabled`, `Demo:LoginEnabled` och monteringen `./secrets/bankid`), som 15.10 kräver och K39, K40 och K43 förutsätter.
**Varför:** Ordningen byttes (A23, D134) och avsnitt 15 lades till, men ingen gick igenom körordningen fil för fil och frågade vilken uppgift som skapar eller ändrar varje fil.
**Regel framåt:** Efter varje ändring av körordningen eller av filistorna i 14.1/15.1: skriv en tabell `fil | skapas i | ändras i` med en rad per fil och per publik typ som inte har en egen fil, och kräv att (a) varje fil och varje publik typ har exakt en skapande uppgift, (b) varje ändring som något avsnitt nämner ("från 3.1", "Compose mappar") står i kolumnen "ändras i" och i uppgiftens kolumn "Skapar/ändrar" i avsnitt 11, och (c) ingen uppgift använder en fil före sin skapande uppgift i körordningen. Klistra in tabellen i redovisningen.

### 2026-12-01 — arkitektur (P9, 2.0): tre svar på när JWT-nyckeln och JWT-inställningarna kommer (återfall av den generella regeln "exakt ett facit per fråga" och posten "två facit för samma sak", 2026-11-20)
**Vad gick fel:** 15.10:s tabell säger att `Grannbo:Jwt:SigningKey` krävs "alltid från 3.5", inledningen till 15.10 säger att `AuthConfigurationCheck` utökas "i 3.4 med JWT", avsnitt 3.3 säger att `GRANNBO_JWT_SIGNING_KEY` läggs till i 3.4, rad 3.4 i avsnitt 11 innehåller "JWT-raderna i 15.10" och 3.4 bygger `JwtIssuer`, som behöver nyckeln och `AccessTokenLifetime`; men 14.1 säger att `appsettings.json` ändras i 3.5 och inte i 3.4, och 15.10 säger att `.env.example` får variablerna i "3.1–3.5".
**Varför:** Arkitekten delade sessionen mellan 3.4 (utfärda) och 3.5 (kontrollera) och skrev om raderna i 15.7 och avsnitt 11, men sökte inte upp nyckelns och inställningarnas namn i resten av filen.
**Regel framåt:** När en uppgift delas eller ett ansvar flyttas mellan uppgifter: kör `grep -nE "SigningKey|Jwt:|<inställningens namn>" docs/ARKITEKTUR.md docs/plan.md` och skriv om varje träff så att alla anger samma uppgift. Uppgiften som först läser en inställning är den som lägger till den i `appsettings.json`, `.env.example`, `AuthConfigurationCheck` och testfabriken.

### 2026-12-01 — arkitektur (P9, 2.0): hänvisningar till avsnittet "15.0", som inte finns (återfall av posten "plan 1.9 pekar på ett ankare som inte finns", 2026-11-23)
**Vad gick fel:** Rad 3.2 i avsnitt 11, 15.6 (två gånger) och 15.15 hänvisar till AVVIKELSER-listan i "15.0", men `grep -nE "^#+ .*15\.0" docs/ARKITEKTUR.md` ger 0 träffar; listan beskrivs i inledningen till avsnitt 15 ("Okontrollerade fakta om BankID").
**Varför:** Inledningen till avsnitt 15 fick ett nummer i hänvisningarna men ingen rubrik i filen, och ingen sökte efter hänvisningens mål.
**Regel framåt:** Varje hänvisning till ett avsnittsnummer eller citerat ankare söks med `grep -c` i målet före commit och ska ge exakt 1. En inledning utan rubrik hänvisas till med sitt fetstilta ankare (t.ex. "avsnitt 15, 'Okontrollerade fakta om BankID'"), aldrig med ett nummer som inte står i en rubrik.

### 2026-12-01 — arkitektur (P9, 2.0): två kontrollkommandon i avsnitt 11 kan inte ge det utfall de kräver (återfall av den generella regeln "Ett kommando får skrivas in … först när det har körts")
**Vad gick fel:** Rad 2.3 (4) skriver sökningen som `grep -rnE "DateTime(Offset)?\.(Now\|UtcNow)\|TimeZoneInfo\.Local\|GetLocalNow\|CurrentCulture" api/src`; körd ordagrant mot en fil med `DateTime.UtcNow` och `TimeZoneInfo.Local` gav den 0 träffar och EXIT=1 (i `grep -E` är `\|` ett bokstavligt `|`), och raden saknar noten "`\|` i tabellen är `|` i kommandot" som K39 har. Rad 2.7 (4) kräver att `grep -rnE "[0-9]{12}" api/src/Grannbo.Infrastructure/Seed` ger 0 träffar, men 14.11 föreskriver id som `d0000000-0000-4000-8001-000000001001`, och `printf 'd0000000-0000-4000-8001-000000001001\n' | grep -cE "[0-9]{12}"` gav 1, så villkoret kan aldrig uppfyllas.
**Varför:** Kommandona skrevs in okörda (arkitekten har inget skal, D2), och ingen prövade dem mot en fil som ska ge träff, eller mot det id-format som samma avsnitt föreskriver.
**Regel framåt:** Ett kontrollkommando i avsnitt 11, 14 eller 15 körs före commit två gånger: mot en fil som ska ge träff (kräv EXIT=0) och mot en ren fil (kräv EXIT=1), och båda utfallen klistras in. Kommandon i tabellceller skrivs utan `\|` (använd `grep -e <a> -e <b>` eller ett kodblock utanför tabellen), och ett mönster mot förbjudna värden prövas mot varje literal som specen själv föreskriver i samma katalog.

### 2026-12-01 — arkitektur (P9, 2.0): dubbelklick på inloggningsknapparna avgörs inte (återfall av posten "dubbelklick på `Till startsidan` lägger två historikposter", 2026-11-24)
**Vad gick fel:** 15.13 säger inte vad ett dubbelklick på `BankID på den här enheten`, `BankID på en annan enhet`, `Testa som boende` eller `Testa som styrelse` ska ge. Enligt specen startar ett dubbelklick två BankID-order (två `POST /api/auth/bankid/start`, två rader i `BankIdLogins`, två kakor `grannbo_bankid` där den andra ersätter den första) respektive två demosessioner och två sidbyten.
**Varför:** Webbdelen av Fas 3 skrevs efter API:t, och regeln från 2026-11-24 tillämpades inte på knappar som startar ett flöde.
**Regel framåt:** Varje knapp i specen som anropar API:t eller byter sida har en mening om dubbelklick (t.ex. "knappen är `disabled` från klick till svar; ett andra klick gör inget anrop"), och ett test med `user.dblClick` som räknar anropen till den falska `fetch` och kräver 1.

### 2026-12-01 — arkitektur (P9, 2.0): webbens moduler i 3.7 saknar gränssnitt, texter och feltabell (återfall av posten "krav som inte kan uppfyllas som de står", 2026-11-20, om TS-gränssnitt, och den generella regeln "Varje modul som kastar eller returnerar fel har en tabell")
**Vad gick fel:** 15.1 skapar `authTexts.ts`, `LoginPage`, `BankIdQr`, `SignedInPage`, `authSession.ts` och `lib/api.ts`, men 15.13 har inget TS-gränssnitt för någon av dem, ingen text i `authTexts.ts` och ingen tabell över vad användaren ser när `fetch` misslyckas (avbruten anslutning), när `status` ger 404, 503 eller 500 under pollingen, eller när `refresh` ger 401.
**Varför:** Avsnitt 15 skrevs med API:t i fokus, och webben fick en punktlista i stället för samma form som avsnitt 6 och 7.
**Regel framåt:** Varje webbmodul i en uppgift har i ARKITEKTUR.md ett TS-gränssnitt, varje svensk text ordagrant och en tabell `villkor | vad användaren ser | text` som täcker nätverksfel och varje statuskod som endpointen kan ge. Saknas något lämnar byggaren tillbaka uppgiften innan testerna skrivs.

### 2026-12-01 — plan (P9, 2.0): planen säger inte vad som händer med paketordningen medan K42 väntar på användaren (återfall av posten "blockering som strider mot ett beslut och inte är ställd som fråga", 2026-11-20)
**Vad gick fel:** F25 säger att "allt annat i Fas 2 och Fas 3 kan byggas utan" användarens certifikat, men rad 3.2 (6) säger att 3.2 inte är klar förrän K42 har gett `Passed: 1`, P12 innehåller 3.1–3.3, och planen kräver granskarens godkännande av ett paket innan nästa startar. Därmed blockeras P13–P18 av användarens handling, och planen ("Vi frågar användaren när 3.1 respektive 3.6 är godkänd") säger inte om 3.3–3.7 får fortsätta under tiden.
**Varför:** Förutsättningen ställdes som F-fråga, men följden som regeln kräver ("planen anger vad som händer med paketordningen") skrevs inte, och F25 jämfördes inte med grindarna i planen.
**Regel framåt:** Varje F-fråga som kräver användarens handling har i `docs/plan.md` en mening "Tills <F> är besvarad: <vilka uppgifter som får fortsätta, och hur den väntande uppgiften märks>", och F-frågans "Blockerar" och planens grindar ska ge samma mängd blockerade uppgifter.

### 2026-12-01 — arkitektur (P9, 2.0): domänens API kan inte skapa de tillstånd som 2.1 kräver tester för
**Vad gick fel:** Rad 2.1 (3) kräver test av `AssociationAccess.CanBook` med "`Active` med och utan periodslut" och ett test per rad i feltabellen i 14.2, också `Invitation.EnsureUsable` med `UsedAtUtc` satt och `RevokedAtUtc` satt. Men 14.2 ger bara `Subscription.StartTrial` (status `Trial`) och `Invitation.Create` (båda tiderna `null`), och ingen publik metod sätter `Active`, `CurrentPeriodEndsAtUtc`, `UsedAtUtc` eller `RevokedAtUtc` ("specas med betalningen", "specas med F21"). Kravet krockar dessutom med den generella regeln "En gren som ingen indata når tas bort".
**Varför:** Tillståndsövergångarna sköts upp till F19 och F21, men testkraven och feltabellen skrevs för hela tillståndsmängden.
**Regel framåt:** För varje tillstånd som en feltabell eller ett testkrav nämner anges den publika metod som når tillståndet i samma uppgift. Finns ingen stryks raden och grenen ur uppgiften och flyttas till uppgiften som bygger övergången.

### 2026-12-01 — arkitektur (P9, 2.0): Compose med `BankId:Enabled = true` startar inte utan användarens certifikat, och `.env` får inga giltiga nycklar
**Vad gick fel:** 15.10 sätter `Grannbo:BankId:Enabled` till `true` i Compose och kräver då att certifikatfilerna finns, annars avslutas API:t med 1. Certifikaten kommer först med användarens handling (F25 (2)), så K15/K16, K39 och K40 (2.8) och K43 (3.6) kan inte köras före den, i strid med F25 ("allt annat … kan byggas utan"). Dessutom kräver 3.1 och 3.4/3.5 giltiga `GRANNBO_PERSONAL_NUMBER_HASH_KEY` och `GRANNBO_JWT_SIGNING_KEY` i `.env`, medan `.env.example` ska ha ogiltiga platshållare, och ingen uppgift eller fråga anger hur värdena skapas och vem som skriver in dem i `.env`.
**Varför:** Kontrollen vid start skrevs för en färdig miljö, och ingen prövade Compose-flödet i körordningen före användarens handling.
**Regel framåt:** Varje inställning som stoppar starten har ett värde i Compose som går att köra utan användarens handling (t.ex. `Grannbo__BankId__Enabled: ${GRANNBO_BANKID_ENABLED:-false}`). Specen anger kommandot som skapar varje hemlig nyckel (t.ex. `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`) och vem som skriver in den i `.env`, och varje K-id som kör Compose listar de `.env`-variabler det kräver.

### 2026-12-01 — arkitektur (P9, 2.0): K44 med autostart på mobilen kan inte göras mot `npm run dev` på datorn
**Vad gick fel:** K44 och F22 kräver att användaren loggar in "för både QR och autostart" mot Compose och `npm run dev`, och 15.2 anger autostartlänken "på mobil". Men specen anger inte `server.host` för Vite (standard `localhost`, som en telefon inte når), och kakorna `grannbo_bankid` och `grannbo_refresh` har `Secure`, som webbläsare inte sparar från en `http://`-adress som inte är `localhost`; `status` skulle då ge 404 på telefonen även om sidan nåddes.
**Varför:** Autostartflödet beskrevs för skarp drift (HTTPS och publik adress) men prövades inte mot den lokala miljö som K44 föreskriver.
**Regel framåt:** Varje manuellt prov (som K44) anger enhet, adress och protokoll för varje steg och kontrolleras mot kakornas attribut och dev-serverns bindning innan det skrivs in. Går ett steg inte att göra i den lokala miljön skrivs det som fråga till användaren eller flyttas till Fas 6, och F22 skrivs om i samma ändring.

### 2026-12-01 — arkitektur (P9, 2.0): mutationsbudgeten för 2.10 ryms inte i skriptets tidsgräns
**Vad gick fel:** 14.12 kräver att summan av postgränserna är mindre än 28800 s, med 900 s per post mot `Grannbo.Api.Tests`, och rad 2.10 (5) kräver att mutationerna av regel 6 (delindexet, uteslutningsvillkoret, `FOR UPDATE`, fångsten av 23505, fångsten av 23P01) körs tio gånger var: 5 × 10 × 900 s = 45000 s > 28800 s, före övriga mutationer i 2.10.
**Varför:** Kravet på tio körningar lades till från LARDOMAR utan att budgeten räknades om.
**Regel framåt:** Varje krav på antal körningar eller mutationer står tillsammans med uträkningen `antal × postgräns = summa` och jämförelsen med skriptets yttre gräns. Går det inte ihop anges en högre yttre gräns eller en lägre postgräns, med en körd mätning av en post.

### 2026-12-01 — arkitektur (P9, 2.0): refresh vid appstart och återkallad familj vid återanvändning loggar ut användaren när två anrop går samtidigt
**Vad gick fel:** 15.7 återkallar hela familjen när en återkallad refresh token används, och 15.13 gör `refresh` "vid start av appen". `web/src/main.tsx` renderar i `<StrictMode>`, som i `npm run dev` (K44) kör effekter två gånger, och två flikar som öppnas samtidigt gör samma sak; två samtidiga `refresh` med samma kaka gör att det andra räknas som stöld och användaren loggas ut. Specen anger varken att högst ett `refresh` får pågå per flik eller någon nådtid för den nyss roterade token.
**Varför:** Rotationen specades på servern och anropen i webben för sig, och ingen prövade två samtidiga anrop mot rotationsregeln.
**Regel framåt:** Varje endpoint som roterar eller förbrukar en token har i specen ett krav för två samtidiga anrop (t.ex. "`authSession` har högst ett `refresh` i taget och återanvänder dess löfte"), och ett test som gör två samtidiga `refresh` i samma rendering under `StrictMode` och kräver att sessionen finns kvar.

### 2026-12-01 — arkitektur (P9, 2.0): BankID-adressen ligger i `appsettings.json`, fast A23 kräver den ur `.env` och aldrig i git
**Vad gick fel:** A23 säger "certifikat, lösenord och adress ur konfiguration (.env / user-secrets), aldrig i git, exempelvärden i `.env.example`", men 15.10 lägger `Grannbo:BankId:BaseUrl` i `appsettings.json` (incheckad) utan variabel i `.env.example`, och ingen D-post motiverar avvikelsen.
**Varför:** Arkitekten delade inställningarna i hemliga och icke-hemliga och läste inte användarens lista i A23 ordagrant mot tabellen.
**Regel framåt:** Varje rad i en tabell över inställningar jämförs med det beslut som räknar upp dem. En avvikelse från ett användarbeslut skrivs som F-fråga till användaren innan tabellen committas, inte som ett eget val.

### 2026-12-01 — arkitektur (P9, 2.0): varifrån `endUserIp` kommer avgörs inte
**Vad gick fel:** `IBankIdClient.AuthAsync` och `BankIdLoginService.StartAsync` tar `IPAddress endUserIp`, men 15.6 och 15.9 säger inte varifrån endpointen tar adressen (`HttpContext.Connection.RemoteIpAddress`, ett huvud bakom Vite-proxyn eller en omvänd proxy), hur en IPv4-mappad IPv6-adress skickas till BankID, eller vad som händer när adressen är `null` (som under `WebApplicationFactory` om testet inte sätter den); `grep -n "RemoteIpAddress\|ForwardedHeaders" docs/ARKITEKTUR.md` gav 0 träffar.
**Varför:** Parametern togs från BankID:s kontrakt utan att vägen från HTTP-anropet till parametern specades.
**Regel framåt:** Varje parameter som en endpoint skickar vidare till en extern tjänst har i specen en källa, en normalisering och en rad i statustabellen för när källan saknas, och ett test som prövar `null` och en IPv4-mappad adress.

### 2026-12-01 — arkitektur (P9, 2.0, omgranskning): förprovet för K46 kräver "två träffar", men kommandot ger en (återfall av posten "två kontrollkommandon i avsnitt 11 kan inte ge det utfall de kräver", P9, 2.0, och "Compose-kommandon … utan att ha körts", 2026-11-22)
**Vad gick fel:** 14.12 och rad 2.3 (4) i avsnitt 11 kräver att K46 mot `Traff.cs` med raden `var t = DateTime.UtcNow; var z = TimeZoneInfo.Local;` ger "två träffar och EXIT=0", men körd ordagrant av granskaren 2026-12-01 gav `grep -rnE` en enda rad (`1:var t = DateTime.UtcNow; var z = TimeZoneInfo.Local;`) och EXIT=0, eftersom `grep` skriver rader och inte träffar; förprovet kan därför inte ge sitt utfall som det står.
**Varför:** Utfallet räknades fram i huvudet (två förbjudna anrop) i stället för att kommandot kördes mot förprovets fil; regeln från P9 om att köra före commit följdes inte för de nya förproven.
**Regel framåt:** Ett förväntat utfall för ett `grep`-kommando anges i rader (`N rader`), aldrig i "träffar", och förprovets fil har ett förbjudet mönster per rad. En arkitekt utan skal skriver vid förprovet "utfallet okört; byggaren klistrar in utdatan och lämnar tillbaka vid avvikelse" i stället för ett påstått antal.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (till exempel ett skript som plockar varje kodblock för `K<n>` med "Förprov" ur ARKITEKTUR.md, kör det mot förprovets filer och jämför antalet utdatarader och exitkoden med texten). Tidigare gånger: 2026-11-22 (P2b) och 2026-12-01 (P9, 2.0).

### 2026-12-01 — arkitektur (P9, 2.0, omgranskning): två svar på vem som skriver in JWT-nyckeln i `.env` (återfall av posten "tre svar på när JWT-nyckeln och JWT-inställningarna kommer", P9, 2.0)
**Vad gick fel:** I 283a230 säger 15.10, stycket "Nycklarna och vem som skriver in dem", att `GRANNBO_PERSONAL_NUMBER_HASH_KEY` och `GRANNBO_JWT_SIGNING_KEY` skrivs in i `.env` av "byggaren i 3.1 på den här datorn", medan samma avsnitt längre ned ("byggaren skriver in den i 3.4"), raden K45 i avsnitt 12 ("körs i 3.1 och 3.4"), planens rad 3.4 och planens "Frågor och vad som väntar" säger 3.4 för JWT-nyckeln.
**Varför:** Rättningen skrev om tabellraden, Compose-texten och planen, men sökningen som posten från P9 föreskriver gjordes inte på stycket som nämner båda nycklarna i samma mening.
**Regel framåt:** En mening som räknar upp flera inställningar får inte ange en gemensam uppgift om inställningarna införs i olika uppgifter; skriv en mening per inställning. Efter rättningen körs `grep -nE "SIGNING_KEY|HASH_KEY" docs/ARKITEKTUR.md docs/plan.md`, och varje träff som nämner en uppgift ska ange samma uppgift som 15.10:s tabell.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (ett skript som för varje inställning i 15.10:s tabell söker alla meningar med inställningens namn och ett uppgiftsnummer, och ger exit 1 när numren skiljer sig). Tidigare gånger: "två facit för samma sak" 2026-11-20, 2026-12-01 (P5, 1.18b) och 2026-12-01 (P9, 2.0).

### 2026-12-01 — plan/arkitektur (P9, 2.0, omgranskning): två filtabeller som båda används som facit, och ändrade filer som inte står under "Använder" (återfall av posten "filer utan exakt en skapande uppgift …", P9, 2.0)
**Vad gick fel:** D159 gör 14.15 till facit, men rad 3.1 i avsnitt 11 och planens rader 2.0 och 3.1 och "Förkrav i Fas 2 och Fas 3" pekar på tabellen "Filer som Fas 3 ändrar" i 15.1 (planen säger att tabellen står "i 14.1 och 15.1"), och den saknar ändringar som 14.15 har: `ProblemTexts.cs` (3.4, 3.6), `Directory.Packages.props` (3.4, 3.5), `GrannboDbContext` och `Configurations/*` (3.1, 3.4), `DatabaseInitializer` (3.1), `TestData` (3.4) och `App.tsx`, `LoginButton.tsx`, `vite.config.ts`, `package.json` (3.7). Ändrade filer står inte under "Använder" i avsnitt 11 som inledningen till avsnitt 11 kräver (3.4 saknar t.ex. `Program.cs`, `appsettings.json`, `GrannboApiFactory.cs`, `AuthConfigurationCheck` och `DependencyInjection`; 2.14 saknar `Program.cs`, `ProblemTexts.cs`, `appsettings.json`, `AuthEndpoints`, `BankIdLoginService`, `EfBankIdLoginStore` och `GrannboDbContext`). K41 i 15.12 och avsnitt 12 nämner inte `AddInvitationToBankIdLogins` (2.14), och 14.15 anger att `TestClock.cs` "används först i 2.2", fast den länkas in i `Grannbo.Api.Tests` först i 2.7 och rad 2.2 inte använder den.
**Varför:** 14.15 lades till som ny tabell utan att den gamla tabellen i 15.1 och hänvisningarna till den togs bort eller gjordes till utdrag, och punkt (b) i posten från P9 (ändringen ska stå i uppgiftens rad i avsnitt 11) tillämpades inte.
**Regel framåt:** Det finns exakt en tabell `fil | skapas i | ändras i`. Varje annan lista över filer i samma fas säger "utdrag ur 14.15" och får varken ha en rad som 14.15 saknar eller sakna en rad för sin fas. Efter ändringen körs `grep -nE "Filer som Fas 3 ändrar|14\.1 och 15\.1" docs/ARKITEKTUR.md docs/plan.md` och varje träff skrivs om till 14.15. För varje "Ändras i"-cell i 14.15 kontrolleras att filen står under "Använder" i den uppgiftens rad i avsnitt 11, och att varje K-id som skapar filen (K41) nämner uppgiften.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (ett skript som läser 14.15 och avsnitt 11 och ger exit 1 när en "Ändras i"-uppgift saknar filen under "Använder", eller när en annan filtabell har en rad som skiljer sig). Tidigare gånger: 2026-11-20 (P0) och 2026-12-01 (P9, 2.0).

### 2026-12-01 — arkitektur (P9, 2.0, omgranskning): webbens feltabell i 15.13 täcker inte alla statuskoder som endpoints i 15.9 ger (återfall av posten "webbens moduler i 3.7 saknar gränssnitt, texter och feltabell", P9, 2.0)
**Vad gick fel:** 15.13:s tabell har rader för nätverksfel, `status` 404, 503/409 och 500, men inte för 404 `DemoNotAvailableTitle` från `POST /api/auth/demo`, 404 `LoginNotFoundTitle` från `choose` och `cancel`, eller 400/413/415. De faller i raden "500 eller annan kod", vars text ("`InternalServerErrorTitle` från svaret, annars `authTexts.network`") gör att en avstängd demo visar "Det gick inte att nå Grannbo. Kontrollera anslutningen och försök igen." Knappen `Försök igen` har ingen angiven handling och står inte i listan över knappar med regel för dubbelklick.
**Varför:** Tabellen skrevs utifrån pollingen av `status` och jämfördes inte rad för rad med statuslistorna för de andra endpoints som webben anropar.
**Regel framåt:** För varje endpoint som en webbmodul anropar står varje statuskod ur endpointens lista i webbens feltabell, som egen rad eller i en rad som räknar upp koderna med namn, med texten ordagrant; en rad "annan kod" får bara täcka koder som ingen endpoint i specen ger. Varje knapp i `authTexts` har en angiven handling och står i listan för dubbelklick.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (ett skript som jämför statuskoderna i 15.9 för varje endpoint som webben anropar med raderna i 15.13 och ger exit 1 för en kod som saknas). Tidigare gånger: 2026-11-20 (P0) och 2026-12-01 (P9, 2.0).

### 2026-12-01 — arkitektur (P9, 2.0, omgranskning): inlösen av inbjudningskoden i 14.14 saknar gränssnitt och avgör inte flera fall
**Vad gick fel:** 14.14 säger att `IInvitationStore` "bara har metoder som tar föreningens id", men inlösen i `bankid/start` görs utan inloggning och måste slå upp kodens hash i alla föreningar. `IInvitationStore` har ingen signatur alls, och varken den ändrade `BankIdLoginService.StartAsync`, `LoginStart`-resultaten för 400/404/409, `BankIdLogin` och `IBankIdLoginStore` med `InvitationId` (står inte som ändrade i 2.14 i 14.15) eller metoden i `IUserDirectory` som skapar användaren är specade. Specen avgör inte om koden kontrolleras före eller efter `AuthAsync`, om 400 `Koden ska ha 12 tecken …` är en titel eller ett fältfel och vilken konstant den har, var texten `Du finns redan i föreningen. Logga in utan kod.` står, vad som händer när samma person löser in två olika koder till samma förening samtidigt (båda passerar steg 2, och den andra ger `23505` på `IX_Users_AssociationId_PersonalNumberHash`), vad `Grannbo:Invitations:CodeLifetime` ger när den saknas, är noll eller negativ, eller vilken tid `TestClock` står på i testet "en gästinbjudan som slutar 2026-12-12 går ut 2026-12-12T23:00:00Z" (stämmer bara om inbjudan skapas efter 2026-12-05T23:00Z).
**Varför:** Rad 2.14 och 14.14 lades till i samma rättning som skulle stänga P9-fynden; endpoints och domän specades, men inte ändringarna i 3.4:s klasser eller de samtidiga fallen.
**Regel framåt:** När en uppgift ändrar en klass som en tidigare uppgift skapat skrivs den nya signaturen ut i sin helhet i uppgiftens avsnitt, och klassen står i 14.15:s "Ändras i". Varje gränssnitt i en uppgifts filista har en signatur i specen, och varje påstående om gränssnittet ("bara metoder som tar föreningens id") prövas mot varje anropare, också de som inte är inloggade. Varje unikt index som en ny skrivväg kan träffa har en rad i statustabellen för två samtidiga anrop, och varje ny inställning har en rad i tabellen över inställningar med felet när den saknas.

### 2026-12-01 — plan (P9, 2.0, omgranskning): planens rad 2.14 säger att bara en boende kan bjuda in en gäst, 14.14 att också styrelsen kan
**Vad gick fel:** "Klar när" på planens rad 2.14 kräver ett test som visar att "bara en boende kan bjuda in en gäst", medan 14.14 och D158 säger att "en boende eller styrelseledamot" bjuder in en gäst till sin egen lägenhet och `POST /api/invitations` bara ger 403 till en gäst; `UserRole` skiljer `Resident` från `Board`, så planen och specen ger motsatta test för en styrelseledamot.
**Varför:** Planens rad skrevs efter A29:s ordalydelse ("en boende bjuder in en gäst") och jämfördes inte med rollerna i 14.14 när D158 utvidgade till styrelseledamöter.
**Regel framåt:** I planens "Klar när" skrivs roller med `UserRole`-namnen (`Resident`, `Board`, `Guest`) när en regel skiljer på dem, och varje sådan mening jämförs med endpointens statustabell före commit.

### 2026-12-01 — arkitektur (P9, 2.0, omgranskning): radlåset vid inlösen i 14.14 omfattas inte av någon mutationsregel
**Vad gick fel:** Inlösen i 14.14 vilar på `SELECT … FROM "Invitations" WHERE "Id" = @id FOR UPDATE`, men mutationsregel 6 i 14.12 gäller bara rader som "14.3 eller 14.7 kräver", och regel 1–5 tar inte bort en SQL-klausul; ingen mutation visar att testet med 20 omgångar samtidig inlösen fäller ett borttaget lås.
**Varför:** Regel 6 skrevs för bokningen i 2.10 och utvidgades inte när ett nytt lås lades till i 14.14.
**Regel framåt:** Varje lås, index eller villkor som ett avsnitt kräver för samtidighet listas i mutationsregel 6 med avsnittets nummer, och mutationen körs tio gånger med budgeten uträknad som i "Budget i 2.10".

### 2026-12-01 — arkitektur (P9, 2.0, omgranskning): K42 kan inte köras som det står, eftersom testet utanför Compose inte får inställningarna
**Vad gick fel:** K42 kör `dotnet test` på värden "med certifikatet och lösenordet i miljön enligt 15.10", men 15.10 ger bara Compose-variablerna (`BANKID_CLIENT_CERT_PATH` m.fl.), som API:t får först genom Compose-mappningen till `Grannbo__BankId__*`, och avsnitt 3.3 ger containerns sökvägar (`/run/secrets/bankid/…`), som inte finns på värden; ingenstans står hur `BankIdLiveTests` läser adress, sökvägar och lösenord, och rad 3.8 säger att "ingen kod skrivs".
**Varför:** K42 flyttades till 3.8 utan att vägen från `.env` till ett test som körs utanför containern specades.
**Regel framåt:** Varje K-id som körs utanför Compose anger ordagrant vilka miljövariabler (med .NET-namn, t.ex. `Grannbo__BankId__ClientCertificatePath`) och vilka sökvägar på värden det kräver, och uppgiften som skapar testet (här 3.2) har ett villkor att testet läser exakt de variablerna.

### 2026-12-01 — dokumentation (P9, 2.0, omgranskning): trasiga tabeller och inaktuella meningar efter rättningen
**Vad gick fel:** I 283a230 har tabellen i 15.10 två rubrikrader (den andra renderas som innehåll); sista raden i tabellen i avsnitt 3.3 (`GRANNBO_JWT_SIGNING_KEY`) har fått meningen "Varje variabel som någon kod eller Compose-filen läser …" som femte cell; F25 i `docs/decisions.md` har punkt (4) efter "**Blockerar:**" i stället för i listan över användarens handlingar; planens rad 3.8 säger "Rad 3.8 läggs till i avsnitt 11 av arkitekten" fast raden finns; planen säger "punkt 1–14 (D147–D157)" fast rättningen gäller punkt 1–16 och D147–D159; rad 2.11 i avsnitt 11 använder "testerna från 2.1–2.10" medan planens förkrav säger 2.1–2.10, 2.14 och 3.1–3.7; och 14.15 står före 14.14 i filen.
**Varför:** Rättningen gjordes som tillägg i flera filer utan att den renderade texten och de omgivande meningarna lästes efteråt.
**Regel framåt:** Efter varje ändring i en tabell körs `git diff -U2 -- docs`, och varje ändrad tabell ska ha exakt en rubrikrad och en avgränsarrad och en tom rad före och efter sig. Meningar som beskriver ett kommande steg ("läggs till av arkitekten") och intervall av D-id i planen söks upp med `grep -nE "läggs till i avsnitt 11|D147–D1" docs/plan.md` och skrivs om i samma commit som steget görs.

### 2026-12-01 — arkitektur (P9, 2.1): mutationsbudgeten för 2.1 är inte uträknad och ryms inte (återfall av posten "mutationsbudgeten för 2.10 ryms inte i skriptets tidsgräns", P9, 2.0)
**Vad gick fel:** 14.12 kräver att summan av postgränserna är mindre än 28800 s med `timeout 300` per post mot `Grannbo.UnitTests`, alltså högst 95 poster, men i d225910 ger de villkor som 14.2 och 14.4 själva namnger minst 104 poster för 2.1 (regel 4: 54 unika texter i feltabellen i 14.2 och 2 i 14.4; regel 2: 20 jämförelser med utskriven operator; regel 1: 28 operander till `&&`/`||`), och 104 × 300 s = 31 200 s > 28 800 s; ingen uträkning för 2.1 står i specen.
**Varför:** Budgeten räknades bara om för 2.10, där fyndet gjordes, och inte för uppgiften med flest feltexter.
**Regel framåt:** Varje uppgift som omfattas av "Beviset för Fas 2" har på sin rad i avsnitt 11 en rad `mutationer: minst <m> poster (regel 1: <a>, regel 2: <b>, regel 4: <c>) × <postgräns> s = <summa> s < <yttre gräns> s`, räknad ur specens egna villkor; går det inte ihop anges en högre yttre gräns eller en lägre postgräns, med en körd mätning av en post.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test (ett skript som räknar texterna i feltabellerna och villkoren med `&&`, `||`, `<`, `<=`, `>`, `>=`, `==`, `!=` per uppgift och ger exit 1 när antal × postgräns ≥ den yttre gränsen). Tidigare gånger: 2026-11-22 (P2b, omförsöken i K16 ryms inte i den yttre tidsgränsen) och 2026-12-01 (P9, 2.0, budgeten för 2.10).

### 2026-12-01 — arkitektur (P9, 2.1): testerna för `StockholmTime` faller inte när koden läser datorns tidszon (återfall av den generella regeln "testet ska falla om de tas bort även på en svensk maskin")
**Vad gick fel:** 14.4 säger att `TestClock` med `LocalTimeZone = TimeZoneInfo.Utc` gör att "kod som läser lokal tid ger fel värde även på en svensk dator", men `StockholmTime` tar ingen `TimeProvider`; körd på den här datorn (`TimeZoneInfo.Local.Id` = `W. Europe Standard Time`) gav `utc.ToLocalTime()` exakt `2026-12-07T07:00:00+01:00` och `2026-06-08T07:00:00+02:00`, och `TimeZoneInfo.Local` gav offset `01:00:00`/`02:00:00` för 2026-01-15/2026-07-15, så en implementation som läser datorns zon klarar alla testfall i 14.4; K46 körs först i 2.3 och träffar inte `ToLocalTime` (körd mot en fil med `var x = utc.ToLocalTime();`: EXIT=1).
**Varför:** Skyddet beskrevs för kod som läser klockan genom `TimeProvider` och prövades inte mot en statisk klass som inte gör det.
**Regel framåt:** Varje påstående "testet fångar X" i specen står tillsammans med en körd mutation `mutation: <rätt> -> <fel> ger EXIT=<kod>` på den dator testerna körs på. Går det inte att få ett beteendetest att falla på en svensk dator anger specen en textspärr med förprov (t.ex. en sökning efter `ToLocalTime`, `TimeZoneInfo.Local` och `ConvertTimeFromUtc(` utan `StockholmTime.Zone`) i "Klar när" för den uppgift som skapar koden, inte för en senare uppgift.

### 2026-12-01 — plan (P9, 2.1): planen lovar gränstest för gästens tid i 2.1 som rad 2.1 inte kräver, och villkor (4) pekar på testfall som inte finns (återfall av posten "planen och ARKITEKTUR.md säger olika", 2026-11-20)
**Vad gick fel:** Planens risk "En gäst får åtkomst utanför sin tid" säger att det märks "på gränstesten i 2.1 … med dagen före och efter gästens tid och lokal midnatt", men rad 2.1 (3) i avsnitt 11 räknar upp gränstest bara för `Booking.StatusAt`, `Subscription.StatusAt`, `Invitation.EnsureUsable` och `CanBook`, inte för `User.IsGuestActiveOn` eller `StockholmTime.LocalDate`, och 14.4 har inga testfall för `LocalDate` och `ToLocal`; dessutom kräver (4) "testfallen … för `TestClock` i 14.10", men 14.10 räknar inte upp några testfall.
**Varför:** Planens risklista skrevs ur D146:s "dagen före, `From`, `To` och dagen efter" och jämfördes inte med uppräkningen i rad 2.1 (3), och villkor (4) skrevs med en hänvisning som inte söktes upp.
**Regel framåt:** Varje mening i planen av formen "Vi märker det på … i <uppgift>" har en punkt med samma värden i uppgiftens "Klar när" i avsnitt 11 (sök `grep -n "i <uppgift>" docs/plan.md` och jämför varje träff). Ett villkor "testfallen i <avsnitt> finns" får bara stå om avsnittet har indata och förväntat utfall för varje publik metod som uppgiften skapar.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test.

### 2026-12-01 — arkitektur (P9, 2.1): två punkter från omgranskningen är varken rättade eller listade i avsnitt 13 (återfall av posten "trasiga tabeller och inaktuella meningar efter rättningen", P9, 2.0, omgranskning)
**Vad gick fel:** I d225910 står 14.15 fortfarande före 14.14 (`grep -nE "^### 14\.1[45]" docs/ARKITEKTUR.md` ger rad 13079 för 14.15 och rad 13156 för 14.14), och F25 i `docs/decisions.md` har fortfarande punkt (4) efter "**Blockerar:**", men ingen av dem står under "Kvar före uppgift X" i avsnitt 13, som commitmeddelandet säger att "övriga fynd" gör.
**Varför:** Arkitekten listade de punkter i omgranskningen som hade ett eget nummer i rapporten och gick inte igenom varje delpåstående i posten "trasiga tabeller".
**Regel framåt:** När fynd delas i "rättat nu" och "kvar före uppgift X": dela varje LARDOMAR-post i sina delpåståenden (ett per semikolon i "Vad gick fel") och skriv för varje delpåstående antingen kommandot som visar att det är rättat eller raden i avsnitt 13 där det står.

### 2026-12-01 — arkitektur (P9, 2.1): ordningen i feltabellen gör att `CanBook(null, abonnemang, …)` inte ger `Föreningen saknas.`
**Vad gick fel:** 14.2 säger att villkoren prövas "i tabellens ordning per anrop, och första träffen kastas", och raden `AssociationAccess.CanBook`: `subscription` hör till en annan förening står före raden `association` är `null`; med `association = null` och ett abonnemang måste koden då läsa `association.Id` (ger `NullReferenceException`) eller, skriven null-säkert, kasta `Abonnemanget hör inte till föreningen.` i stället för `Föreningen saknas.`
**Varför:** Raderna för `CanBook` lades till vid olika tillfällen på olika ställen i tabellen, och ordningsregeln prövades inte per metod.
**Regel framåt:** I en feltabell där ordningen avgör står en metods rader intill varandra, och varje rad som läser en egenskap hos en parameter står efter raden som avvisar `null` för den parametern; kontrollera det per metod före commit.

### 2026-12-01 — arkitektur (P9, 2.1): grenen "tidszonen finns inte" i `StockholmTime.Zone` kan inte nås, men beviset kräver `OTÄCKTA 0` och `ÖVERLEVDE: 0`
**Vad gick fel:** 14.4 kräver `InvalidOperationException("Tidszonen Europe/Stockholm finns inte på den här datorn.", inner)` när zonen saknas, men `public static TimeZoneInfo Zone { get; }` har ingen väg att byta zonens id eller källa i ett test, så raden blir otäckt och mutationen av texten (regel 4) överlever, och rad 2.1 (5) kan inte uppfyllas; specen säger inte heller om `Zone` slås upp vid varje läsning eller i en statisk initierare (som ger `TypeInitializationException` i stället).
**Varför:** Felraden skrevs efter regeln om svenska fel vid uppstart utan att prövas mot kraven på täckning och mutationer.
**Regel framåt:** Varje rad i en feltabell anger indatan som når den i ett test; finns ingen anges sömmen i signaturen (t.ex. `internal static TimeZoneInfo FindZone(string id)` med `InternalsVisibleTo`) eller ett namngivet undantag från täcknings- och mutationskravet för just den raden.

### 2026-12-01 — arkitektur (P9, 2.1): domänen mäter längd i textelement men databasen i tecken, så en tillåten text kan inte sparas
**Vad gick fel:** 14.2 mäter längd med `StringInfo.LengthInTextElements` (t.ex. namn högst 200) medan 14.3 ger kolumnerna `varchar(200)`, `varchar(100)`, `varchar(2000)` m.fl., som PostgreSQL räknar i tecken (kodpunkter); körd här gav `é` 1 textelement och 2 kodpunkter, `\U0001F1F8\U0001F1EA` 1 och 2, och en familjeemoji med ZWJ 1 och 5, så ett namn på 200 sådana textelement godkänns av domänen men avvisas av databasen (22001) och når användaren som 500.
**Varför:** Längdregeln valdes efter LARDOMAR ("tecken som användaren ser") i domänen, och kolumntypen valdes för sig i 14.3, utan att gränsen kontrollerades på den form som lagras.
**Regel framåt:** En längdgräns i domänen och kolumnens typ ska mäta samma sak: använd `text` (med ett `CHECK` som specen anger) eller lägg till en domänspärr på antalet kodpunkter som är ≤ kolumnens `n`. Gränstestet med emoji sparas också i databasen i uppgiften som bygger tabellen.

### 2026-12-01 — arkitektur (P9, 2.1): indata som feltabellen i 14.2 inte avgör
**Vad gick fel:** Feltabellen gäller "alla publika konstruktorer och metoder", men har ingen rad för `codeHash` = `null` i `Invitation.Create`, för `SetGuestPeriod(null)` eller för `Subscription.StartTrial` med `startUtc` nära `DateTimeOffset.MaxValue` (körd här: `DateTimeOffset.MaxValue + TimeSpan.FromDays(7)` gav `ArgumentOutOfRangeException`), och `AddImage` godkänner enligt regeln "börjar med … /" en adress som `//annan.example/bild.jpg`, som pekar på en annan värd.
**Varför:** Raderna skrevs per fält för det väntade felet (tom, för lång, fel format) och inte för `null`, värdeintervallets ändar och prefix som överlappar.
**Regel framåt:** För varje referensparameter i en publik signatur har feltabellen en rad för `null`, för varje tidsaddition en rad för spill, och för varje prefixregel en rad för det längre prefix som börjar med samma tecken (`//` för `/`); saknas raden lämnar byggaren tillbaka uppgiften innan testerna skrivs.

### 2026-12-01 — arkitektur (P9, 2.1): två namn på inloggningens migrationer, och fel "Används först i" för `Grannbo.UnitTests` (återfall av posterna "två svar på vem som skriver in JWT-nyckeln" och "två filtabeller som båda används som facit", P9, 2.0, omgranskning)
**Vad gick fel:** 14.3 säger att inloggningen lägger till migrationen `AddAuthentication` (3.1, 15.4), medan 14.15, 15.1 och K41 i 15.12 säger `AddPersonalNumber` (3.1) och `AddBankIdLoginsAndRefreshTokens` (3.4); och 14.15 anger att `Grannbo.UnitTests.csproj` används först i 2.3, fast 3.1 lägger `PersonalNumberTests` där (15.1: "per källfil i Domain och Application") och planens förkrav bara nämner projektet under 3.3.
**Varför:** Migrationerna döptes om i avsnitt 15 utan att det gamla namnet söktes i 14.3, och kolumnen "Används först i" fylldes i efter Fas 2-uppgifternas nummer i stället för efter körordningen.
**Regel framåt:** Efter varje namnbyte körs `grep -n "<gammalt namn>" docs/ARKITEKTUR.md docs/plan.md` och ska ge 0 träffar. "Används först i" fylls i genom att gå igenom körordningen i 14.15 från vänster och stanna vid första uppgift vars avsnitt läser filen eller lägger till något i den.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test.

### 2026-12-01 — arkitektur (P9, 2.1, omgranskning): K49 fångar inte `LocalDateTime`, `DateTime.Today` eller `ToLocalTime ()` (återfall av posten "testerna för `StockholmTime` faller inte när koden läser datorns tidszon", P9, 2.1, och den generella regeln "En textspärr prövas med varje stavning språket tillåter")
**Vad gick fel:** I 8c7bab2 ger K49 med båda sökningarna EXIT=1 och inga rader mot en fil med `var a = utc.LocalDateTime;`, `var b = DateTime.Today;`, `var c = utc.ToLocalTime ();` och `var d = DateOnly.FromDateTime(DateTime.Today);` (körd av granskaren 2026-12-01), och på den här datorn gav `DateTimeOffset.Parse("2026-12-07T06:00:00Z").LocalDateTime` värdet `2026-12-07 07:00:00`, samma som testfallet för `ToLocal`; avsnittet "Det spärren inte fångar" nämner bara reflektion och `using static`.
**Varför:** Mönstret skrevs ur de exempel som granskarens post nämnde (`ToLocalTime`, `TimeZoneInfo.Local`) och inte ur listan över alla API:er i .NET som läser datorns zon eller klocka, och blanktecken före `(` prövades inte.
**Regel framåt:** En textspärr mot ett API skrivs ur en uppräkning av alla medlemmar som gör det förbjudna (för datorns zon och klocka minst `ToLocalTime`, `ToUniversalTime`, `LocalDateTime`, `TimeZoneInfo.Local`, `DateTime.Now`, `DateTime.Today`, `DateTime.UtcNow`, `DateTimeOffset.Now`, `DateTimeOffset.UtcNow`, `TimeProvider.System`), utan `\(` direkt efter namnet (använd `\b`), och förprovets `Traff.cs` har en rad per medlem i uppräkningen och en rad med blanktecken före parentesen.

### 2026-12-01 — arkitektur (P9, 2.1, omgranskning): regeln mot `//` i `AddImage` släpper igenom andra adresser till en annan värd (återfall av posten "indata som feltabellen i 14.2 inte avgör", P9, 2.1)
**Vad gick fel:** I 8c7bab2 fäller `AddImage` bara adresser som börjar med `//`, men med Nodes WHATWG-`URL` mot basen `https://grannbo.example/` gav `"/\\annan.example/b.jpg"`, `"/\t/annan.example/b.jpg"` och `"/\n/annan.example/b.jpg"` värden `annan.example` (körd av granskaren 2026-12-01), och alla tre börjar med `/` men inte med `//`, så domänen godtar dem.
**Varför:** Rättningen följde granskarens regel ("prefixet `//` för `/`") bokstavligt, och regeln byggde på ett enda exempel i stället för på hur en webbläsare tolkar adressen.
**Regel framåt:** En regel som avgör om en adress pekar på den egna värden formuleras som en vitlista över tillåtna tecken efter prefixet (t.ex. relativ adress `^/[A-Za-z0-9._~/-]*$` utan `\`, `//`, blanktecken eller kontrolltecken), och testas med `//x`, `/\x`, `/\tx`-varianterna och `/\nx` utöver de godkända fallen.

### 2026-12-01 — dokumentation (P9, 2.1, omgranskning): osynligt tecken U+200D skrivet rått i testexemplet för familjeemojin (återfall av den generella regeln "Osynliga tecken … skrivs alltid som escape")
**Vad gick fel:** I 8c7bab2 står familjeemojin i 14.2 som `\U0001F468<U+200D>\U0001F469<U+200D>\U0001F467<U+200D>\U0001F466` (där varje `<U+200D>` är ett rått tecken i filen) med tre råa U+200D (ZWJ) mellan escaperna (`grep -nP '\x{200D}' docs/ARKITEKTUR.md` ger rad 11818), så den som kopierar exemplet får osynliga tecken i testfilen och en sökning på `200D` hittar dem inte.
**Varför:** Emojierna skrevs som escape men sammanfogningstecknen klistrades in som tecken, och sökningen efter icke-ASCII gjordes inte före commit.
**Regel framåt:** Före varje commit av docs körs `grep -nP '[\x{00A0}\x{200B}-\x{200F}\x{2060}\x{FEFF}]' docs/ARKITEKTUR.md docs/plan.md` och ska ge 0 rader; varje osynligt tecken, också U+200C/U+200D, skrivs som `\u200D`.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test.

### 2026-12-01 — plan/arkitektur (P9, 2.1, omgranskning): rättningen ändrar vad 2.2 levererar men inte raden 2.2, och halva rättningar i planen (återfall av posten "planen och ARKITEKTUR.md säger olika", 2026-11-20, och den generella regeln "Rätta efter regeln, inte efter fyndets radnummer")
**Vad gick fel:** I 8c7bab2 kräver 14.2 och 14.3 (D160) att 2.2 lagrar textkolumnerna som `text` med `CK_<Tabell>_<Kolumn>_Length` och att `MigrationTests` sparar varje godkänd gränstext och får `23514` förbi domänen, men rad 2.2 i avsnitt 11 och i `docs/plan.md` nämner varken D160 eller de testen; 14.15 anger nu att `Grannbo.UnitTests.csproj` används först i 3.1, men planens förkrav säger fortfarande "3.3: `Grannbo.UnitTests` (2.1)" och nämner det inte under 3.1, och rad 3.1 i avsnitt 11 nämner det inte under "Använder"; planens rad 2.1 har meningen "… respektive inbjudningarna Längden mäts lika …" utan punkt, med `StockholmTime` och `FindZone` utan kodtecken.
**Varför:** Rättningen gjordes på de rader som fynden pekade på (2.1, 14.2, 14.3, 14.15), och ingen sökte efter de andra uppgiftsrader som de ändrade avsnitten berör.
**Regel framåt:** När ett D-beslut ändrar ett avsnitt som en annan uppgift bygger (här 14.3 för 2.2): lägg D-id:t på den uppgiftens rad i avsnitt 11 och i planen, med varje nytt test som eget villkor, och kör `node .scratch/d-id-jamforelse.mjs <uppgift>` för varje berörd uppgift. När "Används först i" ändras i 14.15 skrivs planens förkrav och "Använder" i samma uppgift om i samma commit.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test.

### 2026-12-01 — arkitektur (P9, 2.1, tredje varvet): vitlistan för adresser i `AddImage` godtar en avslutande radbrytning
**Vad gick fel:** I 10e0957 är vitlistan i 14.2 regexen `^/[A-Za-z0-9._~/-]+$`, men i .NET matchar `$` också före en avslutande radbrytning; körd av granskaren 2026-12-01 gav `new Regex("^/[A-Za-z0-9._~/-]+$").IsMatch(...)` med `/media/a.jpg` följt av en LF (längd 13, sista tecknet 10) svaret `True`, så domänen godtar och lagrar ett tecken som felmeddelandet säger är förbjudet, och ingen testadress i 14.2 slutar med en radbrytning.
**Varför:** Mönstret skrevs med regexsyntax från andra språk och prövades inte i .NET mot indata som slutar med en radbrytning.
**Regel framåt:** Ett regexmönster som ska gälla hela strängen i .NET skrivs med `\A` och `\z` (aldrig `^` och `$` utan `RegexOptions` som ändrar dem), och varje sådant mönster har ett testfall med en godkänd sträng följd av en avslutande radbrytning, som ska fällas.

### 2026-12-01 — arkitektur (P9, 2.1, tredje varvet): påståendet att K49 bygger på "alla API:er" som läser datorns zon stämmer inte (återfall av den generella regeln "Ett påstående av formen 'ingen X gör Y' står tillsammans med den sökning som skulle ha hittat ett motexempel")
**Vad gick fel:** 14.4 säger i 10e0957 att uppräkningen bakom K49 är "alla API:er i .NET som läser datorns zon eller klocka", men körd av granskaren 2026-12-01 gav `new DateTimeOffset(new DateTime(2026,12,7,7,0,0))` offset `+01:00` och `DateTimeOffset.Parse("2026-12-07T07:00:00")` offset `+01:00` på den här datorn, alltså datorns zon, och K49 gav EXIT=1 utan rader mot `var f = new DateTimeOffset(local);` och `var g = DateTimeOffset.Parse(s);`; avsnittet "Det spärren medvetet inte fångar" nämner dem inte. (Testfallen för sommartidsgapet och den tvetydiga timmen i 14.4 fäller en `TryToUtc` byggd på konstruktorn: den gav `01:30Z` där specen kräver `false`/`01:00Z` respektive `00:30Z`.)
**Varför:** Uppräkningen gjordes ur granskarens exempel och utökades med närliggande namn, utan att någon sökte i .NET:s API efter konstruktorer och tolkningsmetoder som faller tillbaka på den lokala zonen.
**Regel framåt:** Skriv aldrig "alla" om en uppräkning av API:er utan källa; skriv "dessa", och lägg varje känd form som spärren inte fångar (här konstruktorn `DateTimeOffset(DateTime)` med `Kind` `Local`/`Unspecified`, `DateTime(Offset).Parse` utan offset, `TimeZoneInfo.ConvertTimeToUtc(DateTime)` med ett argument i `StockholmTime.cs`, där `Convert…` är undantaget från sökningen) i "Det spärren medvetet inte fångar" tillsammans med det test som fäller den i stället.

### 2026-12-02 — arkitektur (P9, 2.1, D163): testfallet `TryToUtc(0001-01-01, 01:00)` gäller bara med Windows tidszonsdata (återfall av den generella regeln "Ett test som kan bli rött på oförändrad kod är ett fel")
**Vad gick fel:** D163 lägger i 0b4aa79 till testfallet `TryToUtc(0001-01-01, 01:00)` = `true` med `0001-01-01T00:00:00Z`, som förutsätter offset +01:00 år 1; körd av granskaren 2026-12-02 gav .NET på Windows `GetUtcOffset` = `01:00:00` för år 1 och år 1800, men IANA-data (Node med ICU, `Intl.DateTimeFormat` för `Europe/Stockholm`) gav `GMT+00:53:28` för 1800-01-01 och 1879-01-02, och .NET på Linux läser IANA-data, så samma test ger ett annat ögonblick (eller `ArgumentOutOfRangeException`) i CI på `ubuntu-latest` från 2.11.
**Varför:** Värdet räknades fram ur dagens offset och prövades bara på en Windows-dator, och ingen kontrollerade att tidszonsdata före 1900 skiljer sig mellan Windows och IANA.
**Regel framåt:** Testfall med tidszon använder datum efter 1970, utom fall som bara asserterar att något kastas eller klipps; ett testvärde som beror på historisk tidszonsdata kräver en körning på både Windows och Linux (t.ex. i Compose-containern) med utfallet inklistrat innan det skrivs in i specen.

### 2026-12-02 — arkitektur (P9, 2.1, D163): rad 2.1 har kvar uppskattningen "högst cirka 150" mutationer, fast D163 säger 251 (återfall av den generella regeln "Innan ett paket lämnas vidare söks åldrade markörer upp")
**Vad gick fel:** I 0b4aa79 säger rad 2.1 i avsnitt 11 fortfarande "uppskattat högst cirka 150 efter, × 150 s, tak m ≤ 180", medan D163 i samma commit godkänner 251 mutationer i `mutationer-1` (152) och `mutationer-2` (99); raden ger alltså två svar på hur många poster 2.1 har.
**Varför:** D163 lades till som ny post och rad 2.1 fick bara D-id:t, inte det nya talet.
**Regel framåt:** När ett D-beslut ersätter ett tal (antal, gräns, budget) körs `grep -n "<det gamla talet>" docs/ARKITEKTUR.md docs/plan.md`, och varje träff skrivs om till det nya talet eller till en hänvisning till beslutet i samma commit.

### 2026-12-02 — domän (P9, 2.1, blockerande): `AddRule` släpper ut `ArgumentException` för text som inte går att tolka som JSON
**Vad gick fel:** I 3d9a9e8 fångar `Resource.IsJsonObject` bara `JsonException`, så `AddRule(id, "X", "{\"a\":\"\uD800\"}")` (en ensam surrogat i C#-strängen; också `"{\"\uDC00\":1}"` och `"{}\uD800"`) kastade `System.ArgumentException: Cannot transcode invalid UTF-16 string to UTF-8 JSON text.` i stället för `DomainException("Regelns parametrar måste vara ett JSON-objekt.")`, som feltabellen i 14.2 kräver för parametrar som "går inte att tolka som JSON" (körd av granskaren 2026-12-02 mot Release-dll:en).
**Varför:** Felvägen skrevs ur den dokumenterade undantagstypen för syntaxfel (`JsonException`) och prövades bara med indata som är giltig UTF-16 (`"inte json"`, `"{"`, `"[]"` …), inte med text som parsern inte ens kan koda om.
**Regel framåt:** En domänmetod som tolkar text med ett bibliotek (`JsonDocument.Parse`, `Uri`, `Regex`) har ett test per undantagstyp som biblioteket dokumenterar för metoden (för `JsonDocument.Parse(string)`: `ArgumentException` och `JsonException`), och testdatan för varje "går inte att tolka"-rad i en feltabell innehåller en ensam surrogat (`"\uD800"`) i C#-strängen; testet asserterar `DomainException` med hela texten.

### 2026-12-02 — arkitektur (P9, 2.1, nästa uppgift): 14.4 säger att testfall före 1970 bara får kräva ett undantag, men kräver `LocalDate(DateTimeOffset.MinValue)` = 0001-01-01 (återfall av posten "testfallet `TryToUtc(0001-01-01, 01:00)` gäller bara med Windows tidszonsdata", 2026-12-02, P9, 2.1, D163)
**Vad gick fel:** I 938df40 står i 14.4 både "Testfall före 1970 får bara kräva ett undantag" och "`LocalDate(DateTimeOffset.MinValue)` ger 0001-01-01", och testet `LocalDate_at_the_ends_of_the_range` i `StockholmTimeTests.cs` asserterar det värdet; utfallet beror på Stockholms offset år 1 (Windows +01:00, IANA lokal medeltid), och `grep -nE "Linux|IANA|ubuntu"` i 14.4, D163 och `.scratch/2.1/*.log` visar ingen körning på Linux, som posten från samma dag kräver.
**Varför:** Rättningen efter D163 skrev in den nya regeln i 14.4 men sökte inte igenom de befintliga testfallen i samma avsnitt efter andra datum före 1970 (här `DateTimeOffset.MinValue`, som inte står som ett årtal).
**Regel framåt:** När en regel om testdata läggs till i specen: lista varje testfall i avsnittet med ett datum före 1970, också de som skrivs som `MinValue`/`MaxValue`, och skriv för vart och ett antingen att det bara kräver ett undantag eller klipps vid `MaxValue`, eller klistra in utfallet från en körning på både Windows och Linux; annars stryks testfallet.

### 2026-12-02 — dokumentation (P9, 2.1, nästa uppgift): avsnitt 12 räknar upp tre vänteläge med stängt lock, men det var fyra
**Vad gick fel:** Raden "Domänmodellen 2.1" i avsnitt 12 (938df40) säger att datorn gick i modernt vänteläge "09:59–10:03, 10:22–10:25 och 11:01–16:40", men händelseloggen (Kernel-Power 506/507, orsak Lid) visar också 10:57:53–10:59:09, och `vaken-20261202T095704.log` har där ett glapp på 130 s (10:57:21 → 10:59:31); utfallet (loggarna ogiltiga) ändras inte.
**Varför:** Glappen lästes av för hand ur de stora hoppen i vakenloggen, och glapp strax över 90 s räknades inte.
**Regel framåt:** Skälen för en ogiltig mutationslogg skrivs ur ett skript som skriver varje par av rader i vakenloggen med mer än 90 s mellan sig (`GLAPP <från> <till> <sekunder>`); varje sådan rad, och inga andra, står i avsnitt 12, tillsammans med kommandot.

### 2026-12-02 — arkitektur (P9, 2.2, specgranskning, blockerande): mutationsbudgeten för 2.2 saknas och ryms inte (återfall av posten "mutationsbudgeten för 2.1 är inte uträknad och ryms inte", P9, 2.1, som är märkt ÅTERKOMMANDE)
**Vad gick fel:** I 68dcd0e har rad 2.2 i avsnitt 11 ingen rad `mutationer: minst …` och 14.12 ingen "Budget i 2.2". Regel 6 ger ändå minst 41 poster ur 14.3: 32 namngivna index, villkor och nycklar och 9 längdvillkor. De 32 kommer ur sökningen efter namn som börjar med `CK_`, `IX_`, `EX_`, `FK_` eller `AK_` i 14.3, som gav 35 unika träffar, minus två mallar och `IX_Bookings_ApartmentId_StartUtc`, som inte ska skapas. Med `timeout 900` per post mot `Grannbo.Api.Tests` blir det 41 × 900 s = 36 900 s, vilket inte är mindre än 28 800 s. Redan de 32 namngivna ger 28 800 s, som inte heller är mindre.
**Varför:** Budgeten räknades om för 2.1 och 2.10, där fynden gjordes, men ingen räknade fram den för nästa uppgift i körordningen innan specen lämnades till granskning.
**Regel framåt:** Innan en uppgifts spec lämnas till granskning räknas posterna per regel ur specens egna villkor. Resultatet står på uppgiftens rad i avsnitt 11 som `mutationer: minst <m> poster (regel 1: …, regel 6: …) × <postgräns> s = <summa> s < 28 800 s`. Går det inte ihop anger specen ett filter och en lägre postgräns (som `mutationer-samtidighet` i 2.10) med en mätning `mut-matt`, eller flera loggar.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test. Tidigare gånger: 2026-11-22 (P2b), 2026-12-01 (P9, 2.0) och 2026-12-01 (P9, 2.1).

### 2026-12-02 — arkitektur (P9, 2.2, specgranskning, blockerande): EF Core kan inte skapa `Subscription`, `User` och `Invitation` ur databasen, och specen säger inte hur domänen ska ändras
**Vad gick fel:** Granskaren körde 2026-12-02 ett prov i scratchpad med `Npgsql.EntityFrameworkCore.PostgreSQL` 10.0.4 mot Domain-dll:en från e09e9cb, med alla egenskaper uttryckligen mappade (en process per typ). `Subscription` gav `No suitable constructor was found … Cannot bind 'startUtc'`, och `User` och `Invitation` gav `Cannot bind 'guestPeriod'`, både med `OwnsOne` och med `ComplexProperty`. De övriga sex typerna gick att binda. Med enbart konvention gick ingen av typerna att binda, eftersom egenskaper utan setter inte mappas. 14.15 säger ändå att Domain-filerna bara ändras i 3.1 (`User`) och 2.14 (`Invitation`), rad 2.2 har domänmodellen under "Använder" utan "ändras", och specen säger inget om konstruktorer, `OwnsOne` eller `ComplexProperty`, eller om uttrycklig mappning.
**Varför:** Domänmodellen i 2.1 skrevs med konstruktorer som validerar indata och har parameternamn som inte motsvarar egenskaperna. Ingen prövade om EF Core kan materialisera typerna innan 14.3 skrevs.
**Regel framåt:** När en uppgift mappar befintliga klasser med ett ORM byggs modellen i ett prov innan uppgiftens spec lämnas till granskning (en process per typ, eftersom EF cachar modellen per kontexttyp). Varje fel som provet ger avgörs i specen med den konkreta konstruktionen (t.ex. `private <Typ>()` för EF, eller en konstruktor vars parametrar heter som egenskaperna). Den ändrade källfilen står under "Använder … ändras" på uppgiftens rad och i 14.15.

### 2026-12-02 — arkitektur (P9, 2.2, specgranskning, blockerande): punkten "Kvar före uppgift 2.2" om `jsonb` är inte avgjord, och den gäller också `\u0000`
**Vad gick fel:** I 68dcd0e säger avsnitt 13 att det ska avgöras före 2.2 hur en escapad ensam surrogat i regelns parametrar hanteras, och att avgörandet ska skrivas in i 14.2/14.3 (D164). Varken 14.2, 14.3 eller rad 2.2 innehåller något avgörande. Dessutom godtog `AddRule` i e09e9cb (körd av granskaren 2026-12-02) JSON-texten `{"a":"` + bakstreck + `u0000"}`, och den nämns inte i avsnitt 13. Att PostgreSQL `jsonb` avvisar `\u0000` bygger på PostgreSQL:s dokumentation och är inte kört här, eftersom Docker inte var igång.
**Varför:** Observationen skrevs ur ett enda exempel, och ingen sökte upp vilka andra escape-sekvenser `jsonb` avvisar som `JsonDocument` godtar.
**Regel framåt:** En punkt "Kvar före uppgift X" avgörs i specen i samma commit som uppgift X:s rad lämnas till granskning, med en hänvisning från uppgiftens rad i avsnitt 11. En regel om vad databasen avvisar skrivs ur databasens dokumentation för typen (för `jsonb`: `\u0000` och ensamma surrogater) och prövas med en körning mot databasen innan den skrivs in.

### 2026-12-02 — arkitektur (P9, 2.2, specgranskning, blockerande): K37 med `DOCKER_HOST=tcp://127.0.0.1:1` faller tillbaka på Docker Desktops npipe
**Vad gick fel:** Granskaren körde 2026-12-02 `Testcontainers.PostgreSql` 4.17.0 med `DOCKER_HOST=tcp://127.0.0.1:1` och Docker Desktop stoppat. Det gav `DockerUnavailableException` från `Build()` efter 12,1 s, och det inre `AggregateException` innehöll både `Failed to connect to Docker endpoint at 'tcp://127.0.0.1:1/'` och `Failed to connect to Docker endpoint at 'npipe://./pipe/docker_engine'`. Testcontainers provar alltså npipe när `DOCKER_HOST` inte svarar, så med Docker Desktop igång når fixturen troligen Docker ändå, och K37 kan då inte ge `Docker nås inte`. Det sista är inte kört, eftersom Docker inte var igång.
**Varför:** K37 skrevs efter hur Docker-klienten tolkar `DOCKER_HOST`, inte efter hur Testcontainers väljer slutpunkt bland flera leverantörer.
**Regel framåt:** Ett kommando som simulerar att ett beroende saknas förprövas både med beroendet igång och stoppat, och utdatan klistras in innan kommandot skrivs in i specen. Ett kommando som inte fungerar med beroendet igång ersätts av ett som stoppar beroendet uttryckligen, eller av en inställning som verktyget läser först och inte faller tillbaka från.

### 2026-12-02 — plan/arkitektur (P9, 2.2, specgranskning, nästa uppgift): `Grannbo.Infrastructure.csproj` ändras i 2.2 men står varken på rad 2.2 eller i 14.15 (återfall av posten "två filtabeller som båda används som facit, och ändrade filer som inte står under 'Använder'", P9, 2.0, omgranskning)
**Vad gick fel:** Avsnitt 2 säger att Infrastructure får `FrameworkReference Microsoft.AspNetCore.App` i 2.2, och 14.3 kräver `Npgsql.EntityFrameworkCore.PostgreSQL` och `Microsoft.EntityFrameworkCore.Design` (`PrivateAssets="all"`) i Infrastructure. Ändå ger `grep -n "Infrastructure.csproj"` i 14.15 och på rad 2.2 noll träffar, och projektfilen i e09e9cb har bara två `ProjectReference`. Låsfilerna `packages.lock.json` för Infrastructure och Api, som ändras med paketen, står inte heller någonstans.
**Varför:** Paketen beslutades i avsnitt 2 och 14.3, men ingen gick igenom vilka projektfiler besluten ändrar när 14.15 skrevs.
**Regel framåt:** Varje `PackageReference`, `FrameworkReference` och `ProjectReference` som ett avsnitt kräver ger en rad i 14.15 för projektfilen och dess `packages.lock.json`, med uppgiften under "Ändras i" och under "Använder … ändras" på uppgiftens rad i avsnitt 11. Kontrollen görs med `grep -nE "PackageReference|FrameworkReference|Npgsql|Testcontainers" docs/ARKITEKTUR.md`, och varje träff stäms av mot 14.15.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test. Tidigare gånger: 2026-11-20 (P0), 2026-12-01 (P9, 2.0) och 2026-12-01 (P9, 2.0, omgranskning).

### 2026-12-02 — arkitektur (P9, 2.2, specgranskning, nästa uppgift): kolumnen "exakta namn" i 14.3 saknar åtta främmande nycklar, och säger inte om EF:s egna index är tillåtna
**Vad gick fel:** Villkor (4) på rad 2.2 kräver att `MigrationTests` läser varje index och villkor i 14.3 med exakt namn. Ändå har 14.3 inget namn för FK → `Associations` i `Apartments`, `Resources`, `Subscriptions`, `Invitations` och `Bookings`, eller för de tre sammansatta nycklarna i `Invitations`. I granskarens prov 2026-12-02 (Npgsql EF 10.0.4, `GenerateCreateScript`) gav EF dessutom index som 14.3 inte nämner: `IX_Associations_RegisteredByUserId_Id`, `IX_Bookings_ApartmentId_AssociationId`, `IX_Bookings_CreatedByUserId_AssociationId`, `IX_Bookings_ResourceId_AssociationId`, `IX_Invitations_ApartmentId_AssociationId`, `IX_Invitations_AssociationId`, `IX_Invitations_CreatedByUserId_AssociationId`, `IX_Invitations_UsedByUserId_AssociationId`, `IX_Resources_AssociationId`, `IX_Users_ApartmentId_AssociationId`, `IX_Users_AssociationId` och `IX_Users_InvitedByUserId_AssociationId`.
**Varför:** Tabellen skrevs med namn bara där specen ville något annat än standarden, och den SQL som EF genererar för modellen jämfördes inte med tabellen.
**Regel framåt:** När en spec kräver exakta namn i ett test genereras SQL:en för modellen i ett prov innan specen lämnas till granskning, och varje `CONSTRAINT` och `INDEX` i utdatan står med namn i tabellen. Specen säger uttryckligen om testet kräver exakt den mängden eller minst den.

### 2026-12-02 — arkitektur (P9, 2.2, specgranskning andra varvet, blockerande): den exakta namnmängden i 14.3 saknar två främmande nycklar (återfall av posten "kolumnen 'exakta namn' i 14.3 saknar åtta främmande nycklar", samma dag)
**Vad gick fel:** I f62769b kräver villkor (4) att `MigrationTests` får exakt mängden namn i 14.3. Granskarens prov 2026-12-02 (Npgsql EF 10.0.4, Domain med ändringarna i D165, alla villkor i 14.3, `GenerateCreateScript`) gav 62 namn utöver `PK_*`. Specens mängd har 60, och det som saknas är `FK_ResourceImages_Resources_ResourceId` och `FK_ResourceRules_Resources_ResourceId` (FK → `Resources`, Cascade), som varken tabellen eller stycket "Namn som tabellen inte skriver ut" namnger. Byggaren måste alltså lämna tillbaka 2.2 enligt specens egen regel ("Ger EF ett annat namn … lämnas det tillbaka").
**Varför:** Stycket skrevs ur listan i granskarens post, som räknade upp nycklarna till `Associations` och `Invitations` för hand och missade de två med `Cascade`, i stället för ur en genererad SQL för hela modellen.
**Regel framåt:** En exakt namnmängd i specen jämförs maskinellt mot den genererade SQL:en innan den lämnas till granskning: `grep -oE 'CONSTRAINT "[^"]+"|INDEX "[^"]+"'` på utdatan från `GenerateCreateScript()`, sorterad, mot de namn specen räknar upp, med `comm`. Båda riktningarna ska ge 0 rader, och kommandot står med utdatan i specen.

### 2026-12-02 — arkitektur (P9, 2.2, specgranskning andra varvet, nästa uppgift): "Budget i 2.2" säger inte om `timeout 300` gäller per testkommando eller per post när en Domain-post körs mot två testprojekt
**Vad gick fel:** I f62769b säger 14.12 att varje post körs mot `Grannbo.Api.Tests` med filtret "(mutationer i Domain också mot `Grannbo.UnitTests`) och `timeout 300` per post", och budgeten räknar 90 × 300 s. En Domain-post (ändringarna i `Subscription`, `User`, `Invitation` och `Resource` enligt D164 och D165) kör dock två `dotnet test`. Med `timeout 300` per kommando kan en sådan post ta 600 s, och då gäller inte längre 90 × 300 s = 27 000 s < 28 800 s för en logg med Domain-poster.
**Varför:** Budgeten räknades för en post med ett testkommando, och undantaget för Domain lades till i en parentes utan att räkningen gjordes om.
**Regel framåt:** När en post kör mer än ett testkommando anger budgeten tidsgränsen för hela posten (t.ex. `timeout 300 bash -c '<kommando 1> && <kommando 2>'`), eller räknar summan av kommandonas gränser i `m × <postgräns>`.

### 2026-12-03 — arkitektur (P9, 2.2, specgranskning tredje varvet, blockerande): testet `PostgresFixture("grannbo/finns-inte:0")` i den vanliga testsviten blir rött utan nät (återfall av den generella regeln "Ett test som kan bli rött på oförändrad kod är ett fel")
**Vad gick fel:** D166 (68ea411) lägger testet `new PostgresFixture("grannbo/finns-inte:0").InitializeAsync()` → `PostgresFixtureException` i `PostgresFixtureTests`, som körs i K6, i varje mutationspost och i CI, men utfallet `NotFound` kommer från Docker Hub. Granskarens prov 2026-12-03 (Testcontainers.PostgreSql 4.17.0) gav `DockerApiException` `NotFound` för `grannbo/finns-inte:0` men `InternalServerError` (`lookup registry.invalid: no such host`) när registret inte gick att nå. Då släpper `IsMissingImage` igenom undantaget, och testet blir rött på oförändrad kod.
**Varför:** Förprovet kördes en gång med nät, och ingen prövade vilken statuskod Docker ger när registret inte svarar.
**Regel framåt:** Ett test vars utfall kommer från en tjänst utanför datorn (registry, DNS, extern API) får inte ligga i den vanliga sviten. Det läggs i ett namngivet manuellt prov (som K37a) eller i en egen kategori som K6 och mutationerna utesluter med filtret. Innan specen kräver testet körs förprovet också med tjänsten onåbar (t.ex. värden `registry.invalid`), och utfallet klistras in.
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test. Tidigare gånger: 2026-12-02 (P9, 2.1, D163, `TryToUtc(0001-01-01, 01:00)`) och 2026-12-02 (P9, 2.1, nästa uppgift, `LocalDate(DateTimeOffset.MinValue)`).

### 2026-12-03 — arkitektur (P9, 2.2, specgranskning tredje varvet, blockerande): `IsMissingImage` räknar `DockerContainerNotFoundException` och `DockerNetworkNotFoundException` som saknad avbildning (återfall av den generella regeln "Ett villkor som pekar ut ett värde testas med grannvärdet")
**Vad gick fel:** 14.10 (68ea411) säger att `IsMissingImage(ex)` är `true` "om och bara om" `ex is DockerApiException { StatusCode: HttpStatusCode.NotFound }` och att det betyder att avbildningen inte kan hämtas. Granskarens prov 2026-12-03 mot Docker.DotNet.Enhanced 4.3.3 gav dock `true` också för `new DockerContainerNotFoundException(HttpStatusCode.NotFound, "no such container")` och för `new DockerNetworkNotFoundException(...)`, som är underklasser. Samma sammansättning innehåller dessutom `DockerImageNotFoundException` och `DockerPluginNotFoundException`. En container eller ett nätverk som saknas skulle alltså få texten `PostgreSQL-avbildningen <namn> kunde inte hämtas.`, och testlistan prövar bara andra statuskoder som grannvärden, inte andra typer.
**Varför:** Villkoret skrevs ur den typ som förprovet gav, och ingen listade typens underklasser i biblioteket.
**Regel framåt:** När ett villkor känner igen ett fel på undantagstyp listas typens underklasser i den låsta versionen (med reflektion: `Assembly.GetTypes().Where(t => typeof(X).IsAssignableFrom(t))`), och utdatan klistras in. Varje underklass blir antingen ett grannvärde i testlistan med förväntat utfall, eller utesluts i villkoret med exakt typjämförelse (`ex.GetType() == typeof(X)`).

### 2026-12-03 — arkitektur (P9, 2.2, specgranskning tredje varvet, nästa uppgift): förvärmningen före K37a skrevs in okörd, och 135 s har ingen logg (återfall av den generella regeln "Ett kommando får skrivas in … först när det har körts")
**Vad gick fel:** 14.12 (68ea411) innehåller kommandot `timeout 600 docker pull testcontainers/ryuk:0.14.0; …` med anmärkningen "Kommandot är okört i den här formen". D166 säger också att första körningen tog 135 s och de följande 4,5–6,6 s, men `grep -rn "135\|ryuk" .scratch/2.2/` ger inga träffar, och den enda loggen (`forprov-avbildning-20261203T000139.log`) visar 4 499 ms. Granskarens körning 2026-12-03 av kommandot gav `RYUK-PULL EXIT=0` och `RYUK-FINNS EXIT=0` på 9 s. Testcontainers 4.17.0 begär dock `testcontainers/ryuk:0.14.0@sha256:7c1a8a9a…`, alltså med digest, och förvärmningen kontrollerar bara taggen.
**Varför:** Avgörandet skrevs ur byggarens beskrivning av förprovet, inte ur loggar, och kommandot lämnades till byggaren att köra.
**Regel framåt:** Varje tal eller kommando som ett D-beslut bygger på har en logg i `.scratch/<uppgift>/` som specen pekar ut, och den loggen innehåller talet eller kommandots `EXIT=0`. Annars skrivs talet inte in och kommandot står inte i specen. Fäster verktyget en avbildning med digest kontrollerar förvärmningen samma referens (`docker image inspect <namn>:<tagg>@sha256:<digest>`).
**⚠️ ÅTERKOMMANDE (3+):** gör om detta till ett automatiskt test. Tidigare gånger: 2026-11-22 ("Compose-kommandon … utan att ha körts"), 2026-12-01 (P9, 2.0, omgranskning, K46) och 2026-12-02 (P9, 2.2, specgranskning, K37).

### 2026-12-03 — arkitektur (P9, 2.2, specgranskning tredje varvet, nästa uppgift): 15.1 lägger testfilerna för Infrastructure under `Grannbo.Api.Tests/Auth/`, i strid med D168, och det står inte i avsnitt 13
**Vad gick fel:** D168 (68ea411) säger att testfilen för en källfil i Infrastructure ligger under `Grannbo.Api.Tests/Infrastructure/<undermapp>/`. D168 säger också att den enda skillnad som återstår är `DemoDataSeederTests.cs` (2.7, avsnitt 13). Trädet i 15.1 har ändå raden `+ <Klass>Tests.cs per källfil i Infrastructure och Api` som fortsättning på `Grannbo.Api.Tests/Auth/`. Det gäller till exempel `Infrastructure/Auth/PersonalNumberHasher.cs`, `Infrastructure/BankId/BankIdHttpClient.cs` och `Infrastructure/Seed/DemoIdentityLinker.cs` (3.1–3.4), och avsnitt 13 har ingen punkt "Kvar före uppgift 3.1".
**Varför:** Regeln ändrades i 14.1, och sökningen efter andra ställen som anger testfilernas plats gjordes bara på `Seed/`, inte på andra filträd i specen.
**Regel framåt:** När en regel om var filer ligger ändras körs `grep -nE "Tests(\.cs)?|<Klass>Tests" docs/ARKITEKTUR.md` på varje filträd (14.1, 15.1 och följande), och varje träff som strider mot regeln rättas eller får en egen punkt "Kvar före uppgift X" i avsnitt 13 i samma commit.

### 2026-12-03 — arkitektur (P9, 2.2, D169, blockerande): D169 räknar fyra underklasser till `DockerApiException`, men det finns sex (återfall av posten "`IsMissingImage` räknar `DockerContainerNotFoundException` … som saknad avbildning", samma dag)
**Vad gick fel:** 14.10 (ae00ed1) säger att byggarens logg `underklasser` ska ge exakt "de fyra ovan" och annars lämnas tillbaka via `LUCKOR:`. Granskarens körning 2026-12-03 av specens eget reflektionsuttryck mot Docker.DotNet.Enhanced 4.3.3 gav dock sex typer: `DockerContainerNotFoundException`, `DockerImageNotFoundException`, `DockerNetworkNotFoundException`, `DockerPluginNotFoundException`, `DockerSwarmNodeAlreadyParticipatingException` och `DockerSwarmNodeNotParticipatingException`, alla med publik konstruktor `(HttpStatusCode, string)`. Byggaren måste alltså lämna tillbaka. Listan kom ur granskarens post, som bara räknade upp typerna med `NotFound` i namnet, fast provets utdata hade sex `SUB`-rader.
**Varför:** Arkitekten skrev in uppräkningen ur granskarens post i stället för att köra reflektionen själv, som posten föreskrev ("utdatan klistras in"). Granskaren hade i sin tur skrivit av utdatan ofullständigt.
**Regel framåt:** En uppräkning som specen kräver exakt (typer, namn, filer) klistras in ordagrant ur en körning som arkitekten själv gjort, med kommandot och antalet rader (`| wc -l`) bredvid. Den skrivs aldrig av ur en lärdom eller en granskningsrapport. Granskaren klistrar in hela utdatan från sådana prov i sin post, inte ett urval.

### 2026-12-03 — arkitektur (P9, 2.2, D169, blockerande): "det enda undantaget från mutationslistan" stämmer inte, eftersom texten `Docker nås inte` bara kan fällas av K37b
**Vad gick fel:** D169 (ae00ed1) säger att raden `catch (DockerApiException ex) when (IsMissingImage(ex))` är det enda undantaget från mutationslistan i 2.2. "Budget i 2.2" tar dock med regel 4 för fixturens texter, och raden `DockerUnavailableException` → `Docker nås inte. Starta Docker Desktop och kör testerna igen.` kan inte framkallas när testsviten körs, eftersom sviten och varje mutationspost körs med Docker igång. Bara K37b (Docker stoppat, ett manuellt prov utanför mutationsloggarna) visar texten. En mutation av texten överlever alltså, och specen ger ingen hjälpare som prövar texten utan Docker. Specen säger inte heller om raderna `ContainerStart passerad` och `containern avslutades före "redo"` räknas som "går att framkalla" i sviten.
**Varför:** Undantaget avgjordes för den rad granskningen pekade på, och ingen gick igenom fixturens övriga rader i feltabellen mot frågan "vilket test i sviten fäller den här posten".
**Regel framåt:** När specen undantar en rad från mutationslistan går arkitekten igenom varje rad i samma feltabell. För var och en skrivs antingen testet i sviten som fäller posten, eller ett namngivet undantag med provet som täcker den (K-id). Ordet "enda" skrivs bara tillsammans med den genomgången. En text som bara ett manuellt prov kan visa byggs av en hjälpare som prövas utan beroendet, som `MissingImage`.

### 2026-12-03 — arkitektur (P9, 2.2, D169 andra rättningen, blockerande): fixturens rader för tidsgräns och död container bygger på antaget beteende hos Testcontainers
**Vad gick fel:** 14.10 (8f8b258) känner igen tidsgränsen bara som `OperationCanceledException` med fixturens avbrutna token (`IsStartTimeout`), och antar att fixturen märker en container som dör under väntan. Granskarens prov 2026-12-03 (Testcontainers.PostgreSql 4.17.0, `postgres:17-alpine` lokalt, `WithEntrypoint("false")`, token på 60 s) gav något annat. `StartAsync` märkte inte att containern dog. Efter 46 836 ms kastade den `System.TimeoutException` ("The operation has timed out."), före fixturens 60 s och långt före `ContainerStart` (120 s), och `GetExitCodeAsync()` gav 1 efteråt. `IsStartTimeout` ger `false` för det undantaget, så det skulle gå ut utan svensk text. Samma prov visade också att en token på 1 ms eller 1 500 ms gav `TaskCanceledException` med avbruten token efter 1,8–2,3 s, utan nät. Tidsgränsen går alltså att pröva i sviten, men D169 valde bort det med skälet "inte prövat".
**Varför:** Raderna i feltabellen skrevs ur hur fixturen borde fungera. Varken död container eller kort tidsgräns kördes mot Testcontainers innan raderna och deras undantag från mutationslistan avgjordes.
**Regel framåt:** Varje rad i en feltabell som beror på ett bibliotek förprövas innan raden skrivs. Provet framkallar villkoret (för containrar: kort tidsgräns, `WithEntrypoint("false")`, avbildning som saknas, Docker stoppat), och undantagstypen, tiden och exitkoden klistras in. En rad får bara bli "undantag utan prov" om förprovet visar att villkoret inte kan framkallas inom 60 s utan nät, och förprovets logg pekas ut i skälet.

### 2026-12-03 — arkitektur (P9, 2.2, D170): testet kräver `InnerException` av typen `OperationCanceledException`, men `StartTimedOut` har ingen parameter för ett inre undantag
**Vad gick fel:** I 14.10 (539e4f6) kräver `Start_timeout_gives_StartTimedOut` att undantaget har `InnerException` av typen `OperationCanceledException`. Hjälparen har dock signaturen `internal static PostgresFixtureException StartTimedOut(TimeSpan elapsed, string logs)`, och `ExitedBeforeReady(string exitCode, string logs)` saknar också ett inre undantag. Med specens gränssnitt blir `InnerException` alltså `null`, och testet kan inte bli grönt. Granskarens prov 2026-12-03 gav dessutom `TaskCanceledException`, som är en underklass, för tokens på 1 ms och 1 500 ms. Ett test med exakt typ (`Assert.IsType<OperationCanceledException>`) faller därför också.
**Varför:** Signaturen skrevs om (`exitCode` blev `elapsed`) utan att testkraven i samma avsnitt lästes mot den, och typen i kravet skrevs som basklassen utan att det stod om underklasser räknas.
**Regel framåt:** När en hjälpares signatur ändras läses varje testkrav i specen som nämner hjälparen eller dess resultat (`grep -n "<Hjälpare>\|InnerException" docs/ARKITEKTUR.md`) mot den nya signaturen i samma commit. Ett krav på undantagstyp säger uttryckligen "exakt typ" eller "typen eller en underklass" (`Assert.IsAssignableFrom<T>`).

### 2026-12-03 — arkitektur (P9, 2.2, D170): `Dead_container_gives_ExitedBeforeReady` med `startLimit` 10 s gav en annan rad en gång av sju
**Vad gick fel:** Granskarens prov 2026-12-03 körde D170:s flöde för den döda containern: `postgres:17-alpine` med `WithEntrypoint("false")`, en token på 10 s och sedan `GetExitCodeAsync`. Sex körningar i följd i samma process gav `OperationCanceledException` efter 10 004–10 028 ms och exitkod `1`, alltså `ExitedBeforeReady`. Körningen direkt efter att en annan postgres-container avbrutits och städats gav däremot `TaskCanceledException` efter 10 813 ms. Då gav `GetExitCodeAsync` och `GetLogsAsync` `InvalidOperationException` efter 0 ms, och fixturen skulle alltså ge `StartTimedOut`. Avbrottet kom innan containern hunnit skapas. Testet kan därför bli rött på oförändrad kod när Docker är belastat, till exempel av andra databastest i samma körning. Förprovet med "tio gånger i rad" körs utan sådan belastning och fångar det inte.
**Varför:** Gränsen 10 s valdes ur hur lång tid en död container tar i ett obelastat prov, och ingen mätte hur lång tid det tar att skapa containern när andra containrar startas och städas samtidigt.
**Regel framåt:** Ett test som bygger på att en container hinner skapas före en tidsgräns förprövas i samma sammanhang som det körs i (hela filtret i mutationsposten, inte testet ensamt), minst tio gånger, och loggen visar tiden till `Created` för varje körning. Testet asserterar att containern skapats (t.ex. att exitkoden kunde läsas) innan det asserterar vilken rad i feltabellen som gäller. Annars skrivs gränsen så att den ger minst fem gånger den längsta uppmätta tiden till `Created`.

### 2026-12-03 — arkitektur (P9, 2.2, D172): regeln om ogiltig körning gör körningar i följd ogiltiga, eftersom ryuk från förra körningen finns kvar i cirka 10 s
**Vad gick fel:** D172 (3b34456) säger att en körning i `forprov-samling`, `k6`, `mut-matt`, mutationsloggarna och K37c är ogiltig om `docker ps -a` före körningen visar andra containrar än ryuk från samma körning. K37c-kommandot kör ändå tio `dotnet test` direkt efter varandra, utan väntan. Granskarens prov 2026-12-03 (Testcontainers 4.17.0) visade `testcontainers/ryuk:0.14.0 Up 4 seconds` direkt efter att processen avslutats, `Up 11 seconds` efter 6 s, `Dead` efter 10 s och ingen container efter 15 s. Ordagrant läst blir alltså körning 2–10 ogiltiga, och regeln säger inte heller vad som händer med en ogiltig körning som föll.
**Varför:** Regeln skrevs ur hur Docker ser ut före den första körningen, och ingen körde två körningar i följd och läste `docker ps -a` mellan dem.
**Regel framåt:** En regel som gör körningar ogiltiga efter Dockers tillstånd anger en väntan före varje körning: `docker ps -a -q` ska vara tom, prövat var 2:a sekund i högst 60 s, och raden `DOCKER-FÖRE <i> <antal> <sekunder>` skrivs i loggen. Varje ogiltig körning står kvar i loggen med sin utdata, och loggen slutar med `GILTIGA <n> OGILTIGA <k>`. En ogiltig körning som föll redovisas för granskaren och tas inte bort.
