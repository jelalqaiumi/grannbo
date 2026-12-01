# Plan: Grannbo – bokningssystem för bostadsrättsföreningar, byggt i faserna i PROMPT-grannbo.md, utan Fas 5 (A18) och med BankID först (A21)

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
- **"När ett beslut i `docs/decisions.md` ersätter ett annat: skriv om den
  gamla postens 'Beslut'-rad till 'Ersatt av <id>', och sök sedan det gamla
  värdet ... i hela `docs/` och rätta varje träff i samma ändring"** (posten
  om ersatta beslut, 2026-11-20). Gäller A18 och A19: A7, A10 och F6 är
  märkta som ersatta, A5 och A8 som delvis ersatta. Träffarna i
  `docs/ARKITEKTUR.md` tog arkitekten upp när 1.18b specades (avsnitt 11
  rad 1.18b).
- **"Ett kommando får skrivas in i `docs/ARKITEKTUR.md`, README, CI eller
  `package.json` först när det har körts i den här miljön med exit 0."** Gäller
  alla "Klar när" som kräver grönt, även Compose (1.4) och Lighthouse (1.23).
- **"Den körning som redovisas ska vara den sista"** och **"Varje körning en
  agent startar har en yttre tidsgräns".**
- **"ett skapande-nummer högre än uppgiftens eget är ett fel"** (posten om
  förkrav). Därför skapade 1.5b app-skalet före heron, och Playwright
  installerades i 1.8. Kraven i 1.12 gäller bara herons egna filer. Med A21
  gäller samma prov för den nya ordningen: riktig BankID behöver en publik
  HTTPS-adress (Fas 6) och sidan `/integritet` (1.19), som båda ligger
  senare. F12 besvarades 2026-11-30 med (c): Fas 3 byggs mot BankID:s
  testmiljö, och den riktiga inloggningen tas när användaren har ett avtal.
  Provet görs om när den riktiga inloggningen planeras. För Fas 2 står
  provet under "Förkrav i Fas 2".
- **"Varje förutsättning som kräver att något installeras eller att användaren
  gör något skrivs som en F-fråga ... och planen anger vad som händer med
  paketordningen."** Docker besvarades i A12. Docker fanns inte när 1.3 blev
  klar, och paketordningen som då gällde står under "Arbetsgång". Docker
  Desktop 29.9.3 fanns 2026-11-22. Notiserna utan app (F11) och avtal,
  certifikat och adress för riktig BankID (F12) besvarade användaren
  2026-11-30, F11 med (b) och F12 med (c), så ingen av dem blockerar längre
  att Fas 2 eller Fas 3 planeras. Frågorna som Fas 2 väntar på, och vad som
  händer med ordningen tills de är besvarade, står under "Fas 2 –
  uppgifter".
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
  gemensam."** Gällde illustrationerna med `role="img"`, `Badge`
  `Illustration` och bildtext: 1.15 hade två, och 1.16 lade till en tredje.
  D108 avgjorde det med den delade `IllustrationFigure` i 1.16. Efter A18 har
  den bara `ForBoard` som användare, och i specen för 1.18b avgjordes att den
  står kvar (D115).
- **"När en ny funktion tar över en gammal tas den gamla bort i samma paket"**
  och **"Tas en export eller konstant bort: sök efter det den refererade till
  och ta bort det som blivit oanvänt."** Gällde 1.18b, som tog bort
  sektionerna Mobilappen och Prisplan. `borta` gav ingen rad, och
  `borta-test` och `oforandrade` gav exakt de rader specen angav (avsnitt
  12, "Borttagningen 1.18b").
- **"Varje ändring av sidhuvudet eller heron mäts i Chrome vid 320 px bredd
  på varje route"** och **"När ett element flyttas till en annan komponent
  eller en annan plats i JSX: skriv tabbordningen för sidan före och efter i
  specen, och lägg ett test med `user.tab()` som kräver den ordning specen
  anger."** Gällde 1.18c, som gjorde pausknappen till en skiva i ett hörn av
  videon: tabbordningen var oförändrad och kontrolleras med `user.tab()`,
  och `bredd-320` gav `ok` på alla rader för `/` och `/finns-inte`. Gäller
  också Fas 3, som kopplar "Logga in" i heron och sidhuvudet.
- **"När specen säger att en typ, konstant eller funktion 'finns', körs
  `git show <diffbas>:<fil> | grep -c "<namn>"` innan raden skrivs"** och
  **"Byggaren som hittar en sådan lucka lämnar den till arkitekten"** (posten
  från 2026-11-29 om `NotificationExample`). Gäller specen och bygget av 1.17
  och senare.
- **"Ett test som kan bli rött på oförändrad kod är ett fel."** Gällde testet
  `ger upp efter 10 s om en sektion aldrig laddar`, som fallerade under last i
  1.16, och hela testsviten, som i 1.17 fick gemensamma tidsgränser och
  väntar på det som sätts i en effekt.
- **"Läs-ändra-skriv görs i ett steg"**, **"Dubbelbokning stoppas av en unik
  constraint i databasen"** och **"Varje samtidighetsskydd testas med
  parallella anrop (minst 20 omgångar)"**. Gäller bokningen i Fas 2 (2.2,
  2.9 och 2.10), vars "Klar när" enligt specen är att samtidighetstestet går
  igenom. **"Ett lås i processen skyddar inte mot flera instanser."** Därför
  ska `docs/ARKITEKTUR.md` säga på vilken nivå skyddet i 2.10 gäller.
- **"Tidsberoende logik testas med en injicerad klocka"** och **"Kultur och
  tidszon sätts explicit"**. Gäller regelmotorn i 2.3–2.6, som enligt specen
  tar tiden via `TimeProvider` och räknar i `Europe/Stockholm`.
- **"Varje modul som kastar eller returnerar fel har en tabell i
  `docs/ARKITEKTUR.md`"** och **"En tabell över svar för en endpoint räknar
  upp alla statuskoder koden kan ge."** Gäller regelmotorns svenska
  felmeddelanden (2.3–2.6) och API:t (2.8–2.10). Tabellerna skrivs i 2.0
  eller i uppgiftens rad i avsnitt 11, innan koden.
- **"Validera på servern även när klienten validerar. Okända fält avvisas"**,
  **"Validera hela indatan innan något skrivs."** och **"Inget undantag når
  användaren rått"**. Gäller boknings-API:t i 2.8 och 2.9.
- **"Varje väntan på något externt (container, process, port, meddelande)
  kapplöper"** mot en tidsgräns, och **"Ett test som startar en process eller
  container körs en gång medvetet trasigt"**. Gäller integrationstesterna mot
  PostgreSQL i container från 2.2.

## Arbetsgång

- Varje uppgift: implementera → tester → bygge, lint och test gröna → från
  1.8 täckning (K29) för nya och ändrade filer enligt `docs/ARKITEKTUR.md` 5.1
  och avsnitt 11 → bocka av här → en git-commit i formen
  `typ(område): beskrivning`.
- **Beslut (granskning per arbetspaket):** Fas 1 är indelad i arbetspaketen
  P0–P8 med flera commit-stora uppgifter i varje. `granskare` körs efter varje
  arbetspaket, inte efter varje commit. Skälet är att uppgifterna i ett paket
  hör ihop och bara kan bedömas tillsammans. Nästa paket startar först när
  granskarens skriftliga besked finns. Samma sak gäller Fas 2 (paketen
  P9–P14) och Fas 3.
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
- **Beslut (användarens ändringar 2026-11-29, A18, A19 och A20):** Användaren
  tog bort mobilappen och prisplanen och bad om en diskretare pausknapp i
  heron. Borttagningen är ett eget arbetspaket, 1.18b, och pausknappen ett
  annat, 1.18c. De körs i den ordningen direkt efter 1.18. Pausknappen
  ligger i ett eget paket, eftersom den rör heron och har andra test och
  mätningar (tabbordning, kontrast, 320 px) än borttagningen. Fas 5 är
  struken.
- **Beslut (BankID först, A21, 2026-11-29):** Ordningen är
  1. 1.18b och 1.18c (Fas 1, första delen),
  2. Fas 2 (backend och databas),
  3. Fas 3 (inloggning med BankID),
  4. 1.19–1.24 (Fas 1, andra delen),
  5. Fas 4 och sist Fas 6.

  Fas 1 räknas som klar först efter 1.24. Efter 1.18c stannade vi och
  sammanfattade Fas 1, första delen, och användaren godkände den 2026-12-01
  ("godkänt, fortsätt med Fas 2"). Fas 2 planerades samma dag och står
  under "Fas 2 – uppgifter". F11 besvarades 2026-11-30 med (b), bara på
  webbsidan: Fas 2 har inga e-postutskick och ingen kö för utskick. F12
  besvarades samma dag med (c), bara testmiljön för nu: Fas 3 byggs mot
  BankID:s testmiljö, och den riktiga inloggningen tas när användaren har
  ett avtal. Fas 3 planeras när Fas 2 är godkänd och F3 (för Fas 3) är
  besvarad.
- Efter varje fas stannar vi och sammanfattar. Användaren godkänner innan
  nästa fas planeras i detalj.

## Faser

Faserna står i den ordning de körs (A21).

- [x] **Fas 1, första delen – Grund och landningssida till och med 1.18c.**
      Monorepo, Docker Compose, CI, design tokens, komponentbibliotek och
      landningssidans sektioner, med borttagningen av appen och prisplanen
      (1.18b) och den diskretare pausknappen (1.18c). Alla uppgifter till
      och med 1.18c är godkända av granskaren, den sista 2026-12-01, och
      användaren godkände fasen 2026-12-01 ("godkänt, fortsätt med Fas 2").
- [ ] **Fas 2 – Backend + databas.** Domänmodell, EF Core-migrationer,
      seed-data, regelmotor med tester och boknings-API.
      *Klar när (specen):* alla regeltester och samtidighetstestet går igenom.
      F11 (påminnelser och besked utan app) besvarades 2026-11-30 med (b):
      påminnelser och besked visas bara på webbsidan, och Fas 2 har inga
      e-postutskick. Planerad 2026-12-01 i arbetspaketen P9–P14, under
      "Fas 2 – uppgifter".
- [ ] **Fas 3 – Inloggning.** BankID, demo-inloggning (F10) och JWT. Målet
      är riktig BankID-inloggning för alla (A21). F12 besvarades 2026-11-30
      med (c): Fas 3 byggs mot BankID:s testmiljö, som kan byggas utan
      avtal, och den riktiga inloggningen tas när användaren har ett avtal.
      *Klar när:* specen anger inget (F3), och kriterierna avgörs när
      Fas 3 planeras.
- [ ] **Fas 1, andra delen – 1.19–1.24.** Footer med integritetspolicy,
      mediekrediter, SEO och meta, responsivitet, Lighthouse och README.
      *Klar när (specen):* landningssidan är responsiv, och Lighthouse ger
      ≥ 90 på Performance, Accessibility, Best Practices och SEO.
- [ ] **Fas 4 – Webbappen.** Bokningskalender per lokal, mina bokningar,
      avbokning och adminpanel (regler, godkännanden, bilduppladdning,
      utskick). *Klar när:* specen anger inget (F3). F11 besvarades
      2026-11-30 med (b): inga meddelanden skickas ut, och påminnelser,
      besked och utskick visas på webbsidan. Påminnelserna och beskeden,
      och det de kräver i backend, planeras med Fas 4, eftersom det är där
      de visas; vilka de är avgörs i frågan om beskeden (F15, se
      "Fas 2 – uppgifter"). Styrelsens godkännande av festlokalen ingår
      också i Fas 4.
- **Fas 5 – Mobilappen: struken** enligt användarens beslut 2026-11-29 (A18).
  Den skulle ha haft inloggning, bokning, mina bokningar, avbokning och
  push-notiser i Expo.
- [ ] **Fas 6 – Driftsättning.** Produktionsdatabas, objektlagring + CDN,
      domän (grannbo.se), HTTPS och felövervakning (Sentry).
      *Klar när:* specen anger inget (F3). F12 besvarades 2026-11-30 med
      (c), så Fas 3 byggs mot testmiljön. Om domänen och HTTPS behöver
      flyttas före den riktiga BankID-inloggningen avgörs när den riktiga
      inloggningen planeras.

Fas 3, Fas 4 och Fas 6 bryts ner i arbetspaket först när fasen före är
godkänd och frågorna ovan är besvarade.

### Fas 3 – grov lista (bryts ner senare)

Listan visar ungefär vad fasen innehåller. Arbetspaketen, deras ordning och
deras "Klar när" bestäms när fasen planeras i detalj, och arkitekten
bestämmer tekniken.

**Fas 3 – Inloggning**
- Arkitektur för Fas 3 i `docs/ARKITEKTUR.md`: inloggningsflöde, sessioner
  eller token, roller (boende och styrelse) och behandling av personnummer
  (arkitekt).
- Token (JWT) och skyddade endpoints i API:et från Fas 2. Det sätt som
  API:t i Fas 2 använder för att veta vilken lägenhet som bokar (2.9)
  ersätts av inloggningen.
- BankID mot testmiljön, som kan byggas utan avtal (F12 besvarad med (c)
  2026-11-30).
- Demo-inloggning med "Logga in som boende" och "Logga in som styrelse"
  (F10 besvarad med (a)), på demokontona från seed-datan (2.7).
- Inloggningssidan på webben. "Logga in" i heron och sidhuvudet, som är
  inaktiv sedan A17, kopplas till den, och svaret på `logga-in` i Vanliga
  frågor skrivs om till nutid (`docs/ARKITEKTUR.md` 7.7).
- Riktig BankID-inloggning ingår inte i Fas 3 för nu (F12 besvarad med (c)
  2026-11-30). Den tas när användaren har ett avtal, och förutsätter då ett
  avtal och ett certifikat som användaren ordnar, en publik HTTPS-adress och
  en integritetspolicy om personnummer.

## Fas 1 – uppgifter

Uppgifterna körs i tabellens ordning, med undantagen som står i tabellen.
1.5b har samma namn som i `docs/ARKITEKTUR.md` men körs efter 1.11, eftersom
den använder `Logo` (1.8) och `EmptyState` (1.10). 1.18b och 1.18c körs
direkt efter 1.18 (A18, A19, A20). 1.19–1.24 körs efter Fas 3 (A21).

| # | Klar | Uppgift | Agent | Klar när |
|---|------|---------|-------|----------|
| **P0** | | **Arkitektur för Fas 1** | | |
| 0.1 | [x] | `docs/ARKITEKTUR.md` för Fas 1, byggd på specen, A1–A13 och F1–F8. Kontrollen att .NET 10-SDK finns lokalt (A8, K1) kördes av koordinatorn 2026-11-20, och arkitekten klistrar in utdatan. | Arkitekt | Varje uppgift 1.1–1.24 och 1.5b har krav i avsnitt 11, och ingen uppgift använder något som en senare uppgift skapar. Utdatan från K1 står inklistrad i `docs/ARKITEKTUR.md`. |
| **P1** | | **Repo-grund** | | |
| 1.1 | [x] | Monorepo-skelett: `/api`, `/web`, `/mobile` (bara README, A7), `/docs` och en README-stomme i roten. Not: `/mobile` togs bort i 1.18b (A18). | Byggare | Strukturen följer specens avsnitt 1, utom `docker-compose.yml`, som kommer i 1.4. Commit gjord. |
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
| 1.12 | [x] | Hero med användarens video byggdes enligt `docs/ARKITEKTUR.md` 7.1 och "Testerna i 1.12" (D90, D91, D93, D95, D96, D97). Videon är användarens egen film (A16). Hero-filerna `hero-drone.webm`, `hero-drone.mp4` och `hero-poster.jpg` konverterades från den med `make-hero.mjs` och K31 (avsnitt 8, "Hero-videon, skriptet", D81, D91); avsnitt 8 gällde här bara hero-filerna. Originalet checkades inte in, och platshållarvideon och platshållarpostern i A4 utgick (A16). Bara postern visas vid reducerad rörelse eller långsam anslutning, och inget i heron lazy-loadas (7.1, D90). `/` använder `tone="onDark"` (D90). Andra varvet (D93): en inaktiv "Logga in" (`LoginButton`) i heron och i sidhuvudet ersatte "Testa demon" (A17); `/demo` och `DemoPlaceholderPage` togs bort, så att `/demo` ger 404-sidan; pausknappens tillstånd lades i `HeroVideo`; autoplay sätts när videon monteras; och testerna från granskningens fynd i 1.5b flyttades hit från 1.13. Tredje varvet (D95): sidhuvudet rättades så att det ryms vid 320 px, enligt 5.7 och 7.1. Efter byggarens avstämning tillkom mutationen H96 för `shrink-0` i `LOGO_LINK_BASE`, och `bredd-320.mjs` fick en ny start av preview (D96). H95 fick ett eget test i `Hero.test.tsx`, `Logga in kommer före Se hur det fungerar`, och mutationerna kördes med `timeout 240` per post och `timeout 28800` för hela körningen; en körning med EXIT=124 är ogiltig och körs om i sin helhet (D97). Mediefilerna ändrades inte, så K31 och K21 kördes inte om, och användarens godkännande av loopen gällde fortfarande. Historik: första varvet (kodcommit 3ebdf6f) underkändes i granskningen 2026-11-24, eftersom pausknappen fastnade när videon monterades om, och användaren bytte samma dag demon mot "Logga in" (A17). Andra varvet (kodcommit 0595c9e) underkändes i granskningen 2026-11-24, eftersom sidhuvudet flödade över vid 320 px (WCAG 1.4.10, D95). Tredje varvets kod är commit bcbe533 och 43115bc, och beviset kördes mot 43115bc med `KÖRDA: 94 AV 94` och 395 test som passerade. Utfallen står i avsnitt 12 (commit 8442950). Granskaren godkände 1.12 2026-11-24 (D83). Not: pausknappen gjordes diskretare i 1.18c (A20), och "Logga in" kopplas i Fas 3 (A21). | Byggare | Villkoren (1)–(7) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.12 är uppfyllda för tredje varvet (A16, A17, D79, D81, D82, D83, D85, D89, D90, D91, D92, D93, D95, D96, D97), bland dem att användarens godkännande av loopen gäller. Lokalbilderna kommer i 1.14 och `og-image.jpg` i 1.21. Commit gjord. |
| 1.13 | [x] | Sektionen Så fungerar det, lazy-laddad, byggdes enligt `docs/ARKITEKTUR.md` 6.9 och 7.2 och "Testerna i 1.13" (D92): tre steg med ikoner (Logga in med BankID → Välj lokal → Boka) och `LandingPage` med `LazySection`. Autoplayen och testerna från granskningens fynd i 1.5b flyttades till 1.12 andra varvet (D93). Andra varvet (D99): `LandingPage` rullar en gång vid montering till elementet vars `id` är lika med hashen (7.2), med fyra nya test i `LandingPage.test.tsx` (7.2, "Testerna i 1.13"); mutationerna S53–S58 lades till, så att m = 48; och beviset fick loggarna `detektor-prov`, `ankare`, `ankare-fore`, `d-id` och `d-id-fore` (5.1, "Bara i 1.13"). Mutationsskriptet följde reglerna från D98, och ingen post slutade med EXIT=124 (D97). Diffbasen för mutationerna var 1.12:s sista kodcommit under `web/`, 43115bc från tredje varvet (D95). Historik: första varvet (kodcommit 861ea17, `KÖRDA: 42 AV 42`) underkändes i granskningen 2026-11-25, eftersom en delad länk till `/#sa-fungerar-det` öppnade sidan högst upp och loggen för självtestet `PROBE=1` saknades (D98); första varvets bevis är ersatt. Andra varvets kod är commit 36dc8cb, och beviset kördes mot 36dc8cb med `KÖRDA: 48 AV 48` och 436 test som passerade. Utfallen står i avsnitt 12, raden "Så fungerar det 1.13". Granskaren godkände 1.13 2026-11-25 (D83). | Byggare | Villkoren (1)–(7) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.13 är uppfyllda för andra varvet (D83, D92, D93, D95, D97, D98, D99). Commit gjord. |
| 1.14 | [x] | Sektionen Lokalerna, lazy-laddad, med lokalbilderna, byggdes enligt `docs/ARKITEKTUR.md` 6.9 (`ResponsiveImage`), 7.3 och "Testerna i 1.14" (värdena enligt D28), avsnitt 8 för lokalbilderna och README:n för 1.14 (D101): kort för tvättstuga, bastu och festlokal med bild och de viktigaste reglerna, `Premises` lat i `LandingPage` efter `sa-fungerar-det`, och `make-placeholders.mjs` med skriptet `media:placeholders`. Rullningen till ankaret väntar tills inget omslag har `aria-busy="true"` och avbryts om användaren hinner rulla, tabba eller klicka först (7.3, D102). Detektorn hoppar över strängar för regel 5, och testet för P53 har en grind (D103). Andra varvet (D105): `LazySection` fick felgränsen `LoadErrorBoundary` och felrutan, `App.tsx` fick `errorElement: <RouteErrorPage />`, `RouteErrorPage.tsx` skapades och `LandingPage.tsx` fick `SCROLL_WAIT_MS`; mutationerna P67–P89 lades till, så att m = 89; K29-urvalet fick `N=7`; och beviset fick loggarna `chunkfel` och `chunkfel-fore`, där `chunkfel` bara räknade appens observatör och lyssnare (D106). Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.14" och "Mutationerna i 1.14" (D79, D82, D98), med `timeout 240` per post (D97) och datorn vaken under `mutationer` (D100). Diffbasen för mutationerna var 1.13:s sista kodcommit, 36dc8cb. Historik: byggaren stoppade det första bygget (7b2a0a9) och koden för D102 (68df7dc) i beviset. Första varvet (kodcommit affaa14, `KÖRDA: 66 AV 66`) underkändes i granskningen 2026-11-26, eftersom hela startsidan försvann när en lat chunk inte gick att hämta (D105); första varvets bevis är ersatt. Andra varvets kod är commit 4ce258c, och beviset kördes mot 822bdbe med `KÖRDA: 89 AV 89` och 535 test som passerade. Utfallen står i avsnitt 12, raden "Lokalerna 1.14" (commit ccb31e7). Granskaren godkände 1.14 2026-11-26 (D83). | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.14 är uppfyllda för andra varvet (D28, D79, D82, D83, D97, D98, D99, D100, D101, D102, D103, D105, D106). Commit gjord. |
| 1.15 | [x] | Sektionen För styrelsen, lazy-laddad, byggdes enligt `docs/ARKITEKTUR.md` 7.4 och "Testerna i 1.15", med `BoardIllustration` och `ForBoardContent` i 3.1 (D107): rubrik, ingress, listan och två illustrationer av adminpanelen i HTML/CSS utan rasterbilder. `ForBoard` laddas lat i `LandingPage` direkt efter `lokalerna`, och `content.ts` fick `BoardIllustration`, `ForBoardContent` och `FOR_BOARD`. `ankare` (D102) och `chunkfel` (D105, D106) utökades med För styrelsen. Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.15" och "Mutationerna i 1.15" (D79, D82, D98, D103), med `timeout 240` per post (D97) och datorn vaken under `mutationer` (D100). Diffbasen för mutationerna var 1.14:s sista kodcommit, 4ce258c. Koden och beviset är commit 0d35070, med `KÖRDA: 34 AV 34` och 562 test som passerade. Andra sessioner körde tester på datorn under `mutationer`; avvikelsen godtogs utan omkörning, med skälen i avsnitt 12. Utfallen står i avsnitt 12, raden "För styrelsen 1.15" (commit bbb823b). Granskaren godkände 1.15 2026-11-26 (D83). Granskarens två fynd för illustrationerna, märkta "nästa uppgift", rättades i 1.16. | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.15 är uppfyllda (D79, D82, D83, D97, D98, D100, D102, D103, D105, D106, D107). Commit gjord. |
| **P7** | | **Landningssida, del 2** | | |
| 1.16 | [x] | Sektionen Mobilappen, lazy-laddad, och den delade illustrationen byggdes enligt `docs/ARKITEKTUR.md` 7.5 med "Den delade illustrationen" och "Testerna i 1.16", med `MobileAppContent` i 3.1 (D108): rubrik, ingress och en telefonmockup i HTML/CSS med notiserna ordagrant från specens avsnitt 5. `MobileApp` laddas lat i `LandingPage` direkt efter `for-styrelsen`, och `content.ts` fick `MobileAppContent` och `MOBILE_APP`. Granskarens fynd från 1.15 och den tredje kopian rättades enligt D108: ytans innehåll och `Badge` fick `aria-hidden="true"`, och `ForBoard` och `MobileApp` använder den delade `IllustrationFigure`. `ankare` (D102) och `chunkfel` (D105, D106) utökades med Mobilappen, som i 1.15 (D107). Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.16" och "Mutationerna i 1.16" (D79, D82, D98, D103), med `timeout 240` per post (D97) och datorn vaken under `mutationer` (D100). Diffbasen för mutationerna var 1.15:s sista kodcommit, 0d35070. Koden och beviset är commit 15cfc5b, med `KÖRDA: 53 AV 53` och 590 test som passerade. Ett annat projekt belastade datorn under `mutationer`, och användaren valde att köra ändå; regeln om belastning ändrades efteråt (D109). Testet `ger upp efter 10 s om en sektion aldrig laddar` fallerade vid M16, som inte kan påverka det, och lämnades som instabilt till 1.17. Under körningen visade sig två saker i specen vara fel och rättades efteråt: `NotificationExample` fanns inte i `content.ts`, och M40–M48 blev extra-poster. Utfallen står i avsnitt 12, raden "Mobilappen 1.16". Granskaren godkände 1.16 2026-11-26 (D83). Not: sektionen togs bort i 1.18b (A18). | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.16 är uppfyllda (D79, D82, D83, D97, D98, D100, D102, D103, D105, D106, D107, D108, D109). Commit gjord. |
| 1.17 | [x] | Sektionen Prisplan, lazy-laddad, och det instabila testet från 1.16 byggdes enligt `docs/ARKITEKTUR.md` 7.6 och "Testerna i 1.17", med `PricingTier` och `PricingContent` i 3.1 (D110). Innehållet följer F6, märkt som exempel och utan betalningsväg (A10, D27), och nivåerna har ingen knapp och ingen länk (A17, D93). `Pricing` laddas lat i `LandingPage` direkt efter `mobilappen`, och `content.ts` fick `PricingTier`, `PricingContent` och `PRICING`. Det instabila testet `ger upp efter 10 s om en sektion aldrig laddar` (D109) gjordes stabilt: `Premises` laddas före grinden (D110), hela sviten fick gemensamma tidsgränser i `src/test/setup.ts` och `vite.config.ts` med testen i `src/test/setup.test.ts` (D111), och kontroller av det som sätts i en effekt görs i `waitFor` (D112). K29-urvalet blev `N=3` utan `setup.ts`, eftersom Vitest utesluter setupfiler från täckningen (D113). `ankare` (D102) och `chunkfel` (D105, D106) utökades med Prisplan (D107, D108). Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.17" och "Mutationerna i 1.17" (D79, D82, D98, D103), med loggarna `finns`, `instabil`, `instabil-fore` och `instabil-fordrojd`, `timeout 240` per post (D97), datorn vaken under `mutationer` (D100) och belastningen redovisad enligt "Tidsgränser". Diffbasen för mutationerna var 1.16:s sista kodcommit, 15cfc5b. Historik: första bygget (f0bb40f) och andra bygget (f509cfb) stoppades av `instabil`, och den första körningen mot 9dd51e5 av `k29`; deras loggar är ersatta. Kodcommiten är 9dd51e5, och beviset kördes mot 3f9b94b med `KÖRDA: 38 AV 38`, 616 test som passerade och `FAILED 0` i alla tio körningarna under last. Utfallen står i avsnitt 12, raden "Prisplan 1.17". Granskaren godkände 1.17 2026-11-29 (D83). Not: sektionen togs bort i 1.18b (A19); testmiljöns gränser och väntan i `waitFor` ligger kvar. | Byggare | Villkoren (1)–(8) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.17 är uppfyllda (D27, D79, D82, D83, D93, D97, D98, D100, D102, D103, D105, D106, D107, D108, D109, D110, D111, D112, D113). Commit gjord. |
| 1.18 | [x] | Sektionen Vanliga frågor, lazy-laddad, byggdes enligt `docs/ARKITEKTUR.md` 7.7 och "Testerna i 1.18", med `FaqItem` och `FaqContent` i 3.1 (D114). `content.ts` fick `FaqItem`, `FaqContent` och `FAQ` efter `PRICING`, och `Faq` laddas lat i `LandingPage` direkt efter `prisplan`. Frågorna och svaren är tabellens i 7.7, tecken för tecken. Svaret på `logga-in` nämner BankID och att den som vill prova utan BankID kan logga in som boende eller som styrelse i demoföreningen när inloggningen öppnar, som ren text i ett `<p>` utan länk och utan knapp (F10 besvarad med (a), "Behåll demoknapparna", 2026-11-24; A17, D93). `Accordion` används oförändrad med `headingLevel={3}`, alla stängda från början (6.8, D85). Testmiljöns gränser från 1.17 gällde (D111), och kontroller av det som sätts i en effekt görs i `waitFor` (D112). `ankare` (D102) utökades med Vanliga frågor och med `ny-flik-prisplan` i `1280x800`, `chunkfel` (D105, D106) med `Faq` (D107, D108, D110), och `instabil` kördes som i 1.17. Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.18" och "Mutationerna i 1.18" (D79, D82, D91, D98, D103), med de nya loggarna `faq` och `faq-prov`, `timeout 240` per post (D97), datorn vaken under `mutationer` (D100), belastningen redovisad enligt "Tidsgränser" (D109) och samma `HEAD` för alla loggar efter commit (D113). Diffbasen för mutationerna var 1.17:s sista kodcommit, 9dd51e5. Koden och beviset är commit 1f2af1b, med `KÖRDA: 29 AV 29`, 633 test som passerade och `FAILED 0` i alla tio körningarna under last. Utfallen står i avsnitt 12, raden "Vanliga frågor 1.18". Granskaren godkände 1.18 2026-11-29 (D83). Not: frågan `appen` och hänvisningen till prisplanen i svaret på `kostnad` togs bort i 1.18b (A18, A19), och svaret på `logga-in` skrivs om till nutid i Fas 3 (A21). | Byggare | Villkoren (1)–(8) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18 är uppfyllda (D79, D82, D83, D85, D91, D93, D97, D98, D100, D102, D103, D105, D106, D107, D108, D109, D110, D111, D112, D113, D114). Commit gjord. |
| 1.18b | [x] | Mobilappen och prisplanen togs bort från startsidan och ur repot, enligt användarens beslut 2026-11-29 (A18, A19), enligt `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18b, 7.12 med "Det som finns och det som läggs till" och "Testerna i 1.18b", och 5.1 med "Bara i 1.18b", "Mutationerna i 1.18b" och "Undantag i 1.18b". `MobileApp.tsx` och `Pricing.tsx` med sina testfiler och `mobile/README.md` med mappen `/mobile` (A7) togs bort. `content.ts` och 3.1 blev utan `NotificationExample`, `MobileAppContent`, `PricingTier` och `PricingContent` och deras konstanter, `SectionId` utan `'mobilappen'` och `'prisplan'`, och `tokens.css`, 4.4 och 4.6 utan `--radius-xl` (D115). Vanliga frågor laddas direkt efter För styrelsen och har åtta frågor (7.7): frågan `appen` ströks, och frågan om `kostnad`, som användaren besvarade 2026-11-30 med (a) (F13), står kvar med svaret `Grannbo är ett portfolioprojekt, och det går inte att betala för något.` utan hänvisning till prisplanen (A18, A19, F13). 7.8 fick inga länkar till Mobilappen och Prisplan, och `IllustrationFigure` och `Badge variant="accent"` står kvar (D115). Kravet att sidan inte har några riktiga betalningar står kvar (A19, 7.11). Testmiljöns gränser (D111) och regeln om väntan på det som sätts i en effekt (D112) gällde. `finns` kördes i diffbasen före kodningen (LARDOMAR 2026-11-29), och `borta`, `borta-test`, `css-borta` och `mobile-borta` visade att det borttagna är borta. Beviset kördes enligt 5.1, "Beviset för UI-paketen" (D79, D82, D91, D98, D103), med `timeout 240` per post och `timeout 28800` för skriptet (D97), datorn vaken under `mutationer` (D100), belastning från annat hanterad enligt "Tidsgränser" (D109) och samma `HEAD` för alla loggar efter commit (D113). `ankare` (D102) gav 32 rader `ok` med `ny-flik-for-styrelsen` och `ny-flik-vanliga-fragor` i alla tre fönstren, `chunkfel` (D105, D106) gav `ok` i alla nio fallen, och `faq.mjs` hade åtta frågor och `<fokus>` = `BODY` (D114). `instabil` (D110) gav `fel` i första körningen och kördes om med det ändrade skriptet enligt "Godkänt utfall för `instabil` i 1.18b" i 5.1 (D116), med `FEL: 0`. Diffbasen för mutationerna var 1.18:s sista kodcommit, 1f2af1b. Kodcommiten är 3b63c27, och beviset kördes mot 3b63c27 med `KÖRDA: 8 AV 8`, 592 test som passerade och `FAILED 0` i alla tio körningarna under last. Utfallen står i avsnitt 12, raden "Borttagningen 1.18b". Granskaren godkände 1.18b 2026-12-01 (D83); fynden märkta "nästa uppgift" står i LARDOMAR 2026-12-01 och avgjordes i specen för 1.18c. | Byggare | Villkoren (1)–(9) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18b är uppfyllda (D79, D82, D83, D91, D97, D98, D100, D102, D103, D105, D106, D109, D110, D111, D112, D113, D114, D115, D116). För `instabil` i villkor (6) gällde "Godkänt utfall för `instabil` i 1.18b" i 5.1 (D116). Commit gjord. |
| 1.18c | [x] | Pausknappen i heron gjordes diskretare, enligt användarens beslut 2026-11-29 (A20), enligt `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18c, 7.13 med "Testerna i 1.18c", paret N6 i 4.2, och 5.1 med "Bara i 1.18c", "Mutationerna i 1.18c" och "Undantag i 1.18c". Kördes efter att 1.18b var godkänd (granskaren 2026-12-01). "Halvgenomskinlig" tolkades som en halvgenomskinlig skiva med vit ikon (D119): pausknappen är en egen `<button type="button">` med `aria-label`, en rund skiva på 36 × 36 px med `bg-overlay` och vit ikon på 20 px, i nedre högra hörnet som förut. Tabbordningen i heron är oförändrad, och testet `Tab går genom heron: pausknappen, Logga in, Se hur det fungerar` kräver den med `user.tab()` (D93, D119). Kontrasten mot videon och postern mättes med `kontrast` och var lägst 12.556107, alltså över 3:1 som icke-textinnehåll (WCAG 1.4.11), och WCAG 2.2.2 gäller som förut. Övrigt i heron ändrades inte. `finns` kördes i diffbasen före kodningen (LARDOMAR 2026-11-29). Beviset kördes enligt 5.1, "Beviset för UI-paketen" (D79, D82, D91, D98, D103), med `timeout 240` per post och `timeout 28800` för skriptet (D97), datorn vaken under `mutationer` (D100) och belastning från annat hanterad enligt "Tidsgränser" (D109). `bredd-320` (D95, D96) gav `SIDA / PAUS … BREDD 36 HÖJD 36 ÖVERLAPP nej ok`, `kontrast-prov` föll som det skulle, och `instabil` enligt D116, med det medvetet trasiga `instabil-prov` (D117), gav `FAILED 0` i alla tio körningarna under last och `FEL: 0`. Testmiljöns gränser (D111) och regeln om väntan på det som sätts i en effekt (D112) gällde. Alla loggar efter commit hade samma `HEAD` (D113) utom `finns`, `kontrast-prov`, `instabil-prov` och `d-id`; `d-id-20261201T115735.log` kördes mot docs-commiten 05f03cb (D118). Byggarens två avgöranden, i `kontrast.mjs` och om ordningen i `run-logs.sh`, godtogs i efterhand utan omkörning (D120). Diffbasen för mutationerna var 1.18b:s sista kodcommit, 3b63c27. Kodcommiten är 92b8e67, och beviset kördes mot 92b8e67 med `KÖRDA: 10 AV 10` och 596 test som passerade. Utfallen står i avsnitt 12, raden "Pausknappen 1.18c". Granskaren godkände 1.18c 2026-12-01 (D83). | Byggare | Villkoren (1)–(12) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18c är uppfyllda (D79, D82, D83, D91, D93, D95, D96, D97, D98, D100, D103, D109, D111, D112, D113, D116, D117, D118, D119, D120), med byggarens avgöranden i `kontrast.mjs` och `run-logs.sh` godtagna enligt D120. Commit gjord. |
| **—** | | **Här görs Fas 2 och Fas 3 (A21). Raderna nedan körs efter Fas 3.** | | |
| 1.19 | [ ] | Footer: länkar, integritetspolicy (sidan `/integritet` och dess route skapas här), kontakt (hej@grannbo.se) och raden "Grannbo är ett portfolioprojekt. Brf Solgläntan är en fiktiv förening." (A6). `SiteFooter` läggs på `/`, på 404-sidan i `MessagePage` och på `/integritet`; `/demo` finns inte (5.7, D87, A17, D93). Länkarna går bara till sektioner som finns efter 1.18b, alltså inte till Mobilappen eller Prisplan, och ingen länk leder till en app eller en appbutik (A18, A19). Integritetspolicyn beskriver också hur personnummer från BankID behandlas, om Fas 3 då har riktig BankID (A21, F12). Kräver riktig BankID en integritetspolicy innan Fas 3 är klar, flyttas `/integritet` dit när Fas 3 planeras. | Byggare | Raden står exakt så, och inget namn står i footern. Varje länk går till en sida eller sektion som finns. Commit gjord. |
| 1.20 | [ ] | `docs/media-credits.md` med licens och källa för varje mediafil under `web/public/media` (`## Media`) och för varje typsnittspaket (`## Typsnitt`), med formatet i `docs/ARKITEKTUR.md` avsnitt 8, och `tests/media-credits.test.ts`. | Byggare | Varje mediafil under `web/public/media` har en rad under `## Media`, och varje rad har en fil. Varje `@fontsource-variable/*`-paket i `dependencies` i `web/package.json` har en rad under `## Typsnitt` med licensen `OFL-1.1`, och varje rad har ett paket. Båda kontrolleras av `media-credits.test.ts` (avsnitt 8). Commit gjord. |
| **P8** | | **Kvalitet och avslut** | | |
| 1.21 | [ ] | SEO och meta (titel, beskrivning, Open Graph med `og-image.jpg`, favicon, robots) och spärren mot påhittade omdömen, riktiga logotyper och riktiga betalningar. Titel, beskrivning och `og-image.jpg` nämner ingen app och ingen prisplan (A18, A19). | Byggare | Testad. Spärren har ett avsnitt "Det spärren inte fångar". Commit gjord. |
| 1.22 | [ ] | Responsivitetskontroll vid 320, 375, 768 och 1440 px för hela landningssidan och de övriga sidorna enligt `docs/ARKITEKTUR.md` 9.1 (D95). 404-sidan mäts i stället för `/demo` (D93). Sektionerna som mäts är de som finns efter 1.18b, pausknappen mäts i sin plats från 1.18c, och sidorna från Fas 3 (inloggningen) mäts också. | Byggare | Ingen vågrät rullning vid någon bredd. Kontrollen är redovisad per bredd och sektion, och fynden är rättade. Commit gjord. |
| 1.23 | [ ] | Lighthouse på en produktionsbyggd landningssida, med "Logga in" kopplad från Fas 3. | Byggare | Performance, Accessibility, Best Practices och SEO ≥ 90 i sista körningen, med rapporten inklistrad. Commit gjord. |
| 1.24 | [ ] | README i roten för Fas 1: vad projektet är, hur man kör lokalt, hur man testar, och `.env.example`. Projektets struktur i README har ingen `/mobile` och nämner ingen app (A18). README tar också med det som Fas 2 och Fas 3 har lagt till för att köra lokalt, till exempel databasen och BankID:s testmiljö (A21). | Dokumentator | Varje kommando i README har körts och gett exit 0. Commit gjord. |

### Fas 1 är klar när

Fas 1 räknas som klar efter 1.24, alltså efter Fas 2 och Fas 3 (A21). Fas 1,
första delen, blev klar 2026-12-01, när granskaren hade godkänt 1.18b och
1.18c, och användaren godkände den samma dag. Punkterna nedan gäller hela
Fas 1.

- [ ] Uppgifterna 0.1–1.24, 1.5b, 1.18b och 1.18c är avbockade, och varje
      arbetspaket har ett skriftligt godkännande från granskaren.
- [ ] Landningssidan är responsiv vid 320, 375, 768 och 1440 px (1.22).
- [ ] Lighthouse ≥ 90 på Performance, Accessibility, Best Practices och SEO
      (1.23).
- [ ] Bygge, lint och test är gröna för `/api` och `/web`, lokalt och i CI.
      `docker compose up` har körts (1.4).
- [ ] Inga hemligheter eller certifikat finns i git, och `.env.example` finns.
      Det gäller också BankID-certifikatet från Fas 3.
- [ ] Inga påhittade kundomdömen, inga riktiga företags logotyper och inga
      riktiga betalningar.
- [ ] Användaren har godkänt fasen.

## Fas 2 – uppgifter

Planerad 2026-12-01 enligt A21, specens Fas 2 (avsnitt 2, 3 och 7) och F11,
besvarad med (b). Uppgifterna körs i tabellens ordning. Arkitekten bestämmer
tekniken: endpoints, tabeller, bibliotek, felkoder och svarsformat. Varje
uppgifts detaljer specas i `docs/ARKITEKTUR.md` avsnitt 11, på raden med
samma nummer, innan uppgiften byggs. Ändrar specen vad en uppgift levererar
skrivs raden här om, både "Uppgift" och "Klar när", i samma ändring.
`granskare` körs efter varje arbetspaket (P9–P14), och nästa paket startar
först när granskarens skriftliga besked finns.

**Det som inte ingår i Fas 2:**
- Inloggning och JWT. De kommer i Fas 3.
- E-post och andra utskick. Inget skickas ut (F11 besvarad med (b)).
- Påminnelser och besked på webbsidan, och det de kräver i backend. De
  planeras med Fas 4, där de visas, enligt svaret på frågan om beskeden
  (F15).
- Styrelsens godkännande och avslag av festlokalen, ändring av regler och
  bilduppladdning. De hör till adminpanelen i Fas 4. I Fas 2 får en bokning
  av festlokalen status `Pending`.
- Objektlagring och CDN. De hör till Fas 6. I Fas 2 sparar databasen bara
  bildernas URL och metadata.

**Frågor som Fas 2 väntar på.** Frågorna F14–F18 är ställda till
användaren och förs in i `docs/decisions.md`. Tills de är besvarade gäller
följande ordning:
- 2.0–2.4 kan göras utan svar.
- 2.5 väntar på F16 (Dam, Herr och Gemensamt i bastun) och F17
  (festlokalens pass och månad).
- 2.6 väntar på F17.
- 2.7 väntar på F14 (demoföreningens innehåll).
- F18 (städkontrollen efter festlokalen): tills den är besvarad har
  domänmodellen i 2.1 specens fem statusar, och städkontrollen ingår inte
  i Fas 2.
- F15 (vilka besked som visas på webbsidan) påverkar inte Fas 2 och
  behöver vara besvarad när Fas 4 planeras.

Väntar 2.5 fortfarande när 2.4 är godkänd, stannar vi och frågar användaren
igen. Ingen uppgift efter 2.4 startar med en obesvarad fråga.

| # | Klar | Uppgift | Agent | Klar när |
|---|------|---------|-------|----------|
| **P9** | | **Arkitektur för Fas 2** | | |
| 2.0 | [ ] | `docs/ARKITEKTUR.md` för Fas 2, byggd på specens avsnitt 2, 3 och 7 och på F11 (b): domänmodell och ER-diagram, databas och migrationer, regelmotorn med feltabell och svenska felmeddelanden, API:ets endpoints med en tabell över alla statuskoder per endpoint, testupplägget för enhetstester och integrationstester mot PostgreSQL i container, och hur API:t vet vilken lägenhet som bokar innan inloggningen finns (Fas 3) och hur det byts ut i Fas 3. Avsnitt 11 får en rad per uppgift 2.1–2.11. | Arkitekt | Varje uppgift 2.1–2.11 har krav i avsnitt 11 med numrerade villkor, och ingen uppgift använder något som en senare uppgift skapar (listan "Förkrav i Fas 2" nedan stämmer med specen). Varje modul som returnerar fel har en feltabell med svensk text per rad, och varje endpoint en tabell över alla statuskoder. Varje kommando i specen har körts i den här miljön med exit 0. Commit gjord. |
| **P10** | | **Domän och databas** | | |
| 2.1 | [ ] | Domänmodellen i projektet Domain enligt specens avsnitt 2: förening, lägenhet, användare med rollerna `Resident` och `Board` och kopplad till en lägenhet, resurs med typerna `Laundry`, `Sauna` och `PartyRoom` (namn, beskrivning, bildernas URL och metadata, kapacitet och öppettider), bokning med statusarna `Pending`, `Confirmed`, `Completed`, `Cancelled` och `Rejected`, och regler per resurs med typ och parametrar som data. Allt enligt avsnitt 11 rad 2.1. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.1 är uppfyllda. Varje ny klass har en egen testfil, och projektreferenserna går fortfarande bara inåt. Bygge och test ger exit 0. Commit gjord. |
| 2.2 | [ ] | Databasen: EF Core med PostgreSQL (Npgsql), den första migrationen och den unika constrainten mot dubbelbokning (resurs + starttid), med tiderna lagrade i UTC. Integrationstesterna körs mot PostgreSQL i en container (Testcontainers). Allt enligt avsnitt 11 rad 2.2. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.2 är uppfyllda. Migrationen går att köra mot en tom databas från Compose (1.4) och mot testcontainern med exit 0. Ett integrationstest visar att databasen avvisar två bokningar med samma resurs och starttid. Testet som startar containern har körts en gång medvetet trasigt och föll inom sekunder. Commit gjord. |
| **P11** | | **Regelmotorn** | | |
| 2.3 | [ ] | Regelmotorns ram enligt specens avsnitt 3: `IBookingRule`, `RuleResult`, `BookingRequest` och `RuleContext`, och en motor som kör alla regler för en resurs och returnerar alla överträdelser samtidigt med svenska felmeddelanden. Tiden kommer från en injicerad `TimeProvider`, och all logik räknar i `Europe/Stockholm`. Allt enligt avsnitt 11 rad 2.3. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.3 är uppfyllda. Enhetstester visar att motorn kör alla regler och returnerar alla överträdelser, inte bara den första, med hela meddelandet asserterat. Inget test läser den riktiga klockan. Commit gjord. |
| 2.4 | [ ] | Reglerna `FixedTimeSlots` och `WeeklyBookingWindow` (parametrarna `opensOnDay` och `opensAtTime`) med tvättstugans och bastuns pass och det veckovisa bokningsfönstret i specens avsnitt 3. Allt enligt avsnitt 11 rad 2.4. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.4 är uppfyllda. Varje regel har enhetstester. `WeeklyBookingWindow` har testen för gränsfallen lördag 23:59, söndag 00:00, sommartid/vintertid och årsskifte (vecka 52/53 → vecka 1), och felmeddelandet har formen i specen ("Bokningen för vecka 49 öppnar söndag 29 november kl. 00:00."). Commit gjord. |
| 2.5 | [ ] | Reglerna `BookingWindow` (festlokalen: högst 3 månader fram och minst 7 dagar innan) och `SlotCategory` (bastuns pass märkta Dam, Herr eller Gemensamt), och festlokalens pass (heldag eller kväll till 01:00) som parametrar till `FixedTimeSlots`. Byggs när F16 och F17 är besvarade. Allt enligt avsnitt 11 rad 2.5. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.5 är uppfyllda. Varje regel har enhetstester för varje gräns, på båda sidor och precis på gränsen. Commit gjord. |
| 2.6 | [ ] | Reglerna `MaxBookingsPerPeriod` (tvättstugan högst 2 pass per vecka, bastun högst 1 per dag och 3 per vecka, festlokalen högst 1 per månad, alla per lägenhet och veckorna per kalendervecka utifrån passets datum), `CancellationDeadline` (1 timme, 2 timmar och 14 dagar innan) och `RequiresApproval` (festlokalen). Månaden räknas enligt svaret på F17. Allt enligt avsnitt 11 rad 2.6. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.6 är uppfyllda. Varje regel har enhetstester för varje gräns, på båda sidor och precis på gränsen. Kvoterna räknas per lägenhet och inte per person, vilket testas med två användare i samma lägenhet. Commit gjord. |
| **P12** | | **Seed-data** | | |
| 2.7 | [ ] | Seed-data för demoföreningen Brf Solgläntan enligt specens avsnitt 7: cirka 20 lägenheter, demoanvändare som boende och som styrelse (demo-inloggningen i Fas 3 använder dem, F10), resurserna i `docs/ARKITEKTUR.md` 7.3 med standardreglerna som data, och bokningar de senaste och kommande veckorna. Byggs när F14 är besvarad. Allt enligt avsnitt 11 rad 2.7. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.7 är uppfyllda. Seed-datan läses in i en tom databas med exit 0, och en andra inläsning ger inga dubbletter. Ett test kräver att seed-datan följer standardreglerna på det sätt som avsnitt 11 rad 2.7 anger. Commit gjord. |
| **P13** | | **Boknings-API** | | |
| 2.8 | [ ] | API-grunden för Fas 2 enligt specens avsnitt 7: OpenAPI/Swagger, strukturerad loggning (Serilog) och global felhantering med ProblemDetails, i den mån 1.3 inte redan har dem, och endpoints för resurserna och deras lediga pass, med det som kalendern i Fas 4 behöver för att visa nästa veckas pass som låsta tills fönstret öppnar. Allt enligt avsnitt 11 rad 2.8. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.8 är uppfyllda. Varje statuskod i endpointens tabell har ett integrationstest. Ett oväntat fel ger 500 med svensk text och utan stackspår, och en otolkbar förfrågan ger 400. Commit gjord. |
| 2.9 | [ ] | Boka, avboka och mina bokningar. En bokning kör alla regler och svarar med alla överträdelser på svenska. En bokning av festlokalen får status `Pending` (`RequiresApproval`). Avbokningen följer `CancellationDeadline`. Hela indatan valideras innan något skrivs, och okända fält avvisas. Hur API:t vet vilken lägenhet som bokar före Fas 3 står i avsnitt 11 rad 2.9. Allt enligt avsnitt 11 rad 2.9. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.9 är uppfyllda. Integrationstester mot databasen visar en lyckad bokning, en bokning med flera överträdelser i samma svar, en avbokning före och efter gränsen, att ett avbokat pass kan bokas igen, och att en misslyckad bokning lämnar befintlig data oförändrad. Varje statuskod i endpointens tabell har ett test. Commit gjord. |
| 2.10 | [ ] | Samtidighetsskyddet: API:t hanterar konflikten från den unika constrainten (2.2) med ett svenskt felmeddelande, och ett integrationstest kör två samtidiga bokningar av samma pass. `docs/ARKITEKTUR.md` säger på vilken nivå skyddet gäller (i databasen, inte ett lås i processen). Allt enligt avsnitt 11 rad 2.10. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.10 är uppfyllda. Samtidighetstestet kör minst 20 omgångar med parallella anrop och ger i varje omgång exakt en lyckad bokning, och de övriga anropen får konfliktsvaret. Commit gjord. |
| **P14** | | **Fas 2 i CI** | | |
| 2.11 | [ ] | CI (1.6) kör hela backendsviten för Fas 2, även integrationstesterna mot PostgreSQL i container och samtidighetstestet, med en yttre tidsgräns. Allt enligt avsnitt 11 rad 2.11. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.11 är uppfyllda. Alla regeltester och samtidighetstestet går igenom lokalt och i en körning på GitHub, med körningen redovisad. Commit gjord. |

### Förkrav i Fas 2

Enligt posten om förkrav: varje uppgift och det den använder, med den
uppgift som skapar det. Inget skapas av en uppgift med högre nummer.

- 2.0: specen, `docs/decisions.md` och `docs/ARKITEKTUR.md` från Fas 1.
- 2.1: .NET-lösningen med Domain, Application, Infrastructure och Api (1.3).
- 2.2: domänmodellen (2.1), PostgreSQL i Compose (1.4) och Docker (A12).
- 2.3: domänmodellen (2.1).
- 2.4: regelmotorns ram (2.3).
- 2.5: regelmotorns ram (2.3) och `FixedTimeSlots` (2.4); svaren på F16 och
  F17.
- 2.6: regelmotorns ram (2.3); svaret på F17.
- 2.7: databasen (2.2), regeltyperna som seed-datan lagrar (2.4–2.6),
  resurserna i `docs/ARKITEKTUR.md` 7.3 (1.14) och svaret på F14.
- 2.8: databasen (2.2), passen (2.4 och 2.5) och felhanteringen från 1.3.
- 2.9: databasen (2.2), regelmotorn och reglerna (2.3–2.6) och API-grunden
  (2.8).
- 2.10: den unika constrainten (2.2) och bokningen (2.9).
- 2.11: CI (1.6) och testerna från 2.1–2.10.

Demo-inloggningen i Fas 3 använder demoanvändarna från 2.7, och Fas 4
använder endpoints från 2.8 och 2.9. Båda ligger senare i ordningen.

### Fas 2 är klar när

- [ ] Uppgifterna 2.0–2.11 är avbockade, och varje arbetspaket (P9–P14) har
      ett skriftligt godkännande från granskaren.
- [ ] Alla regeltester och samtidighetstestet går igenom (specen), lokalt
      och i CI.
- [ ] Inga e-postutskick och ingen kö för utskick finns (F11 besvarad med
      (b)).
- [ ] Inga hemligheter finns i git, och `.env.example` har de nya
      variablerna med platshållare.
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
- **Ett instabilt test kunde göra mutationsbeviset ogiltigt under last.** Det
  inträffade i 1.16 och rättades i 1.17: sviten fick gemensamma tidsgränser
  (D111), och kontroller av det som sätts i en effekt görs i `waitFor` (D112).
  Beviset för 1.17 gav `FAILED 0` i alla tio körningarna under last. Vi märker
  ett återfall på `TESTNAMN`-raderna i loggen `mutationer`.
- **De gemensamma tidsgränserna kan dölja en verklig långsamhet.** En längre
  väntan i alla test gör att en komponent som laddar för långsamt kan passera.
  Vi märker det i 1.22 och 1.23, där sidan mäts i webbläsare utan testsvitens
  gränser.
- **Ett K29-urval kan innehålla en fil som verktyget aldrig mäter.** Det
  inträffade i 1.17: `setup.ts` räknades in i `N=4`, men Vitest utesluter
  setupfiler, så `k29_filer` gav EXIT=1 (D113). Vi märker det på att antalet
  i `<n> files fully covered.` är mindre än N.
- **En ny sektion efter Prisplan ändrade förutsättningarna för `ankare`.**
  D114 hanterade det i 1.18 med `ny-flik-prisplan` vid `1280x800`. I 1.18b
  försvann Mobilappen och Prisplan, och sidan blev kortare igen. Specen för
  1.18b angav därför fönstren, med `ny-flik-for-styrelsen` och
  `ny-flik-vanliga-fragor` i alla tre fönstren, och `ankare` gav 32 rader
  `ok` och `FEL: 0` (`docs/ARKITEKTUR.md` avsnitt 12, "Borttagningen
  1.18b").
- **Borttagningen i 1.18b kunde lämna spår kvar.** Mutationerna, testen och
  loggarna från 1.15–1.18 räknade med sektionernas ordning och antal, och
  `docs/ARKITEKTUR.md` hade många hänvisningar till Mobilappen, appen, Fas 5
  och Prisplanen. Det inträffade inte: `borta` gav ingen rad, `borta-test`
  och `oforandrade` gav exakt de rader specen angav, och `ankare` och
  `chunkfel` gav 32 respektive 9 rader `ok` (avsnitt 12, "Borttagningen
  1.18b"). Granskaren godkände 1.18b 2026-12-01.
- **"Halvgenomskinlig" och 3:1 kunde krocka.** En halvgenomskinlig ikon över
  en rörlig video kunde hamna under 3:1 mot ljusa partier i filmen. Det
  inträffade inte: specen för 1.18c tolkade "halvgenomskinlig" som en
  halvgenomskinlig skiva med vit ikon (D119), och `kontrast` gav lägst
  12.556107 mot videon och postern (avsnitt 12, "Pausknappen 1.18c").
  Granskaren godkände 1.18c 2026-12-01.
- **Obesvarade frågor stoppar Fas 2 efter 2.4.** 2.5 väntar på F16 och F17,
  2.6 på F17 och 2.7 på F14. Vi märker det när 2.4 är godkänd; då stannar
  vi och frågar användaren igen i stället för att gissa.
- **Den unika constrainten (resurs + starttid) kan hindra att ett avbokat
  pass bokas igen.** En avbokad bokning har samma resurs och starttid som
  en ny. Vi märker det på testet i 2.9 som avbokar och bokar om samma pass.
  Hur constrainten undantar avbokade bokningar avgör arkitekten i 2.2.
- **API:t saknar inloggning i Fas 2.** Boka och avboka måste veta vilken
  lägenhet som bokar innan Fas 3 finns. Vi märker det om 2.9 bygger något
  som Fas 3 inte kan ersätta; därför anger arkitekten i 2.0 hur det byts ut
  i Fas 3.
- **Sommartid, vintertid och årsskifte ger fel vecka eller fel pass.** Vi
  märker det på gränsfallstesten i 2.4, som körs med en injicerad klocka
  och med `Europe/Stockholm` satt explicit.
- **Integrationstesterna mot container kan hänga eller bli långsamma, lokalt
  och i CI.** Vi märker det på att testet som startar containern har körts
  medvetet trasigt i 2.2, och på att körningen i 2.11 har en yttre
  tidsgräns.
- **Seed-datan kan bryta mot reglerna**, till exempel kvoterna per lägenhet,
  och då ser demon fel ut i Fas 3 och Fas 4. Vi märker det på testet i 2.7.
- **Riktig BankID kräver saker som ligger senare i ordningen.** Ett avtal och
  ett certifikat (F12), en publik HTTPS-adress (Fas 6) och en
  integritetspolicy om personnummer (1.19). F12 besvarades 2026-11-30 med
  (c), så Fas 3 byggs mot testmiljön, och den riktiga inloggningen väntar
  tills avtal, adress och policy finns. Vi märker risken när användaren har
  ett avtal och den riktiga inloggningen planeras.
- **Ett BankID-certifikat kan hamna i git.** Certifikatet är en hemlighet. Vi
  märker det på kontrollen "Inga hemligheter eller certifikat finns i git",
  som ska köras i varje paket i Fas 3, och på att `.gitignore` (1.2) redan
  utesluter certifikat.
- **Fas 2 och Fas 3 ändrar det som 1.19–1.24 bygger på.** Inloggningen
  ändrar sidhuvudet och heron ("Logga in" kopplas), och README får nya
  kommandon. Vi märker det om 1.19–1.24 specas mot läget före Fas 3; därför
  specas de först när Fas 3 är klar.
- **Specen bygger fortfarande på appen för notiserna.** Specen beskriver
  påminnelser och besked om lediga pass som push-notiser i appen. Utan app
  (A18) saknades en kanal (F11). Användaren besvarade F11 2026-11-30 med
  (b): påminnelser och besked visas bara på webbsidan, och inga meddelanden
  skickas ut. Vilka besked det är avgörs i F15 innan Fas 4 planeras. Vi
  märker ett återfall om specen för Fas 2 eller Fas 4 räknar med
  push-notiser eller e-post.
