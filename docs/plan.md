# Plan: Grannbo – bokningssystem för bostadsrättsföreningar, byggt i sex faser enligt PROMPT-grannbo.md

Källa: `PROMPT-grannbo.md` (specen). Antaganden, beslut och frågor finns i
`docs/decisions.md`, och krav per uppgift i `docs/ARKITEKTUR.md` avsnitt 11.
Varje uppgift bockas av här när den är klar.

## Lärdomar som gäller här

Varje punkt citerar en regel som finns i `LARDOMAR.md`.

- **"Nästa paket startar först när granskarens skriftliga besked (godkänt eller
  tillbaka) om föregående paket finns."** Granskningen görs per arbetspaket.
  Beslutet om det står under "Arbetsgång".
- **"Byggaren fattar inga egna beslut."** Fall som varken specen eller
  `docs/ARKITEKTUR.md` avgör lämnas tillbaka till arkitekten.
- **"Ändras vad ett paket ska leverera skrivs hela paketets rad i `docs/plan.md`
  om, både 'Uppgift' och 'Klar när', i samma ändring."** Det gäller också när
  `docs/ARKITEKTUR.md` ändrar en leverans. Därför hänvisar raderna nedan till
  arkitekturens avsnitt i stället för att upprepa detaljer.
- **"Ett kommando får skrivas in i `docs/ARKITEKTUR.md`, README, CI eller
  `package.json` först när det har körts i den här miljön med exit 0."** Gäller
  alla "Klar när" som kräver grönt, även Compose (1.4) och Lighthouse (1.23).
- **"Den körning som redovisas ska vara den sista"** och **"Varje körning en
  agent startar har en yttre tidsgräns".**
- **"ett skapande-nummer högre än uppgiftens eget är ett fel"** (posten om
  förkrav). Därför skapade 1.5b app-skalet före heron, och Playwright
  installerades i 1.8. Kraven i 1.12 gäller bara herons egna filer.
- **"Varje förutsättning som kräver att något installeras eller att användaren
  gör något skrivs som en F-fråga ... och planen anger vad som händer med
  paketordningen."** Docker besvarades i A12. Docker fanns inte när 1.3 blev
  klar, och paketordningen som då gällde står under "Arbetsgång". Docker
  Desktop 29.9.3 fanns 2026-11-22.
- **"det körs fem gånger i rad direkt efter startkommandot med EXIT=0 varje
  gång"** och **"En uppgift med K-kommandon lämnas till granskaren först när
  avsnitt 12 har en rad per K-id med datum, commit, sista körningens utdata och
  `EXIT=<kod>` ordagrant"** (posterna om P2b, 2026-11-22). Gäller 1.4 och är
  skälet till dess "Klar när".
- **"Repo-URL:en får bara stå i `docs/decisions.md` F4."** Lokala sökvägar med
  användarnamn skrivs aldrig i en fil som kan checkas in. Det följer av
  posten om användarnamn.
- **"En textspärr ... har ett avsnitt 'Det spärren inte fångar'."** Gäller
  spärren i 1.21.
- **"Skriv ingen tredje kopia av ett mönster eller en hjälpare; gör en
  gemensam."** Gäller illustrationerna med `role="img"`, `Badge`
  `Illustration` och bildtext: 1.15 har två, och 1.16 lägger till en tredje.
  D108 avgjorde det med den delade `IllustrationFigure` i 1.16.
- **"När specen säger att en typ, konstant eller funktion 'finns', körs
  `git show <diffbas>:<fil> | grep -c "<namn>"` innan raden skrivs"** och
  **"Byggaren som hittar en sådan lucka lämnar den till arkitekten"** (posten
  från 2026-11-29 om `NotificationExample`). Gäller specen och bygget av 1.17
  och senare.
- **"Ett test som kan bli rött på oförändrad kod är ett fel."** Gäller testet
  `ger upp efter 10 s om en sektion aldrig laddar`, som fallerade under last i
  1.16, och hela testsviten, som i 1.17 får gemensamma tidsgränser och
  väntar på det som sätts i en effekt.

## Arbetsgång

- Varje uppgift: implementera → tester → bygge, lint och test gröna → från
  1.8 täckning (K29) för nya och ändrade filer enligt `docs/ARKITEKTUR.md` 5.1
  och avsnitt 11 → bocka av här → en git-commit i formen
  `typ(område): beskrivning`.
- **Beslut (granskning per arbetspaket):** Fas 1 är indelad i arbetspaketen
  P0–P8 med flera commit-stora uppgifter i varje. `granskare` körs efter varje
  arbetspaket, inte efter varje commit. Skälet är att uppgifterna i ett paket
  hör ihop och bara kan bedömas tillsammans. Nästa paket startar först när
  granskarens skriftliga besked finns.
- **Beslut (Docker, A12):** Användaren installerar Docker Desktop själv. Docker
  fanns inte när 1.3 blev klar (koordinatorn 2026-11-20), så 1.3 blev ensam
  P2, och 1.4 blev ett eget paket, P2b. P3 och senare paket startade under
  tiden. Docker Desktop 29.9.3 fanns 2026-11-22 (`docs/ARKITEKTUR.md`
  avsnitt 12). 1.4 byggdes i commit 62777bc (2026-11-22) och godkändes inte
  i första granskningen. K16 gav EXIT=52 i 5 av 5 körningar direkt efter K15,
  och K16 ändrades därefter (D61). Med D61:s kommando gav beviset för K16 fem
  `EXIT=0` av fem. Omgranskningen visade sedan att omförsöken i K16 inte
  rymdes i den yttre tidsgränsen. K16 ändrades då igen, och kontrollen K30
  lades till (D63). Med K16 från D63 kördes beviset för K16, K14–K17 och K30
  om 2026-11-22, både av byggaren och av granskaren, med samma utfall:
  beviset gav fem `EXIT=0` av fem, K14–K17 gav EXIT=0 var, och K30 gav
  EXIT=28 efter 38 s (`docs/ARKITEKTUR.md` avsnitt 12). Granskaren godkände
  1.4 (P2b) 2026-11-22, och 1.4 bockades av.
- Efter varje fas stannar vi och sammanfattar. Användaren godkänner innan
  nästa fas planeras i detalj.

## Faser

- [ ] **Fas 1 – Grund + landningssida.** Monorepo, Docker Compose, CI, design
      tokens, komponentbibliotek och komplett landningssida med drönarvideo-hero.
      *Klar när (specen):* landningssidan är responsiv, och Lighthouse ger ≥ 90
      på Performance, Accessibility, Best Practices och SEO.
- [ ] **Fas 2 – Backend + databas.** Domänmodell, EF Core-migrationer,
      seed-data, regelmotor med tester och boknings-API.
      *Klar när (specen):* alla regeltester och samtidighetstestet går igenom.
- [ ] **Fas 3 – Inloggning.** Demo-inloggning, JWT och BankID-testmiljö.
      *Klar när:* specen anger inget (F3).
- [ ] **Fas 4 – Webbappen.** Bokningskalender per lokal, mina bokningar,
      avbokning och adminpanel (regler, godkännanden, bilduppladdning,
      utskick). *Klar när:* specen anger inget (F3).
- [ ] **Fas 5 – Mobilappen.** Inloggning, boka, mina bokningar, avbokning och
      push-notiser. Expo sätts upp här (A7). *Klar när:* specen anger inget (F3).
- [ ] **Fas 6 – Driftsättning.** Produktionsdatabas, objektlagring + CDN,
      domän (grannbo.se), HTTPS och felövervakning (Sentry).
      *Klar när:* specen anger inget (F3).

Faserna 2–6 bryts ner först när föregående fas är godkänd.

## Fas 1 – uppgifter

Uppgifterna körs i tabellens ordning. 1.5b har samma namn som i
`docs/ARKITEKTUR.md` men körs efter 1.11, eftersom den använder `Logo` (1.8) och
`EmptyState` (1.10).

| # | Klar | Uppgift | Agent | Klar när |
|---|------|---------|-------|----------|
| **P0** | | **Arkitektur för Fas 1** | | |
| 0.1 | [x] | `docs/ARKITEKTUR.md` för Fas 1, byggd på specen, A1–A13 och F1–F8. Kontrollen att .NET 10-SDK finns lokalt (A8, K1) kördes av koordinatorn 2026-11-20, och arkitekten klistrar in utdatan. | Arkitekt | Varje uppgift 1.1–1.24 och 1.5b har krav i avsnitt 11, och ingen uppgift använder något som en senare uppgift skapar. Utdatan från K1 står inklistrad i `docs/ARKITEKTUR.md`. |
| **P1** | | **Repo-grund** | | |
| 1.1 | [x] | Monorepo-skelett: `/api`, `/web`, `/mobile` (bara README, A7), `/docs` och en README-stomme i roten. | Byggare | Strukturen följer specens avsnitt 1, utom `docker-compose.yml`, som kommer i 1.4. Commit gjord. |
| 1.2 | [x] | `.gitignore` (.NET, Node, `.env`, user-secrets, certifikat, katalog för utredningsskript) och `.env.example`. | Byggare | Fejkade filer av varje ignorerad sort syns inte i `git status`. `.env.example` innehåller bara namn och platshållare. Commit gjord. |
| **P2** | | **Backend-skelett och Compose** (se beslutet om Docker) | | |
| 1.3 | [x] | Minimalt .NET 10-lösningsskelett med projekten Domain, Application, Infrastructure och Api enligt Clean Architecture, ett hälsoendpoint och ett xUnit-test för det. | Byggare | Bygge och test ger exit 0 (utdata inklistrad). Projektreferenserna går bara inåt. Commit gjord. |
| 1.4 | [x] | `api/Dockerfile`, `api/.dockerignore` och `docker-compose.yml` med PostgreSQL och API enligt `docs/ARKITEKTUR.md` 5.3 (P2b). Användaren installerade Docker Desktop (A12), version 29.9.3 fanns 2026-11-22. Byggd i commit 62777bc (2026-11-22) och inte godkänd i första granskningen: K16 gav EXIT=52 i 5 av 5 körningar direkt efter K15, och K16 ändrades därefter (D61). Med D61:s kommando gav beviset för K16 fem `EXIT=0` av fem. Omgranskningen visade att omförsöken i K16 inte rymdes i den yttre tidsgränsen, och K16 ändrades igen, med den nya kontrollen K30 (D63). Med K16 från D63 kördes beviset för K16, K14–K17 och K30 om 2026-11-22, av byggaren och av granskaren, med samma utfall: beviset gav fem `EXIT=0` av fem, K14–K17 gav EXIT=0 var, och K30 gav EXIT=28 efter 38 s. Granskaren godkände 1.4 2026-11-22. | Byggare | Kraven i "Beviset för K16" och i K30 ("Kontrollen av K16 mot stoppad stack") i `docs/ARKITEKTUR.md` 5.1 (D61, D63) är uppfyllda med K16 från D63. K14, K15, K16, K17 och K30 har körts en gång var enligt 5.1, och varje körnings utdata och `EXIT=<kod>` står ordagrant på en egen rad per K-id i avsnitt 12. Inga hemligheter i filen, bara variabler från `.env`. Commit gjord. |
| **P3** | | **Webbgrund och CI** | | |
| 1.5 | [x] | Webben: Vite + React + TypeScript + Tailwind, lint, Vitest och Testing Library. Ingångspunkten `main.tsx` och `App` med ett första test. | Byggare | `build`, `lint` och `test` ger exit 0 (utdata inklistrad). Commit gjord. |
| 1.6 | [x] | GitHub Actions CI: bygg, lint och test för `/api` och `/web` på varje PR. | Byggare | Ett körningsresultat från GitHub är grönt (fjärrepot enligt F4). Commit gjord. |
| **P4** | | **Designgrund** | | |
| 1.7 | [x] | Design tokens i Tailwind-konfigen: färger (A1, A11), typsnitten Fraunces och Inter självhostade (A2), avstånd och radier, med `tokens.css`, `index.css` (bas-stil för `body`) och `main.tsx` ordagrant enligt `docs/ARKITEKTUR.md` 4.6. Testhjälparen `tests/support/contrast.ts` med feltabellen C1-C9 i 4.2 och egen testfil `tests/support/contrast.test.ts`, kontrasttestet `tests/tokens-contrast.test.ts` (4.2) och spärren mot externa typsnittsvärdar `tests/fonts-local.test.ts` (4.3). Dessutom typkontroll av `tests/`, `e2e/` och `playwright.config.ts` (nya `tsconfig.test.json`, ändrade `tsconfig.json` och `tsconfig.node.json`) och ESLint-regler med Node-globaler för `.js`/`.mjs`, med exakt det innehåll som står i `docs/ARKITEKTUR.md` 5.1 ("Typkontroll och lint av alla kataloger (1.7)"). `tsconfig.test.json` checkas in i samma commit som första filen i `tests/`. | Byggare | `tokens-contrast.test.ts` visar WCAG AA-kontrast för paren i `docs/ARKITEKTUR.md` 4.2 och X1 < 3. `contrast.test.ts` prövar varje rad C1-C9 med hela meddelandet. Typsnitten laddas lokalt, inte från en tredje part: `fonts-local.test.ts` är grön och föll (EXIT≠0) för varje mutation i 4.3, och paketens `font-family`, `license` och export av `./index.css` är redovisade (4.3). K27 ger EXIT≠0 med `TS2322` för varje fall (`src/`, `tests/`, `e2e/`, `vite.config.ts`, `playwright.config.ts`), K28 ger EXIT≠0 med `no-unused-vars` och utan `no-undef`, och därefter ger K8–K11 EXIT=0 i `web/` (utdata inklistrad). Commit gjord. |
| 1.8 | [x] | Logotypen som SVG och favicon enligt `docs/ARKITEKTUR.md` 4.5, med favicon-raden i `index.html` (7.10). Källan var `grannbo-logo.png`, enligt användarens beslut 2026-11-22 (A15): en liggande logotyp med märket till vänster och ordmärket "Grannbo" till höger, utan tagline. `Logo` byggdes som ett enda `<svg>` med ordmärket som `<text>` bara i `variant="full"`, och favicon är bara märket (D69). Måtten togs i `docs/brand/logo-source.png` enligt 5.1, "Måttabellen" (D70). Husets alla fem hörn rundades med en gemensam radie enligt 5.1, "Huset" (D73), och husets form prövades på `d` utan rendering enligt samma avsnitt (D76). `docs/brand/logo-source.png` ersattes med en byte-identisk kopia av källan, och `docs/brand/logo-source.pdf` togs bort (D71). Ordmärket sattes i Inter enligt användarens svar på F9 2026-11-23, med talen framräknade enligt 5.1, "Ordmärket" (D72), och vikten valdes som heltal enligt samma avsnitt (D74). Ordmärket mättes på den duk och med de kantkrav, det tak för teckenavståndet och de kontroller mot PNG:n och `viewBox` som samma avsnitt anger (D75). Kvar från tidigare varv: Playwright (D56), täckningspaketet och skriptet `test:coverage` enligt 5.1, "Täckning, K29" (D54, D66), `*.pdf binary` i `.gitattributes` (avsnitt 10, D57), `setup.ts` från 1.8 (5.1, D60) och fallen för `\b` i `tests/logo-colors.test.ts` (4.5, D65). Allt som skulle redovisas kördes enligt "Mutationerna i 1.8" och "Beviset för 1.8, tredje varvet" i 5.1, med Kodkravet och mutationsskriptet enligt D77. Historik: första varvet (commit e5237ad och cca8e39) underkändes i granskningen 2026-11-22. Andra varvet (taglinen enligt A14/D64 och husets mått enligt D68) ersattes av källbytet i A15, och 1.8 gjordes därför om i ett tredje varv. Tredje varvet byggdes i commit ac4a9c4, och alla bevis kördes mot f090452 enligt Kodkravet i 5.1 (D77). Granskaren godkände 1.8 2026-11-23. | Byggare | Villkoren är desamma som i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.8: (1) Ordmärket är ett `<text>` i Inter (F9 besvarad 2026-11-23, D72) med vikt, storlek, läge och vid behov teckenavstånd framräknade med reglerna i 5.1, "Ordmärket". Vikten är ett heltal valt med grovsökning och halvering, och avvikelsen för den valda vikten ligger inom gränsen i D74; nås gränsen inte lämnas det tillbaka till arkitekten. Varje mätrendering uppfyller kantkravet på mätduken, teckenavståndet ligger inom taket, bokstäverna har inte vuxit ihop, ordmärkets högerkant går inte längre utanför `viewBox` än 5.1 tillåter, stamtjockleken i slutlig storlek ligger inom gränsen, och två renderingar av den valda vikten är byteidentiska (5.1, "Ordmärket", D75). Beviset i 5.1 visar att typsnittet laddades, att ordmärket ligger inom sin tolerans och att den negativa kontrollen ger minst en rad utanför, och arkitekten har fört in talen i 4.5. (2) `Logo.tsx` har gränssnittet och strukturen i 4.5: ett `<svg>`, ordmärket bara i `full` och ingen tagline (A15, D69). SVG:n använder bara tokenfärger och har en tillgänglig titel, och `favicon.svg` är bara märket med samma geometri. (3) `Logo.test.tsx` kräver punkterna i 4.5, de två fallen för `\b` i 4.5 ger en tom lista (D65), och textkontrollen i 5.1 ger ingen träff. (4) Loggen `mutationer` uppfyller kraven i 5.1, "Mutationerna i 1.8" (D77): alla mutationer kördes, ingen överlevde, och varje mutation föll med rätt testfil bland de fallerade. (5) Källfilen, kopian i `docs/brand/`, SHA256 och kontrollerna av PNG:n i git uppfyller kraven i 5.1 och avsnitt 10 (A15, D71). (6) Måttabellen med skala och origo enligt D70 har ingen rad utanför toleransen 0,25, och den negativa kontrollen har exakt en. Husets form följer D73, med alla fem hörn rundade med samma radie, och prövas på `d` i både `Logo.tsx` och `favicon.svg` enligt 5.1, "Huset": kommandoföljden och de fem lika radierna stämmer, och husets negativa kontroll med skarpa takfötter visar den avvikande kommandoföljden och en rad utanför toleransen (D76). Formjämförelsen har en rad per form för märket och för ordmärket, och färgjämförelsen har en rad per yta, även ordmärket, utan diff (5.1, D70, D73, D76). (7) Varje körning i "Beviset för 1.8, tredje varvet" som ska vara grön är det, bland dem K8–K11 och K29 med `setup.ts` från 1.8 (D60); K29 uppfyller "Antalet mätta filer", både för det riktiga urvalet och för den felstavade filen (D66); och varje otäckt rad är avgjord som onåbar (borttagen) eller oprövad (test skrivet). (8) Varje logg uppfyller loggkraven i "Beviset för 1.8, tredje varvet" (D67), och Kodkravet i 5.1 ("Beviset för 1.8, tredje varvet", D77) är uppfyllt med loggen `kod-oforandrad`. (9) Arkitekten har fört in utfallen i 4.5 och avsnitt 12, och grep-kontrollen efter åldrade markörer i avsnitt 11 rad 1.8 ger ingen träff som gäller 1.8 utöver den raden själv. Commit gjord. |
| **P5** | | **Komponentbibliotek i `/web/src/components/ui` och app-skal** | | |
| 1.9 | [x] | Button och Input, med `cn` och `ui/index.ts`, byggdes enligt `docs/ARKITEKTUR.md` 6, 6.1 och 6.2 (D78, D80, D82). `react-router` installerades. Beviset kördes enligt 5.1, "Beviset för UI-paketen 1.9, 1.10 och 1.11" och "Mutationerna i 1.9" (D79, D80, D82). Historik: första varvet (commit a7d9587) underkändes i granskningen 2026-11-23, och rättningarna i andra varvet står i D80. Byggarens avstämning av mutationerna mot andra varvet (commit 987460a) visade regler som detektorn inte kunde knyta till en mutation, och mutationsreglerna skrevs då om i D82. Vad det tredje varvet ändrade står i avsnitt 11 rad 1.9. Omgranskningen hittade ett riktigt fel, att två `Input` utan `id` kunde få samma `id`, och det rättades med ett nytt test (D83). Koden är commit 987460a och 8b733b4, och beviset kördes mot 6ee5c1b med `KÖRDA: 66 AV 66`. Granskaren godkände 1.9 2026-11-23 (D83). | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.9 är uppfyllda (D78, D79, D80, D82). Commit gjord. |
| 1.10 | [x] | Card, Badge, Skeleton och EmptyState byggdes enligt `docs/ARKITEKTUR.md` 6.3–6.6, med `ui/index.ts` utökad (D84). Koden finns i commit cb73c11, och beviset kördes mot samma commit. Alla 44 mutationer kördes, och ingen överlevde. Utfallen står i avsnitt 12. Granskaren godkände 1.10 2026-11-23 (D83). | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.10 är uppfyllda (D79, D82, D83, D84). Commit gjord. |
| 1.11 | [x] | Toast, `toastContext.ts`, Accordion och ikonerna `ChevronDownIcon` och `CloseIcon` byggdes enligt `docs/ARKITEKTUR.md` 6.7 och 6.8. Dessutom lades `@source not` för testfilerna till i `styles/index.css` och klasstestet i `EmptyState.test.tsx` (D85). Toast-testerna använder falska timrar enligt D86. Toast fick en övre gräns för `durationMs`, med de två testerna för gränsen och mutationerna enligt 6.7 och 5.1 (D88). Historik: omgång 1 (commit 7d242c3) underkändes i granskningen 2026-11-23, eftersom ett för stort `durationMs` stängde notisen direkt (D88). Rättningen gjordes i commit 1e1c414, så koden finns i 7d242c3 och 1e1c414. Beviset (omgång 2) kördes mot 718728c. Alla 75 mutationer kördes, och ingen överlevde. Granskaren godkände rättningen 2026-11-24 (D83). | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.11 är uppfyllda (D79, D82, D83, D85, D86, D88). Commit gjord. |
| 1.5b | [x] | App-skal byggdes enligt `docs/ARKITEKTUR.md` 5.7 (D87): routern med `/`, `/demo` och 404-sidan, `SiteHeader` med hoppa-länk och logotypen som länk till startsidan och utan `<nav>`, `LandingPage`, det delade skalet `MessagePage` för `/demo` och 404, och `useDocumentTitle` för sidtiteln. `/` använder `tone="onLight"` i 1.5b, eftersom heron inte fanns än; 1.12 byter till `onDark`. `/integritet` läggs till i 1.19. Koden finns i commit 09585fd. Första körningen av beviset visade att K29-kontrollen i 5.1, "Antalet mätta filer", underkände kod utan grenar, och kontrollen ändrades (D89). Beviset kördes sedan om mot b281b7a. Alla 29 mutationer kördes, och ingen överlevde. Utfallen står i avsnitt 12. Granskaren godkände 1.5b 2026-11-24 (D83). Not: `/demo` togs bort i 1.12 andra varvet (A17, D93). | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.5b är uppfyllda (D79, D82, D83, D85, D87, D89). Commit gjord. |
| **P6** | | **Landningssida, del 1** | | |
| 1.12 | [x] | Hero med användarens video byggdes enligt `docs/ARKITEKTUR.md` 7.1 och "Testerna i 1.12" (D90, D91, D93, D95, D96, D97). Videon är användarens egen film (A16). Hero-filerna `hero-drone.webm`, `hero-drone.mp4` och `hero-poster.jpg` konverterades från den med `make-hero.mjs` och K31 (avsnitt 8, "Hero-videon, skriptet", D81, D91); avsnitt 8 gällde här bara hero-filerna. Originalet checkades inte in, och platshållarvideon och platshållarpostern i A4 utgick (A16). Bara postern visas vid reducerad rörelse eller långsam anslutning, och inget i heron lazy-loadas (7.1, D90). `/` använder `tone="onDark"` (D90). Andra varvet (D93): en inaktiv "Logga in" (`LoginButton`) i heron och i sidhuvudet ersatte "Testa demon" (A17); `/demo` och `DemoPlaceholderPage` togs bort, så att `/demo` ger 404-sidan; pausknappens tillstånd lades i `HeroVideo`; autoplay sätts när videon monteras; och testerna från granskningens fynd i 1.5b flyttades hit från 1.13. Tredje varvet (D95): sidhuvudet rättades så att det ryms vid 320 px, enligt 5.7 och 7.1. Efter byggarens avstämning tillkom mutationen H96 för `shrink-0` i `LOGO_LINK_BASE`, och `bredd-320.mjs` fick en ny start av preview (D96). H95 fick ett eget test i `Hero.test.tsx`, `Logga in kommer före Se hur det fungerar`, och mutationerna kördes med `timeout 240` per post och `timeout 28800` för hela körningen; en körning med EXIT=124 är ogiltig och körs om i sin helhet (D97). Mediefilerna ändrades inte, så K31 och K21 kördes inte om, och användarens godkännande av loopen gällde fortfarande. Historik: första varvet (kodcommit 3ebdf6f) underkändes i granskningen 2026-11-24, eftersom pausknappen fastnade när videon monterades om, och användaren bytte samma dag demon mot "Logga in" (A17). Andra varvet (kodcommit 0595c9e) underkändes i granskningen 2026-11-24, eftersom sidhuvudet flödade över vid 320 px (WCAG 1.4.10, D95). Tredje varvets kod är commit bcbe533 och 43115bc, och beviset kördes mot 43115bc med `KÖRDA: 94 AV 94` och 395 test som passerade. Utfallen står i avsnitt 12 (commit 8442950). Granskaren godkände 1.12 2026-11-24 (D83). | Byggare | Villkoren (1)–(7) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.12 är uppfyllda för tredje varvet (A16, A17, D79, D81, D82, D83, D85, D89, D90, D91, D92, D93, D95, D96, D97), bland dem att användarens godkännande av loopen gäller. Lokalbilderna kommer i 1.14 och `og-image.jpg` i 1.21. Commit gjord. |
| 1.13 | [x] | Sektionen Så fungerar det, lazy-laddad, byggdes enligt `docs/ARKITEKTUR.md` 6.9 och 7.2 och "Testerna i 1.13" (D92): tre steg med ikoner (Logga in med BankID → Välj lokal → Boka) och `LandingPage` med `LazySection`. Autoplayen och testerna från granskningens fynd i 1.5b flyttades till 1.12 andra varvet (D93). Andra varvet (D99): `LandingPage` rullar en gång vid montering till elementet vars `id` är lika med hashen (7.2), med fyra nya test i `LandingPage.test.tsx` (7.2, "Testerna i 1.13"); mutationerna S53–S58 lades till, så att m = 48; och beviset fick loggarna `detektor-prov`, `ankare`, `ankare-fore`, `d-id` och `d-id-fore` (5.1, "Bara i 1.13"). Mutationsskriptet följde reglerna från D98, och ingen post slutade med EXIT=124 (D97). Diffbasen för mutationerna var 1.12:s sista kodcommit under `web/`, 43115bc från tredje varvet (D95). Historik: första varvet (kodcommit 861ea17, `KÖRDA: 42 AV 42`) underkändes i granskningen 2026-11-25, eftersom en delad länk till `/#sa-fungerar-det` öppnade sidan högst upp och loggen för självtestet `PROBE=1` saknades (D98); första varvets bevis är ersatt. Andra varvets kod är commit 36dc8cb, och beviset kördes mot 36dc8cb med `KÖRDA: 48 AV 48` och 436 test som passerade. Utfallen står i avsnitt 12, raden "Så fungerar det 1.13". Granskaren godkände 1.13 2026-11-25 (D83). | Byggare | Villkoren (1)–(7) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.13 är uppfyllda för andra varvet (D83, D92, D93, D95, D97, D98, D99). Commit gjord. |
| 1.14 | [x] | Sektionen Lokalerna, lazy-laddad, med lokalbilderna, byggdes enligt `docs/ARKITEKTUR.md` 6.9 (`ResponsiveImage`), 7.3 och "Testerna i 1.14" (värdena enligt D28), avsnitt 8 för lokalbilderna och README:n för 1.14 (D101): kort för tvättstuga, bastu och festlokal med bild och de viktigaste reglerna, `Premises` lat i `LandingPage` efter `sa-fungerar-det`, och `make-placeholders.mjs` med skriptet `media:placeholders`. Rullningen till ankaret väntar tills inget omslag har `aria-busy="true"` och avbryts om användaren hinner rulla, tabba eller klicka först (7.3, D102). Detektorn hoppar över strängar för regel 5, och testet för P53 har en grind (D103). Andra varvet (D105): `LazySection` fick felgränsen `LoadErrorBoundary` och felrutan, `App.tsx` fick `errorElement: <RouteErrorPage />`, `RouteErrorPage.tsx` skapades och `LandingPage.tsx` fick `SCROLL_WAIT_MS`; mutationerna P67–P89 lades till, så att m = 89; K29-urvalet fick `N=7`; och beviset fick loggarna `chunkfel` och `chunkfel-fore`, där `chunkfel` bara räknade appens observatör och lyssnare (D106). Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.14" och "Mutationerna i 1.14" (D79, D82, D98), med `timeout 240` per post (D97) och datorn vaken under `mutationer` (D100). Diffbasen för mutationerna var 1.13:s sista kodcommit, 36dc8cb. Historik: byggaren stoppade det första bygget (7b2a0a9) och koden för D102 (68df7dc) i beviset. Första varvet (kodcommit affaa14, `KÖRDA: 66 AV 66`) underkändes i granskningen 2026-11-26, eftersom hela startsidan försvann när en lat chunk inte gick att hämta (D105); första varvets bevis är ersatt. Andra varvets kod är commit 4ce258c, och beviset kördes mot 822bdbe med `KÖRDA: 89 AV 89` och 535 test som passerade. Utfallen står i avsnitt 12, raden "Lokalerna 1.14" (commit ccb31e7). Granskaren godkände 1.14 2026-11-26 (D83). | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.14 är uppfyllda för andra varvet (D28, D79, D82, D83, D97, D98, D99, D100, D101, D102, D103, D105, D106). Commit gjord. |
| 1.15 | [x] | Sektionen För styrelsen, lazy-laddad, byggdes enligt `docs/ARKITEKTUR.md` 7.4 och "Testerna i 1.15", med `BoardIllustration` och `ForBoardContent` i 3.1 (D107): rubrik, ingress, listan och två illustrationer av adminpanelen i HTML/CSS utan rasterbilder. `ForBoard` laddas lat i `LandingPage` direkt efter `lokalerna`, och `content.ts` fick `BoardIllustration`, `ForBoardContent` och `FOR_BOARD`. `ankare` (D102) och `chunkfel` (D105, D106) utökades med För styrelsen. Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.15" och "Mutationerna i 1.15" (D79, D82, D98, D103), med `timeout 240` per post (D97) och datorn vaken under `mutationer` (D100). Diffbasen för mutationerna var 1.14:s sista kodcommit, 4ce258c. Koden och beviset är commit 0d35070, med `KÖRDA: 34 AV 34` och 562 test som passerade. Andra sessioner körde tester på datorn under `mutationer`; avvikelsen godtogs utan omkörning, med skälen i avsnitt 12. Utfallen står i avsnitt 12, raden "För styrelsen 1.15" (commit bbb823b). Granskaren godkände 1.15 2026-11-26 (D83). Granskarens två fynd för illustrationerna, märkta "nästa uppgift", rättades i 1.16. | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.15 är uppfyllda (D79, D82, D83, D97, D98, D100, D102, D103, D105, D106, D107). Commit gjord. |
| **P7** | | **Landningssida, del 2** | | |
| 1.16 | [x] | Sektionen Mobilappen, lazy-laddad, och den delade illustrationen byggdes enligt `docs/ARKITEKTUR.md` 7.5 med "Den delade illustrationen" och "Testerna i 1.16", med `MobileAppContent` i 3.1 (D108): rubrik, ingress och en telefonmockup i HTML/CSS med notiserna ordagrant från specens avsnitt 5. `MobileApp` laddas lat i `LandingPage` direkt efter `for-styrelsen`, och `content.ts` fick `MobileAppContent` och `MOBILE_APP`. Granskarens fynd från 1.15 och den tredje kopian rättades enligt D108: ytans innehåll och `Badge` fick `aria-hidden="true"`, och `ForBoard` och `MobileApp` använder den delade `IllustrationFigure`. `ankare` (D102) och `chunkfel` (D105, D106) utökades med Mobilappen, som i 1.15 (D107). Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.16" och "Mutationerna i 1.16" (D79, D82, D98, D103), med `timeout 240` per post (D97) och datorn vaken under `mutationer` (D100). Diffbasen för mutationerna var 1.15:s sista kodcommit, 0d35070. Koden och beviset är commit 15cfc5b, med `KÖRDA: 53 AV 53` och 590 test som passerade. Ett annat projekt belastade datorn under `mutationer`, och användaren valde att köra ändå; regeln om belastning ändrades efteråt (D109). Testet `ger upp efter 10 s om en sektion aldrig laddar` fallerade vid M16, som inte kan påverka det, och lämnades som instabilt till 1.17. Under körningen visade sig två saker i specen vara fel och rättades efteråt: `NotificationExample` fanns inte i `content.ts`, och M40–M48 blev extra-poster. Utfallen står i avsnitt 12, raden "Mobilappen 1.16". Granskaren godkände 1.16 2026-11-26 (D83). | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.16 är uppfyllda (D79, D82, D83, D97, D98, D100, D102, D103, D105, D106, D107, D108, D109). Commit gjord. |
| 1.17 | [ ] | Sektionen Prisplan, lazy-laddad, och det instabila testet från 1.16, enligt `docs/ARKITEKTUR.md` 7.6 med "Det som finns och det som läggs till", "Testmiljöns tidsgränser", "Väntan på det som sätts i en effekt", filerna och "Testerna i 1.17", och `PricingTier` och `PricingContent` i 3.1 (D110). Innehållet följer F6, märkt som exempel och utan betalningsväg (A10, D27), och nivåerna har ingen knapp och ingen länk (A17, D93). `Pricing` laddas lat i `LandingPage` direkt efter `mobilappen`, och `content.ts` får `PricingTier`, `PricingContent` och `PRICING`. Testet `ger upp efter 10 s om en sektion aldrig laddar` i `LandingPage.test.tsx`, som fallerade vid M16 i 1.16 fast mutationen inte kunde påverka det (D109), görs stabilt enligt 7.6 (D110): `Premises` laddas före grinden. Gemensamma tidsgränser för hela testsviten (D111): `configure({ asyncUtilTimeout: 5_000 })` i `src/test/setup.ts` och `testTimeout: 20_000` i `vite.config.ts`, med testen i `src/test/setup.test.ts`, och testets egna konstanter från D110 tas bort. Väntan på det som sätts i en effekt (D112): varje kontroll av något som sätts i en effekt, efter `find*` eller `waitFor`, görs i `waitFor`, det vill säga de två kontrollerna av `aria-busy` i `LandingPage.test.tsx` och kontrollen av `document.title` i `App.test.tsx`. K29-urvalet (D113): `N=3` utan `setup.ts`, eftersom Vitest alltid utesluter setupfiler från täckningen; `<k>` är fortfarande 9dd51e5, och loggarna körs om med samma `HEAD` (5.1, "Bara i 1.17"). Historik: första bygget (f0bb40f) klarade målet i alla tio körningarna i `instabil`, men i två körningar föll andra test med `Unable to find role="heading"` (D111). Andra bygget (f509cfb) gav `FAILED 0` i körning 2–10, men körning 1 föll på en synkron kontroll av `aria-busy` efter en asynkron laddning (D112). Mot 9dd51e5 var allt grönt utom `k29`, som med `N=4` gav `3 files fully covered.` och `K29-FILER EXIT=1` (D113). Loggarna mot f0bb40f och f509cfb är ersatta. Varje typ, konstant, funktion och klass som specen säger finns är sökt i diffbasen med loggen `finns` (posten från 2026-11-29), och en lucka som byggaren hittar lämnas till arkitekten i stället för att fyllas i. `ankare` (D102) och `chunkfel` (D105, D106) utökas med Prisplan, som i 1.15 och 1.16 (D107, D108). Beviset enligt 5.1, "Beviset för UI-paketen", "Bara i 1.17", "Mutationerna i 1.17" och "Undantag i 1.17" (D79, D82, D83, D97, D98, D100, D103, D110, D111, D112, D113), med loggarna `finns`, `instabil`, `instabil-fore` och `instabil-fordrojd`, `timeout 240` per post och `timeout 28800` för skriptet (D97), datorn vaken under `mutationer` (D100) och belastning från annat hanterad enligt "Tidsgränser" (D109). Diffbasen för mutationerna är 1.16:s sista kodcommit, 15cfc5b. Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Allt enligt avsnitt 11 rad 1.17. | Byggare | Villkoren (1)–(8) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.17 är uppfyllda (D27, D79, D82, D83, D93, D97, D98, D100, D102, D103, D105, D106, D107, D108, D109, D110, D111, D112, D113). Bland dem: `finns` kördes före kodningen med en rad `ok` per post, `FEL: 0` och EXIT=0, och ingen definition lades till utanför blocken i 7.6; `Pricing.tsx`, `content.ts` och `LandingPage.tsx` har innehållet i 7.6 ordagrant, `src/test/setup.ts` och `vite.config.ts` har innehållet i 7.6, "Testmiljöns tidsgränser", och `oforandrade` ger EXIT=0; testen i 7.6, "Testerna i 1.17", bland dem `src/test/setup.test.ts`, har namnen ordagrant och klasslistorna som literaler; i `LandingPage.test.tsx` är bara de test ändrade som 7.6 anger, testet för att ge upp har inga egna gränser, och de två kontrollerna av `aria-busy` görs i `waitFor`; i `App.test.tsx` är bara kontrollen av `document.title` i `waitFor` och importen av `waitFor` ändrade; loggarna finns i `.scratch/1.17/`, alla utom `finns`, `instabil-fore` och `instabil-fordrojd` med samma `HEAD` och `ÄNDRADE: 0`, och Kodkravet gäller med `<k>` = 1.17:s sista commit under `web/`; `ankare` har 30 rader `ok` och `FEL: 0`; `chunkfel` har `ok` i alla tio fallen (i `aldrig` med `OBS 1 DISC 1 ADD 4 REM 4`), `FEL: 0` och EXIT=0; `instabil` mot `<k>` gäller hela sviten och har tio körningar under last med `FAILED 0 GER-UPP passed … ok`, alltså inget test i sviten fallerat i någon körning, ingen rad `FALLERAT`, `FEL: 0` och EXIT=0; `instabil-fore` (testet i 15cfc5b med fördröjning) ger `1 failed` och EXIT=1, och `instabil-fordrojd` (testet i `<k>` med samma fördröjning) ger `1 passed` och EXIT=0; `k29` har en `--coverage.include` per fil i urvalet, och `k29_filer` med `N=3` ger `K29-FILER EXIT=0`, utan `setup.ts` (D113), och ingen rad är otäckt; `mutationer` har diffbasen 15cfc5b, `REGEL UTAN ID: 0`, `UNDANTAGSTABELL: 0 undantag`, `ÖVERLEVDE: 0` och `KÖRDA: 38 AV 38`, alltså m = 38, ingen post med EXIT=124 eller `EJ KÖRD`, och varje `TESTNAMN` är ett test som postens mutation kan påverka (D109); `detektor-prov` har en rad som slutar med `-> SAKNAR ID` och `REGEL UTAN ID: 1`; vakenhållningens loggar uppfyller kraven i 5.1 ("Vänteläge"); `d-id` ger EXIT=0; och arkitekten har fört in utfallen i avsnitt 12, raderna K8–K11 och K29 och en rad "Prisplan 1.17", med eventuell belastning under `mutationer` redovisad. Commit gjord. |
| 1.18 | [ ] | Sektionen Vanliga frågor enligt `docs/ARKITEKTUR.md` 7.7, byggd med Accordion. Svaret om inloggning (`logga-in`) nämner BankID och att demo-inloggningen (boende eller styrelse) kommer med inloggningen, som ren text utan länk och utan knapp (F10 besvarad med (a), "Behåll demoknapparna", 2026-11-24; A17, D93). A17 gäller bara landningssidan, så demo-inloggningen i Fas 3 följer specen. | Byggare | Frågorna och svaren följer `docs/ARKITEKTUR.md` 7.7 ordagrant, och testet prövar varje fråga och svar som literal. Svaret på `logga-in` har ingen länk och ingen knapp (F10 besvarad med (a), A17, D93). Svaren motsäger inte specen. Commit gjord. |
| 1.19 | [ ] | Footer: länkar, integritetspolicy (sidan `/integritet` och dess route skapas här), kontakt (hej@grannbo.se) och raden "Grannbo är ett portfolioprojekt. Brf Solgläntan är en fiktiv förening." (A6). `SiteFooter` läggs på `/`, på 404-sidan i `MessagePage` och på `/integritet`; `/demo` finns inte (5.7, D87, A17, D93). | Byggare | Raden står exakt så, och inget namn står i footern. Varje länk går till en sida som finns. Commit gjord. |
| 1.20 | [ ] | `docs/media-credits.md` med licens och källa för varje mediafil under `web/public/media` (`## Media`) och för varje typsnittspaket (`## Typsnitt`), med formatet i `docs/ARKITEKTUR.md` avsnitt 8, och `tests/media-credits.test.ts`. | Byggare | Varje mediafil under `web/public/media` har en rad under `## Media`, och varje rad har en fil. Varje `@fontsource-variable/*`-paket i `dependencies` i `web/package.json` har en rad under `## Typsnitt` med licensen `OFL-1.1`, och varje rad har ett paket. Båda kontrolleras av `media-credits.test.ts` (avsnitt 8). Commit gjord. |
| **P8** | | **Kvalitet och avslut** | | |
| 1.21 | [ ] | SEO och meta (titel, beskrivning, Open Graph med `og-image.jpg`, favicon, robots) och spärren mot påhittade omdömen, riktiga logotyper och riktiga betalningar. | Byggare | Testad. Spärren har ett avsnitt "Det spärren inte fångar". Commit gjord. |
| 1.22 | [ ] | Responsivitetskontroll vid 320, 375, 768 och 1440 px för hela landningssidan och de övriga sidorna enligt `docs/ARKITEKTUR.md` 9.1 (D95). 404-sidan mäts i stället för `/demo` (D93). | Byggare | Ingen vågrät rullning vid någon bredd. Kontrollen är redovisad per bredd och sektion, och fynden är rättade. Commit gjord. |
| 1.23 | [ ] | Lighthouse på en produktionsbyggd landningssida. | Byggare | Performance, Accessibility, Best Practices och SEO ≥ 90 i sista körningen, med rapporten inklistrad. Commit gjord. |
| 1.24 | [ ] | README i roten för Fas 1: vad projektet är, hur man kör lokalt, hur man testar, och `.env.example`. | Dokumentator | Varje kommando i README har körts och gett exit 0. Commit gjord. |

### Fas 1 är klar när

- [ ] Uppgifterna 0.1–1.24 och 1.5b är avbockade, och varje arbetspaket har
      ett skriftligt godkännande från granskaren.
- [ ] Landningssidan är responsiv vid 320, 375, 768 och 1440 px (1.22).
- [ ] Lighthouse ≥ 90 på Performance, Accessibility, Best Practices och SEO
      (1.23).
- [ ] Bygge, lint och test är gröna för `/api` och `/web`, lokalt och i CI.
      `docker compose up` har körts (1.4).
- [ ] Inga hemligheter eller certifikat finns i git, och `.env.example` finns.
- [ ] Inga påhittade kundomdömen, inga riktiga företags logotyper och inga
      riktiga betalningar.
- [ ] Användaren har godkänt fasen.

## Risker

- **Docker installerades inte före 1.4.** Det inträffade: när 1.3 blev klar
  fanns Docker inte (koordinatorn 2026-11-20, `docs/ARKITEKTUR.md` avsnitt 12),
  1.4 blev ett eget paket, P2b, och P3 startade före 1.4. Docker Desktop
  29.9.3 fanns 2026-11-22, och granskaren godkände P2b 2026-11-22.
- **Beviset för K16 kunde ge färre än fem `EXIT=0` trots omförsöken i D61.**
  Ändringen i D61 var okörd när den skrevs in. Det inträffade inte: beviset
  gav fem `EXIT=0` av fem 2026-11-22, både i byggarens körning
  (`docs/ARKITEKTUR.md` avsnitt 12) och i granskarens. Med K16 från D63 gav
  beviset också fem `EXIT=0` av fem.
- **Kodarna i `ffmpeg-static` kunde saknas (K18 i `docs/ARKITEKTUR.md`), och
  då hade 1.12 blockerats.** Det inträffade inte: K18 och K31 kördes i 1.12
  första varvet, och loggarna gällde också andra och tredje varvet, eftersom
  mediefilerna inte ändrades (`docs/ARKITEKTUR.md` avsnitt 11 rad 1.12 och
  avsnitt 12, "Hero 1.12"). Granskaren godkände 1.12 2026-11-24.
- **Hero-videon kan göra Lighthouse Performance < 90.** Videon är användarens
  egen film (A16). Den konverterades i 1.12 enligt avsnitt 8 (D81), och K18,
  K21 och K31 kördes där (`docs/ARKITEKTUR.md` avsnitt 12, "Hero 1.12").
  Om Performance når 90 avgörs i 1.23; ger den sista körningen under 90
  lämnas det tillbaka till arkitekten.
- **Orange accent används som text på ljus bakgrund.** A11 förbjuder det
  (2.39:1). Vi märker det i kontrasttestet i 1.7 och i granskningen av varje
  sektion.
- **Byggaren fyller luckor i specen själv**, till exempel FAQ-texter. Det
  inträffade i 1.16 med `NotificationExample`. Vi märker det när granskaren
  jämför varje text och definition med specen och `docs/ARKITEKTUR.md`.
- **Illustrationernas tillgänglighetsfynd från 1.15 kunde glömmas bort.** Det
  inträffade inte: D108 avgjorde båda fynden och den tredje kopian innan
  specen för 1.16 lämnades till byggaren.
- **Omskrivningen av `ForBoard` i 1.16 kunde ändra det som 1.15 godkände.** Det
  inträffade inte: granskaren godkände 1.16 med `ForBoard.test.tsx` ändrat
  bara enligt 7.5, och `ankare` och `chunkfel` gav `ok` för För styrelsen.
- **Ett instabilt test gör mutationsbeviset ogiltigt under last.** Mutationerna
  körs nu även när annat belastar datorn, och ett test som fallerar fast
  mutationen inte kan påverka det gör posten ogiltig om testet är fall för den.
  Vi märker det på `TESTNAMN`-raderna i loggen `mutationer`. Första bygget av
  1.17 (f0bb40f) visade att andra test än målet också föll under last, så
  sviten fick gemensamma tidsgränser (D111). Andra bygget (f509cfb) föll på
  en synkron kontroll efter en asynkron laddning, så sådana kontroller görs i
  `waitFor` (D112). Loggen `instabil` mäter hela sviten, och `instabil-fore`
  och `instabil-fordrojd` visar om rättningen håller. Fler test i sviten kan
  ha samma mönster; vi märker det om `instabil` fortfarande ger en rad
  `FALLERAT`.
- **De gemensamma tidsgränserna kan dölja en verklig långsamhet.** En längre
  väntan i alla test gör att en komponent som laddar för långsamt kan passera.
  Vi märker det i 1.22 och 1.23, där sidan mäts i webbläsare utan testsvitens
  gränser.
- **Ett K29-urval kan innehålla en fil som verktyget aldrig mäter.** Det
  inträffade i 1.17: `setup.ts` räknades in i `N=4`, men Vitest utesluter
  setupfiler, så `k29_filer` gav EXIT=1 (D113). Vi märker det på att antalet
  i `<n> files fully covered.` är mindre än N.
