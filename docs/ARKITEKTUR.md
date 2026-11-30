# Arkitektur

Gäller **Fas 1 - Grund + landningssida**. Källa: `PROMPT-grannbo.md` (specen),
`docs/plan.md` (uppgifterna 1.1-1.24 och 1.5b) och `docs/decisions.md` (A1–A13 och F1–F8).
Faserna 2-6 får egna avsnitt först när de planeras.

## 0. Läsanvisning och spelregler för byggaren

- Allt som står här är bindande. Ett fall som varken specen eller den här filen
  avgör (en text, en statuskod, ett klassnamn som syns i ett test, ett
  filnamn) lämnas tillbaka till arkitekten **innan** ett test skrivs för det.
  Ett "eget val" i en redovisning räknas som ett öppet hål.
- Varje kommando i den här filen har ett id (K1, K2 ...). Om ett kommando är
  kört eller inte står **bara** i tabellen i avsnitt 12 ("Verifieringsstatus").
  När ett kommando har körts skrivs raden där om till dåtid med utfallet, och
  ingen annan rad i filen ändras för det.
- Varje körning som redovisas har en yttre tidsgräns (`timeout <sekunder>` i
  Git Bash) och redovisas med sista resultatraden och exitkoden ordagrant. Det
  är den sista körningen som redovisas.
- Antal skrivs bara när specen själv anger dem.
- Strängar som kod producerar och som innehåller U+2013 (tankstreck), U+00A0
  eller U+2212 skrivs med escape (`\u2013`, `\u00a0`, `\u2212`) i TS-källan och
  i testernas förväntade värden, aldrig som det råa tecknet.

## 1. Mappstruktur

```
/                              Monorepo-rot
├─ .gitattributes              Radslut LF för text, binärmarkering för media, typsnitt och PDF (1.2, `*.pdf` i 1.8)
├─ .gitignore                  Se avsnitt 10 (1.2)
├─ .env.example                Bara variabelnamn och platshållare (1.2)
├─ docker-compose.yml          PostgreSQL + API (1.4, inte tidigare)
├─ README.md                   Stomme i 1.1, Fas 1-innehåll i 1.24
├─ .github/
│  └─ workflows/
│     └─ ci.yml                Jobben api och web (1.6)
├─ .scratch/                   Utredningsskript. Ignorerad, checkas aldrig in (1.2)
├─ api/                        ASP.NET Core-lösningen
│  ├─ Grannbo.slnx             Lösningsfil (SLNX-format)
│  ├─ global.json              SDK-spärr: 10.0.x
│  ├─ Directory.Build.props    Gemensamma MSBuild-egenskaper för alla projekt
│  ├─ Directory.Packages.props Central paketversionshantering (alla NuGet-versioner står här)
│  ├─ .editorconfig            Kodstil för dotnet format
│  ├─ .dockerignore
│  ├─ Dockerfile               Bygger och kör Grannbo.Api (bygg-kontext: api/)
│  ├─ src/
│  │  ├─ Grannbo.Domain/            Domänmodell. Inga referenser. Inga källfiler i Fas 1
│  │  ├─ Grannbo.Application/       Användningsfall. Refererar Domain. Inga källfiler i Fas 1
│  │  ├─ Grannbo.Infrastructure/    EF Core, Npgsql m.m. från Fas 2. Refererar Application. Inga källfiler i Fas 1
│  │  └─ Grannbo.Api/               Webbvärd och kompositionsrot. Refererar Application och Infrastructure
│  │     ├─ Program.cs
│  │     ├─ ProblemTexts.cs     Svenska titlar för 404 och 500 (5.2)
│  │     ├─ appsettings.json
│  │     ├─ appsettings.Development.json
│  │     └─ Properties/launchSettings.json
│  └─ tests/
│     └─ Grannbo.Api.Tests/         xUnit: hälsa, ProblemDetails, projektreferenser
│        ├─ GrannboApiFactory.cs
│        ├─ HealthEndpointTests.cs
│        ├─ ProblemDetailsTests.cs
│        └─ ProjectReferenceTests.cs
├─ web/                        React-webbapp (landningssida i Fas 1)
│  ├─ .nvmrc                   "24"
│  ├─ index.html               Meta, SEO, Open Graph, favicon, preload av poster
│  ├─ package.json / package-lock.json
│  ├─ vite.config.ts           Vite + React + Tailwind-plugin + Vitest-konfig (test-blocket)
│  ├─ tsconfig.json, tsconfig.app.json, tsconfig.node.json
│  ├─ tsconfig.test.json       Typkontroll av tests/ och e2e/ (1.7, innehåll i 5.1)
│  ├─ eslint.config.js         ESLint flat config (TS/React-regler för .ts/.tsx, Node-regler för .js/.mjs)
│  ├─ .prettierrc.json, .prettierignore
│  ├─ playwright.config.ts     Konfig för e2e/ (1.22). Paketet installeras redan i 1.8
│  ├─ public/
│  │  ├─ favicon.svg
│  │  ├─ robots.txt
│  │  └─ media/
│  │     ├─ hero-drone.webm
│  │     ├─ hero-drone.mp4
│  │     ├─ hero-poster.jpg
│  │     ├─ og-image.jpg
│  │     └─ premises/            laundry|sauna|party-room - 480|800|1200 . avif|webp|jpg
│  ├─ media-src/               Källor för egenproducerade platshållare (SVG). Serveras inte
│  │  └─ premises/             laundry.svg, sauna.svg, party-room.svg (1.14, avsnitt 8, D101)
│  ├─ scripts/
│  │  ├─ lighthouse.mjs        Kör Lighthouse mot produktionsbygget (1.23)
│  │  └─ media/
│  │     ├─ make-hero.mjs      Konverterar användarens video till hero-filerna med ffmpeg-static (1.12, A16, D81)
│  │     ├─ make-placeholders.mjs  Skapar platshållarna (lokalbilder, og-image) med ffmpeg-static (1.14, 1.21)
│  │     └─ README.md          Körda kommandon och utdata (1.12)
│  ├─ e2e/
│  │  └─ responsive.spec.ts    375/768/1440 px (1.22)
│  ├─ tests/                   Repo-nivåtester som läser filer (miljö per fil, se reglerna nedan)
│  │  ├─ support/contrast.ts          (1.7) Kontrastberäkning och tolkning av tokens.css (4.2)
│  │  ├─ support/contrast.test.ts     (1.7, node) Egna tester för contrast.ts (4.2)
│  │  ├─ support/contentGuard.ts
│  │  ├─ tokens-contrast.test.ts      (1.7, node)
│  │  ├─ fonts-local.test.ts          (1.7, node) Spärren mot externa typsnittsvärdar (4.3)
│  │  ├─ logo-colors.test.ts          (1.8, node: bara filinnehåll, ingen rendering)
│  │  ├─ media-files.test.ts          (1.12, utökas i 1.14 och 1.21, node)
│  │  ├─ media-credits.test.ts        (1.20, node)
│  │  ├─ seo-meta.test.ts             (1.21, jsdom: tolkar index.html med DOMParser)
│  │  └─ content-guard.test.ts        (1.21, node)
│  └─ src/
│     ├─ main.tsx              Monterar <App/>, importerar typsnitten och styles/index.css (innehåll i 4.6)
│     ├─ App.tsx               RouterProvider med routerna i avsnitt 5.6
│     ├─ styles/
│     │  ├─ index.css          Importerar tailwindcss och tokens.css, bas-stil för body (innehåll i 4.6)
│     │  └─ tokens.css         @theme-blocket: ALLA design tokens (avsnitt 4, innehåll i 4.6)
│     ├─ lib/
│     │  ├─ cn.ts              Slår ihop klassnamn (ersätter clsx) (1.9)
│     │  ├─ cn.test.ts         (1.9)
│     │  ├─ useDocumentTitle.ts       Sätter document.title per sida (1.5b, 5.7, D87)
│     │  └─ useDocumentTitle.test.ts  (1.5b)
│     ├─ test/
│     │  ├─ setup.ts           jest-dom och global `afterEach(cleanup)` (5.1, D60). Inga globala stubbar: varje testfil anropar de stubbar den behöver
│     │  ├─ stubMatchMedia.ts  stubMatchMedia, stubConnection och restoreConnection för testfiler som renderar Hero (1.12, 7.1, D90)
│     │  └─ stubMatchMedia.test.ts  (1.12)
│     ├─ components/
│     │  ├─ ui/                Komponentbiblioteket (avsnitt 6). Varje komponent + egen *.test.tsx; dessutom buttonClassName.ts och index.ts med egna *.test.ts (1.9, D78, D79) och toastContext.ts med toastContext.test.ts (1.11, D85)
│     │  ├─ brand/Logo.tsx     Logotypen som SVG (1.8)
│     │  ├─ brand/Logo.test.tsx  Renderingstest för Logo (1.8, jsdom)
│     │  ├─ icons/             Egenritade ikoner som TSX (steg, chevron, stäng, paus, spela), en fil och en *.test.tsx per ikon; ChevronDownIcon.tsx och CloseIcon.tsx i 1.11 (6.8, D85), PauseIcon.tsx och PlayIcon.tsx i 1.12 (7.1, D90)
│     │  ├─ media/ResponsiveImage.tsx   <picture> med AVIF/WebP/JPEG och srcset (1.14, 6.9, D101)
│     │  ├─ media/ResponsiveImage.test.tsx  (1.14)
│     │  └─ layout/
│     │     ├─ SiteHeader.tsx  Logotyp + hoppa-till-innehåll-länk (1.5b, 5.7)
│     │     ├─ MessagePage.tsx Skalet för 404 (1.5b, 5.7, D87; /demo togs bort i 1.12 andra varvet, D93)
│     │     ├─ LoginButton.tsx Inaktiv "Logga in" för heron och sidhuvudet (1.12 andra varvet, 7.1, A17, D93)
│     │     └─ SiteFooter.tsx  Footern (landningssidans sektion 8, används på alla sidor)
│     └─ features/
│        ├─ landing/
│        │  ├─ LandingPage.tsx
│        │  ├─ LazySection.tsx
│        │  ├─ IllustrationFigure.tsx   figur + Badge + yta med role="img" + bildtext, + test (1.16, 7.5, D108); från 1.18b används den bara av ForBoard (D115)
│        │  ├─ heroMedia.ts    getHeroMediaMode, isSlowConnection, useHeroMediaMode
│        │  ├─ content.ts      ALLA texter på landningssidan (avsnitt 7)
│        │  └─ sections/
│        │     ├─ Hero.tsx
│        │     ├─ HowItWorks.tsx
│        │     ├─ Premises.tsx
│        │     ├─ ForBoard.tsx
│        │     └─ Faq.tsx        (MobileApp.tsx och Pricing.tsx togs bort i 1.18b, A18, A19, D115)
│        ├─ legal/PrivacyPage.tsx
│        ├─ errors/NotFoundPage.tsx
│        └─ errors/RouteErrorPage.tsx   errorElement för rutterna, + test (1.14 andra varvet, 5.7, D105)
│  (mobile/ med README.md fanns från 1.1 (A7) och togs bort i 1.18b, A18, D115)
└─ docs/
   ├─ ARKITEKTUR.md            Den här filen
   ├─ plan.md
   ├─ decisions.md             Beslut/ADR-logg (A*, F*)
   ├─ media-credits.md         Licens och källa per mediafil och typsnitt (1.20)
   └─ brand/
      └─ logo-source.png       Oförändrad kopia av grannbo-logo.png, facit för form och färg (1.8, A15)
```

Regler för strukturen:

- Komponenttester ligger bredvid komponenten (`Button.tsx` + `Button.test.tsx`)
  och körs i standardmiljön `jsdom`.
- Tester som läser filer från disk ligger i `web/tests/`. Undantag: ett
  komponenttest som behöver en fils innehåll läser den med Vites `?raw`-import
  (inte `node:fs`) och ligger då intill komponenten i jsdom-miljön; i Fas 1
  gäller det bara `Logo.test.tsx`, som läser `public/favicon.svg` (4.5).
  `tests/logo-colors.test.ts` läser `public/favicon.svg`,
  `src/styles/tokens.css` och `src/components/brand/Logo.tsx` med `node:fs`
  och importerar `parseHex` och `readColorTokens` från
  `tests/support/contrast.ts` (4.5, D58). En testhjälpare i `web/tests/support/`
  har sin testfil bredvid sig (`contrast.ts` + `contrast.test.ts`). Kommentaren
  `// @vitest-environment node` får bara stå överst i en testfil som varken
  renderar en komponent eller använder DOM-API:er; miljön per fil står i
  trädet ovan. Ett test som renderar en komponent är en `.tsx`-fil i
  `jsdom`-miljön.
- `docker-compose.yml` skapas i 1.4, inte i 1.1.
- Ersatt av A18 (1.18b, D115): ingen mobilapp och ingen Fas 5, så `mobile/`
  finns inte och ingen Expo-app byggs. Fram till 1.18b gällde: "`mobile/README.md`
  innehåller exakt: en rubrik `# Grannbo mobil` och meningen
  `Expo-appen (React Native, TypeScript, Expo Router, Expo Notifications) byggs i Fas 5. Se docs/plan.md.`"
- `docs/brand/logo-source.png` är en byte-identisk kopia av
  `%USERPROFILE%\OneDrive\Desktop\grannbo-logo.png` (A15, D71). Det är den
  enda filen under `docs/brand/`. `logo-source.pdf` togs bort i 1.8 tredje varvet (D71; loggen `brand-filer` 2026-11-23 visade bara `docs/brand/logo-source.png`).
  1.8 redovisar SHA256 för källfil och kopia med `sha256sum` (logg `sha256`
  i 5.1, "Beviset för 1.8, tredje varvet"). Ingen lokal sökväg med
  användarnamn skrivs i någon fil i repot.

## 2. Teknikval

| Val | Varför | Vad vi valde bort |
|-----|--------|-------------------|
| .NET 10, `net10.0`, SDK spärrad med `global.json` `{"sdk":{"version":"10.0.100","rollForward":"latestFeature"}}` | Specen (avsnitt 1). SDK 10.0.302 finns lokalt. `10.0.100` + `latestFeature` låter lokal SDK, CI (`10.0.x`) och Docker-avbildningen `sdk:10.0` alla matcha utan att låsa en exakt patch. | Exakt `10.0.302` i global.json: Docker-avbildningen och CI kan ha en annan patch och skulle då vägra bygga. |
| Lösningsfil `Grannbo.slnx` | SLNX är standardformatet i .NET 10-SDK:n och går att läsa i diffar. | `.sln`. |
| Central paketversionshantering (`Directory.Packages.props`) + `RestorePackagesWithLockFile=true` | En plats för alla NuGet-versioner. `packages.lock.json` per projekt låser exakta versioner; CI kör `--locked-mode`. | Versioner per csproj. |
| `Serilog.AspNetCore` (enda loggpaketet) | Specen kräver Serilog. Paketet innehåller konsol-sink, konfigurationsläsning och request-loggning. | Fler sinks (Seq, fil): inget krav i Fas 1. |
| Inbyggt `AddProblemDetails` (med `CustomizeProblemDetails`, 5.2) + `UseExceptionHandler` + `UseStatusCodePages` | Specen kräver ProblemDetails. Finns i ramverket, inget paket. | Hellang.Middleware.ProblemDetails. |
| Inbyggda hälsokontroller (`AddHealthChecks`, `MapHealthChecks`) | Finns i ASP.NET Core. Fas 1 har ingen databaskoppling, så bara liveness. | AspNetCore.HealthChecks.NpgSql: läggs till i Fas 2 när API:t pratar med databasen. |
| Tester: `xunit.v3.mtp-off`, `xunit.runner.visualstudio`, `Microsoft.NET.Test.Sdk`, `Microsoft.AspNetCore.Mvc.Testing` | Specen kräver xUnit. `xunit.v3.mtp-off` är senaste xUnit v3 utan Microsoft.Testing.Platform v2, så att `dotnet test` (K6) körs i VSTest-läge (D37). `WebApplicationFactory` testar API:t i minnet utan nätverk eller databas. | `xunit.v3` (drar in MTP v2, och `dotnet test` vägrar köra, D37). `xunit.v3` 3.2.2 (äldre major). `global.json` med `test.runner` = `Microsoft.Testing.Platform` (oprovad). Testcontainers i Fas 1: ingen databas används ännu. Kommer i Fas 2. |
| Kodstil api: `dotnet format` + `TreatWarningsAsErrors=true`, regler i `api/.editorconfig` (5.2) | Ingår i SDK:n. `.editorconfig` sätter LF, så att `dotnet format` och `.gitattributes` kräver samma radslut (D38). | StyleCop, andra analyspaket. |
| Docker-avbildningar `mcr.microsoft.com/dotnet/sdk:10.0`, `mcr.microsoft.com/dotnet/aspnet:10.0`, `postgres:17-alpine` | Officiella avbildningar. Postgres 17 har den välkända datakatalogen `/var/lib/postgresql/data`; 18 ändrade volymsökvägen. | `postgres:18`, `latest`-taggar. |
| Node 24 (`web/.nvmrc` = `24`), npm 11, `package-lock.json` | Verifierat lokalt (v24.19.0, npm 11.17.0). Lockfilen låser alla exakta versioner; CI kör `npm ci`. | yarn, pnpm. |
| React (≥ 19) + TypeScript **6.0.3** (D40) + Vite, `@vitejs/plugin-react`, `@types/node` exakt version inom **^24** (D41) | Specen. React 19 kan rendera `<title>` i komponenter, så ingen helmet-modul behövs. | Next.js, CRA. |
| Tailwind CSS 4 via `@tailwindcss/vite`; tokens i ett `@theme`-block i `web/src/styles/tokens.css` | Specen kräver tokens "i Tailwind-konfigen". I Tailwind 4 *är* `@theme` konfigurationen; ingen `tailwind.config.js` behövs. | Tailwind 3 med `tailwind.config.ts` (äldre major). PostCSS-uppsättning. |
| React Router (≥ 7), `createBrowserRouter` | Specen. Fas 1 behöver riktiga sidor för integritetspolicy och 404 (demo-platshållaren togs bort, A17), eftersom footerns länkar ska gå till sidor som finns. | Egen routing, flersides-Vite. |
| TanStack Query: **installeras inte i Fas 1** | Landningssidan gör inga API-anrop. Installeras i den fas där första anropet görs. | Installera nu "för framtiden". |
| Framer Motion: **installeras inte i Fas 1** | Animationerna i Fas 1 (skeleton-puls, accordionpilens rotation; toasten har ingen animation, D85) klaras med CSS och `motion-safe:`/`motion-reduce:`. När biblioteket behövs installeras paketet `motion` (det nya namnet på Framer Motion, import från `motion/react`). | Installera nu. |
| ESLint (flat config) `eslint` och `@eslint/js` **9.39.5** (D39) med `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-plugin-jsx-a11y`, `globals`, `eslint-config-prettier` | Vites mall + jsx-a11y, som fångar saknad alt-text, felaktiga ARIA-attribut och fokusfel redan i lint. Specen kräver WCAG AA. | Ingen a11y-lint (fel hittas först i Lighthouse). |
| Prettier 3 | Formatering, kontrolleras i CI med `--check`. | - |
| Vitest + `jsdom` + `@testing-library/react` + `@testing-library/dom` + `@testing-library/user-event` + `@testing-library/jest-dom` | Specen. | Jest. |
| `@vitest/coverage-v8` **5.1.1** (devDependency, installeras i 1.8, D54) | LARDOMAR kräver `vitest --coverage` på nya filer. Vitest kräver ett täckningspaket med exakt samma version som Vitest själv: `vitest` 5.1.1 har peer-kravet `"@vitest/coverage-v8": "5.1.1"` i `web/package-lock.json`. V8 mäter med motorns inbyggda täckning, utan att källan transformeras. | `@vitest/coverage-istanbul` (instrumenterar källan, ett steg till mellan testet och koden). Täckning i CI med procentgränser (en procentsats avgör inte varje otäckt rad, vilket regeln kräver). |
| `@playwright/test` **1.65.1** (devDependency, installerad i 1.8 med `--save-exact`, D56), bara lokalt i Fas 1 | Används till: logojämförelsen i 1.8, rastring av SVG i medieskriptet (1.14, 1.21) och responsivitetskontrollen i 1.22. Det enda pålitliga sättet att mäta "ingen vågrät rullning" i en riktig webbläsare vid 375/768/1440 px och ta helsidesbilder per bredd. Används med `channel: 'chrome'` (Chrome finns, K19). | Manuell kontroll i DevTools (går inte att upprepa eller granska). Playwright i CI (ökar CI-tiden och kräver webbläsarinstallation; tas upp i Fas 4). |
| `lighthouse` (devDependency) | Specens klarkriterium. Som devDependency blir versionen låst i lockfilen och mätningen går att upprepa. | `npx lighthouse@latest` (olåst version), PageSpeed Insights (kräver publicerad sida). |
| Typsnitt: Fraunces (rubriker) via `@fontsource-variable/fraunces` och Inter (brödtext) via `@fontsource-variable/inter` (F5) | A2: självhostat, inget hämtas från tredje part. Båda är OFL, som uttryckligen tillåter spridning. Fontsource-paketen buntas av Vite och serveras från samma origin. | Google Fonts-CDN. Typsnitt som inte är OFL (F5). |
| Ikoner: egenritade SVG-komponenter | Ikonerna som behövs är enkla (uppräknade i avsnitt 1 under `components/icons/`). Inget beroende, ingen licensfråga. | lucide-react m.fl. |
| `cn()` i `src/lib/cn.ts` | En rad, ersätter `clsx`. | clsx, tailwind-merge. |
| `ffmpeg-static` (devDependency) | ffmpeg finns inte i systemet (K18), och ingen programvara installeras i systemet (F7). Paketet levererar en ffmpeg-binär via npm, låst i lockfilen. Konverterar användarens hero-video och dess poster (A16, D81) och skapar platshållarnas bildformat (AVIF/WebP/JPEG). Ett verktyg för all media. | ffmpeg installerat i systemet (F7). sharp (täcker inte video). |

**Versioner.** Det enda arkitekten kan stå för är det som verifierats lokalt:
.NET SDK 10.0.302, Node v24.19.0, npm 11.17.0 (avsnitt 12). Major-versionerna
ovan ("≥ 19", "4", "≥ 7", "3") är minimikrav. Byggaren installerar senaste
stabila version av varje paket när paketet läggs till, med undantag för de
låsningar som står i D-posterna (D37 `xunit.v3.mtp-off`, D39 ESLint 9.39.5,
D40 TypeScript 6.0.3, D41 `@types/node` exakt inom ^24) och de versioner som
står i fetstil i tabellen (`@vitest/coverage-v8` 5.1.1, D54, `@playwright/test`
1.65.1, D56). Ingen `--legacy-peer-deps`.
Alla npm-paket installeras med `--save-exact`, så att `package.json`
anger exakta versioner (inga `^` eller `~`). Byggaren låser versionen via
`package-lock.json` respektive `packages.lock.json`, och redovisar de faktiska
versionerna (utdrag ur `npm ls --depth=0` och `Directory.Packages.props`) i
redovisningen för 1.3 och 1.5. Ingen version skrivs in i README förrän den är
låst.

## 3. Datamodell

Fas 1 har ingen databasmodell (den kommer i Fas 2). Datamodellen i Fas 1 är
innehållet på landningssidan, tokenfilen och miljövariablerna.

### 3.1 Innehållstyper (`web/src/features/landing/content.ts`)

```ts
export type SectionId =         // 'mobilappen' och 'prisplan' togs bort i 1.18b (A18, A19, D115)
  'sa-fungerar-det' | 'lokalerna' | 'for-styrelsen' | 'vanliga-fragor';
                                 // Prettiers form: typen ryms på en rad (7.12, D115)

export interface Step {          // alla fält obligatoriska
  title: string;
  text: string;
  icon: 'bankid-login' | 'choose-premise' | 'book';   // egenritade ikoner, ingen BankID-logotyp
}

export type PremiseId = 'laundry' | 'sauna' | 'party-room';

export interface PremiseRule {   // alla fält obligatoriska
  label: 'Pass' | 'Kvot' | 'Bokningsfönster' | 'Avbokning' | 'Special';
  value: string;
}

export interface Premise {       // alla fält obligatoriska
  id: PremiseId;
  name: string;
  imageBasePath: string;         // '/media/premises/laundry' osv.
  imageAlt: string;
  rules: readonly PremiseRule[]; // i ordningen Pass, Kvot, Bokningsfönster, Avbokning, Special
}

export interface BoardIllustration { // alla fält obligatoriska; innehåll i 7.4 (1.15, D107)
  label: string;                 // aria-label på illustrationsytan
  title: string;                 // rubrikraden i illustrationen
  rows: readonly string[];       // raderna under rubriken
}

export interface ForBoardContent { // alla fält obligatoriska; innehåll i 7.4 (1.15, D107)
  title: string;
  intro: string;
  features: readonly string[];
  badge: string;
  caption: string;               // samma bildtext i varje figur
  illustrations: readonly BoardIllustration[];
}

export interface FaqItem {       // alla fält obligatoriska
  id: string;                    // ASCII, kebab-case
  question: string;
  answer: string;
}

export interface FaqContent {    // alla fält obligatoriska; innehåll i 7.7 (1.18, D114)
  title: string;
  items: readonly FaqItem[];     // i tabellens ordning i 7.7
}
```

Typerna ovan är specen; varje typ läggs in i `content.ts` ordagrant (utan
kommentarerna) av den uppgift som först använder den, inte tidigare
(`FaqItem` och `FaqContent` i 1.18, D114).

**Ersatt av A18 och A19 (1.18b, D115):** typerna `NotificationExample`
(1.16, D108), `MobileAppContent` (1.16, D108), `PricingTier` och
`PricingContent` (1.17, D110) och `'mobilappen'` och `'prisplan'` i
`SectionId` stod i 3.1 till och med 1.18 och tas bort ur `content.ts` i
1.18b. Deras form finns i 7.5 och 7.6, som är märkta som ersatta, och i
git-historiken (1f2af1b).

`content.ts` exporterar konstanterna `HERO`, `HOW_IT_WORKS_TITLE`, `STEPS`,
`PREMISES_TITLE`, `PREMISES`, `FOR_BOARD`, `FAQ`, `FOOTER` och
`PRIVACY`. Varje konstant läggs till av den uppgift som först använder den,
och formen står i uppgiftens avsnitt i 7 (`HERO` i 7.1, `HOW_IT_WORKS_TITLE`
och `STEPS` i 7.2, `PREMISES_TITLE` och `PREMISES` i 7.3, `FOR_BOARD` i
7.4, `FAQ` i 7.7, D90, D92, D101, D107, D114). `MOBILE_APP` (7.5, D108) och
`PRICING` (7.6, D110) togs bort i 1.18b (A18, A19, D115). `SECTION_IDS` läggs till först när någon kod
använder den (D92). Sektionskomponenterna hämtar all synlig text härifrån. Texterna står
ordagrant i avsnitt 7. Testerna skriver de förväntade texterna som litteraler i
testfilen och importerar dem **inte** från `content.ts` (annars testar testet
sig självt).

### 3.2 Tokenfilen

`web/src/styles/tokens.css` innehåller ett `@theme`-block (ordagrant i 4.6).
Färger skrivs bara som `--color-<namn>: #RRGGBB;` (sex hexsiffror; filen
använder gemener) eller, för overlay, `--color-<namn>: rgb(R G B / A);` med
heltal 0-255 för R, G och B och för A `0`, `1` eller `0.` följt av en eller två
siffror. Den enda andra `--color-`-raden som får finnas är nollställningen
`--color-*: initial;`, exakt en gång och före alla färgtokens. Testet i 1.7
tolkar filen med `readColorTokens` (4.2), som kastar på varje annan rad som
innehåller `--color-`; reglerna och felen står i feltabellen i 4.2.

### 3.3 Miljövariabler (`.env.example` i roten)

| Namn | Obligatorisk | Läses av | Platshållare i `.env.example` |
|------|--------------|----------|-------------------------------|
| `POSTGRES_USER` | ja | db-tjänsten i Compose | `grannbo` |
| `POSTGRES_PASSWORD` | ja | db-tjänsten i Compose | `byt-mig` |
| `POSTGRES_DB` | ja | db-tjänsten i Compose | `grannbo` |
| `POSTGRES_PORT` | nej (standard 5432) | port på värden för db | `5432` |
| `API_PORT` | nej (standard 8080) | port på värden för api | `8080` |
| `ASPNETCORE_ENVIRONMENT` | nej (standard `Development`) | api-tjänsten | `Development` |

Webben läser inga miljövariabler i Fas 1. API:t läser ingen anslutningssträng i
Fas 1. Varje variabel som någon kod eller Compose-filen läser ska stå i tabellen
och i `.env.example`; en ny variabel läggs till här först.

## 4. Design tokens

### 4.1 Färger (`--color-*`)

Standardpaletten nollställs med `--color-*: initial;` som första rad i
`@theme` (4.6), så att bara tokens nedan finns som färgklasser. Testet kräver
raden exakt en gång och före alla färgtokens (C7 och C9 i 4.2).

Basvärdena är uppmätta i logotypens PNG (pixelräkning av koordinatorn, A1):
nattblå `#1B2A41`, orange `#E38B5C`, neutral ljus `#C9D2DE`, bakgrund
`#F4F6F9` och sekundär text `#475569`. Varje skala utgår från sitt basvärde
(markerat **bas**); övriga steg är härledda av arkitekten. Bara steg som har en
användning nedan finns som token. Ett nytt steg (t.ex. `primary-500`) läggs
till här först, med sin användning, när en komponent behöver det.

| Token | Värde | Användning |
|-------|-------|------------|
| `primary-900` | `#1B2A41` **bas** | Primärfärg (logotypen). Rubriker, brödtext, primärknapp, footer-bakgrund, fokusring på ljus botten |
| `primary-800` | `#273A58` | Primärknappens hover |
| `primary-100` | `#E2E7EF` | Badge `neutral`, illustrationsytor, skeleton, hover-yta för Button `secondary` (T11, D78) |
| `accent-500` | `#E38B5C` **bas** | Accentfärg (logotypen). Se regeln under tabellen |
| `accent-700` | `#9A4A28` | Accent som text och meningsbärande ikon på ljus botten |
| `accent-100` | `#FBEAE0` | Badge `accent` |
| `neutral-50` | `#F4F6F9` **bas** | Sidans bakgrund |
| `neutral-300` | `#C9D2DE` **bas** | Dekorativa avdelare och kortkanter (logotypens ljusgrå ruta), sekundär text på primary-900 |
| `neutral-500` | `#7A8399` | Kantlinje för Input (icke-text, 3:1) |
| `neutral-600` | `#475569` **bas** | Sekundär text på ljus botten |
| `white` | `#FFFFFF` | Kortytor, text på primary-900, fokusring och kant i heron (N5), hover-yta för Button `accent` och `inverse` (T2, D78) |
| `success-700` | `#2E6B3F` | Toast `success` text/ikon |
| `success-100` | `#E3F1E6` | Toast `success` yta |
| `danger-700` | `#B3261E` | Felmeddelanden i Input, Toast `error` |
| `danger-100` | `#FBE4E2` | Toast `error` yta |
| `overlay` | `rgb(27 42 65 / 0.7)` | Herons gradient, ljusaste punkten |
| `overlay-strong` | `rgb(27 42 65 / 0.85)` | Herons gradient, mörkaste punkten |

**Regel för `accent-500` (`#E38B5C`).** Klarar inte AA som text på ljus botten.
Den får användas: som yta med `primary-900`-text (par T7); i logotypen; som
dekorativ yta eller dekorativ ikon (`aria-hidden`, bär ingen information); och
som text, ikon eller fokusring på `primary-900` (par T19, N4). Den får **inte**
användas som text i någon storlek, eller som meningsbärande ikon, på
`neutral-50` eller `white`. Där används `accent-700`. Skäl (A11): stor text
kräver 3:1 (WCAG 1.4.3) och meningsbärande ikoner 3:1 (WCAG 1.4.11), och
`#E38B5C` mot `#F4F6F9` ger 2.39 (avsnitt 12). Paret X1 i 4.2 är testets belägg
för det.

Bakgrunden är logotypens `#F4F6F9`, inte en varm off-white som specen
(avsnitt 6) föreslår: användaren har bestämt att logotypens färger går före
specen här (A1). Herons gradient går från `overlay` till `overlay-strong`, så
ingen punkt bakom heron-texten är ljusare än `overlay`.

Kvoterna för alla par i 4.2, också för stegen som arkitekten valde
(`primary-800`, `primary-100`, `accent-100`, `neutral-500`, `success-*`,
`danger-*`, overlay), räknades ut oavrundade av testet i 1.7 (byggarens
körning 2026-11-20) och står i avsnitt 12, K23. Facit för alla par är testet
i 1.7. Klarar ett par inte kravet ändrar
byggaren **inte** färgen själv utan lämnar tillbaka till arkitekten.

### 4.2 Kontrastpar som testet i 1.7 kräver

Formeln är WCAG 2.x (relativ luminans, sRGB-linearisering med 0,04045, kvot
`(L1 + 0,05) / (L2 + 0,05)`). Testet jämför det oavrundade talet med gränsen och
skriver ut kvoten med sex decimaler i testnamnet eller assert-meddelandet.

Text, krav ≥ 4,5:1:

| # | Förgrund | Bakgrund | Var |
|---|----------|----------|-----|
| T1 | primary-900 | neutral-50 | Brödtext, rubriker |
| T2 | primary-900 | white | Text i kort |
| T3 | neutral-600 | neutral-50 | Sekundär text |
| T4 | neutral-600 | white | Sekundär text i kort |
| T5 | white | primary-900 | Primärknapp, footer |
| T6 | white | primary-800 | Primärknapp hover |
| T7 | primary-900 | accent-500 | Accentknapp |
| T8 | accent-700 | neutral-50 | Accenttext |
| T9 | accent-700 | white | Accenttext i kort |
| T10 | accent-700 | accent-100 | Badge accent |
| T11 | primary-900 | primary-100 | Badge neutral, illustrationer |
| T12 | neutral-300 | primary-900 | Sekundär text i footern |
| T13 | danger-700 | neutral-50 | Fel under Input |
| T14 | danger-700 | white | Fel under Input i kort |
| T15 | danger-700 | danger-100 | Toast error |
| T16 | success-700 | success-100 | Toast success |
| T17 | primary-900 | white | Toast info (samma som T2, egen rad för spårbarhet) |
| T18 | white | `overlay` komponerad över `#FFFFFF` | Heron-text i värsta fall (vit videobild bakom overlay) |
| T19 | accent-500 | primary-900 | Accenttext och accentikoner på mörk botten (footer) |

Dokumenterat underkänt par, krav **< 3:1** (testet visar att regeln för
`accent-500` i 4.1 behövs):

| # | Förgrund | Bakgrund | Var |
|---|----------|----------|-----|
| X1 | accent-500 | neutral-50 | Förbjuden användning: orange text eller meningsbärande ikon på sidans bakgrund |

Icke-text (WCAG 1.4.11), krav ≥ 3:1:

| # | Förgrund | Bakgrund | Var |
|---|----------|----------|-----|
| N1 | neutral-500 | white | Input-kant |
| N2 | neutral-500 | neutral-50 | Input-kant |
| N3 | primary-900 | neutral-50 | Fokusring på ljus botten |
| N4 | accent-500 | primary-900 | Fokusring på mörk botten (footer) |
| N5 | white | `overlay` komponerad över `#FFFFFF` | Fokusring och knappkant i heron |

**`web/tests/tokens-contrast.test.ts`** (`// @vitest-environment node`) läser
`tokens.css` med `readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')`
och tolkar den med `readColorTokens`. Paren står som litteraler i testfilen
(id, förgrund, bakgrund, gräns). För varje par kräver testet först
`expect(tokens.has(<namn>)).toBe(true)` för båda namnen, så att testet faller om
en token som paret namnger saknas. Färger tolkas med `parseHex`, utom i T18 och
N5, där bakgrunden är `composite(parseRgba(tokens.get('overlay')), parseHex('#FFFFFF'))`.

```ts
// web/tests/support/contrast.ts
export type Rgb = { r: number; g: number; b: number };        // heltal 0-255
export function parseHex(hex: string): Rgb;                    // '#RRGGBB' (versaler eller gemener), kastar annars (C1)
export function parseRgba(value: string): Rgb & { a: number }; // 'rgb(R G B / A)', kastar annars (C2, C3)
export function composite(top: Rgb & { a: number }, bottom: Rgb): Rgb; // avrundar varje kanal (C4, C5)
export function relativeLuminance(color: Rgb): number;         // (C4)
export function contrastRatio(a: Rgb, b: Rgb): number;         // (C4 via relativeLuminance)
export function readColorTokens(cssText: string): Map<string, string>; // 'primary-900' -> '#1b2a41' (C1-C3, C6-C9)
```

Inga andra exporter. Alla fel kastas som `Error` (samma feltyp i hela
modulen) med meddelandet ordagrant enligt tabellen; `${x}` är en
mallsträngsinterpolation av värdet, och citattecknen är raka ASCII-`"`.

| Id | Funktion | Villkor | `Error.message`, ordagrant |
|----|----------|---------|----------------------------|
| C1 | `parseHex` | `hex` matchar inte `/^#[0-9A-Fa-f]{6}$/` | `` `Ogiltig hexfärg "${hex}". Formen ska vara #RRGGBB.` `` |
| C2 | `parseRgba` | `value` matchar inte `/^rgb\((\d{1,3}) (\d{1,3}) (\d{1,3}) \/ (0\|1\|0\.\d{1,2})\)$/` | `` `Ogiltig rgb-färg "${value}". Formen ska vara rgb(R G B / A).` `` |
| C3 | `parseRgba` | formen stämmer, men R, G eller B tolkat med `Number` är större än 255 | `` `Ogiltig rgb-färg "${value}". R, G och B ska vara heltal mellan 0 och 255.` `` |
| C4 | `composite` (för `top`, sedan `bottom`), `relativeLuminance` (och därmed `contrastRatio`, för `a`, sedan `b`) | någon av `r`, `g`, `b` är inte `Number.isInteger`, är `< 0` eller `> 255` | `` `Ogiltig färg ${JSON.stringify(color)}. R, G och B ska vara heltal mellan 0 och 255.` `` där `color` är argumentet som det skickades in |
| C5 | `composite` | `!(top.a >= 0 && top.a <= 1)` (fångar även `NaN`) | `` `Ogiltig alfa ${top.a}. A ska vara ett tal mellan 0 och 1.` `` |
| C6 | `readColorTokens` | en rad som innehåller `--color-`, inte är nollställningsraden och inte matchar `/^--color-([a-z0-9]+(?:-[a-z0-9]+)*): (#[^;]*\|rgb\([^;]*);$/` | `` `Ogiltig färgrad ${n} i tokenfilen: "${line}". Formen ska vara --color-<namn>: #RRGGBB; eller --color-<namn>: rgb(R G B / A);` `` |
| C7 | `readColorTokens` | nollställningsraden `--color-*: initial;` när nollställningen eller någon färgtoken redan har lästs | `` `Raden "--color-*: initial;" på rad ${n} ska stå exakt en gång och före alla färgtokens.` `` |
| C8 | `readColorTokens` | en giltig färgrad vars namn redan finns i resultatet (dubblerad token) | `` `Färgtoken "${name}" finns redan; dubblett på rad ${n}.` `` |
| C9 | `readColorTokens` | alla rader är lästa och nollställningsraden har inte förekommit (även tom text) | `` `Tokenfilen saknar raden "--color-*: initial;".` `` |

(`\|` i C2 och C6 är tabellens escape för `|`; i koden står `|`.) C3 behöver
ingen kontroll av A: mönstret i C2 släpper bara igenom `0`, `1` och `0.d`/`0.dd`,
så en intervallkontroll av A i `parseRgba` vore en gren som ingen indata når.

**`readColorTokens`, exakt regel.** `cssText` delas på `'\n'`, och varje rad
trimmas med `trim()` (det tar också bort `\r`). `n` är radens nummer räknat
från 1, `line` den trimmade raden. Raderna gås igenom i ordning:

1. Rad som inte innehåller `--color-`: hoppas över (t.ex. `@theme {`,
   `--font-body: …`, skuggorna).
2. Rad som är exakt `--color-*: initial;`: C7 om nollställningen eller någon
   färgtoken redan har lästs, annars noteras att nollställningen finns. Raden
   ger ingen post i resultatet. Varje annan stavning (`--color-*:initial;`,
   `--color-*: initial !important;`) går vidare till steg 3 och ger C6.
3. Övriga rader: C6 om mönstret i C6 inte matchar. Annars tolkas värdet
   (andra gruppen) med `parseHex` om det börjar med `#`, annars med
   `parseRgba`; deras fel (C1-C3) släpps igenom oförändrade, utan omslag.
   Därefter C8 om namnet redan finns. Annars läggs `namn -> värde` till, med
   värdet som det står i filen (t.ex. `'#1b2a41'`, `'rgb(27 42 65 / 0.7)'`).
4. Efter sista raden: C9 om nollställningen inte har förekommit.

En ogiltig rad hoppas alltså **aldrig** över; funktionen kastar på första
felet. En dubblerad token kastar C8 på den andra förekomsten, även om båda har
samma värde. Kontrollordningen per rad är C7, C6, C1-C3, C8: en dubblett med
ogiltigt värde ger värdets fel, inte C8.

**Det `readColorTokens` inte fångar:** en färgtoken som deklareras i en annan
fil än `tokens.css` (t.ex. ett `@theme` i `index.css`; 4.6 tillåter inget
sådant); en egenskap med annat skiftläge (`--COLOR-x`) eller CSS-escape
(`--\63olor-x`); värden som tolkas rätt men är fel färg. Den fångar för mycket
i ett fall: en kommentar som innehåller `--color-` ger C6.

**`composite`, exakt regel.** Kontrollordning: C4 för `top`, C5, C4 för
`bottom`. Varje kanal är `Math.round(top.c * top.a + bottom.c * (1 - top.a))`,
så resultatet är alltid ett giltigt `Rgb` med heltal (den färg skärmen visar).
`overlay` över `#FFFFFF` ger `{ r: 95, g: 106, b: 122 }`
(27·0,7+255·0,3 = 95,4; 42·0,7+255·0,3 = 105,9; 65·0,7+255·0,3 = 122,0).
T18 och N5 räknas på den avrundade färgen och kräver ≥ 4,5 respektive ≥ 3;
testet asserterar inte kvoten exakt utan skriver ut den med sex decimaler.
Med oavrundad komposition gav T18 5.483893 (byggarens körning i en kopia,
1.7-förstudien 2026-11-20). Med avrundad komposition gav T18 och N5 båda
5.484144, och `composite` gav `{ r: 95, g: 106, b: 122 }` (byggarens körning
i 1.7, 2026-11-20, avsnitt 12, K23).

**`relativeLuminance` och `contrastRatio`.** Kanal `c/255`; `≤ 0,04045` ger
`c/12,92`, annars `((c + 0,055)/1,055) ** 2,4`; `L = 0,2126 R + 0,7152 G + 0,0722 B`.
`contrastRatio` = `(max(L1, L2) + 0,05) / (min(L1, L2) + 0,05)`.

**`web/tests/support/contrast.test.ts`** (`// @vitest-environment node`, fångas
av Vitests `include` `tests/**/*.test.ts` och av `tsconfig.test.json`). Varje
undantagstest asserterar hela meddelandet som litteral
med `toThrow(new Error('<hela texten>'))`. Testfall:

- `parseHex`: `'#1B2A41'` och `'#1b2a41'` ger båda `{ r: 27, g: 42, b: 65 }`;
  C1 för `'#1B2A4'`, `'#1B2A411'`, `'1B2A41'`, `'#1B2A4G'`, `' #1B2A41'`.
- `parseRgba`: `'rgb(27 42 65 / 0.7)'` ger `{ r: 27, g: 42, b: 65, a: 0.7 }`;
  `'/ 0.85'`, `'/ 0'` och `'/ 1'` godtas; `'rgb(255 255 255 / 1)'` godtas;
  C3 för `256` i R, i G och i B (ett fall per kanal); C2 för
  `'rgb(27, 42, 65, 0.7)'`, `'rgba(27 42 65 / 0.7)'`, `'rgb(27 42 65 / 1.0)'`,
  `'rgb(27 42 65 / 0.855)'`, `'rgb(27 42 65)'`, `' rgb(27 42 65 / 0.7)'`
  (inledande blanksteg) och `'rgb(27 42 65 / 0.7) '` (avslutande blanksteg).
- `composite`: `overlay` över vitt ger `{ r: 95, g: 106, b: 122 }`; `a: 0` ger
  `bottom`; `a: 1` ger `top`; C5 för `a` = `-0.01`, `1.01` och `NaN`, och
  inget fel för `0` och `1`; C4 för `top` med `r: 256`, för `bottom` med
  `g: -1` och för `top` med `b: 1.5`. Kontrollordningen prövas med två fall:
  `top` `{ r: 256, g: 42, b: 65, a: 2 }` över vitt ger C4 (C4 för `top` före
  C5), och `top` `{ r: 27, g: 42, b: 65, a: 2 }` över
  `{ r: 255, g: -1, b: 255 }` ger C5 (C5 före C4 för `bottom`).
- `relativeLuminance`: svart ger `0`; `{255,0,0}`, `{0,255,0}`, `{0,0,255}` ger
  `toBeCloseTo` `0.2126`, `0.7152`, `0.0722` (12 decimaler); gränsen 0,04045
  ligger mellan heltalskanalerna 10 och 11 (10/255 = 0,0392, 11/255 = 0,0431;
  inget heltal ligger precis på den), så `{10,10,10}` jämförs med litteralen
  `10 / 255 / 12.92` och `{11,11,11}` med `((11 / 255 + 0.055) / 1.055) ** 2.4`
  (`toBeCloseTo`, 12 decimaler); C4 för `256`, `-1` och `1.5` i var sin kanal (r, g, b).
- `contrastRatio`: svart mot vitt `toBeCloseTo(21, 10)` (det oavrundade värdet
  redovisades inte i 1.7; ingen exakthet påstås här), samma färg mot sig själv
  `toBe(1)`, `contrastRatio(a, b)` lika med `contrastRatio(b, a)` för
  `#1B2A41`/`#F4F6F9`, och C4 för andra argumentet.
- `readColorTokens`: en text med nollställningen, en hex-rad, en rgb-rad och en
  `--font-`-rad ger exakt de två färgposterna i ordning; samma text med `\r\n`
  ger samma resultat; C6 för `--color-x: red;`, `--color-x: #1b2a41`
  (semikolon saknas), `--color-x: #1b2a41; --color-y: #ffffff;`,
  `--color-X: #1b2a41;`, `--color-*:initial;`; C1 och C2 genom
  `--color-x: #1b2a4;` respektive `--color-x: rgb(1, 2, 3);`; C7 när
  nollställningen står efter en färgtoken och när den står två gånger; C8 för
  en dubblett med samma värde och med annat värde; dubblett med ogiltigt
  värde ger C1, inte C8; C9 för tom text och för en text med bara färgtokens.

### 4.3 Typsnitt (`--font-*`, nollställs med `--font-*: initial;`)

| Token | Värde | Användning |
|-------|-------|------------|
| `--font-heading` | `'Fraunces Variable', ui-serif, Georgia, serif` | h1-h3, prisnivåer |
| `--font-body` | `'Inter Variable', ui-sans-serif, system-ui, sans-serif` | All annan text, och logotypens ordmärke (F9, 4.5) |

(Enkla citattecken, eftersom `.prettierrc.json` har `singleQuote` och det
gäller CSS, 5.1.)

- Paketen installeras i 1.7 som `dependencies` (de buntas in i appen) med
  `--save-exact`. I `main.tsx` importeras
  `@fontsource-variable/fraunces/index.css` och
  `@fontsource-variable/inter/index.css` (filen ordagrant i 4.6). Sökvägen
  slutar på `.css`, så att importen matchar deklarationen `*.css` i
  `vite/client`-typerna och `tsc -b` inte behöver hitta typer för ett paket
  som bara innehåller CSS. `./index.css` ska vara exporterad i `exports` i
  paketens `package.json` (direkt eller via ett mönster); i 1.7 (2026-11-20)
  var den det via mönstret `"./*.css"` (avsnitt 12). Saknas exporten efter en
  uppdatering av paketen lämnas det tillbaka till arkitekten. Inga egna
  `@font-face` och inga typsnittsfiler i `src/`.
- Typsnittsnamnen ovan (`Fraunces Variable`, `Inter Variable`) ska stämma med
  `font-family` i `node_modules/@fontsource-variable/*/index.css`. Skiljer de
  sig lämnas det tillbaka till arkitekten. I 1.7-förstudien 2026-11-20 gav
  paketen 5.3.0 `'Fraunces Variable'` respektive `'Inter Variable'`, och de
  installerade paketen efter 1.7 hade samma rader (avsnitt 12).
- Inga `<link>` till externa typsnittsvärdar. Spärren ligger i
  **`web/tests/fonts-local.test.ts`** (`// @vitest-environment node`). Den
  läser `index.html` och varje `.css`-fil under `src/`, vald rekursivt med
  `readdirSync(dir, { withFileTypes: true })` där bara poster med
  `isDirectory()` gås in i (symboliska länkar följs inte). Sökvägar byggs från
  `new URL('..', import.meta.url)` (katalogen `web/`). Den söker med
  `/fonts\.googleapis|fonts\.gstatic/i` och kräver
  `expect(hits).toEqual([])`, där varje träff är `'<sökväg relativt web/, med />: <träff>'`.
  För att en tom genomgång inte ska bli grön kräver testet också att listan
  över lästa filer innehåller `index.html`, `src/styles/index.css` och
  `src/styles/tokens.css`, och att varje läst fil utom `index.html` slutar på
  `.css` (så att urvalet inte tyst vidgas eller byts ut).
  Mutationer i kopian `.scratch/tc` (5.1, "Beviset i 1.7"), en i taget och
  borttagen före nästa; var och en ska ge EXIT≠0 i K11
  (`(cd .scratch/tc && timeout 900 npm test)`) med `fonts-local.test.ts` som
  enda fallerade testfil:
  M1 `@import url('https://fonts.googleapis.com/css2?family=Inter');` först i
  `src/styles/index.css`; M2 en ny fil `src/styles/probe/deep.css` med
  `/* FONTS.GSTATIC.COM */`; M3 raden
  `<link rel="stylesheet" href="https://Fonts.Googleapis.com/css2">` i `index.html`.
  Utfallet i 1.7 står i avsnitt 12 ("Spärren mot externa typsnittsvärdar, M1–M3").
  **Det spärren inte fångar:** andra typsnittsvärdar (t.ex. Typekit, Bunny
  Fonts); en extern URL i en `.ts`/`.tsx`-fil eller i `public/`; CSS-escapes
  eller procentkodning av värdnamnet (`fonts\2e googleapis`,
  `fonts%2Egoogleapis`). Den fångar för mycket i ett fall: värdnamnet i en
  kommentar ger också träff.
- Typsnittens licens står under rubriken `## Typsnitt` i `docs/media-credits.md`,
  som skapas i 1.20 (format i avsnitt 8). I 1.7 redovisades bara licensen
  (`OFL-1.1` för båda paketen, avsnitt 12).

Rubrikskala (Tailwinds standardstorlekar, mobil först):

| Element | Klasser |
|---------|---------|
| h1 (bara heron) | `font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight` |
| h2 (sektionsrubrik) | `font-heading text-3xl md:text-4xl font-semibold tracking-tight` |
| h3 | `font-heading text-xl font-semibold` |
| Brödtext | `font-body text-base md:text-lg` (ingress), `text-base` (övrigt) |

### 4.4 Avstånd, bredd, radier och skuggor

- Avstånd: Tailwinds standardskala (`--spacing: 0.25rem`) behålls. Sektioner
  använder `py-16 md:py-24`, sidmarginal `px-5 md:px-8`.
- `--container-content: 72rem` (klassen `max-w-content`) för allt innehåll.
- Brytpunkter: Tailwinds standard (`sm` 640, `md` 768, `lg` 1024, `xl` 1280).
- Radier (nollställs med `--radius-*: initial;`):
  `--radius-sm: 0.375rem` (Badge), `--radius-md: 0.625rem` (Button, Input),
  `--radius-lg: 1rem` (Card, Toast). `--radius-xl: 1.5rem` (telefonmockupen)
  togs bort i 1.18b, eftersom ingen annan klass använde `rounded-xl` (A18,
  D115). `rounded-full` är statisk i Tailwind 4 och finns kvar.
- Skuggor (nollställs med `--shadow-*: initial;`):
  `--shadow-sm: 0 1px 2px rgb(27 42 65 / 0.06)`,
  `--shadow-md: 0 4px 16px -4px rgb(27 42 65 / 0.12)`,
  `--shadow-lg: 0 16px 40px -12px rgb(27 42 65 / 0.2)`
  (`rgb(27 42 65)` är `primary-900`, `#1B2A41`).
- Fokus: alla interaktiva element har
  `focus-visible:outline-2 focus-visible:outline-offset-2` med
  `outline-primary-900` på ljus botten och `outline-accent-500` på mörk botten
  (footer) eller `outline-white` i heron. För `Button` och `ButtonLink` väljs
  färgen av varianten, inte av anroparen: `primary` och `secondary` har
  `outline-primary-900` och används bara på ljus botten; `accent` och
  `inverse` har `outline-white` och används bara i heron (6.1, D78).

### 4.5 Logotyp och favicon (1.8)

- Källa (A15, D69): `docs/brand/logo-source.png`, en byte-identisk kopia av
  `grannbo-logo.png` (1706×400 px, PNG RGBA med genomskinlig bakgrund). Den
  är facit för både form och färg, och ingen annan logotypfil gäller.
  - **Layouten:** liggande, med märket till vänster och ordmärket "Grannbo"
    till höger.
  - **Märket:** en kalender som rutnät 3×4 med två ringar upptill. Ett
    orange hus står i rad 2, kolumn 2, och en ljusgrå ruta längst ned till
    höger. Övriga rutor är nattblå.
  - **Ingen tagline.**
- Mätning: 5.1, "Måttabellen" (D70). Måtten i loggen `matt` är facit för
  SVG:n och uppskattas inte på fri hand. Hörnradier och proportioner tas ur
  den nya filen. Värdena från 1.8:s första och andra varv (JPEG:en, D68)
  gäller inte längre.
- `web/src/components/brand/Logo.tsx`:

```ts
export interface LogoProps {
  variant?: 'full' | 'mark';      // standard 'full': märke + ordmärke i samma SVG
  tone?: 'onLight' | 'onDark';    // standard 'onLight'
  className?: string;
}
export function Logo(props: LogoProps): JSX.Element;
```

  `Logo` returnerar ett enda `<svg>`-element, utan omslutande `span` (D69).
  - **Tillgänglighet:** `<svg>` har `role="img"` och `aria-labelledby` till
    ett `useId`-id. Första barnet är `<title id={…}>Grannbo</title>`.
  - **Klasser:** `class` är `h-12 w-auto`, följt av ett mellanslag och
    `className` om den är satt. Utan `className` står varken en tom klass
    eller `undefined`.
  - **`viewBox`:** `variant="mark"` har märkets `viewBox` (`0 0 <mw> <mh>`).
    `variant="full"` har `0 0 <fw> <mh>`, där `fw` når till ordmärkets
    högerkant. Talen kommer ur loggen `matt` (5.1).
  - **Märkets element** står i samma ordning i båda varianterna:
    1. de två ringarna, vänster och sedan höger, som `rect` med `rx` lika med
       halva bredden;
    2. rad 1: fyra `rect`;
    3. rad 2: en `rect`, huset som en `path`, och två `rect`;
    4. rad 3: fyra `rect`, där den sista är den ljusa rutan.

    Koordinaterna är desamma i båda varianterna.
  - **Ordmärket (F9, D72):** finns bara i `variant="full"`, efter märket.
    Det är ett `<text>` med texten `Grannbo` och de här attributen, i den
    här ordningen:

    ```tsx
    <text
      x="<x>"
      y="<y>"
      fontSize="<s>"
      fontWeight="<w>"
      letterSpacing="<ls>"
      aria-hidden="true"
      className={`font-body ${base}`}
    >
      Grannbo
    </text>
    ```

    Raden `letterSpacing` finns bara om regeln för `<ls>` nedan kräver den.
    `font-body` är token `--font-body` (`'Inter Variable'`, 4.3). Det är
    Inter från det paket som redan finns, så inget nytt beroende behövs.
    Talen räknar byggaren fram med reglerna i 5.1, "Ordmärket". De skrivs
    med en decimal, utom `<w>`, som är ett heltal, och `<ls>`, som skrivs
    med två:
    - `<w>`: heltalsvikten vars stamtjocklek ligger närmast PNG:ns (D74);
    - `<s>`: storleken där höjden från baslinjen till överkanten av `b`
      blir lika med PNG:ns;
    - `<y>`: baslinjen ur `matt`;
    - `<x>`: läget där bläckets vänsterkant hamnar som i PNG:n;
    - `<ls>`: finns bara om bläckets bredd annars avviker mer än
      toleransen.

    Utfall i 1.8 tredje varvet (loggen
    `.scratch/logo/r3/ordmarke-matt-20261123T113904.log`, HEAD f090452,
    kodcommit ac4a9c4): `x="435.9"`, `y="307"`, `fontSize="290.6"`,
    `fontWeight="669"` och `letterSpacing="-1.96"`. `Logo.tsx` har samma tal
    (loggen `ordmarke`, rad `LOGO.TSX`).
  - **Färger:** bara klasser, inga hex-värden. Variabeln `base` är
    `fill-primary-900` (`onLight`) eller `fill-white` (`onDark`) och sitter
    på ringar, rutor och ordmärket. Huset har `fill-accent-500` och den
    ljusa rutan `fill-neutral-300`, i båda tonerna.
- `web/public/favicon.svg` (D69): bara märket.
  - **`viewBox` och geometri:** märkets `viewBox`, och samma element i samma
    ordning och med samma geometri som `variant="mark"`.
  - **Färger:** hex-värden direkt i `fill` (`#1b2a41`, `#e38b5c`,
    `#c9d2de`), eftersom filen inte kan läsa CSS-variabler.
  - **Titel:** `<title>Grannbo</title>`.
- Tester:
  - `web/tests/logo-colors.test.ts` (`// @vitest-environment node`, läser bara
    filer): varje hex-värde i `public/favicon.svg` finns bland färgtokens i
    `tokens.css` (jämfört som `parseHex`-värden, eftersom `tokens.css` skriver
    hex med gemener, 4.6); `src/components/brand/Logo.tsx` innehåller ingen hex-färg.
    Tokenvärdena läses med `readColorTokens` och båda sidor tolkas med
    `parseHex`, importerade från `tests/support/contrast.ts` (D58). Facit
    sedan 1.8 (D59): hjälparen `findHexColors` (regex
    `/#[0-9a-f]{3,8}\b/gi`) har egna fall som hittar hex i gemener, versaler,
    tre, sex och åtta tecken och två färger på en rad, och fall utan träff
    (`className="fill-primary-900"`, `fill="rgb(27 42 65)"`, `fill="red"`,
    tom text); `favicon.svg` ska innehålla minst en hex-färg; filhuvudet har
    avsnittet "Det spärren inte fångar" (andra färgformer än hex, hex som
    byggs vid körning, och att ett ankare av bara hex-tecken räknas som färg).
    Från 1.8 andra varvet (D65) prövar två fall utan träff `\b`, och de läggs
    till i listan med fall utan träff (`it.each` med testnamnet
    `finds no hex colour in %s`):
    - `'href="#background"'` ger `[]` (utan `\b` blir det `['#bac']`);
    - `'#123456789'` ger `[]` (utan `\b` blir det `['#12345678']`).
    Filhuvudets avsnitt "Det spärren inte fångar" får också meningen att hex
    som följs direkt av en bokstav, en siffra eller `_` (t.ex. `#1b2a41z`,
    eller fler än åtta hex-tecken) inte räknas som färg, och att ett ankare
    som börjar med hex-tecken men fortsätter med andra bokstäver
    (`#background`) därför inte räknas, medan ett ankare av bara hex-tecken
    (`#add`) fortfarande räknas. Mutationerna av regexen står i 5.1,
    "Mutationerna i 1.8".
  - `web/src/components/brand/Logo.test.tsx` (jsdom). Testet läser
    `favicon.svg` med Vites `?raw`-import
    (`import faviconSvg from '../../../public/favicon.svg?raw'`), inte med
    `node:fs`, och kan därför ligga intill komponenten i jsdom-miljön. Från
    1.8 tredje varvet (D69) kräver testet:
    1. tillgängligt namn "Grannbo" (`getByRole('img', { name: 'Grannbo' })`)
       för varje kombination av `variant` och `tone`, och med
       standardvärdena;
    2. att två `Logo` på samma sida har olika `aria-labelledby`;
    3. att `variant="mark"` har samma `viewBox` som `favicon.svg`, och att
       `variant="full"` har `viewBox` `0 0 <fw> <mh>` ur loggen `matt`,
       skriven som literal i testfilen;
    4. att märkets element stämmer med `favicon.svg` element för element, i
       båda varianterna. Märkets element är alla barn till `<svg>` utom
       `title` och `text`. De ska ha samma ordning, samma elementtyp och samma
       geometriattribut (`x`, `y`, `width`, `height`, `rx`, `d`). Bara färgen
       får skilja (klass i `Logo.tsx`, hex i `favicon.svg`);
    5. klasserna per `tone`, i elementens ordning: `base` på ringar och
       rutor, `fill-accent-500` på huset och `fill-neutral-300` på sista
       rutan. Den andra tonens basfärg förekommer inte;
    6. att `className` hamnar på `<svg>` i båda varianterna, och att `class`
       utan `className` är exakt `h-12 w-auto`;
    7. att `tone` är `onLight` som standard;
    8. att `favicon.svg` har `<title>Grannbo</title>`;
    9. ordmärket (D72):
       - `variant="full"`, också som standard, har exakt ett `<text>`;
       - `<text>` har `textContent` `Grannbo` och `aria-hidden="true"`;
       - klasserna är `font-body` och tonens basfärg (`fill-primary-900`
         för `onLight`, `fill-white` för `onDark`);
       - `x`, `y`, `font-size`, `font-weight` och, om det finns,
         `letter-spacing` är lika med literaler i testfilen;
       - `variant="mark"` har inget `<text>`.

    Testerna för taglinen och för ordmärket som HTML-text (`aria-hidden`
    på `span`, `text-*`-klasser) tas bort. Testfilen har ingen egen
    `afterEach(cleanup)`; städningen ligger i `src/test/setup.ts` (5.1, D60).
- `index.html` har favicon-raden i 7.10, oförändrad. `Logo` används första
  gången av `SiteHeader` i 1.5b.
- Visuell jämförelse (D70):
  - Byggaren öppnar `public/favicon.svg` med Playwright i en vy där 1
    SVG-enhet är 1 px, så att `<mw>`×`<mh>` px avrundas uppåt.
  - Skärmbilden sparas i `.scratch/logo/r3/` och läses bredvid märket i
    `docs/brand/logo-source.png`.
  - Skillnaderna i form redovisas i text (5.1, "Formjämförelsen").
  - Ordmärket jämförs med mätningen i 5.1, "Ordmärket" (D72).
- Färgkontroll: hex-värdet för varje färgyta i PNG:n (ringar, rutor, hus,
  ljus ruta, ordmärke) jämförs med token-värdet. Form och regler står i 5.1,
  "Färgjämförelsen".
- Utfall i 1.8 (commit e5237ad, 2026-11-20): enligt commitmeddelandet mättes
  märket i den inbäddade JPEG:en (1560x1080) och färgerna kontrollerades mot
  PNG:n; måttabellen, skalan och jämförelserna i form och färg står inte i den
  här filen (avsnitt 12, raden "Logotypen, 1.8"). `Logo.tsx` och
  `favicon.svg` fick `viewBox="0 0 317.9 307.8"` och samma former i samma
  ordning: ringarna som `rect` med `rx` lika med halva bredden, rutorna som
  `rect`, huset som en `path`. `favicon.svg` använde hex-värdena `#1b2a41`,
  `#e38b5c` och `#c9d2de`, som är tokens `primary-900`, `accent-500` och
  `neutral-300` i 4.6. Favicon-raden i `index.html` lades till enligt 7.10.
  I andra varvet (commit 3bcf6dd) fick huset nya mått ur JPEG:en enligt
  D68. Användaren bytte sedan källa (A15).
- Utfall i 1.8 tredje varvet:
  - **Ursprung:** all geometri i `Logo.tsx` och `favicon.svg` räknades om
    ur `docs/brand/logo-source.png` i kodcommit ac4a9c4.
  - **Loggarna:** 27 loggar i `.scratch/logo/r3/`, körda i en följd
    2026-11-23 kl. 11:38:51–11:39:46 (+0100) mot HEAD
    f090452e5d2609eb6d467a2fa17f9098b3562447, med `ÄNDRADE: 0` i varje
    logg.
  - **Kodkravet:** `kod-oforandrad-20261123T113851.log` gav `EXIT=0` för
    `git diff --quiet ac4a9c4ab85eb3f61a82af10f4adf63ebde25624 f090452e5d2609eb6d467a2fa17f9098b3562447 -- web docs/brand .gitattributes`.
  - **Utdrag:** utdragen nedan står ordagrant ur loggarna.
  - **Tidigare omgång:** loggarna från 11:10–11:11 har samma utfall, men
    deras `kod-oforandrad` saknade `.gitattributes`, så de räknas inte som
    bevis.

  Måttabellen och skalan (`matt-20261123T113853.log`):

  ```
  BILD: 1706x400 RGBA, täckning = alfa/255
  LUCKA MELLAN MÄRKE OCH ORDMÄRKE: kolumn 373-486 (114 kolumner)
  MÄRKET: 14 former (ringar 2, rutor 11, hus 1); ORDMÄRKET: 7 former
  SKALA: 1 (SVG-enheter per PNG-pixel)
  ORIGO: PNG (37.65,23.58) = SVG (0,0)
  HUS PNG: vänster vägg 120.59, höger vägg 201.76, botten 265.27, takfot vänster y 219.00, höger y 218.97 (E 218.99), takens lutning -1.0002 och 0.9999, skärning (161.18,178.40), nockens överkant 180.62
  HUS RADIER: nock 5.35, botten vänster 5.29, botten höger 5.28 -> r = 5.3
  TAKFOT VÄNSTER: underskott 0.771 px², radie 5.99 (0,0215 × r²), inom r ± 1,5 (3.8-6.8): ja
  TAKFOT HÖGER: underskott 0.576 px², radie 5.18 (0,0215 × r²), inom r ± 1,5 (3.8-6.8): ja
  ORDMÄRKE BLÄCK: PNG 487.65,114.40-1670.28,335.00 -> SVG 450.01,90.82-1632.64,311.42
  ORDMÄRKE BASLINJE: PNG 330.60 (r 330.60, n 330.60, n 330.60) -> SVG 307.02
  LOGO.TSX: 14 element, MARK_VIEWBOX '0 0 335.3 324.7', FULL_VIEWBOX '0 0 1632.6 324.7'
  1 rect PNG x,y,b,h,rx = 115.29,23.55,28.24,56.42,14.22 -> SVG 77.6,0.0,28.2,56.4,14.2 | Logo.tsx 77.6,0,28.2,56.4,14.1 | diff 0.05,-0.03,0.04,0.02,0.12
  2 rect PNG x,y,b,h,rx = 270.59,23.62,28.24,56.30,14.08 -> SVG 232.9,0.0,28.2,56.3,14.1 | Logo.tsx 232.9,0,28.2,56.4,14.1 | diff 0.04,0.03,0.04,-0.10,-0.02
  3 rect PNG x,y,b,h,rx = 37.65,101.20,70.59,70.53,17.63 -> SVG 0.0,77.6,70.6,70.5,17.6 | Logo.tsx 0,77.6,70.6,70.6,17.7 | diff 0.00,0.02,-0.01,-0.07,-0.07
  4 rect PNG x,y,b,h,rx = 125.88,101.20,70.59,70.53,17.63 -> SVG 88.2,77.6,70.6,70.5,17.6 | Logo.tsx 88.2,77.6,70.6,70.6,17.7 | diff 0.04,0.02,-0.01,-0.07,-0.07
  5 rect PNG x,y,b,h,rx = 214.12,101.20,70.59,70.53,17.62 -> SVG 176.5,77.6,70.6,70.5,17.6 | Logo.tsx 176.5,77.6,70.6,70.6,17.7 | diff -0.03,0.02,-0.01,-0.07,-0.08
  6 rect PNG x,y,b,h,rx = 302.35,101.20,70.59,70.53,17.62 -> SVG 264.7,77.6,70.6,70.5,17.6 | Logo.tsx 264.7,77.6,70.6,70.6,17.7 | diff 0.01,0.02,-0.01,-0.07,-0.08
  7 rect PNG x,y,b,h,rx = 37.65,189.40,70.59,70.60,17.70 -> SVG 0.0,165.8,70.6,70.6,17.7 | Logo.tsx 0,165.8,70.6,70.6,17.7 | diff 0.00,0.02,-0.01,0.00,0.00
  8 path -> SVG d="M82.9 197.6A5.3 5.3 0 0 1 84.5 193.9L119.8 158.6A5.3 5.3 0 0 1 127.3 158.6L162.6 193.9A5.3 5.3 0 0 1 164.1 197.6V236.4A5.3 5.3 0 0 1 158.8 241.7H88.2A5.3 5.3 0 0 1 82.9 236.4Z" | Logo.tsx d="M82.9 197.6A5.3 5.3 0 0 1 84.5 193.9L119.8 158.6A5.3 5.3 0 0 1 127.3 158.6L162.6 193.9A5.3 5.3 0 0 1 164.1 197.6V236.4A5.3 5.3 0 0 1 158.8 241.7H88.2A5.3 5.3 0 0 1 82.9 236.4Z" | diff 0.04,0.00,0.00,0.00,0.00,0.00,0.00,-0.01,-0.05,-0.01,-0.04,0.00,0.00,0.00,0.00,0.00,-0.02,-0.04,-0.04,-0.05,0.00,0.00,0.00,0.00,0.00,0.01,0.00,-0.02,0.00,0.00,0.00,0.00,0.00,0.01,-0.02,0.04,0.00,0.00,0.00,0.00,0.00,0.04,-0.02
  9 rect PNG x,y,b,h,rx = 214.12,189.40,70.59,70.60,17.70 -> SVG 176.5,165.8,70.6,70.6,17.7 | Logo.tsx 176.5,165.8,70.6,70.6,17.7 | diff -0.03,0.02,-0.01,0.00,0.00
  10 rect PNG x,y,b,h,rx = 302.35,189.40,70.59,70.60,17.70 -> SVG 264.7,165.8,70.6,70.6,17.7 | Logo.tsx 264.7,165.8,70.6,70.6,17.7 | diff 0.01,0.02,-0.01,0.00,0.00
  11 rect PNG x,y,b,h,rx = 37.65,277.67,70.59,70.60,17.71 -> SVG 0.0,254.1,70.6,70.6,17.7 | Logo.tsx 0,254.1,70.6,70.6,17.7 | diff 0.00,-0.02,-0.01,0.00,0.01
  12 rect PNG x,y,b,h,rx = 125.88,277.67,70.59,70.60,17.71 -> SVG 88.2,254.1,70.6,70.6,17.7 | Logo.tsx 88.2,254.1,70.6,70.6,17.7 | diff 0.04,-0.02,-0.01,0.00,0.01
  13 rect PNG x,y,b,h,rx = 214.12,277.67,70.59,70.60,17.70 -> SVG 176.5,254.1,70.6,70.6,17.7 | Logo.tsx 176.5,254.1,70.6,70.6,17.7 | diff -0.03,-0.02,-0.01,0.00,0.00
  14 rect PNG x,y,b,h,rx = 302.35,277.67,70.59,70.60,17.70 -> SVG 264.7,254.1,70.6,70.6,17.7 | Logo.tsx 264.7,254.1,70.6,70.6,17.7 | diff 0.01,-0.02,-0.01,0.00,0.00
  15 viewBox MARK_VIEWBOX PNG märke: (x + b för rutan uppe till höger 372.94) − x0; (y + h för ljusa rutan 348.27) − y0 -> SVG 0 0 335.3 324.7 | Logo.tsx 0 0 335.3 324.7 | diff -0.01,-0.02
  16 viewBox FULL_VIEWBOX PNG hela: ordmärkets högra bläckkant 1670.28 − x0 -> SVG 0 0 1632.6 324.7 | Logo.tsx 0 0 1632.6 324.7 | diff 0.04,-0.02
  HUS KOMMANDON: MALALAVAHAZ (Logo.tsx)
  HUS RADIER: 5.3 5.3 5.3 5.3 5.3 (Logo.tsx; r = 5.3; krav MALALAVAHAZ och fem radier lika med r: ja)
  HUS KOMMANDON: MALALAVAHAZ (favicon.svg)
  HUS RADIER: 5.3 5.3 5.3 5.3 5.3 (favicon.svg; r = 5.3; krav MALALAVAHAZ och fem radier lika med r: ja)
  STÖRSTA |DIFF|: 0.12 (1)
  RADER UTANFÖR TOLERANS 0,25: 0
  EXIT=0
  ```

  Gränsproven:
  - `matt-neg-20261123T113854.log`: med den vänstra ringens `rx` 15.1 i
    stället för 14.1 gav den `1 rect … diff 0.05,-0.03,0.04,0.02,-0.88`,
    `RADER UTANFÖR TOLERANS 0,25: 1` och `EXIT=0`.
  - `matt-hus-neg-20261123T113856.log`: gav
    `HUS KOMMANDON: MLALVAHAZ (Logo-skarpa-takfotter.tsx)`,
    `RADER UTANFÖR TOLERANS 0,25: 1` och `EXIT=0`.

  Färgjämförelsen (`farg-20261123T113858.log`):

  ```
  ringar FORMER 2 PIXLAR 2662: PNG #1B2A41 token primary-900 #1B2A41 diff 0,0,0 (vanligaste värdet i 2662 av 2662 pixlar, 1 olika värden)
  rutor FORMER 10 PIXLAR 45744: PNG #1B2A41 token primary-900 #1B2A41 diff 0,0,0 (vanligaste värdet i 45744 av 45744 pixlar, 1 olika värden)
  hus FORMER 1 PIXLAR 5223: PNG #E38B5C token accent-500 #E38B5C diff 0,0,0 (vanligaste värdet i 5199 av 5223 pixlar, 2 olika värden)
  ljus ruta FORMER 1 PIXLAR 4569: PNG #C9D2DE token neutral-300 #C9D2DE diff 0,0,0 (vanligaste värdet i 4569 av 4569 pixlar, 1 olika värden)
  ordmärke FORMER 7 PIXLAR 107843: PNG #1B2A41 token primary-900 #1B2A41 diff 0,0,0 (vanligaste värdet i 107843 av 107843 pixlar, 1 olika värden)
  YTOR MED DIFF SKILD FRÅN 0,0,0: 0
  EXIT=0
  ```

  SHA256 (`sha256-20261123T113852.log` och `png-blob-20261123T113853.log`):

  ```
  e379c6729460a1512237025c08fa3ed7240f4d999765dbc70143bdf091a510e5 *grannbo-logo.png
  e379c6729460a1512237025c08fa3ed7240f4d999765dbc70143bdf091a510e5 *docs/brand/logo-source.png
  e379c6729460a1512237025c08fa3ed7240f4d999765dbc70143bdf091a510e5 *-
  ```

  Ordmärket (`ordmarke-20261123T113910.log`):

  ```
  LOGO.TSX: x=435.9 y=307 fontSize=290.6 fontWeight=669 letterSpacing=-1.96 FULL_VIEWBOX 0 0 1632.6 324.7
  KANT HÖGER 0 NEDRE 0 (kontroll, märke + ordmärke; duk 0 0 3265.2 424.7, 3266x425 px)
  FORMER: 7
  VÄNSTER: PNG 450.01 RENDER 449.95 diff -0.06
  HÖGER: PNG 1632.64 RENDER 1632.57 diff -0.07
  B-TOPP: PNG 95.22 RENDER 95.61 diff 0.39
  BASLINJE: PNG 307.02 RENDER 306.98 diff -0.04
  STAM: PNG 40.59 RENDER 40.91 diff 0.32 (storlek 290.6, vikt 669); |d| ≤ 0,5: ja
  INOM VIEWBOX: HÖGER 1632.57 ≤ fw + 0,25 = 1632.85: ja
  IDENTISKA PIXLAR: ja
  DETERMINISM 1: vikt 669 STAM 40.4888 mot 40.4888 diff 0.0000; ≤ 0,01: ja
  DETERMINISM 2: vikt 669 STAM 40.4888 mot 40.4888 diff 0.0000; ≤ 0,01: ja
  RADER UTANFÖR TOLERANS 1,0: 0
  EXIT=0
  ```

  Viktvalet (`ordmarke-vikt-20261123T113859.log`):
  - Alla `FONTS.CHECK` gav `true`, och alla `KANT HÖGER 0 NEDRE 0`.
  - Grovsökningen gav intervallet `[650, 700]`, med `d` −1.03 och 1.85.
  - Halveringen prövade 675, 662, 668, 671, 669 och 670 och gav
    `INTERVALL: [669, 670], d(lo) -0.10, d(hi) 0.38` och
    `VALD VIKT: 669 (|d| 0.10, STAM 40.4888)`.

  Regel 2-5 (`ordmarke-matt-20261123T113904.log`):
  - `REGEL 2: s = 100 × 211.80 / 72.89 = 290.590 -> 290.6`
  - `REGEL 4: v0 = 14.09 (x=0); x = 450.01 − 14.09 = 435.92 -> 435.9`
  - `REGEL 5: HÖGER render 1644.38 PNG 1632.64 diff 11.74 > 1,0 -> ls = (1632.64 − 1644.38) / 6 = -1.9569 -> -1.96`
  - `TAK: |ls| 1.96 ≤ 0,02 × s = 5.812: ja`
  - `FORMER: 7`

  Gränsprovet `ordmarke-neg-20261123T113912.log` (storlek × 1.03 = 299.3)
  gav `RADER UTANFÖR TOLERANS 1,0: 2` (HÖGER diff 36.18, B-TOPP diff
  -5.90).

  Mutationerna (`mutationer-20261123T113946.log`, HEAD f090452):
  - Varje post gav `EXIT=1` med rätt testfil bland de fallerade:
    `Logo.test.tsx` för L1-L5, L10, L11, L13, L14, L17-L21, G1-G6, T1-T6
    och S1, och `logo-colors.test.ts` för C1-C15.
  - De fallerade testnamnen innehåller fallen i 5.1:
    - C5: `#abc`;
    - C6: `#ABC`;
    - C8: `href="#background"` och `#123456789`;
    - C9: `#abc`;
    - C10: `#1b2a41cc`;
    - C11: `#123456789`;
    - C12: två färger på en rad;
    - C13: `className="fill-primary-900"`;
    - C14: `#1b2a41`;
    - C15: `#abc`.
  - De två sista raderna före `EXIT=0` är `ÖVERLEVDE: 0` och
    `KÖRDA: 42 AV 42`.
  - Ogiltiga mutationsloggar ligger kvar i samma katalog och räknas inte:
    - `mutationer-20261123T111152.log`: avbruten, `S1 EXIT=3221225794`
      (0xC0000142), och ingen `EXIT=`-rad sist;
    - `mutationer-20261123T111418.log` och
      `mutationer-20261123T111748.log`: `S1 EJ KÖRD (signal SIGTERM)`
      (för liten `maxBuffer`) och `KÖRDA: 41 AV 42`;
    - `mutationer-20261123T112113.log`: `\b` i ersättningarna blev
      backsteg, så C5, C6 och C9-C15 körde fel mutant. Granskaren
      underkände den;
    - `mutationer-20261123T113225.log`: räkningarna är giltiga, men `HEAD`
      312899539a332463c35d0ef6a088a50e89a8e66f skiljer sig från `<H>`
      f090452 (Kodkravet).

  Formjämförelsen (`formjamforelse.txt`, HEAD f090452, ordagrant):

  ```
  MÄRKET
  ringar: stämmer
  rutor: stämmer
  hörnradier: stämmer
  mellanrum: stämmer
  huset: stämmer
  ljus ruta: stämmer
  ORDMÄRKET
  G: avviker, tvärslaget börjar längre till vänster i Inter, och den övre stråkens ände är snedskuren i PNG men nästan vågrät i Inter, PNG x 610-690, y 185-250
  r: avviker, Inter har ett litet hack där bågen möter stammen, PNG x 745-760, y 175-200
  a: avviker, Inter har ett litet hack där skålen möter stammen nere till höger, PNG x 905-920, y 300-330
  n (första): avviker, Inter har ett litet hack där bågen möter stammen, PNG x 1020-1030, y 175-200
  n (andra): avviker, Inter har ett litet hack där bågen möter stammen, PNG x 1200-1210, y 175-200
  b: avviker, Inter har små hack där skålen möter stammen upptill och nedtill, PNG x 1380-1390, y 175-200 och 310-330
  o: stämmer
  ```

  Ordmärkets avvikelser i form är skillnader mellan Inter och källans
  typsnitt. De följer av användarens val i F9 och av D72. Kanterna och
  stammen ligger inom toleranserna (loggen `ordmarke`).

### 4.6 Filerna som 1.7 skapar eller ändrar i `web/src/` (ordagrant)

`web/src/styles/tokens.css` (ny), hela innehållet ordagrant. Hex skrivs med
gemener; värdena är desamma som i tabellen i 4.1. Inga andra filer får
innehålla `@theme`. Blocket nedan är innehållet efter 1.18b: raden
`--radius-xl: 1.5rem;`, som 1.7 skapade direkt efter `--radius-lg: 1rem;`,
togs bort i 1.18b (A18, D115).

```css
@theme {
  --color-*: initial;
  --color-primary-900: #1b2a41;
  --color-primary-800: #273a58;
  --color-primary-100: #e2e7ef;
  --color-accent-500: #e38b5c;
  --color-accent-700: #9a4a28;
  --color-accent-100: #fbeae0;
  --color-neutral-50: #f4f6f9;
  --color-neutral-300: #c9d2de;
  --color-neutral-500: #7a8399;
  --color-neutral-600: #475569;
  --color-white: #ffffff;
  --color-success-700: #2e6b3f;
  --color-success-100: #e3f1e6;
  --color-danger-700: #b3261e;
  --color-danger-100: #fbe4e2;
  --color-overlay: rgb(27 42 65 / 0.7);
  --color-overlay-strong: rgb(27 42 65 / 0.85);

  --font-*: initial;
  --font-heading: 'Fraunces Variable', ui-serif, Georgia, serif;
  --font-body: 'Inter Variable', ui-sans-serif, system-ui, sans-serif;

  --container-content: 72rem;

  --radius-*: initial;
  --radius-sm: 0.375rem;
  --radius-md: 0.625rem;
  --radius-lg: 1rem;

  --shadow-*: initial;
  --shadow-sm: 0 1px 2px rgb(27 42 65 / 0.06);
  --shadow-md: 0 4px 16px -4px rgb(27 42 65 / 0.12);
  --shadow-lg: 0 16px 40px -12px rgb(27 42 65 / 0.2);
}
```

`web/src/styles/index.css` (ändrad), hela innehållet ordagrant efter 1.7.
1.11 lägger till tre rader `@source not`; innehållet efter 1.11 står i 6.8,
"Tailwinds källor" (D85):

```css
@import 'tailwindcss';
@import './tokens.css';

@layer base {
  body {
    @apply bg-neutral-50 font-body text-primary-900;
  }
}
```

Bas-stilen på `body` är den enda: sidans bakgrund (`neutral-50`), brödtextens
typsnitt (`font-body`) och textfärg (`primary-900`, par T1) gäller då från
start och ärvs av allt. Rubrikernas `font-heading` sätts per element med
klasserna i 4.3, inte i bas-stilen.

`web/src/main.tsx` (ändrad), hela innehållet ordagrant:

```tsx
import '@fontsource-variable/fraunces/index.css';
import '@fontsource-variable/inter/index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Ger K9 (`format:check`) avvikelse i någon av de tre filerna ändras inte
innehållet för hand och inte med K26; det lämnas tillbaka till arkitekten med
Prettiers utdata. Samma gäller om K10 inte klarar `@import './tokens.css'`
eller typsnittsimporterna. (I 1.7, 2026-11-20, gav `prettier --check` på de
tre filerna, maskinellt utdragna ur 4.6, EXIT=0; avsnitt 12.)

## 5. Gränssnitt

### 5.1 Kommandon (byggarens och CI:s kontrakt)

Alla körs med yttre tidsgräns i Git Bash. Status per kommando: avsnitt 12.

**api** (arbetskatalog `api/`):

| Id | Kommando | Syfte |
|----|----------|-------|
| K3 | `timeout 600 dotnet restore Grannbo.slnx --locked-mode` | Återställ mot låsfilerna (första gången utan `--locked-mode`, för att skapa dem) |
| K4 | `timeout 600 dotnet build Grannbo.slnx -c Release --no-restore` | Bygge, varningar är fel |
| K5 | `timeout 600 dotnet format Grannbo.slnx --verify-no-changes --no-restore` | Lint |
| K6 | `timeout 900 dotnet test Grannbo.slnx -c Release --no-build` | Test |

**web** (arbetskatalog `web/`), `package.json`-skript:

| Id | Kommando | Skriptets innehåll |
|----|----------|--------------------|
| K7 | `timeout 900 npm ci` | - |
| K8 | `timeout 300 npm run lint` | `eslint . --max-warnings 0` |
| K9 | `timeout 300 npm run format:check` | `prettier --check .` |
| K10 | `timeout 600 npm run build` | `tsc -b && vite build` |
| K11 | `timeout 900 npm test` | `vitest run` |
| K12 | `timeout 900 npm run test:e2e` | `playwright test` (kräver K10 först) |
| K13 | `timeout 900 npm run lighthouse` | `node scripts/lighthouse.mjs` (kräver K10 först) |
| K24 | `npm run dev -- --port <ledig port> --strictPort` | `vite` (1.5) |
| K25 | `npm run preview` | `vite preview --port 4173 --strictPort` (1.5) |
| K26 | `timeout 300 npm run format` | `prettier --write .` (1.5) |
| K22 | `timeout 900 npm run media:placeholders` | `node scripts/media/make-placeholders.mjs` (avsnitt 8, från 1.14; körs inte i CI) |
| K31 | `HERO_SOURCE="$USERPROFILE/OneDrive/Desktop/14452037_3840_2160_50fps.mp4" timeout 1800 npm run media:hero` | `node scripts/media/make-hero.mjs` (avsnitt 8, 1.12, D81; körs inte i CI) |
| K29 | `timeout 900 npm run test:coverage -- --coverage.include=<fil> [--coverage.include=<fil> ...]` | `vitest run --coverage --coverage.provider=v8 --coverage.reporter=text` (från 1.8, D54; körs inte i CI) |

`vite.config.ts` har ett `test`-block med `environment: 'jsdom'`,
`setupFiles: ['./src/test/setup.ts']` och
`include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.ts']`. `e2e/` ingår inte.

**Genererade och ignorerade kataloger under `web/`.** Samma lista står på
följande ställen och ska hållas lika: rotens `.gitignore` (avsnitt 10, med prefixet
`web/`), `web/.prettierignore` och ESLints `globalIgnores`.

`web/.prettierignore`, hela innehållet:

```
dist/
.lighthouse/
.e2e-output/
playwright-report/
test-results/
coverage/
public/media/
package-lock.json
```

`web/eslint.config.js` börjar med
`globalIgnores(['dist', '.lighthouse', '.e2e-output', 'playwright-report', 'test-results', 'coverage', 'public/media'])`
(från `eslint/config`). Prettier läser inte rotens `.gitignore` när
arbetskatalogen är `web/`, därför behövs listan i `.prettierignore`.
`package-lock.json` står bara i `.prettierignore` (den genereras av npm och ska
checkas in). Raden står kvar som skydd även om Prettier skulle hoppa över
filen ändå. Lokalt körs K8 och K9 en gång till efter K10-K13, så att genererade
kataloger syns om de inte är ignorerade.

**Skripten per uppgift.** `package.json` får i 1.5 skripten `dev`, `build`,
`preview`, `lint`, `format`, `format:check` och `test`. `test:coverage`
läggs till i 1.8, `media:hero` i 1.12, `media:placeholders` i 1.14, `test:e2e` i 1.22 och
`lighthouse` i 1.23; inget av dem finns i 1.5.

**Täckning, K29 (från 1.8, D54).** Körs lokalt i `web/`, inte i CI.
`vite.config.ts` ändras inte för det: inget `coverage`-block och inga
procentgränser; allt står i skriptet och på kommandoraden.
- Urval: varje `.ts`/`.tsx`-fil under `src/` och `tests/support/` som
  uppgiften skapar eller ändrar, utom testfiler (`*.test.ts`, `*.test.tsx`),
  `src/main.tsx` (ingångspunkt som inget test importerar),
  `src/test/setup.ts` och filer som bara innehåller omexporter
  (`export … from '…'` och `export type … from '…'`, t.ex.
  `src/components/ui/index.ts`). En sådan fil har inga egna satser att mäta
  och kan ge `0/0`, som kontrollen nedan underkänner; den prövas i stället
  av en egen testfil som jämför modulens exportnamn med en literal lista
  (D79). Varje fil i urvalet ges som ett eget
  `--coverage.include=<sökväg relativt web/>`.
- Utanför urvalet, med skäl: `.mjs`-skript, `vite.config.ts`,
  `playwright.config.ts` och `e2e/` körs inte av Vitest och kan inte mätas av
  K29; de prövas av sina egna kommandon (K8, K10, K12, K13, K22, K31).
- Installation i 1.8 (arbetskatalog `web/`): först
  `timeout 120 npm view @vitest/coverage-v8@5.1.1 version peerDependencies`,
  som ska visa `5.1.1` och peer-kravet `vitest: 5.1.1` (annars lämnas det
  tillbaka till arkitekten), sedan
  `timeout 900 npm install --save-dev --save-exact @vitest/coverage-v8@5.1.1`.
  Utdatan från båda redovisas. Utfall: 1.8 installerade paketet i version
  5.1.1 och skriptet `test:coverage` med exakt innehållet i tabellen ovan
  (`web/package.json` i commit e5237ad); utdatan från de två kommandona
  finns inte i underlaget för den här filen (avsnitt 12, K29).
- Redovisning: texttabellen ur utdatan och `EXIT=<kod>` ordagrant. För varje
  otäckt rad (kolumnen `Uncovered Line #s`) skrivs en rad: `<fil>:<rad>` och
  antingen "onåbar, borttagen" eller "oprövad, test skrivet: <testnamn>".
  Därefter körs K29 igen, och den sista körningen redovisas.
- Antalet mätta filer (D66). EXIT=0 räcker inte: Vitest ger EXIT=0 och
  `Unknown% ( 0/0 )` när en `--coverage.include` inte matchar någon fil
  (granskaren, 2026-11-22). Den sista körningen är godkänd först när alla tre
  villkoren gäller:
  1. utdatan har raden `No files with missing coverage.`;
  2. utdatan har raden `<N> files fully covered.` (för N = 1
     `1 file fully covered.`, D92), där `<N>` är antalet
     `--coverage.include` i kommandot;
  3. raderna `Statements` och `Lines` i `Coverage summary` har båda `100%`
     och ett tal större än 0 i nämnaren (till exempel
     `Statements   : 100% ( 24/24 )`), och utdatan har ingen träff på
     `Unknown%` (D89). `0/0` på `Branches` eller `Functions` godtas när
     villkoret gäller: det betyder kod utan grenar eller utan funktioner,
     inte att ingen fil mättes. En `--coverage.include` som inte matchar
     någon fil ger `Statements   : Unknown% ( 0/0 )` och `Lines        : Unknown% ( 0/0 )`
     (`k29-neg-20261123T113937.log`) och fälls av villkoret. Fram till D89
     löd villkoret "ingen träff på `Unknown%` eller `0/0`". Det fällde
     1.5b:s helt täckta urval, eftersom `Branches     : 100% ( 0/0 )`
     (`.scratch/1.5b/k29-20261124T101733.log`).
  Eftersom varje otäckt rad tas bort eller får ett test är den sista
  körningen helt täckt, och då skriver Vitest 5.1.1 de två raderna (utdata
  från 1.8 i `.scratch/logo/k29-final.log`: `No files with missing coverage.`
  och `2 files fully covered.`). Kontrollen körs på K29-loggen (loggformen i
  "Beviset för 1.8, tredje varvet" nedan), från `web/`, med `N` satt till
  antalet `--coverage.include`. Från D89 ligger kontrollen som en funktion
  i filen `.scratch/k29-filer.sh` (ignorerad, checkas inte in), med exakt
  det här innehållet:

  ```bash
  k29_filer() {  # $1 = K29-loggen, $2 = N
    grep -qx 'No files with missing coverage\.' "$1" &&
    grep -qxE "$2 files? fully covered\." "$1" &&
    grep -qE '^Statements +: 100% \( [1-9][0-9]*/[1-9][0-9]* \)' "$1" &&
    grep -qE '^Lines +: 100% \( [1-9][0-9]*/[1-9][0-9]* \)' "$1" &&
    ! grep -q 'Unknown%' "$1"
  }
  ```

  Körskriptet anropar den så, efter K29-loggen:

  ```bash
  . "$R/.scratch/k29-filer.sh"; k29_filer "$LOG" "$N"; echo "K29-FILER EXIT=$?" >> "$LOG"
  ```

  Andra raden lyder från D92 `"$2 files? fully covered\."` med `-E`,
  eftersom Vitest 5.1.1 skriver `1 file fully covered.` när en enda fil
  mäts (LARDOMAR 2026-11-24, P5, 1.5b). I 1.5b lydde den
  `grep -qx "$2 files fully covered\." "$1"`. Byggaren byter raden i
  `.scratch/k29-filer.sh` i början av 1.13 och kör provet i 1.13 nedan.

  **Provet i 1.13 (D92; kördes av byggaren 2026-11-25, utfallet i
  avsnitt 12, "Så fungerar det 1.13")**, från roten med `U=1.13`. Först
  loggen `k29-n1`, i `web/`:
  `timeout 900 npm run test:coverage -- --coverage.include=src/lib/cn.ts`,
  följd av `k29_filer "$LOG" 1` som ovan. Krav: `1 file fully covered.`,
  `EXIT=0` och `K29-FILER EXIT=0`. Sedan `k29-kontroll-prov` med loopen
  ovan och två poster till, `"<k29-n1-loggen> 1 0"` och
  `"<k29-n1-loggen> 2 1"`, alltså fem rader där talet efter
  `K29-FILER EXIT=` är lika med talet efter `VÄNTAT=`, och `EXIT=0` sist.

  Före D89 var kontrollen en rad,
  `grep -qx 'No files with missing coverage\.' "$LOG" && grep -qx "$N files fully covered\." "$LOG" && ! grep -qE 'Unknown%|0/0' "$LOG"; echo "K29-FILER EXIT=$?" >> "$LOG"`.
  Den gällde i 1.8–1.11 och i 1.5b:s första körning.

  **Provet för kontrollen efter D89** (skrevs okörd; kördes av byggaren i
  1.5b, från roten, med `logrun` och `U=1.5b`, loggid `k29-kontroll-prov`;
  utfallet står under kraven nedan):

  ```bash
  . .scratch/k29-filer.sh; for a in ".scratch/1.5b/k29-20261124T101733.log 7 0" ".scratch/1.11/k29-20261123T213230.log 5 0" ".scratch/logo/r3/k29-neg-20261123T113937.log 1 1"; do set -- $a; k29_filer "$1" "$2"; echo "$1 N=$2 K29-FILER EXIT=$? VÄNTAT=$3"; done
  ```

  Krav: tre rader, och på varje rad är talet efter `K29-FILER EXIT=` lika
  med talet efter `VÄNTAT=`, och `EXIT=0` sist. Provet läser bara de
  gamla loggarna och skriver inte i dem. Ger en rad ett annat tal lämnas
  det tillbaka till arkitekten med loggen.

  Utfall i 1.5b: `k29-kontroll-prov-20261124T110346.log` (HEAD b281b7a,
  2026-11-24) gav `K29-FILER EXIT=0 VÄNTAT=0`, `K29-FILER EXIT=0 VÄNTAT=0`
  och `K29-FILER EXIT=1 VÄNTAT=1` och `EXIT=0` sist, alltså uppfylldes
  kraven (avsnitt 12, K29).

  Krav: `K29-FILER EXIT=0` sist i loggen för den sista körningen. Kontrollen
  prövas en gång medvetet fel: K29 med bara
  `--coverage.include=src/components/brand/Nope.tsx` och `N=1` ska ge
  `K29-FILER EXIT=1` (K29 själv ger då EXIT=0). Kontrollen skrevs okörd
  (D66). I 1.8 tredje varvet gav den `K29-FILER EXIT=1` för den felstavade
  filen (`k29-neg-20261123T113937.log`) och `K29-FILER EXIT=0` för urvalet
  (avsnitt 12, K29). Ger den `K29-FILER EXIT=1` på en helt täckt körning (t.ex. för att
  raderna slutar på CR, eller för att Vitest skriver `1 file fully covered.`
  när `N=1` i en senare uppgift) ändras den inte på egen hand; den lämnas
  tillbaka till arkitekten med loggen.
- 1.8 körde K29 för `src/components/brand/Logo.tsx` och, eftersom den
  skapades i 1.7 före K29, för `tests/support/contrast.ts`, så att hela P4
  mättes före granskningen. Båda filerna var helt täckta, så ingen otäckt rad
  behövde avgöras (utfallet i avsnitt 12).
- Ger `--coverage.include` eller `--coverage.provider` fel i Vitest 5.1.1
  ändras inte skriptet på egen hand; det lämnas tillbaka till arkitekten med
  utdatan. (I 1.8 gav de inget fel; avsnitt 12.)

**Mutationerna i 1.8 (D65, tredje varvet D69).** Körs i en kopia av `web/`
under `.scratch/` med byggarens skript `.scratch/mutate.mjs`, en mutation i
taget mot en ren kopia, med `timeout 300 npx vitest run` (K11) per mutation.

Från 1.8 tredje varvet har `Logo.tsx` de här raderna ordagrant, så att
ankarna nedan ger exakt en träff. `<…>` ersätts med talen ur loggen `matt`.

```ts
const MARK_VIEWBOX = '0 0 <mw> <mh>';
const FULL_VIEWBOX = '0 0 <fw> <mh>';
const onDark = tone === 'onDark';
const base = onDark ? 'fill-white' : 'fill-primary-900';
const full = variant === 'full';
const classes = ['h-12 w-auto', className].filter(Boolean).join(' ');
```

`<svg>` har `viewBox={full ? FULL_VIEWBOX : MARK_VIEWBOX}` och
`className={classes}`. Standardvärdena skrivs `variant = 'full',` och
`tone = 'onLight',` i parameterlistan.

Listan i skriptet. Varje L- och G-mutation ska fälla `Logo.test.tsx`.

| Id | Fil | Ankare -> ersättning |
|----|-----|----------------------|
| L1 | `Logo.tsx` | `const onDark = tone === 'onDark';` -> `const onDark = tone !== 'onDark';` (oförändrad) |
| L2 | `Logo.tsx` | `onDark ? 'fill-white' : 'fill-primary-900'` -> `onDark ? 'fill-primary-900' : 'fill-white'` (oförändrad) |
| L3 | `Logo.tsx` | `const full = variant === 'full';` -> `const full = variant !== 'full';` (ny) |
| L4 | `Logo.tsx` | `const full = variant === 'full';` -> `const full = true;` (ny) |
| L5 | `Logo.tsx` | `.filter(Boolean)` -> tom sträng (oförändrad) |
| L10 | `Logo.tsx` | `variant = 'full',` -> `variant = 'mark',` (oförändrad) |
| L11 | `Logo.tsx` | `tone = 'onLight',` -> `tone = 'onDark',` (oförändrad) |
| L13 | `Logo.tsx` | `aria-labelledby={titleId}` -> tom sträng (oförändrad) |
| L14 | `Logo.tsx` | `<title id={titleId}>Grannbo</title>` -> `<title id={titleId}>Granbo</title>` (oförändrad) |
| L17 | `Logo.tsx` | `['h-12 w-auto', className]` -> `['h-12 w-auto']` (ny) |
| L18 | `Logo.tsx` | `const titleId = useId();` -> `const titleId = 'logo-title' + String(useId).length;` (oförändrad) |
| L19 | `Logo.tsx` | `const full = variant === 'full';` -> `const full = false;` (ny) |
| L20 | `Logo.tsx` | `const FULL_VIEWBOX = '0 0 <fw> <mh>';` -> samma med `<fw>` + 0,1 (ny) |
| L21 | `Logo.tsx` | `const MARK_VIEWBOX = '0 0 <mw> <mh>';` -> samma med `<mw>` + 0,1 (ny) |
| G1 | `favicon.svg` | `viewBox="0 0 <mw> <mh>"` -> bredden + 0,1 |
| G2 | `favicon.svg` | `<rect x="<x för rad 1, kolumn 2>" y="<y för rad 1>"` -> `x` + 0,1 |
| G3 | `favicon.svg` | husets start och första båge (vänster takfot, D73): `M<x> <y>A<r> <r> 0 0 1` -> båda radierna + 0,1 |
| G4 | `Logo.tsx` | den ljusa rutans `rx="<r>"` med radbrytningen och `className="fill-neutral-300"` efter -> `rx` + 0,1 |
| G5 | `favicon.svg` | hela raden för första `rect` i rad 2 -> tom sträng |
| G6 | `favicon.svg` | `<title>Grannbo</title>` -> tom sträng |

- L6, L7, L8, L9, L12, L15 och L16 utgår. De gällde taglinen eller
  ordmärket som HTML-text, som inte finns längre.
- G1-G6 skrivs om med de nya talen och samma mönster.
- För ordmärket (D72) tillkommer de här mutationerna. Alla ska fälla
  `Logo.test.tsx`, och ankarna ska ge exakt en träff i `Logo.tsx`:

  | Id | Ankare -> ersättning |
  |----|----------------------|
  | T1 | `aria-hidden="true"` -> tom sträng (`<text>` är enda elementet med attributet) |
  | T2 | raden `Grannbo` före `</text>`, med radbrytning och indrag som efter K26 -> samma rad med `Granbo` |
  | T3 | `` className={`font-body ${base}`} `` -> `` className={`font-body fill-primary-900`} `` |
  | T4 | `` className={`font-body ${base}`} `` -> `` className={`${base}`} `` |
  | T5 | `fontWeight="<w>"` -> `fontWeight="<w + 100>"` |
  | T6 | `fontSize="<s>"` -> `fontSize="<s + 1>"` |

  Ger ett ankare fel antal träffar loggar skriptet det, och byggaren lämnar
  det tillbaka till arkitekten.
- C1-C4 som i 1.8, och C5-C7 oförändrade (C5: `{3,8}` -> `{6}`, C6: flaggorna
  `gi` -> `g`, C7: `?? []` -> `as string[]`).
- En mutation per del av `HEX_COLOR` i `tests/logo-colors.test.ts`, ankare
  `/#[0-9a-f]{3,8}\b/gi`:

  | Id | Ersättning | Fall som ska fälla den |
  |----|------------|------------------------|
  | C8 | `/#[0-9a-f]{3,8}/gi` (`\b` borttagen) | `'href="#background"'` och `'#123456789'` |
  | C9 | `/#[0-9a-f]{4,8}\b/gi` | `'#abc'` |
  | C10 | `/#[0-9a-f]{3,7}\b/gi` | `'#1b2a41cc'` |
  | C11 | `/#[0-9a-f]{3,9}\b/gi` | `'#123456789'` |
  | C12 | `/#[0-9a-f]{3,8}\b/i` (`g` borttagen) | två färger på en rad |
  | C13 | `/[0-9a-f]{3,8}\b/gi` (`#` borttagen) | `'className="fill-primary-900"'` |
  | C14 | `/#[a-f]{3,8}\b/gi` (`0-9` borttagen) | `'#1b2a41'` |
  | C15 | `/#[0-9]{3,8}\b/gi` (`a-f` borttagen) | `'#abc'` |

- S1: raden `afterEach(cleanup);` tas bort ur `src/test/setup.ts` (D60);
  `Logo.test.tsx` ska vara bland de fallerade filerna.

Krav på skriptet och loggen:
- Ett strängankare ska ge exakt en träff i filen. Ett regexankare (C4) ska
  ge minst en träff, och antalet skrivs i loggen.
- Ger ankaret fel antal träffar skriver skriptet två rader,
  `<id> ANKARE GER <k> TRÄFFAR` och `<id> EJ KÖRD (ankare)`, och fortsätter
  med nästa mutation. Det avbryter inte.
- Ankare och ersättningar som innehåller `\` skrivs med `String.raw` (D77).
  Före varje körning skriver skriptet
  `<id> ANKARE: <JSON.stringify(String(from))> ERSÄTTNING: <JSON.stringify(to)>`.
  `String(from)` behövs för regexankaret i C4, eftersom
  `JSON.stringify` av ett `RegExp` ger `{}`.
  Innehåller ersättningen ett styrtecken (`/[\u0000-\u0008\u000b-\u001f]/`)
  skrivs `<id> EJ KÖRD (styrtecken)`, och posten körs inte.
- Vitest startas med
  `spawnSync('bash', ['-c', 'timeout 300 npx vitest run'], { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })`.
  Standardgränsen på 1 MiB dödade S1 med SIGTERM.
- Utfallet per post avgörs av vitests summeringsrad `Tests …` i utdatan
  (D77):
  - `Tests … <n> failed …` med n ≥ 1: skriptet skriver
    `<id> EXIT=<kod> FALLERADE: <testfiler>`, och posten räknas som körd.
  - Summeringsraden finns utan `failed`, och exitkoden är 0: skriptet
    skriver `<id> ÖVERLEVDE (<summeringsraden>)`, och posten räknas som
    körd.
  - Alla andra fall, till exempel ingen summeringsrad, EXIT=124, en signal
    eller ett fel ankare: skriptet skriver `<id> EJ KÖRD (<kod eller
    signal>)`, och posten räknas inte som körd.
- De två sista raderna i loggen är `ÖVERLEVDE: <k>` och
  `KÖRDA: <n> AV <m>`. `<m>` är antalet poster i listan, och `<n>` är
  antalet poster med `FALLERADE` eller `ÖVERLEVDE`.
- Godkänt när n = m, k = 0, och varje `FALLERADE` har den testfil som
  mutationen gäller bland de fallerade: `Logo.test.tsx` för L, G, T och
  S1, och `logo-colors.test.ts` för C.
- De fallerade testnamnen ska innehålla rätt fall (lärdomen 2026-11-23 om
  lika testräkningar): för C8-C15 fallet i tabellen ovan, för C5 `#abc`
  och för C6 `#ABC`. Skriptet skriver de fallerade testnamnen i loggen.
- Skriptet körs från roten som `timeout 14400 node .scratch/mutate.mjs`.
  m × 300 s ska vara mindre än 14400 s, alltså m ≤ 47. (Listan i tredje
  varvet har L1-L5, L10, L11, L13, L14, L17-L21, G1-G6, T1-T6, C1-C15 och
  S1.)

**Beviset för 1.8, tredje varvet (D67, D69-D71, D77).** Andra varvets bevis
(D64-D68) gällde JPEG:en och den gamla PNG:n. Det ersattes av det här efter
användarens källbyte (A15); dess loggar ligger kvar i `.scratch/logo/r2/`
som historik. Allt körs i Git Bash. Vilken commit loggarna ska vara körda
mot står i "Kodkravet" nedan, och bara där. Varje körning loggas med samma
form (lärdomen om loggar som skrevs över). Formen kommer från andra varvet,
där den kördes; bara katalogen är ny:

```bash
R=$(git rev-parse --show-toplevel); mkdir -p "$R/.scratch/logo/r3"
logrun() {
  local id="$1" cmd="$2"
  local log="$R/.scratch/logo/r3/$id-$(date +%Y%m%dT%H%M%S).log"
  { echo "DATUM: $(date '+%Y-%m-%d %H:%M:%S %z')"; echo "HEAD: $(git rev-parse HEAD)"; echo "KATALOG: /$(git rev-parse --show-prefix)"; echo "ÄNDRADE: $(git status --porcelain | wc -l)"; echo "KOMMANDO: $cmd"; } > "$log"
  bash -c "$cmd" >> "$log" 2>&1; echo "EXIT=$?" >> "$log"
  echo "$log"
}
```

- Loggens namn innehåller id och tidsstämpel, och den skrivs aldrig över.
- Kodkravet (D77), det enda kravet på vilken commit en logg är körd mot:
  - `<k>` är 1.8:s sista kodcommit, och `<H>` är värdet på raden `HEAD` i
    loggarna. Alla loggar i en redovisning ska ha samma `<H>`, och varje
    logg ska ha `ÄNDRADE: 0`.
  - Loggen `kod-oforandrad` kör
    `git diff --quiet <k> <H> -- web docs/brand .gitattributes` och ska ge
    `EXIT=0`.
  - `<k>` och `<H>` skrivs ut som hela hashar i kommandot.
  - Commits mellan `<k>` och `<H>` får alltså bara ändra filer utanför
    `web/`, `docs/brand/` och `.gitattributes`, till exempel `docs/*.md`.
- `KOMMANDO` står med variabler som `$USERPROFILE` oexpanderade, så att inget
  användarnamn hamnar i loggen via kommandot. Står ett användarnamn i
  utdatan (t.ex. Vitests rad `RUN`, som visar arbetskatalogens fulla sökväg) skrivs det som
  `%USERPROFILE%` när utdatan förs in i `docs/`. Loggen i `.scratch/` ändras
  inte.
- Anrop: `logrun <id> '<kommando>'`. Innehåller kommandot `'` (t.ex.
  `text`) läses det in med `cmd=$(cat <<'EOF'` ... `EOF` + `)` och skickas
  som `logrun text "$cmd"`, så att det står oförändrat i `KOMMANDO`.
- Ger `logrun` själv fel lämnas det tillbaka till arkitekten med utdatan.

Körningarna, med id, arbetskatalog och kommando. Varje logg ska ha
`EXIT=<kod>`; kravet står sist på raden.

| Id | Katalog | Kommando | Krav |
|----|---------|----------|------|
| `kod-oforandrad` | roten | `git diff --quiet <k> <H> -- web docs/brand .gitattributes` (Kodkravet ovan, D77) | EXIT=0 |
| `png` | roten | byggarens skript som läser IHDR i `docs/brand/logo-source.png` | raden `PNG: 1706x400 bitdjup 8 färgtyp 6` (färgtyp 6 = RGBA); EXIT=0 |
| `brand-filer` | roten | `git ls-files docs/brand` | exakt en rad, `docs/brand/logo-source.png`; EXIT=0 |
| `sha256` | roten | `(cd "$USERPROFILE/OneDrive/Desktop" && sha256sum grannbo-logo.png) && sha256sum docs/brand/logo-source.png` | samma summa för källfil och kopia, och den börjar med `e379c6729460a151`; EXIT=0 |
| `png-eol` | roten | `git ls-files --eol docs/brand/logo-source.png` | `i/-text` och `attr/-text`; EXIT=0 |
| `png-blob` | roten | `git cat-file blob HEAD:docs/brand/logo-source.png \| sha256sum` | samma summa som i `sha256`; EXIT=0 |
| `matt` | roten | `.scratch/logo/matt.mjs` omskriven enligt D70, med `docs/brand/logo-source.png` (via byggarens dump till RGBA) och `web/src/components/brand/Logo.tsx` som argument | se "Måttabellen" nedan, `RADER UTANFÖR TOLERANS 0,25: 0`; EXIT=0 |
| `matt-neg` | roten | samma skript med `.scratch/logo/r3/Logo-neg.tsx`: en kopia av `Logo.tsx` där bara den vänstra ringens `rx` är ökad med 1,0. `diff` mellan filerna skrivs i samma logg | `RADER UTANFÖR TOLERANS 0,25: 1`, och raden är ring 1; EXIT=0 |
| `skarmbild` | `web/` | byggarens Playwright-skript som öppnar `public/favicon.svg` med 1 SVG-enhet = 1 px, `deviceScaleFactor: 1` och genomskinlig bakgrund, och sparar skärmbilden i `.scratch/logo/r3/` | skärmbildens namn och mått i utdatan; EXIT=0 |
| `matt-hus-neg` | roten | `matt` mot `.scratch/logo/r3/Logo-skarpa-takfotter.tsx` (D76), med `diff` mot `Logo.tsx` i samma logg | `HUS KOMMANDON: MLALVAHAZ` och `RADER UTANFÖR TOLERANS 0,25: 1` (huset); EXIT=0 |
| `farg` | roten | byggarens färgskript mot `docs/brand/logo-source.png` och `web/src/styles/tokens.css` | se "Färgjämförelsen" nedan; EXIT=0 |
| `text` | roten | `grep -rnE "Bokning\|withTagline\|TAGLINE\|font-heading" web/src/components/brand; test $? -eq 1` | ingen träff; EXIT=0 |
| `ordmarke-vikt` | roten | byggarens Playwright-skript, regel 1 i "Ordmärket" (D74) | en rad `VIKT` per prövad vikt (grovsökning och halvering), `document.fonts.check` `true` för varje vikt, intervallet `[lo, hi]` och den valda vikten med absolut `d` högst 0,5; EXIT=0 |
| `ordmarke-matt` | roten | samma skript, regel 2-5 | `<s>`, `<y>`, `<x>` och eventuellt `<ls>` med mellanleden; EXIT=0 |
| `ordmarke` | roten | samma skript, kontrollen med talen i `Logo.tsx` | `RADER UTANFÖR TOLERANS 1,0: 0`; EXIT=0 |
| `ordmarke-neg` | roten | samma kontroll med `<s>` + 3 % | minst en rad utanför toleransen; EXIT=0 |
| `npm-view` | `web/` | `timeout 120 npm view @vitest/coverage-v8@5.1.1 version peerDependencies` | `5.1.1` och peer-kravet `vitest: 5.1.1`; EXIT=0 |
| `npm-install` | `web/` | `timeout 900 npm install --save-dev --save-exact @vitest/coverage-v8@5.1.1 && git status --porcelain -- package.json package-lock.json` | ingen rad från `git status` (paketet var redan installerat); EXIT=0 |
| `k8` | `web/` | `timeout 300 npm run lint` | EXIT=0 |
| `k9` | `web/` | `timeout 300 npm run format:check` | `All matched files use Prettier code style!`; EXIT=0 |
| `k10` | `web/` | `timeout 600 npm run build` | EXIT=0 |
| `k11` | `web/` | `timeout 900 npm test` | `Test Files  6 passed (6)` och 0 failed; antalet test redovisas med raden `Tests` ordagrant (det ändras med de nya testerna i 4.5); EXIT=0 |
| `k29` | `web/` | `timeout 900 npm run test:coverage -- --coverage.include=tests/support/contrast.ts --coverage.include=src/components/brand/Logo.tsx`, sedan kontrollen i "Täckning, K29" med `N=2` | EXIT=0 och därefter `K29-FILER EXIT=0` |
| `k29-neg` | `web/` | `timeout 900 npm run test:coverage -- --coverage.include=src/components/brand/Nope.tsx`, sedan kontrollen med `N=1` | `K29-FILER EXIT=1` |
| `k8b`, `k9b` | `web/` | K8 och K9 en gång till, efter `k10` och `k29` (5.1, genererade kataloger) | EXIT=0 |
| `mutationer` | roten | `timeout 14400 node .scratch/mutate.mjs` | se "Mutationerna i 1.8"; sista raden `KÖRDA: <m> AV <m>`; ingen mutation med EXIT=0 |

I `png-blob` och `text` står `\|` bara för att tabellen kräver det;
kommandona har ett vanligt `|`. Kontrollen i `k29` och `k29-neg` skriver sin rad i samma logg
som K29, med `LOG` satt till sökvägen som `logrun` skrev ut.

Måttabellen (logg `matt`, D70):
- Inläsning: PNG:n läses som RGBA, 4 byte per pixel, utan förmultiplicerad
  alfa (t.ex. `dump.ps1` med `Format32bppArgb`). Täckningen för en pixel är
  alfa/255. Bakgrunden är genomskinlig, så ingen bakgrundsfärg skattas.
- Former: sammanhängande områden (4-grannskap) av pixlar med alfa ≥ 128 och
  fler än 50 pixlar.
- Märke och ordmärke: kolumnprojektionen av alfa har en bredaste lucka av
  helt genomskinliga kolumner mellan första och sista icke-genomskinliga
  kolumnen. Former till vänster om den hör till märket, former till höger
  till ordmärket. Märket ska ha ringar, rutor och hus som i 4.5, annars
  lämnas det tillbaka till arkitekten.
- Kanter och radier: kanter mäts som summan av täckningen längs en rad eller
  kolumn, och hörnradier ur ytans underskott mot en rektangel (metoden i
  `matt.mjs` från andra varvet, med täckning = alfa/255).
- Huset (D73): väggar, botten, taklinjer (anpassade linjer), takens
  skärning, nock och hörnradier mäts som i andra varvet. Alla fem hörn är
  rundade med en gemensam radie `r`: nocken, de två takfötterna och de två
  bottenhörnen.
  - Beteckningar: `L` och `R` är väggarnas x, `B` är botten, `E` är
    takfötternas y (medel av vänster och höger) och `(ax, ay)` är takens
    skärning. Allt räknas i SVG-enheter efter origo och skala.
  - `r` = medelvärdet av nockradien och de två bottenradierna, avrundat
    till en decimal.
  - Takfötterna har en inre vinkel på 135°, så avståndet från hörnet till
    tangentpunkterna är `te = r × (√2 − 1)`. Längs taket blir det
    förskjutningen `te/√2` i både x och y. Vid nocken är förskjutningen
    `r/√2`.
  - `d` har kommandoföljden `M A L A L A V A H A Z`, alla bågar
    `A r r 0 0 1`:

    ```
    M L,(E+te)
    A r r 0 0 1 (L+te/√2),(E−te/√2)
    L (ax−r/√2),(ay+r/√2)
    A r r 0 0 1 (ax+r/√2),(ay+r/√2)
    L (R−te/√2),(E−te/√2)
    A r r 0 0 1 R,(E+te)
    V (B−r)
    A r r 0 0 1 (R−r),B
    H (L+r)
    A r r 0 0 1 L,(B−r)
    Z
    ```

    Varje tal skrivs med en decimal, och heltal skrivs utan `.0`.
  - Måttabellens husrad jämför varje tal i `d` med samma uträkning utan
    avrundning, med toleransen 0,25 som övriga rader. Det prövar bara
    avrundningen.
  - Formen prövas utan rendering (D76). `matt` skriver
    `HUS KOMMANDON: <följd>`, som ska vara `MALALAVAHAZ`, och
    `HUS RADIER: <r1> <r2> <r3> <r4> <r5>`, där alla fem ska vara lika med
    `r`. Det görs för `d` i både `Logo.tsx` och `favicon.svg`.
  - Den negativa kontrollen är loggen `matt-hus-neg`. Där körs `matt` mot
    en kopia av `Logo.tsx` vars hus har skarpa takfötter:
    `M L,E L (ax−r/√2),(ay+r/√2) A … L R,E V … A … H … A … Z`, alltså
    takfotsbågarna borttagna. Den ska ge `HUS KOMMANDON: MLALVAHAZ` och
    `RADER UTANFÖR TOLERANS 0,25: 1`, där raden är huset.
  - Takfötternas radie mäts också för sig, med underskottet mot ett skarpt
    hörn: 0,0215 × r² px² för ett hörn på 135°. Varje takfots uppmätta
    radie ska ligga inom `r` ± 1,5, annars lämnas det tillbaka till
    arkitekten.
- Före tabellen står `SKALA: <SVG-enheter per PNG-pixel>` och
  `ORIGO: PNG (<x0>,<y0>) = SVG (0,0)`.
- Skala och origo (D70): skalan är 1 SVG-enhet per PNG-pixel. Origo är
  `x0` = medelvärdet av vänsterkanterna för rutorna i kolumn 1 (rad 1-3) och
  `y0` = medelvärdet av överkanterna för de två ringarna, samma definition
  som i D68.
- `viewBox`:
  - **Märkets** (`<mw> <mh>`): bredden är (x + b för rutan längst upp till
    höger) − `x0`. Höjden är (y + h för den ljusa rutan) − `y0`.
  - **Hela logotypens** (`<fw> <mh>`): bredden är ordmärkets högra
    bläckkant − `x0`.
  - **Kontroll:** ligger ordmärkets bläck över `y0` eller under
    `y0 + <mh>` lämnas det tillbaka till arkitekten.
- Ordmärket mäts också i `matt`, och måtten används i "Ordmärket" nedan. Raderna är
  `ORDMÄRKE BLÄCK: PNG <x0>,<y0>-<x1>,<y1> -> SVG <…>` och
  `ORDMÄRKE BASLINJE: PNG <y> -> SVG <…>`. Baslinjen är medelvärdet av
  underkanten för formerna `r`, `n` och `n` (andra, fjärde och femte formen
  från vänster), som har platt botten.
- Tabellen har en rad per element i `Logo.tsx`, i filens ordning, och en rad
  per `viewBox`-konstant:
  `<nr> <rect|path|viewBox> PNG <px> -> SVG <beräknat> | Logo.tsx <värden> | diff <värden>`.
  För huset står hörnpunkterna i PNG-pixlar och motsvarande punkter i `d`.
- Beräkningen:
  - `SVG` är (PNG − origo) × skala, avrundat till en decimal.
  - `diff` är det oavrundade beräknade värdet minus talet i `Logo.tsx`, med
    två decimaler.
- Tolerans (D70, samma regel som D68 men i PNG-pixlar): en rad ligger
  utanför toleransen om något `|diff|` är större än 0,25. Precis 0,25 ligger
  innanför.
  - Sista raden i loggen är `RADER UTANFÖR TOLERANS 0,25: <k>`, och kravet är
    k = 0.
  - Loggen skriver också `STÖRSTA |DIFF|: <värde> (<nr>)`.
- Värdena i `Logo.tsx` och `favicon.svg` beskriver ett regelbundet rutnät,
  som i andra varvet (byggarens `geometry.mjs`, med de nya måtten):
  - kolumnernas `x` är medelvärdet per kolumn och radernas `y` medelvärdet
    per rad;
  - alla rutor har samma bredd, höjd och `rx`, nämligen medelvärdena över
    alla rutor;
  - ringarna har gemensam bredd, höjd och `rx` (halva bredden) och var sitt
    `x`.
- Ligger någon rad utanför toleransen lämnas det tillbaka till arkitekten med
  loggen. Byggaren ändrar inte toleransen och skriver inte in mätbrus per
  element.
- Prov på båda sidor av gränsen: `matt-neg` ska ge exakt en rad utanför
  toleransen, och `matt` ska ge noll.

Formjämförelsen (byggarens text, efter `skarmbild`):
- Skärmbilden av `favicon.svg` läses bredvid märket i
  `docs/brand/logo-source.png`.
- En rad var för ringar, rutor, hörnradier, mellanrum, huset och den ljusa
  rutan: `<form>: stämmer` eller `<form>: avviker, <hur>, <px i PNG>`.
- Ordmärket jämförs med loggarna i "Ordmärket" nedan, och en rad i text
  säger hur bokstävernas form skiljer sig från PNG:ns (Inter mot källans
  typsnitt, F9).

Färgjämförelsen (logg `farg`):
- En rad per yta, med ytorna ringar, rutor (de nattblå), hus, ljus ruta och
  ordmärke:
  `<yta> FORMER <k> PIXLAR <n>: PNG <hex> token <namn> <hex> diff R,G,B`.
- PNG-värdet är det vanligaste RGB-värdet bland pixlarna med alfa = 255 i
  ytans former. Kantpixlar med lägre alfa räknas inte.
- Token: `primary-900` för ringar, rutor och ordmärke, `accent-500` för
  huset och `neutral-300` för den ljusa rutan.
- Ger någon yta en diff skild från `0,0,0` lämnas det tillbaka till
  arkitekten med loggen. Tokens och A1 ändras inte av byggaren.

Ordmärket (D72). Talen i `<text>` (4.5) räknas fram med de här reglerna,
inte uppskattas.

Renderingen (byggarens Playwright-skript i `.scratch/logo/`):
- Sidan har en `@font-face` för `'Inter Variable'` med `font-weight: 100 900`.
  Källan är latin-filen med `wght`-axeln under
  `web/node_modules/@fontsource-variable/inter/files/`, och dess namn
  redovisas i loggen.
- Skriptet väntar på `document.fonts.ready` och skriver resultatet av
  `document.fonts.check('<w> 100px "Inter Variable"')` för varje vikt det
  använder. Är något `false` är mätningen ogiltig, eftersom en
  reservfont då mättes.
- Duken (D75): varje mätrendering (regel 1-5, `ordmarke` och
  `ordmarke-neg`) har `viewBox="0 0 <2·fw> <mh + 100>"` och renderas i
  samma antal px, avrundat uppåt. Renderingen sker med
  `deviceScaleFactor: 1` och genomskinlig bakgrund (`omitBackground: true`).
  Koordinaterna är desamma som i logotypen, så duken sträcker sig bara
  längre åt höger och nedåt.
- Kantkrav (D75): i varje mätrendering ska den sista kolumnen och den sista
  raden ha alfa 0 i alla pixlar. Loggen skriver
  `KANT HÖGER <summa alfa> NEDRE <summa alfa>`, och båda ska vara 0.
  Annars är mätningen ogiltig, och det lämnas tillbaka till arkitekten.
  Vänster och övre kant prövas inte, eftersom märket ligger mot dem i
  logotypens eget koordinatsystem.
- Bläcket mäts med samma metod som i `matt`: täckning = alfa/255, kanter som
  summa av täckning.

Mått (samma definition i PNG:n och i renderingen, i SVG-enheter):
- `STAM`: tjockleken på vänstra stammen i första `n` (fjärde formen från
  vänster). Den är summan av täckningen längs raden
  `y = baslinje − 0,3 × (baslinje − b-topp)`, inom formens vänstra 40 %.
- `B-TOPP`: överkanten på `b` (sjätte formen), mätt i stammens mitt.
- `VÄNSTER` och `HÖGER`: ordmärkets bläckkanter.
- `BASLINJE`: som i `matt`.

Reglerna, i ordning:
1. Vikt `<w>`, ett heltal (logg `ordmarke-vikt`, D74). `Grannbo` renderas
   i storlek 100 och skrivs som
   `VIKT <w>: STAM <render> PNG <png> diff <d>`. STAM i renderingen skalas
   till PNG:ns storlek med kvoten av `b`-höjderna, och `d` = render − PNG.
   - **Grovsökning:** vikterna 100, 150, …, 900. Kräv exakt ett intervall
     `[lo, hi]` av grannvikter där `d(lo) ≤ 0` och `d(hi) ≥ 0`. Finns inget
     sådant intervall, eller flera, lämnas det tillbaka till arkitekten.
   - **Halvering på heltal:** så länge `hi − lo > 1` sätts
     `mid = floor((lo + hi) / 2)` och `mid` renderas. Är `d(mid) ≤ 0` blir
     `lo = mid`, annars `hi = mid`.
   - **Val:** av `lo` och `hi` väljs vikten med minst `|d|`, och vid lika den
     lägre.
   - **Krav:** den valda viktens `|d|` är högst 0,5. Annars lämnas det
     tillbaka till arkitekten, utan att någon annan vikt prövas.
   - **Determinism (D75):** i loggen `ordmarke` renderas den valda vikten
     två gånger till, med exakt samma uppställning som i regel 1 (storlek
     100), i två separata sidladdningar. Loggen skriver
     `IDENTISKA PIXLAR: <ja|nej>` (bytejämförelse av de två bilderna) och
     STAM. STAM ska skilja högst 0,01 från värdet i `ordmarke-vikt`.
     Hoppen i STAM mellan olika vikter (cirka 0,17 px i storlek 100) är
     rastrering, inte slump, och påverkar inte kravet, som gäller samma
     vikt och storlek.
2. Storlek `<s>` = 100 × (PNG:ns `BASLINJE − B-TOPP`) / (samma mått i
   renderingen i storlek 100 med vikten `<w>`), avrundat till en decimal.
3. `<y>` = PNG:ns `BASLINJE` i SVG-enheter ur `matt`, avrundat till en
   decimal.
4. `<x>`: rendera med `x="0"` och `<s>`, `<w>`, och mät `VÄNSTER` = `v0`.
   `<x>` = PNG:ns `VÄNSTER` − `v0`, avrundat till en decimal.
5. `<ls>`: rendera med `<x>`, `<y>`, `<s>` och `<w>`. Är
   `|HÖGER(render) − HÖGER(PNG)|` större än toleransen sätts
   `<ls>` = (HÖGER(PNG) − HÖGER(render)) / 6, avrundat till två decimaler
   (6 mellanrum mellan 7 bokstäver). Annars utelämnas `letterSpacing`.
   - Tak (D75): `|<ls>|` får vara högst 0,02 × `<s>`. Annars lämnas det
     tillbaka till arkitekten.
   - Efter `<ls>` renderas ordmärket igen. Loggen skriver `FORMER: <k>` för
     ordmärkets former, och kravet är 7. Färre betyder att bokstäver har
     vuxit ihop, och då lämnas det tillbaka.

Kontrollen (logg `ordmarke`): den slutliga `<text>` med talen ur `Logo.tsx`
renderas tillsammans med märket ur `favicon.svg`, på mätduken.
- `KANT HÖGER 0 NEDRE 0`, som i kantkravet ovan.
- En rad per mått, för `VÄNSTER`, `HÖGER`, `B-TOPP` och `BASLINJE`:
  `<mått>: PNG <v> RENDER <v> diff <d>`.
- `STAM: PNG <v> RENDER <v> diff <d>` i storlek `<s>`, med krav på högst
  0,5 i absolut `d`.
- `FORMER: 7`.
- Inom `viewBox` (D75): `HÖGER(render)` får vara högst `<fw>` + 0,25, så
  att logotypens `viewBox` inte klipper ordmärket mer än rektanglarnas
  tolerans.
- Raderna från determinismkravet i regel 1.
- Sista raden är `RADER UTANFÖR TOLERANS 1,0: <k>`, och kravet är k = 0.
  Raden räknar de fyra kantmåtten. Övriga krav ovan prövas var för sig.

Toleransen för ordmärket är 1,0 SVG-enhet (= PNG-pixel). Skäl:
- Text rastreras med kantutjämning och teckensnittets egna kurvor, och
  Chromes rendering av Inter är inte samma rastrering som källbildens. Det
  ger mer brus i kanterna än för rektanglarna, där toleransen är 0,25.
- Bokstäverna är dessutom inte källans typsnitt (F9). Kanter som ligger
  rätt inom en pixel är vad som går att kräva.
- 1,0 är under 0,5 % av ordmärkets höjd i PNG:n, och mindre än en halv
  CSS-pixel i `h-12`.

Prov på båda sidor av gränsen (logg `ordmarke-neg`): samma kontroll med
`<s>` + 3 % ska ge minst en rad utanför toleransen. Visar
`ordmarke` en `|diff|` mellan 0,75 och 1,0 skrivs det i rapporten, så att
arkitekten kan se hur nära gränsen det är.

Redovisning: byggaren lämnar loggarnas fullständiga namn och utdatan
ordagrant i sin slutrapport. Arkitekten för in måttabellen, skalan, form-
och färgjämförelsen och SHA256 i 4.5 ("Utfall i 1.8"), och resten i avsnitt
12, en rad per K-id, innan 1.8 lämnas till granskaren.

**Beviset för UI-paketen 1.9, 1.10 och 1.11 (D79).** Gäller varje uppgift
som skapar komponenter i avsnitt 6, och dessutom 1.5b (5.7, D87), 1.12
(7.1, D90), 1.13 (6.9, 7.2, D92), 1.14 (6.9, 7.3, avsnitt 8, D101) och
1.15 (7.4, D107) och 1.16 (7.5, D108).
`<U>` är uppgiftens nummer (`1.9`, `1.10`, `1.11`, `1.5b`, `1.12`, `1.13`,
`1.14`, `1.15`, `1.16`). Inga mätningar i webbläsare och inga negativa prov utöver
mutationerna. Allt körs i Git Bash.

- Loggar: `logrun` från "Beviset för 1.8, tredje varvet" med samma
  rubrikrader och samma regler (namn med tidsstämpel, `KOMMANDO`
  oexpanderat, anrop med heredoc när kommandot innehåller `'`). Bara
  katalogen byts:

  ```bash
  U=1.9; R=$(git rev-parse --show-toplevel); mkdir -p "$R/.scratch/$U"
  logrun() {
    local id="$1" cmd="$2"
    local log="$R/.scratch/$U/$id-$(date +%Y%m%dT%H%M%S).log"
    { echo "DATUM: $(date '+%Y-%m-%d %H:%M:%S %z')"; echo "HEAD: $(git rev-parse HEAD)"; echo "KATALOG: /$(git rev-parse --show-prefix)"; echo "ÄNDRADE: $(git status --porcelain | wc -l)"; echo "KOMMANDO: $cmd"; } > "$log"
    bash -c "$cmd" >> "$log" 2>&1; echo "EXIT=$?" >> "$log"
    echo "$log"
  }
  ```

- Commit: Kodkravet i "Beviset för 1.8, tredje varvet" gäller, med `<k>`
  = uppgiftens sista commit som ändrar något under `web/`, och med
  sökvägen `web` i stället för `web docs/brand .gitattributes`.
- K29-urvalet följer regeln i "Täckning, K29": varje `.ts`/`.tsx` under
  `src/` som uppgiften skapar eller ändrar, utom testfiler och filer med
  bara omexporter. `N` är antalet `--coverage.include`. Urvalet per
  uppgift:
  - 1.9: `src/lib/cn.ts`, `src/components/ui/buttonClassName.ts`,
    `src/components/ui/Button.tsx`, `src/components/ui/Input.tsx`.
    `ui/index.ts` är bara omexporter och prövas av `ui/index.test.ts`.
  - 1.10: `src/components/ui/Card.tsx`, `src/components/ui/Badge.tsx`,
    `src/components/ui/Skeleton.tsx` och
    `src/components/ui/EmptyState.tsx`, alltså `N=4`. `ui/index.ts` är
    bara omexporter och prövas av `ui/index.test.ts` (D84).
  - 1.11: `src/components/ui/Toast.tsx`,
    `src/components/ui/toastContext.ts`, `src/components/ui/Accordion.tsx`,
    `src/components/icons/ChevronDownIcon.tsx` och
    `src/components/icons/CloseIcon.tsx`, alltså `N=5` (D85). `ui/index.ts`
    är bara omexporter och prövas av `ui/index.test.ts`.
    `EmptyState.test.tsx` och `styles/index.css` ändras också, men är en
    testfil respektive CSS och ingår inte.
  - 1.5b: `src/App.tsx`, `src/lib/useDocumentTitle.ts`,
    `src/components/layout/SiteHeader.tsx`,
    `src/components/layout/MessagePage.tsx`,
    `src/features/landing/LandingPage.tsx`,
    `src/features/demo/DemoPlaceholderPage.tsx` och
    `src/features/errors/NotFoundPage.tsx`, alltså `N=7` (D87). Diffbasen
    för mutationerna är 1.11:s sista kodcommit 1e1c414.
  - 1.12: `src/features/landing/sections/Hero.tsx`,
    `src/features/landing/heroMedia.ts`, `src/features/landing/content.ts`,
    `src/features/landing/LandingPage.tsx`,
    `src/components/icons/PauseIcon.tsx`, `src/components/icons/PlayIcon.tsx`
    och `src/test/stubMatchMedia.ts`, alltså `N=7` (D90). Diffbasen för
    mutationerna är 1.5b:s sista kodcommit 09585fd. I 1.12 andra varvet
    (D93) tillkom `src/components/layout/LoginButton.tsx`,
    `src/components/layout/SiteHeader.tsx` och `src/App.tsx` (där
    `/demo` togs bort), alltså `N=10`, med samma diffbas.
    `DemoPlaceholderPage.tsx` togs bort och ingår inte, och
    `MessagePage.tsx` ändrades inte och ingår inte. `index.html` ingår
    inte, eftersom den inte är en `.ts`/`.tsx`. `.mjs`-skriptet prövas av
    K31 (regeln ovan). (Första varvet hade `N=7` utan `App.tsx`, som då
    inte ändrades.)
  - 1.13: `src/features/landing/LazySection.tsx`,
    `src/features/landing/sections/HowItWorks.tsx`,
    `src/features/landing/content.ts`, `src/features/landing/LandingPage.tsx`,
    `src/components/icons/LoginIcon.tsx`,
    `src/components/icons/ChoosePremiseIcon.tsx` och
    `src/components/icons/BookIcon.tsx`, alltså `N=7` (D92, D93; `Hero.tsx`
    ingår inte, eftersom autoplayen flyttades till 1.12 andra varvet).
    Diffbasen för mutationerna är 1.12:s sista kodcommit, den
    från 1.12 tredje varvet (D95; 3ebdf6f var första varvets och 0595c9e
    andra varvets).
  - 1.14: `src/components/media/ResponsiveImage.tsx`,
    `src/features/landing/sections/Premises.tsx`,
    `src/features/landing/content.ts` och
    `src/features/landing/LandingPage.tsx`, alltså `N=4` (D101).
    `make-placeholders.mjs` prövas av K22, `k22-utan-kalla` och
    `media-files.test.ts` (regeln ovan om `.mjs`), och SVG-källorna av
    `media-files.test.ts`. Diffbasen för mutationerna är 1.13:s sista
    kodcommit 36dc8cb1f50994a2fe051e4b56306aad3878e00a (andra varvet, D99).
    I 1.14 andra varvet (D105) tillkom
    `src/features/landing/LazySection.tsx`, `src/App.tsx` och
    `src/features/errors/RouteErrorPage.tsx`, alltså `N=7`, med samma
    diffbas. (Första varvet hade `N=4`.)
  - 1.15: `src/features/landing/sections/ForBoard.tsx`,
    `src/features/landing/content.ts` och
    `src/features/landing/LandingPage.tsx`, alltså `N=3` (D107).
    Diffbasen för mutationerna är 1.14:s sista kodcommit
    4ce258c721d7921ec17eec0b1404bfd48d7ea9a0 (andra varvet, D105).
  - 1.16: `src/features/landing/IllustrationFigure.tsx`,
    `src/features/landing/sections/MobileApp.tsx`,
    `src/features/landing/sections/ForBoard.tsx`,
    `src/features/landing/content.ts` och
    `src/features/landing/LandingPage.tsx`, alltså `N=5` (D108). Diffbasen
    för mutationerna är 1.15:s sista kodcommit
    0d35070ba905af367dfa1faf109f033f733c443f.
  - 1.17: `src/features/landing/sections/Pricing.tsx`,
    `src/features/landing/content.ts`,
    och `src/features/landing/LandingPage.tsx`, alltså `N=3` (D110,
    D113). `LandingPage.test.tsx` och `App.test.tsx` ändras, men
    testfiler ingår inte i urvalet. `src/test/setup.ts` och
    `vite.config.ts` ändras (D111) men ingår inte heller: Vitest 5.1.1
    utesluter alltid setupfilerna och konfigurationsfilen från täckningen
    (`// Add hard-coded default coverage exclusions. These cannot be overridden by user config.`
    följt av `...resolved.setupFiles.map(…)` och `resolved.config && slash(resolved.config)`
    i `node_modules/vitest/dist/chunks/index.ER9afepi.js`, läst
    2026-11-29), och `k29-20261129T162233.log` gav med `N=4`
    `3 files fully covered.` och `K29-FILER EXIT=1`. De två filerna har
    inga grenar; deras värden prövas av `setup.test.ts` och Q36–Q38
    (D113). (Från D111 till D113 stod här `N=4` med `setup.ts`.) Diffbasen för
    mutationerna är 1.16:s sista kodcommit
    15cfc5be82e5c7825456ad66bdcdbd526ec53b30.
  - 1.18: `src/features/landing/sections/Faq.tsx`,
    `src/features/landing/content.ts` och
    `src/features/landing/LandingPage.tsx`, alltså `N=3` (D114).
    `Faq.test.tsx`, `content.test.ts` och `LandingPage.test.tsx` är
    testfiler och ingår inte. Inga andra filer under `web/` ändras
    (`oforandrade` i "Bara i 1.18"). Diffbasen för mutationerna är 1.17:s
    sista kodcommit 9dd51e59792564413c024b49e2d169e89b8daa86.
  - 1.18b: `src/features/landing/content.ts` och
    `src/features/landing/LandingPage.tsx`, alltså `N=2` (D115). De
    borttagna filerna finns inte och kan inte mätas; att de är borta
    visar `borta` och `oforandrade`. `Faq.tsx` ändras inte och ingår inte.
    `styles/tokens.css` är CSS och ingår inte. Diffbasen för mutationerna
    är 1.18:s sista kodcommit 1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf.
- Mutationer: i en kopia av `web/` under `.scratch/<U>/`, en i taget mot en
  ren kopia, med skriptet `.scratch/<U>/mutate.mjs`. Alla punkter under
  "Krav på skriptet och loggen" i "Mutationerna i 1.8" gäller, med de här
  ändringarna:
  - Testfilen som ska vara bland de fallerade är modulens egen testfil
    (`X.tsx` -> `X.test.tsx`, `X.ts` -> `X.test.ts`,
    `index.ts` -> `index.test.ts`).
  - **Tidsgränser (D97, från 1.12 tredje varvet):** varje post körs med
    `timeout 240` i stället för `timeout 120` (både `vitest` och `tsc`
    nedan), och hela skriptet med `timeout 28800` i stället för
    `timeout 14400`. Gränsen m ≤ 119 (D82) står kvar, eftersom
    119 × 240 = 28 560 < 28 800. En post som når gränsen (EXIT=124 eller
    `EJ KÖRD (124)`) är varken fälld eller överlevd: hela loggen
    `mutationer` är ogiltig och körs om i sin helhet med samma `HEAD`,
    aldrig bara de posterna, eftersom beviset kräver en logg med
    `KÖRDA: <m> AV <m>`. **Belastning från annat på datorn (D109, från
    1.17):** byggaren startar inget annat tungt själv under körningen,
    men väntar inte på att andra projekt eller sessioner ska bli klara
    (användarens beslut 2026-11-26). Pågår annat, startas `mutationer`
    ändå, och avvikelsen skrivs i uppgiftens rad i avsnitt 12. Beviset
    skyddas av tre krav, som gäller med eller utan belastning: ingen
    post med 124 eller `EJ KÖRD`; varje post har sin egen testfil bland
    de fallerade och `FALL "<fallsträng>": ja`; och varje `TESTNAMN` i
    loggen ska vara ett test som mutationen kan påverka. Ett fallerat
    test som mutationen inte kan påverka (till exempel ett test av
    rullningens tidsgräns i `LandingPage.test.tsx` när en klass i en
    annan sektion ändras) räknas som instabilt: det skrivs i avsnitt 12,
    och är det fallets test i någon post i loggen, är den posten ogiltig
    och körs om. Testet lämnas till arkitekten (LARDOMAR, "Ett test som
    kan bli rött på oförändrad kod är ett fel"). Ger också omkörningen
    en post med 124, lämnas uppgiften tillbaka till arkitekten med
    loggen och postens tid. Loggar med 124 förs in i avsnitt 12 som
    ogiltiga, med skäl.
  - **Vänteläge (D100, från 1.13 andra varvet):** datorn hålls vaken
    under hela loggen `mutationer`, med ett tillfälligt anrop som bara
    gäller körningen (byggaren använde `SetThreadExecutionState` i 1.13)
    och utan att någon inställning för energisparläge ändras. `timeout`
    räknar inte tid i vänteläge, så en post som står still då fångas inte
    av gränsen. En logg som avbrutits av vänteläge, eller som slutar utan
    `KÖRDA`-rad av något annat skäl, är ogiltig på samma sätt som en logg
    med 124: den körs om i sin helhet och förs in i avsnitt 12 som
    ogiltig, med skäl. Från 1.14 (D104) startas loggen `mutationer` så,
    från roten i Git Bash:

    ```bash
    nohup bash .scratch/<U>/mut-vaken.sh > .scratch/<U>/mut-vaken.out 2>&1 &
    ```

    `.scratch/<U>/mut-vaken.sh`, ordagrant utom `<U>` och
    kommentarraderna (byggarens skript i `.scratch/1.14/`):

    ```bash
    #!/usr/bin/env bash
    cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
    D=.scratch/<U>
    FLAG="$D/vaken.flagga"
    VLOG="$D/vaken-$(date +%Y%m%dT%H%M%S).log"
    touch "$FLAG"
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$D/vaken.ps1")" "$(cygpath -w "$FLAG")" "$(cygpath -w "$VLOG")" &
    VPID=$!
    sleep 5
    echo "VAKEN-LOGG: $VLOG"
    bash "$D/run-logs.sh" mut
    rm -f "$FLAG"
    wait "$VPID"
    echo "VAKEN EXIT=$?"
    ```

    där `run-logs.sh mut` bara kör
    `logrun mutationer 'timeout 28800 node .scratch/<U>/mutate.mjs'`.
    `.scratch/<U>/vaken.ps1`, ordagrant utom kommentarraderna:

    ```powershell
    param([string]$Flag, [string]$Log)
    Add-Type -Namespace Grannbo -Name Power -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint esFlags);'
    $continuousSystem = [uint32]"0x80000001"  # ES_CONTINUOUS | ES_SYSTEM_REQUIRED
    $continuous = [uint32]"0x80000000"        # ES_CONTINUOUS (återställ)
    $prev = [Grannbo.Power]::SetThreadExecutionState($continuousSystem)
    Add-Content -Path $Log -Value ("VAKEN START {0} FÖREGÅENDE=0x{1:X8} PID={2}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $prev, $PID)
    while (Test-Path $Flag) {
      Start-Sleep -Seconds 60
      $prev = [Grannbo.Power]::SetThreadExecutionState($continuousSystem)
      Add-Content -Path $Log -Value ("VAKEN {0} FÖREGÅENDE=0x{1:X8}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $prev)
    }
    $prev = [Grannbo.Power]::SetThreadExecutionState($continuous)
    Add-Content -Path $Log -Value ("VAKEN SLUT {0} FÖREGÅENDE=0x{1:X8}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $prev)
    ```

    Anropet gäller bara PowerShell-processens tråd och upphör när
    processen avslutas; ingen energisparinställning ändras. Krav på
    loggarna: `vaken-<tidsstämpel>.log` börjar med `VAKEN START`, har en
    rad `VAKEN … FÖREGÅENDE=0x80000001` för varje hel minut av körningen
    och slutar med `VAKEN SLUT … FÖREGÅENDE=0x80000001`, efter
    `mutationer`-loggens sista rad; `mut-vaken.out` slutar med
    `VAKEN EXIT=0`. Saknas en av dem, eller har en `VAKEN`-rad något
    annat än `0x80000001`, är `mutationer` ogiltig. `mut-vaken.out`
    innehåller en absolut sökväg med användarnamnet och citeras aldrig i
    en spårad fil (D94). Utfall i 1.14: avsnitt 12, "Lokalerna 1.14".
  - Kolumnen "Körs med" avgör kommandot för posten (D80):
    - `vitest`: `timeout 120 npx vitest run` (`timeout 240` från D97).
    - `tsc`: `spawnSync('bash', ['-c', 'timeout 120 npx tsc -b'], …)` i
      kopians `web/`. EXIT≠0 med minst en rad `error TS` ger
      `<id> EXIT=<kod> FALLERADE: <filerna i felraderna>`. EXIT=0 ger
      `<id> ÖVERLEVDE`. Allt annat, till exempel 124, ger
      `<id> EJ KÖRD (<kod>)`.
  - Kolumnen "Fall" (D80, LARDOMAR 2026-11-23 om U21): skriptets
    fallsträng för en post skrivs av ordagrant från kolumnen "Fall", utan
    backticks. Före körningen läser skriptet `docs/ARKITEKTUR.md` och
    kontrollerar att raden som börjar med `| <id> |` innehåller
    fallsträngen. Annars skriver det `<id> EJ KÖRD (fall)`. Efter
    körningen ska fallsträngen finnas i minst ett fallerat testnamn
    (`vitest`) eller i en felrad (`tsc`). Skriptet skriver
    `<id> FALL "<fallsträng>": ja|nej`, och `nej` underkänner posten.
    Testnamnen i 6.1 och 6.2 innehåller fallsträngarna.
- Mutationslistan tas fram med den här regeln, för varje fil i
  K29-urvalet och för `ui/index.ts`:
  1. varje villkor (`?:`, `if`, `&&`, `||`, `??`) som avgör ett krav i
     avsnitt 6: en mutation per led, som inverterar ledet eller låser det
     till ett värde. Detektorn ger en träff per led (D83): för `?:` en
     för villkoret, en för den sanna och en för den falska grenen; för
     `&&`, `||` och `??` en för vänster och en för höger led. En gren byts
     mot den andra grenens värde eller mot `null`/`''`/`undefined`. Ger
     grenbytet samma kod som en befintlig post som låser villkoret, skrivs
     det som `dubblett <id>` i undantagstabellen;
  2. varje standardvärde i en parameterlista: byts mot ett annat tillåtet
     värde;
  3. varje klasssträng som är en namngiven konstant (`const X = '…'`) eller
     en post i en tabell (`Record<…, string>`). Från D91 är en sträng en
     klasssträng bara när den används som klasser: konstantens namn eller
     tabellens namn står i ett `className={…}`-uttryck eller i ett
     `cn(…)`-anrop i samma fil. Sökvägar, mediefrågor och texter (som
     `HERO_POSTER`, `REDUCED_MOTION_QUERY` och fälten i `content.ts`) ger
     ingen träff. **En** mutation per sträng,
     inte per klass (D82). Mutationen ändrar den klass i strängen som ett
     D-beslut pekar ut (fokusfärg, `not-disabled:`, `disabled:`,
     `motion-safe:`). Pekar inget D-beslut ut en klass, ersätts strängen
     med en annan posts sträng i samma tabell. En ensam konstant utan
     utpekad klass får i stället sin första klass borttagen (D84). Från
     1.11 (D85) räknas också en klasssträng direkt i JSX
     (`className="…"`) och en strängliteral som argument till `cn(…)` som
     en post, också när elementet står i en gren av ett villkor. För en
     sådan sträng tar mutationen bort en klass i den här ordningen: en
     klass med prefixet `motion-safe:` byts mot klassen utan prefix; annars
     tas en `outline-*`-färg bort, annars en `text-*`-färg, annars en
     `bg-*`-färg (klasser som bär ett par i 4.2); har strängen ingen av dem
     tas första klassen bort. För konstanter och tabellposter gäller
     fortfarande meningarna ovan, och D85 pekar ut fokusringarna
     `outline-current` i `TOAST_CLOSE` och `outline-primary-900` i
     `ACCORDION_BUTTON`. En sträng som själv är ett led eller en gren i ett villkor (som
     `open && 'rotate-180'`) prövas fortfarande av regel 1. Skäl: testerna
     jämför hela klasslistan som literal, så en ändrad klass i en sträng
     fälls på samma sätt som vilken annan klass som helst i den. I 1.9 och
     1.10 räknades strängar direkt i JSX inte, och då prövades inte
     EmptyStates klasser (LARDOMAR 2026-11-23, P5, 1.10);
  4. varje anrop av `buttonClassName` (eller motsvarande klassfunktion) i
     en komponent: argumenten tas bort (`{}`) eller anropets resultat tas
     bort ur `cn(...)`;
  5. varje ARIA-attribut, `role`, `htmlFor` och `id` som avsnitt 6 kräver,
     också `id` på ett element som `aria-describedby` eller `htmlFor`
     pekar på: tas bort. Från 1.5b (D87) gäller samma sak hoppa-länkens
     `href="#…"` (byts mot `href="#"`) och `id` på målet;
  6. ordningen i `cn(<komponentens klasser>, className)` (en post per
     anrop), ordningen mellan `{...rest}` och ett beräknat attribut, och
     element som `className` hamnar på: flyttas. Ordningen mot `{...rest}`
     ger en post bara när attributet inte är utplockat ur props i
     parameterlistan, för bara då kan `rest` innehålla det;
  7. varje exportrad som uppgiften lägger till i `ui/index.ts`, både
     `export { … }` och `export type { … }`: tas bort. Raderna med
     `export type` körs med `tsc` och fångas av typtestet i `index.test.ts`
     (avsnitt 6, D80);
  8. varje props-typ som avsnitt 6 kräver ska ha `ref`: byts mot typen utan
     `ref` (`ComponentPropsWithRef<'x'>` -> `XHTMLAttributes<…>`), och
     körs med `tsc` (D80);
  9. varje `??`, `||` som väljer ett reservvärde, `!== undefined` och
     `=== ''`: `??` <-> `||`, `!== undefined` -> sanningsvärdet (`x`), och
     `=== ''` -> `false` (D80). Detektorn ger en träff per förekomst av
     operatorn (D84). Står två operatorer i samma uttryck ger de två
     träffar.

  Poster utöver regeln ("extra") får finnas, när ett krav i avsnitt 6 inte
  har någon regel. De märks `(extra)` i tabellen och behöver ingen träff i
  detektorn.

  Listan för 1.9 står nedan. För 1.10 och 1.11 skriver byggaren listan
  enligt regeln i början av loggen `mutationer`, en rad per post med id,
  fil, mutation, regelns nummer, "Körs med" och "Fall", innan skriptet
  körs. Arkitekten för in den i ARKITEKTUR.md före körningen, eftersom
  skriptet kontrollerar fallen mot filen. I alla tre uppgifterna läser
  byggaren dessutom diffen (`git diff <föregående uppgifts sista commit>
  <k> -- <filerna i K29-urvalet> web/src/components/ui/index.ts`, utan
  testfiler; för 1.9 var basen 1.8:s sista commit 4759111, för 1.10 var
  den 1.9:s sista kodcommit 8b733b4, och för 1.11 är den 1.10:s sista
  kodcommit cb73c11). För 1.10 och 1.11 står listan i förväg i
  "Mutationerna i 1.10" och "Mutationerna i 1.11" nedan (D84, D85), så
  byggaren skriver ingen egen lista.
  Har detektorn en träff som listan inte täcker, lämnas den till
  arkitekten. I början av
  loggen skriver skriptet en avstämningsrad per träff för varje regel 1–9
  i diffen, inte bara för villkor (D80, LARDOMAR 2026-11-23 om regel 7):
  `REGEL <n> <fil>: <posten> -> <id>`. Sist kommer `REGEL UTAN ID: <k>`, och
  k ska vara 0. En träff utan id får en ny post enligt regeln. Har diffen
  något som ingen punkt i regeln täcker lämnas det tillbaka till
  arkitekten.

  Undantag (D82): en träff som inte ska ha en egen post skrivs
  `REGEL <n> <fil>: <posten> -> UNDANTAG (<skäl>)` och räknas inte i
  `REGEL UTAN ID`. Det finns bara två skäl:
  - `likvärdig: <varför>`: mutanten beter sig som koden för varje
    indata, till exempel att `{...rest}` flyttas förbi ett attribut som är
    utplockat ur props (regel 6 ger då ingen post, och raden behövs inte);
  - `dubblett <id>`: mutanten ger samma resultat som en befintlig post för
    varje indata.

  Ett undantag gäller bara om det står i tabellen "Undantag i <U>" i
  ARKITEKTUR.md. För 1.10 och 1.11 föreslår byggaren undantagen i sin
  lista, och arkitekten för in dem tillsammans med listan före körningen.

  Så läser skriptet tabellen (D92, från 1.13). Det letar upp den första
  raden som börjar med `Undantag i <U>` följt av ett mellanslag eller `:`
(till exempel `Undantag i 1.12 (D90).`)
  och läser framåt till nästa rad som börjar med `**` eller `#`, men inte
  med den raden. Inom det avsnittet räknas varje rad som börjar med `| `
  och inte är rubrikraden eller avskiljaren (`|---`) som ett undantag.
  Textrader före och efter tabellen hoppas över. Finns ingen rad
  `Undantag i <U>` skriver skriptet `UNDANTAGSTABELL SAKNAS` och avslutar
  med exitkod 2, utan att köra någon mutation. I loggen står
  `UNDANTAGSTABELL: <n> undantag`, och för en uppgift utan undantag
  (`Undantag i 1.5b (D87): inga.`) är n = 0. Bakgrund: 1.5b:s mall slutade
  läsa vid första textraden före tabellen (`else if (inTable || l.trim() !== '') break;`),
  och 1.11:s variant (`else if (inTable) break;`) läste nästa tabell i filen
  när undantagstabellen saknades. Avsnittet "Undantag i <U>" i den här
  filen ska därför alltid följas av en rad som börjar med `**` eller `#`.

  Detektorn i skriptet ger en träff per regel enligt texten ovan:
  - regel 3: en träff per konstant och per tabellpost, inte en per tabell,
    och från 1.11 en träff per `className="…"` och per strängliteral i
    `cn(…)` som inte själv är ett led eller en gren i ett villkor (D85).
    Från D91 ger en konstant eller tabell en träff bara när dess namn
    matchar `className=\{[^}]*\b<namn>\b` eller står bland argumenten i ett
    `cn(` i samma fil. Strängar i objektliteraler (som `HERO.title`) ger
    aldrig en träff för regel 3;
  - regel 4: en träff per anrop;
  - regel 5: en träff per attribut. Från 1.14 (D103) räknas en träff bara
    när dess första tecken står utanför strängar, mallsträngar och
    `//`-kommentarer, med samma maskering som regel 1 använder
    (`maskStrings` på hela filens text). Text som
    `'[aria-busy="true"]'` i `querySelector` är då ingen träff, medan ett
    JSX-attribut som `id="x"` är det, eftersom attributnamnet står utanför
    citattecknen. Det spärren inte fångar: ett ensamt `'` eller `"` i
    JSX-text (som `Don't`) förskjuter maskeringen resten av filen. I
    landningssidans filer kommer texterna från `content.ts`, där de står
    i strängar;
  - regel 6: en träff per `cn(…, className)` och per `{...rest}` före ett
    beräknat attribut som inte är utplockat ur props. Är attributet
    utplockat skrivs ingen träff.
- Körningarna. Varje logg slutar med `EXIT=<kod>`:

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `kod-oforandrad` | roten | `git diff --quiet <k> <H> -- web` | EXIT=0 |
  | `k8` | `web/` | `timeout 300 npm run lint` | EXIT=0 |
  | `k9` | `web/` | `timeout 300 npm run format:check` | `All matched files use Prettier code style!`; EXIT=0 |
  | `k10` | `web/` | `timeout 600 npm run build` | EXIT=0 |
  | `k11` | `web/` | `timeout 900 npm test` | raderna `Test Files` och `Tests` ordagrant, ingen `failed`; EXIT=0 |
  | `k29` | `web/` | `timeout 900 npm run test:coverage -- <en --coverage.include per fil i urvalet>`, sedan kontrollen i "Täckning, K29" med `N` = antalet | EXIT=0 och därefter `K29-FILER EXIT=0` |
  | `k8b`, `k9b` | `web/` | K8 och K9 igen, efter `k10` och `k29` | EXIT=0 |
  | `mutationer` | roten | `timeout 14400 node .scratch/<U>/mutate.mjs` (`timeout 28800` från 1.12 tredje varvet, D97) | `ÖVERLEVDE: 0` och `KÖRDA: <m> AV <m>`; m × 120 s < 14 400 s (från D97 m × 240 s < 28 800 s), alltså m ≤ 119 (D82); ingen post med EXIT=124 (D97) |

  Bara i 1.9:

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `npm-ls` | `web/` | `timeout 120 npm ls react-router --depth=0 && grep -nE '"react-router": "[0-9]' package.json` | en rad `react-router@<version>` med major ≥ 7, och versionen utan `^` eller `~` i `package.json`; EXIT=0 |
  | `css-hover` | `web/` | `grep -oE '[^}]*not-disabled\\:hover\\:bg-primary-800[^{]*' dist/assets/*.css`, efter `k10` | minst en rad, och raden innehåller både `:disabled` och `:hover`; EXIT=0 |

  Bara i 1.10 (D84):

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `css-motion` | `web/` | `grep -oE 'prefers-reduced-motion: ?no-preference\)\{[^@]*motion-safe\\:animate-pulse[^{]*' dist/assets/*.css`, efter `k10` | minst en rad; EXIT=0 |

  `css-motion` gav i 1.10 raden
  `prefers-reduced-motion:no-preference){.motion-safe\:animate-pulse` och
  `EXIT=0` (`css-motion-20261123T192540.log`, avsnitt 12). Kommandot
  skickades till `logrun` oförändrat (`\\:` med två bakstreck).

  Bara i 1.11 (D85):

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `css-testklasser-fore` | `web/` | `timeout 600 npm run build && grep -oE '(^\|[{}])\.animate-pulse\{' dist/assets/*.css`, körd på cb73c11 innan `index.css` ändras | minst en rad som slutar med `.animate-pulse{`; EXIT=0 |
  | `css-testklasser` | `web/` | `grep -oE '(^\|[{}])\.animate-pulse\{' dist/assets/*.css`, efter `k10` | ingen rad; EXIT=1 |
  | `css-outline` | `web/` | `grep -oE '\.outline-current\{[^}]*\}' dist/assets/*.css`, efter `k10` | minst en rad som innehåller `currentcolor` eller `currentColor`; EXIT=0 |

  `css-motion` från 1.10 körs också i 1.11, oförändrad, efter `k10`, och
  visar att `@source not` inte tog bort `motion-safe:animate-pulse` från
  `Skeleton.tsx`. `\|` i tabellen är tabellens escape för `|`; kommandot
  har ett `|`.
  `css-testklasser-fore` är beviset att mönstret hittar den fristående
  regeln (granskaren såg `.animate-pulse{animation:var(--animate-pulse)}`
  efter K10 på cb73c11). Den loggen har `HEAD: cb73c11…` och är undantagen
  från kravet på samma `HEAD` som de andra loggarna. `css-testklasser` ska
  ge EXIT=1 (grep hittade ingen rad); EXIT=2 betyder att filen saknas och
  är ej klart. I 1.11 gav `css-testklasser-fore-20261123T204433.log`
  raden `}.animate-pulse{` och `EXIT=0`, och i den gällande omgång 2
  gav `css-testklasser-20261123T213217.log` ingen rad och `EXIT=1`, och
  `css-outline-20261123T213218.log` raden
  `.outline-current{outline-color:currentColor}` och `EXIT=0` (avsnitt 12,
  "UI-paketet 1.11").

  Bara i 1.13 (D92): `k29-n1` och `k29-kontroll-prov` enligt "Provet i
  1.13" under "Täckning, K29", med samma `HEAD` som de andra loggarna.
  Från andra varvet (D99) dessutom:

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `detektor-prov` | roten | `PROBE=1 timeout 120 node .scratch/1.13/mutate.mjs --regel` | en rad som slutar med `-> SAKNAR ID` och raden `REGEL UTAN ID: 1`; EXIT=0 |
  | `ankare` | `web/` | `timeout 180 node ../.scratch/1.13/ankare.mjs`, efter `k10` | en rad `FALL <namn> … ok` för vart och ett av fallen nedan; sista raden `FEL: 0`; EXIT=0 |
  | `ankare-fore` | `.scratch/1.13/fore/web/` | `timeout 180 node ../../ankare.mjs` mot bygget av första varvets kodcommit 861ea17 | raden `FALL ny-flik ANROP 0 …` med `fel`; sista raden `FEL: <n>` med `<n>` ≥ 1; EXIT=1 |
  | `d-id` | roten | `node .scratch/d-id-jamforelse.mjs 1.13` | `BARA I PLAN: -` och `BARA I ARKITEKTUR: -`; EXIT=0 |
  | `d-id-fore` | roten | `git show 8e9b565:docs/plan.md > .scratch/1.13/plan-8e9b565.md && node .scratch/d-id-jamforelse.mjs 1.13 .scratch/1.13/plan-8e9b565.md` | raden `BARA I ARKITEKTUR:` innehåller `D97`; EXIT=1 |

  `detektor-prov` är självtestet från D98 (LARDOMAR 2026-11-25, P5, 1.13,
  `PROBE=1`). Granskaren körde det 2026-11-25 mot 861ea17 med
  `REGEL 5 src/components/icons/LoginIcon.tsx: aria-hidden="true" #2 -> SAKNAR ID`,
  `REGEL UTAN ID: 1` och EXIT=0, men utan logg. Flaggan `--regel` kör bara
  avstämningen, utan mutationer.

  Skriptet `.scratch/1.13/ankare.mjs` (byggarens, i den ignorerade
  `.scratch/`) följer `.scratch/1.12/bredd-320.mjs` (5.1, "Bara i 1.12",
  D96) i allt utom mätningen: Playwright laddas med `createRequire`, port
  4199 med `INFRA` och EXIT=2 om porten redan svarar, preview startas med
  `node node_modules/vite/bin/vite.js preview --port 4199 --strictPort`,
  högst 60 s väntan och `taskkill /T /F`, och Chrome med
  `channel: 'chrome'` och `viewport: { width: 1280, height: 800 }`. Varje
  fall körs i en ny `browserContext` (en ny flik utan historik), med
  `addInitScript` som räknar anropen av
  `Element.prototype.scrollIntoView` i `window.__anrop` och sedan anropar
  originalet, och med en räknare för `pageerror`. Efter `page.goto(<adress>,
  { waitUntil: 'load' })` väntar skriptet på `<h1>`, på `document.fonts.ready`
  och på rubriken `Så fungerar det` (h2), och sedan 500 ms. Mätvärden:
  `<top>` = `getBoundingClientRect().top` för `#sa-fungerar-det`, `<m>` =
  `parseFloat(getComputedStyle(…).scrollMarginTop)`, `<y>` = `scrollY` och
  `<max>` = `document.documentElement.scrollHeight - innerHeight`.
  "Vid ankaret" betyder `Math.abs(<top> - <m>) <= 2`, eller `<y> > 0` och
  `Math.abs(<y> - <max>) <= 1`. Fallen, i den här ordningen, med raden
  `FALL <namn> ANROP <n> TOP <top> MARGIN <m> SCROLLY <y> MAX <max> SIDFEL <f> ok|fel`:
  - `ny-flik`: `/#sa-fungerar-det`; `ok` när `<n>` = 1, vid ankaret och
    `<f>` = 0.
  - `reduce`: som `ny-flik`, med `reducedMotion: 'reduce'` på kontexten;
    samma krav.
  - `okant-id`: `/#finns-inte`; `ok` när `<n>` = 0, `<y>` = 0 och `<f>` = 0.
  - `utan-ankare`: `/`; `ok` när `<n>` = 0, `<y>` = 0 och `<f>` = 0.
  - `klick`: `/`, sedan `page.getByRole('link', { name: 'Se hur det fungerar' }).click()`
    och 500 ms; `ok` när `<n>` = 0, vid ankaret, `<f>` = 0 och
    `page.url()` slutar med `/#sa-fungerar-det`.
  Sist `FEL: <antal rader med fel>`, EXIT=0 när det är 0, annars 1.

  `ankare-fore` är det negativa provet, som `bredd-320-fore` i 1.12: det
  visar att skriptet hittar felet som granskaren mätte (`scrollY` 0 i en
  ny flik). Kopian skapas från roten med
  `git worktree add --detach .scratch/1.13/fore 861ea17`, följt av
  `npm ci` och `npm run build` i `.scratch/1.13/fore/web`, och tas bort med
  `git worktree remove .scratch/1.13/fore` när loggen är skriven. Loggen
  har `HEAD: 861ea17…` och är undantagen från kravet på samma `HEAD`. Ger
  `ankare-fore` EXIT=0, mäter skriptet fel, och 1.13 lämnas tillbaka till
  arkitekten. Ger `ankare` `fel` i `ny-flik` eller `reduce` för att
  sektionen flyttats efter rullningen, lämnas det också tillbaka; ingen
  tolerans ändras på egen hand.

  Skriptet `.scratch/d-id-jamforelse.mjs` (gemensamt för alla uppgifter,
  ignorerat, LARDOMAR 2026-11-25, P5, 1.13, "D97 saknas på planens rad
  1.13"): `node .scratch/d-id-jamforelse.mjs <U> [<plan>] [<arkitektur>]`
  från roten. Utan argument läses `docs/plan.md` och
  `docs/ARKITEKTUR.md`, med sökvägen byggd från `import.meta.url`. I planen
  läses den första raden som börjar med `| <U> |`, och i ARKITEKTUR.md den
  första sådana raden efter raden `## 11. Krav per uppgift`. Saknas en av
  dem: `RAD SAKNAS: <fil>` och EXIT=2. Saknas `<U>`: en rad som börjar med
  `ANVÄNDNING:` och EXIT=2 (byggarens tillägg i 1.13, D100). Ur varje rad tas mängden av
  träffarna på `/\bD[0-9]+\b/g`, sorterad efter tal. Utdata:
  `PLAN <U>: <id …>`, `ARKITEKTUR <U>: <id …>`, `BARA I PLAN: <id …>` och
  `BARA I ARKITEKTUR: <id …>`, med `-` för en tom mängd. EXIT=0 när båda
  `BARA`-raderna är `-`, annars 1. `d-id-fore` prövar skriptet mot planen
  i 8e9b565, där rad 1.13 saknade D97. I 1.13 andra varvet gav `d-id`
  EXIT=0, efter att projektledaren hade skrivit in samma D-id på planens
  rad 1.13 som på rad 1.13 i avsnitt 11 (avsnitt 12, "Så fungerar det
  1.13").

  I andra varvet kördes efter commit `kod-oforandrad`, `k8`, `k9`, `k10`,
  `ankare`, `k11`, `k29`, `k29-n1`, `k29-kontroll-prov`, `k8b`, `k9b`,
  `detektor-prov`, `d-id`, `d-id-fore` och `mutationer` med samma
  `HEAD`, och `ankare-fore` i kopian.

  Bara i 1.14 (D101; `chunkfel`, `chunkfel-fore` och den ändrade
  `oforandrade` från andra varvet, D105, D106). `U=1.14`:

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `k18` | `web/` | K18 (avsnitt 12) | utdatan har en rad med `libaom-av1`, en med `libwebp ` och en med ` mjpeg `; EXIT=0 |
  | `k18-muxer` | `web/` | `timeout 60 node -e "require('child_process').spawnSync(require('ffmpeg-static'),['-hide_banner','-muxers'],{stdio:'inherit'})"` | en rad som efter inledande blanktecken börjar med `E avif` (i 1.14 `  E avif            AVIF`, D104); EXIT=0 |
  | `k22` | `web/` | K22 följt av `&& sha256sum public/media/premises/*` | de 27 raderna i avsnitt 8 ("Platshållarna i 1.14") i den ordningen, varje `<byte>` ≤ 153600, och 27 rader från `sha256sum`; EXIT=0 |
  | `k22-utan-kalla` | `.scratch/1.14/neg/web/` | `rm media-src/premises/sauna.svg && timeout 120 npm run media:placeholders; e=$?; git status --porcelain -- public/media; exit $e` | raden `Hittar ingen källa: media-src/premises/sauna.svg.`, ingen rad från `git status`, och EXIT=1 |
  | `media-sha` | `web/` | `sha256sum public/media/premises/*` | samma 27 summor som i `k22`; EXIT=0 |
  | `oforandrade` | roten | `git diff --quiet 36dc8cb1f50994a2fe051e4b56306aad3878e00a <k> -- web/src/components/layout web/src/components/ui web/src/features/errors/NotFoundPage.tsx web/src/features/landing/sections/Hero.tsx web/src/features/landing/sections/HowItWorks.tsx web/src/features/landing/heroMedia.ts web/index.html web/scripts/media/make-hero.mjs web/src/styles web/public/media/hero-drone.webm web/public/media/hero-drone.mp4 web/public/media/hero-poster.jpg` (från andra varvet utan `App.tsx` och `LazySection.tsx`, med `NotFoundPage.tsx`, D105) | EXIT=0 |
  | `chunkfel` | `web/` | `timeout 300 node ../.scratch/1.14/chunkfel.mjs`, efter `k10` (andra varvet, D105) | en rad `FALL <namn> … ok` för vart och ett av fallen nedan; sista raden `FEL: 0`; EXIT=0 |
  | `chunkfel-fore` | `.scratch/1.14/fore/web/` | `timeout 300 node ../../chunkfel.mjs` mot bygget av affaa14 (andra varvet, D105) | raderna `FALL premises …`, `FALL howitworks …` och `FALL 404 …` slutar med `fel`; sista raden `FEL: <n>` med `<n>` ≥ 3; EXIT=1 |
  | `ankare` | `web/` | `timeout 300 node ../.scratch/1.14/ankare.mjs`, efter `k10` | 24 rader `FÖNSTER <w>x<h> FALL <namn> … ok`, en per fönster och fall nedan; sista raden `FEL: 0`; EXIT=0 |
  | `ankare-fore` | `.scratch/1.14/fore/web/` | `timeout 300 node ../../ankare.mjs` mot bygget av 7b2a0a9 (1.14 före D102) | raderna `FÖNSTER 1280x800 FALL ny-flik-lokalerna …` och `FÖNSTER 1280x800 FALL langsam …` slutar med `fel`; sista raden `FEL: <n>` med `<n>` ≥ 2; EXIT=1 |
  | `anvandarnamn` | roten | samma kommando som i "Bara i 1.12" | EXIT=0 |
  | `detektor-prov` | roten | `PROBE=1 timeout 120 node .scratch/1.14/mutate.mjs --regel` | en rad som slutar med `-> SAKNAR ID` och raden `REGEL UTAN ID: 1`; EXIT=0 |
  | `d-id` | roten | `node .scratch/d-id-jamforelse.mjs 1.14` | `BARA I PLAN: -` och `BARA I ARKITEKTUR: -`; EXIT=0 |

  `.scratch/1.14/ankare.mjs` (D102) bygger på `.scratch/1.13/ankare.mjs`
  (start av preview, port 4199, `INFRA`, `taskkill`, `channel: 'chrome'`,
  räknaren `window.__anrop` och `pageerror`), med de här ändringarna:
  - **Fönster:** varje fall körs i tre fönster, i den här ordningen:
    `{ width: 1280, height: 400 }`, `{ width: 1280, height: 800 }` och
    `{ width: 390, height: 700 }`, var och en i en ny `browserContext`.
  - **Väntan:** `page.goto(<adress>, { waitUntil: 'domcontentloaded' })`,
    sedan `<h1>`, h2 `Så fungerar det`, h2 `Lokalerna`,
    `document.fonts.ready` och 500 ms. I `klick` och `avbruten` görs
    handlingen efter `<h1>` och före de övriga väntorna.
  - **Mål:** `<top>` och `<m>` mäts på `#sa-fungerar-det` i `ny-flik`,
    `reduce`, `okant-id`, `utan-ankare` och `klick`, och på `#lokalerna` i
    `ny-flik-lokalerna`, `langsam` och `avbruten`.
  - **Vid ankaret** betyder nu bara `Math.abs(<top> - <m>) <= 1`. Ledet
    `<y>` = `<max>` utgår (LARDOMAR 2026-11-25, P5, 1.13). Alla mål i 1.14
    kan nå överkanten i de tre fönstren; gör ett mål inte det, blir raden
    `fel`, och det lämnas till arkitekten.
  - **Raden:** `FÖNSTER <w>x<h> FALL <namn> ANROP <n> TOP <top> MARGIN <m> SCROLLY <y> MAX <max> SIDFEL <f> ok|fel`.
  - **Långsam sektion:** i `langsam` och `avbruten` fördröjs svaret på
    `**/assets/HowItWorks-*.js` med 1500 ms
    (`page.route(…, async (route) => { await new Promise((r) => setTimeout(r, 1500)); await route.continue(); })`),
    så att `Så fungerar det` laddar efter `Lokalerna`.
  - **Fallen:**
    - `ny-flik`, `reduce`: som i 1.13, med kravet `<n>` = 1, vid ankaret och
      `<f>` = 0;
    - `okant-id`, `utan-ankare`: som i 1.13 (`<n>` = 0, `<y>` = 0,
      `<f>` = 0);
    - `klick`: `/`, klick på `Se hur det fungerar` när h2 `Så fungerar
      det` har hittats; `<n>` = 0, vid ankaret, `<f>` = 0 och
      `page.url()` slutar med `/#sa-fungerar-det`;
    - `ny-flik-lokalerna`: `/#lokalerna`; `<n>` = 1, vid ankaret, `<f>` = 0;
    - `langsam`: `/#lokalerna` med fördröjningen; `<n>` = 1, vid ankaret,
      `<f>` = 0;
    - `avbruten`: `/#lokalerna` med fördröjningen, och direkt efter `<h1>`
      `page.mouse.move(100, 100)` och `page.mouse.wheel(0, 120)`; `ok` när
      `<n>` = 0, `<y>` > 0, inte vid ankaret och `<f>` = 0.
  - Sist `FEL: <antal rader med fel>`, EXIT=0 när det är 0, annars 1.

  `ankare-fore` är det negativa provet: kopian skapas från roten med
  `git worktree add --detach .scratch/1.14/fore 7b2a0a9`, följt av `npm ci`
  och `npm run build` i `.scratch/1.14/fore/web`, och tas bort med
  `git worktree remove .scratch/1.14/fore` när loggen är skriven. Loggen
  har `HEAD: 7b2a0a9…` och är undantagen från kravet på samma `HEAD`.
  Byggarens mätning mot 7b2a0a9 (`ankare-20261125T230726.log` och
  `utredning-ankare-20261125T230950.log`, 2026-11-25) gav `TOP -100` för
  `#lokalerna` vid 1280×800, `-196` vid 1280×400 och `112` vid 390×700.
  Ger `ankare-fore` EXIT=0, mäter skriptet fel, och 1.14 lämnas tillbaka
  till arkitekten. Ger `ankare` `fel`, lämnas det också tillbaka; ingen
  höjd, väntan eller tolerans ändras på egen hand.

  `.scratch/1.14/chunkfel.mjs` (andra varvet, D105) bygger på
  `.scratch/1.14/ankare.mjs` (start av preview, port 4199, `INFRA` och
  EXIT=2 om porten redan svarar, `taskkill`, `channel: 'chrome'`,
  räknaren `window.__anrop` och räknaren `<f>` för `pageerror`). Varje
  fall körs i en ny `browserContext` med `viewport: { width: 1280, height: 800 }`,
  utom där fallet anger något annat. "Avbruten" betyder
  `page.route(<mönster>, (route) => route.abort())`, och "aldrig
  besvarad" `page.route(<mönster>, () => undefined)`. Mönstren är
  `**/assets/Premises-*.js`, `**/assets/HowItWorks-*.js` och
  `**/assets/NotFoundPage-*.js`. Efter `page.goto(<adress>, { waitUntil: 'domcontentloaded' })`
  väntar skriptet på `<h1>` och sedan, högst 10 s, på felrutans text
  (`page.getByText('Den här delen av sidan kunde inte laddas. Kontrollera anslutningen och ladda om sidan.', { exact: true })`)
  eller, i `404`, på h1 `Sidan kunde inte laddas`, och därefter 500 ms.
  Mätvärden: `<h1>` = antalet `h1`, `<b>` = antalet `role=banner`, `<e>` =
  antalet felrutor (texten ovan), `<u>` = antalet element med texten
  `Unexpected Application Error!` eller texten `Failed to fetch`,
  `<busy>` = antalet `[aria-busy="true"]`, och `<n>`, `<top>` och `<m>`
  som i `ankare` för `#lokalerna`. Raden:
  `FALL <namn> H1 <h1> BANNER <b> FELRUTA <e> RAA <u> BUSY <busy> ANROP <n> TOP <top> MARGIN <m> SIDFEL <f> ok|fel`.
  Fallen, i den här ordningen:
  - `premises`: `/`, `Premises` avbruten; `ok` när `<h1>` = 1, `<b>` = 1,
    `<e>` = 1 (i `#lokalerna`), h2 `Så fungerar det` finns, `<u>` = 0,
    `<busy>` = 0 och `<f>` = 0.
  - `howitworks`: `/`, `HowItWorks` avbruten; samma krav, med felrutan i
    `#sa-fungerar-det` och h2 `Lokalerna`.
  - `ankare-ovanfor`: `/#lokalerna` i `{ width: 1280, height: 400 }`,
    `HowItWorks` avbruten; `ok` när `<e>` = 1, `<n>` = 1,
    `Math.abs(<top> - <m>) <= 1`, `<u>` = 0 och `<f>` = 0.
  - `ankare-mal`: `/#lokalerna`, `Premises` avbruten; `ok` när `<e>` = 1,
    `<n>` = 1, `<u>` = 0 och `<f>` = 0 (inget krav på `<top>`: sidan
    under felrutan är för kort för att målet ska nå överkanten).
  - `ladda-om`: `/`, `Premises` avbruten; när felrutan syns
    `page.unroute(<mönster>)`, klick på `getByRole('button', { name: 'Ladda om sidan' })`,
    `page.waitForEvent('load')` och, högst 10 s, h2 `Lokalerna`; `ok`
    när h2 `Lokalerna` finns, `<e>` = 0, `<u>` = 0 och `<f>` = 0.
  - `404`: `/finns-inte`, `NotFoundPage` avbruten; `ok` när h1
    `Sidan kunde inte laddas` finns, `<h1>` = 1, `<b>` = 1, länken
    `Till startsidan` finns (`page.getByRole('link', { name: 'Till startsidan', exact: true })`,
    eftersom logotypens namn `Grannbo, till startsidan` annars också
    träffar, D106), `<u>` = 0, `document.title` är
    `Sidan kunde inte laddas | Grannbo` och `<f>` = 0.
  - `aldrig`: `/#lokalerna`, `Premises` aldrig besvarad. Räkningen gäller
    bara appens observatör och appens lyssnare (D106), eftersom
    Playwrights eget skript (`InjectedScript`) också skapar en
    `MutationObserver` och lägger `pointerdown` och `touchstart` på
    `window` med `{ capture: true, passive: false }`. `addInitScript`
    gör så här:
    - `MutationObserver.prototype.observe` lindas: ett anrop vars
      andra argument har `attributeFilter` som innehåller `'aria-busy'`
      lägger observatören i mängden `appObs` (`<obs>` = storleken).
      `MutationObserver.prototype.disconnect` lindas: ett anrop på en
      observatör i `appObs` räknas en gång per observatör (`<disc>` =
      antalet observatörer i `appObs` som har kopplats bort);
    - `window.addEventListener` lindas: ett anrop med en av typerna
      `wheel`, `touchstart`, `keydown` och `pointerdown` och ett
      tredje argument som är ett objekt med `passive === true` och utan
      `capture === true` (appens form, 7.3) lägger paret
      `<typ>`/lyssnare i mängden `appListeners` (`<add>` = storleken);
    - `window.removeEventListener` lindas: ett anrop vars par
      `<typ>`/lyssnare finns i `appListeners` räknas en gång per par
      (`<rem>` = antalet borttagna par).
    Originalen anropas alltid. Väntan: `<h1>`, h2 `Så fungerar det`,
    sedan 11 000 ms (`SCROLL_WAIT_MS` + 1 s) utan att sidan rörs. Raden
    får tillägget `OBS <obs> DISC <disc> ADD <add> REM <rem>` före
    `SIDFEL`; `ok` när `<n>` = 0, `<obs>` = 1, `<disc>` = 1, `<add>` = 4,
    `<rem>` = 4, `<busy>` = 1 och `<f>` = 0.
  Sist `FEL: <antal rader med fel>`, EXIT=0 när det är 0, annars 1.
  Ett fall som inte når sin väntan inom gränsen ger raden med `fel`,
  inte ett avbrott.

  `chunkfel-fore` är det negativa provet: kopian skapas från roten med
  `git worktree add --detach .scratch/1.14/fore affaa14`, följt av
  `npm ci` och `npm run build` i `.scratch/1.14/fore/web`, och tas bort
  med `git worktree remove .scratch/1.14/fore` när loggen är skriven.
  Loggen har `HEAD: affaa14…` och är undantagen från kravet på samma
  `HEAD`. Granskarens mätning mot affaa14 (2026-11-26) gav
  `Unexpected Application Error!` och 0 `<h1>` för `Premises` och
  `HowItWorks`. Ger `chunkfel-fore` EXIT=0, mäter skriptet fel, och 1.14
  lämnas tillbaka till arkitekten. Ger `chunkfel` `fel`, lämnas det
  också tillbaka; ingen väntan eller tolerans ändras på egen hand.
  Kopian för `ankare-fore` (7b2a0a9) och den för `chunkfel-fore`
  (affaa14) har samma katalog och skapas en i taget.

  `k22-utan-kalla` är det medvetet trasiga provet av skriptet (LARDOMAR,
  "Ett test som startar en process … körs en gång medvetet trasigt"):
  kopian skapas från roten med
  `git worktree add --detach .scratch/1.14/neg <k>`, följt av `npm ci` i
  `.scratch/1.14/neg/web`, och tas bort med
  `git worktree remove --force .scratch/1.14/neg` när loggen är skriven.
  Loggen har `HEAD: <k>` och `ÄNDRADE: 0`, eftersom rubrikraderna skrivs
  innan kommandot tar bort SVG:n. Att `git status` inte ger någon rad
  visar att ingen bild skrevs innan felet.

  Ordningen: `k18`, `k18-muxer` och `k22` körs före commit, eftersom
  `k22` skapar bilderna. De tre är undantagna från kravet på samma `HEAD`
  och `ÄNDRADE: 0`, som `k31` i 1.12. Efter commit körs `kod-oforandrad`,
  `oforandrade`, `k8`, `k9`, `k10`, `ankare`, `k11`, `k29`, `k8b`, `k9b`,
  `media-sha`, `anvandarnamn`, `detektor-prov`, `d-id` och `mutationer`
  med samma `HEAD`, och `k22-utan-kalla` och `ankare-fore` i sina kopior.
  Datorn hålls vaken under `mutationer` (D100). Loggarna efter commit
  kördes mot affaa14 (D103, D104); loggarna mot 7b2a0a9 är ersatta.
  Granskningen underkände affaa14 (D105), så i andra varvet kördes alla
  loggarna efter commit om mot andra varvets kodcommit 4ce258c (`<H>`
  822bdbe), i samma ordning och med `chunkfel` direkt efter `ankare`,
  och `chunkfel-fore` i sin kopia. `k18`, `k18-muxer` och `k22` kördes
  inte om, eftersom andra varvet inte ändrade något under
  `public/media`, `media-src` eller `scripts/media`; `media-sha` visade
  samma summor som `k22`. Loggarna mot affaa14 är ersatta (avsnitt 12,
  "Lokalerna 1.14").

  Bara i 1.15 (D107). `U=1.15`. Skripten `ankare.mjs` och `chunkfel.mjs`
  kopieras från `.scratch/1.14/` till `.scratch/1.15/` och utökas enligt
  nedan; allt annat i dem är oförändrat.

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `oforandrade` | roten | `git diff --quiet 4ce258c721d7921ec17eec0b1404bfd48d7ea9a0 <k> -- web/src/App.tsx web/src/components web/src/features/errors web/src/features/landing/LazySection.tsx web/src/features/landing/sections/Hero.tsx web/src/features/landing/sections/HowItWorks.tsx web/src/features/landing/sections/Premises.tsx web/src/features/landing/heroMedia.ts web/index.html web/scripts web/src/styles web/public web/media-src` | EXIT=0 |
  | `ankare` | `web/` | `timeout 300 node ../.scratch/1.15/ankare.mjs`, efter `k10` | 26 rader `FÖNSTER <w>x<h> FALL <namn> … ok`: de 24 från 1.14 och `ny-flik-for-styrelsen` i två fönster; sista raden `FEL: 0`; EXIT=0 |
  | `chunkfel` | `web/` | `timeout 300 node ../.scratch/1.15/chunkfel.mjs`, efter `k10` | en rad `FALL <namn> … ok` för vart och ett av de sju fallen från 1.14 och fallet `forboard`; sista raden `FEL: 0`; EXIT=0 |
  | `anvandarnamn` | roten | samma kommando som i "Bara i 1.12" | EXIT=0 |
  | `detektor-prov` | roten | `PROBE=1 timeout 120 node .scratch/1.15/mutate.mjs --regel` | provets extra rad är `<i id="for-styrelsen-rubrik" />` i `ForBoard.tsx`; en rad som slutar med `-> SAKNAR ID` och raden `REGEL UTAN ID: 1`; EXIT=0 |
  | `d-id` | roten | `node .scratch/d-id-jamforelse.mjs 1.15` | `BARA I PLAN: -` och `BARA I ARKITEKTUR: -`; EXIT=0 |

  Utökningen av `ankare.mjs`:
  - **Väntan:** efter h2 `Lokalerna` väntar skriptet också på h2
    `För styrelsen`, före `document.fonts.ready`.
  - **Nytt fall** `ny-flik-for-styrelsen`: `/#for-styrelsen`, mål
    `#for-styrelsen`; `ok` när `<n>` = 1, `Math.abs(<top> - <m>) <= 1` och
    `<f>` = 0. Fallet körs bara i fönstren `1280x400` och `390x700`, sist
    i respektive fönster: `För styrelsen` är sista sektionen på sidan
    tills 1.16, och det är inte mätt att sektionen är högre än 800 px vid
    1280 px bredd (två kolumner), så kravet `top` = `scroll-margin-top`
    ställs bara där målet kan nå överkanten med marginal (LARDOMAR
    2026-11-25, P5, 1.13 andra varvet). Ger fallet `fel` i något av de två fönstren, lämnas
    det till arkitekten med raden; ingen höjd eller tolerans ändras.
  - Övriga fall och krav är desamma som i 1.14.

  Utökningen av `chunkfel.mjs`:
  - **Mönster:** `**/assets/ForBoard-*.js`.
  - **Väntan:** som i 1.14.
  - **Nytt fall** `forboard`, sist före `aldrig`: `/`, `ForBoard`
    avbruten; `ok` när `<h1>` = 1, `<b>` = 1, `<e>` = 1 (i
    `#for-styrelsen`), h2 `Så fungerar det` och h2 `Lokalerna` finns,
    `<u>` = 0, `<busy>` = 0 och `<f>` = 0.
  - Övriga fall och krav är desamma som i 1.14, också `aldrig` (D106).

  `ankare-fore` och `chunkfel-fore` körs inte i 1.15. De är negativa
  prov av felen från 1.13 och 1.14 och kördes mot 7b2a0a9 och affaa14,
  och fallen de prövar är oförändrade i skripten. Byggen före 1.15 har
  ingen `För styrelsen`, så de nya fallen skulle bara ge `fel` för att
  sektionen saknas. `k18`, `k22`, `k22-utan-kalla` och `media-sha` körs
  inte, eftersom 1.15 inte ändrar något under `public`, `media-src` eller
  `scripts` (`oforandrade`).

  Ordningen efter commit: `kod-oforandrad`, `oforandrade`, `k8`, `k9`,
  `k10`, `ankare`, `chunkfel`, `k11`, `k29`, `k8b`, `k9b`,
  `anvandarnamn`, `detektor-prov`, `d-id` och `mutationer`, med samma
  `HEAD`. Datorn hålls vaken under `mutationer` med `mut-vaken.sh` och
  `vaken.ps1` (D100, D104), kopierade till `.scratch/1.15/`.

  Bara i 1.16 (D108). `U=1.16`. Skripten `ankare.mjs`, `chunkfel.mjs`,
  `mut-vaken.sh` och `vaken.ps1` kopieras från `.scratch/1.15/` till
  `.scratch/1.16/` och utökas enligt nedan; allt annat i dem är
  oförändrat.

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `oforandrade` | roten | `git diff --quiet 0d35070ba905af367dfa1faf109f033f733c443f <k> -- web/src/App.tsx web/src/components web/src/features/errors web/src/features/landing/LazySection.tsx web/src/features/landing/sections/Hero.tsx web/src/features/landing/sections/HowItWorks.tsx web/src/features/landing/sections/Premises.tsx web/src/features/landing/heroMedia.ts web/index.html web/scripts web/src/styles web/public web/media-src` | EXIT=0 |
  | `ankare` | `web/` | `timeout 300 node ../.scratch/1.16/ankare.mjs`, efter `k10` | 28 rader `FÖNSTER <w>x<h> FALL <namn> … ok`: de 26 från 1.15 och `ny-flik-mobilappen` i två fönster; sista raden `FEL: 0`; EXIT=0 |
  | `chunkfel` | `web/` | `timeout 300 node ../.scratch/1.16/chunkfel.mjs`, efter `k10` | en rad `FALL <namn> … ok` för vart och ett av de åtta fallen från 1.15 och fallet `mobileapp`; sista raden `FEL: 0`; EXIT=0 |
  | `anvandarnamn` | roten | samma kommando som i "Bara i 1.12" | EXIT=0 |
  | `detektor-prov` | roten | `PROBE=1 timeout 120 node .scratch/1.16/mutate.mjs --regel` | provets extra rad är `<i id="mobilappen-rubrik" />` i `MobileApp.tsx`; en rad som slutar med `-> SAKNAR ID` och raden `REGEL UTAN ID: 1`; EXIT=0 |
  | `d-id` | roten | `node .scratch/d-id-jamforelse.mjs 1.16` | `BARA I PLAN: -` och `BARA I ARKITEKTUR: -`; EXIT=0 |

  Utökningen av `ankare.mjs`:
  - **Väntan:** efter h2 `För styrelsen` väntar skriptet också på h2
    `Mobilappen`, före `document.fonts.ready`.
  - **Nytt fall** `ny-flik-mobilappen`: `/#mobilappen`, mål `#mobilappen`;
    `ok` när `<n>` = 1, `Math.abs(<top> - <m>) <= 1` och `<f>` = 0. Fallet
    körs bara i fönstren `1280x400` och `390x700`, sist i respektive
    fönster, av samma skäl som `ny-flik-for-styrelsen` i 1.15:
    `Mobilappen` är sista sektionen på sidan tills 1.17, och det är inte
    mätt att den är högre än 800 px vid 1280 px bredd. Ger fallet `fel` i
    något av de två fönstren, lämnas det till arkitekten med raden.
  - Övriga fall och krav är desamma som i 1.15, också
    `ny-flik-for-styrelsen` i de två fönstren.

  Utökningen av `chunkfel.mjs`:
  - **Mönster:** `**/assets/MobileApp-*.js`.
  - **Nytt fall** `mobileapp`, efter `forboard` och före `aldrig`: `/`,
    `MobileApp` avbruten; `ok` när `<h1>` = 1, `<b>` = 1, `<e>` = 1 (i
    `#mobilappen`), h2 `Så fungerar det`, `Lokalerna` och `För styrelsen`
    finns, `<u>` = 0, `<busy>` = 0 och `<f>` = 0.
  - Övriga fall och krav är desamma som i 1.15.

  `ankare-fore`, `chunkfel-fore`, `k18`, `k22`, `k22-utan-kalla` och
  `media-sha` körs inte, av skälen i "Bara i 1.15".

  Ordningen efter commit: `kod-oforandrad`, `oforandrade`, `k8`, `k9`,
  `k10`, `ankare`, `chunkfel`, `k11`, `k29`, `k8b`, `k9b`,
  `anvandarnamn`, `detektor-prov`, `d-id` och `mutationer`, med samma
  `HEAD`. Datorn hålls vaken under `mutationer` (D100, D104). I 1.16
  belastade ett annat projekt datorn under `mutationer`, och användaren
  valde 2026-11-26 att köra ändå; från 1.17 gäller regeln om belastning
  i "Tidsgränser" (D109). Avvikelserna i 1.15 och 1.16 står i avsnitt
  12, "För styrelsen 1.15" och "Mobilappen 1.16".

  Bara i 1.17 (D110, D111, D113). `U=1.17`. K29-urvalet har `N=3`
  (`Pricing.tsx`, `content.ts`, `LandingPage.tsx`; `setup.ts` mäts inte
  av Vitest, D113; "Täckning, K29" ovan). Skripten
  `ankare.mjs`, `chunkfel.mjs`, `mut-vaken.sh`, `vaken.ps1` och
  `run-logs.sh` kopieras från `.scratch/1.16/` till `.scratch/1.17/` och
  utökas enligt nedan (i `run-logs.sh` byts `U`, `oforandrade`, K29-urvalet,
  `N` och U-numren i kommandona); allt annat i dem är oförändrat.
  `finns.mjs`, `last.mjs`, `instabil.mjs` och `fordroj.mjs` är nya, med
  kontrakten nedan.

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `finns` | roten | `timeout 120 node .scratch/1.17/finns.mjs`, före kodningen | en rad `FINNS … ok` eller `SAKNAS … ok` per post i listan nedan, sista raden `FEL: 0`; EXIT=0 |
  | `oforandrade` | roten | `git diff --quiet 15cfc5be82e5c7825456ad66bdcdbd526ec53b30 <k> -- web/src/App.tsx web/src/components web/src/features/errors web/src/features/landing/LazySection.tsx web/src/features/landing/IllustrationFigure.tsx web/src/features/landing/sections/Hero.tsx web/src/features/landing/sections/HowItWorks.tsx web/src/features/landing/sections/Premises.tsx web/src/features/landing/sections/ForBoard.tsx web/src/features/landing/sections/MobileApp.tsx web/src/features/landing/heroMedia.ts web/index.html web/scripts web/src/styles web/public web/media-src` | EXIT=0 |
  | `ankare` | `web/` | `timeout 300 node ../.scratch/1.17/ankare.mjs`, efter `k10` | 30 rader `FÖNSTER <w>x<h> FALL <namn> … ok`: de 28 från 1.16 och `ny-flik-prisplan` i två fönster; sista raden `FEL: 0`; EXIT=0 |
  | `chunkfel` | `web/` | `timeout 300 node ../.scratch/1.17/chunkfel.mjs`, efter `k10` | en rad `FALL <namn> … ok` för vart och ett av de nio fallen från 1.16 och fallet `pricing`; sista raden `FEL: 0`; EXIT=0 |
  | `instabil` | `web/` | `timeout 3600 node ../.scratch/1.17/instabil.mjs 10`, efter `k11` | raden `BASELINE … ok`, tio rader `KÖRNING <i> … FAILED 0 … ok` (i = 1–10), alltså inget test i hela sviten fallerat i någon av de tio körningarna under last (D111), ingen rad `FALLERAT`, sista raden `FEL: 0`; EXIT=0 |
  | `instabil-fore` | `.scratch/1.17/fore/web/` | `node ../../fordroj.mjs src/features/landing/LandingPage.test.tsx && timeout 300 node node_modules/vitest/vitest.mjs run src/features/landing/LandingPage.test.tsx -t "ger upp efter 10 s om en sektion aldrig laddar"` mot 15cfc5b | raden `FÖRDRÖJNING INSATT: 1`, en rad som innehåller `Unable to find role="heading"`, en rad `Tests` som innehåller `1 failed`; EXIT=1 |
  | `instabil-fordrojd` | `.scratch/1.17/fore/web/` | samma kommando som `instabil-fore`, mot `<k>` | raden `FÖRDRÖJNING INSATT: 1`, en rad `Tests` som innehåller `1 passed` och ingen rad som innehåller `failed`; EXIT=0 |
  | `anvandarnamn` | roten | samma kommando som i "Bara i 1.12" | EXIT=0 |
  | `detektor-prov` | roten | `PROBE=1 timeout 120 node .scratch/1.17/mutate.mjs --regel` | provets extra rad är `<i id="prisplan-rubrik" />` i `Pricing.tsx`; en rad som slutar med `-> SAKNAR ID` och raden `REGEL UTAN ID: 1`; EXIT=0 |
  | `d-id` | roten | `node .scratch/d-id-jamforelse.mjs 1.17` | `BARA I PLAN: -` och `BARA I ARKITEKTUR: -`; EXIT=0 |

  **`finns` (LARDOMAR 2026-11-29, `NotificationExample`).** Det här är
  varje typ, konstant, funktion och klass som specen för 1.17 (7.6,
  "Testerna i 1.17" och denna tabell) säger finns före 1.17, och varje
  namn som specen säger läggs till i 1.17 (väntat 0). `.scratch/1.17/finns.mjs`
  har listan nedan ordagrant som en array av `[fil, sträng, väntat]`.
  För varje post kör skriptet
  `execFileSync('git', ['show', '15cfc5be82e5c7825456ad66bdcdbd526ec53b30:' + fil])`
  från roten (sökvägen byggd från `import.meta.url`) och räknar raderna som
  innehåller strängen som vanlig text, alltså samma tal som
  `git show 15cfc5b:<fil> | grep -cF -- "<sträng>"`. Raden är
  `FINNS <fil> "<sträng>" <n> VÄNTAT <väntat> ok|fel`. Väntat `SAKNAS`
  betyder att `git show` ska ge exitkod ≠ 0 (filen fanns inte), och raden
  är då `SAKNAS <fil> ok|fel`. Sist `FEL: <antal fel>`, EXIT=0 när det är
  0, annars 1. Ger `finns` en rad `fel`, lämnas det till arkitekten innan
  någon kod skrivs. Loggen körs före kodningen och är undantagen från
  kravet på samma `HEAD`, eftersom den bara läser 15cfc5b.

  | Fil | Sträng | Väntat |
  |-----|--------|--------|
  | `web/src/components/ui/index.ts` | `export { Card } from './Card';` | 1 |
  | `web/src/components/ui/index.ts` | `export { Badge } from './Badge';` | 1 |
  | `web/src/components/ui/Card.tsx` | `export type CardElement = 'div' \| 'article' \| 'li';` | 1 |
  | `web/src/components/ui/Card.tsx` | `default: 'rounded-lg border border-neutral-300 bg-white',` | 1 |
  | `web/src/components/ui/Card.tsx` | `md: 'p-5',` | 1 |
  | `web/src/components/ui/Card.tsx` | `padding = 'md',` | 1 |
  | `web/src/components/ui/Badge.tsx` | `const BADGE_BASE = 'inline-block rounded-sm px-2 py-0.5 text-sm font-medium';` | 1 |
  | `web/src/components/ui/Badge.tsx` | `accent: 'bg-accent-100 text-accent-700',` | 1 |
  | `web/src/features/landing/content.ts` | `\| 'prisplan'` | 1 |
  | `web/src/features/landing/content.ts` | `export const MOBILE_APP: MobileAppContent = {` | 1 |
  | `web/src/features/landing/content.ts` | `PricingTier` | 0 |
  | `web/src/features/landing/content.ts` | `PricingContent` | 0 |
  | `web/src/features/landing/content.ts` | `PRICING` | 0 |
  | `web/src/features/landing/LazySection.tsx` | `export function LazySection({` | 1 |
  | `web/src/features/landing/LazySection.tsx` | `minHeightClass: string;` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `const MobileApp = lazy(() =>` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `id="mobilappen"` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `Pricing` | 0 |
  | `web/src/features/landing/LandingPage.tsx` | `prisplan` | 0 |
  | `web/src/features/landing/LandingPage.tsx` | `min-h-[35rem]` | 0 |
  | `web/src/features/landing/LandingPage.test.tsx` | `async function renderFreshPage() {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `async function afterLoading() {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `await screen.findByRole('heading', { level: 2, name: 'Mobilappen' });` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `const pause = () => new Promise((r) => setTimeout(r, 50));` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `it('ger upp efter 10 s om en sektion aldrig laddar', async () => {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `return vi.importActual<typeof import('./sections/Premises')>(` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `Prisplan` | 0 |
  | `web/src/features/landing/content.test.ts` | `it('MOBILE_APP har texterna i 7.5', () => {` | 1 |
  | `web/src/features/landing/content.test.ts` | `PRICING` | 0 |
  | `web/src/features/landing/sections/Pricing.tsx` | - | `SAKNAS` |
  | `web/src/test/setup.ts` | `afterEach(cleanup);` | 1 |
  | `web/src/test/setup.ts` | `configure` | 0 |
  | `web/vite.config.ts` | `setupFiles: ['./src/test/setup.ts'],` | 1 |
  | `web/vite.config.ts` | `testTimeout` | 0 |
  | `web/src/test/setup.test.ts` | - | `SAKNAS` |
  | `web/src/features/landing/LandingPage.test.tsx` | `expect(wrapperOf('lokalerna')).not.toHaveAttribute('aria-busy');` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `expect(wrapperOf('sa-fungerar-det')).not.toHaveAttribute('aria-busy');` | 1 |
  | `web/src/App.test.tsx` | `expect(document.title).toBe('Sidan kunde inte laddas \| Grannbo');` | 1 |
  | `web/src/App.test.tsx` | `import { render, screen } from '@testing-library/react';` | 1 |

  (Posterna för `setup.ts`, `vite.config.ts` och `setup.test.ts`
  tillkom i D111, och de fyra sista i D112; talen för D112 räknades i
  arbetsträdet vid f509cfb, där raderna är orörda sedan 1.14. `finns`
  kördes om med hela listan efter kodningen, vilket var tillåtet eftersom
  loggen bara läser 15cfc5b: `finns-20261129T160816.log` gav 40 rader
  `ok`, `FEL: 0` och EXIT=0, avsnitt 12, "Prisplan 1.17".)

  (`\|` i tabellen är tabellens escape för `|`; strängen har ett `|`.)
  Facit: arkitekten har inget skal och kunde inte köra `git show`.
  Talen ovan räknades 2026-11-29 med sökverktyget (ripgrep, en sökning per
  fil, varje sträng som eget mönster) i arbetsträdets filer, och
  `web/src/features/landing/sections/Pricing*` gav ingen fil. Arbetsträdet
  var rent (`git status` utan ändringar), commitarna efter 15cfc5b
  (2706d6e, 4fcc1f9, a256907) har rubrikerna `docs(lardomar)`,
  `docs(arkitektur)` och `docs(plan)`, och koordinatorn uppgav att
  `web/` i `HEAD` är lika med 15cfc5b. Det är ett antagande som
  `finns` prövar: loggen är beviset mot själva commiten; skiljer sig ett
  tal, gäller loggen, och det lämnas till arkitekten.

  **`ankare.mjs`:**
  - **Väntan:** efter h2 `Mobilappen` väntar skriptet också på h2
    `Prisplan`, före `document.fonts.ready`.
  - **Nytt fall** `ny-flik-prisplan`: `/#prisplan`, mål `#prisplan`; `ok`
    när `<n>` = 1, `Math.abs(<top> - <m>) <= 1` och `<f>` = 0. Fallet
    körs bara i fönstren `1280x400` och `390x700`, sist i respektive
    fönster, eftersom `Prisplan` är sista sektionen på sidan tills 1.18
    och det inte är mätt att den är högre än 800 px vid 1280 px bredd
    (samma skäl som för `ny-flik-for-styrelsen` i 1.15). Ger fallet `fel`
    i något av de två fönstren, lämnas det till arkitekten med raden;
    ingen höjd eller tolerans ändras.
  - Övriga fall och krav är desamma som i 1.16, också
    `ny-flik-for-styrelsen` och `ny-flik-mobilappen` i sina två fönster.

  **`chunkfel.mjs`:**
  - **Mönster:** `**/assets/Pricing-*.js`.
  - **Nytt fall** `pricing`, efter `mobileapp` och före `aldrig`: `/`,
    `Pricing` avbruten; `ok` när `<h1>` = 1, `<b>` = 1, `<e>` = 1 (i
    `#prisplan`), h2 `Så fungerar det`, `Lokalerna`, `För styrelsen` och
    `Mobilappen` finns, `<u>` = 0, `<busy>` = 0 och `<f>` = 0.
  - Övriga fall och krav är desamma som i 1.16.

  **`instabil` (D110, det instabila testet från 1.16).** Kontrakt för
  `.scratch/1.17/instabil.mjs <antal>`, kört från `web/`:
  - Varje körning av sviten är
    `spawnSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', '--reporter=json', '--outputFile=' + <json>], { timeout: 600_000, stdio: 'ignore' })`
    (utdatan står i JSON-filen; `stdio: 'ignore'` hindrar att `spawnSync`
    avbryter vid `maxBuffer`),
    där `<json>` är `../.scratch/1.17/instabil/<tidsstämpel>-<i>.json`
    (`<i>` = `uppvarmning`, `baseline` eller 1–`<antal>`; katalogen skapas
    om den saknas). Körtiden `<s>` mäts med `performance.now()` runt anropet.
    Ur JSON-filen läses `numPassedTests` (`<p>`), `numFailedTests` (`<fl>`)
    och, i `testResults[].assertionResults[]`, posten med `title` lika med
    `ger upp efter 10 s om en sektion aldrig laddar`: `status` (`<st>`) och
    `duration` (`<d>`, avrundad till heltal ms). Saknas filen eller posten
    blir `<st>` `saknas`.
  - **Först** en uppvärmning utan last (`<i>` = `uppvarmning`), så att en
    kall första körning inte blir baslinje:
    `UPPVÄRMNING EXIT=<e> SVIT <s> ms`, utan krav.
  - **Sedan** `BASELINE`, utan last:
    `BASELINE EXIT=<e> PASSED <p> FAILED <fl> GER-UPP <st> <d> ms SVIT <s> ms ok|fel`,
    `ok` när `<e>` = 0, `<fl>` = 0 och `<st>` = `passed`.
  - **Sist** för i = 1–`<antal>`: lasten startas som en egen process,
    `spawn(process.execPath, ['../.scratch/1.17/last.mjs'])`, och skriptet
    väntar tills den har skrivit raden `LAST <t>`; sedan körs sviten som
    ovan, och sist avslutas lasten med `kill()` och väntan på `exit`.
    Raden är
    `KÖRNING <i> LAST <t> EXIT=<e> PASSED <p> FAILED <fl> GER-UPP <st> <d> ms SVIT <s> ms ok|fel`,
    `ok` när `<e>` = 0, `<fl>` = 0, `<st>` = `passed`, `<t>` =
    `os.availableParallelism()` och `<s>` är större än baslinjens `<s>`
    (lasten bet alltså på sviten). För varje test med `status` ≠
    `passed` i en körning skrivs `FALLERAT <i> <fullName>` och första
    raden i `failureMessages`.
  - Efter körningarna `MAX GER-UPP <största d> ms` och
    `FEL: <antal rader med fel>`;
    EXIT=0 när det är 0, annars 1.
  - `.scratch/1.17/last.mjs` startar `os.availableParallelism()`
    `Worker`-trådar (`node:worker_threads`, `eval: true`) som var och en
    räknar i en oändlig loop, skriver `LAST <antal trådar>` på stdout när
    alla har startat och slutar först när processen avslutas. Ingen
    inställning i systemet ändras, och inget annat startas.
  - Skiljer sig JSON-formatet från fälten ovan, lämnas det till arkitekten
    innan något i skriptet ändras. Ger en körning `FALLERAT` för något
    annat test än `ger upp efter 10 s om en sektion aldrig laddar`, är det
    ett nytt instabilt test (LARDOMAR, "Ett test som kan bli rött på
    oförändrad kod är ett fel"), och det lämnas till arkitekten med
    loggen och JSON-filen.

  **`instabil-fore` och `instabil-fordrojd` (det deterministiska provet).**
  `.scratch/1.17/fordroj.mjs <fil>` läser filen (sökväg relativt
  arbetskatalogen) och söker med
  `String.raw`-mönstret `await gate;(\s*)return (premises;|vi\.importActual<typeof import\('\.\/sections\/Premises'\)>\()`
  (flaggan `g`). Ger det inte exakt en träff, skriver skriptet
  `FÖRDRÖJNING: <n> TRÄFFAR` och avslutar med EXIT=2. Annars ersätts
  träffen med `await gate;$1await new Promise((r) => setTimeout(r, 1_500));$1return $2`,
  filen skrivs, och skriptet skriver `ERSÄTTNING: <JSON.stringify(den nya raden)>`
  och `FÖRDRÖJNING INSATT: 1` och avslutar med EXIT=0. Fördröjningen
  läggs alltså efter grinden, där testet i 15cfc5b väntar med
  `findByRole`:s standardgräns 1000 ms och testet från 1.17 med
  testmiljöns `ASYNC_UTIL_TIMEOUT_MS` = 5000 ms (7.6, "Testmiljöns
  tidsgränser", D111; före D111 `LATE_LOAD_TIMEOUT_MS`). Kopian skapas från
  roten med `git worktree add --detach .scratch/1.17/fore 15cfc5b`, följt
  av `npm ci` i `.scratch/1.17/fore/web`; efter `instabil-fore` tas den
  bort med `git worktree remove --force .scratch/1.17/fore`, och samma
  sak görs med `<k>` för `instabil-fordrojd`. Loggarna har `HEAD: 15cfc5b…`
  respektive `HEAD: <k>`, `ÄNDRADE: 0` (rubrikraderna skrivs innan
  `fordroj.mjs` ändrar filen) och är undantagna från kravet på samma
  `HEAD`. Ger `instabil-fore` EXIT=0, fäller provet inte det gamla
  testet, och 1.17 lämnas tillbaka till arkitekten; ger
  `instabil-fordrojd` EXIT≠0, lämnas det också tillbaka.

  `ankare-fore`, `chunkfel-fore`, `k18`, `k22`, `k22-utan-kalla` och
  `media-sha` körs inte, av skälen i "Bara i 1.15".

  Ordningen: `finns` före kodningen. Efter commit `kod-oforandrad`,
  `oforandrade`, `k8`, `k9`, `k10`, `ankare`, `chunkfel`, `k11`,
  `instabil`, `k29`, `k8b`, `k9b`, `anvandarnamn`, `detektor-prov`, `d-id`
  och `mutationer`, med samma `HEAD`, och `instabil-fore` och
  `instabil-fordrojd` i kopian, en i taget. `instabil` belastar datorn med
  avsikt och körs därför inte samtidigt med någon annan logg. Datorn hålls
  vaken under `mutationer` (D100, D104). Belastning från annat under
  `mutationer` hanteras enligt "Tidsgränser" (D109).

  Efter D111 kördes alla loggar efter commit om mot den nya kodcommiten
  f509cfb, i samma ordning, och `instabil-fordrojd` i kopian av den.
  `instabil-fore-20261129T142713.log` mot 15cfc5b var grön och kördes
  inte om. Loggarna mot f0bb40f är ersatta. Efter D112 kördes allt efter
  commit om igen mot 9dd51e5, med `finns` med de nya posterna; `instabil`
  gav då `FAILED 0` i alla tio körningarna, men `k29` föll (D113).
  Loggarna mot f509cfb är ersatta.

  **Efter D113** var `<k>` fortfarande 9dd51e5 (`web/` ändrades inte),
  men arkitektens ändring av urvalet gav en ny `HEAD`, 3f9b94b. Kravet på
  samma `HEAD` gällde oförändrat: alla loggar efter commit i ordningen
  ovan, från `kod-oforandrad` (`git diff --quiet 9dd51e5… 3f9b94b… -- web`,
  EXIT=0) till `mutationer`, kördes om med `<H>` = 3f9b94b, och `k29`
  med `N=3`. Undantagna var, som förut, `finns` (`finns-20261129T160816.log`,
  alla poster, också D112:s fyra) och `instabil-fore` och
  `instabil-fordrojd` (i kopiorna, mot 15cfc5b respektive `<k>` =
  9dd51e5). Loggarna mot 9dd51e5 i arbetsträdet, utom
  `instabil-fordrojd-20261129T162420.log`, är ersatta. Utfallen står i
  avsnitt 12, "Prisplan 1.17".

  **Bevakningsskriptet** `.scratch/1.17/bevaka.sh` ingår inte i beviset
  och inte i specen (D111). Det räknade byggarens egna processer som
  "andra", eftersom de startas med relativa sökvägar, så dess tal säger
  inget om annan last. Beviset står på kraven i "Tidsgränser" (D109),
  som gäller med eller utan annan last, och på `instabil`, som skapar
  lasten själv. Avsnitt 12 citerar inga tal från `bevaka.sh`; pågick
  annat på datorn, skriver byggaren det som iakttagelse, utan antal.

  Bara i 1.18 (D114). `U=1.18`. K29-urvalet har `N=3` (`Faq.tsx`,
  `content.ts`, `LandingPage.tsx`; "Täckning, K29" och urvalet för 1.18
  ovan). Kodkravet gäller med `<k>` = 1.18:s sista kodcommit och
  diffbasen 9dd51e59792564413c024b49e2d169e89b8daa86. Skripten
  `ankare.mjs`, `chunkfel.mjs`, `finns.mjs`, `instabil.mjs`, `last.mjs`,
  `mut-vaken.sh`, `vaken.ps1` och `run-logs.sh` kopieras från
  `.scratch/1.17/` till `.scratch/1.18/` och ändras enligt nedan (i alla
  byts `1.17` mot `1.18` i sökvägarna; i `run-logs.sh` dessutom `U`,
  `oforandrade`, K29-urvalet och `N`); allt annat i dem är oförändrat.
  `faq.mjs` är nytt, med kontraktet nedan. `fordroj.mjs` kopieras inte.

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `finns` | roten | `timeout 120 node .scratch/1.18/finns.mjs`, före kodningen | en rad `FINNS … ok` eller `SAKNAS … ok` per post i listan nedan, sista raden `FEL: 0`; EXIT=0 |
  | `oforandrade` | roten | `git diff --name-only 9dd51e59792564413c024b49e2d169e89b8daa86 <k> -- web` | exakt raderna i blocket nedan, i den ordningen, och inga andra; EXIT=0 |
  | `ankare` | `web/` | `timeout 300 node ../.scratch/1.18/ankare.mjs`, efter `k10` | 33 rader `FÖNSTER <w>x<h> FALL <namn> … ok`: de 30 från 1.17, `ny-flik-prisplan` också i `1280x800`, och `ny-flik-vanliga-fragor` i två fönster; sista raden `FEL: 0`; EXIT=0 |
  | `chunkfel` | `web/` | `timeout 300 node ../.scratch/1.18/chunkfel.mjs`, efter `k10` | en rad `FALL <namn> … ok` för vart och ett av de tio fallen från 1.17 och fallet `faq`; sista raden `FEL: 0`; EXIT=0 |
  | `faq` | `web/` | `timeout 300 node ../.scratch/1.18/faq.mjs`, efter `chunkfel` | en rad `FALL <namn> … ok` för vart och ett av fallen nedan; sista raden `FEL: 0`; EXIT=0 |
  | `faq-prov` | `.scratch/1.18/neg/web/` | `sed -i "s/hidden={!open}/hidden={false}/" src/components/ui/Accordion.tsx && grep -c "hidden={false}" src/components/ui/Accordion.tsx && timeout 600 npm run build && timeout 300 node ../../faq.mjs` mot `<k>` | raden `1` från `grep -c`, raden `FALL stangd …` slutar med `fel`, sista raden före `EXIT=` är `FEL: <n>` med `<n>` ≥ 1; EXIT=1 |
  | `instabil` | `web/` | `timeout 3600 node ../.scratch/1.18/instabil.mjs 10`, efter `k11` | samma krav som i "Bara i 1.17": raden `BASELINE … ok`, tio rader `KÖRNING <i> … FAILED 0 … ok` (i = 1–10), ingen rad `FALLERAT`, sista raden `FEL: 0`; EXIT=0 |
  | `anvandarnamn` | roten | samma kommando som i "Bara i 1.12" | EXIT=0 |
  | `detektor-prov` | roten | `PROBE=1 timeout 120 node .scratch/1.18/mutate.mjs --regel` | provets extra rad är `<i id="vanliga-fragor-rubrik" />` i `Faq.tsx`; en rad som slutar med `-> SAKNAR ID` och raden `REGEL UTAN ID: 1`; EXIT=0 |
  | `d-id` | roten | `node .scratch/d-id-jamforelse.mjs 1.18` | `BARA I PLAN: -` och `BARA I ARKITEKTUR: -`; EXIT=0 |

  `oforandrade` i 1.18 är listan över ändrade filer, inte en lista över
  oförändrade kataloger som i 1.14–1.17: allt under `web/` utom raderna
  nedan ska vara oförändrat (7.7, "Filer som 1.18 inte ändrar"). Väntad
  utdata, ordagrant och i Gits ordning (bytevis):

  ```
  web/src/features/landing/LandingPage.test.tsx
  web/src/features/landing/LandingPage.tsx
  web/src/features/landing/content.test.ts
  web/src/features/landing/content.ts
  web/src/features/landing/sections/Faq.test.tsx
  web/src/features/landing/sections/Faq.tsx
  ```

  Ger `oforandrade` en annan rad, lämnas det till arkitekten.

  **`finns` (LARDOMAR 2026-11-29).** Kontraktet är det i "Bara i 1.17",
  med diffbasen 9dd51e59792564413c024b49e2d169e89b8daa86 i stället för
  15cfc5b i `git show`, och med listan nedan ordagrant som array av
  `[fil, sträng, väntat]`. Listan är varje typ, konstant, funktion,
  prop och klass som specen för 1.18 (7.7, "Testerna i 1.18" och denna
  tabell) säger finns före 1.18, och varje namn som specen säger läggs
  till i 1.18 (väntat 0). Loggen körs före kodningen och är undantagen
  från kravet på samma `HEAD`. Ger en rad `fel`, lämnas det till
  arkitekten innan någon kod skrivs.

  | Fil | Sträng | Väntat |
  |-----|--------|--------|
  | `web/src/components/ui/index.ts` | `export { Accordion } from './Accordion';` | 1 |
  | `web/src/components/ui/index.ts` | `export type { AccordionItem, AccordionProps } from './Accordion';` | 1 |
  | `web/src/components/ui/Accordion.tsx` | `export function Accordion({` | 1 |
  | `web/src/components/ui/Accordion.tsx` | `id: string;` | 1 |
  | `web/src/components/ui/Accordion.tsx` | `title: string;` | 1 |
  | `web/src/components/ui/Accordion.tsx` | `content: React.ReactNode;` | 1 |
  | `web/src/components/ui/Accordion.tsx` | `items: readonly AccordionItem[];` | 1 |
  | `web/src/components/ui/Accordion.tsx` | `headingLevel: 2 \| 3 \| 4;` | 1 |
  | `web/src/components/ui/Accordion.tsx` | `aria-expanded={open}` | 1 |
  | `web/src/components/ui/Accordion.tsx` | `aria-controls={panelId}` | 1 |
  | `web/src/components/ui/Accordion.tsx` | `hidden={!open}` | 1 |
  | `web/src/components/ui/Accordion.tsx` | `const ACCORDION_PANEL = 'pb-5';` | 1 |
  | `web/src/features/landing/content.ts` | `\| 'vanliga-fragor';` | 1 |
  | `web/src/features/landing/content.ts` | `export const PRICING: PricingContent = {` | 1 |
  | `web/src/features/landing/content.ts` | `FaqItem` | 0 |
  | `web/src/features/landing/content.ts` | `FaqContent` | 0 |
  | `web/src/features/landing/content.ts` | `FAQ` | 0 |
  | `web/src/features/landing/LazySection.tsx` | `export function LazySection({` | 1 |
  | `web/src/features/landing/LazySection.tsx` | `minHeightClass: string;` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `const Pricing = lazy(() =>` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `id="prisplan"` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `Faq` | 0 |
  | `web/src/features/landing/LandingPage.tsx` | `vanliga-fragor` | 0 |
  | `web/src/features/landing/LandingPage.tsx` | `min-h-[55rem]` | 0 |
  | `web/src/features/landing/LandingPage.test.tsx` | `async function renderFreshPage() {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `async function afterLoading() {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `await screen.findByRole('heading', { level: 2, name: 'Prisplan' });` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `it('Prisplan ligger efter Mobilappen i main', async () => {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `// h2 Mobilappen och h2 Prisplan har hittats (från 1.15, D107; Mobilappen` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `// från 1.16, D108; Prisplan från 1.17, D110).` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `Vanliga frågor` | 0 |
  | `web/src/features/landing/content.test.ts` | `it('PRICING har texterna i 7.6', () => {` | 1 |
  | `web/src/features/landing/content.test.ts` | `FAQ` | 0 |
  | `web/src/features/landing/sections/Faq.tsx` | - | `SAKNAS` |
  | `web/src/features/landing/sections/Faq.test.tsx` | - | `SAKNAS` |
  | `web/src/test/setup.ts` | `const ASYNC_UTIL_TIMEOUT_MS = 5_000;` | 1 |
  | `web/vite.config.ts` | `const TEST_TIMEOUT_MS = 20_000;` | 1 |

  (`\|` i tabellen är tabellens escape för `|`; strängen har ett `|`.)
  Facit: arkitekten har inget skal och kunde inte köra `git show`.
  Talen ovan räknades 2026-11-29 med sökverktyget (ripgrep, en sökning
  per fil och sträng) i arbetsträdets filer, och
  `web/src/features/landing/sections/Faq*` gav ingen fil; sökningen
  `vanliga-fragor|FaqItem|FaqContent|\bFAQ\b|\bFaq\b|min-h-\[55rem\]|Vanliga frågor`
  i hela `web/` utom `node_modules` gav bara
  `web/src/features/landing/content.ts:15:  | 'vanliga-fragor';`.
  Commitarna efter 9dd51e5 (57e41d6, 3f9b94b, 2cf812d, c551282) har
  rubrikerna `docs(arkitektur)` och `docs(plan)`, och arbetsträdet var
  rent. Att `web/` i arbetsträdet är lika med 9dd51e5 är ett antagande
  som `finns` prövar: loggen är beviset mot själva commiten; skiljer sig
  ett tal, gäller loggen, och det lämnas till arkitekten.

  **`ankare.mjs`:**
  - **Väntan:** efter h2 `Prisplan` väntar skriptet också på h2
    `Vanliga frågor`, före `document.fonts.ready`.
  - **`ny-flik-prisplan` körs nu i alla tre fönstren** (D114), sist i
    `1280x800` och näst sist i `1280x400` och `390x700`; kravet är
    oförändrat (`<n>` = 1, `Math.abs(<top> - <m>) <= 1`, `<f>` = 0).
    Skälet är uträknat ur den gällande loggen från 1.17, inte uppmätt
    med Vanliga frågor: `ankare-20261129T163145.log` gav vid `1280x400`
    `MAX 3207` (alltså `scrollHeight` 3607) och för `ny-flik-prisplan`
    `SCROLLY 3053` och `TOP 16.21875`, så `#prisplan` börjar 3069,2 px
    ned och Prisplan är 537,8 px hög vid 1280 px bredd. För att målet
    ska nå överkanten vid `1280x800` måste innehållet från målets
    överkant vara minst 800 - 16 = 784 px, alltså måste Vanliga frågor
    vara minst 246,2 px hög. Bara sektionens `md:py-24` (192 px) och
    knapparnas `py-5` (9 × 40 = 360 px) ger 552 px, utan text och
    rubrik. Ger fallet `fel` i `1280x800`, lämnas det till arkitekten
    med raden; ingen höjd eller tolerans ändras.
  - **Nytt fall** `ny-flik-vanliga-fragor`: `/#vanliga-fragor`, mål
    `#vanliga-fragor`; `ok` när `<n>` = 1, `Math.abs(<top> - <m>) <= 1`
    och `<f>` = 0. Fallet körs bara i fönstren `1280x400` och `390x700`,
    sist i respektive fönster, eftersom `Vanliga frågor` är sista
    sektionen på sidan tills 1.19 och det inte är mätt att den är högre
    än 784 px vid 1280 px bredd (samma skäl som för
    `ny-flik-for-styrelsen` i 1.15). Ger fallet `fel` i något av de två
    fönstren, lämnas det till arkitekten med raden.
  - Övriga fall och krav är desamma som i 1.17, också
    `ny-flik-for-styrelsen` och `ny-flik-mobilappen` i sina två fönster
    (de ändras inte i 1.18, D114).

  **`chunkfel.mjs`:**
  - **Mönster:** `**/assets/Faq-*.js`.
  - **Nytt fall** `faq`, efter `pricing` och före `aldrig`: `/`, `Faq`
    avbruten; `ok` när `<h1>` = 1, `<b>` = 1, `<e>` = 1 (i
    `#vanliga-fragor`), h2 `Så fungerar det`, `Lokalerna`, `För
    styrelsen`, `Mobilappen` och `Prisplan` finns, `<u>` = 0, `<busy>` =
    0 och `<f>` = 0.
  - Övriga fall och krav är desamma som i 1.17.

  **`faq.mjs` (D114, Accordion i Chrome).** Bygger på
  `.scratch/1.18/chunkfel.mjs` (start av preview, port 4199, `INFRA` och
  EXIT=2 om porten redan svarar, högst 60 s väntan, `taskkill /T /F`,
  `channel: 'chrome'` och räknaren `<f>` för `pageerror`). Varje fall
  körs i en ny `browserContext` med `viewport: { width: 1280, height: 800 }`.
  Efter `page.goto('/#vanliga-fragor', { waitUntil: 'domcontentloaded' })`
  väntar skriptet på `<h1>`, på h2 `Vanliga frågor`, på
  `document.fonts.ready` och sedan 500 ms; därefter görs fallets
  handling, och efter varje `click()` och `keyboard.press(…)` väntar
  skriptet 300 ms. Knapparna hämtas med
  `page.getByRole('button', { name: <frågan>, exact: true })`.
  Mätvärdena läses med `page.evaluate` i regionen
  `section[aria-labelledby="vanliga-fragor-rubrik"]`:
  - `<e>`: ett tecken per `button` i regionen, i DOM-ordning: `1` när
    `aria-expanded` är `"true"`, `0` när det är `"false"`, annars `?`.
    Är antalet knappar inte 9, är `<e>` `ANTAL-<antal>`.
  - `<s>`: ett tecken per knapp: `1` när panelen
    (`document.getElementById(<aria-controls>)`) ger `checkVisibility()`
    `true`, `0` när den ger `false`, `?` när panelen saknas.
  - `<fokus>`: `BODY` när `document.activeElement` är `null` eller
    `document.body`, annars
    `JSON.stringify(document.activeElement.textContent ?? '')` (D114,
    ändrat efter 1.18:s körning; i 1.18 lästes `textContent` också för
    `<body>`, och raden fick då hela sidans text).
  - `<l>`: summan av `panel.querySelectorAll('a, button').length` för
    alla paneler.
  - `<svar>`: `ja` när varje panel med `1` i `<s>` har `textContent`
    lika med svaret på samma plats i tabellen i 7.7 (skriptet har de
    nio svaren som literaler, ordagrant ur tabellen), `nej` annars, och
    `-` när ingen panel syns.
  Raden: `FALL <namn> EXPANDED <e> SYNLIGA <s> FOKUS <fokus> LANKAR <l> SVAR <svar> SIDFEL <f> ok|fel`.
  Fallen, i den här ordningen:
  - `stangd`: ingen handling; `ok` när `<e>` = `000000000`, `<s>` =
    `000000000`, `<l>` = 0 och `<f>` = 0.
  - `klick`: `click()` på `Hur loggar jag in?`; `ok` när `<e>` =
    `010000000`, `<s>` = `010000000`, `<l>` = 0, `<svar>` = `ja` och
    `<f>` = 0.
  - `klick-igen`: två `click()` på `Hur loggar jag in?`; `ok` när `<e>` =
    `000000000`, `<s>` = `000000000` och `<f>` = 0.
  - `enter`: `focus()` på `Vad är Grannbo?` och
    `page.keyboard.press('Enter')`; `ok` när `<e>` = `100000000`, `<s>` =
    `100000000`, `<fokus>` = `"Vad är Grannbo?"`, `<svar>` = `ja` och
    `<f>` = 0.
  - `mellanslag`: `focus()` på `Vad är Grannbo?` och
    `page.keyboard.press('Space')`; samma krav som `enter`.
  - `tab`: `focus()` på `Vad är Grannbo?` och
    `page.keyboard.press('Tab')`; `ok` när `<e>` = `000000000`, `<s>` =
    `000000000`, `<fokus>` = `"Hur loggar jag in?"` och `<f>` = 0.
  - `flera`: `click()` på `Vad är Grannbo?` och sedan på
    `Finns det en app?`; `ok` när `<e>` = `100000001`, `<s>` =
    `100000001`, `<svar>` = `ja` och `<f>` = 0.
  Sist `FEL: <antal rader med fel>`, EXIT=0 när det är 0, annars 1. Ett
  fall som inte når sin väntan inom 10 s ger raden med `fel`, inte ett
  avbrott.

  `faq-prov` är det medvetet trasiga provet av `faq.mjs` (LARDOMAR, "Ett
  test som startar en process … körs en gång medvetet trasigt"): med
  `hidden={false}` syns alla paneler, och `stangd` ska ge `fel`. Kopian
  skapas från roten med `git worktree add --detach .scratch/1.18/neg <k>`,
  följt av `npm ci` i `.scratch/1.18/neg/web`, och tas bort med
  `git worktree remove --force .scratch/1.18/neg` när loggen är skriven.
  Loggen har `HEAD: <k>` och `ÄNDRADE: 0` (rubrikraderna skrivs innan
  `sed` ändrar filen) och är undantagen från kravet på samma `HEAD`. Ger
  `faq-prov` EXIT=0, mäter skriptet fel, och 1.18 lämnas tillbaka till
  arkitekten. Ger `faq` `fel`, lämnas det också tillbaka.

  **`instabil.mjs` och `last.mjs`** är 1.17:s med `1.17` utbytt mot
  `1.18` i sökvägarna (`../.scratch/1.18/instabil/…` och
  `../.scratch/1.18/last.mjs`); testet som raden `GER-UPP` läser är
  fortfarande `ger upp efter 10 s om en sektion aldrig laddar`. Ger en
  körning `FALLERAT` för något test, lämnas det till arkitekten med
  loggen och JSON-filen. `instabil-fore` och `instabil-fordrojd` körs
  inte i 1.18; de prövade rättningen i 1.17 mot 15cfc5b.

  `ankare-fore`, `chunkfel-fore`, `k18`, `k22`, `k22-utan-kalla` och
  `media-sha` körs inte, av skälen i "Bara i 1.15".

  Ordningen: `finns` före kodningen. Efter commit `kod-oforandrad`,
  `oforandrade`, `k8`, `k9`, `k10`, `ankare`, `chunkfel`, `faq`, `k11`,
  `instabil`, `k29`, `k8b`, `k9b`, `anvandarnamn`, `detektor-prov`,
  `d-id` och `mutationer`, med samma `HEAD` (D113: också när bara
  `docs/` har ändrats körs alla om), och `faq-prov` i kopian.
  `instabil` körs inte samtidigt med någon annan logg. Datorn hålls
  vaken under `mutationer` (D100, D104). Belastning från annat under
  `mutationer` hanteras enligt "Tidsgränser" (D109).

  Bara i 1.18b (D115). `U=1.18b`. K29-urvalet har `N=2` (`content.ts`,
  `LandingPage.tsx`; urvalet för 1.18b ovan). Kodkravet gäller med `<k>`
  = 1.18b:s sista kodcommit och diffbasen
  1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf. Skripten `ankare.mjs`,
  `chunkfel.mjs`, `faq.mjs`, `finns.mjs`, `instabil.mjs`, `last.mjs`,
  `mut-vaken.sh`, `vaken.ps1` och `run-logs.sh` kopieras från
  `.scratch/1.18/` till `.scratch/1.18b/` och ändras enligt nedan (i alla
  byts `1.18` mot `1.18b` i sökvägarna; i `run-logs.sh` dessutom `U`, de
  nya loggarna, K29-urvalet och `N`); allt annat i dem är oförändrat.
  Frågan om `kostnad` besvarade användaren 2026-11-30 med (a) (F13,
  avsnitt 13); specen nedan är skriven för (a) och gäller oförändrad.
  De nya loggarna i `run-logs.sh` är `oforandrade-rot`, `mobile-borta`,
  `borta`, `borta-test` och `css-borta`, med kommandona i tabellen;
  `oforandrade`, `finns`, `ankare`, `chunkfel`, `faq`, `faq-prov`,
  `instabil`, `detektor-prov` och `d-id` får kommandona i tabellen i
  stället för 1.18:s.

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `finns` | roten | `timeout 120 node .scratch/1.18b/finns.mjs`, före kodningen | en rad `FINNS … ok` per post i listan nedan, sista raden `FEL: 0`; EXIT=0 |
  | `oforandrade` | roten | `git diff --name-only 1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf <k> -- web` | exakt raderna i det första blocket nedan, i den ordningen, och inga andra; EXIT=0 |
  | `oforandrade-rot` | roten | `git diff --name-only 1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf <k> \| grep -vE "^(docs/\|web/\|LARDOMAR\.md$)"` | exakt raden `mobile/README.md`; EXIT=0 |
  | `mobile-borta` | roten | `test ! -e mobile && git ls-files -- mobile \| wc -l` | raden `0`; EXIT=0 |
  | `borta` | roten | `grep -rnIE "MobileApp\|MOBILE_APP\|NotificationExample\|Pricing\|PRICING\|[Mm]obilapp\|[Pp]risplan\|\b[Aa]ppen\b\| app\b\|push-notis\|kr/mån\|Fastighetsägare\|rounded-xl\|radius-xl" web/src web/tests web/index.html web/public web/scripts web/media-src README.md .github 2>&1 \| grep -v "^web/src/features/landing/content.test.ts:"` | ingen rad; EXIT=1 |
  | `borta-test` | roten | `grep -nE "<samma mönster som i borta>" web/src/features/landing/content.test.ts` | exakt raderna i det andra blocket nedan (med radnummer före), i den ordningen; EXIT=0 |
  | `css-borta` | `web/` | `grep -cE "rounded-xl\|radius-xl" dist/assets/*.css`, efter `k10` | raden `0`; EXIT=1 |
  | `ankare` | `web/` | `timeout 300 node ../.scratch/1.18b/ankare.mjs`, efter `k10` | 32 rader `FÖNSTER <w>x<h> FALL <namn> … ok`, en per fönster och fall nedan; sista raden `FEL: 0`; EXIT=0 |
  | `chunkfel` | `web/` | `timeout 300 node ../.scratch/1.18b/chunkfel.mjs`, efter `k10` | en rad `FALL <namn> … ok` för vart och ett av fallen nedan; sista raden `FEL: 0`; EXIT=0 |
  | `faq` | `web/` | `timeout 300 node ../.scratch/1.18b/faq.mjs`, efter `chunkfel` | en rad `FALL <namn> … ok` för vart och ett av fallen i 7.12, "`faq.mjs` i 1.18b"; sista raden `FEL: 0`; EXIT=0 |
  | `faq-prov` | `.scratch/1.18b/neg/web/` | samma kommando som i "Bara i 1.18", med `../../faq.mjs`, mot `<k>` | raden `1` från `grep -c`, raden `FALL stangd …` slutar med `fel`, sista raden före `EXIT=` är `FEL: <n>` med `<n>` ≥ 1; EXIT=1 |
  | `instabil` | `web/` | `timeout 3600 node ../.scratch/1.18b/instabil.mjs 10`, efter `k11` | kontraktet och det godkända utfallet i "`instabil.mjs` i 1.18b" nedan (D116); EXIT=0 |
  | `anvandarnamn` | roten | samma kommando som i "Bara i 1.12" | EXIT=0 |
  | `detektor-prov` | roten | `PROBE=1 timeout 120 node .scratch/1.18b/mutate.mjs --regel` | provets extra rad är `<i id="for-styrelsen" />` direkt efter `<Hero />` i `LandingPage.tsx`; en rad som slutar med `-> SAKNAR ID` och raden `REGEL UTAN ID: 1`; EXIT=0 |
  | `d-id` | roten | `node .scratch/d-id-jamforelse.mjs 1.18b` | `BARA I PLAN: -` och `BARA I ARKITEKTUR: -`; EXIT=0 |

  (`\|` i tabellen är tabellens escape för `|`; kommandona har `|`.)
  `oforandrade`, väntad utdata ordagrant och i Gits ordning (bytevis):

  ```
  web/src/features/landing/LandingPage.test.tsx
  web/src/features/landing/LandingPage.tsx
  web/src/features/landing/content.test.ts
  web/src/features/landing/content.ts
  web/src/features/landing/sections/Faq.test.tsx
  web/src/features/landing/sections/MobileApp.test.tsx
  web/src/features/landing/sections/MobileApp.tsx
  web/src/features/landing/sections/Pricing.test.tsx
  web/src/features/landing/sections/Pricing.tsx
  web/src/styles/tokens.css
  ```

  `borta-test`, väntade rader efter `<radnummer>:`, ordagrant utom
  inledande blanktecken, i den ordningen:

  ```
  // @ts-expect-error Mobilappen togs bort (A18, 1.18b).
  const app: SectionId = 'mobilappen';
  // @ts-expect-error Prisplanen togs bort (A19, 1.18b).
  const pricing: SectionId = 'prisplan';
  expect([...ids, app, pricing]).toEqual([
  'mobilappen',
  'prisplan',
  ```

  Radnumren jämförs inte med något värde. Kravet på dem: de är
  strängt stigande, de fem första är fem rader i följd (`<r>` till
  `<r>+4`), och de två sista är `<r>+9` och `<r>+10`. Det är
  testet `SectionId har bara sektionerna som finns` i 7.12 ordagrant:
  efter `expect(…).toEqual([` kommer de fyra kvarvarande id:na, var på
  sin rad. Raden `expect([...ids, app, pricing]).toEqual([` träffas av
  ` app\b` (variabeln `app`) och hör till testet; mönstret och testet
  ändras inte (byggarens körning 2026-11-30 gav raderna 209–213, 218
  och 219).

  `oforandrade-rot` filtrerar bort `docs/`, `web/` och `LARDOMAR.md`, som
  andra commitar mellan 1f2af1b och `<k>` kan ha ändrat. `borta` är
  sökningen som planen kräver. De enda tillåtna träffarna är de i testet
  `SectionId har bara sektionerna som finns` i `content.test.ts`, som
  måste nämna de borttagna id:na; därför filtreras den filen bort i
  `borta` och prövas för sig i `borta-test`. `2>&1` gör att ett fel från
  den första `grep` (till exempel en sökväg som saknas) blir en rad och
  underkänner loggen; bara EXIT=1 utan rader är godkänt. `-I` hoppar över binärfiler (bilderna i
  `web/public`). `\b` runt `[Aa]ppen` gör att ordet måste stå för sig:
  utan det träffar mönstret "knappen" i filer som 1.18b inte ändrar
  (sökningen `[Aa]ppen` i `web/src` gav 2026-11-30, utöver filerna som
  1.18b ändrar eller tar bort, träffar i `LoginButton.test.tsx`,
  `Accordion.test.tsx`, `Toast.test.tsx` och `Hero.test.tsx`, alla i
  ordet "knappen"); `\b` före och efter ett ord i `grep -E` är GNU
  grep-syntax, som Git Bash har. Ett "Appen" eller "appen" som ord
  fångas fortfarande. Det sökningen inte fångar: stavningar som "mobil-app",
  "prisplanen" skriven med versal mitt i ett ord, och text i bilder;
  granskaren läser startsidan i Chrome. Sökningen gäller inte `docs/`,
  där historiken står kvar märkt som ersatt (D115).

  **`finns`.** Kontraktet i "Bara i 1.17", med diffbasen
  1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf i `git show` och listan nedan
  ordagrant. Loggen körs före kodningen och är undantagen från kravet på
  samma `HEAD`. Ger en rad `fel`, lämnas det till arkitekten innan någon
  kod skrivs.

  | Fil | Sträng | Väntat |
  |-----|--------|--------|
  | `web/src/features/landing/sections/MobileApp.tsx` | `export function MobileApp(): JSX.Element {` | 1 |
  | `web/src/features/landing/sections/MobileApp.test.tsx` | `describe('MobileApp', () => {` | 1 |
  | `web/src/features/landing/sections/Pricing.tsx` | `export function Pricing(): JSX.Element {` | 1 |
  | `web/src/features/landing/sections/Pricing.test.tsx` | `describe('Pricing', () => {` | 1 |
  | `web/src/features/landing/sections/MobileApp.tsx` | `import { IllustrationFigure } from '../IllustrationFigure';` | 1 |
  | `web/src/features/landing/sections/ForBoard.tsx` | `import { IllustrationFigure } from '../IllustrationFigure';` | 1 |
  | `web/src/features/landing/content.ts` | `\| 'mobilappen'` | 1 |
  | `web/src/features/landing/content.ts` | `\| 'prisplan'` | 1 |
  | `web/src/features/landing/content.ts` | `export interface NotificationExample {` | 1 |
  | `web/src/features/landing/content.ts` | `export interface MobileAppContent {` | 1 |
  | `web/src/features/landing/content.ts` | `export const MOBILE_APP: MobileAppContent = {` | 1 |
  | `web/src/features/landing/content.ts` | `export interface PricingTier {` | 1 |
  | `web/src/features/landing/content.ts` | `export interface PricingContent {` | 1 |
  | `web/src/features/landing/content.ts` | `export const PRICING: PricingContent = {` | 1 |
  | `web/src/features/landing/content.ts` | `export interface FaqItem {` | 1 |
  | `web/src/features/landing/content.ts` | `id: 'kostnad',` | 1 |
  | `web/src/features/landing/content.ts` | `id: 'appen',` | 1 |
  | `web/src/features/landing/content.ts` | `'Grannbo är ett portfolioprojekt. Prisplanen på sidan är ett exempel för en fiktiv produkt, och det går inte att betala för något.',` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `const MobileApp = lazy(() =>` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `const Pricing = lazy(() =>` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `id="mobilappen"` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `id="prisplan"` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `id="for-styrelsen"` | 1 |
  | `web/src/features/landing/LandingPage.tsx` | `id="vanliga-fragor"` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `it('Mobilappen laddas via LazySection', async () => {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `it('reservytan för Mobilappen har min-h-[45rem]', async () => {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `it('Mobilappen ligger efter För styrelsen i main', async () => {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `it('Prisplan laddas via LazySection', async () => {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `it('reservytan för Prisplan har min-h-[35rem]', async () => {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `it('Prisplan ligger efter Mobilappen i main', async () => {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `it('Vanliga frågor ligger efter Prisplan i main', async () => {` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `await screen.findByRole('heading', { level: 2, name: 'Mobilappen' });` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `await screen.findByRole('heading', { level: 2, name: 'Prisplan' });` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `// h2 Mobilappen, h2 Prisplan och h2 Vanliga frågor har hittats (från 1.15,` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `// D107; Mobilappen från 1.16, D108; Prisplan från 1.17, D110; Vanliga` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `// frågor från 1.18, D114).` | 1 |
  | `web/src/features/landing/LandingPage.test.tsx` | `main har bara sektionerna som finns` | 0 |
  | `web/src/features/landing/content.test.ts` | `it('MOBILE_APP har texterna i 7.5', () => {` | 1 |
  | `web/src/features/landing/content.test.ts` | `it('PRICING har texterna i 7.6', () => {` | 1 |
  | `web/src/features/landing/content.test.ts` | `MOBILE_APP,` | 1 |
  | `web/src/features/landing/content.test.ts` | `PRICING,` | 1 |
  | `web/src/features/landing/content.test.ts` | `SectionId` | 0 |
  | `web/src/features/landing/sections/Faq.test.tsx` | `'Finns det en app?',` | 1 |
  | `web/src/features/landing/sections/Faq.test.tsx` | `expect(questionButtons()).toHaveLength(9);` | 1 |
  | `web/src/features/landing/LazySection.test.tsx` | `mobilappen` | 0 |
  | `web/src/features/landing/LazySection.test.tsx` | `prisplan` | 0 |
  | `web/src/components/ui/Badge.tsx` | `accent: 'bg-accent-100 text-accent-700',` | 1 |
  | `web/src/styles/tokens.css` | `--radius-xl: 1.5rem;` | 1 |
  | `mobile/README.md` | `# Grannbo mobil` | 1 |

  (`\|` i tabellen är tabellens escape för `|`.) Facit: arkitekten har
  inget skal; talen räknades 2026-11-29 med sökverktyget i arbetsträdet,
  där `web/` och `mobile/` var lika med 1f2af1b enligt koordinatorns
  uppgift. `finns` är beviset mot själva commiten.

  **`ankare.mjs`** (kopia av 1.18:s):
  - **Väntan:** h2 `Så fungerar det`, `Lokalerna`, `För styrelsen` och
    `Vanliga frågor`, sedan `document.fonts.ready`; väntan på
    `Mobilappen` och `Prisplan` tas bort.
  - **Fallen `ny-flik-mobilappen` och `ny-flik-prisplan` tas bort.**
  - **`ny-flik-for-styrelsen` och `ny-flik-vanliga-fragor` körs i alla
    tre fönstren**, i den ordningen efter de åtta fallen från 1.14
    (`ny-flik` … `avbruten`). Kraven är oförändrade (`<n>` = 1,
    `Math.abs(<top> - <m>) <= 1`, `<f>` = 0). Uträknat ur
    `ankare-20261129T174723.log` (1.18), inte uppmätt i 1.18b:
    `#for-styrelsen` börjar 1868,2 px ned och `#mobilappen` 2473,2 px
    ned vid 1280×400, så För styrelsen är 605,0 px hög vid 1280 px
    bredd, och Vanliga frågor var 893,8 px hög med nio frågor
    (`scrollHeight` 4501 minus 3607,2). Med åtta frågor blir Vanliga
    frågor ungefär 893,8 - 69 = 824,8 px (en fråga är knappens `py-5`,
    40 px, en rad `text-xl`, 28 px, och avdelaren, 1 px). Vid 1280×800
    behövs minst 800 - 16 = 784 px från målets överkant: för
    `#for-styrelsen` 605,0 + 824,8 px, och för `#vanliga-fragor` 824,8
    px, alltså 40,8 px marginal. Vid 390×700 var Vanliga frågor 882 px
    (`scrollHeight` 7087 minus 6205), och minus en fråga (högst två
    rader, 97 px) återstår mer än 684 px. Ger ett fall `fel`, lämnas det
    till arkitekten med raden; ingen höjd eller tolerans ändras.
  - **Nya fall `gammalt-mobilappen` och `gammalt-prisplan`**, bara i
    `1280x800`, sist: `/#mobilappen` respektive `/#prisplan`; `ok` när
    `<n>` = 0, `<y>` = 0 och `<f>` = 0, som `okant-id`. De visar att ett
    gammalt bokmärke öppnar sidan högst upp utan fel.
  - Raderna blir 10 vid `1280x400`, 12 vid `1280x800` och 10 vid
    `390x700`.

  **`chunkfel.mjs`** (kopia av 1.18:s):
  - **Fallen `mobileapp` och `pricing` och mönstren
    `**/assets/MobileApp-*.js` och `**/assets/Pricing-*.js` tas bort.**
  - **Fallet `faq`:** `ok` när `<h1>` = 1, `<b>` = 1, `<e>` = 1 (i
    `#vanliga-fragor`), h2 `Så fungerar det`, `Lokalerna` och `För
    styrelsen` finns, `<u>` = 0, `<busy>` = 0 och `<f>` = 0.
  - Fallen blir `premises`, `howitworks`, `ankare-ovanfor`, `ankare-mal`,
    `ladda-om`, `404`, `forboard`, `faq` och `aldrig`, med kraven från 1.18.

  **`faq.mjs`:** enligt 7.12, "`faq.mjs` i 1.18b", med `<fokus>` = `BODY`
  när inget har fokus. `faq-prov` som i 1.18, i kopian
  `.scratch/1.18b/neg` av `<k>`.

  **`instabil.mjs` i 1.18b (D116).** Kontraktet i "Bara i 1.17" gäller,
  med dessa ändringar och inga andra:
  - **stderr sparas per körning.** I `spawnSync` blir `stdio`
    `['ignore', 'ignore', <fd>]`, där
    `<fd> = fs.openSync(<err>, 'w')` och `<err>` är `<json>` med
    `.json` utbytt mot `.stderr.txt` (alltså
    `../.scratch/1.18b/instabil/<tidsstämpel>-<i>.stderr.txt`). `<fd>`
    stängs med `fs.closeSync` direkt efter `spawnSync`, också när
    anropet kastar (`try`/`finally`). stdout förblir `'ignore'`; utdatan
    står i JSON-filen.
  - **Antalet testfiler läses.** `<filer>` = `testResults.length` i
    JSON-filen (0 om filen saknas). Varje rad (`BASELINE` och
    `KÖRNING <i>`) får `FILER <filer>` direkt efter `FAILED <fl>`:
    `BASELINE EXIT=<e> PASSED <p> FAILED <fl> FILER <filer> GER-UPP <st> <d> ms SVIT <s> ms ok|fel`
    och
    `KÖRNING <i> LAST <t> EXIT=<e> PASSED <p> FAILED <fl> FILER <filer> GER-UPP <st> <d> ms SVIT <s> ms ok|fel`.
  - **Kraven skärps.** `BASELINE` är `ok` när de gamla kraven gäller och
    dessutom `<filer>` = 45 och `<p>` = 592 (talen från byggarens
    baslinje 2026-11-30 i `instabil-20261130T220134.log` och från
    koordinatorns räkning av testfilerna i 1.18b). `KÖRNING <i>` är `ok`
    när de gamla kraven gäller och dessutom `<filer>` = 45 och `<p>` = 592.
  - **Vid `fel` skrivs orsaken.** Efter varje rad som slutar med `fel`
    skriver skriptet `SAKNADE FILER <i>: <namn …>`, där `<namn …>` är
    de testfiler (`testResults[].name`, relativt `web/`, sorterade,
    åtskilda av mellanslag) som finns i baslinjens JSON men inte i
    körningens (`-` när inga saknas; för `BASELINE` skrivs raden inte),
    och sedan `STDERR <i> BÖRJAR`, de sista 40 raderna i `<err>`
    oförändrade (alla om filen har färre) och `STDERR <i> SLUTAR`.
    Sökvägar i stderr skrivs som de är; loggen ligger i `.scratch/`,
    som inte checkas in.
  - Allt annat (uppvärmningen, lasten, `FALLERAT`, `MAX GER-UPP`,
    `FEL:`, exitkoderna, `timeout: 600_000`) är oförändrat.

  **Godkänt utfall för `instabil` i 1.18b (D116):** en ny logg
  `instabil-<tidsstämpel>.log` mot `HEAD` 3b63c2754d1141152724675cab4fa1b4b853b4fd
  med `ÄNDRADE: 0` (skriptet ligger i `.scratch/`, som är ignorerad), med
  raden `BASELINE … FILER 45 … ok`, tio rader
  `KÖRNING <i> … PASSED 592 FAILED 0 FILER 45 … ok` (i = 1–10), där
  `SVIT` är längre än baslinjens, ingen rad `FALLERAT`, ingen rad
  `SAKNADE FILER`, `FEL: 0` och EXIT=0. Bara `instabil` gjordes om; de
  övriga loggarna mot 3b63c27 gällde, eftersom ingen spårad fil ändrades.
  Den underkända loggen `instabil-20261130T220134.log` (`KÖRNING 1 …
  EXIT=1 PASSED 352 … fel`, 32 av 45 testfiler i
  `instabil/20261130T210135-1.json`, orsaken okänd eftersom stderr inte
  sparades) står kvar och nämns i avsnitt 12. Utfallet 2026-11-30:
  `instabil-20261130T222836.log` uppfyllde kraven ovan (avsnitt 12,
  "Borttagningen 1.18b"); ingen rad gav `fel`, så raderna
  `SAKNADE FILER` och `STDERR` prövades inte. Ger en senare körning av
  skriptet `fel`, lämnas den till arkitekten med de raderna, och ingen
  tidsgräns, last eller ett omförsök läggs till på egen hand.

  `ankare-fore`, `chunkfel-fore`, `instabil-fore`, `instabil-fordrojd`,
  `k18`, `k22`, `k22-utan-kalla` och `media-sha` körs inte, av skälen i
  "Bara i 1.15" och "Bara i 1.18".

  Ordningen: `finns` före kodningen. Efter commit `kod-oforandrad`,
  `oforandrade`, `oforandrade-rot`, `mobile-borta`, `borta`, `borta-test`, `k8`, `k9`,
  `k10`, `css-borta`, `ankare`, `chunkfel`, `faq`, `k11`, `instabil`,
  `k29`, `k8b`, `k9b`, `anvandarnamn`, `detektor-prov`, `d-id` och
  `mutationer`, med samma `HEAD` (D113), och `faq-prov` i kopian.
  `instabil` körs inte samtidigt med någon annan logg. Datorn hålls vaken
  under `mutationer` (D100, D104). Belastning från annat hanteras enligt
  "Tidsgränser" (D109).

  Bara i 1.12 (D90). Utfallen från båda varven 2026-11-24 står i avsnitt
  12, "Hero 1.12".

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `k18` | `web/` | K18 (avsnitt 12) | utdatan innehåller `libvpx-vp9`, `libx264` och `libaom-av1` eller `libsvtav1`; EXIT=0 |
  | `k31` | `web/` | K31 följt av `&& sha256sum public/media/hero-drone.webm public/media/hero-drone.mp4 public/media/hero-poster.jpg` | en rad `media/hero-drone.webm <byte> crf=<c>`, en rad `media/hero-drone.mp4 <byte> crf=<c>`, en rad `media/hero-poster.jpg <byte> q=<q>` och tre rader från `sha256sum`; EXIT=0 |
  | `k31-utan-kalla` | `web/` | `HERO_SOURCE= timeout 60 npm run media:hero` | raden `Sätt HERO_SOURCE till sökvägen till hero-videon.`; EXIT=1 |
  | `k31-fel-fil` | `web/` | `HERO_SOURCE=package.json timeout 60 npm run media:hero` | en rad `Filen i HERO_SOURCE har <n> byte, väntat 157842483.`, där `<n>` är storleken på `web/package.json`; EXIT=1 |
  | `media-sha` | `web/` | `sha256sum public/media/hero-drone.webm public/media/hero-drone.mp4 public/media/hero-poster.jpg` | samma tre summor som i `k31`; EXIT=0 |
  | `k21-webm` och `k21-mp4` | `web/` | K21 med `webm` respektive `mp4` | `Duration: 00:00:1` följt av en siffra (10–19 s), `30 fps` på videoströmmen och ingen rad med `Audio`; EXIT=0 |
  | `css-gradient` | `web/` | `grep -oE '\.(from-overlay\|to-overlay-strong)\{[^}]*\}' dist/assets/*.css`, efter `k10` | minst en rad som börjar med `.from-overlay{` och minst en som börjar med `.to-overlay-strong{`; EXIT=0 |
  | `anvandarnamn` | roten | `test -n "$USERNAME" && test "$(grep -rlaiF "$USERNAME" docs web/scripts web/public/media web/index.html)" = "docs/decisions.md"` | EXIT=0 (enda träffen är F4 i `docs/decisions.md`, LARDOMAR 2026-11-20 om användarnamn) |

  Ordningen: `k18`, `k31-utan-kalla`, `k31-fel-fil` och `k31` körs före
  commit, eftersom `k31` skapar mediefilerna. `k31` är därför undantagen
  från kravet på samma `HEAD` och `ÄNDRADE: 0`; de tre andra körs om
  efter commit med resten. `media-sha` visar att de incheckade filerna är
  de som `k31` skapade. Efter commit körs `kod-oforandrad`, `k8`, `k9`,
  `k10`, `css-gradient`, `k11`, `k29`, `k8b`, `k9b`, `k18`,
  `k31-utan-kalla`, `k31-fel-fil`, `media-sha`, `k21-webm`, `k21-mp4`,
  `anvandarnamn` och `mutationer` med samma `HEAD`. `k31-utan-kalla` och
  `k31-fel-fil` skriver inga filer, eftersom kontrollerna står före
  konverteringen (avsnitt 8). `\|` i tabellen är tabellens escape för `|`.
  `$USERNAME` står oexpanderat i `KOMMANDO`, så att loggen inte innehåller
  namnet.

  Användarnamnet i Vitests utdata (D94): raden ` RUN  v5.1.1 <absolut
  sökväg>` i `k11`- och `k29`-loggar under `.scratch/` innehåller
  användarnamnet via sökvägen (till exempel `C:/Users/<namn>/…`). Den
  godtas. `.scratch/` är ignorerad (avsnitt 10) och checkas aldrig in,
  och kontrollen av användarnamnet (`anvandarnamn`, D67, D81) gäller
  spårade filer, mediefilerna och ffmpeg-utdata, inte loggar under
  `.scratch/`. Loggarna skrivs inte om, och Vitest körs inte med en
  annan rot för att dölja sökvägen. Hamnar sökvägen i en spårad fil (till
  exempel om en logg citeras i `docs/`), gäller kontrollen fullt ut.

  Bredden 320 px (1.12 tredje varvet, D95, WCAG 1.4.10). Två loggar till:

  | Id | Katalog | Kommando | Krav |
  |----|---------|----------|------|
  | `bredd-320` | `web/` | `timeout 180 node ../.scratch/1.12/bredd-320.mjs`, efter `k10` | raderna nedan för `/` och `/finns-inte`, alla med `ok`; sista raden `FEL: 0`; EXIT=0 |
  | `bredd-320-fore` | `.scratch/1.12/fore/web/` | samma kommando (`timeout 180 node ../../bredd-320.mjs`) mot bygget av andra varvets kodcommit 0595c9e | för `/` och `/finns-inte` raden `SCROLLWIDTH 327 INNERWIDTH 320 fel` (eller ett annat tal över 320) och minst en rad `LOGGA IN … RADER 2 fel` eller `HÖGER … fel`; sista raden `FEL: <n>` med `<n>` ≥ 1; EXIT=1 |

  Skriptet `.scratch/1.12/bredd-320.mjs` (byggarens, i den ignorerade
  `.scratch/`):
  - Körs från en `web/`-katalog med ett färdigt bygge i `dist/`. Det
    laddar Playwright från den katalogen med
    `createRequire(path.resolve('package.json'))('@playwright/test')`,
    eftersom skriptet ligger utanför `web/`.
  - Frågar först `http://localhost:4199/`. Svarar porten redan: `INFRA:
    porten 4199 svarar redan` och EXIT=2, så att skriptet aldrig mäter en
    annan server (D96).
  - Startar `node node_modules/vite/bin/vite.js preview --port 4199
    --strictPort` i katalogen med `spawn` (D96: utan `npx`, som tog 4–13 s
    att starta och en gång passerade 30 s), väntar högst 60 s på svar från
    `http://localhost:4199/` och stänger alltid servern, också vid fel,
    med `spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'])`, så att
    hela processträdet avslutas innan skriptet slutar. Svarar servern
    inte inom 60 s: `INFRA: <orsak>` och EXIT=2.
  - Startar `chromium.launch({ channel: 'chrome' })` (K19) med
    `viewport: { width: 320, height: 640 }`.
  - För varje sida, `/` och sedan `/finns-inte`: `page.goto`, vänta på
    `<h1>`, och skriv:
    - `SIDA <sökväg> SCROLLWIDTH <s> INNERWIDTH <w> ok|fel`, med
      `<s>` = `document.documentElement.scrollWidth` och
      `<w>` = `window.innerWidth`; `ok` när `<s> <= <w>`.
    - en rad `SIDA <sökväg> HÖGER <tagg>.<första klass> <right> ok|fel`
      för varje element i `<header>` vars `getBoundingClientRect().width`
      är större än 1 (så att `sr-only`-element inte räknas); `ok` när
      `right <= innerWidth` och `left >= 0`;
    - för varje `<button>` med texten `Logga in` på sidan: `SIDA <sökväg>
      LOGGA IN <header|main> RADER <r> ok|fel`, där `<r>` är antalet olika
      `top`-värden (avrundade till heltal) bland `getClientRects()` för en
      `Range` över knappens textnod; `ok` när `<r>` är 1.
  - Sist `FEL: <antal rader med fel>`. EXIT=0 när det är 0, annars 1.

  `bredd-320-fore` är det negativa provet: det visar att skriptet hittar
  felet som granskaren mätte (`scrollWidth` 327). Kopian skapas från
  roten med `git worktree add --detach .scratch/1.12/fore 0595c9e`,
  följt av `npm ci` och `npm run build` i `.scratch/1.12/fore/web`, och
  tas bort med `git worktree remove .scratch/1.12/fore` när loggen är
  skriven. Loggen har `HEAD: 0595c9e…` och är, som `css-testklasser-fore`
  i 1.11, undantagen från kravet på samma `HEAD`. Ger `bredd-320-fore`
  EXIT=0, mäter skriptet fel, och 1.12 lämnas tillbaka till arkitekten.

  I tredje varvet körs efter commit `kod-oforandrad`, `k8`, `k9`, `k10`,
  `css-gradient`, `bredd-320`, `k11`, `k29`, `k8b`, `k9b`, `media-sha`,
  `anvandarnamn` och `mutationer` med samma `HEAD`, och `bredd-320-fore`
  i kopian. Mediefilerna ändras inte, så `k18`, `k31`, `k31-utan-kalla`,
  `k31-fel-fil`, `k21-webm` och `k21-mp4` körs inte om.

  I 1.12 andra varvet (D93) kördes `k18`, `k31`, `k31-utan-kalla`,
  `k31-fel-fil`, `k21-webm` och `k21-mp4` inte om, eftersom mediefilerna
  inte ändrades. `media-sha` med samma tre summor som
  `k31-20261124T115447.log` visade det, och loggarna från första varvet
  gäller för dem.

  `css-hover` gav i 1.9 raden
  `.not-disabled\:hover\:bg-primary-800:not(:disabled):hover` och `EXIT=0`
  (`css-hover-20261123T123117.log`, avsnitt 12). Ger den EXIT=1 efter en
  grön `k10` lämnas det tillbaka till arkitekten med loggen; klasserna
  ändras inte på egen hand. Kommandot skickas till `logrun` oförändrat
  (`\\:` med två bakstreck). I 1.9 gav ett körskript med `\:` EXIT=1.
- Redovisning: byggaren lämnar loggarnas fullständiga namn och utdatan i
  sin slutrapport. Arkitekten för in utfallen i avsnitt 12 innan
  uppgiften lämnas till granskaren.
- Granskning (D83, användarens beslut 2026-11-23, gäller från 1.9):
  - Granskaren blockerar avbockningen bara för riktiga fel: en bugg, ett
    brott mot specen eller ett tillgänglighetsfel.
  - Övriga fynd skrivs i `LARDOMAR.md` och tas i nästa uppgift, utan en ny
    granskningsomgång. Exempel är fler mutationer, formuleringar och
    luckor i avstämningen som inte döljer en bugg.
  - Granskaren märker varje fynd som `blockerande` eller
    `nästa uppgift`, med skäl.

**Mutationerna i 1.9 (D79, D80).** Ankaret väljer byggaren så att det ger
exakt en träff, och det står i loggen enligt kraven ovan. Testfilerna står i
6, 6.1 och 6.2. "Fall" är fallsträngen som skriptet kontrollerar.

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| U1 | `cn.ts` | falska delar filtreras inte bort (1) | vitest | `tar bort falska delar` |
| U2 | `buttonClassName.ts` | `variant = 'primary'` -> `'secondary'` (2) | vitest | `utan argument` |
| U3 | `buttonClassName.ts` | `size = 'md'` -> `'sm'` (2) | vitest | `utan argument` |
| U4 | `buttonClassName.ts` | `outline-white` i `accent` -> `outline-primary-900` (3) | vitest | `variant accent` |
| U5 | `buttonClassName.ts` | `not-disabled:hover:bg-primary-800` -> `hover:bg-primary-800` (3) | vitest | `variant primary` |
| U6 | `buttonClassName.ts` | `disabled:opacity-60` tas bort ur `BUTTON_BASE` (3) | vitest | `utan argument` |
| U7 | `buttonClassName.ts` | strängen för `lg` ersätts med strängen för `md` (3) | vitest | `storlek lg` |
| U8 | `Button.tsx` | `type = 'button'` -> `'submit'` (2) | vitest | `type="button"` |
| U9 | `Button.tsx` | attributet `type` låses till `"button"` (2) | vitest | `type="submit"` |
| U10 | `Button.tsx` | `buttonClassName` får `{}` i stället för `{ variant, size }` (4) | vitest | `secondary och lg` |
| U11 | `Button.tsx` | `className` läggs först i `cn(...)` (6) | vitest | `className sist` |
| U12 | `Button.tsx` | `aria-hidden="true"` på ikonens `<span>` tas bort (5) | vitest | `ikonen först` |
| U13 | `Button.tsx` | ikonens `<span>` renderas också utan `icon` (1) | vitest | `inget aria-hidden utan ikon` |
| U14 | `Button.tsx` | `if (to !== undefined) {` -> `if (false) {` (1) | vitest | `med to blir en länk` |
| U15 | `Button.tsx` | `ButtonLink` renderar alltid `<Link to={to ?? href ?? ''}>` (1) | vitest | `exakt det href` |
| U16 | `Button.tsx` | `ButtonLink` får inte klasserna från `buttonClassName` (4) | vitest | `primary och md utan variant` |
| U17 | `Input.tsx` | `idProp \|\| generatedId` -> `generatedId` (5) | vitest | `id från props` |
| U18 | `Input.tsx` | hint-id och error-id i omvänd ordning (1) | vitest | `både hint och fel` |
| U19 | `Input.tsx` | `aria-describedby` blir `''` i stället för utelämnat (1) | vitest | `ingen hint och inget fel` |
| U20 | `Input.tsx` | `Boolean(error)` -> `error !== undefined` (1) | vitest | `error=""` |
| U21 | `Input.tsx` | `Boolean(hint)` -> `hint !== undefined` (1) | vitest | `hint=""` |
| U22 | `Input.tsx` | `aria-invalid` låses till `true` (1) | vitest | `ingen hint och inget fel` |
| U23 | `Input.tsx` | ` (obligatoriskt)` tas bort (1) | vitest | `required ger` |
| U24 | `Input.tsx` | villkoret för ` (obligatoriskt)` inverteras (1) | vitest | `utan required` |
| U25 | `Input.tsx` | villkoret för `sr-only` inverteras (1) | vitest | `hideLabel` |
| U26 | `Input.tsx` | kantklassen låses till `border-neutral-500` (1) | vitest | `bara fel` |
| U27 | `Input.tsx` | `{...rest}` flyttas efter de beräknade attributen (6) | vitest | `krockande props` |
| U28 | `Input.tsx` | `className` hamnar på `<input>` i stället för omslaget (6) | vitest | `omslaget` |
| U29 | `Input.tsx` | felets `<p>` renderas också utan fel (1) | vitest | `ingen hint och inget fel` |
| U30 | `Input.tsx` | hintens `<p>` renderas också utan hint (1) | vitest | `ingen hint och inget fel` |
| U31 | `index.ts` | `export { Input } from './Input';` tas bort (7) | vitest | `exporterar exakt` |
| U32 | `Input.tsx` | `hasHint && hintId` -> `hintId` (1) | vitest | `ingen hint och inget fel` |
| U33 | `Input.tsx` | `hasError && errorId` -> `errorId` (1) | vitest | `bara hint` |
| U34 | `Input.tsx` | `idProp \|\| generatedId` -> `idProp ?? generatedId` (9) | vitest | `id=""` |
| U35 | `Button.tsx` | `if (to !== undefined) {` -> `if (to) {` (9) | vitest | `to=""` |
| U36 | `Button.tsx` | `to === ''` -> `false` (9) | vitest | `to=""` |
| U37 | `Button.tsx` | `href === ''` -> `false` (9) | vitest | `href=""` |
| U38 | `index.ts` | `export { Button, ButtonLink } from './Button';` tas bort (7) | vitest | `exporterar exakt` |
| U39 | `index.ts` | `export { buttonClassName } from './buttonClassName';` tas bort (7) | vitest | `exporterar exakt` |
| U40 | `index.ts` | `export type { ButtonLinkProps, ButtonProps } from './Button';` tas bort (7) | tsc | `index.test.ts` |
| U41 | `index.ts` | `export type { ButtonSize, ButtonVariant } from './buttonClassName';` tas bort (7) | tsc | `index.test.ts` |
| U42 | `index.ts` | `export type { InputProps } from './Input';` tas bort (7) | tsc | `index.test.ts` |
| U43 | `Button.tsx` | `ComponentPropsWithRef<'button'>` -> `ButtonHTMLAttributes<HTMLButtonElement>` (8) | tsc | `Button.test.tsx` |
| U44 | `Button.tsx` | `ComponentPropsWithRef<'a'>` -> `AnchorHTMLAttributes<HTMLAnchorElement>` (8) | tsc | `Button.test.tsx` |
| U45 | `Input.tsx` | `ComponentPropsWithRef<'input'>` -> `InputHTMLAttributes<HTMLInputElement>` (8) | tsc | `Input.test.tsx` |
| U46 | `buttonClassName.ts` | ` not-disabled:hover:bg-primary-100` tas bort ur strängen för `secondary` (3) | vitest | `variant secondary` |
| U47 | `buttonClassName.ts` | `outline-white` i strängen för `inverse` -> `outline-primary-900` (3) | vitest | `variant inverse` |
| U48 | `buttonClassName.ts` | strängen för `sm` ersätts med strängen för `md` (3) | vitest | `storlek sm` |
| U49 | `buttonClassName.ts` | strängen för `md` ersätts med strängen för `lg` (3) | vitest | `storlek md` |
| U50 | `Input.tsx` | `outline-primary-900` tas bort ur `INPUT_BASE` (3) | vitest | `fokusklasserna` |
| U51 | `Button.tsx` | `cn(buttonClassName({ variant, size }), className)` i `classes` -> `cn(className, buttonClassName({ variant, size }))` (6) | vitest | `className sist på länken` |
| U52 | `Input.tsx` | `htmlFor={id}` tas bort (5) | vitest | `hittas med etiketten` |
| U53 | `Input.tsx` | `id={hintId}` på hintens `<p>` tas bort (5) | vitest | `hint och fel har sina id` |
| U54 | `Input.tsx` | `id={errorId}` på felets `<p>` tas bort (5) | vitest | `hint och fel har sina id` |
| U55 | `Button.tsx` | sanna grenen `<span aria-hidden="true">{icon}</span>` -> `null` (1) | vitest | `ikonen först` |
| U56 | `Input.tsx` | högra ledet `generatedId` i `idProp \|\| generatedId` -> `'x'` (1) | vitest | `två fält utan id` |
| U57 | `Input.tsx` | högra ledet `hintId` i `hasHint && hintId` -> `''` (1) | vitest | `bara hint` |
| U58 | `Input.tsx` | högra ledet `errorId` i `hasError && errorId` -> `''` (1) | vitest | `bara fel` |
| U59 | `Input.tsx` | vänstra ledet `cn(…)` i `cn(…) \|\| undefined` -> `''` (1) | vitest | `bara hint` |
| U60 | `Input.tsx` | sanna grenen `'sr-only'` -> `'text-sm font-medium text-primary-900'` (1) | vitest | `hideLabel` |
| U61 | `Input.tsx` | falska grenen `'text-sm font-medium text-primary-900'` -> `'sr-only'` (1) | vitest | `utan hideLabel` |
| U62 | `Input.tsx` | falska grenen `null` för `required` -> `' (obligatoriskt)'` (1) | vitest | `utan required` |
| U63 | `Input.tsx` | sanna grenen `true` för `aria-invalid` -> `undefined` (1) | vitest | `bara fel` |
| U64 | `Input.tsx` | falska grenen `'border-neutral-500'` -> `'border-danger-700'` (1) | vitest | `ingen hint och inget fel` |
| U65 | `Input.tsx` | sanna grenen, hintens `<p>`, -> `null` (1) | vitest | `hint och fel har sina id` |
| U66 | `Input.tsx` | sanna grenen, felets `<p>`, -> `null` (1) | vitest | `hint och fel har sina id` |

Undantag i 1.9 (D82). Detektorn skriver de här träffarna med
`-> UNDANTAG (<skäl>)`:

| Regel | Fil | Träff | Skäl |
|-------|-----|-------|------|
| 9 | `Input.tsx` | `cn(hasHint && hintId, hasError && errorId) \|\| undefined` (`\|\|` -> `??`) | `dubblett U19`: `cn` ger `''` när ingen finns, och både `'' ?? undefined` och U19 ger `aria-describedby=""` |
| 1 | `Button.tsx` | falska grenen `null` i `{icon ? … : null}` | `dubblett U13`: grenen byts mot spannet, och då renderas spannet alltid |
| 1 | `Input.tsx` | falska grenen `undefined` i `aria-invalid={hasError ? true : undefined}` | `dubblett U22`: `aria-invalid` blir alltid `true` |
| 1 | `Input.tsx` | sanna grenen `'border-danger-700'` i kantvillkoret | `dubblett U26`: kanten blir alltid `border-neutral-500` |
| 1 | `Input.tsx` | falska grenen `null` i `{hasHint ? (…) : null}` | `dubblett U30`: hintens `<p>` renderas alltid |
| 1 | `Input.tsx` | falska grenen `null` i `{hasError ? (…) : null}` | `dubblett U29`: felets `<p>` renderas alltid |

Regel 6 ger ingen träff för `<Link {...rest} to={to} className={classes}>`,
`<a {...rest} href={href} className={classes}>` och Buttons `{...rest}`.
`to`, `href`, `className` och `type` är utplockade ur props i
parameterlistan, så `rest` kan inte innehålla dem, och flytten vore
likvärdig. Skriver detektorn ändå en träff, ska den rättas så att den
följer regel 6. Undantaget ska inte användas för det.

Så här ska de elva raderna med `SAKNAR ID` i byggarens avstämning mot
987460a se ut efter ändringen:
- åtta får id eller undantag: `const classes = …` U51, `'h-11 w-full` U50,
  `htmlFor={id}` U52, `<p id={hintId}` U53, `<p id={errorId}` U54,
  `'border-2 border-primary-900` U46, `'border-2 border-white` U47, och
  `… || undefined` undantaget ovan;
- två försvinner ur detektorn: `<Link {...rest} …>` och `<a {...rest} …>`
  (regel 6, utplockade attribut);
- en ersätts: `const VARIANT_CLASSES` (regel 4) blir en träff per post
  under regel 3 (U5, U4, U46, U47).

`const SIZE_CLASSES` ersätts på samma sätt av `sm` U48, `md` U49 och `lg`
U7. Regel 4 ger träffar bara för anropen av `buttonClassName` (U10, U16).

`\|\|` i tabellen är tabellens escape för `||`. Fallsträngen i en rad med
`\|\|` innehåller inget `|`. `m` för 1.9 är antalet rader i tabellen.
Utfallet från första omgången (U1–U33, a7d9587) står i avsnitt 12, raden
"UI-paketet 1.9". Den omgången underkändes (D80).

Ankare med flera rader och flera ankare (godkänt i 1.9, gäller också 1.10
och 1.11, D79):
- Ett ankare får gå över flera rader när mutationen kräver det. Det ska ändå
  ge exakt en träff. I 1.9 gällde det U15
  (`if (to !== undefined) {` -> `if (true) {` och `to={to}` ->
  `to={to ?? href ?? ''}` i samma ankare), U27, U29 och U30.
- En mutation som flyttar något (som U28) får ha ett ankare per ändring.
  Varje ankare ska ge exakt en träff och står på en egen rad `ANKARE` i
  loggen. Mutationen räknas som en post.

**Mutationerna i 1.10 (D79, D82-D84).** Skriptet är `.scratch/1.10/mutate.mjs`,
en kopia av 1.9:s skript med listan nedan. Kraven är desamma som för 1.9:
- kolumnerna "Körs med" och "Fall", och fallsträngen kontrollerad mot
  raden här;
- `timeout 120` per post;
- `REGEL`-rader med detektorn per led (regel 1) och per operator (regel 9);
- undantagen bara enligt tabellen "Undantag i 1.10".

Testnamnen står i 6.3–6.6 och i avsnitt 6 (`index.test.ts`).

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| V1 | `Card.tsx` | `as = 'div'` -> `'article'` (2) | vitest | `standardvärden ger div` |
| V2 | `Card.tsx` | `variant = 'default'` -> `'elevated'` (2) | vitest | `standardvärden ger div` |
| V3 | `Card.tsx` | `padding = 'md'` -> `'lg'` (2) | vitest | `standardvärden ger div` |
| V4 | `Card.tsx` | strängen för `default` ersätts med strängen för `elevated` (3) | vitest | `variant default` |
| V5 | `Card.tsx` | strängen för `elevated` ersätts med strängen för `default` (3) | vitest | `variant elevated` |
| V6 | `Card.tsx` | strängen för `none`, `''`, -> `'p-5'` (3) | vitest | `padding none` |
| V7 | `Card.tsx` | strängen för `md`, `'p-5'`, -> `'p-8'` (3) | vitest | `padding md` |
| V8 | `Card.tsx` | strängen för `lg`, `'p-8'`, -> `'p-5'` (3) | vitest | `padding lg` |
| V9 | `Card.tsx` | `className` läggs först i `cn(...)` (6) | vitest | `className sist` |
| V10 | `Card.tsx` | raden `ref?: React.Ref<HTMLElement>;` tas bort ur `CardProps` (8) | tsc | `Card.test.tsx` |
| V11 | `Card.tsx` | `createElement(as,` -> `createElement('div',` (extra) | vitest | `as li` |
| V12 | `Badge.tsx` | `variant = 'neutral'` -> `'accent'` (2) | vitest | `standardvärden ger variant neutral` |
| V13 | `Badge.tsx` | `inline-block ` tas bort ur `BADGE_BASE` (3) | vitest | `variant neutral` |
| V14 | `Badge.tsx` | strängen för `neutral` ersätts med strängen för `accent` (3) | vitest | `variant neutral` |
| V15 | `Badge.tsx` | strängen för `accent` ersätts med strängen för `neutral` (3) | vitest | `variant accent` |
| V16 | `Badge.tsx` | `className` läggs först i `cn(...)` (6) | vitest | `className sist` |
| V17 | `Badge.tsx` | `ComponentPropsWithRef<'span'>` -> `HTMLAttributes<HTMLSpanElement>` (8) | tsc | `Badge.test.tsx` |
| V18 | `Skeleton.tsx` | `shape = 'rect'` -> `'text'` (2) | vitest | `standardvärden ger form rect` |
| V19 | `Skeleton.tsx` | `motion-safe:animate-pulse` -> `animate-pulse` i `SKELETON_BASE` (3) | vitest | `motion-safe` |
| V20 | `Skeleton.tsx` | strängen för `rect` ersätts med strängen för `text` (3) | vitest | `form rect` |
| V21 | `Skeleton.tsx` | strängen för `text` ersätts med strängen för `circle` (3) | vitest | `form text` |
| V22 | `Skeleton.tsx` | strängen för `circle` ersätts med strängen för `rect` (3) | vitest | `form circle` |
| V23 | `Skeleton.tsx` | `aria-hidden="true"` tas bort (5) | vitest | `aria-hidden är alltid satt` |
| V24 | `Skeleton.tsx` | `className` läggs först i `cn(...)` (6) | vitest | `className sist` |
| V25 | `EmptyState.tsx` | `headingLevel = 2` -> `3` (2) | vitest | `standardvärden ger rubriknivå 2` |
| V26 | `EmptyState.tsx` | `` `h${headingLevel}` `` -> `'h2'` (extra) | vitest | `rubriknivå 1` |
| V27 | `EmptyState.tsx` | hela jämförelsen `title.trim() === ''` -> `false` (9) | vitest | `tom title kastar` |
| V28 | `EmptyState.tsx` | `title.trim()` -> `title` (extra) | vitest | `title med bara mellanslag` |
| V29 | `EmptyState.tsx` | villkoret `icon ?` låses till `true ?` (1) | vitest | `utan valfria delar` |
| V30 | `EmptyState.tsx` | sanna grenen, ikonens `<span>`, -> `null` (1) | vitest | `med alla delar` |
| V31 | `EmptyState.tsx` | `aria-hidden="true"` på ikonens `<span>` tas bort (5) | vitest | `med alla delar` |
| V32 | `EmptyState.tsx` | villkoret `description ?` låses till `true ?` (1) | vitest | `utan valfria delar` |
| V33 | `EmptyState.tsx` | `description ?` -> `description !== undefined ?` (1, grannvärdet `''`) | vitest | `description=""` |
| V34 | `EmptyState.tsx` | sanna grenen, beskrivningens `<p>`, -> `null` (1) | vitest | `med alla delar` |
| V35 | `EmptyState.tsx` | villkoret `action ?` låses till `true ?` (1) | vitest | `utan valfria delar` |
| V36 | `EmptyState.tsx` | sanna grenen, åtgärdens `<div>`, -> `null` (1) | vitest | `med alla delar` |
| V37 | `index.ts` | `export { Badge } from './Badge';` tas bort (7) | vitest | `exporterar exakt` |
| V38 | `index.ts` | `export type { BadgeProps, BadgeVariant } from './Badge';` tas bort (7) | tsc | `index.test.ts` |
| V39 | `index.ts` | `export { Card } from './Card';` tas bort (7) | vitest | `exporterar exakt` |
| V40 | `index.ts` | `export type { CardElement, CardPadding, CardProps, CardVariant } from './Card';` tas bort (7) | tsc | `index.test.ts` |
| V41 | `index.ts` | `export { EmptyState } from './EmptyState';` tas bort (7) | vitest | `exporterar exakt` |
| V42 | `index.ts` | `export type { EmptyStateProps } from './EmptyState';` tas bort (7) | tsc | `index.test.ts` |
| V43 | `index.ts` | `export { Skeleton } from './Skeleton';` tas bort (7) | vitest | `exporterar exakt` |
| V44 | `index.ts` | `export type { SkeletonProps, SkeletonShape } from './Skeleton';` tas bort (7) | tsc | `index.test.ts` |

`m` för 1.10 är antalet rader i tabellen, alltså m = 44 (≤ 119, D82).

Undantag i 1.10 (D84). Detektorn skriver de här träffarna med
`-> UNDANTAG (<skäl>)`:

| Regel | Fil | Träff | Skäl |
|-------|-----|-------|------|
| 1 | `EmptyState.tsx` | villkoret `title.trim() === ''` i `if` | `dubblett V27`: att låsa villkoret till `false` är samma kod som V27 |
| 1 | `EmptyState.tsx` | falska grenen `null` i `{icon ? … : null}` | `dubblett V29`: ikonens `<span>` renderas alltid |
| 1 | `EmptyState.tsx` | falska grenen `null` i `{description ? … : null}` | `dubblett V32`: `<p>` renderas alltid |
| 1 | `EmptyState.tsx` | falska grenen `null` i `{action ? … : null}` | `dubblett V35`: åtgärdens `<div>` renderas alltid |

Regel 6 ger ingen träff för `{ ...rest, className: … }` i Card eller
`<span {...rest} className=…>` i Badge, eftersom `className` är utplockad
ur props. Regel 4 ger inga träffar i 1.10, eftersom ingen komponent anropar
en klassfunktion. `Record`-uppslagen (`CARD_VARIANT_CLASSES[variant]` och
liknande) är inga villkor och ger inga träffar för regel 1.

**Mutationerna i 1.11 (D79, D82-D85).** Skriptet är `.scratch/1.11/mutate.mjs`,
en kopia av 1.10:s skript med listan nedan. Kraven är desamma som för 1.10,
med diffbasen cb73c11 och regel 3 enligt D85 (strängar direkt i JSX räknas).
Detektorn för regel 9 ger en träff per `||`, också när ledet är booleskt.
De träffarna står i "Undantag i 1.11". Testnamnen står i 6.6–6.8
(`index.test.ts` i 6.8, "`ui/index.ts` efter 1.11"). Posterna W71–W73 gäller `EmptyState.tsx`, som
inte finns i diffen. De är `(extra)` och ger ingen `REGEL`-rad.

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| W1 | `toastContext.ts` | `if (api === null)` -> `if (false)` (1) | vitest | `utanför ToastProvider kastar` |
| W2 | `Toast.tsx` | `variant = 'info'` -> `variant = 'success'` (2) | vitest | `standardvärden ger variant info` |
| W3 | `Toast.tsx` | `durationMs = variant === 'error' ? 0 : 5000` -> `durationMs = 1000` (2) | vitest | `stängs efter 5000 ms som standard` |
| W4 | `Toast.tsx` | villkoret `variant === 'error'` i standardvärdet -> `false` (1) | vitest | `error stängs inte av sig själv` |
| W5 | `Toast.tsx` | falska grenen `5000` i standardvärdet -> `0` (1) | vitest | `stängs efter 5000 ms som standard` |
| W6 | `Toast.tsx` | `title.trim() === ''` -> `false` (9) | vitest | `tom title kastar` |
| W7 | `Toast.tsx` | `title.trim()` -> `title` (extra) | vitest | `title med bara mellanslag kastar` |
| W8 | `Toast.tsx` | if-villkoret `!Number.isInteger(durationMs) \|\| durationMs < 0` -> `false` (1) | vitest | `durationMs 1.5 kastar` |
| W9 | `Toast.tsx` | vänstra ledet `!Number.isInteger(durationMs)` -> `false` (1) | vitest | `durationMs 1.5 kastar` |
| W10 | `Toast.tsx` | högra ledet `durationMs < 0` -> `false` (1) | vitest | `durationMs -1 kastar` |
| W11 | `Toast.tsx` | `durationMs < 0` -> `durationMs <= 0` (extra) | vitest | `durationMs 0 stänger aldrig` |
| W12 | `Toast.tsx` | `entry.id !== id` -> `false` (extra) | vitest | `stänger bara sin egen notis` |
| W13 | `Toast.tsx` | raden `regionRef.current!.focus();` tas bort (extra) | vitest | `fokus flyttas till Notiser` |
| W14 | `Toast.tsx` | `tabIndex={-1}` tas bort (extra) | vitest | `fokus flyttas till Notiser` |
| W15 | `Toast.tsx` | `aria-label="Notiser"` tas bort (5) | vitest | `behållarna finns före första notisen` |
| W16 | `Toast.tsx` | `role="status"` tas bort (5) | vitest | `behållarna finns före första notisen` |
| W17 | `Toast.tsx` | `role="alert"` tas bort (5) | vitest | `behållarna finns före första notisen` |
| W18 | `Toast.tsx` | `entry.variant !== 'error'` -> `true` (extra) | vitest | `error hamnar i alert` |
| W19 | `Toast.tsx` | `entry.variant === 'error'` -> `false` (extra) | vitest | `error hamnar i alert` |
| W20 | `Toast.tsx` | `entry.variant !== 'error'` -> `entry.variant === 'info'` (extra) | vitest | `success hamnar i status` |
| W21 | `Toast.tsx` | vänstra ledet `hovered` i `hovered \|\| focused` -> `false` (1) | vitest | `pausar när pekaren` |
| W22 | `Toast.tsx` | högra ledet `focused` i `hovered \|\| focused` -> `false` (1) | vitest | `pausar när fokus` |
| W23 | `Toast.tsx` | if-villkoret `durationMs === 0 \|\| paused` -> `false` (1) | vitest | `durationMs 0 stänger aldrig` |
| W24 | `Toast.tsx` | vänstra ledet `durationMs === 0` -> `false` (1) | vitest | `durationMs 0 stänger aldrig` |
| W25 | `Toast.tsx` | högra ledet `paused` -> `false` (1) | vitest | `pausar när pekaren` |
| W26 | `Toast.tsx` | `durationMs === 0` -> `durationMs < 2` (extra) | vitest | `durationMs 1 stänger efter 1 ms` |
| W27 | `Toast.tsx` | `return () => clearTimeout(timer);` tas bort (extra) | vitest | `pausar när pekaren` |
| W28 | `Toast.tsx` | `setHovered(false)` -> `setHovered(true)` (extra) | vitest | `fortsätter när pekaren lämnar` |
| W29 | `Toast.tsx` | `setFocused(false)` -> `setFocused(true)` (extra) | vitest | `fortsätter när fokus lämnar` |
| W30 | `Toast.tsx` | `if (event.key === 'Escape')` -> `if (false)` (1) | vitest | `Escape stänger` |
| W31 | `Toast.tsx` | `if (event.key === 'Escape')` -> `if (true)` (extra, grannvärdet) | vitest | `annan tangent än Escape stänger inte` |
| W32 | `Toast.tsx` | `aria-label="Stäng notis"` tas bort (5) | vitest | `stängknappen stänger med klick` |
| W33 | `Toast.tsx` | villkoret `description ?` låses till `true ?` (1) | vitest | `utan beskrivning renderas bara rubriken` |
| W34 | `Toast.tsx` | `description ?` -> `description !== undefined ?` (1, grannvärdet `''`) | vitest | `description=""` |
| W35 | `Toast.tsx` | sanna grenen, beskrivningens `<p>`, -> `null` (1) | vitest | `visar rubrik och beskrivning` |
| W36 | `Toast.tsx` | `pointer-events-none ` tas bort ur `TOAST_REGION` (3) | vitest | `regionen och behållarna har sina klasser` |
| W37 | `Toast.tsx` | första klassen `flex ` tas bort ur `TOAST_STACK` (3) | vitest | `regionen och behållarna har sina klasser` |
| W38 | `Toast.tsx` | `pointer-events-auto ` tas bort ur `TOAST_BASE` (3) | vitest | `variant info ger sina klasser` |
| W39 | `Toast.tsx` | strängen för `info` ersätts med strängen för `success` (3) | vitest | `variant info ger sina klasser` |
| W40 | `Toast.tsx` | strängen för `success` ersätts med strängen för `error` (3) | vitest | `variant success ger sina klasser` |
| W41 | `Toast.tsx` | strängen för `error` ersätts med strängen för `info` (3) | vitest | `variant error ger sina klasser` |
| W42 | `Toast.tsx` | ` outline-current` tas bort ur `TOAST_CLOSE` (3, D85) | vitest | `stängknapp har sina klasser` |
| W43 | `Toast.tsx` | `className="flex-1"` -> `className=""` (3, D85) | vitest | `rubrik, beskrivning och stängknapp har sina klasser` |
| W44 | `Toast.tsx` | `className="font-semibold"` -> `className=""` (3, D85) | vitest | `rubrik, beskrivning och stängknapp har sina klasser` |
| W45 | `Toast.tsx` | `className="mt-1 text-sm"` -> `className="text-sm"` (3, D85) | vitest | `rubrik, beskrivning och stängknapp har sina klasser` |
| W46 | `Accordion.tsx` | `if (next.has(index))` -> `if (false)` (1) | vitest | `klick öppnar och stänger` |
| W47 | `Accordion.tsx` | vänstra ledet `open` i `open && 'rotate-180'` -> `true` (1) | vitest | `pilen roteras bara när panelen är öppen` |
| W48 | `Accordion.tsx` | högra ledet `'rotate-180'` -> `''` (1) | vitest | `pilen roteras bara när panelen är öppen` |
| W49 | `Accordion.tsx` | `item.title.trim() === ''` -> `false` (9) | vitest | `tom title kastar` |
| W50 | `Accordion.tsx` | `item.title.trim()` -> `item.title` (extra) | vitest | `title med bara mellanslag kastar` |
| W51 | `Accordion.tsx` | `` `h${headingLevel}` `` -> `'h3'` (extra) | vitest | `rubriknivå 2 ger h2` |
| W52 | `Accordion.tsx` | `aria-expanded={open}` tas bort (5) | vitest | `standardläget är stängt` |
| W53 | `Accordion.tsx` | `aria-controls={panelId}` tas bort (5) | vitest | `aria-controls pekar på panelen` |
| W54 | `Accordion.tsx` | `id={panelId}` på panelen tas bort (5) | vitest | `aria-controls pekar på panelen` |
| W55 | `Accordion.tsx` | `hidden={!open}` -> `hidden={false}` (extra) | vitest | `standardläget är stängt` |
| W56 | `Accordion.tsx` | `hidden={!open}` -> `hidden={true}` (extra) | vitest | `klick öppnar och stänger` |
| W57 | `Accordion.tsx` | `type="button"` tas bort (extra) | vitest | `knappen har typ button` |
| W58 | `Accordion.tsx` | `` `${baseId}-panel-${index}` `` -> `` `accordion-panel-${index}` `` (extra) | vitest | `två listor får olika id` |
| W59 | `Accordion.tsx` | `divide-y ` tas bort ur `ACCORDION_BASE` (3) | vitest | `omslag, knapp och panel har sina klasser` |
| W60 | `Accordion.tsx` | ` outline-primary-900` tas bort ur `ACCORDION_BUTTON` (3, D85) | vitest | `omslag, knapp och panel har sina klasser` |
| W61 | `Accordion.tsx` | `ACCORDION_PANEL = 'pb-5'` -> `ACCORDION_PANEL = ''` (3) | vitest | `omslag, knapp och panel har sina klasser` |
| W62 | `Accordion.tsx` | `'shrink-0 motion-safe:transition-transform'` -> `'shrink-0 transition-transform'` (3, D85) | vitest | `pilen roteras bara när panelen är öppen` |
| W63 | `ChevronDownIcon.tsx` | `aria-hidden="true"` tas bort (5) | vitest | `aria-hidden och focusable är satta` |
| W64 | `ChevronDownIcon.tsx` | `className={className}` tas bort (extra) | vitest | `className hamnar på svg` |
| W65 | `CloseIcon.tsx` | `aria-hidden="true"` tas bort (5) | vitest | `aria-hidden och focusable är satta` |
| W66 | `index.ts` | `export { Accordion } from './Accordion';` tas bort (7) | vitest | `exporterar exakt` |
| W67 | `index.ts` | `export type { AccordionItem, AccordionProps } from './Accordion';` tas bort (7) | tsc | `index.test.ts` |
| W68 | `index.ts` | `export { ToastProvider } from './Toast';` tas bort (7) | vitest | `exporterar exakt` |
| W69 | `index.ts` | `export { useToast } from './toastContext';` tas bort (7) | vitest | `exporterar exakt` |
| W70 | `index.ts` | `export type { ToastApi, ToastOptions, ToastVariant } from './toastContext';` tas bort (7) | tsc | `index.test.ts` |
| W71 | `EmptyState.tsx` | `"flex flex-col items-center` -> `"flex-col items-center` (extra, D85) | vitest | `omslag, rubrik och beskrivning har sina klasser` |
| W72 | `EmptyState.tsx` | ` text-primary-900` tas bort ur rubrikens klasser (extra, D85) | vitest | `omslag, rubrik och beskrivning har sina klasser` |
| W73 | `EmptyState.tsx` | ` text-neutral-600` tas bort ur beskrivningens klasser (extra, D85) | vitest | `omslag, rubrik och beskrivning har sina klasser` |
| W74 | `Toast.tsx` | `if (durationMs > 2147483647)` -> `if (false)` (1, D88) | vitest | `durationMs 2147483648 kastar` |
| W75 | `Toast.tsx` | `durationMs > 2147483647` -> `durationMs >= 2147483647` (extra, gränsen, D88) | vitest | `durationMs 2147483647 stänger inte direkt` |

`m` för 1.11 är antalet rader i tabellen, alltså m = 75 (≤ 119, D82, D88).
`\|\|` i tabellen är tabellens escape för `||`. Ankaret väljer byggaren så
att det ger exakt en träff i filen, som i 1.9 och 1.10. W13 och W14 ger
samma fall, och W23 och W24 likaså, men koden skiljer sig: W23 låser hela
villkoret, W24 bara vänstra ledet.

Undantag i 1.11 (D85). Detektorn skriver de här träffarna med
`-> UNDANTAG (<skäl>)`:

| Regel | Fil | Träff | Skäl |
|-------|-----|-------|------|
| 1 | `Toast.tsx` | sanna grenen `0` i `variant === 'error' ? 0 : 5000` | `dubblett W4`: grenen byts mot `5000`, och då får alla varianter 5000, som när villkoret låses till `false` |
| 1 | `Toast.tsx` | if-villkoret `title.trim() === ''` | `dubblett W6`: att låsa villkoret till `false` är samma kod som W6 |
| 9 | `Toast.tsx` | `\|\|` i `!Number.isInteger(durationMs) \|\| durationMs < 0` (`\|\|` -> `??`) | `dubblett W10`: vänstra ledet är alltid booleskt och aldrig `null`/`undefined`, så `??` ger alltid vänstra ledet, som när högra ledet låses till `false` |
| 9 | `Toast.tsx` | `\|\|` i `hovered \|\| focused` (`\|\|` -> `??`) | `dubblett W22`: samma skäl |
| 9 | `Toast.tsx` | `\|\|` i `durationMs === 0 \|\| paused` (`\|\|` -> `??`) | `dubblett W25`: samma skäl |
| 1 | `Toast.tsx` | falska grenen `null` i `{description ? … : null}` | `dubblett W33`: `<p>` renderas alltid |
| 1 | `Accordion.tsx` | if-villkoret `item.title.trim() === ''` | `dubblett W49`: att låsa villkoret till `false` är samma kod som W49 |

Regel 4, 6 och 8 ger inga träffar i 1.11: ingen komponent anropar en
klassfunktion, ingen tar `className` eller sprider `{...rest}`, och ingen
tar `ref` (6.7, 6.8). `Record`-uppslaget `TOAST_VARIANT_CLASSES[variant]`
och `hidden={!open}` är inga villkor enligt regel 1.

**Mutationerna i 1.5b (D79, D82, D83, D85, D87).** Skriptet är
`.scratch/1.5b/mutate.mjs`, en kopia av 1.11:s skript med listan nedan och
diffbasen 1e1c414 (1.11:s sista kodcommit). Diffens filer är K29-urvalet för 1.5b; `ui/index.ts`
ändras inte. Detektorn ger dessutom regel 5-träffar för `href="#…"` och
`id="innehall"` (D87). Testnamnen står i 5.7.

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| R1 | `App.tsx` | `path: '/'` -> `path: '/start'` (extra) | vitest | `/ renderar startsidan` |
| R2 | `App.tsx` | `path: '/demo'` -> `path: '/demo2'` (extra) | vitest | `/demo renderar demosidan` |
| R3 | `App.tsx` | `path: '*'` -> `path: '/x'` (extra) | vitest | `okänd sökväg renderar Sidan finns inte` |
| R4 | `SiteHeader.tsx` | `flex ` tas bort ur `HEADER_BASE` (3) | vitest | `tone onLight ger sina klasser` |
| R5 | `SiteHeader.tsx` | strängen för `onLight` i `HEADER_TONE_CLASSES` ersätts med strängen för `onDark` (3) | vitest | `tone onLight ger sina klasser` |
| R6 | `SiteHeader.tsx` | strängen för `onDark` i `HEADER_TONE_CLASSES` ersätts med strängen för `onLight` (3) | vitest | `tone onDark ger sina klasser` |
| R7 | `SiteHeader.tsx` | `focus:not-sr-only ` tas bort ur `SKIP_LINK` (3, D87) | vitest | `hoppa-länken har sina klasser` |
| R8 | `SiteHeader.tsx` | `inline-block ` tas bort ur `LOGO_LINK_BASE` (3) | vitest | `tone onLight ger sina klasser` |
| R9 | `SiteHeader.tsx` | `onLight: 'outline-primary-900'` -> `onLight: 'outline-white'` (3) | vitest | `tone onLight ger sina klasser` |
| R10 | `SiteHeader.tsx` | `onDark: 'outline-white'` -> `onDark: 'outline-primary-900'` (3) | vitest | `tone onDark ger sina klasser` |
| R11 | `SiteHeader.tsx` | `aria-label="Grannbo, till startsidan"` tas bort (5) | vitest | `logotypen är en länk till startsidan` |
| R12 | `SiteHeader.tsx` | `href="#innehall"` -> `href="#"` (5, D87) | vitest | `hoppa-länken är första länken` |
| R13 | `SiteHeader.tsx` | `to="/"` -> `to="/demo"` (extra) | vitest | `logotypen är en länk till startsidan` |
| R14 | `SiteHeader.tsx` | `tone={tone}` på `Logo` tas bort (extra) | vitest | `logotypen får samma tone` |
| R15 | `SiteHeader.tsx` | hoppa-länken flyttas efter logotypens `Link` (extra) | vitest | `hoppa-länken är första länken` |
| R16 | `LandingPage.tsx` | `id="innehall"` tas bort (5, D87) | vitest | `main har id innehall` |
| R17 | `LandingPage.tsx` | anropet av `useDocumentTitle` tas bort (extra) | vitest | `sätter sidans titel` |
| R18 | `LandingPage.tsx` | `tone="onLight"` -> `tone="onDark"` (extra) | vitest | `headern har tone onLight` |
| R19 | `LandingPage.tsx` | `className="px-4 py-16` -> `className="py-16` (3, D85) | vitest | `rubriken har sina klasser` |
| R20 | `MessagePage.tsx` | `id="innehall"` tas bort (5, D87) | vitest | `main har id innehall` |
| R21 | `MessagePage.tsx` | `useDocumentTitle(documentTitle);` tas bort (extra) | vitest | `sätter sidans titel` |
| R22 | `MessagePage.tsx` | `tone="onLight"` -> `tone="onDark"` (extra) | vitest | `headern har tone onLight` |
| R23 | `MessagePage.tsx` | `className="mx-auto max-w-3xl px-4"` -> `className="max-w-3xl px-4"` (3, D85) | vitest | `main har sina klasser` |
| R24 | `MessagePage.tsx` | `headingLevel={1}` -> `headingLevel={2}` (extra) | vitest | `rubriken är h1` |
| R25 | `MessagePage.tsx` | `to="/"` -> `to="/demo"` (extra) | vitest | `länken Till startsidan går till /` |
| R26 | `DemoPlaceholderPage.tsx` | värdet av `documentTitle` -> `"Grannbo"` (extra) | vitest | `sätter titeln för demosidan` |
| R27 | `NotFoundPage.tsx` | värdet av `documentTitle` -> `"Grannbo"` (extra) | vitest | `sätter titeln för 404-sidan` |
| R28 | `useDocumentTitle.ts` | `[title]` -> `[]` (extra) | vitest | `byter titel när argumentet ändras` |
| R29 | `useDocumentTitle.ts` | `document.title = title;` -> `document.title = '';` (extra) | vitest | `sätter document.title` |

`m` för 1.5b är antalet rader i tabellen, alltså m = 29 (≤ 119, D82).
Ingen post har `tsc`, eftersom inga typer exporteras från en barrel och
ingen props-typ kräver `ref`.

Undantag i 1.5b (D87): inga. Regel 1, 2, 4, 6, 7, 8 och 9 ger inga träffar
i diffen: koden har inga villkor, inga standardvärden, ingen
klassfunktion, ingen `className`-prop och ingen `{...rest}`, och ingen
exportrad i `ui/index.ts` ändras. `Record`-uppslagen
`HEADER_TONE_CLASSES[tone]` och `LOGO_LINK_TONE_CLASSES[tone]` är inga
villkor. Ger detektorn ändå en träff som listan inte täcker, lämnas den
till arkitekten.

**Mutationerna i 1.12 (D79, D82, D83, D85, D90).** Skriptet är
`.scratch/1.12/mutate.mjs`, en kopia av 1.5b:s skript med listan nedan och
diffbasen 09585fd (1.5b:s sista kodcommit). Diffens filer är K29-urvalet
för 1.12; `ui/index.ts` ändras inte. Testnamnen står i 7.1, "Testerna i
1.12". Regel 3 pekar ut färgklasserna som bär kontrastparen (T18, N5):
`from-overlay` i `HERO_GRADIENT` och `text-white` i `HERO_TITLE` och
`HERO_LEAD` (D90). Övriga konstanter får sin första klass borttagen.
I 1.12 andra varvet (D93) gäller listan med H68–H93, utan H17 och H18,
och skriptet läser undantagstabellen enligt D92. Regel 3 pekar där
också ut `justify-between` i `HEADER_BASE` (H85). I 1.12 tredje varvet
(D95, D96) tillkommer H94, H95 och H96, med samma diffbas och samma
undantag.

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| H1 | `heroMedia.ts` | `if (connection === undefined) return false;` -> `if (false) return false;` (1) | vitest | `connection undefined ger false` |
| H2 | `heroMedia.ts` | `connection.saveData === true \|\|` -> `false \|\|` (1, vänster led) | vitest | `saveData true ger true` |
| H3 | `heroMedia.ts` | `\|\| SLOW_EFFECTIVE_TYPES.includes(connection.effectiveType ?? '')` -> `\|\| false` (1, höger led) | vitest | `effectiveType 2g ger true` |
| H4 | `heroMedia.ts` | `env.reducedMotion \|\| isSlowConnection(env.connection) ?` -> `false ?` (1, villkor) | vitest | `reducedMotion ger poster` |
| H5 | `heroMedia.ts` | `: 'video';` -> `: 'poster';` (1, falsk gren) | vitest | `utan connection och utan reduce ger video` |
| H6 | `heroMedia.ts` | `env.reducedMotion \|\|` -> `false \|\|` (1, vänster led) | vitest | `reducedMotion ger poster` |
| H7 | `heroMedia.ts` | `\|\| isSlowConnection(env.connection)` -> `\|\| false` (1, höger led) | vitest | `långsam anslutning ger poster` |
| H8 | `heroMedia.ts` | `'slow-2g', ` tas bort ur `SLOW_EFFECTIVE_TYPES` (extra) | vitest | `effectiveType slow-2g ger true` |
| H9 | `heroMedia.ts` | `'2g', ` tas bort ur `SLOW_EFFECTIVE_TYPES` (extra) | vitest | `effectiveType 2g ger true` |
| H10 | `heroMedia.ts` | `, '3g'` tas bort ur `SLOW_EFFECTIVE_TYPES` (extra) | vitest | `effectiveType 3g ger true` |
| H11 | `heroMedia.ts` | `'(prefers-reduced-motion: reduce)'` -> `'(prefers-reduced-motion: no-preference)'` (extra) | vitest | `läser prefers-reduced-motion: reduce` |
| H12 | `heroMedia.ts` | `setReducedMotion(event.matches)` -> `setReducedMotion(false)` (extra) | vitest | `byter till poster när reduce slås på` |
| H13 | `heroMedia.ts` | `return () => query.removeEventListener('change', onChange);` -> `return () => undefined;` (extra) | vitest | `tar bort lyssnaren vid avmontering` |
| H14 | `heroMedia.ts` | `.connection;` i `readConnection` -> `.connection && undefined;` (extra) | vitest | `läser navigator.connection` |
| H15 | `Hero.tsx` | `{mode === 'video' ? (` -> `{false ? (` (1, villkor) | vitest | `läge video renderar video med källorna` |
| H16 | `Hero.tsx` | falska grenen `<img … />` -> `null` (1, falsk gren) | vitest | `läge poster renderar ingen video` |
| H19 | `Hero.tsx` | `paused ? <PlayIcon /> : <PauseIcon />` -> `false ? <PlayIcon /> : <PauseIcon />` (1, villkor) | vitest | `ikonen följer läget` |
| H20 | `Hero.tsx` | `: <PauseIcon />` -> `: <PlayIcon />` (1, falsk gren) | vitest | `ikonen följer läget` |
| H21 | `Hero.tsx` | `paused ? HERO.playLabel : HERO.pauseLabel` -> `false ? HERO.playLabel : HERO.pauseLabel` (1, villkor) | vitest | `visar Spela upp tills videon spelar` |
| H22 | `Hero.tsx` | `: HERO.pauseLabel` -> `: HERO.playLabel` (1, falsk gren) | vitest | `pausknappen pausar och byter text` |
| H23 | `Hero.tsx` | `if (paused) {` -> `if (false) {` (1) | vitest | `Spela upp startar videon` |
| H24 | `Hero.tsx` | `onPlay={() => setPaused(false)}` -> `onPlay={() => setPaused(true)}` (extra) | vitest | `pausknappen pausar och byter text` |
| H25 | `Hero.tsx` | `onPause={() => setPaused(true)}` -> `onPause={() => setPaused(false)}` (extra) | vitest | `pausknappen pausar och byter text` |
| H26 | `Hero.tsx` | `void video.play().catch(() => undefined);` -> `void video.play();` (extra) | vitest | `om play avvisas fångas felet` |
| H27 | `Hero.tsx` | `relative ` tas bort ur `HERO_SECTION` (3) | vitest | `sektionen har sina klasser` |
| H28 | `Hero.tsx` | `absolute ` tas bort ur `HERO_MEDIA` (3) | vitest | `mediet har sina klasser` |
| H29 | `Hero.tsx` | ` from-overlay` tas bort ur `HERO_GRADIENT` (3, D90) | vitest | `gradienten har sina klasser` |
| H30 | `Hero.tsx` | `mx-auto ` tas bort ur `HERO_CONTENT` (3) | vitest | `innehållet har sina klasser` |
| H31 | `Hero.tsx` | ` text-white` tas bort ur `HERO_TITLE` (3, D90) | vitest | `rubriken har sina klasser` |
| H32 | `Hero.tsx` | ` text-white` tas bort ur `HERO_LEAD` (3, D90) | vitest | `undertexten har sina klasser` |
| H33 | `Hero.tsx` | `mt-10 ` tas bort ur `HERO_ACTIONS` (3) | vitest | `knappraden har sina klasser` |
| H34 | `Hero.tsx` | `absolute ` tas bort ur `HERO_PAUSE` (3) | vitest | `pausknappen har sina klasser` |
| H35 | `Hero.tsx` | `aria-labelledby="hero-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| H36 | `Hero.tsx` | `id="hero-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| H37 | `Hero.tsx` | `aria-hidden="true"` på `<video>` tas bort (5) | vitest | `videon är dold för skärmläsare och tangentbord` |
| H38 | `Hero.tsx` | `tabIndex={-1}` tas bort (extra) | vitest | `videon är dold för skärmläsare och tangentbord` |
| H39 | `Hero.tsx` | `aria-hidden="true"` på gradientens `<div>` tas bort (5) | vitest | `gradienten har aria-hidden` |
| H40 | `Hero.tsx` | `muted` tas bort ur `<video>` (extra) | vitest | `videon är tyst` |
| H41 | `Hero.tsx` | `loop` tas bort ur `<video>` (extra) | vitest | `videon har sina attribut` |
| H42 | `Hero.tsx` | `autoPlay` tas bort ur `<video>` (extra) | vitest | `videon har sina attribut` |
| H43 | `Hero.tsx` | `playsInline` tas bort ur `<video>` (extra) | vitest | `videon har sina attribut` |
| H44 | `Hero.tsx` | `preload="auto"` -> `preload="none"` (extra) | vitest | `videon har sina attribut` |
| H45 | `Hero.tsx` | `poster={HERO_POSTER}` tas bort ur `<video>` (extra) | vitest | `videon har sina attribut` |
| H46 | `Hero.tsx` | raden med webm-källan flyttas efter raden med mp4-källan (extra) | vitest | `läge video renderar video med källorna` |
| H47 | `Hero.tsx` | `fetchPriority="high"` tas bort (extra) | vitest | `postern har sina attribut` |
| H48 | `Hero.tsx` | `alt=""` tas bort (extra) | vitest | `postern har sina attribut` |
| H49 | `Hero.tsx` | `variant="accent"` -> `variant="primary"` (extra) | vitest | `knapparna har sina klasser` |
| H50 | `Hero.tsx` | andra förekomsten av `variant="inverse"` (länken `Se hur det fungerar`; den första är pausknappen i `HeroVideo`) -> `variant="secondary"` (extra) | vitest | `knapparna har sina klasser` |
| H51 | `Hero.tsx` | `href={HERO.secondaryCta.href}` -> `href="#"` (extra) | vitest | `pekar på #sa-fungerar-det` |
| H52 | `Hero.tsx` | `info="visible"` -> `info="hidden"` (extra, D93) | vitest | `förklaringen under Logga in syns i heron` |
| H53 | `Hero.tsx` | `size="sm"` -> `size="lg"` (extra) | vitest | `pausknappen har sina klasser` |
| H54 | `Hero.tsx` | `onClick={togglePlayback}` tas bort (extra) | vitest | `Spela upp startar videon` |
| H55 | `content.ts` | `title: 'Boka föreningens lokaler utan krångel'` -> `title: 'Boka lokaler'` (extra) | vitest | `HERO har texterna i 7.1` |
| H56 | `content.ts` | `href: '#sa-fungerar-det'` -> `href: '#x'` (extra) | vitest | `HERO har texterna i 7.1` |
| H57 | `LandingPage.tsx` | `tone="onDark"` -> `tone="onLight"` (extra) | vitest | `headern har tone onDark` |
| H58 | `LandingPage.tsx` | `<Hero />` tas bort (extra) | vitest | `visar heron och exakt en h1` |
| H59 | `LandingPage.tsx` | `id="innehall"` tas bort (5, D87) | vitest | `main har id innehall` |
| H60 | `LandingPage.tsx` | anropet av `useDocumentTitle` tas bort (extra) | vitest | `sätter sidans titel` |
| H61 | `PauseIcon.tsx` | `aria-hidden="true"` tas bort (5) | vitest | `aria-hidden och focusable är satta` |
| H62 | `PlayIcon.tsx` | `aria-hidden="true"` tas bort (5) | vitest | `aria-hidden och focusable är satta` |
| H63 | `stubMatchMedia.ts` | värdet `matches` i det returnerade objektet låses till `false` (extra) | vitest | `stubMatchMedia ger matches` |
| H64 | `stubMatchMedia.ts` | anropet av lyssnarna i `setMatches` tas bort (extra) | vitest | `setMatches anropar lyssnarna` |
| H65 | `stubMatchMedia.ts` | `Reflect.deleteProperty(navigator, 'connection')` tas bort (extra) | vitest | `restoreConnection tar bort egenskapen` |
| H66 | `heroMedia.ts` | `connection.effectiveType ?? ''` -> `undefined ?? ''` (1, vänster led i `??`, D91) | vitest | `effectiveType slow-2g ger true` |
| H67 | `heroMedia.ts` | `connection.effectiveType ?? ''` -> `connection.effectiveType ?? '2g'` (1, höger led i `??`, D91) | vitest | `tomt objekt ger false` |
| H68 | `heroMedia.ts` | `useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches)` -> `useState(() => false)`, och `setReducedMotion(query.matches);` läggs först i effekten (extra, D93) | vitest | `ger aldrig video när reduce gäller från start` |
| H69 | `Hero.tsx` | `video.setAttribute('muted', '');` tas bort (extra, D93) | vitest | `videon får attributet muted` |
| H70 | `Hero.tsx` | första `void video.play().catch(() => undefined);` (i effekten) tas bort (extra, D93) | vitest | `videon startas vid montering` |
| H71 | `Hero.tsx` | första `void video.play().catch(() => undefined);` -> `void video.play();` (extra, D93) | vitest | `om play avvisas vid montering fångas felet` |
| H72 | `Hero.tsx` | `useState(true)` i `HeroVideo` -> `useState(false)` (extra, D93) | vitest | `visar Spela upp tills videon spelar` |
| H73 | `Hero.tsx` | `paused` och `setPaused` flyttas från `HeroVideo` till `Hero` och skickas till `HeroVideo` som props (extra, D93, första varvets bugg) | vitest | `visar Spela upp när videon monteras på nytt` |
| H74 | `LoginButton.tsx` | `aria-disabled="true"` tas bort (5) | vitest | `knappen heter Logga in och är aria-disabled` |
| H75 | `LoginButton.tsx` | `aria-describedby={infoId}` tas bort (5) | vitest | `Logga in beskrivs av förklaringen` |
| H76 | `LoginButton.tsx` | `id={infoId}` tas bort (5) | vitest | `Logga in beskrivs av förklaringen` |
| H77 | `LoginButton.tsx` | `flex ` tas bort ur `LOGIN_WRAPPER` (3) | vitest | `omslaget har sina klasser` |
| H78 | `LoginButton.tsx` | `aria-disabled:pointer-events-none ` tas bort ur `LOGIN_INACTIVE` (3) | vitest | `Logga in har sina klasser` |
| H79 | `LoginButton.tsx` | `visible: 'text-sm text-white'` -> `visible: 'sr-only'` (3) | vitest | `förklaringen syns med info visible` |
| H80 | `LoginButton.tsx` | `hidden: 'sr-only'` -> `hidden: 'text-sm text-white'` (3) | vitest | `förklaringen är dold med info hidden` |
| H81 | `LoginButton.tsx` | `aria-disabled="true"` -> `aria-disabled="true" disabled` (extra) | vitest | `Logga in kan få fokus` |
| H82 | `LoginButton.tsx` | knapptexten `Logga in` -> `Logga` (extra) | vitest | `knappen heter Logga in` |
| H83 | `LoginButton.tsx` | `Inloggningen öppnar snart.` -> `Snart.` (extra) | vitest | `Logga in beskrivs av förklaringen` |
| H84 | `LoginButton.tsx` | `const infoId = useId();` -> `const infoId = 'logga-in-info';` (extra) | vitest | `två knappar får olika id` |
| H85 | `SiteHeader.tsx` | ` justify-between` tas bort ur `HEADER_BASE` (3) | vitest | `Logga in till höger om logotypen` |
| H86 | `SiteHeader.tsx` | `onLight: 'secondary'` -> `onLight: 'inverse'` (extra) | vitest | `Logga in i sidhuvudet följer tonen` |
| H87 | `SiteHeader.tsx` | `onDark: 'inverse'` -> `onDark: 'secondary'` (extra) | vitest | `Logga in i sidhuvudet följer tonen` |
| H88 | `SiteHeader.tsx` | raden `<LoginButton … />` tas bort (extra) | vitest | `Logga in till höger om logotypen` |
| H89 | `SiteHeader.tsx` | `info="hidden"` -> `info="visible"` (extra) | vitest | `förklaringen i sidhuvudet är dold` |
| H90 | `SiteHeader.tsx` | logotypens `<Link …>…</Link>` omsluts av `<nav>…</nav>` (extra, granskningen av 1.5b) | vitest | `headern har ingen nav` |
| H91 | `App.tsx` | `NotFoundPage` importeras direkt i stället för med `lazy` (extra, granskningen av 1.5b) | vitest | `404-sidan laddas lat` |
| H92 | `App.tsx` | `fallback={null}` -> `fallback={<p>Laddar</p>}` (extra, granskningen av 1.5b) | vitest | `ingen reservyta medan sidan laddas` |
| H93 | `MessagePage.tsx` | `variant="primary"` -> `variant="secondary"` (extra, granskningen av 1.5b) | vitest | `Till startsidan har variant primary` |
| H94 | `SiteHeader.tsx` | `const LOGO_SIZE = 'max-sm:h-8';` -> `const LOGO_SIZE = '';` (3, D95) | vitest | `logotypen är mindre under sm` |
| H95 | `Hero.tsx` | i `HERO_ACTIONS` byter `<LoginButton … />` och `<ButtonLink …>…</ButtonLink>` plats (extra, D95, D97) | vitest | `Logga in kommer före Se hur det fungerar` |
| H96 | `SiteHeader.tsx` | `inline-block ` tas bort ur `LOGO_LINK_BASE` (3, D95, D96) | vitest | `tone onLight ger sina klasser` |

`m` för 1.12 är antalet rader i tabellen, alltså m = 94 i tredje varvet
(H1–H96 utan H17 och H18, ≤ 119, D82, D91, D93, D95, D96). Andra varvet
hade m = 91 (H1–H93). H95 beskriver ändringen i ord. Regel 3 ger en
mutation per sträng. `HEADER_BASE`, `LOGIN_WRAPPER` och `LOGIN_INACTIVE`
har redan H85, H77 och H78 i den här listan, och deras ankare finns kvar
i de nya strängarna. `LOGO_LINK_BASE` fick `shrink-0` i D95 och ligger
därmed i diffen mot 09585fd, så regel 3 ger en träff för den; H96 är
den posten (D96). (Första versionen av D95 hänvisade här till R8, men R8
finns bara i listan för 1.5b och körs inte i 1.12, så avstämningen gav
`REGEL UTAN ID: 1`.)
Att sidan inte rullar i sidled vid 320 px prövas av `bredd-320` och det
negativa provet `bredd-320-fore` (5.1, "Bara i 1.12"), inte av en
mutation, eftersom vitest inte mäter layout. Första varvet hade m = 67 med H17 och H18, som
utgick när pausknappen flyttades in i `HeroVideo` och det andra
`mode === 'video' ? …` försvann (D93). H68, H73, H81–H84 och H90–H93
beskriver ändringen i ord; byggaren skriver ankaret och ersättningen i
loggen. `MessagePage.tsx` finns inte i diffen, så H93 ger ingen
`REGEL`-rad (som W71–W73 i 1.11). Överlever H91 (renderingen i testet är
inte synkron) lämnas det tillbaka till arkitekten med loggen. Detektorn
numrerar träffar med samma text (`aria-hidden="true" #1`, `#2`) enligt
LARDOMAR 2026-11-24 (P5, 1.12): H37 är `#1` (videon) och H39 `#2`
(gradienten).
H66 och H67 är detektorns regel 1-träffar för de två leden i `??` (D91).
Regel 9-träffen för samma `??` (`??` -> `||`) är fortfarande ett
undantag (`likvärdig`). H11 och H55 är `(extra)`: från D91 ger
`REDUCED_MOTION_QUERY` och `HERO.title` ingen regel 3-träff.
`\|\|` i tabellen är tabellens escape för `||`. Ankaret väljer byggaren så
att det ger exakt en träff i filen. H15 och H17 har samma text, och H50
och pausknappens `variant="inverse"` likaså. Där väljer skriptet
förekomsten som tabellen anger och skriver vilken i loggen. H63–H65
beskriver ändringen i ord, eftersom hjälparens kropp inte står ordagrant
i specen. Byggaren skriver ankaret och ersättningen i loggen
(`<id> ANKARE` och `ERSÄTTNING`, som i 1.11). Hjälparen har inga villkor
(`?:`, `if`, `&&`, `||`, `??`), så regel 1 och 9 ger inga träffar i den.
Ingen post har `tsc`.

Undantag i 1.12 (D90). Detektorn skriver de här träffarna med
`-> UNDANTAG (<skäl>)`:

| Regel | Fil | Träff | Skäl |
|-------|-----|-------|------|
| 9 | `heroMedia.ts` | `??` i `connection.effectiveType ?? ''` (`??` -> `\|\|`) | `likvärdig: '' \|\| '' och undefined \|\| '' ger samma värde som med ??` |
| 9 | `heroMedia.ts` | `\|\|` i `connection.saveData === true \|\| …` (`\|\|` -> `??`) | `dubblett H3`: vänstra ledet är alltid booleskt, så `??` ger alltid vänstra ledet, som när högra ledet låses till `false` |
| 9 | `heroMedia.ts` | `\|\|` i `env.reducedMotion \|\| isSlowConnection(…)` (`\|\|` -> `??`) | `dubblett H7`: samma skäl |
| 1 | `heroMedia.ts` | sanna grenen `'poster'` i `getHeroMediaMode` | `dubblett H4`: grenen byts mot `'video'`, och då ger alla indata `'video'`, som när villkoret låses till `false` |
| 1 | `Hero.tsx` | sanna grenen `<HeroVideo />` i `mode === 'video' ? …` (första varvet: `<video …>`) | `dubblett H15`: samma skäl |
| 1 | `Hero.tsx` | sanna grenen `<PlayIcon />` i `paused ? … : …` | `dubblett H19`: samma skäl |
| 1 | `Hero.tsx` | sanna grenen `HERO.playLabel` i `paused ? … : …` | `dubblett H21`: samma skäl |

Regel 2, 4, 6, 7 och 8 ger inga träffar i 1.12: inga standardvärden i
parameterlistor, ingen klassfunktion anropas, ingen komponent tar
`className` eller sprider `{...rest}`, `ui/index.ts` ändras inte, och
ingen props-typ kräver `ref`. Ger detektorn ändå en träff som listan inte
täcker, lämnas den till arkitekten.

**Mutationerna i 1.13 (D79, D82, D83, D85, D91, D92, D99).** Skriptet är
`.scratch/1.13/mutate.mjs`, en kopia av 1.12:s skript med listan nedan,
diffbasen 1.12:s sista kodcommit (den från 1.12 tredje varvet, D95) och
läsningen av undantagstabellen enligt D92. Diffens filer är K29-urvalet
för 1.13. Testnamnen står i 7.2, "Testerna i 1.13". Regel 3 pekar ut
`text-primary-900` i `HOW_TITLE` och `HOW_STEP_TITLE` och
`text-neutral-600` i `HOW_STEP_TEXT` (D92); övriga konstanter får sin
första klass borttagen.

Två regler för skriptet från 1.13 (D98), som gäller också i senare
uppgifters kopior:
- **Alla namn är definierade.** `UNDANTAG_NAMN` användes men var
  odefinierad i 1.12:s skript. I 1.13:s skript är den definierad. Ett
  namn som skriptet använder utan att definiera är ett fel i skriptet,
  och `node --check` hittar det inte; byggaren läser därför skriptets
  egna namn innan beviset körs. 1.12:s bevis står, eftersom
  `mutationer-20261124T222407.log` slutar med `KÖRDA: 94 AV 94` och
  `EXIT=0`: skriptet avbröts inte, så den vägen nåddes inte.
- **En post utan nummer gäller `#1`.** Ger detektorn flera träffar med
  samma text (`<text> #1`, `#2`, …, D93), gäller en post eller ett
  undantag som anger träffen utan nummer den första, `#1`. Övriga
  träffar behöver en egen post med nummer. Skriptets självtest
  `PROBE=1` lägger till en träff som ingen post täcker och ska ge
  `REGEL UTAN ID: 1`; det visar att en sådan träff inte tyst räknas till
  en befintlig post.

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| S1 | `LazySection.tsx` | `window.location.hash !== '' \|\|` -> `false \|\|` (1, vänster led) | vitest | `monteras direkt när adressen har ett ankare` |
| S2 | `LazySection.tsx` | `\|\| typeof IntersectionObserver === 'undefined'` -> `\|\| false` (1, höger led) | vitest | `monteras direkt utan IntersectionObserver` |
| S3 | `LazySection.tsx` | `if (visible) return;` -> `if (false) return;` (1) | vitest | `monteras direkt utan IntersectionObserver` |
| S4 | `LazySection.tsx` | `if (entries.some((entry) => entry.isIntersecting))` -> `if (false)` (1) | vitest | `monteras när IntersectionObserver ser omslaget` |
| S5 | `LazySection.tsx` | `if (entries.some((entry) => entry.isIntersecting))` -> `if (true)` (extra) | vitest | `monteras inte när omslaget inte syns` |
| S6 | `LazySection.tsx` | `if (document.readyState === 'complete')` -> `if (false)` (1) | vitest | `monteras 200 ms efter load` |
| S7 | `LazySection.tsx` | `if (document.readyState === 'complete')` -> `if (true)` (extra) | vitest | `väntar på load när sidan laddar` |
| S8 | `LazySection.tsx` | `loaded ? undefined : true` -> `false ? undefined : true` (1, villkor) | vitest | `aria-busy försvinner när sektionen laddat` |
| S9 | `LazySection.tsx` | `: true}` -> `: undefined}` (1, falsk gren) | vitest | `visar Skeleton och aria-busy innan sektionen syns` |
| S10 | `LazySection.tsx` | `{visible ? (` -> `{false ? (` (1, villkor) | vitest | `monteras direkt utan IntersectionObserver` |
| S11 | `LazySection.tsx` | falska grenen `fallback` -> `null` (1, falsk gren) | vitest | `visar Skeleton och aria-busy innan sektionen syns` |
| S12 | `LazySection.tsx` | `mx-auto ` tas bort ur `LAZY_SKELETON` (3) | vitest | `Skeleton har sina klasser` |
| S13 | `LazySection.tsx` | `className="scroll-mt-4"` tas bort (3) | vitest | `omslaget har id och scroll-mt-4` |
| S14 | `LazySection.tsx` | `id={id}` tas bort (5) | vitest | `omslaget har id och scroll-mt-4` |
| S15 | `LazySection.tsx` | `aria-busy={loaded ? undefined : true}` tas bort (5) | vitest | `visar Skeleton och aria-busy innan sektionen syns` |
| S16 | `LazySection.tsx` | `rootMargin: '400px 0px'` -> `rootMargin: '0px'` (extra) | vitest | `observerar omslaget med rootMargin 400px 0px` |
| S17 | `LazySection.tsx` | `observer.observe(ref.current!);` tas bort (extra) | vitest | `observerar omslaget med rootMargin 400px 0px` |
| S18 | `LazySection.tsx` | `setTimeout(() => setVisible(true), 200)` -> `setTimeout(() => setVisible(true), 0)` (extra) | vitest | `monteras 200 ms efter load` |
| S19 | `LazySection.tsx` | `observer.disconnect();` tas bort (extra) | vitest | `städar vid avmontering` |
| S20 | `LazySection.tsx` | `window.removeEventListener('load', afterLoad);` tas bort (extra) | vitest | `städar vid avmontering` |
| S21 | `LazySection.tsx` | `clearTimeout(timer);` tas bort (extra) | vitest | `städar vid avmontering` |
| S22 | `LazySection.tsx` | `<Suspense fallback={fallback}>` -> `<Suspense fallback={null}>` (extra) | vitest | `visar Skeleton medan komponenten laddas` |
| S23 | `LazySection.tsx` | `onLoaded(true);` -> `undefined;` (extra) | vitest | `aria-busy försvinner när sektionen laddat` |
| S24 | `HowItWorks.tsx` | `mx-auto ` tas bort ur `HOW_SECTION` (3) | vitest | `sektionen har sina klasser` |
| S25 | `HowItWorks.tsx` | ` text-primary-900` tas bort ur `HOW_TITLE` (3, D92) | vitest | `rubriken har sina klasser` |
| S26 | `HowItWorks.tsx` | `mt-10 ` tas bort ur `HOW_LIST` (3) | vitest | `listan har sina klasser` |
| S27 | `HowItWorks.tsx` | `'flex flex-col gap-3'` -> `'flex-col gap-3'` (3) | vitest | `stegen har sina klasser` |
| S28 | `HowItWorks.tsx` | `'flex h-14` -> `'h-14` i `HOW_ICON` (3) | vitest | `ikonrutan har sina klasser` |
| S29 | `HowItWorks.tsx` | ` text-primary-900` tas bort ur `HOW_STEP_TITLE` (3, D92) | vitest | `stegrubrikerna har sina klasser` |
| S30 | `HowItWorks.tsx` | `'text-neutral-600'` -> `''` i `HOW_STEP_TEXT` (3, D92) | vitest | `stegtexterna har sina klasser` |
| S31 | `HowItWorks.tsx` | `'bankid-login': LoginIcon` -> `'bankid-login': BookIcon` (extra) | vitest | `varje steg har sin ikon` |
| S32 | `HowItWorks.tsx` | `aria-labelledby="sa-fungerar-det-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| S33 | `HowItWorks.tsx` | `id="sa-fungerar-det-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| S34 | `HowItWorks.tsx` | `<ol` -> `<ul` och `</ol>` -> `</ul>` (extra) | vitest | `tre steg i en ordnad lista` |
| S35 | `content.ts` | `title: 'Logga in med BankID'` -> `title: 'Logga in'` (extra) | vitest | `STEPS har texterna i 7.2` |
| S36 | `content.ts` | `'Så fungerar det'` -> `'Så funkar det'` (extra) | vitest | `HOW_IT_WORKS_TITLE är Så fungerar det` |
| S37 | `LoginIcon.tsx` | `aria-hidden="true"` tas bort (5) | vitest | `aria-hidden och focusable är satta` |
| S38 | `ChoosePremiseIcon.tsx` | `aria-hidden="true"` tas bort (5) | vitest | `aria-hidden och focusable är satta` |
| S39 | `BookIcon.tsx` | `aria-hidden="true"` tas bort (5) | vitest | `aria-hidden och focusable är satta` |
| S40 | `LandingPage.tsx` | raden med `<LazySection id="sa-fungerar-det" …/>` tas bort (extra) | vitest | `Så fungerar det laddas via LazySection` |
| S41 | `LandingPage.tsx` | `id="sa-fungerar-det"` -> `id="lokalerna"` (5) | vitest | `pekar på ett element som finns` |
| S42 | `LandingPage.tsx` | `minHeightClass="min-h-[40rem]"` -> `minHeightClass="min-h-0"` (extra) | vitest | `reservytan för Så fungerar det har min-h-[40rem]` |
| S53 | `LandingPage.tsx` | hela `useEffect(() => { … }, []);` med rullningen tas bort (extra, D99) | vitest | `rullar till ankaret när sidan öppnas med det` |
| S54 | `LandingPage.tsx` | `window.location.hash.slice(1)` -> `window.location.hash.slice(0)` (extra, D99) | vitest | `rullar till ankaret när sidan öppnas med det` |
| S55 | `LandingPage.tsx` | `?.scrollIntoView()` -> `.scrollIntoView()` (extra, D99) | vitest | `ett ankare som inte finns ger ingen rullning och inget fel` |
| S56 | `LandingPage.tsx` | `}, []);` -> `});` (extra, D99) | vitest | `rullar en gång vid montering` |
| S57 | `LandingPage.tsx` | `scrollIntoView()` -> `scrollIntoView({ behavior: 'smooth' })` (extra, D99) | vitest | `rullar till ankaret när sidan öppnas med det` |
| S58 | `LandingPage.tsx` | `document.getElementById(window.location.hash.slice(1))` -> `document.getElementById('sa-fungerar-det')` (extra, D99) | vitest | `rullar inte utan ankare` |

`m` för 1.13 är antalet rader i tabellen, alltså m = 48 (≤ 119, D82, D93;
från andra varvet, D99: S1–S42 och S53–S58). `\|\|` i tabellen är
tabellens escape för `||`. Ingen post har `tsc`. S43–S52 (autoplay i
`Hero.tsx` och granskningens fynd från 1.5b) flyttades till 1.12 andra
varvet som H69–H71 och H90–H93 (D93); S49 (`/demo`) utgick, eftersom
sidan togs bort. Numren S43–S52 används inte igen, så att en logg från
första varvet inte kan förväxlas med en post från andra. Raderna från
D99 ger inga detektorträffar: `?.` står inte bland villkoren i regel 1
(`?:`, `if`, `&&`, `||`, `??`) eller operatorerna i regel 9, och
effekten har varken klasser, ARIA eller standardvärden. Därför är
S53–S58 `extra`, och S55 prövar `?.`. Ankarna i S53–S58 ger en träff
var i `LandingPage.tsx` efter D99.

Undantag i 1.13 (D92). Detektorn skriver de här träffarna med
`-> UNDANTAG (<skäl>)`:

| Regel | Fil | Träff | Skäl |
|-------|-----|-------|------|
| 9 | `LazySection.tsx` | `\|\|` i `window.location.hash !== '' \|\| typeof IntersectionObserver === 'undefined'` (`\|\|` -> `??`) | `dubblett S2`: vänstra ledet är alltid booleskt, så `??` ger alltid vänstra ledet, som när högra ledet låses till `false` |
| 1 | `LazySection.tsx` | sanna grenen `undefined` i `loaded ? undefined : true` | `dubblett S8`: grenen byts mot `true`, och då är `aria-busy` alltid `true`, som när villkoret låses till `false` |
| 1 | `LazySection.tsx` | sanna grenen `(<Suspense …>)` i `visible ? … : fallback` | `dubblett S10`: samma skäl |

Regel 2, 4, 6, 7 och 8 ger inga träffar i 1.13. `STEP_ICONS[step.icon]`
är ett uppslag och inget villkor, och `STEP_ICONS` ger ingen regel 3-träff,
eftersom namnet inte står i `className` eller `cn` (D91). D99 lägger inte
till något undantag; `UNDANTAGSTABELL: 3 undantag` gäller också andra
varvet.

**Mutationerna i 1.14 (D79, D82, D83, D85, D91, D98, D101, D102, D103, D105).** Skriptet är
`.scratch/1.14/mutate.mjs`, en kopia av 1.13:s skript med listan nedan
och diffbasen 1.13:s sista kodcommit
36dc8cb1f50994a2fe051e4b56306aad3878e00a. Reglerna från D98 gäller
(alla namn definierade, post utan nummer gäller `#1`, självtestet
`PROBE=1`). Diffens filer är K29-urvalet för 1.14 (från andra varvet med
`LazySection.tsx`, `App.tsx` och `RouteErrorPage.tsx`, D105). Testnamnen
står i 6.9 och 7.3, "Testerna i 1.14". Testfilen för `App.tsx` är
`App.test.tsx`, och för `RouteErrorPage.tsx` `RouteErrorPage.test.tsx`. Regel 3 pekar ut klasserna i 7.3 (D101);
övriga konstanter får sin första klass borttagen. Står ankaret på flera
rader efter Prettier, matchar skriptets ankare filens text, och
beskrivningen nedan avgör vilken förekomst som avses.

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| P1 | `ResponsiveImage.tsx` | `type="image/avif"` -> `type="image/webp"` (extra) | vitest | `första source är avif med srcset för varje bredd` |
| P2 | `ResponsiveImage.tsx` | `type="image/webp"` -> `type="image/avif"` (extra) | vitest | `andra source är webp med srcset för varje bredd` |
| P3 | `ResponsiveImage.tsx` | `srcSet(basePath, widths, 'avif')` -> `srcSet(basePath, widths, 'webp')` (extra) | vitest | `första source är avif med srcset för varje bredd` |
| P4 | `ResponsiveImage.tsx` | `srcSet(basePath, widths, 'jpg')` -> `srcSet(basePath, widths, 'webp')` (extra) | vitest | `img har jpg som src och srcset` |
| P5 | `ResponsiveImage.tsx` | `` ${w}w` `` -> `` ` `` i `srcSet` (bredden tas bort ur varje post, extra) | vitest | `första source är avif med srcset för varje bredd` |
| P6 | `ResponsiveImage.tsx` | `.join(', ')` -> `.join(',')` (extra) | vitest | `första source är avif med srcset för varje bredd` |
| P7 | `ResponsiveImage.tsx` | `-800.jpg` -> `-480.jpg` (extra) | vitest | `img har jpg som src och srcset` |
| P8 | `ResponsiveImage.tsx` | `loading="lazy"` tas bort (extra) | vitest | `img laddas lat och avkodas asynkront` |
| P9 | `ResponsiveImage.tsx` | `decoding="async"` tas bort (extra) | vitest | `img laddas lat och avkodas asynkront` |
| P10 | `ResponsiveImage.tsx` | `sizes={sizes}` på avif-`<source>` tas bort (extra) | vitest | `första source är avif med srcset för varje bredd` |
| P11 | `ResponsiveImage.tsx` | `sizes={sizes}` på webp-`<source>` tas bort (extra) | vitest | `andra source är webp med srcset för varje bredd` |
| P12 | `ResponsiveImage.tsx` | `sizes={sizes}` på `<img>` tas bort (extra) | vitest | `img har alt, sizes, width och height` |
| P13 | `ResponsiveImage.tsx` | `width={width}` tas bort (extra) | vitest | `img har alt, sizes, width och height` |
| P14 | `ResponsiveImage.tsx` | `height={height}` tas bort (extra) | vitest | `img har alt, sizes, width och height` |
| P15 | `ResponsiveImage.tsx` | `alt={alt}` -> `alt=""` (extra) | vitest | `img har alt, sizes, width och height` |
| P16 | `ResponsiveImage.tsx` | `className={className}` tas bort (extra) | vitest | `className hamnar på img` |
| P17 | `ResponsiveImage.tsx` | avif- och webp-`<source>` byter plats (extra) | vitest | `första source är avif med srcset för varje bredd` |
| P18 | `ResponsiveImage.tsx` | `<img …/>` flyttas före de två `<source>` (extra) | vitest | `två källor och en img i picture i den ordningen` |
| P19 | `ResponsiveImage.tsx` | `className={className}` -> `className={className ?? ''}` (extra) | vitest | `utan className har img ingen class` |
| P20 | `Premises.tsx` | `mx-auto ` tas bort ur `LOCAL_SECTION` (3) | vitest | `sektionen har sina klasser` |
| P21 | `Premises.tsx` | ` text-primary-900` tas bort ur `LOCAL_TITLE` (3, D101) | vitest | `rubriken har sina klasser` |
| P22 | `Premises.tsx` | `mt-10 ` tas bort ur `LOCAL_LIST` (3) | vitest | `listan har sina klasser` |
| P23 | `Premises.tsx` | ` overflow-hidden` tas bort ur `LOCAL_CARD` (3, D101) | vitest | `korten har sina klasser` |
| P24 | `Premises.tsx` | `aspect-[3/2] ` tas bort ur `LOCAL_IMAGE` (3) | vitest | `bilderna har sina klasser` |
| P25 | `Premises.tsx` | `'flex flex-col gap-4 p-5'` -> `'flex-col gap-4 p-5'` (3) | vitest | `kortens innehåll har sina klasser` |
| P26 | `Premises.tsx` | ` text-primary-900` tas bort ur `LOCAL_NAME` (3, D101) | vitest | `kortnamnen har sina klasser` |
| P27 | `Premises.tsx` | `'flex flex-col gap-3'` -> `'flex-col gap-3'` (3) | vitest | `regellistorna har sina klasser` |
| P28 | `Premises.tsx` | ` text-primary-900` tas bort ur `LOCAL_LABEL` (3, D101) | vitest | `regelnamnen har sina klasser` |
| P29 | `Premises.tsx` | `'text-neutral-600'` -> `''` i `LOCAL_VALUE` (3, D101) | vitest | `regelvärdena har sina klasser` |
| P30 | `Premises.tsx` | `aria-labelledby="lokalerna-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| P31 | `Premises.tsx` | `id="lokalerna-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| P32 | `Premises.tsx` | `as="li"` -> `as="div"` (extra) | vitest | `tre kort i en lista i rätt ordning` |
| P33 | `Premises.tsx` | `padding="none"` -> `padding="md"` (extra) | vitest | `korten har sina klasser` |
| P34 | `Premises.tsx` | `<ul` -> `<ol` och `</ul>` -> `</ol>` (extra) | vitest | `tre kort i en lista i rätt ordning` |
| P35 | `Premises.tsx` | `<dt className={LOCAL_LABEL}>` -> `<p className={LOCAL_LABEL}>` och `</dt>` -> `</p>` (extra) | vitest | `reglerna för Tvättstuga` |
| P36 | `Premises.tsx` | `[480, 800, 1200] as const` -> `[480, 800] as const` (extra) | vitest | `bildernas srcset har 480, 800 och 1200 för varje format` |
| P37 | `Premises.tsx` | `LOCAL_SIZES`:s sträng -> `'100vw'` (extra) | vitest | `bilden har sizes, width och height` |
| P38 | `Premises.tsx` | `width={1200}` -> `width={800}` (extra) | vitest | `bilden har sizes, width och height` |
| P39 | `Premises.tsx` | `height={800}` -> `height={534}` (extra) | vitest | `bilden har sizes, width och height` |
| P40 | `Premises.tsx` | `alt={premise.imageAlt}` -> `alt={premise.name}` (extra) | vitest | `varje kort har sin bild` |
| P41 | `Premises.tsx` | `basePath={premise.imageBasePath}` -> `basePath="/media/premises/laundry"` (extra) | vitest | `varje kort har sin bild` |
| P42 | `Premises.tsx` | `<h3` -> `<h4` och `</h3>` -> `</h4>` (extra) | vitest | `tre kort i en lista i rätt ordning` |
| P43 | `Premises.tsx` | `{rule.value}` -> `{rule.label}` (extra) | vitest | `reglerna för Tvättstuga` |
| P44 | `content.ts` | `'Lokalerna'` -> `'Lokaler'` (extra) | vitest | `PREMISES_TITLE är Lokalerna` |
| P45 | `content.ts` | `'Senast 2 h innan'` -> `'Senast 1 h innan'` (extra) | vitest | `PREMISES har värdena i 7.3` |
| P46 | `LandingPage.tsx` | raden med `<LazySection id="lokalerna" …/>` tas bort (extra) | vitest | `Lokalerna laddas via LazySection` |
| P47 | `LandingPage.tsx` | `id="lokalerna"` -> `id="prisplan"` (5) | vitest | `reservytan för Lokalerna har min-h-[60rem]` |
| P48 | `LandingPage.tsx` | `minHeightClass="min-h-[60rem]"` -> `minHeightClass="min-h-0"` (extra) | vitest | `reservytan för Lokalerna har min-h-[60rem]` |
| P49 | `LandingPage.tsx` | raderna med `<LazySection id="sa-fungerar-det" … />` och `<LazySection id="lokalerna" … />` byter plats (extra) | vitest | `Lokalerna ligger efter Så fungerar det i main` |
| P50 | `LandingPage.tsx` | konstanten `Premises` med `lazy(…)` ersätts med `import { Premises } from './sections/Premises';` (extra) | vitest | `Lokalerna laddas via LazySection` |
| P51 | `LandingPage.tsx` | `if (target === null) return () => undefined;` -> `if (false) return () => undefined;` (1, D102) | vitest | `ett ankare som inte finns ger ingen rullning och inget fel` |
| P52 | `LandingPage.tsx` | `if (target === null) return () => undefined;` -> `if (true) return () => undefined;` (extra, D102) | vitest | `rullar till ankaret när sidan öppnas med det` |
| P53 | `LandingPage.tsx` | `if (document.querySelector('[aria-busy="true"]') !== null) return;` -> `if (false) return;` (1, D102) | vitest | `rullar först när de lata sektionerna har laddat` |
| P54 | `LandingPage.tsx` | `if (document.querySelector('[aria-busy="true"]') !== null) return;` -> `if (true) return;` (extra, D102) | vitest | `rullar till ankaret när sidan öppnas med det` |
| P55 | `LandingPage.tsx` | `observer.disconnect();` tas bort (extra, D102) | vitest | `städar när sidan avmonteras före laddningen` |
| P56 | `LandingPage.tsx` | `for (const type of USER_SCROLL_EVENTS) window.removeEventListener(type, stop);` tas bort (extra, D102) | vitest | `städar när sidan avmonteras före laddningen` |
| P57 | `LandingPage.tsx` | `'wheel', ` tas bort ur `USER_SCROLL_EVENTS` (extra, D102) | vitest | `rullar inte om användaren har börjat rulla med wheel` |
| P58 | `LandingPage.tsx` | `'touchstart', ` tas bort ur `USER_SCROLL_EVENTS` (extra, D102) | vitest | `rullar inte om användaren har börjat rulla med touchstart` |
| P59 | `LandingPage.tsx` | `'keydown', ` tas bort ur `USER_SCROLL_EVENTS` (extra, D102) | vitest | `rullar inte om användaren har börjat rulla med keydown` |
| P60 | `LandingPage.tsx` | `, 'pointerdown'` tas bort ur `USER_SCROLL_EVENTS` (extra, D102) | vitest | `rullar inte om användaren har börjat rulla med pointerdown` |
| P61 | `LandingPage.tsx` | `stop();` i observatörens återanrop tas bort (extra, D102) | vitest | `slutar lyssna när den har rullat` |
| P62 | `LandingPage.tsx` | `target.scrollIntoView();` -> `target.scrollIntoView({ behavior: 'smooth' });` (extra, D102) | vitest | `rullar till ankaret när sidan öppnas med det` |
| P63 | `LandingPage.tsx` | `, { passive: true }` tas bort (extra, D102) | vitest | `lyssnar passivt på användarens rullning` |
| P64 | `LandingPage.tsx` | `subtree: true, ` tas bort (extra, D102) | vitest | `rullar först när de lata sektionerna har laddat` |
| P65 | `LandingPage.tsx` | `window.location.hash.slice(1)` -> `window.location.hash.slice(0)` (extra, D102) | vitest | `rullar till ankaret när sidan öppnas med det` |
| P66 | `LandingPage.tsx` | `useEffect(scrollToHashWhenLoaded, []);` -> `useEffect(scrollToHashWhenLoaded);` (extra, D102) | vitest | `en ny rendering startar inte om en avbruten rullning` |
| P67 | `LazySection.tsx` | `this.state.failed ?` -> `false ?` (1, villkor, D105) | vitest | `visar felrutan när komponenten inte går att ladda` |
| P68 | `LazySection.tsx` | sanna grenen `this.props.fallback` -> `null` i `render` (1, sann gren, D105) | vitest | `visar felrutan när komponenten inte går att ladda` |
| P69 | `LazySection.tsx` | falska grenen `this.props.children` -> `null` i `render` (1, falsk gren, D105) | vitest | `aria-busy försvinner när sektionen laddat` |
| P70 | `LazySection.tsx` | `this.state.failed ?` -> `true ?` (extra, D105) | vitest | `monteras direkt utan IntersectionObserver` |
| P71 | `LazySection.tsx` | `mx-auto ` tas bort ur `LOAD_ERROR` (3, D105) | vitest | `felrutan har sina klasser` |
| P72 | `LazySection.tsx` | `'text-neutral-600'` -> `''` i `LOAD_ERROR_TEXT` (3, D105) | vitest | `felrutan har sina klasser` |
| P73 | `LazySection.tsx` | `return { failed: true };` -> `return { failed: false };` i `getDerivedStateFromError` (extra, D105) | vitest | `visar felrutan när komponenten inte går att ladda` |
| P74 | `LazySection.tsx` | `MarkLoaded` runt `<LoadError />` tas bort (`fallback={<LoadError />}`, extra, D105) | vitest | `aria-busy försvinner när komponenten inte går att ladda` |
| P75 | `LazySection.tsx` | `<LoadErrorBoundary …>` och `</LoadErrorBoundary>` runt `Suspense` tas bort (extra, D105) | vitest | `visar felrutan när komponenten inte går att ladda` |
| P76 | `LazySection.tsx` | `variant="secondary"` -> `variant="primary"` (extra, D105) | vitest | `felrutan har sina klasser` |
| P77 | `LazySection.tsx` | ` onClick={reloadPage}` tas bort (extra, D105) | vitest | `Ladda om sidan laddar om sidan` |
| P78 | `LazySection.tsx` | `window.history.go(0)` -> `window.history.go(-1)` (extra, D105) | vitest | `Ladda om sidan laddar om sidan` |
| P79 | `LazySection.tsx` | `kunde inte laddas. Kontrollera` -> `kunde inte hämtas. Kontrollera` (extra, D105) | vitest | `visar felrutan när komponenten inte går att ladda` |
| P80 | `LazySection.tsx` | knapptexten `Ladda om sidan` -> `Försök igen` (extra, D105) | vitest | `Ladda om sidan laddar om sidan` |
| P81 | `LazySection.tsx` | `<div className={LOAD_ERROR}>` -> `<div role="alert" className={LOAD_ERROR}>` (extra, D105) | vitest | `felrutan har ingen roll` |
| P82 | `App.tsx` | raden `errorElement: <RouteErrorPage />,` tas bort (extra, D105) | vitest | `en 404-sida som inte laddar ger felsidan` |
| P83 | `RouteErrorPage.tsx` | `documentTitle="Sidan kunde inte laddas \| Grannbo"` -> `documentTitle="Grannbo"` (extra, D105) | vitest | `sätter titeln för felsidan` |
| P84 | `RouteErrorPage.tsx` | `title="Sidan kunde inte laddas"` -> `title="Sidan finns inte"` (extra, D105) | vitest | `visar felsidans texter` |
| P85 | `RouteErrorPage.tsx` | `description="Kontrollera anslutningen och ladda om sidan."` -> `description=""` (extra, D105) | vitest | `visar felsidans texter` |
| P86 | `LandingPage.tsx` | `SCROLL_WAIT_MS = 10_000` -> `SCROLL_WAIT_MS = 9_999` (extra, D105) | vitest | `ger upp efter 10 s om en sektion aldrig laddar` |
| P87 | `LandingPage.tsx` | `SCROLL_WAIT_MS = 10_000` -> `SCROLL_WAIT_MS = 10_001` (extra, D105) | vitest | `ger upp efter 10 s om en sektion aldrig laddar` |
| P88 | `LandingPage.tsx` | `setTimeout(stop, SCROLL_WAIT_MS)` -> `setTimeout(() => undefined, SCROLL_WAIT_MS)` (extra, D105) | vitest | `ger upp efter 10 s om en sektion aldrig laddar` |
| P89 | `LandingPage.tsx` | `clearTimeout(timer);` tas bort (extra, D105) | vitest | `tar bort tidsgränsen när den har rullat` |

`m` för 1.14 är antalet rader i tabellen, alltså m = 89 från andra
varvet (≤ 119, D82; P51–P66 tillkom med D102, P67–P89 med D105; första
varvet hade m = 66). Med `timeout 240` per post är 89 × 240 =
21 360 s < 28 800 s (D97). P67–P69 är regel 1-träffarna för `?:` i
`LoadErrorBoundary`; `LOAD_ERROR` och `LOAD_ERROR_TEXT` ger regel
3-träffarna P71 och P72. Felrutan har ingen ARIA och ger ingen regel
5-träff. `variant="secondary"` är en prop och ingen klasssträng.
`\|` i P83 är tabellens escape för `|`. `10_000` står bara i
`LandingPage.tsx` och i testet, så ankarna i P86 och P87 ger en träff. Diffbasen är fortfarande 36dc8cb: raden med
D99:s effekt är borttagen i diffen och ger ingen detektorträff, och de
två `if` i `scrollToHashWhenLoaded` ger regel 1-träffarna P51 och P53.
`!== null` och `=== null` står inte bland operatorerna i regel 9.
Ingen post har `tsc`. P50 ger ett typfel (`Premises` är ingen
`LazyExoticComponent`), men körs med vitest, som inte typkontrollerar,
så att testet och inte typen fäller den.

Undantag i 1.14 (D101, D102, D103, D105): inga, också i andra varvet.
Regel 1 ger de två `if` i `LandingPage.tsx` (P51, P53; `if` har en träff
per villkor, och grenarna är `return`-satser, inga `?:`) och, från D105,
de tre träffarna för `?:` i `LoadErrorBoundary` (P67–P69).
`App.tsx` och `RouteErrorPage.tsx` har inga villkor, klasser eller ARIA.
`'[aria-busy="true"]'` i
`querySelector` ger ingen regel 5-träff, eftersom den står i en sträng
(5.1, "Detektorn i skriptet", regel 5, D103); loggen `mutationer` ska
alltså inte ha någon rad `REGEL 5 … aria-busy`. Regel 2, 4, 6, 7, 8 och 9 ger
inga träffar: ingen av filerna har standardvärden, `buttonClassName`,
`{...rest}`, `ui/index.ts` eller `??`. `LOCAL_WIDTHS`,
`LOCAL_SIZES`, `PREMISES_TITLE` och fälten i `PREMISES` ger
`INGEN KLASS (D91)`. `className={className}` i `ResponsiveImage.tsx` är en
prop och ingen klasssträng. Ger detektorn ändå en träff som listan inte
täcker, lämnas den till arkitekten.

**Mutationerna i 1.15 (D79, D82, D83, D85, D91, D98, D103, D107).** Skriptet
är `.scratch/1.15/mutate.mjs`, en kopia av 1.14:s skript med listan nedan
och diffbasen 1.14:s sista kodcommit
4ce258c721d7921ec17eec0b1404bfd48d7ea9a0. Reglerna från D98 och D103
gäller. Står ankaret på flera rader efter Prettier, matchar skriptets
ankare filens text, och beskrivningen nedan avgör vilken förekomst som
avses. Diffens filer är K29-urvalet för 1.15. Testnamnen står i 7.4,
"Testerna i 1.15". Testfilen för `ForBoard.tsx` är `ForBoard.test.tsx`.

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| B1 | `ForBoard.tsx` | `mx-auto ` tas bort ur `BOARD_SECTION` (3) | vitest | `sektionen har sina klasser` |
| B2 | `ForBoard.tsx` | ` text-primary-900` tas bort ur `BOARD_TITLE` (3, D107) | vitest | `rubriken har sina klasser` |
| B3 | `ForBoard.tsx` | ` text-neutral-600` tas bort ur `BOARD_INTRO` (3, D107) | vitest | `ingressen har sina klasser` |
| B4 | `ForBoard.tsx` | ` text-primary-900` tas bort ur `BOARD_LIST` (3, D107) | vitest | `listan har sina klasser` |
| B5 | `ForBoard.tsx` | `'flex flex-col gap-8'` -> `'flex-col gap-8'` (3) | vitest | `figurlistan har sina klasser` |
| B6 | `ForBoard.tsx` | `'flex flex-col items-start gap-3'` -> `'flex-col items-start gap-3'` (3) | vitest | `figurerna har sina klasser` |
| B7 | `ForBoard.tsx` | `w-full ` tas bort ur `BOARD_PANEL` (3) | vitest | `illustrationerna har sina klasser` |
| B8 | `ForBoard.tsx` | ` text-white` tas bort ur `BOARD_PANEL_TITLE` (3, D107) | vitest | `illustrationsrubrikerna har sina klasser` |
| B9 | `ForBoard.tsx` | `'flex flex-col divide-y divide-neutral-300'` -> `'flex-col divide-y divide-neutral-300'` (3) | vitest | `radlistorna har sina klasser` |
| B10 | `ForBoard.tsx` | ` text-primary-900` tas bort ur `BOARD_PANEL_ROW` (3, D107) | vitest | `raderna har sina klasser` |
| B11 | `ForBoard.tsx` | ` text-neutral-600` tas bort ur `BOARD_CAPTION` (3, D107) | vitest | `bildtexterna har sina klasser` |
| B12 | `ForBoard.tsx` | `aria-labelledby="for-styrelsen-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| B13 | `ForBoard.tsx` | `id="for-styrelsen-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| B14 | `ForBoard.tsx` | `role="img"` tas bort (5) | vitest | `två illustrationer med role img och aria-label` |
| B15 | `ForBoard.tsx` | `aria-label={illustration.label}` tas bort (5) | vitest | `två illustrationer med role img och aria-label` |
| B16 | `ForBoard.tsx` | `<figcaption` -> `<p` och `</figcaption>` -> `</p>` (extra) | vitest | `figurerna har bildtexten sist` |
| B17 | `ForBoard.tsx` | `<figure` -> `<div` och `</figure>` -> `</div>` (extra) | vitest | `båda illustrationerna har Badge Illustration` |
| B18 | `ForBoard.tsx` | raden `<Badge>{FOR_BOARD.badge}</Badge>` flyttas in i ytan, före `<p className={BOARD_PANEL_TITLE}>` (extra) | vitest | `Badge Illustration står utanför illustrationsytan` |
| B19 | `ForBoard.tsx` | `<Badge>` -> `<Badge variant="accent">` (extra) | vitest | `Badge har sina klasser` |
| B20 | `ForBoard.tsx` | `<h2` -> `<h3` och `</h2>` -> `</h3>` (extra) | vitest | `rubriken är h2 För styrelsen` |
| B21 | `ForBoard.tsx` | `<ul` -> `<ol` och `</ul>` -> `</ol>` (extra) | vitest | `funktionerna i en punktlista i rätt ordning` |
| B22 | `ForBoard.tsx` | `{illustration.title}` -> `{illustration.label}` (extra) | vitest | `illustrationen för tvättstugan visar sina texter` |
| B23 | `ForBoard.tsx` | `{row}` -> `{illustration.title}` (extra) | vitest | `illustrationen för tvättstugan visar sina texter` |
| B24 | `ForBoard.tsx` | `{FOR_BOARD.badge}` -> `{FOR_BOARD.caption}` (extra) | vitest | `båda illustrationerna har Badge Illustration` |
| B25 | `ForBoard.tsx` | `<p className={BOARD_INTRO}>{FOR_BOARD.intro}</p>` tas bort (extra) | vitest | `visar ingressen` |
| B26 | `ForBoard.tsx` | en `<img alt="" src="/x.png" />` läggs till efter `<p className={BOARD_INTRO}>{FOR_BOARD.intro}</p>` (extra) | vitest | `ingen img i sektionen` |
| B27 | `content.ts` | `title: 'För styrelsen'` -> `title: 'Styrelsen'` (extra) | vitest | `FOR_BOARD har texterna i 7.4` |
| B28 | `content.ts` | `'Illustration. Bilden visar` -> `'Bilden visar` (extra) | vitest | `FOR_BOARD har texterna i 7.4` |
| B29 | `content.ts` | `'Festlokal, Lgh 1104'` -> `'Festlokal, Lgh 1103'` (extra) | vitest | `FOR_BOARD har texterna i 7.4` |
| B30 | `LandingPage.tsx` | raden med `<LazySection id="for-styrelsen" … />` tas bort (extra) | vitest | `För styrelsen laddas via LazySection` |
| B31 | `LandingPage.tsx` | `id="for-styrelsen"` -> `id="mobilappen"` (5) | vitest | `reservytan för För styrelsen har min-h-[50rem]` |
| B32 | `LandingPage.tsx` | `minHeightClass="min-h-[50rem]"` -> `minHeightClass="min-h-0"` (extra) | vitest | `reservytan för För styrelsen har min-h-[50rem]` |
| B33 | `LandingPage.tsx` | raderna med `<LazySection id="lokalerna" … />` och `<LazySection id="for-styrelsen" … />` byter plats (extra) | vitest | `För styrelsen ligger efter Lokalerna i main` |
| B34 | `LandingPage.tsx` | konstanten `ForBoard` med `lazy(…)` ersätts med `import { ForBoard } from './sections/ForBoard';` (extra) | vitest | `För styrelsen laddas via LazySection` |

`m` för 1.15 är antalet rader i tabellen, alltså m = 34 (≤ 119, D82).
Ingen post har `tsc`. B34 ger ett typfel (`ForBoard` är ingen
`LazyExoticComponent`) men körs med vitest, som i P50. Regel 3 ger en
träff per konstant i `ForBoard.tsx` (B1–B11), regel 5 fyra träffar i
`ForBoard.tsx` (B12–B15) och en i `LandingPage.tsx` (B31). Regel 1, 2,
4, 6, 7, 8 och 9 ger inga träffar: `.map` är inget villkor, och ingen av
filerna har standardvärden, `buttonClassName`, `cn`, `{...rest}`,
`ui/index.ts` eller `??`. `variant` på `Badge` och fälten i `FOR_BOARD`
är inga klasssträngar (D91). Ankarna i B27–B29 ger en träff var i
`content.ts`: `'Festlokal, Lgh 1104'` och `'Illustration. Bilden visar`
står bara i `FOR_BOARD`, och `title: 'För styrelsen'` bara där.

Undantag i 1.15 (D107): inga. Ger detektorn en träff som listan inte
täcker, lämnas den till arkitekten.

(Mutationerna i 1.16 och 1.17 nedan, alltså M- och Q-tabellerna, är
historik för 1.16:s och 1.17:s bevis. `MobileApp.tsx`, `Pricing.tsx` och
deras konstanter togs bort i 1.18b (A18, A19, D115), så posterna M1–M35,
M49–M53 och Q1–Q35 gäller inga filer efter 1.18b; M36–M48 (`ForBoard`)
och Q36–Q38 (testmiljön) gäller kod som står kvar.)

**Mutationerna i 1.16 (D79, D82, D83, D85, D91, D98, D103, D108).** Skriptet
är `.scratch/1.16/mutate.mjs`, en kopia av 1.15:s skript med listan nedan
och diffbasen 1.15:s sista kodcommit
0d35070ba905af367dfa1faf109f033f733c443f. Reglerna från D98 och D103
gäller. Står ankaret på flera rader efter Prettier, matchar skriptets
ankare filens text, och beskrivningen nedan avgör vilken förekomst som
avses. Diffens filer är K29-urvalet för 1.16. Testnamnen står i 7.5,
"Testerna i 1.16". Testfilerna är `IllustrationFigure.test.tsx`,
`MobileApp.test.tsx`, `ForBoard.test.tsx`, `content.test.ts` och
`LandingPage.test.tsx`.

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| M1 | `IllustrationFigure.tsx` | `'flex flex-col items-start gap-3'` -> `'flex-col items-start gap-3'` i `ILLUSTRATION_FIGURE` (3) | vitest | `figuren har sina klasser` |
| M2 | `IllustrationFigure.tsx` | ` text-neutral-600` tas bort ur `ILLUSTRATION_CAPTION` (3, D108) | vitest | `bildtexten har sina klasser` |
| M3 | `IllustrationFigure.tsx` | `role="img"` tas bort (5) | vitest | `ytan har role img och aria-label` |
| M4 | `IllustrationFigure.tsx` | `aria-label={label}` tas bort (5) | vitest | `ytan har role img och aria-label` |
| M5 | `IllustrationFigure.tsx` | `aria-hidden="true"` på `Badge` (`#1`) tas bort (5, D108) | vitest | `Badge är dold för skärmläsare` |
| M6 | `IllustrationFigure.tsx` | `aria-hidden="true"` på omslaget i ytan (`#2`) tas bort (5, D108) | vitest | `innehållet i ytan är dolt för skärmläsare` |
| M7 | `IllustrationFigure.tsx` | `<figcaption` -> `<p` och `</figcaption>` -> `</p>` (extra) | vitest | `figuren har Badge först, ytan och bildtexten sist` |
| M8 | `IllustrationFigure.tsx` | `<figure` -> `<div` och `</figure>` -> `</div>` (extra) | vitest | `figuren har Badge först, ytan och bildtexten sist` |
| M9 | `IllustrationFigure.tsx` | `className={surfaceClassName}` tas bort (extra) | vitest | `ytan får surfaceClassName` |
| M10 | `IllustrationFigure.tsx` | raden `<Badge aria-hidden="true">{badge}</Badge>` flyttas in i ytan, före omslaget (extra) | vitest | `figuren har Badge först, ytan och bildtexten sist` |
| M11 | `IllustrationFigure.tsx` | `<div aria-hidden="true">{children}</div>` -> `{children}` (extra) | vitest | `innehållet i ytan är dolt för skärmläsare` |
| M12 | `IllustrationFigure.tsx` | `{caption}` -> `{label}` (extra) | vitest | `visar texterna` |
| M13 | `IllustrationFigure.tsx` | `{badge}` -> `{caption}` (extra) | vitest | `visar texterna` |
| M14 | `IllustrationFigure.tsx` | `<Badge aria-hidden="true">` -> `<Badge aria-hidden="true" variant="accent">` (extra) | vitest | `Badge har sina klasser` |
| M15 | `MobileApp.tsx` | `mx-auto ` tas bort ur `APP_SECTION` (3) | vitest | `sektionen har sina klasser` |
| M16 | `MobileApp.tsx` | ` text-primary-900` tas bort ur `APP_TITLE` (3, D108) | vitest | `rubriken har sina klasser` |
| M17 | `MobileApp.tsx` | ` text-neutral-600` tas bort ur `APP_INTRO` (3, D108) | vitest | `ingressen har sina klasser` |
| M18 | `MobileApp.tsx` | ` rounded-xl` tas bort ur `APP_PHONE` (extra, D108; namnet står bara i `surfaceClassName={…}`) | vitest | `telefonen har sina klasser` |
| M19 | `MobileApp.tsx` | `'flex flex-col gap-3'` -> `'flex-col gap-3'` i `APP_NOTIFICATIONS` (3) | vitest | `notislistan har sina klasser` |
| M20 | `MobileApp.tsx` | ` bg-white` tas bort ur `APP_NOTIFICATION` (3, D108) | vitest | `notiserna har sina klasser` |
| M21 | `MobileApp.tsx` | ` text-primary-900` tas bort ur `APP_NOTIFICATION_TITLE` (3, D108) | vitest | `notisrubrikerna har sina klasser` |
| M22 | `MobileApp.tsx` | `'text-sm text-primary-900'` -> `'text-sm'` i `APP_NOTIFICATION_BODY` (3, D108) | vitest | `notistexterna har sina klasser` |
| M23 | `MobileApp.tsx` | `aria-labelledby="mobilappen-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| M24 | `MobileApp.tsx` | `id="mobilappen-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| M25 | `MobileApp.tsx` | `<h2` -> `<h3` och `</h2>` -> `</h3>` (extra) | vitest | `rubriken är h2 Mobilappen` |
| M26 | `MobileApp.tsx` | `{notification.title}` -> `{notification.body}` (extra) | vitest | `notiserna har titeln Grannbo och sina texter` |
| M27 | `MobileApp.tsx` | innehållet i `<p className={APP_NOTIFICATION_BODY}>`, `{notification.body}`, -> `{notification.title}` (extra; inte `key`) | vitest | `notiserna har titeln Grannbo och sina texter` |
| M28 | `MobileApp.tsx` | `badge={MOBILE_APP.badge}` -> `badge={MOBILE_APP.caption}` (extra) | vitest | `figuren har Badge Illustration och bildtexten` |
| M29 | `MobileApp.tsx` | `label={MOBILE_APP.label}` -> `label={MOBILE_APP.caption}` (extra) | vitest | `mockupen har role img och aria-label` |
| M30 | `MobileApp.tsx` | `caption={MOBILE_APP.caption}` -> `caption={MOBILE_APP.label}` (extra) | vitest | `figuren har Badge Illustration och bildtexten` |
| M31 | `MobileApp.tsx` | en `<img alt="" src="/x.png" />` läggs till efter `<p className={APP_INTRO}>{MOBILE_APP.intro}</p>` (extra) | vitest | `ingen img i sektionen` |
| M32 | `MobileApp.tsx` | `surfaceClassName={APP_PHONE}` -> `surfaceClassName=""` (extra) | vitest | `telefonen har sina klasser` |
| M33 | `content.ts` | `title: 'Mobilappen'` -> `title: 'Appen'` (extra) | vitest | `MOBILE_APP har texterna i 7.5` |
| M34 | `content.ts` | `'Ett tvättpass har blivit ledigt i dag'` -> `'Ett tvättpass har blivit ledigt'` (extra) | vitest | `MOBILE_APP har texterna i 7.5` |
| M35 | `content.ts` | `'Illustration av appen.'` -> `'Illustration.'` (extra) | vitest | `MOBILE_APP har texterna i 7.5` |
| M36 | `ForBoard.tsx` | `surfaceClassName={BOARD_PANEL}` -> `surfaceClassName=""` (extra) | vitest | `illustrationerna har sina klasser` |
| M37 | `ForBoard.tsx` | `badge={FOR_BOARD.badge}` -> `badge={FOR_BOARD.caption}` (extra) | vitest | `båda illustrationerna har Badge Illustration` |
| M38 | `ForBoard.tsx` | `label={illustration.label}` -> `label={illustration.title}` (extra) | vitest | `två illustrationer med role img och aria-label` |
| M39 | `ForBoard.tsx` | `caption={FOR_BOARD.caption}` -> `caption={FOR_BOARD.badge}` (extra) | vitest | `figurerna har bildtexten sist` |
| M40 | `ForBoard.tsx` | `mx-auto ` tas bort ur `BOARD_SECTION` (extra; `INTE I DIFFEN`) | vitest | `sektionen har sina klasser` |
| M41 | `ForBoard.tsx` | ` text-primary-900` tas bort ur `BOARD_TITLE` (extra, D107; `INTE I DIFFEN`) | vitest | `rubriken har sina klasser` |
| M42 | `ForBoard.tsx` | ` text-neutral-600` tas bort ur `BOARD_INTRO` (extra, D107; `INTE I DIFFEN`) | vitest | `ingressen har sina klasser` |
| M43 | `ForBoard.tsx` | ` text-primary-900` tas bort ur `BOARD_LIST` (extra, D107; `INTE I DIFFEN`) | vitest | `listan har sina klasser` |
| M44 | `ForBoard.tsx` | `'flex flex-col gap-8'` -> `'flex-col gap-8'` i `BOARD_FIGURES` (extra; `INTE I DIFFEN`) | vitest | `figurlistan har sina klasser` |
| M45 | `ForBoard.tsx` | ` text-white` tas bort ur `BOARD_PANEL_TITLE` (extra, D107; `INTE I DIFFEN`) | vitest | `illustrationsrubrikerna har sina klasser` |
| M46 | `ForBoard.tsx` | `'flex flex-col divide-y divide-neutral-300'` -> `'flex-col divide-y divide-neutral-300'` i `BOARD_PANEL_ROWS` (extra; `INTE I DIFFEN`) | vitest | `radlistorna har sina klasser` |
| M47 | `ForBoard.tsx` | ` text-primary-900` tas bort ur `BOARD_PANEL_ROW` (extra, D107; `INTE I DIFFEN`) | vitest | `raderna har sina klasser` |
| M48 | `ForBoard.tsx` | `w-full ` tas bort ur `BOARD_PANEL` (extra, D108; namnet står bara i `surfaceClassName={…}`) | vitest | `illustrationerna har sina klasser` |
| M49 | `LandingPage.tsx` | raden med `<LazySection id="mobilappen" … />` tas bort (extra) | vitest | `Mobilappen laddas via LazySection` |
| M50 | `LandingPage.tsx` | `id="mobilappen"` -> `id="prisplan"` (5) | vitest | `reservytan för Mobilappen har min-h-[45rem]` |
| M51 | `LandingPage.tsx` | `minHeightClass="min-h-[45rem]"` -> `minHeightClass="min-h-0"` (extra) | vitest | `reservytan för Mobilappen har min-h-[45rem]` |
| M52 | `LandingPage.tsx` | raderna med `<LazySection id="for-styrelsen" … />` och `<LazySection id="mobilappen" … />` byter plats (extra) | vitest | `Mobilappen ligger efter För styrelsen i main` |
| M53 | `LandingPage.tsx` | konstanten `MobileApp` med `lazy(…)` ersätts med `import { MobileApp } from './sections/MobileApp';` (extra) | vitest | `Mobilappen laddas via LazySection` |

`m` för 1.16 är antalet rader i tabellen, alltså m = 53 (≤ 119, D82;
53 × 240 = 12 720 s < 28 800 s). Ingen post har `tsc`; M53 ger ett
typfel men körs med vitest, som P50 och B34. Detektorn ger regel
3-träffar bara för rader som diffen lägger till; för konstanter på
oförändrade rader skriver den `REGEL 3 … -> INTE I DIFFEN`, och de
räknas inte i `REGEL UTAN ID`. Det gällde i 1.16 `ForBoard.tsx`:s
konstanter `BOARD_SECTION` … `BOARD_PANEL` och `APP_PHONE`
(`mutationer-20261126T142508.log`). M40–M48 är därför extra-poster:
de prövar att ForBoards klasser fortfarande når sina element genom
`IllustrationFigure`, och de kördes och fälldes. (Före 1.16:s körning
stod här att regel 3 gäller varje konstant i filerna, "som i 1.15:s
logg"; det stämde inte, eftersom 1.15:s konstanter alla stod på nya
rader.) `APP_PHONE` och `BOARD_PANEL` står bara i `surfaceClassName={…}`
och ger därför `INGEN KLASS (D91 …)` i detektorn; de prövas av M18, M32,
M36 och M48. Regel 5 ger träffarna M3–M6, M23, M24 och M50;
`aria-hidden="true"` står två gånger i `IllustrationFigure.tsx` (`#1`
märket, `#2` omslaget, D93, D98). Regel 1, 2, 4, 6, 7, 8 och 9 ger inga
träffar: `.map` är inget villkor, och ingen av filerna har
standardvärden, `buttonClassName`, `cn`, `{...rest}`, `ui/index.ts` eller
`??`.

Undantag i 1.16 (D108): inga. Ger detektorn en träff som listan inte
täcker, lämnas den till arkitekten.

**Mutationerna i 1.17 (D79, D82, D83, D85, D91, D98, D103, D110, D111).** Skriptet
är `.scratch/1.17/mutate.mjs`, en kopia av 1.16:s skript med listan nedan
och diffbasen 1.16:s sista kodcommit
15cfc5be82e5c7825456ad66bdcdbd526ec53b30. Reglerna från D98 och D103
gäller, och detektorn läser bara tillagda rader för regel 3 (`INTE I
DIFFEN`, som i 1.16). Står ankaret på flera rader efter Prettier, matchar
skriptets ankare filens text, och beskrivningen nedan avgör vilken
förekomst som avses. Diffens filer är K29-urvalet för 1.17. Testnamnen
står i 7.6, "Testerna i 1.17". Testfilerna är `Pricing.test.tsx`,
`content.test.ts`, `LandingPage.test.tsx` och `setup.test.ts` (D111).

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| Q1 | `Pricing.tsx` | `mx-auto ` tas bort ur `PRICING_SECTION` (3) | vitest | `sektionen har sina klasser` |
| Q2 | `Pricing.tsx` | `'flex flex-wrap items-center gap-3'` -> `'flex-wrap items-center gap-3'` i `PRICING_HEADER` (3) | vitest | `rubrikraden har sina klasser` |
| Q3 | `Pricing.tsx` | ` text-primary-900` tas bort ur `PRICING_TITLE` (3, D110) | vitest | `rubriken har sina klasser` |
| Q4 | `Pricing.tsx` | ` text-neutral-600` tas bort ur `PRICING_INTRO` (3, D110) | vitest | `exempeltexten har sina klasser` |
| Q5 | `Pricing.tsx` | `'mt-10 grid gap-8 md:grid-cols-3'` -> `'grid gap-8 md:grid-cols-3'` i `PRICING_LIST` (3) | vitest | `listan har sina klasser` |
| Q6 | `Pricing.tsx` | `'flex flex-col gap-4'` -> `'flex-col gap-4'` i `PRICING_CARD` (3) | vitest | `korten har sina klasser` |
| Q7 | `Pricing.tsx` | ` text-primary-900` tas bort ur `PRICING_NAME` (3, D110) | vitest | `namnen har sina klasser` |
| Q8 | `Pricing.tsx` | ` text-primary-900` tas bort ur `PRICING_PRICE` (3, D110) | vitest | `priserna har sina klasser` |
| Q9 | `Pricing.tsx` | ` text-neutral-600` tas bort ur `PRICING_FEATURES` (3, D110) | vitest | `punktlistorna har sina klasser` |
| Q10 | `Pricing.tsx` | `aria-labelledby="prisplan-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| Q11 | `Pricing.tsx` | `id="prisplan-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| Q12 | `Pricing.tsx` | `<Badge variant="accent">` -> `<Badge>` (extra) | vitest | `Badge har sina klasser` |
| Q13 | `Pricing.tsx` | `as="li"` -> `as="div"` (extra) | vitest | `nivåerna är kort i en lista` |
| Q14 | `Pricing.tsx` | `<h2` -> `<h3` och `</h2>` -> `</h3>` (extra) | vitest | `rubriken är h2 Prisplan` |
| Q15 | `Pricing.tsx` | `<h3 className={PRICING_NAME}>{tier.name}</h3>` -> `<h4 className={PRICING_NAME}>{tier.name}</h4>` (extra) | vitest | `namnen är h3 i tabellens ordning` |
| Q16 | `Pricing.tsx` | `{tier.price}` -> `{tier.name}` (extra) | vitest | `priserna i tabellens ordning` |
| Q17 | `Pricing.tsx` | `>{feature}<` -> `>{tier.name}<` (extra; inte `key`) | vitest | `punkterna i tabellens ordning` |
| Q18 | `Pricing.tsx` | `{PRICING.badge}` -> `{PRICING.title}` (extra) | vitest | `Badge Exempel står efter rubriken` |
| Q19 | `Pricing.tsx` | raden `<Badge variant="accent">{PRICING.badge}</Badge>` flyttas in i h2, direkt efter `{PRICING.title}` (extra) | vitest | `Badge Exempel står efter rubriken` |
| Q20 | `Pricing.tsx` | `<p className={PRICING_INTRO}>{PRICING.intro}</p>` tas bort (extra) | vitest | `visar exempeltexten` |
| Q21 | `Pricing.tsx` | en `<button type="button">Välj</button>` läggs till efter `<p className={PRICING_PRICE}>{tier.price}</p>` (extra) | vitest | `sektionen har ingen länk och ingen knapp` |
| Q22 | `Pricing.tsx` | en `<a href="/demo">Välj</a>` läggs till efter `<p className={PRICING_PRICE}>{tier.price}</p>` (extra) | vitest | `sektionen har ingen länk och ingen knapp` |
| Q23 | `Pricing.tsx` | en `<input aria-label="Antal" />` läggs till efter `<p className={PRICING_PRICE}>{tier.price}</p>` (extra) | vitest | `ingen form och ingen input i sektionen` |
| Q24 | `Pricing.tsx` | en `<form aria-label="Köp" />` läggs till efter `<p className={PRICING_PRICE}>{tier.price}</p>` (extra) | vitest | `ingen form och ingen input i sektionen` |
| Q25 | `content.ts` | `title: 'Prisplan'` -> `title: 'Priser'` (extra) | vitest | `PRICING har texterna i 7.6` |
| Q26 | `content.ts` | `badge: 'Exempel'` -> `badge: 'Demo'` (extra) | vitest | `PRICING har texterna i 7.6` |
| Q27 | `content.ts` | `'Exempel på prissättning` -> `'Prissättning` (extra) | vitest | `PRICING har texterna i 7.6` |
| Q28 | `content.ts` | `'490 kr/mån'` -> `'490 kr'` (extra) | vitest | `PRICING har texterna i 7.6` |
| Q29 | `content.ts` | `'Pris på förfrågan'` -> `'Pris på begäran'` (extra) | vitest | `PRICING har texterna i 7.6` |
| Q30 | `content.ts` | `'Mobilapp med notiser'` -> `'Mobilapp'` (extra) | vitest | `PRICING har texterna i 7.6` |
| Q31 | `LandingPage.tsx` | raden med `<LazySection id="prisplan" … />` tas bort (extra) | vitest | `Prisplan laddas via LazySection` |
| Q32 | `LandingPage.tsx` | `id="prisplan"` -> `id="vanliga-fragor"` (5) | vitest | `reservytan för Prisplan har min-h-[35rem]` |
| Q33 | `LandingPage.tsx` | `minHeightClass="min-h-[35rem]"` -> `minHeightClass="min-h-0"` (extra) | vitest | `reservytan för Prisplan har min-h-[35rem]` |
| Q34 | `LandingPage.tsx` | raderna med `<LazySection id="mobilappen" … />` och `<LazySection id="prisplan" … />` byter plats (extra) | vitest | `Prisplan ligger efter Mobilappen i main` |
| Q35 | `LandingPage.tsx` | konstanten `Pricing` med `lazy(…)` ersätts med `import { Pricing } from './sections/Pricing';` (extra) | vitest | `Prisplan laddas via LazySection` |
| Q36 | `setup.ts` | `const ASYNC_UTIL_TIMEOUT_MS = 5_000;` -> `const ASYNC_UTIL_TIMEOUT_MS = 1_000;` (extra, D111) | vitest | `find och waitFor väntar högst 5000 ms` |
| Q37 | `setup.ts` | raden `configure({ asyncUtilTimeout: ASYNC_UTIL_TIMEOUT_MS });` tas bort (extra, D111) | vitest | `find och waitFor väntar högst 5000 ms` |
| Q38 | `vite.config.ts` | raden `testTimeout: TEST_TIMEOUT_MS,` tas bort (extra, D111; egen testfil `setup.test.ts`) | vitest | `ett test får högst 20000 ms` |

`m` för 1.17 är antalet rader i tabellen, alltså m = 38 (Q1–Q38; m = 35
före D111; ≤ 119, D82; 38 × 240 = 9 120 s < 28 800 s). **Egen testfil
för Q36–Q38 (D111):** `setup.ts` -> `setup.test.ts` följer regeln.
`vite.config.ts` har ingen egen testfil, och dess gräns prövas av
`src/test/setup.test.ts`; skriptet får därför tabellen
`EGEN_TESTFIL = { 'vite.config.ts': 'src/test/setup.test.ts' }`, som går
före namnregeln, och Q38 kräver `EGEN TESTFIL setup.test.ts: ja`. Q38
körs i kopian av `web/` som de andra posterna (`vite.config.ts` finns
där). Regel 1–9 ger inga träffar i `setup.ts` (inga villkor,
standardvärden, klasser eller ARIA), så Q36 och Q37 är extra-poster.
Från D113 ligger `setup.ts` utanför K29-urvalet och därmed utanför
diffen som detektorn läser; Q36–Q38 körs ändå, som extra-poster, och m
= 38 står kvar. Byggarens `DIFF_FILES = [PR, CT, LP]` i
`.scratch/1.17/mutate.mjs` (tidigare `[PR, CT, LP, ST]`) följer det och
är godkänd (D113).
Under Q36 och Q37 kan också andra test falla, eftersom gränsen gäller
hela sviten; de räknas som test som mutationen kan påverka (D109). Ingen post har `tsc`; Q31 och Q35 ger
typ- eller lintfel (oanvänd eller fel typ på `Pricing`) men körs med
vitest, som P50, B34 och M53. Regel 3 ger en träff per konstant i
`Pricing.tsx` (Q1–Q9), eftersom alla står på nya rader och varje namn
står i ett `className={…}`, också `PRICING_CARD` på `Card`. Regel 5 ger
`aria-labelledby` och `id` i `Pricing.tsx` (Q10, Q11) och `id="prisplan"`
i `LandingPage.tsx` (Q32). Regel 1, 2, 4, 6, 7, 8 och 9 ger inga
träffar: `.map` är inget villkor, och ingen av filerna har standardvärden,
`buttonClassName`, `cn`, `{...rest}`, `ui/index.ts` eller `??`. `variant`
och `as` på delade komponenter och fälten i `PRICING` är inga
klasssträngar (D91); `variant` och `as` prövas av Q12 och Q13 (LARDOMAR
2026-11-24, P5, 1.5b, props till delade komponenter), och "ingen knapp,
ingen länk, ingen `<form>`, ingen `<input>`" av Q21–Q24 (element som inte
ska finnas). Ankarna i Q25–Q30 ger en träff var i `content.ts`. Ankaret
`{tier.price}` står en gång, `>{feature}<` en gång (inte i `key={feature}`)
och `{PRICING.badge}` en gång i `Pricing.tsx`. Q32 byter till ett
`SectionId` som ingen sektion använder i 1.17, så att typen godtar
mutanten och bara testet fäller den.

Undantag i 1.17 (D110): inga. Ger detektorn en träff som listan inte
täcker, lämnas den till arkitekten.

**Mutationerna i 1.18 (D79, D82, D83, D85, D91, D98, D103, D114).** Skriptet
är `.scratch/1.18/mutate.mjs`, en kopia av 1.17:s skript med listan nedan,
diffbasen 1.17:s sista kodcommit
9dd51e59792564413c024b49e2d169e89b8daa86 och `DIFF_FILES` för K29-urvalet
för 1.18 (`Faq.tsx`, `content.ts`, `LandingPage.tsx`). Tabellen
`EGEN_TESTFIL` från 1.17 behövs inte och tas bort, eftersom ingen post
gäller `vite.config.ts`. Reglerna från D98 och D103 gäller, och detektorn
läser bara tillagda rader för regel 3 (`INTE I DIFFEN`, som i 1.16 och
1.17). Står ankaret på flera rader efter Prettier, matchar skriptets
ankare filens text, och beskrivningen nedan avgör vilken förekomst som
avses. Testnamnen står i 7.7, "Testerna i 1.18". Testfilerna är
`Faq.test.tsx`, `content.test.ts` och `LandingPage.test.tsx`. Id-bokstaven
är `Y`, som ingen tidigare tabell i filen använder (sökningen
`\b(E|Y|Z|J|O|I)[0-9]{1,2}\b` i `docs/` gav 2026-11-29 inga träffar).

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| Y1 | `Faq.tsx` | `mx-auto ` tas bort ur `FAQ_SECTION` (3) | vitest | `sektionen har sina klasser` |
| Y2 | `Faq.tsx` | ` text-primary-900` tas bort ur `FAQ_HEADING` (3, D114) | vitest | `rubriken har sina klasser` |
| Y3 | `Faq.tsx` | `const FAQ_ITEMS = 'mt-10';` -> `const FAQ_ITEMS = '';` (3) | vitest | `listan har sina klasser` |
| Y4 | `Faq.tsx` | `const FAQ_ANSWER = 'text-neutral-600';` -> `const FAQ_ANSWER = '';` (3, D114) | vitest | `svaren har sina klasser` |
| Y5 | `Faq.tsx` | `aria-labelledby="vanliga-fragor-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| Y6 | `Faq.tsx` | `id="vanliga-fragor-rubrik"` tas bort (5) | vitest | `sektionen heter som rubriken` |
| Y7 | `Faq.tsx` | `headingLevel={3}` -> `headingLevel={4}` (extra) | vitest | `frågorna är h3 i tabellens ordning` |
| Y8 | `Faq.tsx` | `<h2` -> `<h3` och `</h2>` -> `</h3>` (extra) | vitest | `rubriken är h2 Vanliga frågor` |
| Y9 | `Faq.tsx` | `title: item.question` -> `title: item.answer` (extra) | vitest | `frågorna är h3 i tabellens ordning` |
| Y10 | `Faq.tsx` | `{item.answer}` -> `{item.question}` (extra) | vitest | `svaren i tabellens ordning` |
| Y11 | `Faq.tsx` | `<p className={FAQ_ANSWER}>` -> `<span className={FAQ_ANSWER}>` och `</p>` -> `</span>` (extra) | vitest | `svaren i tabellens ordning` |
| Y12 | `Faq.tsx` | `{item.answer}` -> `{item.answer}<a href="/demo">Prova demon</a>` (extra) | vitest | `sektionen har inga länkar och bara frågornas knappar` |
| Y13 | `Faq.tsx` | en `<button type="button">Logga in</button>` läggs till direkt efter `</h2>` (extra) | vitest | `sektionen har inga länkar och bara frågornas knappar` |
| Y14 | `Faq.tsx` | en `<form aria-label="Fråga" />` läggs till direkt efter `</h2>` (extra) | vitest | `ingen form och ingen input i sektionen` |
| Y15 | `Faq.tsx` | en `<input aria-label="Sök" />` läggs till direkt efter `</h2>` (extra) | vitest | `ingen form och ingen input i sektionen` |
| Y16 | `Faq.tsx` | `{FAQ.title}` -> `Frågor` (extra) | vitest | `rubriken är h2 Vanliga frågor` |
| Y17 | `Faq.tsx` | `FAQ.items.map(` -> `FAQ.items.slice(1).map(` (extra) | vitest | `frågorna är h3 i tabellens ordning` |
| Y18 | `content.ts` | `title: 'Vanliga frågor'` -> `title: 'Frågor'` (extra) | vitest | `FAQ har texterna i 7.7` |
| Y19 | `content.ts` | `question: 'Hur loggar jag in?'` -> `question: 'Hur loggar jag in'` (extra) | vitest | `FAQ har texterna i 7.7` |
| Y20 | `content.ts` | `'Med BankID. Inloggningen` -> `'Med e-legitimation. Inloggningen` (extra) | vitest | `FAQ har texterna i 7.7` |
| Y21 | `content.ts` | `id: 'nasta-vecka'` -> `id: 'nasta-veckan'` (extra) | vitest | `FAQ har texterna i 7.7` |
| Y22 | `content.ts` | `högst 2 tvättpass per vecka` -> `högst 3 tvättpass per vecka` (extra) | vitest | `FAQ har texterna i 7.7` |
| Y23 | `content.ts` | `kl. 00:00` -> `kl. 08:00` (extra) | vitest | `FAQ har texterna i 7.7` |
| Y24 | `content.ts` | `30 min innan passet` -> `1 h innan passet` (extra) | vitest | `FAQ har texterna i 7.7` |
| Y25 | `LandingPage.tsx` | raden med `<LazySection id="vanliga-fragor" … />` tas bort (extra) | vitest | `Vanliga frågor laddas via LazySection` |
| Y26 | `LandingPage.tsx` | `id="vanliga-fragor"` -> `id="prisplan"` (5) | vitest | `reservytan för Vanliga frågor har min-h-[55rem]` |
| Y27 | `LandingPage.tsx` | `minHeightClass="min-h-[55rem]"` -> `minHeightClass="min-h-0"` (extra) | vitest | `reservytan för Vanliga frågor har min-h-[55rem]` |
| Y28 | `LandingPage.tsx` | raderna med `<LazySection id="prisplan" … />` och `<LazySection id="vanliga-fragor" … />` byter plats (extra) | vitest | `Vanliga frågor ligger efter Prisplan i main` |
| Y29 | `LandingPage.tsx` | konstanten `Faq` med `lazy(…)` ersätts med `import { Faq } from './sections/Faq';` (extra) | vitest | `Vanliga frågor laddas via LazySection` |

`m` för 1.18 är antalet rader i tabellen, alltså m = 29 (Y1–Y29; ≤ 119,
D82; 29 × 240 = 6 960 s < 28 800 s). Ingen post har `tsc`; Y25 och Y29
ger typ- eller lintfel (oanvänd eller fel typ på `Faq`) men körs med
vitest, som P50, B34, M53, Q31 och Q35. Regel 3 ger en träff per
konstant i `Faq.tsx` (Y1–Y4), eftersom alla står på nya rader och varje
namn står i ett `className={…}`; `FAQ_ITEMS` och `FAQ_ANSWER` har en
enda klass, som tas bort (D84). Regel 5 ger `aria-labelledby` och `id` i
`Faq.tsx` (Y5, Y6) och `id="vanliga-fragor"` i `LandingPage.tsx` (Y26).
Regel 1, 2, 4, 6, 7, 8 och 9 ger inga träffar: `.map` är inget villkor,
och ingen av filerna har standardvärden, `buttonClassName`, `cn`,
`{...rest}`, `ui/index.ts` eller `??`. `headingLevel` och `items` på
`Accordion` är props till en delad komponent och fälten i `FAQ` texter,
inga klasssträngar (D91); `headingLevel` prövas av Y7 (LARDOMAR
2026-11-24, P5, 1.5b, props till delade komponenter), och "ingen länk,
ingen annan knapp än frågorna, ingen `<form>`, ingen `<input>`" av
Y12–Y15 (element som inte ska finnas). `id: item.id` får ingen post:
`id` är bara Reacts nyckel i `Accordion` (6.8, D85) och hamnar aldrig i
DOM:en, så en mutant med en annan unik nyckel beter sig som koden, och
regel 1–9 ger ingen träff på raden. Ankarna i Y18–Y24 ger en träff var i
`content.ts`; i `Faq.tsx` står `{item.answer}`, `{FAQ.title}`,
`FAQ.items.map(`, `title: item.question`, `headingLevel={3}`, `<h2`,
`</h2>`, `<p className={FAQ_ANSWER}>` och `</p>` en gång var. Y12 och Y10
har samma ankare men är var sin post, en i taget mot en ren kopia. Y26
byter till ett `SectionId` som redan används, så att typen godtar
mutanten: `document.getElementById('vanliga-fragor')` blir då `null`, och
bara testet fäller den. (Ersatt av A19 i 1.18b, D115: Y26 och Y28 gäller
`prisplan`, som inte finns efter 1.18b; motsvarande poster för 1.18b är Z1
och Z2 i "Mutationerna i 1.18b".)

Undantag i 1.18 (D114): inga. Ger detektorn en träff som listan inte
täcker, lämnas den till arkitekten.

**Mutationerna i 1.18b (D79, D82, D83, D91, D98, D103, D115).** Skriptet
är `.scratch/1.18b/mutate.mjs`, en kopia av 1.18:s skript med listan
nedan, diffbasen 1.18:s sista kodcommit
1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf och `DIFF_FILES` för K29-urvalet
för 1.18b (`content.ts`, `LandingPage.tsx`). Reglerna från D98 och D103
gäller, och detektorn läser bara tillagda rader för regel 3. Testfilerna
är `content.test.ts` och `LandingPage.test.tsx`. Id-bokstaven är `Z`, som
ingen tidigare tabell i filen använder (sökningen
`\b(E|Y|Z|J|O|I)[0-9]{1,2}\b` i `docs/` gav 2026-11-29 bara `Y`-posterna
från 1.18). Paketet tar mest bort kod, och en borttagning har inget
villkor att mutera; posterna prövar därför att det som är kvar har rätt
ordning och att det borttagna inte kan komma tillbaka utan att ett test
faller.

| Id | Fil | Mutation (regel) | Körs med | Fall |
|----|-----|------------------|----------|------|
| Z1 | `LandingPage.tsx` | raderna med `<LazySection id="for-styrelsen" … />` och `<LazySection id="vanliga-fragor" … />` byter plats (extra) | vitest | `Vanliga frågor ligger efter För styrelsen i main` |
| Z2 | `LandingPage.tsx` | raden med `<LazySection id="vanliga-fragor" … />` tas bort (extra) | vitest | `Vanliga frågor laddas via LazySection` |
| Z3 | `LandingPage.tsx` | `<section aria-label="Mobilappen"><h2>Mobilappen</h2></section>` läggs till direkt efter `<Hero />` (extra) | vitest | `main har bara sektionerna som finns, i ordning` |
| Z4 | `LandingPage.tsx` | `<section aria-label="Prisplan"><h2>Prisplan</h2></section>` läggs till direkt före `</main>` (extra) | vitest | `main har bara sektionerna som finns, i ordning` |
| Z5 | `content.ts` | `'for-styrelsen' \| 'vanliga-fragor';` -> `'for-styrelsen' \| 'mobilappen' \| 'vanliga-fragor';` (extra) | tsc | `TS2578` |
| Z6 | `content.ts` | `'for-styrelsen' \| 'vanliga-fragor';` -> `'for-styrelsen' \| 'prisplan' \| 'vanliga-fragor';` (extra) | tsc | `TS2578` |
| Z7 | `content.ts` | `'Grannbo är ett portfolioprojekt, och det går inte att betala för något.'` -> `'Grannbo är ett portfolioprojekt. Prisplanen på sidan är ett exempel för en fiktiv produkt, och det går inte att betala för något.'` (extra) | vitest | `FAQ har texterna i 7.7` |
| Z8 | `content.ts` | en post `{ id: 'appen', question: 'Finns det en app?', answer: 'Ja.' },` läggs till sist i `FAQ.items`, alltså före den sista förekomsten av `  ],` i filen (extra) | vitest | `FAQ har texterna i 7.7` |

(`\|` i tabellen är tabellens escape för `|`.) `m` för 1.18b är antalet
rader i tabellen, alltså m = 8 (Z1–Z8; ≤ 119, D82; 8 × 240 = 1 920 s <
28 800 s). Z5 och Z6 körs med `tsc` (D80): `@ts-expect-error` i testet
`SectionId har bara sektionerna som finns` blir oanvänt och ger
`error TS2578: Unused '@ts-expect-error' directive.` i `content.test.ts`,
som då ska stå bland filerna i felraderna (egen testfil). Ankaret
`'for-styrelsen' | 'vanliga-fragor';` står
exakt en gång i `content.ts`, på andra raden av `SectionId` i
Prettiers enradsform (7.12); mutanten behöver inte klara Prettier,
eftersom posten bara körs med `tsc`. Före körningen kontrollerar
skriptet ankaret som för alla poster (en träff). Z3 och Z4 ger en
region med namnet `Mobilappen` respektive `Prisplan` i `main`. Ankaret i
Z7 står en gång i `content.ts`. Z8:s ankare: `FAQ` är sista konstanten i
filen, så den sista förekomsten av en rad som bara är `  ],` avslutar
`FAQ.items`. Regel 1–9 ger inga träffar som kräver en post: diffen i
`LandingPage.tsx` tar bara bort rader, och de tillagda raderna i
`content.ts` är det nya svaret och raden
`  'sa-fungerar-det' | 'lokalerna' | 'for-styrelsen' | 'vanliga-fragor';`,
som regel 3 skriver som `INGEN KLASS (D91 …)`. `detektor-prov` lägger in `<i id="for-styrelsen" />`
för att få en regel 5-träff i diffen.

Undantag i 1.18b (D115): inga. Ger detektorn en träff som listan inte
täcker, lämnas den till arkitekten.

**Kontrollen av skripten i 1.5** (arbetskatalog `web/`, Git Bash):
- K26 `format` körs, och därefter ger K9 `format:check` EXIT=0.
- K25 `preview`: efter K10 startas
  `timeout 60 npm run preview > ../.scratch/preview.log 2>&1 &`, och efter att
  servern svarat ger
  `curl.exe -s -o /dev/null -w "%{http_code}" --max-time 10 http://localhost:4173/`
  utdata `200`.
- K24 `dev`: på samma sätt med
  `timeout 60 npm run dev -- --port <ledig port> --strictPort > ../.scratch/dev.log 2>&1 &`
  och `curl.exe … http://localhost:<samma port>/` med utdata `200`. Porten
  väljs bland lediga portar; `--strictPort` gör att Vite avbryter i stället för
  att byta port, så att ett 200 från en annan server på porten inte kan räknas
  som godkänt.

**Innehåll som 1.5 skapar** (ordagrant där innehåll anges):

- `web/.prettierrc.json`: `{ "singleQuote": true }`. Inställningen gäller även
  CSS, så CSS-importer skrivs med enkla citattecken.
- `web/src/styles/index.css`: `@import 'tailwindcss';` (1.7 ger filen det
  slutliga innehållet i 4.6).
- `web/src/test/setup.ts`: bara raden `import '@testing-library/jest-dom/vitest';`.
  Stubbar för `matchMedia` och `IntersectionObserver` läggs inte här, utan i
  varje testfil som behöver dem, med start i den uppgift som först behöver dem
  (1.12 respektive 1.13). Skäl i D42. 1.8 ger filen det slutliga innehållet i
  "`setup.ts` från 1.8" nedan (D60).

**`setup.ts` från 1.8 (D60).** `web/src/test/setup.ts`, hela innehållet
ordagrant:

```ts
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest körs utan globals (vite.config.ts), så Testing Library registrerar
// ingen städning själv. Den görs här, en gång för alla testfiler.
afterEach(cleanup);
```

Samtidigt tas städningen bort ur `src/components/brand/Logo.test.tsx`: raden
`afterEach(cleanup);`, kommentaren ovanför den (ankare: `Vitest körs utan
globals, så Testing Library`), `cleanup` ur importen från
`@testing-library/react` och `afterEach` ur importen från `vitest`. Inget
annat i testfilen ändras. `vite.config.ts` ändras inte (inget `globals: true`).
Beviset:
- efter ändringen ger K8-K11 och K29 (samma urval som i 1.8) EXIT=0 i `web/`,
  och K11 har samma antal testfiler och test som i 1.8 (avsnitt 12);
- i en kopia av `web/` under `.scratch/`:
  `mutation: afterEach(cleanup); -> (raden borttagen ur setup.ts) ger EXIT=<kod>`
  med K11, där koden ska vara ≠ 0 och `Logo.test.tsx` ska vara bland de
  fallerade filerna.
Ger K11 fel i en testfil med `// @vitest-environment node` (setup-filen körs
också där) ändras inte innehållet på egen hand; det lämnas tillbaka till
arkitekten med utdatan.
- `web/src/App.tsx`: namngiven export `App` som renderar `<h1>Grannbo</h1>`.
  `App.test.tsx` kontrollerar `getByRole('heading', { level: 1, name: 'Grannbo' })`.
  1.5b ersätter innehållet med routern.
- `web/index.html`: `<html lang="sv">`, `<meta charset="utf-8">`,
  `<meta name="viewport" content="width=device-width, initial-scale=1">` och
  `<title>` enligt 7.10. Övriga rader i 7.10 läggs till i 1.8 (favicon), 1.12
  (preload) och 1.21 (resten).
- `web/src/main.tsx`: renderar `<App />` inom `StrictMode` med `createRoot`,
  importerar `./styles/index.css` och `{ App }` från `./App` utan filändelse.
  1.7 lägger till typsnittsimporterna; det slutliga innehållet står i 4.6.
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`: de tre filerna
  från create-vite 9.3.4 (mallen `react-ts`). Oxlint och `.oxlintrc.json` från
  mallen tas bort och ersätts av ESLint. Alternativ som TypeScript 6.0.3 inte
  stöder justeras, och byggaren redovisar varje avvikelse från mallen.
  `"strict": true` ska finnas. Det är standard i TypeScript 6.0.3 men skrivs
  ut uttryckligen, så att det inte beror på kompilatorns standardvärde.
  1.7 ändrar `tsconfig.json` och `tsconfig.node.json` och skapar
  `tsconfig.test.json`; det slutliga innehållet i varje tsconfig-fil står under
  "Typkontroll och lint av alla kataloger (1.7)" nedan.
- `web/eslint.config.js`, i den här ordningen: `globalIgnores([...])` enligt
  listan ovan; `js.configs.recommended`; `tseslint.configs.recommended` (inte
  type-checked); `jsxA11y.flatConfigs.strict`;
  `reactHooks.configs.flat.recommended`; `reactRefresh.configs.vite`;
  `languageOptions.globals` = `globals.browser`; `eslint-config-prettier` sist.
  Konfigurationsobjektet med TS/React-reglerna har `files: ['**/*.{ts,tsx}']`.
  1.7 lägger till ett objekt för `.js`/`.mjs`; det slutliga innehållet står
  under "Typkontroll och lint av alla kataloger (1.7)" nedan.

**Typkontroll och lint av alla kataloger (1.7).** Varje katalog och fil under
`web/` som innehåller `.ts`/`.tsx` ingår i `include` i exakt en tsconfig som
`tsc -b` (K10) bygger:

| Katalog/fil | tsconfig | Varför just den |
|-------------|----------|-----------------|
| `src/` | `tsconfig.app.json` | Webbläsarkod och komponenttester (jsdom) |
| `vite.config.ts`, `playwright.config.ts` | `tsconfig.node.json` | Konfigurationsfiler som körs av Node |
| `tests/`, `e2e/` | `tsconfig.test.json` | Testkod som körs av Vitest i Node respektive Playwright: behöver Node-typer (`node:fs`, `process`) och DOM-typer (`DOMParser` i `seo-meta.test.ts`, `document` i `page.evaluate` i `e2e/`) |

Inget eget typkontrollskript och inget eget CI-steg: `npm run build` (K10,
`tsc -b && vite build`) bygger alla projekt i `references` och körs redan i
CI-jobbet `web` (5.4). Filer i `tests/` och `e2e/` använder inga
jest-dom-matchare (de renderar inga komponenter, avsnitt 1); behövs det
lämnas det tillbaka till arkitekten.

`web/tsconfig.json`, hela innehållet ordagrant:

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" },
    { "path": "./tsconfig.test.json" }
  ]
}
```

`web/tsconfig.app.json`, hela innehållet ordagrant (oförändrat från 1.5):

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "module": "esnext",
    "types": ["vite/client"],
    "allowArbitraryExtensions": true,
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

`web/tsconfig.node.json`, hela innehållet ordagrant (ändringen mot 1.5 är
bara `include`):

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023"],
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts", "playwright.config.ts"]
}
```

`web/tsconfig.test.json` (ny i 1.7), hela innehållet ordagrant:

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.test.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "module": "esnext",
    "types": ["node", "vite/client"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["tests", "e2e"]
}
```

`"jsx": "react-jsx"` och `vite/client` finns med för att en fil i `tests/` som
importerar en modul i `src/` drar in den modulens importer (`.tsx`, `?raw`).
`playwright.config.ts` och `e2e/` skapas i 1.22; `include` är ett
mönster, och en post som inte matchar något är inget fel så länge projektet har
minst en annan indatafil. `tsconfig.test.json` checkas in i samma commit som
den första filen i `tests/`, eftersom ett projekt helt utan indatafiler ger
TS18003. Belägg (byggarens körning i en kopia, 1.7-förstudien 2026-11-20):
utan filer i `tests/` gav `tsc -b`
`error TS18003: No inputs were found in config file '.../tsconfig.test.json'`
och EXIT=2; en `include`-post utan träff, med andra indatafiler i projektet,
gav EXIT=0.

`web/eslint.config.js`, hela innehållet ordagrant (ändringen mot 1.5 är det
andra konfigurationsobjektet med `files: ['**/*.{js,mjs}']`):

```js
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import eslintConfigPrettier from 'eslint-config-prettier';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    'dist',
    '.lighthouse',
    '.e2e-output',
    'playwright-report',
    'test-results',
    'coverage',
    'public/media',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      jsxA11y.flatConfigs.strict,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['**/*.{js,mjs}'],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: globals.node,
    },
  },
  eslintConfigPrettier,
]);
```

Objektet för `.js`/`.mjs` gäller `eslint.config.js` (från 1.7) och
`scripts/**/*.mjs` (från 1.12 och 1.23). Alla `.js`/`.mjs` under `web/` som inte är ignorerade
körs i Node, därför `globals.node` och inte `globals.browser`.

**Beviset i 1.7** (arbetskatalog repo-roten, Git Bash, i en kopia under
`.scratch/`, aldrig i `web/`):

- K27, typkontrollens täckning. Kopiera med `rm -rf .scratch/tc && cp -r web .scratch/tc`.
  Lägg för varje rad nedan till sonden, kör `(cd .scratch/tc && timeout 600 npm run build)`,
  kräv EXIT≠0 och att utdatan innehåller `TS2322` och filens sökväg, och ta
  sedan bort sonden innan nästa rad. Sonden är raden
  `export const typeErrProbe: number = 'text';`.

  | Fall | Var sonden läggs |
  |------|------------------|
  | `src/` | ny fil `src/typeerr.ts` |
  | `tests/` | ny fil `tests/typeerr.test.ts` |
  | `e2e/` | ny fil `e2e/typeerr.spec.ts` |
  | `vite.config.ts` | sist i `vite.config.ts` |
  | `playwright.config.ts` | ny fil `playwright.config.ts` med sonden och `export default {};` |

  Redovisa per fall sista raderna och `EXIT=<kod>` ordagrant. Därefter körs
  K8–K11 i det riktiga `web/` med EXIT=0.
- K28, lint av `.js`/`.mjs`. I samma kopia: skapa
  `scripts/probe.mjs` med de två raderna `const unusedProbe = 1;` och
  `console.log(process.argv.length);`, kör `(cd .scratch/tc && timeout 300 npm run lint)`,
  och kräv EXIT≠0, att utdatan innehåller `no-unused-vars` för `unusedProbe`
  och att den **inte** innehåller `no-undef` (Node-globalen `process` är känd).
  Redovisa utdatan och `EXIT=<kod>` ordagrant.
- Spärren mot externa typsnittsvärdar. I samma kopia, efter att sonderna ovan
  tagits bort: mutationerna i 4.3 (under `fonts-local.test.ts`), en i taget.
  Redovisa per mutation sista raderna och `EXIT=<kod>` ordagrant.
- Kopian `.scratch/tc` tas bort efteråt (`rm -rf .scratch/tc`).

Utfallen av beviset i 1.7 står i avsnitt 12 (K27, K28 och "Spärren mot
externa typsnittsvärdar, M1–M3").

**Compose** (arbetskatalog roten, `.env` kopierad från `.env.example`):

| Id | Kommando | Förväntat |
|----|----------|-----------|
| K14 | `timeout 120 docker compose config --quiet` | exit 0 |
| K15 | `timeout 900 docker compose up -d --build` | exit 0, båda tjänsterna startade |
| K16 | `timeout 60 bash -c 'set -a; . ./.env; set +a; curl.exe -fsS --connect-timeout 2 --max-time 3 --retry 12 --retry-delay 1 --retry-all-errors "http://localhost:${API_PORT:-8080}/health"'` | exit 0, och utdatan börjar med `Healthy` (svaret saknar radbrytning). Om ett försök har misslyckats skriver `curl` sitt fel på samma rad, t.ex. `Healthycurl: (52) Empty reply from server`. Det är väntat och räknas inte som fel; exitkoden avgör. Porten läses ur `.env` (samma värde som Compose använder i `ports`); `docker compose port` valdes bort, eftersom den svarar `0.0.0.0:<port>`, som inte går att ansluta till på Windows. `curl` gör högst 13 försök (1 + `--retry 12`), med 1 s väntan emellan, vid alla fel, också `(52) Empty reply from server`, `(7)` (vägrad anslutning) och `(28)` (tidsgräns). Varje försök tar högst 3 s (`--max-time 3`; anslutningen högst 2 s, `--connect-timeout 2`). Värsta fall: 13 × 3 s + 12 × 1 s = 51 s, under den yttre gränsen `timeout 60` (D63). |
| K17 | `timeout 120 docker compose down` | exit 0 |
| K30 | K16 mot stoppad stack, se "Kontrollen av K16 mot stoppad stack" nedan | EXIT = curls egen felkod, inte 0 och inte 124 |

**Beviset för K16 (1.4, D61, D63).** `up -d` returnerar när containrarna har
startat, inte när API:t svarar. K16 ska därför klara att köras direkt efter
K15 från ett stoppat läge, fem gånger i rad. Från roten, med `.env` på plats
och efter `timeout 120 docker compose down`:

```bash
mkdir -p .scratch/compose; for i in 1 2 3 4 5; do timeout 900 docker compose up -d --build || { echo "K15 körning $i EXIT=$?"; break; }; timeout 60 bash -c 'set -a; . ./.env; set +a; curl.exe -fsS --connect-timeout 2 --max-time 3 --retry 12 --retry-delay 1 --retry-all-errors "http://localhost:${API_PORT:-8080}/health"'; rc=$?; echo; echo "K16 körning $i EXIT=$rc"; timeout 120 docker compose down; done 2>&1 | tee .scratch/compose/k16-x5.log
```

Krav: loggen har fem rader `K16 körning <n> EXIT=0` och ingen rad
`K15 körning`. Före varje rad `K16 körning <n>` står en tom rad (från `echo`),
och före den en rad som börjar med `Healthy`; `grep -c '^Healthy'` ska ge 5.
Raden kan fortsätta med curls fel från ett misslyckat försök, t.ex.
`Healthycurl: (52) Empty reply from server`, eftersom svaret saknar
radbrytning. (Raderna ` Container grannbo-db-1 Healthy` börjar med mellanslag
och räknas inte av `^Healthy`.) Annars lämnas 1.4 tillbaka till
arkitekten med loggen. Därefter körs K14, K15, K16 och K17 en gång var, i den
ordningen, och den körningens utdata och `EXIT=<kod>` klistras in ordagrant i
avsnitt 12.

**Kontrollen av K16 mot stoppad stack, K30 (1.4, D63).** Visar att K16:s
omförsök slutar inom `timeout 60`, så att curls eget fel syns. Från roten,
efter K17 (stacken är stoppad):

```bash
mkdir -p .scratch/compose; { timeout 120 docker compose down; start=$(date +%s); timeout 60 bash -c 'set -a; . ./.env; set +a; curl.exe -fsS --connect-timeout 2 --max-time 3 --retry 12 --retry-delay 1 --retry-all-errors "http://localhost:${API_PORT:-8080}/health"'; rc=$?; echo; echo "K30 EXIT=$rc SEKUNDER=$(( $(date +%s) - start ))"; } 2>&1 | tee .scratch/compose/k30.log
```

Curl-delen är tecken för tecken samma som K16. Krav:
- Sista raden är `K30 EXIT=<n> SEKUNDER=<s>`, där `<n>` inte är 0 och inte 124
  och `<s>` är högst 55.
- Loggen har ingen rad `Terminated`.
- Den sista raden som börjar med `curl: (` har talet `<n>` inom parentesen
  (väntat: `(7)` eller `(28)`).
- Antalet rader som börjar med `curl: (` (`grep -c '^curl: ('`) är högst 13.

Uppfylls inte kraven lämnas 1.4 tillbaka till arkitekten med loggen. Hela
utdatan klistras in ordagrant i avsnitt 12, rad K30.

### 5.2 API (Fas 1)

`Program.cs` registrerar, i den här ordningen:

1. `builder.Services.AddSerilog((services, lc) => lc.ReadFrom.Configuration(builder.Configuration).ReadFrom.Services(services).Enrich.FromLogContext())`
2. `builder.Services.AddProblemDetails(options => options.CustomizeProblemDetails = context => { … })`,
   där lambdan sätter `context.ProblemDetails.Title` till
   `ProblemTexts.NotFoundTitle` när `context.ProblemDetails.Status` är 404 och
   till `ProblemTexts.InternalServerErrorTitle` när den är 500, och inte rör
   andra statuskoder. Det är det enda anropet till `AddProblemDetails`.
3. `builder.Services.AddHealthChecks()`

och pipelinen, i den här ordningen:

1. `app.UseExceptionHandler()`
2. `app.UseStatusCodePages()`
3. `app.UseSerilogRequestLogging()`
4. `app.MapHealthChecks("/health")`

Ingen HTTPS-omdirigering, ingen OpenAPI, ingen autentisering i Fas 1.
`Program` måste vara åtkomlig för `WebApplicationFactory<Program>`. .NET 10
genererar `public partial class Program`; ger bygget ändå fel läggs raden
`public partial class Program;` sist i `Program.cs` och det noteras i
redovisningen.

| Endpoint | Svar |
|----------|------|
| `GET /health` | `200`, `Content-Type: text/plain`, kropp exakt `Healthy` |
| okänd sökväg | `404`, `Content-Type: application/problem+json`, kroppen har `"status": 404` och `"title": "Det du sökte finns inte."` |
| ohanterat undantag | `500`, `Content-Type: application/problem+json`, kroppen har `"status": 500` och `"title": "Ett oväntat fel inträffade. Försök igen senare."`, och innehåller **inte** undantagets meddelande |

De svenska titlarna är konstanter i `api/src/Grannbo.Api/ProblemTexts.cs`:

```csharp
public static class ProblemTexts
{
    public const string NotFoundTitle = "Det du sökte finns inte.";
    public const string InternalServerErrorTitle = "Ett oväntat fel inträffade. Försök igen senare.";
}
```

De sätts i registreringen ovan (punkt 2). Testerna jämför titlarna med
litteraler i testfilen, inte med konstanterna (D30).

Serilog i `appsettings.json`: `MinimumLevel.Default` = `Information`,
`Override` `Microsoft.AspNetCore` = `Warning`, `WriteTo` = `Console` med
`formatter` = `Serilog.Formatting.Compact.RenderedCompactJsonFormatter, Serilog.Formatting.Compact`.
`appsettings.Development.json` ersätter formattern med textmallen
`[{Timestamp:HH:mm:ss} {Level:u3}] {Message:lj}{NewLine}{Exception}`.

`launchSettings.json`: en profil `http`, `applicationUrl` `http://localhost:5080`,
`ASPNETCORE_ENVIRONMENT=Development`.

`Directory.Build.props`: `TargetFramework=net10.0`, `Nullable=enable`,
`ImplicitUsings=enable`, `TreatWarningsAsErrors=true`,
`RestorePackagesWithLockFile=true`, `ManagePackageVersionsCentrally` står i
`Directory.Packages.props`.

**Testpaket.** `Grannbo.Api.Tests` refererar `xunit.v3.mtp-off`, **inte**
`xunit.v3`, plus `xunit.runner.visualstudio`, `Microsoft.NET.Test.Sdk` och
`Microsoft.AspNetCore.Mvc.Testing`. `global.json` får ingen `test`-sektion, och
K6 är oförändrat. Skäl i D37.

**`api/.editorconfig`**, hela innehållet ordagrant:

```
root = true

[*]
end_of_line = lf
charset = utf-8
insert_final_newline = true
trim_trailing_whitespace = true
indent_style = space

[*.cs]
indent_size = 4
csharp_style_namespace_declarations = file_scoped:warning
csharp_using_directive_placement = outside_namespace:warning
csharp_style_var_when_type_is_apparent = true:suggestion
dotnet_sort_system_directives_first = true

[*.{json,csproj,props,slnx,xml}]
indent_size = 2
```

Reglerna med `:warning` kontrolleras av `dotnet format` (K5), inte av bygget
(`EnforceCodeStyleInBuild` sätts inte). Ger K5 fel på befintlig kod efter att
filen lagts till körs `dotnet format Grannbo.slnx` en gång, och K5 körs om.

**Projektreferenser (de enda tillåtna):**

| Projekt | Får referera |
|---------|--------------|
| Grannbo.Domain | inget projekt, inga PackageReference, ingen FrameworkReference |
| Grannbo.Application | Grannbo.Domain |
| Grannbo.Infrastructure | Grannbo.Application, Grannbo.Domain |
| Grannbo.Api | Grannbo.Application, Grannbo.Infrastructure |
| Grannbo.Api.Tests | Grannbo.Api |

**Tester (`api/tests/Grannbo.Api.Tests`):**

- `GrannboApiFactory : WebApplicationFactory<Program>` sätter
  `builder.UseEnvironment("Testing")` (annars lägger WebApplication till
  utvecklarsidan för undantag i Development) och registrerar en
  `IStartupFilter`, `ThrowingEndpointStartupFilter`, som efter `next(app)`
  lägger till `app.Map("/__test/throw", b => b.Run(_ => throw new InvalidOperationException("testundantag-hemligt")))`.
  Endpointen finns bara i testfabriken, aldrig i `Program.cs`. Fångar
  undantagshanteraren inte den vägen lämnas det tillbaka till arkitekten.
- `HealthEndpointTests`: `GET /health` ger 200, `text/plain` och `Healthy`.
- `ProblemDetailsTests`: `GET /finns-inte` ger 404 enligt tabellen, med hela
  titeln; `GET /__test/throw` ger 500 enligt tabellen, med hela titeln, och
  kroppen innehåller inte `testundantag-hemligt`.
- `ProjectReferenceTests`: läser varje `.csproj` under `api/src` (sökväg hittas
  genom att gå uppåt från `AppContext.BaseDirectory` till katalogen med
  `Grannbo.slnx`) och jämför `ProjectReference` mot tabellen ovan, exakt
  (varken fler eller färre). Kontrollerar också att Domain saknar
  `PackageReference` och `FrameworkReference`.
- Inga tester läser `.env`, user-secrets eller en databas.

### 5.3 Docker

De tre blocken nedan är facit och ska vara ordagrant lika de incheckade
filerna (commit 62777bc). Arkitekten skrev av dem från filerna 2026-11-22.
`docker-compose.yml` prövas av K14 (`docker compose config --quiet`) och
Dockerfilen av K15. Båda körs om efter D61 (avsnitt 12). Skiljer sig en fil
från sitt block lämnas det tillbaka till arkitekten.

`api/Dockerfile` (byggkontext `api/`):

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY global.json Directory.Build.props Directory.Packages.props ./
COPY src/Grannbo.Domain/Grannbo.Domain.csproj src/Grannbo.Domain/packages.lock.json src/Grannbo.Domain/
COPY src/Grannbo.Application/Grannbo.Application.csproj src/Grannbo.Application/packages.lock.json src/Grannbo.Application/
COPY src/Grannbo.Infrastructure/Grannbo.Infrastructure.csproj src/Grannbo.Infrastructure/packages.lock.json src/Grannbo.Infrastructure/
COPY src/Grannbo.Api/Grannbo.Api.csproj src/Grannbo.Api/packages.lock.json src/Grannbo.Api/
RUN dotnet restore src/Grannbo.Api/Grannbo.Api.csproj --locked-mode
COPY src/ src/
RUN dotnet publish src/Grannbo.Api/Grannbo.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish .
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Grannbo.Api.dll"]
```

En `COPY` per projekt under `api/src/`, med projektets `.csproj` och
`packages.lock.json`, före `dotnet restore`. Det gör att restore-lagret
cachas tills ett projekt eller en lockfil ändras.

**Regel för nya projekt under `api/src/` (D62).** Listan med `COPY` ovan är
fast. Ett projekt som saknas i den ger fel bara i Docker, och CI bygger inte
imagen. Ett nytt projekt kräver redan en ny rad i projekttabellen i 5.2:
`ProjectReferenceTests` jämför mängden `.csproj` under `api/src` exakt med
tabellen, så K6 blir röd lokalt och i CI tills tabellen ändrats. Den ändringen
görs av arkitekten. I samma ändring lägger arkitekten till projektets
`COPY`-rad i blocket ovan, och uppgiften som skapar projektet får `api/Dockerfile`
bland sina filer och K15 i "Klar när" i avsnitt 11.

`api/.dockerignore`:

```text
**/bin/
**/obj/
tests/
.vs/
```

`docker-compose.yml` (roten):

```yaml
services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: ${POSTGRES_USER:?Sätt POSTGRES_USER i .env}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?Sätt POSTGRES_PASSWORD i .env}
      POSTGRES_DB: ${POSTGRES_DB:?Sätt POSTGRES_DB i .env}
    ports:
      - "${POSTGRES_PORT:-5432}:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 5s
      retries: 10

  api:
    build:
      context: ./api
      dockerfile: Dockerfile
    environment:
      ASPNETCORE_ENVIRONMENT: ${ASPNETCORE_ENVIRONMENT:-Development}
    ports:
      - "${API_PORT:-8080}:8080"
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:
```

- `ports` och `volumes` är YAML-listor. Strängformen `ports: "..."` avvisas av
  Compose med `services.db.ports must be a array`, EXIT=1 (granskarens körning
  2026-11-22).
- `healthcheck.test` använder `CMD-SHELL`, så att `$${POSTGRES_USER}` och
  `$${POSTGRES_DB}` blir `${...}` som skalet i containern expanderar.
- `api` har ingen `healthcheck`. Att K16 väntar på API:t sköts av `curl` i K16
  (D61).
- Inga lösenord eller andra hemligheter som värden i filen. API:t får ingen
  anslutningssträng i Fas 1.

### 5.4 CI (`.github/workflows/ci.yml`)

- `name: CI`; `on: pull_request` (alla grenar) och `push` till `main`.
- `permissions: contents: read`; `concurrency` per gren med
  `cancel-in-progress: true`.
- Actions används med major-tagg (`actions/checkout`, `actions/setup-dotnet`,
  `actions/setup-node`); byggaren väljer senaste major enligt respektive
  repos README vid byggtillfället och redovisar den.

Jobb `api` (`runs-on: ubuntu-latest`, `timeout-minutes: 15`,
`defaults.run.working-directory: api`):
checkout → setup-dotnet med `dotnet-version: '10.0.x'` → K3 → K4 → K5 → K6
(utan `timeout`-prefix; jobbets `timeout-minutes` är tidsgränsen).

Jobb `web` (`runs-on: ubuntu-latest`, `timeout-minutes: 15`,
`defaults.run.working-directory: web`):
checkout → setup-node med `node-version-file: web/.nvmrc`, `cache: npm`,
`cache-dependency-path: web/package-lock.json` → `npm ci` → `npm run lint` →
`npm run format:check` → `npm run build` → `npm test`.

Typkontrollen av `src/`, `tests/`, `e2e/`, `vite.config.ts` och
`playwright.config.ts` körs i CI av steget `npm run build` (K10, `tsc -b`),
enligt tabellen "Typkontroll och lint av alla kataloger (1.7)" i 5.1. `ci.yml`
ändras inte för det.

SDK-versionen i jobbet `api` låses inte (`dotnet-version: '10.0.x'` står kvar,
D45). Blir K3 eller K4 röd i CI utan att koden ändrats: läs SDK-versionen i
loggen från `setup-dotnet` och felkoden. NU1901–NU1904 (NuGetAudit) åtgärdas
genom att det sårbara paketet uppdateras i en egen commit; varningar från en
ny SDK lämnas tillbaka till arkitekten.

K12 och K13 körs inte i CI i Fas 1. K14-K17 körs inte heller i CI, och CI
bygger inte Docker-imagen i Fas 1. Ett nytt projekt under `api/src/` fångas i
stället av K6 och regeln i 5.3 (D62). `ci.yml` ändras inte för det.

### 5.5 Komponentbiblioteket: se avsnitt 6. Landningssidan: se avsnitt 7.

### 5.6 Router (`web/src/App.tsx`)

| Sökväg | Komponent | Laddning | `<title>` | Uppgift |
|--------|-----------|----------|-----------|---------|
| `/` | `LandingPage` | direkt | `Grannbo: boka tvättstuga, bastu och festlokal` | 1.5b |
| `/integritet` | `PrivacyPage` | `lazy` | `Integritetspolicy \| Grannbo` | 1.19 |
| `*` | `NotFoundPage` | `lazy` | `Sidan finns inte \| Grannbo` | 1.5b |
| fel i en rutt (`errorElement`) | `RouteErrorPage` | direkt | `Sidan kunde inte laddas \| Grannbo` | 1.14 andra varvet (D105) |

Kolumnen "Uppgift" anger var routen läggs till. `/demo` och
`DemoPlaceholderPage` fanns från 1.5b och togs bort i 1.12 andra varvet
(A17, D93); `/demo` ger sedan dess `NotFoundPage`. `/integritet` läggs till i 1.19,
när sidan skapas; före dess ger sökvägen `NotFoundPage`.

(`\|` ovan är tabellescape; titeln innehåller ett vanligt `|`.)

Varje sida: `SiteHeader`, `<main id="innehall">`, `SiteFooter` (`SiteFooter`
från 1.19). `SiteHeader` börjar med länken `Hoppa till innehållet` till
`#innehall`, synlig bara vid fokus, följd av `Logo` som länk till `/` med
`aria-label="Grannbo, till startsidan"`. Från 1.12 andra varvet står den
inaktiva `Logga in` till höger om logotypen (A17, D93).

```ts
// web/src/components/layout/SiteHeader.tsx
export interface SiteHeaderProps {
  tone: 'onLight' | 'onDark';    // obligatorisk; '/' använder 'onDark', övriga sidor 'onLight'
}
export function SiteHeader(props: SiteHeaderProps): JSX.Element;
```

Från 1.12 ligger headern på `/` ovanpå heron (`tone="onDark"`); på övriga
sidor, och på `/` i 1.5b innan heron finns, ligger den på `neutral-50`
(`tone="onLight"`, D87).

### 5.7 App-skalet (1.5b, D87)

Gemensamt: som i 6.3 och 6.7 ("Gemensamt för 1.11") står klasserna
ordagrant, testerna jämför klasslistor som mängder med literaler, och
testnamnen innehåller fallsträngarna i "Mutationerna i 1.5b" (5.1).
Komponenttester som renderar en `Link` renderar i `MemoryRouter`.
`index.html` ändras inte: `lang="sv"` och standardtiteln finns sedan 1.5
(7.10).

**`web/src/lib/useDocumentTitle.ts`**

```ts
export function useDocumentTitle(title: string): void;
//   useEffect(() => {
//     document.title = title;
//   }, [title]);
```

Skäl: React 19 kan lyfta `<title>` till `<head>`, men `index.html` har
redan en `<title>`, och `document.title` läser den första. Effekten ger
ett förutsägbart resultat och går att testa i jsdom. Titeln återställs
inte vid avmontering; varje route sätter sin egen.

**`web/src/App.tsx`**, ordagrant utom radbrytningar:

```tsx
import { lazy, Suspense, useState, type JSX } from 'react';
import { createBrowserRouter, Outlet, RouterProvider, type RouteObject } from 'react-router';
import { RouteErrorPage } from './features/errors/RouteErrorPage';
import { LandingPage } from './features/landing/LandingPage';

const NotFoundPage = lazy(() =>
  import('./features/errors/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
);

const routes: RouteObject[] = [
  {
    element: (
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export function App(): JSX.Element {
  const [router] = useState(() => createBrowserRouter(routes));
  return <RouterProvider router={router} />;
}
```

- Routerna är `/` och `*` (tabellen i 5.6; ovan efter 1.12 andra varvet,
  där routen `/demo` och dess `lazy`-import togs bort, D93). I 1.5b fanns
  också `/demo`. `/integritet` ger `NotFoundPage` tills 1.19 lägger till
  routen.
- Routern skapas i `useState`, inte på modulnivå, så att varje `render(<App />)`
  i testerna läser den aktuella `window.location`.
- `fallback={null}`: sidorna är små, och en reservyta skulle bara blinka.
- `errorElement: <RouteErrorPage />` (från 1.14 andra varvet, D105) på
  den vägslösa layoutrutten: ett fel under renderingen av en rutt, också
  ett avvisat `lazy()` för `NotFoundPage`, ger `RouteErrorPage` i stället
  för React Routers `Unexpected Application Error!`. Den gäller varje
  barnrutt, också `/integritet` från 1.19. `RouteErrorPage` importeras
  direkt, inte med `lazy`. React Router nollställer felet när adressen
  byts. Felen i `LandingPage`:s sektioner fångas redan i `LazySection`
  (6.9) och når inte hit.

```tsx
// web/src/features/errors/RouteErrorPage.tsx (1.14 andra varvet, D105)
export function RouteErrorPage(): JSX.Element;
//   <MessagePage documentTitle="Sidan kunde inte laddas | Grannbo" title="Sidan kunde inte laddas"
//     description="Kontrollera anslutningen och ladda om sidan." />
```

Samma form som `NotFoundPage` (importen av `MessagePage` och `JSX` som
där). `MessagePage` ändras inte, så åtgärden är dess länk
`Till startsidan`. Felet läses inte (`useRouteError` används inte), så
inget ur felet visas. Testen står i 7.3, "Testerna i 1.14".
- Ingen fokusflytt vid navigering i Fas 1 (D87).

**`web/src/components/layout/SiteHeader.tsx`**

```tsx
export type SiteHeaderTone = 'onLight' | 'onDark';
export interface SiteHeaderProps {
  tone: SiteHeaderTone;          // obligatorisk, inget standardvärde
}
export function SiteHeader(props: SiteHeaderProps): JSX.Element;

const HEADER_BASE = 'flex items-center justify-between gap-4 px-4 py-4 md:px-8';   // justify-between från 1.12 andra varvet (D93), gap-4 från tredje varvet (D95)
const HEADER_TONE_CLASSES: Record<SiteHeaderTone, string> = {
  onLight: 'relative bg-neutral-50',
  onDark: 'absolute inset-x-0 top-0 z-10',
};
const SKIP_LINK =
  'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-20 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-primary-900 focus:outline-2 focus:outline-offset-2 focus:outline-primary-900';
const LOGO_LINK_BASE =
  'inline-block shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4';   // shrink-0 från 1.12 tredje varvet (D95)
const LOGO_LINK_TONE_CLASSES: Record<SiteHeaderTone, string> = {
  onLight: 'outline-primary-900',
  onDark: 'outline-white',
};
const LOGO_SIZE = 'max-sm:h-8';   // från 1.12 tredje varvet (D95)
const LOGIN_VARIANT: Record<SiteHeaderTone, ButtonVariant> = {   // från 1.12 andra varvet (D93)
  onLight: 'secondary',
  onDark: 'inverse',
};

<header className={cn(HEADER_BASE, HEADER_TONE_CLASSES[tone])}>
  <a href="#innehall" className={SKIP_LINK}>
    Hoppa till innehållet
  </a>
  <Link
    to="/"
    aria-label="Grannbo, till startsidan"
    className={cn(LOGO_LINK_BASE, LOGO_LINK_TONE_CLASSES[tone])}
  >
    <Logo tone={tone} className={LOGO_SIZE} />
  </Link>
  <LoginButton variant={LOGIN_VARIANT[tone]} size="sm" info="hidden" />
</header>
```

**Smala skärmar (1.12 tredje varvet, D95, WCAG 1.4.10).** Vid 320 px
flödade sidhuvudet över (`scrollWidth` 327): logotypen i `h-12 w-auto` är
241 px bred, och `Logga in` stod direkt mot den, bröts över två rader och
klipptes (LARDOMAR 2026-11-24, P5, 1.12 andra varvet, blockerande). Tre
klasser rättar det:
- `max-sm:h-8` (`LOGO_SIZE`) gör logotypen 32 px hög, alltså cirka 161 px
  bred, under 640 px. `Logo` har kvar `h-12 w-auto` (4.5 ändras inte), och
  `max-sm:h-8` vinner, eftersom Tailwind 4 lägger klasser med variant
  efter klasser utan. Från `sm` är logotypen 48 px som förut.
- `gap-4` i `HEADER_BASE` ger minst 16 px mellan logotypen och `Logga in`,
  så att de aldrig möts.
- `shrink-0` på logotypens länk (`LOGO_LINK_BASE`) och på `LoginButton`:s
  omslag (`LOGIN_WRAPPER`, 7.1), och `whitespace-nowrap` på knappen
  (`LOGIN_INACTIVE`, 7.1), så att ingen av dem krymper eller bryts.

Räkningen vid 320 px: 16 (`px-4`) + 161 + 16 (`gap-4`) + cirka 80
(`Logga in` i `sm` på en rad) + 16 = cirka 289 px. Det ger cirka 30 px
marginal. Kontrollen `bredd-320` i 5.1 ("Bara i 1.12") mäter det i Chrome.

`ButtonVariant` importeras som typ från `../ui`, och `LoginButton` från
`./LoginButton` (7.1). Hoppa-länken är `sr-only` (`position: absolute`)
och räknas inte av `justify-between`, så logotypen står till vänster och
`Logga in` till höger. Varianten följer botten: `secondary` på ljus botten
(T1, T2, N3) och `inverse` på heron (T18, N5), som tabellen i 6.1 kräver.

- `SiteHeaderTone` och konstanterna ligger i `SiteHeader.tsx`; typen
  exporteras (typer stör inte `react-refresh`), konstanterna inte.
- Hoppa-länken är ett vanligt `<a href="#innehall">`, inte en `Link`, så
  att webbläsaren flyttar fokuspunkten till `<main id="innehall">`. Den är
  `sr-only` tills den får fokus och syns då som en vit ruta (T2, ring N3
  mot den vita rutan).
- Logotypen är en `Link` till `/` med `aria-label="Grannbo, till startsidan"`,
  som ersätter namnet `Grannbo` från `Logo`:s `<title>`. `Logo` får
  headerns `tone` och sin standardstorlek (`h-12 w-auto`, 4.5), och från
  1.12 tredje varvet `className={LOGO_SIZE}` (32 px under `sm`, D95).
- Fokusringen på logotypen följer botten: `outline-primary-900` (N3) på
  `onLight`, `outline-white` (N5) på `onDark`.
- `onDark` lägger headern absolut över heron (1.12). `onLight` är
  `relative`, så att hoppa-länkens `focus:absolute` placeras i headern.
- Ingen `<nav>` i headern: den har en länk (logotypen) och en knapp
  (`Logga in`), och ett landmärke för en enda länk hjälper ingen (D87).
  Användaren bekräftade 2026-11-23 att sidhuvudet inte har någon
  navigering; 2026-11-24 lade användaren till `Logga in` till höger om
  logotypen (A17, D93), vilket ersätter beskedet att sidhuvudet bara har
  logotypen.

**`web/src/components/layout/MessagePage.tsx`** (skalet för 404; i 1.5b
delat med `/demo`, som togs bort i 1.12 andra varvet, D93):

```tsx
export interface MessagePageProps {
  documentTitle: string;
  title: string;
  description: string;
}
export function MessagePage({ documentTitle, title, description }: MessagePageProps): JSX.Element;
//   useDocumentTitle(documentTitle);
//   <>
//     <SiteHeader tone="onLight" />
//     <main id="innehall" className="mx-auto max-w-3xl px-4">
//       <EmptyState
//         headingLevel={1}
//         title={title}
//         description={description}
//         action={<ButtonLink to="/" variant="primary">Till startsidan</ButtonLink>}
//       />
//     </main>
//   </>
```

`SiteFooter` läggs till här i 1.19, efter `</main>`.

**Sidorna**

`DemoPlaceholderPage` (`web/src/features/demo/`) fanns från 1.5b och togs
bort med sin testfil i 1.12 andra varvet (A17, D93).

```tsx
// web/src/features/errors/NotFoundPage.tsx
export function NotFoundPage(): JSX.Element;
//   <MessagePage documentTitle="Sidan finns inte | Grannbo" title="Sidan finns inte"
//     description="Adressen kan vara felstavad, eller så har sidan flyttats." />

// web/src/features/landing/LandingPage.tsx (skalet i 1.5b)
export function LandingPage(): JSX.Element;
//   useDocumentTitle('Grannbo: boka tvättstuga, bastu och festlokal');
//   <>
//     <SiteHeader tone="onLight" />
//     <main id="innehall">
//       <h1 className="px-4 py-16 text-center font-heading text-4xl font-semibold">Grannbo</h1>
//     </main>
//   </>
```

- Texterna är 7.9:s, ordagrant. Rubrikens färg ärvs från `body` (T1).
- `LandingPage` har i 1.5b inga sektioner, inga `LazySection` och inget
  `content.ts`. 1.12 ersätter `<h1>` med `Hero` och byter till
  `tone="onDark"`; 1.13 lägger till `LazySection`.

**Tester, namnen ordagrant**

`useDocumentTitle.test.ts` (`renderHook`): `sätter document.title` och
`byter titel när argumentet ändras` (`rerender` med en ny titel).

`SiteHeader.test.tsx`:
- `hoppa-länken är första länken och pekar på #innehall`:
  `getAllByRole('link')[0]` har namnet `Hoppa till innehållet` och
  `getAttribute('href') === '#innehall'`.
- `hoppa-länken har sina klasser`: `SKIP_LINK` som literal.
- `logotypen är en länk till startsidan`: `getByRole('link', { name: 'Grannbo, till startsidan' })`
  har `href="/"` och innehåller en `<svg>`.
- `logotypen får samma tone`: med `tone="onDark"` har minst ett element i
  `<svg>` klassen `fill-white`; med `tone="onLight"` har inget det.
- `tone onLight ger sina klasser` och `tone onDark ger sina klasser`:
  `getByRole('banner')` har `HEADER_BASE` plus tonens sträng, och
  logotypens länk `LOGO_LINK_BASE` plus tonens sträng.
- `Tab når hoppa-länken först och sedan logotypen`.
- `logotypen är mindre under sm` (1.12 tredje varvet, D95): logotypens
  `<svg>` har klasserna `['h-12', 'max-sm:h-8', 'w-auto']` som mängd.

`MessagePage.test.tsx` (med tre olika texter):
`visar rubrik, beskrivning och länken Till startsidan`, `rubriken är h1`,
`länken Till startsidan går till /` (`href="/"`), `main har id innehall`
(`getByRole('main').id`), `main har sina klasser`
(`['max-w-3xl', 'mx-auto', 'px-4']`), `sätter sidans titel` och
`headern har tone onLight` (`getByRole('banner')` har `bg-neutral-50`).

`LandingPage.test.tsx`: `visar headern och en h1 Grannbo`,
`har exakt en h1`, `main har id innehall`, `rubriken har sina klasser`
(`['font-heading', 'font-semibold', 'px-4', 'py-16', 'text-4xl', 'text-center']`),
`sätter sidans titel` (`document.title` är
`'Grannbo: boka tvättstuga, bastu och festlokal'`) och
`headern har tone onLight`.

`DemoPlaceholderPage.test.tsx` (1.5b, borttagen i 1.12 andra varvet):
`visar demosidans texter` och `sätter titeln för demosidan`.
`NotFoundPage.test.tsx`:
`visar 404-sidans texter` och `sätter titeln för 404-sidan`
(`'Sidan finns inte | Grannbo'`).

`App.test.tsx` ersätter testet från 1.5. Före `render(<App />)` sätts
sökvägen med `window.history.pushState({}, '', '<sökväg>')`, och
`afterEach` kör `window.history.pushState({}, '', '/')`. De lata sidorna
väntas in med `findByRole`:
- `/ renderar startsidan`: h1 `Grannbo`;
- `/demo renderar demosidan`: h1 `Demon är inte öppen än`;
- `okänd sökväg renderar Sidan finns inte` (`/finns-inte`);
- `/integritet renderar Sidan finns inte före 1.19` (1.19 skriver om
  testet);
- `Till startsidan leder till startsidan`: från `/demo` ger klick på
  länken h1 `Grannbo`.

Listan ovan gäller 1.5b. Ändringarna i 1.12 och 1.12 andra varvet står i
7.1, "Testerna i 1.12".

Ger `tsc -b` fel på `RouterProvider`, `createBrowserRouter` eller
`RouteObject` från `react-router` 8.5.2, eller ger React Router en
varning i testerna, lämnas det tillbaka till arkitekten med utdatan.

## 6. Komponentbiblioteket (`web/src/components/ui`)

Gemensamt: alla komponenter är funktionskomponenter, exporteras namngivet
och samlas i `web/src/components/ui/index.ts`. Klassnamn slås ihop med `cn()`
och en inkommande `className` läggs sist.

`ref` (D80): en komponent som exponerar ett DOM-element tar `ref` som vanlig
prop (React 19, ingen `forwardRef`). Props-typen bygger därför på
`React.ComponentPropsWithRef<'<element>'>`, aldrig på `*HTMLAttributes`,
som saknar `ref`. `ref` följer med i `{...rest}` till elementet. Komponentens
testfil har ett test vars namn innehåller `ref`: det skapar
`createRef<HTML…Element>()`, skickar den som `ref` och kräver att
`ref.current` är elementet. Testfilerna ligger under `src/` och
typkontrolleras alltså av K10. Ett gränssnitt utan `ref` ger då `TS2322` i K10.

Tomma strängar (D80): för varje valfri sträng-prop som komponenten
avgör något med står i 6.x vad `''` ger, och det finns ett test med `''`.

```ts
// web/src/lib/cn.ts
export function cn(...parts: Array<string | false | null | undefined>): string;
```

`cn` tar bort `false`, `null`, `undefined` och `''` och sätter ihop resten
med ett mellanslag, i argumentens ordning. Den slår inte ut motstridiga
klasser och tar inte bort dubbletter (D78). Därför får en komponent aldrig
skicka två klasser för samma egenskap och tillstånd. Egen testfil
`src/lib/cn.test.ts`: `cn('a', false, null, undefined, '', 'b')` ger
`'a b'`, och `cn()` ger `''`.

Varje klass står som en hel literal i källan, aldrig sammansatt (t.ex.
`` `bg-${x}` ``), så att Tailwind hittar den.

`web/src/components/ui/index.ts` har i 1.9 exakt det här innehållet.
1.10 och 1.11 lägger till sina rader i samma form:

```ts
export { Button, ButtonLink } from './Button';
export type { ButtonLinkProps, ButtonProps } from './Button';
export { buttonClassName } from './buttonClassName';
export type { ButtonSize, ButtonVariant } from './buttonClassName';
export { Input } from './Input';
export type { InputProps } from './Input';
```

Egen testfil `src/components/ui/index.test.ts` med två test:
- `exporterar exakt komponentbibliotekets namn`: `Object.keys(module).sort()`
  för `await import('./index')` är lika med literalen
  `['Button', 'ButtonLink', 'Input', 'buttonClassName']`.
- `typexporterna går att använda` (D80): filen importerar varje typ med
  `import type { … } from './index'` och använder den i ett typuttryck som K10
  kontrollerar, ordagrant:

  ```ts
  import type {
    ButtonLinkProps,
    ButtonProps,
    ButtonSize,
    ButtonVariant,
    InputProps,
  } from './index';

  const typed: {
    button: ButtonProps;
    link: ButtonLinkProps;
    size: ButtonSize;
    variant: ButtonVariant;
    input: InputProps;
  } = {
    button: {},
    link: { to: '/demo' },
    size: 'md',
    variant: 'primary',
    input: { label: 'E-post' },
  };
  ```

  Testet kräver `typed.input.label === 'E-post'`, så att `typed` används.
  Saknas en `export type`-rad i `index.ts` ger K10 `TS2305` (eller
  `TS2724`) i `index.test.ts`.

1.10 och 1.11 utökar båda testen med sina exporter (D79, D80).

Efter 1.10 har `ui/index.ts` exakt det här innehållet (D84), med raderna i
bokstavsordning efter modulnamn:

```ts
export { Badge } from './Badge';
export type { BadgeProps, BadgeVariant } from './Badge';
export { Button, ButtonLink } from './Button';
export type { ButtonLinkProps, ButtonProps } from './Button';
export { buttonClassName } from './buttonClassName';
export type { ButtonSize, ButtonVariant } from './buttonClassName';
export { Card } from './Card';
export type { CardElement, CardPadding, CardProps, CardVariant } from './Card';
export { EmptyState } from './EmptyState';
export type { EmptyStateProps } from './EmptyState';
export { Input } from './Input';
export type { InputProps } from './Input';
export { Skeleton } from './Skeleton';
export type { SkeletonProps, SkeletonShape } from './Skeleton';
```

I 1.10 utökas `index.test.ts` så här:
- Literalen i `exporterar exakt komponentbibliotekets namn` blir
  `['Badge', 'Button', 'ButtonLink', 'Card', 'EmptyState', 'Input', 'Skeleton', 'buttonClassName']`.
- Typtestet importerar också `BadgeProps`, `BadgeVariant`, `CardElement`,
  `CardPadding`, `CardProps`, `CardVariant`, `EmptyStateProps`,
  `SkeletonProps` och `SkeletonShape`.
- `typed` får fälten `badge: BadgeProps = {}`,
  `badgeVariant: BadgeVariant = 'accent'`,
  `cardElement: CardElement = 'li'`, `cardPadding: CardPadding = 'none'`,
  `card: CardProps = {}`, `cardVariant: CardVariant = 'elevated'`,
  `emptyState: EmptyStateProps = { title: 'Tomt' }`,
  `skeleton: SkeletonProps = {}` och
  `skeletonShape: SkeletonShape = 'circle'`, skrivna i samma form som de
  befintliga fälten.

### 6.1 Button (`Button.tsx`, `buttonClassName.ts`) - 1.9

`buttonClassName` och typerna ligger i en egen fil,
`web/src/components/ui/buttonClassName.ts`. Skäl: `react-refresh/only-export-components`
(i `reactRefresh.configs.vite`, `eslint.config.js`) varnar för en `.tsx`-fil
som exporterar en funktion som inte är en komponent, och K8 körs med
`--max-warnings 0` (D78).

```ts
// web/src/components/ui/buttonClassName.ts
export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg';
export function buttonClassName(opts: { variant?: ButtonVariant; size?: ButtonSize }): string;
//   standardvärden i parameterlistan: variant = 'primary', size = 'md'
//   returnerar cn(BUTTON_BASE, VARIANT_CLASSES[variant], SIZE_CLASSES[size])

// web/src/components/ui/Button.tsx
import type { ButtonSize, ButtonVariant } from './buttonClassName';
export interface ButtonProps extends React.ComponentPropsWithRef<'button'> {   // D80: med ref
  variant?: ButtonVariant;   // standardvärdet sätts bara i buttonClassName
  size?: ButtonSize;         // standardvärdet sätts bara i buttonClassName
  icon?: React.ReactNode;    // dekorativ, renderas med aria-hidden="true" före texten
}
export function Button(props: ButtonProps): JSX.Element;   // type = 'button' i parameterlistan

type ButtonLinkBase = Omit<React.ComponentPropsWithRef<'a'>, 'href'> & {   // D80: med ref
  variant?: ButtonVariant;
  size?: ButtonSize;
};
export type ButtonLinkProps =
  | (ButtonLinkBase & { to: string; href?: never })    // intern route -> React Router <Link>
  | (ButtonLinkBase & { href: string; to?: never });   // '#ankare', '/#ankare', 'mailto:' -> <a>
export function ButtonLink(props: ButtonLinkProps): JSX.Element;
```

Klasserna i `buttonClassName.ts`. Namnen och strängarnas innehåll är
ordagranna; radbrytningar och indrag är de som Prettier (K26) ger.
Konstanterna exporteras inte. Samma sak gäller `INPUT_BASE` i 6.2.

```ts
const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 rounded-md font-medium focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary-900 text-white outline-primary-900 not-disabled:hover:bg-primary-800',
  accent: 'bg-accent-500 text-primary-900 outline-white not-disabled:hover:bg-white',
  secondary:
    'border-2 border-primary-900 bg-transparent text-primary-900 outline-primary-900 not-disabled:hover:bg-primary-100',
  inverse:
    'border-2 border-white bg-transparent text-white outline-white not-disabled:hover:bg-white not-disabled:hover:text-primary-900',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-5 text-base',
  lg: 'h-12 px-6 text-lg',
};
```

| Variant | Yta | Text | Kant | Fokusring | Hover | Kontrastpar | Botten |
|---------|-----|------|------|-----------|-------|-------------|--------|
| primary | primary-900 | white | - | primary-900 | yta primary-800 | T5, T6, N3 | bara ljus |
| accent | accent-500 | primary-900 | - | white | yta white | T7, T2, N5 | bara heron |
| secondary | transparent | primary-900 | 2 px primary-900 | primary-900 | yta primary-100 | T1, T2, T11, N3 | bara ljus |
| inverse | transparent | white | 2 px white | white | yta white, text primary-900 | T18, T2, N5 | bara heron |

- Fokusring (D78): färgen följer varianten. `outline-<färg>` står utan
  prefix; ringen syns bara när `focus-visible:outline-2` gäller. Ska en
  variant användas på en annan botten än kolumnen "Botten" anger lämnas det
  till arkitekten.
- Hover och `disabled` (D78): hover har prefixet `not-disabled:`, som i
  Tailwind 4 ger `:not(:disabled)`. Ett `<a>` är aldrig `:disabled`, så
  hover gäller för `ButtonLink`, men inte för en `<button disabled>`. Klasserna
  `disabled:cursor-not-allowed disabled:opacity-60` står i `BUTTON_BASE`, alltså i
  `buttonClassName`, och påverkar aldrig ett `<a>`. `Button` lägger inte
  till några egna klasser för `disabled`. (`enabled:` matchar aldrig `<a>`
  och används inte.)
- Kant (D78): `border-2` (2 px) i `secondary` och `inverse`. Höjden ändras
  inte, eftersom Tailwinds preflight sätter `box-sizing: border-box`.
- Struktur: `Button` renderar
  `<button {...rest} type={type} className={cn(buttonClassName({ variant, size }), className)}>`
  med barnen `{icon ? <span aria-hidden="true">{icon}</span> : null}` och
  sedan `{children}`. `variant` och `size` plockas ut ur props och når
  aldrig DOM. `ref` följer med i `{...rest}`.
- `ButtonLink` (D80) väljer gren med `if (to !== undefined) {`, och varje
  gren kontrollerar sin egen sträng först:
  - `to`-grenen: `to === ''` kastar felet nedan, annars
    `<Link {...rest} to={to} className={classes}>`;
  - `href`-grenen: `href === ''` kastar felet nedan, annars
    `<a {...rest} href={href} className={classes}>`;
  - `classes` är `cn(buttonClassName({ variant, size }), className)`.

  Kontrollen ligger i grenen och inte före den. Annars skulle
  `to !== undefined` -> `to` vara en mutation som inget test kan fälla.

  | Villkor | Fel, ordagrant |
  |---------|----------------|
  | `to === ''` eller `href === ''` | `new Error('ButtonLink: to och href får inte vara tomma.')` |

  Skäl: en länk till `''` har inget mål. React Router gjorde `to=""` under
  `/integritet` till `href="/"` (granskaren, LARDOMAR 2026-11-23), och
  `<a href="">` laddar om sidan. Båda är tysta fel.

Tester. `buttonClassName.test.ts` och `Button.test.tsx` jämför klasslistor
som mängder (`split(' ').sort()`) mot literaler i testfilen, aldrig mot
konstanter som importeras från koden:
- `buttonClassName.test.ts`: `buttonClassName({})` ger `BUTTON_BASE` +
  `primary` + `md`; varje variant med `md`; varje storlek med `primary`.
- `Button.test.tsx`:
  - `<Button>Spara</Button>` har namnet `Spara`, `type="button"` och
    klasserna för `primary` och `md`.
  - `<Button variant="secondary" size="lg">` har klasserna för `secondary`
    och `lg`.
  - `<Button type="submit">` har `type="submit"`.
  - `className="mt-4"` blir sista klassen.
  - `disabled`: `toBeDisabled()`, och ett klick anropar inte `onClick`.
  - Tab ger fokus (`toHaveFocus()`), och därefter anropar `{Enter}` och
    mellanslag `onClick` en gång var.
  - Med `icon` är knappens första barn ett `<span aria-hidden="true">` som
    innehåller ikonen. Utan `icon` finns inget `[aria-hidden]` i knappen.
  - `ButtonLink`, renderad i `MemoryRouter` med `initialEntries={['/integritet']}`:
    - `to="/demo"` ger en länk med `href="/demo"`;
    - `href="#sa-fungerar-det"` ger exakt `getAttribute('href') === '#sa-fungerar-det'`;
    - utan variant och storlek har länken klasserna för `primary` och `md`;
    - `variant="accent" size="lg"` ger de klasserna;
    - länken har inget attribut `variant` eller `size`;
    - testet `lägger anroparens className sist på länken` (D82):
      `className="mt-4"` blir sista klassen på länken;
    - testet `to="" kastar` och testet `href="" kastar` (namnen innehåller
      `to=""` respektive `href=""`): `render` kastar, och
      `toThrow(new Error('ButtonLink: to och href får inte vara tomma.'))`
      kräver hela meddelandet. Under testet tystas `console.error` med
      `vi.spyOn(console, 'error').mockImplementation(() => {})`, som
      återställs efteråt. Kastar `render` inte vidare felet från
      komponenten (React 19), lämnas det till arkitekten med utdatan. Testet
      ändras inte på egen hand.
  - `ref` (D80): ett test för `Button` och ett för `ButtonLink`, både med
    `to` och med `href`. Namnen innehåller `ref`, och `ref.current` ska vara
    `<button>` respektive `<a>`.

### 6.2 Input (`Input.tsx`) - 1.9

```ts
export interface InputProps
  extends Omit<
    React.ComponentPropsWithRef<'input'>,                  // D80: med ref
    'size' | 'aria-describedby' | 'aria-invalid'
  > {
  label: string;             // obligatorisk, alltid kopplad med <label htmlFor>
  hideLabel?: boolean;       // etiketten blir visuellt dold (sr-only), inte borttagen
  hint?: string;             // hjälptext under fältet; '' räknas som ingen
  error?: string;            // felmeddelande; '' räknas som inget fel
}
export function Input(props: InputProps): JSX.Element;
```

- `id` (D80): `const id = idProp || generatedId;` ordagrant, med
  `generatedId = useId()`. `id=""` räknas alltså som att `id` saknas och
  ger ett genererat id, inte `for=""` och `aria-describedby="-hint"`.
- `const hasHint = Boolean(hint);` och `const hasError = Boolean(error);`
  står ordagrant en gång var, och alla villkor nedan läser bara dem.
- `aria-describedby` = `<id>-hint` och/eller `<id>-error`, i den ordningen
  och åtskilda med ett mellanslag. Attributet utelämnas (`undefined`, inte
  `''`) när ingen av dem finns.
- `aria-invalid` (D78): `true` när `hasError`, annars utelämnat
  (`undefined`). Aldrig `"false"`.
- Krockande props (D78): `aria-describedby` och `aria-invalid` är bortplockade
  ur typen, så att TypeScript avvisar dem. Når de ändå fram, till exempel
  via en spridd `object`, vinner Input: `{...rest}` står först på
  `<input>`, och `id`, `required`, `aria-describedby`, `aria-invalid` och
  fältets beräknade `className` (`INPUT_BASE` och kanten) står efter.
  Anroparens `className` hamnar på omslaget, inte på `<input>`.
- `required` ger etikettens text följd av ` (obligatoriskt)` (inledande
  mellanslag U+0020), och `required` sätts på `<input>`.
- **Ingen anropare i `src/` sedan P5 - behålls därför att specen (avsnitt 6)
  kräver formulärkomponenter i komponentbiblioteket; första anropare blir
  inloggningen i Fas 3.**

Struktur och klasser, ordagrant (D78):

```
<div class={cn('flex flex-col gap-1', className)}>              omslaget får className
  <label htmlFor={id} class={hideLabel ? 'sr-only' : 'text-sm font-medium text-primary-900'}>
    {label}{required ? ' (obligatoriskt)' : null}
  </label>
  <input {...rest} id={id} required={required} aria-describedby=… aria-invalid=…
         class={cn(INPUT_BASE, hasError ? 'border-danger-700' : 'border-neutral-500')} />
  <p id="<id>-hint" class="text-sm text-neutral-600">{hint}</p>      bara när hasHint
  <p id="<id>-error" class="text-sm text-danger-700">{error}</p>     bara när hasError
</div>
```

```ts
const INPUT_BASE =
  'h-11 w-full rounded-md border bg-white px-3 text-base text-primary-900 outline-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2';
```

- Felet har ingen `role` och ingen `aria-live` (D78). Det läses upp genom
  `aria-describedby` när fältet får fokus. Ett formulär som behöver annonsera
  fel direkt (Fas 3) gör det själv.
- Fokusringen är `outline-primary-900`, eftersom Input bara används på ljus
  botten (N3, 4.4).
- Kontrast: kant N1, N2 (och `danger-700` mot `white`/`neutral-50`, T14,
  T13), text T2, hint T3, T4, fel T13, T14.

Tester i `Input.test.tsx`, med `label="E-post"`, `hint="Vi delar aldrig adressen."`
och `error="Ange en giltig e-postadress."` (olika texter, så att testet ser
vilken som läses):
- `getByLabelText('E-post')` hittar fältet. Med `id="epost"` har fältet
  `id` `epost`. Utan `id` har det ett icke-tomt `id`, och `aria-describedby`
  bygger på det.
- Testet `id="" ger ett genererat id` (D80; namnet innehåller `id=""`):
  med `id=""` och hint hittar `getByLabelText('E-post')` fältet, fältets
  `id` är inte tomt, och `aria-describedby` är `` `${input.id}-hint` ``.
- `ref` (D80): ett test vars namn innehåller `ref` kräver att
  `ref.current` är fältet.
- `hideLabel`: namnet finns kvar, och etiketten har `sr-only`. Utan
  `hideLabel` har den inte `sr-only`.
- Med `id="epost"`, de fyra kombinationerna:
  - ingen hint, inget fel: inget `aria-describedby`, inget `aria-invalid`,
    inget element med id `epost-hint` eller `epost-error`, kant
    `border-neutral-500`;
  - bara hint: `aria-describedby="epost-hint"`, inget `aria-invalid`;
  - bara fel: `aria-describedby="epost-error"`, `aria-invalid="true"`,
    `border-danger-700` och inte `border-neutral-500`;
  - båda: `aria-describedby="epost-hint epost-error"`, `aria-invalid="true"`.
- `hint=""` och `error=""` ger samma resultat som när de saknas.
- Hintens och felets text och klasser enligt strukturen; felet har inget
  attribut `role`.
- Testet `två fält utan id får olika id, och etiketterna pekar på rätt fält`
  (D83): två `Input` utan `id` i samma rendering har olika `id`, och
  `getByLabelText` för varje etikett ger sitt eget fält.
- Testet `hint och fel har sina id` (D82): med `id="epost"`, hint och fel
  har `document.getElementById('epost-hint')` hintens text och
  `document.getElementById('epost-error')` felets text.
- `required`: namnet är `E-post (obligatoriskt)`, och fältet är
  `toBeRequired()`. Utan `required` är namnet exakt `E-post`.
- Tab ger fokus, och fältet har `focus-visible:outline-2`,
  `focus-visible:outline-offset-2` och `outline-primary-900`.
- `className="mt-4"`: omslaget har klassen, fältet har den inte.
- Krockande props: `{ 'aria-describedby': 'annat', 'aria-invalid': 'true' }`
  spridd som `object` på en Input med `id="epost"` och bara hint ger
  `aria-describedby="epost-hint"` och inget `aria-invalid`.

### 6.3 Card (`Card.tsx`) - 1.10

Gemensamt för 1.10 (D84):
- Klasssträngarna står ordagrant. Radbrytningar är de som Prettier ger, och
  konstanterna exporteras inte.
- Testerna jämför klasslistor som mängder (`split(' ').sort()`) mot
  literaler i testfilen.
- Testnamnen innehåller fallsträngarna i "Mutationerna i 1.10" (5.1).
- Ett test som kastar tystar `console.error` med
  `vi.spyOn(console, 'error').mockImplementation(() => {})`, återställer
  den efteråt och kräver hela meddelandet med `toThrow(new Error('…'))`.
- `ref` följer med i `{...rest}` och plockas inte ut ur props, i varken
  Card eller Badge. Skeleton och EmptyState sprider inga HTML-attribut till
  något element och exponerar alltså inget DOM-element. De tar därför inte
  `ref` (avsnitt 6, inledningen).

```ts
// web/src/components/ui/Card.tsx
export type CardElement = 'div' | 'article' | 'li';
export type CardVariant = 'default' | 'elevated';
export type CardPadding = 'none' | 'md' | 'lg';
export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  ref?: React.Ref<HTMLElement>;   // D80; elementet beror på `as`, så ComponentPropsWithRef passar inte
  as?: CardElement;               // standard 'div'
  variant?: CardVariant;          // standard 'default'
  padding?: CardPadding;          // standard 'md'; 'none' för kort med bild i kanten
}
export function Card(props: CardProps): JSX.Element;
//   parameterlistan: { as = 'div', variant = 'default', padding = 'md', className, ...rest }
//   returnerar createElement(as, { ...rest, className: cn(CARD_VARIANT_CLASSES[variant], CARD_PADDING_CLASSES[padding], className) })
```

```ts
const CARD_VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'rounded-lg border border-neutral-300 bg-white',
  elevated: 'rounded-lg bg-white shadow-md',
};

const CARD_PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  md: 'p-5',
  lg: 'p-8',
};
```

- `createElement` och inte en JSX-tagg med unionstyp, eftersom `ref` har
  typen `Ref<HTMLElement>` och ska passa alla tre elementen. I 1.10 godtog
  `tsc -b` anropet (`k10-20261123T192536.log`, EXIT=0, avsnitt 12).
- Inga sträng-props som avgör något. `className=""` försvinner i `cn`.
- Ingen ARIA. Anroparen ger `aria-labelledby` och liknande, och de följer
  med i `{...rest}`.
- Tester i `Card.test.tsx`, med namnen ordagrant:
  - `standardvärden ger div, variant default och padding md`: `DIV`,
    klasserna för `default` och `md`;
  - `variant default ger sina klasser` (med `padding="md"`);
  - `variant elevated ger sina klasser` (med `padding="md"`);
  - `padding none ger inga paddingklasser` (bara klasserna för `default`);
  - `padding md ger p-5` och `padding lg ger p-8` (med `variant="default"`);
  - `as article ger article` och `as li ger li` (inuti en `<ul>`);
  - `className sist`: `className="mt-4"` blir sista klassen;
  - `ref pekar på elementet`: `createRef<HTMLElement>()`, och `ref.current`
    är kortets element;
  - `skickar vidare övriga attribut`: `aria-labelledby="rubrik"` står på
    elementet.

### 6.4 Badge (`Badge.tsx`) - 1.10

```ts
export type BadgeVariant = 'neutral' | 'accent';
export interface BadgeProps extends React.ComponentPropsWithRef<'span'> {   // D80
  variant?: BadgeVariant;         // standard 'neutral'
}
export function Badge(props: BadgeProps): JSX.Element;
//   parameterlistan: { variant = 'neutral', className, ...rest }
//   renderar <span {...rest} className={cn(BADGE_BASE, BADGE_VARIANT_CLASSES[variant], className)} />
```

```ts
const BADGE_BASE = 'inline-block rounded-sm px-2 py-0.5 text-sm font-medium';

const BADGE_VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-primary-100 text-primary-900',
  accent: 'bg-accent-100 text-accent-700',
};
```

- Kontrast: `neutral` T11, `accent` T10.
- Används för "Illustration" (för styrelsen). "Exempel" (prisplanen,
  `variant="accent"`, D27) och "Illustration" i mobilappen fanns till och med
  1.18 och togs bort i 1.18b (A18, A19, D115). Varianten `accent` står kvar i
  komponentbiblioteket och prövas av `Badge.test.tsx` (D115).
- Inga sträng-props som avgör något, och ingen ARIA.
- Tester i `Badge.test.tsx`:
  - `standardvärden ger variant neutral`;
  - `variant neutral ger sina klasser`;
  - `variant accent ger sina klasser`;
  - `className sist`;
  - `ref pekar på elementet` (`<span>`);
  - `visar texten` (`<Badge>Exempel</Badge>` har texten `Exempel`).

  Klasslistorna är `BADGE_BASE` plus variantens sträng.

### 6.5 Skeleton (`Skeleton.tsx`) - 1.10

```ts
export type SkeletonShape = 'rect' | 'text' | 'circle';
export interface SkeletonProps {
  shape?: SkeletonShape;   // standard 'rect'
  className?: string;      // storlek sätts av anroparen
}
export function Skeleton(props: SkeletonProps): JSX.Element;
//   parameterlistan: { shape = 'rect', className }
//   renderar <div aria-hidden="true" className={cn(SKELETON_BASE, SKELETON_SHAPE_CLASSES[shape], className)} />
```

```ts
const SKELETON_BASE = 'bg-primary-100 motion-safe:animate-pulse';

const SKELETON_SHAPE_CLASSES: Record<SkeletonShape, string> = {
  rect: 'rounded-lg',
  text: 'h-4 w-full rounded-sm',
  circle: 'aspect-square rounded-full',
};
```

- `lines` utgår (D84). Ingen anropare i Fas 1 använder den, och en
  heltalskontroll vore en gren utan anropare. `text` är en rad.
- `prefers-reduced-motion` (D84): animationen finns bara bakom
  `motion-safe:`, som i Tailwind 4 ger
  `@media (prefers-reduced-motion: no-preference)`. Klassen
  `animate-pulse` utan prefix får inte förekomma. Vid `reduce` är ytan
  stilla. Den byggda CSS:en prövas med `css-motion` (5.1).
- ARIA: alltid `aria-hidden="true"`, ingen `role`. Tillståndet "laddar"
  annonseras av behållaren: `LazySection` sätter `aria-busy="true"` (6.9,
  1.13), inte Skeleton.
- Tester i `Skeleton.test.tsx`:
  - `standardvärden ger form rect`;
  - `form rect ger sina klasser`, `form text ger sina klasser` och
    `form circle ger sina klasser` (`SKELETON_BASE` plus formens sträng);
  - `aria-hidden är alltid satt` (för alla tre formerna);
  - `motion-safe: animationen har prefixet och inget fristående animate-pulse`:
    klasslistan innehåller `motion-safe:animate-pulse`, och ingen post är
    exakt `animate-pulse`;
  - `className sist`.

### 6.6 EmptyState (`EmptyState.tsx`) - 1.10

```ts
export interface EmptyStateProps {
  title: string;                 // obligatorisk; tom eller bara blanktecken kastar
  description?: string;          // '' räknas som ingen
  icon?: React.ReactNode;        // dekorativ, aria-hidden
  action?: React.ReactNode;      // t.ex. <ButtonLink to="/">
  headingLevel?: 1 | 2 | 3;      // standard 2
}
export function EmptyState(props: EmptyStateProps): JSX.Element;
//   parameterlistan: { title, description, icon, action, headingLevel = 2 }
```

Struktur, ordagrant:

```
if (title.trim() === '') throw new Error('EmptyState: title får inte vara tom.');
const Heading = `h${headingLevel}` as const;

<div className="flex flex-col items-center gap-4 py-16 text-center">
  {icon ? <span aria-hidden="true">{icon}</span> : null}
  <Heading className="font-heading text-3xl font-semibold text-primary-900">{title}</Heading>
  {description ? <p className="max-w-prose text-neutral-600">{description}</p> : null}
  {action ? <div>{action}</div> : null}
</div>
```

- Klasserna står direkt i JSX. I 1.10 prövades de inte (regel 3 gällde då
  bara konstanter och tabellposter, LARDOMAR 2026-11-23, P5, 1.10). I 1.11
  får `EmptyState.test.tsx` testet för klasserna nedan, och W71–W73 prövar
  det (D85). `EmptyState.tsx` ändras inte.
- Kontrast: rubriken T1 och beskrivningen T3.
- Tomma strängar (D84):
  - `title` som är tom eller bara har blanktecken kastar
    `Error('EmptyState: title får inte vara tom.')`, eftersom en tom
    rubrik är ett tillgänglighetsfel.
  - `description=""` renderar ingen `<p>`.
- ARIA: ikonens `<span>` har `aria-hidden="true"`. Omslaget har ingen roll
  och ingen etikett. Rubriken räcker, och sidorna i 7.9 har den som `<h1>`.
- Används av `NotFoundPage` med `headingLevel={1}` (7.9). I 1.5b
  användes den också av `DemoPlaceholderPage`, som togs bort i 1.12
  andra varvet (D93).
- Tester i `EmptyState.test.tsx`:
  - `standardvärden ger rubriknivå 2`: rubriken är en `<h2>` med titeln;
  - `rubriknivå 1 ger h1` och `rubriknivå 3 ger h3`;
  - `utan valfria delar renderas bara rubriken`: omslaget har exakt ett
    barn, rubriken;
  - `med alla delar renderas ikon, beskrivning och åtgärd i ordning`:
    omslagets barn är i tur och ordning `<span aria-hidden="true">` med
    ikonen, rubriken, `<p>` med beskrivningen och `<div>` med åtgärden;
  - `description="" renderas inte`: omslaget har bara rubriken;
  - `tom title kastar` (`title=""`) och `title med bara mellanslag kastar`
    (`title="   "`), båda med hela meddelandet.
  - Tillagt i 1.11 (D85): `omslag, rubrik och beskrivning har sina klasser`.
    Med `description` jämförs klasslistorna som mängder med literalerna
    `['flex', 'flex-col', 'gap-4', 'items-center', 'py-16', 'text-center']`
    för omslaget, `['font-heading', 'font-semibold', 'text-3xl', 'text-primary-900']`
    för rubriken och `['max-w-prose', 'text-neutral-600']` för `<p>`.

### 6.7 Toast (`Toast.tsx`, `toastContext.ts`) - 1.11

Gemensamt för 1.11 (D85), utöver det som 6.3 säger för 1.10 och som
gäller här också (ordagranna klasser, mängdjämförelse mot literaler,
testnamn med fallsträngarna i "Mutationerna i 1.11", tystad
`console.error` när `render` kastar):
- Ingen komponent i 1.11 tar `ref`, `className` eller spridda
  HTML-attribut. `ToastProvider` och `Accordion` exponerar inget element som
  anroparen behöver, och ingen anropare i Fas 1 behöver en egen klass
  (avsnitt 6, inledningen: `ref` gäller komponenter som exponerar ett
  DOM-element).
- Ingen in- eller ut-animation. Den enda rörelsen är accordionpilens
  rotation, bakom `motion-safe:`.
- Tester med tid (D86) har de här raderna ordagrant i `Toast.test.tsx`:

  ```ts
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('jest', { advanceTimersByTime: vi.advanceTimersByTime });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
  ```

  `user` skapas med `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`,
  och klockan flyttas med `act(() => { vi.advanceTimersByTime(<ms>); })`.
  `shouldAdvanceTime` används inte.

`toastContext.ts` innehåller kontexten och kroken. Skäl som för
`buttonClassName.ts` (D78): `react-refresh/only-export-components` varnar för
en `.tsx` som exporterar en krok, och K8 har `--max-warnings 0`.

```ts
// web/src/components/ui/toastContext.ts
import { createContext, useContext } from 'react';

export type ToastVariant = 'info' | 'success' | 'error';
export interface ToastOptions {
  title: string;            // obligatorisk; tom eller bara blanktecken kastar
  description?: string;     // '' räknas som ingen
  variant?: ToastVariant;   // standard 'info'
  durationMs?: number;      // standard 0 för 'error', annars 5000; 0 = stängs bara manuellt
}
export interface ToastApi {
  show(options: ToastOptions): string;   // returnerar 'toast-<n>', n = 1, 2, … per provider
  dismiss(id: string): void;             // okänt id gör ingenting; flyttar aldrig fokus
}
export const ToastContext = createContext<ToastApi | null>(null);
export function useToast(): ToastApi;
//   const api = useContext(ToastContext);
//   if (api === null) throw new Error('useToast måste användas inom ToastProvider.');
//   return api;

// web/src/components/ui/Toast.tsx
export function ToastProvider(props: { children: React.ReactNode }): JSX.Element;
```

Fel, ordagrant:

| Var | Villkor | Fel |
|-----|---------|-----|
| `useToast` | anropad utanför `ToastProvider` | `new Error('useToast måste användas inom ToastProvider.')` |
| `show` | `title.trim() === ''` | `new Error('Toast: title får inte vara tom.')` |
| `show` | `!Number.isInteger(durationMs) \|\| durationMs < 0` (efter standardvärdet) | `new Error('Toast: durationMs måste vara ett heltal som är 0 eller större.')` |
| `show` | `durationMs > 2147483647` (efter kontrollen ovan, D88) | `new Error('Toast: durationMs får vara högst 2147483647.')` |

Tomma strängar och gränser: `title` `''` eller bara blanktecken kastar;
`description=""` ger ingen `<p>`; `durationMs` `0` stänger aldrig av sig
själv, `1` stänger efter 1 ms, `-1`, `1.5`, `NaN` och `Infinity` kastar
med det första meddelandet, `2147483647` tas emot och `2147483648` kastar
med det andra (D88). 2147483647 är största fördröjningen som `setTimeout`
tar emot; ett större värde körs direkt i Node och i webbläsare.
`dismiss('')` och `dismiss` med okänt id gör ingenting.

`Toast.tsx`, struktur och uttryck ordagrant (radbrytningar och indrag är
Prettiers):

```tsx
interface ToastEntry {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  durationMs: number;
}

const TOAST_REGION =
  'pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 outline-none';
const TOAST_STACK = 'flex flex-col items-end gap-2';
const TOAST_BASE =
  'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg p-4 shadow-lg';
const TOAST_VARIANT_CLASSES: Record<ToastVariant, string> = {
  info: 'bg-white text-primary-900',
  success: 'bg-success-100 text-success-700',
  error: 'bg-danger-100 text-danger-700',
};
const TOAST_CLOSE =
  'shrink-0 rounded-sm p-1 outline-current focus-visible:outline-2 focus-visible:outline-offset-2';

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState<readonly ToastEntry[]>([]);
  const nextId = useRef(0);
  const regionRef = useRef<HTMLElement>(null);

  const dismiss = useCallback((id: string): void => {
    setToasts((current) => current.filter((entry) => entry.id !== id));
  }, []);

  const close = useCallback((id: string): void => {
    dismiss(id);
    regionRef.current!.focus();
  }, [dismiss]);

  const show = useCallback(({ title, description, variant = 'info', durationMs = variant === 'error' ? 0 : 5000 }: ToastOptions): string => {
    if (title.trim() === '') throw new Error('Toast: title får inte vara tom.');
    if (!Number.isInteger(durationMs) || durationMs < 0)
      throw new Error('Toast: durationMs måste vara ett heltal som är 0 eller större.');
    if (durationMs > 2147483647)
      throw new Error('Toast: durationMs får vara högst 2147483647.');
    nextId.current += 1;
    const id = `toast-${nextId.current}`;
    setToasts((current) => [...current, { id, title, description, variant, durationMs }]);
    return id;
  }, []);

  const api = useMemo<ToastApi>(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext value={api}>
      {children}
      <section ref={regionRef} tabIndex={-1} aria-label="Notiser" className={TOAST_REGION}>
        <div role="status" className={TOAST_STACK}>
          {toasts.filter((entry) => entry.variant !== 'error').map((entry) => (
            <ToastItem key={entry.id} toast={entry} onDismiss={dismiss} onClose={close} />
          ))}
        </div>
        <div role="alert" className={TOAST_STACK}>
          {toasts.filter((entry) => entry.variant === 'error').map((entry) => (
            <ToastItem key={entry.id} toast={entry} onDismiss={dismiss} onClose={close} />
          ))}
        </div>
      </section>
    </ToastContext>
  );
}

function ToastItem({ toast, onDismiss, onClose }: {
  toast: ToastEntry;
  onDismiss: (id: string) => void;   // timern: flyttar inte fokus
  onClose: (id: string) => void;     // knappen och Escape: fokus till regionen
}) {
  const { id, title, description, variant, durationMs } = toast;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;

  useEffect(() => {
    if (durationMs === 0 || paused) return;
    const timer = setTimeout(() => onDismiss(id), durationMs);
    return () => clearTimeout(timer);
  }, [id, durationMs, paused, onDismiss]);

  return (
    <div
      className={cn(TOAST_BASE, TOAST_VARIANT_CLASSES[variant])}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="flex-1">
        <p className="font-semibold">{title}</p>
        {description ? <p className="mt-1 text-sm">{description}</p> : null}
      </div>
      <button
        type="button"
        aria-label="Stäng notis"
        className={TOAST_CLOSE}
        onClick={() => onClose(id)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            onClose(id);
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <CloseIcon />
      </button>
    </div>
  );
}
```

- Typerna i parameterlistorna skrivs ut som ovan; `ToastProvider` har
  typen i signaturen ovan och returtypen `React.JSX.Element`, som de andra
  komponenterna. `ToastItem` exporteras inte.
- ARIA (D85): `<section aria-label="Notiser">` och de två levande
  behållarna (`role="status"`, implicit `aria-live="polite"`, för `info`
  och `success`; `role="alert"`, implicit `aria-live="assertive"`, för
  `error`) finns i DOM från första renderingen, före första notisen.
  Annars annonseras inte den första. Fokus flyttas aldrig till en notis när
  den visas.
- Tangentbord och fokus: stängknappen nås med Tab och aktiveras med Enter
  och mellanslag (inbyggt i `<button>`). Escape när knappen har fokus
  stänger notisen. Knappen är det enda fokuserbara elementet i en notis,
  så Escape-hanteraren sitter på den (`jsx-a11y/no-static-element-interactions`
  i `strict` förbjuder `onKeyDown`, `onFocus` och `onMouseEnter` på en
  `<div>`; `onPointerEnter` ingår inte i regelns lista). När notisen
  stängs med knappen eller Escape flyttas fokus till regionen, som har
  `tabIndex={-1}`, så att fokus inte hamnar på `<body>`. Timern och
  `dismiss` flyttar aldrig fokus.
- Timer: pausas medan pekaren är över notisen eller knappen har fokus, och
  startar om med hela `durationMs` när båda har upphört. En ny notis
  startar inte om tiden för en äldre (`dismiss` är stabil genom
  `useCallback`).
- Kontrast: info T17, success T16, error T15. Fokusringen
  (`outline-current`) har textens färg: primary-900 mot white, success-700
  mot success-100 och danger-700 mot danger-100, alla över 3:1 (T17, T16,
  T15 i 4.2 är ≥ 4,5). `css-outline` (5.1) visar att klassen finns i den
  byggda CSS:en.
- **Ingen anropare i `src/` sedan P5 - behålls därför att specen (avsnitt 6)
  kräver toasts i komponentbiblioteket; första anropare blir inloggningen i
  Fas 3.** `ToastProvider` monteras inte i `App.tsx` i Fas 1.

Tester. Notiserna skapas med `renderHook(() => useToast(), { wrapper: ToastProvider })`
och `act(() => { result.current.show({ … }); })`, så att testfilen inte
tilldelar variabler under rendering. "Notisens element" är
`screen.getByText('<titel>').parentElement!.parentElement!`. Titlarna och
beskrivningarna skiljer sig åt i varje test (`'Sparat'`,
`'Bokningen är sparad.'`, `'Något gick fel'`).

`toastContext.test.ts`:
- `useToast utanför ToastProvider kastar`: `renderHook(() => useToast())`
  kastar `new Error('useToast måste användas inom ToastProvider.')`.
- `useToast inom ToastProvider ger show och dismiss`: båda är funktioner.

`Toast.test.tsx`, namnen ordagrant:
- `behållarna finns före första notisen`: utan `show` finns
  `getByRole('region', { name: 'Notiser' })`, `getByRole('status')` och
  `getByRole('alert')`, och båda behållarna är tomma.
- `info hamnar i status`, `success hamnar i status` och
  `error hamnar i alert och inte i status` (`within`).
- `standardvärden ger variant info`: utan `variant` har notisens element
  klasserna för `info`.
- `variant info ger sina klasser`, `variant success ger sina klasser` och
  `variant error ger sina klasser`: `TOAST_BASE` plus variantens sträng.
- `regionen och behållarna har sina klasser`.
- `rubrik, beskrivning och stängknapp har sina klasser`: omslaget kring
  texten `['flex-1']`, rubriken `['font-semibold']`, beskrivningen
  `['mt-1', 'text-sm']` och knappen `TOAST_CLOSE`.
- `visar rubrik och beskrivning`; `utan beskrivning renderas bara rubriken`
  (omslaget kring texten har exakt ett barn); `description="" renderas inte`
  (samma krav med `description: ''`).
- `id är unikt per notis`: två `show` ger `['toast-1', 'toast-2']`.
- `tom title kastar` och `title med bara mellanslag kastar`;
  `durationMs 1.5 kastar` och `durationMs -1 kastar`, alla med hela
  meddelandet.
- `stängs efter 5000 ms som standard`: kvar efter 4999 ms, borta efter
  ytterligare 1 ms.
- `error stängs inte av sig själv` och `durationMs 0 stänger aldrig`: kvar
  efter 60000 ms.
- `durationMs 1 stänger efter 1 ms`: kvar efter 0 ms, borta efter 1 ms.
- `durationMs 2147483648 kastar` (D88): hela meddelandet
  `'Toast: durationMs får vara högst 2147483647.'`.
- `durationMs 2147483647 stänger inte direkt` (D88): med riktiga timers,
  enligt LARDOMAR 2026-11-23 (P5, 1.11). Testet börjar med
  `vi.useRealTimers()` (afterEach återställer som vanligt), visar notisen
  och kör `await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });`.
  Notisen är kvar. Testet asserterar inte på körtid: utan gränsen körs
  `setTimeout` med en för stor fördröjning efter ungefär 1 ms, så notisen
  är då borta inom de 50 ms.
- `en ny notis startar inte om tiden för en äldre`: A visas, 3000 ms, B
  visas, 2000 ms; A är borta och B kvar.
- `stängknappen stänger med klick`: `getByRole('button', { name: 'Stäng notis' })`.
- `Tab och Enter stänger`: efter `user.tab()` har knappen fokus, och
  `{Enter}` stänger.
- `Escape stänger` och `annan tangent än Escape stänger inte` (`a`).
- `fokus flyttas till Notiser när notisen stängs`: efter Escape har
  regionen fokus.
- `dismiss stänger utan att flytta fokus`: efter `dismiss(id)` är notisen
  borta och regionen har inte fokus.
- `stänger bara sin egen notis`: två notiser, den förstas knapp; den andra
  är kvar.
- `pausar när pekaren är över notisen` (`user.hover`, kvar efter 10000 ms)
  och `fortsätter när pekaren lämnar notisen` (`user.unhover`, borta efter
  5000 ms).
- `pausar när fokus är i notisen` (`user.tab()`, kvar efter 10000 ms) och
  `fortsätter när fokus lämnar notisen` (`act(() => { knapp.blur(); })`,
  borta efter 5000 ms).

Ger `user.hover` ingen `pointerenter` i jsdom, eller ger K8 ett fel från
`jsx-a11y` för strukturen ovan, lämnas det tillbaka till arkitekten med
utdatan. Strukturen ändras inte på egen hand.

### 6.8 Accordion (`Accordion.tsx`) och ikonerna - 1.11

```ts
// web/src/components/ui/Accordion.tsx
export interface AccordionItem {
  id: string;                    // React-nyckel, unik inom listan; används inte i DOM
  title: string;                 // tom eller bara blanktecken kastar
  content: React.ReactNode;
}
export interface AccordionProps {
  items: readonly AccordionItem[];
  headingLevel: 2 | 3 | 4;       // obligatorisk, inget standardvärde
}
export function Accordion(props: AccordionProps): JSX.Element;
//   parameterlistan: { items, headingLevel }
```

Struktur och uttryck ordagrant (radbrytningar och indrag är Prettiers):

```tsx
const ACCORDION_BASE = 'divide-y divide-neutral-300 border-y border-neutral-300';
const ACCORDION_BUTTON =
  'flex w-full items-center justify-between gap-4 py-5 text-left font-heading text-xl font-semibold text-primary-900 outline-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2';
const ACCORDION_PANEL = 'pb-5';

const baseId = useId();
const [openIndexes, setOpenIndexes] = useState<ReadonlySet<number>>(() => new Set());
const Heading = `h${headingLevel}` as const;

function toggle(index: number): void {
  setOpenIndexes((current) => {
    const next = new Set(current);
    if (next.has(index)) {
      next.delete(index);
    } else {
      next.add(index);
    }
    return next;
  });
}

<div className={ACCORDION_BASE}>
  {items.map((item, index) => {
    if (item.title.trim() === '')
      throw new Error('Accordion: title får inte vara tom.');
    const open = openIndexes.has(index);
    const panelId = `${baseId}-panel-${index}`;
    return (
      <div key={item.id}>
        <Heading>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            className={ACCORDION_BUTTON}
            onClick={() => toggle(index)}
          >
            <span>{item.title}</span>
            <ChevronDownIcon
              className={cn('shrink-0 motion-safe:transition-transform', open && 'rotate-180')}
            />
          </button>
        </Heading>
        <div id={panelId} hidden={!open} className={ACCORDION_PANEL}>
          {item.content}
        </div>
      </div>
    );
  })}
</div>
```

| Villkor | Fel, ordagrant |
|---------|----------------|
| `item.title.trim() === ''` | `new Error('Accordion: title får inte vara tom.')` |

Beslut (D85), proportionerligt efter WAI-ARIA APG:s mönster Accordion och
användningen i 7.7 (FAQ med nio frågor, från 1.18b åtta (D115),
`headingLevel={3}`, alla stängda från början):
- Varje rubrik `<hN>` innehåller bara en `<button>` med `aria-expanded`
  (`"true"`/`"false"`) och `aria-controls` = panelens `id`. Panelen har
  attributet `hidden` när den är stängd.
- Panelen har **ingen** `role="region"` och inget `aria-labelledby`, och
  knappen därför inget `id`. APG avråder från `region` när fler än ungefär
  sex paneler kan vara öppna samtidigt, och FAQ:n hade nio (från 1.18b
  åtta, fortfarande fler än sex, D115).
- Tangentbord: Tab och Shift+Tab mellan knapparna, Enter och mellanslag
  växlar (inbyggt i `<button>`). Pil upp/ned och Home/End byggs inte; APG
  anger dem som valfria, och FAQ:n behöver dem inte.
- Flera paneler kan vara öppna samtidigt, och alla är stängda från början.
  `allowMultiple` och `defaultOpenIds` utgår, eftersom ingen anropare i
  Fas 1 använder dem.
- Tillståndet och `id` bygger på index och `useId()`, inte på `item.id`,
  så att `item.id` bara är nyckeln och aldrig hamnar i ett `id`-attribut.
  Två `Accordion` på samma sida får olika `id`.
- Tomma strängar: `title` `''` eller bara blanktecken kastar, eftersom
  knappen då saknar namn. `item.id` kontrolleras inte; dubbletter ger
  Reacts varning om nycklar. `content` `''` ger en tom panel.
- Kontrast: knapptexten T1 (sidans botten), fokusringen N3, panelens text
  ärver `primary-900` (T1). `neutral-300` är dekorativa avdelare (4.1).

Tester i `Accordion.test.tsx`, med
`[{ id: 'forsta', title: 'Första frågan', content: 'Första svaret' }, { id: 'andra', title: 'Andra frågan', content: 'Andra svaret' }]`
och `headingLevel={3}` om inget annat sägs, namnen ordagrant:
- `standardläget är stängt`: båda knapparna har `aria-expanded="false"`,
  och `getByText('Första svaret')` är `not.toBeVisible()`.
- `klick öppnar och stänger`: första klicket ger `aria-expanded="true"` och
  synlig panel, andra klicket stänger igen.
- `Enter växlar` och `mellanslag växlar`: efter `user.tab()` har första
  knappen fokus, och `{Enter}` respektive `' '` öppnar panelen.
- `Tab går till nästa rubrikknapp`: två `user.tab()` ger fokus på andra
  knappen.
- `flera kan vara öppna samtidigt`: båda öppnas, båda har `"true"`.
- `aria-controls pekar på panelen`: `document.getElementById(<aria-controls>)`
  innehåller svaret, och knapparnas `aria-controls` skiljer sig åt.
- `två listor får olika id`: två `Accordion` med samma `items` i samma
  rendering ger fyra olika `aria-controls`.
- `rubriknivå 2 ger h2`, `rubriknivå 3 ger h3` och `rubriknivå 4 ger h4`:
  `getAllByRole('heading', { level })` ger två rubriker, och varje rubrik
  innehåller sin knapp.
- `knappen har typ button`.
- `pilen roteras bara när panelen är öppen`: pilens `<svg>` har klasserna
  `['motion-safe:transition-transform', 'shrink-0']` när panelen är stängd
  och dessutom `rotate-180` när den är öppen.
- `omslag, knapp och panel har sina klasser`: `ACCORDION_BASE`,
  `ACCORDION_BUTTON` och `ACCORDION_PANEL` som literaler.
- `tom title kastar` och `title med bara mellanslag kastar`, med hela
  meddelandet.

**Ikonerna** (en fil och en testfil per ikon, D85):

```tsx
// web/src/components/icons/ChevronDownIcon.tsx
export function ChevronDownIcon({ className }: { className?: string }): React.JSX.Element;
//   <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
//        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
//        aria-hidden="true" focusable="false" className={className}>
//     <path d="M6 9l6 6 6-6" />
//   </svg>

// web/src/components/icons/CloseIcon.tsx
export function CloseIcon(): React.JSX.Element;
//   samma <svg> utan className, med <path d="M6 6l12 12M18 6L6 18" />
```

- Ikonerna är alltid dekorativa (`aria-hidden="true"`, `focusable="false"`).
  Namnet kommer från knappen (`aria-label="Stäng notis"`, rubriktexten).
- Tester: `ChevronDownIcon.test.tsx` har `aria-hidden och focusable är satta`,
  `ritar pilen` (`d` är `M6 9l6 6 6-6`), `className hamnar på svg` och
  `utan className saknas class`. `CloseIcon.test.tsx` har
  `aria-hidden och focusable är satta` och `ritar krysset`
  (`d` är `M6 6l12 12M18 6L6 18`).

**`ui/index.ts` efter 1.11** (D85), med raderna i bokstavsordning efter
modulnamn:

```ts
export { Accordion } from './Accordion';
export type { AccordionItem, AccordionProps } from './Accordion';
export { Badge } from './Badge';
export type { BadgeProps, BadgeVariant } from './Badge';
export { Button, ButtonLink } from './Button';
export type { ButtonLinkProps, ButtonProps } from './Button';
export { buttonClassName } from './buttonClassName';
export type { ButtonSize, ButtonVariant } from './buttonClassName';
export { Card } from './Card';
export type { CardElement, CardPadding, CardProps, CardVariant } from './Card';
export { EmptyState } from './EmptyState';
export type { EmptyStateProps } from './EmptyState';
export { Input } from './Input';
export type { InputProps } from './Input';
export { Skeleton } from './Skeleton';
export type { SkeletonProps, SkeletonShape } from './Skeleton';
export { ToastProvider } from './Toast';
export { useToast } from './toastContext';
export type { ToastApi, ToastOptions, ToastVariant } from './toastContext';
```

`ToastContext` exporteras inte från `index.ts`. I 1.11 utökas
`index.test.ts` så här:
- Literalen i `exporterar exakt komponentbibliotekets namn` blir
  `['Accordion', 'Badge', 'Button', 'ButtonLink', 'Card', 'EmptyState', 'Input', 'Skeleton', 'ToastProvider', 'buttonClassName', 'useToast']`.
- Typtestet importerar också `AccordionItem`, `AccordionProps`, `ToastApi`,
  `ToastOptions` och `ToastVariant`.
- `typed` får först fälten
  `accordion: AccordionProps = { items: [], headingLevel: 3 }` och
  `accordionItem: AccordionItem = { id: 'fraga', title: 'Fråga', content: 'Svar' }`,
  och sist fälten
  `toastApi: ToastApi = { show: () => 'toast-1', dismiss: () => undefined }`,
  `toastOptions: ToastOptions = { title: 'Sparat' }` och
  `toastVariant: ToastVariant = 'error'`, i samma form som de befintliga.

**Tailwinds källor (D85).** `web/src/styles/index.css` får i 1.11 det här
innehållet ordagrant, så att klasser som bara finns i tester inte hamnar i
produktions-CSS:en (LARDOMAR 2026-11-23, P5, 1.10):

```css
@import 'tailwindcss';
@import './tokens.css';

@source not '../**/*.test.ts';
@source not '../**/*.test.tsx';
@source not '../../tests';

@layer base {
  body {
    @apply bg-neutral-50 font-body text-primary-900;
  }
}
```

Sökvägarna är relativa till `index.css` (`web/src/styles/`): de två
första gäller testfilerna under `web/src/`, den tredje `web/tests/`.
`css-testklasser` (5.1) visar att den fristående `.animate-pulse{` är borta.

### 6.9 Övriga delade komponenter

```ts
// web/src/components/media/ResponsiveImage.tsx
export interface ResponsiveImageProps {
  basePath: string;              // '/media/premises/laundry' -> laundry-480.avif osv.
  widths: readonly number[];     // [480, 800, 1200]
  alt: string;                   // obligatorisk; '' bara för rent dekorativa bilder
  sizes: string;
  width: number;                 // inneboende mått, mot CLS
  height: number;
  className?: string;
}
```

Renderar `<picture>` med `<source type="image/avif" srcSet=…>`,
`<source type="image/webp" srcSet=…>` och `<img src="<basePath>-800.jpg" srcSet=… sizes width height alt loading="lazy" decoding="async">`.
Används bara nedanför heron.

**`web/src/components/media/ResponsiveImage.tsx`** (1.14, D101), ordagrant
utom radbrytningar och indrag (gränssnittet ovan står ordagrant direkt
efter importen):

```tsx
import type { JSX } from 'react';

// gränssnittet ResponsiveImageProps ovan

function srcSet(basePath: string, widths: readonly number[], ext: string): string {
  return widths.map((w) => `${basePath}-${w}.${ext} ${w}w`).join(', ');
}

export function ResponsiveImage({
  basePath,
  widths,
  alt,
  sizes,
  width,
  height,
  className,
}: ResponsiveImageProps): JSX.Element {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(basePath, widths, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(basePath, widths, 'webp')} sizes={sizes} />
      <img
        src={`${basePath}-800.jpg`}
        srcSet={srcSet(basePath, widths, 'jpg')}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={className}
      />
    </picture>
  );
}
```

- `sizes` står på båda `<source>` och på `<img>`, eftersom webbläsaren
  läser `sizes` från den `<source>` den väljer, inte från `<img>`.
- `className` hamnar på `<img>`; `<picture>` har inga klasser. Utan
  `className` har `<img>` inget `class`-attribut.
- `src` är alltid `<basePath>-800.jpg`. Alla anropare i Fas 1 skickar
  `widths` `[480, 800, 1200]`; ingen kontroll av `widths` (ingen
  anropare kan nå en sådan gren).
- `srcSet` exporteras inte och har inget villkor.
- Tester i `ResponsiveImage.test.tsx` (1.14), namnen ordagrant. Alla
  renderar `<ResponsiveImage basePath="/media/premises/laundry" widths={[480, 800, 1200]} alt="Testbild" sizes="50vw" width={1200} height={800} className="w-full" />`
  om inget annat sägs, och jämför med literaler:
  - `första source är avif med srcset för varje bredd`: `type`
    `image/avif`, `srcset`
    `/media/premises/laundry-480.avif 480w, /media/premises/laundry-800.avif 800w, /media/premises/laundry-1200.avif 1200w`
    och `sizes` `50vw`;
  - `andra source är webp med srcset för varje bredd`: samma för `webp`;
  - `img har jpg som src och srcset`: `src`
    `/media/premises/laundry-800.jpg` och `srcset` med `jpg` som ovan;
  - `img har alt, sizes, width och height`: `getByRole('img', { name: 'Testbild' })`,
    `sizes` `50vw`, `width` `1200` och `height` `800`;
  - `img laddas lat och avkodas asynkront`: `loading` `lazy` och
    `decoding` `async`;
  - `className hamnar på img`: `img` har klassmängden `['w-full']`, och
    `<picture>` har inget `class`-attribut;
  - `utan className har img ingen class`: utan `className`-prop har `img`
    inget `class`-attribut;
  - `två källor och en img i picture i den ordningen`: barnens
    `tagName` är `['SOURCE', 'SOURCE', 'IMG']`.

**`web/src/features/landing/LazySection.tsx`** (1.13, D92; felgränsen
från 1.14 andra varvet, D105), ordagrant utom radbrytningar och indrag:

```tsx
import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type JSX,
  type LazyExoticComponent,
  type ReactNode,
} from 'react';
import { Button, Skeleton } from '../../components/ui';
import { cn } from '../../lib/cn';
import type { SectionId } from './content';

export type LazyRegionId = SectionId | 'sidfot';
export interface LazySectionProps {
  id: LazyRegionId;                                   // 'sidfot' bara för footern på landningssidan (1.19)
  component: LazyExoticComponent<() => JSX.Element>;  // skapad med lazy() på modulnivå
  minHeightClass: string;                             // uppskattad höjd, t.ex. 'min-h-[40rem]'; justeras i 1.22
}

const LAZY_SKELETON = 'mx-auto w-full max-w-content';
const LOAD_ERROR = 'mx-auto flex w-full max-w-content flex-col items-start gap-4 px-4 py-16 md:px-8';
const LOAD_ERROR_TEXT = 'text-neutral-600';

function mountsAtOnce(): boolean {
  return window.location.hash !== '' || typeof IntersectionObserver === 'undefined';
}

function MarkLoaded({ onLoaded, children }: { onLoaded: (loaded: true) => void; children: ReactNode }): ReactNode {
  useEffect(() => {
    onLoaded(true);
  }, [onLoaded]);
  return children;
}

// Fångar ett avvisat lazy()-löfte, så att resten av sidan står kvar (D105).
class LoadErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function reloadPage(): void {
  window.history.go(0);
}

function LoadError(): JSX.Element {
  return (
    <div className={LOAD_ERROR}>
      <p className={LOAD_ERROR_TEXT}>
        Den här delen av sidan kunde inte laddas. Kontrollera anslutningen och ladda om sidan.
      </p>
      <Button variant="secondary" onClick={reloadPage}>
        Ladda om sidan
      </Button>
    </div>
  );
}

export function LazySection({ id, component: Component, minHeightClass }: LazySectionProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(mountsAtOnce);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (visible) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setVisible(true);
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(ref.current!);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const afterLoad = () => {
      timer = setTimeout(() => setVisible(true), 200);
    };
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('load', afterLoad);
      clearTimeout(timer);
    };
  }, [visible]);

  const fallback = <Skeleton className={cn(LAZY_SKELETON, minHeightClass)} />;
  return (
    <div id={id} ref={ref} className="scroll-mt-4" aria-busy={loaded ? undefined : true}>
      {visible ? (
        <LoadErrorBoundary
          fallback={
            <MarkLoaded onLoaded={setLoaded}>
              <LoadError />
            </MarkLoaded>
          }
        >
          <Suspense fallback={fallback}>
            <MarkLoaded onLoaded={setLoaded}>
              <Component />
            </MarkLoaded>
          </Suspense>
        </LoadErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
```

**Felgränsen (1.14 andra varvet, D105).** `LoadErrorBoundary` omsluter
`Suspense` i varje omslag. Avvisas `lazy()`-löftet (nätet fallerar, eller
en ny version har publicerats och den gamla chunken finns inte längre),
visas `LoadError` i omslaget i stället för sektionen. Omslaget med `id`
och `scroll-mt-4` står kvar, och resten av sidan påverkas inte.
- Texten, ordagrant:
  `Den här delen av sidan kunde inte laddas. Kontrollera anslutningen och ladda om sidan.`
  Knappen: `Ladda om sidan`, `Button variant="secondary"` i
  standardstorleken (`type="button"` från `Button`). Klick anropar
  `window.history.go(0)`, som laddar om sidan och behåller hashen (D105).
- Ingen `role` och ingen `aria-live` på felrutan (D105). Inget ur felet
  (`message`, stackspår) visas.
- `LoadError` ligger i samma `MarkLoaded`, så `loaded` blir `true` också
  när sektionen har fallerat, och `aria-busy` tas bort. `loaded` betyder
  "klar, med sektionen eller med felrutan". Därmed väntar
  `scrollToHashWhenLoaded` (7.3) inte för evigt på en sektion som
  fallerat.
- Kontrast: texten T3 (`neutral-600` på `neutral-50`), knappen enligt
  `secondary` i 6.1 (T1, T2, T11, N3). Regel 3 pekar ut
  `text-neutral-600` i `LOAD_ERROR_TEXT`; `LOAD_ERROR` får sin första
  klass borttagen.
- Ett löfte som aldrig avgörs ger inget fel. Då står `Skeleton` kvar och
  omslaget behåller `aria-busy`. Att rullningen ger upp efter 10 s sköts
  av `SCROLL_WAIT_MS` i `LandingPage` (7.3, D105).
- React 19 skriver ett fångat fel till `console.error`. Testen som låter
  en import fallera tystar det med
  `vi.spyOn(console, 'error').mockImplementation(() => undefined)`.

Beteende: omslaget `<div id={id} className="scroll-mt-4">` finns alltid,
så att ankaret `#<id>` har ett mål innan sektionen laddat. Komponenten
monteras vid det första av:
(a) `IntersectionObserver` med `rootMargin: '400px 0px'` ser omslaget;
(b) 200 ms efter `window`-händelsen `load` (eller efter monteringen, om
`document.readyState` redan är `'complete'`), så att alla sektioner finns
för tangentbord och skärmläsare kort efter laddning;
(c) `location.hash` är satt när sidan öppnas - då monteras alla direkt;
(d) `IntersectionObserver` saknas (jsdom) - då monteras den direkt.
Att sidan rullar till ankaret sköter inte `LazySection` utan
`LandingPage`: webbläsaren försöker rulla till fragmentet innan React har
skapat omslaget och ger sedan upp (granskningen av 1.13, 2026-11-25).
Från 1.14 rullar `LandingPage` en gång, när inget omslag längre har
`aria-busy="true"` (7.3, D102); i 1.13 rullade den vid montering (7.2,
D99). `aria-busy` på omslaget är alltså också signalen för rullningen.
Tills komponenten har laddat, eller felrutan visas (D105), visas
`Skeleton` med `minHeightClass` (både innan den syns och som
`Suspense`-reserv), och omslaget har `aria-busy="true"`. `MarkLoaded` sätter `loaded` först när den lata
komponenten har renderats, eftersom `Suspense` håller tillbaka hela
underträdet till dess. Omslaget har ingen minsta höjd; den sitter på
`Skeleton` och försvinner när sektionen laddat. Ändrat i D92 mot den
tidigare texten här: `requestIdleCallback` utgår (fast 200 ms efter
`load`), och sidan rullar inte om till ankaret när sektionen laddat.
Den enda rullningen är den i `LandingPage` (D99, från 1.14 D102).
Sektionskomponenterna sätter inte `id` själva; de renderar
`<section aria-labelledby="<id>-rubrik">` med `<h2 id="<id>-rubrik">`.
`SiteFooter` renderar `<footer>` och tar inga props
(`export function SiteFooter(): JSX.Element`); på landningssidan ligger den i
`<LazySection id="sidfot" component={LazySiteFooter} …>`, på övriga sidor
renderas den direkt (D31).

## 7. Landningssidan

Ordning i `LandingPage`: `SiteHeader` (över heron), `<main id="innehall">` med
`Hero` (direktimporterad) och en `LazySection` per `SectionId` i ordningen i
`SectionId`-typen, och efter `</main>` `<LazySection id="sidfot">` med
`SiteFooter` (gränssnittet i 6.9). Exakt en `<h1>` på sidan, i heron.

Alla texter nedan är bindande ordagrant och står i `content.ts`.

### 7.1 Hero (1.12) - ingenting här lazy-loadas

- `<section aria-labelledby="hero-rubrik">`, `min-h-svh`, mediet i bakgrunden
  (`absolute inset-0 object-cover`), gradient från `overlay` (topp) till
  `overlay-strong` (botten) över mediet, text och knappar ovanpå.
- h1: `Boka föreningens lokaler utan krångel`
- Undertext: `Grannbo låter boende i bostadsrättsföreningen boka tvättstuga, bastu och festlokal, med föreningens egna regler inbyggda.`
- Knapp 1 (från 1.12 andra varvet, A17, D93): `LoginButton` variant `accent`,
  size `lg`, text `Logga in`, inaktiv med förklaringen
  `Inloggningen öppnar snart.` synlig under knappen. "Testa demon" och
  `/demo` finns inte längre.
- Knapp 2: `ButtonLink` `href="#sa-fungerar-det"`, variant `inverse`, size `lg`,
  text `Se hur det fungerar`.
- Media-val: `heroMedia.ts` nedan. Läge `poster` vid `prefers-reduced-motion: reduce`,
  `saveData === true` eller `effectiveType` `slow-2g`, `2g` eller `3g`;
  annars läge `video`.

- Läge `video`:
  `<video autoPlay muted loop playsInline preload="auto" poster="/media/hero-poster.jpg" aria-hidden="true" tabIndex={-1}>`
  med `<source src="/media/hero-drone.webm" type="video/webm">` före
  `<source src="/media/hero-drone.mp4" type="video/mp4">`. Plus en `Button`
  (variant `inverse`, size `sm`, ikon paus/spela) nere till höger med texten
  `Pausa bakgrundsvideon` respektive `Spela upp bakgrundsvideon`
  (WCAG 2.2.2: rörelse som startar automatiskt och varar mer än 5 s ska kunna
  pausas). React sätter `muted` som egenskap; testet kontrollerar
  `video.muted === true`.
- Videon och postern (A16, D81): `hero-drone.webm`, `hero-drone.mp4` och
  `hero-poster.jpg` konverteras i 1.12 från användarens egen video med
  `make-hero.mjs` (avsnitt 8). Videon loopar med `loop`, och övergången från
  slut till början är en övertoning som är inbakad i filen. Postern är den
  färdiga videons första bildruta, så att bilden inte hoppar när videon
  börjar spela. Komponenten ändras inte av A16; filnamnen är desamma.
- Läge `poster`: `<img src="/media/hero-poster.jpg" alt="" width="1920" height="1080" fetchPriority="high">`
  utan `loading`-attribut. Ingen `<video>` och ingen pausknapp renderas.
- `index.html` har `<link rel="preload" as="image" href="/media/hero-poster.jpg" fetchpriority="high">`.
- Tester: se "Testerna i 1.12" nedan (D90).

Punkterna ovan är översikten. Från D90 är filerna nedan facit för 1.12,
ordagrant utom radbrytningar och indrag (som Prettier, K26, ger).
Gemensamt: som i 5.7 står klasserna ordagrant, testerna jämför
klasslistor som mängder med literaler, och testnamnen innehåller
fallsträngarna i "Mutationerna i 1.12" (5.1). Komponenttester som
renderar en `Link` renderar i `MemoryRouter`.

**`web/src/features/landing/content.ts`** (skapas i 1.12, bara `HERO`;
`SectionId` läggs till i 1.13, när `LazySection` använder den, D90, D92).
I 1.12 andra varvet tas `primaryCta` bort (A17, D93); texten `Logga in`
står i `LoginButton`, som också sidhuvudet använder:

```ts
export const HERO = {
  title: 'Boka föreningens lokaler utan krångel',
  lead: 'Grannbo låter boende i bostadsrättsföreningen boka tvättstuga, bastu och festlokal, med föreningens egna regler inbyggda.',
  secondaryCta: { label: 'Se hur det fungerar', href: '#sa-fungerar-det' },
  pauseLabel: 'Pausa bakgrundsvideon',
  playLabel: 'Spela upp bakgrundsvideon',
} as const;
```

**`web/src/features/landing/heroMedia.ts`**:

```ts
import { useEffect, useState } from 'react';

export type HeroMediaMode = 'video' | 'poster';
export interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const SLOW_EFFECTIVE_TYPES: readonly string[] = ['slow-2g', '2g', '3g'];

export function isSlowConnection(connection: NetworkInformationLike | undefined): boolean {
  if (connection === undefined) return false;
  return connection.saveData === true || SLOW_EFFECTIVE_TYPES.includes(connection.effectiveType ?? '');
}

export function getHeroMediaMode(env: { reducedMotion: boolean; connection?: NetworkInformationLike }): HeroMediaMode {
  return env.reducedMotion || isSlowConnection(env.connection) ? 'poster' : 'video';
}

export function readConnection(): NetworkInformationLike | undefined {
  return (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
}

export function useHeroMediaMode(): HeroMediaMode {
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return getHeroMediaMode({ reducedMotion, connection: readConnection() });
}
```

- **Metoden (D90):** `matchMedia(REDUCED_MOTION_QUERY)` läses i initialt
  state, före första renderingen, så att `<video>` aldrig monteras när
  `reduce` gäller. Lyssnaren på `change` byter läge åt båda hållen.
  `navigator.connection` (Network Information API, finns i Chromium)
  läses vid varje rendering; ingen lyssnare på dess `change`. Saknas
  `navigator.connection` (Safari, Firefox) ger `isSlowConnection` `false`,
  och videon visas.
- Ingen kontroll av att `window.matchMedia` finns: alla webbläsare som
  sidan stöder har den, och en sådan gren kan ingen indata nå (LARDOMAR
  "En gren som ingen indata når tas bort"). I jsdom saknas den, så varje
  testfil som renderar `Hero` (`Hero.test.tsx`, `heroMedia.test.ts`,
  `LandingPage.test.tsx` och `App.test.tsx`) stubbar den med
  `stubMatchMedia` nedan.

**`web/src/test/stubMatchMedia.ts`** (testhjälpare, skapas i 1.12, egen
testfil `stubMatchMedia.test.ts`; samma katalog som `setup.ts`):

```ts
import { vi } from 'vitest';
import type { NetworkInformationLike } from '../features/landing/heroMedia';

export interface MatchMediaStub {
  readonly queries: string[];          // varje fråga som matchMedia fått, i ordning
  setMatches(next: boolean): void;     // sätter matches och anropar varje registrerad 'change'-lyssnare med { matches: next }
  listenerCount(): number;             // antalet registrerade 'change'-lyssnare
}
export function stubMatchMedia(matches: boolean): MatchMediaStub;
//   vi.stubGlobal('matchMedia', (query: string) => ({ matches: <aktuellt värde>, media: query,
//     addEventListener: (_type, listener) => <lägg i en Set som delas av alla anrop>,
//     removeEventListener: (_type, listener) => <ta bort ur samma Set> }))
//   Testfilen kör vi.unstubAllGlobals() i afterEach.
export function stubConnection(connection: NetworkInformationLike | undefined): void;
//   Object.defineProperty(navigator, 'connection', { value: connection, configurable: true })
export function restoreConnection(): void;
//   Reflect.deleteProperty(navigator, 'connection'), så att egenskapen inte längre finns
```

**`web/src/features/landing/sections/Hero.tsx`** (1.12 andra varvet,
D93; ersätter första varvets version):

```tsx
import { useEffect, useRef, useState, type JSX } from 'react';
import { PauseIcon } from '../../../components/icons/PauseIcon';
import { PlayIcon } from '../../../components/icons/PlayIcon';
import { LoginButton } from '../../../components/layout/LoginButton';
import { Button, ButtonLink } from '../../../components/ui';
import { HERO } from '../content';
import { useHeroMediaMode } from '../heroMedia';

const HERO_POSTER = '/media/hero-poster.jpg';
const HERO_SECTION = 'relative isolate flex min-h-svh items-end overflow-hidden bg-primary-900';
const HERO_MEDIA = 'absolute inset-0 -z-10 h-full w-full object-cover';
const HERO_GRADIENT = 'absolute inset-0 -z-10 bg-linear-to-b from-overlay to-overlay-strong';
const HERO_CONTENT = 'mx-auto w-full max-w-content px-4 pt-32 pb-24 md:px-8';
const HERO_TITLE = 'max-w-3xl font-heading text-4xl font-semibold text-white md:text-6xl';
const HERO_LEAD = 'mt-6 max-w-2xl text-lg text-white md:text-xl';
const HERO_ACTIONS = 'mt-10 flex flex-wrap gap-4';
const HERO_PAUSE = 'absolute right-4 bottom-4 md:right-8 md:bottom-8';

function HeroVideo(): JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const video = videoRef.current!;
    video.setAttribute('muted', '');
    void video.play().catch(() => undefined);
  }, []);

  function togglePlayback(): void {
    const video = videoRef.current!;
    if (paused) {
      void video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }

  return (
    <>
      <video
        ref={videoRef}
        className={HERO_MEDIA}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={HERO_POSTER}
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      >
        <source src="/media/hero-drone.webm" type="video/webm" />
        <source src="/media/hero-drone.mp4" type="video/mp4" />
      </video>
      <Button
        variant="inverse"
        size="sm"
        className={HERO_PAUSE}
        icon={paused ? <PlayIcon /> : <PauseIcon />}
        onClick={togglePlayback}
      >
        {paused ? HERO.playLabel : HERO.pauseLabel}
      </Button>
    </>
  );
}

export function Hero(): JSX.Element {
  const mode = useHeroMediaMode();
  return (
    <section aria-labelledby="hero-rubrik" className={HERO_SECTION}>
      {mode === 'video' ? (
        <HeroVideo />
      ) : (
        <img className={HERO_MEDIA} src={HERO_POSTER} alt="" width={1920} height={1080} fetchPriority="high" />
      )}
      <div className={HERO_GRADIENT} aria-hidden="true" />
      <div className={HERO_CONTENT}>
        <h1 id="hero-rubrik" className={HERO_TITLE}>
          {HERO.title}
        </h1>
        <p className={HERO_LEAD}>{HERO.lead}</p>
        <div className={HERO_ACTIONS}>
          <LoginButton variant="accent" size="lg" info="visible" />
          <ButtonLink href={HERO.secondaryCta.href} variant="inverse" size="lg">
            {HERO.secondaryCta.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
```

- **Pausknappens tillstånd (D93, rättar den blockerande buggen i
  granskningen av 1.12):** `<video>`, `paused` och pausknappen ligger i
  `HeroVideo`, som monteras och avmonteras med videon. En ny video får
  därför alltid ett nytt `paused = true`, och knappen visar
  `Spela upp bakgrundsvideon` tills den nya videons `play`-händelse kommer.
  Första varvet hade `paused` i `Hero`, där tillståndet överlevde att
  videon togs bort i läge `poster` (LARDOMAR 2026-11-24, P5, 1.12,
  blockerande). Pausknappen står nu före rubriken i DOM:en och nås därför
  först med Tab i heron; den ligger fortfarande nere till höger. Det är
  godtaget: en kontroll som stoppar rörelse får gärna komma tidigt (WCAG
  2.2.2), och ordningen är begriplig (WCAG 2.4.3).
- **Tabbordningen på `/` (D95, LARDOMAR 2026-11-24, P5, 1.12 andra
  varvet, nästa uppgift).** Före andra varvet (3ebdf6f): `Hoppa till
  innehållet`, logotypen (`Grannbo, till startsidan`), `Testa demon`, `Se
  hur det fungerar`, `Pausa bakgrundsvideon`. Från andra varvet, i läge
  `video`: `Hoppa till innehållet`, logotypen, `Logga in` (sidhuvudet),
  pausknappen (`Pausa bakgrundsvideon` eller `Spela upp
  bakgrundsvideon`), `Logga in` (heron), `Se hur det fungerar`. I läge
  `poster` finns ingen pausknapp, och den faller bort ur ordningen.
  Ordningen är den som gäller, och testet `Tab går i specens ordning
  genom sidhuvudet och heron` i `LandingPage.test.tsx` kräver den. Inom
  heron kräver `Logga in kommer före Se hur det fungerar` i
  `Hero.test.tsx` knapparnas ordning (D97, fallet för H95). Flyttas
  ett fokuserbart element i sidhuvudet eller heron, skrivs ordningen före
  och efter här.
- **Autoplay (D93, flyttad hit från 1.13):** effekten i `HeroVideo` sätter
  attributet `muted` (React sätter bara egenskapen) och anropar `play()`
  när videon monteras, också när läget byter från `poster` till `video`.
  Ett avvisat `play()` fångas, och knappen står då kvar på `Spela upp`.

- **Lagren:** `isolate` ger sektionen en egen staplingskontext, så att
  mediet och gradienten (`-z-10`) ligger under texten men inom sektionen.
  Gradienten står efter mediet och täcker det. `bg-primary-900` syns
  innan postern har laddats, så att den vita texten aldrig står på vitt.
  Texten står längst ner (`items-end`), och `pt-32` håller den fri från
  headern, som ligger absolut ovanpå (`tone="onDark"`, 5.7).
- **Kontrast:** rubrik, undertext och `inverse`-knapparna är vit text på
  gradienten, värsta fall T18 och N5 (4.2). `accent` är T7. Den inaktiva
  `Logga in` har `opacity-60`; WCAG 1.4.3 undantar text i en inaktiv
  kontroll, men förklaringen `Inloggningen öppnar snart.` är vit text på
  gradienten (T18) och klarar kravet.
- **Pausknappen** (WCAG 2.2.2) följer videons faktiska tillstånd:
  `paused` börjar som `true` och sätts av händelserna `play` och `pause`.
  Blockerar webbläsaren automatisk uppspelning står knappen då rätt på
  `Spela upp bakgrundsvideon`. Klick anropar `play()` eller `pause()`;
  ett avvisat `play()` fångas, och knappen står kvar på `Spela upp`.
  `videoRef.current!` som i `Toast.tsx`: knappen finns bara i läge
  `video`, när videon är monterad.
- **Inget lazy-load (D90):** `Hero` importeras direkt i `LandingPage`,
  inget element har `loading`, `<img>` har `fetchPriority="high"` och
  `index.html` förladdar postern. Förladdningen gäller varje route,
  eftersom appen har en enda `index.html`. På 404 och `/integritet`
  hämtas postern (181 439 byte) i onödan, och Chrome varnar i konsolen
  (granskningen av 1.12, LARDOMAR 2026-11-24). Det är en godtagen kostnad
  (D93): sidorna besöks sällan, och startsidans LCP vinner på att postern
  hittas innan JavaScript har laddats.
- **Ankarmålet:** `#sa-fungerar-det` är `id` på `LazySection` för
  "Så fungerar det" (6.9, 7.2), som skapas i 1.13. I 1.12 finns målet
  inte, och länken flyttar inte sidan. Det godtas, eftersom 1.13 följer
  direkt och ingenting publiceras mellan dem. 1.13 lägger till testet
  `Se hur det fungerar pekar på ett element som finns` i
  `LandingPage.test.tsx` (D90).

**`web/src/components/layout/LoginButton.tsx`** (1.12 andra varvet, A17,
D93; egen testfil `LoginButton.test.tsx`). Delas av heron och
sidhuvudet:

```tsx
import { useId, type JSX } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '../ui';

export type LoginInfo = 'visible' | 'hidden';
export interface LoginButtonProps {
  variant: ButtonVariant;
  size: ButtonSize;
  info: LoginInfo;     // 'visible' i heron, 'hidden' (sr-only) i sidhuvudet
}

const LOGIN_WRAPPER = 'flex shrink-0 flex-col items-start gap-2';   // shrink-0 från 1.12 tredje varvet (D95)
const LOGIN_INACTIVE = 'whitespace-nowrap aria-disabled:pointer-events-none aria-disabled:opacity-60';   // whitespace-nowrap från 1.12 tredje varvet (D95)
const LOGIN_INFO_CLASSES: Record<LoginInfo, string> = {
  visible: 'text-sm text-white',
  hidden: 'sr-only',
};

export function LoginButton({ variant, size, info }: LoginButtonProps): JSX.Element {
  const infoId = useId();
  return (
    <div className={LOGIN_WRAPPER}>
      <Button variant={variant} size={size} className={LOGIN_INACTIVE} aria-disabled="true" aria-describedby={infoId}>
        Logga in
      </Button>
      <span id={infoId} className={LOGIN_INFO_CLASSES[info]}>
        Inloggningen öppnar snart.
      </span>
    </div>
  );
}
```

- **Varför `aria-disabled` och inte `disabled` (D93):** en knapp med
  `disabled` kan inte få fokus, så den som använder tangentbord eller
  skärmläsare hittar den inte och får inte veta varför den inte går att
  använda. `aria-disabled="true"` låter knappen få fokus, skärmläsaren
  läser "Logga in, knapp, inaktiv" följt av beskrivningen
  `Inloggningen öppnar snart.` (`aria-describedby`), och knappen har
  ingen `onClick`, så den gör ingenting. `aria-disabled:pointer-events-none`
  hindrar hovringsfärgen från `buttonClassName`, och `opacity-60` visar
  att den är inaktiv. I heron står förklaringen synligt under knappen; i
  sidhuvudet är den `sr-only`, eftersom platsen är knapp.
- **Smala skärmar (D95):** `shrink-0` på omslaget och `whitespace-nowrap`
  på knappen gör att `Logga in` alltid står på en rad och aldrig krymper,
  i sidhuvudet och i heron. `whitespace-nowrap` ligger i `LOGIN_INACTIVE`,
  som redan är knappens enda `className`; namnet behålls, så att H78 och
  testerna inte byter namn. Förklaringen i heron får bryta rad.
- Typerna `ButtonSize` och `ButtonVariant` exporteras från `ui/index.ts`
  sedan 1.9. `id` kommer från `useId()`, så heron och sidhuvudet på samma
  sida får olika `id`.
- Tas bort eller ersätts av en riktig länk i Fas 3, när inloggningen
  byggs.

**`web/src/components/icons/PauseIcon.tsx` och `PlayIcon.tsx`** (en fil
och en testfil per ikon, som i 6.8):

```tsx
// web/src/components/icons/PauseIcon.tsx
export function PauseIcon(): React.JSX.Element;
//   samma <svg> som CloseIcon (6.8), med <path d="M8 5v14M16 5v14" />

// web/src/components/icons/PlayIcon.tsx
export function PlayIcon(): React.JSX.Element;
//   samma <svg> som CloseIcon (6.8), med <path d="M7 5l12 7-12 7z" />
```

**`web/src/features/landing/LandingPage.tsx`** efter 1.12:

```tsx
export function LandingPage(): JSX.Element;
//   useDocumentTitle('Grannbo: boka tvättstuga, bastu och festlokal');
//   <>
//     <SiteHeader tone="onDark" />
//     <main id="innehall">
//       <Hero />
//     </main>
//   </>
```

`<h1>Grannbo</h1>` från 1.5b tas bort; heron har sidans enda `<h1>`.

**`web/index.html`:** raden
`<link rel="preload" as="image" href="/media/hero-poster.jpg" fetchpriority="high" />`
läggs direkt efter raden med `rel="icon"`. Inget annat ändras. Prettier
(K26) bryter den över flera rader; det godtas, och testet jämför efter
att blanktecknen normaliserats (D91).

**Testerna i 1.12 (D90), namnen ordagrant**

Varje testfil som renderar `Hero` anropar `stubMatchMedia(false)` i
`beforeEach` (om inte testet självt behöver `true`) och kör
`vi.unstubAllGlobals()`, `restoreConnection()` och `vi.restoreAllMocks()`
i `afterEach`. `play` och `pause` stubbas med
`vi.spyOn(HTMLMediaElement.prototype, 'play')` och `'pause'`, eftersom
jsdom inte spelar media.

`stubMatchMedia.test.ts`:
- `stubMatchMedia ger matches och sparar frågan`;
- `setMatches anropar lyssnarna med det nya värdet`;
- `stubMatchMedia tål två anrop i samma test` (det andra anropet gäller);
- `stubConnection tål två anrop och restoreConnection tar bort egenskapen`
  (`'connection' in navigator` är `false` efteråt).

`heroMedia.test.ts`:
- `isSlowConnection: connection undefined ger false`;
- `isSlowConnection: tomt objekt ger false`;
- `isSlowConnection: saveData true ger true`;
- `isSlowConnection: saveData false och 4g ger false`;
- `isSlowConnection: effectiveType slow-2g ger true`,
  `isSlowConnection: effectiveType 2g ger true` och
  `isSlowConnection: effectiveType 3g ger true`;
- `isSlowConnection: effectiveType 4g ger false`;
- `getHeroMediaMode: reducedMotion ger poster` (utan `connection`);
- `getHeroMediaMode: långsam anslutning ger poster` (`reducedMotion: false`, `{ effectiveType: '2g' }`);
- `getHeroMediaMode: snabb anslutning utan reduce ger video` (`{ effectiveType: '4g' }`);
- `getHeroMediaMode: utan connection och utan reduce ger video`;
- `useHeroMediaMode läser prefers-reduced-motion: reduce` (`queries`
  innehåller `'(prefers-reduced-motion: reduce)'` som literal);
- `useHeroMediaMode ger poster när reduce gäller från start`;
- `useHeroMediaMode ger aldrig video när reduce gäller från start`
  (tillagt i 1.12 andra varvet, D93: `renderHook` med en hook som sparar
  varje värde i en lista; listan innehåller bara `'poster'`);
- `useHeroMediaMode byter till poster när reduce slås på` och
  `useHeroMediaMode byter till video när reduce slås av` (`setMatches` i `act`);
- `useHeroMediaMode tar bort lyssnaren vid avmontering` (`listenerCount()`
  är 0 efter `unmount`);
- `useHeroMediaMode läser navigator.connection` (`stubConnection({ saveData: true })` ger `poster`);
- `readConnection ger undefined utan navigator.connection`.

`content.test.ts`: `HERO har texterna i 7.1` (`toEqual` mot hela
objektet som literal).

`Hero.test.tsx` (`MemoryRouter`):
- `rubriken är h1 med texten i 7.1` och `undertexten har texten i 7.1`;
- `sektionen heter som rubriken` (`getByRole('region', { name: 'Boka föreningens lokaler utan krångel' })`);
- `Logga in i heron är en inaktiv knapp` (`getByRole('button', { name: 'Logga in' })`
  har `aria-disabled="true"`, och ingen länk heter `Testa demon`) och
  `Se hur det fungerar pekar på #sa-fungerar-det` (`href="#sa-fungerar-det"`);
- `förklaringen under Logga in syns i heron` (texten
  `Inloggningen öppnar snart.` har klasserna `text-sm` och `text-white`);
- `knapparna har sina klasser` (klasslistorna som literaler: `Logga in`
  med `buttonClassName` för `accent`/`lg` plus `LOGIN_INACTIVE`, och
  länken med `inverse`/`lg`, utskrivna);
- `läge video renderar video med källorna` (en `<video>`; två `<source>`,
  webm före mp4, med `src` och `type`);
- `videon har sina attribut` (`autoplay`, `loop`, `playsinline`,
  `preload="auto"` och `poster="/media/hero-poster.jpg"`);
- `videon är tyst` (`video.muted === true`);
- `videon är dold för skärmläsare och tangentbord` (`aria-hidden="true"`, `tabindex="-1"`);
- `läge poster renderar ingen video` (med `stubMatchMedia(true)`: ingen
  `<video>`, en `<img>`);
- `postern har sina attribut` (`src`, `alt=""`, `width="1920"`,
  `height="1080"`, `fetchpriority="high"`);
- `långsam anslutning ger postern` (`stubConnection({ effectiveType: '2g' })`);
- `inget element i heron har loading` (i båda lägena:
  `container.querySelector('[loading]')` är `null`);
- `pausknappen finns i läge video` och `läge poster har ingen pausknapp`;
- `pausknappen visar Spela upp tills videon spelar`;
- `pausknappen pausar och byter text` (`fireEvent.play(video)` ger
  `Pausa bakgrundsvideon`; klick anropar `pause`; `fireEvent.pause(video)`
  ger `Spela upp bakgrundsvideon`);
- `Spela upp startar videon` (klick i pausat läge anropar `play`);
- `om play avvisas fångas felet` (`play` returnerar ett avvisat löfte
  vars `catch` är en spion; spionen anropas, och knappen står kvar på
  `Spela upp bakgrundsvideon`);
- `ikonen följer läget` (`d` i knappens `<path>` är `M7 5l12 7-12 7z` i
  pausat läge och `M8 5v14M16 5v14` efter `fireEvent.play`);
- tillagda i 1.12 andra varvet (D93):
  - `pausknappen visar Spela upp när videon monteras på nytt` (video ->
    `fireEvent.play` -> `setMatches(true)` -> `setMatches(false)` utan ny
    `play`-händelse: knappen heter `Spela upp bakgrundsvideon`);
  - `videon får attributet muted` (`getAttribute('muted') === ''`);
  - `videon startas vid montering` (`play` anropad en gång efter `render`);
  - `läge poster startar ingen video` (`play` inte anropad);
  - `om play avvisas vid montering fångas felet` (`play` returnerar ett
    avvisat löfte vars `catch` är en spion; spionen anropas);
  - `videon startas när reduce slås av` (`stubMatchMedia(true)`, sedan
    `setMatches(false)`: `play` anropad).
  Test som räknar anrop av `play` efter ett klick kör `mockClear()` efter
  `render`, eftersom monteringen anropar `play` en gång.
- klasserna, var och en mot sin konstant som literal:
  `sektionen har sina klasser`, `mediet har sina klasser` (`<video>` i
  läge video och `<img>` i läge poster), `gradienten har sina klasser`,
  `gradienten har aria-hidden`, `innehållet har sina klasser`
  (rubrikens förälders förälder), `rubriken har sina klasser`,
  `undertexten har sina klasser`, `knappraden har sina klasser`
  (länkarnas förälder) och `pausknappen har sina klasser`
  (`buttonClassName` för `inverse`/`sm` plus `HERO_PAUSE`, utskrivna).

`PauseIcon.test.tsx`: `aria-hidden och focusable är satta` och `ritar
pausen`. `PlayIcon.test.tsx`: `aria-hidden och focusable är satta` och
`ritar triangeln`.

`LandingPage.test.tsx` (skrivs om): `visar heron och exakt en h1` (h1
`Boka föreningens lokaler utan krångel`), `main har id innehall`,
`heron ligger i main`, `sätter sidans titel` och `headern har tone onDark`
(`getByRole('banner')` har `absolute` och inte `bg-neutral-50`).

`App.test.tsx`: `/ renderar startsidan` och `Till startsidan leder till
startsidan` väntar nu på h1 `Boka föreningens lokaler utan krångel` i
stället för `Grannbo`. Filen får `stubMatchMedia(false)` i `beforeEach`
och `vi.unstubAllGlobals()` i `afterEach`.

I 1.12 andra varvet (D93) ändras också:
- jsdom implementerar inte `play`, så varje testfil som renderar `Hero` i
  läge video, också `LandingPage.test.tsx` och `App.test.tsx`, stubbar
  `vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)`
  i `beforeEach`.
- `LoginButton.test.tsx`: `knappen heter Logga in och är aria-disabled`,
  `Logga in kan få fokus` (ingen `disabled`; `user.tab()` når den),
  `klick gör ingenting` (inget fel, ingen navigering), `Logga in beskrivs
  av förklaringen` (`toHaveAccessibleDescription('Inloggningen öppnar snart.')`),
  `förklaringen syns med info visible` och `förklaringen är dold med info
  hidden` (klasslistorna som literaler), `Logga in har sina klasser`
  (`buttonClassName` för den givna varianten och storleken plus
  `LOGIN_INACTIVE`, utskrivna), `omslaget har sina klasser` och `två
  knappar får olika id`.
- `SiteHeader.test.tsx`: `sidhuvudet har Logga in till höger om
  logotypen` (knappen kommer efter logotypens länk i DOM:en och headern
  har `justify-between`), `Logga in i sidhuvudet följer tonen`
  (`secondary`/`sm` på `onLight`, `inverse`/`sm` på `onDark`, som
  literaler), `förklaringen i sidhuvudet är dold` (`sr-only`) och
  `headern har ingen nav` (`queryByRole('navigation')` är `null`).
  `Tab når hoppa-länken först och sedan logotypen` utökas: därefter `Logga in`.
- `App.test.tsx`: `/demo renderar demosidan` ersätts av `/demo ger Sidan
  finns inte`; `Till startsidan leder till startsidan` startar på
  `/finns-inte` i stället för `/demo`; nya `404-sidan laddas lat` (direkt
  efter `render` finns ingen h1; `findByRole` hittar den) och `ingen
  reservyta medan sidan laddas` (på `/finns-inte` är `container.innerHTML`
  `''` direkt efter `render`).
- `MessagePage.test.tsx`: `Till startsidan har variant primary`
  (klasslistan för `primary`/`md` som literal).
- `DemoPlaceholderPage.tsx` och `DemoPlaceholderPage.test.tsx` tas bort.

I 1.12 tredje varvet (D95) ändras:
- `LoginButton.test.tsx`: `Logga in har sina klasser` får
  `whitespace-nowrap` i `LOGIN_INACTIVE`, och `omslaget har sina klasser`
  kräver mängden `['flex', 'flex-col', 'gap-2', 'items-start', 'shrink-0']`.
- `SiteHeader.test.tsx`: `tone onLight ger sina klasser` och `tone onDark
  ger sina klasser` får `gap-4` i `HEADER_BASE` och `shrink-0` i
  `LOGO_LINK_BASE`; nya `logotypen är mindre under sm` (5.7).
- `LandingPage.test.tsx`: nya `Tab går i specens ordning genom sidhuvudet
  och heron`. Med `stubMatchMedia(false)` och den stubbade `play` (läge
  `video`) ger sex `await user.tab()` i tur och ordning fokus på
  `getByRole('link', { name: 'Hoppa till innehållet' })`,
  `getByRole('link', { name: 'Grannbo, till startsidan' })`,
  `within(getByRole('banner')).getByRole('button', { name: 'Logga in' })`,
  `getByRole('button', { name: /bakgrundsvideon$/ })` (pausknappen; den
  stubbade `play` skickar ingen `play`-händelse, så texten är `Spela upp
  bakgrundsvideon`, och regexen gör testet oberoende av läget),
  `within(getByRole('main')).getByRole('button', { name: 'Logga in' })` och
  `getByRole('link', { name: 'Se hur det fungerar' })`, prövat med
  `expect(document.activeElement).toBe(…)` efter varje `tab`.
- `Hero.test.tsx`: nya `Logga in kommer före Se hur det fungerar` (D97).
  I både läge `video` och läge `poster` gäller för
  `getByRole('button', { name: 'Logga in' })` och
  `getByRole('link', { name: 'Se hur det fungerar' })` att
  `loggaIn.compareDocumentPosition(seHur) & Node.DOCUMENT_POSITION_FOLLOWING`
  är skilt från 0. Testet är fallet för H95, eftersom regeln om egen
  testfil kräver `Hero.test.tsx` för en mutation i `Hero.tsx`.
  Tabbtestet i `LandingPage.test.tsx` står kvar och prövar hela sidans
  ordning.
- Att `Logga in` står på en rad och att sidan inte rullar i sidled vid
  320 px går inte att mäta i jsdom; det mäts av `bredd-320` (5.1, "Bara i
  1.12").

`tests/media-files.test.ts` (node), se avsnitt 8.

### 7.2 Så fungerar det (1.13) - `id="sa-fungerar-det"`

- h2: `Så fungerar det`
- Tre steg i en `<ol>`, h3 + text + egenritad ikon (ingen BankID-logotyp):
  1. `Logga in med BankID` - `Du identifierar dig med BankID och kopplas till din lägenhet.`
  2. `Välj lokal` - `Tvättstuga, bastu eller festlokal. Du ser direkt vilka pass som är lediga.`
  3. `Boka` - `Välj ett pass och bekräfta. Bryter bokningen mot en regel får du veta varför.`
- Tester: se "Testerna i 1.13" nedan (D92, D99).
- En adress med `#sa-fungerar-det` rullar till sektionen när sidan
  öppnas, se "Rullningen till ankaret" nedan (D99).
- Går chunken inte att hämta, visas felrutan i 6.9 i omslaget, och resten
  av sidan står kvar (från 1.14 andra varvet, D105; i 1.13 gav det React
  Routers felsida, granskningen av affaa14). Testen står i 7.3,
  "Testerna i 1.14".

Från D92 är filerna nedan facit för 1.13, ordagrant utom radbrytningar
och indrag. Gemensamt som i 7.1: klasserna ordagrant, klasslistor som
mängder mot literaler, och testnamnen innehåller fallsträngarna i
"Mutationerna i 1.13".

**`content.ts`** får, efter `HERO`:

```ts
export type SectionId =
  | 'sa-fungerar-det'
  | 'lokalerna'
  | 'for-styrelsen'
  | 'mobilappen'
  | 'prisplan'
  | 'vanliga-fragor';

export interface Step {
  title: string;
  text: string;
  icon: 'bankid-login' | 'choose-premise' | 'book';
}

export const HOW_IT_WORKS_TITLE = 'Så fungerar det';

export const STEPS: readonly Step[] = [
  { title: 'Logga in med BankID', text: 'Du identifierar dig med BankID och kopplas till din lägenhet.', icon: 'bankid-login' },
  { title: 'Välj lokal', text: 'Tvättstuga, bastu eller festlokal. Du ser direkt vilka pass som är lediga.', icon: 'choose-premise' },
  { title: 'Boka', text: 'Välj ett pass och bekräfta. Bryter bokningen mot en regel får du veta varför.', icon: 'book' },
];
```

`SECTION_IDS` läggs inte till i 1.13: ingen kod använder den än (D92).

**Stegikonerna** (en fil och en testfil per ikon, samma `<svg>` som
`CloseIcon` i 6.8 men med `width="28"` och `height="28"`; ingen
BankID-logotyp):

```tsx
// web/src/components/icons/LoginIcon.tsx
export function LoginIcon(): React.JSX.Element;
//   <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0" />
// web/src/components/icons/ChoosePremiseIcon.tsx
export function ChoosePremiseIcon(): React.JSX.Element;
//   <path d="M6 21V4h12v17M3 21h18M14 12h.01" />
// web/src/components/icons/BookIcon.tsx
export function BookIcon(): React.JSX.Element;
//   <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4" />
```

**`web/src/features/landing/sections/HowItWorks.tsx`**:

```tsx
import type { JSX } from 'react';
import { BookIcon } from '../../../components/icons/BookIcon';
import { ChoosePremiseIcon } from '../../../components/icons/ChoosePremiseIcon';
import { LoginIcon } from '../../../components/icons/LoginIcon';
import { HOW_IT_WORKS_TITLE, STEPS, type Step } from '../content';

const STEP_ICONS: Record<Step['icon'], () => JSX.Element> = {
  'bankid-login': LoginIcon,
  'choose-premise': ChoosePremiseIcon,
  book: BookIcon,
};
const HOW_SECTION = 'mx-auto max-w-content px-4 py-16 md:px-8 md:py-24';
const HOW_TITLE = 'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const HOW_LIST = 'mt-10 grid gap-8 md:grid-cols-3';
const HOW_STEP = 'flex flex-col gap-3';
const HOW_ICON = 'flex h-14 w-14 items-center justify-center rounded-full bg-primary-100 text-primary-900';
const HOW_STEP_TITLE = 'font-heading text-xl font-semibold text-primary-900';
const HOW_STEP_TEXT = 'text-neutral-600';

export function HowItWorks(): JSX.Element {
  return (
    <section aria-labelledby="sa-fungerar-det-rubrik" className={HOW_SECTION}>
      <h2 id="sa-fungerar-det-rubrik" className={HOW_TITLE}>
        {HOW_IT_WORKS_TITLE}
      </h2>
      <ol className={HOW_LIST}>
        {STEPS.map((step) => {
          const Icon = STEP_ICONS[step.icon];
          return (
            <li key={step.icon} className={HOW_STEP}>
              <span className={HOW_ICON}>
                <Icon />
              </span>
              <h3 className={HOW_STEP_TITLE}>{step.title}</h3>
              <p className={HOW_STEP_TEXT}>{step.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
```

- Kontrast: rubriker T1 (`primary-900` på `neutral-50`), stegtext T3
  (`neutral-600` på `neutral-50`), ikonen T11 (`primary-900` på
  `primary-100`). Regel 3 pekar ut `text-primary-900` i `HOW_TITLE` och
  `HOW_STEP_TITLE` och `text-neutral-600` i `HOW_STEP_TEXT` (D92).
- `STEP_ICONS` är ett `Record`-uppslag och inget villkor (regel 1).

**`LandingPage.tsx`** efter 1.13 (andra varvet, D99), ordagrant utom
radbrytningar och indrag:

```tsx
import { lazy, useEffect, type JSX } from 'react';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { LazySection } from './LazySection';
import { Hero } from './sections/Hero';

const HowItWorks = lazy(() =>
  import('./sections/HowItWorks').then((module) => ({ default: module.HowItWorks })),
);

export function LandingPage(): JSX.Element {
  useDocumentTitle('Grannbo: boka tvättstuga, bastu och festlokal');
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);
  return (
    <>
      <SiteHeader tone="onDark" />
      <main id="innehall">
        <Hero />
        <LazySection id="sa-fungerar-det" component={HowItWorks} minHeightClass="min-h-[40rem]" />
      </main>
    </>
  );
}
```

**Rullningen till ankaret (D99).** (Ersatt i 1.14 av D102, se 7.3,
"Rullningen till ankaret från 1.14": att rulla vid montering höll inte när
en lat sektion ovanför målet laddade efter rullningen. Texten och koden
här beskriver 1.13.) Effekten körs en gång, efter första
renderingen (`[]`), när omslagen från `LazySection` redan finns i DOM:en
(de renderas alltid, 6.9):
- `#sa-fungerar-det`: omslaget rullas upp till `scroll-mt-4` från
  överkanten, eller så långt sidan kan rullas. `scrollIntoView()` utan
  argument ger `block: 'start'` och `behavior: 'auto'`, och sidan har
  ingen `scroll-behavior: smooth`, så rullningen är ett hopp. Det gäller
  också vid `prefers-reduced-motion: reduce`; ingen gren behövs.
- Ingen hash (`''`): `getElementById('')` ger `null`, och inget händer.
- En hash som inte är ett `id` i DOM:en vid monteringen (`#finns-inte`,
  procentkodade tecken, eller `#sa-fungerar-det-rubrik`, som finns först
  när sektionen laddat): `null`, `?.` hoppar över anropet, inget fel och
  ingen rullning. Hashen avkodas inte (`decodeURIComponent` kastar på
  felaktig kodning), och alla `id` på sidan är ASCII.
- Klick på `Se hur det fungerar` (en vanlig `<a href="#sa-fungerar-det">`)
  är en fragmentnavigering i samma dokument: webbläsaren rullar, och
  `LandingPage` monteras inte om, så effekten körs inte igen. Ingen
  dubbel rullning.
- Sidor utan ankare (`/`, 404) påverkas inte. Effekten ligger bara i
  `LandingPage`.
- Öppnas `/#<id>` genom omladdning eller Bakåt rullar effekten till
  ankaret, även om användaren hade rullat någon annanstans. Godtaget.
- I utvecklingsläget kör `StrictMode` effekten två gånger; båda hoppar
  till samma läge. Bygget (K10) har ingen sådan dubbelkörning.

`Hero.tsx` ändras inte i 1.13: autoplayen (`muted` som attribut och
`play()` vid montering) flyttades till 1.12 andra varvet och står i 7.1
(D93).

**Testerna i 1.13 (D92, D99), namnen ordagrant**

`content.test.ts` (utökas): `STEPS har texterna i 7.2` (`toEqual` mot
hela listan som literal) och `HOW_IT_WORKS_TITLE är Så fungerar det`.

`LoginIcon.test.tsx`, `ChoosePremiseIcon.test.tsx`, `BookIcon.test.tsx`:
var och en `aria-hidden och focusable är satta` och `ritar ikonen`
(`d` som literal, `width` och `height` `28`).

`HowItWorks.test.tsx`:
- `rubriken är h2 Så fungerar det`;
- `sektionen heter som rubriken` (`getByRole('region', { name: 'Så fungerar det' })`);
- `tre steg i en ordnad lista i rätt ordning` (listan är `OL`, tre
  `listitem`, h3-texterna i ordning);
- `stegens texter`;
- `varje steg har sin ikon` (`d` i stegets `<path>` som literal per steg);
- `sektionen har sina klasser`, `rubriken har sina klasser`, `listan har
  sina klasser`, `stegen har sina klasser`, `ikonrutan har sina klasser`,
  `stegrubrikerna har sina klasser` och `stegtexterna har sina klasser`.

`LazySection.test.tsx`. `IntersectionObserver` stubbas i filen med
`vi.stubGlobal` (en klass som sparar `callback`, `options` och de
observerade elementen och har spioner för `observe` och `disconnect`),
och `vi.unstubAllGlobals()` körs i `afterEach`. Falska timers
(`vi.useFakeTimers()`), och `window.history.pushState({}, '', '/')` i
`afterEach`. Komponenten i testerna är
`lazy(() => Promise.resolve({ default: () => <h2>Testsektion</h2> }))`,
utom i testet för reservytan, där löftet aldrig avgörs:
- `omslaget har id och scroll-mt-4 från början`;
- `visar Skeleton och aria-busy innan sektionen syns` (`aria-busy="true"`
  och Skeletons klasser);
- `Skeleton har sina klasser` (`bg-primary-100`, `motion-safe:animate-pulse`,
  `rounded-lg`, `mx-auto`, `w-full`, `max-w-content` och `min-h-[40rem]`);
- `observerar omslaget med rootMargin 400px 0px`;
- `monteras när IntersectionObserver ser omslaget`;
- `monteras inte när omslaget inte syns` (`isIntersecting: false`);
- `monteras 200 ms efter load` (`readyState` är `'complete'` i jsdom:
  inte monterad efter 199 ms, monterad efter 200 ms);
- `väntar på load när sidan laddar` (`Object.defineProperty(document, 'readyState', { value: 'loading', configurable: true })`
  och borttagning i `afterEach`; inte monterad efter 1000 ms utan `load`,
  monterad 200 ms efter `window.dispatchEvent(new Event('load'))`);
- `monteras direkt när adressen har ett ankare` (`pushState` till `/#x` före `render`);
- `monteras direkt utan IntersectionObserver` (stubben satt till `undefined`);
- `visar Skeleton medan komponenten laddas` (synlig men lat komponent som
  aldrig laddar);
- `aria-busy försvinner när sektionen laddat`;
- `städar vid avmontering` (`disconnect` anropad, `removeEventListener`
  med `'load'` anropad, och `clearTimeout` anropad med timerns id).

`LandingPage.test.tsx` (utökas):
- `Så fungerar det laddas via LazySection` (direkt efter `render` finns
  ingen h2 `Så fungerar det`; `findByRole` hittar den);
- `reservytan för Så fungerar det har min-h-[40rem]` (direkt efter `render`);
- `Se hur det fungerar pekar på ett element som finns`
  (`document.getElementById('sa-fungerar-det')` finns, och länkens `href`
  är `#sa-fungerar-det`);
- `sektionen ligger efter heron i main`;
- tillagda i andra varvet (D99; ersatta i 1.14 av testen i 7.3,
  "Testerna i 1.14", D102). `scrollIntoView` saknas i jsdom och
  sätts i filen: i `beforeEach` sparas
  `Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView')`
  och `scrollIntoView = vi.fn()` sätts med
  `Object.defineProperty(Element.prototype, 'scrollIntoView', { value: scrollIntoView, configurable: true, writable: true })`;
  i `afterEach` läggs den sparade beskrivningen tillbaka (eller tas
  egenskapen bort med `Reflect.deleteProperty` om den saknades), och
  `window.history.pushState({}, '', '/')` körs. Ankaret sätts med
  `window.history.pushState({}, '', '/#…')` före `renderPage()`:
  - `rullar till ankaret när sidan öppnas med det` (`/#sa-fungerar-det`:
    anropad exakt en gång, `toHaveBeenCalledWith()` utan argument, och
    `scrollIntoView.mock.contexts[0]` är
    `document.getElementById('sa-fungerar-det')`);
  - `rullar inte utan ankare` (`/`: inte anropad);
  - `ett ankare som inte finns ger ingen rullning och inget fel`
    (`/#finns-inte`: inte anropad, och `getByRole('main')` finns);
  - `rullar en gång vid montering och inte vid klick på Se hur det fungerar`
    (`/#sa-fungerar-det`, `rerender` med samma träd, sedan `user.click`
    på länken `Se hur det fungerar`: anropad exakt en gång).

Testen för autoplay och för granskningens fynd från 1.5b flyttades till
1.12 andra varvet (7.1, D93). `LandingPage.test.tsx` stubbar `play` och
`matchMedia` som i 7.1. `App.tsx`, `MessagePage.tsx`, `SiteHeader.tsx`
och `Hero.tsx` ändras inte i 1.13.

### 7.3 Lokalerna (1.14) - `id="lokalerna"`

- h2: `Lokalerna`
- Ett `Card as="li" padding="none"` per lokal i tabellen nedan, i en `<ul>`: `ResponsiveImage` överst
  (`widths [480, 800, 1200]`, `width 1200`, `height 800`,
  `sizes "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"`), h3 med
  namnet, och reglerna som `<dl>` (`<dt>` = label, `<dd>` = value).
- Värdena är specens tabell (avsnitt 3) ordagrant. Enda avvikelsen: cellen
  `Veckovis (se nedan)` blir värdet nedan, eftersom "se nedan" inte har något
  "nedan" på kortet. Den nya texten är hämtad ur specens punkt om veckovis
  bokningsfönster (avsnitt 3), och varför avvikelsen finns står i D28.
  Skrivet med escapes som i källan:

| Lokal (`name`) | Pass | Kvot | Bokningsfönster | Avbokning | Special |
|---|---|---|---|---|---|
| `Tvättstuga` | `Fasta: 07\u201310, 10\u201313, 13\u201316, 16\u201319, 19\u201322` | `Max 2 pass/vecka per lägenhet` | `Veckovis. Bokningen för nästa vecka öppnar på söndagen.` | `Senast 1 h innan` | `Bokat pass gäller hela passet, inget släpps automatiskt` |
| `Bastu` | `1 h, 16\u201322` | `Max 1/dag, 3/vecka` | `Veckovis. Bokningen för nästa vecka öppnar på söndagen.` | `Senast 2 h innan` | `Pass märkta Dam / Herr / Gemensamt` |
| `Festlokal` | `Heldag eller kväll (till 01:00)` | `Max 1 per månad` | `Högst 3 mån fram, minst 7 dagar innan` | `Senast 14 dagar innan` | `Kräver godkännande av styrelsen; städkontroll efteråt` |

- Går chunken `Premises-*.js` inte att hämta, visas felrutan i 6.9 i
  omslaget `#lokalerna` (andra varvet, D105).
- `imageAlt` för platshållarna (se avsnitt 8): `Illustration av tvättstugan`,
  `Illustration av bastun`, `Illustration av festlokalen`. Byts när riktiga
  foton finns.
- Tester: se "Testerna i 1.14" nedan (D101).

Från D101 är filerna nedan facit för 1.14, ordagrant utom radbrytningar
och indrag. Gemensamt som i 7.1 och 7.2: klasserna ordagrant, klasslistor
som mängder (`split(' ').sort()`) mot literaler i testfilen, och
testnamnen innehåller fallsträngarna i "Mutationerna i 1.14" (5.1).
`ResponsiveImage.tsx` står i 6.9.

**`content.ts`** får, efter `STEPS`, typerna `PremiseId`, `PremiseRule` och
`Premise` ordagrant från 3.1 (utan kommentarerna) och:

```ts
export const PREMISES_TITLE = 'Lokalerna';

export const PREMISES: readonly Premise[] = [
  {
    id: 'laundry',
    name: 'Tvättstuga',
    imageBasePath: '/media/premises/laundry',
    imageAlt: 'Illustration av tvättstugan',
    rules: [
      { label: 'Pass', value: 'Fasta: 07–10, 10–13, 13–16, 16–19, 19–22' },
      { label: 'Kvot', value: 'Max 2 pass/vecka per lägenhet' },
      { label: 'Bokningsfönster', value: 'Veckovis. Bokningen för nästa vecka öppnar på söndagen.' },
      { label: 'Avbokning', value: 'Senast 1 h innan' },
      { label: 'Special', value: 'Bokat pass gäller hela passet, inget släpps automatiskt' },
    ],
  },
  {
    id: 'sauna',
    name: 'Bastu',
    imageBasePath: '/media/premises/sauna',
    imageAlt: 'Illustration av bastun',
    rules: [
      { label: 'Pass', value: '1 h, 16–22' },
      { label: 'Kvot', value: 'Max 1/dag, 3/vecka' },
      { label: 'Bokningsfönster', value: 'Veckovis. Bokningen för nästa vecka öppnar på söndagen.' },
      { label: 'Avbokning', value: 'Senast 2 h innan' },
      { label: 'Special', value: 'Pass märkta Dam / Herr / Gemensamt' },
    ],
  },
  {
    id: 'party-room',
    name: 'Festlokal',
    imageBasePath: '/media/premises/party-room',
    imageAlt: 'Illustration av festlokalen',
    rules: [
      { label: 'Pass', value: 'Heldag eller kväll (till 01:00)' },
      { label: 'Kvot', value: 'Max 1 per månad' },
      { label: 'Bokningsfönster', value: 'Högst 3 mån fram, minst 7 dagar innan' },
      { label: 'Avbokning', value: 'Senast 14 dagar innan' },
      { label: 'Special', value: 'Kräver godkännande av styrelsen; städkontroll efteråt' },
    ],
  },
];
```

`–` står som escape i källan och i testet (LARDOMAR, "Osynliga
tecken"; tankstrecket syns, men samma regel ger en stavning att söka på).

**`web/src/features/landing/sections/Premises.tsx`**:

```tsx
import type { JSX } from 'react';
import { ResponsiveImage } from '../../../components/media/ResponsiveImage';
import { Card } from '../../../components/ui';
import { PREMISES, PREMISES_TITLE } from '../content';

const LOCAL_WIDTHS = [480, 800, 1200] as const;
const LOCAL_SIZES = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw';
const LOCAL_SECTION = 'mx-auto max-w-content px-4 py-16 md:px-8 md:py-24';
const LOCAL_TITLE = 'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const LOCAL_LIST = 'mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3';
const LOCAL_CARD = 'flex flex-col overflow-hidden';
const LOCAL_IMAGE = 'aspect-[3/2] w-full object-cover';
const LOCAL_BODY = 'flex flex-col gap-4 p-5';
const LOCAL_NAME = 'font-heading text-xl font-semibold text-primary-900';
const LOCAL_RULES = 'flex flex-col gap-3';
const LOCAL_LABEL = 'text-sm font-medium text-primary-900';
const LOCAL_VALUE = 'text-neutral-600';

export function Premises(): JSX.Element {
  return (
    <section aria-labelledby="lokalerna-rubrik" className={LOCAL_SECTION}>
      <h2 id="lokalerna-rubrik" className={LOCAL_TITLE}>
        {PREMISES_TITLE}
      </h2>
      <ul className={LOCAL_LIST}>
        {PREMISES.map((premise) => (
          <Card key={premise.id} as="li" padding="none" className={LOCAL_CARD}>
            <ResponsiveImage
              basePath={premise.imageBasePath}
              widths={LOCAL_WIDTHS}
              alt={premise.imageAlt}
              sizes={LOCAL_SIZES}
              width={1200}
              height={800}
              className={LOCAL_IMAGE}
            />
            <div className={LOCAL_BODY}>
              <h3 className={LOCAL_NAME}>{premise.name}</h3>
              <dl className={LOCAL_RULES}>
                {premise.rules.map((rule) => (
                  <div key={rule.label}>
                    <dt className={LOCAL_LABEL}>{rule.label}</dt>
                    <dd className={LOCAL_VALUE}>{rule.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Card>
        ))}
      </ul>
    </section>
  );
}
```

- Kontrast: rubriken T1 (`primary-900` på `neutral-50`), kortnamnen och
  regelnamnen T2 (`primary-900` på `white`), regelvärdena T4
  (`neutral-600` på `white`). Bilderna är illustrationer med `alt` och
  bär ingen text.
- `overflow-hidden` på kortet håller bilden inom kortets rundade hörn.
  `sizes` följer rutnätet: en kolumn under `md`, två under `lg`, tre från
  `lg`.
- `<div>` runt varje `<dt>`/`<dd>`-par är tillåtet i HTML och ger ett par
  per rad.
- Regel 3 pekar ut `text-primary-900` i `LOCAL_TITLE`, `LOCAL_NAME` och
  `LOCAL_LABEL`, `text-neutral-600` i `LOCAL_VALUE` och `overflow-hidden`
  i `LOCAL_CARD` (D101). `LOCAL_WIDTHS` och `LOCAL_SIZES` används inte som
  klasser och ger ingen regel 3-träff (D91).

**`LandingPage.tsx`** efter 1.14 (D101, D102; `SCROLL_WAIT_MS` och
timern från andra varvet, D105), ordagrant utom radbrytningar och
indrag. Ersätter versionen i 7.2:

```tsx
import { lazy, useEffect, type JSX } from 'react';
import { SiteHeader } from '../../components/layout/SiteHeader';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { LazySection } from './LazySection';
import { Hero } from './sections/Hero';

const HowItWorks = lazy(() =>
  import('./sections/HowItWorks').then((module) => ({ default: module.HowItWorks })),
);
const Premises = lazy(() =>
  import('./sections/Premises').then((module) => ({ default: module.Premises })),
);

const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
const SCROLL_WAIT_MS = 10_000; // så länge rullningen väntar på de lata sektionerna (D105)

// Rullar till elementet i location.hash när ingen lat sektion längre har aria-busy (D102).
function scrollToHashWhenLoaded(): () => void {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target === null) return () => undefined;
  const stop = (): void => {
    observer.disconnect();
    clearTimeout(timer);
    for (const type of USER_SCROLL_EVENTS) window.removeEventListener(type, stop);
  };
  const observer = new MutationObserver(() => {
    if (document.querySelector('[aria-busy="true"]') !== null) return;
    stop();
    target.scrollIntoView();
  });
  observer.observe(document.body, { subtree: true, attributeFilter: ['aria-busy'] });
  for (const type of USER_SCROLL_EVENTS) window.addEventListener(type, stop, { passive: true });
  const timer = setTimeout(stop, SCROLL_WAIT_MS);
  return stop;
}

export function LandingPage(): JSX.Element {
  useDocumentTitle('Grannbo: boka tvättstuga, bastu och festlokal');
  useEffect(scrollToHashWhenLoaded, []);
  return (
    <>
      <SiteHeader tone="onDark" />
      <main id="innehall">
        <Hero />
        <LazySection id="sa-fungerar-det" component={HowItWorks} minHeightClass="min-h-[40rem]" />
        <LazySection id="lokalerna" component={Premises} minHeightClass="min-h-[60rem]" />
      </main>
    </>
  );
}
```

`min-h-[60rem]` är en uppskattning av tre kort på en smal skärm och
justeras i 1.22, som `min-h-[40rem]` i 7.2.

**Rullningen till ankaret från 1.14 (D102)**, ersätter "Rullningen till
ankaret (D99)" i 7.2:
- **Var:** `scrollToHashWhenLoaded` i `LandingPage.tsx`, körd en gång av
  `useEffect(…, [])`. Den exporteras inte.
- **När:** med en hash satt monteras alla `LazySection` direkt (6.9, (c)),
  och varje omslag har `aria-busy="true"` tills dess lata komponent har
  renderats. `MutationObserver` på `document.body` ser när attributet tas
  bort. När inget element i dokumentet längre har `aria-busy="true"`
  rullar funktionen till målet, en gång, och slutar lyssna. Då har alla
  sektioner ovanför målet sin riktiga höjd. Effekten i `LandingPage` körs
  efter barnens effekter i samma omgång, och omslagen tappar `aria-busy`
  först i en senare rendering, så observatören hinner se det. Det prövas
  av `rullar till ankaret när sidan öppnas med det`, som renderar med
  redan laddade moduler, där omslagen tappar `aria-busy` så tidigt som
  möjligt.
- **Användaren först:** `wheel`, `touchstart`, `keydown` eller
  `pointerdown` på `window` innan rullningen avbryter den (`stop`), så
  sidan rycker aldrig till efter att användaren har börjat rulla, tabba
  eller klicka. Lyssnarna är passiva. Att dra i rullningslisten fångas
  inte; godtaget.
- **Klick på `Se hur det fungerar`:** en fragmentnavigering i samma
  dokument. Har rullningen redan skett lyssnar funktionen inte längre;
  annars avbryter klickets `pointerdown` den. Webbläsaren rullar alltså
  en gång, och funktionen inte alls.
- **Reducerad rörelse:** `scrollIntoView()` utan argument, som i D99: ett
  hopp, också vid `reduce`.
- **Okänt `id` eller ingen hash:** `getElementById` ger `null`, och
  funktionen gör ingenting: ingen observatör, inga lyssnare, ingen
  rullning, inget fel.
- **Avmontering:** `stop` är effektens städning, så observatören och
  lyssnarna tas bort.
- **Fallerar en sektion** (avvisat `lazy()`-löfte, D105), visar
  `LazySection` felrutan och tar bort `aria-busy` (6.9). Målets omslag
  finns alltid, så funktionen rullar till målet när övriga sektioner är
  klara, också när målet självt är den sektion som fallerade.
- **Svarar en sektion aldrig**, har den kvar `aria-busy`. Efter
  `SCROLL_WAIT_MS` (10 000 ms, D105) anropar timern `stop`: observatören
  och lyssnarna tas bort, och ingen rullning sker, inte heller om
  sektionen laddar senare. `stop` rensar timern, så den inte körs efter
  en rullning, ett avbrott eller en avmontering. `timer` deklareras
  sist; `stop` anropas aldrig synkront innan dess (observatören och
  lyssnarna anropas tidigast efter att funktionen har returnerat).
  (Före D105: ingen tidsgräns, granskningen av affaa14.)
- **Gäller varje lat sektion**, också footern på `/` (1.19, `sidfot`),
  eftersom observatören och sökningen gäller hela dokumentet.
  `aria-busy` på `LazySection`-omslaget är därmed signalen som
  rullningen väntar på (6.9); ändras det, ändras D102.

**Filer som 1.14 inte ändrar:** `SiteHeader.tsx`,
`MessagePage.tsx`, `LoginButton.tsx`, `Hero.tsx`, `HowItWorks.tsx`,
`NotFoundPage.tsx`, `heroMedia.ts`, `components/ui/*` (också `Card.tsx`
och `ui/index.ts`), `index.html`, `make-hero.mjs`, `tokens.css`,
`index.css` och hero-filerna under `public/media/`. Kontrolleras med
`git diff --quiet 36dc8cb <k> -- <filerna>` (loggen `oforandrade` i
5.1, "Bara i 1.14"). `App.tsx` och `LazySection.tsx` stod i listan i
första varvet och ändras i andra varvet (D105).

**Testerna i 1.14 (D101; andra varvet D105), namnen ordagrant**

`content.test.ts` (utökas): `PREMISES har värdena i 7.3` (`toEqual` mot
hela listan som literal, med `–`) och `PREMISES_TITLE är Lokalerna`.

`ResponsiveImage.test.tsx`: testen i 6.9.

`LazySection.test.tsx` (utökas i andra varvet, D105, felgränsen i 6.9).
Komponenten som inte går att ladda är
`lazy(() => Promise.reject(new TypeError('Failed to fetch dynamically imported module: /assets/Test.js')))`
(hjälparen `failingSection()` i testfilen). Varje sådant test sätter
`vi.spyOn(console, 'error').mockImplementation(() => undefined)`, stubbar
`IntersectionObserver` till `undefined` (montering direkt) och kör
`await advance(0)` efter `render`:
- `visar felrutan när komponenten inte går att ladda` (`getByText` med
  hela texten
  `Den här delen av sidan kunde inte laddas. Kontrollera anslutningen och ladda om sidan.`
  som literal, `getByRole('button', { name: 'Ladda om sidan' })` finns,
  och omslagets `firstElementChild` har inte Skeletons klasser);
- `aria-busy försvinner när komponenten inte går att ladda`;
- `felrutan har ingen roll` (`queryByRole('alert')` och
  `queryByRole('status')` är `null`, och omslagets `firstElementChild`
  har inget `role`-attribut);
- `felrutan har sina klasser` (omslagets `firstElementChild` har mängden
  `['flex', 'flex-col', 'gap-4', 'items-start', 'max-w-content', 'md:px-8', 'mx-auto', 'px-4', 'py-16', 'w-full']`,
  `<p>` mängden `['text-neutral-600']`, och knappen mängden av
  `inline-flex items-center justify-center gap-2 rounded-md font-medium focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 border-2 border-primary-900 bg-transparent text-primary-900 outline-primary-900 not-disabled:hover:bg-primary-100 h-11 px-5 text-base`
  som literal);
- `Ladda om sidan laddar om sidan`
  (`vi.spyOn(window.history, 'go').mockImplementation(() => undefined)`,
  `fireEvent.click` på knappen: anropad exakt en gång, med `0`);
- `omslaget behåller id och scroll-mt-4 när komponenten inte går att ladda`;
- `en sektion som fallerar påverkar inte en annan` (två `LazySection` i
  samma `render`: `id="sa-fungerar-det"` med `failingSection()` och
  `id="lokalerna"` med `testSection()`; h2 `Testsektion` finns i
  `#lokalerna`, och felrutans text finns exakt en gång, i
  `#sa-fungerar-det`).

`RouteErrorPage.test.tsx` (ny, D105; renderar i `MemoryRouter` som
`NotFoundPage.test.tsx`):
- `visar felsidans texter` (h1 `Sidan kunde inte laddas`, texten
  `Kontrollera anslutningen och ladda om sidan.` och länken
  `Till startsidan` med `href="/"`);
- `sätter titeln för felsidan` (`document.title` först `'Före'`, sedan
  `'Sidan kunde inte laddas | Grannbo'`).

`App.test.tsx` (utökas, D105). Varje test gör `vi.resetModules()`,
`vi.doMock('./features/errors/NotFoundPage', async () => { throw new TypeError('Failed to fetch dynamically imported module: /assets/NotFoundPage.js'); })`,
`const { App: FreshApp } = await import('./App')`,
`window.history.pushState({}, '', '/finns-inte')`, `render(<FreshApp />)`,
tystar `console.error` och `console.warn` med `vi.spyOn(…).mockImplementation(() => undefined)`,
och kör `vi.doUnmock('./features/errors/NotFoundPage')` i `finally`:
- `en 404-sida som inte laddar ger felsidan` (`findByRole` h1
  `Sidan kunde inte laddas`, `getByRole('banner')` finns, exakt en h1,
  och `document.title` är `'Sidan kunde inte laddas | Grannbo'`);
- `felsidan visar inget tekniskt fel` (efter h1 ovan:
  `queryByText('Unexpected Application Error!')`,
  `queryByText(/Failed to fetch/)` och `queryByText(/TypeError/)` är
  `null`);
- `Till startsidan från felsidan leder till startsidan` (`user.click` på
  länken: h1 `Boka föreningens lokaler utan krångel` hittas med
  `findByRole`).

`Premises.test.tsx` (renderar `<Premises />` utan router):
- `rubriken är h2 Lokalerna`;
- `sektionen heter som rubriken` (`getByRole('region', { name: 'Lokalerna' })`);
- `tre kort i en lista i rätt ordning` (listan är `UL`, tre `listitem`
  med `tagName` `LI`, och h3-texterna `Tvättstuga`, `Bastu`, `Festlokal`
  i ordning med `getAllByRole('heading', { level: 3 })`);
- `reglerna för Tvättstuga`, `reglerna för Bastu` och `reglerna för
  Festlokal` (kortets `dl` finns, och paren
  `[dt.textContent, dd.textContent]` ur `dl > div` är hela listan som
  literal, med etiketterna i ordningen Pass, Kvot, Bokningsfönster,
  Avbokning, Special);
- `varje kort har sin bild` (i kortens ordning: `alt` är
  `Illustration av tvättstugan`, `Illustration av bastun`,
  `Illustration av festlokalen`, och `src` är
  `/media/premises/<id>-800.jpg` för `laundry`, `sauna`, `party-room`);
- `bildernas srcset har 480, 800 och 1200 för varje format` (för första
  kortet: `srcset` på avif-, webp- och jpg-källan som literaler, som i 6.9);
- `bilden har sizes, width och height` (varje `img`: `sizes`
  `(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw`, `width`
  `1200`, `height` `800`);
- `sektionen har sina klasser`, `rubriken har sina klasser`, `listan har
  sina klasser`, `korten har sina klasser` (mängden
  `rounded-lg border border-neutral-300 bg-white flex flex-col overflow-hidden`),
  `bilderna har sina klasser`, `kortens innehåll har sina klasser`,
  `kortnamnen har sina klasser`, `regellistorna har sina klasser`,
  `regelnamnen har sina klasser` och `regelvärdena har sina klasser`
  (varje gång för alla tre korten).

`LandingPage.test.tsx` (utökas):
- `Lokalerna laddas via LazySection` (med `renderFreshPage`: direkt efter
  `render` finns ingen h2 `Lokalerna`; `findByRole` hittar den);
- `reservytan för Lokalerna har min-h-[60rem]` (med `renderFreshPage`,
  direkt efter `render`: `document.getElementById('lokalerna')?.firstElementChild`
  har klassen);
- `Lokalerna ligger efter Så fungerar det i main` (`compareDocumentPosition`
  mellan regionerna `Så fungerar det` och `Lokalerna`, båda hittade med
  `findByRole` inom `main`).
- rullningen (D102). Stubben för `scrollIntoView` och återställningen i
  `afterEach` är desamma som i 7.2. Dessutom spioneras
  `window.addEventListener`, `window.removeEventListener` och
  `MutationObserver.prototype.disconnect` med `vi.spyOn` där testet säger
  det. "Efter laddningen" betyder att h2 `Så fungerar det` och h2
  `Lokalerna` har hittats med `findByRole`. Testen från D99 i 7.2 ersätts
  av de här (tre har kvar sina namn, ett har nytt namn):
  - `rullar till ankaret när sidan öppnas med det` (`/#sa-fungerar-det`,
    `renderPage()`; med `waitFor`: anropad exakt en gång,
    `toHaveBeenCalledWith()` utan argument, och
    `scrollIntoView.mock.contexts[0]` är
    `document.getElementById('sa-fungerar-det')`);
  - `rullar först när de lata sektionerna har laddat` (ändrat i D103, så
    att `Så fungerar det` laddar efter `Lokalerna`, som fallet `langsam` i
    `ankare`). I den här ordningen:
    1. `window.history.pushState({}, '', '/#lokalerna')`;
    2. en grind: `let release!: () => void; const gate = new Promise<void>((r) => { release = r; });`;
    3. `vi.resetModules()`, sedan
       `vi.doMock('./sections/HowItWorks', async () => { await gate; return vi.importActual<typeof import('./sections/HowItWorks')>('./sections/HowItWorks'); })`
       (samma specifier som i `lazy(() => import('./sections/HowItWorks'))`
       i `LandingPage.tsx`; testfilen ligger i samma katalog), och först
       därefter `const { LandingPage: Fresh } = await import('./LandingPage')`;
    4. `const busyAtCall: boolean[] = []` och
       `scrollIntoView.mockImplementation(() => { busyAtCall.push(document.querySelector('[aria-busy="true"]') !== null); })`;
    5. `render` med `Fresh` i `MemoryRouter` som i `renderFreshPage`;
    6. `await screen.findByRole('heading', { level: 2, name: 'Lokalerna' })`,
       sedan `pause()` (50 ms): h2 `Så fungerar det` finns inte
       (`queryByRole` ger `null`, vilket visar att grinden håller), och
       `scrollIntoView` är inte anropad;
    7. `release()`, sedan `findByRole` för h2 `Så fungerar det` och
       `waitFor`: anropad exakt en gång, `mock.contexts[0]` är
       `document.getElementById('lokalerna')`, och `busyAtCall` är
       `[false]`;
    8. `vi.doUnmock('./sections/HowItWorks')` i `finally`.
    Ger steg 6 en h2 `Så fungerar det` på oförändrad kod, verkar inte
    mocken, och det lämnas till arkitekten med utdatan;
  - `rullar inte utan ankare` (`/`: efter laddningen inte anropad);
  - `ett ankare som inte finns ger ingen rullning och inget fel`
    (`/#finns-inte`: efter laddningen inte anropad, `getByRole('main')`
    finns, och `window.addEventListener` har aldrig anropats med
    `'wheel'`);
  - `rullar en gång och inte vid klick på Se hur det fungerar`
    (`/#sa-fungerar-det`, `renderPage()`; efter anropet `rerender` med
    samma träd och `user.click` på länken `Se hur det fungerar`: anropad
    exakt en gång);
  - `rullar inte om användaren har börjat rulla med %s` (`it.each` över
    `['wheel', 'touchstart', 'keydown', 'pointerdown']`; `/#lokalerna`,
    `renderFreshPage()`, direkt efter `render`
    `window.dispatchEvent(new Event(<typ>))`; efter laddningen och ett
    `await new Promise((r) => setTimeout(r, 50))` inte anropad);
  - `en ny rendering startar inte om en avbruten rullning` (`/#lokalerna`,
    `renderFreshPage()`, direkt efter `render`
    `window.dispatchEvent(new Event('wheel'))` och sedan `rerender` med
    samma träd; efter laddningen och 50 ms som ovan inte anropad);
  - `slutar lyssna när den har rullat` (`/#sa-fungerar-det`,
    `renderPage()`; när anropet har skett har
    `window.removeEventListener` anropats med var och en av de fyra
    typerna, och `MutationObserver.prototype.disconnect` minst en gång);
  - `lyssnar passivt på användarens rullning` (`/#sa-fungerar-det`,
    `renderPage()`: `window.addEventListener` anropad med
    `('wheel', expect.any(Function), { passive: true })`, och likadant för
    de tre andra typerna);
  - `städar när sidan avmonteras före laddningen` (`/#lokalerna`,
    `renderFreshPage()`, `unmount()` direkt: `window.removeEventListener`
    anropad med var och en av de fyra typerna,
    `MutationObserver.prototype.disconnect` anropad, och efter
    `await new Promise((r) => setTimeout(r, 50))` inte anropad).
- felgränsen och tidsgränsen (andra varvet, D105). En sektion som inte
  går att ladda ges med `vi.resetModules()`, sedan
  `vi.doMock('./sections/<Sektion>', async () => { throw new TypeError('Failed to fetch dynamically imported module: /assets/<Sektion>.js'); })`
  och först därefter `const { LandingPage: Fresh } = await import('./LandingPage')`,
  `render` med `Fresh` i `MemoryRouter`, och
  `vi.doUnmock('./sections/<Sektion>')` i `finally` (samma form som
  grinden i `rullar först när de lata sektionerna har laddat`).
  `console.error` tystas med `vi.spyOn`. `<Sektion>` är `Premises` eller
  `HowItWorks`. Felrutans text jämförs med hela literalen i 6.9:
  - `Lokalerna som inte laddar ger felrutan och resten av sidan står kvar`
    (`/`, `Premises` fallerar: inom `#lokalerna` hittar `findByText`
    felrutans text; h1 `Boka föreningens lokaler utan krångel` finns,
    exakt en h1, `getByRole('banner')` finns, och h2 `Så fungerar det`
    hittas med `findByRole`; `#lokalerna` har inget `aria-busy`);
  - `Så fungerar det som inte laddar ger felrutan och resten av sidan står kvar`
    (samma med `HowItWorks`: felrutan i `#sa-fungerar-det`, h2
    `Lokalerna` hittas);
  - `rullar till ankaret när en sektion ovanför inte laddar`
    (`/#lokalerna`, `HowItWorks` fallerar: med `waitFor` anropad exakt en
    gång, och `mock.contexts[0]` är `document.getElementById('lokalerna')`);
  - `rullar till ankaret när målets sektion inte laddar` (`/#lokalerna`,
    `Premises` fallerar: samma krav);
  - `ger upp efter 10 s om en sektion aldrig laddar`. I den här ordningen:
    1. `window.history.pushState({}, '', '/#lokalerna')`, en grind som i
       `rullar först när de lata sektionerna har laddat`, men för
       `./sections/Premises`;
    2. `vi.resetModules()`, `vi.doMock('./sections/Premises', async () => { await gate; return vi.importActual<typeof import('./sections/Premises')>('./sections/Premises'); })`,
       sedan `await import('./LandingPage')`;
    3. `vi.spyOn(window, 'removeEventListener')` och
       `vi.spyOn(MutationObserver.prototype, 'disconnect')`;
    4. `vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })`,
       sedan `render` med `Fresh` i `MemoryRouter`;
    5. `act(() => { vi.advanceTimersByTime(9_999); })`:
       `window.removeEventListener` inte anropad med `'wheel'`;
    6. `act(() => { vi.advanceTimersByTime(1); })`:
       `window.removeEventListener` anropad med var och en av de fyra
       typerna, och `disconnect` anropad minst en gång;
    7. `vi.useRealTimers()`, `release()`, `findByRole` för h2
       `Lokalerna`, `pause()`: `scrollIntoView` inte anropad;
    8. `vi.useRealTimers()` och `vi.doUnmock('./sections/Premises')` i
       `finally`.
    Hänger steg 4–6 (falska timers och React), lämnas det till
    arkitekten med utdatan; ingen annan tid eller form väljs på egen hand;
  - `tar bort tidsgränsen när den har rullat` (`/#sa-fungerar-det`;
    `vi.spyOn(globalThis, 'setTimeout')` och
    `vi.spyOn(globalThis, 'clearTimeout')` före `renderPage()`; anropet
    till `setTimeout` med `10_000` som andra argument finns, och dess
    resultat är `<id>`; när `scrollIntoView` har anropats (`waitFor`) är
    `clearTimeout` anropad med `<id>`).

`tests/media-files.test.ts` (utökas): testen i avsnitt 8, "Lokalbilderna i
`media-files.test.ts`".

### 7.4 För styrelsen (1.15) - `id="for-styrelsen"`

- h2: `För styrelsen`
- Ingress: `Styrelsen ställer in reglerna för varje lokal, godkänner bokningar av festlokalen och når alla boende med utskick.`
- Lista: `Regler per lokal: kvoter, bokningsfönster och avbokningstid` /
  `Godkännande av bokningar av festlokalen` / `Bilder per lokal` /
  `Utskick till alla boende`
- Illustrationerna nedan (A5), byggda som komponenter i HTML/CSS (inga rasterbilder),
  var och en i `<figure>` med `role="img"` på illustrationsytan och
  `aria-label`, plus `Badge` `Illustration` och `<figcaption>`:
  - `aria-label="Illustration av adminpanelen: regler för tvättstugan"`; visar
    rubriken `Regler: Tvättstuga` och raderna `Max 2 pass/vecka per lägenhet`
    och `Senast 1 h innan`.
  - `aria-label="Illustration av adminpanelen: bokningar som väntar på godkännande"`;
    visar rubriken `Väntar på godkännande` och raden `Festlokal, Lgh 1104`.
  - Gemensam `<figcaption>`: `Illustration. Bilden visar hur adminpanelen är tänkt att se ut.`
- Tester: texterna, `Badge` och figcaption på båda, att ingen `<img>` finns i sektionen.
  Se "Testerna i 1.15" nedan (D107).

Från D107 är filerna nedan facit för 1.15, ordagrant utom radbrytningar
och indrag. Gemensamt som i 7.1–7.3: klasserna ordagrant, klasslistor
som mängder (`split(' ').sort()`) mot literaler i testfilen, och
testnamnen innehåller fallsträngarna i "Mutationerna i 1.15" (5.1).
"Gemensam `<figcaption>`" betyder samma text i båda figurerna; varje
`<figure>` har en egen `Badge` och en egen `<figcaption>` (testraden
ovan: "`Badge` och figcaption på båda"). Illustrationerna har bara
texterna ovan, inga knappar och inga andra etiketter.

**`content.ts`** får, efter `PREMISES`:

```ts
export interface BoardIllustration {
  label: string;
  title: string;
  rows: readonly string[];
}

export interface ForBoardContent {
  title: string;
  intro: string;
  features: readonly string[];
  badge: string;
  caption: string;
  illustrations: readonly BoardIllustration[];
}

export const FOR_BOARD: ForBoardContent = {
  title: 'För styrelsen',
  intro:
    'Styrelsen ställer in reglerna för varje lokal, godkänner bokningar av festlokalen och når alla boende med utskick.',
  features: [
    'Regler per lokal: kvoter, bokningsfönster och avbokningstid',
    'Godkännande av bokningar av festlokalen',
    'Bilder per lokal',
    'Utskick till alla boende',
  ],
  badge: 'Illustration',
  caption: 'Illustration. Bilden visar hur adminpanelen är tänkt att se ut.',
  illustrations: [
    {
      label: 'Illustration av adminpanelen: regler för tvättstugan',
      title: 'Regler: Tvättstuga',
      rows: ['Max 2 pass/vecka per lägenhet', 'Senast 1 h innan'],
    },
    {
      label: 'Illustration av adminpanelen: bokningar som väntar på godkännande',
      title: 'Väntar på godkännande',
      rows: ['Festlokal, Lgh 1104'],
    },
  ],
};
```

`BoardIllustration` och `ForBoardContent` läggs till i 3.1.

**`web/src/features/landing/sections/ForBoard.tsx`** i 1.15 (från 1.16
ersatt av versionen i 7.5, "Den delade illustrationen", D108, där
`AdminIllustration` använder `IllustrationFigure` och `BOARD_FIGURE` och
`BOARD_CAPTION` utgår):

```tsx
import type { JSX } from 'react';
import { Badge } from '../../../components/ui';
import { FOR_BOARD, type BoardIllustration } from '../content';

const BOARD_SECTION = 'mx-auto grid max-w-content gap-10 px-4 py-16 md:px-8 md:py-24 lg:grid-cols-2';
const BOARD_TITLE = 'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const BOARD_INTRO = 'mt-4 text-lg text-neutral-600';
const BOARD_LIST = 'mt-6 list-disc space-y-2 pl-5 text-primary-900';
const BOARD_FIGURES = 'flex flex-col gap-8';
const BOARD_FIGURE = 'flex flex-col items-start gap-3';
const BOARD_PANEL = 'w-full overflow-hidden rounded-lg border border-neutral-300 bg-white';
const BOARD_PANEL_TITLE = 'bg-primary-900 px-4 py-3 font-medium text-white';
const BOARD_PANEL_ROWS = 'flex flex-col divide-y divide-neutral-300';
const BOARD_PANEL_ROW = 'px-4 py-3 text-primary-900';
const BOARD_CAPTION = 'text-sm text-neutral-600';

function AdminIllustration({ illustration }: { illustration: BoardIllustration }): JSX.Element {
  return (
    <figure className={BOARD_FIGURE}>
      <Badge>{FOR_BOARD.badge}</Badge>
      <div role="img" aria-label={illustration.label} className={BOARD_PANEL}>
        <p className={BOARD_PANEL_TITLE}>{illustration.title}</p>
        <div className={BOARD_PANEL_ROWS}>
          {illustration.rows.map((row) => (
            <p key={row} className={BOARD_PANEL_ROW}>
              {row}
            </p>
          ))}
        </div>
      </div>
      <figcaption className={BOARD_CAPTION}>{FOR_BOARD.caption}</figcaption>
    </figure>
  );
}

export function ForBoard(): JSX.Element {
  return (
    <section aria-labelledby="for-styrelsen-rubrik" className={BOARD_SECTION}>
      <div>
        <h2 id="for-styrelsen-rubrik" className={BOARD_TITLE}>
          {FOR_BOARD.title}
        </h2>
        <p className={BOARD_INTRO}>{FOR_BOARD.intro}</p>
        <ul className={BOARD_LIST}>
          {FOR_BOARD.features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </div>
      <div className={BOARD_FIGURES}>
        {FOR_BOARD.illustrations.map((illustration) => (
          <AdminIllustration key={illustration.label} illustration={illustration} />
        ))}
      </div>
    </section>
  );
}
```

- `AdminIllustration` exporteras inte och prövas i `ForBoard.test.tsx`.
- `Badge` står i `<figure>` före illustrationsytan, inte i den: allt
  inuti `role="img"` är presentationellt, så en `Badge` där skulle inte
  läsas upp. `aria-label` på ytan bär innehållet för skärmläsare, och
  `<figcaption>` står sist i `<figure>`.
- Ingen `<img>`, ingen rasterbild och ingen SVG i sektionen (A5, 7.4).
  Raderna i ytan är `<p>`, inte `<li>`, så att sektionens enda lista är
  funktionslistan.
- `list-disc` står utan `flex` på `<ul>`, så att punkterna visas.
- Kontrast (4.2): rubriken och listan T1 (`primary-900` på
  `neutral-50`), ingressen och bildtexten T3 (`neutral-600` på
  `neutral-50`), `Badge` `neutral` T11, ytans rubrikrad T5 (`white` på
  `primary-900`), raderna T2 (`primary-900` på `white`). Kanterna
  `border-neutral-300` och `divide-neutral-300` är dekorativa, som
  kanten på `Card` `default`, och bär ingen information. Inget nytt
  kontrastpar behövs.
- Regel 3 pekar ut `text-primary-900` i `BOARD_TITLE`, `BOARD_LIST` och
  `BOARD_PANEL_ROW`, `text-neutral-600` i `BOARD_INTRO` och
  `BOARD_CAPTION` och `text-white` i `BOARD_PANEL_TITLE` (D107); övriga
  konstanter får sin första klass borttagen.

**`LandingPage.tsx`** efter 1.15 (D107): som i 7.3, med två tillägg och
inget annat ändrat. Efter konstanten `Premises`:

```tsx
const ForBoard = lazy(() =>
  import('./sections/ForBoard').then((module) => ({ default: module.ForBoard })),
);
```

och i `<main>`, direkt efter `<LazySection id="lokalerna" … />`:

```tsx
<LazySection id="for-styrelsen" component={ForBoard} minHeightClass="min-h-[50rem]" />
```

`min-h-[50rem]` är en uppskattning av text och två illustrationer på en
smal skärm och justeras i 1.22. Värdet skiljer sig från
`min-h-[40rem]` och `min-h-[60rem]`, så att varje reservyta prövas av
sitt eget test.

**Filer som 1.15 inte ändrar:** `App.tsx`, `components/*` (också
`ui/Badge.tsx` och `ui/index.ts`), `features/errors/*`,
`LazySection.tsx`, `Hero.tsx`, `HowItWorks.tsx`, `Premises.tsx`,
`heroMedia.ts`, `index.html`, `scripts/`, `styles/`, `public/` och
`media-src/`. Kontrolleras med loggen `oforandrade` i 5.1, "Bara i
1.15".

**Testerna i 1.15 (D107), namnen ordagrant**

`content.test.ts` (utökas): `FOR_BOARD har texterna i 7.4` (`toEqual`
mot hela objektet som literal).

`ForBoard.test.tsx` (ny; renderar `<ForBoard />` utan router):
- `rubriken är h2 För styrelsen`;
- `sektionen heter som rubriken` (`getByRole('region', { name: 'För styrelsen' })`);
- `visar ingressen` (`getByText` med hela ingressen som literal);
- `funktionerna i en punktlista i rätt ordning` (sektionens enda lista är
  `UL`, och `getAllByRole('listitem')` ger de fyra texterna i 7.4 i
  ordning, som literal);
- `två illustrationer med role img och aria-label`
  (`getAllByRole('img')` har längden 2, och deras `aria-label` är i
  ordning de två etiketterna i 7.4);
- `illustrationen för tvättstugan visar sina texter` (första ytans
  barns `textContent`, rubriken följd av raderna, är
  `['Regler: Tvättstuga', 'Max 2 pass/vecka per lägenhet', 'Senast 1 h innan']`:
  `[ytan.firstElementChild.textContent, ...Array.from(ytan.lastElementChild.children, (p) => p.textContent)]`);
- `illustrationen för festlokalen visar sina texter` (andra ytan:
  `['Väntar på godkännande', 'Festlokal, Lgh 1104']`);
- `båda illustrationerna har Badge Illustration` (`getAllByRole('figure')`
  har längden 2, och i varje ger `within(figure).getByText('Illustration', { exact: true })`
  ett `SPAN`, som är figurens `firstElementChild`);
- `Badge Illustration står utanför illustrationsytan` (för varje figur:
  `ytan.contains(badge)` är `false`);
- `figurerna har bildtexten sist` (för varje figur: `lastElementChild`
  har `tagName` `FIGCAPTION` och texten
  `Illustration. Bilden visar hur adminpanelen är tänkt att se ut.`);
- `ingen img i sektionen` (`section.querySelectorAll('img')` har längden 0);
- klasserna, varje gång för alla element av slaget, med mängderna som
  literaler: `sektionen har sina klasser`, `rubriken har sina klasser`,
  `ingressen har sina klasser`, `listan har sina klasser`,
  `figurlistan har sina klasser`, `figurerna har sina klasser`,
  `illustrationerna har sina klasser`,
  `illustrationsrubrikerna har sina klasser`,
  `radlistorna har sina klasser`, `raderna har sina klasser`,
  `bildtexterna har sina klasser` och `Badge har sina klasser`
  (`inline-block rounded-sm px-2 py-0.5 text-sm font-medium bg-primary-100 text-primary-900`).

`LandingPage.test.tsx` (utökas):
- `För styrelsen laddas via LazySection` (med `renderFreshPage`: direkt
  efter `render` finns ingen h2 `För styrelsen`; `findByRole` hittar den);
- `reservytan för För styrelsen har min-h-[50rem]` (med
  `renderFreshPage`, direkt efter `render`:
  `document.getElementById('for-styrelsen')?.firstElementChild` har
  klassen);
- `För styrelsen ligger efter Lokalerna i main` (`compareDocumentPosition`
  mellan regionerna `Lokalerna` och `För styrelsen`, båda hittade med
  `findByRole` inom `main`).
- "Efter laddningen" i rullningstesten (7.3) betyder från 1.15 att h2
  `Så fungerar det`, `Lokalerna` och `För styrelsen` har hittats med
  `findByRole`; hjälparen `afterLoading` utökas med den tredje. Inga
  andra test i filen ändras.

### 7.5 Mobilappen (1.16) - `id="mobilappen"`

**Ersatt av A18 (1.18b, D115).** Det blir ingen mobilapp, och sektionen
Mobilappen togs bort i 1.18b. Allt i 7.5 nedan, också "Testerna i 1.16",
gäller bara fram till 1.18b och står kvar som historik för 1.16:s bevis.
`IllustrationFigure` (som 7.5 skapade) står kvar och används av
`ForBoard` (7.4, D115).

- h2: `Mobilappen`
- Ingress: `Boka, se dina bokningar och avboka från mobilen. Appen påminner dig innan ditt pass och säger till när ett tvättpass blir ledigt.`
- Telefonmockup i HTML/CSS (`rounded-xl`, ingen tillverkares form eller
  logotyp, ingen appbutik-märkning) i `<figure>` med `role="img"`,
  `aria-label="Illustration av mobilappen med notiser"`, `Badge`
  `Illustration`, `<figcaption>` `Illustration av appen.`
- Notiserna (`title` `Grannbo`), ordagrant från specens avsnitt 5:
  `Ett tvättpass har blivit ledigt i dag` /
  `Nu kan du boka tvättstuga och bastu för nästa vecka` /
  `Din bokning av festlokalen är godkänd`
- Tester: varje notistext ovan som litteral, Badge, figcaption.
  Se "Testerna i 1.16" nedan (D108).

Från D108 är filerna nedan facit för 1.16, ordagrant utom radbrytningar
och indrag. Gemensamt som i 7.1–7.4: klasserna ordagrant, klasslistor
som mängder (`split(' ').sort()`) mot literaler i testfilen, och
testnamnen innehåller fallsträngarna i "Mutationerna i 1.16" (5.1).
Mockupen har bara texterna ovan: inga klockslag, ingen statusrad, inga
knappar och inga andra etiketter.

**Den delade illustrationen (D108).** Mönstret figur + `Badge` +
illustrationsyta med `role="img"` + bildtext finns i 1.15 (två gånger i
`ForBoard.tsx`) och i 1.16, så det flyttas till en delad komponent, och
`ForBoard.tsx` skrivs om till den i 1.16. Samtidigt rättas granskarens
två fynd från 1.15:
- Texten inuti ytan ligger i ett omslag med `aria-hidden="true"`. I
  Chrome fanns raderna i ytan kvar i tillgänglighetsträdet trots
  `role="img"` och kunde läsas två gånger; `aria-label` på ytan är den
  enda vägen till innehållet.
- `Badge` har `aria-hidden="true"`. Ordet "Illustration" hördes annars
  tre gånger per figur (märket, början av `aria-label` och början av
  bildtexten). Märket är en synlig markering; för skärmläsare säger
  `aria-label` och bildtexten samma sak. Texterna i 7.4 och 7.5 ändras
  inte.

**`web/src/features/landing/IllustrationFigure.tsx`** (ny):

```tsx
import type { JSX, ReactNode } from 'react';
import { Badge } from '../../components/ui';

export interface IllustrationFigureProps {
  badge: string;              // synligt märke, dolt för skärmläsare
  label: string;              // aria-label på ytan med role="img"
  caption: string;            // <figcaption>
  surfaceClassName: string;   // klasserna på ytan
  children: ReactNode;        // ytans innehåll, dolt för skärmläsare
}

const ILLUSTRATION_FIGURE = 'flex flex-col items-start gap-3';
const ILLUSTRATION_CAPTION = 'text-sm text-neutral-600';

export function IllustrationFigure({
  badge,
  label,
  caption,
  surfaceClassName,
  children,
}: IllustrationFigureProps): JSX.Element {
  return (
    <figure className={ILLUSTRATION_FIGURE}>
      <Badge aria-hidden="true">{badge}</Badge>
      <div role="img" aria-label={label} className={surfaceClassName}>
        <div aria-hidden="true">{children}</div>
      </div>
      <figcaption className={ILLUSTRATION_CAPTION}>{caption}</figcaption>
    </figure>
  );
}
```

- Klasserna är desamma som `BOARD_FIGURE` och `BOARD_CAPTION` i 1.15,
  så ForBoards klasstest gäller oförändrade.
- `surfaceClassName` heter inte `className`, eftersom `className` på en
  komponent avser rotelementet (avsnitt 6) och det här är ytans klasser.
  Mönstret i regel 3 (`className=\{…`) är skiftlägeskänsligt och träffar
  inte `surfaceClassName={…}`; konstanter som bara skickas så prövas av
  extra-poster (5.1, "Mutationerna i 1.16").
- Ingen `role` utöver `img`, och ingen `<img>`.

**`web/src/features/landing/sections/ForBoard.tsx`** från 1.16 (D108),
ersätter versionen i 7.4. `BOARD_FIGURE` och `BOARD_CAPTION` tas bort,
importen av `Badge` ersätts med
`import { IllustrationFigure } from '../IllustrationFigure';`, och
`AdminIllustration` blir:

```tsx
function AdminIllustration({ illustration }: { illustration: BoardIllustration }): JSX.Element {
  return (
    <IllustrationFigure
      badge={FOR_BOARD.badge}
      label={illustration.label}
      caption={FOR_BOARD.caption}
      surfaceClassName={BOARD_PANEL}
    >
      <p className={BOARD_PANEL_TITLE}>{illustration.title}</p>
      <div className={BOARD_PANEL_ROWS}>
        {illustration.rows.map((row) => (
          <p key={row} className={BOARD_PANEL_ROW}>
            {row}
          </p>
        ))}
      </div>
    </IllustrationFigure>
  );
}
```

Allt annat i `ForBoard.tsx` är som i 7.4.

**`content.ts`** får, efter `FOR_BOARD`:

```ts
export interface NotificationExample {
  title: 'Grannbo';
  body: string;
}

export interface MobileAppContent {
  title: string;
  intro: string;
  badge: string;
  label: string;
  caption: string;
  notifications: readonly NotificationExample[];
}

export const MOBILE_APP: MobileAppContent = {
  title: 'Mobilappen',
  intro:
    'Boka, se dina bokningar och avboka från mobilen. Appen påminner dig innan ditt pass och säger till när ett tvättpass blir ledigt.',
  badge: 'Illustration',
  label: 'Illustration av mobilappen med notiser',
  caption: 'Illustration av appen.',
  notifications: [
    { title: 'Grannbo', body: 'Ett tvättpass har blivit ledigt i dag' },
    { title: 'Grannbo', body: 'Nu kan du boka tvättstuga och bastu för nästa vecka' },
    { title: 'Grannbo', body: 'Din bokning av festlokalen är godkänd' },
  ],
};
```

`NotificationExample` och `MobileAppContent` står i 3.1, som är
specen för typerna, inte en beskrivning av `content.ts`. Före 1.16 fanns
`NotificationExample` inte i `content.ts`. I 1.16 lades den in
ordagrant enligt 3.1 (utan kommentaren), direkt före
`MobileAppContent`, efter `FOR_BOARD`. Samma sak gäller `PricingTier`
(1.17) och `FaqItem` (1.18): varje typ i 3.1 läggs in i `content.ts` av
den uppgift som först använder den.

**`web/src/features/landing/sections/MobileApp.tsx`** (ny):

```tsx
import type { JSX } from 'react';
import { IllustrationFigure } from '../IllustrationFigure';
import { MOBILE_APP } from '../content';

const APP_SECTION = 'mx-auto grid max-w-content items-center gap-10 px-4 py-16 md:px-8 md:py-24 lg:grid-cols-2';
const APP_TITLE = 'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const APP_INTRO = 'mt-4 text-lg text-neutral-600';
const APP_PHONE = 'mx-auto w-full max-w-xs rounded-xl border-8 border-primary-900 bg-primary-100 px-4 py-8';
const APP_NOTIFICATIONS = 'flex flex-col gap-3';
const APP_NOTIFICATION = 'rounded-lg bg-white p-3';
const APP_NOTIFICATION_TITLE = 'text-sm font-semibold text-primary-900';
const APP_NOTIFICATION_BODY = 'text-sm text-primary-900';

export function MobileApp(): JSX.Element {
  return (
    <section aria-labelledby="mobilappen-rubrik" className={APP_SECTION}>
      <div>
        <h2 id="mobilappen-rubrik" className={APP_TITLE}>
          {MOBILE_APP.title}
        </h2>
        <p className={APP_INTRO}>{MOBILE_APP.intro}</p>
      </div>
      <IllustrationFigure
        badge={MOBILE_APP.badge}
        label={MOBILE_APP.label}
        caption={MOBILE_APP.caption}
        surfaceClassName={APP_PHONE}
      >
        <div className={APP_NOTIFICATIONS}>
          {MOBILE_APP.notifications.map((notification) => (
            <div key={notification.body} className={APP_NOTIFICATION}>
              <p className={APP_NOTIFICATION_TITLE}>{notification.title}</p>
              <p className={APP_NOTIFICATION_BODY}>{notification.body}</p>
            </div>
          ))}
        </div>
      </IllustrationFigure>
    </section>
  );
}
```

- Telefonen är en rundad ram (`rounded-xl`, `border-8`) utan
  tillverkarens form, logotyp, kamerahål eller appbutiksmärkning (7.5).
- Kontrast (4.2): rubriken T1, ingressen och bildtexten T3, `Badge`
  `neutral` T11, notisernas titel och text T2 (`primary-900` på
  `white`). Ramen `border-primary-900` och botten `bg-primary-100` bär
  ingen text och är dekorativa. Inget nytt kontrastpar behövs.
- Regel 3 pekar ut `text-primary-900` i `APP_TITLE`,
  `APP_NOTIFICATION_TITLE` och `APP_NOTIFICATION_BODY`,
  `text-neutral-600` i `APP_INTRO` och `ILLUSTRATION_CAPTION`, och
  `bg-white` i `APP_NOTIFICATION` (D108); övriga konstanter får sin
  första klass borttagen.

**`LandingPage.tsx`** efter 1.16 (D108): som efter 1.15, med två tillägg
och inget annat ändrat. Efter konstanten `ForBoard`:

```tsx
const MobileApp = lazy(() =>
  import('./sections/MobileApp').then((module) => ({ default: module.MobileApp })),
);
```

och i `<main>`, direkt efter `<LazySection id="for-styrelsen" … />`:

```tsx
<LazySection id="mobilappen" component={MobileApp} minHeightClass="min-h-[45rem]" />
```

`min-h-[45rem]` är en uppskattning som justeras i 1.22 och skiljer sig
från `40rem`, `50rem` och `60rem`.

**Filer som 1.16 inte ändrar:** `App.tsx`, `components/*` (också
`ui/Badge.tsx` och `ui/index.ts`), `features/errors/*`,
`LazySection.tsx`, `Hero.tsx`, `HowItWorks.tsx`, `Premises.tsx`,
`heroMedia.ts`, `index.html`, `scripts/`, `styles/`, `public/` och
`media-src/`. Kontrolleras med loggen `oforandrade` i 5.1, "Bara i
1.16".

**Testerna i 1.16 (D108), namnen ordagrant**

`content.test.ts` (utökas): `MOBILE_APP har texterna i 7.5` (`toEqual`
mot hela objektet som literal).

`IllustrationFigure.test.tsx` (ny). Alla renderar
`<IllustrationFigure badge="Märke" label="Etikett" caption="Bildtext" surfaceClassName="yta-a yta-b"><p>Innehåll</p></IllustrationFigure>`
(fyra olika texter, så att testet ser vilken som läses):
- `figuren har Badge först, ytan och bildtexten sist` (rotelementet har
  `tagName` `FIGURE`, barnens `tagName` är `['SPAN', 'DIV', 'FIGCAPTION']`,
  och `DIV` har `role="img"`);
- `ytan har role img och aria-label` (`getByRole('img', { name: 'Etikett' })`
  finns);
- `ytan får surfaceClassName` (ytans klassmängd är `['yta-a', 'yta-b']`);
- `innehållet i ytan är dolt för skärmläsare` (ytan har exakt ett barn,
  det har `aria-hidden="true"`, och dess `innerHTML` är `<p>Innehåll</p>`);
- `Badge är dold för skärmläsare` (märket har `aria-hidden="true"`);
- `visar texterna` (märkets `textContent` är `Märke` och
  `<figcaption>`:s `Bildtext`);
- `figuren har sina klasser` (`['flex', 'flex-col', 'gap-3', 'items-start']`),
  `bildtexten har sina klasser` (`['text-neutral-600', 'text-sm']`) och
  `Badge har sina klasser`
  (`inline-block rounded-sm px-2 py-0.5 text-sm font-medium bg-primary-100 text-primary-900`).

`MobileApp.test.tsx` (ny; renderar `<MobileApp />` utan router):
- `rubriken är h2 Mobilappen`;
- `sektionen heter som rubriken` (`getByRole('region', { name: 'Mobilappen' })`);
- `visar ingressen` (`getByText` med hela ingressen som literal);
- `mockupen har role img och aria-label` (`getAllByRole('img')` har
  längden 1, och dess `aria-label` är
  `Illustration av mobilappen med notiser`);
- `notiserna har titeln Grannbo och sina texter` (med
  `list` = ytans `firstElementChild` (omslaget) och dess
  `firstElementChild` (notislistan): `Array.from(list.children, (card) => [card.firstElementChild?.textContent, card.lastElementChild?.textContent])`
  är
  `[['Grannbo', 'Ett tvättpass har blivit ledigt i dag'], ['Grannbo', 'Nu kan du boka tvättstuga och bastu för nästa vecka'], ['Grannbo', 'Din bokning av festlokalen är godkänd']]`);
- `figuren har Badge Illustration och bildtexten` (`getAllByRole('figure')`
  har längden 1; figurens `firstElementChild` har texten `Illustration`
  och `lastElementChild` har `tagName` `FIGCAPTION` och texten
  `Illustration av appen.`);
- `ingen img i sektionen` (`section.querySelectorAll('img')` har längden 0);
- klasserna, med mängderna som literaler och varje gång för alla element
  av slaget: `sektionen har sina klasser`, `rubriken har sina klasser`,
  `ingressen har sina klasser`, `telefonen har sina klasser` (ytan med
  `role="img"`), `notislistan har sina klasser`, `notiserna har sina klasser`,
  `notisrubrikerna har sina klasser` och `notistexterna har sina klasser`.

`ForBoard.test.tsx` (ändras uttryckligen, D108): ytans innehåll ligger
nu ett steg ner, i omslaget med `aria-hidden`. Filen får hjälparen

```ts
function body(panel: HTMLElement): Element {
  const content = panel.firstElementChild;
  if (content === null) throw new Error('Ytan är tom.');
  return content;
}
```

och i `panelTexts` och i testen `illustrationsrubrikerna har sina klasser`,
`radlistorna har sina klasser` och `raderna har sina klasser` byts
`panel.firstElementChild` mot `body(panel).firstElementChild` och
`panel.lastElementChild` mot `body(panel).lastElementChild`. Inga
testnamn och inga förväntade värden ändras, och inga andra test i filen
ändras.

`LandingPage.test.tsx` (utökas):
- `Mobilappen laddas via LazySection` (med `renderFreshPage`: direkt
  efter `render` finns ingen h2 `Mobilappen`; `findByRole` hittar den);
- `reservytan för Mobilappen har min-h-[45rem]` (med `renderFreshPage`,
  direkt efter `render`:
  `document.getElementById('mobilappen')?.firstElementChild` har klassen);
- `Mobilappen ligger efter För styrelsen i main` (`compareDocumentPosition`
  mellan regionerna `För styrelsen` och `Mobilappen`, båda hittade med
  `findByRole` inom `main`).
- "Efter laddningen" (`afterLoading`) omfattar från 1.16 också h2
  `Mobilappen`. Inga andra test i filen ändras.

### 7.6 Prisplan (1.17) - `id="prisplan"`

**Ersatt av A19 (1.18b, D115).** Prisplanen togs bort i 1.18b, med
innehållet från F6, märket "Exempel" (A10, D27) och testen. Allt i 7.6
nedan gäller bara fram till 1.18b och står kvar som historik för 1.17:s
bevis, utom "Väntan på det som sätts i en effekt" (D112) och "Testmiljöns
tidsgränser" (D111), som gäller hela sviten och står kvar. Kravet att
sidan inte har några riktiga betalningar gäller fortfarande (A19, 7.11).

- h2: `Prisplan` följd av `Badge variant="accent"` `Exempel`.
- Text: `Exempel på prissättning för en fiktiv produkt. Det går inte att köpa eller betala något.`
- Ett `Card as="li"` per nivå i tabellen nedan, i en `<ul>`, i tabellens ordning. Varje kort: h3 med
  `name`, priset i ett `<p>`, och `features` som `<ul>`. Innehållet är F6,
  ordagrant (mellanslagen är vanliga U+0020):

| `name` (h3) | `price` | `features` |
|-------------|---------|------------|
| `Bas` | `490 kr/mån` | `Upp till 30 lägenheter` / `Alla lokaler` |
| `Förening` | `990 kr/mån` | `Upp till 150 lägenheter` / `BankID` / `Mobilapp med notiser` |
| `Fastighetsägare` | `Pris på förfrågan` | `Flera föreningar` / `Gemensam administration` |

- Ingen `<form>`, ingen `<input>`, inga knappar eller länkar som påstår köp.
  Nivåerna har ingen knapp och ingen länk (A17, D93: `Testa demon` och
  `/demo` finns inte, och `Logga in` står i heron och sidhuvudet).
- `Pris på förfrågan` är ingen länk och ingen knapp.
- Tester: exempeltexten och Badge; varje namn, pris och punkt i tabellen som
  litteral och i tabellens ordning; frånvaro av `form`/`input`; att
  sektionen har ingen länk och ingen knapp (`queryAllByRole('link')` och
  `queryAllByRole('button')` är tomma). Se "Testerna i 1.17" nedan (D110).

Från D110 är filerna nedan facit för 1.17, ordagrant utom radbrytningar
och indrag. Gemensamt som i 7.1–7.5: klasserna ordagrant, klasslistor
som mängder (`split(' ').sort()`) mot literaler i testfilen, och
testnamnen innehåller fallsträngarna i "Mutationerna i 1.17" (5.1).
Sektionen har bara texterna ovan: inga knappar, länkar, formulär,
"Mest populär"-märken, rabatter eller andra etiketter.

**Det som finns och det som läggs till (LARDOMAR 2026-11-29).** `Card`
och `Badge` exporteras från `web/src/components/ui/index.ts`, `Card` har
`as` med `'li'`, standardvärdena `variant = 'default'` och
`padding = 'md'`, och `Badge` har varianten `accent`; `content.ts` har
`'prisplan'` i `SectionId` och `MOBILE_APP`. `PricingTier`,
`PricingContent`, `PRICING`, `Pricing.tsx` och `min-h-[35rem]` finns
inte i 15cfc5b och läggs till i 1.17 enligt blocken nedan. Sökningarna
och talen står i 5.1, "Bara i 1.17" (`finns`). Byggaren som hittar
något annat som specen säger finns men som saknas, lämnar det till
arkitekten och lägger inte till det själv.

**`content.ts`** får, efter `MOBILE_APP`, ordagrant enligt 3.1 (utan
kommentarerna):

```ts
export interface PricingTier {
  name: 'Bas' | 'Förening' | 'Fastighetsägare';
  price: string;
  features: readonly string[];
}

export interface PricingContent {
  title: string;
  badge: string;
  intro: string;
  tiers: readonly PricingTier[];
}

export const PRICING: PricingContent = {
  title: 'Prisplan',
  badge: 'Exempel',
  intro:
    'Exempel på prissättning för en fiktiv produkt. Det går inte att köpa eller betala något.',
  tiers: [
    {
      name: 'Bas',
      price: '490 kr/mån',
      features: ['Upp till 30 lägenheter', 'Alla lokaler'],
    },
    {
      name: 'Förening',
      price: '990 kr/mån',
      features: ['Upp till 150 lägenheter', 'BankID', 'Mobilapp med notiser'],
    },
    {
      name: 'Fastighetsägare',
      price: 'Pris på förfrågan',
      features: ['Flera föreningar', 'Gemensam administration'],
    },
  ],
};
```

Alla mellanslag i texterna är U+0020; inga osynliga tecken.

**`web/src/features/landing/sections/Pricing.tsx`** (ny):

```tsx
import type { JSX } from 'react';
import { Badge, Card } from '../../../components/ui';
import { PRICING } from '../content';

const PRICING_SECTION = 'mx-auto max-w-content px-4 py-16 md:px-8 md:py-24';
const PRICING_HEADER = 'flex flex-wrap items-center gap-3';
const PRICING_TITLE = 'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const PRICING_INTRO = 'mt-4 text-lg text-neutral-600';
const PRICING_LIST = 'mt-10 grid gap-8 md:grid-cols-3';
const PRICING_CARD = 'flex flex-col gap-4';
const PRICING_NAME = 'font-heading text-xl font-semibold text-primary-900';
const PRICING_PRICE = 'text-2xl font-semibold text-primary-900';
const PRICING_FEATURES = 'list-disc space-y-2 pl-5 text-neutral-600';

export function Pricing(): JSX.Element {
  return (
    <section aria-labelledby="prisplan-rubrik" className={PRICING_SECTION}>
      <div className={PRICING_HEADER}>
        <h2 id="prisplan-rubrik" className={PRICING_TITLE}>
          {PRICING.title}
        </h2>
        <Badge variant="accent">{PRICING.badge}</Badge>
      </div>
      <p className={PRICING_INTRO}>{PRICING.intro}</p>
      <ul className={PRICING_LIST}>
        {PRICING.tiers.map((tier) => (
          <Card key={tier.name} as="li" className={PRICING_CARD}>
            <h3 className={PRICING_NAME}>{tier.name}</h3>
            <p className={PRICING_PRICE}>{tier.price}</p>
            <ul className={PRICING_FEATURES}>
              {tier.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </Card>
        ))}
      </ul>
    </section>
  );
}
```

- `Card` med standardvärdena (`variant="default"`, `padding="md"`), så
  kortet får `rounded-lg border border-neutral-300 bg-white p-5` och
  sedan `PRICING_CARD` (`className` sist, 6.3).
- `Badge` står efter h2, inte i den, så att rubrikens och sektionens
  namn är `Prisplan`. Märket har **inte** `aria-hidden`: "Exempel" är
  beskedet att prisplanen inte är en riktig produkt (A10, D27), och det
  ska nå också den som hoppar mellan rubriker. Bortvalt: `aria-hidden`
  som i `IllustrationFigure` (där sa `aria-label` och bildtexten samma
  sak; här är märket det första beskedet efter rubriken).
- Punkterna har `list-disc` och `space-y-2`, inte `flex`, så att
  listmarkörerna står kvar.
- Ingen `role` utöver det som elementen ger, ingen `<img>`, ingen `<a>`,
  ingen `<button>`, ingen `<form>` och ingen `<input>`.
- Kontrast (4.2): rubriken T1, `Badge` `accent` T10, exempeltexten T3
  (`neutral-600` på `neutral-50`), namn och pris T2 (`primary-900` på
  `white`), punkterna och deras markörer T4 (`neutral-600` på `white`).
  Kortets kant `border-neutral-300` bär ingen text och är dekorativ, som
  på `Card` i övrigt. Inget nytt kontrastpar behövs.
- Regel 3 pekar ut `text-primary-900` i `PRICING_TITLE`, `PRICING_NAME`
  och `PRICING_PRICE` och `text-neutral-600` i `PRICING_INTRO` och
  `PRICING_FEATURES` (D110); övriga konstanter får sin första klass
  borttagen.
- Spärren i 7.11 (1.21) skannar filen: inga ord ur mönstren (`köp nu`,
  `betala nu`, `kassan`, `\d+ av 5` och så vidare) och ingen `<form`.
  "Det går inte att köpa eller betala något." ger ingen träff på
  `payment-flow` (`betala\s*nu`, `k[öo]p\s*nu`).

**`LandingPage.tsx`** efter 1.17 (D110): som efter 1.16, med två
tillägg och inget annat ändrat. Efter konstanten `MobileApp`:

```tsx
const Pricing = lazy(() =>
  import('./sections/Pricing').then((module) => ({ default: module.Pricing })),
);
```

och i `<main>`, direkt efter `<LazySection id="mobilappen" … />`:

```tsx
<LazySection id="prisplan" component={Pricing} minHeightClass="min-h-[35rem]" />
```

`min-h-[35rem]` är en uppskattning som justeras i 1.22 och skiljer sig
från `40rem`, `60rem`, `50rem` och `45rem`, så att Q33 har en enda
träff. `SCROLL_WAIT_MS`, `scrollToHashWhenLoaded` och allt annat i
filen är oförändrat.

**Filer som 1.17 inte ändrar:** `App.tsx`, `components/*` (också
`ui/Card.tsx`, `ui/Badge.tsx` och `ui/index.ts`), `features/errors/*`,
`LazySection.tsx`, `IllustrationFigure.tsx`, `Hero.tsx`,
`HowItWorks.tsx`, `Premises.tsx`, `ForBoard.tsx`, `MobileApp.tsx`,
`heroMedia.ts`, `index.html`, `scripts/`, `styles/`, `public/` och
`media-src/`. Kontrolleras med loggen `oforandrade` i 5.1, "Bara i
1.17". Testfilerna för de filerna ändras inte heller, utom
`App.test.tsx`, där en kontroll av `document.title` görs i `waitFor`
(D112); `App.tsx` själv är oförändrad. De testfiler som ändras är
`App.test.tsx`, `content.test.ts` och `LandingPage.test.tsx`, och
`Pricing.test.tsx` och `src/test/setup.test.ts` är nya. Från D111 ändras
också `src/test/setup.ts` och `vite.config.ts` ("Testmiljöns
tidsgränser"); ingen av dem står i listan ovan eller i `oforandrade`,
så listan och loggen är oförändrade.

**Testerna i 1.17 (D110), namnen ordagrant**

`content.test.ts` (utökas; `PRICING` läggs till i importen): `PRICING har
texterna i 7.6` (`toEqual` mot hela objektet som literal, med texterna
ur tabellen ovan).

`Pricing.test.tsx` (ny; renderar `<Pricing />` utan router). Hjälpare i
filen, som i `MobileApp.test.tsx`: `classSet(element)` (kastar
`'Inget element.'` för `null`) och `sorted(list)`, och dessutom

```ts
function region(): HTMLElement {
  return screen.getByRole('region', { name: 'Prisplan' });
}

function tierList(): Element {
  const list = region().querySelector('ul');
  if (list === null) throw new Error('Ingen lista.');
  return list;
}

function cards(): Element[] {
  return Array.from(tierList().children);
}
```

Testen:
- `rubriken är h2 Prisplan` (`getByRole('heading', { level: 2, name: 'Prisplan' })`
  finns);
- `sektionen heter som rubriken` (`region()` finns);
- `Badge Exempel står efter rubriken` (h2:s `textContent` är `Prisplan`;
  dess `nextElementSibling` har `tagName` `SPAN` och `textContent`
  `Exempel`);
- `visar exempeltexten` (`getByText` med
  `Exempel på prissättning för en fiktiv produkt. Det går inte att köpa eller betala något.`
  som literal);
- `nivåerna är kort i en lista` (`tierList().tagName` är `UL`, och
  `cards().map((card) => [card.tagName, card.children.length])` är
  `[['LI', 3], ['LI', 3], ['LI', 3]]`);
- `namnen är h3 i tabellens ordning`
  (`cards().map((card) => [card.children[0]?.tagName, card.children[0]?.textContent])`
  är `[['H3', 'Bas'], ['H3', 'Förening'], ['H3', 'Fastighetsägare']]`);
- `priserna i tabellens ordning`
  (`cards().map((card) => [card.children[1]?.tagName, card.children[1]?.textContent])`
  är `[['P', '490 kr/mån'], ['P', '990 kr/mån'], ['P', 'Pris på förfrågan']]`);
- `punkterna i tabellens ordning`
  (`cards().map((card) => [card.children[2]?.tagName, Array.from(card.children[2]?.children ?? [], (item) => item.textContent)])`
  är
  `[['UL', ['Upp till 30 lägenheter', 'Alla lokaler']], ['UL', ['Upp till 150 lägenheter', 'BankID', 'Mobilapp med notiser']], ['UL', ['Flera föreningar', 'Gemensam administration']]]`);
- `sektionen har ingen länk och ingen knapp`
  (`within(region()).queryAllByRole('link')` och
  `within(region()).queryAllByRole('button')` har längden 0);
- `ingen form och ingen input i sektionen`
  (`region().querySelectorAll('form')` och
  `region().querySelectorAll('input')` har längden 0);
- klasserna, med mängderna som literaler och varje gång för alla element
  av slaget:
  - `sektionen har sina klasser` (`region()`:
    `['mx-auto', 'max-w-content', 'px-4', 'py-16', 'md:px-8', 'md:py-24']`);
  - `rubrikraden har sina klasser` (h2:s `parentElement`:
    `['flex', 'flex-wrap', 'items-center', 'gap-3']`);
  - `rubriken har sina klasser` (h2:
    `['font-heading', 'text-3xl', 'font-semibold', 'text-primary-900', 'md:text-4xl']`);
  - `Badge har sina klasser` (h2:s `nextElementSibling`:
    `['inline-block', 'rounded-sm', 'px-2', 'py-0.5', 'text-sm', 'font-medium', 'bg-accent-100', 'text-accent-700']`);
  - `exempeltexten har sina klasser` (`['mt-4', 'text-lg', 'text-neutral-600']`);
  - `listan har sina klasser` (`tierList()`:
    `['mt-10', 'grid', 'gap-8', 'md:grid-cols-3']`);
  - `korten har sina klasser` (`cards()` har längden 3, och varje kort:
    `['rounded-lg', 'border', 'border-neutral-300', 'bg-white', 'p-5', 'flex', 'flex-col', 'gap-4']`);
  - `namnen har sina klasser` (varje `card.children[0]`:
    `['font-heading', 'text-xl', 'font-semibold', 'text-primary-900']`);
  - `priserna har sina klasser` (varje `card.children[1]`:
    `['text-2xl', 'font-semibold', 'text-primary-900']`);
  - `punktlistorna har sina klasser` (varje `card.children[2]`:
    `['list-disc', 'space-y-2', 'pl-5', 'text-neutral-600']`).

  Varje literal jämförs efter `sorted(...)`, som i `MobileApp.test.tsx`.

`LandingPage.test.tsx` (ändras uttryckligen, D110):
- Tre nya test direkt efter `Mobilappen ligger efter För styrelsen i main`,
  byggda som testen för Mobilappen:
  - `Prisplan laddas via LazySection` (med `renderFreshPage`: direkt
    efter `render` finns ingen h2 `Prisplan`; `findByRole` hittar den);
  - `reservytan för Prisplan har min-h-[35rem]` (med `renderFreshPage`,
    direkt efter `render`:
    `document.getElementById('prisplan')?.firstElementChild` har klassen,
    och sedan hittar `findByRole` h2 `Prisplan`);
  - `Prisplan ligger efter Mobilappen i main` (`compareDocumentPosition`
    mellan regionerna `Mobilappen` och `Prisplan`, båda hittade med
    `findByRole` inom `main`).
- `afterLoading` får raden
  `await screen.findByRole('heading', { level: 2, name: 'Prisplan' });`
  sist, och kommentaren ovanför blir, ordagrant:
  `// "Efter laddningen": h2 Så fungerar det, h2 Lokalerna, h2 För styrelsen,`
  `// h2 Mobilappen och h2 Prisplan har hittats (från 1.15, D107; Mobilappen`
  `// från 1.16, D108; Prisplan från 1.17, D110).`
- Testet `ger upp efter 10 s om en sektion aldrig laddar` byts mot
  blocket nedan (D110, D111). Namnet, stegen med falska timers och alla
  förväntningar är oförändrade; det som ändras är att `Premises` laddas
  **före** grinden i stället för efter den. Väntan efter grinden och
  testet har gränserna från testmiljön (`ASYNC_UTIL_TIMEOUT_MS` och
  `TEST_TIMEOUT_MS`, "Testmiljöns tidsgränser" nedan, D111), inga egna.
  (Första versionen i f0bb40f hade egna konstanter,
  `LATE_LOAD_TIMEOUT_MS` och `GIVE_UP_TEST_TIMEOUT_MS`; de tas bort i
  D111, så att varje gräns har ett enda facit.)

```tsx
  // Premises laddas före grinden, så att inget efter release() väntar på att
  // en modul ska laddas (1.17, D110). Gränserna står i testmiljön (D111).
  it('ger upp efter 10 s om en sektion aldrig laddar', async () => {
      window.history.pushState({}, '', '/#lokalerna');
      let release!: () => void;
      const gate = new Promise<void>((r) => {
        release = r;
      });
      vi.resetModules();
      const premises = await vi.importActual<
        typeof import('./sections/Premises')
      >('./sections/Premises');
      vi.doMock('./sections/Premises', async () => {
        await gate;
        return premises;
      });
      try {
        const { LandingPage: Fresh } = await import('./LandingPage');
        const removeEventListener = vi.spyOn(window, 'removeEventListener');
        const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        render(
          <MemoryRouter initialEntries={['/']}>
            <Fresh />
          </MemoryRouter>,
        );
        act(() => {
          vi.advanceTimersByTime(9_999);
        });
        expect(removeEventListener).not.toHaveBeenCalledWith(
          'wheel',
          expect.any(Function),
        );
        act(() => {
          vi.advanceTimersByTime(1);
        });
        for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
          expect(removeEventListener).toHaveBeenCalledWith(
            type,
            expect.any(Function),
          );
        }
        expect(disconnect).toHaveBeenCalled();
        vi.useRealTimers();
        release();
        await screen.findByRole('heading', { level: 2, name: 'Lokalerna' });
        await pause();
        expect(scrollIntoView).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
        vi.doUnmock('./sections/Premises');
      }
  });
```

  (Kroppen mellan `window.history.pushState` och `finally` är i övrigt
  densamma som i f0bb40f; bara indraget ändras när `it` får två
  argument.)
- Två kontroller av `aria-busy` görs i `waitFor` (D112, nästa punkt).
  Inga andra test i filen ändras.

**Väntan på det som sätts i en effekt (D112).** I
`instabil-20261129T144545.log` (HEAD f509cfb) föll körning 1 på
`Så fungerar det som inte laddar ger felrutan och resten av sidan står kvar`:
`expect(element).not.toHaveAttribute("aria-busy")`. Körning 2–10 hade
`FAILED 0`. Regeln från D112, för alla test: efter `await find*(…)` eller
`await waitFor(…)` görs en kontroll av något som React sätter i en
`useEffect` (attribut som `aria-busy` från `MarkLoaded`, `document.title`
från `useDocumentTitle`, anrop som görs i en effekt) bara inuti
`await waitFor(() => …)`, aldrig synkront. En kontroll av att något
**inte** har hänt (`not.toHaveBeenCalled`) behöver det inte; den står
efter `pause()` där testet kräver det. Sökningen
`await .*find|document\.title|waitFor` i `web/src/**/*.test.*`
(2026-11-29, HEAD f509cfb) gav `find*` och `waitFor` bara i
`App.test.tsx` och `LandingPage.test.tsx`; `LazySection.test.tsx`
väntar med `act(async () => vi.advanceTimersByTimeAsync(…))`, som kör
effekterna innan `act` returnerar, och övriga titeltest renderar synkront
i `act`. Träffarna som bryter mot regeln, och bara de, skrivs om
ordagrant:

| Fil | Före (ankare, en träff var) | Efter |
|-----|-----------------------------|-------|
| `LandingPage.test.tsx` | `expect(wrapperOf('lokalerna')).not.toHaveAttribute('aria-busy');` | `await waitFor(() => expect(wrapperOf('lokalerna')).not.toHaveAttribute('aria-busy'));` |
| `LandingPage.test.tsx` | `expect(wrapperOf('sa-fungerar-det')).not.toHaveAttribute('aria-busy');` | `await waitFor(() => expect(wrapperOf('sa-fungerar-det')).not.toHaveAttribute('aria-busy'));` |
| `App.test.tsx` | `expect(document.title).toBe('Sidan kunde inte laddas \| Grannbo');` | `await waitFor(() => expect(document.title).toBe('Sidan kunde inte laddas \| Grannbo'));` |
| `App.test.tsx` | `import { render, screen } from '@testing-library/react';` | `import { render, screen, waitFor } from '@testing-library/react';` |

(Radbrytningarna blir de som Prettier ger. `\|` i tabellen är tabellens
escape för `|`; koden har ett `|`, som i `Sidan kunde inte laddas | Grannbo`.) Testnamnen ändras inte. `LandingPage.test.tsx`
importerar redan `waitFor`.

Varför det kan bli rött: `find*` löser sig i `waitFor`:s
`MutationObserver` när felrutan har ritats in, alltså efter commiten men
före Reacts passiva effekter, som körs i en egen makrouppgift.
`asyncWrapper` i `@testing-library/react` väntar efteråt med
`setTimeout(…, 0)` ("Drain microtask queue",
`node_modules/@testing-library/react/dist/@testing-library/react.esm.js`).
Om den timern kommer före Reacts uppgift beror på händelseloopen, och
under last kan den göra det. Då har `MarkLoaded` ännu inte satt
`loaded`, och `aria-busy` står kvar några millisekunder. Det är en
förklaring ur koden, inte uppmätt.

**Testmiljöns tidsgränser (D111).** I `instabil` mot f0bb40f föll, i
körning 6 och 9 av tio under last, sex respektive två andra test än
målet, alla med `Unable to find role="heading"` efter 1,2–2,3 s, och
`rullar först när de lata sektionerna har laddat` efter 5 186 ms
(`instabil-20261129T141135.log`, `instabil/20261129T131136-6.json` och
`-9.json`). Gränserna höjs därför för hela sviten, på ett ställe var:

`web/src/test/setup.ts` (ändras; ordagrant):

```ts
import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest körs utan globals (vite.config.ts), så Testing Library registrerar
// ingen städning själv. Den görs här, en gång för alla testfiler.
afterEach(cleanup);

// Gränsen för find* och waitFor (1.17, D111). Lata moduler laddas i verklig
// tid och tog under last mer än standardgränsen 1000 ms.
const ASYNC_UTIL_TIMEOUT_MS = 5_000;
configure({ asyncUtilTimeout: ASYNC_UTIL_TIMEOUT_MS });
```

`web/vite.config.ts` (ändras; ordagrant):

```ts
/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Gränsen per test (1.17, D111). Ett test med flera väntor på lata moduler
// tog under last över Vitests standard 5000 ms.
const TEST_TIMEOUT_MS = 20_000;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.ts'],
    testTimeout: TEST_TIMEOUT_MS,
  },
});
```

`web/src/test/setup.test.ts` (ny; ordagrant, värdena som literaler):

```ts
import { getConfig } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('setup', () => {
  it('find och waitFor väntar högst 5000 ms', () => {
    expect(getConfig().asyncUtilTimeout).toBe(5000);
  });

  it('ett test får högst 20000 ms', ({ task }) => {
    expect(task.timeout).toBe(20000);
  });
});
```

- `configure` och `getConfig` exporteras av `@testing-library/react`
  16.3.3 (`export { act, cleanup, configure, fireEvent, getConfig, render, renderHook };`
  i `node_modules/@testing-library/react/dist/@testing-library/react.esm.js`),
  och `configure` skickar `asyncUtilTimeout` vidare till
  `@testing-library/dom`. `task.timeout` är `Test.timeout` i Vitest 5.1.1
  ("The test timeout in milliseconds", `config.d.BpJq6tRA.d.ts`), och
  runnern sätter den till `options.timeout ?? runner.config.testTimeout`
  (`node_modules/vitest/dist/chunks/run.zBhXlcZQ.js`). Läst 2026-11-29.
- Inget test i sviten anger egna gränser med `timeout:` eller väntar på
  att `find*` ska ge upp (`rejects`): sökningen
  `rejects|asyncUtilTimeout|testTimeout|timeout:` i `web/src` gav
  2026-11-29 bara de två raderna med konstanterna från D110 i
  `LandingPage.test.tsx`, som tas bort ovan.
- Ett `find*` eller `waitFor` som aldrig lyckas ger nu fel efter 5 s i
  stället för 1 s. Det gäller felande test, inte gröna. Se D111 för
  kostnaden i mutationerna.

### 7.7 Vanliga frågor (1.18) - `id="vanliga-fragor"`

- h2: `Vanliga frågor`; `Accordion headingLevel={3}`, alla stängda från början.

| id | Fråga | Svar |
|----|-------|------|
| `vad-ar-grannbo` | `Vad är Grannbo?` | `Grannbo är ett bokningssystem där boende i en bostadsrättsförening bokar gemensamma lokaler: tvättstuga, bastu och festlokal. Det är ett portfolioprojekt, och demoföreningen Brf Solgläntan är fiktiv.` |
| `logga-in` | `Hur loggar jag in?` | `Med BankID. Inloggningen öppnar i en senare version av Grannbo, och då kan den som vill prova utan BankID logga in som boende eller som styrelse i demoföreningen.` |
| `nasta-vecka` | `När kan jag boka nästa veckas pass i tvättstugan och bastun?` | `Tvättstuga och bastu bokas en vecka i taget, måndag till söndag. Bokningen för nästa vecka öppnar på söndagen innan veckan börjar, i demoföreningen söndag kl. 00:00. Styrelsen kan ändra veckodag och klockslag.` |
| `samma-pass` | `Kan två boende boka samma pass?` | `Nej. Ett pass kan bara bokas en gång. Försöker två boka samma pass samtidigt lyckas bara den ena bokningen.` |
| `per-lagenhet` | `Gäller kvoterna per person?` | `Nej, kvoter och regler gäller per lägenhet. I demoföreningen får varje lägenhet till exempel boka högst 2 tvättpass per vecka.` |
| `festlokalen` | `Hur bokar jag festlokalen?` | `Festlokalen bokas högst 3 månader och minst 7 dagar i förväg, och styrelsen behöver godkänna bokningen. Avbokning går senast 14 dagar innan.` |
| `andra-regler` | `Kan styrelsen ändra reglerna?` | `Ja. Styrelsen ställer in reglerna per lokal i adminpanelen, till exempel kvoter, bokningsfönster och avbokningstid.` |
| `kostnad` | `Kostar det något?` | `Grannbo är ett portfolioprojekt. Prisplanen på sidan är ett exempel för en fiktiv produkt, och det går inte att betala för något.` |
| `appen` | `Finns det en app?` | `Ja, en mobilapp för boende med bokning, avbokning och push-notiser, till exempel en påminnelse 30 min innan passet.` |

**Från 1.18b (A18, A19, D115):** tabellen ovan är facit för 1.18. I 1.18b
tas raden `appen` bort (A18: ingen app), och svaret på `kostnad`, som
hänvisar till prisplanen, får ny text (A19; användaren valde 2026-11-30
svar (a), F13). Facit efter 1.18b, med frågorna och
svaren ordagrant, står i 7.12. Allt annat i 7.7 (rubriken, `Faq.tsx`,
`logga-in`, klasserna och Accordion i Chrome) gäller oförändrat; antalet
frågor blir åtta.

Varje svar bygger på specen (avsnitt 2, 3, 4, 5, 6). Tester: varje fråga och
svar som litteral. Svaret på `logga-in` (F10 besvarad med (a), 2026-11-24,
D93) är ren text utan länk och utan knapp, eftersom landningssidan inte
länkar till någon demo (A17).
Inloggningen finns inte i Fas 1, så svaret säger att den öppnar senare och
vad den då erbjuder; det är sant både nu och när 1.18 byggs. När
inloggningen byggs i Fas 3 skrivs svaret om till nutid (BankID, och
"Logga in som boende" eller "Logga in som styrelse" för den som vill prova)
och testet ändras i samma uppgift.

Svaret på `logga-in`, ordagrant (D114; samma text som i tabellen, F10 (a)
och A17): `Med BankID. Inloggningen öppnar i en senare version av Grannbo, och då kan den som vill prova utan BankID logga in som boende eller som styrelse i demoföreningen.`
Det står i ett `<p>` i panelen, utan `<a>`, utan `<button>` och utan
något annat element. Ordet "demo" står bara i "demoföreningen" och leder
ingenstans.

Från D114 är filerna nedan facit för 1.18, ordagrant utom radbrytningar
och indrag. Gemensamt som i 7.1–7.6: klasserna ordagrant, klasslistor
som mängder (`split(' ').sort()`) mot literaler i testfilen, och
testnamnen innehåller fallsträngarna i "Mutationerna i 1.18" (5.1).
Sektionen har bara rubriken och frågorna och svaren i tabellen: ingen
ingress, inga länkar, inga andra knappar än frågornas, inga formulär och
inga märken.

**Det som finns och det som läggs till (LARDOMAR 2026-11-29).**
`Accordion` och typerna `AccordionItem` och `AccordionProps` exporteras
från `web/src/components/ui/index.ts`; `Accordion` har parameterlistan
`{ items, headingLevel }`, `AccordionItem` fälten `id: string`,
`title: string` och `content: React.ReactNode`, `AccordionProps` fälten
`items: readonly AccordionItem[]` och `headingLevel: 2 | 3 | 4`, och
knappen har `aria-expanded={open}` och `aria-controls={panelId}` och
panelen `hidden={!open}` och `ACCORDION_PANEL = 'pb-5'` (6.8, 1.11).
`content.ts` har `'vanliga-fragor'` i `SectionId` och `PRICING`;
`LazySection` tar `minHeightClass: string`; `LandingPage.tsx` har den
lata `Pricing` och `id="prisplan"`; testmiljön har
`ASYNC_UTIL_TIMEOUT_MS = 5_000` och `TEST_TIMEOUT_MS = 20_000` (7.6,
D111). `FaqItem`, `FaqContent`, `FAQ`, `Faq.tsx`, `Faq.test.tsx`,
`vanliga-fragor` i `LandingPage.tsx` och `min-h-[55rem]` finns inte i
9dd51e5 och läggs till i 1.18 enligt blocken nedan. Sökningarna och
talen står i 5.1, "Bara i 1.18" (`finns`). Byggaren som hittar något
annat som specen säger finns men som saknas, lämnar det till arkitekten
och lägger inte till det själv.

**`content.ts`** får, efter `PRICING`, ordagrant enligt 3.1 (utan
kommentarerna):

```ts
export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqContent {
  title: string;
  items: readonly FaqItem[];
}

export const FAQ: FaqContent = {
  title: 'Vanliga frågor',
  items: [
    {
      id: 'vad-ar-grannbo',
      question: 'Vad är Grannbo?',
      answer:
        'Grannbo är ett bokningssystem där boende i en bostadsrättsförening bokar gemensamma lokaler: tvättstuga, bastu och festlokal. Det är ett portfolioprojekt, och demoföreningen Brf Solgläntan är fiktiv.',
    },
    {
      id: 'logga-in',
      question: 'Hur loggar jag in?',
      answer:
        'Med BankID. Inloggningen öppnar i en senare version av Grannbo, och då kan den som vill prova utan BankID logga in som boende eller som styrelse i demoföreningen.',
    },
    {
      id: 'nasta-vecka',
      question: 'När kan jag boka nästa veckas pass i tvättstugan och bastun?',
      answer:
        'Tvättstuga och bastu bokas en vecka i taget, måndag till söndag. Bokningen för nästa vecka öppnar på söndagen innan veckan börjar, i demoföreningen söndag kl. 00:00. Styrelsen kan ändra veckodag och klockslag.',
    },
    {
      id: 'samma-pass',
      question: 'Kan två boende boka samma pass?',
      answer:
        'Nej. Ett pass kan bara bokas en gång. Försöker två boka samma pass samtidigt lyckas bara den ena bokningen.',
    },
    {
      id: 'per-lagenhet',
      question: 'Gäller kvoterna per person?',
      answer:
        'Nej, kvoter och regler gäller per lägenhet. I demoföreningen får varje lägenhet till exempel boka högst 2 tvättpass per vecka.',
    },
    {
      id: 'festlokalen',
      question: 'Hur bokar jag festlokalen?',
      answer:
        'Festlokalen bokas högst 3 månader och minst 7 dagar i förväg, och styrelsen behöver godkänna bokningen. Avbokning går senast 14 dagar innan.',
    },
    {
      id: 'andra-regler',
      question: 'Kan styrelsen ändra reglerna?',
      answer:
        'Ja. Styrelsen ställer in reglerna per lokal i adminpanelen, till exempel kvoter, bokningsfönster och avbokningstid.',
    },
    {
      id: 'kostnad',
      question: 'Kostar det något?',
      answer:
        'Grannbo är ett portfolioprojekt. Prisplanen på sidan är ett exempel för en fiktiv produkt, och det går inte att betala för något.',
    },
    {
      id: 'appen',
      question: 'Finns det en app?',
      answer:
        'Ja, en mobilapp för boende med bokning, avbokning och push-notiser, till exempel en påminnelse 30 min innan passet.',
    },
  ],
};
```

Texterna är tabellens ovan, tecken för tecken. Alla mellanslag är
U+0020, bindestrecket i `push-notiser` är U+002D, och kolonet i
`00:00` är U+003A; inga osynliga tecken. `FaqContent` är ny i 3.1
(D114), av samma skäl som `PricingContent` (D110): sektionens texter i
ett objekt.

**`web/src/features/landing/sections/Faq.tsx`** (ny):

```tsx
import type { JSX } from 'react';
import { Accordion } from '../../../components/ui';
import { FAQ } from '../content';

const FAQ_SECTION = 'mx-auto max-w-content px-4 py-16 md:px-8 md:py-24';
const FAQ_HEADING =
  'font-heading text-3xl font-semibold text-primary-900 md:text-4xl';
const FAQ_ITEMS = 'mt-10';
const FAQ_ANSWER = 'text-neutral-600';

export function Faq(): JSX.Element {
  const items = FAQ.items.map((item) => ({
    id: item.id,
    title: item.question,
    content: <p className={FAQ_ANSWER}>{item.answer}</p>,
  }));
  return (
    <section aria-labelledby="vanliga-fragor-rubrik" className={FAQ_SECTION}>
      <h2 id="vanliga-fragor-rubrik" className={FAQ_HEADING}>
        {FAQ.title}
      </h2>
      <div className={FAQ_ITEMS}>
        <Accordion items={items} headingLevel={3} />
      </div>
    </section>
  );
}
```

- `Accordion` används som den är (6.8): alla stängda från början, flera
  kan vara öppna, Tab mellan knapparna, Enter och mellanslag växlar.
  `Accordion` tar ingen `className`, därför står avståndet till rubriken
  på omslaget `FAQ_ITEMS`.
- Panelen innehåller bara svarets `<p>`; frågan är knappens text i h3.
  `item.id` blir bara Reacts nyckel i `Accordion` och hamnar inte i
  DOM:en (6.8, D85). Sidans `id` är `vanliga-fragor` på `LazySection`s
  omslag och `vanliga-fragor-rubrik` på h2; inget annat `id` sätts.
- Ingen `role` utöver det elementen ger, ingen `<img>`, ingen `<a>`,
  ingen `<form>`, ingen `<input>` och inga andra `<button>` än de nio i
  `Accordion`.
- Kontrast (4.2): rubriken T1 (`primary-900` på `neutral-50`),
  frågeknapparna T1 och deras fokusring N3 (6.8), svaren T3
  (`neutral-600` på `neutral-50`). Pilen ärver `primary-900` och är
  dekorativ (`aria-hidden`), och avdelarna `neutral-300` bär ingen text
  (4.1). Sektionen har ingen egen bakgrund och står på sidans
  `neutral-50`. Inget nytt kontrastpar behövs.
- Regel 3 pekar ut `text-primary-900` i `FAQ_HEADING` och
  `text-neutral-600` i `FAQ_ANSWER` (D114); `FAQ_SECTION` får sin första
  klass borttagen, och `FAQ_ITEMS`, som bara har en klass, blir tom.
- Spärren i 7.11 (1.21) skannar filen och `content.ts`: inga ord ur
  mönstren och ingen `<form`. Svaren ger ingen träff: "det går inte att
  betala för något" matchar inte `betala\s*nu`, "en app?" och "en
  mobilapp för" inte `app\s*-?\s*store`, och inget svar har `\d+ av 5`
  eller `\d+ av 10`.

**`LandingPage.tsx`** efter 1.18 (D114): som efter 1.17, med två
tillägg och inget annat ändrat. Efter konstanten `Pricing`:

```tsx
const Faq = lazy(() =>
  import('./sections/Faq').then((module) => ({ default: module.Faq })),
);
```

och i `<main>`, direkt efter `<LazySection id="prisplan" … />`:

```tsx
<LazySection id="vanliga-fragor" component={Faq} minHeightClass="min-h-[55rem]" />
```

`min-h-[55rem]` (880 px) är en uppskattning av den stängda listan (h2,
nio knappar med `py-5` och en rad `text-xl`, avdelarna och sektionens
`py-24`), justeras i 1.22 och skiljer sig från `40rem`, `60rem`,
`50rem`, `45rem` och `35rem`, så att Y27 har en enda träff.
`SCROLL_WAIT_MS`, `scrollToHashWhenLoaded` och allt annat i filen är
oförändrat.

**Filer som 1.18 inte ändrar:** allt under `web/` utom
`sections/Faq.tsx`, `sections/Faq.test.tsx`, `content.ts`,
`content.test.ts`, `LandingPage.tsx` och `LandingPage.test.tsx`. Det
gäller också `App.tsx`, `App.test.tsx`, `components/*` (också
`ui/Accordion.tsx`, `ui/Accordion.test.tsx` och `ui/index.ts`),
`features/errors/*`, `LazySection.tsx`, `IllustrationFigure.tsx`,
`heroMedia.ts`, de andra sektionerna (`Hero.tsx`, `HowItWorks.tsx`,
`Premises.tsx`, `ForBoard.tsx`, `MobileApp.tsx`, `Pricing.tsx`) med sina
testfiler, `src/test/*` (också `setup.ts` och `setup.test.ts`),
`src/lib/*`, `main.tsx`, `vite.config.ts`, `package.json`,
`package-lock.json`, `index.html`, `scripts/`, `styles/`, `public/`,
`media-src/` och `tests/`. Kontrolleras med loggen `oforandrade` i 5.1,
"Bara i 1.18", som kräver att `git diff --name-only` mot 9dd51e5 ger
exakt de sex filerna. Inget nytt beroende.

**Testerna i 1.18 (D114), namnen ordagrant**

`content.test.ts` (utökas; `FAQ` läggs till i importen, i
bokstavsordning före `FOR_BOARD`): `FAQ har texterna i 7.7` (`toEqual`
mot hela objektet som literal, med `title` och de nio posterna `id`,
`question` och `answer` ur tabellen ovan, i tabellens ordning).

`Faq.test.tsx` (ny; renderar `<Faq />` utan router). Konstanter och
hjälpare i filen, med frågorna och svaren som literaler, tecken för
tecken som i tabellen ovan:

```ts
const QUESTIONS = [
  'Vad är Grannbo?',
  'Hur loggar jag in?',
  'När kan jag boka nästa veckas pass i tvättstugan och bastun?',
  'Kan två boende boka samma pass?',
  'Gäller kvoterna per person?',
  'Hur bokar jag festlokalen?',
  'Kan styrelsen ändra reglerna?',
  'Kostar det något?',
  'Finns det en app?',
];

const ANSWERS = [
  'Grannbo är ett bokningssystem där boende i en bostadsrättsförening bokar gemensamma lokaler: tvättstuga, bastu och festlokal. Det är ett portfolioprojekt, och demoföreningen Brf Solgläntan är fiktiv.',
  'Med BankID. Inloggningen öppnar i en senare version av Grannbo, och då kan den som vill prova utan BankID logga in som boende eller som styrelse i demoföreningen.',
  'Tvättstuga och bastu bokas en vecka i taget, måndag till söndag. Bokningen för nästa vecka öppnar på söndagen innan veckan börjar, i demoföreningen söndag kl. 00:00. Styrelsen kan ändra veckodag och klockslag.',
  'Nej. Ett pass kan bara bokas en gång. Försöker två boka samma pass samtidigt lyckas bara den ena bokningen.',
  'Nej, kvoter och regler gäller per lägenhet. I demoföreningen får varje lägenhet till exempel boka högst 2 tvättpass per vecka.',
  'Festlokalen bokas högst 3 månader och minst 7 dagar i förväg, och styrelsen behöver godkänna bokningen. Avbokning går senast 14 dagar innan.',
  'Ja. Styrelsen ställer in reglerna per lokal i adminpanelen, till exempel kvoter, bokningsfönster och avbokningstid.',
  'Grannbo är ett portfolioprojekt. Prisplanen på sidan är ett exempel för en fiktiv produkt, och det går inte att betala för något.',
  'Ja, en mobilapp för boende med bokning, avbokning och push-notiser, till exempel en påminnelse 30 min innan passet.',
];

function classSet(element: Element | null): string[] {
  if (element === null) throw new Error('Inget element.');
  return (element.getAttribute('class') ?? '').split(' ').sort();
}

function sorted(list: string[]): string[] {
  return [...list].sort();
}

function region(): HTMLElement {
  return screen.getByRole('region', { name: 'Vanliga frågor' });
}

function questionButtons(): HTMLElement[] {
  return within(region()).getAllByRole('button');
}

function panelOf(button: HTMLElement): HTMLElement {
  const panel = document.getElementById(button.getAttribute('aria-controls') ?? '');
  if (panel === null) throw new Error('Ingen panel.');
  return panel;
}
```

Importerna: `render`, `screen` och `within` från
`@testing-library/react`, `userEvent` från `@testing-library/user-event`,
`describe`, `expect` och `it` från `vitest`, och `Faq` från `./Faq`.

Testen:
- `rubriken är h2 Vanliga frågor`
  (`getByRole('heading', { level: 2, name: 'Vanliga frågor' })` finns);
- `sektionen heter som rubriken` (`region()` finns);
- `frågorna är h3 i tabellens ordning`
  (`screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)`
  är `QUESTIONS`);
- `varje fråga är en knapp i sin rubrik`
  (`screen.getAllByRole('heading', { level: 3 }).map((heading) => [heading.children.length, heading.children[0]?.tagName, heading.children[0]?.textContent])`
  är `QUESTIONS.map((question) => [1, 'BUTTON', question])`);
- `alla frågor är stängda från början`
  (`questionButtons().map((button) => button.getAttribute('aria-expanded'))`
  är `['false', 'false', 'false', 'false', 'false', 'false', 'false', 'false', 'false']`,
  och för varje svar i `ANSWERS` är `screen.getByText(answer)`
  `not.toBeVisible()`);
- `svaren i tabellens ordning`
  (`questionButtons().map((button) => { const panel = panelOf(button); return [panel.children.length, panel.children[0]?.tagName, panel.textContent]; })`
  är `ANSWERS.map((answer) => [1, 'P', answer])`);
- `klick på Hur loggar jag in? visar svaret` (`const user = userEvent.setup()`,
  `await user.click(screen.getByRole('button', { name: 'Hur loggar jag in?' }))`;
  sedan är `questionButtons().map((button) => button.getAttribute('aria-expanded'))`
  `['false', 'true', 'false', 'false', 'false', 'false', 'false', 'false', 'false']`,
  och `screen.getByText('Med BankID. Inloggningen öppnar i en senare version av Grannbo, och då kan den som vill prova utan BankID logga in som boende eller som styrelse i demoföreningen.')`
  är `toBeVisible()`);
- `sektionen har inga länkar och bara frågornas knappar`
  (`region().querySelectorAll('a')` har längden 0, och
  `Array.from(region().querySelectorAll('button'), (button) => button.textContent)`
  är `QUESTIONS`; `querySelectorAll` räknar också det som står i stängda
  paneler, vilket `queryAllByRole` inte gör);
- `ingen form och ingen input i sektionen`
  (`region().querySelectorAll('form')` och
  `region().querySelectorAll('input')` har längden 0);
- klasserna, med mängderna som literaler och varje gång för alla element
  av slaget:
  - `sektionen har sina klasser` (`region()`:
    `['mx-auto', 'max-w-content', 'px-4', 'py-16', 'md:px-8', 'md:py-24']`);
  - `rubriken har sina klasser` (h2:
    `['font-heading', 'text-3xl', 'font-semibold', 'text-primary-900', 'md:text-4xl']`);
  - `listan har sina klasser` (h2:s `nextElementSibling`: `['mt-10']`);
  - `svaren har sina klasser` (`questionButtons()` har längden 9, och för
    varje knapp `panelOf(button).children[0] ?? null`:
    `['text-neutral-600']`).

  Varje literal jämförs efter `sorted(...)`, som i `Pricing.test.tsx`.
  `Accordion`s egna klasser (`ACCORDION_BASE`, `ACCORDION_BUTTON`,
  `ACCORDION_PANEL`) prövas i `Accordion.test.tsx` och inte här.

Inget test i filen kontrollerar något som sätts i en effekt efter
`find*` (D112 gäller inte: `Faq` har ingen effekt, och `user.click`
väntar på `act`).

`LandingPage.test.tsx` (ändras uttryckligen, D114):
- Tre nya test direkt efter `Prisplan ligger efter Mobilappen i main`,
  byggda som testen för Prisplan:
  - `Vanliga frågor laddas via LazySection` (med `renderFreshPage`:
    direkt efter `render` finns ingen h2 `Vanliga frågor`; `findByRole`
    hittar den);
  - `reservytan för Vanliga frågor har min-h-[55rem]` (med
    `renderFreshPage`, direkt efter `render`:
    `document.getElementById('vanliga-fragor')?.firstElementChild` har
    klassen, och sedan hittar `findByRole` h2 `Vanliga frågor`);
  - `Vanliga frågor ligger efter Prisplan i main` (`compareDocumentPosition`
    mellan regionerna `Prisplan` och `Vanliga frågor`, båda hittade med
    `findByRole` inom `main`).
- `afterLoading` får raden
  `await screen.findByRole('heading', { level: 2, name: 'Vanliga frågor' });`
  sist, och kommentaren ovanför blir, ordagrant:
  `// "Efter laddningen": h2 Så fungerar det, h2 Lokalerna, h2 För styrelsen,`
  `// h2 Mobilappen, h2 Prisplan och h2 Vanliga frågor har hittats (från 1.15,`
  `// D107; Mobilappen från 1.16, D108; Prisplan från 1.17, D110; Vanliga`
  `// frågor från 1.18, D114).`
  (Raden ovanför, `// Rullningen till ankaret (7.3, "Rullningen till ankaret från 1.14", D102).`,
  är oförändrad.)
- Inga andra test i filen ändras.

**Accordion i Chrome (D114).** `Accordion.test.tsx` (1.11) prövar
`aria-expanded`, Enter, mellanslag och Tab i jsdom med `user-event`.
jsdom räknar inte ut CSS, så `not.toBeVisible()` där bygger på
attributet `hidden`, inte på vad Chrome visar, och `Accordion` har aldrig
stått på en riktig sida före 1.18. Därför prövas sektionen också i
Chrome med `faq.mjs` (5.1, "Bara i 1.18"): att panelerna är dolda och
visas, att knapparna har rätt `aria-expanded`, att Enter, mellanslag och
Tab gör det de ska, och att svaret på `logga-in` saknar länk och knapp.
`Accordion.tsx` ändras inte.

### 7.8 Footer (1.19) - `SiteFooter`, `bg-primary-900`

- `Logo tone="onDark"` (ingen tagline, A15).
- Navigering `<nav aria-label="Sidfot">` med länkarna, i den här ordningen:
  `Så fungerar det` → `/#sa-fungerar-det`, `Lokalerna` → `/#lokalerna`,
  `För styrelsen` → `/#for-styrelsen`, `Vanliga frågor` → `/#vanliga-fragor`,
  `Integritetspolicy` → `/integritet`. (Länkarna `Mobilappen` →
  `/#mobilappen` och `Prisplan` → `/#prisplan` stod här till och med 1.18
  och är ersatta av A18 och A19, D115; footern får ingen länk som lovar en
  app eller en prisplan.)
- Ankarlänkarna är vanliga `<a href="/#<id>">`, inte React Routers `Link`
  (D99, D102): på `/` rullar webbläsaren själv, och från andra sidor
  laddas `/` och `LandingPage` rullar när de lata sektionerna har laddat. En `Link` byter adress med
  `pushState` utan att `LandingPage` monteras om, och då rullar ingen.
- Kontakt: `Kontakt: ` följt av länken `hej@grannbo.se` → `mailto:hej@grannbo.se`.
- Raden, ordagrant (F1 besvarad: inget namn i footern):
  `Grannbo är ett portfolioprojekt. Brf Solgläntan är en fiktiv förening.`
  Inget namn, ingen länk till en person och ingen platshållare som
  `[mitt namn]` får finnas i footern. Specens rad med `[mitt namn]` gäller
  alltså inte; användarens besked går före.
- Tester: varje länk och dess `href`; att varje intern länk (`/...`) pekar på en
  route i 5.6 och varje ankare på ett `SectionId`; raden ordagrant som litteral;
  att footerns text inte innehåller `[` eller orden `mitt namn`
  (skiftlägesokänsligt).

### 7.9 Integritetspolicy och 404

`PrivacyPage` (`/integritet`), h1 `Integritetspolicy`, sedan
`Senast uppdaterad: 2026-11-20` (datumet ändras i samma ändring som texten
under det ändras), och styckena:

1. `Grannbo är ett portfolioprojekt. Den här sidan beskriver vad webbplatsen gör med uppgifter om dig.`
2. `Webbplatsen sätter inga kakor och använder ingen statistik- eller annonstjänst. Typsnitt, bilder och film hämtas från webbplatsen själv och inte från någon annan tjänst.`
3. `Skickar du e-post till hej@grannbo.se använder vi din adress bara för att svara dig.`

Texten granskas om i Fas 6 när värd och serverloggar är kända (det är inte en
uppgift i Fas 1).

`DemoPlaceholderPage` (`/demo`) togs bort i 1.12 andra varvet (A17, D93).

`NotFoundPage` (`*`): `EmptyState headingLevel={1}`, title `Sidan finns inte`,
description `Adressen kan vara felstavad, eller så har sidan flyttats.`,
action `ButtonLink to="/"` variant `primary` `Till startsidan`.

`RouteErrorPage` (`errorElement`, 1.14 andra varvet, D105): samma
`MessagePage`, title `Sidan kunde inte laddas`, description
`Kontrollera anslutningen och ladda om sidan.`, fliktiteln
`Sidan kunde inte laddas | Grannbo` och samma action. Felrutan i en lat
sektion på `/` står i 6.9.

### 7.10 SEO och meta (1.21)

`index.html`: `<html lang="sv">`, `<meta charset="utf-8">`,
`<meta name="viewport" content="width=device-width, initial-scale=1">`,
`<title>Grannbo: boka tvättstuga, bastu och festlokal</title>`,
`<meta name="description" content="Grannbo är ett bokningssystem där boende i en bostadsrättsförening bokar tvättstuga, bastu och festlokal. Ett portfolioprojekt med en fiktiv demoförening.">`,
`<meta name="theme-color" content="#1B2A41">`,
`<link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
Open Graph: `og:type` `website`, `og:locale` `sv_SE`, `og:title` = titeln,
`og:description` = description, `og:url` `https://grannbo.se/`,
`og:image` `https://grannbo.se/media/og-image.jpg`, `og:image:width` `1200`,
`og:image:height` `630`, och `twitter:card` `summary_large_image`.
Domänen kommer från specen (Fas 6) och svarar inte förrän då. Ingen
`canonical` i Fas 1.

`web/public/robots.txt`, hela innehållet, en rad var: `User-agent: *` och `Allow: /`.

Test `seo-meta.test.ts` läser `index.html` och kontrollerar varje rad ovan.

### 7.11 Spärren mot påhittade omdömen, riktiga logotyper och riktiga betalningar (1.21)

```ts
// web/tests/support/contentGuard.ts
export interface GuardViolation { file: string; rule: GuardRuleId; match: string }
export type GuardRuleId = 'testimonial' | 'rating' | 'store-badge' | 'payment-brand'
  | 'payment-flow' | 'brand-logo-file' | 'form-on-public-page';
export function normalizeForScan(text: string): string;
export function findForbiddenContent(file: string, text: string): GuardViolation[];
export function scanPaths(rootDir: string): string[];   // filerna i "Omfång" nedan
```

`normalizeForScan` gör, i ordning: avkodar numeriska HTML-teckenreferenser
(`&#66;`, `&#x42;`) och de namngivna `&nbsp; &amp; &lt; &gt; &quot; &apos; &shy; &aring; &auml; &ouml; &Aring; &Auml; &Ouml; &eacute;`;
avkodar JS-escapes `\uXXXX`, `\u{X...}` och `\xXX`; tar bort U+00AD, U+200B,
U+200C, U+200D och U+FEFF; NFKC-normaliserar; byter varje följd av blanktecken
(inklusive U+00A0) mot ett mellanslag; gör om till gemener.

Mönster per roll (körs mot normaliserad text, skiftlägesokänsligt):

| Regel | Mönster |
|-------|---------|
| `testimonial` | `/omd[öo]me\|recension\|kundcitat\|testimonial\|kundr[öo]st\|s[äa]ger om oss\|review/` |
| `rating` | `/stj[äa]rn\|betyg\|[★☆⭐]\|\b\d+([.,]\d+)?\s*(av\|\/\|of)\s*(5\|10)\b\|rating/` |
| `store-badge` | `/app\s*-?\s*store\|google\s*-?\s*play\|play\s*butik/` |
| `payment-brand` | `/\bvisa\s*(kort\|card\|electron)\b\|mastercard\|master\s*card\|amex\|american\s*express\|klarna\|swish\|stripe\|paypal\|apple\s*-?\s*pay\|google\s*-?\s*pay/` |
| `payment-flow` | `/kortnummer\|card\s*number\|cc-(number\|exp\|csc\|name)\|\bcvc\b\|\bcvv\b\|checkout\|kassan\|betala\s*nu\|k[öo]p\s*nu\|l[äa]gg\s*i\s*varukorg/` |
| `brand-logo-file` | filnamn under `web/public` som matchar `/bank\s*-?\s*id\|visa\|mastercard\|klarna\|swish\|stripe\|paypal\|app\s*-?\s*store\|google\s*-?\s*play\|logo/` utom `favicon.svg` |
| `form-on-public-page` | `/<form\b/` i `index.html` och i filer under `src/features/` |

(`\|` i tabellen är tabellescape för `|`.)

Omfång (`scanPaths`): `web/index.html`; alla filer under `web/src` utom
`*.test.ts`, `*.test.tsx` och `web/src/test/`; alla textfiler under
`web/public` (`.svg`, `.txt`, `.html`, `.json`, `.webmanifest`); filnamnen
(inte innehållet) för alla filer under `web/public`. `web/tests/` skannas inte
(spärren och dess testfall innehåller de förbjudna orden).

`content-guard.test.ts` har delarna:
1. Mutationsfall: för varje regel minst tre stavningar som ska ge en träff,
   bland dem minst en med teckenreferens (`App&#32;Store`, `Kla&#x72;na`), en
   med JS-escape (`Sw\u0069sh`), en med U+00A0 eller mjukt bindestreck mellan
   bokstäverna, en i versaler, och `4,8 av 5`. Varje fall asserterar regel-id.
2. Skanning: `scanPaths` på repot ger noll överträdelser; vid fel skrivs fil,
   regel och träff ut.

Vad spärren **inte** fångar (står också som kommentar överst i
`contentGuard.ts`): text i rasterbilder och video; text som byggs ihop vid
körning (`'App' + 'Store'`, mallsträngar, data från nätet); synonymer och
omskrivningar som inte står i mönstren ("en nöjd boende berättar"); andra
språk än svenska och engelska; logotyper som ritats som SVG-banor utan
igenkännbart filnamn; innehåll i filer utanför omfånget. Granskaren läser
därför varje text i avsnitt 7 och varje mediafil manuellt.

### 7.12 Borttagningen av Mobilappen och Prisplanen (1.18b, A18, A19, D115)

Användarens beslut 2026-11-29: ingen mobilapp (A18) och ingen prisplan
(A19). Startsidan får sektionerna Hero, Så fungerar det, Lokalerna, För
styrelsen och Vanliga frågor, i den ordningen. Från D115 är filerna nedan
facit för 1.18b, ordagrant utom radbrytningar och indrag. Diffbasen är
1.18:s sista kodcommit 1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf. Frågan
om `kostnad` besvarade användaren 2026-11-30 med (a) (F13, avsnitt 13):
frågan står kvar med svaret
`Grannbo är ett portfolioprojekt, och det går inte att betala för något.`

**Det som finns och det som läggs till (LARDOMAR 2026-11-29).** I 1f2af1b
finns `MobileApp.tsx`, `MobileApp.test.tsx`, `Pricing.tsx` och
`Pricing.test.tsx`, `'mobilappen'` och `'prisplan'` i `SectionId`,
`NotificationExample`, `MobileAppContent`, `MOBILE_APP`, `PricingTier`,
`PricingContent` och `PRICING` i `content.ts`, frågorna `kostnad` och
`appen` i `FAQ`, de lata `MobileApp` och `Pricing` med sina `LazySection`
i `LandingPage.tsx`, testen för dem i `LandingPage.test.tsx` och
`content.test.ts`, `--radius-xl` i `tokens.css` och `mobile/README.md`.
`IllustrationFigure` används av `ForBoard.tsx` och `MobileApp.tsx`, och
`Badge` har varianten `accent`. Inget läggs till utom testet `SectionId
har bara sektionerna som finns` och testet `main har bara sektionerna som
finns, i ordning`, som inte finns i 1f2af1b. Sökningarna och talen står i
5.1, "Bara i 1.18b" (`finns`), och att allt är borta efteråt visar `borta`,
`css-borta` och `mobile-borta`. Byggaren som hittar något annat som specen
säger finns men som saknas, lämnar det till arkitekten.

**Filer som tas bort:** `web/src/features/landing/sections/MobileApp.tsx`,
`web/src/features/landing/sections/MobileApp.test.tsx`,
`web/src/features/landing/sections/Pricing.tsx`,
`web/src/features/landing/sections/Pricing.test.tsx` och
`mobile/README.md` (med katalogen `mobile/`, som då blir tom), med
`git rm`.

**Beslut om det som blir kvar (D115):**
- `IllustrationFigure.tsx` står kvar som egen komponent med sin testfil.
  `ForBoard` använder den för två figurer, den är prövad i 1.16, och att
  flytta tillbaka den in i `ForBoard.tsx` vore en omskrivning av en
  godkänd sektion som A18 inte kräver. Inget i filen ändras.
- `Badge variant="accent"` står kvar i `Badge.tsx` och `Badge.test.tsx`.
  Efter 1.18b använder ingen sektion varianten, men `Badge` är en del av
  komponentbiblioteket (6.4), varianten nås genom sin prop och prövas av
  sin egen testfil. `components/ui/*` ändras inte. Samma sak gäller `Card`
  med standardvärdet `padding="md"`.
- `--radius-xl: 1.5rem;` tas bort ur `tokens.css` (4.4, 4.6), eftersom
  bara telefonmockupen i `MobileApp.tsx` använde `rounded-xl` (LARDOMAR,
  "Tas en export eller konstant bort: sök efter det den refererade till
  och ta bort det som blivit oanvänt"). Ingen testfil läser raden
  (sökningen `radius-xl` i repot utom `node_modules` gav 2026-11-29 bara
  `tokens.css` och `docs/ARKITEKTUR.md`).
- 7.10 (metatexterna) och 7.11 (spärren) behöver ingen ändring: varken
  titeln, beskrivningen eller Open Graph nämner en app eller en prisplan,
  och spärrens regler `store-badge`, `payment-brand` och `payment-flow`
  står kvar (A19: inga riktiga betalningar). 7.8 (footern) har inte
  längre länkarna `Mobilappen` och `Prisplan`.

**`content.ts`.** `SectionId` blir, ordagrant och med radbrytningen och
indraget exakt så här (två rader, indrag två mellanslag):

```ts
export type SectionId =
  'sa-fungerar-det' | 'lokalerna' | 'for-styrelsen' | 'vanliga-fragor';
```

Det är formen som `prettier --write` ger (byggarens förprov 2026-11-30,
`.scratch/1.18b/forprov-prettier-20261130T215333.log`: formen med en rad
per medlem gav en varning och EXIT=1 i `prettier --check`). Ingen
`// prettier-ignore`. Ankaret för Z5 och Z6 ("Mutationerna i 1.18b") är
den andra raden.

Allt från och med `export interface NotificationExample {` till och med
`PRICING`:s avslutande `};` tas bort, alltså `NotificationExample`,
`MobileAppContent`, `MOBILE_APP`, `PricingTier`, `PricingContent` och
`PRICING`, så att `export interface FaqItem {` följer direkt efter
`FOR_BOARD`. I `FAQ` tas posten med `id: 'appen'` bort, och posten
`kostnad` får det nya svaret. `FAQ` blir, ordagrant:

```ts
export const FAQ: FaqContent = {
  title: 'Vanliga frågor',
  items: [
    {
      id: 'vad-ar-grannbo',
      question: 'Vad är Grannbo?',
      answer:
        'Grannbo är ett bokningssystem där boende i en bostadsrättsförening bokar gemensamma lokaler: tvättstuga, bastu och festlokal. Det är ett portfolioprojekt, och demoföreningen Brf Solgläntan är fiktiv.',
    },
    {
      id: 'logga-in',
      question: 'Hur loggar jag in?',
      answer:
        'Med BankID. Inloggningen öppnar i en senare version av Grannbo, och då kan den som vill prova utan BankID logga in som boende eller som styrelse i demoföreningen.',
    },
    {
      id: 'nasta-vecka',
      question: 'När kan jag boka nästa veckas pass i tvättstugan och bastun?',
      answer:
        'Tvättstuga och bastu bokas en vecka i taget, måndag till söndag. Bokningen för nästa vecka öppnar på söndagen innan veckan börjar, i demoföreningen söndag kl. 00:00. Styrelsen kan ändra veckodag och klockslag.',
    },
    {
      id: 'samma-pass',
      question: 'Kan två boende boka samma pass?',
      answer:
        'Nej. Ett pass kan bara bokas en gång. Försöker två boka samma pass samtidigt lyckas bara den ena bokningen.',
    },
    {
      id: 'per-lagenhet',
      question: 'Gäller kvoterna per person?',
      answer:
        'Nej, kvoter och regler gäller per lägenhet. I demoföreningen får varje lägenhet till exempel boka högst 2 tvättpass per vecka.',
    },
    {
      id: 'festlokalen',
      question: 'Hur bokar jag festlokalen?',
      answer:
        'Festlokalen bokas högst 3 månader och minst 7 dagar i förväg, och styrelsen behöver godkänna bokningen. Avbokning går senast 14 dagar innan.',
    },
    {
      id: 'andra-regler',
      question: 'Kan styrelsen ändra reglerna?',
      answer:
        'Ja. Styrelsen ställer in reglerna per lokal i adminpanelen, till exempel kvoter, bokningsfönster och avbokningstid.',
    },
    {
      id: 'kostnad',
      question: 'Kostar det något?',
      answer:
        'Grannbo är ett portfolioprojekt, och det går inte att betala för något.',
    },
  ],
};
```

Alla mellanslag är U+0020; inga osynliga tecken. Allt annat i
`content.ts` (`HERO`, `HOW_IT_WORKS_TITLE`, `STEPS`, `PREMISES_TITLE`,
`PREMISES`, `FOR_BOARD`, `FaqItem`, `FaqContent` och deras typer) är
oförändrat.

**`LandingPage.tsx`.** Konstanterna `MobileApp` och `Pricing` med sina
`lazy(…)` och de två `<LazySection id="mobilappen" … />` och
`<LazySection id="prisplan" … />` tas bort. De lata konstanterna blir,
ordagrant:

```tsx
const HowItWorks = lazy(() =>
  import('./sections/HowItWorks').then((module) => ({
    default: module.HowItWorks,
  })),
);
const Premises = lazy(() =>
  import('./sections/Premises').then((module) => ({
    default: module.Premises,
  })),
);
const ForBoard = lazy(() =>
  import('./sections/ForBoard').then((module) => ({
    default: module.ForBoard,
  })),
);
const Faq = lazy(() =>
  import('./sections/Faq').then((module) => ({ default: module.Faq })),
);
```

och `<main>` blir, ordagrant:

```tsx
<main id="innehall">
  <Hero />
  <LazySection id="sa-fungerar-det" component={HowItWorks} minHeightClass="min-h-[40rem]" />
  <LazySection id="lokalerna" component={Premises} minHeightClass="min-h-[60rem]" />
  <LazySection id="for-styrelsen" component={ForBoard} minHeightClass="min-h-[50rem]" />
  <LazySection id="vanliga-fragor" component={Faq} minHeightClass="min-h-[55rem]" />
</main>
```

`SCROLL_WAIT_MS`, `scrollToHashWhenLoaded`, importerna och allt annat i
filen är oförändrat. En adress med `#mobilappen` eller `#prisplan` (till
exempel ett gammalt bokmärke) ger då inget mål, och sidan öppnas högst
upp utan rullning, som `okant-id` (D102).

**`tokens.css`:** raden `  --radius-xl: 1.5rem;` tas bort; resten är
oförändrat (4.6).

**Filer som 1.18b inte ändrar:** allt under `web/` utom de fyra borttagna
filerna, `content.ts`, `content.test.ts`, `LandingPage.tsx`,
`LandingPage.test.tsx`, `Faq.test.tsx` och `styles/tokens.css`; också
`Faq.tsx`, `ForBoard.tsx`, `IllustrationFigure.tsx`, `LazySection.tsx`
och `LazySection.test.tsx` (som inte nämner `mobilappen` eller
`prisplan`), `components/*`, `App.tsx`, `src/test/*`, `vite.config.ts`,
`package.json` och `package-lock.json`. Utanför `web/` och `docs/` tas
bara `mobile/README.md` bort. Kontrolleras med `oforandrade` och
`oforandrade-rot` i 5.1, "Bara i 1.18b". Inget nytt beroende.

**Testerna i 1.18b (D115), namnen ordagrant**

`content.test.ts`:
- Importen blir, ordagrant:

  ```ts
  import {
    FAQ,
    FOR_BOARD,
    HERO,
    HOW_IT_WORKS_TITLE,
    PREMISES,
    PREMISES_TITLE,
    STEPS,
    type SectionId,
  } from './content';
  ```
- Testen `MOBILE_APP har texterna i 7.5` och `PRICING har texterna i 7.6`
  tas bort.
- `FAQ har texterna i 7.7` jämför med literalen i blocket för `FAQ` ovan
  (åtta poster, `kostnad` med det nya svaret, ingen `appen`).
- Nytt test sist i `describe`, ordagrant:

  ```ts
  it('SectionId har bara sektionerna som finns', () => {
    const ids: SectionId[] = [
      'sa-fungerar-det',
      'lokalerna',
      'for-styrelsen',
      'vanliga-fragor',
    ];
    // @ts-expect-error Mobilappen togs bort (A18, 1.18b).
    const app: SectionId = 'mobilappen';
    // @ts-expect-error Prisplanen togs bort (A19, 1.18b).
    const pricing: SectionId = 'prisplan';
    expect([...ids, app, pricing]).toEqual([
      'sa-fungerar-det',
      'lokalerna',
      'for-styrelsen',
      'vanliga-fragor',
      'mobilappen',
      'prisplan',
    ]);
  });
  ```

  Testet prövas vid typkontrollen (K10, `tsc -b`), inte vid körning: får
  `SectionId` tillbaka `'mobilappen'` eller `'prisplan'`, ger
  `@ts-expect-error` felet `TS2578` (Z5, Z6). Jämförelsen vid körning
  finns för att variablerna ska användas. ESLints `ban-ts-comment`
  godtar `@ts-expect-error` med beskrivning.

`Faq.test.tsx`:
- `QUESTIONS` förlorar sista raden `'Finns det en app?',`.
- I `ANSWERS` tas sista raden (svaret på `appen`) bort, och raden för
  `kostnad` blir
  `'Grannbo är ett portfolioprojekt, och det går inte att betala för något.',`.
- I `alla frågor är stängda från början` blir listan åtta `'false'`, i
  `klick på Hur loggar jag in? visar svaret`
  `['false', 'true', 'false', 'false', 'false', 'false', 'false', 'false']`,
  och i `svaren har sina klasser` blir `toHaveLength(9)`
  `toHaveLength(8)`.
- Inga namn ändras, och inga andra test i filen ändras.

`LandingPage.test.tsx`:
- Testen `Mobilappen laddas via LazySection`,
  `reservytan för Mobilappen har min-h-[45rem]`,
  `Mobilappen ligger efter För styrelsen i main`,
  `Prisplan laddas via LazySection`,
  `reservytan för Prisplan har min-h-[35rem]` och
  `Prisplan ligger efter Mobilappen i main` tas bort.
- `Vanliga frågor ligger efter Prisplan i main` byts mot, ordagrant:

  ```tsx
  it('Vanliga frågor ligger efter För styrelsen i main', async () => {
    renderPage();
    const main = screen.getByRole('main');
    const forBoard = await within(main).findByRole('region', {
      name: 'För styrelsen',
    });
    const faq = await within(main).findByRole('region', {
      name: 'Vanliga frågor',
    });
    expect(
      forBoard.compareDocumentPosition(faq) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('main har bara sektionerna som finns, i ordning', async () => {
    renderPage();
    const main = screen.getByRole('main');
    await within(main).findByRole('region', { name: 'Så fungerar det' });
    await within(main).findByRole('region', { name: 'Lokalerna' });
    await within(main).findByRole('region', { name: 'För styrelsen' });
    await within(main).findByRole('region', { name: 'Vanliga frågor' });
    expect(
      within(main)
        .getAllByRole('region')
        .map((region) => region.querySelector('h1, h2')?.textContent),
    ).toEqual([
      'Boka föreningens lokaler utan krångel',
      'Så fungerar det',
      'Lokalerna',
      'För styrelsen',
      'Vanliga frågor',
    ]);
  });
  ```
- I `afterLoading` tas raderna för h2 `Mobilappen` och h2 `Prisplan`
  bort, och kommentaren ovanför blir, ordagrant:
  `// "Efter laddningen": h2 Så fungerar det, h2 Lokalerna, h2 För styrelsen`
  `// och h2 Vanliga frågor har hittats (från 1.15, D107; Vanliga frågor från`
  `// 1.18, D114; två sektioner togs bort i 1.18b, D115).`
  (Kommentaren nämner inte de borttagna sektionerna vid namn, så att
  `borta` inte får någon träff i filen.)
  Raden ovanför, `// Rullningen till ankaret (7.3, "Rullningen till ankaret från 1.14", D102).`,
  är oförändrad.
- Inga andra test i filen ändras.

**`faq.mjs` i 1.18b.** Kontraktet i 5.1, "Bara i 1.18", gäller med åtta
knappar: `<e>` och `<s>` har åtta tecken, `ANTAL-<antal>` skrivs när
antalet inte är 8, skriptets svar är de åtta i blocket för `FAQ` ovan,
och kraven blir `stangd` `00000000`, `klick` och `klick-igen` på
`Hur loggar jag in?` `01000000` respektive `00000000`, `enter` och
`mellanslag` `10000000`, `tab` `00000000`, och `flera` med `click()` på
`Vad är Grannbo?` och sedan på `Kostar det något?` `10000001`. `<fokus>`
följer regeln med `BODY` (D114, ändrat efter 1.18).

## 8. Media (1.12, 1.14, 1.20, 1.21)

**Lagligt ursprung.** Varje fil under `web/public/media` har exakt ett av
följande ursprung:
1. **Egenproducerad** av byggaren i det här projektet: genererad med
   `ffmpeg-static` (video, poster) eller ritad som SVG i `web/media-src/`,
   rasterad med Playwright och kodad med `ffmpeg-static` (lokalbilder,
   og-image). Licens: projektets egen. Inga riktiga varumärken, inga personer,
   inga riktiga platser.
2. **Fri licens** från Unsplash eller Pexels, eller användarens egna foton/film.
   Används inte i Fas 1 (F7), men får bytas in senare utan kodändring. Raden i `media-credits.md` anger då fotografens namn, länk till
   sidan, licensens namn och hämtningsdatum. Bilden får inte visa logotyper,
   skyltar med företagsnamn, igenkännbara personer eller registreringsskyltar.
3. **Användarens egen fil utan angiven källa** (A16, D81). Gäller bara
   `hero-drone.webm`, `hero-drone.mp4` och `hero-poster.jpg`, konverterade
   från `%USERPROFILE%\OneDrive\Desktop\14452037_3840_2160_50fps.mp4`
   (157 842 483 byte). Användaren har valt att inte ange källa eller licens
   och ansvarar för rätten att använda filen.

Ingen bild eller film genereras med AI-tjänster, och inget hämtas från en
källa utan uttrycklig licens. Undantaget är ursprung 3, som bara gäller de
tre hero-filerna ovan. Ett nytt undantag kräver ett nytt beslut av användaren.

**Mediefilerna i Fas 1** (hero: ursprung 3; övriga: ursprung 1, F7):

| Fil | Innehåll | Krav |
|-----|----------|------|
| `hero-drone.webm` | Användarens video, konverterad enligt "Hero-videon" nedan | VP9, 1920×1080, 30 fps, 10-20 s, inget ljudspår, ≤ 5 242 880 byte |
| `hero-drone.mp4` | Samma | H.264, `yuv420p`, `+faststart`, 1920×1080, 30 fps, 10-20 s, inget ljudspår, ≤ 5 242 880 byte |
| `hero-poster.jpg` | Första bildrutan i den färdiga `hero-drone.mp4` | JPEG, 1920×1080, ≤ 204 800 byte |
| `premises/<id>-<w>.<ext>` för id `laundry`, `sauna`, `party-room`, w `480`, `800`, `1200`, ext `avif`, `webp`, `jpg` | Enkel illustration av lokalen (tvättmaskin, bastulave, festbord) i tokenfärger, förhållande 3:2, från `web/media-src/premises/<id>.svg` | Måtten 480×320, 800×534 och 1200×800 px (534 i stället för 533,3, så att alla mått är jämna, D101); AVIF, WebP respektive JPEG; ≤ 153 600 byte per fil |
| `og-image.jpg` | Logotyp och h1-texten på `neutral-50` | JPEG, 1200×630, ≤ 307 200 byte |

**Hero-videon, skriptet** `web/scripts/media/make-hero.mjs`, körs med
`npm run media:hero` (K31, 1.12, D81). Ett eget skript, eftersom det kräver
användarens originalfil, som inte finns i repot och bara finns på den här
datorn. `make-placeholders.mjs` kan då köras om utan originalet. Kontrakt:
- Källan läses ur miljövariabeln `HERO_SOURCE`. Den sätts i kommandot med
  `$USERPROFILE` oexpanderat (K31), så att inget användarnamn står i
  `KOMMANDO`. Originalet kopieras inte in i repot eller till `.scratch/`.
- Före konverteringen kontrolleras att filen finns och har exakt
  157 842 483 byte. Det identifierar filen utan att sökvägen skrivs ut.
- ffmpeg hämtas från `ffmpeg-static` och anropas med `spawnSync` utan skalsträng (så gör `make-hero.mjs` sedan 1.12; rättat i D102),
  alltid med `-hide_banner -loglevel error -nostdin -y`. ffmpeg skriver då
  inte sina rader `Input #0 … from '<sökväg>'` och `Output #0 … to '<sökväg>'`,
  som innehåller användarnamnet. Skriptet skriver bara sökvägar relativt
  `web/public`.
- Avsnitt och bildfrekvens: källans första 16 s (`-t 16` före `-i`), 30 fps,
  skalad till 1920×1080 med `lanczos`, `yuv420p`, inget ljud (`-an`).
  Källan är 16:9, så ingen beskärning behövs.
- Loopen görs sömlös med en övertoning på 1 s. Den färdiga videon är 15 s:
  först 1 s där källans sekund 15–16 tonas över i sekund 0–1, sedan sekund
  1–15. Sista bildrutan (källans sekund 15) följs i loopen av första
  bildrutan, som också är källans sekund 15. Filtret, ordagrant (kört i 1.12,
`k31-20261124T115447.log`, EXIT=0):

  ```
  [0:v]fps=30,scale=1920:1080:flags=lanczos,format=yuv420p,split=3[s0][s1][s2];[s0]trim=start=15:end=16,setpts=PTS-STARTPTS[tail];[s1]trim=start=0:end=1,setpts=PTS-STARTPTS[head];[s2]trim=start=1:end=15,setpts=PTS-STARTPTS[main];[tail][head]xfade=transition=fade:duration=1:offset=0[blend];[blend][main]concat=n=2:v=1:a=0[out]
  ```

  med `-filter_complex <filtret> -map "[out]" -an -map_metadata -1`.
  `-map_metadata -1` (D90) gör att ingen metadata från källfilen följer
  med in i de incheckade filerna. Samma flagga står i kommandot för
  postern.
- Kodning, med kvalitetsnivåerna i ordning tills filen klarar 5 242 880 byte:
  - `hero-drone.mp4`: `-c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p -movflags +faststart -crf <c>`, c = 26, 29, 32;
  - `hero-drone.webm`: `-c:v libvpx-vp9 -pix_fmt yuv420p -b:v 0 -crf <c> -row-mt 1 -deadline good -cpu-used 2`, c = 36, 40, 44.
    `-pix_fmt yuv420p` (D91): `format=yuv420p` i filtret följer inte med
    genom `xfade` och `concat`, och utan flaggan blev WebM-filen `yuv444p`
    (byggarens körning 2026-11-24). Med flaggan blev crf 44 3 797 943 byte
    enligt byggaren. Mp4-raden hade flaggan från början.
- Ordningen (D91): `hero-drone.webm`, sedan `hero-drone.mp4`, sedan
  postern, som läses ur den färdiga mp4-filen och därför måste komma efter
  den.
- Sökvägen till källan (D91): skriptet ger ffmpeg källan som sökväg
  relativt `web/` (`path.relative(<web/>, HERO_SOURCE)`, där `<web/>`
  byggs från `import.meta.url`), så att användarnamnet inte står i
  ffmpegs argument eller felrader. Källan ligger under `%USERPROFILE%`,
  på samma enhet som repot, så den relativa sökvägen börjar med `../` och
  innehåller inget användarnamn.
- Postern: första bildrutan i den färdiga `hero-drone.mp4`, med
  `-i public/media/hero-drone.mp4 -frames:v 1 -map_metadata -1 -q:v <q>`, q = 3, 5, 8, tills
  filen klarar 204 800 byte.
- Efter varje fil skriver skriptet `<sökväg relativt web/public> <byte> crf=<c>`,
  eller `q=<q>` för postern. Exitkod 0 bara när alla tre filerna finns och
  klarar sina gränser.
- Fel, exitkod 1, texten på stderr ordagrant:

  | Villkor | Text |
  |---------|------|
  | `HERO_SOURCE` saknas eller är tom | `Sätt HERO_SOURCE till sökvägen till hero-videon.` |
  | filen finns inte | `Hittar ingen fil i HERO_SOURCE.` |
  | storleken är inte 157842483 | `Filen i HERO_SOURCE har ${n} byte, väntat 157842483.` |
  | ffmpeg ger exitkod ≠ 0 | `ffmpeg gav ${kod} för ${fil}.`, följt av ffmpegs stderr |
  | ingen nivå ger en tillräckligt liten fil | `${fil} blev större än ${gräns} byte på alla nivåer.` |

  `${fil}` är sökvägen relativt `web/public`. Sökvägen i `HERO_SOURCE`
  skrivs aldrig ut.
- Ger ffmpeg fel på filtret, eller blir videon kortare än 10 s i K21
  (källan kortare än 16 s), lämnas det tillbaka till arkitekten.
  Kvalitetsnivåerna och filtret ändras inte på egen hand.
- Loopen bedöms inte med mätning. Koordinatorn visar sidan för användaren
  (K24), och godtar användaren inte övergången lämnas det till arkitekten.
  Redovisningen (D90): koordinatorn sparar användarens svar ordagrant i
  `.scratch/1.12/loop-besked-<tidsstämpel>.txt` med raderna `DATUM:`,
  `HEAD:` (kodcommiten `<k>`), `PORT: <port>` och `SVAR: <användarens ord>`.
  Arkitekten för in svaret i avsnitt 12, raden "Hero 1.12". Visar sidan
  bara postern, kontrollerar koordinatorn först att Windows inställning
  för animeringar är på, eftersom den ger `prefers-reduced-motion: reduce`
  i Chrome.

**Platshållarna, skriptet** `web/scripts/media/make-placeholders.mjs`, körs
med `npm run media:placeholders` (K22). Skapas i 1.14. Kontrakt:
- Hämtar sökvägen till ffmpeg från `ffmpeg-static` (`import ffmpegPath from 'ffmpeg-static'`)
  och anropar den med `node:child_process` (`spawnSync`, ingen skalsträng;
  stod `spawn` fram till D102, medan "Platshållarna i 1.14" sade
  `spawnSync`). Inget
  ffmpeg i `PATH` används eller krävs.
- Skapar platshållarna i tabellen ovan (inte hero-filerna) i
  `web/public/media/`, skriver över befintliga, och skriver efter varje fil
  en rad `<sökväg relativt web/public> <byte>`. Skriptet växer per uppgift: i
  1.14 skapar det lokalbilderna, och 1.21 lägger till `og-image.jpg`. "Varje
  fil" nedan betyder de filer skriptet skapar efter respektive uppgift.
- Lokalbilderna och `og-image.jpg` rasteras först från SVG:erna i
  `web/media-src/` med Playwright (`page.setContent` + `page.screenshot` till
  PNG i `.scratch/media/`), sedan kodas de med ffmpeg.
- AVIF: `libaom-av1` eller `libsvtav1`.
- Exitkod 0 bara om varje fil skapades och klarar storleksgränsen i tabellen;
  annars 1 med filnamnet och skälet på stderr.
- Saknar ffmpeg-binären från `ffmpeg-static` en kodare som något av
  skripten använder (`libx264`, `libvpx-vp9`, AV1, kontrolleras i K18),
  lämnas det tillbaka till arkitekten. Byggaren byter inte format själv.

**Platshållarna i 1.14 (D101)**, utöver kontraktet ovan:
- `npm run media:placeholders` = `node scripts/media/make-placeholders.mjs`
  läggs till i `package.json`, efter `media:hero` (K22 i 5.1).
- Sökvägar byggs från `import.meta.url`: `<web/>` = `../../`, `<rot>` =
  `../../../`. Källorna är `<web/>media-src/premises/<id>.svg` för `laundry`,
  `sauna` och `party-room`, i den ordningen.
- **Först kontrolleras indatan, innan något skrivs:** finns inte alla tre
  SVG-filerna, avslutas skriptet med felet för den första som saknas, och
  ingen fil under `public/media/` ändras.
- **Rastreringen:** `chromium.launch({ channel: 'chrome' })` från
  `@playwright/test` (K19), en sida med `viewport: { width: 1200, height: 800 }`
  och `deviceScaleFactor: 1`. För varje källa:
  `page.setContent('<!doctype html><html><body style="margin:0">' + <svg-texten> + '</body></html>')`
  och `page.screenshot({ path: <png>, type: 'png', clip: { x: 0, y: 0, width: 1200, height: 800 } })`.
  PNG-filerna skrivs i en katalog från
  `mkdtempSync(<rot>.scratch/media/placeholders-)` (`<rot>.scratch/media/`
  skapas med `mkdirSync(…, { recursive: true })`), och katalogen tas bort
  med `rmSync(…, { recursive: true, force: true })` i `finally`, liksom
  `browser.close()`. Alla tre rastreras innan någon kodning börjar.
- **Kodningen:** ffmpeg från `ffmpeg-static` med `spawnSync` utan
  skalsträng, `cwd` `<web/>`, och argumenten
  `-hide_banner -loglevel error -nostdin -y -i <png relativt web/> -vf scale=<w>:<h>:flags=lanczos -map_metadata -1 -frames:v 1 <kodarens argument> <utfil relativt web/>`.
  Måtten (`<w>:<h>`): `480:320`, `800:534`, `1200:800`. Kodarens argument,
  med nivåerna i ordning tills filen klarar 153 600 byte:
  - `.avif`: `-c:v libaom-av1 -pix_fmt yuv420p -b:v 0 -cpu-used 6 -crf <c>`, c = 30, 38, 46;
  - `.webp`: `-c:v libwebp -compression_level 6 -quality <q>`, q = 80, 70, 60;
  - `.jpg`: `-c:v mjpeg -pix_fmt yuvj420p -q:v <q>`, q = 3, 5, 8.
  Ordningen: id (`laundry`, `sauna`, `party-room`), sedan bredd (480, 800,
  1200), sedan format (avif, webp, jpg). Efter varje fil skrivs
  `media/premises/<id>-<w>.<ext> <byte> crf=<c>` för avif och
  `media/premises/<id>-<w>.<ext> <byte> q=<q>` för webp och jpg, alltså
  27 rader. `public/media/premises/` skapas med `mkdirSync(…, { recursive: true })`.
- Fel, exitkod 1, texten på stderr ordagrant:

  | Villkor | Text |
  |---------|------|
  | en källa saknas | `Hittar ingen källa: media-src/premises/${id}.svg.` |
  | Playwright kastar (start, `setContent` eller `screenshot`) | `Playwright kunde inte rastrera bilderna: ${fel.message}` |
  | ffmpeg ger exitkod ≠ 0 | `ffmpeg gav ${kod} för ${fil}.`, följt av ffmpegs stderr |
  | ingen nivå ger en tillräckligt liten fil | `${fil} blev större än 153600 byte på alla nivåer.` |

  `${fil}` är sökvägen relativt `web/public` (`media/premises/…`).
  Exitkod 0 bara när alla 27 filerna finns och klarar gränsen.
- Ger ffmpeg fel på argumenten (till exempel att AVIF-muxern saknas),
  lämnas det tillbaka till arkitekten. Kodare, nivåer och mått ändras inte
  på egen hand. I 1.12 visade `k18-20261124T120119.log` kodarna
  `libaom-av1`, `libwebp` och `mjpeg`; ffmpeg-binären är version 6.1.1
  enligt `ffmpeg-static/package.json` (`"binary-release-tag": "b6.1.1"`,
  läst av arkitekten 2026-11-25). Muxern `avif` prövas i loggen
  `k18-muxer` (5.1, "Bara i 1.14").

**SVG-källorna** (`web/media-src/premises/`, 1.14, D101), ordagrant utom
radbrytningar och indrag. Bara färgtokens (`primary-100` `#e2e7ef`,
`neutral-300` `#c9d2de`, `white` `#ffffff`, `primary-900` `#1b2a41`,
`accent-500` `#e38b5c`, den sista bara som dekorativ yta, A11), ingen
`<text>` (inga typsnitt behövs) och inga externa referenser.

`laundry.svg` (tvättmaskin):

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <rect width="1200" height="800" fill="#e2e7ef"/>
  <rect y="620" width="1200" height="180" fill="#c9d2de"/>
  <rect x="420" y="200" width="360" height="440" rx="24" fill="#ffffff" stroke="#1b2a41" stroke-width="12"/>
  <line x1="420" y1="290" x2="780" y2="290" stroke="#1b2a41" stroke-width="12"/>
  <circle cx="480" cy="245" r="16" fill="#e38b5c"/>
  <rect x="640" y="233" width="100" height="24" rx="12" fill="#c9d2de"/>
  <circle cx="600" cy="460" r="120" fill="#e2e7ef" stroke="#1b2a41" stroke-width="12"/>
  <circle cx="600" cy="460" r="72" fill="#ffffff" stroke="#c9d2de" stroke-width="12"/>
</svg>
```

`sauna.svg` (bastulave med hink):

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <rect width="1200" height="800" fill="#e2e7ef"/>
  <rect y="620" width="1200" height="180" fill="#c9d2de"/>
  <rect x="240" y="340" width="30" height="280" fill="#1b2a41"/>
  <rect x="930" y="340" width="30" height="280" fill="#1b2a41"/>
  <rect x="200" y="300" width="800" height="40" rx="8" fill="#e38b5c" stroke="#1b2a41" stroke-width="10"/>
  <rect x="200" y="460" width="800" height="40" rx="8" fill="#e38b5c" stroke="#1b2a41" stroke-width="10"/>
  <path d="M1010 540 L1150 540 L1130 620 L1030 620 Z" fill="#ffffff" stroke="#1b2a41" stroke-width="10"/>
  <path d="M1050 500 q20 -30 0 -60 M1110 500 q20 -30 0 -60" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
</svg>
```

`party-room.svg` (festbord med tårta, glas och vimplar):

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <rect width="1200" height="800" fill="#e2e7ef"/>
  <rect y="620" width="1200" height="180" fill="#c9d2de"/>
  <path d="M100 120 Q600 240 1100 120" fill="none" stroke="#1b2a41" stroke-width="6"/>
  <path d="M250 154 l40 0 l-20 50 Z M450 176 l40 0 l-20 50 Z M690 177 l40 0 l-20 50 Z M910 154 l40 0 l-20 50 Z" fill="#e38b5c"/>
  <rect x="300" y="476" width="30" height="144" fill="#1b2a41"/>
  <rect x="870" y="476" width="30" height="144" fill="#1b2a41"/>
  <rect x="250" y="440" width="700" height="36" rx="8" fill="#ffffff" stroke="#1b2a41" stroke-width="10"/>
  <rect x="520" y="340" width="160" height="100" rx="12" fill="#e38b5c" stroke="#1b2a41" stroke-width="10"/>
  <path d="M380 360 h40 l-6 80 h-28 Z M780 360 h40 l-6 80 h-28 Z" fill="#ffffff" stroke="#1b2a41" stroke-width="8"/>
</svg>
```

Illustrationerna bedöms inte med mätning. Ser en bild trasig ut när
koordinatorn visar sidan med K24, lämnas det till arkitekten; byggaren
ritar inte om på egen hand.

**Lokalbilderna i `media-files.test.ts`** (1.14, D101). Listorna står som
literaler i testfilen: id `['laundry', 'sauna', 'party-room']`, mått
`[[480, 320], [800, 534], [1200, 800]]` och format `['avif', 'webp', 'jpg']`.
Testen, namnen ordagrant (mallarna i `it.each`):
- `media/premises/%s finns, är högst 153600 byte och har sin filsignatur`
  (27 fall, `<id>-<w>.<ext>`; avif: `ftypavif` på byte 4–11, webp: `RIFF`
  på byte 0–3 och `WEBP` på byte 8–11, jpg: `FF D8 FF` först);
- `media/premises/%s är %ix%i enligt SOF` (9 fall, jpg-filerna, med
  `readJpegSize`);
- `public/media/premises har bara de 27 lokalbilderna` (`readdirSync`,
  sorterad, lika med den sorterade listan av de 27 namnen);
- `media-src/premises/%s.svg är 1200x800 och använder bara färgtokens`
  (3 fall: texten innehåller `width="1200" height="800" viewBox="0 0 1200 800"`,
  ingen `<text` och ingen `href`, minst en träff på `/#[0-9a-f]{3,8}\b/gi`,
  och varje träff finns bland hex-värdena från
  `readColorTokens(<tokens.css>)` i `tests/support/contrast.ts`, jämförda
  som `parseHex`-värden som i `logo-colors.test.ts`).

**README för 1.14:** `web/scripts/media/README.md` får avsnittet
`## make-placeholders.mjs` efter `## make-hero.mjs`, med K22 ordagrant i
ett `bash`-block och de 27 raderna ur loggen `k22` i ett `text`-block, och
formateras med K26 före commit.

Skripten körs bara när media ska skapas om, inte i `build` eller i CI. De
genererade filerna checkas in. `web/scripts/media/README.md` (skapas i 1.12)
innehåller, per skript, kommandot och utdatan från den senaste körningen.
Den skrivs först när körningen gett exit 0. Längd, bildfrekvens och
frånvaro av ljudspår redovisas i 1.12 med utdata från K21.
I 1.12 (D90) har README:n rubriken `# Mediaskript`, avsnittet
`## make-hero.mjs` med K31 ordagrant (med `$USERPROFILE` oexpanderat) i ett
`bash`-block och de tre raderna `<fil> <byte> crf=<c>`/`q=<q>` ur loggen
`k31` i ett textblock, och meningen
`Originalet finns bara på utvecklarens dator och checkas inte in (A16).`
Filen formateras med K26 före commit.

`media-files.test.ts` (nod-miljö) kontrollerar, med samma tillväxt som skriptet
(hero-filerna från 1.12, lokalbilderna från 1.14, `og-image.jpg` från 1.21),
för varje fil:
att den finns, storleksgränsen, och filsignaturen (WebM börjar med
`1A 45 DF A3`; MP4 har `ftyp` på byte 4-7; JPEG börjar med `FF D8 FF`; WebP
har `RIFF` på byte 0-3 och `WEBP` på byte 8-11; AVIF har `ftypavif` på byte 4-11) samt
måtten för `hero-poster.jpg` och `og-image.jpg` (läses ur JPEG:ens SOF-markör).

I 1.12 (D90) har `media-files.test.ts` de här testen, namnen ordagrant,
och läser filerna med `node:fs` från `web/` (sökvägen byggs från
`import.meta.url`):
- `hero-drone.webm finns, är högst 5242880 byte och börjar med 1A 45 DF A3`;
- `hero-drone.mp4 finns, är högst 5242880 byte och har ftyp på byte 4-7`;
- `hero-poster.jpg finns, är högst 204800 byte och börjar med FF D8 FF`;
- `hero-poster.jpg är 1920x1080 enligt SOF`;
- `readJpegSize kastar för en fil utan SOF` (en `Buffer` med
  `FF D8 FF D9` som literal; meddelandet `Ingen SOF-markör i JPEG-filen.`
  ordagrant);
- `index.html förladdar postern` (`web/index.html` innehåller raden i 7.1
  ordagrant, efter att varje följd av blanktecken i filen ersatts med ett
  mellanslag, `.replace(/\s+/g, ' ')`; Prettier bryter raden över flera
  rader, D91).

`readJpegSize(buf: Buffer): { width: number; height: number }` står i
testfilen, inte i en egen modul. Den går igenom segmenten från byte 2,
läser höjd och bredd (big-endian, byte 5–6 respektive 7–8 efter markören)
ur första markören `FFC0`–`FFC3`, och kastar
`new Error('Ingen SOF-markör i JPEG-filen.')` när den når `FFD9` eller
filens slut utan att ha hittat någon. 1.21 använder den också för
`og-image.jpg`.

**`docs/media-credits.md`** (1.20) har avsnitten nedan. `## Media` är en tabell med
kolumnerna `Fil | Ursprung | Upphov | Licens | Källa | Datum | Bearbetning`, en
rad per fil, där `Fil` är sökvägen relativt `web/public` (t.ex.
`media/hero-drone.webm`). `## Typsnitt` är en tabell med kolumnerna
`Typsnitt | Paket | Licens | Källa`, en rad per typsnittspaket:
`Fraunces Variable | @fontsource-variable/fraunces | OFL-1.1 | https://www.npmjs.com/package/@fontsource-variable/fraunces`
och
`Inter Variable | @fontsource-variable/inter | OFL-1.1 | https://www.npmjs.com/package/@fontsource-variable/inter`
(cellerna utan backticks, precis som de står här). Sektionen skrivs i 1.20, när filen skapas;
licensen kontrollerades i 1.7 (4.3). `media-credits.test.ts` jämför mängden
`Fil`-värden med mängden filer under `web/public/media` (rekursivt) och kräver
att de är lika, och att varje rad har icke-tomma `Ursprung`, `Licens` och
`Datum`. Den jämför också mängden `Paket`-värden under `## Typsnitt` med
mängden nycklar i `dependencies` i `web/package.json` som börjar med
`@fontsource-variable/`, kräver att de är lika, och att `Licens` på varje
typsnittsrad är litteralen `OFL-1.1`.

Hero-filerna (ursprung 3, A16, D81) har de här tre raderna under `## Media`,
med cellerna ordagrant och utan backticks. `<datum>` är dagen då K31 kördes
med exit 0 (`ÅÅÅÅ-MM-DD`), och `<c>` och `<q>` är nivåerna som K31 skrev ut:

```
| media/hero-drone.webm | Användarens egen fil | Användaren | Användarens ansvar | Anges inte (A16) | <datum> | Källans första 16 s, 1920×1080, 30 fps, utan ljud, övertoning 1 s i loopen, VP9 crf <c> |
| media/hero-drone.mp4 | Användarens egen fil | Användaren | Användarens ansvar | Anges inte (A16) | <datum> | Källans första 16 s, 1920×1080, 30 fps, utan ljud, övertoning 1 s i loopen, H.264 crf <c>, +faststart |
| media/hero-poster.jpg | Användarens egen fil | Användaren | Användarens ansvar | Anges inte (A16) | <datum> | Första bildrutan i media/hero-drone.mp4, JPEG q <q> |
```

`Ursprung`, `Licens` och `Datum` är icke-tomma, så `media-credits.test.ts`
behöver inget undantag. Testet kräver dessutom, som litteraler i testfilen,
att de tre hero-raderna har `Ursprung` = `Användarens egen fil` och `Licens`
= `Användarens ansvar`, och att ingen annan rad har det `Ursprung`. Då kan
ursprung 3 inte spridas till fler filer utan att testet ändras (D81).

## 9. Kvalitetsmätning (1.22, 1.23)

### 9.1 Responsivitet (1.22), K12

`web/playwright.config.ts`: `testDir: './e2e'`, `use.baseURL: 'http://localhost:4173'`,
`webServer: { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: false, timeout: 60_000 }`,
ett projekt per bredd: `w320` (320×640, från D95), `w375` (375×812),
`w768` (768×1024), `w1440` (1440×900), `channel: 'chrome'` (Chrome finns,
K19). `w320` motsvarar WCAG 1.4.10 (320 CSS-px, alltså 400 % zoom på
1280 px). Vid 320 px flödade sidhuvudet över i 1.12 andra varvet
(LARDOMAR 2026-11-24, P5, 1.12 andra varvet), och `bredd-320` i 5.1 mäter
det i 1.12; från 1.22 mäter `w320` varje sida.

`e2e/responsive.spec.ts`, per projekt (bredd). Kraven skrivs per sida:

| Sida | Förberedelse före mätningen |
|------|-----------------------------|
| `/` | Rulla stegvis till botten tills varje `SectionId` och `sidfot` har monterats, dvs. tills inget element har `aria-busy="true"`. |
| `/integritet` | Ingen (sidan har inga `LazySection`). Vänta på `<h1>`. |
| `/finns-inte` (404) | Ingen (sidan har inga `LazySection`). Vänta på `<h1>`. (`/demo` togs bort i 1.12 andra varvet, D93.) |

Därefter, för varje sida:
1. Kräv `document.documentElement.scrollWidth <= window.innerWidth`.
2. Kräv för varje `<section>`, `<header>` och `<footer>` som finns på sidan att
   `getBoundingClientRect().right <= window.innerWidth` och `left >= 0`,
   och detsamma för varje element i `<header>` vars bredd är större än
   1 px (D95; `sr-only` räknas inte).
3. Kräv att varje `<button>` med texten `Logga in` står på en rad: en
   `Range` över knappens textnod ger `getClientRects()` med ett enda
   `top`-värde (avrundat till heltal), som i `bredd-320` (5.1, D95).
4. Spara en helsidesbild i `web/.e2e-output/<sida>-<bredd>.png`.

Redovisningen i 1.22 är en tabell bredd × sektion med "ok" eller fyndet, efter
att byggaren har läst varje helsidesbild.

### 9.2 Lighthouse (1.23), K13

`web/scripts/lighthouse.mjs`, kontrakt:
- Förutsätter att `npm run build` har körts (läser `dist/`).
- Startar `vite preview --port 4173 --strictPort`, väntar högst 30 s på svar från
  `http://localhost:4173/`.
- Kör Lighthouse-CLI:t från `node_modules/.bin` mot `http://localhost:4173/`
  med standardinställningarna (mobil emulering, simulerad strypning),
  `--only-categories=performance,accessibility,best-practices,seo`,
  `--output=json --output=html --output-path=./.lighthouse/landing`,
  `--chrome-flags="--headless=new"`.
- Skriver ut en rad per kategori på formen `performance: 0.97` (kategorins poäng
  med två decimaler) i ordningen performance, accessibility, best-practices, seo.
- Stänger alltid preview-servern.
- Exitkod 0 om varje kategori ≥ 0.90, 1 om någon är lägre, 2 vid infrastrukturfel
  (servern startar inte, Lighthouse kraschar, JSON saknas).

Mätningen görs mot produktionsbygget (`vite build` + `vite preview`), aldrig
mot `npm run dev`. Det som redovisas är den sista körningen: kategoriraderna,
exitkoden och sökvägen till HTML-rapporten. Klarar Performance inte 90 på grund
av heron-videon lämnas det tillbaka till arkitekten; videon får inte göras
lazy eller tas bort utan nytt beslut här.

## 10. `.gitignore` och `.gitattributes` (1.2)

`.gitignore` i roten, grupperad med kommentarer:

```
# .NET
bin/
obj/
.vs/
*.user
*.suo
TestResults/

# Node / webb
node_modules/
web/dist/
web/.lighthouse/
web/.e2e-output/
web/test-results/
web/playwright-report/
web/coverage/

# Miljö och hemligheter
.env
.env.*
!.env.example
**/secrets.json
appsettings.*.local.json
*.pfx
*.p12
*.pem
*.key

# Utredningsskript
.scratch/

# Editor och OS
.idea/
.DS_Store
Thumbs.db

# Checkas inte in (F4, F8)
LARDOMAR.arkiv.md
PROMPT-grannbo.md
.claude/
```

`LARDOMAR.md` (den destillerade versionen med generella regler) **ska**
checkas in och får inte matchas av någon rad i `.gitignore`.

`.gitattributes`: `* text=auto eol=lf`, och `binary` för `*.png *.jpg *.jpeg *.webp *.avif *.webm *.mp4 *.woff *.woff2 *.ico`.
Skäl: Prettier kräver LF; utan regeln ger `prettier --check` fel på en
Windows-utcheckning med `core.autocrlf=true`.
Från 1.8 (D57) har filen också raden `*.pdf binary`, sist i filen. Raden
står kvar, fast `docs/brand/logo-source.pdf` togs bort i 1.8 tredje varvet
(D71). Kontroll (Git Bash, från roten):
- `git ls-files --eol docs/brand/logo-source.png` ska visa `i/-text` och
  `attr/-text`;
- `git cat-file blob HEAD:docs/brand/logo-source.png | sha256sum` ska ge
  samma summa som källfilen och kopian i loggen `sha256` (avsnitt 1).

Kontrollen körs och loggas som `png-eol`, `png-blob` och `sha256` i 5.1,
"Beviset för 1.8, tredje varvet". Status i avsnitt 12.

Kontrollen i 1.2: byggaren skapar en tom fil av varje ignorerad sort
(`api/x/bin/a.dll`, `web/node_modules/a.js`, `.env`, `.env.local`,
`a.pfx`, `a.p12`, `a.pem`, `a.key`, `secrets.json`, `.scratch/a.sh`,
`web/.lighthouse/a.json`), visar `git status --porcelain` (inga av dem syns) och
`git check-ignore -v` för var och en, och tar sedan bort filerna. Dessutom:
`git check-ignore -v` ska ge en träff för `LARDOMAR.arkiv.md`,
`PROMPT-grannbo.md` och `.claude/x` (tom fil skapad för kontrollen), och
`git check-ignore LARDOMAR.md` respektive `git check-ignore .env.example` ska
ge exitkod 1 (inte ignorerade), och `git ls-files --error-unmatch LARDOMAR.md`
respektive `git ls-files --error-unmatch .env.example` ska ge exitkod 0
(incheckade). En incheckad och oförändrad fil syns inte i `git status`, så
kravet prövas med de kommandona och inte med `git status`.

## 11. Krav per uppgift

Uppgifterna i körordning, som i `docs/plan.md`: 1.5b körs i P5 efter 1.11,
eftersom den använder `Logo` (1.8) och `EmptyState` (1.10). "Skapar" är filer,
paket och routes som uppgiften lägger till; "Använder" är det den förutsätter, med uppgiften som skapar det.
Ingen uppgift använder något som en senare uppgift skapar. Varje fil i
mappstrukturen har exakt en skapande uppgift; senare uppgifter som ändrar en
fil står under "Använder". Från 1.8 ingår i "Klar när" för varje uppgift som
skapar eller ändrar en fil i K29:s urval (5.1, "Täckning, K29") att K29 har
körts för de filerna med EXIT=0, att antalet mätta filer är lika med antalet
`--coverage.include` (kontrollen "Antalet mätta filer" i 5.1 gav
`K29-FILER EXIT=0`, D66) och att varje otäckt rad är avgjord.

| # | Krav i den här filen | Skapar | Använder |
|---|----------------------|--------|----------|
| 0.1 | Hela filen. K1:s utdata klistras in ordagrant i avsnitt 12. | `docs/ARKITEKTUR.md` | - |
| 1.1 | Avsnitt 1. README-stomme: rubrik `# Grannbo` och, ordagrant, meningen `Grannbo är ett bokningssystem där boende i en bostadsrättsförening bokar gemensamma lokaler (tvättstuga, bastu, festlokal).` (koordinatorns godkännande av byggarens text, 2026-11-20). Inga kommandon. Ingen `docker-compose.yml`. `api/` och `web/` uppstår i 1.3 och 1.5 (git sparar inga tomma kataloger). | `README.md` (stomme), `mobile/README.md` (togs bort i 1.18b, A18, D115) | - |
| 1.2 | Avsnitt 10 och 3.3. | `.gitignore`, `.gitattributes`, `.env.example` | - |
| 1.3 | Avsnitt 2 (.NET-raderna), 5.2, K3-K6. | allt under `api/` utom `Dockerfile` och `.dockerignore` | - |
| 1.4 | Avsnitt 5.3, K14-K17, "Beviset för K16" och K30 ("Kontrollen av K16 mot stoppad stack") i 5.1 (D61, D63). Får inte märkas klar förrän kraven i "Beviset för K16" och i K30 är uppfyllda med K16-kommandot från D63, och K14-K17 och K30 har körts en gång var med utdata och `EXIT=<kod>` ordagrant på sin egen rad i avsnitt 12. Docker Desktop installerades av användaren (A12). Docker fanns inte när 1.3 var klar, så 1.4 blev ett eget paket, P2b, och P3 startade under tiden (`docs/plan.md`, "Arbetsgång"). | `api/Dockerfile`, `api/.dockerignore`, `docker-compose.yml` | `api/` (1.3), `.env.example` (1.2) |
| 1.5 | Avsnitt 2 (webbraderna och versionslåsningarna D39-D41), 5.1 (K7-K11, ignoreringslistorna, "Skripten per uppgift", "Kontrollen av skripten i 1.5" med K24-K26, och "Innehåll som 1.5 skapar"), struktur i avsnitt 1. Första testet `src/App.test.tsx`: heading level 1 med namnet "Grannbo". Versioner och avvikelser från create-vite-mallens tsconfig redovisas. | `web/.nvmrc`, `package.json` (skripten `dev`, `build`, `preview`, `lint`, `format`, `format:check`, `test`), `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `index.html` (`lang`, `charset`, `viewport`, `<title>`), `src/main.tsx` (typsnittsimporterna läggs till i 1.7), `src/App.tsx`, `src/App.test.tsx`, `src/styles/index.css` (`@import 'tailwindcss';`), `src/test/setup.ts` (bara jest-dom) | - |
| 1.6 | Avsnitt 5.4. Kräver push till remote `origin` (F4) och en grön körning av båda jobben på GitHub, med körningens resultat redovisat. | `.github/workflows/ci.yml` | `api/` (1.3), `web/` (1.5) |
| 1.7 | Avsnitt 4.1-4.4, 4.2 (alla par T1-T19, N1-N5 och X1, feltabellen C1-C9, `readColorTokens`, `composite` och `contrast.test.ts`), 4.3 (typsnitten och `fonts-local.test.ts`), 4.6 (`tokens.css`, `index.css` och `main.tsx` ordagrant), K23. Typsnitt: Fraunces och Inter (F5), som `dependencies`. Avsnitt 5.1 "Typkontroll och lint av alla kataloger (1.7)": tsconfig-filerna och `eslint.config.js` får exakt det innehåll som står där, och `tsconfig.test.json` checkas in i samma commit som första filen i `tests/`. Klar när: `tokens-contrast.test.ts` visar WCAG AA-kontrast för paren i 4.2 och X1 < 3; `contrast.test.ts` prövar varje rad C1-C9 med hela meddelandet; `fonts-local.test.ts` är grön och föll (EXIT≠0) för varje mutation i 4.3; paketens `font-family`, `license` och export av `./index.css` är redovisade (4.3); K27 ger EXIT≠0 med `TS2322` för varje fall i tabellen (`src/`, `tests/`, `e2e/`, `vite.config.ts`, `playwright.config.ts`), K28 ger EXIT≠0 med `no-unused-vars` och utan `no-undef`, och därefter ger K8–K11 EXIT=0 i `web/`, med utdata inklistrad. Commit gjord. | `src/styles/tokens.css`, `tests/support/contrast.ts`, `tests/support/contrast.test.ts`, `tests/tokens-contrast.test.ts`, `tests/fonts-local.test.ts`, `tsconfig.test.json`, paketen `@fontsource-variable/fraunces` och `@fontsource-variable/inter` | `index.css`, `main.tsx`, `tsconfig.json`, `tsconfig.node.json`, `eslint.config.js` (1.5) |
| 1.8 | Avsnitt 4.5 (A15, F9, D69-D77). Favicon-raden i `index.html` (7.10). Avsnitt 5.1 "Täckning, K29" (D54, D66): `@vitest/coverage-v8` 5.1.1 och skriptet `test:coverage`. `@playwright/test` 1.65.1 (D56). `*.pdf binary` i `.gitattributes` (avsnitt 10, D57). `setup.ts` från 1.8 och borttagen städning i `Logo.test.tsx` (5.1, D60). Fallen för `\b` i `tests/logo-colors.test.ts` (4.5, D65). Tredje varvet (A15, D69-D71): logotypen ritas om efter `grannbo-logo.png` som liggande logotyp utan tagline; `docs/brand/logo-source.png` ersätts med kopian och `docs/brand/logo-source.pdf` tas bort; "Mutationerna i 1.8" och "Beviset för 1.8, tredje varvet" och "Ordmärket" i 5.1 (D72). Klar när: (1) ordmärket är ett `<text>` i Inter (`font-body`, F9 besvarad 2026-11-23, D72) med vikt, storlek, `x`, `y` och eventuellt `letterSpacing` framräknade med reglerna i 5.1, "Ordmärket"; `ordmarke-vikt` (alla `document.fonts.check` `true`, vikten vald som heltal med grovsökning och halvering enligt D74, absolut `d` högst 0,5), `ordmarke-matt` (`KANT HÖGER 0 NEDRE 0` i varje rendering, absolut `<ls>` högst 0,02 × `<s>`, `FORMER: 7`), `ordmarke` (`RADER UTANFÖR TOLERANS 1,0: 0`, `KANT HÖGER 0 NEDRE 0`, `FORMER: 7`, `HÖGER(render)` högst `<fw>` + 0,25, STAM i storlek `<s>` med absolut `d` högst 0,5, `IDENTISKA PIXLAR: ja` och STAM inom 0,01 enligt D75) och `ordmarke-neg` (minst en rad utanför) uppfyller kraven, och arkitekten har fört in talen i 4.5; (2) `Logo.tsx` har `LogoProps` och strukturen i 4.5: ett `<svg>`, `viewBox`-konstanterna, märkets element i ordning, `<text>` bara i `full` och inget `withTagline`. SVG:n använder bara tokenfärger och har en tillgänglig titel. `favicon.svg` är bara märket med samma geometri; (3) `Logo.test.tsx` kräver punkterna 1-9 i 4.5, `findHexColors` har fallen `'href="#background"'` och `'#123456789'` som ger `[]`, och loggen `text` ger ingen träff; (4) loggen `mutationer` slutar med `ÖVERLEVDE: 0` och `KÖRDA: <m> AV <m>` (5.1, "Mutationerna i 1.8", D77), och varje mutation i 5.1, "Mutationerna i 1.8" (L1-L5, L10, L11, L13, L14, L17-L21, G1-G6, T1-T6, C1-C15, S1), gav EXIT≠0 med rätt testfil bland de fallerade; (5) `png`, `brand-filer`, `sha256` (summan börjar med `e379c6729460a151`), `png-eol` och `png-blob` uppfyller kraven i 5.1 och avsnitt 10; (6) `matt` ger `RADER UTANFÖR TOLERANS 0,25: 0` med skala och origo enligt D70, `matt-neg` ger `RADER UTANFÖR TOLERANS 0,25: 1`, husets `d` har formen i D73 (alla fem hörn rundade med samma `r`), `matt` ger `HUS KOMMANDON: MALALAVAHAZ` och fem lika `HUS RADIER` för både `Logo.tsx` och `favicon.svg`, och `matt-hus-neg` ger `HUS KOMMANDON: MLALVAHAZ` och `RADER UTANFÖR TOLERANS 0,25: 1` (D76), formjämförelsen har en rad per form för märket och för ordmärket, och `farg` har en rad per yta (ringar, rutor, hus, ljus ruta, ordmärke) med diff `0,0,0`; (7) `npm-view`, `npm-install`, `k8`, `k9`, `k10`, `k11`, `k8b` och `k9b` gav EXIT=0, `k29` gav EXIT=0 och `K29-FILER EXIT=0`, `k29-neg` gav `K29-FILER EXIT=1`, och varje otäckt rad är avgjord; (8) varje logg har namnet `<id>-<tidsstämpel>.log` i `.scratch/logo/r3/`, rubrikraderna `DATUM`, `HEAD`, `KATALOG`, `ÄNDRADE: 0` och `KOMMANDO`, och `EXIT=<kod>` sist, och Kodkravet i 5.1 ("Beviset för 1.8, tredje varvet", D77) är uppfyllt med loggen `kod-oforandrad`; (9) arkitekten har fört in utfallen i 4.5 och avsnitt 12, och `grep -nE "redovisas när\|Okört\|Okörd\|körs igen\|Körs om i\|tas bort i 1\.8\|räknas därför om\|för in .* här\|läggs till här när\|fylls i när\|saknas än" docs/ARKITEKTUR.md` ger ingen träff som gäller 1.8 utom den här raden, som själv innehåller mönstret. Commit gjord. Utfall: commit e5237ad (2026-11-20) innehöll inte `*.pdf binary` och inte `setup.ts` från 1.8 (D57, D60), och utdata och exitkoder var ofullständiga. Granskningen 2026-11-22 (commit 2915197) underkände 1.8. Andra varvet gav taglinen och `\b`-fallen (37c9059) och huset efter D68 (3bcf6dd). Användaren bytte därefter källa (A15), så 1.8 körs i ett tredje varv. | `src/components/brand/Logo.tsx`, `Logo.test.tsx`, `tests/logo-colors.test.ts`, `public/favicon.svg`, `docs/brand/logo-source.png` (`logo-source.pdf` togs bort i tredje varvet, D71), paketen `@playwright/test` och `@vitest/coverage-v8`, skriptet `test:coverage` | `tokens.css` och `tests/support/contrast.ts` (1.7), `index.html`, `package.json` och `src/test/setup.ts` (1.5), `.gitattributes` (1.2) |
| 1.9 | Avsnitt 6 (inledningen: `cn`, `ref`, tomma strängar och `ui/index.ts`), 6.1, 6.2 (D78, D80, D82). 5.1, "Beviset för UI-paketen 1.9, 1.10 och 1.11" och "Mutationerna i 1.9" (D79, D80, D82). `ButtonLink` med `to` renderar React Routers `<Link>`, så paketet installeras här (senaste stabila, major ≥ 7, `--save-exact`), och testerna renderar i `MemoryRouter`. Historik: första varvet (a7d9587) underkändes 2026-11-23 (D80). I andra varvet (987460a) fick `ButtonProps`, `ButtonLinkBase` och `InputProps` `ComponentPropsWithRef<'button'>`, `<'a'>` och `<'input'>`; `Input` fick `const id = idProp \|\| generatedId;`; `ButtonLink` fick felet i 6.1 för `to=""` och `href=""`, med kontrollen inne i varje gren; testen för `ref`, `id=""`, `to=""` och `href=""` och typtestet i `index.test.ts` lades till; och `.scratch/1.9/mutate.mjs` fick kolumnerna "Körs med" och "Fall", kontrollen av fallsträngen, `tsc`-posterna, `REGEL <n>`-raderna och U34–U45, med U21:s fallsträng `hint=""`. Avstämningen gav `REGEL UTAN ID: 11`, och 1.9 lämnades tillbaka (D82). I tredje varvet (kodcommit aefaccb) lades testen `lägger anroparens className sist på länken` och `hint och fel har sina id` till, och `mutate.mjs` fick U46–U54, tabellen "Undantag i 1.9", `timeout 120` per post och detektorn enligt regel 3–6. Komponentkoden ändrades inte. Beviset kördes mot 79e580b (avsnitt 12, "UI-paketet 1.9"). Omgranskningen hittade ett riktigt fel: två `Input` utan `id` kunde få samma `id`. Byggaren lade till testet `två fält utan id får olika id, och etiketterna pekar på rätt fält` (8b733b4), och detektorn fick en träff per led. Det gav U55–U66 och fem nya undantag (D83). Beviset kördes 2026-11-23 med 8b733b4 som `<k>` och 6ee5c1b som `<H>`, och alla loggar var gröna med `KÖRDA: 66 AV 66` (avsnitt 12, "UI-paketet 1.9"). Klar när: (1) filerna har signaturerna, klasserna och strukturen i 6, 6.1 och 6.2 ordagrant, och `ui/index.ts` har innehållet i avsnitt 6; (2) testfilerna `cn.test.ts`, `buttonClassName.test.ts`, `Button.test.tsx`, `Input.test.tsx` och `index.test.ts` innehåller fallen som 6, 6.1 och 6.2 räknar upp, med förväntade klasser som literaler och fallsträngarna i "Mutationerna i 1.9" i testnamnen; (3) loggarna `kod-oforandrad`, `npm-ls`, `k8`, `k9`, `k10`, `css-hover`, `k11`, `k29`, `k8b`, `k9b` och `mutationer` finns i `.scratch/1.9/` och uppfyller kraven i tabellerna i "Beviset för UI-paketen", med `logrun`:s rubrikrader, samma `HEAD`, `ÄNDRADE: 0` och `EXIT=<kod>` sist; (4) `k29` har en `--coverage.include` för var och en av `src/lib/cn.ts`, `src/components/ui/buttonClassName.ts`, `src/components/ui/Button.tsx` och `src/components/ui/Input.tsx`, kontrollen körd med `N=4` gav `K29-FILER EXIT=0`, och varje otäckt rad i en tidigare körning är avgjord; (5) `mutationer` har `REGEL UTAN ID: 0` och slutar med `ÖVERLEVDE: 0` och `KÖRDA: <m> AV <m>`, där m är antalet rader i "Mutationerna i 1.9", alltså m = 66 (U1–U66, D82, D83). Undantagen är bara de som står i "Undantag i 1.9". Varje `FALLERADE` har modulens egen testfil bland de fallerade, och varje post har `FALL "<fallsträng>": ja`; (6) arkitekten har fört in utfallen i avsnitt 12, med en rad per K-id (`grep -nE '^[|] K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` ger 0 träffar), och `grep -nE "redovisas när\|Okört\|Okörd\|körs igen\|skriven okörd" docs/ARKITEKTUR.md` ger ingen träff som gäller 1.9 utom den här raden. Commit gjord. | `src/lib/cn.ts`, `src/lib/cn.test.ts`, `ui/buttonClassName.ts`, `ui/buttonClassName.test.ts`, `ui/Button.tsx`, `ui/Button.test.tsx`, `ui/Input.tsx`, `ui/Input.test.tsx`, `ui/index.ts`, `ui/index.test.ts`, paketet `react-router` | `tokens.css` (1.7), `package.json`, `package-lock.json` och `eslint.config.js` (1.5), skriptet `test:coverage` (1.8) |
| 1.10 | Avsnitt 6 (inledningen och `ui/index.ts` efter 1.10), 6.3–6.6 (D84). 5.1, "Beviset för UI-paketen 1.9, 1.10 och 1.11" och "Mutationerna i 1.10" (D79, D82, D83, D84). Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när: (1) `Card.tsx`, `Badge.tsx`, `Skeleton.tsx` och `EmptyState.tsx` har typerna, standardvärdena, klasserna, strukturen, felen och ARIA i 6.3–6.6 ordagrant, och `ui/index.ts` har innehållet i avsnitt 6; (2) `Card.test.tsx`, `Badge.test.tsx`, `Skeleton.test.tsx`, `EmptyState.test.tsx` och det utökade `index.test.ts` innehåller testen i 6.3–6.6 och avsnitt 6 med namnen ordagrant och klasslistorna som literaler; (3) loggarna `kod-oforandrad`, `k8`, `k9`, `k10`, `css-motion`, `k11`, `k29`, `k8b`, `k9b` och `mutationer` finns i `.scratch/1.10/` och uppfyller kraven i "Beviset för UI-paketen", med `logrun`:s rubrikrader, samma `HEAD`, `ÄNDRADE: 0` och `EXIT=<kod>` sist. Kodkravet gäller med `<k>` = 1.10:s sista commit under `web/`; (4) `k29` har en `--coverage.include` för var och en av `src/components/ui/Card.tsx`, `Badge.tsx`, `Skeleton.tsx` och `EmptyState.tsx`, och kontrollen med `N=4` gav `K29-FILER EXIT=0`; (5) `mutationer` har diffbasen 8b733b4, `REGEL UTAN ID: 0` med bara undantagen i "Undantag i 1.10", `ÖVERLEVDE: 0`, `KÖRDA: 44 AV 44`, och egen testfil och `FALL "<fallsträng>": ja` för varje post; (6) arkitekten har fört in utfallen i avsnitt 12 med en rad per K-id (`grep -nE '^[|] K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` ger 0 träffar), och `grep -nE "redovisas när\|Okört\|Okörd\|körs igen\|skriven okörd" docs/ARKITEKTUR.md` ger ingen träff som gäller 1.10 utom den här raden. Commit gjord. | `ui/Card.tsx`, `ui/Badge.tsx`, `ui/Skeleton.tsx`, `ui/EmptyState.tsx`, `ui/Card.test.tsx`, `ui/Badge.test.tsx`, `ui/Skeleton.test.tsx`, `ui/EmptyState.test.tsx` | `cn`, `ui/index.ts` och `ui/index.test.ts` (1.9, ändras här), `tokens.css` (1.7), skriptet `test:coverage` (1.8) |
| 1.11 | Avsnitt 6.7 och 6.8 (Toast, `toastContext.ts`, Accordion, ikonerna, `ui/index.ts` efter 1.11 och "Tailwinds källor"), det tillagda testet i 6.6 (D85). 5.1, "Beviset för UI-paketen 1.9, 1.10 och 1.11", regel 3 enligt D85, "Mutationerna i 1.11" och "Undantag i 1.11" (D79, D82, D83, D85). Falska timers i `Toast.test.tsx` med raderna för `beforeEach` och `afterEach` i 6.7 (D86). Övre gränsen för `durationMs` (D88): `show` kastar `'Toast: durationMs får vara högst 2147483647.'` för `durationMs > 2147483647`, och `Toast.test.tsx` har testen `durationMs 2147483648 kastar` och `durationMs 2147483647 stänger inte direkt` (det senare med riktiga timers). Omgång 1 (kodcommit 7d242c3) underkändes för den buggen, så villkor (3)–(6) gällde en ny körning efter rättningen. Rättningen committades som 1e1c414, och omgång 2 kördes 2026-11-23 med `<k>` 1e1c414 och `<H>` 718728c; alla loggar var gröna med `KÖRDA: 75 AV 75` (avsnitt 12, "UI-paketet 1.11"). Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när: (1) `Toast.tsx`, `toastContext.ts`, `Accordion.tsx`, `ChevronDownIcon.tsx` och `CloseIcon.tsx` har typerna, standardvärdena, klasserna, strukturen, felen, ARIA och tangentbordsbeteendet i 6.7 och 6.8 ordagrant, `ui/index.ts` har innehållet "`ui/index.ts` efter 1.11" och `styles/index.css` innehållet i "Tailwinds källor" (6.8); `EmptyState.tsx` är oförändrad; (2) `Toast.test.tsx`, `toastContext.test.ts`, `Accordion.test.tsx`, `ChevronDownIcon.test.tsx`, `CloseIcon.test.tsx`, det utökade `index.test.ts` och testet `omslag, rubrik och beskrivning har sina klasser` i `EmptyState.test.tsx` innehåller testen i 6.6–6.8 med namnen ordagrant och klasslistorna som literaler; (3) loggarna `css-testklasser-fore` (på cb73c11, före ändringen av `index.css`), `kod-oforandrad`, `k8`, `k9`, `k10`, `css-testklasser`, `css-outline`, `css-motion`, `k11`, `k29`, `k8b`, `k9b` och `mutationer` finns i `.scratch/1.11/` och uppfyller kraven i tabellerna i "Beviset för UI-paketen", med `logrun`:s rubrikrader, `ÄNDRADE: 0` och `EXIT=<kod>` sist; alla utom `css-testklasser-fore` har samma `HEAD`, och Kodkravet gäller med `<k>` = 1.11:s sista commit under `web/` (`git diff --quiet <k> <H> -- web` ger EXIT=0); (4) `k29` har en `--coverage.include` för var och en av `src/components/ui/Toast.tsx`, `src/components/ui/toastContext.ts`, `src/components/ui/Accordion.tsx`, `src/components/icons/ChevronDownIcon.tsx` och `src/components/icons/CloseIcon.tsx`, kontrollen med `N=5` gav `K29-FILER EXIT=0`, och varje otäckt rad är avgjord; (5) `mutationer` har diffbasen cb73c11, `REGEL UTAN ID: 0` med bara undantagen i "Undantag i 1.11", `ÖVERLEVDE: 0`, `KÖRDA: 75 AV 75` (W74 och W75 från D88 inräknade), och egen testfil och `FALL "<fallsträng>": ja` för varje post; (6) arkitekten har fört in utfallen i avsnitt 12 med en rad per K-id (`grep -nE '^[|] K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` ger 0 träffar) och en rad "UI-paketet 1.11", och `grep -nE "redovisas när\|Okört\|Okörd\|körs igen\|skriven okörd\|skrivna okörda" docs/ARKITEKTUR.md` ger ingen träff som gäller 1.11 utom den här raden. Commit gjord. | `ui/Toast.tsx`, `ui/Toast.test.tsx`, `ui/toastContext.ts`, `ui/toastContext.test.ts`, `ui/Accordion.tsx`, `ui/Accordion.test.tsx`, `icons/ChevronDownIcon.tsx`, `icons/ChevronDownIcon.test.tsx`, `icons/CloseIcon.tsx`, `icons/CloseIcon.test.tsx` | `cn`, `ui/index.ts` och `ui/index.test.ts` (1.9, ändras här), `ui/EmptyState.test.tsx` (1.10, ändras här), `styles/index.css` och `tokens.css` (1.7, `index.css` ändras här), skriptet `test:coverage` (1.8) |
| 1.5b | **App-skal: router, SiteHeader, LandingPage, /demo-platshållare och 404.** Kördes i P5, efter att 1.11 var godkänd. Första körningen (kodcommit 09585fd, 2026-11-24, loggarna från 10:17–10:20) gav `K29-FILER EXIT=1` på ett helt täckt urval, eftersom koden saknar grenar (`Branches     : 100% ( 0/0 )`). Kontrollen ändrades i D89, och hela beviset kördes om 2026-11-24 med `.scratch/k29-filer.sh` och provet `k29-kontroll-prov` (5.1, "Täckning, K29"), med `<k>` 09585fd och `<H>` b281b7a; alla loggar var gröna med `K29-FILER EXIT=0` och `KÖRDA: 29 AV 29` (avsnitt 12, "UI-paketet 1.5b"). Koden ändrades inte. Avsnitt 5.6 och 5.7 (D87), texterna i 7.9. 5.1, "Beviset för UI-paketen" (gäller också 1.5b), "Mutationerna i 1.5b" och "Undantag i 1.5b" (D79, D82, D83, D85, D87). Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när: (1) `App.tsx`, `useDocumentTitle.ts`, `SiteHeader.tsx`, `MessagePage.tsx`, `LandingPage.tsx`, `DemoPlaceholderPage.tsx` och `NotFoundPage.tsx` har signaturerna, routerna, klasserna, strukturen, texterna och ARIA i 5.7 ordagrant; `/` använder `tone="onLight"` (D87), och `index.html` är oförändrad; (2) `App.test.tsx` (ersätter testet från 1.5), `useDocumentTitle.test.ts`, `SiteHeader.test.tsx`, `MessagePage.test.tsx`, `LandingPage.test.tsx`, `DemoPlaceholderPage.test.tsx` och `NotFoundPage.test.tsx` innehåller testen i 5.7 med namnen ordagrant och klasslistorna som literaler; (3) loggarna `kod-oforandrad`, `k8`, `k9`, `k10`, `k11`, `k29`, `k8b`, `k9b`, `mutationer` och `k29-kontroll-prov` (D89) finns i `.scratch/1.5b/` och uppfyller kraven i tabellen i "Beviset för UI-paketen", med `logrun`:s rubrikrader, samma `HEAD`, `ÄNDRADE: 0` och `EXIT=<kod>` sist, och Kodkravet gäller med `<k>` = 1.5b:s sista commit under `web/` (`git diff --quiet <k> <H> -- web` ger EXIT=0); (4) `k29` har en `--coverage.include` för var och en av `src/App.tsx`, `src/lib/useDocumentTitle.ts`, `src/components/layout/SiteHeader.tsx`, `src/components/layout/MessagePage.tsx`, `src/features/landing/LandingPage.tsx`, `src/features/demo/DemoPlaceholderPage.tsx` och `src/features/errors/NotFoundPage.tsx`, kontrollen med `N=7` gav `K29-FILER EXIT=0`, och varje otäckt rad är avgjord; (5) `mutationer` har diffbasen 1e1c414 (1.11:s sista kodcommit), `REGEL UTAN ID: 0` utan undantag, `ÖVERLEVDE: 0`, `KÖRDA: 29 AV 29`, och egen testfil och `FALL "<fallsträng>": ja` för varje post; (6) arkitekten har fört in utfallen i avsnitt 12 med en rad per K-id (`grep -nE '^[|] K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` ger 0 träffar) och en rad "UI-paketet 1.5b", och `grep -nE "redovisas när\|Okört\|Okörd\|körs igen\|skriven okörd\|skrivna okörda" docs/ARKITEKTUR.md` ger ingen träff som gäller 1.5b utom den här raden. Commit gjord. | `src/lib/useDocumentTitle.ts` (+ test), `src/components/layout/SiteHeader.tsx` (+ test), `src/components/layout/MessagePage.tsx` (+ test), `src/features/landing/LandingPage.tsx` (+ test), `src/features/demo/DemoPlaceholderPage.tsx` (+ test), `src/features/errors/NotFoundPage.tsx` (+ test) | `App.tsx` och `App.test.tsx` (1.5, ändras här), `index.html` (1.5), `Logo` (1.8), `cn`, `ButtonLink` och `react-router` (1.9), `EmptyState` (1.10), skriptet `test:coverage` (1.8) |
| 1.12 | **Hero med användarens video.** Kördes efter att 1.5b var godkänd. Avsnitt 7.1 med filerna och "Testerna i 1.12" (D90); avsnitt 8 bara för hero-filerna (`hero-drone.webm`, `hero-drone.mp4`, `hero-poster.jpg`), som konverteras från användarens video (A16, D81) med `make-hero.mjs` ("Hero-videon, skriptet" i avsnitt 8, med `-map_metadata -1` enligt D90), och `media-files.test.ts` och README:n för 1.12 (avsnitt 8, D90). K18, K21, K31. Originalet checkas inte in. `ffmpeg-static` installeras med `--save-exact` som devDependency, och skriptet `media:hero` läggs till. 5.1, "Beviset för UI-paketen" (gäller också 1.12), "Bara i 1.12", "Mutationerna i 1.12" och "Undantag i 1.12" (D79, D82, D83, D85, D89, D90). D91: blanktecken normaliseras i testet av preload-raden, regel 3 gäller bara strängar som används som klasser, H66 och H67 för leden i `??`, och `-pix_fmt yuv420p`, källans relativa sökväg och filordningen i `make-hero.mjs`. Byggaren lämnade tillbaka 1.12 före commit 2026-11-24, och K31 och hela beviset kördes efter D91: kodcommit 3ebdf6f, alla loggar gröna med `KÖRDA: 67 AV 67`, och användaren godkände loopen 2026-11-24 (avsnitt 12, "Hero 1.12"). Granskningen av 3ebdf6f underkände 1.12 på en blockerande bugg: pausknappen fastnade på `Pausa bakgrundsvideon` när videon monterades om (LARDOMAR 2026-11-24, P5, 1.12). **Andra varvet (D93)** rättade den (`HeroVideo` äger `paused`), tog användarens beslut A17 (`Logga in` i heron och sidhuvudet i stället för `Testa demon`; `/demo` och `DemoPlaceholderPage` togs bort), granskningens fynd märkta `nästa uppgift` (testet för `matchMedia` i första tillståndet, H68; förladdningen godtogs som kostnad) och de som flyttades hit från 1.13: autoplay (`muted` som attribut och `play()` vid montering) och fynden från 1.5b (lat 404, `fallback`, `variant`, ingen `<nav>`). Andra varvets bevis kördes 2026-11-24 med `<k>` 0595c9e och `<H>` 90c409d: alla loggar var gröna med `K29-FILER EXIT=0` (`N=10`) och `KÖRDA: 91 AV 91`, och `media-sha` gav samma summor som `k31-20261124T115447.log` (avsnitt 12, "Hero 1.12"). Första varvet är ersatt. Omgranskningen av andra varvet underkände 1.12 på ett tillgänglighetsfel (WCAG 1.4.10): vid 320×640 i Chrome gav `/` och `/finns-inte` `scrollWidth` 327, eftersom `Logga in` i sidhuvudet stod direkt mot logotypen, bröts över två rader och klipptes; specen var orsaken (LARDOMAR 2026-11-24, P5, 1.12 andra varvet). **Tredje varvet (D95)** ändrar bara klasser och tester: `gap-4` i `HEADER_BASE`, `shrink-0` i `LOGO_LINK_BASE` och `LOGIN_WRAPPER`, `LOGO_SIZE = 'max-sm:h-8'` på logotypen och `whitespace-nowrap` i `LOGIN_INACTIVE` (5.7, 7.1); testet av tabbordningen på `/` (7.1, fyndet märkt `nästa uppgift`); H94 och H95; och loggarna `bredd-320` och `bredd-320-fore` (5.1, "Bara i 1.12"). Andra varvets bevis är därmed ersatt. Tredje varvets bevis kördes 2026-11-24 med `<k>` och `<H>` 43115bc, efter rättelserna i D96 och D97: alla loggar var gröna med `FEL: 0` i `bredd-320`, `FEL: 8` och `EXIT=1` i `bredd-320-fore`, `Tests  395 passed (395)`, `K29-FILER EXIT=0` och `KÖRDA: 94 AV 94` (avsnitt 12, "Hero 1.12"). Villkoren nedan gällde tredje varvet. Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när: (1) `content.ts` (bara `HERO`, utan `primaryCta`), `heroMedia.ts`, `sections/Hero.tsx`, `PauseIcon.tsx`, `PlayIcon.tsx`, `LandingPage.tsx`, `src/test/stubMatchMedia.ts`, `components/layout/LoginButton.tsx`, `SiteHeader.tsx`, `App.tsx` (utan `/demo`) och preload-raden i `index.html` har innehållet i 5.7 och 7.1 ordagrant, med klasserna från tredje varvet; `DemoPlaceholderPage.tsx` och dess testfil finns inte; `MessagePage.tsx` och `Logo.tsx` är oförändrade; (2) `content.test.ts`, `heroMedia.test.ts`, `Hero.test.tsx`, `PauseIcon.test.tsx`, `PlayIcon.test.tsx`, `stubMatchMedia.test.ts`, `LoginButton.test.tsx`, `SiteHeader.test.tsx`, `MessagePage.test.tsx`, `LandingPage.test.tsx`, `App.test.tsx` och `tests/media-files.test.ts` innehåller testen i 5.7, 7.1, "Testerna i 1.12" (med tilläggen i andra och tredje varvet, bland dem `logotypen är mindre under sm`, `Tab går i specens ordning genom sidhuvudet och heron` och, i `Hero.test.tsx`, `Logga in kommer före Se hur det fungerar` (D97)), och avsnitt 8 med namnen ordagrant och klasslistorna som literaler; (3) loggarna `kod-oforandrad`, `k8`, `k9`, `k10`, `css-gradient`, `bredd-320`, `k11`, `k29`, `k8b`, `k9b`, `media-sha`, `anvandarnamn` och `mutationer` från tredje varvet finns i `.scratch/1.12/` och uppfyller kraven i "Beviset för UI-paketen" och "Bara i 1.12", med `logrun`:s rubrikrader, samma `HEAD`, `ÄNDRADE: 0` och `EXIT=<kod>` sist, och Kodkravet gäller med `<k>` = tredje varvets sista commit under `web/`; `bredd-320` har `ok` på varje rad för `/` och `/finns-inte` vid 320 px och `FEL: 0`, och `bredd-320-fore` (bygget av 0595c9e, undantaget från kravet på samma `HEAD`) har `SCROLLWIDTH` över 320 för båda sidorna, `FEL:` minst 1 och `EXIT=1`; `media-sha` ger samma tre summor som `k31-20261124T115447.log`, så `k18`, `k31`, `k31-utan-kalla`, `k31-fel-fil` och `k21` från första varvet gäller och kördes inte om (mediefilerna ändrades inte); (4) `k29` har en `--coverage.include` för var och en av de tio filerna i urvalet för 1.12 andra varvet i 5.1 (urvalet är detsamma i tredje varvet), `k29_filer` (D89) med `N=10` gav `K29-FILER EXIT=0`, och varje otäckt rad är avgjord; (5) `mutationer` har diffbasen 09585fd, `REGEL UTAN ID: 0` med bara undantagen i "Undantag i 1.12", undantagstabellen läst enligt D92, `ÖVERLEVDE: 0`, `KÖRDA: 94 AV 94` (H1–H96 utan H17 och H18, D95, D96), och egen testfil och `FALL "<fallsträng>": ja` för varje post (H95 med fallet `Logga in kommer före Se hur det fungerar` i `Hero.test.tsx`, D97); körd med `timeout 240` per post och `timeout 28800` för skriptet, utan någon post med EXIT=124 (5.1, "Tidsgränser", D97); en körning med 124 är ogiltig och körs om i sin helhet; (6) användaren har sett loopen med K24 och godtagit övergången, och svaret finns i `.scratch/1.12/loop-besked-<tidsstämpel>.txt` (avsnitt 8, D90; uppfyllt 2026-11-24, gäller också andra och tredje varvet, eftersom videon och filerna inte ändrades); (7) arkitekten har fört in utfallen i avsnitt 12 med en rad per K-id (`grep -nE '^[|] K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` ger 0 träffar) och en rad "Hero 1.12", och `grep -nE "redovisas när\|Okört\|Okörd\|körs igen\|skriven okörd\|skrivna okörda" docs/ARKITEKTUR.md` ger ingen träff som gäller 1.12 utom den här raden. Commit gjord. | `sections/Hero.tsx` (+ test), `heroMedia.ts` (+ test), `content.ts` (+ test; bara `HERO`), `icons/PauseIcon.tsx` och `icons/PlayIcon.tsx` (+ test), `src/test/stubMatchMedia.ts` (+ test), `components/layout/LoginButton.tsx` (+ test, andra varvet), `scripts/media/make-hero.mjs`, skriptet `media:hero`, `scripts/media/README.md`, `tests/media-files.test.ts`, hero-filerna, paketet `ffmpeg-static`; tar bort `features/demo/DemoPlaceholderPage.tsx` (+ test) | `LandingPage`, `SiteHeader`, `MessagePage` och `App.tsx` (1.5b, `SiteHeader` och `App.tsx` ändrades här), `Button`/`ButtonLink` (1.9), `tokens.css` (1.7), användarens video (A16, utanför repot) |
| 1.13 | **Så fungerar det, lazy-laddad.** Kördes efter att 1.12 var godkänd. Första varvets bevis kördes 2026-11-25 med `<k>` och `<H>` 861ea17: alla loggar var gröna med `Tests  432 passed (432)`, `K29-FILER EXIT=0` (`N=7`), fem rätta rader i `k29-kontroll-prov` och `KÖRDA: 42 AV 42` (avsnitt 12, "Så fungerar det 1.13"). Granskningen av 861ea17 underkände 1.13 på ett fel i specen: en ny flik i Chrome med `/#sa-fungerar-det` öppnade sidan högst upp (`scrollY` 0, omslaget vid `top` 800), eftersom webbläsaren försöker rulla till fragmentet innan React har skapat omslaget, och D92 hade tagit bort omrullningen (LARDOMAR 2026-11-25, P5, 1.13). Granskaren hittade inte heller någon logg för självtestet `PROBE=1` som D98 kräver. **Andra varvet (D99):** `LandingPage` rullar en gång vid montering till elementet med `id` lika med hashen (7.2, "Rullningen till ankaret"); fyra nya test i `LandingPage.test.tsx` (7.2, "Testerna i 1.13"); S53–S58, alltså m = 48; loggarna `detektor-prov` (D98), `ankare`, `ankare-fore`, `d-id` och `d-id-fore` (5.1, "Bara i 1.13"); och ankarlänkarna i footern som vanliga `<a>` (7.8, gäller 1.19). Diffbasen för mutationerna var fortfarande 43115bc. Andra varvets bevis kördes 2026-11-25 med `<k>` och `<H>` 36dc8cb: alla loggar var gröna med `Tests  436 passed (436)`, `K29-FILER EXIT=0` (`N=7`), `ankare` med `FEL: 0`, `ankare-fore` med `FEL: 2` och `EXIT=1`, `detektor-prov` med `REGEL UTAN ID: 1`, `d-id` med `EXIT=0`, `d-id-fore` med `EXIT=1` och `KÖRDA: 48 AV 48` i `mutationer-20261125T221631.log`; två tidigare mutationsloggar samma dag var ogiltiga (vänteläge respektive stoppad före första posten) och ersattes (avsnitt 12, "Så fungerar det 1.13"). Första varvets bevis är ersatt. Villkoren nedan gällde andra varvet. Avsnitt 6.9 (`LazySection` ordagrant) och 7.2 med filerna och "Testerna i 1.13" (D92): `content.ts` fick `SectionId`, `Step`, `HOW_IT_WORKS_TITLE` och `STEPS` (inte `SECTION_IDS`), `HowItWorks.tsx`, stegikonerna och `LandingPage` med `LazySection`. Granskningens fynd från 1.5b märkta `nästa uppgift` (LARDOMAR 2026-11-24): `k29_filer` med `files?` och provet med N = 1 (5.1, "Provet i 1.13"). Autoplayen och testen för lat laddning, `fallback`, `variant` och "ingen `<nav>`" flyttades till 1.12 andra varvet (D93). 5.1, "Beviset för UI-paketen", "Mutationerna i 1.13" och "Undantag i 1.13", och läsningen av undantagstabellen (D92). Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när (andra varvet, D99): (1) `LazySection.tsx`, `HowItWorks.tsx`, `content.ts`, `LoginIcon.tsx`, `ChoosePremiseIcon.tsx`, `BookIcon.tsx` och `LandingPage.tsx` hade innehållet i 6.9 och 7.2 ordagrant, `LandingPage.tsx` med effekten från D99; `App.tsx`, `MessagePage.tsx`, `SiteHeader.tsx` och `Hero.tsx` var oförändrade; (2) testfilerna innehöll testen i 7.2, "Testerna i 1.13", med de fyra testen från D99 i `LandingPage.test.tsx`, med namnen ordagrant och klasslistorna som literaler; (3) loggarna i tabellen i "Beviset för UI-paketen" samt `k29-n1`, `k29-kontroll-prov`, `detektor-prov`, `ankare`, `d-id` och `d-id-fore` från andra varvet fanns i `.scratch/1.13/` med `logrun`:s rubrikrader, samma `HEAD`, `ÄNDRADE: 0` och `EXIT=<kod>` sist, och Kodkravet gällde med `<k>` = andra varvets sista commit under `web/` (36dc8cb); `ankare` hade `ok` i alla fem fallen och `FEL: 0`, och `ankare-fore` (bygget av 861ea17, undantagen från kravet på samma `HEAD`) hade `fel` i fallet `ny-flik`, `FEL: 2` och `EXIT=1`; (4) `k29` hade en `--coverage.include` för var och en av filerna i urvalet för 1.13 i 5.1, `k29_filer` med `N=7` gav `K29-FILER EXIT=0`, och ingen rad var otäckt; `k29-kontroll-prov` uppfyllde kraven i "Provet i 1.13"; (5) `mutationer` hade diffbasen 1.12:s sista kodcommit (tredje varvet, 43115bc, D95), `REGEL UTAN ID: 0` med bara undantagen i "Undantag i 1.13", `UNDANTAGSTABELL: 3 undantag`, `ÖVERLEVDE: 0`, `KÖRDA: 48 AV 48` (S1–S42 och S53–S58), ingen post med EXIT=124 (D97), och egen testfil och `FALL "<fallsträng>": ja` för varje post; skriptet följde reglerna från D98, och `detektor-prov` hade en rad som slutar med `-> SAKNAR ID` och `REGEL UTAN ID: 1`; (6) `d-id` gav `BARA I PLAN: -`, `BARA I ARKITEKTUR: -` och EXIT=0, och `d-id-fore` gav `D97` på raden `BARA I ARKITEKTUR:` och EXIT=1; (7) arkitekten har fört in utfallen i avsnitt 12 med en rad per K-id (`grep -nE '^[|] K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` ger 0 träffar), raden "Så fungerar det 1.13" har andra varvets bevis som gällande och första varvets märkt som ersatt, och `grep -nE "redovisas när\|Okört\|Okörd\|körs igen\|skriven okörd\|skrivna okörda\|skrivet okört" docs/ARKITEKTUR.md` ger ingen träff som gäller 1.13 utom den här raden. Commit gjord. | `LazySection.tsx` (+ test), `sections/HowItWorks.tsx` (+ test), `icons/LoginIcon.tsx`, `icons/ChoosePremiseIcon.tsx` och `icons/BookIcon.tsx` (+ test), `SectionId`, `Step`, `HOW_IT_WORKS_TITLE` och `STEPS` i `content.ts` | `LandingPage` (1.5b, 1.12), `Skeleton` (1.10), `content.ts` och `Hero` (1.12 tredje varvet) |
| 1.14 | **Lokalerna, lazy-laddad, med lokalbilderna.** Kördes efter att 1.13 var godkänd. Beviset kördes 2026-11-25 med `<k>` och `<H>` affaa14 (`k18`, `k18-muxer` och `k22` före commit, mot 9804ac4): alla loggar var gröna med `Tests  517 passed (517)`, `K29-FILER EXIT=0` (`N=4`), 27 bilder under 153600 byte och samma 27 summor i `media-sha`, `ankare` med 24 `ok` och `FEL: 0`, `ankare-fore` med `FEL: 9` och `EXIT=1`, `k22-utan-kalla` med `EXIT=1`, `detektor-prov` med `REGEL UTAN ID: 1`, `d-id` med `EXIT=0` och `KÖRDA: 66 AV 66` i `mutationer-20261125T235505.log`, med datorn vaken under körningen (avsnitt 12, "Lokalerna 1.14"). Granskningen av affaa14 (2026-11-26) underkände 1.14 på ett fel i specen: i Chrome gav `route.abort()` på `Premises-*.js` (och `HowItWorks-*.js`) React Routers `Unexpected Application Error!` med en `TypeError` på engelska, och heron, sidhuvudet och `<h1>` försvann (LARDOMAR 2026-11-26, P5, 1.14, blockerande). Första varvets bevis är därmed underkänt. **Andra varvet (D105):** `LazySection` får felgränsen `LoadErrorBoundary` och felrutan (6.9), `App.tsx` får `errorElement: <RouteErrorPage />` och `RouteErrorPage.tsx` skapas (5.7, 7.9), `LandingPage.tsx` får `SCROLL_WAIT_MS` (7.3); testen i 7.3, "Testerna i 1.14" (andra varvet); P67–P89, alltså m = 89; K29-urvalet med `N=7`; loggarna `chunkfel` och `chunkfel-fore` och den ändrade `oforandrade` (5.1, "Bara i 1.14"). Diffbasen för mutationerna var fortfarande 36dc8cb. Byggarens förprov av `chunkfel` gav `fel` i fallet `aldrig`, eftersom räkningen också tog med Playwrights egna lyssnare; räkningen begränsades till appens observatör och lyssnare (D106). Andra varvets bevis kördes 2026-11-26 med `<k>` 4ce258c och `<H>` 822bdbe: alla loggar var gröna med `Tests  535 passed (535)`, `K29-FILER EXIT=0` (`N=7`), `ankare` med 24 `ok`, `chunkfel` med 7 `ok` och `FEL: 0`, `chunkfel-fore` med `FEL: 7` och `EXIT=1`, `ankare-fore` med `FEL: 9`, `k22-utan-kalla` med `EXIT=1`, `detektor-prov` med `REGEL UTAN ID: 1`, `d-id` med `EXIT=0` och `KÖRDA: 89 AV 89` i `mutationer-20261126T103359.log`, med datorn vaken under körningen (avsnitt 12, "Lokalerna 1.14"). Första varvets bevis är ersatt. Villkoren nedan gällde andra varvet. Första bygget (kodcommit 7b2a0a9) stoppades av byggaren 2026-11-25: i `ankare` stod `#lokalerna` vid `TOP -100` (1280×800), eftersom D99 rullade innan `Så fungerar det` ovanför hade laddat, och fallet blev `ok` bara genom ledet `SCROLLY` = `MAX`. `LandingPage` rullar därför när inget omslag har `aria-busy="true"`, och avbryter om användaren hinner rulla, tabba eller klicka först (7.3, "Rullningen till ankaret från 1.14", D102); `ankare` mäter i tre fönster med kravet `top` = `scroll-margin-top` ±1, och `ankare-fore` körs mot 7b2a0a9. Loggarna mot 7b2a0a9 är ersatta. Koden för D102 (68df7dc) stoppade i beviset på två punkter (D103): regel 5 träffade strängen `'[aria-busy="true"]'`, och P53 överlevde, eftersom båda lata modulerna laddade i samma omgång i jsdom. Detektorn hoppar därför över strängar för regel 5, och testet `rullar först när de lata sektionerna har laddat` håller tillbaka `Så fungerar det` med en grind; `LandingPage.tsx` ändrades inte, men testfilen gjorde det, så `<k>` blev affaa14675fc8ff393a1a0055e657354a5af7e34, commiten med det ändrade testet. Avsnitt 6.9 (`ResponsiveImage` ordagrant), 7.3 med filerna och "Testerna i 1.14" (värdena enligt D28), avsnitt 8 för lokalbilderna ("Platshållarna i 1.14", SVG-källorna ordagrant och "Lokalbilderna i `media-files.test.ts`") och README:n för 1.14 (D101). K18, K22. 5.1, "Beviset för UI-paketen", "Bara i 1.14", "Mutationerna i 1.14" och "Undantag i 1.14" (D79, D82, D98, D101, D102, D103, D105, D106), med `timeout 240` per post och `timeout 28800` för skriptet (D97) och datorn vaken under `mutationer` (D100). Diffbasen för mutationerna är 1.13:s sista kodcommit 36dc8cb1f50994a2fe051e4b56306aad3878e00a. Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när (andra varvet, D105): (1) `ResponsiveImage.tsx`, `Premises.tsx`, `content.ts` (typerna och `PREMISES_TITLE` och `PREMISES`), `LandingPage.tsx` (hela filen i 7.3: lat `Premises`, `<LazySection id="lokalerna" …>` efter `sa-fungerar-det`, `scrollToHashWhenLoaded` i stället för D99:s effekt och `SCROLL_WAIT_MS`), `LazySection.tsx` (hela filen i 6.9, med `LoadErrorBoundary` och felrutan), `App.tsx` (5.7, med `errorElement: <RouteErrorPage />`), `RouteErrorPage.tsx` (5.7), `make-placeholders.mjs`, skriptet `media:placeholders` i `package.json`, de tre SVG-källorna och avsnittet `## make-placeholders.mjs` i `scripts/media/README.md` hade innehållet i 5.7, 6.9, 7.3 och avsnitt 8 ordagrant; loggen `oforandrade` gav EXIT=0 för filerna som 7.3 räknar upp som oförändrade; (2) `ResponsiveImage.test.tsx`, `Premises.test.tsx`, det utökade `content.test.ts`, `LazySection.test.tsx`, `LandingPage.test.tsx`, `App.test.tsx`, `RouteErrorPage.test.tsx` och `tests/media-files.test.ts` innehöll testen i 6.9, 7.3 ("Testerna i 1.14", med andra varvets test) och avsnitt 8 med namnen ordagrant och klasslistorna som literaler; (3) loggarna i tabellen i "Beviset för UI-paketen" och i "Bara i 1.14" fanns i `.scratch/1.14/` med `logrun`:s rubrikrader och `EXIT=<kod>` sist, och uppfyllde kraven där; alla utom `k18`, `k18-muxer`, `k22` (före commit i första varvet), `k22-utan-kalla`, `ankare-fore` och `chunkfel-fore` (i kopiorna) hade samma `HEAD` (822bdbe) och `ÄNDRADE: 0`, och Kodkravet gällde med `<k>` = 4ce258c721d7921ec17eec0b1404bfd48d7ea9a0; `media-sha` gav samma 27 summor som `k22` i första varvet; `k22-utan-kalla` hade felraden för `sauna.svg`, ingen rad från `git status` och EXIT=1; `ankare` hade 24 rader `ok` (8 fall i 3 fönster) och `FEL: 0`; `ankare-fore` hade `fel` för `ny-flik-lokalerna` och `langsam` vid 1280×800, `FEL: 9` och EXIT=1; `chunkfel` hade `ok` i alla sju fallen (i `aldrig` med `OBS 1 DISC 1 ADD 4 REM 4`, D106), `FEL: 0` och EXIT=0; `chunkfel-fore` (bygget av affaa14) hade `fel` för `premises`, `howitworks` och `404`, `FEL: 7` och EXIT=1; `d-id` hade EXIT=0; (4) `k29` hade en `--coverage.include` för var och en av filerna i urvalet för 1.14 andra varvet i 5.1, `k29_filer` med `N=7` gav `K29-FILER EXIT=0`, och ingen rad var otäckt; (5) `mutationer` hade diffbasen 36dc8cb, `REGEL UTAN ID: 0`, `UNDANTAGSTABELL: 0 undantag` ("Undantag i 1.14": inga), `ÖVERLEVDE: 0`, `KÖRDA: 89 AV 89` (P1–P89), ingen post med EXIT=124, och egen testfil och `FALL "<fallsträng>": ja` för varje post; `detektor-prov` hade en rad som slutar med `-> SAKNAR ID` och `REGEL UTAN ID: 1`; (6) arkitekten har fört in utfallen i avsnitt 12 med en rad per K-id (`grep -nE '^[|] K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` ger 0 träffar): raderna K8–K11 och K29 med andra varvets utfall, och raden "Lokalerna 1.14" med andra varvets bevis som gällande och första varvets märkt som underkänt och ersatt; och `grep -nE "redovisas när\|Okört\|Okörd\|körs igen\|skriven okörd\|skrivna okörda\|skrivet okört" docs/ARKITEKTUR.md` ger ingen träff som gäller 1.14 utom den här raden. Commit gjord. | `sections/Premises.tsx` (+ test), `components/media/ResponsiveImage.tsx` (+ test), `PremiseId`, `PremiseRule`, `Premise`, `PREMISES_TITLE` och `PREMISES` i `content.ts`, `media-src/premises/*.svg`, `public/media/premises/*` (27 filer), `scripts/media/make-placeholders.mjs`, skriptet `media:placeholders`, `features/errors/RouteErrorPage.tsx` (+ test, andra varvet) | `LazySection` och `LandingPage` (1.13, båda ändras här), `App.tsx`, `App.test.tsx` och `MessagePage` (1.5b, `App.tsx` och `App.test.tsx` ändras här), `Card` (1.10), `content.ts`, `media-files.test.ts`, `scripts/media/README.md` och `ffmpeg-static` (1.12, ändras här), Playwright (1.8), `readColorTokens` och `parseHex` (1.7) |
| 1.15 | **För styrelsen, lazy-laddad.** Kördes efter att 1.14 var godkänd. Beviset kördes 2026-11-26 med `<k>` och `<H>` 0d35070: alla loggar var gröna med `Tests  562 passed (562)`, `K29-FILER EXIT=0` (`N=3`), `ankare` med 26 `ok` och `FEL: 0`, `chunkfel` med 8 `ok` och `FEL: 0`, `detektor-prov` med `REGEL UTAN ID: 1`, `d-id` med `EXIT=0` och `KÖRDA: 34 AV 34` i `mutationer-20261126T115057.log`, med datorn vaken under körningen. Andra sessioner körde tester på datorn under `mutationer`; avvikelsen godtogs utan omkörning, med skälen i avsnitt 12, "För styrelsen 1.15". Villkoren nedan gällde den körningen. Avsnitt 7.4 med filerna och "Testerna i 1.15", och `BoardIllustration` och `ForBoardContent` i 3.1 (D107). 5.1, "Beviset för UI-paketen", "Bara i 1.15", "Mutationerna i 1.15" och "Undantag i 1.15" (D79, D82, D83, D97, D98, D100, D103, D107), med `timeout 240` per post och `timeout 28800` för skriptet (D97) och datorn vaken under `mutationer` (D100). `ankare` (D102) och `chunkfel` (D105, D106) utökas med `För styrelsen` (D107). Diffbasen för mutationerna är 1.14:s sista kodcommit 4ce258c721d7921ec17eec0b1404bfd48d7ea9a0. Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när: (1) `ForBoard.tsx`, `content.ts` (`BoardIllustration`, `ForBoardContent` och `FOR_BOARD`) och `LandingPage.tsx` (lat `ForBoard` och `<LazySection id="for-styrelsen" … minHeightClass="min-h-[50rem]" />` direkt efter `lokalerna`) hade innehållet i 7.4 ordagrant, och loggen `oforandrade` gav EXIT=0 för filerna som 7.4 räknar upp som oförändrade; (2) `ForBoard.test.tsx`, det utökade `content.test.ts` och det utökade `LandingPage.test.tsx` innehöll testen i 7.4, "Testerna i 1.15", med namnen ordagrant och klasslistorna som literaler; (3) loggarna i tabellen i "Beviset för UI-paketen" och i "Bara i 1.15" fanns i `.scratch/1.15/` med `logrun`:s rubrikrader, samma `HEAD` (0d35070), `ÄNDRADE: 0` och `EXIT=<kod>` sist, och uppfyllde kraven där; Kodkravet gällde med `<k>` = 0d35070ba905af367dfa1faf109f033f733c443f; `ankare` hade 26 rader `ok` (de 24 från 1.14 och `ny-flik-for-styrelsen` vid `1280x400` och `390x700`) och `FEL: 0`; `chunkfel` hade `ok` i alla åtta fallen (i `aldrig` med `OBS 1 DISC 1 ADD 4 REM 4`), `FEL: 0` och EXIT=0; `d-id` hade EXIT=0; (4) `k29` hade en `--coverage.include` för var och en av filerna i urvalet för 1.15 i 5.1, `k29_filer` med `N=3` gav `K29-FILER EXIT=0`, och ingen rad var otäckt; (5) `mutationer` hade diffbasen 4ce258c, `REGEL UTAN ID: 0`, `UNDANTAGSTABELL: 0 undantag` ("Undantag i 1.15": inga), `ÖVERLEVDE: 0`, `KÖRDA: 34 AV 34` (B1–B34), ingen post med EXIT=124, och egen testfil och `FALL "<fallsträng>": ja` för varje post; `detektor-prov` hade en rad som slutar med `-> SAKNAR ID` och `REGEL UTAN ID: 1`; vakenhållningens loggar uppfyllde kraven i 5.1 ("Vänteläge"); (6) arkitekten har fört in utfallen i avsnitt 12 med en rad per K-id (`grep -nE '^[|] K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` ger 0 träffar): raderna K8–K11 och K29, och en rad "För styrelsen 1.15"; och `grep -nE "redovisas när\|Okört\|Okörd\|körs igen\|skriven okörd\|skrivna okörda\|skrivet okört" docs/ARKITEKTUR.md` ger ingen träff som gäller 1.15 utom den här raden. Commit gjord. | `sections/ForBoard.tsx` (+ test), `BoardIllustration`, `ForBoardContent` och `FOR_BOARD` i `content.ts` | `LazySection` (1.13, 1.14), `LandingPage` och `content.ts` (1.14, ändras här), `Badge` (1.10) |
| 1.16 | **Mobilappen, lazy-laddad, och den delade illustrationen.** Kördes efter att 1.15 var godkänd. Beviset kördes 2026-11-26 med `<k>` och `<H>` 15cfc5b: alla loggar var gröna med `Tests  590 passed (590)`, `K29-FILER EXIT=0` (`N=5`), `ankare` med 28 `ok` och `FEL: 0`, `chunkfel` med 9 `ok` och `FEL: 0`, `detektor-prov` med `REGEL UTAN ID: 1`, `d-id` med `EXIT=0` och `KÖRDA: 53 AV 53` i `mutationer-20261126T142508.log`, med datorn vaken under körningen. Ett annat projekt belastade datorn under `mutationer`, och användaren valde att köra ändå (regeln ändrades efteråt, D109). Ett test som mutationen inte kunde påverka fallerade vid M16 och lämnades till granskaren som instabilt; det var inte fall för någon post. Båda står i avsnitt 12, "Mobilappen 1.16". Under körningen visade sig två saker i specen vara fel och rättades efteråt: `NotificationExample` fanns inte i `content.ts` och lades in enligt 3.1, och ForBoards oförändrade konstanter gav inga regel 3-träffar (`INTE I DIFFEN`), så M40–M48 är extra-poster. Villkoren nedan gällde den körningen. Avsnitt 7.5 med "Den delade illustrationen", filerna och "Testerna i 1.16", och `MobileAppContent` i 3.1 (D108). `ForBoard.tsx` skrivs om till `IllustrationFigure`, och `ForBoard.test.tsx` ändras uttryckligen enligt 7.5. Granskarens fynd från 1.15 rättas: ytans innehåll och `Badge` får `aria-hidden="true"` (D108). 5.1, "Beviset för UI-paketen", "Bara i 1.16", "Mutationerna i 1.16" och "Undantag i 1.16" (D79, D82, D83, D97, D98, D100, D103, D108), med `timeout 240` per post och `timeout 28800` för skriptet (D97), datorn vaken under `mutationer` (D100) och, enligt regeln före D109, inget annat tungt på datorn under tiden. `ankare` (D102) och `chunkfel` (D105, D106) utökas med `Mobilappen`, som i 1.15 (D107). Diffbasen för mutationerna är 1.15:s sista kodcommit 0d35070ba905af367dfa1faf109f033f733c443f. Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när: (1) `IllustrationFigure.tsx`, `MobileApp.tsx`, `ForBoard.tsx` (versionen i 7.5), `content.ts` (`MobileAppContent` och `MOBILE_APP`) och `LandingPage.tsx` (lat `MobileApp` och `<LazySection id="mobilappen" … minHeightClass="min-h-[45rem]" />` direkt efter `for-styrelsen`) hade innehållet i 7.5 ordagrant, och loggen `oforandrade` gav EXIT=0 för filerna som 7.5 räknar upp som oförändrade; (2) `IllustrationFigure.test.tsx`, `MobileApp.test.tsx`, det ändrade `ForBoard.test.tsx` (bara hjälparen `body` och bytena i 7.5; testnamnen och de förväntade värdena oförändrade), det utökade `content.test.ts` och det utökade `LandingPage.test.tsx` innehöll testen i 7.5, "Testerna i 1.16", med namnen ordagrant och klasslistorna som literaler; (3) loggarna i tabellen i "Beviset för UI-paketen" och i "Bara i 1.16" fanns i `.scratch/1.16/` med `logrun`:s rubrikrader, samma `HEAD` (15cfc5b), `ÄNDRADE: 0` och `EXIT=<kod>` sist, och uppfyllde kraven där; Kodkravet gällde med `<k>` = 15cfc5be82e5c7825456ad66bdcdbd526ec53b30; `ankare` hade 28 rader `ok` (de 26 från 1.15 och `ny-flik-mobilappen` vid `1280x400` och `390x700`) och `FEL: 0`; `chunkfel` hade `ok` i alla nio fallen (i `aldrig` med `OBS 1 DISC 1 ADD 4 REM 4`), `FEL: 0` och EXIT=0; `d-id` hade EXIT=0; (4) `k29` hade en `--coverage.include` för var och en av filerna i urvalet för 1.16 i 5.1, `k29_filer` med `N=5` gav `K29-FILER EXIT=0`, och ingen rad var otäckt; (5) `mutationer` hade diffbasen 0d35070, `REGEL UTAN ID: 0`, `UNDANTAGSTABELL: 0 undantag` ("Undantag i 1.16": inga), `ÖVERLEVDE: 0`, `KÖRDA: 53 AV 53` (M1–M53), ingen post med EXIT=124, och egen testfil och `FALL "<fallsträng>": ja` för varje post; `detektor-prov` hade en rad som slutar med `-> SAKNAR ID` och `REGEL UTAN ID: 1`; vakenhållningens loggar uppfyllde kraven i 5.1 ("Vänteläge"); (6) arkitekten har fört in utfallen i avsnitt 12 med en rad per K-id (`grep -nE '^[|] K[0-9]+-K[0-9]+ ' docs/ARKITEKTUR.md` ger 0 träffar): raderna K8–K11 och K29, och en rad "Mobilappen 1.16"; och `grep -nE "redovisas när\|Okört\|Okörd\|körs igen\|skriven okörd\|skrivna okörda\|skrivet okört" docs/ARKITEKTUR.md` ger ingen träff som gäller 1.16 utom den här raden. Commit gjord. | `sections/MobileApp.tsx` (+ test), `IllustrationFigure.tsx` (+ test), `MobileAppContent` och `MOBILE_APP` i `content.ts` | `LazySection` (1.13, 1.14), `LandingPage`, `content.ts` och `ForBoard.tsx` med test (1.15, ändras här), `Badge` (1.10) |
| 1.17 | **Prisplan, lazy-laddad, och det instabila testet från 1.16.** Kördes efter att 1.16 var godkänd. Beviset kördes 2026-11-29 med `<k>` 9dd51e5 och `<H>` 3f9b94b: alla loggar var gröna med `Tests  616 passed (616)`, `K29-FILER EXIT=0` (`N=3`), `ankare` med 30 `ok` och `FEL: 0`, `chunkfel` med 10 `ok` och `FEL: 0`, `instabil` med `FAILED 0` i alla tio körningarna under last, `instabil-fore` med `EXIT=1`, `instabil-fordrojd` med `EXIT=0`, `finns` med 40 `ok`, `detektor-prov` med `REGEL UTAN ID: 1`, `d-id` med `EXIT=0` och `KÖRDA: 38 AV 38` i `mutationer-20261129T164413.log`, med datorn vaken under körningen (avsnitt 12, "Prisplan 1.17"). Chrome och andra node-processer var igång under körningen; det står som iakttagelse, utan antal. Loggarna mot f0bb40f, f509cfb och 9dd51e5 är ersatta. Villkoren nedan gällde den körningen. Avsnitt 7.6 med "Det som finns och det som läggs till", filerna och "Testerna i 1.17", och `PricingTier` och `PricingContent` i 3.1 (D110). Innehållet enligt F6, märkt som exempel och utan betalningsväg (A10, D27). Nivåerna har ingen knapp och ingen länk (A17, D93). Testet `ger upp efter 10 s om en sektion aldrig laddar` i `LandingPage.test.tsx`, som fallerade vid M16 i `mutationer-20261126T142508.log` fast mutationen inte kunde påverka det (D109), görs stabilt enligt 7.6 (D110): `Premises` laddas före grinden. Första bygget (f0bb40f) klarade målet i alla tio körningarna i `instabil`, men i två körningar föll andra test med `Unable to find role="heading"` (`instabil-20261129T141135.log`). **Från D111** gäller därför testmiljöns gränser för hela sviten: `configure({ asyncUtilTimeout: 5_000 })` i `src/test/setup.ts` och `testTimeout: 20_000` i `vite.config.ts` (7.6, "Testmiljöns tidsgränser"), med testen i `src/test/setup.test.ts`, och testets egna konstanter från D110 tas bort. Loggarna mot f0bb40f är ersatta. Andra bygget (f509cfb) gav `FAILED 0` i körning 2–10, men körning 1 föll på en synkron kontroll av `aria-busy` efter en asynkron laddning (`instabil-20261129T144545.log`). **Från D112** görs varje kontroll av något som sätts i en effekt, efter `find*` eller `waitFor`, i `waitFor` (7.6, "Väntan på det som sätts i en effekt"): två rader i `LandingPage.test.tsx` och en i `App.test.tsx`. Loggarna mot f509cfb är ersatta. Mot 9dd51e5 (D112) var allt grönt utom `k29`: med `N=4` gav den `3 files fully covered.` och `K29-FILER EXIT=1`, eftersom Vitest alltid utesluter setupfiler från täckningen. **Från D113** var urvalet `N=3` utan `setup.ts`, `<k>` var fortfarande 9dd51e5, och loggarna kördes om med samma `HEAD`, 3f9b94b (5.1, "Bara i 1.17"). Varje typ, konstant, funktion och klass som specen säger finns är sökt i diffbasen med loggen `finns` (LARDOMAR 2026-11-29), och en lucka som byggaren hittar lämnas till arkitekten i stället för att fyllas i. 5.1, "Beviset för UI-paketen", "Bara i 1.17", "Mutationerna i 1.17" och "Undantag i 1.17" (D79, D82, D83, D97, D98, D100, D103, D110, D111, D112, D113), med `timeout 240` per post och `timeout 28800` för skriptet (D97), datorn vaken under `mutationer` (D100) och belastning från annat hanterad enligt "Tidsgränser" (D109). `ankare` (D102) och `chunkfel` (D105, D106) utökas med `Prisplan`, som i 1.15 och 1.16 (D107, D108). Diffbasen för mutationerna är 1.16:s sista kodcommit 15cfc5be82e5c7825456ad66bdcdbd526ec53b30. Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när (uppfyllt 2026-11-29): (1) `finns` kördes först före kodningen och, med D111:s och D112:s poster, sist i `finns-20261129T160816.log` (tillåtet enligt D111, eftersom loggen bara läser 15cfc5b) med 40 rader `ok`, `FEL: 0` och EXIT=0; `content.ts` hade inga exporter utöver dem i 3.1 och 7.6 (arkitektens läsning av `^export ` i filen 2026-11-29); (2) `Pricing.tsx`, `content.ts` (`PricingTier`, `PricingContent` och `PRICING` efter `MOBILE_APP`) och `LandingPage.tsx` (lat `Pricing` och `<LazySection id="prisplan" … minHeightClass="min-h-[35rem]" />` direkt efter `mobilappen`) hade innehållet i 7.6, `src/test/setup.ts` och `vite.config.ts` hade innehållet i 7.6, "Testmiljöns tidsgränser" (D111; arkitekten läste båda filerna 2026-11-29), och `oforandrade-20261129T163127.log` gav EXIT=0 för filerna som 7.6 räknar upp som oförändrade; (3) `Pricing.test.tsx`, `src/test/setup.test.ts` (D111), det utökade `content.test.ts`, det ändrade `LandingPage.test.tsx` (de tre nya testen, `afterLoading` med `Prisplan`, testet `ger upp efter 10 s om en sektion aldrig laddar` enligt blocket i 7.6 utan egna gränser, och de två kontrollerna av `aria-busy` i `waitFor`) och `App.test.tsx` (bara kontrollen av `document.title` i `waitFor` och importen av `waitFor`, D112) innehöll testen i 7.6, "Testerna i 1.17"; (4) loggarna i tabellen i "Beviset för UI-paketen" och i "Bara i 1.17" fanns i `.scratch/1.17/` med `logrun`:s rubrikrader och `EXIT=<kod>` sist och uppfyllde kraven där; alla utom `finns`, `instabil-fore` och `instabil-fordrojd` hade `HEAD: 3f9b94b…` och `ÄNDRADE: 0`, och Kodkravet gällde med `<k>` = 9dd51e59792564413c024b49e2d169e89b8daa86 (`kod-oforandrad-20261129T163126.log`, EXIT=0); `ankare` hade 30 rader `ok` (de 28 från 1.16 och `ny-flik-prisplan` vid `1280x400` och `390x700`) och `FEL: 0`; `chunkfel` hade `ok` i alla tio fallen (i `aldrig` med `OBS 1 DISC 1 ADD 4 REM 4`), `FEL: 0` och EXIT=0; `d-id` hade EXIT=0; (5) det instabila testet och hela sviten under last (D111, D112): `instabil-20261129T163322.log` hade `BASELINE … ok`, tio rader `KÖRNING <i> LAST 16 … FAILED 0 GER-UPP passed … ok` med `SVIT` längre än baslinjens, ingen rad `FALLERAT`, `FEL: 0` och EXIT=0; `instabil-fore-20261129T142713.log` (15cfc5b med 1 500 ms fördröjning efter grinden) hade `FÖRDRÖJNING INSATT: 1`, `Unable to find role="heading"`, `1 failed` och EXIT=1; `instabil-fordrojd-20261129T162420.log` (9dd51e5 med samma fördröjning) hade `FÖRDRÖJNING INSATT: 1`, `1 passed`, ingen rad med `failed` och EXIT=0; (6) `k29-20261129T164316.log` hade en `--coverage.include` för var och en av filerna i urvalet för 1.17 i 5.1, `k29_filer` med `N=3` gav `K29-FILER EXIT=0` (D113), och ingen rad var otäckt; (7) `mutationer-20261129T164413.log` hade diffbasen 15cfc5b, `REGEL UTAN ID: 0`, `UNDANTAGSTABELL: 0 undantag`, `ÖVERLEVDE: 0`, `KÖRDA: 38 AV 38` (Q1–Q38), ingen post med EXIT=124 eller `EJ KÖRD`, egen testfil och `FALL "<fallsträng>": ja` för varje post, och de `TESTNAMN` arkitekten läste var test som postens mutation kan påverka (D109); `DIFF_FILES` utan `setup.ts` godkändes (D113); `detektor-prov` hade en rad som slutar med `-> SAKNAR ID` och `REGEL UTAN ID: 1`; vakenhållningens loggar uppfyllde kraven i 5.1 ("Vänteläge"); att annat var igång på datorn står i avsnitt 12 (D109); (8) arkitekten förde in utfallen i avsnitt 12 med en rad per K-id: raderna K8–K11 och K29, och raden "Prisplan 1.17". Commit gjord (kod 9dd51e5). | `sections/Pricing.tsx` (+ test), `PricingTier`, `PricingContent` och `PRICING` i `content.ts`, `src/test/setup.test.ts` (D111); skripten `finns.mjs`, `last.mjs`, `instabil.mjs` och `fordroj.mjs` i den ignorerade `.scratch/1.17/` | `LazySection` (1.13, 1.14), `LandingPage`, `LandingPage.test.tsx` och `content.ts` (1.16, ändras här), `src/test/setup.ts` (1.5, 1.8) och `vite.config.ts` (1.5), båda ändras här (D111), `App.test.tsx` (1.5b, 1.14, ändras här, D112), `Card`, `Badge` (1.10) |
| 1.18 | **Vanliga frågor, lazy-laddad.** Kördes efter att 1.17 var godkänd. Beviset kördes 2026-11-29 med `<k>` och `<H>` 1f2af1b: alla loggar var gröna med `Tests  633 passed (633)`, `K29-FILER EXIT=0` (`N=3`), `ankare` med 33 `ok` och `FEL: 0` (`ny-flik-prisplan` vid 1280×800 med `TOP 16.21875`), `chunkfel` med 11 `ok`, `faq` med 7 `ok`, `faq-prov` med `FEL: 7` och `EXIT=1`, `instabil` med `FAILED 0` i alla tio körningarna under last, `finns` med 37 `ok`, `oforandrade` med de sex filerna, `detektor-prov` med `REGEL UTAN ID: 1`, `d-id` med `EXIT=0` och `KÖRDA: 29 AV 29` i `mutationer-20261129T180306.log`, med datorn vaken under körningen (avsnitt 12, "Vanliga frågor 1.18"). Annat var igång på datorn under körningen; det står som iakttagelse, utan antal. Villkoren nedan gällde den körningen. Avsnitt 7.7 med "Det som finns och det som läggs till", filerna, "Testerna i 1.18" och "Accordion i Chrome", och `FaqItem` och `FaqContent` i 3.1 (D114). Frågorna och svaren var tabellens i 7.7, tecken för tecken. Svaret på `logga-in` nämnde BankID och att den som vill prova utan BankID kan logga in som boende eller som styrelse i demoföreningen när inloggningen öppnar, som ren text i ett `<p>` utan länk och utan knapp (F10 besvarad med (a), A17, D93). `Accordion` användes oförändrad med `headingLevel={3}`, alla stängda från början (6.8, D85). Testmiljöns gränser från 1.17 gällde (D111), och kontroller av det som sätts i en effekt görs i `waitFor` (D112). Varje typ, konstant, funktion, prop och klass som specen säger finns söktes i diffbasen med loggen `finns` (LARDOMAR 2026-11-29). 5.1, "Beviset för UI-paketen", "Bara i 1.18", "Mutationerna i 1.18" och "Undantag i 1.18" (D79, D82, D83, D91, D97, D98, D100, D103, D113, D114), med `timeout 240` per post och `timeout 28800` för skriptet (D97), datorn vaken under `mutationer` (D100) och belastning från annat hanterad enligt "Tidsgränser" (D109). `ankare` (D102) utökades med `Vanliga frågor` och med `ny-flik-prisplan` i `1280x800`, `chunkfel` (D105, D106) med `Faq`, som i 1.15–1.17 (D107, D108, D110), och `instabil` kördes som i 1.17 (D110). Alla loggar efter commit hade samma `HEAD` (D113). Diffbasen för mutationerna är 1.17:s sista kodcommit 9dd51e59792564413c024b49e2d169e89b8daa86. Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när (uppfyllt 2026-11-29): (1) `finns` kördes före kodningen, `finns-20261129T172638.log` mot 9dd51e5, med 37 rader `ok`, `FEL: 0` och EXIT=0; (2) `Faq.tsx`, `content.ts` (`FaqItem`, `FaqContent` och `FAQ` efter `PRICING`) och `LandingPage.tsx` (lat `Faq` och `<LazySection id="vanliga-fragor" … minHeightClass="min-h-[55rem]" />` direkt efter `prisplan`) hade innehållet i 7.7, och `oforandrade-20261129T174700.log` gav exakt de sex raderna i 5.1, "Bara i 1.18", och EXIT=0; (3) `Faq.test.tsx`, det utökade `content.test.ts` och det ändrade `LandingPage.test.tsx` (de tre nya testen och `afterLoading` med `Vanliga frågor` och den nya kommentaren) innehöll testen i 7.7, "Testerna i 1.18", med frågorna och svaren som literaler (testnamnen syns i `TESTNAMN`-raderna i `mutationer-20261129T180306.log`); (4) loggarna i tabellen i "Beviset för UI-paketen" och i "Bara i 1.18" fanns i `.scratch/1.18/` med `logrun`:s rubrikrader och `EXIT=<kod>` sist och uppfyllde kraven där; alla utom `finns` hade `HEAD: 1f2af1b…` och `ÄNDRADE: 0` (`faq-prov` i kopian av `<k>`), och Kodkravet gällde med `<k>` = 1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf (`kod-oforandrad-20261129T174658.log`, EXIT=0); `ankare-20261129T174723.log` hade 33 rader `ok` (de 30 från 1.17, `ny-flik-prisplan` vid `1280x800` och `ny-flik-vanliga-fragor` vid `1280x400` och `390x700`) och `FEL: 0`; `chunkfel-20261129T174817.log` hade `ok` i alla elva fallen (i `aldrig` med `OBS 1 DISC 1 ADD 4 REM 4`), `FEL: 0` och EXIT=0; `faq-20261129T174849.log` hade `ok` i alla sju fallen, `FEL: 0` och EXIT=0, och `faq-prov-20261129T180229.log` raden `1`, `FALL stangd …` med `fel`, `FEL: 7` och EXIT=1; `d-id-20261129T180147.log` hade EXIT=0; (5) `instabil-20261129T174925.log` hade `BASELINE … ok`, tio rader `KÖRNING <i> LAST 16 … FAILED 0 GER-UPP passed … ok` med `SVIT` längre än baslinjens, ingen rad `FALLERAT`, `FEL: 0` och EXIT=0; (6) `k29-20261129T180109.log` hade en `--coverage.include` för var och en av filerna i urvalet för 1.18 i 5.1, `k29_filer` med `N=3` gav `K29-FILER EXIT=0`, och ingen rad var otäckt; (7) `mutationer-20261129T180306.log` hade diffbasen 9dd51e5, `REGEL UTAN ID: 0`, `UNDANTAGSTABELL: 0 undantag`, `ÖVERLEVDE: 0`, `KÖRDA: 29 AV 29` (Y1–Y29), ingen post med EXIT=124 eller `EJ KÖRD`, egen testfil och `FALL "<fallsträng>": ja` för varje post, och de `TESTNAMN` arkitekten läste var test som postens mutation kan påverka (D109); `detektor-prov-20261129T180146.log` hade en rad som slutar med `-> SAKNAR ID` och `REGEL UTAN ID: 1`; vakenhållningens loggar uppfyllde kraven i 5.1 ("Vänteläge"); att annat var igång på datorn står i avsnitt 12 (D109); (8) arkitekten förde in utfallen i avsnitt 12 med en rad per K-id: raderna K8–K11 och K29, och raden "Vanliga frågor 1.18". Commit gjord (kod 1f2af1b). | `sections/Faq.tsx` (+ test), `FaqItem`, `FaqContent` och `FAQ` i `content.ts`; skriptet `faq.mjs` i den ignorerade `.scratch/1.18/` | `LazySection` (1.13, 1.14), `Accordion` och `ChevronDownIcon` (1.11), `LandingPage`, `LandingPage.test.tsx`, `content.ts` och `content.test.ts` (1.17, ändras här), testmiljöns gränser i `src/test/setup.ts` och `vite.config.ts` (1.17, D111), skripten i `.scratch/1.17/` (1.17) |
| 1.18b | **Ta bort mobilappen och prisplanen (A18, A19).** Kördes efter att 1.18 var godkänd. Frågan om `kostnad` besvarade användaren 2026-11-30 med (a) (F13): frågan står kvar med svaret `Grannbo är ett portfolioprojekt, och det går inte att betala för något.` Beviset kördes 2026-11-30 med `<k>` och `<H>` 3b63c27: loggarna var gröna med `Tests 592 passed (592)` och `Test Files 45 passed (45)`, `K29-FILER EXIT=0` (`N=2`), `ankare` med 32 `ok` och `FEL: 0`, `chunkfel` med 9 `ok`, `faq` med 7 `ok`, `faq-prov` med `FEL: 7` och `EXIT=1`, `borta` utan rad och `EXIT=1`, `borta-test` med raderna 209–213, 218 och 219, `finns` med 49 `ok`, `detektor-prov` med `REGEL UTAN ID: 1` och `KÖRDA: 8 AV 8` i `mutationer-20261130T222118.log`, med datorn vaken under körningen; `instabil` gav i första körningen `fel` och kördes om med det ändrade skriptet enligt D116 med `FEL: 0`, och `d-id` kördes före D116 och kräver en ny körning med D116 i planen (avsnitt 12, "Borttagningen 1.18b"). Villkoren nedan gällde den körningen. Avsnitt 7.12 med "Det som finns och det som läggs till", besluten om det som blir kvar, filerna och "Testerna i 1.18b", 3.1 utan `NotificationExample`, `MobileAppContent`, `PricingTier`, `PricingContent`, `'mobilappen'` och `'prisplan'`, 4.4 och 4.6 utan `--radius-xl`, 7.7 med åtta frågor och 7.8 utan länkarna till Mobilappen och Prisplan (D115). `MobileApp.tsx`, `Pricing.tsx`, deras testfiler och `mobile/README.md` tas bort; `IllustrationFigure` och `Badge variant="accent"` står kvar (D115). Vanliga frågor laddas direkt efter För styrelsen. Svaret på `kostnad` hänvisar inte till prisplanen, och `appen` finns inte (A18, A19, F13). Kravet att sidan inte har några riktiga betalningar står kvar (A19, 7.11). `faq.mjs` med åtta frågor och `<fokus>` = `BODY` (D114). Testmiljöns gränser (D111) och regeln om väntan på det som sätts i en effekt (D112) gäller. Varje typ, konstant, fil och test som specen säger finns söks i diffbasen med `finns` (LARDOMAR 2026-11-29), och att det borttagna är borta visar `borta`, `borta-test`, `css-borta` och `mobile-borta`. 5.1, "Beviset för UI-paketen", "Bara i 1.18b", "Mutationerna i 1.18b" och "Undantag i 1.18b" (D79, D82, D83, D91, D97, D98, D100, D103, D113, D115), med `timeout 240` per post och `timeout 28800` för skriptet (D97), datorn vaken under `mutationer` (D100) och belastning från annat hanterad enligt "Tidsgränser" (D109). `ankare` (D102) utan Mobilappen och Prisplan, med `ny-flik-for-styrelsen` och `ny-flik-vanliga-fragor` i alla tre fönstren och fallen för gamla bokmärken, `chunkfel` (D105, D106) utan `mobileapp` och `pricing`, och `instabil` som i 1.17 (D110) med stderr per körning, `FILER` och de skärpta kraven (D116). Samma `HEAD` för alla loggar efter commit, också när bara `docs/` har ändrats (D113). Diffbasen för mutationerna är 1.18:s sista kodcommit 1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf. Granskningen blockerar bara för buggar, brott mot specen och tillgänglighetsfel (D83). Klar när (uppfyllt 2026-11-30): (1) `finns` kördes före kodningen, `finns-20261130T215033.log` mot 1f2af1b (HEAD fbd4ccf), med 49 rader `ok`, `FEL: 0` och EXIT=0; (2) `content.ts` (med `SectionId` i Prettiers enradsform), `LandingPage.tsx` och `tokens.css` hade innehållet i 7.12, de fyra filerna under `sections/` och `mobile/README.md` var borttagna, `oforandrade-20261130T215900.log` gav exakt raderna i det första blocket i "Bara i 1.18b", `oforandrade-rot-20261130T215903.log` exakt `mobile/README.md` och `mobile-borta-20261130T215905.log` raden `0`, alla med EXIT=0; (3) `content.test.ts`, `Faq.test.tsx` och `LandingPage.test.tsx` hade testen i 7.12, "Testerna i 1.18b"; (4) `borta-20261130T215907.log` gav ingen rad och EXIT=1, `borta-test-20261130T215909.log` exakt raderna i det andra blocket i "Bara i 1.18b" (radnumren 209–213, 218 och 219) och EXIT=0, och `css-borta-20261130T215939.log` raden `0` och EXIT=1; (5) loggarna i tabellen i "Beviset för UI-paketen" och i "Bara i 1.18b" fanns i `.scratch/1.18b/` med `logrun`:s rubrikrader och `EXIT=<kod>` sist och uppfyllde kraven där enligt byggaren och koordinatorn; alla utom `finns` hade `HEAD: 3b63c27…` och `ÄNDRADE: 0` (`faq-prov` i kopian av `<k>`), och Kodkravet gällde med `<k>` = 3b63c2754d1141152724675cab4fa1b4b853b4fd (`kod-oforandrad-20261130T215858.log`, EXIT=0); `ankare-20261130T215940.log` hade 32 rader `ok` och `FEL: 0`; `chunkfel-20261130T220034.log` hade `ok` i alla nio fallen (i `aldrig` med `OBS 1 DISC 1 ADD 4 REM 4`), `FEL: 0` och EXIT=0; `faq-20261130T220102.log` hade `ok` i alla sju fallen, `FEL: 0` och EXIT=0, och `faq-prov-20261130T222045.log` raden `1`, `FALL stangd …` med `fel`, `FEL: 7` och EXIT=1; `d-id-20261130T221951.log` hade EXIT=0 men kördes före D116, och `d-id-20261130T224442.log`, körd mot `<H>` efter att D116 förts in på planens rad 1.18b, hade 19 D-id på båda raderna, `BARA I PLAN: -`, `BARA I ARKITEKTUR: -` och EXIT=0, med `ÄNDRADE: 2` (bara `docs/ARKITEKTUR.md` och `docs/plan.md`, som `d-id` läser; listade i loggen med `git status --porcelain`); (6) `instabil-20261130T222836.log` uppfyllde "Godkänt utfall för `instabil` i 1.18b" i 5.1 (D116): `BASELINE … FILER 45 … ok`, tio rader `KÖRNING <i> LAST 16 … PASSED 592 FAILED 0 FILER 45 … ok` med `SVIT` längre än baslinjens, ingen rad `FALLERAT` eller `SAKNADE FILER`, `FEL: 0` och EXIT=0 (den underkända `instabil-20261130T220134.log` står i avsnitt 12); (7) `k29-20261130T221912.log` hade en `--coverage.include` för `content.ts` och `LandingPage.tsx`, `k29_filer` med `N=2` gav `K29-FILER EXIT=0`, och ingen rad var otäckt; (8) `mutationer-20261130T222118.log` hade diffbasen 1f2af1b, `REGEL UTAN ID: 0`, `UNDANTAGSTABELL: 0 undantag`, `ÖVERLEVDE: 0`, `KÖRDA: 8 AV 8` (Z1–Z8) och ingen post med EXIT=124 eller `EJ KÖRD`, och kraven på egen testfil, `FALL "<fallsträng>": ja` och `TESTNAMN` (D109) var uppfyllda enligt byggaren och koordinatorn; `detektor-prov-20261130T221949.log` hade en rad som slutar med `-> SAKNAR ID` och `REGEL UTAN ID: 1`; vakenhållningens loggar (`vaken-20261130T222112.log`, `mut-vaken.out`) uppfyllde kraven i 5.1 ("Vänteläge"); (9) arkitekten förde in utfallen i avsnitt 12 med en rad per K-id: raderna K8–K11 och K29, och raden "Borttagningen 1.18b". Commit gjord (kod 3b63c27). | - (tar bort `sections/MobileApp.tsx`, `sections/Pricing.tsx` med tester och `mobile/README.md`); testen `SectionId har bara sektionerna som finns` och `main har bara sektionerna som finns, i ordning` | `content.ts`, `content.test.ts`, `LandingPage.tsx`, `LandingPage.test.tsx` och `Faq.test.tsx` (1.18, ändras här), `tokens.css` (1.7, ändras här), skripten i `.scratch/1.18/` (1.18) |
| 1.19 | Avsnitt 7.8, 7.9 (raden enligt F1, A6). Sidan `/integritet` och dess route skapas här. `SiteFooter` läggs till på alla sidor: på `/` i `<LazySection id="sidfot">`, på 404 i `MessagePage` (5.7, D87), på `/integritet` direkt. `/demo` finns inte (A17, D93). | `components/layout/SiteFooter.tsx`, `features/legal/PrivacyPage.tsx` (+ tester) | `App.tsx` (1.5), `LandingPage`, `MessagePage`, `NotFoundPage` (1.5b), `SiteHeader` med `Logga in` (1.12 andra varvet), `LazySection` (1.13), `Logo` (1.8) |
| 1.20 | Avsnitt 8 (`media-credits.md`: `## Media` och `## Typsnitt`), 4.3 (licensen). Klar när: varje mediafil under `web/public/media` har en rad under `## Media` och varje rad har en fil; varje `@fontsource-variable/*`-paket i `dependencies` i `web/package.json` har en rad under `## Typsnitt` med licensen `OFL-1.1` och varje rad har ett paket; båda kontrolleras av `media-credits.test.ts`. Commit gjord. | `docs/media-credits.md`, `tests/media-credits.test.ts` | mediefilerna (1.12, 1.14), typsnittspaketen i `web/package.json` (1.7) |
| 1.21 | Avsnitt 7.10, 7.11, avsnitt 8 för `og-image.jpg`; skriptet och `media-files.test.ts` utökas med den, och `media-credits.md` får dess rad. K22. | `public/robots.txt`, `media-src/og-image.svg`, `public/media/og-image.jpg`, `tests/seo-meta.test.ts`, `tests/support/contentGuard.ts`, `tests/content-guard.test.ts` | `index.html` (1.5), `make-placeholders.mjs` (1.14), `media-files.test.ts` (1.12), `media-credits.md` (1.20), Playwright (1.8) |
| 1.22 | Avsnitt 9.1, K12, K19. | `playwright.config.ts`, `e2e/responsive.spec.ts` | Playwright (1.8), alla sidor (1.5b-1.19) |
| 1.23 | Avsnitt 9.2, K13, K19. | `scripts/lighthouse.mjs`, paketet `lighthouse` | produktionsbygget (1.5) |
| 1.24 | Bara kommandon med status "körd, exit 0" i avsnitt 12 får stå i README. | - | `README.md` (stommen från 1.1, skrivs om med Fas 1-innehåll) |

## 12. Verifieringsstatus (den enda platsen för "körd/okörd")

| Id | Kommando | Status |
|----|----------|--------|
| K1 | `dotnet --list-sdks` | Körd av koordinatorn 2026-11-20 (inte av arkitekten, som saknar skal i det här steget). Utdata ordagrant i blocket under tabellen. .NET 10-SDK finns (A8). |
| K2 | `node -v`, `npm -v` | Körd av koordinatorn 2026-11-20: `v24.19.0`, `11.17.0`. |
| K3 | `dotnet restore Grannbo.slnx --locked-mode` | Körd av byggaren 2026-11-20 i 1.3: EXIT=0, även med `--locked-mode`. Låsta versioner: Serilog.AspNetCore 11.0.0, xunit.runner.visualstudio 4.0.1, Microsoft.NET.Test.Sdk 18.12.0, Microsoft.AspNetCore.Mvc.Testing 10.0.15 (11.0.0 finns bara för net11.0). Testpaketet `xunit.v3.mtp-off` 4.0.3 (D37). |
| K4 | `dotnet build Grannbo.slnx -c Release --no-restore` | Körd av byggaren 2026-11-20 i 1.3: EXIT=0, 0 varningar. |
| K5 | `dotnet format Grannbo.slnx --verify-no-changes --no-restore` | Körd av byggaren 2026-11-20 i 1.3: EXIT=0. `.slnx` gick att läsa. |
| K6 | `dotnet test Grannbo.slnx -c Release --no-build` | Med `xunit.v3` 4.0.3 gav K6 EXIT=1 (felet i D37). Med `xunit.v3.mtp-off` 4.0.3 i en kopia gav den 13/13 godkända och EXIT=0. Körd av byggaren 2026-11-20 i 1.3 med `xunit.v3.mtp-off` 4.0.3 (D37): Passed 13, Failed 0, EXIT=0 (commit 2c7b95c). |
| K7 | `timeout 900 npm ci` | Körd av byggaren 2026-11-20 i 1.5 (commit 0ea4b4a): EXIT=0. |
| K8 | `timeout 300 npm run lint` | 1.5 (2026-11-20, commit 0ea4b4a): EXIT=0, också när den kördes efter K10. 1.7 (2026-11-20, commit 1ac1aef): EXIT=0. 1.8 (2026-11-20, commit e5237ad, `.scratch/logo/`): ingen utdata efter skriptraden, och loggen har ingen exitkod. 1.8 tredje varvet (2026-11-23, HEAD f090452, kodcommit ac4a9c4, `.scratch/logo/r3/`): `k8-20261123T113921.log` och, efter K10 och K29, `k8b-20261123T113940.log` gav `EXIT=0`. 1.9 (2026-11-23, HEAD och kodcommit a7d9587, `.scratch/1.9/`): `k8-20261123T123106.log` och `k8b-20261123T123130.log` gav `EXIT=0`. Granskaren underkände 1.9 2026-11-23 (D80), och den körningen gäller koden före rättningen. 1.9 tredje varvet (2026-11-23, HEAD 79e580b, kodcommit aefaccb, `.scratch/1.9/`): `k8-20261123T172245.log` och `k8b-20261123T172307.log` gav `EXIT=0`; omgången ersattes efter omgranskningen (D83). 1.9 efter omgranskningen (2026-11-23, HEAD 6ee5c1b, kodcommit 8b733b4): `k8-20261123T174240.log` och `k8b-20261123T174301.log` gav `EXIT=0`. 1.10 (2026-11-23, HEAD och kodcommit cb73c11, `.scratch/1.10/`): `k8-20261123T192529.log` och, efter K10 och K29, `k8b-20261123T192554.log` gav `EXIT=0`. 1.11 omgång 1, före rättningen i D88 (2026-11-23, HEAD 8efd6e8, kodcommit 7d242c3, `.scratch/1.11/`): `k8-20261123T210430.log` och, efter K10 och K29, `k8b-20261123T210503.log` gav `EXIT=0`; omgången ersattes efter granskningen, som hittade buggen i `durationMs` (D88). 1.11 omgång 2, gällande (2026-11-23, HEAD 718728c, kodcommit 1e1c414, `.scratch/1.11/`): `k8-20261123T213205.log` och, efter K10 och K29, `k8b-20261123T213239.log` gav `EXIT=0`. 1.5b första omgången (2026-11-24, HEAD och kodcommit 09585fd, `.scratch/1.5b/`): `k8-20261124T101712.log` och `k8b-20261124T101744.log` gav `EXIT=0`; omgången ersattes, eftersom K29-kontrollen ändrades i D89 och hela beviset kördes om. 1.5b gällande omgång, efter D89 (2026-11-24, HEAD b281b7a, kodcommit 09585fd, `.scratch/1.5b/`): `k8-20261124T110348.log` och, efter K10 och K29, `k8b-20261124T110525.log` gav `EXIT=0`. 1.12 första varvet (2026-11-24, HEAD och kodcommit 3ebdf6f, `.scratch/1.12/`): `k8-20261124T120015.log` och, efter K10 och K29, `k8b-20261124T120111.log` gav `EXIT=0`; varvet ersattes efter granskningen (pausknappen och A17, D93). 1.12 andra varvet, ersatt efter omgranskningen (320 px, WCAG 1.4.10, D95) (2026-11-24, HEAD 90c409d, kodcommit 0595c9e, `.scratch/1.12/`): `k8-20261124T200012.log` och, efter K10 och K29, `k8b-20261124T200054.log` gav `EXIT=0`. 1.12 tredje varvet, gällande (2026-11-24, HEAD och kodcommit 43115bc, `.scratch/1.12/`): `k8-20261124T221828.log` och, efter K10 och K29, `k8b-20261124T222326.log` gav `EXIT=0`. 1.13 första varvet, ersatt efter granskningen (ankaret, D99) (2026-11-25, HEAD och kodcommit 861ea17, `.scratch/1.13/`): `k8-20261125T001434.log` och, efter K10 och K29, `k8b-20261125T001526.log` gav `EXIT=0`. 1.13 andra varvet, gällande (2026-11-25, HEAD och kodcommit 36dc8cb, `.scratch/1.13/`): `k8-20261125T113013.log` och, efter K10 och K29, `k8b-20261125T113231.log` gav `EXIT=0`. 1.14 första varvet, underkänt efter granskningen (chunkfel, D105) (2026-11-25, HEAD och kodcommit affaa14, `.scratch/1.14/`): `k8-20261125T235016.log` och, efter K10 och K29, `k8b-20261125T235218.log` gav `EXIT=0`; loggarna mot 7b2a0a9 (23:07) är ersatta (D102). 1.14 andra varvet, gällande (2026-11-26, HEAD 822bdbe, kodcommit 4ce258c, `.scratch/1.14/`): `k8-20261126T102648.log` och, efter K10 och K29, `k8b-20261126T102920.log` gav `EXIT=0`. 1.15 (2026-11-26, HEAD och kodcommit 0d35070, `.scratch/1.15/`): `k8-20261126T114718.log` och, efter K10 och K29, `k8b-20261126T114955.log` gav `EXIT=0`. 1.16 (2026-11-26, HEAD och kodcommit 15cfc5b, `.scratch/1.16/`): `k8-20261126T125149.log` och, efter K10 och K29, `k8b-20261126T125445.log` gav `EXIT=0`. 1.17, gällande (2026-11-29, HEAD 3f9b94b, kodcommit 9dd51e5, `.scratch/1.17/`): `k8-20261129T163128.log` och, efter K10 och K29, `k8b-20261129T164336.log` gav `EXIT=0`; loggarna mot f0bb40f (14:08), f509cfb (14:43) och 9dd51e5 (16:09) är ersatta (D111, D112, D113). 1.18, gällande (2026-11-29, HEAD och kodcommit 1f2af1b, `.scratch/1.18/`): `k8-20261129T174701.log` och, efter K10 och K29, `k8b-20261129T180133.log` gav `EXIT=0`. 1.18b, gällande (2026-11-30, HEAD och kodcommit 3b63c27, `.scratch/1.18b/`): `k8-20261130T215911.log` och, efter K10 och K29, `k8b-20261130T221935.log` gav `EXIT=0`. Körs igen i varje senare webbuppgift. |
| K9 | `timeout 300 npm run format:check` | 1.5 (2026-11-20, commit 0ea4b4a): EXIT=0, också när den kördes efter K10. 1.7 (2026-11-20, commit 1ac1aef): EXIT=0. 1.8 (2026-11-20, commit e5237ad, `.scratch/logo/`): `All matched files use Prettier code style!`, och loggen har ingen exitkod. 1.8 tredje varvet (2026-11-23, HEAD f090452): `k9-20261123T113925.log` gav `All matched files use Prettier code style!` och `EXIT=0`, och `k9b-20261123T113944.log` gav `EXIT=0`. 1.9 (2026-11-23, HEAD a7d9587, före rättningen i D80): `k9-20261123T123110.log` gav `All matched files use Prettier code style!` och `EXIT=0`, och `k9b-20261123T123135.log` gav `EXIT=0`. 1.9 tredje varvet (2026-11-23, HEAD 79e580b, kodcommit aefaccb): `k9-20261123T172249.log` och `k9b-20261123T172311.log` gav `All matched files use Prettier code style!` och `EXIT=0`; omgången ersattes efter omgranskningen (D83). 1.9 efter omgranskningen (2026-11-23, HEAD 6ee5c1b, kodcommit 8b733b4): `k9-20261123T174243.log` och `k9b-20261123T174305.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.10 (2026-11-23, HEAD och kodcommit cb73c11, `.scratch/1.10/`): `k9-20261123T192533.log` och `k9b-20261123T192559.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.11 omgång 1, före rättningen i D88 (2026-11-23, HEAD 8efd6e8, kodcommit 7d242c3, `.scratch/1.11/`): `k9-20261123T210435.log` och `k9b-20261123T210508.log` gav `All matched files use Prettier code style!` och `EXIT=0`; omgången ersattes efter granskningen, som hittade buggen i `durationMs` (D88). 1.11 omgång 2, gällande (2026-11-23, HEAD 718728c, kodcommit 1e1c414, `.scratch/1.11/`): `k9-20261123T213210.log` och `k9b-20261123T213243.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.5b första omgången (2026-11-24, HEAD och kodcommit 09585fd, `.scratch/1.5b/`): `k9-20261124T101716.log` och `k9b-20261124T101748.log` gav `All matched files use Prettier code style!` och `EXIT=0`; omgången ersattes, eftersom K29-kontrollen ändrades i D89 och hela beviset kördes om. 1.5b gällande omgång, efter D89 (2026-11-24, HEAD b281b7a, kodcommit 09585fd, `.scratch/1.5b/`): `k9-20261124T110402.log` och `k9b-20261124T110534.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.12 första varvet (2026-11-24, HEAD och kodcommit 3ebdf6f, `.scratch/1.12/`): `k9-20261124T120027.log` och `k9b-20261124T120116.log` gav `All matched files use Prettier code style!` och `EXIT=0`; varvet ersattes efter granskningen (pausknappen och A17, D93). 1.12 andra varvet, ersatt efter omgranskningen (320 px, WCAG 1.4.10, D95) (2026-11-24, HEAD 90c409d, kodcommit 0595c9e, `.scratch/1.12/`): `k9-20261124T200018.log` och `k9b-20261124T200059.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.12 tredje varvet, gällande (2026-11-24, HEAD och kodcommit 43115bc, `.scratch/1.12/`): `k9-20261124T221841.log` och `k9b-20261124T222346.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.13 första varvet, ersatt efter granskningen (ankaret, D99) (2026-11-25, HEAD och kodcommit 861ea17, `.scratch/1.13/`): `k9-20261125T001443.log` och `k9b-20261125T001532.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.13 andra varvet, gällande (2026-11-25, HEAD och kodcommit 36dc8cb, `.scratch/1.13/`): `k9-20261125T113031.log` och `k9b-20261125T113243.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.14 första varvet, underkänt efter granskningen (chunkfel, D105) (2026-11-25, HEAD och kodcommit affaa14, `.scratch/1.14/`): `k9-20261125T235022.log` och `k9b-20261125T235231.log` gav `All matched files use Prettier code style!` och `EXIT=0`; loggarna mot 7b2a0a9 är ersatta (D102). 1.14 andra varvet, gällande (2026-11-26, HEAD 822bdbe, kodcommit 4ce258c, `.scratch/1.14/`): `k9-20261126T102701.log` och `k9b-20261126T102928.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.15 (2026-11-26, HEAD och kodcommit 0d35070, `.scratch/1.15/`): `k9-20261126T114727.log` och `k9b-20261126T115009.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.16 (2026-11-26, HEAD och kodcommit 15cfc5b, `.scratch/1.16/`): `k9-20261126T125204.log` och `k9b-20261126T125453.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.17, gällande (2026-11-29, HEAD 3f9b94b, kodcommit 9dd51e5, `.scratch/1.17/`): `k9-20261129T163135.log` och `k9b-20261129T164345.log` gav `All matched files use Prettier code style!` och `EXIT=0`; loggarna mot f0bb40f, f509cfb och 9dd51e5 är ersatta (D111, D112, D113). 1.18, gällande (2026-11-29, HEAD och kodcommit 1f2af1b, `.scratch/1.18/`): `k9-20261129T174712.log` och `k9b-20261129T180141.log` gav `All matched files use Prettier code style!` och `EXIT=0`. 1.18b, gällande (2026-11-30, HEAD och kodcommit 3b63c27, `.scratch/1.18b/`): `k9-20261130T215925.log` gav `All matched files use Prettier code style!` och `EXIT=0`, och `k9b-20261130T221944.log` gav `EXIT=0`. Körs igen i varje senare webbuppgift. |
| K10 | `timeout 600 npm run build` | 1.5 (2026-11-20, commit 0ea4b4a): EXIT=0. 1.7 (2026-11-20, commit 1ac1aef): EXIT=0. 1.8 (2026-11-20, commit e5237ad, `.scratch/logo/`): `✓ built in 208ms`, och loggen har ingen exitkod. 1.8 tredje varvet (2026-11-23, HEAD f090452): `k10-20261123T113926.log` gav `✓ built in 213ms` och `EXIT=0`. 1.9 (2026-11-23, HEAD a7d9587, före rättningen i D80): `k10-20261123T123113.log` gav `✓ built in 220ms` och `EXIT=0`. 1.9 tredje varvet (2026-11-23, HEAD 79e580b, kodcommit aefaccb): `k10-20261123T172251.log` gav `✓ built in 270ms` och `EXIT=0`; `tsc -b` typkontrollerade då också `ref`-testen och typtestet i `index.test.ts` (D80); omgången ersattes efter omgranskningen (D83). 1.9 efter omgranskningen (2026-11-23, HEAD 6ee5c1b, kodcommit 8b733b4): `k10-20261123T174246.log` gav `✓ built in 182ms` och `EXIT=0`. 1.10 (2026-11-23, HEAD och kodcommit cb73c11, `.scratch/1.10/`): `k10-20261123T192536.log` gav `✓ built in 197ms` och `EXIT=0`; `tsc -b` godtog då `createElement(as, …)` i `Card.tsx` och `ref`-testen för Card och Badge (6.3, 6.4). 1.11 omgång 1, före rättningen i D88 (2026-11-23, HEAD 8efd6e8, kodcommit 7d242c3, `.scratch/1.11/`): `k10-20261123T210437.log` gav `✓ built in 221ms` och `EXIT=0`; omgången ersattes efter granskningen, som hittade buggen i `durationMs` (D88). 1.11 omgång 2, gällande (2026-11-23, HEAD 718728c, kodcommit 1e1c414, `.scratch/1.11/`): `k10-20261123T213213.log` gav `✓ built in 224ms` och `EXIT=0`. 1.5b första omgången (2026-11-24, HEAD och kodcommit 09585fd, `.scratch/1.5b/`): `k10-20261124T101719.log` gav `✓ built in 420ms` och `EXIT=0`; omgången ersattes, eftersom K29-kontrollen ändrades i D89 och hela beviset kördes om. 1.5b gällande omgång, efter D89 (2026-11-24, HEAD b281b7a, kodcommit 09585fd, `.scratch/1.5b/`): `k10-20261124T110416.log` gav `✓ built in 912ms` och `EXIT=0`. 1.12 första varvet (2026-11-24, HEAD och kodcommit 3ebdf6f, `.scratch/1.12/`): `k10-20261124T120032.log` gav `✓ built in 712ms` och `EXIT=0`; varvet ersattes efter granskningen (pausknappen och A17, D93). 1.12 andra varvet, ersatt efter omgranskningen (320 px, WCAG 1.4.10, D95) (2026-11-24, HEAD 90c409d, kodcommit 0595c9e, `.scratch/1.12/`): `k10-20261124T200021.log` gav `✓ 122 modules transformed.`, en lat chunk `NotFoundPage-C83ksdPC.js`, `✓ built in 467ms` och `EXIT=0`. 1.12 tredje varvet, gällande (2026-11-24, HEAD och kodcommit 43115bc, `.scratch/1.12/`): `k10-20261124T221846.log` gav `✓ built in 1.54s` och `EXIT=0`. 1.13 första varvet, ersatt efter granskningen (ankaret, D99) (2026-11-25, HEAD och kodcommit 861ea17, `.scratch/1.13/`): `k10-20261125T001446.log` gav en egen chunk `dist/assets/HowItWorks-C7GJBfSP.js` (1.82 kB, gzip 0.73 kB), alltså laddades sektionen lat, `✓ built in 432ms` och `EXIT=0`. 1.13 andra varvet, gällande (2026-11-25, HEAD och kodcommit 36dc8cb, `.scratch/1.13/`): `k10-20261125T113035.log` gav `✓ 127 modules transformed.`, den lata chunken `dist/assets/HowItWorks-BsyQRrsw.js` (1.82 kB, gzip 0.73 kB), `✓ built in 585ms` och `EXIT=0`. 1.14 första varvet, underkänt efter granskningen (chunkfel, D105) (2026-11-25, HEAD och kodcommit affaa14, `.scratch/1.14/`): `k10-20261125T235026.log` gav `✓ 129 modules transformed.`, de lata chunkarna `dist/assets/Premises-BTT3utql.js` (1.71 kB, gzip 0.78 kB) och `dist/assets/HowItWorks-_ffp9s8P.js` (1.81 kB, gzip 0.73 kB), `✓ built in 986ms` och `EXIT=0`; loggarna mot 7b2a0a9 är ersatta (D102). 1.14 andra varvet, gällande (2026-11-26, HEAD 822bdbe, kodcommit 4ce258c, `.scratch/1.14/`): `k10-20261126T102706.log` gav `✓ 130 modules transformed.`, de lata chunkarna `dist/assets/NotFoundPage-DFUavg4t.js` (0.25 kB, gzip 0.21 kB), `dist/assets/Premises-CDYDSDUc.js` (1.71 kB, gzip 0.78 kB) och `dist/assets/HowItWorks-Lrw-klnx.js` (1.82 kB, gzip 0.73 kB), `✓ built in 578ms` och `EXIT=0`. 1.15 (2026-11-26, HEAD och kodcommit 0d35070, `.scratch/1.15/`): `k10-20261126T114731.log` gav `✓ 131 modules transformed.`, den nya lata chunken `dist/assets/ForBoard-BFR3FYpD.js` (1.44 kB, gzip 0.63 kB), `✓ built in 559ms` och `EXIT=0`. 1.16 (2026-11-26, HEAD och kodcommit 15cfc5b, `.scratch/1.16/`): `k10-20261126T125208.log` gav `✓ 133 modules transformed.`, den nya lata chunken `dist/assets/MobileApp-DUFcBw4z.js` (1.09 kB, gzip 0.54 kB) och en delad chunk `dist/assets/IllustrationFigure-CzyCSRal.js` (0.47 kB, gzip 0.28 kB) för de två sektionerna, `✓ built in 561ms` och `EXIT=0`. 1.17, gällande (2026-11-29, HEAD 3f9b94b, kodcommit 9dd51e5, `.scratch/1.17/`): `k10-20261129T163138.log` gav `✓ 134 modules transformed.`, den nya lata chunken `dist/assets/Pricing-G51ip5-6.js` (1.09 kB, gzip 0.51 kB), `✓ built in 524ms` och `EXIT=0`; loggarna mot f0bb40f, f509cfb och 9dd51e5 är ersatta (D111, D112, D113). 1.18, gällande (2026-11-29, HEAD och kodcommit 1f2af1b, `.scratch/1.18/`): `k10-20261129T174715.log` gav `✓ 135 modules transformed.`, den nya lata chunken `dist/assets/Faq-BOatgrwr.js` (0.60 kB, gzip 0.38 kB), `✓ built in 571ms` och `EXIT=0`. 1.18b, gällande (2026-11-30, HEAD och kodcommit 3b63c27, `.scratch/1.18b/`): `k10-20261130T215930.log` gav `EXIT=0`, och `css-borta-20261130T215939.log` efter den gav `0` och `EXIT=1` med en enda CSS-fil i `dist/assets`. Körs igen i varje senare webbuppgift. |
| K11 | `timeout 900 npm test` | 1.5 (2026-11-20, commit 0ea4b4a): 1 passed, 0 failed, EXIT=0. 1.7 (2026-11-20, commit 1ac1aef): 4 testfiler, 89 passed, EXIT=0. 1.8 (2026-11-20, commit e5237ad, `.scratch/logo/`): `Test Files  6 passed (6)` och `Tests  123 passed (123)`, och loggen har ingen exitkod. 1.8 andra varvet (commit 37c9059): 125 passed enligt koordinatorn; loggarna i `.scratch/logo/r2/` är inte införda här. 1.8 tredje varvet (2026-11-23, HEAD f090452): `k11-20261123T113929.log` gav `Test Files  6 passed (6)`, `Tests  134 passed (134)` och `EXIT=0`. 1.9 (2026-11-23, HEAD a7d9587, före rättningen i D80): `k11-20261123T123118.log` gav `Test Files  11 passed (11)`, `Tests  173 passed (173)` och `EXIT=0`. 1.9 tredje varvet (2026-11-23, HEAD 79e580b, kodcommit aefaccb): `k11-20261123T172257.log` gav `Test Files  11 passed (11)`, `Tests  183 passed (183)` och `EXIT=0`; omgången ersattes efter omgranskningen (D83). 1.9 efter omgranskningen (2026-11-23, HEAD 6ee5c1b, kodcommit 8b733b4): `k11-20261123T174251.log` gav `Test Files  11 passed (11)`, `Tests  184 passed (184)` och `EXIT=0`. 1.10 (2026-11-23, HEAD och kodcommit cb73c11, `.scratch/1.10/`): `k11-20261123T192541.log` gav `Test Files  15 passed (15)`, `Tests  216 passed (216)` och `EXIT=0`. 1.11 omgång 1, före rättningen i D88 (2026-11-23, HEAD 8efd6e8, kodcommit 7d242c3, `.scratch/1.11/`): `k11-20261123T210446.log` gav `Test Files  20 passed (20)`, `Tests  275 passed (275)` och `EXIT=0`; omgången ersattes efter granskningen, som hittade buggen i `durationMs` (D88). 1.11 omgång 2, gällande (2026-11-23, HEAD 718728c, kodcommit 1e1c414, `.scratch/1.11/`): `k11-20261123T213221.log` gav `Test Files  20 passed (20)`, `Tests  277 passed (277)` och `EXIT=0`. 1.5b första omgången (2026-11-24, HEAD och kodcommit 09585fd, `.scratch/1.5b/`): `k11-20261124T101723.log` gav `Test Files  26 passed (26)`, `Tests  307 passed (307)` och `EXIT=0`; omgången ersattes, eftersom K29-kontrollen ändrades i D89 och hela beviset kördes om. 1.5b gällande omgång, efter D89 (2026-11-24, HEAD b281b7a, kodcommit 09585fd, `.scratch/1.5b/`): `k11-20261124T110448.log` gav `Test Files  26 passed (26)`, `Tests  307 passed (307)` och `EXIT=0`. 1.12 första varvet (2026-11-24, HEAD och kodcommit 3ebdf6f, `.scratch/1.12/`): `k11-20261124T120040.log` gav `Test Files  33 passed (33)`, `Tests  370 passed (370)` och `EXIT=0`; varvet ersattes efter granskningen (pausknappen och A17, D93). 1.12 andra varvet, ersatt efter omgranskningen (320 px, WCAG 1.4.10, D95) (2026-11-24, HEAD 90c409d, kodcommit 0595c9e, `.scratch/1.12/`): `k11-20261124T200028.log` gav `Test Files  33 passed (33)`, `Tests  392 passed (392)` och `EXIT=0`. Raden ` RUN  v5.1.1 <absolut sökväg>` med användarnamnet i sökvägen godtas (5.1, D94). 1.12 tredje varvet, gällande (2026-11-24, HEAD och kodcommit 43115bc, `.scratch/1.12/`): `k11-20261124T222041.log` gav `Test Files  33 passed (33)`, `Tests  395 passed (395)` och `EXIT=0`; `RUN`-raden godtas på samma sätt (D94). 1.13 första varvet, ersatt efter granskningen (ankaret, D99) (2026-11-25, HEAD och kodcommit 861ea17, `.scratch/1.13/`): `k11-20261125T001452.log` gav `Test Files  38 passed (38)`, `Tests  432 passed (432)` och `EXIT=0`. 1.13 andra varvet, gällande (2026-11-25, HEAD och kodcommit 36dc8cb, `.scratch/1.13/`): `k11-20261125T113054.log` gav `Test Files  38 passed (38)`, `Tests  436 passed (436)` och `EXIT=0`; de fyra nya testen från D99 står i `LandingPage.test.tsx`. 1.14 första varvet, underkänt efter granskningen (chunkfel, D105) (2026-11-25, HEAD och kodcommit affaa14, `.scratch/1.14/`): `k11-20261125T235123.log` gav `Test Files  40 passed (40)`, `Tests  517 passed (517)` och `EXIT=0`; loggarna mot 7b2a0a9 är ersatta (D102). 1.14 andra varvet, gällande (2026-11-26, HEAD 822bdbe, kodcommit 4ce258c, `.scratch/1.14/`): `k11-20261126T102836.log` gav `Test Files  41 passed (41)`, `Tests  535 passed (535)` och `EXIT=0`. 1.15 (2026-11-26, HEAD och kodcommit 0d35070, `.scratch/1.15/`): `k11-20261126T114902.log` gav `Test Files  42 passed (42)`, `Tests  562 passed (562)` och `EXIT=0`. 1.16 (2026-11-26, HEAD och kodcommit 15cfc5b, `.scratch/1.16/`): `k11-20261126T125354.log` gav `Test Files  44 passed (44)`, `Tests  590 passed (590)` och `EXIT=0`. 1.17, gällande (2026-11-29, HEAD 3f9b94b, kodcommit 9dd51e5, `.scratch/1.17/`): `k11-20261129T163303.log` gav `Test Files  46 passed (46)`, `Tests  616 passed (616)` och `EXIT=0`; `RUN`-raden godtas (D94). Loggarna mot f0bb40f, f509cfb och 9dd51e5 är ersatta (D111, D112, D113). 1.18, gällande (2026-11-29, HEAD och kodcommit 1f2af1b, `.scratch/1.18/`): `k11-20261129T174902.log` gav `Test Files  47 passed (47)`, `Tests  633 passed (633)` och `EXIT=0`; `RUN`-raden godtas (D94). 1.18b, gällande (2026-11-30, HEAD och kodcommit 3b63c27, `.scratch/1.18b/`): `k11-20261130T220115.log` gav `Test Files 45 passed (45)`, `Tests 592 passed (592)` och `EXIT=0` (två testfiler togs bort, D115). Körs igen i varje senare webbuppgift. |
| K12 | `npm run test:e2e` | Okörd. Körs i 1.22. |
| K13 | `npm run lighthouse` | Okörd. Körs i 1.23. |
| K14 | `timeout 120 docker compose config --quiet` | Körd av byggaren efter D63, 2026-11-22 17:20:18 +0100, HEAD 62777bc0eb090351ee848cf23f682d45d43a6ab2, Docker 29.9.3 (`.scratch/compose/k14-k17.log`): ingen utdata, `EXIT=0`. Utdatan står ordagrant i blocket "K14-K17 efter D63" under tabellen. En tidigare körning samma dag 17:02 +0100, med K16 från D61, gav också EXIT=0. Samma dag jämfördes blocken i 5.3 med de tre filerna med `diff` och `cmp`: EXIT=0. 2026-11-20 saknades `docker` (koordinatorn: `docker: command not found`). |
| K15 | `timeout 900 docker compose up -d --build` | Körd av byggaren efter D63, 2026-11-22 17:20:18 +0100, HEAD 62777bc (`.scratch/compose/k14-k17.log`): sista raderna ` Container grannbo-db-1 Healthy`, ` Container grannbo-api-1 Starting`, ` Container grannbo-api-1 Started` och `EXIT=0`. Hela utdatan står i blocket "K14-K17 efter D63" under tabellen. |
| K16 | Kommandot i 5.1 (D63) | Körd av byggaren efter D63, 2026-11-22 17:20:18 +0100, HEAD 62777bc (`.scratch/compose/k14-k17.log`): utdatan `Healthycurl: (52) Empty reply from server`, en tom rad och `EXIT=0`. Beviset för K16 kördes samma dag med kommandot från D63, mot HEAD 62777bc enligt koordinatorn; loggen `.scratch/compose/k16-x5.log` har ingen rad med datum eller HEAD. Loggen har fem rader `K16 körning <n> EXIT=0` (n = 1-5, rad 95, 200, 305, 410 och 515). `grep -c '^Healthy'` ger 5 (rad 93, 198, 303, 408 och 513, alla `Healthycurl: (52) Empty reply from server`), och det finns 0 rader `K15 körning`. Kraven i 5.1 är uppfyllda. Tidigare utfall: med ett enda försök (före D61) gav K16 direkt efter K15 `curl: (52) Empty reply from server`, EXIT=52, i 5 av 5 körningar (granskaren, 2026-11-22). Med kommandot från D61 (`--retry 30 --retry-delay 1 --retry-all-errors`, utan `--connect-timeout` och `--max-time`) körde byggaren 2026-11-22 mot HEAD 62777bc. Beviset (`.scratch/compose/k16-x5.log`) gav fem rader `K16 körning <n> EXIT=0` (n = 1-5) och ingen rad `K15 körning`, och före varje sådan rad stod `Healthycurl: (52) Empty reply from server` och en tom rad. Den enskilda körningen gav `Healthycurl: (52) Empty reply from server`, en tom rad och `EXIT=0`. Mot stoppad stack gav samma kommando `Terminated`, EXIT=124, efter 61 s, eftersom ett vägrat försök tog 2232 ms (granskaren, 2026-11-22). |
| K17 | `timeout 120 docker compose down` | Körd av byggaren efter D63, 2026-11-22 17:20:18 +0100, HEAD 62777bc (`.scratch/compose/k14-k17.log`): sista raderna ` Network grannbo_default Removing`, ` Network grannbo_default Removed` och `EXIT=0`. Hela utdatan står i blocket "K14-K17 efter D63" under tabellen. |
| K18 | Kodarna i `ffmpeg-static` (från `web/`, efter att paketet installerats): `timeout 60 node -e "require('child_process').spawnSync(require('ffmpeg-static'),['-hide_banner','-encoders'],{stdio:'inherit'})"` | Systemets ffmpeg: körd av koordinatorn 2026-11-20, `ffmpeg -version` gav `ffmpeg: command not found`. Därför används `ffmpeg-static` (F7). Krav: utdatan innehåller `libvpx-vp9`, `libx264` och `libaom-av1` eller `libsvtav1`. Körd av byggaren i 1.12, 2026-11-24, HEAD 3ebdf6f (`.scratch/1.12/k18-20261124T120119.log`; före commit också `k18-20261124T115442.log`, HEAD b56f6b8): raderna ` V....D libaom-av1           libaom AV1 (codec av1)`, ` V....D libx264              libx264 H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10 (codec h264)` och ` V....D libvpx-vp9           libvpx VP9 (codec vp9)`, och `EXIT=0`. Körd av byggaren i 1.14 före commit, 2026-11-25, HEAD 9804ac4 (`ÄNDRADE: 4`, undantagen från kravet på samma `HEAD`, 5.1 "Bara i 1.14"): `k18-20261125T230022.log` gav ` V....D libaom-av1           libaom AV1 (codec av1)`, ` V....D libwebp              libwebp WebP image (codec webp)` och ` VFS... mjpeg                MJPEG (Motion JPEG)`, och `EXIT=0`; `k18-muxer-20261125T230024.log` gav raden `  E avif            AVIF` och `EXIT=0`. |
| K19 | Finns Chrome: `Test-Path "C:\Program Files\Google\Chrome\Application\chrome.exe"` | Kontrollerad av koordinatorn 2026-11-20: Chrome finns på `C:\Program Files\Google\Chrome\Application\chrome.exe`. Playwright använder `channel: 'chrome'`. |
| K20 | `git check-ignore -v <fil>` per fil i avsnitt 10 | Körd av byggaren 2026-11-20 i 1.2 (P1, commit 6b6ecde). Alla 14 filer som ska ignoreras gav exit 0, bland dem `LARDOMAR.arkiv.md`, `PROMPT-grannbo.md` och `.claude/x`. `LARDOMAR.md` och `.env.example` gav exit 1. `git status --short --ignored` efter sista commit visade bara `!! LARDOMAR.arkiv.md` och `!! PROMPT-grannbo.md`. |
| K21 | Längd och strömmar (från `web/`): `timeout 120 node -e "require('child_process').spawnSync(require('ffmpeg-static'),['-hide_banner','-i',process.argv[1],'-f','null','-'],{stdio:'inherit'})" public/media/hero-drone.<ext>` | Krav: `Duration` mellan 10 och 20 s, `30 fps` på videoströmmen och ingen rad `Stream ... Audio`. (ffprobe ingår inte i `ffmpeg-static`.) Körd av byggaren i 1.12, 2026-11-24, HEAD 3ebdf6f. `k21-webm-20261124T120126.log`: `Duration: 00:00:15.00`, `Stream #0:0: Video: vp9 (Profile 0), yuv420p(tv, bt709, progressive), 1920x1080, SAR 1:1 DAR 16:9, 30 fps, 30 tbr, 1k tbn`, ingen rad `Stream … Audio` och `EXIT=0`. `k21-mp4-20261124T120128.log`: `Duration: 00:00:15.00`, `Stream #0:0[0x1](und): Video: h264 (High) (avc1 / 0x31637661), yuv420p(tv, bt709, progressive), 1920x1080, 2331 kb/s, 30 fps, 30 tbr, 15360 tbn (default)`, ingen rad `Stream … Audio` och `EXIT=0`. Båda är `yuv420p` (D91). |
| K22 | `npm run media:placeholders` | Körd av byggaren i 1.14 före commit (lokalbilderna), 2026-11-25 23:00:25 +0100, HEAD 9804ac4 (`ÄNDRADE: 4`, undantagen från kravet på samma `HEAD`, 5.1 "Bara i 1.14"), `.scratch/1.14/k22-20261125T230025.log`: de 27 raderna i avsnitt 8 i rätt ordning, alla på första nivån (`crf=30` för avif, `q=80` för webp, `q=3` för jpg); största fil per format `media/premises/party-room-1200.avif 4444`, `media/premises/party-room-1200.webp 8404` och `media/premises/party-room-1200.jpg 26345`, alla under 153600 byte; 27 rader från `sha256sum` och `EXIT=0`. `media-sha-20261125T235236.log` (HEAD affaa14) gav samma 27 summor och `EXIT=0`, så de incheckade bilderna är de som K22 skapade. Det medvetet trasiga provet `k22-utan-kalla-20261125T235319.log` (kopia av affaa14 utan `sauna.svg`) gav `Hittar ingen källa: media-src/premises/sauna.svg.`, ingen rad från `git status` och `EXIT=1`. Återstår: 1.21 (`og-image.jpg`). Hero-filerna skapas av K31 (D81). |
| K31 | `npm run media:hero` med `HERO_SOURCE` (5.1, avsnitt 8) | Körd av byggaren i 1.12 efter D91, 2026-11-24 11:54:47 +0100, före commit (HEAD b56f6b8, `ÄNDRADE: 20`, undantagen från kravet på samma `HEAD`, D90), `.scratch/1.12/k31-20261124T115447.log`: `media/hero-drone.webm 3797943 crf=44`, `media/hero-drone.mp4 4377862 crf=29`, `media/hero-poster.jpg 181439 q=8`, SHA256 `914392479cfde3bf…` (webm), `6f1392eb1733044…` (mp4) och `04a28e0728a78de…` (poster), och `EXIT=0`. `media-sha-20261124T120125.log` (HEAD 3ebdf6f) gav samma tre summor och `EXIT=0`. Negativa prov, HEAD 3ebdf6f: `k31-utan-kalla-20261124T120121.log` gav `Sätt HERO_SOURCE till sökvägen till hero-videon.` och `EXIT=1`; `k31-fel-fil-20261124T120123.log` gav `Filen i HERO_SOURCE har 1582 byte, väntat 157842483.` och `EXIT=1`. Ogiltig: `k31-20261124T114206.log` och de andra loggarna från 11:41–11:42, som kördes före D91. |
| K23 | Kontrastkvoter för basfärgerna, WCAG-formeln i Node | Uträknade av koordinatorn 2026-11-20: `#E38B5C`/`#F4F6F9` = 2.39; `#E38B5C`/`#1B2A41` = 5.58; `#9A4A28`/`#F4F6F9` = 5.73; `#1B2A41`/`#F4F6F9` = 13.34; `#475569`/`#F4F6F9` = 7.00. Avrundade till två decimaler; ingen av dem ligger nära en gräns. Testet `tokens-contrast.test.ts` räknade om dem oavrundade i 1.7 (par X1, T19, T8, T1, T3). Byggarens körning i en kopia, 1.7-förstudien 2026-11-20: T18 5.483893 med oavrundad komposition (4.2 föreskriver avrundad). Byggarens körning i 1.7 (2026-11-20, commit 1ac1aef), oavrundade kvoter med avrundad komposition för T18 och N5: T1 13.339238, T2 14.441736, T3 6.999177, T4 7.577664, T5 14.441736, T6 11.460345, T7 5.579852, T8 5.731660, T9 6.205386, T10 5.303341, T11 11.629390, T12 9.460660, T13 6.037486, T14 6.536489, T15 5.384014, T16 5.466669, T17 14.441736, T18 5.484144, T19 5.579852; N1 3.794712, N2 3.505020, N3 13.339238, N4 5.579852, N5 5.484144; X1 2.390608. `composite` gav `{r:95,g:106,b:122}` för `overlay` över vitt. Varje T-par låg på ≥ 4,5, varje N-par på ≥ 3 och X1 under 3. |
| K24 | `npm run dev -- --port <ledig port> --strictPort` med kontrollen i 5.1 | Körd av byggaren 2026-11-20 i 1.5: 200 på port 5174 med `--strictPort`, eftersom 5173 var upptagen av en annan process. Koordinatorn godtog det som belägg, och K24 skrivs sedan dess med `<ledig port>` (5.1). |
| K25 | `npm run preview` med kontrollen i 5.1 | Körd av byggaren 2026-11-20 i 1.5: 200. |
| K26 | `timeout 300 npm run format` | Körd av byggaren 2026-11-20 i 1.5: EXIT=0. |
| K27 | Typkontrollens täckning: sonden `export const typeErrProbe: number = 'text';` per fall i `.scratch/tc`, sedan `timeout 600 npm run build` (5.1, "Beviset i 1.7") | Körd av byggaren i en kopia i 1.7-förstudien 2026-11-20: EXIT=2 med `TS2322` för vart och ett av `src/`, `tests/`, `e2e/`, `vite.config.ts` och `playwright.config.ts`. Körd igen av byggaren i 1.7 (2026-11-20, commit 1ac1aef) i en kopia av de incheckade filerna: EXIT=2 med `TS2322` för vart och ett av `src/`, `tests/`, `e2e/`, `vite.config.ts` och `playwright.config.ts`, och EXIT=0 utan sond. Krav: EXIT≠0 och `TS2322` med filens sökväg för varje fall. Granskarens körning i P3 (före ändringen): sonden i `tests/typeerr.test.ts` gav EXIT=0 i K8, K10 och K11 (LARDOMAR.md, posten om P3). |
| K28 | Lint av `.mjs`: `scripts/probe.mjs` i `.scratch/tc`, sedan `timeout 300 npm run lint` (5.1, "Beviset i 1.7") | Körd av byggaren i en kopia i 1.7-förstudien 2026-11-20: EXIT=1 med `no-unused-vars` och 0 träffar på `no-undef`. Mutationen `globals: {}` gav `no-undef` för `console` och `process`, EXIT=1. Körd igen av byggaren i 1.7 (2026-11-20, commit 1ac1aef) i en kopia av de incheckade filerna: EXIT=1 med `no-unused-vars` och 0 träffar på `no-undef`; utan sond gav lint EXIT=0. Krav: EXIT≠0, `no-unused-vars` i utdatan och inget `no-undef`. |
| K29 | `npm run test:coverage -- --coverage.include=<fil> ...` (5.1, "Täckning, K29") | Efter 1.7 fanns varken paketet eller skriptet. Körd av byggaren 2026-11-20 i 1.8 (commit e5237ad) för `tests/support/contrast.ts` och `src/components/brand/Logo.tsx` (D54), två gånger. Sista körningen (`.scratch/logo/k29-final.log`): `Test Files  6 passed (6)`, `Tests  123 passed (123)`, `No files with missing coverage.`, `2 files fully covered.`, Statements 100% (69/69), Branches 100% (49/49), Functions 100% (10/10), Lines 100% (68/68). Första körningen gav samma täckning med 122 test. Ingen otäckt rad fanns att avgöra. Loggen innehåller inte exitkoden, och utdatan från `npm view` och `npm install` för paketet (5.1) finns inte i underlaget. Med en felstavad fil (`--coverage.include=src/components/brand/Nope.tsx`) gav K29 `Unknown% ( 0/0 )` och EXIT=0 (granskaren, 2026-11-22), så kontrollen "Antalet mätta filer" i 5.1 lades till (D66). Körd av byggaren i 1.8 tredje varvet, 2026-11-23, HEAD f090452 (kodcommit ac4a9c4). `npm-view-20261123T113915.log`: `version = '5.1.1'`, `peerDependencies = { vitest: '5.1.1', '@vitest/browser': '5.1.1' }` och `EXIT=0`. `npm-install-20261123T113917.log`: `up to date, audited 377 packages in 4s`, ingen rad från `git status` och `EXIT=0`. `k29-20261123T113933.log`: `Tests  134 passed (134)`, `No files with missing coverage.`, `2 files fully covered.`, Statements 100% (69/69), Branches 100% (44/44), Functions 100% (10/10), Lines 100% (68/68), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. `k29-neg-20261123T113937.log`: `Statements   : Unknown% ( 0/0 )`, `EXIT=0` och `K29-FILER EXIT=1`. Körd av byggaren i 1.9, 2026-11-23, HEAD a7d9587, för `src/lib/cn.ts`, `src/components/ui/buttonClassName.ts`, `src/components/ui/Button.tsx` och `src/components/ui/Input.tsx` (`N=4`, D79). `k29-20261123T123124.log`: `Tests  173 passed (173)`, `No files with missing coverage.`, `4 files fully covered.`, Statements 100% (19/19), Branches 100% (27/27), Functions 100% (5/5), Lines 100% (19/19), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. Den körningen gäller koden före rättningen i D80. 1.9 tredje varvet (2026-11-23, HEAD 79e580b, kodcommit aefaccb), samma urval och `N=4`: `k29-20261123T172301.log` gav `Tests  183 passed (183)`, `No files with missing coverage.`, `4 files fully covered.`, Statements 100% (23/23), Branches 100% (31/31), Functions 100% (5/5), Lines 100% (23/23), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. Omgången ersattes efter omgranskningen (D83). 1.9 efter omgranskningen (2026-11-23, HEAD 6ee5c1b, kodcommit 8b733b4), samma urval och `N=4`: `k29-20261123T174256.log` gav `Tests  184 passed (184)`, `No files with missing coverage.`, `4 files fully covered.`, Statements 100% (23/23), Branches 100% (31/31), Functions 100% (5/5), Lines 100% (23/23), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. 1.10 (2026-11-23, HEAD och kodcommit cb73c11, `.scratch/1.10/`), urvalet `src/components/ui/Card.tsx`, `Badge.tsx`, `Skeleton.tsx` och `EmptyState.tsx` och `N=4` (D84): `k29-20261123T192547.log` gav `Test Files  15 passed (15)`, `Tests  216 passed (216)`, `No files with missing coverage.`, `4 files fully covered.`, Statements 100% (13/13), Branches 100% (14/14), Functions 100% (4/4), Lines 100% (13/13), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. 1.11 omgång 1, före rättningen i D88 (2026-11-23, HEAD 8efd6e8, kodcommit 7d242c3, `.scratch/1.11/`), urvalet `src/components/ui/Toast.tsx`, `src/components/ui/toastContext.ts`, `src/components/ui/Accordion.tsx`, `src/components/icons/ChevronDownIcon.tsx` och `src/components/icons/CloseIcon.tsx` och `N=5` (D85): `k29-20261123T210454.log` gav `Test Files  20 passed (20)`, `Tests  275 passed (275)`, `No files with missing coverage.`, `5 files fully covered.`, Statements 100% (78/78), Branches 100% (28/28), Functions 100% (31/31), Lines 100% (71/71), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. Omgången ersattes efter granskningen, som hittade buggen i `durationMs` (D88). 1.11 omgång 2, gällande (2026-11-23, HEAD 718728c, kodcommit 1e1c414, `.scratch/1.11/`), samma urval och `N=5`: `k29-20261123T213230.log` gav `Test Files  20 passed (20)`, `Tests  277 passed (277)`, `No files with missing coverage.`, `5 files fully covered.`, Statements 100% (80/80), Branches 100% (30/30), Functions 100% (31/31), Lines 100% (73/73), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. 1.5b första omgången (2026-11-24, HEAD och kodcommit 09585fd, `.scratch/1.5b/`), urvalet `src/App.tsx`, `src/lib/useDocumentTitle.ts`, `src/components/layout/SiteHeader.tsx`, `src/components/layout/MessagePage.tsx`, `src/features/landing/LandingPage.tsx`, `src/features/demo/DemoPlaceholderPage.tsx` och `src/features/errors/NotFoundPage.tsx` och `N=7` (D87), med kontrollen från före D89: `k29-20261124T101733.log` gav `Test Files  26 passed (26)`, `Tests  307 passed (307)`, `No files with missing coverage.`, `7 files fully covered.`, Statements 100% (24/24), `Branches     : 100% ( 0/0 )`, Functions 100% (13/13), Lines 100% (23/23), `EXIT=0` och `K29-FILER EXIT=1`. Urvalet var helt täckt, men den gamla kontrollen fällde `0/0` på `Branches`, alltså kod utan grenar. Kontrollen ändrades i D89, och omgången ersattes. Provet av den nya kontrollen, `k29-kontroll-prov-20261124T110346.log` (HEAD b281b7a, från roten): `.scratch/1.5b/k29-20261124T101733.log N=7 K29-FILER EXIT=0 VÄNTAT=0`, `.scratch/1.11/k29-20261123T213230.log N=5 K29-FILER EXIT=0 VÄNTAT=0`, `.scratch/logo/r3/k29-neg-20261123T113937.log N=1 K29-FILER EXIT=1 VÄNTAT=1` och `EXIT=0`, alltså utfallet som 5.1 kräver på alla tre raderna. Ett tidigare prov, `k29-kontroll-prov-20261124T103931.log` (HEAD 5f85871), gav samma tre rader, men är ersatt, eftersom det inte har samma `HEAD` som de övriga loggarna. 1.5b gällande omgång, efter D89 (2026-11-24, HEAD b281b7a, kodcommit 09585fd, `.scratch/1.5b/`), samma urval och `N=7`, med `k29_filer` ur `.scratch/k29-filer.sh`: `k29-20261124T110508.log` gav `Test Files  26 passed (26)`, `Tests  307 passed (307)`, `No files with missing coverage.`, `7 files fully covered.`, Statements 100% (24/24), Branches 100% (0/0), Functions 100% (13/13), Lines 100% (23/23), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. 1.12 första varvet (2026-11-24, HEAD och kodcommit 3ebdf6f, `.scratch/1.12/`), urvalet i 5.1 och `N=7` (D90), med `k29_filer`: `k29-20261124T120055.log` gav `Test Files  33 passed (33)`, `Tests  370 passed (370)`, `No files with missing coverage.`, `7 files fully covered.`, Statements 100% (58/58), Branches 100% (20/20), Functions 100% (25/25), Lines 100% (54/54), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. Varvet ersattes efter granskningen (pausknappen och A17, D93). 1.12 andra varvet, ersatt efter omgranskningen (320 px, WCAG 1.4.10, D95) (2026-11-24, HEAD 90c409d, kodcommit 0595c9e, `.scratch/1.12/`), urvalet för andra varvet i 5.1 och `N=10` (D93), med `k29_filer`: `k29-20261124T200040.log` hade tio `--coverage.include` (de sju från första varvet samt `LoginButton.tsx`, `SiteHeader.tsx` och `App.tsx`) och gav `Test Files  33 passed (33)`, `Tests  392 passed (392)`, `No files with missing coverage.`, `10 files fully covered.`, Statements 100% (83/83), Branches 100% (18/18), Functions 100% (34/34), Lines 100% (77/77), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. Raden ` RUN  v5.1.1 <absolut sökväg>` godtas (5.1, D94). 1.12 tredje varvet, gällande (2026-11-24, HEAD och kodcommit 43115bc, `.scratch/1.12/`), samma urval och `N=10` (D95), med `k29_filer`: `k29-20261124T222230.log` gav `Test Files  33 passed (33)`, `Tests  395 passed (395)`, `No files with missing coverage.`, `10 files fully covered.`, Statements 100% (84/84), Branches 100% (18/18), Functions 100% (34/34), Lines 100% (78/78), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. `RUN`-raden godtas (D94). 1.13 första varvet, ersatt efter granskningen (ankaret, D99) (2026-11-25, HEAD och kodcommit 861ea17, `.scratch/1.13/`), urvalet för 1.13 i 5.1 och `N=7` (D92), med `k29_filer` efter D92 (`files?`): `k29-20261125T001509.log` gav `Test Files  38 passed (38)`, `Tests  432 passed (432)`, `No files with missing coverage.`, `7 files fully covered.`, Statements 100% (50/50), Branches 100% (12/12), Functions 100% (18/18), Lines 100% (45/45), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. Provet i 1.13: `k29-n1-20261125T001535.log` (`--coverage.include=src/lib/cn.ts`) gav `1 file fully covered.`, Statements 100% (1/1), Lines 100% (1/1), `EXIT=0` och `K29-FILER EXIT=0`, och `k29-kontroll-prov-20261125T001552.log` gav fem rader med `K29-FILER EXIT=` lika med `VÄNTAT=` (1.5b `N=7` 0/0, 1.11 `N=5` 0/0, `k29-neg` `N=1` 1/1, `k29-n1` `N=1` 0/0 och `k29-n1` `N=2` 1/1) och `EXIT=0`. 1.13 andra varvet, gällande (2026-11-25, HEAD och kodcommit 36dc8cb, `.scratch/1.13/`), samma urval och `N=7`: `k29-20261125T113140.log` hade sju `--coverage.include` och gav `Test Files  38 passed (38)`, `Tests  436 passed (436)`, `No files with missing coverage.`, `7 files fully covered.`, Statements 100% (52/52), Branches 100% (12/12), Functions 100% (19/19), Lines 100% (47/47), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. `k29-n1-20261125T113207.log` gav `1 file fully covered.`, Statements 100% (1/1), Lines 100% (1/1), `EXIT=0` och `K29-FILER EXIT=0`, och `k29-kontroll-prov-20261125T113229.log` gav samma fem rader med `K29-FILER EXIT=` lika med `VÄNTAT=` (nu mot `k29-n1-20261125T113207.log`) och `EXIT=0`. 1.14 första varvet, underkänt efter granskningen (chunkfel, D105) (2026-11-25, HEAD och kodcommit affaa14, `.scratch/1.14/`), urvalet för 1.14 i 5.1 och `N=4` (D101): `k29-20261125T235153.log` hade fyra `--coverage.include` (`ResponsiveImage.tsx`, `Premises.tsx`, `content.ts` och `LandingPage.tsx`) och gav `Test Files  40 passed (40)`, `Tests  517 passed (517)`, `No files with missing coverage.`, `4 files fully covered.`, Statements 100% (50/50), Branches 100% (4/4), Functions 100% (15/15), Lines 100% (46/46), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. Loggarna mot 7b2a0a9 är ersatta (D102). 1.14 andra varvet, gällande (2026-11-26, HEAD 822bdbe, kodcommit 4ce258c, `.scratch/1.14/`), urvalet för andra varvet i 5.1 och `N=7` (D105): `k29-20261126T102858.log` hade sju `--coverage.include` (de fyra från första varvet samt `LazySection.tsx`, `App.tsx` och `RouteErrorPage.tsx`) och gav `Test Files  41 passed (41)`, `Tests  535 passed (535)`, `No files with missing coverage.`, `7 files fully covered.`, Statements 100% (96/96), Branches 100% (18/18), Functions 100% (34/34), Lines 100% (86/86), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. 1.15 (2026-11-26, HEAD och kodcommit 0d35070, `.scratch/1.15/`), urvalet för 1.15 i 5.1 och `N=3` (D107): `k29-20261126T114931.log` hade tre `--coverage.include` (`ForBoard.tsx`, `content.ts` och `LandingPage.tsx`) och gav `Test Files  42 passed (42)`, `Tests  562 passed (562)`, `No files with missing coverage.`, `3 files fully covered.`, Statements 100% (55/55), Branches 100% (4/4), Functions 100% (16/16), Lines 100% (52/52), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. 1.16 (2026-11-26, HEAD och kodcommit 15cfc5b, `.scratch/1.16/`), urvalet för 1.16 i 5.1 och `N=5` (D108): `k29-20261126T125419.log` hade fem `--coverage.include` (`IllustrationFigure.tsx`, `MobileApp.tsx`, `ForBoard.tsx`, `content.ts` och `LandingPage.tsx`) och gav `Test Files  44 passed (44)`, `Tests  590 passed (590)`, `No files with missing coverage.`, `5 files fully covered.`, Statements 100% (70/70), Branches 100% (4/4), Functions 100% (21/21), Lines 100% (67/67), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. 1.17, gällande (2026-11-29, HEAD 3f9b94b, kodcommit 9dd51e5, `.scratch/1.17/`), urvalet för 1.17 i 5.1 och `N=3` (D113): `k29-20261129T164316.log` hade tre `--coverage.include` (`Pricing.tsx`, `content.ts` och `LandingPage.tsx`) och gav `Test Files  46 passed (46)`, `Tests  616 passed (616)`, `No files with missing coverage.`, `3 files fully covered.`, Statements 100% (59/59), Branches 100% (4/4), Functions 100% (18/18), Lines 100% (55/55), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. Ersatt: `k29-20261129T162233.log` (HEAD 9dd51e5, `N=4` med `src/test/setup.ts`) gav `3 files fully covered.` och `K29-FILER EXIT=1`, eftersom Vitest alltid utesluter setupfiler från täckningen (D113); k29-loggarna mot f0bb40f och f509cfb är också ersatta (D111, D112). 1.18, gällande (2026-11-29, HEAD och kodcommit 1f2af1b, `.scratch/1.18/`), urvalet för 1.18 i 5.1 och `N=3` (D114): `k29-20261129T180109.log` hade tre `--coverage.include` (`Faq.tsx`, `content.ts` och `LandingPage.tsx`) och gav `Test Files  47 passed (47)`, `Tests  633 passed (633)`, `No files with missing coverage.`, `3 files fully covered.`, Statements 100% (58/58), Branches 100% (4/4), Functions 100% (19/19), Lines 100% (52/52), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. 1.18b, gällande (2026-11-30, HEAD och kodcommit 3b63c27, `.scratch/1.18b/`): `k29-20261130T221912.log` mätte `content.ts` och `LandingPage.tsx` (`N=2`) och gav `2 files fully covered.`, Statements 100% (43/43), Lines 100% (39/39), `EXIT=0` och `K29-FILER EXIT=0`; ingen otäckt rad. |
| K30 | K16 mot stoppad stack (5.1, D63) | Körd av byggaren 2026-11-22 efter D63, mot HEAD 62777bc enligt koordinatorn; `.scratch/compose/k30.log` har ingen rad med datum eller HEAD. Sista raden `K30 EXIT=28 SEKUNDER=38`. Loggen har 13 rader som börjar med `curl: (`, alla `curl: (28) Connection timed out after <n> milliseconds` med `<n>` mellan 2002 och 2014, och 0 rader `Terminated`. Den sista `curl: (`-raden har `(28)`, samma som EXIT. Kraven i 5.1 är uppfyllda. Utdatan står ordagrant i blocket "K30 efter D63" under tabellen. |
| - | Typsnittspaketen | Kontrollerade av byggaren i en kopia i 1.7-förstudien 2026-11-20: `@fontsource-variable/fraunces` 5.3.0 och `@fontsource-variable/inter` 5.3.0, båda med licens `OFL-1.1` och `font-family` `'Fraunces Variable'` respektive `'Inter Variable'`. Alla `url()` i paketens CSS pekade på lokala `./files/*.woff2`; sökningen efter `http` gav 0 träffar. Kontrollerade av byggaren i 1.7 (2026-11-20, commit 1ac1aef): `npm view` gav version 5.3.0 och licens `OFL-1.1` för båda paketen; `./index.css` exporteras via mönstret `"./*.css"`; `prettier --check` på `tokens.css`, `index.css` och `main.tsx`, maskinellt utdragna ur 4.6, gav EXIT=0. `font-family` ingick inte i byggarens redovisning i 1.7; arkitekten läste 2026-11-20 de installerade `web/node_modules/@fontsource-variable/fraunces/index.css` och `.../inter/index.css`: första `@font-face` har `font-family: 'Fraunces Variable';` respektive `font-family: 'Inter Variable';`, och båda paketens `package.json` har `"version": "5.3.0"`, `"license": "OFL-1.1"` och exporten `"./*.css"`. |
| - | Spärren mot externa typsnittsvärdar, M1–M3 (4.3) | Körda av byggaren i 1.7 (2026-11-20, commit 1ac1aef) i kopian `.scratch/tc`, en i taget: M1, M2 och M3 gav alla EXIT=1 i K11, och varje gång var `fonts-local.test.ts` den enda fallerade testfilen. |
| - | Låsta webbversioner | Låsta av byggaren 2026-11-20 i 1.5 (`--save-exact`): react och react-dom 19.3.1, vite 8.3.8, @vitejs/plugin-react 6.3.0, typescript 6.0.3, tailwindcss och @tailwindcss/vite 4.3.5, eslint och @eslint/js 9.39.5, typescript-eslint 8.73.0, eslint-plugin-react-hooks 7.1.1, eslint-plugin-react-refresh 0.5.8, eslint-plugin-jsx-a11y 6.10.2, globals 17.14.0, eslint-config-prettier 10.1.8, prettier 3.10.1, vitest 5.1.1, jsdom 31.0.1, @testing-library/react 16.3.3, @testing-library/dom 10.4.2, @testing-library/user-event 14.6.13, @testing-library/jest-dom 8.0.0, @types/react och @types/react-dom 19.3.0, @types/node 24.19.2. Låsta av byggaren 2026-11-20 i 1.8 (commit e5237ad, `web/package.json`): @playwright/test 1.65.1 (D56) och @vitest/coverage-v8 5.1.1 (D54). |
| - | Logotypen, 1.8 (4.5) | Commit e5237ad (2026-11-20). Commitmeddelandet säger att märket mättes i den inbäddade JPEG:en (1560x1080) och att färgerna kontrollerades mot PNG:n. Måttabellen, skalan, Playwright-jämförelsen mot JPEG:en, färgjämförelsen mot PNG:n och `Get-FileHash` för `docs/brand/` (avsnitt 1) står inte här; de finns inte i underlaget arkitekten läste 2026-11-20. Mutationer enligt `.scratch/mutations.log`: L1-L18, G1-G6 och C1-C4 gav alla EXIT=1 med `Logo.test.tsx` eller `logo-colors.test.ts` som fallerad fil; C5 avbröts med `ANKARE GER 0 TRÄFFAR`, och C6 och C7 kördes inte. Granskaren körde C5-C7 i en kopia 2026-11-22: EXIT=1 för alla tre. Mutationen `/#[0-9a-f]{3,8}\b/gi -> /#[0-9a-f]{3,8}/gi` gav EXIT=0 (123 passed), så `\b` prövades inte (D65). Taglinen avvek från källbilden (A14, D64). I andra varvet gav `matt` mot JPEG:en (`.scratch/logo/r2/matt-20261122T213717.log`, HEAD 37c9059) `RADER MED DIFF SKILD FRÅN 0: 10`, vilket ledde till D68. Efter husets nya `d` (3bcf6dd) gav `matt-fore` `RADER UTANFÖR TOLERANS 0,25: 1` (huset) och `matt` 0, med största absoluta diff 0,17 (koordinatorn, 2026-11-22). Användaren bytte sedan källa (A15). Tredje varvet: kodcommit ac4a9c4, och 27 loggar kördes i en följd 2026-11-23 kl. 11:38:51–11:39:46 mot HEAD f090452 i `.scratch/logo/r3/`. Alla nedan gav `EXIT=0` och `ÄNDRADE: 0`. `kod-oforandrad-20261123T113851.log`: `git diff --quiet ac4a9c4… f090452… -- web docs/brand .gitattributes`. `png-20261123T113851.log`: `PNG: 1706x400 bitdjup 8 färgtyp 6`. `brand-filer-20261123T113852.log`: bara `docs/brand/logo-source.png`. `matt-20261123T113853.log`: `RADER UTANFÖR TOLERANS 0,25: 0`, största diff 0.12, `HUS KOMMANDON: MALALAVAHAZ` och fem radier 5.3 i båda filerna. `matt-neg-20261123T113854.log`: 1 rad utanför. `matt-hus-neg-20261123T113856.log`: `MLALVAHAZ` och 1 rad utanför. `skarmbild-20261123T113855.log`: `favicon-skarmbild.png 336x325 px`. `farg-20261123T113858.log`: `YTOR MED DIFF SKILD FRÅN 0,0,0: 0`. `text-20261123T113859.log`: ingen träff. `ordmarke-vikt-20261123T113859.log`: vikt 669. `ordmarke-matt-20261123T113904.log`: x 435.9, y 307, storlek 290.6, ls −1.96. `ordmarke-20261123T113910.log`: `RADER UTANFÖR TOLERANS 1,0: 0` och `IDENTISKA PIXLAR: ja`. `ordmarke-neg-20261123T113912.log`: 2 rader utanför. `mutationer-20261123T113946.log`: alla 42 poster `FALLERADE` med rätt testfil och fall, `ÖVERLEVDE: 0` och `KÖRDA: 42 AV 42`. `formjamforelse.txt` (HEAD f090452): märket stämmer på alla sex rader, och ordmärkets G, r, a, n, n och b avviker i form som skillnad mellan Inter och källans typsnitt (F9, D72). Utdragen står i 4.5, "Utfall i 1.8 tredje varvet". Tidigare och ogiltiga loggar i samma katalog: loggarna från 11:10–11:11 (`kod-oforandrad` utan `.gitattributes`), och mutationsloggarna nedan, med skäl. `mutationer-20261123T111152.log`: avbruten, `S1 EXIT=3221225794` (0xC0000142), och ingen `EXIT=`-rad sist. `mutationer-20261123T111418.log` och `mutationer-20261123T111748.log`: `S1 EJ KÖRD (signal SIGTERM)` (för liten `maxBuffer`) och `KÖRDA: 41 AV 42`. `mutationer-20261123T112113.log`: `\b` i ersättningarna blev backsteg, så C5, C6 och C9-C15 körde fel mutant. Granskaren underkände den (LARDOMAR 2026-11-23). `mutationer-20261123T113225.log`: räkningarna är giltiga (`KÖRDA: 42 AV 42`), men `HEAD: 312899539a332463c35d0ef6a088a50e89a8e66f` skiljer sig från `<H>` f090452 i de övriga loggarna, och Kodkravet kräver samma `<H>` i alla loggar. |
| - | `*.pdf binary` i `.gitattributes` (avsnitt 10, D57) | Raden saknades i `.gitattributes` efter commit e5237ad (arkitekten läste filen 2026-11-20). Raden lades till i commit cca8e39 (enligt koordinatorn). Arkitekten läste filen 2026-11-22: `*.pdf binary` står sist i filen, på rad 12. Kontrollkommandona för PDF:en i avsnitt 10 har ingen utdata i underlaget. PDF:en togs bort i 1.8 tredje varvet (D71), och raden står kvar. Kontrollen gäller nu `docs/brand/logo-source.png`. Körd av byggaren i 1.8 tredje varvet, 2026-11-23, HEAD f090452. `png-eol-20261123T113852.log`: `i/-text w/-text attr/-text` och `EXIT=0`. `png-blob-20261123T113853.log` och `sha256-20261123T113852.log`: samma summa `e379c6729460a1512237025c08fa3ed7240f4d999765dbc70143bdf091a510e5` för källfil, kopia och blob, och `EXIT=0`. |
| - | UI-paketet 1.9 (5.1, "Beviset för UI-paketen", D78-D80, D82) | **Gällande bevis, efter omgranskningen (D83).** Kodcommit `<k>` 8b733b4, `<H>` 6ee5c1b. Loggarna i `.scratch/1.9/` från 2026-11-23 kl. 17:42:36–17:43:10 har alla `HEAD: 6ee5c1b78cd837923b6907c8c6f9126bafd4c4c0`, `ÄNDRADE: 0` och `EXIT=0` sist. `kod-oforandrad-20261123T174236.log`: `git diff --quiet 8b733b4d234b72a5aedffde2eb1db45451ce0e7f 6ee5c1b78cd837923b6907c8c6f9126bafd4c4c0 -- web`. `npm-ls-20261123T174237.log`: `react-router@8.5.2`. `css-hover-20261123T174250.log`: `.not-disabled\:hover\:bg-primary-800:not(:disabled):hover`. K8–K11 och K29 står på sina rader ovan. `mutationer-20261123T174310.log`: `REGEL UTAN ID: 0`, med sex rader `UNDANTAG` (dubblett U13, U22, U26, U30, U29 och U19) enligt "Undantag i 1.9". Alla 66 poster har `EXIT=`, egen testfil `ja` och `FALL …: ja`, och loggen slutar med `ÖVERLEVDE: 0`, `KÖRDA: 66 AV 66` och `EXIT=0`. **Ersatt omgång, tredje varvet (17:22:41–17:23:16):** den var grön, men den gällde före omgranskningen. Omgranskningen hittade felet att två `Input` utan `id` kunde få samma `id`, och därefter fick detektorn en träff per led (D83). Kodcommit `<k>` aefaccb, `<H>` 79e580b. Loggarna i `.scratch/1.9/` från 2026-11-23 kl. 17:22:41–17:23:16 har alla `HEAD: 79e580b91ea4da6b5bddfec2c84b4844b99cacb1`, `ÄNDRADE: 0` och `EXIT=0` sist. `kod-oforandrad-20261123T172241.log`: `git diff --quiet aefaccb491dd482548c505b086bad0111ea88e9c 79e580b91ea4da6b5bddfec2c84b4844b99cacb1 -- web`. `npm-ls-20261123T172242.log`: `react-router@8.5.2`, och `package.json` har `"react-router": "8.5.2"`. `css-hover-20261123T172255.log`: `.not-disabled\:hover\:bg-primary-800:not(:disabled):hover`. K8–K11 och K29 står på sina rader ovan. `mutationer-20261123T172316.log`: diffbas 4759111, diffen mot aefaccb, `REGEL UTAN ID: 0`, med en rad `UNDANTAG (dubblett U19)` för `… \|\| undefined` enligt "Undantag i 1.9". Alla 54 poster har `EXIT=` med modulens egen testfil (`EGEN TESTFIL …: ja` 54 gånger) och `FALL "<fallsträng>": ja` 54 gånger, och loggen slutar med `ÖVERLEVDE: 0`, `KÖRDA: 54 AV 54` och `EXIT=0`. Tidigare omgångar i samma katalog, ersatta eller ogiltiga: (a) 12:31:02–12:31:37, kodcommit a7d9587, var gröna med `KÖRDA: 33 AV 33`, men granskaren underkände 1.9 2026-11-23. Koden följde 6.1 och 6.2, men specen saknade `ref` i typerna, grannvärdet `''` för `id` och `to`, och fem av exportmutationerna (D80). Omgången är ersatt. (b) Andra varvet, kodcommit 987460a, lämnades tillbaka före beviset, eftersom avstämningen gav `REGEL UTAN ID: 11` (D82); inga loggar i `.scratch/1.9/` hör till den. (c) 12:26:24–12:27:03 är ogiltig av skälet nedan. Utfallet för (a): kodcommit a7d9587. Loggarna i `.scratch/1.9/` från 2026-11-23 kl. 12:31:02–12:31:37 har alla `HEAD: a7d9587a1447aa41ed19a1e4259cca8b356c344a`, `ÄNDRADE: 0` och `EXIT=0`. `kod-oforandrad-20261123T123102.log`: `git diff --quiet a7d9587… a7d9587… -- web`. `npm-ls-20261123T123103.log`: `react-router@8.5.2`, och `package.json` har `"react-router": "8.5.2"`. `css-hover-20261123T123117.log`: `.not-disabled\:hover\:bg-primary-800:not(:disabled):hover`. K8–K11 och K29 står på sina rader ovan. `mutationer-20261123T123137.log`: diffbasen 4759111, 12 rader `VILLKOR` och `VILLKOR UTAN ID: 0`. U1–U33 är alla `FALLERADE` med modulens egen testfil och fallet i "Fångas av" bland de fallerade testnamnen, `ÖVERLEVDE: 0` och `KÖRDA: 33 AV 33`. Ogiltig omgång i samma katalog: loggarna från 12:26:24–12:27:03 (`kod-oforandrad-20261123T122624.log` till `mutationer-20261123T122703.log`). Byggarens körskript `.scratch/1.9/run-logs.sh` skickade `\:` i stället för specens `\\:` till grep (`KOMMANDO` i `css-hover-20261123T122641.log`), och därför gav `css-hover` `EXIT=1`. Specens kommando var rätt, vilket omgången 12:31 visar. |
| - | UI-paketet 1.10 (5.1, "Beviset för UI-paketen", D79, D82-D84) | Kodcommit `<k>` cb73c11 och `<H>` cb73c11. Loggarna i `.scratch/1.10/` från 2026-11-23 kl. 19:25:27–19:28:26 har alla `HEAD: cb73c117b0bf304ba442a36a3c21019db5d2e586`, `ÄNDRADE: 0` och `EXIT=0` sist (i `k29` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261123T192527.log`: `git diff --quiet cb73c117b0bf304ba442a36a3c21019db5d2e586 cb73c117b0bf304ba442a36a3c21019db5d2e586 -- web`. `css-motion-20261123T192540.log`: raden `prefers-reduced-motion:no-preference){.motion-safe\:animate-pulse`, alltså finns animationen i den byggda CSS:en bara inom `no-preference`. K8–K11 och K29 står på sina rader ovan. `mutationer-20261123T192826.log`: `DIFFBAS: 8b733b4d234b72a5aedffde2eb1db45451ce0e7f`, diffen mot cb73c11 med `EXIT=0`, `REGEL UTAN ID: 0` och fyra rader `UNDANTAG` (dubblett V27, V29, V32 och V35) enligt "Undantag i 1.10". Alla 44 poster har `EXIT=1` (vitest) eller `EXIT=2` (tsc, V10, V17, V38, V40, V42 och V44, med `TS2322`, `TS2305` eller `TS2724` i felraden), `EGEN TESTFIL …: ja` och `FALL "<fallsträng>": ja`, och loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 44 AV 44` och `EXIT=0`. Granskaren godkände 1.10 enligt D83 och gav två fynd märkta `nästa uppgift` (LARDOMAR 2026-11-23, P5, 1.10): Tailwind läste testfilerna, och klasserna i EmptyState prövades inte. Båda tas i 1.11 (D85). |
| - | UI-paketet 1.11 (5.1, "Beviset för UI-paketen", D79, D82, D83, D85, D86, D88) | **Gällande bevis, omgång 2, efter rättningen i D88.** Kodcommit `<k>` 1e1c414, `<H>` 718728c. Loggarna i `.scratch/1.11/` från 2026-11-23 kl. 21:32:04–21:32:46 har alla `HEAD: 718728cbdd804f32fbcd166babd2b08e49af68c9`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261123T213204.log`: `git diff --quiet 1e1c41409afa842f3269363f60359a9d30abbbed 718728cbdd804f32fbcd166babd2b08e49af68c9 -- web` och `EXIT=0`. `css-testklasser-fore-20261123T204433.log` (`HEAD: cb73c117b0bf304ba442a36a3c21019db5d2e586`, före ändringen av `index.css`, undantagen från kravet på samma `HEAD`; samma logg som i omgång 1, eftersom rättningen i D88 inte rörde `index.css`): K10 och därefter raden `}.animate-pulse{` och `EXIT=0`, alltså hittade mönstret den fristående regeln. `css-testklasser-20261123T213217.log`: ingen rad och `EXIT=1`, alltså var den borta efter `@source not`. `css-outline-20261123T213218.log`: `.outline-current{outline-color:currentColor}` och `EXIT=0`. `css-motion-20261123T213220.log`: `prefers-reduced-motion:no-preference){.motion-safe\:animate-pulse` och `EXIT=0`. K8–K11 och K29 står på sina rader ovan. `mutationer-20261123T213246.log`: `DIFFBAS: cb73c117b0bf304ba442a36a3c21019db5d2e586`, `K: 1e1c41409afa842f3269363f60359a9d30abbbed`, diffen mot 1e1c414 med `EXIT=0`, `REGEL UTAN ID: 0`, raden `REGEL 1 src/components/ui/Toast.tsx: if: durationMs > 2147483647 … -> W74` och sju rader `UNDANTAG` (dubblett W4, W6, W33, W10, W22, W25 och W49) enligt "Undantag i 1.11". Alla poster W1–W75 har `EXIT=1` (vitest) eller `EXIT=2` (tsc, W67 och W70), `EGEN TESTFIL …: ja` och `FALL "<fallsträng>": ja` (`EGEN TESTFIL.*: ja` och `FALL ".*": ja` gav 75 träffar var). W74 fällde `durationMs 2147483648 kastar` och W75 `durationMs 2147483647 stänger inte direkt`, båda med `Tests  1 failed | 276 passed (277)`. Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 75 AV 75` och `EXIT=0`. **Ersatt omgång 1 (21:04:29–21:05:10).** Den var grön, men granskningen av 1.11 hittade en blockerande bugg (D83): `durationMs` över 2147483647 klarade kontrollen men stängde notisen direkt (LARDOMAR 2026-11-23, P5, 1.11). Rättningen i D88 (kodcommit 1e1c414) lade till den övre gränsen, testen och W74–W75, och beviset kördes om helt som omgång 2 ovan. Omgång 1: kodcommit `<k>` 7d242c3, `<H>` 8efd6e8. Loggarna i `.scratch/1.11/` från 2026-11-23 kl. 21:04:29–21:05:10 har alla `HEAD: 8efd6e8dc337c057092fec93f2d23fa0c04a4a3d`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261123T210429.log`: `git diff --quiet 7d242c3a38fd6018505bd916dccb0be7436733e5 8efd6e8dc337c057092fec93f2d23fa0c04a4a3d -- web` och `EXIT=0`. `css-testklasser-fore-20261123T204433.log` (`HEAD: cb73c117b0bf304ba442a36a3c21019db5d2e586`, före ändringen av `index.css`, undantagen från kravet på samma `HEAD`): K10 och därefter raden `}.animate-pulse{` och `EXIT=0`, alltså hittade mönstret den fristående regeln. `css-testklasser-20261123T210442.log`: ingen rad och `EXIT=1`, alltså var den borta efter `@source not`. `css-outline-20261123T210443.log`: `.outline-current{outline-color:currentColor}` och `EXIT=0`. `css-motion-20261123T210444.log`: `prefers-reduced-motion:no-preference){.motion-safe\:animate-pulse` och `EXIT=0`. K8–K11 och K29 står på sina rader ovan. `mutationer-20261123T210510.log`: `DIFFBAS: cb73c117b0bf304ba442a36a3c21019db5d2e586`, diffen mot 7d242c3 med `EXIT=0`, `REGEL UTAN ID: 0` och sju rader `UNDANTAG` (dubblett W4, W6, W33, W10, W22, W25 och W49) enligt "Undantag i 1.11". Alla 73 poster har `EXIT=`, `EGEN TESTFIL …: ja` och `FALL "<fallsträng>": ja` (219 sådana rader, 3 × 73), och loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 73 AV 73` och `EXIT=0`. Första försöket med testmetoden i D85 gav `10 failed | 265 passed` i `Toast.test.tsx` (timeout i `user.*`), och byggaren lämnade tillbaka 1.11; testerna skrevs om enligt D86 före beviset. |
| - | UI-paketet 1.5b (5.1, "Beviset för UI-paketen", 5.7, D79, D82, D83, D85, D87, D89) | **Gällande bevis, efter D89.** Kodcommit `<k>` 09585fd, `<H>` b281b7a. Loggarna i `.scratch/1.5b/` från 2026-11-24 kl. 11:03:46–11:05:46 har alla `HEAD: b281b7a2a3e6a0684c17eb8ad6b76626ffdd7433`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `k29-kontroll-prov-20261124T110346.log` (från roten): de tre raderna står på raden K29 ovan, alla med `K29-FILER EXIT=` lika med `VÄNTAT=`, och `EXIT=0`. `kod-oforandrad-20261124T110347.log`: `git diff --quiet 09585fdea59b9ff1f4aa0653840f9b08f94976f6 b281b7a2a3e6a0684c17eb8ad6b76626ffdd7433 -- web` och `EXIT=0`. K8–K11 och K29 står på sina rader ovan. `mutationer-20261124T110546.log`: `UNDANTAGSTABELL: 0 rader inklusive rubrik och avskiljare`, `DIFFBAS: 1e1c41409afa842f3269363f60359a9d30abbbed`, `K: 09585fdea59b9ff1f4aa0653840f9b08f94976f6`, diffen mot 09585fd med `EXIT=0`, `REGEL`-rader för regel 3 och 5, till R4–R12, R16, R19, R20 och R23, och `REGEL UTAN ID: 0`, utan undantag enligt "Undantag i 1.5b". Alla poster R1–R29 har `EXIT=1` (vitest), `EGEN TESTFIL …: ja` och `FALL "<fallsträng>": ja` (`^R[0-9]+ EXIT=1 FALLERADE` gav 29 träffar, och tillsammans med `EGEN TESTFIL .*: ja$` och `FALL ".*": ja$` 87, 3 × 29). Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 29 AV 29` och `EXIT=0`. **Ersatt första omgång (10:17:10–10:20:16).** Kodcommit `<k>` och `<H>` 09585fd (`HEAD: 09585fdea59b9ff1f4aa0653840f9b08f94976f6` i alla loggar). `kod-oforandrad-20261124T101710.log`, `k8-20261124T101712.log`, `k9-20261124T101716.log`, `k10-20261124T101719.log`, `k11-20261124T101723.log`, `k8b-20261124T101744.log` och `k9b-20261124T101748.log` gav `EXIT=0`, och `mutationer-20261124T102016.log` gav `REGEL UTAN ID: 0`, `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 29 AV 29` och `EXIT=0`. Men `k29-20261124T101733.log` gav `K29-FILER EXIT=1` på ett helt täckt urval, eftersom den gamla kontrollen fällde `Branches     : 100% ( 0/0 )`. K29-kontrollen ändrades i D89 (villkor 3 i 5.1, "Antalet mätta filer"), och hela beviset kördes om med `k29_filer`, så att alla loggar har samma `HEAD`. Koden ändrades inte. Provet `k29-kontroll-prov-20261124T103931.log` (HEAD 5f85871) är ersatt av provet i den gällande omgången av samma skäl. |
| - | Hero 1.12 (7.1, avsnitt 8, 5.1 "Beviset för UI-paketen" och "Bara i 1.12", D89-D91, D93) | **Gällande bevis, tredje varvet (D95–D97).** Kodcommit `<k>` och `<H>` 43115bc. Loggarna i `.scratch/1.12/` från 2026-11-24 kl. 22:18:27–22:24:07 har alla `HEAD: 43115bc3c47363e01e5e56baa669ccdcc4c66ee1`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261124T221827.log`: `git diff --quiet 43115bc… 43115bc… -- web` och `EXIT=0`. `css-gradient-20261124T221918.log`: raderna för `.from-overlay{` och `.to-overlay-strong{` och `EXIT=0`. `bredd-320-20261124T221927.log` (från `web/`): `SIDA / SCROLLWIDTH 320 INNERWIDTH 320 ok` och `SIDA /finns-inte SCROLLWIDTH 320 INNERWIDTH 320 ok`, varje `HÖGER`-rad `ok` (logotypens länk slutar på 176.9 px, `Logga in` på 304 px), `LOGGA IN header RADER 1 ok` på båda sidorna och `LOGGA IN main RADER 1 ok` på `/`, `FEL: 0` och `EXIT=0`. `bredd-320-fore-20261124T205327.log` (D96:s skript mot bygget av 0595c9e, `HEAD: 0595c9e…`, undantagen från kravet på samma `HEAD` enligt villkor (3)): `SCROLLWIDTH 327 INNERWIDTH 320 fel` på båda sidorna, `HÖGER div.flex 327.015625 fel` och `HÖGER button.inline-flex 327.015625 fel` på båda, `LOGGA IN header RADER 2 fel` på båda, `FEL: 8` och `EXIT=1`; skriptet hittar alltså felet som granskaren mätte. K8–K11 och K29 står på sina rader ovan (`Tests  395 passed (395)`, `N=10`, 84/84 och 78/78). `media-sha-20261124T222351.log`: samma tre summor som `k31-20261124T115447.log` och `EXIT=0`, så mediekontrollerna från första varvet gäller. `anvandarnamn-20261124T222353.log`: ingen utdata och `EXIT=0`; användarnamnet står bara i Vitests `RUN`-rad i `k11` och `k29`, som godtas (D94). `mutationer-20261124T222407.log`: `UNDANTAGSTABELL: 7 undantag`, `DIFFBAS: 09585fdea59b9ff1f4aa0653840f9b08f94976f6`, `K: 43115bc3c47363e01e5e56baa669ccdcc4c66ee1`, `REGEL UTAN ID: 0`. Alla 94 poster (H1–H96 utan H17 och H18) har `EXIT=1 FALLERADE`, egen testfil `ja` och `FALL "<fallsträng>": ja`, och ingen post har EXIT=124 eller `EJ KÖRD` (D97: `timeout 240` per post). H95 fälldes i `Hero.test.tsx` av `Logga in kommer före Se hur det fungerar` (och i `LandingPage.test.tsx` av tabbtestet), med `Tests  2 failed | 393 passed (395)`. Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 94 AV 94` och `EXIT=0`; körtiden var 67 min 49 s, i snitt cirka 43 s per post. **Ogiltiga och ersatta försök i tredje varvet:** mutationskörningen mot bcbe533 gav `REGEL UTAN ID: 1` (`LOGO_LINK_BASE`, D96), och nästa körning hade H95 med fallet i fel testfil och tio poster som nådde 120 s (D97); båda ersattes av körningen ovan. **Användarens godkännande av loopen** från första varvet gäller fortfarande, eftersom mediefilerna inte ändrades. **Ersatt andra varvet (D93).** Beviset nedan var grönt, men omgranskningen underkände 1.12 på WCAG 1.4.10: vid 320×640 i Chrome gav `/` och `/finns-inte` `scrollWidth` 327, och `Logga in` i sidhuvudet bröts över två rader och klipptes (LARDOMAR 2026-11-24, P5, 1.12 andra varvet). Felet låg i specen (5.7), som rättades i D95. Kodcommit `<k>` 0595c9e, `<H>` 90c409d. Loggarna i `.scratch/1.12/` från 2026-11-24 kl. 20:00:11–20:01:13 har alla `HEAD: 90c409d910411005da7d1b22a2e224d19b2644a4`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261124T200011.log`: `git diff --quiet 0595c9e914d4334b7311917bf2b34d794008c9b1 90c409d910411005da7d1b22a2e224d19b2644a4 -- web` och `EXIT=0`. `css-gradient-20261124T200027.log`: en rad som börjar med `.from-overlay{--tw-gradient-from:var(--color-overlay);` och en med `.to-overlay-strong{--tw-gradient-to:var(--color-overlay-strong);`, och `EXIT=0`. K8–K11 och K29 står på sina rader ovan (`k11` och `k29`: `Tests  392 passed (392)`; `k29`: `N=10`, `10 files fully covered.` och `K29-FILER EXIT=0`). `media-sha-20261124T200102.log`: `914392479cfde3bf…` (webm), `6f1392eb1733044…` (mp4) och `04a28e0728a78de…` (poster), samma tre summor som `k31-20261124T115447.log`, och `EXIT=0`; därför gäller `k18`, `k31`, `k31-utan-kalla`, `k31-fel-fil`, `k21-webm` och `k21-mp4` från första varvet och kördes inte om (5.1, "Bara i 1.12"). `anvandarnamn-20261124T200103.log`: ingen utdata och `EXIT=0`. Vitests rad ` RUN  v5.1.1 <absolut sökväg>` i `k11` och `k29` innehåller användarnamnet och godtas (5.1, D94). `mutationer-20261124T200113.log`: `UNDANTAGSTABELL: 7 undantag` (läst enligt D92), `DIFFBAS: 09585fdea59b9ff1f4aa0653840f9b08f94976f6`, `K: 0595c9e914d4334b7311917bf2b34d794008c9b1`, diffen över de tio filerna med `EXIT=0`, åtta rader `REGEL 3 … -> INGEN KLASS (D91, …)` (`HERO_POSTER`, `REDUCED_MOTION_QUERY`, `HERO.title`, `HERO.lead`, `HERO.pauseLabel`, `HERO.playLabel`, `LOGIN_VARIANT.onLight` och `LOGIN_VARIANT.onDark`), regel 5-träffarna `aria-hidden="true" #1 -> H37` och `#2 -> H39` (detektorn numrerar lika träffar, D93), sju rader `UNDANTAG` enligt "Undantag i 1.12" och `REGEL UTAN ID: 0`. Alla 91 poster (H1–H93 utan H17 och H18) har `EXIT=1 FALLERADE`, `EGEN TESTFIL …: ja` och `FALL "<fallsträng>": ja` (91 träffar var, 0 rader `: nej`, `ÖVERLEVDE` eller `EJ KÖRD` per post), och loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 91 AV 91` och `EXIT=0`. **Användarens godkännande av loopen** från första varvet gäller fortfarande, eftersom videon och mediefilerna inte ändrades (se nedan). **Ersatt första varvet.** Granskningen av 3ebdf6f (2026-11-24) underkände 1.12 på den blockerande buggen med pausknappen (LARDOMAR 2026-11-24, P5, 1.12), och användarens beslut A17 (`Logga in` i stället för `Testa demon` och `/demo`) ändrade samma filer, så hela beviset kördes om som andra varvet (D93). Utfallen från första varvet nedan gäller fortfarande för mediefilerna (K18, K21, K31) och användarens godkännande av loopen. Kodcommit `<k>` 3ebdf6f, `<H>` 3ebdf6f. **Användarens godkännande av loopen:** `.scratch/1.12/loop-besked-20261124T140647.txt` har `DATUM: 2026-11-24 14:06:48 +0100`, `HEAD: 3ebdf6f4ab2e95bc6be64c1c4c5924c9a5f29954`, `PORT: 5199` och `SVAR: "De ser bra ut. bygg vidare."`. Före commit (2026-11-24 kl. 11:54:42–11:54:47, HEAD b56f6b8): `k18`, `k31-utan-kalla`, `k31-fel-fil` och `k31` (raden K31 ovan). Efter commit har loggarna i `.scratch/1.12/` från 2026-11-24 kl. 12:00:13–12:01:50 alla `HEAD: 3ebdf6f4ab2e95bc6be64c1c4c5924c9a5f29954`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261124T120013.log`: `git diff --quiet 3ebdf6f… 3ebdf6f… -- web` och `EXIT=0`. `css-gradient-20261124T120039.log`: en rad som börjar med `.from-overlay{--tw-gradient-from:var(--color-overlay);` och en med `.to-overlay-strong{--tw-gradient-to:var(--color-overlay-strong);`, och `EXIT=0`. K8–K11, K18, K21, K29 och K31 står på sina rader ovan. `media-sha-20261124T120125.log`: samma tre SHA256 som `k31`. `anvandarnamn-20261124T120130.log`: ingen utdata och `EXIT=0`. `mutationer-20261124T120150.log`: `DIFFBAS: 09585fdea59b9ff1f4aa0653840f9b08f94976f6`, `K: 3ebdf6f…`, diffen med `EXIT=0`, sex rader `REGEL 3 … -> INGEN KLASS (D91, …)` (`HERO_POSTER`, `REDUCED_MOTION_QUERY`, `HERO.title`, `HERO.lead`, `HERO.pauseLabel` och `HERO.playLabel`), H66 och H67 för leden i `??`, åtta rader `UNDANTAG` enligt "Undantag i 1.12" och `REGEL UTAN ID: 0`. Alla 67 poster har `EXIT=1`, `EGEN TESTFIL …: ja` och `FALL "<fallsträng>": ja` (67 träffar var), och loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 67 AV 67` och `EXIT=0`. Detektorn gav en regel 5-träff för `aria-hidden="true"` i `Hero.tsx` (-> H37), fast filen har två (video och gradient); H39 kördes ändå som post och fälldes. Ogiltiga loggar i samma katalog: de från 11:41–11:42 (`k18-20261124T114151.log` till `k31-20261124T114206.log`), som kördes före D91. |
| - | Så fungerar det 1.13 (6.9, 7.2, 5.1 "Beviset för UI-paketen", "Provet i 1.13" och "Mutationerna i 1.13", D92, D97, D98, D99, D100) | **Gällande bevis, andra varvet (D99).** Kodcommit `<k>` och `<H>` 36dc8cb. Loggarna i `.scratch/1.13/` från 2026-11-25 kl. 11:30:11–11:32:50 och mutationsloggen 22:16:31 har alla `HEAD: 36dc8cb1f50994a2fe051e4b56306aad3878e00a`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` och `k29-n1` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261125T113011.log`: `git diff --quiet 36dc8cb… 36dc8cb… -- web` och `EXIT=0`. K8–K11 och K29 står på sina rader ovan (`k10` med den lata chunken `HowItWorks-BsyQRrsw.js`, `Tests  436 passed (436)`, `N=7`, 52/52 och 47/47), och `k29-n1` och `k29-kontroll-prov` på raden K29. `ankare-20261125T113045.log` (från `web/`, efter `k10`): `FALL ny-flik ANROP 1 TOP 372 MARGIN 16 SCROLLY 428 MAX 428 SIDFEL 0 ok`, `FALL reduce ANROP 1 TOP 372 MARGIN 16 SCROLLY 428 MAX 428 SIDFEL 0 ok`, `FALL okant-id ANROP 0 TOP 800 MARGIN 16 SCROLLY 0 MAX 428 SIDFEL 0 ok`, `FALL utan-ankare ANROP 0 TOP 800 MARGIN 16 SCROLLY 0 MAX 428 SIDFEL 0 ok`, `FALL klick ANROP 0 TOP 372 MARGIN 16 SCROLLY 428 MAX 428 SIDFEL 0 ok`, `FEL: 0` och `EXIT=0`; sidan rullades alltså så långt den kunde (`SCROLLY` = `MAX`), eftersom omslaget inte når upp till `scroll-mt-4` vid 1280×800. `ankare-fore-20261125T112946.log` (bygget av 861ea17 i kopian, `HEAD: 861ea1781542e998f27bca70d3a8433c2a092821`, undantagen från kravet på samma `HEAD`): `ny-flik` och `reduce` med `ANROP 0 TOP 800 … SCROLLY 0 … fel`, de tre andra fallen `ok`, `FEL: 2` och `EXIT=1`; skriptet hittar alltså felet som granskaren mätte, och `klick` var `ok` redan före D99. `detektor-prov-20261125T113247.log`: `PROV: extra rad <i aria-hidden="true" /> i LoginIcon.tsx`, `REGEL 5 src/components/icons/LoginIcon.tsx: aria-hidden="true" #2 -> SAKNAR ID`, `REGEL UTAN ID: 1` och `EXIT=0`. `d-id-20261125T113249.log`: `PLAN 1.13: D83 D92 D93 D95 D97 D98 D99`, samma rad för `ARKITEKTUR 1.13`, `BARA I PLAN: -`, `BARA I ARKITEKTUR: -` och `EXIT=0`. `d-id-fore-20261125T113250.log` (planen i 8e9b565): `PLAN 1.13: D83 D92 D93 D95`, `BARA I ARKITEKTUR: D97 D98 D99` och `EXIT=1`. `mutationer-20261125T221631.log`: `UNDANTAGSTABELL: 3 undantag`, `DIFFBAS: 43115bc3c47363e01e5e56baa669ccdcc4c66ee1`, `K: 36dc8cb1f50994a2fe051e4b56306aad3878e00a`, tre rader `UNDANTAG` (dubblett S8, S10 och S2) och `REGEL UTAN ID: 0`. Alla 48 poster (S1–S42 och S53–S58) har `EXIT=1 FALLERADE` (`^S[0-9]+ EXIT=1 FALLERADE` gav 48 träffar), och `EGEN TESTFIL …: ja` och `FALL "<fallsträng>": ja` gav 96 träffar tillsammans (2 × 48); ingen rad `: nej`, `EJ KÖRD` eller `124`. S53 och S54 fälldes av `rullar till ankaret när sidan öppnas med det` och `rullar en gång vid montering och inte vid klick på Se hur det fungerar`, S55 av 14 test bland dem `ett ankare som inte finns ger ingen rullning och inget fel`, S56 bara av `rullar en gång vid montering och inte vid klick på Se hur det fungerar`, S57 bara av `rullar till ankaret när sidan öppnas med det`, och S58 av fyra test bland dem `rullar inte utan ankare`. Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 48 AV 48` och `EXIT=0`. **Ogiltiga mutationsloggar i andra varvet:** `mutationer-20261125T113305.log` slutar efter S12 med `S13 EJ KÖRD (1)`, ankaret för S14 och `EXIT=1`, utan `KÖRDA`-rad. Enligt byggaren gick datorn i Modern Standby (Kernel-Power 506/566 kl. 11:37:57 och 507 kl. 22:13:45), och `timeout` räknar inte tid i vänteläge (D100). `mutationer-20261125T221526.log` slutar efter `REGEL UTAN ID: 0` utan någon post och utan `EXIT=`-rad; byggaren stoppade den själv innan någon post hade körts. Båda ersattes av `mutationer-20261125T221631.log` med samma `HEAD`. **Ersatt första varvet, underkänt i granskningen 2026-11-25 (D99).** Granskningen fann att en ny flik med `/#sa-fungerar-det` öppnade sidan högst upp; felet låg i specen (6.9, D92). Beviset nedan var grönt, men gäller koden före D99. Ingen logg i `.scratch/1.13/` från första varvet innehåller `PROV` eller `SAKNAR ID` (granskaren, 2026-11-25: självtestet från D98 saknades). Kodcommit `<k>` och `<H>` 861ea17. Loggarna i `.scratch/1.13/` från 2026-11-25 kl. 00:14:33–00:16:14 har alla `HEAD: 861ea1781542e998f27bca70d3a8433c2a092821`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` och `k29-n1` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261125T001433.log`: `git diff --quiet 861ea17… 861ea17… -- web` och `EXIT=0`. K8–K11 och K29 för första varvet står på sina rader ovan (`k10` med den lata chunken `HowItWorks-C7GJBfSP.js`, `Tests  432 passed (432)`, `N=7`, 50/50 och 45/45), och `k29-n1` och `k29-kontroll-prov` på raden K29. `mutationer-20261125T001614.log`: `UNDANTAGSTABELL: 3 undantag` (läst enligt D92), `DIFFBAS: 43115bc3c47363e01e5e56baa669ccdcc4c66ee1`, `K: 861ea1781542e998f27bca70d3a8433c2a092821`, diffen över de sju filerna med `EXIT=0`, tre rader `UNDANTAG` (dubblett S8, S10 och S2) enligt "Undantag i 1.13" och `REGEL UTAN ID: 0`. Alla 42 poster (S1–S42) har `EXIT=1 FALLERADE`, och `EGEN TESTFIL …: ja` och `FALL "<fallsträng>": ja` gav 84 träffar tillsammans (2 × 42); ingen rad `: nej`, `EJ KÖRD` eller `EXIT=124` (D97: `timeout 240` per post, `timeout 28800` för skriptet). Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 42 AV 42` och `EXIT=0`; körtiden var 00:16:14–00:29:49 enligt byggaren. Skriptet hade byggarens två ändringar som D98 för in i 5.1 (`UNDANTAG_NAMN` definierad, post utan nummer gäller `#1`). |
| - | Lokalerna 1.14 (6.9, 7.3, avsnitt 8, 5.1 "Beviset för UI-paketen", "Bara i 1.14" och "Mutationerna i 1.14", D97, D98, D100–D106) | **Gällande bevis: andra varvet (D105, D106).** Kodcommit `<k>` 4ce258c721d7921ec17eec0b1404bfd48d7ea9a0, `<H>` 822bdbeae60efac93d85579c77a957ff3213767b. `k18`, `k18-muxer` och `k22` från före första varvets commit (HEAD 9804ac4, raderna K18 och K22 ovan) gäller, eftersom andra varvet inte ändrade något under `public/media`, `media-src` eller `scripts/media`. Loggarna efter commit i `.scratch/1.14/` från 2026-11-26 kl. 10:26:45–10:29:36 och mutationsloggen 10:33:59 har `HEAD: 822bdbeae60efac93d85579c77a957ff3213767b`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261126T102645.log`: `git diff --quiet 4ce258c… 822bdbe… -- web` och `EXIT=0`. `oforandrade-20261126T102647.log`: `git diff --quiet 36dc8cb… 4ce258c… -- <filerna i 7.3, utan App.tsx och LazySection.tsx, med NotFoundPage.tsx>` och `EXIT=0`. K8–K11 och K29 står på sina rader ovan (`Tests  535 passed (535)`, `N=7`, 96/96, 18/18, 34/34 och 86/86). `ankare-20261126T102712.log`: 24 rader `ok`, alla mål med `TOP 16 MARGIN 16` utom `okant-id`, `utan-ankare` (`ANROP 0`, `SCROLLY 0`) och `avbruten` (`ANROP 0`, `SCROLLY 120`), `FEL: 0` och `EXIT=0`. `chunkfel-20261126T102808.log`: sju rader `ok`, alla med `H1 1 BANNER 1 RAA 0 SIDFEL 0`; `premises`, `howitworks`, `ankare-ovanfor` och `ankare-mal` med `FELRUTA 1 BUSY 0`, `ankare-ovanfor` med `ANROP 1 TOP 16 MARGIN 16` och `ankare-mal` med `ANROP 1`; `ladda-om` med `FELRUTA 0`; `404` med `FELRUTA 0`; `aldrig` med `BUSY 1 ANROP 0 … OBS 1 DISC 1 ADD 4 REM 4` (D106); `FEL: 0` och `EXIT=0`. `media-sha-20261126T102932.log`: samma 27 summor som `k22-20261125T230025.log` (jämförda rad för rad). `anvandarnamn-20261126T102933.log`: ingen utdata och `EXIT=0`. `detektor-prov-20261126T102934.log`: `PROV: extra rad <i id="lokalerna-rubrik" /> i Premises.tsx`, `REGEL 5 src/features/landing/sections/Premises.tsx: id="lokalerna-rubrik" #2 -> SAKNAR ID`, `REGEL UTAN ID: 1` och `EXIT=0`. `d-id-20261126T102936.log`: `PLAN 1.14` och `ARKITEKTUR 1.14` båda `D28 D79 D82 D83 D97 D98 D99 D100 D101 D102 D103 D105 D106`, `BARA I PLAN: -`, `BARA I ARKITEKTUR: -` och `EXIT=0`. I kopiorna: `k22-utan-kalla-20261126T103013.log` (`HEAD: 4ce258c…`, `ÄNDRADE: 0`): `Hittar ingen källa: media-src/premises/sauna.svg.`, ingen rad från `git status` och `EXIT=1`. `ankare-fore-20261126T103114.log` (`HEAD: 7b2a0a9…`): `ny-flik-lokalerna`, `langsam` och `avbruten` `fel` i alla tre fönstren (`TOP -196`, `-100` och `112` för `ny-flik-lokalerna`), `FEL: 9` och `EXIT=1`. `chunkfel-fore-20261126T103220.log` (`HEAD: affaa14…`): `premises`, `howitworks`, `ankare-ovanfor`, `ankare-mal`, `ladda-om` och `404` `fel` med `H1 0 BANNER 0 … RAA 3` (React Routers felsida), `aldrig` `fel` med `OBS 1 DISC 0 ADD 4 REM 0` (ingen tidsgräns före D105), `FEL: 7` och `EXIT=1`. `mutationer-20261126T103359.log`: `UNDANTAGSTABELL: 0 undantag`, `DIFFBAS: 36dc8cb1f50994a2fe051e4b56306aad3878e00a`, `K: 4ce258c721d7921ec17eec0b1404bfd48d7ea9a0`, regel 5-raderna bara för P30, P31 och P47, regel 1-raderna för `?:` i `LazySection.tsx` till P67, P68 och P69, och `REGEL UTAN ID: 0`. Alla 89 poster (P1–P89) har `EXIT=1 FALLERADE` (`^P[0-9]+ EXIT=1 FALLERADE` gav 89 träffar), och rader som slutar med `: ja` gav 178 träffar (2 × 89); ingen rad `: nej`, `EJ KÖRD` eller `124`. Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 89 AV 89` och `EXIT=0`. **Vakenhållningen (D100, D104):** `vaken-20261126T103353.log` har `VAKEN START 2026-11-26 10:33:54 FÖREGÅENDE=0x80000000`, 35 rader `VAKEN … FÖREGÅENDE=0x80000001` och `VAKEN SLUT 2026-11-26 11:08:55 FÖREGÅENDE=0x80000001`, och `mut-vaken.out` slutar med `VAKEN EXIT=0`; körtiden var alltså cirka 35 minuter. Förprovet `forprov-chunkfel-20261126T102149.log` och `utredning-chunkfel-20261126T102216.log` är underlaget för D106, inte bevis. **Första varvet, underkänt 2026-11-26 och ersatt av andra varvet (D105).** Kodcommit `<k>` och `<H>` affaa14. Före commit (HEAD 9804ac4, undantagna): `k18`, `k18-muxer` och `k22` (raderna K18 och K22 ovan). Loggarna efter commit i `.scratch/1.14/` från 2026-11-25 kl. 23:50:13–23:53:51 och mutationsloggen 23:55:05 har `HEAD: affaa14675fc8ff393a1a0055e657354a5af7e34` (utom `ankare-fore`), `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261125T235013.log`: `git diff --quiet affaa14… affaa14… -- web` och `EXIT=0`. `oforandrade-20261125T235014.log`: `git diff --quiet 36dc8cb… affaa14… -- <filerna i 7.3>` och `EXIT=0`. K8–K11, K22 och K29 står på sina rader ovan (`Tests  517 passed (517)`, `N=4`, 50/50 och 46/46). `ankare-20261125T235033.log`: 24 rader `ok`, alla mål med `TOP 16 MARGIN 16` (`ny-flik`, `reduce`, `klick`, `ny-flik-lokalerna` och `langsam` i alla tre fönstren, till exempel `FÖNSTER 1280x800 FALL langsam ANROP 1 TOP 16 MARGIN 16 SCROLLY 1212 MAX 1328 SIDFEL 0 ok`), `okant-id` och `utan-ankare` med `ANROP 0` och `SCROLLY 0`, `avbruten` med `ANROP 0` och `SCROLLY 120`, `FEL: 0` och `EXIT=0`. `ankare-fore-20261125T235351.log` (bygget av 7b2a0a9, `HEAD: 7b2a0a959b4bc1cb1b10e06c35b3580ab6684920`): `ny-flik-lokalerna`, `langsam` och `avbruten` `fel` i alla tre fönstren (`TOP -196`, `-100` och `112` för `ny-flik-lokalerna`), `FEL: 9` och `EXIT=1`. `media-sha-20261125T235236.log`: samma 27 summor som `k22`. `anvandarnamn-20261125T235237.log`: ingen utdata och `EXIT=0`. `detektor-prov-20261125T235239.log`: `PROV: extra rad <i id="lokalerna-rubrik" /> i Premises.tsx`, `REGEL 5 src/features/landing/sections/Premises.tsx: id="lokalerna-rubrik" #2 -> SAKNAR ID`, `REGEL UTAN ID: 1` och `EXIT=0`. `d-id-20261125T235240.log`: `PLAN 1.14` och `ARKITEKTUR 1.14` båda `D28 D79 D82 D83 D97 D98 D99 D100 D101 D102 D103`, `BARA I PLAN: -`, `BARA I ARKITEKTUR: -` och `EXIT=0`. `k22-utan-kalla-20261125T235319.log`: raden K22 ovan. `mutationer-20261125T235505.log`: `UNDANTAGSTABELL: 0 undantag`, `DIFFBAS: 36dc8cb1f50994a2fe051e4b56306aad3878e00a`, `K: affaa14675fc8ff393a1a0055e657354a5af7e34`, regel 5-raderna bara för P30, P31 och P47 (ingen rad för `aria-busy`, D103) och `REGEL UTAN ID: 0`. Alla 66 poster (P1–P66) har `EXIT=1 FALLERADE` (`^P[0-9]+ EXIT=1 FALLERADE` gav 66 träffar), och `EGEN TESTFIL …: ja` och `FALL "<fallsträng>": ja` gav 132 träffar tillsammans (2 × 66); ingen rad `: nej`, `EJ KÖRD` eller `124`. P53 fälldes av `rullar först när de lata sektionerna har laddat` med `Tests  1 failed | 516 passed (517)` (D103). Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 66 AV 66` och `EXIT=0`. **Vakenhållningen (D100, D104):** `vaken-20261125T235459.log` har `VAKEN START 2026-11-25 23:55:01 FÖREGÅENDE=0x80000000`, 26 rader `VAKEN … FÖREGÅENDE=0x80000001` från 23:56:01 till 00:21:02 och `VAKEN SLUT 2026-11-26 00:21:02 FÖREGÅENDE=0x80000001`, och `mut-vaken.out` slutar med `VAKEN EXIT=0`; körtiden var alltså cirka 26 minuter. **Ersatta och ogiltiga loggar:** loggarna mot 7b2a0a9 (23:07:10–23:08:25) gällde koden före D102, och `ankare-20261125T230726.log` var `ok` för `ny-flik-lokalerna` bara genom ledet `SCROLLY` = `MAX` (D102). `utredning-ankare-20261125T230950.log` och `forprov-ankare-20261125T233259.log` (HEAD 68df7dc) är utredning och förprov, inte bevis. Byggaren rapporterade de två stoppen mot 68df7dc (D103) från `--regel` och förprovet av P51–P66 (`.scratch/1.14/forprov.mjs`). |
| - | För styrelsen 1.15 (7.4, 5.1 "Beviset för UI-paketen", "Bara i 1.15" och "Mutationerna i 1.15", D97, D98, D100, D102, D103, D105–D107) | **Gällande bevis.** Kodcommit `<k>` och `<H>` 0d35070ba905af367dfa1faf109f033f733c443f. Loggarna i `.scratch/1.15/` från 2026-11-26 kl. 11:47:15–11:50:16 och mutationsloggen 11:50:57 har `HEAD: 0d35070ba905af367dfa1faf109f033f733c443f`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261126T114715.log`: `git diff --quiet 0d35070… 0d35070… -- web` och `EXIT=0`. `oforandrade-20261126T114716.log`: `git diff --quiet 4ce258c… 0d35070… -- <filerna i 7.4>` och `EXIT=0`. K8–K11 och K29 står på sina rader ovan (`Tests  562 passed (562)`, `N=3`, 55/55, 4/4, 16/16 och 52/52). `ankare-20261126T114737.log`: 26 rader `ok`, alla mål med `TOP 16 MARGIN 16` utom `okant-id` och `utan-ankare` (`ANROP 0`, `SCROLLY 0`), `avbruten` (`ANROP 0`, `SCROLLY 120`) och `ny-flik-for-styrelsen`, som gav `ANROP 1 TOP 16.21875 MARGIN 16` vid 1280×400 och `ANROP 1 TOP 15.984375 MARGIN 16` vid 390×700 (inom ±1); `FEL: 0` och `EXIT=0`. `chunkfel-20261126T114831.log`: åtta rader `ok`, alla med `H1 1 BANNER 1 RAA 0 SIDFEL 0`; `forboard` med `FELRUTA 1 BUSY 0`, och `aldrig` med `BUSY 1 ANROP 0 … OBS 1 DISC 1 ADD 4 REM 4`; `FEL: 0` och `EXIT=0`. `anvandarnamn-20261126T115013.log`: ingen utdata och `EXIT=0`. `detektor-prov-20261126T115014.log`: `PROV: extra rad <i id="for-styrelsen-rubrik" /> i ForBoard.tsx`, `REGEL 5 src/features/landing/sections/ForBoard.tsx: id="for-styrelsen-rubrik" #2 -> SAKNAR ID`, `REGEL UTAN ID: 1` och `EXIT=0`. `d-id-20261126T115016.log`: `PLAN 1.15` och `ARKITEKTUR 1.15` båda `D79 D82 D83 D97 D98 D100 D102 D103 D105 D106 D107`, `BARA I PLAN: -`, `BARA I ARKITEKTUR: -` och `EXIT=0`. `mutationer-20261126T115057.log`: `UNDANTAGSTABELL: 0 undantag`, `DIFFBAS: 4ce258c721d7921ec17eec0b1404bfd48d7ea9a0`, `K: 0d35070ba905af367dfa1faf109f033f733c443f`, regel 3-raderna `BOARD_SECTION` … `BOARD_CAPTION` till B1–B11 och fälten i `content.ts` som `INGEN KLASS (D91 …)`, regel 5-raderna till B12–B15 och B31, och `REGEL UTAN ID: 0`. Alla 34 poster (B1–B34) har `EXIT=1 FALLERADE` (`^B[0-9]+ EXIT=1 FALLERADE` gav 34 träffar), och rader som slutar med `: ja` gav 68 träffar (2 × 34); ingen rad `: nej`, `EJ KÖRD` eller `124`. Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 34 AV 34` och `EXIT=0`. **Vakenhållningen (D100, D104):** `vaken-20261126T115050.log` har `VAKEN START 2026-11-26 11:50:54 FÖREGÅENDE=0x80000000`, 16 rader `VAKEN … FÖREGÅENDE=0x80000001` (11:51:54–12:06:55) och `VAKEN SLUT 2026-11-26 12:06:55 FÖREGÅENDE=0x80000001`, och `mut-vaken.out` slutar med `VAKEN EXIT=0`; körtiden var cirka 16 minuter, alltså i snitt cirka 28 s per post. **Avvikelse, godtagen utan omkörning:** byggaren rapporterade att andra sessioner körde tester på datorn under `mutationer`, i strid med "Under körningen körs inget annat tungt" (5.1, "Tidsgränser", D97). Regeln finns för att en post inte ska nå `timeout 240` och ge 124, och ingen post gav 124 eller `EJ KÖRD`. Den andra risken, att belastning fäller ett tidskänsligt test och får en mutant att se fälld ut, visade sig inte heller: varje post fälldes av fallets eget test (`FALL … ja`), och alla fallerade filer i loggen är `ForBoard.test.tsx`, `content.test.ts` eller `LandingPage.test.tsx`, alltså testfilerna för de muterade filerna, utan fallerade test i någon annan fil. Kvar är fallet att belastning fäller just fallets eget test. För B1–B29 kan det inte ske: testen i `ForBoard.test.tsx` och `content.test.ts` renderar synkront och väntar inte på någon tid. B30–B34 prövar `LandingPage.test.tsx`, där mutanten tar bort, flyttar eller döper om sektionen eller laddar den direkt, och fallets kontroll (`getElementById`, reservytans klass, `compareDocumentPosition` eller att h2 saknas direkt efter `render` respektive aldrig hittas) fäller den oberoende av belastning. Regeln gäller oförändrad för senare uppgifter. Förproven `forprov-ankare-20261126T113106.log`, `forprov-chunkfel-20261126T113159.log` och `forprov-mutationer-20261126T113228.log` är inte bevis. |
| - | Mobilappen 1.16 (7.5, 5.1 "Beviset för UI-paketen", "Bara i 1.16" och "Mutationerna i 1.16", D97, D98, D100, D102, D103, D105–D109) | **Gällande bevis.** Kodcommit `<k>` och `<H>` 15cfc5be82e5c7825456ad66bdcdbd526ec53b30. Loggarna i `.scratch/1.16/` från 2026-11-26 kl. 12:51:47–12:55:00 och mutationsloggen 14:25:08 har `HEAD: 15cfc5be82e5c7825456ad66bdcdbd526ec53b30`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `kod-oforandrad-20261126T125147.log`: `git diff --quiet 15cfc5b… 15cfc5b… -- web` och `EXIT=0`. `oforandrade-20261126T125148.log`: `git diff --quiet 0d35070… 15cfc5b… -- <filerna i 7.5>` och `EXIT=0`. K8–K11 och K29 står på sina rader ovan (`Tests  590 passed (590)`, `N=5`, 70/70, 4/4, 21/21 och 67/67). `ankare-20261126T125215.log`: 28 rader `ok`; `ny-flik-mobilappen` gav `ANROP 1 TOP 16.21875 MARGIN 16` vid 1280×400 och `ANROP 1 TOP 15.984375 MARGIN 16` vid 390×700, och `ny-flik-for-styrelsen` samma värden; `FEL: 0` och `EXIT=0`. `chunkfel-20261126T125321.log`: nio rader `ok`; `mobileapp` med `H1 1 BANNER 1 FELRUTA 1 RAA 0 BUSY 0 … SIDFEL 0`, och `aldrig` med `OBS 1 DISC 1 ADD 4 REM 4`; `FEL: 0` och `EXIT=0`. `anvandarnamn-20261126T125456.log`: ingen utdata och `EXIT=0`. `detektor-prov-20261126T125458.log`: `PROV: extra rad <i id="mobilappen-rubrik" /> i MobileApp.tsx`, `REGEL 5 src/features/landing/sections/MobileApp.tsx: id="mobilappen-rubrik" #2 -> SAKNAR ID`, `REGEL UTAN ID: 1` och `EXIT=0`. `d-id-20261126T125500.log`: `PLAN 1.16` och `ARKITEKTUR 1.16` båda `D79 D82 D83 D97 D98 D100 D102 D103 D105 D106 D107 D108`, `BARA I PLAN: -`, `BARA I ARKITEKTUR: -` och `EXIT=0`. `mutationer-20261126T142508.log`: `UNDANTAGSTABELL: 0 undantag`, `DIFFBAS: 0d35070ba905af367dfa1faf109f033f733c443f`, `K: 15cfc5be82e5c7825456ad66bdcdbd526ec53b30`, regel 3 för `ILLUSTRATION_FIGURE` och `ILLUSTRATION_CAPTION` till M1 och M2 och de nya konstanterna i `MobileApp.tsx`, `APP_PHONE` och `BOARD_PANEL` som `INGEN KLASS`, ForBoards oförändrade konstanter som `INTE I DIFFEN` (M40–M48 är extra-poster, D108), regel 5 med `aria-hidden="true" #1` och `#2` till M5 och M6, och `REGEL UTAN ID: 0`. Alla 53 poster (M1–M53) har `EXIT=1 FALLERADE` (`^M[0-9]+ EXIT=1 FALLERADE` gav 53 träffar), och rader som slutar med `: ja` gav 106 träffar (2 × 53); ingen rad `: nej`, `EJ KÖRD` eller `124`. Alla fallerade filer är testfilerna för de muterade filerna eller för deras anropare (`IllustrationFigure.test.tsx`, `ForBoard.test.tsx`, `MobileApp.test.tsx`, `content.test.ts` och `LandingPage.test.tsx`). Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 53 AV 53` och `EXIT=0`. **Vakenhållningen (D100, D104):** `vaken-20261126T142503.log` har `VAKEN START 2026-11-26 14:25:04 FÖREGÅENDE=0x80000000`, 21 rader `VAKEN … FÖREGÅENDE=0x80000001` (14:26:04–14:46:04) och `VAKEN SLUT 2026-11-26 14:46:04 FÖREGÅENDE=0x80000001`; körtiden var cirka 21 minuter. **Avvikelse, godtagen av användaren 2026-11-26 (D109):** ett annat projekt på datorn startade hela tiden nya `node --test`. `vantan.log` visar `ANDRA-PROCESSER` 3–11 varje minut från 12:55:16, och byggaren väntade till 14:25 innan `mutationer` startade. `bevakning.log` visar `ANDRA 0` till 14:29:19 och 3–17 från 14:30:24 till slutet (`KLAR`). Användaren valde "Kör ändå". Ingen post gav 124. **Instabilt test (D109):** vid M16 (` text-primary-900` borttagen ur `APP_TITLE`) fallerade också `LandingPage.test.tsx > ger upp efter 10 s om en sektion aldrig laddar`, som mutationen inte kan påverka; körningen låg i minuten då belastningen började (`ANDRA 17` 14:30:24). M16 fälldes av sitt eget test (`MobileApp.test.tsx > rubriken har sina klasser`, `FALL … ja`), och testet är inte fall för någon post i 1.16, så beviset står. Testet lämnas till granskaren som instabilt under belastning. Förproven `forprov-ankare-20261126T122705.log`, `forprov-chunkfel-20261126T122754.log` och `forprov-mutationer-20261126T122844.log` är inte bevis. |
| - | Prisplan 1.17 (7.6, 5.1 "Beviset för UI-paketen", "Bara i 1.17" och "Mutationerna i 1.17", D97, D98, D100, D102, D103, D105–D113) | **Gällande bevis (D113).** Kodcommit `<k>` 9dd51e59792564413c024b49e2d169e89b8daa86, `<H>` 3f9b94bcba40e66e659c3bbb961bea731b39f08a. Loggarna efter commit i `.scratch/1.17/` från 2026-11-29 kl. 16:31:26–16:43:51 och mutationsloggen 16:44:13 har `HEAD: 3f9b94bcba40e66e659c3bbb961bea731b39f08a`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`). `finns-20261129T160816.log` (`HEAD: 9afff9e…`, undantagen, läser bara 15cfc5b): 40 rader som slutar med `ok`, alltså alla poster i tabellen i "Bara i 1.17" också D111:s och D112:s, `FEL: 0` och `EXIT=0`. `kod-oforandrad-20261129T163126.log`: `git diff --quiet 9dd51e5… 3f9b94b… -- web` och `EXIT=0`. `oforandrade-20261129T163127.log`: `git diff --quiet 15cfc5b… 9dd51e5… -- <filerna i 7.6>` och `EXIT=0`. K8–K11 och K29 står på sina rader ovan (`k10` med den lata chunken `Pricing-G51ip5-6.js`, `Tests  616 passed (616)`, `N=3`, 59/59, 4/4, 18/18 och 55/55). `ankare-20261129T163145.log`: 30 rader `ok`; `ny-flik-prisplan` gav `ANROP 1 TOP 16.21875 MARGIN 16` vid 1280×400 och `ANROP 1 TOP 15.984375 MARGIN 16` vid 390×700 (inom ±1), `ny-flik-for-styrelsen` och `ny-flik-mobilappen` samma värden; `FEL: 0` och `EXIT=0`. `chunkfel-20261129T163234.log`: tio rader `ok`, alla med `H1 1 BANNER 1 RAA 0 SIDFEL 0`; `pricing` med `FELRUTA 1 BUSY 0`, och `aldrig` med `BUSY 1 ANROP 0 … OBS 1 DISC 1 ADD 4 REM 4`; `FEL: 0` och `EXIT=0`. `instabil-20261129T163322.log` (efter `k11`, ensam): `UPPVÄRMNING EXIT=0 SVIT 16743 ms`, `BASELINE EXIT=0 PASSED 616 FAILED 0 GER-UPP passed 391 ms SVIT 16782 ms ok`, tio rader `KÖRNING <i> LAST 16 EXIT=0 PASSED 616 FAILED 0 GER-UPP passed … ok` med `SVIT` 51 153–63 022 ms, ingen rad `FALLERAT`, `MAX GER-UPP 1705 ms`, `FEL: 0` och `EXIT=0`; inget test i sviten föll alltså i någon av de tio körningarna under last. `instabil-fore-20261129T142713.log` (kopian av 15cfc5b, `HEAD: 15cfc5b…`, undantagen): `FÖRDRÖJNING INSATT: 1`, `TestingLibraryElementError: Unable to find role="heading" and name "Lokalerna"`, `Tests  1 failed | 37 skipped (38)` och `EXIT=1`. `instabil-fordrojd-20261129T162420.log` (kopian av 9dd51e5, `HEAD: 9dd51e5…`, undantagen): `FÖRDRÖJNING INSATT: 1`, `Tests  1 passed | 40 skipped (41)`, ingen rad med `failed` och `EXIT=0`. `anvandarnamn-20261129T164348.log`: ingen utdata och `EXIT=0`. `detektor-prov-20261129T164349.log`: `PROV: extra rad <i id="prisplan-rubrik" /> i Pricing.tsx`, `REGEL 5 src/features/landing/sections/Pricing.tsx: id="prisplan-rubrik" #2 -> SAKNAR ID`, `REGEL UTAN ID: 1` och `EXIT=0`. `d-id-20261129T164351.log`: `PLAN 1.17` och `ARKITEKTUR 1.17` båda `D27 D79 D82 D83 D93 D97 D98 D100 D102 D103 D105 D106 D107 D108 D109 D110 D111 D112 D113`, `BARA I PLAN: -`, `BARA I ARKITEKTUR: -` och `EXIT=0`. `mutationer-20261129T164413.log`: `UNDANTAGSTABELL: 0 undantag`, `DIFFBAS: 15cfc5be82e5c7825456ad66bdcdbd526ec53b30`, `K: 9dd51e59792564413c024b49e2d169e89b8daa86`, diffen över `Pricing.tsx`, `content.ts` och `LandingPage.tsx` (D113), regel 3 till Q1–Q9 och fälten i `content.ts` som `INGEN KLASS (D91 …)`, regel 5 till Q10, Q11 och Q32, och `REGEL UTAN ID: 0`. Alla 38 poster (Q1–Q38) har `EXIT=1 FALLERADE` (`^Q[0-9]+ EXIT=1 FALLERADE` gav 38 träffar), och rader som slutar med `: ja` gav 76 träffar (2 × 38); ingen rad `: nej`, `EJ KÖRD` eller `124`. Q36 och Q37 fälldes av `setup.test.ts > find och waitFor väntar högst 5000 ms` och Q38 av `setup.test.ts > ett test får högst 20000 ms` (`EGEN TESTFIL src/test/setup.test.ts: ja`). Arkitekten läste `TESTNAMN`-raderna för Q10, Q11, Q14 och Q19, som fällde flest test: alla är test av Prisplan i `Pricing.test.tsx` eller test i `LandingPage.test.tsx` som söker regionen eller h2 `Prisplan`, alltså test som mutationen kan påverka (D109). Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 38 AV 38` och `EXIT=0`. **Vakenhållningen (D100, D104):** `vaken-20261129T164407.log` har `VAKEN START 2026-11-29 16:44:08 FÖREGÅENDE=0x80000000`, 16 rader `VAKEN … FÖREGÅENDE=0x80000001` (16:45:08–17:00:10) och `VAKEN SLUT 2026-11-29 17:00:10 FÖREGÅENDE=0x80000001`, och `mut-vaken.out` slutar med `VAKEN EXIT=0`; körtiden var cirka 16 minuter. **Iakttagelse (D109, D111):** Chrome och andra node-processer var igång under körningen; inga antal (`bevaka.sh` ingår inte i beviset). Ingen post gav 124. **`DIFF_FILES` i `mutate.mjs`:** byggaren ändrade `[PR, CT, LP, ST]` till `[PR, CT, LP]`, utan `setup.ts`. Ändringen är godkänd: den följer "Diffens filer är K29-urvalet för 1.17" och D113, `--regel` gav enligt byggaren samma utfall med och utan `setup.ts` (filen har inga regel 1–9-träffar), och Q36–Q37 kördes som extra-poster. **Ersatta loggar:** loggarna mot f0bb40f (14:08:51–14:27:36; `instabil-20261129T141135.log` med `FAILED 6` och `FAILED 2` i körning 6 och 9, D111), mot f509cfb (14:43:50–14:57:34; `instabil-20261129T144545.log` med en fallerad kontroll av `aria-busy` i körning 1, D112) och mot 9dd51e5 (16:09:47–16:24:20; `k29-20261129T162233.log` med `K29-FILER EXIT=1`, D113) är ersatta, utom `instabil-fore-20261129T142713.log` (kopian av 15cfc5b, gäller) och `instabil-fordrojd-20261129T162420.log` (kopian av `<k>`, gäller). `finns-20261129T134314.log` och `finns-20261129T143957.log` är ersatta av `finns-20261129T160816.log`. Förproven `forprov-ankare-20261129T135324.log`, `forprov-chunkfel-20261129T135417.log`, `forprov-mutationer-20261129T135524.log` och `forprov-q36-q38-20261129T144211.log`, och `bevakning-20261129T140835.log`, är inte bevis. |
| - | Vanliga frågor 1.18 (7.7, 5.1 "Beviset för UI-paketen", "Bara i 1.18" och "Mutationerna i 1.18", D97, D98, D100, D102, D103, D105, D106, D109–D114) | **Gällande bevis.** Kodcommit `<k>` och `<H>` 1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf. Loggarna efter commit i `.scratch/1.18/` från 2026-11-29 kl. 17:46:58–18:02:29 och mutationsloggen 18:03:06 har `HEAD: 1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf`, `ÄNDRADE: 0` och `EXIT=<kod>` sist (i `k29` följd av `K29-FILER EXIT=0`); arkitekten läste varje logg. `finns-20261129T172638.log` (`HEAD: ead661a…`, undantagen, läser bara 9dd51e5): 37 rader som slutar med `ok` (35 `FINNS` och 2 `SAKNAS`, för `Faq.tsx` och `Faq.test.tsx`), alltså alla poster i tabellen i "Bara i 1.18", `FEL: 0` och `EXIT=0`. `kod-oforandrad-20261129T174658.log`: `git diff --quiet 1f2af1b… 1f2af1b… -- web` och `EXIT=0`. `oforandrade-20261129T174700.log`: `git diff --name-only 9dd51e5… 1f2af1b… -- web` gav exakt raderna i blocket i "Bara i 1.18", i samma ordning, och `EXIT=0`. K8–K11 och K29 står på sina rader ovan (`k10` med den lata chunken `Faq-BOatgrwr.js`, `Tests  633 passed (633)`, `N=3`, 58/58, 4/4, 19/19 och 52/52). `ankare-20261129T174723.log`: 33 rader `ok`; `ny-flik-prisplan` gav `ANROP 1 TOP 16.21875 MARGIN 16 SCROLLY 3313 MAX 3961` vid 1280×800 (inom ±1, alltså når `#prisplan` överkanten, som uträknat i D114), och `TOP 16.21875` vid 1280×400 och `TOP 15.984375` vid 390×700; `ny-flik-vanliga-fragor` gav `ANROP 1 TOP 16.21875 MARGIN 16 SCROLLY 3591 MAX 4101` vid 1280×400 och `ANROP 1 TOP 15.984375 MARGIN 16 SCROLLY 6189 MAX 6387` vid 390×700; `FEL: 0` och `EXIT=0`. Ur raderna vid 1280×400 räknat (`scrollHeight` 4501, `#vanliga-fragor` från 3607,2 px): Vanliga frågor var 893,8 px hög vid 1280 px bredd. `chunkfel-20261129T174817.log`: elva rader `ok`, alla med `H1 1 BANNER 1 RAA 0 SIDFEL 0`; `faq` med `FELRUTA 1 BUSY 0`, och `aldrig` med `BUSY 1 ANROP 0 … OBS 1 DISC 1 ADD 4 REM 4`; `FEL: 0` och `EXIT=0`. `faq-20261129T174849.log`: sju rader `ok` med `SIDFEL 0` och `LANKAR 0`: `stangd` `EXPANDED 000000000 SYNLIGA 000000000`, `klick` `010000000`/`010000000` med `SVAR ja`, `klick-igen` `000000000`/`000000000`, `enter` och `mellanslag` `100000000`/`100000000` med `FOKUS "Vad är Grannbo?"` och `SVAR ja`, `tab` `000000000`/`000000000` med `FOKUS "Hur loggar jag in?"`, och `flera` `100000001`/`100000001` med `SVAR ja`; `FEL: 0` och `EXIT=0`. I `stangd`, där inget har fokus, blev `FOKUS` hela sidans text, eftersom `document.activeElement` var `<body>` (byggarens iakttagelse); fallet har inget krav på `<fokus>`, så raden är giltig, och kontraktet ändrades efter körningen (D114, `BODY`). `faq-prov-20261129T180229.log` (kopian av `<k>` med `hidden={false}`, `HEAD: 1f2af1b…`, undantagen): raden `1` från `grep -c`, bygget med `EXIT=0` inuti, sju rader med `SYNLIGA 111111111` och `fel`, bland dem `FALL stangd EXPANDED 000000000 SYNLIGA 111111111 … fel`, `FEL: 7` och `EXIT=1`. `instabil-20261129T174925.log` (efter `k11`, ensam): `UPPVÄRMNING EXIT=0 SVIT 18698 ms`, `BASELINE EXIT=0 PASSED 633 FAILED 0 GER-UPP passed 396 ms SVIT 19242 ms ok`, tio rader `KÖRNING <i> LAST 16 EXIT=0 PASSED 633 FAILED 0 GER-UPP passed … ok` med `SVIT` 59 477–73 876 ms, ingen rad `FALLERAT`, `MAX GER-UPP 837 ms`, `FEL: 0` och `EXIT=0`. `anvandarnamn-20261129T180144.log`: ingen utdata och `EXIT=0`. `detektor-prov-20261129T180146.log`: `PROV: extra rad <i id="vanliga-fragor-rubrik" /> i Faq.tsx`, `REGEL 5 src/features/landing/sections/Faq.tsx: id="vanliga-fragor-rubrik" #2 -> SAKNAR ID`, `REGEL UTAN ID: 1` och `EXIT=0`. `d-id-20261129T180147.log`: `PLAN 1.18` och `ARKITEKTUR 1.18` båda `D79 D82 D83 D85 D91 D93 D97 D98 D100 D102 D103 D105 D106 D107 D108 D109 D110 D111 D112 D113 D114`, `BARA I PLAN: -`, `BARA I ARKITEKTUR: -` och `EXIT=0`. `mutationer-20261129T180306.log`: `UNDANTAGSTABELL: 0 undantag`, `DIFFBAS: 9dd51e59792564413c024b49e2d169e89b8daa86`, `K: 1f2af1ba0e0846322ba8fbd4dff869c3cad0fabf`, diffen över `Faq.tsx`, `content.ts` och `LandingPage.tsx`, regel 3 till Y1–Y4 och fälten i `content.ts` som `INGEN KLASS (D91 …)`, regel 5 till Y5, Y6 och Y26, och `REGEL UTAN ID: 0`. Alla 29 poster (Y1–Y29) har `EXIT=1 FALLERADE`, varje post har `EGEN TESTFIL …: ja` och `FALL "<fallsträng>": ja` (`: nej\|^Y[0-9]+ EXIT=1 FALLERADE\|: ja$` gav 87 träffar, alltså 29 + 2 × 29 och ingen `: nej`); ingen rad `EJ KÖRD` eller `124`. Arkitekten läste alla `TESTNAMN`-rader: de fallerade testen är test i `Faq.test.tsx` och `content.test.ts`, och i `LandingPage.test.tsx` de tre testen för Vanliga frågor och testen som använder `afterLoading` (Y8, Y16, Y18, Y25), som väntar på h2 `Vanliga frågor`; alla är test som mutationen kan påverka (D109). Loggen slutar med `UNDERKÄNDA: 0`, `ÖVERLEVDE: 0`, `KÖRDA: 29 AV 29` och `EXIT=0`. **Vakenhållningen (D100, D104):** `vaken-20261129T180300.log` har `VAKEN START 2026-11-29 18:03:01 FÖREGÅENDE=0x80000000`, 14 rader `VAKEN … FÖREGÅENDE=0x80000001` (18:04:01–18:17:01) och `VAKEN SLUT 2026-11-29 18:17:01 FÖREGÅENDE=0x80000001`, och `mut-vaken.out` slutar med `VAKEN EXIT=0`; körtiden var cirka 14 minuter. **Iakttagelse (D109):** annat var igång på datorn under körningen enligt koordinatorn; inga antal. Ingen post gav 124. **Inte bevis:** `forprov-mutationer-20261129T173321.log` (samma `HEAD`, körd utan vakenhållning före ordningen i "Bara i 1.18"; den gav också `KÖRDA: 29 AV 29` och `ÖVERLEVDE: 0`). |
| - | Borttagningen 1.18b (7.12, 5.1 "Beviset för UI-paketen", "Bara i 1.18b" och "Mutationerna i 1.18b", D97, D98, D100, D102, D103, D105, D106, D109–D116, F13) | **Gällande bevis.** Kodcommit `<k>` och `<H>` 3b63c2754d1141152724675cab4fa1b4b853b4fd, `feat(web): ta bort Mobilappen och Prisplan från startsidan (1.18b, D115)`. Loggarna i `.scratch/1.18b/` från 2026-11-30, enligt byggaren; alla utom `finns` har `HEAD: 3b63c27…` och `ÄNDRADE: 0`. **Före kodningen:** `finns-20261130T215033.log` (HEAD fbd4ccf, diffbas 1f2af1b i `git show`): 49 rader `ok`, `FEL: 0`, EXIT=0. **Efter commit:** `kod-oforandrad-20261130T215858.log` EXIT=0; `oforandrade-20261130T215900.log` exakt de raderna i det första blocket i "Bara i 1.18b", EXIT=0; `oforandrade-rot-20261130T215903.log` raden `mobile/README.md`, EXIT=0; `mobile-borta-20261130T215905.log` raden `0`, EXIT=0; `borta-20261130T215907.log` (med `\b[Aa]ppen\b`) ingen rad, EXIT=1; `borta-test-20261130T215909.log` raderna 209–213, 218 och 219 med texten i det andra blocket, EXIT=0; `css-borta-20261130T215939.log` `0`, EXIT=1; K8–K11 och K29 i sina rader ovan. `ankare-20261130T215940.log`: 32 rader `ok` (10 vid `1280x400`, 12 vid `1280x800`, 10 vid `390x700`), `FEL: 0`, EXIT=0; `ny-flik-for-styrelsen` och `ny-flik-vanliga-fragor` gav `TOP` 16,22 eller 15,98 mot `MARGIN 16`, och vid `1280x800` gav `ny-flik-vanliga-fragor` `SCROLLY 2717 MAX 2758` (41 px under största möjliga rullning; den uträknade marginalen i "Bara i 1.18b" var 40,8 px); `gammalt-mobilappen` och `gammalt-prisplan` gav `ANROP 0 SCROLLY 0 SIDFEL 0 ok`. `chunkfel-20261130T220034.log`: alla nio fallen `ok` (i `aldrig` `OBS 1 DISC 1 ADD 4 REM 4`), `FEL: 0`, EXIT=0. `faq-20261130T220102.log`: alla sju fallen `ok` (`stangd` `00000000` med `FOKUS BODY`, `flera` `10000001`), `FEL: 0`, EXIT=0. `faq-prov-20261130T222045.log` (kopia av `<k>`): raden `1`, `FALL stangd … SYNLIGA 11111111 … fel`, `FEL: 7`, EXIT=1. `instabil` (D116): `instabil-20261130T220134.log` underkänd (`KÖRNING 1 LAST 16 EXIT=1 PASSED 352 FAILED 0 … fel`, 32 av 45 testfiler i `instabil/20261130T210135-1.json`, orsaken okänd eftersom stderr inte sparades; `FEL: 1`, EXIT=1); ersatt av `instabil-20261130T222836.log` med det ändrade skriptet: `UPPVÄRMNING EXIT=0 SVIT 16712 ms`, `BASELINE EXIT=0 PASSED 592 FAILED 0 FILER 45 … SVIT 16762 ms ok`, `KÖRNING 1`–`10` `LAST 16 EXIT=0 PASSED 592 FAILED 0 FILER 45 … ok` med `SVIT` 54 722–81 044 ms, ingen rad `FALLERAT` eller `SAKNADE FILER`, `MAX GER-UPP 966 ms`, `FEL: 0`, EXIT=0. Raderna `SAKNADE FILER` och `STDERR` i det ändrade skriptet har inte prövats i någon körning, eftersom ingen körning gav `fel`. `anvandarnamn-20261130T221948.log` EXIT=0. `detektor-prov-20261130T221949.log`: `REGEL 5 … id="for-styrelsen" -> SAKNAR ID`, `REGEL UTAN ID: 1`, EXIT=0. `d-id-20261130T221951.log`: `BARA I PLAN: -` och `BARA I ARKITEKTUR: -`, EXIT=0, körd före D116. Med D116 på rad 1.18b i avsnitt 11 gäller den loggen inte längre; `d-id-20261130T224442.log` (HEAD 3b63c27, `ÄNDRADE: 2`, bara `docs/ARKITEKTUR.md` och `docs/plan.md`) gav 19 D-id på båda raderna, `BARA I PLAN: -`, `BARA I ARKITEKTUR: -` och EXIT=0. `mutationer-20261130T222118.log`: `DIFFBAS` 1f2af1b, `REGEL UTAN ID: 0`, `UNDANTAGSTABELL: 0 undantag`, `ÖVERLEVDE: 0`, `KÖRDA: 8 AV 8` (Z1–Z8), ingen post med 124 eller `EJ KÖRD`, EXIT=0; Z5 och Z6 fälldes av `TS2578` på rad 209 och 211 i `content.test.ts`, och Z8 gav `FÖREKOMST: 3 AV 3`. Vakenhållningen: `vaken-20261130T222112.log` med `0x80000001` fyra gånger och `VAKEN SLUT`, och `mut-vaken.out` med `VAKEN EXIT=0`. **Förprov, inte bevis:** `forprov-prettier-20261130T215333.log` (formen med en rad per medlem i `SectionId` gav EXIT=1 i `prettier --check`; ledde till enradsformen och nya ankare för Z5 och Z6, D115). |
| - | Versionslåsningar | Kontrollerade av byggaren 2026-11-20 med `npm view` och provinstallation: ESLint 10 med `eslint-plugin-jsx-a11y` 6.10.2 gav ERESOLVE, EXIT=1 (D39); `typescript-eslint` 8.73.0 kräver TypeScript `>=4.8.4 <6.1.0` (D40). |
| - | Docker | 2026-11-20 fanns Docker inte (koordinatorn). Användaren installerade Docker Desktop själv (A12). 2026-11-22 gav `docker --version` utdatan `Docker version 29.9.3, build 5457199` (byggarens körningar 17:02 och 17:20 +0100, blocket "K14-K17 efter D63"). |
| - | `git remote -v` | Koordinatorn 2026-11-20: remote `origin` finns och pekar på ett tomt GitHub-repo (adressen står bara i `docs/decisions.md` F4). `gh` saknas. |

K1, utdata ordagrant (körd av koordinatorn 2026-11-20):

```
8.0.414 [C:\Program Files\dotnet\sdk]
9.0.317 [C:\Program Files\dotnet\sdk]
10.0.302 [C:\Program Files\dotnet\sdk]
```

K14-K17 efter D63, utdata ordagrant (`.scratch/compose/k14-k17.log`, körd av
byggaren efter beviset för K16):

```
DATUM: 2026-11-22 17:20:18 +0100
HEAD: 62777bc0eb090351ee848cf23f682d45d43a6ab2
DOCKER: Docker version 29.9.3, build 5457199
$ K14
EXIT=0
$ K15
 Image grannbo-api Building 
#1 [internal] load local bake definitions
#1 reading from stdin 531B 0.0s done
#1 DONE 0.0s

#2 [internal] load build definition from Dockerfile
#2 transferring dockerfile: 956B done
#2 DONE 0.0s

#3 [internal] load metadata for mcr.microsoft.com/dotnet/aspnet:10.0
#3 DONE 0.0s

#4 [internal] load metadata for mcr.microsoft.com/dotnet/sdk:10.0
#4 DONE 0.1s

#5 [internal] load .dockerignore
#5 transferring context: 68B done
#5 DONE 0.0s

#6 [stage-1 1/3] FROM mcr.microsoft.com/dotnet/aspnet:10.0@sha256:12b1135f5f8b3c0a214f2a680ff2033dff4f684f445d6c697d9524ceeb303586
#6 resolve mcr.microsoft.com/dotnet/aspnet:10.0@sha256:12b1135f5f8b3c0a214f2a680ff2033dff4f684f445d6c697d9524ceeb303586 0.0s done
#6 DONE 0.0s

#7 [build  1/10] FROM mcr.microsoft.com/dotnet/sdk:10.0@sha256:bef136a371963aaa46ec97882845ef6f54dec15728bb4b128b1c2a400ffbc9b4
#7 resolve mcr.microsoft.com/dotnet/sdk:10.0@sha256:bef136a371963aaa46ec97882845ef6f54dec15728bb4b128b1c2a400ffbc9b4 0.0s done
#7 DONE 0.0s

#8 [internal] load build context
#8 transferring context: 1.12kB done
#8 DONE 0.0s

#9 [build  9/10] COPY src/ src/
#9 CACHED

#10 [build  7/10] COPY src/Grannbo.Api/Grannbo.Api.csproj src/Grannbo.Api/packages.lock.json src/Grannbo.Api/
#10 CACHED

#11 [build 10/10] RUN dotnet publish src/Grannbo.Api/Grannbo.Api.csproj -c Release -o /app/publish --no-restore
#11 CACHED

#12 [build  5/10] COPY src/Grannbo.Application/Grannbo.Application.csproj src/Grannbo.Application/packages.lock.json src/Grannbo.Application/
#12 CACHED

#13 [build  2/10] WORKDIR /src
#13 CACHED

#14 [build  6/10] COPY src/Grannbo.Infrastructure/Grannbo.Infrastructure.csproj src/Grannbo.Infrastructure/packages.lock.json src/Grannbo.Infrastructure/
#14 CACHED

#15 [build  8/10] RUN dotnet restore src/Grannbo.Api/Grannbo.Api.csproj --locked-mode
#15 CACHED

#16 [stage-1 2/3] WORKDIR /app
#16 CACHED

#17 [build  3/10] COPY global.json Directory.Build.props Directory.Packages.props ./
#17 CACHED

#18 [build  4/10] COPY src/Grannbo.Domain/Grannbo.Domain.csproj src/Grannbo.Domain/packages.lock.json src/Grannbo.Domain/
#18 CACHED

#19 [stage-1 3/3] COPY --from=build /app/publish .
#19 CACHED

#20 exporting to image
#20 exporting layers done
#20 exporting manifest sha256:44b543eef840f7c87a5fd4dfcb343069f680a03681e2d72684c8270f8480312a done
#20 exporting config sha256:675b0a40a026e155dff2f826b9db75a0a36e3a17c592ce7945bc9b2b65660189 done
#20 exporting attestation manifest sha256:a0235196572d36917edd24e7847dcfadbb3ac5a23afa0593a6dfb3fb3ad723f3 0.0s done
#20 exporting manifest list sha256:1b8063831078db3f0b1478d0cd5e02a36c6789a68d7f7bb43ce5ea689a9f53da
#20 exporting manifest list sha256:1b8063831078db3f0b1478d0cd5e02a36c6789a68d7f7bb43ce5ea689a9f53da 0.0s done
#20 naming to docker.io/library/grannbo-api:latest done
#20 unpacking to docker.io/library/grannbo-api:latest done
#20 DONE 0.1s

#21 resolving provenance for metadata file
#21 DONE 0.0s
 Image grannbo-api Built 
 Network grannbo_default Creating 
 Network grannbo_default Creating 
 Network grannbo_default Created 
 Network grannbo_default Created 
 Container grannbo-db-1 Creating 
 Container grannbo-db-1 Created 
 Container grannbo-api-1 Creating 
 Container grannbo-api-1 Created 
 Container grannbo-db-1 Starting 
 Container grannbo-db-1 Started 
 Container grannbo-db-1 Waiting 
 Container grannbo-db-1 Healthy 
 Container grannbo-api-1 Starting 
 Container grannbo-api-1 Started 
EXIT=0
$ K16
Healthycurl: (52) Empty reply from server

EXIT=0
$ K17
 Container grannbo-api-1 Stopping 
 Container grannbo-api-1 Stopped 
 Container grannbo-api-1 Removing 
 Container grannbo-api-1 Removed 
 Container grannbo-db-1 Stopping 
 Container grannbo-db-1 Stopped 
 Container grannbo-db-1 Removing 
 Container grannbo-db-1 Removed 
 Network grannbo_default Removing 
 Network grannbo_default Removed 
EXIT=0
```

K30 efter D63, utdata ordagrant (`.scratch/compose/k30.log`):

```
curl: (28) Connection timed out after 2003 milliseconds
curl: (28) Connection timed out after 2011 milliseconds
curl: (28) Connection timed out after 2014 milliseconds
curl: (28) Connection timed out after 2009 milliseconds
curl: (28) Connection timed out after 2011 milliseconds
curl: (28) Connection timed out after 2010 milliseconds
curl: (28) Connection timed out after 2002 milliseconds
curl: (28) Connection timed out after 2013 milliseconds
curl: (28) Connection timed out after 2011 milliseconds
curl: (28) Connection timed out after 2005 milliseconds
curl: (28) Connection timed out after 2011 milliseconds
curl: (28) Connection timed out after 2006 milliseconds
curl: (28) Connection timed out after 2004 milliseconds

K30 EXIT=28 SEKUNDER=38
```

## 13. Öppna frågor som den här filen väcker

F1, F2 och F4-F8 i `docs/decisions.md` är besvarade och inarbetade: F1 i
7.8, F2 och A13 i 4.5, F4 och F8 i avsnitt 10, F5 i 4.3, F6 i 7.6 (ersatt av
A19), F7 i avsnitt 8.

**Besvarad fråga (1.18b, D115, F13): svaret på `kostnad`.** A19 säger att
svaret på "Kostar det något?" inte får hänvisa till prisplanen, och varken
`docs/decisions.md` eller F6 gav en ny text. Arkitekten ställde frågan
2026-11-29 med alternativen (a) att frågan står kvar med texten
`Grannbo är ett portfolioprojekt, och det går inte att betala för något.`
och (b) att frågan stryks. Användaren valde (a) 2026-11-30 (F13 i
`docs/decisions.md`). Specen för 1.18b i 7.12 och 5.1 var skriven för (a)
och gäller oförändrad; frågan blockerar inte längre 1.18b.

Kvar är förutsättningar som inte är öppna frågor:
- Docker (A12): användaren installerade Docker Desktop själv. Det stred inte
  mot F7, som bara gällde ffmpeg. Docker fanns inte när 1.3 var klar, så 1.4
  blev ett eget paket, P2b, och P3 startade under tiden (`docs/plan.md`,
  "Arbetsgång"). 2026-11-22 var Docker installerat, version 29.9.3 enligt
  `docker --version` (avsnitt 12). K14-K17 och beviset för K16 kördes efter
  D61 med EXIT=0. Efter D63 kördes beviset, K14-K17 och K30 om, och alla
  krav i 5.1 var uppfyllda (avsnitt 12).
- Kodarna i `ffmpeg-static` (K18) är okontrollerade. Fallerar kontrollen lämnas
  det tillbaka till arkitekten. (Frågan om `dotnet format` och `.slnx` stängdes
  i 1.3, se K5.)

## Beslutslogg

- D1: Arkitekturen ligger i `docs/ARKITEKTUR.md`. Specen (avsnitt 1) säger att
  arkitektur ligger i `/docs`. (påverkat av lärdom: nej)
- D2: Varje kommando har ett id, och om det är kört står bara i avsnitt 12.
  Inget kommando är kört av arkitekten. (påverkat av lärdom: ja, LARDOMAR.md:
  "först när det har körts i den här miljön med exit 0")
- D3: `docker-compose.yml` skapas i 1.4, när API:t finns, och 1.4 märks inte
  klar utan körd Compose. (påverkat av lärdom: ja, LARDOMAR.md: "ett
  skapande-nummer högre än uppgiftens eget är ett fel")
- D4: Varje landningstext står ordagrant här, och tester skriver förväntade
  texter som litteraler. (påverkat av lärdom: ja, LARDOMAR.md: "Byggaren fattar
  inga egna beslut." och "Jämför svaret mot en literal i testfilen")
- D5: Kontrasttestet jämför oavrundade kvoter och skriver ut sex decimaler.
  Kvoterna står bara i K23 (avsnitt 12): koordinatorns värden med två
  decimaler och de oavrundade kvoterna från testet i 1.7 (2026-11-20).
  (påverkat av lärdom: ja,
  LARDOMAR.md: "Ett påstående om exakthet eller en gräns")
- D6: Tankstreck i specens tider skrivs `\u2013` i källa och tester.
  (påverkat av lärdom: ja, LARDOMAR.md: "Osynliga tecken (U+00A0, U+2212,
  U+FEFF, U+200B) skrivs alltid som escape"; regeln tillämpas här även på
  U+2013)
- D7: Typsnitt: Fraunces för rubriker och Inter för brödtext, båda via
  `@fontsource-variable` (F5). Båda är OFL, så licensen tillåter spridning
  utan vidare prövning.
  (påverkat av lärdom: nej)
- D8: Tailwind 4 med `@theme` som "Tailwind-konfigen", med nollställda
  standardfärger, -typsnitt, -radier och -skuggor så att bara våra tokens
  finns. Varje token i 4.1 har en användning angiven. (påverkat av lärdom: ja,
  LARDOMAR.md: "Sök efter anropare för varje publik medlem före överlämning.")
- D9: TanStack Query och Framer Motion installeras inte i Fas 1; de ingår i
  stacken men har ingen användning förrän senare. (påverkat av lärdom: nej;
  arkitektens regel att inte bygga för framtiden)
- D10: Input och Toast byggs (specen kräver dem) men har ingen anropare i Fas 1;
  det står i deras gränssnittsblock med skäl. (påverkat av lärdom: ja,
  LARDOMAR.md: "Sök efter anropare för varje publik medlem före överlämning.")
- D11: Ersatt av D93 (A17, 2026-11-24). Ursprungligt beslut: "Testa demon"
  leder till `/demo`, en sida som ärligt säger att demon inte är öppen än.
  Alla länkar ska gå till sidor som finns, och demon byggs i Fas 3-4.
  (påverkat av lärdom: nej)
- D12: Lazy loading nedanför heron sker per sektion med `React.lazy`, men alla
  sektioner monteras senast när sidan laddat färdigt, så att tangentbord och
  skärmläsare når hela sidan. Bilder nedanför heron har `loading="lazy"`.
  Heron importeras direkt och har varken lazy-bilder eller fördröjd video.
  (påverkat av lärdom: nej)
- D13: Heron har en pausknapp för videon. Specen kräver tillgänglighet, och
  WCAG 2.2.2 kräver paus för automatisk rörelse längre än 5 s. (påverkat av
  lärdom: nej)
- D14: `navigator.connection` saknas i Safari och Firefox; då visas video
  (postern syns tills videon spelas). Långsam = `saveData` eller
  `effectiveType` `slow-2g`, `2g` eller `3g`. (påverkat av lärdom: nej)
- D15: Platshållarmedia i Fas 1 är egenproducerade (F7), skapade med
  devberoendet `ffmpeg-static` via `npm run media:placeholders` och egna SVG.
  Ingen programvara installeras i systemet, ingen AI-generering och inga
  nedladdningar utan licens. (påverkat av lärdom: ja, LARDOMAR.md: "först när
  det har körts i den här miljön med exit 0"; systemets ffmpeg saknades, K18)
  Delvis ersatt av D81 (2026-11-23): hero-filerna är användarens video,
  konverterad med `npm run media:hero`.
- D16: Spärren i 1.21 normaliserar teckenreferenser, JS-escapes, osynliga tecken
  och blanktecken, har mönster per roll med minst tre stavningar i testet, och
  har ett avsnitt om vad den inte fångar. (påverkat av lärdom: ja,
  LARDOMAR.md: "En textspärr prövas med varje stavning språket tillåter")
- D17: `.gitattributes` med LF, så att radslut inte skiljer sig mellan Windows
  och CI. (påverkat av lärdom: ja, LARDOMAR.md: "Misstänks radslut: jämför
  `git diff` med `git diff -w`.")
- D18: Alla körningar har yttre tidsgräns, i CI via `timeout-minutes`.
  (påverkat av lärdom: ja, LARDOMAR.md: "Varje körning en agent startar har en
  yttre tidsgräns")
- D19: Playwright och Lighthouse körs lokalt i Fas 1, inte i CI. Specen kräver
  bygge, lint och test i CI; Lighthouse-kravet gäller fasen, inte varje PR.
  (påverkat av lärdom: nej)
- D20: Tester läser aldrig `.env`, user-secrets eller en databas; API-testerna
  körs i minnet i miljön `Testing`. (påverkat av lärdom: nej; kravet kommer
  från `docs/plan.md` och specens "inga hemligheter i repot")
- D21: Det finns ingen vektorkälla till logotypen. `K4 · Rutnätet.pdf`
  innehåller bara en inbäddad JPEG (koordinatorns beslut 2026-11-20): den
  bilden är facit för formen, och byggaren mäter rutnätets geometri i den och
  ritar SVG:n efter måtten (4.5). `K4 · Rutnätet@1x.png` är facit för färgerna
  (F2, A13). Båda filerna kopieras oförändrade till `docs/brand/`. Inga mått på
  bilderna skrivs här; byggaren redovisar dem i 1.8 med kommandot som mätte
  dem. (påverkat av
  lärdom: ja, LARDOMAR.md: "Ett mått eller antal i ARKITEKTUR.md skrivs bara
  tillsammans med kommandot som mätte det") Ersatt av D69 (2026-11-22):
  källan är `grannbo-logo.png` (A15).
- D22: `postgres:17-alpine` i stället för 18, för att datavolymens sökväg i 18
  har ändrats. (påverkat av lärdom: nej)
- D23: Färgerna utgår från logotypens uppmätta värden (A1, användarens krav):
  `#1B2A41`, `#E38B5C`, `#C9D2DE`, bakgrund `#F4F6F9`, sekundär text `#475569`.
  Bakgrunden är logotypens kalla ljusgrå och inte specens "varma off-white";
  användaren har bestämt att logotypen går före specen här. Tokennamnen är
  `primary-*`, `accent-*` och `neutral-*` med basvärdet på ett fast steg.
  (påverkat av lärdom: nej)
- D24: `accent-500` får inte vara text i någon storlek på ljus botten, inte heller
  stor text, eftersom även stor text kräver 3:1. Text i accent på ljus botten
  använder `accent-700` (`#9A4A28`), som är med i kontrasttestet (T8-T10).
  Paret X1 i testet dokumenterar varför (A11). (påverkat av lärdom: ja,
  LARDOMAR.md: "Ett påstående om exakthet eller en gräns")
- D25: Footerns rad är `Grannbo är ett portfolioprojekt. Brf Solgläntan är en
  fiktiv förening.` utan namn (F1, A6). "[mitt namn]" står bara kvar i den
  mening i 7.8 som säger att specens platshållare inte gäller. (påverkat av
  lärdom: ja, LARDOMAR.md: "Byter användaren ett begrepp: sök det")
- D26: `LARDOMAR.arkiv.md`, `PROMPT-grannbo.md` och `.claude/` ignoreras, och
  `LARDOMAR.md` checkas in (F4, F8). Den här filen hänvisar bara till
  `LARDOMAR.md`. (påverkat av lärdom: nej)
- D27: Ersatt av A19 (1.18b, D115). Ursprungligt beslut: Prisplanen har
  innehållet i 7.6 (F6), märkt som exempel och utan betalningsväg (A10).
  (påverkat av lärdom: nej)
- D28: Lokalkorten (7.3) avviker från specens tabell i en cell: `Veckovis (se
  nedan)` blir `Veckovis. Bokningen för nästa vecka öppnar på söndagen.`.
  "(se nedan)" hänvisar i specen till punktlistan under tabellen, som inte står
  på kortet; den ordagranna texten skulle peka på något som inte finns.
  Ersättningen är hämtad ur samma punktlista. (påverkat av lärdom: nej)
- D29: Uppgift 1.5b (app-skal: router, `SiteHeader`, `LandingPage`, `/demo` och
  404) körs i P5 efter 1.11, eftersom den använder `Logo` (1.8), `ButtonLink`
  (1.9) och `EmptyState` (1.10), och före 1.12, eftersom heron länkar till
  `/demo`. `react-router` installeras i 1.9, där `ButtonLink` behöver det.
  `/integritet` skapas i 1.19. Avsnitt 11 listar för varje uppgift vad den
  skapar och använder. (påverkat av lärdom: ja, LARDOMAR.md: "ett
  skapande-nummer högre än uppgiftens eget är ett fel")
- D30: API:t svarar 404 och 500 med svenska titlar ur namngivna konstanter
  (`ProblemTexts`), och testerna jämför med litteraler. Kravet på 400 för en
  otolkbar förfrågan avfärdas för Fas 1: ingen endpoint läser en kropp eller
  parametrar. Kravet på ett svenskt besked vid fel vid uppstart avfärdas för
  Fas 1: API:t har ingen databaskoppling och startas bara av Compose och
  testerna; det tas upp när databasanslutningen tillkommer i Fas 2.
  (påverkat av lärdom: ja, LARDOMAR.md: "Inget undantag når användaren rått:
  en global felhanterare svarar 500 med en" och "Fel vid uppstart (port
  upptagen, databas nås inte) ger ett kort svenskt besked")
- D31: Footern lazy-loadas på landningssidan genom `LazySection` med id
  `sidfot` (`LazyRegionId`, 6.9), eftersom specen säger "lazy-loada allt
  nedanför" heron och footern är punkt 8 i specens lista över
  landningssidan. På övriga sidor renderas den direkt; där finns ingen hero.
  Valt framför en egen omslutning, eftersom `LazySection` redan har ett
  gränssnitt och testas. (påverkat av lärdom: ja, LARDOMAR.md: `"X-liknande" är inget
  gränssnitt`)
- D32: Innehållet i `web/.prettierignore` och ESLints `globalIgnores` står i
  5.1, och samma genererade kataloger står i `.gitignore`. (påverkat av lärdom:
  ja, LARDOMAR.md: "Varje konfigurationsfil i mappstrukturen har sitt innehåll
  angivet i ARKITEKTUR.md.")
- D33: Inga användarnamn, lokala sökvägar med användarnamn eller repo-URL står
  i den här filen; källfilerna anges som "användarens skrivbord" och repot som
  "remote `origin`". (påverkat av lärdom: ja, LARDOMAR.md: "Repo-URL:en får
  bara stå i `docs/decisions.md` F4.")
- D34: Kraven i 9.1 och miljön för testerna i `web/tests/` skrivs per sida
  respektive per fil. (påverkat av lärdom: ja, LARDOMAR.md: "skriv kravet per
  sida/fil")
- D35: Inga antal i löptext när uppräkningen står i filen (t.ex. ikonerna).
  (påverkat av lärdom: ja, LARDOMAR.md: "antal skrivs inte alls när
  uppräkningen står i samma fil")
- D36: Docker installeras av användaren (A12). 1.4 bockas inte av förrän
  K14-K16 har körts; finns Docker inte när 1.3 är klar blir 1.4 paketet P2b
  enligt planen. (påverkat av lärdom: nej)
- D37: Testprojektet använder `xunit.v3.mtp-off` 4.0.3 i stället för
  `xunit.v3` (koordinatorns beslut 2026-11-20, väg a). Skäl: `xunit.v3` 4.0.3
  drar in Microsoft.Testing.Platform v2, och då vägrade .NET 10-SDK:n köra K6
  med felet "Testing with VSTest target is no longer supported by
  Microsoft.Testing.Platform on .NET 10 SDK and later" (EXIT=1, körd av
  byggaren 2026-11-20 i 1.3). Med `xunit.v3.mtp-off` 4.0.3 gav K6 13/13
  godkända och EXIT=0 i en kopia. Väg a behåller senaste xUnit och kräver
  ingen ändring av K6 eller `global.json`. Bortvalt: `xunit.v3` 3.2.2 (gav
  också 13/13 och EXIT=0, men är en äldre version) och
  `global.json` med `test.runner` = `Microsoft.Testing.Platform` (oprovad).
  (påverkat av lärdom: ja, LARDOMAR.md: "först när det har körts i den här
  miljön med exit 0")
- D38: `api/.editorconfig` har innehållet i 5.2 med `end_of_line = lf`. Utan
  filen krävde `dotnet format` CRLF på Windows, medan `.gitattributes` kräver
  LF (byggarens fynd i 1.3). (påverkat av lärdom: ja, LARDOMAR.md: "Varje
  konfigurationsfil i mappstrukturen har sitt innehåll angivet i
  ARKITEKTUR.md.")
- D39: `eslint` och `@eslint/js` låses till 9.39.5 (koordinatorns beslut
  2026-11-20). Skäl: ESLint 10 kan inte installeras med
  `eslint-plugin-jsx-a11y` 6.10.2, vars peer-krav är `^3 … || ^9`; npm gav
  ERESOLVE, EXIT=1 (byggarens provinstallation 2026-11-20). Varningen om att
  9.39.5 är deprecated accepteras, eftersom jsx-a11y behövs för WCAG. Ingen
  `--legacy-peer-deps`. (påverkat av lärdom: ja, LARDOMAR.md: "först när det
  har körts i den här miljön med exit 0")
- D40: TypeScript låses till 6.0.3 (koordinatorns beslut 2026-11-20). Skäl:
  `typescript-eslint` 8.73.0 kräver TypeScript `>=4.8.4 <6.1.0`, så TS 7.0.2
  fungerar inte. (påverkat av lärdom: nej)
- D41: `@types/node` installeras med `--save-exact` i en exakt version inom
  `^24` (24.19.2 i 1.5), eftersom projektet kör Node 24 (`web/.nvmrc`).
  (påverkat av lärdom: nej)
- D42: `src/test/setup.ts` innehåller bara jest-dom (från 1.8 också
  städningen, D60; inga stubbar). Stubbar för `matchMedia`
  och `IntersectionObserver` läggs i de testfiler som behöver dem, med start i
  1.12 och 1.13. Skäl: en global stub för `IntersectionObserver` skulle göra
  fall (d) i 6.9 ("`IntersectionObserver` saknas - då monteras den direkt")
  omöjligt att testa, och en stub ska inte ligga i en uppgift som inte använder
  den. (påverkat av lärdom: ja, LARDOMAR.md: "skriv kravet per sida/fil")
- D43: Innehållet i filerna som 1.5 skapar (`.prettierrc.json`, `setup.ts`,
  `App.tsx`, `index.html`, `main.tsx`, tsconfig-filerna och `eslint.config.js`)
  och skriptens fördelning per uppgift står i 5.1 (koordinatorns beslut
  2026-11-20, efter att byggaren lämnat tillbaka 1.5). (påverkat av lärdom: ja,
  LARDOMAR.md: "Byggaren fattar inga egna beslut.")
- D44: `tests/` och `e2e/` typkontrolleras av ett eget projekt,
  `tsconfig.test.json`, och `playwright.config.ts` läggs till i `include` i
  `tsconfig.node.json`; alla byggs av `tsc -b` i K10, som redan körs i CI, så
  inget nytt skript eller CI-steg behövs (5.1, 5.4). Eget projekt i stället för
  att utöka `tsconfig.app.json`, eftersom testkoden körs i Node och behöver
  `node`-typer som webbläsarkoden i `src/` inte ska få; i stället för att utöka
  `tsconfig.node.json`, eftersom testkoden också behöver DOM-typer
  (`DOMParser`, `page.evaluate`) som konfigurationsfilerna inte ska ha.
  Ändringen görs som tillägg i 1.7 och inte som en egen uppgift före 1.7: 1.7
  skapar de första filerna i `tests/`, och ett projekt helt utan indatafiler
  ger TS18003 i `tsc -b` (EXIT=2 i byggarens körning i en kopia, 1.7-förstudien
  2026-11-20, 5.1). Beviset är K27 per katalog i en kopia.
  Bortvalt: ett separat `typecheck`-skript (dubblerar `tsc -b` i K10);
  `vitest --typecheck` (täcker inte `e2e/` eller `playwright.config.ts`).
  (påverkat av lärdom: ja, LARDOMAR.md: "Varje katalog i ARKITEKTUR avsnitt 1
  som innehåller `.ts`/`.tsx` ... ska ingå i `include` i exakt en tsconfig som
  `tsc -b` bygger")
- D45: SDK-versionen i CI låses inte; risken att K3/K4 blir röd utan
  kodändring accepteras för Fas 1, med åtgärden i 5.4. Skäl: en låsning
  måste gälla lokalt (10.0.302, K1), i CI och i Docker-avbildningen
  `sdk:10.0` (1.4, okörd), och vilken SDK-version avbildningen och
  GitHub-löparens förinstallerade SDK:er har är inte kontrollerat; en exakt
  version i `global.json` kan därför stoppa 1.4, vilket var skälet till
  `10.0.100` + `latestFeature` (avsnitt 2). NuGetAudit (NU1901–NU1904) låses
  inte heller bort: en ny sårbarhet i ett låst paket är ett riktigt fel i
  beroendena, inte ett slumpmässigt utfall, och att låsa SDK:n skulle inte
  ändra det, eftersom sårbarhetsdatat hämtas vid varje restore. Bortvalt:
  `dotnet-version: '10.0.302'` utan ändrad `global.json` (`latestFeature` väljer
  den högsta installerade 10.0-SDK:n, och vilka som är förinstallerade på
  löparen är inte kontrollerat); `WarningsNotAsErrors` för NU190x (döljer sårbarheter).
  (påverkat av lärdom: ja, LARDOMAR.md: "Ett test som kan bli rött på
  oförändrad kod är ett fel." – avvägt: regeln gäller tester, och utfallet
  här beror på en ändrad omvärld, inte på slump)
- D46: `eslint.config.js` får ett eget konfigurationsobjekt för
  `**/*.{js,mjs}` med `js.configs.recommended` och `globals.node`, i 1.7
  tillsammans med D44, så att det finns innan första `.mjs`-skriptet skrivs i
  1.12. Skäl: i konfigurationen från 1.5 gällde alla regler bara
  `files: ['**/*.{ts,tsx}']`, så `.js`/`.mjs` fick inga regler alls
  (granskarens fynd i P3), och `scripts/` körs i Node. Beviset är K28. Bortvalt: att lägga till det i
  1.12 (då ligger `eslint.config.js` oprövad till dess, och 1.12 får en
  leverans till); `globals.browser` för `.js` (inga webbläsar-`.js` finns i
  avsnitt 1). (påverkat av lärdom: nej)
- D47: `contrast.ts` har feltabellen C1-C9 i 4.2, och alla publika funktioner
  kastar `Error` med svensk text. `composite` och `relativeLuminance` (och
  därmed `contrastRatio`) kontrollerar också sina `Rgb`-argument (C4, C5),
  inte bara de tolkande funktionerna, så att ingen publik funktion kan ge `NaN`
  eller ett värde utanför 0-255 vidare. Bortvalt: kontroll bara i `parseHex`
  och `parseRgba` (då har modulens publika funktioner olika ingångskontroll).
  (påverkat av lärdom: ja, LARDOMAR.md: "Varje modul som kastar eller
  returnerar fel har en tabell i `docs/ARKITEKTUR.md` med villkor och svensk
  text per rad, skriven innan koden.", "Alla publika funktioner i en modul har
  samma ingångskontroll och samma feltyp." och "Ingen publik funktion
  returnerar NaN, -0 eller ∞.")
- D48: `readColorTokens` kastar på första ogiltiga `--color-`-rad och hoppar
  aldrig över en; en dubblerad token kastar (C8) även med samma värde. Skäl:
  3.2 kräver att testet faller på varje annan form, och en överhoppad eller
  tyst överskriven rad skulle låta en felskriven token passera. Fel från
  `parseHex`/`parseRgba` släpps igenom utan omslag, så att varje fel har en
  enda text. Nollställningen `--color-*: initial;` undantas uttryckligen men
  krävs exakt en gång och före alla färgtokens (C7, C9), eftersom en
  saknad eller sen nollställning låter Tailwinds standardpalett finnas kvar
  (4.1). Raden "Det `readColorTokens` inte fångar" står i 4.2. (påverkat av
  lärdom: ja, LARDOMAR.md: "En textspärr prövas med varje stavning språket
  tillåter" och "Ett undantagstest asserterar hela meddelandet")
- D49: `contrast.ts` får en egen testfil, `tests/support/contrast.test.ts`,
  bredvid modulen; den fångas av Vitests `tests/**/*.test.ts` och av
  `tsconfig.test.json`. (påverkat av lärdom: ja, LARDOMAR.md: "Varje ny
  modul/klass får en egen testfil i samma paket.")
- D50: Spärren mot externa typsnittsvärdar ligger i en egen fil,
  `tests/fonts-local.test.ts`, inte i `tokens-contrast.test.ts`, eftersom den
  prövar en annan regel (A2) än kontrasten. Den väljer CSS-filer rekursivt
  utan att följa symboliska länkar, kräver att `index.css` och `tokens.css`
  finns bland de lästa filerna och har avsnittet "Det spärren inte fångar"
  (4.3). (påverkat av lärdom: ja, LARDOMAR.md: "En spärr som ska gälla 'varje
  fil' väljer filer rekursivt, aldrig ur en fast lista, och följer inte
  symboliska länkar." och "har ett avsnitt 'Det spärren inte fångar'")
- D51: `composite` avrundar varje kanal med `Math.round`. Skäl: en skärm visar
  heltalskanaler, så den avrundade färgen är den som läses, och resultatet
  blir ett giltigt `Rgb` som klarar C4 i `relativeLuminance`. Testet av
  `composite` har den väntade litteralen `{ r: 95, g: 106, b: 122 }`; T18 och N5
  kräver ≥ 4,5 respektive ≥ 3 och asserterar inte kvoten exakt. Med
  oavrundad komposition gav T18 5.483893 (1.7-förstudien 2026-11-20), med
  avrundad 5.484144 (1.7, 2026-11-20).
  Bortvalt: oavrundad komposition (resultatet är inget heltals-`Rgb`, och
  `Rgb` skulle behöva två betydelser). `contrastRatio` för svart mot vitt
  asserteras med `toBeCloseTo(21, 10)`, inte som exakt 21, eftersom ingen
  körning till och med 1.7 redovisade flyttalsresultatet. (påverkat av lärdom: ja,
  LARDOMAR.md: "Kontrollera gränser igen på den form som lagras (efter
  avrundning)." och "Ett påstående om exakthet eller en gräns")
- D52: `tokens.css`, `index.css` och `main.tsx` står ordagrant i 4.6. Den enda
  bas-stilen är `body` med `bg-neutral-50 font-body text-primary-900`, så att
  typsnitt, bakgrund och textfärg gäller utan att en komponent sätter dem.
  `tokens.css` importeras från `index.css` (`@import './tokens.css'`), så att
  `@theme` bara finns i en fil. Hex skrivs med gemener i `tokens.css` och
  `parseHex` godtar båda skiftlägen, så att Prettiers formatering inte kan
  krocka med tolkningen; jämförelser av hex sker på tolkade värden (4.5).
  Typsnitten importeras som `@fontsource-variable/<namn>/index.css`, så att
  importen matchar `*.css`-deklarationen i `vite/client` och typkontrollen
  inte beror på hur TypeScript behandlar sidoeffektsimporter av paket utan
  typer. Bortvalt: typsnittsimporter i `index.css` (Tailwind tolkar
  `@import` själv, och om paketens relativa `url()` då pekar rätt är inte
  prövat); bas-stilar för rubriker (4.3 sätter `font-heading` per element).
  (påverkat av lärdom: ja, LARDOMAR.md: "Varje konfigurationsfil i
  mappstrukturen har sitt innehåll angivet i ARKITEKTUR.md.")
- D53: Typsnittens licens skrivs i 1.20, när `docs/media-credits.md` skapas,
  under `## Typsnitt` med formatet i avsnitt 8; 1.7 redovisade bara licensen
  (`OFL-1.1`, avsnitt 12). `media-credits.test.ts` kräver att
  `Paket`-kolumnen stämmer med `@fontsource-variable/*` i `dependencies`.
  Skäl: filen får bara en skapande uppgift, och två ställen som beskriver
  samma paket får ett test som kräver att de stämmer. (påverkat av lärdom: ja,
  LARDOMAR.md: "Varje fil i mappstrukturen ska ha exakt en skapande uppgift."
  och "Två konstanter som beskriver samma domän får ett test som kräver att de
  stämmer.")
- D54: Täckning för `web/` byggs, inget avsteg: `@vitest/coverage-v8` 5.1.1
  (exakt samma version som `vitest` 5.1.1, vars peer-krav i
  `web/package-lock.json` är `"@vitest/coverage-v8": "5.1.1"`) som
  devDependency, skriptet `test:coverage` =
  `vitest run --coverage --coverage.provider=v8 --coverage.reporter=text`,
  och K29 med ett `--coverage.include` per fil i urvalet (5.1, "Täckning,
  K29"). Läggs in i 1.8, som ligger i samma arbetspaket (P4) som 1.7, så att
  `contrast.ts` från 1.7 mäts före granskningen av P4; därefter körs K29 i
  varje webbuppgift med filer i urvalet (avsnitt 11). Körs lokalt per uppgift,
  inte i CI, och utan procentgränser: regeln kräver ett beslut per otäckt rad
  (onåbar eller oprövad), vilket en gräns i CI inte ger, och CI-jobbet `web`
  ändras då inte. `vite.config.ts` får inget `coverage`-block; allt står i
  skriptet, så att `npm test` (K11) är oförändrat. För `api/` görs ett avsteg
  i Fas 1: efter 1.3 tillkommer inga C#-filer i Fas 1 (1.4 skapar bara
  `Dockerfile`, `.dockerignore` och Compose-filen), och täckning för `api/`
  (`coverlet`) beslutas när Fas 2 planeras. Bortvalt: ett uttryckligt avsteg
  även för `web/` (regeln är bindande och kostar ett devberoende);
  `@vitest/coverage-istanbul`; en egen uppgift före 1.8 (planen har redan
  1.8 som första uppgift efter 1.7 i samma paket). (påverkat av lärdom: ja,
  LARDOMAR.md: "Kör täckning (`coverlet`/`vitest --coverage`) på nya filer och
  avgör per otäckt rad: onåbar (ta bort) eller oprövad (skriv test)." och "En
  lärdom som föreskriver en konkret konstruktion byggs eller avfärdas med skäl
  i beslutsloggen.")
- D55: Testfallen som byggaren lade till i 1.7 utöver 4.2 och 4.3 skrivs in
  som facit: C2 med inledande och avslutande blanksteg, de två fallen för
  kontrollordningen i `composite` (4.2), och kravet i `fonts-local.test.ts`
  att `index.html` finns bland de lästa filerna och att varje annan läst fil
  slutar på `.css` (4.3). Mutationerna i 4.3 får namnen M1–M3. Ingen
  ändring för den ekvivalenta mutanten `srgb <= 0.04045` → `<` (4.2 säger
  redan att inget heltal ligger på gränsen) eller för
  `expect(tokens.has(...))` i `tokens-contrast.test.ts`, som 4.2 föreskriver
  och som inte är ett villkor i `contrast.ts`. (påverkat av lärdom: ja,
  LARDOMAR.md: "Skiljer sig `docs/ARKITEKTUR.md` från det koden faktiskt gör
  lämnas paketet tillbaka till arkitekten.")
- D56: `@playwright/test` låses till 1.65.1, versionen som 1.8 installerade
  med `--save-exact`, och står i fetstil i avsnitt 2 som undantag från regeln
  om senaste stabila version. Senare uppgifter som använder paketet (1.14,
  1.21, 1.22) installerar det inte igen; en uppgradering är ett eget
  arkitektbeslut. Skäl: regeln om senaste version gäller när ett paket läggs
  till, och utan låsningen i tabellen kan en senare uppgift läsa den som ett
  krav att uppgradera, så att logojämförelsen i 1.8 och
  responsivitetskontrollen i 1.22 görs med olika versioner. Bortvalt:
  `npx playwright` utan devDependency (olåst version); att installera senaste
  version i varje uppgift som använder Playwright. (påverkat av lärdom: ja,
  LARDOMAR.md: "Ett test som kan bli rött på oförändrad kod är ett fel.")
- D57: `.gitattributes` får raden `*.pdf binary` (avsnitt 10), som en del av
  1.8. Skäl: 1.8 checkar in `docs/brand/logo-source.pdf`, som ska vara
  byte-identisk med källfilen (avsnitt 1), och `* text=auto eol=lf` låter Git
  gissa om en fil är text; en PDF som gissas som text får sina radslut
  ändrade och slutar vara identisk. PNG, JPEG och typsnitt har redan
  `binary`. Commit e5237ad checkade in PDF:en utan raden; kontrollen i
  avsnitt 10 visar om bloben ändå är oförändrad. Bortvalt: att lita på
  Gits gissning (oprövad för den här filen); Git LFS (ett verktyg till för en
  fil). (påverkat av lärdom: ja, LARDOMAR.md: "Misstänks radslut: jämför
  `git diff` med `git diff -w`.") Ändrat av D71 (2026-11-22): PDF:en tas
  bort, och raden står kvar.
- D58: `tests/logo-colors.test.ts` läser tokenvärdena med `readColorTokens`
  och tolkar hex i både `tokens.css` och `favicon.svg` med `parseHex`, båda
  importerade från `tests/support/contrast.ts`, och jämför tolkade värden.
  Skäl: `tokens.css` skriver hex med gemener (4.6) och en jämförelse av text
  skulle bero på skiftläge; `contrast.ts` har redan feltabellen C1-C9 och
  egna tester. Testet är en `node`-fil i `tests/` eftersom det läser filer
  med `node:fs`; `Logo.test.tsx` läser bara `favicon.svg` med `?raw`.
  Bortvalt: en egen hex-tolkning i testfilen (en andra, oprövad kopia);
  textjämförelse efter `toLowerCase()` (prövar inte att värdet är giltig hex).
  (påverkat av lärdom: ja, LARDOMAR.md: "Innan ett typvillkor skrivs: sök
  efter en befintlig hjälpare som avgör samma sak och återanvänd den.")
- D59: Testfallen och klasserna som byggaren lade till i 1.8 utöver 4.5
  skrivs in som facit i 4.5: fallen för `findHexColors` och avsnittet "Det
  spärren inte fångar" i `logo-colors.test.ts`, de extra fallen i
  `Logo.test.tsx` (bland dem textfärgerna `text-white`, `text-neutral-300`,
  `text-neutral-600` och `text-primary-900` för ordmärke och tagline, som 4.5
  inte angav) och layoutklasserna i `Logo.tsx`. Textfärgerna är par som
  redan prövas i 4.2 (T1, T3, T5 och T12) när logotypen står på
  `neutral-50` respektive `primary-900`. Ingen ändring i
  koden. Bortvalt: att lämna tillbaka 1.8 för att ta bort dem (de prövar
  beteende som 4.5 kräver eller som syns för användaren). (påverkat av lärdom:
  ja, LARDOMAR.md: "Skiljer sig `docs/ARKITEKTUR.md` från det koden faktiskt
  gör lämnas paketet tillbaka till arkitekten.") Delvis ersatt av D69
  (2026-11-22): fallen för textfärger, tagline och layoutklasser utgår, och
  fallen för `findHexColors` står kvar.
- D60: `src/test/setup.ts` registrerar `afterEach(cleanup)` för alla
  testfiler, med innehållet i 5.1 ("`setup.ts` från 1.8"), och den lokala
  städningen i `Logo.test.tsx` tas bort i samma ändring. Skäl: Vitest körs
  utan `globals` (`vite.config.ts`), och då registrerar Testing Library ingen
  städning själv; `Logo.test.tsx` fick därför en egen `afterEach(cleanup)` i
  1.8, och varje komponenttest från 1.9 skulle behöva samma rad. Beviset är
  mutationen i 5.1. Bortvalt: `globals: true` i `vite.config.ts` (gör
  `describe`/`it` globala för alla testfiler och kräver globala typer i
  tsconfig-filerna, för att få en enda rad); en `afterEach(cleanup)` per testfil (samma rad i varje
  fil, och en glömd rad ger test som påverkar varandra). (påverkat av lärdom:
  ja, LARDOMAR.md: "Skriv ingen tredje kopia av ett mönster eller en
  hjälpare; gör en gemensam." och "När en ny funktion tar över en gammal tas
  den gamla bort i samma paket")
- D61: K16 försöker själv igen: `curl.exe -fsS --retry 30 --retry-delay 1
  --retry-all-errors` inom `timeout 60` (5.1). K15 är oförändrad, och `api`
  får ingen `healthcheck`. Skäl: `up -d` returnerar innan API:t svarar, och
  K16 gav EXIT=52 i 5 av 5 körningar direkt efter K15 (granskaren,
  2026-11-22). Med retry i K16 behövs ingen kodändring: `api/Dockerfile` och
  `docker-compose.yml` är oförändrade. `--retry-all-errors` gör att alla fel ger
  ett nytt försök, också `(52)` och `(7)`, utan att arkitekten behöver avgöra
  vilka fel `--retry` ensamt räknar som tillfälliga. Kravet att K16 ska klara fem
  körningar i rad direkt efter K15 står som "Beviset för K16" i 5.1. Kommandot
  skrevs efter lärdomens egen form innan det var kört. Byggaren körde det
  2026-11-22: beviset gav fem `EXIT=0`, och varje gång misslyckades första
  försöket med `(52)` innan retry gav `Healthy` (avsnitt 12). Kriteriet i 5.1
  skrevs därefter om, så att det beskriver den utdatan: `Healthy` saknar
  radbrytning, och curls felrad hamnar på samma rad. K16-kommandot ändrades
  inte, så beviset behövde inte köras om. (Antalet försök och tidsgränserna
  ändrades sedan i D63; "högst 30 gånger inom `timeout 60`" stämde inte.) Bortvalt: en
  `healthcheck` på `api` med `docker compose up -d --build --wait` i K15.
  `mcr.microsoft.com/dotnet/aspnet:10.0` har inte säkert `curl` eller `wget`.
  Då skulle imagen behöva ett extra paket (ett beroende till), eller API:t
  behöva ett eget kontrollkommando i koden (kod som bara finns för
  kontrollen). Bägge är större ändringar än en flagga i K16. (påverkat av
  lärdom: ja, LARDOMAR.md 2026-11-22: "Ett kontrollkommando som anropar en
  tjänst som just startats ska själv försöka igen inom sin tidsgräns" och
  "det körs fem gånger i rad direkt efter startkommandot med EXIT=0 varje
  gång")
- D62: 5.3 består av de incheckade filerna ordagrant, som kodblock, i stället
  för en beskrivning i löptext. CI bygger inte Docker-imagen i Fas 1. Ett nytt
  projekt under `api/src/` täcks av regeln i 5.3. Skäl: löptexten i 5.3
  föreskrev `ports` som sträng, vilket Compose avvisar (EXIT=1), och två
  beskrivningar av samma fil kan säga olika saker. Den fasta `COPY`-listan
  kan bara bli fel genom att ett projekt läggs till. Det kräver redan en ändring
  av tabellen i 5.2, eftersom `ProjectReferenceTests` jämför mängden
  `.csproj` exakt med den (K6, i CI). Regeln knyter `COPY`-raden och K15 till
  den ändringen. Fas 1 lägger inte till något projekt. Bortvalt: ett jobb i
  `ci.yml` som kör `docker build` (ändrar vad 1.6 levererar och därmed planen,
  och är ett nytt okört kommando för ett fall som inte inträffar i Fas 1); att
  kopiera `src/` före restore (ger inget cachat restore-lager); ett test som
  läser Dockerfilen (kod för ett fall som regeln redan fångar). (påverkat av
  lärdom: ja, LARDOMAR.md 2026-11-22: "YAML/JSON-konfiguration i specen skrivs
  som ett block som har klarat `docker compose config --quiet`" och
  LARDOMAR.md 2026-11-20: "två facit för samma sak i ARKITEKTUR.md")
- D63: K16 får `--connect-timeout 2 --max-time 3 --retry 12 --retry-delay 1
  --retry-all-errors`, och yttre gränsen `timeout 60` är oförändrad. Den nya
  kontrollen K30 kör samma curl-anrop en gång mot stoppad stack. Skäl: med
  D61:s `--retry 30` utan gräns per försök tog ett vägrat försök 2232 ms på
  Windows, och mot stoppad stack avbröt `timeout` K16 efter 61 s med
  `Terminated`, EXIT=124, utan curls eget fel (granskaren, 2026-11-22).
  Räkningen: ett försök tar högst 3 s, eftersom `--max-time` gäller hela
  försöket och anslutningen avbryts efter 2 s. Det uppmätta vägrade försöket
  (2232 ms) blir då högst 2 s. 13 försök × 3 s + 12 väntor × 1 s = 51 s < 60 s.
  Det lämnar 9 s för bash och `.env`. Det lyckade fallet behöver mindre:
  API:t svarade efter ungefär 0,4 s, och i k16-x5.log räckte andra försöket
  alla fem gångerna. `--max-time 3` gör också att ett försök som ansluter men
  aldrig får svar avbryts. Kommandot skrevs in okört. Byggaren körde om
  beviset för K16 (5/5), K14-K17 och K30 2026-11-22 mot HEAD 62777bc, och
  alla krav i 5.1 var uppfyllda. Beviset gav fem `EXIT=0`, och K14-K17 gav
  EXIT=0 var. K30 gav `K30 EXIT=28 SEKUNDER=38` med 13 rader
  `curl: (28) Connection timed out after <n> milliseconds` (<n> 2002-2014),
  alltså 13 försök på 38 s, inom räkningens 51 s. Utfallen står i avsnitt 12,
  en rad per K-id. Bortvalt: en längre yttre gräns med kvar `--retry 30` (räkningen
  hade ändå krävt en gräns per försök, eftersom ett försök utan `--max-time`
  kan hänga till `timeout`); `--retry-max-time` (begränsar när ett nytt försök
  får starta, inte hur länge det sista pågår, så räkningen blir inte sluten
  utan `--max-time`). (påverkat av lärdom: ja, LARDOMAR.md 2026-11-22: "mät
  tiden för ett misslyckat försök mot en stoppad tjänst, kräv att
  (försökstid + väntetid) × antal försök är mindre än den yttre gränsen, och
  kör kommandot en gång mot stoppad tjänst")
- D64: Taglinen är "Bokning för föreningar och fastigheter", ordagrant som i
  den inbäddade JPEG:en i `docs/brand/logo-source.pdf`. Användaren beslutade
  2026-11-22 att källans text gäller (A14). 4.5 skrev tidigare en annan
  tagline, med andra ord i en annan ordning. Den texten kom inte från
  källbilden, och ingen D- eller A-post motiverade den (LARDOMAR.md
  2026-11-22). Byggaren ändrar `TAGLINE` i
  `web/src/components/brand/Logo.tsx` och förväntan i
  `web/src/components/brand/Logo.test.tsx` (4.5). Mutation L16 byter
  literalen mot samma ord i omvänd ordning
  (`'Bokning för fastigheter och föreningar'`). Då prövas ordningen, som är
  just det som skilde sig, och den tidigare texten behöver inte stå i
  mutationslistan eller i specen. Bortvalt: att behålla den tidigare texten
  med en motivering (användaren valde källan); att låta L16 byta till den
  tidigare texten (den skulle då finnas kvar i `.scratch/mutate.mjs` och ge
  träff i sökningar efter gamla texten). (påverkat av lärdom: ja, LARDOMAR.md
  2026-11-22: "Varje text som syns i en källbild ... skrivs av ordagrant ur
  bilden och jämförs tecken för tecken med specens text innan koden skrivs"
  och generella regeln "Byter ett namn, en text eller ett värde: sök det
  gamla ... och rätta varje träff i samma ändring.") Ersatt av D69
  (2026-11-22): den nya källan har ingen tagline (A15), så `TAGLINE`,
  `withTagline` och L16 utgår.
- D65: `\b` står kvar i `HEX_COLOR` och får två testfall som bara klarar sig
  med `\b`: `'href="#background"'` och `'#123456789'` ska båda ge `[]`
  (4.5). Varje del av regexen får en egen mutation, C8-C15, utöver C5-C7, och
  alla mutationer i 1.8 körs med en räknarrad `KÖRDA: <n> AV <m>`, där n = m
  krävs (5.1, "Mutationerna i 1.8"). Skäl: utan `\b` räknas början av ett
  ankare som `#background` som färgen `#bac`, och då kan spärren "Logo.tsx
  innehåller ingen hex-färg" falla på en vanlig länk. Utan `\b` ger dessutom
  ett värde med fler än åtta hex-tecken en träff på de första åtta, som om
  det vore en giltig färg. Mutationen som tog bort `\b` gav EXIT=0, 123
  passed (granskaren, 2026-11-22), så delen var oprövad. Bortvalt: att ta
  bort `\b` ur 4.5 och koden. Då fångar spärren mer än i dag, och ett ord
  som börjar med hex-tecken i `Logo.tsx` ger ett falskt fel. (påverkat av
  lärdom: ja, LARDOMAR.md 2026-11-22: "Varje del av ett regex (kvantifierare,
  flaggor, `\b`, ankare) får en egen mutation, och en överlevande del får ett
  testfall som bara den klarar eller tas bort ur både koden och specen" och
  "sista raden i loggen är `KÖRDA: <n> AV <m>`; uppgiften är inte klar
  förrän n = m.")
- D66: K29 är godkänd först när antalet mätta filer är lika med antalet
  `--coverage.include`. Det kontrolleras på utdatan med raderna
  `No files with missing coverage.` och `<N> files fully covered.`, och med
  att `Unknown%` och `0/0` saknas (5.1, "Antalet mätta filer"; villkoret om
  `0/0` ändrades i D89). Kontrollen
  prövas med en felstavad fil och ska då ge `K29-FILER EXIT=1`. Skäl: en
  felstavad `--coverage.include` gav `Unknown% ( 0/0 )` och EXIT=0
  (granskaren, 2026-11-22). Textraderna fanns i utdatan från 1.8
  (`.scratch/logo/k29-final.log`), och skriptet behöver inte ändras.
  Kontrollen skrevs in okörd. Byggaren kör den i 1.8 andra varvet, och ger
  den fel lämnas det tillbaka till arkitekten. Bortvalt: reportern
  `json-summary` med en räkning av filnycklar i Node (ändrar skriptet eller
  kommandoraden och skriver `coverage/coverage-summary.json`, ett nytt
  okört steg för samma sak); att räkna tabellrader (tabellen skrivs inte när
  alla filer är helt täckta, enligt samma logg). (påverkat av lärdom: ja,
  LARDOMAR.md 2026-11-22: "Redovisningen av K29 ska innehålla raden `<n>
  files fully covered.` ... där antalet filer är lika med antalet
  `--coverage.include`; `Unknown%` eller `0/0` i utdatan betyder ej klart
  oavsett exitkod.")
- D67: Allt som 1.8 ska redovisa körs i ett andra varv med `logrun` och de
  loggid som står i 5.1, "Beviset för 1.8, andra varvet". Loggarna har unika
  namn med id och tidsstämpel, rubrikraderna `DATUM`, `HEAD`, `KATALOG`,
  `ÄNDRADE` och `KOMMANDO`, och `EXIT=<kod>` sist. Varje loggad körning görs
  efter 1.8:s sista kodcommit, så att `HEAD` visar vilken kod som
  prövades. (Kravet på commit ersattes av Kodkravet i D77, 2026-11-23.) Måttabell, skala, formjämförelse, färgjämförelse och SHA256 har
  en fast radform. En diff skild från 0 i mått eller färg lämnas tillbaka
  till arkitekten och avgörs inte av byggaren. (För måtten ersatt av D68:
  tolerans 0,25.) (Från 2026-11-22 gäller loggformen för tredje varvet, i
  `.scratch/logo/r3/`. `sha256` gäller `grannbo-logo.png`, och `pdf-*` har
  bytts mot `png-*`, D71.) SHA256 tas med `sha256sum` i
  Git Bash med relativa filnamn i stället för `Get-FileHash`. Då står inget
  användarnamn i utdatan, och samma verktyg används som i kontrollen i
  avsnitt 10. `git cat-file` läser `HEAD:` i stället för indexet, eftersom
  det är det committade innehållet som ska vara byte-identiskt. Skäl: commit
  e5237ad och cca8e39 påstod mätningar och exitkoder som inte fanns i någon
  logg, och en logg utan rubrik och med fast namn går inte att knyta till
  ett kommando eller en commit. Taglinens färg (`neutral-600`) räknas som en
  egen färgyta, eftersom texten syns i källbilden och A1 anger färgen för
  den. Bortvalt: att låta byggaren skriva in utfallen i ARKITEKTUR.md
  (byggaren ändrar inte filen; arkitekten för in dem ordagrant ur
  loggarna). (påverkat av lärdom: ja, LARDOMAR.md 2026-11-22: "Ett
  beviskommando ... skriver till en logg vars namn innehåller id och
  tidsstämpel ... och loggens första rader är `DATUM:`, `HEAD:` ... och det
  exakta kommandot", "Varje körning som ska redovisas skrivs med
  `cmd > logg 2>&1; echo "EXIT=$?" >> logg`" och "Ett verb som 'mätt',
  'kontrollerad' eller 'jämförd' ... skrivs bara tillsammans med kommandot
  och dess utdata ordagrant")
- D68: Måttabellen jämförs per element. Diffen är oavrundad, och toleransen
  är 0,25 SVG-enheter (= JPEG-pixlar). Huset får nya mått, och origo
  definieras uttryckligen (5.1, "Måttabellen"; 4.5).
  - Underlag: loggen `.scratch/logo/r2/matt-20261122T213717.log` (HEAD
    37c9059) gav `RADER MED DIFF SKILD FRÅN 0: 10`.
  - Rutor och ringar: diffen avrundad till en decimal var högst 0,2.
    Oavrundat var den största avvikelsen 0,17, för radien på den ljusa
    rutan (16,53 mot 16,7). Radierna för former som ska vara lika i samma
    bild varierade mellan 16,53 och 16,74, och storlekarna mellan 66,89 och
    66,99. Det är mätbrus från JPEG-komprimeringen, inte skillnader i
    formen. Logotypen är ritad som ett regelbundet rutnät, och `Logo.tsx`
    behåller det.
  - Varför jämföra per element: alla element prövas var för sig. En
    jämförelse mot rutnätets medelvärden skulle dölja ett enskilt element
    som ligger fel.
  - Varför 0,25: gränsen ligger över det största uppmätta bruset (0,17) och
    under husets verkliga avvikelse (0,6-0,7). Den är en fjärdedels
    JPEG-pixel, alltså en tolftedels pixel i PNG:n. I favicon i 512 px
    (cirka 1,6 px per enhet) motsvarar den cirka 0,4 px.
  - Diffen räknas oavrundad, så att avrundningen av det beräknade värdet
    inte ger en egen diff på upp till 0,05.
  - Gränsen prövas på båda sidor: `matt-fore` mot `Logo.tsx` från 37c9059
    ska ge en rad utanför toleransen (huset), och `matt` efter ändringen
    ska ge noll.
  - Huset, ny `d`: `M78.6 185.2L113.6 150.5A5 5 0 0 1 120.7 150.5L155.6 185.2V224.2A5 5 0 0 1 150.6 229.2H83.6A5 5 0 0 1 78.6 224.2Z`
    i `Logo.tsx` och `favicon.svg`. Den nya mätningen gäller, av tre skäl:
    1. Den använder samma täckningsmetod och samma bakgrund som rutorna:
       JPEG:ens egen bakgrund `#F5F6FA`, det vanligaste värdet i bilden.
       Med den metoden blev rutornas och ringarnas kanter desamma som i
       första varvet (t.ex. 619,38, 703,03 och 287,30). Husets mätning i
       e5237ad använde i stället luminans och PNG:ns bakgrund `#F4F6F9`,
       som inte är JPEG:ens bakgrund.
    2. Väggarna och botten stämmer mellan mätningarna på 0,03 px när.
       Skillnaden ligger bara i bottenradien (5,02 mot 5,68) och takfoten
       (398,86 mot 399,03), och det är just de mått som beror mest på hur
       kantpixlarna tolkas.
    3. Mätningen är inbördes konsekvent: bottenradien blev 5,05 till
       vänster och 4,99 till höger, och nockradien 5,04. Det tyder på en
       och samma radie, 5.
  - Origo: skalan är 1. Origo är medelvärdet av vänsterkanterna i kolumn 1
    och medelvärdet av ringarnas överkanter, alltså märkets vänstra och
    övre kant, och samma val som i `geometry.mjs` (619,38; 213,67) och
    `matt.mjs` (619,38; 213,66). `viewBox` mäts till rutan längst upp till
    höger och den ljusa rutan.
  - Bortvalt:
    - Diff 0 per element utan tolerans. Det skulle kräva att mätbruset
      skrevs in i `Logo.tsx`, så att rutor som ska vara lika fick olika
      storlek och radie.
    - Att bara jämföra rutnätets medelvärden.
    - En tolerans på en halv pixel. Den hade släppt igenom husets 0,6.
    - Att behålla husets gamla mått. Mätningen bakom dem använde fel
      bakgrund för JPEG:en.
  - (påverkat av lärdom: ja, LARDOMAR.md: "Ett påstående om exakthet eller
    en gräns ... skrivs först när gränsvärdet och värdena precis på båda
    sidor körts", därav `matt-fore` och `matt`. Och LARDOMAR.md: "Använd ett
    sökbart ankare som ger exakt en träff; samma krav gäller kodcitat och
    mutationer i specen", därav det nya ankaret för G3.)
  - Delvis ersatt av D70 (2026-11-22): tolerans, origo och regelbundet
    rutnät gäller fortfarande, men mätt i den nya PNG:n. Husets `d` och
    `matt-fore` utgår.
- D69: Logotypen ritas om efter `grannbo-logo.png` (A15), som är enda källa
  för form och färg (4.5).
  - **Ett enda `<svg>`:** `Logo` returnerar ett `<svg>` med märket och,
    i `variant="full"`, ordmärket som `<text>`. `withTagline`, `TAGLINE`
    och den omslutande `span` tas bort.
  - **Favicon:** bara märket, med samma geometri som `variant="mark"`.
  - **Testerna** i `Logo.test.tsx` skrivs om enligt 4.5, och mutationerna
    enligt 5.1.
  - **Ordmärket väntade på F9.** Dess typsnitt går inte att avgöra ur
    bilden. Det är en fet sans-serif, inte Fraunces, som 4.3 angav för
    ordmärket. F9 besvarades 2026-11-23 (D72).
  - **Skäl för `<text>` i samma SVG:** ordmärkets läge och storlek i
    förhållande till märket kommer då ur samma koordinatsystem och samma
    mätning, i stället för ur Tailwind-klasser för avstånd och textstorlek.
  - **Skäl för favicon utan ordmärke:** text blir oläslig i 16-32 px, och
    en favicon ska vara ungefär kvadratisk.
  - **Skäl för att ta bort taglinen:** källan har ingen, och användaren
    beslutade att den nya filen ersätter allt.
  - Bortvalt:
    - Ordmärket som `path` utritade för hand ur rasterbilden. Konturer kan
      inte mätas med samma metod som rutor och skulle vara gissningar.
    - Ordmärket som HTML-text bredvid SVG:n. Läget och storleken skulle då
      bero på flexbox och teckensnittets mått, utanför mätningen.
    - Ordmärket i Inter utan fråga. Det vore en avvikelse från källan som
      användaren inte har godkänt (F9).
    - Att behålla `withTagline` för senare bruk. Ingen uppgift i planen
      behöver den, och det vore att bygga för framtiden.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-22: "Varje text som syns i
    en källbild ... skrivs av ordagrant ur bilden"; källbilden har ingen
    tagline. Och LARDOMAR.md: "När en ny funktion tar över en gammal tas den
    gamla bort i samma paket", därav att `withTagline` tas bort.)
- D70: Mätningen görs i `docs/brand/logo-source.png`, som RGBA. Täckningen
  är alfa/255, och skalan är 1 SVG-enhet per PNG-pixel. Origo är definierat
  som i D68: medelvärdet av vänsterkanterna i kolumn 1 och medelvärdet av
  ringarnas överkanter. Toleransen är 0,25 per tal, oavrundat, och värdena
  beskriver ett regelbundet rutnät (5.1, "Måttabellen").
  - **Täckning ur alfa:** bakgrunden är genomskinlig. Då är täckningen
    direkt alfa, och ingen bakgrundsfärg behöver skattas. Det var
    bakgrundsskattningen som gav husets fel i första varvet.
  - **Toleransen** behålls från D68, nu i PNG-pixlar. PNG:n är förlustfri,
    så kanterna bör vara mindre brusiga än JPEG:ens. Det är inte prövat. Ger
    rutnätet något |diff| över 0,25 lämnas det tillbaka till arkitekten i
    stället för att toleransen ändras. Gränsen prövas med `matt-neg` (en
    `rx` + 1,0 ger exakt en rad utanför) och `matt` (noll rader utanför).
  - **Färger:** det vanligaste RGB-värdet bland pixlar med alfa = 255, så
    att kantpixlarnas blandning med genomskinligt inte räknas.
  - **Ordmärkets bläckkanter och baslinje** mäts redan nu, så att F9 kan
    besvaras utan ny mätning.
  - Bortvalt:
    - Att räkna om från JPEG-måtten med en skalfaktor. Proportioner och
      hörnradier kan skilja, och användaren valde den nya filen som facit.
    - En ny tolerans utan uppmätta värden.
    - `matt-fore` mot den gamla `Logo.tsx`. All geometri byts, så alla rader
      skulle ligga utanför, och provet säger då inget om gränsen.
  - (påverkat av lärdom: ja, LARDOMAR.md: "Ett påstående om exakthet eller
    en gräns ... skrivs först när gränsvärdet och värdena precis på båda
    sidor körts", därav `matt-neg` och `matt`.)
- D71: `docs/brand/logo-source.png` ersätts med en byte-identisk kopia av
  `grannbo-logo.png`. Namnet behålls, så att inga hänvisningar behöver byta
  filnamn. `docs/brand/logo-source.pdf` tas bort med `git rm`.
  - **Varför PDF:en tas bort:** den är inte längre källa för något, och en
    oanvänd källfil i `docs/brand/` kan läsas som facit. Den finns kvar i
    git-historiken.
  - **`*.pdf binary` står kvar** i `.gitattributes`. Raden kostar inget och
    skyddar en framtida PDF på samma sätt som `*.ico` står med utan att
    någon sådan fil finns.
  - **Kontrollerna:** `sha256` (relativa namn, D67), `png-eol`, `png-blob`
    och `brand-filer` (5.1) ersätter `pdf-eol` och `pdf-blob`.
  - Bortvalt:
    - Ett nytt filnamn, `grannbo-logo.png`, i repot. Hänvisningarna i
      ARKITEKTUR och testerna fick byta namn utan vinst.
    - Att behålla PDF:en som historik. Git har historiken.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-20, posten om användarnamn
    i dokument: källan skrivs med `%USERPROFILE%`. Och LARDOMAR.md: "Tas en export
    eller konstant bort: sök efter det den refererade till och ta bort det
    som blivit oanvänt".)
- D72: Ordmärket sätts i Inter (`font-body`), enligt användarens svar på F9
  2026-11-23. Talen i `<text>` räknas fram med reglerna i 5.1, "Ordmärket".
  - **Vikten** är den av 600, 700, 800 och 900 vars stamtjocklek i
    `n` ligger närmast PNG:ns. Ligger ingen inom 1,0 prövas också ±50.
    (Ersatt av D74 2026-11-23: heltalsvikt via grovsökning och halvering,
    tolerans 0,5.)
  - **Storleken** ges av höjden från baslinjen till överkanten av `b`.
  - **`y`** är den uppmätta baslinjen.
  - **`x`** ges av bläckets vänsterkant.
  - **`letterSpacing`** sätts bara om högerkanten annars avviker mer än
    toleransen.
  - **Toleransen** är 1,0 per bläckkant.
  - **Mutationer:** T1-T6 i 5.1.
  - **Skäl för vikten ur stamtjockleken:** vikt syns som stamtjocklek och
    kan mätas med samma täckningsmetod som rutorna. Användaren sa "fet",
    men Inter variabel har ingen bestämd fet vikt, så en mätt regel ersätter
    en gissning.
  - **Skäl för storleken ur `b`:** `b` har platt topp och är den högsta
    formen utan överskjutning, så höjden är ett säkert mått.
  - **Skäl för `x` ur bläcket:** bläckets vänsterkant mäts i stället för
    textens startpunkt, eftersom sidmarginalen för `G` är teckensnittets
    egen och inte syns i PNG:n.
  - **Skäl för toleransen 1,0** och inte rektanglarnas 0,25: textens
    kanter rastreras med kurvor och kantutjämning i en annan motor än
    källbildens, och bokstäverna är inte källans typsnitt. 1,0 är under
    0,5 % av ordmärkets höjd.
  - **Prov på båda sidor av gränsen:** `ordmarke` ska ge 0 rader utanför,
    och `ordmarke-neg` (storleken + 3 %) minst en.
  - **Reservfont:** `document.fonts.check` krävs, så att en reservfont inte
    kan mätas i stället för Inter.
  - Bortvalt:
    - En fast vikt (700 eller 800) utan mätning.
    - `textLength` med `lengthAdjust="spacingAndGlyphs"`. Det trycker ihop
      eller drar ut bokstäverna, och bredden avser textens framsteg, inte
      bläcket.
    - En gemensam tolerans 0,25 för text, som Chromes rastrering inte kan
      förväntas klara.
    - Ett nytt typsnittspaket. Användaren valde Inter.
  - (påverkat av lärdom: ja, LARDOMAR.md: "Ett påstående om exakthet eller
    en gräns ... skrivs först när gränsvärdet och värdena precis på båda
    sidor körts", därav `ordmarke-neg`. Och LARDOMAR.md: "Jämför svaret mot
    en literal i testfilen", därav att punkt 9 i 4.5 jämför attributen med
    literaler.)
- D73: Husets alla fem hörn är rundade med en gemensam radie `r`: nocken, de
  två takfötterna och de två bottenhörnen. `d` har kommandoföljden
  `M A L A L A V A H A Z` (5.1, "Huset").
  - **Hur `r` bestäms:** medelvärdet av nockradien och de två
    bottenradierna, avrundat till en decimal.
  - **Takfötternas egna radier** ska ligga inom `r` ± 1,5.
  - **Kontrollen av formen:** `hus-kontur` jämför underskottet mot ett
    skarpt hörn i PNG:n och i renderingen. Toleransen är 0,25 px² per hörn.
    (Ersatt av D76 2026-11-23: kontrollen görs på `d` utan rendering.)
  - **G3:** ankaret är `M<x> <y>A<r> <r> 0 0 1`, den vänstra takfoten.
  - **Skäl:** PNG:n är facit för formen (A15), och takfötterna är rundade
    där. Byggaren mätte underskottet 0,79 och 0,59 px², och konturen avviker
    cirka 0,44 px från ett skarpt hörn, vilket är över måttoleransen 0,25.
  - **Skäl för en gemensam radie:** radierna vid nocken (5,35) och i
    bottenhörnen (5,29 och 5,28) skiljer sig under 0,1. Takfötternas
    skattningar (4,3-5,7) omfattar samma värde.
  - **Skäl för att `r` mäts vid nocken och i bottenhörnen:** vid 90° är
    underskottet (1 − π/4) × r², cirka 6 px² vid r = 5,3. Vid takfötternas
    135° är det bara 0,0215 × r², cirka 0,6 px², så där ger kantbruset stort
    utslag på radien. Takfötterna prövas därför med ± 1,5, vilket svarar mot
    ungefär ± 0,2 px² i underskott.
  - **Skäl för 0,25 px² i `hus-kontur`:** en skarp takfot avviker med cirka
    0,6 px² och fångas. En radie som är 1 fel vid takfoten (cirka 0,23 px²)
    släpps igenom. Vid nocken och i bottenhörnen motsvarar 0,25 px² ungefär
    ± 0,1 i radie. Måttet är en yta, så det beror inte på hur pixelrutnätet
    ligger mot origo (37,65; 23,58).
  - Bortvalt:
    - Skarpa takfötter som avvikelse. Det strider mot A15, och avvikelsen
      (0,44 px) är större än toleransen.
    - En egen radie för takfötterna. Mätningen kan inte skilja den från
      `r`, och en egen radie vore att skriva in mätbrus.
  - (påverkat av lärdom: ja, LARDOMAR.md: "Ett påstående om exakthet eller
    en gräns ... skrivs först när gränsvärdet och värdena precis på båda
    sidor körts", därav `hus-kontur-neg`. Och LARDOMAR.md: "Peka inte med
    radnummer ... Använd ett sökbart ankare som ger exakt en träff", därav
    G3.)
- D74: Ordmärkets vikt är ett heltal, valt i två steg (5.1, "Ordmärket",
  regel 1).
  - **Grovsökning:** vikterna 100-900 i steg om 50 ger exakt ett intervall
    där `d` byter tecken.
  - **Halvering:** på heltal i det intervallet, tills `hi − lo` = 1. Av de
    två väljs vikten med minst `|d|`, och vid lika den lägre.
  - **Krav:** `|d|` högst 0,5.
  - **Om kravet inte nås:** lämnas det tillbaka till arkitekten. Det gäller
    också om intervallet saknas eller om det finns flera.
  - **Skäl:**
    - Byggarens körning 2026-11-23 visade att ingen vikt i steg om 50
      ligger inom 1,0. STAM ändrades 2,88 mellan 650 (−1,03) och 700
      (+1,85), alltså cirka 0,06 per viktenhet. Om något hamnade inom
      toleransen berodde därför på rutnätet av vikter, inte på typsnittet.
    - Inter Variable har en kontinuerlig `wght`-axel. Med heltalsvikter är
      stegfelet högst cirka 0,03, så det som återstår är mätbrus.
    - 0,5 är hälften av ordmärkets kanttolerans (1,0) och cirka 1,2 % av
      stamtjockleken (40,59). Det går att uppfylla, och det är snävt nog
      att en vikt 10 enheter fel (cirka 0,6) inte släpps igenom.
    - Halveringen ger samma svar varje gång när renderingen är
      deterministisk. Det prövas genom att den valda vikten renderas igen i
      `ordmarke` och får skilja högst 0,01.
    - Kräver grovsökningen exakt ett teckenbyte, upptäcks det om STAM inte
      växer med vikten.
  - Bortvalt:
    - Linjär interpolation som slutsvar. Det vore okört, och axeln är inte
      säkert linjär.
    - Steg om 10. Det ger ändå ett stegfel på cirka 0,3 och behöver en egen
      gräns.
    - Att vidga toleransen till 1,5. Det döljer felet i stället för att
      lösa det.
  - (påverkat av lärdom: ja, LARDOMAR.md: "Ett påstående om exakthet eller
    en gräns ... skrivs först när gränsvärdet och värdena precis på båda
    sidor körts", därav att D72:s gräns ersätts med en regel som körts
    fram till ett utfall, och kravet att körningen redovisas med alla
    prövade vikter. Och LARDOMAR.md: "Ett test som kan bli rött på oförändrad
    kod är ett fel", därav determinismkontrollen.)
- D75: Ordmärket mäts på en bredare duk med kantkrav, `letterSpacing` får
  ett tak, och den slutliga kontrollen prövar både mot PNG:n och mot
  `viewBox` (5.1, "Ordmärket").
  - **Duken:** mätrenderingarna görs på `0 0 <2·fw> <mh + 100>`.
  - **Kantkrav:** den sista kolumnen och den sista raden ska ha alfa 0 i
    varje mätrendering.
  - **Tak:** `|<ls>|` ≤ 0,02 × `<s>`.
  - **Sammanväxta bokstäver:** `FORMER: 7` krävs efter `<ls>` och i
    `ordmarke`.
  - **Inom `viewBox`:** i `ordmarke` gäller `HÖGER(render)` ≤ `<fw>` + 0,25.
  - **Determinism:** två renderingar av den valda vikten i storlek 100
    ska vara byteidentiska, och STAM ska skilja högst 0,01.
  - **STAM i slutlig storlek:** högst 0,5 i absolut `d`.
  - **Skäl för duken och kantkravet:** på duken `fw`×`mh` klipptes Inters
    högerkant, och bläck i sista kolumnen gav ett mått som felaktigt låg
    "inom 1,0" (byggaren, 2026-11-23). Med kantkravet blir en klippt
    mätning ett fel och inte ett godkännande.
  - **Skäl för taket:** byggarens utforskning (okörd med `letterSpacing`)
    gav `<ls>` −1,95 vid `<s>` 290,6, alltså −0,67 % av storleken. Det är
    måttlig spärrning för text i rubrikstorlek och rimligt. Taket på 2 %
    stoppar en regel som annars skulle pressa ihop Inter godtyckligt för
    att likna ett bredare eller smalare typsnitt. `FORMER: 7` fångar
    bokstäver som vuxit ihop innan taket nås.
  - **Skäl för gränsen mot `viewBox`:** `viewBox` (`<fw>`) bestäms av PNG:ns
    bläck. Ordmärket får gå högst rektanglarnas tolerans utanför, så att
    logotypen inte klipper synligt. Därmed ligger högerkanten i praktiken
    inom [PNG − 1,0; PNG + 0,25].
  - **Skäl för determinismkravet:** hoppen i STAM mellan vikter
    (668-669: 40,49; 670-675: 40,97) visar att Chrome rastrerar Inter i
    steg. Det är en funktion av vikten, inte slump. Samma vikt och storlek
    ska därför ge samma pixlar, och det prövas med en bytejämförelse i
    stället för att antas.
  - **Skäl för STAM i slutlig storlek:** viktvalet görs i storlek 100, där
    ett rastreringssteg skalat till PNG:ns storlek är cirka 0,5. Kontrollen
    i slutlig storlek visar att vikten håller där ordmärket faktiskt ritas.
  - Bortvalt:
    - `textLength` (förvränger bokstäverna, D72).
    - Att vidga `viewBox` efter renderingen. Måttet skulle då bero på
      Chrome i stället för på PNG:n.
    - Ett större tak för `<ls>`.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-22, posten om K29: "betyder
    ej klart oavsett exitkod", tillämpat på en mätning som ser godkänd ut
    trots att den inte mätte något. Och LARDOMAR.md: "Ett test som kan bli
    rött på oförändrad kod är ett fel.")
- D76: `hus-kontur` och `hus-kontur-neg` (D73) utgår. Husets form prövas i
  stället på `d` utan rendering, i `matt` (5.1, "Huset"):
  - **Kommandoföljden** ska vara `MALALAVAHAZ`.
  - **Bågarnas radier:** alla fem ska vara lika med `r`.
  - **Talen** jämförs mot D73:s uträkning ur PNG:n med toleransen 0,25.
  - **Båda filerna** prövas: `Logo.tsx` och `favicon.svg`.
  - **Negativ kontroll:** `matt-hus-neg` kör `matt` mot en kopia med skarpa
    takfötter. Den ska ge `HUS KOMMANDON: MLALVAHAZ` och en rad utanför
    toleransen, huset.
  - Skäl:
    - Byggarens körning 2026-11-23 (commit ac4a9c4) gav
      `HÖRN UTANFÖR TOLERANS 0,25 px²: 4` för den korrekta geometrin, och
      3 i stället för 2 med skarpa takfötter, med fel hörn utanför.
      Chromes kantutjämning ger täckning i steg om 1/8 och flyttar
      rektangelkanter upp till 0,24. Summerat över ett hörn blir felet
      0,8-1,6 px². Det är större än takfotens hela signal (cirka 0,6 px²).
    - Med `deviceScaleFactor` 4 låg bottenhörnen fortfarande utanför, och
      nockens värde varierade mellan renderingar. Kontrollen mätte alltså
      rastreraren, inte geometrin, och kunde bli röd på oförändrad kod.
    - Geometrin bestäms helt av `d`. Talen i `d` jämförs redan med en
      uträkning ur PNG:n. Radierna mättes direkt i PNG:n: `r` ur nocken och
      bottenhörnen, och takfötterna inom `r` ± 1,5 (D73). Det som återstod
      att pröva var att `d` verkligen har rundade takfötter med samma
      radie, och det gör kommandoföljden och radiekontrollen utan brus.
    - Den negativa kontrollen skiljer ut just takfötterna, eftersom bara de
      tas bort i kopian.
    - Skärmbilden (`skarmbild`) står kvar för formjämförelsen i text.
  - Bortvalt:
    - Att behålla renderingskontrollen med en större tolerans. Den hade då
      inte skilt en skarp takfot (0,6 px²) från brus.
    - Rendering i högre upplösning. Den var fortfarande instabil.
    - Att ta bort kontrollen utan ersättning. Då prövas inte att `d` har
      takfotsbågar.
  - (påverkat av lärdom: ja, LARDOMAR.md: "Ett test som kan bli rött på
    oförändrad kod är ett fel" och "En mutation som bara fälls ibland är
    inget skydd", tillämpat på en kontroll vars utfall berodde på
    rastreringen.)
- D77: Två ändringar i beviset för 1.8 (5.1).
  - **Kodkravet:** kravet på vilken commit loggarna är körda mot står på ett
    enda ställe, Kodkravet i 5.1, som ett kommando:
    `git diff --quiet <k> <H> -- web docs/brand .gitattributes` ska ge
    EXIT=0 (loggen `kod-oforandrad`). Alla loggar har samma `HEAD` `<H>`
    och `ÄNDRADE: 0`.
  - **`mutate.mjs`:**
    - Ankare och ersättningar med `\` skrivs med `String.raw`, loggas med
      `JSON.stringify`, och ersättningar med styrtecken körs inte.
    - `spawnSync` får `maxBuffer: 256 * 1024 * 1024`.
    - Utfallet avgörs av vitests summeringsrad: `FALLERADE` (n failed),
      `ÖVERLEVDE` (bara passed och EXIT=0) eller `EJ KÖRD (<kod>)`.
    - Godkänt kräver n = m och `ÖVERLEVDE: 0`.
    - Byggarens två tolkningar från körningen 2026-11-23 skrevs in i 5.1:
      `JSON.stringify(String(from))` för regexankaret i C4, och att ett
      fel ankare ger både `ANKARE GER` och `EJ KÖRD (ankare)`. Båda följer
      kravet att varje post ska ha en utfallsrad.
  - **Skäl för Kodkravet:** 5.1 sade både "efter 1.8:s sista kodcommit" och
    "`HEAD` ska vara 1.8:s sista kodcommit". Loggarna i `.scratch/logo/r3/`
    har `HEAD` 3c940ab, en docs-commit efter ac4a9c4, och
    `kod-oforandrad` gav `EXIT=0` (LARDOMAR 2026-11-23). Ett kommando med
    exitkod går inte att läsa på två sätt. `.gitattributes` tas med,
    eftersom den styr hur `docs/brand/` checkas ut.
  - **Skäl för `mutate.mjs`:**
    - Ersättningarna med `\b` blev tecknet U+0008, så nio mutanter prövade
      fel sak.
    - Standardbufferten på 1 MiB dödade S1 med SIGTERM.
    - En post som inte kördes (krasch, buffert, timeout) och en mutant som
      överlevde är olika fel. Det första är ett fel i beviset, det andra ett
      fel i testerna. Med `ÖVERLEVDE` som egen rad syns skillnaden i
      loggen, och båda gör ändå beviset underkänt.
  - Bortvalt:
    - `HEAD` lika med kodcommiten. Det skulle kräva att docs inte
      committas mellan koden och körningen, vilket processen gör.
    - Att räkna en överlevande mutant som `EJ KÖRD`. Den döljer att testerna
      inte fångar mutanten.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-23: "Ett krav på vilken
    commit en logg är körd mot skrivs på exakt ett ställe i ARKITEKTUR.md,
    som ett kommando med exitkod" och "Ankare och ersättningar som
    innehåller `\` skrivs med `String.raw` i mutationsskript".)
- D78: Button och Input (1.9) får exakta klasser och struktur i 6, 6.1 och
  6.2. Besvarar byggarens frågor F-a till F-g.
  - **Fokusring per variant (F-a):** `primary` och `secondary` har
    `outline-primary-900`, `accent` och `inverse` har `outline-white`.
    Varianten bestämmer också botten: `primary`/`secondary` bara på ljus
    botten, `accent`/`inverse` bara i heron. Det stämmer med varje
    användning i avsnitt 7: hero 7.1 (`accent`, `inverse`, pausknappen
    `inverse`), prisplan 7.6 (`secondary`), demo och 404 7.9 (`primary`).
    (Ändrat i D93: heron har `Logga in` i `accent`, sidhuvudet `Logga in` i
    `secondary` eller `inverse`, prisplanen ingen knapp, och demosidan finns
    inte.)
    Footern 7.8 har ingen Button. Bortvalt: en ny prop för bakgrunden. Den
    behövs inte för någon användning i Fas 1, och `cn()` kan inte slå ut
    en motstridig `outline-*` som anroparen skickar.
  - **Hover och `disabled` (F-b):** hover skrivs `not-disabled:hover:…` i
    `buttonClassName`. `:not(:disabled)` gäller alltid för `<a>`, så
    `ButtonLink` får hover, och en `<button disabled>` får det inte.
    `disabled:cursor-not-allowed disabled:opacity-60` står i `BUTTON_BASE`.
    De gör ingenting på `<a>`, så `Button` behöver inga egna klasser.
    Hover-ytorna använder bara tokens och par som redan finns i 4.2:
    `primary-800` (T6), `primary-100` (T11) och `white` (T2). Bortvalt:
    `enabled:hover:` (matchar aldrig `<a>`), att låta `Button` lägga till
    klasser för `disabled` (två ställen som avgör samma sak), och nya
    hover-tokens för `accent` (de skulle kräva nya par i 4.2).
  - **Basklasser (F-c):** `BUTTON_BASE`, `VARIANT_CLASSES` och
    `SIZE_CLASSES` står ordagrant i 6.1. Testerna jämför hela klasslistan
    som en mängd mot literaler. Då fångas också en klass för mycket.
  - **Kant (F-d):** `border-2` i `secondary` och `inverse`. 2 px syns
    tydligare mot heronvideon än 1 px. Med `border-box` ändras inte höjden.
  - **`aria-invalid` (F-e):** utelämnat utan fel, aldrig `"false"`. `''`
    räknas som inget fel (`Boolean(error)`), och samma regel gäller hint.
    Skäl: `"false"` säger inget mer än ett utelämnat attribut. En tom
    sträng skulle annars ge ett tomt felelement och `aria-invalid` utan text.
  - **Krockande props (F-f):** `aria-describedby` och `aria-invalid` är
    bortplockade ur `InputProps`. `{...rest}` står först, så Inputs egna
    värden vinner om de ändå når fram. Bortvalt: att slå ihop anroparens
    `aria-describedby` med Inputs, eftersom ingen anropare behöver det i
    Fas 1.
  - **Struktur i Input (F-g):** anroparens `className` hamnar på omslaget
    `<div>`. Hint och fel är `<p>` efter fältet, i samma ordning som i
    `aria-describedby`. Felet har ingen `role="alert"`. Det läses upp via
    `aria-describedby`, och en levande region i varje fält skulle
    annonsera alla fel på en gång när formuläret visas. Fokusklassen är
    `outline-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2`.
  - **`buttonClassName` i egen fil:** `react-refresh/only-export-components`
    varnar för en `.tsx` som exporterar en funktion som inte är en
    komponent, och K8 har `--max-warnings 0`. Bortvalt: att stänga av
    regeln för filen.
  - **Standardvärden bara i `buttonClassName`:** `Button` och `ButtonLink`
    skickar `variant` och `size` vidare oförändrade. Med standardvärden på
    två ställen skulle mutationen av det ena överleva.
  - `not-disabled:` var inte prövad i det här bygget när beslutet togs.
    Därför infördes kontrollen `css-hover` i 5.1. I 1.9 gav den
    `:not(:disabled):hover` i den byggda CSS:en (avsnitt 12).
  - (påverkat av lärdom: ja, LARDOMAR.md "Byggaren fattar inga egna beslut"
    och "Ett villkor som pekar ut ett värde (`== null`, `GET`) testas med
    grannvärdet", tillämpat på `error=""` och `hint=""`; "Jämför svaret mot
    en literal i testfilen, aldrig mot en konstant importerad från koden
    under test", tillämpat på klasslistorna.)
- D79: En gemensam bevisregel för UI-paketen 1.9, 1.10 och 1.11 (5.1,
  "Beviset för UI-paketen"). Besvarar byggarens fråga F-h.
  - Loggar i `.scratch/<U>/` med `logrun` från 1.8. Kodkravet från D77
    gäller, med sökvägen `web`.
  - K29-urvalet följer regeln i "Täckning, K29". Filer med bara omexporter
    (`ui/index.ts`) är undantagna och får en egen testfil som jämför
    exportnamnen med en literal lista. 1.9 har `N=4`.
  - Mutationslistan tas fram med regeln i 5.1 (villkor, standardvärden,
    D-klasser, klasstabeller, ARIA-attribut, ordning för spridda props,
    exportrader). För 1.9 står listan i "Mutationerna i 1.9". För 1.10 och
    1.11 skriver byggaren listan i loggen innan körningen. I alla tre
    stäms listan av mot diffen med en rad `VILLKOR … -> <id>` per villkor,
    så att listan också är genererad ur diffen, som LARDOMAR kräver.
  - Proportionerligt: inga mätningar i webbläsare, inga negativa prov per
    krav och ingen ny `k29-neg`. Kontrollen `K29-FILER` visades fälla `0/0`
    i 1.8 (`k29-neg-20261123T113937.log`, avsnitt 12).
  - Bortvalt: att generera listan helt automatiskt ur diffen. Formatet
    från 1.8 kräver ett ankare och en ersättning per post, och vilken
    ersättning som prövar ett krav är ett beslut, inte en textoperation.
    Regeln gör det beslutet förutsägbart.
  - Bortvalt: `ui/index.ts` i K29. Filen har inga egna satser och kan ge
    `0/0`, som `K29-FILER` underkänner (D66).
  - Byggarens tolkningar i 1.9 godkändes 2026-11-23 och skrevs in i 5.1:
    - Diffbasen för `VILLKOR`-raderna är föregående uppgifts sista commit
      (för 1.9: 4759111), och diffen begränsas till K29-urvalet och
      `ui/index.ts`, utan testfiler. Skäl: det är samma filer som regeln
      gäller. Villkor i testfiler är inga krav.
    - Ett ankare får gå över flera rader (U15). En mutation som flyttar
      något får ha ett ankare per ändring (U28). Skäl: båda räknas ändå
      som en mutation, och varje ankare ger exakt en träff och loggas.
    - U32 och U33 lades till enligt regel 1. Avstämningen mot diffen
      fångade dem, och tabellen i 5.1 hade missat dem.
- D80: Rättningar av specen för 1.9 efter granskningen 2026-11-23, som
  underkände 1.9 (LARDOMAR 2026-11-23, P5).
  - **`ref`:** `ButtonProps`, `ButtonLinkBase` och `InputProps` bygger på
    `React.ComponentPropsWithRef<'button'>`, `<'a'>` respektive
    `<'input'>`. Varje komponentfil har ett `ref`-test, och K10
    typkontrollerar testfilerna under `src/`. Skäl: avsnitt 6 krävde `ref`
    som vanlig prop, men `*HTMLAttributes` saknar `ref`, så
    `tsc -b` gav `TS2322`. Bortvalt: en uttrycklig `ref?: Ref<…>` i varje
    gränssnitt. Det är samma sak skrivet på tre ställen, och
    `ComponentPropsWithRef` är React-typernas eget sätt att uttrycka det.
    Bortvalt: `forwardRef`. React 19 behöver det inte, och inledningen i
    avsnitt 6 nämnde det bara av historiska skäl.
  - **`id=""`:** räknas som att `id` saknas, och ger ett genererat id
    (`idProp || generatedId`). Skäl: `id=""` gav `for=""` och ett fält utan
    etikett, alltså en tillgänglighetsbrist utan nytta. Samma regel som
    för `hint` och `error` i D78.
  - **`to=""` och `href=""`:** `ButtonLink` kastar
    `Error('ButtonLink: to och href får inte vara tomma.')`. Kontrollen
    ligger i respektive gren, efter `if (to !== undefined)`. Skäl: en
    tom länk har inget mål. React Router gjorde `to=""` till `href="/"`,
    och `<a href="">` laddar om sidan, båda tyst. Med kontrollen i grenen
    fäller testet `to=""` mutationen `to !== undefined` -> `to`. Med en
    kontroll före grenen vore den mutationen omöjlig att fälla. Bortvalt:
    att låta `''` välja den andra grenen, som ger ett `<a>` utan `href`.
  - **Regel 7–9 och `tsc`-poster:** typexporterna och `ref`-typerna finns
    inte vid körning, så de prövas med `tsc -b` mot typtest i testfilerna.
    Regel 9 kräver mutationerna `??` <-> `||`, `!== undefined` -> sanningsvärde
    och `=== ''` -> `false`. "Mutationerna i 1.9" fick U34–U45.
  - **Avstämning och fallsträngar:** skriptet skriver `REGEL <n>`-rader för
    alla regler, inte bara villkor. Fallsträngen skrivs av ordagrant från
    kolumnen "Fall" och kontrolleras mot ARKITEKTUR.md före körningen.
    Skäl: U21 kontrollerade `error=""` i stället för `hint=""` och klarade
    sig bara för att ett testnamn innehöll båda.
  - **Avsnitt 12:** `K7-K11` och `K24-K26` delades i en rad per K-id.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-23 (P5, 1.9), alla fem
    posterna: raden `K7-K11`, `ref` i typerna, grannvärdet `''`, regel 7
    och typexporterna, samt U21:s fall.)
- D81: Hero-filerna konverteras från användarens video (A16) i 1.12, med ett
  eget skript `make-hero.mjs` (`npm run media:hero`, K31). Användarens
  beslut gavs 2026-11-23.
  - **Avsnitt:** källans första 16 s ger en video på 15 s, alltså inom
    10–20 s. Början valdes för att den är förutsägbar och inte kräver att
    någon tittar igenom filmen.
  - **Bildfrekvens:** 30 fps, 1920×1080, `yuv420p`, inget ljud. 50 fps i
    1080p ger fler bildrutor att dela på inom 5 242 880 byte, och en
    långsam drönarfilm ser inte sämre ut i 30 fps.
  - **Loop:** en övertoning på 1 s från källans sekund 15–16 till sekund
    0–1, inbakad i filen, så att sista och första bildrutan är samma. En
    hård klippning valdes bort, eftersom den syns i varje varv av en film
    som rör sig. Ingen mätning görs; användaren godtar övergången (K24).
  - **Kvalitet:** fasta nivåer i ordning (H.264 crf 26, 29, 32; VP9 crf
    36, 40, 44; JPEG q 3, 5, 8), och första nivån under gränsen används.
    Då behöver byggaren inte välja.
  - **Postern** är den färdiga videons första bildruta, inte källans,
    eftersom videon börjar i övertoningen.
  - **Användarnamn:** källan anges med `HERO_SOURCE` och `$USERPROFILE`
    oexpanderat. ffmpeg körs med `-hide_banner -loglevel error`, så att
    dess sökvägsrader inte skrivs, och felmeddelandena skriver aldrig ut
    sökvägen. Filen identifieras med sin storlek i byte.
  - **Eget skript i stället för `make-placeholders.mjs`:** hero-filerna är
    inte platshållare och kräver en fil som bara finns på den här datorn.
    Låg de i samma skript skulle lokalbilderna (1.14) och `og-image.jpg`
    (1.21) inte gå att skapa om utan originalet. `make-placeholders.mjs`
    skapas därför i 1.14 i stället för i 1.12. Bortvalt: att byta namn på
    skriptet. Då blandas platshållare och riktig film i ett skript med
    olika förutsättningar.
  - **Ursprung 3 i avsnitt 8:** ett uttryckligt undantag från kravet på
    källa och licens, bara för de tre hero-filerna. `media-credits.md`
    får raderna i avsnitt 8, och `media-credits.test.ts` låser undantaget
    till just de raderna.
  - Filtret och kvalitetsnivåerna skrevs okörda. I 1.12 (2026-11-24, med
    `-pix_fmt yuv420p` för WebM enligt D91) gav K31 webm crf 44, mp4
    crf 29 och postern q 8, alla inom gränserna, och K21 15,00 s (avsnitt
    12). Regeln gäller fortfarande när K31 körs om: ger ffmpeg fel, blir
    videon kortare än 10 s eller klarar ingen nivå gränsen, lämnas det
    tillbaka till arkitekten.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-20 "användarnamn i dokument
    som ska checkas in" och 2026-11-22 "beviset … loggen visar inte vilket
    kommando som kördes" (D67), tillämpat på `HERO_SOURCE` och ffmpegs
    utdata; 2026-11-20 "ersatta beslut ligger kvar", tillämpat på A4, F7
    och D15.)
- D82: Mutationsreglerna för UI-paketen görs proportionerliga och entydiga
  för detektorn. Byggarens avstämning mot 987460a (2026-11-23) gav
  `REGEL UTAN ID: 11`.
  - **Regel 3 gäller per klasssträng, inte per klass:** en mutation per
    namngiven konstant och per tabellpost. Den gamla regel 4 (tabellen)
    ingår i regel 3. Regel 4 gäller nu anropen av `buttonClassName`.
    Skäl: testerna jämför hela klasslistan som en literal per variant och
    storlek, så varje klass i en sträng fälls av samma test. En mutation
    per klass skulle ge många fler poster utan att pröva något nytt.
  - **Regel 5 omfattar `htmlFor` och `id` på element som
    `aria-describedby` eller `htmlFor` pekar på.** Skäl: kopplingen mellan
    etikett, hjälptext och fält är kravet. Attributet på andra sidan av
    kopplingen är lika viktigt.
  - **Regel 6 ger ingen post för `{...rest}` före ett attribut som är
    utplockat ur props**, eftersom `rest` då inte kan innehålla det. Flytten
    är en likvärdig mutant, som inget test kan fälla.
  - **Undantag:** bara `likvärdig` och `dubblett <id>`, och bara när de
    står i tabellen "Undantag i <U>". Ett undantag som arkitekten inte har
    fört in räknas som en lucka.
  - **Taket:** varje post får `timeout 120` i stället för 300. K11 tog
    3,36 s i 1.9 (`k11-20261123T123118.log`), så 120 s ger stor marginal.
    Då gäller m ≤ 119 inom samma yttre `timeout 14400`. Bortvalt:
    parallella körningar, eftersom kopiorna och loggen då måste delas upp,
    vilket är ett nytt felställe. Bortvalt: en högre yttre gräns, eftersom
    en hängande post då skulle få vänta 300 s i onödan.
  - 1.9 fick U46–U54, två nya test och ett undantag (`|| undefined`,
    dubblett U19).
  - (påverkat av lärdom: ja, LARDOMAR.md "Varje villkor paketet lägger till
    eller ändrar prövas med mutation" och 2026-11-23 "typexporterna … listan
    följer inte regel 7", tillämpat så att listan och detektorn följer samma
    regeltext. Koordinatorns riktlinje om proportionalitet 2026-11-23.)
- D83: Granskningens spärr och detektorn per led (2026-11-23).
  - **Användarens beslut om processen:** granskaren blockerar
    avbockningen bara för riktiga fel, det vill säga buggar, brott mot
    specen och tillgänglighetsfel. Övriga fynd skrivs i `LARDOMAR.md` och
    tas i nästa uppgift, utan en ny granskningsomgång (5.1, "Beviset för
    UI-paketen", punkten "Granskning"). Gäller från 1.9. Skäl: 1.9 gick
    flera varv för fynd som inte påverkade vad användaren får.
  - **1.9:** omgranskningen hittade ett riktigt fel: två `Input` utan `id`
    kunde få samma `id`. Testet `två fält utan id får olika id, och
    etiketterna pekar på rätt fält` lades till (8b733b4, 6.2).
  - **Regel 1 per led:** detektorn ger en träff per gren i `?:` och per
    led i `&&`, `||` och `??`. Byggarens förslag godtogs: U55–U66 och fem
    undantag. Ett grenbyte som ger samma kod som en befintlig post som
    låser villkoret är `dubblett <id>`: U13, U22, U26, U30 och U29. Alla
    17 mutanterna fälldes i byggarens prov (`probe.txt`, P1–P17 EXIT=1).
    m = 66, inom taket 119 (D82).
  - (påverkat av lärdom: ja, LARDOMAR.md "Ett villkor med n led i
    `||`/`&&` har n mutationer". Användarens beslut 2026-11-23.)
- D84: 1.10 (Card, Badge, Skeleton och EmptyState) specas fullt i förväg,
  så att byggaren inte behöver lämna tillbaka något. Det var lärdomen av
  1.9, där specen inte avgjorde det som testerna kontrollerade.
  - **Klasser och struktur** står ordagrant i 6.3–6.6, med tabeller som i
    6.1. Testnamnen står ordagrant och innehåller fallsträngarna.
  - **Card renderas med `createElement(as, …)`.** `ref` har typen
    `Ref<HTMLElement>`, och en JSX-tagg med unionstyp skulle kräva ett
    `ref` som passar varje element för sig. `ref` plockas inte ut ur
    props, så att mutationen av typen (V10) bara fäller testfilen.
  - **Skeleton:** `lines` utgår. Ingen anropare i Fas 1 använder den, och
    en heltalskontroll vore en gren utan anropare (LARDOMAR: "En gren som
    ingen indata når tas bort"). Rörelsen finns bara bakom `motion-safe:`,
    och `css-motion` prövar den byggda CSS:en, som `css-hover` gjorde i
    1.9. Skeleton och EmptyState tar inget `ref`, eftersom de inte
    sprider HTML-attribut.
  - **EmptyState:** tom `title`, eller `title` med bara blanktecken, kastar,
    eftersom en tom rubrik är ett tillgänglighetsfel. `description=""`
    renderas inte. Rubriknivån väljs med `` `h${headingLevel}` as const ``,
    utan uppslagstabell. Omslaget är en `<div>` utan roll; en `<section>`
    med etikett skulle bli ett extra landmärke på sidorna i 7.9.
  - **Regel 3** täcker en ensam konstant utan utpekad klass genom att
    första klassen tas bort. **Regel 9** räknas per operator. Poster
    utöver regeln märks `(extra)`.
  - **Mutationslistan V1–V44 och undantagen står i förväg** i
    "Mutationerna i 1.10". Byggaren skriver ingen egen lista.
  - **K29:** `N=4`. Diffbasen är 8b733b4.
  - Bortvalt:
    - Att låta byggaren skriva listan för 1.10 och arkitekten föra in den
      före körningen. Det skulle kosta en omgång.
    - Att behålla `lines` med en kontroll som kastar.
  - (påverkat av lärdom: ja, LARDOMAR.md "Byggaren fattar inga egna beslut",
    "En gren som ingen indata når tas bort" och 2026-11-23 om `ref` och
    grannvärdet `''`.)
  - (påverkat av lärdom: ja, LARDOMAR.md "Varje villkor paketet lägger till
    eller ändrar prövas med mutation", "Varje ny modul/klass får en egen
    testfil i samma paket" och 2026-11-22 "K29 ger EXIT=0 även när ingen
    fil mättes".)
- D85: 1.11 (Toast och Accordion) specas fullt i förväg, som 1.10 i D84,
  och tar granskarens två fynd från 1.10 (märkta `nästa uppgift`).
  - **Accordion efter APG, men bara det FAQ:n behöver (7.7):** knapp i
    rubriken med `aria-expanded` och `aria-controls`, panel med `hidden`.
    Ingen `role="region"`: APG avråder från det när fler än ungefär sex
    paneler kan vara öppna, och FAQ:n har nio. Pil upp/ned och Home/End
    byggs inte; APG anger dem som valfria, och Tab räcker för nio frågor.
    `allowMultiple` och `defaultOpenIds` utgår, eftersom ingen anropare
    använder dem (LARDOMAR "En gren som ingen indata når tas bort").
    Tillstånd och `id` bygger på index och `useId()`, så att `item.id`
    aldrig hamnar i ett `id`-attribut och inte behöver valideras.
  - **Toast byggs i 1.11:** användaren beslutade 2026-11-23 att Toast
    byggs nu, fast den saknar anropare i Fas 1 (D10). Frågan är besvarad.
  - **Toast:** kontext och krok i `toastContext.ts` av samma skäl som
    `buttonClassName.ts` (D78). Båda levande behållarna finns från första
    renderingen. `error` stängs inte av sig själv som standard, eftersom
    APG:s mönster Alert avråder från att larm försvinner av sig själva
    (WCAG 2.2.3); `info` och `success` stängs efter 5000 ms. Timern pausas
    vid pekare och fokus och startar om med hela tiden. Escape-hanteraren
    och fokushändelserna sitter på stängknappen, det enda fokuserbara
    elementet, eftersom `jsx-a11y` i `strict` förbjuder dem på en `<div>`.
    När användaren stänger flyttas fokus till regionen (`tabIndex={-1}`),
    så att det inte hamnar på `<body>`. `durationMs` som inte är ett
    heltal ≥ 0 kastar, så att ett negativt värde inte stänger direkt i
    tysthet. Ingen in- och ut-animation: den skulle kräva nya
    `--animate-*`-tokens i 4.6 och fördröjd avmontering, och ingen
    anropare i Fas 1 visar en toast. Ingen `ref` och ingen `className`.
  - **Ikonerna** får en fil och en testfil var
    (`ChevronDownIcon.tsx`, `CloseIcon.tsx`), så att varje fil har exakt
    en skapande uppgift. Senare ikoner (1.12, 1.13) följer samma form.
  - **Fynd 1, Tailwind läste testfilerna:** `index.css` får
    `@source not '../**/*.test.ts';`, `@source not '../**/*.test.tsx';` och
    `@source not '../../tests';` (6.8, "Tailwinds källor"). Beviset får
    `css-testklasser-fore` (mönstret hittar den fristående regeln på
    cb73c11), `css-testklasser` (EXIT=1 efter ändringen) och `css-motion`
    igen. `css-outline` visar att `outline-current`, som inte är en token,
    finns i den byggda CSS:en. Bortvalt: att flytta testfilerna ut ur
    `src/`, eftersom avsnitt 1 lägger komponenttesterna bredvid
    komponenten och K10 typkontrollerar dem där (D80).
  - **Fynd 2, klasser i JSX prövades inte:** regel 3 i 5.1 räknar från
    1.11 också `className="…"` och strängliteraler i `cn(…)` som poster,
    med en fast ordning för vilken klass mutationen tar bort. Varje
    element vars klasser specen skriver ordagrant får ett test som
    jämför klasslistan med en literal. `EmptyState.test.tsx` kompletteras
    i 1.11 med ett sådant test, och W71–W73 är granskarens tre mutanter.
    `EmptyState.tsx` ändras inte.
  - **Listan W1–W73 (W74 och W75 tillkom i D88) och undantagen står i förväg** i "Mutationerna i 1.11"
    och "Undantag i 1.11". `||` med booleska led ger `dubblett` av mutanten
    som låser högra ledet, eftersom `??` då alltid ger vänstra ledet.
  - **K29:** `N=5`. Diffbasen är cb73c11.
  - Felmeddelandet för `useToast` fick en punkt på slutet, som de andra
    felen i avsnitt 6 (`'useToast måste användas inom ToastProvider.'`).
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-23 (P5, 1.10, nästa
    uppgift) "Tailwind läser testfilerna" och "klasserna i EmptyState
    prövas inte alls"; "Byggaren fattar inga egna beslut"; "En gren som
    ingen indata når tas bort"; "Ett villkor som pekar ut ett värde testas
    med grannvärdet", tillämpat på `durationMs` 0 och 1 och på Escape;
    2026-11-23 "högra ledet i `idProp || generatedId` prövas inte",
    tillämpat på `useId()` i Accordion med testet `två listor får olika id`.)
- D86: Falska timers i `Toast.test.tsx` kräver en stubbad global `jest`
  (6.7, "Gemensamt för 1.11"). Byggaren lämnade tillbaka 1.11 2026-11-23:
  med D85:s form gav vitest `10 failed | 265 passed`, med timeout på varje
  `user.*` i `Toast.test.tsx`. Orsak: Testing Librarys `asyncWrapper`
  (`@testing-library/react/dist/pure.js`) väntar på `setTimeout(resolve, 0)`
  och flyttar bara fram klockan när `jestFakeTimersAreEnabled()` är sann,
  vilket kräver en global `jest`.
  - **Beslut:** `vi.stubGlobal('jest', { advanceTimersByTime: vi.advanceTimersByTime })`
    efter `vi.useFakeTimers()` i `beforeEach`, och `vi.unstubAllGlobals()`
    före `vi.useRealTimers()` i `afterEach`. Byggarens prov (e) gav 34
    passed för hela `Toast.test.tsx`. Stubben gäller bara den filen och
    återställs efter varje test, så den läcker inte till andra testfiler.
  - **Bortvalt:** `vi.useFakeTimers({ shouldAdvanceTime: true })` (prov f).
    Klockan går då också i verklig tid, så gränstesterna 4999/5000 ms och
    0/1 ms kan bli röda på oförändrad kod (LARDOMAR "Ett test som kan bli
    rött på oförändrad kod är ett fel"). Bortvalt: `delay: null`, `toFake`
    och en egen `advanceTimers`-funktion, som alla gav timeout i byggarens
    prov (b–d).
  - **Mutationslistan påverkas inte:** testnamnen, fallsträngarna och
    vad varje test kräver är oförändrade, och W1–W73 och "Undantag i 1.11"
    gäller som de står. Bara uppsättningen av klockan ändras.
  - (påverkat av lärdom: ja, LARDOMAR.md "Ett test som kan bli rött på
    oförändrad kod är ett fel" och "Testhjälpare som ändrar globalt
    tillstånd … ska återställa korrekt", tillämpat på `vi.stubGlobal`.)
- D87: 1.5b (router, `SiteHeader`, `LandingPage`, `/demo` och 404) specas
  fullt i förväg i 5.7, som 1.10 och 1.11 (D84, D85).
  - **Routerna** (`/demo` togs bort i D93) `/`, `/demo` och `*`; `/demo` och `*` laddas med
    `React.lazy` under en gemensam `Suspense` i en layoutroute. Routern
    skapas i `useState`, så att testerna kan välja sökväg med
    `history.pushState`. Bortvalt: route-egenskapen `lazy` i React Router,
    eftersom `React.lazy` inte beror på routerns API-version.
  - **Sidtiteln** sätts med `useDocumentTitle` (en effekt), inte med
    `<title>` i JSX, eftersom `index.html` redan har en `<title>` och
    `document.title` läser den första. `lang="sv"` står i `index.html`
    sedan 1.5 och ändras inte.
  - **`SiteHeader`**: hoppa-länk till `#innehall` först, sedan logotypen som
    `Link` till `/` med `aria-label="Grannbo, till startsidan"`. Ingen
    `<nav>`, eftersom specen (5.6) bara har logotypen och ett landmärke med
    en länk inte hjälper någon. Användaren bekräftade 2026-11-23 att
    sidhuvudet bara har logotypen, ingen navigering. (Ersatt 2026-11-24 av
    A17 och D93: `Logga in` står till höger om logotypen; fortfarande
    ingen navigering.) Tonerna är tabeller, inte villkor.
    Fokusringen följer botten (N3, N5).
  - **`/` använder `tone="onLight"` i 1.5b.** Med `onDark` skulle den vita
    logotypen ligga på `neutral-50` innan heron finns, alltså utan
    kontrast. 1.12 byter till `onDark` när heron kommer.
  - **`MessagePage`** är det delade skalet för `/demo` och 404, så att
    `SiteHeader`, `<main id="innehall">`, `EmptyState` och länken inte
    skrivs i tre filer (LARDOMAR "Skriv ingen tredje kopia"). `SiteFooter`
    läggs till där i 1.19.
  - **`LandingPage`** är i 1.5b bara header och `<h1>Grannbo</h1>`. Inga
    platshållare för sektionerna och ingen `LazySection`, eftersom
    `SectionId` och `LazySection` skapas i 1.12 och 1.13.
  - **Ingen fokusflytt vid navigering** mellan sidorna i Fas 1. Det finns
    två länkar som byter sida (logotypen och "Till startsidan"), och
    hoppa-länken finns på varje sida. Tas upp igen när appen får fler
    sidor (Fas 3).
  - **Regel 5** omfattar hoppa-länkens `href="#…"` och målets `id`.
  - **Mutationslistan R1–R29** står i förväg, utan undantag. K29: `N=7`,
    diffbas 1e1c414, 1.11:s sista kodcommit, enligt regeln att diffbasen
    är föregående uppgifts sista commit (koordinatorns beslut 2026-11-24;
    tidigare stod 7d242c3, som var 1.11:s kodcommit före rättningen i D88),
    loggar i `.scratch/1.5b/`.
  - **Selektorjämförelsen** för Tailwinds källor (LARDOMAR 2026-11-23, P5,
    1.11, nästa uppgift) ingår inte i 1.5b, eftersom 1.5b inte ändrar
    `@source`. Regeln gäller nästa uppgift som ändrar källorna.
  - (påverkat av lärdom: ja, LARDOMAR.md "Byggaren fattar inga egna beslut",
    "Skriv ingen tredje kopia av ett mönster", "Varje ny modul/klass får en
    egen testfil" och 2026-11-20 "krav som inte kan uppfyllas som de står",
    tillämpat på `tone="onDark"` utan hero.)
- D88: Övre gräns för `durationMs` i Toast (6.7). Granskningen av 1.11
  (omgång 1, 7d242c3) hittade en blockerande bugg enligt D83:
  `show({ durationMs: 3_000_000_000 })` klarade kontrollen men stängde
  notisen direkt, eftersom `setTimeout` kör en fördröjning över 2147483647
  ms direkt (LARDOMAR 2026-11-23, P5, 1.11).
  - **Beslut:** `if (durationMs > 2147483647)` kastar
    `'Toast: durationMs får vara högst 2147483647.'`, efter kontrollen av
    heltal ≥ 0. Eget meddelande, så att anroparen ser vilken gräns som
    bröts. Bortvalt: att tyst klampa värdet till gränsen eller tolka det
    som 0, eftersom det döljer ett fel hos anroparen.
  - **Test:** `durationMs 2147483648 kastar` och
    `durationMs 2147483647 stänger inte direkt`. Det senare körs med
    riktiga timers (50 ms), som LARDOMAR-posten kräver, eftersom falska
    timers inte visar hur `setTimeout` beter sig vid överskridande.
  - **Mutationer:** W74 (villkoret låses till `false`) och W75 (`>` ->
    `>=`, gränsen). m = 75. Undantagen i 1.11 är oförändrade.
  - **Bevis:** 1.11 kördes om helt som omgång 2 (kodcommit 1e1c414,
    `<H>` 718728c, 2026-11-23), med `KÖRDA: 75 AV 75` och `ÖVERLEVDE: 0`.
    Omgång 1 är märkt ersatt i avsnitt 12, "UI-paketet 1.11".
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-23 (P5, 1.11) om
    `durationMs` över 2147483647, och "Varje gräns testas på båda sidor".)
- D89: Villkor 3 i K29-kontrollen (5.1, "Antalet mätta filer") skiljer en
  `--coverage.include` som inte matchar från kod utan grenar. 1.5b
  (kodcommit 09585fd, 2026-11-24) gav `7 files fully covered.`,
  Statements 24/24, Functions 13/13, Lines 23/23 och
  `Branches     : 100% ( 0/0 )`, och den gamla kontrollen
  (`! grep -qE 'Unknown%|0/0'`) gav `K29-FILER EXIT=1`
  (`.scratch/1.5b/k29-20261124T101733.log`).
  - **Beslut:** `Statements` och `Lines` ska båda ha `100%` och en nämnare
    större än 0, och `Unknown%` får inte finnas någonstans i utdatan.
    `0/0` godtas på `Branches` och `Functions`. Kontrollen ligger som
    funktionen `k29_filer` i `.scratch/k29-filer.sh`, och körskripten
    anropar den (5.1). I `.scratch/1.5b/run-logs.sh` ersätts raden som
    börjar med `grep -qx 'No files with missing coverage` med
    `. "$R/.scratch/k29-filer.sh"; k29_filer "$LOG" "$N"; echo "K29-FILER EXIT=$?" >> "$LOG"`.
    Ingen annan rad i skriptet ändras.
  - **Varför det räcker:** en fil som inte matchar ger
    `Statements   : Unknown% ( 0/0 )` (`k29-neg-20261123T113937.log`) och
    fälls av två led. En enda felstavad fil bland flera fälls av
    `<N> files fully covered.`, som förut. Utan `$` sist i mönstren, så att
    blanktecken efter `)` inte avgör.
  - **Bevis:** kontrollen skrevs okörd. Provet `k29-kontroll-prov`
    (5.1) körde den på de tre gamla loggarna med väntat utfall 0, 0 och 1,
    och sedan kördes hela beviset för 1.5b om, båda lägena i `run-logs.sh`,
    så att alla loggar har samma `HEAD`. Utfall 2026-11-24 mot `<H>`
    b281b7a: `k29-kontroll-prov-20261124T110346.log` gav 0, 0 och 1, lika
    med det väntade, och `EXIT=0`, och `k29-20261124T110508.log` gav
    `K29-FILER EXIT=0` (avsnitt 12, K29 och "UI-paketet 1.5b").
  - **Bortvalt:** att bara stryka `|0/0` ur det gamla mönstret. Då hänger
    kontrollen på att Vitest skriver just `Unknown%` för en tom mätning;
    kravet på nämnare större än 0 för `Statements` och `Lines` säger
    direkt att något mättes. Bortvalt: att lägga ett villkor i koden för
    att få en gren (kod för mätningens skull).
  - **Avvikelse från en lärdom:** LARDOMAR 2026-11-22 ("K29 ger EXIT=0
    även när ingen fil mättes") säger att `0/0` i utdatan betyder ej klart.
    Syftet, att en körning utan mätta filer inte godkänns, gäller fortfarande:
    `Statements` och `Lines` med nämnare 0 fäller kontrollen. `0/0` på
    `Branches` betyder att koden saknar grenar.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-22 "K29 ger EXIT=0 även
    när ingen fil mättes", och "Ett kommando får skrivas in … först när det
    har körts", därav provet före godkännandet.)
- D90: 1.12 (hero med användarens video) specas fullt i förväg i 7.1, 8 och
  5.1, som 1.10, 1.11 och 1.5b (D84, D85, D87).
  - **Struktur:** `Hero.tsx` ordagrant i 7.1. Mediet och gradienten ligger
    i en `isolate`-sektion med `-z-10`, texten längst ner, och
    `bg-primary-900` under mediet tills postern laddat. Klasserna står som
    namngivna konstanter, och regel 3 pekar ut `from-overlay` och
    `text-white`, som bär T18 och N5. Användaren bekräftade 2026-11-24 att
    texten i heron ligger nere till vänster, standardvalet.
  - **Media-val:** `window.matchMedia('(prefers-reduced-motion: reduce)')`
    i initialt state och med lyssnare på `change`, och
    `navigator.connection` (`saveData`, `effectiveType` `slow-2g`, `2g`,
    `3g`) vid varje rendering. Läge `poster` renderar bara `<img>`, utan
    `<video>` och pausknapp. Testerna stubbar `matchMedia` och
    `navigator.connection` med `src/test/stubMatchMedia.ts`, som har en
    egen testfil och återställs i `afterEach` (LARDOMAR "Testhjälpare som
    ändrar globalt tillstånd"). Fyra testfiler behöver stubben, så den är
    en gemensam hjälpare (LARDOMAR "Skriv ingen tredje kopia"). Bortvalt:
    en global stubb i `setup.ts`, eftersom den skulle dölja att `Hero`
    kräver `matchMedia`.
  - **Pausknappen** följer videons händelser `play` och `pause` och börjar
    på `Spela upp bakgrundsvideon`, så att den stämmer också när
    webbläsaren blockerar automatisk uppspelning.
  - **Inget lazy-load:** direktimport, inget `loading`, `fetchPriority="high"`
    och preload av postern i `index.html`. Testet `inget element i heron
    har loading` låser det.
  - **`tone="onDark"`** på `/` från 1.12, som 5.6 och D87 förutsåg.
  - **Ankarmålet** `#sa-fungerar-det` skapas i 1.13. I 1.12 pekar länken
    på ett mål som inte finns än, vilket godtas eftersom inget publiceras
    mellan 1.12 och 1.13. 1.13 får testet att målet finns.
  - **`content.ts`** får bara `HERO` i 1.12. `SectionId` och `SECTION_IDS`
    flyttas till 1.13, där `LazySection` använder dem (bygg inte för
    framtiden).
  - **`make-hero.mjs`** får `-map_metadata -1` för video och poster, så
    att ingen metadata från källfilen följer med in i repot. `k31` körs
    före commit och är undantagen från kravet på samma `HEAD`; `media-sha`
    visar att de incheckade filerna är de som skapades. Negativa prov:
    `k31-utan-kalla` och `k31-fel-fil`.
  - **Användarnamnet** söks med `$USERNAME` oexpanderat i de incheckade
    katalogerna, och enda tillåtna träff är `docs/decisions.md` (F4).
    Arkitekten sökte 2026-11-24 i alla filer som inte är ignorerade (Grep,
    skiftlägesokänsligt, `.gitignore` respekterad), och enda träffen var
    `docs/decisions.md`.
  - **Loopen** godkänns av användaren efter K24. Svaret sparas ordagrant i
    `.scratch/1.12/loop-besked-<tidsstämpel>.txt` och förs in i avsnitt 12.
  - **Mutationer:** H1–H65 (H66 och H67 tillkom i D91), åtta undantag, diffbas 09585fd. Får 1.5b en ny
    kodcommit efter omgranskningen blir den diffbasen i stället, och
    arkitekten skriver om basen före 1.12.
  - **K29:** `N=7`, med `stubMatchMedia.ts`, eftersom regeln bara undantar
    `setup.ts` under `src/test/`.
  - (påverkat av lärdom: ja, LARDOMAR.md "Byggaren fattar inga egna
    beslut", "Testhjälpare som ändrar globalt tillstånd … prövas med ett
    eget test", "Skriv ingen tredje kopia", "En gren som ingen indata når
    tas bort" (ingen kontroll av `matchMedia`), "Ett test som startar en
    process … körs en gång medvetet trasigt" (`k31-utan-kalla`,
    `k31-fel-fil`) och 2026-11-20 "användarnamn i dokument som ska checkas
    in".)
- D91: Rättningar av specen för 1.12, efter att byggaren lämnade tillbaka
  uppgiften före commit 2026-11-24.
  - **Preload-raden:** testet `index.html förladdar postern` jämför efter
    `.replace(/\s+/g, ' ')` på filens innehåll, eftersom K26 bryter raden.
    Bortvalt: `<!-- prettier-ignore -->` och att lägga `index.html` i
    `.prettierignore`, eftersom båda är undantag i formateringen för en
    enda rad.
  - **Regel 3 gäller bara strängar som används som klasser:** en konstant
    eller tabell vars namn står i `className={…}` eller i `cn(…)` i samma
    fil (5.1). Sökvägar, mediefrågor och texter ger ingen träff. Det
    fungerar också i 1.13–1.19, där `content.ts` får många textkonstanter
    som aldrig står i `className`. Bortvalt: att lägga in poster eller
    undantag för varje textkonstant, eftersom listan då växer för varje
    text utan att något nytt prövas.
  - **Leden i `??`:** regel 1 ger en träff per led i `??`, som regeln
    redan säger. De får poster i stället för undantag, eftersom båda
    mutanterna ändrar beteendet: H66 (vänster led låst till `undefined`)
    och H67 (höger led `'2g'`). m = 67.
  - **WebM:** `-pix_fmt yuv420p` läggs till i webm-argumenten (avsnitt 8).
  - **Godkänt från byggaren:** ffmpeg får källan som sökväg relativt
    `web/`, och filerna skapas i ordningen webm, mp4 och postern. Båda
    står nu i avsnitt 8.
  - **Bevis:** K31 och hela beviset i "Bara i 1.12" och "Beviset för
    UI-paketen" kördes efter D91, 2026-11-24 (kodcommit 3ebdf6f), med
    `KÖRDA: 67 AV 67` och WebM i `yuv420p` (avsnitt 12, "Hero 1.12").
  - (påverkat av lärdom: ja, LARDOMAR.md "Byggaren fattar inga egna
    beslut", "Skriv ingen tredje kopia" (ingen lista med undantag per
    text) och 2026-11-23 "högra ledet i `idProp || generatedId` prövas
    inte", tillämpat på leden i `??`.)
- D92: 1.13 (Så fungerar det, lazy-laddad) specas fullt i förväg i 6.9,
  7.2 och 5.1, som 1.12 i D90, och tar granskningens fynd från 1.5b märkta
  `nästa uppgift` och användarens önskan om autoplay.
  - **`LazySection`** ordagrant i 6.9. Skeleton med `minHeightClass` och
    `aria-busy="true"` på omslaget tills den lata komponenten renderats
    (`MarkLoaded`). Bortvalt mot den tidigare texten i 6.9:
    `requestIdleCallback` (Safari saknar den, och en reservgren behövs
    ändå; fast 200 ms efter `load` ger samma resultat), och att rulla om
    till ankaret när sektionen laddat (`minHeightClass` håller ankarets
    läge, och höjderna justeras i 1.22). (Ändrat i D99: antagandet att
    webbläsaren själv rullar till omslaget var fel, så `LandingPage`
    rullar en gång vid montering. Att rulla om när sektionen laddat är
    fortfarande bortvalt.)
  - **`content.ts`** får det 1.13 använder: `SectionId`, `Step`,
    `HOW_IT_WORKS_TITLE` och `STEPS`. `SECTION_IDS` läggs till först när
    någon kod använder den (bygg inte för framtiden); 3.1 är omskriven.
  - **Ikonerna:** `LoginIcon` (person), `ChoosePremiseIcon` (dörr) och
    `BookIcon` (kalender med bock), 28 px, ingen BankID-logotyp.
  - **Autoplay i Hero** gjordes först i 1.13 (ändrat i D93: flyttad till
    1.12 andra varvet, liksom testen för fynden från 1.5b, och 1.13:s
    diffbas blev andra varvets kodcommit; ersatt i D95: diffbasen blev
    tredje varvets kodcommit 43115bc). Effekten sätter attributet `muted` och anropar
    `play()` när läget är `video`. Videon visas fortfarande inte vid
    `prefers-reduced-motion: reduce` eller långsam anslutning (7.1, D90);
    det är en fråga till användaren om det ska ändras.
  - **Granskningens fynd från 1.5b:** testen och S48–S52 i "Mutationerna
    i 1.13" (lat laddning av `/demo` och 404, `fallback={null}`,
    `variant="primary"` och ingen `<nav>`). Koden i `App.tsx`,
    `MessagePage.tsx` och `SiteHeader.tsx` ändras inte.
  - **`k29_filer`:** `"$2 files? fully covered\."` med `-E`, och provet med
    N = 1 i "Provet i 1.13" (talen 0, 1 och 2 enligt lärdomen).
  - **Undantagstabellen läses** från raden `Undantag i <U>` till nästa rad
    som börjar med `**` eller `#`. Saknas raden avbryts skriptet med
    exitkod 2 (5.1). Båda mallarna läste fel (1.5b slutade vid första
    textraden, 1.11 läste nästa tabell).
  - **Dubbelklick på länkar som byter sida** (LARDOMAR 2026-11-24, P5,
    1.5b): avfärdas i Fas 1. Ett dubbelklick på `Till startsidan` eller
    logotypen ger två historikposter, som React Routers `Link` gör som
    standard. Användaren förlorar inget mer än ett extra tryck på Bakåt,
    och `replace` för mål man redan är på väg till kräver egen
    navigationslogik i två komponenter. Ingen länk som byter sida läggs
    till i 1.13. Tas upp igen om appen får formulär eller fler sidor.
  - **K29:** `N=8`, diffbas 3ebdf6f, loggar i `.scratch/1.13/` (ändrat i
    D93: `N=7` utan `Hero.tsx`, diffbas andra varvets kodcommit, m = 42;
    diffbasen ersatt i D95 av tredje varvets kodcommit 43115bc; m ersatt
    i D99 av 48).
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-24 (P5, 1.5b, nästa
    uppgift) om lata gränser, `fallback`, `variant` och `<nav>`, om
    `k29_filer` och N = 1 och om dubbelklick (avfärdad med skäl ovan);
    "En gren som ingen indata når tas bort" (`requestIdleCallback`);
    "Bygg inte för framtiden" (`SECTION_IDS`).)
- D93: 1.12 andra varvet. Användarens beslut A17 (2026-11-24), den
  blockerande buggen i granskningen av 1.12 och granskningens fynd märkta
  `nästa uppgift`. Ersätter D11.
  - **Inaktiv `Logga in`:** `LoginButton` (7.1) är en `Button` med
    `aria-disabled="true"`, `aria-describedby` till texten
    `Inloggningen öppnar snart.` och ingen `onClick`. Bortvalt: `disabled`,
    eftersom en sådan knapp inte kan få fokus, så tangentbords- och
    skärmläsaranvändare får aldrig veta att den finns eller varför den inte
    fungerar. Bortvalt: en toast vid klick (kräver `ToastProvider` i
    `App.tsx` för en tillfällig knapp). Förklaringen syns under knappen i
    heron och är `sr-only` i sidhuvudet. Samma komponent i båda, så att den
    inte skrivs två gånger; i Fas 3 byts den mot en riktig länk.
  - **Sidhuvudet:** logotypen till vänster och `Logga in` till höger
    (`justify-between`), varianten följer tonen (`secondary` på ljus botten,
    `inverse` på heron). Fortfarande ingen `<nav>` (D87).
  - **`/demo` och `DemoPlaceholderPage`** tas bort med sin testfil och sin
    `lazy`-import. `/demo` ger då `NotFoundPage` via `*`. `MessagePage`
    blir kvar som skalet för 404; 1.19 lägger `SiteFooter` där.
  - **Senare uppgifter:** 1.17 (prisplanen) får ingen knapp och ingen
    länk; 1.18 (`logga-in` i Vanliga frågor) säger att inloggningen med
    BankID öppnar senare och att den som vill prova utan BankID då kan
    logga in som boende eller styrelse, som ren text utan länk (7.7);
    1.19 lägger
    footern på `/`, 404 och `/integritet`, inte `/demo`; 1.22 mäter 404 i
    stället för `/demo`; 7.9 har bara integritetspolicyn och 404. Specens
    demo-inloggning i Fas 3 (`PROMPT-grannbo.md` 4.2) ändras inte av A17:
    F10 besvarades 2026-11-24 med (a), "Behåll demoknapparna", så A17
    gäller bara landningssidan. Specfilen ändras inte av arkitekten (F8).
    (Ändrat 2026-11-24 efter F10. Tidigare: 1.18 nämnde inga
    demoknappar förrän F10 var besvarad.)
  - **Pausknappen (blockerande):** `<video>`, `paused` och pausknappen
    ligger i `HeroVideo`, som avmonteras med videon, så att tillståndet
    alltid börjar om. Prövas med `pausknappen visar Spela upp när videon
    monteras på nytt` och H73, som flyttar tillbaka tillståndet till
    `Hero`. Bortvalt: att nollställa `paused` i en effekt när `mode`
    byter (ett `setState` i en effekt, som `react-hooks` 7 varnar för).
  - **Autoplay** flyttas hit från 1.13 (D92): effekten i `HeroVideo`
    sätter attributet `muted` och anropar `play()` vid montering. Den
    behöver inget villkor, eftersom `HeroVideo` bara monteras i läge
    `video`. Granskaren visade att Chrome klarar sig utan, men användaren
    vill att videon alltid rullar, och andra webbläsare kan kräva
    attributet.
  - **`matchMedia` i första tillståndet:** testet `useHeroMediaMode ger
    aldrig video när reduce gäller från start` och H68.
  - **Förladdningen** av postern i `index.html` blir kvar på alla routes,
    en godtagen kostnad: 181 439 byte och en varning i konsolen på 404 och
    `/integritet`, som besöks sällan, mot att startsidans LCP-bild hittas
    innan JavaScript har laddats. Bortvalt: ett skript i `index.html` som
    bara förladdar på `/` (en ny kodväg utanför React som inget test
    kör).
  - **Fynden från 1.5b** (lat 404, `fallback={null}`, `variant` på `Till
    startsidan`, ingen `<nav>`) prövas här (H90–H93), eftersom `App.tsx`
    och `SiteHeader.tsx` ändras här.
  - **Paketering:** allt i 1.12 andra varvet, inte ett eget paket före
    1.13. 1.12 är inte godkänd och måste ändå byggas om för buggen, och
    A17 ändrar samma fil (`Hero.tsx`, knappraden) och samma tester. Två
    paket hade gett två fulla bevis och två mutationslistor över samma
    fil, med en diffbas mellan dem. Mediefilerna ändras inte, så K31 och
    K21 körs inte om; `media-sha` visar att filerna är desamma.
  - **Mutationer:** H1–H93 utan H17 och H18, m = 91, diffbas 09585fd,
    `N=10`. Detektorn numrerar lika träffar (LARDOMAR 2026-11-24, P5,
    1.12). 1.13 får m = 42, `N=7` och andra varvets kodcommit som diffbas
    (diffbasen ersatt i D95 av tredje varvets kodcommit 43115bc; m ersatt
    i D99 av 48).
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-24 (P5, 1.12) om
    pausknappen, `matchMedia` i första tillståndet, förladdningen och
    detektorns numrering; 2026-11-24 (P5, 1.5b) om lata gränser, `fallback`,
    `variant` och `<nav>`; 2026-11-20 "ersatta beslut ligger kvar",
    tillämpat på D11, D87, 7.6, 7.7 och 7.9.)
- D94: Utfallen för 1.12 andra varvet (`<k>` 0595c9e, `<H>` 90c409d) förs
  in i avsnitt 12 som gällande, och första varvet märks som ersatt
  (pausknappen och A17). Användarens godkännande av loopen gäller
  fortfarande, eftersom mediefilerna är desamma (`media-sha`).
  - **Användarnamnet i Vitests `RUN`-rad** godtas i `k11`- och
    `k29`-loggar under `.scratch/` (5.1, "Bara i 1.12"). Skäl:
    granskarens bedömning att det inte bryter mot D67 eller D81, eftersom
    kontrollen gäller spårade filer, mediefilerna och ffmpeg-utdata, och
    `.scratch/` är ignorerad. Bortvalt: att köra Vitest med en annan rot
    eller filtrera loggarna, vilket hade gjort loggen till något annat än
    kommandots utdata.
  - **Urvalstexten för 1.12 i 5.1** rättades: den sade att `App.tsx` inte
    ändras, fast `App.tsx` ingår i `N=10` (där `/demo` togs bort).
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-20 "ersatta beslut ligger
    kvar", tillämpat på första varvets rader i avsnitt 12 och urvalstexten
    i 5.1.)
  - (Ändrat av D95 samma dag: andra varvet underkändes vid omgranskningen
    och är ersatt; tredje varvet gäller.)
- D95: 1.12 tredje varvet. Omgranskningen av andra varvet underkände 1.12
  på WCAG 1.4.10: sidhuvudet flödade över vid 320 px (`scrollWidth` 327 på
  `/` och `/finns-inte`), eftersom specen lade `Logga in` bredvid en 241 px
  bred logotyp utan regel för smala skärmar. Felet låg i specen.
  - **Rättningen (5.7, 7.1):** `max-sm:h-8` på logotypen (`LOGO_SIZE`,
    cirka 161 px bred under `sm`), `gap-4` i `HEADER_BASE`, `shrink-0` på
    logotypens länk och `LoginButton`:s omslag, och `whitespace-nowrap` på
    knappen. Det ger cirka 30 px marginal vid 320 px. Bortvalt: att bara
    använda märket (`variant="mark"`) under `sm`, eftersom ordmärket är
    produktens namn och får plats i mindre storlek; att ändra `Logo`:s
    standardklass i 4.5, eftersom det rör 1.8:s mätningar och tester;
    att dölja `Logga in` i sidhuvudet på smala skärmar, eftersom den
    då bara finns i heron på `/` och inte alls på 404.
  - **`max-sm:h-8` i stället för `h-8 sm:h-12`:** `Logo` sätter redan
    `h-12`, och `cn` slår inte ihop motstridiga klasser. Två klasser utan
    variant för samma egenskap avgörs av ordningen i den byggda CSS:en.
    En klass med variant står alltid efter, så `max-sm:h-8` vinner.
  - **Beviset:** `bredd-320` mäter i Chrome (Playwright, `channel:
    'chrome'`) `scrollWidth <= 320`, högerkanten för varje synligt
    element i `<header>` och att varje `Logga in` står på en rad, på `/`
    och `/finns-inte`. `bredd-320-fore` kör samma skript mot bygget av
    0595c9e och ska fälla det, så att kontrollen är prövad mot felet den
    ska hitta. Ingen vitest-mutation kan pröva layout; H94 prövar att
    `LOGO_SIZE` finns, och 9.1 får projektet `w320`, så att 320 px mäts
    på varje sida från 1.22.
  - **Tabbordningen (fyndet märkt `nästa uppgift`):** godtagen. Ordningen
    före och efter står i 7.1, och testet `Tab går i specens ordning
    genom sidhuvudet och heron` med mutationen H95 kräver den.
  - **Mutationer:** H1–H95 utan H17 och H18, m = 93, diffbas 09585fd,
    `N=10` (urvalet ändras inte). 1.13 får tredje varvets kodcommit som
    diffbas. (Ändrat i D96: H96 tillkommer, m = 94.)
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-24 (P5, 1.12 andra
    varvet) om 320 px och om tabbordningen när ett element flyttas;
    2026-11-20 "ersatta beslut ligger kvar", tillämpat på andra varvets
    rader i avsnitt 12 och D94.)
- D96: Rättelser till D95 efter byggarens avstämning av 1.12 tredje varvet
  (kodcommit bcbe533).
  - **H96:** `LOGO_LINK_BASE` fick `shrink-0` i D95 och ligger därför i
    diffen mot 09585fd. Regel 3 ger en träff, och avstämningen gav
    `REGEL UTAN ID: 1`. D95 hänvisade till R8, men R8 hör till listan för
    1.5b och körs inte i 1.12. H96 (`inline-block ` tas bort, fallet
    `tone onLight ger sina klasser`, samma mutation som R8) läggs till,
    m = 94. Ingen kodändring.
  - **Starten av preview i `bredd-320.mjs`:** `node
    node_modules/vite/bin/vite.js preview` i stället för `npx vite
    preview`, och gränsen höjs från 30 till 60 s. `npx` gav 4–13 s start
    och en gång `INFRA` efter 30 s; att anropa Vites bin direkt tar bort
    `npx`:s uppslag (svar efter 4 s), och 60 s ger marginal utan att dölja
    ett riktigt fel. Byggarens tillägg skrivs in: `INFRA` och EXIT=2 om
    porten redan svarar före start, och `spawnSync('taskkill', …, '/T',
    '/F')` så att servern alltid stängs. Bortvalt: bara längre gräns med
    `npx`, eftersom variationen kommer från `npx` och inte från Vite.
  - Det nya skriptet är en ändring i ett mätskript under `.scratch/`, inte
    i koden, men loggarna `bredd-320` och `bredd-320-fore` ska komma från
    den versionen av skriptet.
  - (påverkat av lärdom: nej; följer D82, där varje regelträff ska ha en
    post i uppgiftens egen lista.)
- D97: Två stopp i mutationerna för 1.12 tredje varvet (kodcommit bcbe533;
  K11, K29, `bredd-320` och `bredd-320-fore` var gröna).
  - **H95:s fall:** H95 muterar `Hero.tsx`, men fallet låg i
    `LandingPage.test.tsx`, och regeln om egen testfil kräver
    `Hero.test.tsx`. Nytt test `Logga in kommer före Se hur det fungerar`
    i `Hero.test.tsx` (dokumentordning med `compareDocumentPosition`, i
    läge `video` och `poster`), och H95 får det som fall. Bortvalt: ett
    undantag från regeln om egen testfil, eftersom ordningen i heron är
    `Hero`:s eget ansvar och kan prövas där.
  - **Tidsgränser:** tio poster nådde 120 s på grund av belastning
    (cirka 70 minuter mot 26 i andra varvet). Gränsen per post höjs till
    240 s och den yttre till 28 800 s, så att m ≤ 119 står kvar (5.1,
    "Tidsgränser"). En logg med EXIT=124 är ogiltig och körs om i sin
    helhet. Bortvalt: att bara köra om posterna med 124, eftersom beviset
    är en enda logg med samma `HEAD` och `KÖRDA: <m> AV <m>`, och en
    sammanfogad logg går inte att granska som en körning. Bortvalt: att
    behålla 120 s och bara köra om, eftersom samma belastning kan ge samma
    utfall. 240 s är dubbelt så mycket som det som har räckt sedan 1.9,
    och en post som behöver mer tyder på ett fel och lämnas tillbaka.
  - (Ändrar D95: H95:s fall var `Tab går i specens ordning`.)
  - (påverkat av lärdom: nej.)
- D98: Byggarens två ändringar i `.scratch/1.13/mutate.mjs` jämfört med
  1.12:s skript förs in i 5.1 ("Mutationerna i 1.13") som regler för
  skriptet framåt, eftersom varje uppgift kopierar förra uppgiftens
  skript och felen annars följer med.
  - **`UNDANTAG_NAMN` definieras.** Den var odefinierad i 1.12:s skript.
    1.12:s bevis gäller ändå, eftersom skriptet hade avbrutits med ett
    fel om vägen hade nåtts, och loggen slutar med `EXIT=0`.
  - **En post utan nummer gäller `#1`** av lika träffar, och `PROBE=1`
    ska ge `REGEL UTAN ID: 1`. Det gör regeln från D93 (numrerade träffar)
    entydig för poster som skrevs före numreringen. Bortvalt: att kräva
    nummer på alla poster, eftersom det skulle skriva om listorna för
    1.12 och 1.13 utan att ändra någon mutation.
  - Historikraderna i D92 och D93 om 1.13:s diffbas (andra varvets
    kodcommit) är märkta som ersatta av D95, där diffbasen blev 43115bc.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-20 "ersatta beslut
    ligger kvar", tillämpat på D92 och D93.)
  - (Ändrat i D99: självtestet `PROBE=1` får loggen `detektor-prov` i 5.1,
    "Bara i 1.13".)
- D99: 1.13 andra varvet. Granskningen av 861ea17 underkände 1.13: en ny
  flik med `/#sa-fungerar-det` öppnade sidan högst upp (`scrollY` 0,
  omslaget vid `top` 800, sidan kunde rullas 428 px). Webbläsaren försöker
  rulla till fragmentet innan React har skapat omslaget, och D92 antog
  utan prov att den rullar dit ändå. Felet låg i specen.
  - **Var:** i `LandingPage`, en `useEffect` med `[]` (koden ordagrant i
    7.2):
    `document.getElementById(window.location.hash.slice(1))?.scrollIntoView();`.
    Effekten körs efter första renderingen, när omslagen från
    `LazySection` finns i DOM:en. Den gäller varje `id` på sidan, så
    footerns ankare (1.19) och sektionerna 1.14–1.18 behöver ingen egen
    kod.
  - **Reducerad rörelse:** `scrollIntoView()` utan argument ger
    `behavior: 'auto'`, och sidan har ingen `scroll-behavior: smooth`, så
    det blir ett hopp, med eller utan `reduce`. Ingen gren. Testet kräver
    att anropet saknar argument (S57), och `ankare` mäter fallet `reduce`
    i Chrome.
  - **Okänt `id`:** `getElementById` ger `null`, och `?.` hoppar över
    anropet: ingen rullning och inget fel (S55). Tom hash ger
    `getElementById('')`, alltså `null`. Hashen avkodas inte, eftersom
    `decodeURIComponent` kastar på felaktig kodning och alla `id` på
    sidan är ASCII.
  - **Ingen dubbel rullning:** `Se hur det fungerar` är en vanlig
    `<a href="#sa-fungerar-det">`. Klicket är en fragmentnavigering i
    samma dokument, webbläsaren rullar själv, och `LandingPage` monteras
    inte om, så effekten med `[]` körs inte igen (S56, och fallet
    `klick` i `ankare` med 0 anrop). Utan hash anropas inget (S58), så
    vanlig navigering till `/` och 404 påverkas inte.
  - **Footern (1.19):** ankarlänkarna är vanliga `<a href="/#<id>">`
    (7.8), eftersom en `Link` på `/` bara byter adress med `pushState`.
  - **Beviset:** fyra test i `LandingPage.test.tsx` med en stubbad
    `scrollIntoView`, S53–S58 (m = 48, diffbas fortfarande 43115bc, inga
    nya undantag), och `ankare` i Chrome med fem fall, prövat mot
    861ea17 med `ankare-fore`, som ska fällas. Dessutom `detektor-prov`
    för `PROBE=1`, som D98 krävde men som saknade logg, och `d-id` med
    `d-id-fore`, skriptet som jämför D-id på planens rad med raden i
    avsnitt 11.
  - **Bortvalt:** logiken i `LazySection` (varje instans skulle jämföra
    sitt `id` med hashen, och andra `id` på sidan, som `innehall`, skulle
    inte omfattas); React Routers `ScrollRestoration` (ändrar rullningen
    vid varje navigering och sparar lägen i `sessionStorage`, mer än
    felet kräver); att rulla igen när sektionen laddat (sektionen laddar
    nedanför omslagets överkant och flyttar det inte; för senare
    sektioner gäller D92:s skäl, höjderna justeras i 1.22); en egen hook
    i `src/lib/` (en ny modul med egen testfil och K29-post för en rad
    som bara `LandingPage` använder).
  - Omladdning och Bakåt till `/#<id>` rullar också till ankaret, även
    om användaren hade rullat någon annanstans. Godtaget: läget blir
    detsamma som när länken öppnas.
  - (Ändrat i D102, 1.14: rullningen sker när inget omslag har
    `aria-busy="true"`, inte vid montering, och avbryts av användaren.)
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-25 (P5, 1.13) "en länk
    till `/#sa-fungerar-det` öppnar sidan högst upp" (rullning vid
    montering, prövad med stubbad `scrollIntoView` och i Chrome med en
    ny flik), "självtestet `PROBE=1` står i D98 men finns inte i
    beviset" (`detektor-prov`) och "D97 saknas på planens rad 1.13"
    (skriptet `d-id`); 2026-11-20 "ersatta beslut ligger kvar",
    tillämpat på D92, D93 och D98.)
- D100: Två tillägg i 5.1 efter 1.13 andra varvet (kodcommit 36dc8cb).
  - **Vänteläge under mutationerna:** `mutationer-20261125T113305.log`
    slutade efter S12 med `S13 EJ KÖRD (1)` och `EXIT=1`, utan
    `KÖRDA`-rad. Enligt byggaren gick datorn i Modern Standby (Kernel-Power
    506/566 kl. 11:37:57, 507 kl. 22:13:45), och `timeout` räknar inte
    tid i vänteläge. 5.1 ("Tidsgränser") kräver därför att datorn hålls
    vaken under `mutationer`, tillfälligt och utan ändrade inställningar,
    som byggaren gjorde med `SetThreadExecutionState`; en avbruten logg är
    ogiltig och körs om i sin helhet, som en logg med 124 (D97).
    Bortvalt: att ändra energisparinställningarna (en ändring i systemet
    som ligger kvar efter körningen, i samma anda som F7, där ingen
    programvara installeras i systemet); att bara godta omkörning utan krav (samma
    sak kan hända igen och kosta en körning på över en timme).
  - **`d-id-jamforelse.mjs` utan `<U>`:** byggarens skript ger en rad
    `ANVÄNDNING: …` och EXIT=2. Det skrivs in i 5.1 som en del av
    gränssnittet, med samma exitkod som `RAD SAKNAS`, eftersom båda
    betyder att jämförelsen inte kunde göras. Bortvalt: att ta bort
    kontrollen, eftersom ett anrop utan `<U>` är ett fel i anropet och
    inte en rad som saknas.
  - `mutationer-20261125T221526.log`, som byggaren stoppade innan någon
    post körts, står som ogiltig i avsnitt 12.
  - Kommandot för vakenhållningen skrivs in i 5.1 först när det har körts
    under en hel mutationskörning med EXIT=0. Byggarens kommando från
    2026-11-25 (PowerShell, `SetThreadExecutionState` med `0x80000001`
    och sedan `0x80000000`) är bara prövat som enskilt anrop (D102).
    (Ändrat i D104: kommandot kördes under hela `mutationer` i 1.14 och
    står nu i 5.1.)
  - (påverkat av lärdom: ja, LARDOMAR.md "Exit ≠ 0 av vilket skäl som
    helst … betyder ej klart, tills orsaken är hittad" och "Skiljer sig
    `docs/ARKITEKTUR.md` från det koden faktiskt gör lämnas paketet
    tillbaka till arkitekten", tillämpat på `ANVÄNDNING`.)
- D101: 1.14 (Lokalerna med lokalbilderna) specas fullt i förväg, som 1.12
  och 1.13 (D90, D92), så att byggaren inte behöver fatta egna beslut.
  - **Underlaget var avgjort:** lokalerna och reglerna står i 7.3 (D28),
    och lokalbilderna är egenproducerade illustrationer (F7, som A16 bara
    ersatte för hero-filerna). Ingen fråga till användaren. Vill
    användaren byta till egna foton gäller ursprung 2 i avsnitt 8 utan
    kodändring.
  - **Filerna ordagrant:** `ResponsiveImage.tsx` (6.9), `content.ts`,
    `Premises.tsx` och ändringen i `LandingPage.tsx` (7.3), de tre
    SVG-källorna och kontraktet för `make-placeholders.mjs` med exakta
    ffmpeg-argument, nivåer, utdata och feltabell (avsnitt 8).
  - **`sizes` på varje `<source>`:** webbläsaren läser `sizes` från den
    valda `<source>`, så utan det hade AVIF och WebP valts som om bilden
    vore lika bred som fönstret.
  - **Måtten 480×320, 800×534 och 1200×800:** 800 × 2/3 är inte ett
    heltal. Jämna mått undviker kodarnas krav på jämn storlek vid
    `yuv420p`, och skillnaden (0,1 %) syns inte med `object-cover`.
  - **Rastrering med Playwright och kodning med ffmpeg-static:** båda
    finns redan (1.8, 1.12). Bortvalt: `sharp` eller annan bildmodul
    (ett nytt beroende för något som befintliga verktyg klarar). Alla
    SVG-källor kontrolleras innan något skrivs, och de tillfälliga
    PNG-filerna får en unik katalog som tas bort i `finally` (LARDOMAR,
    "Validera hela indatan innan något skrivs" och "Temporära resurser").
  - **Regel 3 pekar ut** textfärgerna (`text-primary-900` och
    `text-neutral-600`, som bär kontrastparen T1, T2 och T4) och
    `overflow-hidden` på kortet.
  - **Ankaret `#lokalerna`:** `Så fungerar det` ovanför byter
    `min-h-[40rem]` mot den riktiga sektionen efter rullningen i D99.
    Fallet `ny-flik-lokalerna` i `ankare` prövar i Chrome att målet står
    kvar vid ankaret (LARDOMAR 2026-11-25, P5, 1.13). Ger det `fel` är
    det ett nytt beslut, inte en justering av höjder. (Det gav `TOP -100`;
    beslutet är D102.)
  - **Färgspärren på SVG-källorna** använder samma reguljära uttryck som
    `logo-colors.test.ts`, i `media-files.test.ts`. Det är andra kopian;
    blir det en tredje flyttas uttrycket till `tests/support/` med egen
    test (LARDOMAR, "Skriv ingen tredje kopia").
  - **Det medvetet trasiga provet** `k22-utan-kalla` körs i en kopia, så
    att källträdet inte ändras (LARDOMAR, "Utredningsskript, mutationer
    och instrumentering görs i en kopia").
  - **Mutationer:** P1–P50, m = 50, diffbas 36dc8cb, inga undantag,
    `N=4`. (Ändrat i D102: P51–P66, m = 66. Ändrat i D105: P67–P89,
    m = 89, `N=7`.)
  - Bortvalt: en kontroll av `widths` i `ResponsiveImage` (ingen
    anropare kan nå grenen, LARDOMAR "En gren som ingen indata når tas
    bort"); `fetchpriority` eller `loading="eager"` (bilderna ligger
    nedanför heron).
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-24 (P5, 1.5b) om lat
    laddning och props till delade komponenter (P32, P33, P50), 2026-11-25
    (P5, 1.13) om ankare i en ny flik, "Ett test som startar en process
    … körs en gång medvetet trasigt", "Validera hela indatan innan
    något skrivs", "Temporära resurser får unika namn" och "Skriv ingen
    tredje kopia".)
- D102: Rullningen till ankaret väntar på de lata sektionerna (1.14,
  ersätter rullningen vid montering i D99). Byggaren stoppade 1.14
  (kodcommit 7b2a0a9): `FALL ny-flik-lokalerna … TOP -100 … SCROLLY 1328 MAX 1328 ok`
  (`ankare-20261125T230726.log`) blev `ok` bara genom ledet `SCROLLY` =
  `MAX`. Enligt `utredning-ankare-20261125T230950.log` gav rullningen
  `top=16` medan båda sektionerna var `Skeleton`, och när `Så fungerar
  det` hade laddat flyttades `#lokalerna` till `-100` (1280×800), `-196`
  (1280×400) och `112` (390×700). Felet låg i specen.
  - **Beslutet:** `scrollToHashWhenLoaded` i `LandingPage.tsx` (koden
    ordagrant i 7.3). Med ett mål i DOM:en väntar den med
    `MutationObserver` tills inget element har `aria-busy="true"`, rullar
    då en gång med `scrollIntoView()` och slutar lyssna. `wheel`,
    `touchstart`, `keydown` och `pointerdown` före det avbryter, så att
    sidan aldrig rycker efter att användaren har börjat. Okänt `id`,
    ingen hash, reducerad rörelse och klick fungerar som i D99 (7.3).
  - **Bortvalt:** exakta reservhöjder (beror på bredd, typsnitt och
    innehåll, och varje ändring av en sektion skulle kräva en ny
    mätning); att rulla om efter varje sektion som laddar (flera hopp,
    och ett hopp efter att användaren börjat rulla måste ändå spärras);
    att ladda sektionerna ovanför målet direkt (de monteras redan direkt
    med hash, 6.9 (c), men laddningen av modulen är asynkron, så höjden
    är ändå okänd vid montering); en räknare av sektioner eller en
    callback från `LazySection` (en lista att hålla i takt med varje ny
    sektion i 1.15–1.19). `aria-busy` finns redan på varje omslag och är
    `true` precis så länge höjden är reservytans, och det är därför
    signalen. `LazySection.tsx` ändras inte.
  - **Typsnitten** väntas inte in: `document.fonts` finns inte i jsdom,
    och en gren bara för testmiljön behövs inte om mätningen i Chrome
    håller. `ankare` mäter efter `document.fonts.ready`; ger det `fel`
    av det skälet är det ett nytt beslut.
  - **Kriteriet i `ankare`:** `top` = `scroll-margin-top` ±1 i
    1280×400, 1280×800 och 390×700, utan ledet `SCROLLY` = `MAX`
    (LARDOMAR 2026-11-25, P5, 1.13). Nya fall: `langsam` (`Så fungerar
    det` fördröjd 1500 ms) och `avbruten` (hjulet rullar innan sektionen
    laddat). `ankare-fore` mot 7b2a0a9 ska fällas.
  - **1.14:s mutationer:** diffbasen är fortfarande 36dc8cb. P51–P66
    tillkommer, m = 66, inga undantag. Ändringen rör bara
    `LandingPage.tsx`, som redan ingår i 1.14:s urval och i listan över
    ändrade filer; listan över oförändrade filer i 7.3 (med
    `LazySection.tsx`) står kvar. Testen från D99 i 7.2 ersätts av testen
    i 7.3, och 1.13:s S53–S58 gäller bara 1.13:s bevis.
  - **Avsnitt 8, `spawn`/`spawnSync`:** kontraktet sade `spawn`, men båda
    skripten använder `spawnSync`, som "Platshållarna i 1.14" säger.
    Kontraktet rättas till `spawnSync`.
  - **D100:** byggarens kommando för vakenhållningen skrivs inte in än
    (D100).
  - (Ändrat i D103: testet `rullar först när de lata sektionerna har
    laddat` har en grind för `HowItWorks`, och regel 5 hoppar över
    strängar.)
  - (Ändrat i D105, 1.14 andra varvet: `LazySection.tsx` och `App.tsx`
    ändras för felgränserna och står inte längre i listan över
    oförändrade filer; `scrollToHashWhenLoaded` får tidsgränsen
    `SCROLL_WAIT_MS`; m = 89.)
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-25 (P5, 1.13) om ankare
    i en ny flik, med kravet på `top` nära `scroll-margin-top`; "Ett
    påstående om exakthet eller en gräns … skrivs först när gränsvärdet
    … körts" (±1 mäts, inte antas); "Skiljer sig `docs/ARKITEKTUR.md`
    från det koden faktiskt gör lämnas paketet tillbaka" (`spawnSync`);
    "Ett kommando får skrivas in … först när det har körts" (D100).)
- D103: Två stopp i beviset för 1.14 efter D102 (kodcommit 68df7dc; i
  Chrome gav byggarens förprov av `ankare` 24 `ok` och `TOP 16` i alla
  fall).
  - **Regel 5 och strängar:** `--regel` gav
    `REGEL 5 src/features/landing/LandingPage.tsx: aria-busy="true" -> SAKNAR ID`,
    eftersom mönstret träffade texten i `'[aria-busy="true"]'`. Det är
    ingen ARIA på ett element, så det finns inget att mutera. Beslut:
    regel 5 räknar bara träffar vars första tecken står utanför strängar
    och kommentarer, med samma `maskStrings` som regel 1 (5.1). Bortvalt:
    ett undantag i tabellen, eftersom skälen `likvärdig` och `dubblett`
    gäller mutanter, inte träffar som inte är attribut, och samma
    felträff annars kommer tillbaka i varje fil som använder en
    attributselektor (`querySelector`, testerna i 1.19). `detektor-prov`
    lägger fortfarande till `<i id="lokalerna-rubrik" />` i
    `Premises.tsx`, där `id` står utanför citattecknen, och ska
    fortfarande ge `SAKNAR ID` och `REGEL UTAN ID: 1`.
  - **P53:** mutanten `if (false) return;` överlevde (`Tests  517 passed`),
    eftersom båda lata modulerna i jsdom laddade i samma omgång, så att
    redan första återanropet såg inget `aria-busy`. Ett test måste därför
    låta `Så fungerar det` ladda efter `Lokalerna`. Beslut: testet
    `rullar först när de lata sektionerna har laddat` behåller sitt namn
    och får en grind (7.3): `vi.doMock('./sections/HowItWorks', …)` med
    en fabrik som väntar på ett löfte som testet släpper först när h2
    `Lokalerna` har synts, och en stubbe som registrerar om `aria-busy`
    fanns vid anropet. Testet kräver att grinden håller (ingen h2 `Så
    fungerar det` före `release()`), så att en mock som inte verkar inte
    tyst ger ett grönt test. Med grinden rullar mutanten redan när
    `Lokalerna` har laddat, och steg 6 fäller den; registreringen
    (`[false]`) fäller den också, om den rullar senare än steg 6 hinner
    se. Utan grind ser ingen av kontrollerna en mellanrendering, och det
    förklarar att registreringen ensam inte räckte. Bortvalt: falska timers för importen (de
    styr inte modulladdningen) och en fördröjning i millisekunder (beror
    på maskinens hastighet).
  - **Varför byggarens `vi.doMock` inte verkade** är inte utrett.
    Specifiern `'./sections/HowItWorks'` är densamma som i `LandingPage.tsx`,
    och testfilen ligger i samma katalog, så sökvägen pekar på samma fil.
    Ordningen i 7.3 (`vi.resetModules()` före `vi.doMock`, och importen
    av `LandingPage` efter båda) är kravet; visar steg 6 att mocken inte
    verkar, lämnas det tillbaka.
  - **Följder:** m = 66 och fallsträngarna ändras inte. `LandingPage.tsx`
    ändras inte. `LandingPage.test.tsx` ändras, så `<k>` blir commiten
    med det ändrade testet, och alla loggar efter commit körs mot den.
    Diffbasen är fortfarande 36dc8cb.
  - (Ändrat i D104: `<k>` blev affaa14675fc8ff393a1a0055e657354a5af7e34.)
  - (påverkat av lärdom: ja, LARDOMAR.md "Spärrar som läser källkod som
    text" ("Kommentarborttagning hoppar över strängar", och avsnittet
    "Det spärren inte fångar"), 2026-11-24 (P5, 1.12) om detektorns prov,
    och 2026-11-24 (P5, 1.12) om tester för "före första renderingen":
    "registrerar varje rendering … och kräver att inget mellanläge
    förekommer".)
- D104: Utfallen för 1.14 förs in (kodcommit `<k>` och `<H>` affaa14,
  2026-11-25), och två tillägg i 5.1 som körningen gav underlag för.
  - **Utfallen** står i avsnitt 12 på raderna K8–K11, K18, K22 och K29 och
    på raden "Lokalerna 1.14". K22 är omskriven med 1.14:s utfall; 1.21
    (`og-image.jpg`) återstår. Loggarna mot 7b2a0a9 är ersatta, och
    loggarna mot 68df7dc var förprov.
  - **Vakenhållningen (D100):** `mut-vaken.sh` och `vaken.ps1` står
    ordagrant i 5.1 ("Tidsgränser", "Vänteläge"). De kördes under hela
    `mutationer-20261125T235505.log` med `VAKEN START`, 26 rader med
    `FÖREGÅENDE=0x80000001`, `VAKEN SLUT` och `VAKEN EXIT=0`, så kravet i
    "Ett kommando får skrivas in … först när det har körts" är uppfyllt.
    Koordinatorns sammanfattning angav 25 rader; loggen har 26
    (23:56:01–00:21:02).
  - **`k18-muxer`:** raden i ffmpegs utdata börjar med två blanksteg
    (`  E avif            AVIF`), så kravet "börjar med ` E avif`" stämde
    inte bokstavligt. Kravet är nu "efter inledande blanktecken börjar
    med `E avif`". Utfallet ändras inte.
  - (påverkat av lärdom: ja, LARDOMAR.md "Ett kommando får skrivas in
    … först när det har körts i den här miljön med exit 0" och
    2026-11-23 "hänvisa till en logg med dess fullständiga namn".)
- D105: 1.14 andra varvet. En lat chunk som inte gick att hämta gav fel.
  Granskningen av affaa14 underkände 1.14: i Chrome mot `vite preview` gav
  `route.abort()` på `Premises-*.js` (och på `HowItWorks-*.js`, alltså
  redan i 1.13) inom 2,5 s React Routers standardsida
  `Unexpected Application Error!` med `Failed to fetch dynamically
  imported module` och en `TypeError` på engelska. Heron, sidhuvudet och
  `<h1>` försvann. `NotFoundPage` (`lazy` i `App.tsx`) hade samma risk.
  Felet låg i specen: `LazySection` hade bara `Suspense` och ingen
  felgräns, rutterna hade ingen `errorElement`, och 6.9, 7.2 och 7.3 sade
  inget om en misslyckad laddning. Det bröt mot den generella regeln
  "Inget undantag når användaren rått".
  - **Felgränsen per sektion** ligger i `LazySection.tsx`: klassen
    `LoadErrorBoundary` (inte exporterad, `getDerivedStateFromError`,
    eftersom React 19 inte har någon hook för felgränser) omsluter
    `Suspense` i varje omslag (koden ordagrant i 6.9). Ett avvisat
    `lazy()`-löfte stannar då i sin egen sektion. Omslaget med `id`
    står kvar, och heron, sidhuvudet och de andra sektionerna renderas
    som vanligt.
  - **Felgränsen för rutterna:** `errorElement: <RouteErrorPage />` på
    den vägslösa layoutrutten i `App.tsx` (5.7). Den fångar `*`
    (`NotFoundPage`) och från 1.19 `/integritet`, utan en rad per rutt.
    `RouteErrorPage` importeras direkt, eftersom en felsida som själv
    laddas lat kan fallera av samma skäl.
  - **Det användaren ser i en sektion**, ordagrant: texten
    `Den här delen av sidan kunde inte laddas. Kontrollera anslutningen och ladda om sidan.`
    och knappen `Ladda om sidan` (`Button variant="secondary"`, T1, T2,
    T11, N3 på `neutral-50`; texten `text-neutral-600`, T3).
  - **Det användaren ser för en rutt** (`RouteErrorPage`, med
    `MessagePage` oförändrad): fliktiteln `Sidan kunde inte laddas | Grannbo`,
    h1 `Sidan kunde inte laddas`, beskrivningen
    `Kontrollera anslutningen och ladda om sidan.` och `MessagePage`:s
    länk `Till startsidan`. React Router nollställer felet när adressen
    byts, och `/` (`LandingPage`) importeras direkt, så länken leder
    alltid till en sida som går att visa. Ingen text ur felet
    (`error.message`, stackspår) visas någonstans.
  - **Knappen laddar om sidan** med `window.history.go(0)`, som enligt
    HTML-specen gör samma sak som `location.reload()`. Skäl: när en ny
    version har publicerats finns den gamla chunken inte längre, och
    bara en ny `index.html` ger de nya namnen. Ett nytt försök med samma
    adress hjälper då aldrig. Omladdningen behåller hashen, så
    `scrollToHashWhenLoaded` rullar till målet igen. Bortvalt: "Försök
    igen" med en ny `lazy()`-instans (React sparar det avvisade löftet,
    så det kräver att `LazySection` tar en laddfunktion i stället för en
    komponent, och det hjälper inte efter en publicering);
    `location.reload()` (i jsdom 31 är `reload` `configurable: false,
    writable: false` på `Location`, uppläst i
    `node_modules/jsdom/lib/generated/idl/Location.js`, så det går inte
    att spionera på; `History.prototype.go` går det); en egen modul
    `reloadPage.ts` (en ny modul med egen testfil för en rad).
  - **Ingen live-roll:** felrutan har varken `role="alert"` eller
    `role="status"`. Felet beror inte på något användaren gjorde, och
    det uppstår medan sidan laddar. En `alert` skulle avbryta
    uppläsningen av heron, och efter en publicering fallerar alla
    sektioner samtidigt och ger lika många avbrott. Texten och knappen
    står där sektionen skulle ha stått, så en skärmläsare hittar dem i
    läsordningen, precis som en seende användare ser dem när hen rullar
    dit.
  - **`aria-busy` släpps** när felrutan visas: felrutan renderas inuti
    samma `MarkLoaded` som den laddade komponenten, så `loaded` blir
    `true` både när sektionen laddat och när den har fallerat. `loaded`
    betyder alltså från 1.14 andra varvet "klar, med sektionen eller med
    felrutan". Namnet behålls, så att diffen mot 36dc8cb blir så liten
    som möjligt.
  - **Rullningen när en sektion fallerar:** omslaget med målets `id`
    finns alltid (6.9), så målet finns kvar. När inget omslag längre
    har `aria-busy="true"` rullar `scrollToHashWhenLoaded` till målet,
    också när målet själv är den sektion som fallerade (då står
    felrutan överst). Ingen ändring i observatören behövs.
  - **Tidsgränsen (granskningens punkt märkt "nästa uppgift") tas in
    nu:** `SCROLL_WAIT_MS = 10_000` i `LandingPage.tsx`. Efter 10 s
    städar `stop` bort observatören och de fyra lyssnarna utan att
    rulla, så en chunk som aldrig svarar inte kan få sidan att hoppa
    långt senare. `stop` rensar också timern. Skäl att ta den nu:
    LARDOMAR 2026-11-26 (P5, 1.14, nästa uppgift) och den generella
    regeln "Varje väntan på något externt … kapplöper mot en
    tidsgräns", och felgränsen ovan tar bara hand om ett svar som är
    ett fel, inte ett svar som aldrig kommer. Värdet: chunkarna i 1.14
    var 1,71 kB och 1,81 kB (K10), och efter 10 s utan att ha rört
    sidan har användaren redan sett sidan högst upp. Bortvalt: en
    tidsgräns i `LazySection` (en sektion som laddar efter 10 s ska
    fortfarande visas; det är bara rullningen som ska ge upp).
  - **Feltabellen** (LARDOMAR, "Varje modul som kastar eller returnerar
    fel har en tabell"):

    | Villkor | Var | Det användaren ser |
    |---------|-----|--------------------|
    | en sektions `lazy()`-löfte avvisas | `LazySection` | `Den här delen av sidan kunde inte laddas. Kontrollera anslutningen och ladda om sidan.` och knappen `Ladda om sidan`, i sektionens omslag |
    | ett fel under renderingen av en rutt, också ett avvisat `lazy()` för `NotFoundPage` | `errorElement` i `App.tsx` | `RouteErrorPage`: h1 `Sidan kunde inte laddas`, `Kontrollera anslutningen och ladda om sidan.`, länken `Till startsidan` |
    | en sektion svarar aldrig | `LazySection` och `LandingPage` | `Skeleton` står kvar; efter 10 s slutar sidan vänta på att rulla |

  - **Beviset:** testen i 6.9, 7.3 och 5.7 ("Testerna i 1.14", andra
    varvet), P67–P89 (m = 89, diffbas fortfarande 36dc8cb, inga
    undantag), K29-urvalet med `LazySection.tsx`, `App.tsx` och
    `RouteErrorPage.tsx` (`N=7`), och i Chrome `chunkfel`, prövat mot
    affaa14 med `chunkfel-fore`, som ska fällas (5.1, "Bara i 1.14").
    `ankare` och alla andra loggar körs om mot andra varvets kodcommit.
  - **1.14 behåller rättningen** (andra varvet) i stället för en egen
    uppgift, eftersom 1.14 är underkänd för felet och `Premises` är
    1.14:s chunk.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-26 (P5, 1.14,
    blockerande) "en lat chunk som inte går att hämta byter hela
    startsidan mot React Routers felsida" (felgräns per sektion och
    `errorElement`, Vitest med avvisad import och Chrome med
    `route.abort()`); 2026-11-26 (P5, 1.14, nästa uppgift) "en lat
    sektion som aldrig laddar lämnar observer och lyssnare kvar"
    (`SCROLL_WAIT_MS`, falska timers och Chrome med en chunk som aldrig
    besvaras); de generella reglerna "Inget undantag når användaren
    rått", "Tidsgränser är namngivna konstanter", "Varje modul som
    kastar eller returnerar fel har en tabell" och "Varje ny
    modul/klass får en egen testfil" (`RouteErrorPage.test.tsx`;
    `LoadErrorBoundary` prövas i `LazySection.test.tsx`, eftersom den
    inte exporteras och bara används där).)
- D106: Räkningen i fallet `aldrig` i `chunkfel` (1.14 andra varvet,
  kodcommit 4ce258c). Byggarens förprov
  (`forprov-chunkfel-20261126T102149.log`) gav
  `FALL aldrig … BUSY 1 ANROP 0 … MADE 2 DISC 1 ADD 6 REM 4 SIDFEL 0 fel`.
  Appen gjorde det D105 kräver: den lade till fyra lyssnare och tog bort
  dem efter 10 s, utan att rulla. Den andra observatören och de två
  extra lyssnarna (`pointerdown` och `touchstart` med
  `{ capture: true, passive: false }`) kom från Playwrights
  `InjectedScript` (`_setupHitTargetInterceptors`,
  `_setupGlobalListenersRemovalDetection`), enligt stackarna i
  `utredning-chunkfel-20261126T102216.log`. Felet låg i specen, som
  räknade alla anrop på sidan.
  - **Beslutet:** räkna bara appens observatör, igenkänd på
    `attributeFilter` med `'aria-busy'` i `observe`, och appens
    lyssnare, igenkända på formen `{ passive: true }` utan `capture`.
    Borttagningar räknas bara för par `<typ>`/lyssnare som lagts till på
    det sättet. Kravet blir `OBS 1 DISC 1 ADD 4 REM 4` (5.1, "Bara i
    1.14", fallet `aldrig`). `MADE` utgår.
  - **Bortvalt:** att hoppa över anrop vars stack innehåller
    `InjectedScript` (beror på namn inne i Playwright som kan bytas i en
    ny version, och stackformatet är inte standardiserat); att bara
    kräva `<rem>` = `<add>` (godtar 0 = 0, alltså en app som aldrig
    lyssnade, till exempel om målet inte hittades).
  - **Fallet `404`:** länken söks med `exact: true`, eftersom
    logotypens namn `Grannbo, till startsidan` annars också träffar
    (byggarens rättning av sitt skript). Kravet ändras inte.
  - Koden och testerna ändras inte; bara `chunkfel.mjs` och kravet på
    raden.
  - (påverkat av lärdom: ja, LARDOMAR.md "Ett test som kan bli rött på
    oförändrad kod är ett fel" och 2026-11-25 (P5, 1.13 andra varvet)
    om en mätning som måste mäta det kravet avser, här appens lyssnare
    och inte verktygets.)
- D107: 1.15 (För styrelsen, lazy-laddad) specas fullt i förväg, som
  1.12–1.14 (D90, D92, D101), eftersom rad 1.15 i avsnitt 11 bara
  hänvisade till 7.4.
  - **Underlaget var avgjort:** texterna, de två illustrationerna, deras
    `aria-label`, rubriker och rader, `Badge` `Illustration` och
    bildtexten står i 7.4, och A5 säger att de är illustrativa
    platshållare. Ingen fråga till användaren. Illustrationerna har
    bara texterna i 7.4: inga knappar, etiketter eller statusord som
    7.4 inte nämner.
  - **"Gemensam `<figcaption>`"** tolkas som samma text i båda
    figurerna, eftersom testraden i 7.4 kräver "figcaption på båda".
    Bortvalt: en yttre `<figure>` runt båda ytorna (då har bara en figur
    en bildtext, och "på båda" går inte att uppfylla).
  - **En fil:** `ForBoard.tsx` med en intern `AdminIllustration`, som
    används två gånger. Bortvalt: en delad komponent för figur, `Badge`
    och bildtext inför mobilappen (1.16). Det vore att bygga för
    framtiden; blir mönstret tre kopior i 1.16, flyttas det då till en
    delad komponent (LARDOMAR, "Skriv ingen tredje kopia").
  - **`Badge` utanför `role="img"`:** innehållet i en `role="img"` är
    presentationellt, så en `Badge` där läses inte upp. Ytans text bärs
    av `aria-label`.
  - **Kontrast:** bara befintliga par (T1, T2, T3, T5, T11). Kanterna
    är dekorativa som på `Card`. Inget nytt par i 4.2.
  - **Reservytan `min-h-[50rem]`:** en uppskattning som justeras i 1.22
    och skiljer sig från de andra sektionernas värden, så att
    mutationen av värdet har en enda träff (B32).
  - **`ankare` och `chunkfel` utökas:** `ny-flik-for-styrelsen` i
    `1280x400` och `390x700`, där målet bör kunna nå överkanten, och
    `forboard`, där chunken avbryts (LARDOMAR 2026-11-26, P5, 1.14,
    blockerande: varje `lazy()` prövas i Chrome med `route.abort()`).
    Bortvalt: att köra `ny-flik-for-styrelsen` vid 1280×800, där
    sektionen är sist på sidan och det inte är mätt att den är högre
    än fönstret; att köra om `ankare-fore` och `chunkfel-fore`, som
    prövar felen från 1.13 och 1.14 med oförändrade fall.
  - **Mutationer:** B1–B34, m = 34, diffbas 4ce258c, inga undantag,
    `N=3`.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-26 (P5, 1.14,
    blockerande) om felgräns och Chrome-prov för varje `lazy()`;
    2026-11-25 (P5, 1.13 andra varvet) om mätning i ett fönster där
    målet kan nå överkanten; 2026-11-24 (P5, 1.5b) om lat laddning,
    props till delade komponenter och element som inte ska finnas
    (B19, B26, B34); 2026-11-23 (P5, 1.10) om klasslistor som literaler;
    "Skriv ingen tredje kopia".)
  - (Ändrat i D108, 1.16: `AdminIllustration` använder
    `IllustrationFigure`, och ytans innehåll och `Badge` får
    `aria-hidden="true"`.)
- D108: 1.16 (Mobilappen, lazy-laddad) specas fullt i förväg, som 1.15
  (D107), och tre frågor från projektledaren avgörs. (Sektionen ersatt av
  A18 i 1.18b, D115; `IllustrationFigure` från D108 står kvar.)
  - **Underlaget var avgjort:** rubriken, ingressen, mockupens
    `aria-label`, `Badge`, bildtexten och notiserna står ordagrant i
    7.5, och A5 säger att mockupen är en illustrativ platshållare. Ingen
    fråga till användaren. Mockupen har bara de texterna: inget
    klockslag, ingen statusrad och inga knappar.
  - **(a) Texten inuti `role="img"`:** granskaren såg i Chrome att
    raderna i ytan fanns kvar i tillgänglighetsträdet och kunde läsas
    två gånger, en gång via `aria-label` och en gång som text. Beslut:
    ytans innehåll ligger i ett omslag med `aria-hidden="true"`, så att
    `aria-label` är den enda vägen. Bortvalt: `aria-hidden` på varje
    textelement (lätt att glömma för nästa element; ett omslag gäller
    allt innehåll), och att ta bort `role="img"` och läsa texten i
    stället (7.4 och 7.5 kräver `role="img"` och `aria-label`).
  - **(b) "Illustration" tre gånger per figur:** märket, början av
    `aria-label` och början av bildtexten. Beslut: `Badge` får
    `aria-hidden="true"`. Märket är en synlig markering för seende;
    `aria-label` och bildtexten säger redan att det är en illustration.
    Texterna i 7.4 och 7.5 ändras inte, så två förekomster återstår,
    i texter som specen anger. Bortvalt: att skriva om `aria-label`
    eller bildtexten (ändrar texter som står ordagrant i 7.4 och 7.5).
  - **(c) Den delade komponenten:** `IllustrationFigure` i
    `web/src/features/landing/IllustrationFigure.tsx` (koden i 7.5), med
    props `badge`, `label`, `caption`, `surfaceClassName` och `children`.
    Den ligger i `features/landing/`, eftersom bara landningssidan
    använder den; `components/ui/` är för komponenter utan
    landningssidans innehåll. `ForBoard.tsx` skrivs om till den i 1.16,
    så att mönstret finns på ett ställe och rättelserna (a) och (b)
    gäller båda sektionerna (D107: "blir mönstret tre kopior i 1.16,
    flyttas det då"). `ForBoard.tsx` ingår därför i diffen, urvalet och
    mutationerna (M36–M48). Klasserna för figur och bildtext är
    oförändrade, så ForBoards test gäller med en enda uttrycklig
    ändring: hjälparen `body` som går genom omslaget (7.5).
    Bortvalt: en egen komponent per sektion (tredje kopian), och
    `className` i stället för `surfaceClassName` (`className` avser
    rotelementet, avsnitt 6).
  - **Kontrast:** bara befintliga par (T1, T2, T3, T11). Ramen och
    telefonens botten bär ingen text.
  - **Reservytan `min-h-[45rem]`** är unik bland sektionerna.
  - **`ankare` och `chunkfel`:** `ny-flik-mobilappen` i `1280x400` och
    `390x700`, och `mobileapp` med avbruten chunk, som i 1.15 (D107).
  - **Mutationer:** M1–M53, m = 53, diffbas 0d35070, inga undantag,
    `N=5`.
  - **Inget annat tungt under `mutationer`** står uttryckligen i "Bara i
    1.16", efter avvikelsen i 1.15.
  - (påverkat av lärdom: ja, granskningens fynd från 1.15 (a och b);
    "Skriv ingen tredje kopia"; LARDOMAR 2026-11-26 (P5, 1.14,
    blockerande) om felgräns och Chrome-prov för varje `lazy()`;
    2026-11-25 (P5, 1.13 andra varvet) om mätning där målet kan nå
    överkanten; 2026-11-24 (P5, 1.12) om att två lika träffar numreras
    (`aria-hidden="true"` `#1` och `#2`); "Ändra bara det uppdraget
    gäller", tillämpat så att ForBoards test bara ändras där omslaget
    kräver det.)
  - (Ändrat efter 1.16:s körning: regel 3-träffarna för ForBoards
    oförändrade konstanter fanns inte, eftersom detektorn bara läser
    tillagda rader (`INTE I DIFFEN`); M40–M48 är extra-poster. Och
    `NotificationExample` fanns inte i `content.ts` förrän 1.16 lade in
    den enligt 3.1.)
- D109: Mutationerna får köras när annat belastar datorn (användarens
  beslut 2026-11-26, efter 1.16). Under 1.16 startade ett annat projekt
  på datorn hela tiden nya `node --test` (`.scratch/1.16/vantan.log`:
  `ANDRA-PROCESSER` mellan 3 och 11 varje minut från 12:55;
  `bevakning.log`: `ANDRA` mellan 3 och 17 från 14:30 till slutet).
  Byggaren väntade över en timme, koordinatorn frågade användaren, och
  användaren valde "Kör ändå".
  - **Beslutet:** regeln "Under körningen körs inget annat tungt" i 5.1
    ("Tidsgränser") ersätts: byggaren startar inget annat tungt själv,
    men väntar inte på andra projekt eller sessioner, och avvikelsen
    skrivs i uppgiftens rad i avsnitt 12. Gäller från 1.17; 1.15 och 1.16
    står som godtagna avvikelser i avsnitt 12.
  - **Det som skyddar beviset:** ingen post med 124 eller `EJ KÖRD`,
    egen testfil och `FALL … ja` för varje post, och nytt: varje
    fallerat test i loggen ska vara ett som mutationen kan påverka. Ett
    test som fallerar fast mutationen inte kan påverka det är instabilt.
    Är det fallets test i någon post, är den posten ogiltig och körs om.
  - **Varför den tredje punkten:** i `mutationer-20261126T142508.log`
    fallerade `ger upp efter 10 s om en sektion aldrig laddar` i
    `LandingPage.test.tsx` vid M16 (` text-primary-900` borttagen ur
    `APP_TITLE`), som inte kan påverka rullningens tidsgräns. M16
    fälldes ändå av sitt eget test (`rubriken har sina klasser`), och
    testet är inte fall för någon post i 1.16, så 1.16:s bevis står.
    Men testet blev rött på kod det inte prövar, och det är ett fel
    (LARDOMAR, "Ett test som kan bli rött på oförändrad kod är ett
    fel"). Det lämnas till granskaren och nästa uppgift: testet ska
    köras minst 10 gånger under belastning, och fallerar det, skrivs
    det om så att det inte beror på körtid.
  - **Bortvalt:** att fortsätta vänta (en timme utan resultat, och
    användaren valde annat); att köra mutationerna med färre parallella
    trådar (ändrar körningen jämfört med tidigare uppgifter utan att
    belastningen försvinner).
  - (påverkat av lärdom: ja, LARDOMAR.md "Ett test som kan bli rött på
    oförändrad kod är ett fel" och "En mutation som bara fälls ibland
    är inget skydd; kör den minst 10 gånger".)
  - (Ändrat i D110: testet görs stabilt i 1.17, och beviset är loggarna
    `instabil`, `instabil-fore` och `instabil-fordrojd`.)
  - D109 står kvar på rad 1.16 i avsnitt 11 och i planens rad 1.16: den
    säger att 1.16:s avvikelse godtogs av användaren och att regeln
    ändrades efteråt, och utan den skulle `d-id` för 1.16 ge
    `BARA I PLAN: D109`. `d-id-20261126T125500.log` kördes före D109 och
    gav då en mängd utan D109 på båda raderna.
- D110: 1.17 (Prisplan, lazy-laddad) specas fullt i förväg, som 1.15 och
  1.16 (D107, D108), och det instabila testet från 1.16 görs stabilt.
  (Prisplanen ersatt av A19 i 1.18b, D115; stabiliseringen av testet och
  `instabil` står kvar.)
  - **Underlaget var avgjort:** nivåerna, priserna och punkterna står i
    7.6 och F6 (koordinatorns beslut 2026-11-20), rubriken, märket
    `Exempel` och exempeltexten i 7.6, och A10, D27, A17 och D93 säger att
    det är ett exempel utan betalningsväg och att nivåerna inte har någon
    knapp eller länk. Ingen fråga till användaren. Sektionen har bara de
    texterna.
  - **Filerna ordagrant:** `PricingTier` och `PricingContent` i 3.1,
    `PRICING` och `Pricing.tsx` i 7.6, och tilläggen i `LandingPage.tsx`.
    `PricingContent` är ny i 3.1, eftersom `PRICING` behöver en typ som
    de andra sektionernas konstanter (`ForBoardContent`,
    `MobileAppContent`). Bortvalt: `PRICING` som bara en lista av nivåer
    med rubriken och texterna som egna konstanter (som `PREMISES_TITLE`),
    eftersom 1.15 och 1.16 samlar en sektions texter i ett objekt.
  - **`Badge` utan `aria-hidden`:** "Exempel" är beskedet att produkten
    är fiktiv (A10) och ska nå skärmläsare direkt efter rubriken. Det
    skiljer sig från D108 (b), där märket upprepade `aria-label` och
    bildtexten. Märket står efter h2, inte i den, så att sektionen heter
    `Prisplan`.
  - **`Card` med standardvärden:** `variant="default"` och `padding="md"`,
    som lokalkorten utom `padding`; bara `as="li"` och `className` sätts.
  - **Kontrast:** bara befintliga par (T1, T2, T3, T4, T10). Kortets kant
    är dekorativ. Inget nytt par i 4.2.
  - **Reservytan `min-h-[35rem]`** är unik bland sektionerna (`finns`
    prövar att den inte fanns i 15cfc5b).
  - **`ankare` och `chunkfel`:** `ny-flik-prisplan` i `1280x400` och
    `390x700`, och `pricing` med avbruten chunk, som i 1.15 och 1.16.
  - **Mutationer:** Q1–Q35, m = 35, diffbas 15cfc5b, inga undantag,
    `N=3`.
  - **"Finns"-sökningen (LARDOMAR 2026-11-29):** varje påstående i
    specen för 1.17 om att något finns, och varje namn som läggs till,
    står som en post i loggen `finns` med väntat antal. Arkitekten
    räknade talen 2026-11-29 i arbetsträdet med sökverktyget, eftersom
    arkitekten inte har något skal; `finns` kör samma sökning mot
    15cfc5b med `git show`. Bortvalt: att bara skriva "finns" utan
    sökning (felet från 1.16), och att låta byggaren söka utan lista
    (byggaren skulle då själv avgöra vad specen påstår).
  - **Det instabila testet, orsaken.** `ger upp efter 10 s om en sektion
    aldrig laddar` fallerade vid M16 i `mutationer-20261126T142508.log`
    under belastning. Loggen har bara testnamnet, inte felmeddelandet,
    så exakt vilken rad som föll går inte att läsa ur den. Testet har
    två väntor som mäts i verklig tid och som belastning kan spräcka:
    1. efter `vi.useRealTimers()` och `release()` väntar
       `findByRole('heading', { level: 2, name: 'Lokalerna' })` med
       Testing Librarys standardgräns `asyncUtilTimeout: 1000`
       (`node_modules/@testing-library/dom/dist/config.js`), och inom den
       sekunden ska fabriken i `vi.doMock` först göra
       `vi.importActual('./sections/Premises')`, alltså ladda och
       transformera `Premises.tsx` med beroenden (`content.ts`,
       `ResponsiveImage`, `Card`) på nytt efter `vi.resetModules()`, och
       React ska rendera sektionen. Det är en modulladdning i verklig tid
       inne i en gräns på en sekund, medan hela sviten och ett annat
       projekt delar processorn;
    2. hela testet, med `vi.resetModules()`, en ny import av
       `LandingPage` och hela väntan ovan, har Vitests standardgräns
       `testTimeout` 5 000 ms (`resolved.testTimeout ??= resolved.browser.enabled ? 15e3 : 5e3;`
       i `node_modules/vitest/dist/chunks/index.ER9afepi.js`; `vite.config.ts`
       sätter ingen).
    De falska timrarna är inte orsaken: mellan `vi.useFakeTimers` och
    `vi.useRealTimers` finns ingen `await`, så de styr bara
    `LandingPage`s egen timer, och resten av testet efter
    `vi.useRealTimers()` påverkas inte av dem. Kontrollerna efter
    tidsgränsen (`removeEventListener`, `disconnect`, inget
    `scrollIntoView`) är deterministiska, eftersom observatören redan är
    bortkopplad.
  - **Lösningen:** `Premises` laddas med `vi.importActual` **före**
    grinden och före `render`, och fabriken lämnar bara tillbaka den
    laddade modulen efter grinden. Efter `release()` återstår ingen
    modulladdning, bara att React visar sektionen. Den väntan får den
    namngivna gränsen `LATE_LOAD_TIMEOUT_MS = 5_000`, och testet den
    namngivna gränsen `GIVE_UP_TEST_TIMEOUT_MS = 20_000` (LARDOMAR,
    "Tidsgränser är namngivna konstanter, inte literaler"). Gränserna är
    skydd mot att testet hänger, inte påståenden om körtid; testet
    asserterar fortfarande inget om tid utom de falska 10 s.
    Bortvalt: att bara höja `findByRole`:s gräns (modulladdningen hade
    stått kvar i verklig tid efter grinden); att köra hela testet med
    falska timrar (React Testing Library behöver då en stubbad `jest`,
    D86, och modulladdningen styrs ändå inte av timrar, D103); att
    stryka kontrollen av att sektionen laddar senare (det är den som
    visar att sidan inte hoppar långt senare, D105); `retry` på testet
    (döljer instabiliteten).
  - **Beviset:** `instabil` kör hela sviten en gång utan last och tio
    gånger med en last som håller alla logiska processorer upptagna, och
    kräver att testet passerar varje gång och att ingen annan test
    fallerar. `instabil-fore` och `instabil-fordrojd` är det
    deterministiska provet: samma fördröjning på 1 500 ms efter grinden
    fäller testet i 15cfc5b (väntan 1 000 ms) och fäller inte testet från
    1.17. Provet visar att väntan efter grinden var känslig och nu inte
    är det. Att just den väntan var orsaken vid M16 visar det inte,
    eftersom felmeddelandet saknas i 1.16:s logg. Därför krävs också
    `instabil` med verklig last. Bortvalt: att låta `mutate.mjs` skriva
    felmeddelandena i 1.17 (en ändring i ett bevisat skript i samma
    uppgift som rättningen; `instabil` skriver första raden i
    `failureMessages` för varje fallerat test).
  - **Last utan att något i systemet ändras:** `last.mjs` startar trådar
    i en egen process som avslutas efter varje körning, i samma anda som
    D100. `instabil` körs ensam, så att lasten inte påverkar någon annan
    logg.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-29 (P5, 1.16)
    "specen säger att `NotificationExample` finns" (loggen `finns` med
    `git show <diffbas>:<fil>`); "Ett test som kan bli rött på oförändrad
    kod är ett fel", "Tidsgränser är namngivna konstanter, inte
    literaler", "En mutation som bara fälls ibland är inget skydd; kör den
    minst 10 gånger" (tio körningar under last) och "Ett test som startar
    en process … körs en gång medvetet trasigt" (`instabil-fore`);
    2026-11-26 (P5, 1.14, blockerande) om felgräns och Chrome-prov för
    varje `lazy()` (`pricing`); 2026-11-25 (P5, 1.13 andra varvet) om
    mätning där målet kan nå överkanten (`ny-flik-prisplan` i två
    fönster); 2026-11-24 (P5, 1.5b) om props till delade komponenter och
    element som inte ska finnas (Q12, Q13, Q21–Q24); 2026-11-23 (P5,
    1.10) om klasslistor som literaler; 2026-11-23 (P4, 1.8 tredje
    varvet) om `String.raw` i skript med `\` (`fordroj.mjs`).)
  - (Ändrat i D111: `LATE_LOAD_TIMEOUT_MS` och `GIVE_UP_TEST_TIMEOUT_MS`
    tas bort ur testet; gränserna gäller hela sviten från `setup.ts` och
    `vite.config.ts`. N = 4 och m = 38.)
- D111: Testmiljöns tidsgränser höjs för hela sviten (1.17, efter
  `instabil` mot f0bb40f).
  - **Utfallet:** i `instabil-20261129T141135.log` passerade målet från
    D110 alla tio körningar under last (`GER-UPP passed`, högst 825 ms).
    Körning 6 (`FAILED 6`, sviten 134 141 ms mot baslinjens 19 845 ms)
    och körning 9 (`FAILED 2`) fällde andra test:
    `App /demo ger Sidan finns inte`, `Så fungerar det laddas via
    LazySection`, `rullar inte om användaren har börjat rulla med`
    `touchstart`, `keydown` och `pointerdown`, `en ny rendering startar
    inte om en avbruten rullning` och `rullar först när de lata
    sektionerna har laddat`. Alla med
    `Unable to find role="heading"`, efter 1 158–2 274 ms, och det sista
    efter 5 186 ms (JSON-filerna `20261129T131136-6.json` och `-9.json`).
    Alla väntade med standardgränsen 1000 ms på en sektion eller sida som
    laddas med `lazy()` i verklig tid. Det är samma orsak som i D110, och
    den är inte begränsad till ett test: varje `find*` efter en lat
    modul har den.
  - **Beslutet:** `configure({ asyncUtilTimeout: ASYNC_UTIL_TIMEOUT_MS })`
    med `ASYNC_UTIL_TIMEOUT_MS = 5_000` i `src/test/setup.ts`, och
    `testTimeout: TEST_TIMEOUT_MS` med `TEST_TIMEOUT_MS = 20_000` i
    `vite.config.ts` (7.6, "Testmiljöns tidsgränser"). Gränserna gäller
    varje `find*`, `waitFor` och test i sviten, också de som läggs till
    senare (1.18, 1.19). Testets egna konstanter från D110 tas bort, så
    att varje gräns har ett enda facit. `Premises` laddas fortfarande före
    grinden (D110). Ett nytt test `setup.test.ts` kräver båda värdena som
    literaler.
  - **Värdena:** 5 000 ms är fem gånger standardgränsen. Sviten tog
    under last som mest 6,8 gånger baslinjen (134 141 / 19 845 ms), men
    väntorna som föll var en liten del av sina gränser när datorn var
    obelastad (målet tog 413 ms totalt i baslinjen). 20 000 ms är fyra
    `find*`-gränser, eftersom ett test som `rullar först när de lata
    sektionerna har laddat` väntar i flera steg och tog 5 186 ms, alltså
    över Vitests standard 5 000 ms. Värdena är inte påståenden om körtid;
    `instabil` är beviset, och räcker de inte där, lämnas det till
    arkitekten i stället för att höjas på egen hand.
  - **Kostnaden:** ett `find*` eller `waitFor` som aldrig lyckas, alltså
    ett test som ändå ska bli rött, ger fel efter 5 s i stället för 1 s.
    Gröna test påverkas inte, eftersom väntan slutar när villkoret
    uppfylls. I mutationerna är den dyraste posten i 1.17 Q31 (raden med
    `prisplan` borttagen): ungefär tio test i `LandingPage.test.tsx`
    väntar förgäves på h2 `Prisplan` (de tre testen för Prisplan och
    testen som använder `afterLoading`), alltså cirka 40 s mer än med
    1 s, under gränsen 240 s per post. Uppskattat, inte mätt; ger en post
    124, gäller "Tidsgränser" (D97).
  - **Bortvalt:** riktade gränser per test (det är så D110 gjorde, och
    nästa test med en lat modul hade fallit på samma sätt: vi skulle
    jaga test ett i taget); `retry` i Vitest (döljer instabilitet och
    kan låta ett fel som bara syns ibland gå igenom, LARDOMAR "Har ett
    osäkert utfall en omförsöksväg ska den ha ett tak som asserteras");
    att köra sviten med färre trådar (lasten kommer också utifrån);
    `vi.setConfig({ testTimeout })` i `setup.ts` (att det påverkar
    insamlade test är inte utrett, medan `test.testTimeout` i
    `vite.config.ts` är det dokumenterade stället och läses av runnern,
    `options.timeout ?? runner.config.testTimeout`).
  - **Följder:** K29-urvalet får `src/test/setup.ts`, `N=4`.
    `vite.config.ts` ligger utanför urvalet men prövas av Q38 med
    `setup.test.ts` som egen testfil (tabellen `EGEN_TESTFIL` i
    skriptet). Q36–Q38, m = 38. `oforandrade` ändras inte, eftersom
    ingen av de två filerna står där. `finns` får fem poster för
    `setup.ts`, `vite.config.ts` och `setup.test.ts`. Alla loggar efter
    commit körs om mot den nya kodcommiten, och `instabil` kräver
    `FAILED 0` i alla tio körningarna under last, för hela sviten.
  - **Bevakningsskriptet** `.scratch/1.17/bevaka.sh` tas inte in i
    specen. Det räknade byggarens egna processer som andra projekts,
    eftersom de startas med relativa sökvägar. Ett rättat skript skulle
    ändå inte skydda beviset: D109 bygger på krav som gäller med eller
    utan annan last, och `instabil` skapar lasten själv. Bortvalt: att
    rätta igenkänningen (beror på kommandorader som varierar mellan
    verktyg och kan inte prövas mot ett facit).
  - (påverkat av lärdom: ja, LARDOMAR.md "Ett test som kan bli rött på
    oförändrad kod är ett fel", "Skriv ingen tredje kopia av ett mönster
    eller en hjälpare; gör en gemensam" (en gräns i testmiljön i stället
    för en per test), "Tidsgränser är namngivna konstanter, inte
    literaler", "Jämför svaret mot en literal i testfilen" och "Varje ny
    modul/klass får en egen testfil" (`setup.test.ts`), "Har ett osäkert
    utfall en omförsöksväg ska den ha ett tak" (inget `retry`), och
    "`docs/ARKITEKTUR.md` har exakt ett facit per fråga" (konstanterna
    från D110 tas bort).)
  - (Ändrat i D112: kontroller av tillstånd från effekter efter `find*`
    görs i `waitFor`. Ändrat i D113: `setup.ts` ingår inte i
    K29-urvalet, `N=3`.)
- D112: Efter en asynkron väntan kontrolleras tillstånd som sätts i en
  effekt bara i `waitFor` (1.17, efter `instabil` mot f509cfb).
  - **Utfallet:** `instabil-20261129T144545.log` hade `FAILED 0` i
    körning 2–10, men körning 1 föll på `Så fungerar det som inte laddar
    ger felrutan och resten av sidan står kvar` med
    `expect(element).not.toHaveAttribute("aria-busy")`. Testet väntar
    på felrutans text och på h2 `Lokalerna` med `find*` och kontrollerar
    sedan `aria-busy` synkront. `aria-busy` tas bort av `MarkLoaded` i en
    `useEffect` (6.9, D105), alltså i Reacts passiva effekter efter
    commiten. `find*` kan lösas före dem (förklaringen i 7.6; ur koden,
    inte uppmätt). D111:s gräns hjälper inte, eftersom kontrollen inte
    väntar.
  - **Beslutet:** regeln i 7.6, "Väntan på det som sätts i en effekt",
    för alla test, och de tre träffar som bryter mot den skrivs om:
    `LandingPage.test.tsx` för `lokalerna` och `sa-fungerar-det`, och
    `App.test.tsx` för `document.title` på felsidan (samma mönster:
    `useDocumentTitle` sätter titeln i en `useEffect` efter en avvisad
    lat import). Sökningen och skälen till att andra filer inte har
    mönstret står i 7.6.
  - **Bortvalt: att ändra `LazySection`/`MarkLoaded`** så att
    `aria-busy` tas bort i samma rendering som felrutan eller sektionen
    visas (till exempel `useLayoutEffect` i `MarkLoaded`, eller
    `aria-busy` på ett element i `Suspense`-reservytan). Skäl:
    - `LazySection.tsx` är bevisad i 1.13–1.16 och står i 1.17:s lista
      över oförändrade filer. En ändring där gäller fem sektioner,
      `scrollToHashWhenLoaded` (som lyssnar på attributet `aria-busy`;
      med `aria-busy` på reservytan skulle borttagningen vara en
      ändring av barnlistan, som observatören inte ser) och
      mutationerna för 1.14.
    - Inget användarfel är uppmätt: i Chrome gav `chunkfel` `BUSY 0`
      för varje felruta, och fönstret med både innehåll och
      `aria-busy="true"` är en commit långt. En skärmläsare väntar med
      att läsa upp en region som är `aria-busy` och läser den när
      attributet försvinner; en commit senare ändrar inte det.
    - Ett test som skulle skilja `useLayoutEffect` från `useEffect` beror
      på i vilken ordning React kör sina uppgifter, och det kan inte
      prövas här utan skal.
    Visar granskningen eller en mätning i en skärmläsare att fönstret
    märks, är det ett eget beslut med eget paket.
  - **Bortvalt:** att stryka kontrollerna av `aria-busy` och
    `document.title` (de prövar krav i D105); att vänta med `pause()`
    före dem (en fast väntan i verklig tid, som under last kan vara för
    kort).
  - **Följder:** bara testfiler ändras, så N = 4 och m = 38 står kvar;
    inget fall i "Mutationerna i 1.17" byter namn. `oforandrade` ändras
    inte (`App.tsx` står kvar där och ändras inte; `App.test.tsx` står
    inte där). `finns` får fyra poster för de rader som skrivs om. Alla
    loggar efter commit körs om, och `instabil` kräver `FAILED 0` i alla
    tio körningarna under last.
  - (påverkat av lärdom: ja, LARDOMAR.md "Ett test som kan bli rött på
    oförändrad kod är ett fel", "Rätta efter regeln, inte efter fyndets
    radnummer: sök på den felaktiga meningens egna ord i hela trädet"
    (sökningen gav också `App.test.tsx`), och 2026-11-29 om att söka
    det som "finns" i diffbasen (de fyra nya posterna i `finns`).)
- D113: K29-urvalet för 1.17 är `N=3` utan `src/test/setup.ts` (ersätter
  `N=4` i D111), och loggarna körs om med samma `HEAD`.
  - **Utfallet:** mot 9dd51e5 var allt grönt utom `k29`:
    `k29-20261129T162233.log` gav `3 files fully covered.` och
    `K29-FILER EXIT=1` med `N=4`. Vitest 5.1.1 utesluter alltid
    setupfilerna, och konfigurationsfilen, från täckningen
    (`// Add hard-coded default coverage exclusions. These cannot be overridden by user config.`
    följt av `...resolved.setupFiles.map(…)` i
    `node_modules/vitest/dist/chunks/index.ER9afepi.js`; läst
    2026-11-29). D111 tog med `setup.ts` i urvalet utan att det var
    prövat, och den risken stod i 5.1.
  - **Beslutet:** urvalet är `Pricing.tsx`, `content.ts` och
    `LandingPage.tsx`, `N=3`. `setup.ts` har inga grenar; dess två rader
    prövas av `setup.test.ts` (`getConfig().asyncUtilTimeout` som
    literal) och av Q36 och Q37, och `vite.config.ts` av Q38. m = 38 står
    kvar. Bortvalt: att flytta `configure` till en egen modul som
    `setup.ts` importerar, bara för att den ska kunna mätas (en ny fil
    för en rad, och täckningen skulle inte säga mer än `setup.test.ts`
    redan gör); att ändra `k29_filer` så att den godtar färre filer än
    `N` (kontrollen finns för att en felstavad eller utesluten fil inte
    ska passera, LARDOMAR 2026-11-22 om K29).
  - **Samma `HEAD`:** kravet gäller också när bara `docs/` har ändrats.
    Skäl: `d-id`, `detektor-prov` och `mutationer` läser
    `docs/ARKITEKTUR.md` eller `docs/plan.md`, så deras utfall beror på
    `HEAD` även när `web/` är oförändrad; och ett krav med undantag per
    logg är svårare att granska än en omkörning. Alla loggar efter commit
    körs därför om med `<H>` = commiten med D113 och `<k>` = 9dd51e5,
    utom `finns`, `instabil-fore` och `instabil-fordrojd`, som inte
    beror på `HEAD` (5.1, "Bara i 1.17"). Bortvalt: att godta loggarna
    mot 9dd51e5 med `kod-oforandrad` som bevis (gäller `web/`, men inte
    loggarna som läser `docs/`).
  - **`finns.mjs`:** byggaren lade in D112:s fyra poster ordagrant efter
    tabellen i 5.1. Ingen ändring i specen; den gällande `finns`-loggen
    är en körning med alla poster i tabellen.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-22 (P4, 1.8) "K29 ger
    EXIT=0 även när ingen fil mättes" (antalet mätta filer ska vara lika
    med `N`) och 2026-11-23 (P4, 1.8 tredje varvet) om att kravet på
    vilken commit en logg är körd mot står på ett ställe, som ett
    kommando.)
- D114: 1.18 (Vanliga frågor, lazy-laddad) specas fullt i förväg, som
  1.15–1.17 (D107, D108, D110).
  - **Underlaget var avgjort:** de nio frågorna och svaren står i
    tabellen i 7.7, rubriken och `Accordion headingLevel={3}` med alla
    stängda i 7.7 och 6.8 (D85), och svaret på `logga-in` följer F10 (a)
    och A17 (ren text, ingen länk, ingen knapp). Ingen fråga till
    användaren. Sektionen har bara de texterna.
  - **`FaqContent` i 3.1 och `FAQ` som objekt:** 3.1 räknar upp
    konstanten `FAQ` men ingen `FAQ_TITLE`, och sektionskomponenterna
    hämtar all synlig text ur `content.ts`. Rubriken ligger därför i
    `FAQ.title`, och `FAQ` får typen `FaqContent { title; items }`, som
    `PricingContent` i D110. Bortvalt: en egen konstant `FAQ_TITLE`
    (skulle kräva en ny konstant i 3.1:s lista, och 1.15–1.17 samlar en
    sektions texter i ett objekt); rubriken som literal i `Faq.tsx`
    (bryter mot 3.1).
  - **Svaret i ett `<p>` med `text-neutral-600` (T3):** sekundär text
    som ingressen i de andra sektionerna; frågan i knappen står kvar i
    `primary-900` (T1). Inget nytt kontrastpar. `Accordion` ändras inte
    och tar ingen `className`, så avståndet till rubriken står på ett
    omslag (`FAQ_ITEMS = 'mt-10'`).
  - **Reservytan `min-h-[55rem]`** är unik bland sektionerna (`finns`
    prövar att den inte fanns i 9dd51e5) och en uppskattning som
    justeras i 1.22.
  - **`ankare`:** `ny-flik-vanliga-fragor` i `1280x400` och `390x700`,
    som för sista sektionen i 1.15–1.17. `ny-flik-prisplan` läggs till i
    `1280x800`, eftersom Prisplan inte längre är sist: ur
    `ankare-20261129T163145.log` är Prisplan 537,8 px hög vid 1280 px
    bredd, och Vanliga frågor behöver då vara minst 246,2 px för att
    `#prisplan` ska nå överkanten vid 800 px höjd, medan bara
    sektionens och knapparnas utfyllnad ger 552 px (uträkningen i 5.1,
    "Bara i 1.18"; uträknat, inte uppmätt, och `ankare` är beviset).
    `ny-flik-for-styrelsen` och `ny-flik-mobilappen` ändras inte: samma
    logg ger 1 739 respektive 1 134 px under målen vid 1280 px bredd,
    alltså mer än 784 px redan i 1.17, men att lägga dem i `1280x800`
    ingår inte i uppdraget för 1.18 (LARDOMAR, "Ändra bara det
    uppdraget gäller"); det är en egen fråga till koordinatorn.
  - **`chunkfel`:** fallet `faq` med avbruten `Faq`-chunk, som i
    1.15–1.17.
  - **Accordion i Chrome (`faq`, `faq-prov`):** `Accordion.test.tsx`
    prövar tangentbordet och `aria-expanded` i jsdom, men jsdom räknar
    inte ut CSS, och `Accordion` har aldrig stått på en riktig sida.
    `faq.mjs` mäter därför i Chrome med `checkVisibility()` att
    panelerna är dolda och visas, `aria-expanded` efter klick, Enter,
    mellanslag och Tab, och att panelen för `logga-in` saknar `a` och
    `button`. `faq-prov` (`hidden={!open}` -> `hidden={false}` i en
    kopia) visar att skriptet fäller en panel som syns fast den ska
    vara stängd. Bortvalt: att lita på `Accordion.test.tsx` ensamt
    (prövar inte det Chrome visar); att lägga fallen i `ankare.mjs`
    (blandar rullning och komponentbeteende i samma logg); att pröva
    pil upp/ned och Home/End (byggs inte, 6.8).
  - **`oforandrade` som lista över ändrade filer:** `git diff
    --name-only` mot 9dd51e5 ska ge exakt de sex filerna. Det täcker
    också `src/test`, `vite.config.ts`, `package.json` och testfilerna,
    som listorna över oförändrade kataloger i 1.14–1.17 inte tog med.
    Bortvalt: en längre lista över oförändrade sökvägar (en sökväg som
    glöms bort syns inte); `:(exclude)`-sökvägar i Git (formen har inte
    körts i den här miljön).
  - **`instabil`:** körs som i 1.17, eftersom 1.18 lägger till en lat
    sektion och fler `find*` i `LandingPage.test.tsx`. `instabil-fore`
    och `instabil-fordrojd` körs inte; de prövade rättningen i 1.17.
  - **Mutationer:** Y1–Y29, m = 29, diffbas 9dd51e5, inga undantag,
    `N=3`. Id-bokstaven `Y` används inte av någon tidigare tabell.
    Kostnaden: Y25 (raden med `vanliga-fragor` borttagen) låter testen
    som väntar på h2 `Vanliga frågor` vänta förgäves i 5 s var (de tre
    nya testen och testen som använder `afterLoading`), alltså ungefär
    som Q31 i 1.17 (D111), under 240 s per post. Uppskattat, inte
    mätt; ger en post 124, gäller "Tidsgränser" (D97).
  - **"Finns"-sökningen:** varje påstående i specen för 1.18 om att
    något finns (bland annat `Accordion` och dess props, `SectionId`
    med `'vanliga-fragor'` och testmiljöns gränser) och varje namn som
    läggs till står som en post i `finns`, med talen räknade i
    arbetsträdet och prövade mot 9dd51e5 med `git show`.
  - **Följd för planen:** rad 1.18 i `docs/plan.md` ska ha samma D-id
    som rad 1.18 i avsnitt 11, annars ger `d-id` EXIT=1; raden skrivs
    om av projektledaren.
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-29 (P5, 1.16) om att
    söka det som "finns" i diffbasen (`finns` med `FaqItem` 0 och
    Accordions props 1); 2026-11-25 (P5, 1.13 andra varvet) om mätning
    där målet kan nå överkanten (`ny-flik-prisplan` i `1280x800` med
    uträkningen ur loggen, `ny-flik-vanliga-fragor` bara i två
    fönster); 2026-11-26 (P5, 1.14, blockerande) om felgräns och
    Chrome-prov för varje `lazy()` (`faq` i `chunkfel`); 2026-11-24
    (P5, 1.5b) om props till delade komponenter och element som inte
    ska finnas (Y7, Y12–Y15); 2026-11-23 (P5, 1.10) om klasslistor som
    literaler; "Ett test som startar en process … körs en gång
    medvetet trasigt" (`faq-prov`); "Jämför svaret mot en literal i
    testfilen" (`QUESTIONS` och `ANSWERS`); "Ändra bara det uppdraget
    gäller" (`ny-flik-for-styrelsen` och `ny-flik-mobilappen` lämnas).)
  - (Ändrat efter 1.18:s körning 2026-11-29: `<fokus>` i `faq.mjs` blir
    `BODY` när `document.activeElement` är `null` eller `<body>`. I
    `faq-20261129T174849.log` och `faq-prov-20261129T180229.log` fick
    `stangd` hela sidans text som `FOKUS`, eftersom kontraktet läste
    `textContent` också för `<body>` (byggarens iakttagelse). Det
    påverkade inget utfall, eftersom `stangd` inte har något krav på
    `<fokus>`, och loggarna från 1.18 står kvar som bevis. Skäl: en rad
    med hela sidans text går inte att läsa, och den tar med varje text
    på sidan in i loggen, också text som läggs till senare. Bortvalt:
    `tagName` för alla element (`FOKUS "Vad är Grannbo?"` är det som
    kraven läser); att korta texten till ett visst antal tecken (en
    gräns utan skäl). Gäller nästa körning av `faq.mjs` eller en kopia
    av det; ingen ny D-post, eftersom kraven på fallen är oförändrade.)
- D115: 1.18b tar bort Mobilappen och Prisplanen (användarens beslut A18
  och A19, 2026-11-29) och specas fullt i förväg, som 1.15–1.18.
  - **Det som tas bort:** `MobileApp.tsx`, `Pricing.tsx` och deras
    testfiler; `NotificationExample`, `MobileAppContent`, `MOBILE_APP`,
    `PricingTier`, `PricingContent` och `PRICING` och `'mobilappen'` och
    `'prisplan'` i `SectionId`; de lata sektionerna och deras test i
    `LandingPage.tsx` och `LandingPage.test.tsx`; frågan `appen`;
    `mobile/README.md`; och `--radius-xl`, som bara telefonmockupen
    använde (LARDOMAR, "Tas en export eller konstant bort … ta bort det
    som blivit oanvänt").
  - **Svaret på `kostnad`:** A19 förbjuder hänvisningen till prisplanen,
    men ingen text i `docs/decisions.md` eller F6 ersatte den. Arkitekten
    gissade inte: frågan ställdes (avsnitt 13, F13) med förslaget (a)
    `Grannbo är ett portfolioprojekt, och det går inte att betala för något.`
    (dagens svar utan meningen om prisplanen) och (b) att stryka frågan.
    Användaren valde (a) 2026-11-30 (F13), och specen, som var skriven
    för (a), gäller oförändrad. Bortvalt: att välja själv (brott mot
    "Byggaren fattar inga egna beslut" i arkitektens led, och texten syns
    för besökaren).
  - **`IllustrationFigure` står kvar:** `ForBoard` använder den för två
    figurer, och den är prövad. Att flytta in den i `ForBoard.tsx` skulle
    skriva om en godkänd sektion utan att A18 kräver det.
  - **`Badge variant="accent"` står kvar:** varianten är en del av
    komponentbiblioteket (6.4) och prövas av `Badge.test.tsx`; ingen gren
    blir onåbar, eftersom den nås genom sin prop. Bortvalt: att ta bort
    varianten (ändrar `components/ui`, `index.test.ts`:s typtest och
    6.4 utan att något användarbeteende ändras).
  - **Prov av att det borttagna är borta:** två nya test,
    `SectionId har bara sektionerna som finns` (typkontroll med
    `@ts-expect-error`, Z5 och Z6) och
    `main har bara sektionerna som finns, i ordning` (Z3 och Z4), och
    loggarna `borta`, `borta-test`, `css-borta`, `mobile-borta`,
    `oforandrade` och `oforandrade-rot`. Bortvalt: bara `grep` (en
    sektion kan komma tillbaka under ett annat namn, och det fångar
    testet av regionerna i `main`). Rättat 2026-11-30, före bygget:
    `[Aa]ppen` i `borta` blev `\b[Aa]ppen\b`, eftersom mönstret annars
    träffar ordet "knappen" i testfiler som 1.18b inte ändrar (de står i
    5.1, "Bara i 1.18b"), och `borta` då aldrig kan ge EXIT=1 utan rader.
  - **`ankare`:** sidan blir kortare. Ur `ankare-20261129T174723.log`
    (1.18) är För styrelsen 605,0 px och Vanliga frågor med åtta frågor
    ungefär 824,8 px vid 1280 px bredd, så båda målen kan nå överkanten
    vid 1280×800 (minst 784 px); `ny-flik-for-styrelsen` och
    `ny-flik-vanliga-fragor` körs därför i alla tre fönstren. Marginalen
    för Vanliga frågor (40,8 px) är uträknad, inte uppmätt, och `ankare`
    är beviset. Fallen `gammalt-mobilappen` och `gammalt-prisplan` visar
    att gamla bokmärken öppnar sidan högst upp utan fel.
  - **Mutationer:** Z1–Z8, m = 8, `N=2`, diffbas 1f2af1b, inga undantag.
  - **Rättat 2026-11-30 efter byggarens förprov, före commit:** `SectionId`
    skrivs i Prettiers enradsform (formen med en rad per medlem gav EXIT=1
    i `prettier --check`), och Z5 och Z6 har ankaret
    `'for-styrelsen' | 'vanliga-fragor';`. Bortvalt: `// prettier-ignore`
    (ett undantag från formateringen för att ett ankare ska passa).
    Det väntade blocket för `borta-test` fick raden
    `expect([...ids, app, pricing]).toEqual([`, som ` app\b` träffar.
    Bortvalt: att byta namn på variabeln eller ändra mönstret (testet och
    `borta` är redan körda gröna i arbetsträdet).
  - **Ersatt i specen, inte raderat:** 7.5, 7.6, mutationstabellerna för
    1.16 och 1.17, Y26 och Y28, D27, D108 och D110 (delvis), avsnitt 1
    (`mobile/`, Expo och Fas 5), 3.1, 6.4 (Badge "Exempel") och 7.8
    (footerns länkar) är märkta med A18 och A19 och står kvar som
    historik. Historiken i avsnitt 12 och i beslutsloggen ändras inte.
    7.10 och 7.11 behövde ingen ändring.
  - **Följd för planen:** rad 1.18b i `docs/plan.md` ska ha samma D-id som
    rad 1.18b i avsnitt 11 (`d-id`). Frågan om `kostnad` står som F13 i
    `docs/decisions.md`, besvarad 2026-11-30 med (a).
  - (påverkat av lärdom: ja, LARDOMAR.md 2026-11-20 om ersatta beslut
    som ligger kvar (varje träff märkt med A18 och A19); 2026-11-29 om att
    söka det som "finns" i diffbasen (`finns`); 2026-11-25 (P5, 1.13
    andra varvet) om mätfönster där målet kan nå överkanten; "Tas en
    export eller konstant bort" (`--radius-xl`); "Ett påstående av formen
    'ingen X gör Y' står tillsammans med den sökning som skulle ha hittat
    ett motexempel" (`borta` med mönstret i specen); 2026-11-20 om
    förutsättningar som kräver användarens handling (frågan om
    `kostnad` blockerade 1.18b tills användaren svarade 2026-11-30, F13).)
- D116: `instabil` i 1.18b sparar stderr per körning och räknar
  testfilerna, och loggen gjordes om en gång mot kodcommiten 3b63c27
  (5.1, "`instabil.mjs` i 1.18b").
  - **Utfallet som utlöste beslutet:** `instabil-20261130T220134.log`
    (1.18b, `HEAD` 3b63c27) gav `KÖRNING 1 LAST 16 EXIT=1 PASSED 352
    FAILED 0 … SVIT 191821 ms fel`. JSON-filen
    `instabil/20261130T210135-1.json` hade `success: true` och
    `numFailedTests: 0`, men 32 av 45 testfiler. Körning 2–10 var `ok`,
    och loggen gav `FEL: 1` och EXIT=1. Skriptet körde sviten med
    `stdio: 'ignore'`, så orsaken syns inte. Att Vitests arbetare inte
    startade under lasten är en obekräftad gissning.
  - **Beslut:** stderr sparas i en fil per körning, varje rad får
    `FILER <n>`, och `ok` kräver 45 testfiler och 592 passerade test, så
    att en körning som tappar testfiler aldrig blir `ok` på
    `FAILED 0`. Vid `fel` skriver skriptet de saknade filerna och slutet
    av stderr. Loggen gjordes om en gång mot 3b63c27; de övriga loggarna
    gällde, eftersom ingen spårad fil ändrades. Tio gröna körningar under
    last i den nya loggen är mer än de tre gröna körningarna i rad som
    LARDOMAR kräver när orsaken inte är hittad; ger någon körning `fel`,
    är orsaken då synlig och lämnas till arkitekten.
  - **Utfall (1.18b, 2026-11-30):** `instabil-20261130T222836.log` gav
    `BASELINE … FILER 45 … ok`, tio rader `KÖRNING <i> LAST 16 EXIT=0
    PASSED 592 FAILED 0 FILER 45 … ok`, `FEL: 0` och EXIT=0. Orsaken
    till felet i den underkända loggen hittades inte, och raderna
    `SAKNADE FILER` och `STDERR` prövades inte.
  - **Bortvalt:** att godta den gamla loggen för att körning 2–10 var
    gröna (EXIT≠0 betyder ej klart); att lägga till omförsök eller
    längre tidsgräns (det skulle dölja en orsak som inte är känd); att
    spara stdout (utdatan står redan i JSON-filen, och `pipe` utan
    gräns kan avbryta `spawnSync` vid `maxBuffer`, D110); att räkna
    testfilerna ur `vite.config.ts` eller en sökning (talet 45 kommer
    från baslinjen i samma logg och koordinatorns räkning, och
    baslinjen kräver det också).
  - **Följd för planen:** D116 står på rad 1.18b i avsnitt 11 och ska
    stå på rad 1.18b i `docs/plan.md` (`d-id`).
  - (påverkat av lärdom: ja, LARDOMAR "Exit ≠ 0 av vilket skäl som
    helst … betyder ej klart, tills orsaken är hittad eller tre gröna
    körningar i rad visats"; "Varje väntan på något externt … Felmeddelandet
    tar med motpartens exitkod och stderr"; 2026-11-23 (P4, 1.8
    slutgranskning) om att hänvisa till en logg med dess fullständiga namn.)
