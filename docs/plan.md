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
  förkrav). Därför skapar 1.5b app-skalet och `/demo` före heron, och
  Playwright installeras i 1.8. Kraven i 1.12 gäller bara herons egna filer.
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
| 1.8 | [ ] | Logotypen som SVG och favicon enligt `docs/ARKITEKTUR.md` 4.5 (A3, A13), med favicon-raden i `index.html` (7.10). Formen ritas efter mått i den JPEG som är inbäddad i PDF:en, och färgerna jämförs med PNG:n; det finns ingen vektorkälla. Playwright installeras här, där det behövs första gången (D56). Täckningspaketet och skriptet `test:coverage` läggs till enligt 5.1 ("Täckning, K29", D54). `*.pdf binary` i `.gitattributes` (avsnitt 10, D57) och `setup.ts` från 1.8 med borttagen städning i `Logo.test.tsx` (5.1, D60). Första varvet (commit e5237ad och cca8e39) underkändes i granskningen 2026-11-22, och 1.8 görs om i ett andra varv (D64–D68): taglinen i `Logo.tsx` och `Logo.test.tsx` blir "Bokning för föreningar och fastigheter", enligt användarens beslut 2026-11-22 att källbildens text gäller (A14, D64); `\b` i `HEX_COLOR` får sina två testfall i `tests/logo-colors.test.ts` och meningen i filhuvudet (4.5, D65); huset får nya mått i `Logo.tsx` och `favicon.svg`, och måtten jämförs per element med toleransen 0,25 och med origo enligt 4.5 och 5.1, "Måttabellen" (D68); och allt som ska redovisas körs enligt "Mutationerna i 1.8", "Antalet mätta filer" under "Täckning, K29" och "Beviset för 1.8, andra varvet" i 5.1 (D65, D66, D67, D68). | Byggare | Villkoren är desamma som i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.8: (1) SVG:n använder bara tokenfärger och har en tillgänglig titel. (2) Taglinen i `Logo.tsx` och förväntan i `Logo.test.tsx` är "Bokning för föreningar och fastigheter" (A14, D64), och beviset i 5.1 visar att den tidigare taglinen inte finns kvar. (3) De två fallen för `\b` i 4.5 finns i `tests/logo-colors.test.ts` och ger en tom lista (D65). (4) Varje mutation i "Mutationerna i 1.8" har körts och fallit med rätt testfil bland de fallerade, och räknarraden visar att alla kördes (5.1, D65). (5) Husets form i `Logo.tsx` och `favicon.svg` är den i 4.5, och G3 följer 4.5 (D68). Måttabellen med skala och origo enligt D68 jämförs per element med toleransen 0,25, och beviset i 5.1 visar gränsen på båda sidor: mätningen före ändringen har husets rad utanför toleransen, och mätningen efter har ingen rad utanför. Formjämförelsen mot JPEG:en (former, tagline och ordmärke) och färgjämförelsen mot PNG:n (varje färgyta, även ordmärke och tagline, utan färgdiff) uppfyller kraven i 5.1. En diff utanför kraven lämnas tillbaka till arkitekten (D67, D68). (6) SHA256 är lika för källfil och kopia, för båda filerna, och kontrollen av `*.pdf binary` uppfyller kraven i avsnitt 10 (D57). (7) Varje körning i "Beviset för 1.8, andra varvet" som ska vara grön är det, bland dem K8–K11 och K29 med `setup.ts` från 1.8 (D60); K29 uppfyller "Antalet mätta filer", både för det riktiga urvalet och för den felstavade filen (D66); och varje otäckt rad är avgjord som onåbar (borttagen) eller oprövad (test skrivet). (8) Varje logg uppfyller loggkraven i "Beviset för 1.8, andra varvet" och är körd efter 1.8:s sista kodcommit (D67). (9) Arkitekten har fört in utfallen i 4.5 och avsnitt 12, och ingen åldrad markör som gäller 1.8 finns kvar i `docs/ARKITEKTUR.md` (avsnitt 11 rad 1.8). Commit gjord. |
| **P5** | | **Komponentbibliotek i `/web/src/components/ui` och app-skal** | | |
| 1.9 | [ ] | Button och Input. | Byggare | Tester täcker tillstånd, fokusmarkering, tangentbord och etiketter. Commit gjord. |
| 1.10 | [ ] | Card, Badge, Skeleton och EmptyState. | Byggare | Tester täcker varianterna i `docs/ARKITEKTUR.md`. Skeleton respekterar `prefers-reduced-motion`. Commit gjord. |
| 1.11 | [ ] | Toast och Accordion. | Byggare | Tester täcker tangentbordsnavigering och ARIA-attribut. Toast annonseras för skärmläsare. Commit gjord. |
| 1.5b | [ ] | App-skal: router, SiteHeader, LandingPage, /demo-platshållare. Routern har de sökvägar i `docs/ARKITEKTUR.md` 5.6 vars sidor finns i det här läget. `/integritet` läggs till i 1.19. | Byggare | Tester visar att `/` renderar LandingPage med SiteHeader och att `/demo` renderar platshållarsidan. Bygge, lint och test gröna. Commit gjord. |
| **P6** | | **Landningssida, del 1** | | |
| 1.12 | [ ] | Hero med drönarvideo i helskärm: platshållarna `hero-drone.webm`, `hero-drone.mp4` (WebM + MP4) och `hero-poster.jpg` (A4), gradient, rubrik, undertext och knapparna "Testa demon" (till `/demo` från 1.5b) och "Se hur det fungerar". Bara postern visas vid `prefers-reduced-motion` eller långsam anslutning. Inget i hero lazy-loadas. | Byggare | Mediaskriptet skapar hero-filerna, och de klarar gränserna i `docs/ARKITEKTUR.md` avsnitt 8. Kraven gäller bara hero-filerna: lokalbilderna kommer i 1.14 och `og-image.jpg` i 1.21. Tester täcker båda knapparna, båda videoformaten och fallet med bara poster. Commit `feat(web): hero med drönarvideo`. |
| 1.13 | [ ] | Sektionen Så fungerar det: tre steg med ikoner (Logga in med BankID → Välj lokal → Boka). | Byggare | Testad. Lazy-loadas. Commit gjord. |
| 1.14 | [ ] | Sektionen Lokalerna: kort för tvättstuga, bastu och festlokal med bild och de viktigaste reglerna. | Byggare | Korttexterna följer `docs/ARKITEKTUR.md` 7.3. Bilderna har alt-text och `srcset`. Commit gjord. |
| 1.15 | [ ] | Sektionen För styrelsen med skärmdumpar av adminpanelen som illustrativa platshållare (A5). | Byggare | Platshållarna är märkta som illustrationer. Testad. Commit gjord. |
| **P7** | | **Landningssida, del 2** | | |
| 1.16 | [ ] | Sektionen Mobilappen: mockup av appen och push-notiser (platshållare, A5). | Byggare | Notistexterna kommer från specens avsnitt 5. Testad. Commit gjord. |
| 1.17 | [ ] | Sektionen Prisplan: exempel för en fiktiv produkt (Bas / Förening / Fastighetsägare, innehåll enligt F6). | Byggare | Det framgår att det är ett exempel, och knapparna går till `/demo` och inte till någon betalning. Testad. Commit gjord. |
| 1.18 | [ ] | Sektionen Vanliga frågor (byggd med Accordion). | Byggare | Svaren motsäger inte specen. Testad. Commit gjord. |
| 1.19 | [ ] | Footer: länkar, integritetspolicy (sidan `/integritet` och dess route skapas här), kontakt (hej@grannbo.se) och raden "Grannbo är ett portfolioprojekt. Brf Solgläntan är en fiktiv förening." (A6). | Byggare | Raden står exakt så, och inget namn står i footern. Varje länk går till en sida som finns. Commit gjord. |
| 1.20 | [ ] | `docs/media-credits.md` med licens och källa för varje mediafil under `web/public/media` (`## Media`) och för varje typsnittspaket (`## Typsnitt`), med formatet i `docs/ARKITEKTUR.md` avsnitt 8, och `tests/media-credits.test.ts`. | Byggare | Varje mediafil under `web/public/media` har en rad under `## Media`, och varje rad har en fil. Varje `@fontsource-variable/*`-paket i `dependencies` i `web/package.json` har en rad under `## Typsnitt` med licensen `OFL-1.1`, och varje rad har ett paket. Båda kontrolleras av `media-credits.test.ts` (avsnitt 8). Commit gjord. |
| **P8** | | **Kvalitet och avslut** | | |
| 1.21 | [ ] | SEO och meta (titel, beskrivning, Open Graph med `og-image.jpg`, favicon, robots) och spärren mot påhittade omdömen, riktiga logotyper och riktiga betalningar. | Byggare | Testad. Spärren har ett avsnitt "Det spärren inte fångar". Commit gjord. |
| 1.22 | [ ] | Responsivitetskontroll vid 375, 768 och 1440 px för hela landningssidan. | Byggare | Ingen vågrät rullning vid någon bredd. Kontrollen är redovisad per bredd och sektion, och fynden är rättade. Commit gjord. |
| 1.23 | [ ] | Lighthouse på en produktionsbyggd landningssida. | Byggare | Performance, Accessibility, Best Practices och SEO ≥ 90 i sista körningen, med rapporten inklistrad. Commit gjord. |
| 1.24 | [ ] | README i roten för Fas 1: vad projektet är, hur man kör lokalt, hur man testar, och `.env.example`. | Dokumentator | Varje kommando i README har körts och gett exit 0. Commit gjord. |

### Fas 1 är klar när

- [ ] Uppgifterna 0.1–1.24 och 1.5b är avbockade, och varje arbetspaket har
      ett skriftligt godkännande från granskaren.
- [ ] Landningssidan är responsiv vid 375, 768 och 1440 px (1.22).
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
- **Kodarna i `ffmpeg-static` saknas (K18 i `docs/ARKITEKTUR.md`).** Då blockeras
  1.12. Vi märker det i kontrollen före 1.12, och det lämnas då tillbaka till
  arkitekten.
- **Platshållarvideon gör Lighthouse Performance < 90.** Spärren är 1.23, men
  storleksgränserna i avsnitt 8 mäts redan i 1.12.
- **Orange accent används som text på ljus bakgrund.** A11 förbjuder det
  (2.39:1). Vi märker det i kontrasttestet i 1.7 och i granskningen av varje
  sektion.
- **Byggaren fyller luckor i specen själv**, till exempel FAQ-texter. Vi märker
  det när granskaren jämför varje text med specen och `docs/ARKITEKTUR.md`.
