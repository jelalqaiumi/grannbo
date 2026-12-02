# Beslut, antaganden och öppna frågor

Specen `PROMPT-grannbo.md` är källan till sanning. Faserna (avsnitt 8) och
teknikstacken (avsnitt 1) står där och är inte öppna frågor. Här står bara
det som specen lämnar öppet, och användarens beslut som ändrar specen.

"Svårt att ändra i efterhand" betyder att en ändring kräver omskrivning av
byggd kod, git-historik eller något som redan är publicerat.

## Antaganden och beslut

### A1 – Färger: nattblått som primärfärg, dämpad terrakotta/orange som accent
- **Datum:** 2026-11-20
- **Beslut:** Specen tillåter "djup skogsgrön eller nattblå" som primärfärg
  och "en dämpad accentfärg". Vi väljer nattblått som primärfärg och en dämpad
  terrakotta/orange som accent. Färgerna sätts som design tokens och prövas
  mot WCAG AA.
- **Skäl:** Logotypen använder nattblått och orange. Samma palett i logotyp
  och gränssnitt ger ett sammanhållet varumärke.
- **Svårt att ändra i efterhand:** Nej, så länge alla färger bara finns som
  tokens i Tailwind-konfigen.
- **Uppdaterat 2026-11-20 (användarens krav: sidan ska matcha logotypens
  färger):** Värdena nedan mättes ur den dåvarande logotypens PNG
  (`K4 · Rutnätet@1x.png`) genom att räkna pixlar med System.Drawing. De
  ersatte de ungefärliga värdena som användaren först angav.
- **Uppdaterat 2026-11-23 (A15):** Sedan A15 är `grannbo-logo.png` den enda
  logotypkällan. I 1.8 jämförs färgerna mot den (loggen `farg`). Avviker
  de lämnas det tillbaka till arkitekten. Logotypen har ingen tagline
  längre, så `#475569` används bara för sekundär text och brödtext.

  | Roll | Värde i logotypen | Användning |
  |---|---|---|
  | Primär (nattblå) | `#1B2A41` | rubriker, primärknappar, mörka ytor |
  | Accent (orange) | `#E38B5C` | huset i logotypen, detaljer och ikoner |
  | Neutral ljus | `#C9D2DE` | ramar, inaktiva och låsta pass |
  | Bakgrund | `#F4F6F9` | sidans bakgrund |
  | Sekundär text | `#475569` | sekundär text och brödtext (till 2026-11-22 även taglinen, se A15) |

  Logotypens bakgrund är kall och inte "varm off-white" som specen skriver.
  Användarens krav att följa logotypen går före, så bakgrunden blir `#F4F6F9`.
  Var orange får användas avgörs av A11.

### A2 – Typsnitt: Fraunces + Inter
- **Datum:** 2026-11-20
- **Beslut:** Fraunces för rubriker och Inter för brödtext, självhostade via
  `@fontsource-variable` (enligt F5). Inget hämtas från en tredje part vid
  sidvisning.
- **Skäl:** Specen föreslår Fraunces och Inter, med max två typsnitt. Båda
  har OFL-licens, som tillåter spridning i ett publikt repo. Självhostning
  ger bättre Lighthouse-resultat och läcker inga besöksdata.
- **Svårt att ändra i efterhand:** Nej, om typsnitten bara finns som tokens.

### A3 – Logotypen ritas om som SVG
- **Datum:** 2026-11-20
- **Beslut:** Logotypen (kalender som rutnät med 3×4 rutor, där en ruta är ett
  orange hus, plus ordmärket "Grannbo") ritas om som SVG med tokenfärger.
  Byggaren mäter geometrin i den JPEG som är inbäddad i PDF:en och ritar
  SVG:n efter måtten. Färgerna kontrolleras mot PNG:n (A13).
- **Skäl:** En rasterbild blir suddig på skärmar med hög upplösning och kan
  inte färgstyras. Det finns ingen vektorkälla, så SVG:n måste ritas för hand
  efter uppmätta mått.
- **Svårt att ändra i efterhand:** Nej.
- **Delvis ersatt av A15 (2026-11-22):** SVG:n ritas fortfarande efter mått,
  men måtten tas i `grannbo-logo.png`, inte i JPEG:en i PDF:en.

### A4 – Platshållarvideo och platshållarposter
- **Datum:** 2026-11-20
- **Beslut:** Ersatt av A16 (2026-11-23). Ursprungligt beslut: Hero använder platshållarna `/web/public/media/hero-drone.webm`,
  `hero-drone.mp4` (specen kräver WebM + MP4) och `hero-poster.jpg` tills
  riktig film finns. Specen anger själv namnen på mp4-filen och postern.
  Platshållarna ska ha fri licens eller vara egna och stå i
  `docs/media-credits.md`.
- **Skäl:** Det finns ingen drönarfilm ännu.
- **Svårt att ändra i efterhand:** Nej. Filerna byts utan kodändring.

### A5 – Skärmdumpar och app-mockup är illustrativa platshållare i Fas 1
- **Datum:** 2026-11-20
- **Beslut:** "Skärmdumpar av adminpanelen" (För styrelsen) och "mockup av
  appen" (Mobilappen) är illustrativa platshållare i Fas 1. De byts mot
  riktiga skärmdumpar när adminpanelen (Fas 4) och appen (Fas 5) finns.
- **Skäl:** Adminpanelen byggs först i Fas 4 och appen först i Fas 5.
- **Svårt att ändra i efterhand:** Nej.
- **Delvis ersatt av A18 (2026-11-29):** Det blir ingen app, så app-mockupen
  och sektionen Mobilappen tas bort. Beslutet gäller bara illustrationen i
  För styrelsen, som byts mot riktiga skärmdumpar när adminpanelen (Fas 4)
  finns.

### A6 – Footerns rad om portfolioprojektet
- **Datum:** 2026-11-20
- **Beslut:** Delvis ersatt av A22. Ursprungligen: raden i footern lyder
  exakt "Grannbo är ett portfolioprojekt. Brf Solgläntan är en fiktiv
  förening." Inget namn står i footern (F1).
- **Skäl:** Användaren vill inte ha något namn i projektet. Upplysningen om att
  föreningen är fiktiv står kvar, så att ingen tror att det är en riktig
  produkt eller förening.
- **Svårt att ändra i efterhand:** Nej.

### A7 – Mobile-mappen i Fas 1
- **Datum:** 2026-11-20
- **Beslut:** Ersatt av A18 (2026-11-29). Ursprungligt beslut: `/mobile`
  skapas i Fas 1 med bara en README. Expo sätts upp i Fas 5.
- **Skäl:** Specen kräver mappen i monorepot, men appen hör till Fas 5. Ett
  tidigt Expo-projekt skulle åldras och belasta CI utan nytta.
- **Svårt att ändra i efterhand:** Nej.

### A8 – Verktygsversioner verifieras lokalt
- **Datum:** 2026-11-20
- **Beslut:** Innan något byggs kontrolleras att .NET 10-SDK finns lokalt,
  och utdata redovisas. Inget byggs i det steget. Versioner för Node, Docker
  och Expo (inför Fas 5) verifieras på samma sätt innan de skrivs in.
- **Skäl:** Regeln i `LARDOMAR.md`: "Ett kommando får skrivas in ... först när
  det har körts i den här miljön med exit 0."
- **Svårt att ändra i efterhand:** Nej.
- **Delvis ersatt av A18 (2026-11-29):** Fas 5 är struken, så Expo
  verifieras inte. Regeln gäller fortfarande för .NET, Node och Docker.

### A9 – Granskning per arbetspaket
- **Datum:** 2026-11-20
- **Beslut:** Fas 1 delas in i arbetspaket (P0–P8, och P2b om A12 kräver det)
  med flera commits i varje. `granskare` körs efter varje arbetspaket, och
  nästa paket startar först när granskarens skriftliga besked finns.
- **Skäl:** Regeln i `LARDOMAR.md`: "Nästa paket startar först när
  granskarens skriftliga besked ... om föregående paket finns." Uppgifterna i
  ett paket kan bara bedömas tillsammans.
- **Svårt att ändra i efterhand:** Nej.

### A10 – Prisplanen är ett exempel
- **Datum:** 2026-11-20
- **Beslut:** Ersatt av A19 (2026-11-29). Ursprungligt beslut: Prisplanen
  (Bas / Förening / Fastighetsägare) visas som ett exempel för en fiktiv
  produkt. Inga knappar leder till riktig betalning.
- **Skäl:** Specen säger "exempel för fiktiv produkt" och "inga riktiga
  betalningar".
- **Svårt att ändra i efterhand:** Nej.

### A11 – Orange är aldrig textfärg på ljus bakgrund
- **Datum:** 2026-11-20
- **Beslut:** Kontrasten räknades ut med WCAG-formeln i Node: `#E38B5C` mot
  `#F4F6F9` gav 2.39:1, vilket är under 3:1 även för stor text. Orange används
  därför bara till ytor och dekor på ljus bakgrund. På nattblått (`#1B2A41`)
  gav samma orange 5.58:1, så där är den tillåten som text. Text i
  accentfärg på ljus bakgrund använder `accent-700 #9A4A28` (5.73:1).
- **Skäl:** Specen kräver WCAG AA-kontrast.
- **Svårt att ändra i efterhand:** Nej.

### A12 – Användaren installerar Docker Desktop själv
- **Datum:** 2026-11-20
- **Beslut:** Användaren installerar Docker Desktop själv. Användaren sa
  2026-11-20: "ok, jag installerar Docker". Uppgift 1.4 bockas inte av förrän
  `docker compose up` har körts. Finns Docker inte när 1.3 är klar blir 1.4
  ett eget paket (P2b), enligt beslutet i `docs/plan.md` under "Arbetsgång".
- **Skäl:** Specen kräver Docker Compose för lokal utveckling. Docker saknades
  när detta skrevs. Det är ingen öppen fråga, eftersom användaren redan har
  svarat.
- **Svårt att ändra i efterhand:** Nej.

### A13 – Logotypkälla: inbäddad JPEG för formen, PNG för färgerna
- **Datum:** 2026-11-20
- **Beslut (koordinatorns beslut):** `K4 · Rutnätet.pdf` på användarens
  skrivbord innehåller inga banor, bara en inbäddad JPEG i 1560×1080. Den
  har tre gånger PNG:ns upplösning och är facit för formen. Byggaren mäter
  geometrin i den och ritar SVG:n i uppgift 1.8 efter måtten.
  `K4 · Rutnätet@1x.png` är facit för färgerna (A1). Det finns ingen
  vektorkälla.
- **Skäl:** JPEG:en har högst upplösning och ger därför säkrast mått. Den är
  komprimerad med förluster, så dess färger är mindre pålitliga än PNG:ns.
  Färgvärdena i A1 mättes ur PNG:n.
- **Svårt att ändra i efterhand:** Nej.
- **Ersatt av A15 (2026-11-22):** `grannbo-logo.png` är källa för både form
  och färg.

### A14 – Taglinen följer logotypkällan
- **Datum:** 2026-11-22
- **Beslut (användarens beslut):** Taglinen är "Bokning för föreningar och
  fastigheter", ordagrant som i den inbäddade JPEG:en i logotypens PDF.
  Användaren beslutade 2026-11-22 att källans text gäller. Genomförandet
  står i `docs/ARKITEKTUR.md` 4.5 och D64.
- **Skäl:** Texten i specen och koden kom inte från källbilden, och inget
  beslut motiverade skillnaden.
- **Svårt att ändra i efterhand:** Nej.
- **Ersatt av A15 (2026-11-22):** Den nya källan har ingen tagline, så
  logotypen får ingen tagline.

### A15 – En enda logotypkälla: `grannbo-logo.png`
- **Datum:** 2026-11-22
- **Beslut (användarens beslut):** Filen `grannbo-logo.png` på användarens
  skrivbord (`%USERPROFILE%\OneDrive\Desktop\grannbo-logo.png`) är den enda
  källan för logotypen, för både form och färg. Den gäller i stället för
  JPEG:en i `K4 · Rutnätet.pdf` (formen, A13) och `K4 · Rutnätet@1x.png`
  (färgerna, A13).
  - **Filen:** 1706×400 px, PNG RGBA med genomskinlig bakgrund, 42860 byte.
    SHA256 börjar med `e379c6729460a151` (enligt koordinatorn).
  - **Layouten:** liggande. Märket står till vänster och ordmärket "Grannbo"
    till höger.
  - **Ingen tagline.** Logotypen får därför ingen tagline, och A14 gäller inte
    längre.
  - **Märket:** motivet är detsamma som förut (kalender som rutnät med två
    ringar, ett orange hus och en ljus ruta). Mått, hörnradier och
    proportioner mäts om i den nya filen.
  - **Genomförandet:** `docs/ARKITEKTUR.md` 4.5 och D69–D72.
- **Skäl:** Användaren valde filen. En enda källa för form och färg tar bort
  frågan om vilken fil som gäller för vad. Bilden är förlustfri och har
  alfakanal, så kanterna kan mätas utan att bakgrunden skattas.
- **Svårt att ändra i efterhand:** Nej.

### A16 – Hero-videon är användarens egen film
- **Datum:** 2026-11-23
- **Beslut (användarens beslut):** Hero använder användarens video
  `%USERPROFILE%\OneDrive\Desktop\14452037_3840_2160_50fps.mp4`
  (157 842 483 byte, 3840×2160, 50 fps, enligt koordinatorn). Videon loopar.
  Den ersätter platshållarvideon och platshållarpostern i A4.
  - **Postern:** första bildrutan i den färdiga videon.
  - **Källa och licens:** anges inte, på användarens begäran ("ta inte med
    det, ta med videon bara"). Ursprunget är "användarens egen fil", och
    användaren ansvarar för rätten att använda den.
  - **Originalet checkas inte in.** Bara de konverterade filerna
    `hero-drone.webm`, `hero-drone.mp4` och `hero-poster.jpg` checkas in.
  - **Genomförandet:** `docs/ARKITEKTUR.md` 7.1, avsnitt 8 och D81
    (uppgift 1.12).
- **Skäl:** Användaren har en riktig film och vill använda den i stället för
  en platshållare.
- **Svårt att ändra i efterhand:** Delvis. Filerna kan bytas utan
  kodändring, men det som en gång publicerats i git-historiken ligger kvar.

### A17 – "Logga in" i stället för demo på landningssidan
- **Delvis ersatt av A28 (2026-12-01):** knappen "Testa demon" kommer
  tillbaka; "Logga in" står kvar.
- **Datum:** 2026-11-24
- **Beslut (användarens beslut):** "De ska inte finnas demo. de ska finnas
  logga in bara."
  - Sidan `/demo` och knappen "Testa demon" tas bort överallt på
    landningssidan. `/demo` ger sidan "Sidan finns inte".
  - Knappen "Logga in" ersätter dem, som huvudknapp i heron och i
    sidhuvudet till höger om logotypen. Det ersätter beskedet 2026-11-23
    att sidhuvudet bara har logotypen (D87).
  - "Logga in" har ingen länk än (användarens val "Ingen länk än"): knappen
    visas men är inaktiv tills inloggningen byggs i Fas 3.
  - "Minska rörelse" och långsam anslutning ger fortfarande bara postern i
    heron (användarens val att behålla det).
  - **Genomförandet:** `docs/ARKITEKTUR.md` D93 (uppgift 1.12 andra
    varvet).
- **Skäl:** Användarens önskan. Specens "Testa demon" (landningssidan,
  avsnitt 6) gäller inte längre.
- **Svårt att ändra i efterhand:** Nej.

### A18 – Ingen mobilapp
- **Datum:** 2026-11-29
- **Beslut (användarens beslut):** "Plocka bort de, de kommer ingen
  mobilapp." Användaren valde "Allt om appen".
  - Sektionen Mobilappen på startsidan (1.16) tas bort.
  - Frågan "Finns det en app?" (`appen`) tas bort ur Vanliga frågor (1.18).
  - Fas 5, alltså själva appen, stryks ur planen. Mappen `/mobile`, som
    bara har en README om Expo-appen i Fas 5 (A7), tas bort.
  - Inget annat på startsidan får lova en app, till exempel länkar i
    footern (1.19), metatexter (1.21) eller andra texter.
  - För styrelsen behåller sin illustration (A5).
  - **Genomförandet:** uppgift 1.18b i `docs/plan.md`, specad av arkitekten
    i `docs/ARKITEKTUR.md`.
- **Skäl:** Användarens beslut. Specens Fas 5 och sektionen Mobilappen på
  landningssidan gäller inte längre.
- **Svårt att ändra i efterhand:** Nej. Koden som tas bort ligger kvar i
  git-historiken och kan tas tillbaka.

### A19 – Ingen prisplan
- **Ersatt av A25 (2026-12-01).**
- **Datum:** 2026-11-29
- **Beslut (användarens beslut):** "ta bort prisplan."
  - Sektionen Prisplan på startsidan (1.17) tas bort, med innehållet från
    F6 och märket "Exempel" (A10).
  - Inget annat på startsidan får hänvisa till prisplanen, till exempel
    svaret på "Kostar det något?" (`kostnad`) i Vanliga frågor, länkar i
    footern (1.19) och metatexter (1.21).
  - Kravet att sidan inte har några riktiga betalningar gäller fortfarande.
  - **Genomförandet:** uppgift 1.18b i `docs/plan.md`, tillsammans med A18,
    specad av arkitekten i `docs/ARKITEKTUR.md`.
- **Skäl:** Användarens beslut. Specens prisplan på landningssidan gäller
  inte längre.
- **Svårt att ändra i efterhand:** Nej. Koden som tas bort ligger kvar i
  git-historiken och kan tas tillbaka.

### A20 – Diskretare pausknapp i heron
- **Datum:** 2026-11-29
- **Beslut (användarens beslut):** Pausknappen för bakgrundsvideon i heron
  ligger kvar, men görs diskretare: en liten, halvgenomskinlig ikon i ett
  hörn av videon.
  - Knappen behövs för att WCAG 2.2.2 (Paus, stopp, dölj) ska vara
    uppfyllt, eftersom videon startar själv och loopar (A16).
  - Kraven som står kvar: knappen syns tydligt vid fokus, har ett
    tillgängligt namn och klarar kontrastkravet för icke-textinnehåll,
    3:1 (WCAG 1.4.11).
  - Storlek, placering och kontrast bestämmer arkitekten.
  - **Genomförandet:** uppgift 1.18c i `docs/plan.md`, specad av arkitekten
    i `docs/ARKITEKTUR.md`.
- **Skäl:** Användarens önskan att knappen ska synas mindre.
- **Svårt att ändra i efterhand:** Nej.

### A21 – BankID först: Fas 2 och Fas 3 före resten av Fas 1
- **Datum:** 2026-11-29
- **Beslut (användarens beslut):** "Bygg vidare så att jag kan fixa
  BankID-delen så att alla kan logga in med det på sidan." Användaren valde
  "BankID först".
  - Ny ordning: 1.18b och 1.18c, sedan Fas 2 (backend och databas), sedan
    Fas 3 (inloggning med BankID), sedan resten av Fas 1 (1.19–1.24), och
    sist Fas 4 och Fas 6.
  - Fas 3 ska ge riktig BankID-inloggning för alla på sidan, inte bara
    testmiljön. Hur det ordnas avgör användaren i F12. Testmiljön kan
    byggas utan avtal.
    Ändrat av F12 (c), 2026-11-30: Fas 3 byggs tills vidare bara mot
    testmiljön, och den riktiga inloggningen tas när användaren har ett
    avtal.
  - Fas 1 räknas som klar först när 1.19–1.24 är klara, alltså efter
    Fas 3.
  - **Genomförandet:** ordningen i `docs/plan.md`. Fas 2 och Fas 3 bryts
    ner i arbetspaket när 1.18b och 1.18c är planerade och F11 respektive
    F12 är besvarade. F11 och F12 besvarades 2026-11-30.
- **Skäl:** Användarens önskan att inloggningen ska finnas så tidigt som
  möjligt. Specens ordning (Fas 1 före Fas 2) gäller inte längre.
- **Svårt att ändra i efterhand:** Nej. Ordningen kan ändras igen, så länge
  inget paket är påbörjat.

### A22 – Grannbo blir en riktig SaaS-produkt för flera föreningar
- **Datum:** 2026-12-01
- **Beslut (användarens beslut):** "Vi ska göra grannbo till en saas
  tjänst." Användaren valde:
  - Ändrat av A24–A26 samma dag: självregistrering och prisplan med
    provperiod ingår.
  - **Flera föreningar (multi-tenant):** Grannbo hanterar många föreningar
    i samma system. Varje förening har egna lägenheter, lokaler, regler och
    styrelse. Självregistrering av föreningar och betalning/prisplan valdes
    inte nu, så A19 (ingen prisplan) gäller.
  - **Riktig produkt, inte portfolioprojekt:** texterna om att Grannbo är
    ett portfolioprojekt tas bort (A6 delvis, svaret på `kostnad` i F13,
    footern i 1.19, metatexterna i 1.21). Brf Solgläntan finns kvar som
    demoförening för demo-inloggningen och ska fortfarande märkas som demo,
    så att ingen tror att den är en riktig förening.
- **Följder som arkitekten och projektledaren tar upp:** domänmodellen i
  avsnitt 14 får föreningen som gräns för all data; texterna på
  landningssidan som säger "portfolioprojekt" eller "går inte att betala"
  skrivs om i ett eget paket; en riktig produkt kräver till sist riktig
  BankID (avtal), en integritetspolicy för personnummer och en driftmiljö
  (Fas 6), se A23.
- **Svårt att ändra i efterhand:** Ja för multi-tenant: det ska in i
  domänmodellen innan databasen byggs (2.1, 2.2).

### A23 – BankID bara mot testmiljön, och ordningen för databasen och BankID
- **Datum:** 2026-12-01
- **Beslut (användarens beslut):** "BankID ska ENDAST köras mot BankID:s
  testmiljö. Vi tecknar inget avtal med någon bank." (bekräftar F12 (c)).
  Kraven för inloggningen är användarens lista samma dag: RP API v6 mot
  `https://appapi2.test.bankid.com/rp/v6.0` med det officiella
  testcertifikatet, mTLS bara från backend; certifikat, lösenord och adress
  ur konfiguration (.env / user-secrets), aldrig i git, exempelvärden i
  `.env.example`; animerad QR-kod på dator, autostart på mobil, polling och
  svenska felmeddelanden (avbrutet, tidsgräns, fel personnummer m.m.);
  inloggat personnummer kopplas till en användare i demoföreningen, och ett
  okänt personnummer ger "Du är inte registrerad i någon förening";
  demo-inloggningen "Testa som boende" / "Testa som styrelse" står bredvid
  BankID-knappen (ersätter texterna i F10); `docs/bankid.md` om test-BankID,
  lokal körning och vad som ändras för skarp drift; tester med en mockad
  BankID-klient. Användaren vill se en sammanfattning med testresultat
  innan arbetet går vidare efter BankID.
- **Ordning (användarens val):** domänmodellen, databasen och demoföreningen
  (2.1, 2.2, 2.7) först, sedan BankID, sedan regelmotorn och
  boknings-API:t (2.3–2.6, 2.8–2.11). Ersätter ordningen i A21 för Fas 2
  och Fas 3.
- **Krock som är känd:** en riktig produkt (A22) kan inte låta riktiga
  boende logga in med test-BankID. Tills användaren tecknar avtal är
  inloggningen med BankID bara för test och demo; skarp drift kräver bara
  certifikat och adress i konfigurationen (`docs/bankid.md`).
- **Svårt att ändra i efterhand:** Nej.

### A24 – Upplägget efter boka.se, för bostadsrättsföreningar
- **Datum:** 2026-12-01
- **Beslut (användarens beslut):** "bygg den som https://boka.se/", "samma
  upplägg", "design oså". Koordinatorn sammanfattade boka.se:s publika
  upplägg (allmän bokningsplattform för alla branscher, intern och publik
  bokning, betalning vid bokning, abonnemang per kalender med provperiod,
  egen bokningssida per kund). Användaren valde av det:
  - **Bara bostadsrättsföreningar.** Grannbo blir ingen allmän plattform
    för alla branscher.
  - **Prisplan med provperiod** (A25).
  - **Föreningar registrerar sig själva** (A26).
  - Valdes inte: egen profil (logotyp och färger) per förening, publik
    bokning, betalning vid bokning, marknadsplats.
- **Inget kopieras:** boka.se:s utseende, texter, bilder, namn och grafiska
  profil används inte. Se A27.
- **Svårt att ändra i efterhand:** Nej.

### A25 – Prisplan med gratis provperiod
- **Datum:** 2026-12-01
- **Beslut (användarens beslut):** Föreningar betalar ett abonnemang, med en
  gratis provperiod och utan bindningstid. Ersätter A19. Prisplanen kommer
  tillbaka på landningssidan som en riktig prisplan, inte som ett exempel
  (A10 och F6 gäller inte). Svaret på `kostnad` (F13) skrivs om.
- **Öppet:** hur föreningarna betalar (F19). Priser, nivåer och
  provperiodens längd är avgjorda i F20 (2026-12-03).
- **Svårt att ändra i efterhand:** Nej för texterna; betalningen avgörs i
  F19.

### A26 – Föreningar registrerar sig själva
- **Datum:** 2026-12-01
- **Beslut (användarens beslut):** En styrelse kan själv skapa sin förening,
  lägga in lägenheter, lokaler och regler och bjuda in de boende. Ändrar
  A22, där självregistrering inte ingick.
- **Öppet:** hur den som registrerar en förening visar att hen får företräda
  den, och hur boende bjuds in utan e-post (F11 (b) säger att inga
  meddelanden skickas ut), se F21.
- **Svårt att ändra i efterhand:** Delvis: rollerna och flödet ska in i
  domänmodellen innan databasen byggs (2.1, 2.2).

### A27 – Designen: egen profil, samma principer
- **Datum:** 2026-12-01
- **Beslut (användarens beslut):** Grannbo behåller sin egen logotyp, sina
  färger och typsnitt (A1, A2, A11, A15). Appen och sidorna får samma
  principer som en modern bokningstjänst: ljus och luftig layout, kalendern
  i centrum och få steg till en bokning. Inget utseende, ingen text och
  ingen bild tas från boka.se eller någon annan tjänst.
- **Svårt att ändra i efterhand:** Nej.

### A28 – "Testa demon" på startsidan, direkt in i demoföreningen
- **Datum:** 2026-12-01
- **Beslut (användarens beslut):** "Sidan ska erbjuda ett demo-version."
  Användaren valde "Bara direkt demo":
  - Startsidan får knappen "Testa demon", som loggar in direkt i
    demoföreningen Brf Solgläntan, som boende eller som styrelse, utan
    registrering och utan BankID (samma demo-inloggning som A23, "Testa som
    boende" / "Testa som styrelse").
  - "Logga in" står kvar (A17). Var "Testa demon" står (heron, sidhuvudet)
    avgör arkitekten med A27:s principer.
  - Provperioden på 7 dagar (A25, F20) startas inte från knappen; den nås
    till exempel från prisplanen eller registreringen (A26).
  - Demoföreningen spärras aldrig och märks som demo (A22).
- **Följd:** A17 delvis ersatt; ändringen av startsidan blir ett eget paket
  efter inloggningen (A23), eftersom knappen kräver demo-inloggningen.
- **Svårt att ändra i efterhand:** Nej.

### A29 – Kunden och användarna: föreningen köper, boende och gäster bokar
- **Datum:** 2026-12-01
- **Beslut (användarens beslut):** "De ska vara att en fastighetsförening
  köper tjänsten och de som använder de är de som bor i lägenheterna och
  gästerna som bor där." Användaren valde:
  - **Kunden** är bostadsrättsföreningen, som köper tjänsten genom
    styrelsen (bekräftar A24; inga fastighetsägare eller hyresvärdar).
  - **Användarna** är de som bor i lägenheterna och gäster som bor där.
  - **Gäster bjuds in av lägenheten:** en boende bjuder in en gäst, till
    exempel en andrahandshyresgäst eller en besökare, som får boka på
    lägenhetens kvot under en tid som den boende anger. Gästen loggar in
    med BankID. Kvoterna gäller fortfarande per lägenhet (specen avsnitt 2),
    så gästens bokningar räknas på lägenhetens kvot.
- **Öppet:** hur inbjudan når gästen när inga e-postmeddelanden skickas
  (F11 (b)), samma fråga som för de boende i F21.
- **Svårt att ändra i efterhand:** Delvis: rollen gäst och inbjudningar med
  tidsgräns ska in i domänmodellen innan databasen byggs (2.1, 2.2).

### A30 – Specen granskas per uppgift i Fas 2 och Fas 3
- **Datum:** 2026-12-01
- **Beslut (användarens beslut):** Efter att arkitekturen för Fas 2 och
  Fas 3 (uppgift 2.0) gått tillbaka två gånger, mest för detaljer i BankID
  och gästinbjudan, valde användaren "Granska per uppgift". Arkitekten
  rättar först det som gäller nästa uppgift, granskaren godkänner specen
  för den uppgiften, och byggaren börjar. Övriga anmärkningar rättas och
  granskas före respektive uppgift, och ingen uppgift byggs innan dess
  spec är godkänd.
- **Ersätter:** kravet att hela 2.0 är godkänd innan 2.1 startar (plan.md,
  rad 2.0).
- **Svårt att ändra i efterhand:** Nej.

## Frågor

### F1 – Namnet i footern
- **Datum:** 2026-11-20
- **Fråga:** Vilket namn ska stå i stället för "[mitt namn]" i specens rad för
  footern?
- **Skäl:** Specen har en platshållare, och namnet får inte hittas på.
- **Svårt att ändra i efterhand:** Delvis, eftersom ett namn ligger kvar i en
  publicerad git-historik.
- **Besvarad 2026-11-20:** Inget namn i footern. Raden blir "Grannbo är ett
  portfolioprojekt. Brf Solgläntan är en fiktiv förening." (A6).

### F2 – Vilken logotypfil gäller
- **Datum:** 2026-11-20
- **Fråga:** Är det `K4 · Rutnätet@1x.png` eller `Grannbo logo.png` (båda på
  användarens skrivbord) som gäller? Finns logotypen i större upplösning
  eller som vektorfil?
- **Skäl:** Behövs i uppgift 1.8. Färgvärdena för A1 läses också ur filen.
- **Besvarad 2026-11-20:** Användaren valde K4-logotypen. Det finns ingen
  vektorfil. `K4 · Rutnätet.pdf` innehåller bara en inbäddad JPEG i
  1560×1080, alltså tre gånger PNG:ns upplösning, och den är facit för
  formen. PNG:n är facit för färgerna (A13). PNG:n kopieras till repot som
  referens i uppgift 1.8.
- **Svårt att ändra i efterhand:** Nej.
- **Nytt svar 2026-11-22 (A15):** Användaren valde `grannbo-logo.png` som
  enda källa för form och färg.

### F3 – "Klar när" för faserna 3–6
- **Datum:** 2026-11-20
- **Fråga:** Specen anger "Klar när" bara för Fas 1 och Fas 2. Vilka
  kriterier gäller för Fas 3–6?
- **Skäl:** Användaren vill stanna och godkänna efter varje fas, och det
  kräver mätbara kriterier. Behöver besvaras senast när respektive fas
  planeras. Blockerar ingenting i Fas 1.
- **Svårt att ändra i efterhand:** Nej.
- **Ändrat 2026-11-29 (A18):** Fas 5 är struken, så frågan gäller Fas 3, 4
  och 6.
- **Ändrat 2026-11-29 (A21):** Fas 3 kommer direkt efter Fas 2, så "Klar
  när" för Fas 3 behövs när Fas 3 planeras, efter Fas 2.

### F4 – Fjärrepo för CI och vad som checkas in
- **Datum:** 2026-11-20
- **Fråga:** Finns det ett GitHub-repo som projektet ska pushas till, så att
  CI (uppgift 1.6) kan köras på riktigt? Ska `LARDOMAR.md` och agentfilerna
  finnas i det publika repot?
- **Skäl:** Specen kräver GitHub Actions på varje PR, och det går inte att
  verifiera utan ett fjärrepo. Det som en gång har publicerats för
  rekryterare går inte att ta tillbaka.
- **Svårt att ändra i efterhand:** Ja, för det som redan är publicerat.
- **Besvarad 2026-11-20:** Repot är `https://github.com/jelalqaiumi/grannbo.git`
  (remote `origin`). `LARDOMAR.md` har ersatts av en destillerad version med
  bara generella arbetssätt, och den checkas in. Originalet heter
  `LARDOMAR.arkiv.md`, ligger kvar lokalt och står i `.gitignore`.

### F5 – Licensen för General Sans
- **Datum:** 2026-11-20
- **Fråga:** Tillåter ITF Free Font License att typsnittsfilerna ligger i ett
  publikt repo?
- **Besvarad 2026-11-20 (koordinatorns beslut):** General Sans väljs bort.
  **Fraunces** (OFL) används för rubriker och **Inter** (OFL) för brödtext,
  båda via `@fontsource-variable` (A2). Båda licenserna tillåter uttryckligen
  spridning, så licensfrågan behöver aldrig avgöras.
- **Svårt att ändra i efterhand:** Nej, eftersom typsnitten bara ligger i
  tokens.

### F6 – Prisplanens innehåll
- **Datum:** 2026-11-20
- **Besvarad 2026-11-20 (koordinatorns beslut):** Arkitektens förslag gäller:
  - Bas: 490 kr/mån, upp till 30 lägenheter, alla lokaler.
  - Förening: 990 kr/mån, upp till 150 lägenheter, BankID och mobilapp med
    notiser.
  - Fastighetsägare: "Pris på förfrågan", flera föreningar och gemensam
    administration.

  Sektionen märks tydligt som ett exempel för en fiktiv produkt, och inga
  knappar leder till betalning (A10).
- **Svårt att ändra i efterhand:** Nej.
- **Ersatt av A19 (2026-11-29):** Prisplanen tas bort, så innehållet ovan
  används inte längre.

### F7 – Riktig drönarfilm och riktiga foton
- **Datum:** 2026-11-20
- **Besvarad 2026-11-20 (koordinatorns beslut):** Fas 1 använder
  egenproducerade platshållare. ffmpeg fanns inte installerat
  (`ffmpeg: command not found`), så platshållarvideon genereras med
  devberoendet `ffmpeg-static`. Beslutet att inte installera någon programvara
  i systemet gäller bara ffmpeg. Docker installeras av användaren (A12).
  Licensierade foton och riktig film kan bytas in senare utan kodändringar.
- **Svårt att ändra i efterhand:** Nej.
- **Delvis ersatt av A16 (2026-11-23):** hero-videon och postern är
  användarens egen film, inte egenproducerade platshållare. Lokalbilderna och
  `og-image.jpg` är fortfarande egenproducerade.

### F8 – Ska specen och agentfilerna checkas in
- **Datum:** 2026-11-20
- **Besvarad 2026-11-20 (koordinatorns beslut):** Nej, tills vidare.
  `PROMPT-grannbo.md`, `.claude/` och `LARDOMAR.arkiv.md` står i
  `.gitignore`. Det är lätt att lägga till dem senare, men det går inte att
  ta bort dem ur en publicerad historik.
- **Svårt att ändra i efterhand:** Ja, åt ena hållet. Därför är "ut"
  standardvalet.

### F9 – Ordmärkets typsnitt
- **Datum:** 2026-11-22
- **Fråga:** Vilket typsnitt, och vilken vikt, har ordmärket "Grannbo" i
  `grannbo-logo.png`?
  - Ordmärket är en fet sans-serif. Det går inte att avgöra ur bilden vilket
    typsnitt det är.
  - Det är inte Fraunces, som 4.3 i `docs/ARKITEKTUR.md` hittills angav för
    ordmärket.
  - Svarsalternativ:
    - (a) Typsnittets namn och licens. Det måste få självhostas, enligt A2.
      Finns det som `@fontsource`-paket blir det ett nytt beroende.
    - (b) Inter, som redan finns i projektet, godtas i den vikt som ligger
      närmast. Ordmärket blir då en avvikelse från källan.
    - (c) Användaren lämnar ordmärket som vektor (SVG eller PDF med banor).
- **Skäl:** Ordmärket är text i SVG:n (D69), och dess mått beror på typsnittets
  mått. Svaret behövs för att ordmärket i 1.8 ska kunna specificeras och
  mätas. Märket, favicon och mätningen kan byggas innan frågan är besvarad.
- **Blockerade:** att 1.8 blev klar. 1.5b och 1.19 använder `Logo` och
  kommer efter 1.8 i planen.
- **Svårt att ändra i efterhand:** Nej.
- **Besvarad 2026-11-23 (användarens beslut):** Ordmärket sätts i Inter,
  fet, från det självhostade paketet `@fontsource-variable/inter` som redan
  finns, i den vikt som ligger närmast bilden. Inget nytt typsnittspaket.
  Hur vikten fastställs står i `docs/ARKITEKTUR.md` 5.1, "Ordmärket"
  (D72).

### F10 – Gäller A17 också demo-inloggningen i Fas 3
- **Datum:** 2026-11-24
- **Fråga:** Specen (avsnitt 4.2 och Fas 3) kräver en demo-inloggning med
  knapparna "Logga in som boende" och "Logga in som styrelse", eftersom
  rekryterare inte har test-BankID. A17 tar bort demon på landningssidan.
  Ska inloggningssidan i Fas 3 ändå ha de två demoknapparna?
  - (a) Ja: A17 gäller bara landningssidan, och Fas 3 följer specen.
  - (b) Nej: bara BankID i Fas 3.
- **Standard tills frågan är besvarad:** (a). Fas 1 påverkas inte, men
  svaret i Vanliga frågor (`logga-in`, 1.18) nämner inga demoknappar förrän
  frågan är besvarad (`docs/ARKITEKTUR.md` 7.7, D93).
- **Blockerade:** inget i Fas 1. Fas 3 och texten i 7.7 kan behöva ändras.
- **Svårt att ändra i efterhand:** Nej.
- **Besvarad 2026-11-24 (användarens beslut):** "Behåll demoknapparna",
  alltså (a). A17 gäller bara landningssidan, som säger "Logga in" och inte
  länkar till någon demo. Inloggningssidan i Fas 3 följer specen: BankID
  plus "Logga in som boende" och "Logga in som styrelse". Svaret i Vanliga
  frågor (`logga-in`, 1.18) nämner demo-inloggningen
  (`docs/ARKITEKTUR.md` 7.7, D93).

### F11 – Hur ska de boende få påminnelser och besked, nu när appen är borta
- **Datum:** 2026-11-29
- **Fråga till användaren:** Appen skulle skicka push-notiser, till exempel
  en påminnelse 30 minuter innan passet, ett besked när ett tvättpass blir
  ledigt och ett besked när styrelsen har godkänt en bokning av
  festlokalen. Styrelsen skulle också kunna skicka utskick till alla
  boende. Utan app (A18) finns inga push-notiser. Hur vill du att det ska
  fungera?
  - (a) E-post. Grannbo skickar påminnelser, besked och utskick som e-post.
    Det kräver en tjänst som skickar e-post, och den kan kosta pengar.
  - (b) Bara på webbsidan. Den boende ser beskeden när hen loggar in, till
    exempel under "Mina bokningar". Inga meddelanden skickas ut.
  - (c) Inga påminnelser eller besked alls. Styrelsens utskick visas bara
    på webbsidan.
  - (d) Något annat, som du beskriver.
- **Skäl:** Svaret avgör vad Fas 2 ska bygga i backend (till exempel om det
  behövs e-postadresser och en kö för utskick), och vad Fas 4 ska visa. Det
  går inte att hitta på en kanal.
- **Blockerar:** att Fas 2 planeras i detalj. Inget i Fas 1 (1.18b och
  1.18c) påverkas.
- **Svårt att ändra i efterhand:** Nej, så länge det avgörs innan Fas 2
  byggs.
- **Besvarad 2026-11-30 (användarens beslut):** (b) Bara på webbsidan.
  Den boende ser påminnelser och besked när hen loggar in, till exempel
  under "Mina bokningar". Inga meddelanden skickas ut, så ingen
  e-posttjänst och ingen kö för utskick behövs i Fas 2.

### F12 – Hur ska riktig BankID-inloggning ordnas
- **Datum:** 2026-11-29
- **Fråga till användaren:** För att alla ska kunna logga in med BankID på
  den riktiga sidan (A21) krävs saker som bara du kan ordna, utanför koden:
  ett avtal för BankID, ett produktionscertifikat för Grannbo som
  förlitande part (RP-certifikat), och en publik adress med HTTPS där sidan
  ligger. BankID:s testmiljö kan byggas utan avtal, så Fas 3 kan börja med
  den. Hur vill du göra med den riktiga inloggningen?
  - (a) Via en BankID-förmedlare. Du tecknar avtal med en förmedlare, som
    har certifikatet. Avtalet är oftast enklare, men det kostar en avgift,
    ofta per månad.
  - (b) Direkt mot BankID via din bank. Du tecknar avtal med en bank som
    säljer BankID för företag och får ett eget RP-certifikat. Det kräver
    oftast ett företag eller en organisation som kund.
  - (c) Bara testmiljön för nu. Fas 3 byggs mot testmiljön, och den riktiga
    inloggningen tas när du har ett avtal.

  Oavsett svar behövs också:
  - en publik adress med HTTPS (domänen grannbo.se finns i Fas 6), och
  - en integritetspolicy som säger hur personnummer behandlas (sidan
    `/integritet` görs i 1.19).
- **Skäl:** Avtal, certifikat och adress går inte att ordna i koden, och
  valet avgör hur Fas 3 byggs och i vilken ordning delarna av Fas 6 och
  1.19 måste göras.
- **Blockerar:** att Fas 3 planeras i detalj. Fas 2 påverkas inte.
- **Svårt att ändra i efterhand:** Delvis. Ett avtal kan ha bindningstid,
  och certifikatet är knutet till den som tecknar avtalet.
- **Besvarad 2026-11-30 (användarens beslut):** (c) Bara testmiljön för
  nu. Fas 3 byggs mot BankID:s testmiljö, och den riktiga inloggningen
  tas när användaren har ett avtal.

### F13 – Svaret på "Kostar det något?" när prisplanen är borta
- **Datum:** 2026-11-29 (ställd av arkitekten i `docs/ARKITEKTUR.md`
  avsnitt 13, D115)
- **Fråga till användaren:** A19 säger att svaret på `kostnad` i Vanliga
  frågor inte får hänvisa till prisplanen.
  - (a) Frågan står kvar med texten `Grannbo är ett portfolioprojekt, och
    det går inte att betala för något.`
  - (b) Frågan `kostnad` stryks, och Vanliga frågor får sju frågor.
- **Blockerade:** 1.18b.
- **Svårt att ändra i efterhand:** Nej.
- **Besvarad 2026-11-30 (användarens beslut):** (a). Specen för 1.18b i
  `docs/ARKITEKTUR.md` 7.12 är skriven för (a) och gäller oförändrad.

### F14 – Demoföreningens innehåll
- **Datum:** 2026-12-01 (ställd av projektledaren när Fas 2 planerades)
- **Fråga till användaren:** Hur ska demoföreningen Brf Solgläntan se ut
  (specen: "~20 lägenheter, demo-användare, bokningar de senaste och
  kommande veckorna")?
- **Blockerade:** 2.7.
- **Besvarad 2026-12-01 (användarens beslut):** 20 lägenheter, en
  tvättstuga, en bastu och en festlokal (som i 7.3). Lägenheterna
  betecknas med fyrsiffriga nummer enligt Lantmäteriets standard
  (1001–1005, 1101–1105 och så vidare). Demoanvändarna har rollnamn som
  "Boende 1101", inga påhittade personnamn. Detaljer som svaret inte
  anger (antal användare per lägenhet, antal i styrelsen, antal och
  fördelning av bokningar, lokalernas beskrivningar) avgör arkitekten med
  D-poster, utan påhittade påståenden om riktiga personer eller företag.

### F15 – Vilka besked visas på webbsidan
- **Datum:** 2026-12-01
- **Fråga till användaren:** Specen har fem notiser (påminnelse 30
  minuter innan passet, "ett tvättpass har blivit ledigt i dag", "nu kan
  du boka för nästa vecka" som kan stängas av, festlokalen godkänd eller
  avslagen, utskick från styrelsen). Med F11 (b) syns de bara på
  webbsidan. Ska alla fem finnas, och ska något gå att stänga av?
- **Blockerar:** att Fas 4 planeras. Inget i Fas 2.
- **Svårt att ändra i efterhand:** Nej.

### F16 – Dam, Herr och Gemensamt i bastun
- **Datum:** 2026-12-01
- **Fråga till användaren:** Är märkningen en spärr eller bara
  information, och vilka pass har vilken märkning?
- **Blockerade:** 2.5.
- **Besvarad 2026-12-01 (användarens beslut):** Bara märkning. Alla kan
  boka alla pass, och Grannbo lagrar inget kön. Märkningen varierar per
  veckodag: måndag, onsdag och fredag 16–18 Dam, 18–20 Herr och 20–22
  Gemensamt; tisdag och torsdag 16–18 Herr, 18–20 Dam och 20–22
  Gemensamt; lördag och söndag är alla pass Gemensamt. Schemat ligger i
  seed-datan (2.7).

### F17 – Festlokalens pass och kvot
- **Datum:** 2026-12-01
- **Fråga till användaren:** När börjar heldag och kväll, hur räknas "max
  1 per månad", och till vilken dag räknas ett pass som slutar 01:00?
- **Blockerade:** 2.5 och 2.6.
- **Besvarad 2026-12-01 (användarens beslut):** Heldag 10:00–01:00 och
  kväll 17:00–01:00. Kvoten räknas per kalendermånad efter passets
  startdatum. Ett pass som slutar 01:00 räknas till dagen det börjar.
  Det som svaret inte anger (vilka dagar passen finns och hur "högst 3
  mån fram" och "minst 7 dagar innan" räknas) avgör arkitekten med
  D-poster.

### F18 – "Städkontroll efteråt" för festlokalen
- **Datum:** 2026-12-01
- **Fråga till användaren:** (a) Styrelsen markerar i adminpanelen (Fas 4)
  att lokalen är kontrollerad, utan ny status; (b) en egen status eller ett
  krav som påverkar nästa bokning; (c) stryks.
- **Standard tills frågan är besvarad:** domänmodellen har specens fem
  statusar.
- **Blockerar:** inget i Fas 2.

### F19 – Hur betalar föreningarna abonnemanget
- **Datum:** 2026-12-01
- **Fråga till användaren:** (a) Faktura som du skickar själv utanför
  Grannbo; (b) kortbetalning i Grannbo via en betaltjänst (t.ex. Stripe),
  som kräver ett avtal och ett företag; (c) bestäms senare, och
  provperioden byggs först.
- **Blockerar:** paketen för abonnemang och betalning.
- **Besvarad 2026-12-01 (användarens beslut):** (c) Betalningen bestäms
  senare. Provperioden byggs först, utan betalning. Domänmodellen ska klara
  att betalning läggs till senare utan ny grundstruktur.

### F20 – Priser, nivåer och provperiod
- **Datum:** 2026-12-01
- **Fråga till användaren:** Vilka prisnivåer, vilka priser och hur lång
  provperiod? Ska ideella föreningar ha rabatt?
- **Blockerar:** prisplanen på landningssidan och abonnemangen.
- **Delvis besvarad 2026-12-01 (användarens beslut):** "Prov period i 7
  dagar och sen avslutas demo versionen automatiskt." Provperioden är 7
  dagar och slutar automatiskt. Då spärras föreningen: ingen kan boka, och
  styrelsen ser ett besked om att provperioden är slut. Datan sparas, så att
  föreningen kan fortsätta när betalning finns (F19). När datan raderas
  avgörs senare. Fortfarande öppet: prisnivåer, priser och rabatt för
  ideella föreningar.
- **Delvis besvarad 2026-12-01 (användarens beslut):** "Ingen rabatt, en
  prisnivå per lägenhet." En enda prisnivå, och priset räknas per lägenhet i
  föreningen. Ingen rabatt, inte heller för ideella föreningar. Fortfarande
  öppet: priset per lägenhet, per månad eller per år, och om moms ingår.
- **Besvarad 2026-12-03 (användarens beslut, ersätter "en prisnivå per
  lägenhet" ovan):** "Under 10 lägenheter ska priset vara 490 kr, under 15
  lägenheter 699 kr och över 15 lägenheter ska det stå kontakta oss för en
  offert." Förtydligat i frågor samma dag: priset är fast per månad för hela
  föreningen, inklusive moms, och gränserna är
  - 1–10 lägenheter: 490 kr/mån inkl. moms;
  - 11–15 lägenheter: 699 kr/mån inkl. moms;
  - 16 lägenheter eller fler: inget pris visas, i stället "Kontakta oss för
    en offert".
  Ingen rabatt gäller fortfarande. Provperioden (7 dagar) gäller alla nivåer.
  Hur en förening med 16+ lägenheter kontaktar oss (formulär, e-post) och om
  den kan starta provperioden själv avgörs när prisplanen (1.18f) och
  självregistreringen specas.

### F21 – Registrering av förening och inbjudan av boende
- **Datum:** 2026-12-01
- **Fråga till användaren:** Hur visar den som registrerar en förening att
  hen får företräda den (till exempel organisationsnummer och BankID), och
  hur bjuds de boende in när inga e-postmeddelanden skickas (F11 (b)): en
  kod eller länk som styrelsen delar ut, eller e-post bara för inbjudan?
  Samma fråga gäller gästerna som en boende bjuder in (A29).
- **Delvis besvarad 2026-12-01 (användarens beslut):** "Kod eller länk som
  delas själv." Inbjudan till boende (från styrelsen) och till gäster (från
  en boende) är en kod eller länk som Grannbo visar för den som bjuder in,
  och som den personen delar själv, till exempel via sms eller på en lapp.
  Grannbo skickar ingenting (F11 (b) gäller). Fortfarande öppet: hur den
  som registrerar en förening visar att hen får företräda den.
- **Blockerar:** paketet för självregistrering.

### F22 – "Klar när" för Fas 3
- **Datum:** 2026-12-01 (ställd av arkitekten)
- **Besvarad 2026-12-01 (användarens beslut):** Arkitektens förslag: alla
  tester gröna lokalt och i CI; K42 mot BankID:s testmiljö med användarens
  testcertifikat; K44, inloggning med användarens eget test-BankID,
  bekräftad av användaren; och sammanfattningen med testresultat som A23
  kräver. Besvarar också F3 för Fas 3.
- **Ändrat 2026-12-01 efter granskningen av 2.0:** K44 kunde inte utföras
  mot `npm run dev` med autostart på mobilen. K44 görs nu i två steg: QR-kod
  från datorns webbläsare på `localhost`, skannad med test-BankID i
  telefonen, och autostart på datorn med BankID Security Application
  inställd för testmiljön. Användaren installerar den (användarens svar
  2026-12-01). Autostart på mobilen prövas i Fas 6, när sidan har en publik
  HTTPS-adress (`docs/ARKITEKTUR.md` 15.15).

### F23 – Får en gäst avboka andras bokningar
- **Datum:** 2026-12-01 (ställd av arkitekten, A29)
- **Besvarad 2026-12-01 (användarens beslut):** Nej. En gäst får bara
  avboka bokningar som gästen själv har gjort, inom sin tid. Arkitektens
  antagande (alla lägenhetens bokningar) gäller inte.

### F24 – Vem står som ansvarig i integritetspolicyn
- **Datum:** 2026-12-01 (ställd av projektledaren)
- **Fråga till användaren:** Nu när Grannbo är en produkt (A22) måste
  integritetspolicyn (1.19) ange vem som ansvarar för personuppgifterna och
  hur man kontaktar den. Inget personnamn får stå på sidan. Vilket
  företagsnamn eller organisationsnummer och vilken kontaktadress ska stå
  där (till exempel hej@grannbo.se)?
- **Blockerar:** 1.19.

### F25 – Det användaren själv gör för BankID i Fas 3
- **Datum:** 2026-12-01
- **Förutsättning som kräver användarens handling:** (1) skaffa ett
  test-BankID (bankid.com/utvecklare/test) och ange dess personnummer i
  `.env` för en demoanvändare (D136); (2) ladda ner BankID:s officiella
  testcertifikat för förlitande part och CA-certifikatet till
  `secrets/bankid/`, som git ignorerar (`*.p12` och `secrets/` i
  `.gitignore`); (3) logga in med sitt test-BankID och bekräfta K44 i två
  steg (QR-kod med telefonen, autostart på datorn); (4) installera BankID
  Security Application på datorn, inställd för testmiljön, för steg 2 i K44
  (F22).
- **Blockerar:** bara 3.8 (K42 behöver (2); K44 behöver (1), (2), (3) och
  (4)), och därmed att Fas 3 är klar (F22). 3.1–3.7 byggs, granskas och
  bockas av utan, och vid stoppet efter 3.7 (A23) avgör användaren om Fas 2,
  andra delen, får starta medan 3.8 väntar.
