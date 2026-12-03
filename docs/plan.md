# Plan: Grannbo – bokningstjänst för bostadsrättsföreningar, byggt i faserna i PROMPT-grannbo.md, utan Fas 5 (A18), som produkt för flera föreningar med självregistrering, provperiod, direkt demo och gäster (A22, A24–A29) och med BankID mot testmiljön tidigt (A21, A23)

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
  rad 1.18b). Gäller också besluten 2026-12-01: ordningen i A21 för Fas 2
  och Fas 3 och A21:s krav på riktig BankID är ersatta av A23; texterna i
  F10 för demo-inloggningen är ersatta av A23; A6 och svaret på F13 är
  delvis ersatta av A22 och A25; A19 (ingen prisplan) är ersatt av A25;
  A22:s "självregistrering valdes inte" är ändrat av A26; och A17 (ingen
  demo på startsidan) är delvis ersatt av A28. I den här filen är varje
  träff omskriven och märkt med det nya beslutet.
- **"Ett kommando får skrivas in i `docs/ARKITEKTUR.md`, README, CI eller
  `package.json` först när det har körts i den här miljön med exit 0."** Gäller
  alla "Klar när" som kräver grönt, även Compose (1.4) och Lighthouse (1.23).
- **"Den körning som redovisas ska vara den sista"** och **"Varje körning en
  agent startar har en yttre tidsgräns".**
- **"ett skapande-nummer högre än uppgiftens eget är ett fel"** (posten om
  förkrav). Därför skapade 1.5b app-skalet före heron, och Playwright
  installerades i 1.8. Kraven i 1.12 gäller bara herons egna filer.
  Uppgifterna körs inte längre i nummerordning, eftersom användaren har
  ändrat ordningen två gånger utan att numren byttes: A21 lade Fas 2 och
  Fas 3 före 1.19–1.24, och A23 lade Fas 3 mellan 2.7 och 2.3. Numren
  behölls, eftersom `docs/ARKITEKTUR.md`, loggarna och `d-id` hänvisar
  till dem. Provet görs därför i körordning, med frågan i postens
  "Varför": finns allt redan när uppgiften körs? Listan "Förkrav i Fas 2
  och Fas 3" och raderna 1.18d–1.24 visar det, och där en uppgift använder
  något från en uppgift med högre nummer som körs före den (till exempel
  2.8 och 2.9, som använder inloggningen från 3.4 och 3.5) står det
  uttryckligen. Posten från 2026-12-01 (P9, 2.0) kräver dessutom en tabell
  `fil | skapas i | ändras i` efter varje ändring av körordningen; den
  står i 14.15 ("Filer per uppgift i körordningen") i docs/ARKITEKTUR.md.
- **"Varje förutsättning som kräver att något installeras eller att användaren
  gör något skrivs som en F-fråga ... och planen anger vad som händer med
  paketordningen."** och **"Varje F-fråga som kräver användarens handling
  har i `docs/plan.md` en mening 'Tills <F> är besvarad: ...'"** (posten
  från 2026-12-01, P9, 2.0). Docker besvarades i A12. Docker Desktop
  29.9.3 fanns 2026-11-22. F11 och F12 besvarades 2026-11-30, och F14,
  F16, F17, F19, F22 och F23 2026-12-01; F20 är besvarad utom beloppet,
  och F21 utom hur föreningen styrks. Meningarna "Tills <F> är besvarad"
  för F20, F21, F24 och F25 står under "Fas 2 och Fas 3 – uppgifter", och
  de ger samma blockerade uppgifter som F-frågornas "Blockerar".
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
  står kvar (D115). Gäller också "Testa demon" i 1.18e, som ska använda
  samma demo-inloggning som knapparna på inloggningssidan (3.6, 3.7) och
  inte en kopia, och inbjudningarna i 2.14, där boende och gäster bjuds in
  med samma kod eller länk (F21).
- **"När en ny funktion tar över en gammal tas den gamla bort i samma paket"**
  och **"Tas en export eller konstant bort: sök efter det den refererade till
  och ta bort det som blivit oanvänt."** Gällde 1.18b, som tog bort
  sektionerna Mobilappen och Prisplan. `borta` gav ingen rad, och
  `borta-test` och `oforandrade` gav exakt de rader specen angav (avsnitt
  12, "Borttagningen 1.18b"). Gäller också 1.18d, som tar bort texterna om
  portfolioprojektet, och 1.18f, som lägger tillbaka en prisplan (A25).
- **"Varje ändring av sidhuvudet eller heron mäts i Chrome vid 320 px bredd
  på varje route"** och **"När ett element flyttas till en annan komponent
  eller en annan plats i JSX: skriv tabbordningen för sidan före och efter i
  specen, och lägg ett test med `user.tab()` som kräver den ordning specen
  anger."** Gällde 1.18c, som gjorde pausknappen till en skiva i ett hörn av
  videon: tabbordningen var oförändrad och kontrolleras med `user.tab()`,
  och `bredd-320` gav `ok` på alla rader för `/` och `/finns-inte`. Gäller
  också 3.7, som gör "Logga in" i heron och sidhuvudet till en länk till
  inloggningssidan, och 1.18e, som lägger till "Testa demon" i heron eller
  sidhuvudet (A28).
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
  säger `docs/ARKITEKTUR.md` (2.10) att skyddet gäller i databasen.
- **"Tidsberoende logik testas med en injicerad klocka"** och **"Kultur och
  tidszon sätts explicit"**. Gäller regelmotorn i 2.3–2.6, som enligt specen
  tar tiden via `TimeProvider` och räknar i `Europe/Stockholm`, QR-koden
  (3.3), provperiodens slut, gästens tid (2.1, 2.9) och inbjudningarnas
  giltighet (2.1, 2.14).
- **"Varje gräns testas på båda sidor och precis på gränsen."** Gäller
  provperiodens slut, inbjudningarnas giltighet och gästens första och
  sista dag (2.1, 2.9) och reglernas gränser (2.4–2.6).
- **"Varje modul som kastar eller returnerar fel har en tabell i
  `docs/ARKITEKTUR.md`"** och **"En tabell över svar för en endpoint räknar
  upp alla statuskoder koden kan ge."** Gäller regelmotorns svenska
  felmeddelanden (2.3–2.6), API:t (2.8–2.10), inloggningens felmeddelanden
  och endpoints (3.1–3.6), webbens feltabell (3.7), och 2.13 och 2.14 när
  de specas.
- **"Validera på servern även när klienten validerar. Okända fält avvisas"**,
  **"Validera hela indatan innan något skrivs."** och **"Inget undantag når
  användaren rått"**. Gäller boknings-API:t i 2.8 och 2.9, inloggningen i
  3.4 och 3.6 och inbjudningarna och registreringen i 2.14 och 2.13.
- **"Fel från disk, databas och nätverk fångas och kastas om med svensk
  text"**. Gäller anropen till BankID:s testmiljö i 3.2 och 3.4.
- **"Varje väntan i webbläsaren på något externt"** har en namngiven
  tidsgräns. Gäller väntan på BankID på inloggningssidan (3.7) och på
  demo-inloggningen från "Testa demon" (1.18e).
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
  granskarens skriftliga besked finns. Samma sak gäller Fas 2 och Fas 3
  (paketen P9–P20). Undantaget är P15 (3.8), som väntar på användaren
  (F25) och inte är en grind för något paket efter sig; se "Tills F25 är
  besvarad".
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
  struken. A19 är sedan 2026-12-01 ersatt av A25: prisplanen kommer
  tillbaka som en riktig prisplan i 1.18f.
- **Beslut (ordningen, A21 2026-11-29, för Fas 2 och Fas 3 ersatt av A23
  2026-12-01):** A21 lade Fas 2 och Fas 3 före resten av Fas 1. A23
  ändrade ordningen inom Fas 2 och Fas 3 så att BankID kommer direkt efter
  databasen och demoföreningen. Ordningen är
  1. 1.18b och 1.18c (Fas 1, första delen), klar och godkänd 2026-12-01,
  2. Fas 2, första delen: 2.0 (arkitekturen för Fas 2 och Fas 3), 2.1,
     2.2 och 2.7 (domänmodellen, databasen och demoföreningen),
  3. Fas 3: 3.1–3.7 (inloggningen med BankID mot testmiljön), därefter
     stoppet för användaren (A23), och 3.8 (proven K42 och K44 mot
     testmiljön) när användaren har gjort det som F25 kräver,
  4. Fas 2, andra delen: 2.3–2.6, 2.8–2.10, 2.14, 2.11 och sist 2.13
     (regelmotorn, boknings-API:t, inbjudningarna, CI och registreringen),
  5. Fas 1, andra delen: 1.18d, 1.18e, 1.18f och 1.19–1.24,
  6. Fas 4 och sist Fas 6. Betalningen väntar på ett senare beslut
     (F19 (c)) och har ingen plats i ordningen än.

  Fas 1 räknas som klar först efter 1.24. Efter 1.18c stannade vi och
  sammanfattade Fas 1, första delen, och användaren godkände den 2026-12-01
  ("godkänt, fortsätt med Fas 2"). F11 besvarades 2026-11-30 med (b), bara
  på webbsidan: inga e-postutskick och ingen kö för utskick. F12
  besvarades samma dag med (c), och A23 (2026-12-01) bekräftade det:
  BankID körs bara mot BankID:s testmiljö, och inget avtal tecknas.
- **Beslut (stopp efter BankID, A23, och proven mot testmiljön):** När 3.7
  är godkänd av granskaren stannar vi. Användaren får en sammanfattning med
  testresultaten (alla tester för 3.1–3.7, med den mockade BankID-klienten,
  och K42 och K44 om 3.8 redan är gjord) och godkänner innan 2.3 startar.
  Är 3.8 inte gjord än, avgör användaren vid stoppet om Fas 2, andra
  delen, får starta medan 3.8 väntar. 3.8 görs när användaren har gjort det
  som F25 kräver, och Fas 3 bockas av först när 3.8 är godkänd (F22).
- **Beslut (Grannbo som produkt, A22 och A24–A29):** Grannbo blir en
  bokningstjänst bara för bostadsrättsföreningar (A24). Kunden är
  föreningen, som köper tjänsten genom styrelsen, och användarna är de
  boende och gäster som en boende bjuder in för en viss tid; gästerna
  loggar in med BankID, bokar på lägenhetens kvot och avbokar bara sina
  egna bokningar (A29, F23). Systemet har flera föreningar (A22), en
  styrelse registrerar sin förening själv och bjuder in de boende (A26),
  och föreningen betalar ett abonnemang efter en gratis provperiod på 7
  dagar (A25, F20), med en enda prisnivå och priset per lägenhet utan
  rabatt (F20). Betalningen bestäms senare (F19 (c)). Inbjudningar är en
  kod eller länk som den som bjuder in delar själv; Grannbo skickar inget
  (F21). Startsidan får knappen "Testa demon", som loggar in direkt i
  demoföreningen som boende eller som styrelse, utan registrering och
  utan BankID; "Logga in" står kvar (A28). Designen behåller Grannbos
  egen profil, med en ljus layout, kalendern i centrum och få steg till
  en bokning (A27). Planeringens följder:
  - Föreningen som gräns för all data, abonnemanget med provperioden,
    inbjudningarna och rollen gäst finns i domänmodellen (2.1) och
    databasen (2.2), enligt avsnitt 14 i `docs/ARKITEKTUR.md`. Spärren
    efter provperioden och gästernas regler byggs i bokningen (2.9), och
    styrelsen ser provperiodens slut och om föreningen kan boka i
    `GET /api/me` (3.5).
  - Inbjudningarna av boende och gäster (2.14) byggs efter
    boknings-API:t och före CI, eftersom F21 har avgjort hur de görs.
    Registreringen (2.13) ligger sist i Fas 2, efter CI (2.11), eftersom
    den väntar på resten av F21 (hur föreningen styrks) och inte ska hålla
    tillbaka resten. CI kör alla backendtester, så 2.13:s tester kommer med
    utan ändring. Sidorna för registreringen, inbjudningarna och
    provperiodens besked för styrelsen hör till Fas 4, eftersom webbappen
    byggs där.
  - Startsidan ändras i tre grannpaket först i Fas 1, andra delen:
    texterna om portfolioprojektet bort (1.18d), "Testa demon" (1.18e) och
    prisplanen tillbaka som riktig prisplan (1.18f). Skälen: A23 gav
    användarens ordning för Fas 2 och Fas 3, och den ändras inte; A28
    kräver att "Testa demon" kommer efter inloggningen, eftersom knappen
    använder demo-inloggningen (3.6); paketen hör ihop med footern (1.19)
    och metatexterna (1.21), som ska följa samma texter; och inget
    driftsätts före Fas 6, så ingen besökare ser de gamla texterna under
    tiden. 1.18f ligger sist av de tre, eftersom det enda som väntar på
    användaren (F20:s belopp) då inte stoppar de andra två. De är egna
    paket, eftersom 1.18d bara skriver om texter, 1.18e ändrar heron eller
    sidhuvudet (tabbordning och 320 px) och 1.18f lägger till en sektion.
- Efter varje fas stannar vi och sammanfattar. Användaren godkänner innan
  nästa fas planeras i detalj.

## Faser

Faserna står i den ordning de körs (A21, A23).

- [x] **Fas 1, första delen – Grund och landningssida till och med 1.18c.**
      Monorepo, Docker Compose, CI, design tokens, komponentbibliotek och
      landningssidans sektioner, med borttagningen av appen och prisplanen
      (1.18b) och den diskretare pausknappen (1.18c). Alla uppgifter till
      och med 1.18c är godkända av granskaren, den sista 2026-12-01, och
      användaren godkände fasen 2026-12-01 ("godkänt, fortsätt med Fas 2").
- [ ] **Fas 2, första delen – arkitektur, domänmodell, databas och
      demoförening (2.0, 2.1, 2.2, 2.7).** Domänmodellen och databasen har
      föreningen som gräns för all data (A22), abonnemanget med
      provperioden (A25, F19 (c), F20), inbjudningarna (A26, F21) och
      rollen gäst (A29). Demoföreningen Brf Solgläntan följer F14, F16 och
      F17 och spärras aldrig. 2.0 skickades tillbaka av granskaren
      2026-12-01 (LARDOMAR, "(P9, 2.0)"), och arkitekten har rättat punkt
      1–16 (D147–D159). Omgranskningen skickade tillbaka 2.0; enligt A30 granskas specen per uppgift, och arkitekten har rättat det som gäller 2.1 och de gemensamma tabellerna. Resten står i avsnitt 13, "Kvar före uppgift X".
- [ ] **Fas 3 – Inloggning med BankID mot testmiljön (3.1–3.8).**
      Personnumren, BankID-klienten med mTLS, QR-koden, inloggningsflödet,
      sessionen med JWT, demo-inloggningen "Testa som boende" och "Testa
      som styrelse", inloggningssidan och `docs/bankid.md` (A23, avsnitt 15
      i `docs/ARKITEKTUR.md`), och proven mot testmiljön med användarens
      certifikat och test-BankID (3.8, F25). *Klar när:* F22, som också
      besvarar F3 för Fas 3; villkoren står under "Fas 3 är klar när".
      Efter 3.7 stannar vi för användaren (A23). A21:s krav på riktig
      BankID för alla är ersatt av A23: inget avtal tecknas, och skarp
      drift kräver bara certifikat och adress i konfigurationen
      (`docs/bankid.md`).
- [ ] **Fas 2, andra delen – regelmotor, boknings-API, inbjudningar, CI och
      registrering (2.3–2.6, 2.8–2.10, 2.14, 2.11, 2.13).** *Klar när
      (specen, för hela Fas 2):* alla regeltester och samtidighetstestet går
      igenom. F11 (påminnelser och besked utan app) besvarades 2026-11-30
      med (b): påminnelser och besked visas bara på webbsidan, och inget
      skickas ut. Registreringen (2.13) väntar på resten av F21.
- [ ] **Fas 1, andra delen – 1.18d, 1.18e, 1.18f och 1.19–1.24.** Texterna
      om portfolioprojektet bort (A22), "Testa demon" på startsidan (A28),
      prisplanen tillbaka som riktig prisplan med en nivå (A25, F20; väntar
      på beloppet), footer med integritetspolicy, mediekrediter, SEO och
      meta, responsivitet, Lighthouse och README.
      *Klar när (specen):* landningssidan är responsiv, och Lighthouse ger
      ≥ 90 på Performance, Accessibility, Best Practices och SEO.
- [ ] **Fas 4 – Webbappen.** Bokningskalender per lokal, mina bokningar,
      avbokning och adminpanel (regler, godkännanden, bilduppladdning,
      utskick), med kalendern i centrum, en ljus layout och få steg till en
      bokning (A27). Dessutom sidorna för att registrera en förening (A26,
      F21), sidorna där styrelsen bjuder in boende och en boende bjuder in
      en gäst för en viss tid och ser koden eller länken att dela (A29,
      F21), och styrelsens vy med abonnemangets status, provperiodens slut
      och beskedet när föreningen är spärrad (A25, F20). *Klar när:* specen
      anger inget (F3). F11 besvarades 2026-11-30 med (b): inga
      meddelanden skickas ut, och påminnelser, besked och utskick visas på
      webbsidan. Påminnelserna och beskeden, och det de kräver i backend,
      planeras med Fas 4, eftersom det är där de visas; vilka de är avgörs
      i F15. Styrelsens godkännande av festlokalen ingår också i Fas 4, och
      städkontrollen enligt F18.
- [ ] **Betalning av abonnemanget – väntar på ett senare beslut.**
      Användaren valde F19 (c) 2026-12-01: betalningen bestäms senare, och
      provperioden byggs först utan betalning. Paketet planeras när
      användaren har bestämt betalningssätt. Domänmodellen klarar att
      betalningen läggs till utan ny grundstruktur (F19, avsnitt 14).
- **Fas 5 – Mobilappen: struken** enligt användarens beslut 2026-11-29 (A18).
  Den skulle ha haft inloggning, bokning, mina bokningar, avbokning och
  push-notiser i Expo.
- [ ] **Fas 6 – Driftsättning.** Produktionsdatabas, objektlagring + CDN,
      domän (grannbo.se), HTTPS och felövervakning (Sentry). Dessutom
      autostart av BankID på mobilen, som kräver HTTPS och en adress som
      telefonen når och därför inte kan provas lokalt (avsnitt 15.12,
      "K44, stegen"). *Klar när:* specen anger inget (F3). Skarp BankID
      ingår inte (A23); `docs/bankid.md` (3.7) beskriver vad som ändras om
      användaren tecknar avtal.

Fas 4, betalningen och Fas 6 bryts ner i arbetspaket först när fasen före
är godkänd och frågorna ovan är besvarade.

## Fas 1 – uppgifter

Uppgifterna körs i tabellens ordning, med undantagen som står i tabellen.
1.5b har samma namn som i `docs/ARKITEKTUR.md` men körs efter 1.11, eftersom
den använder `Logo` (1.8) och `EmptyState` (1.10). 1.18b och 1.18c körs
direkt efter 1.18 (A18, A19, A20). 1.18d, 1.18e, 1.18f och 1.19–1.24 körs
efter Fas 2, andra delen (A21, A23, A28).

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
| 1.12 | [x] | Hero med användarens video byggdes enligt `docs/ARKITEKTUR.md` 7.1 och "Testerna i 1.12" (D90, D91, D93, D95, D96, D97). Videon är användarens egen film (A16). Hero-filerna `hero-drone.webm`, `hero-drone.mp4` och `hero-poster.jpg` konverterades från den med `make-hero.mjs` och K31 (avsnitt 8, "Hero-videon, skriptet", D81, D91); avsnitt 8 gällde här bara hero-filerna. Originalet checkades inte in, och platshållarvideon och platshållarpostern i A4 utgick (A16). Bara postern visas vid reducerad rörelse eller långsam anslutning, och inget i heron lazy-loadas (7.1, D90). `/` använder `tone="onDark"` (D90). Andra varvet (D93): en inaktiv "Logga in" (`LoginButton`) i heron och i sidhuvudet ersatte "Testa demon" (A17); `/demo` och `DemoPlaceholderPage` togs bort, så att `/demo` ger 404-sidan; pausknappens tillstånd lades i `HeroVideo`; autoplay sätts när videon monteras; och testerna från granskningens fynd i 1.5b flyttades hit från 1.13. Tredje varvet (D95): sidhuvudet rättades så att det ryms vid 320 px, enligt 5.7 och 7.1. Efter byggarens avstämning tillkom mutationen H96 för `shrink-0` i `LOGO_LINK_BASE`, och `bredd-320.mjs` fick en ny start av preview (D96). H95 fick ett eget test i `Hero.test.tsx`, `Logga in kommer före Se hur det fungerar`, och mutationerna kördes med `timeout 240` per post och `timeout 28800` för hela körningen; en körning med EXIT=124 är ogiltig och körs om i sin helhet (D97). Mediefilerna ändrades inte, så K31 och K21 kördes inte om, och användarens godkännande av loopen gällde fortfarande. Historik: första varvet (kodcommit 3ebdf6f) underkändes i granskningen 2026-11-24, eftersom pausknappen fastnade när videon monterades om, och användaren bytte samma dag demon mot "Logga in" (A17). Andra varvet (kodcommit 0595c9e) underkändes i granskningen 2026-11-24, eftersom sidhuvudet flödade över vid 320 px (WCAG 1.4.10, D95). Tredje varvets kod är commit bcbe533 och 43115bc, och beviset kördes mot 43115bc med `KÖRDA: 94 AV 94` och 395 test som passerade. Utfallen står i avsnitt 12 (commit 8442950). Granskaren godkände 1.12 2026-11-24 (D83). Not: pausknappen gjordes diskretare i 1.18c (A20), "Logga in" blir en länk till inloggningssidan i 3.7 (A23), och "Testa demon" kommer tillbaka i 1.18e, nu som direkt inloggning i demoföreningen (A28, A17 delvis ersatt). | Byggare | Villkoren (1)–(7) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.12 är uppfyllda för tredje varvet (A16, A17, D79, D81, D82, D83, D85, D89, D90, D91, D92, D93, D95, D96, D97), bland dem att användarens godkännande av loopen gäller. Lokalbilderna kommer i 1.14 och `og-image.jpg` i 1.21. Commit gjord. |
| 1.13 | [x] | Sektionen Så fungerar det, lazy-laddad, byggdes enligt `docs/ARKITEKTUR.md` 6.9 och 7.2 och "Testerna i 1.13" (D92): tre steg med ikoner (Logga in med BankID → Välj lokal → Boka) och `LandingPage` med `LazySection`. Autoplayen och testerna från granskningens fynd i 1.5b flyttades till 1.12 andra varvet (D93). Andra varvet (D99): `LandingPage` rullar en gång vid montering till elementet vars `id` är lika med hashen (7.2), med fyra nya test i `LandingPage.test.tsx` (7.2, "Testerna i 1.13"); mutationerna S53–S58 lades till, så att m = 48; och beviset fick loggarna `detektor-prov`, `ankare`, `ankare-fore`, `d-id` och `d-id-fore` (5.1, "Bara i 1.13"). Mutationsskriptet följde reglerna från D98, och ingen post slutade med EXIT=124 (D97). Diffbasen för mutationerna var 1.12:s sista kodcommit under `web/`, 43115bc från tredje varvet (D95). Historik: första varvet (kodcommit 861ea17, `KÖRDA: 42 AV 42`) underkändes i granskningen 2026-11-25, eftersom en delad länk till `/#sa-fungerar-det` öppnade sidan högst upp och loggen för självtestet `PROBE=1` saknades (D98); första varvets bevis är ersatt. Andra varvets kod är commit 36dc8cb, och beviset kördes mot 36dc8cb med `KÖRDA: 48 AV 48` och 436 test som passerade. Utfallen står i avsnitt 12, raden "Så fungerar det 1.13". Granskaren godkände 1.13 2026-11-25 (D83). | Byggare | Villkoren (1)–(7) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.13 är uppfyllda för andra varvet (D83, D92, D93, D95, D97, D98, D99). Commit gjord. |
| 1.14 | [x] | Sektionen Lokalerna, lazy-laddad, med lokalbilderna, byggdes enligt `docs/ARKITEKTUR.md` 6.9 (`ResponsiveImage`), 7.3 och "Testerna i 1.14" (värdena enligt D28), avsnitt 8 för lokalbilderna och README:n för 1.14 (D101): kort för tvättstuga, bastu och festlokal med bild och de viktigaste reglerna, `Premises` lat i `LandingPage` efter `sa-fungerar-det`, och `make-placeholders.mjs` med skriptet `media:placeholders`. Rullningen till ankaret väntar tills inget omslag har `aria-busy="true"` och avbryts om användaren hinner rulla, tabba eller klicka först (7.3, D102). Detektorn hoppar över strängar för regel 5, och testet för P53 har en grind (D103). Andra varvet (D105): `LazySection` fick felgränsen `LoadErrorBoundary` och felrutan, `App.tsx` fick `errorElement: <RouteErrorPage />`, `RouteErrorPage.tsx` skapades och `LandingPage.tsx` fick `SCROLL_WAIT_MS`; mutationerna P67–P89 lades till, så att m = 89; K29-urvalet fick `N=7`; och beviset fick loggarna `chunkfel` och `chunkfel-fore`, där `chunkfel` bara räknade appens observatör och lyssnare (D106). Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.14" och "Mutationerna i 1.14" (D79, D82, D98), med `timeout 240` per post (D97) och datorn vaken under `mutationer` (D100). Diffbasen för mutationerna var 1.13:s sista kodcommit, 36dc8cb. Historik: byggaren stoppade det första bygget (7b2a0a9) och koden för D102 (68df7dc) i beviset. Första varvet (kodcommit affaa14, `KÖRDA: 66 AV 66`) underkändes i granskningen 2026-11-26, eftersom hela startsidan försvann när en lat chunk inte gick att hämta (D105); första varvets bevis är ersatt. Andra varvets kod är commit 4ce258c, och beviset kördes mot 822bdbe med `KÖRDA: 89 AV 89` och 535 test som passerade. Utfallen står i avsnitt 12, raden "Lokalerna 1.14" (commit ccb31e7). Granskaren godkände 1.14 2026-11-26 (D83). | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.14 är uppfyllda för andra varvet (D28, D79, D82, D83, D97, D98, D99, D100, D101, D102, D103, D105, D106). Commit gjord. |
| 1.15 | [x] | Sektionen För styrelsen, lazy-laddad, byggdes enligt `docs/ARKITEKTUR.md` 7.4 och "Testerna i 1.15", med `BoardIllustration` och `ForBoardContent` i 3.1 (D107): rubrik, ingress, listan och två illustrationer av adminpanelen i HTML/CSS utan rasterbilder. `ForBoard` laddas lat i `LandingPage` direkt efter `lokalerna`, och `content.ts` fick `BoardIllustration`, `ForBoardContent` och `FOR_BOARD`. `ankare` (D102) och `chunkfel` (D105, D106) utökades med För styrelsen. Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.15" och "Mutationerna i 1.15" (D79, D82, D98, D103), med `timeout 240` per post (D97) och datorn vaken under `mutationer` (D100). Diffbasen för mutationerna var 1.14:s sista kodcommit, 4ce258c. Koden och beviset är commit 0d35070, med `KÖRDA: 34 AV 34` och 562 test som passerade. Andra sessioner körde tester på datorn under `mutationer`; avvikelsen godtogs utan omkörning, med skälen i avsnitt 12. Utfallen står i avsnitt 12, raden "För styrelsen 1.15" (commit bbb823b). Granskaren godkände 1.15 2026-11-26 (D83). Granskarens två fynd för illustrationerna, märkta "nästa uppgift", rättades i 1.16. | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.15 är uppfyllda (D79, D82, D83, D97, D98, D100, D102, D103, D105, D106, D107). Commit gjord. |
| **P7** | | **Landningssida, del 2** | | |
| 1.16 | [x] | Sektionen Mobilappen, lazy-laddad, och den delade illustrationen byggdes enligt `docs/ARKITEKTUR.md` 7.5 med "Den delade illustrationen" och "Testerna i 1.16", med `MobileAppContent` i 3.1 (D108): rubrik, ingress och en telefonmockup i HTML/CSS med notiserna ordagrant från specens avsnitt 5. `MobileApp` laddas lat i `LandingPage` direkt efter `for-styrelsen`, och `content.ts` fick `MobileAppContent` och `MOBILE_APP`. Granskarens fynd från 1.15 och den tredje kopian rättades enligt D108: ytans innehåll och `Badge` fick `aria-hidden="true"`, och `ForBoard` och `MobileApp` använder den delade `IllustrationFigure`. `ankare` (D102) och `chunkfel` (D105, D106) utökades med Mobilappen, som i 1.15 (D107). Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.16" och "Mutationerna i 1.16" (D79, D82, D98, D103), med `timeout 240` per post (D97) och datorn vaken under `mutationer` (D100). Diffbasen för mutationerna var 1.15:s sista kodcommit, 0d35070. Koden och beviset är commit 15cfc5b, med `KÖRDA: 53 AV 53` och 590 test som passerade. Ett annat projekt belastade datorn under `mutationer`, och användaren valde att köra ändå; regeln om belastning ändrades efteråt (D109). Testet `ger upp efter 10 s om en sektion aldrig laddar` fallerade vid M16, som inte kan påverka det, och lämnades som instabilt till 1.17. Under körningen visade sig två saker i specen vara fel och rättades efteråt: `NotificationExample` fanns inte i `content.ts`, och M40–M48 blev extra-poster. Utfallen står i avsnitt 12, raden "Mobilappen 1.16". Granskaren godkände 1.16 2026-11-26 (D83). Not: sektionen togs bort i 1.18b (A18). | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.16 är uppfyllda (D79, D82, D83, D97, D98, D100, D102, D103, D105, D106, D107, D108, D109). Commit gjord. |
| 1.17 | [x] | Sektionen Prisplan, lazy-laddad, och det instabila testet från 1.16 byggdes enligt `docs/ARKITEKTUR.md` 7.6 och "Testerna i 1.17", med `PricingTier` och `PricingContent` i 3.1 (D110). Innehållet följer F6, märkt som exempel och utan betalningsväg (A10, D27), och nivåerna har ingen knapp och ingen länk (A17, D93). `Pricing` laddas lat i `LandingPage` direkt efter `mobilappen`, och `content.ts` fick `PricingTier`, `PricingContent` och `PRICING`. Det instabila testet `ger upp efter 10 s om en sektion aldrig laddar` (D109) gjordes stabilt: `Premises` laddas före grinden (D110), hela sviten fick gemensamma tidsgränser i `src/test/setup.ts` och `vite.config.ts` med testen i `src/test/setup.test.ts` (D111), och kontroller av det som sätts i en effekt görs i `waitFor` (D112). K29-urvalet blev `N=3` utan `setup.ts`, eftersom Vitest utesluter setupfiler från täckningen (D113). `ankare` (D102) och `chunkfel` (D105, D106) utökades med Prisplan (D107, D108). Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.17" och "Mutationerna i 1.17" (D79, D82, D98, D103), med loggarna `finns`, `instabil`, `instabil-fore` och `instabil-fordrojd`, `timeout 240` per post (D97), datorn vaken under `mutationer` (D100) och belastningen redovisad enligt "Tidsgränser". Diffbasen för mutationerna var 1.16:s sista kodcommit, 15cfc5b. Historik: första bygget (f0bb40f) och andra bygget (f509cfb) stoppades av `instabil`, och den första körningen mot 9dd51e5 av `k29`; deras loggar är ersatta. Kodcommiten är 9dd51e5, och beviset kördes mot 3f9b94b med `KÖRDA: 38 AV 38`, 616 test som passerade och `FAILED 0` i alla tio körningarna under last. Utfallen står i avsnitt 12, raden "Prisplan 1.17". Granskaren godkände 1.17 2026-11-29 (D83). Not: sektionen togs bort i 1.18b (A19); testmiljöns gränser och väntan i `waitFor` ligger kvar. En riktig prisplan kommer tillbaka i 1.18f (A25). | Byggare | Villkoren (1)–(8) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.17 är uppfyllda (D27, D79, D82, D83, D93, D97, D98, D100, D102, D103, D105, D106, D107, D108, D109, D110, D111, D112, D113). Commit gjord. |
| 1.18 | [x] | Sektionen Vanliga frågor, lazy-laddad, byggdes enligt `docs/ARKITEKTUR.md` 7.7 och "Testerna i 1.18", med `FaqItem` och `FaqContent` i 3.1 (D114). `content.ts` fick `FaqItem`, `FaqContent` och `FAQ` efter `PRICING`, och `Faq` laddas lat i `LandingPage` direkt efter `prisplan`. Frågorna och svaren är tabellens i 7.7, tecken för tecken. Svaret på `logga-in` nämner BankID och att den som vill prova utan BankID kan logga in som boende eller som styrelse i demoföreningen när inloggningen öppnar, som ren text i ett `<p>` utan länk och utan knapp (F10 besvarad med (a), "Behåll demoknapparna", 2026-11-24; A17, D93). `Accordion` används oförändrad med `headingLevel={3}`, alla stängda från början (6.8, D85). Testmiljöns gränser från 1.17 gällde (D111), och kontroller av det som sätts i en effekt görs i `waitFor` (D112). `ankare` (D102) utökades med Vanliga frågor och med `ny-flik-prisplan` i `1280x800`, `chunkfel` (D105, D106) med `Faq` (D107, D108, D110), och `instabil` kördes som i 1.17. Beviset kördes enligt 5.1, "Beviset för UI-paketen", "Bara i 1.18" och "Mutationerna i 1.18" (D79, D82, D91, D98, D103), med de nya loggarna `faq` och `faq-prov`, `timeout 240` per post (D97), datorn vaken under `mutationer` (D100), belastningen redovisad enligt "Tidsgränser" (D109) och samma `HEAD` för alla loggar efter commit (D113). Diffbasen för mutationerna var 1.17:s sista kodcommit, 9dd51e5. Koden och beviset är commit 1f2af1b, med `KÖRDA: 29 AV 29`, 633 test som passerade och `FAILED 0` i alla tio körningarna under last. Utfallen står i avsnitt 12, raden "Vanliga frågor 1.18". Granskaren godkände 1.18 2026-11-29 (D83). Not: frågan `appen` och hänvisningen till prisplanen i svaret på `kostnad` togs bort i 1.18b (A18, A19); svaren på `logga-in`, `vad-ar-grannbo` och `kostnad` skrivs om i 1.18d (A22, A23, A25). | Byggare | Villkoren (1)–(8) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18 är uppfyllda (D79, D82, D83, D85, D91, D93, D97, D98, D100, D102, D103, D105, D106, D107, D108, D109, D110, D111, D112, D113, D114). Commit gjord. |
| 1.18b | [x] | Mobilappen och prisplanen togs bort från startsidan och ur repot, enligt användarens beslut 2026-11-29 (A18, A19), enligt `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18b, 7.12 med "Det som finns och det som läggs till" och "Testerna i 1.18b", och 5.1 med "Bara i 1.18b", "Mutationerna i 1.18b" och "Undantag i 1.18b". `MobileApp.tsx` och `Pricing.tsx` med sina testfiler och `mobile/README.md` med mappen `/mobile` (A7) togs bort. `content.ts` och 3.1 blev utan `NotificationExample`, `MobileAppContent`, `PricingTier` och `PricingContent` och deras konstanter, `SectionId` utan `'mobilappen'` och `'prisplan'`, och `tokens.css`, 4.4 och 4.6 utan `--radius-xl` (D115). Vanliga frågor laddas direkt efter För styrelsen och har åtta frågor (7.7): frågan `appen` ströks, och frågan om `kostnad`, som användaren besvarade 2026-11-30 med (a) (F13), står kvar med svaret `Grannbo är ett portfolioprojekt, och det går inte att betala för något.` utan hänvisning till prisplanen (A18, A19, F13). 7.8 fick inga länkar till Mobilappen och Prisplan, och `IllustrationFigure` och `Badge variant="accent"` står kvar (D115). Kravet att sidan inte har några riktiga betalningar står kvar (A19, 7.11). Testmiljöns gränser (D111) och regeln om väntan på det som sätts i en effekt (D112) gällde. `finns` kördes i diffbasen före kodningen (LARDOMAR 2026-11-29), och `borta`, `borta-test`, `css-borta` och `mobile-borta` visade att det borttagna är borta. Beviset kördes enligt 5.1, "Beviset för UI-paketen" (D79, D82, D91, D98, D103), med `timeout 240` per post och `timeout 28800` för skriptet (D97), datorn vaken under `mutationer` (D100), belastning från annat hanterad enligt "Tidsgränser" (D109) och samma `HEAD` för alla loggar efter commit (D113). `ankare` (D102) gav 32 rader `ok` med `ny-flik-for-styrelsen` och `ny-flik-vanliga-fragor` i alla tre fönstren, `chunkfel` (D105, D106) gav `ok` i alla nio fallen, och `faq.mjs` hade åtta frågor och `<fokus>` = `BODY` (D114). `instabil` (D110) gav `fel` i första körningen och kördes om med det ändrade skriptet enligt "Godkänt utfall för `instabil` i 1.18b" i 5.1 (D116), med `FEL: 0`. Diffbasen för mutationerna var 1.18:s sista kodcommit, 1f2af1b. Kodcommiten är 3b63c27, och beviset kördes mot 3b63c27 med `KÖRDA: 8 AV 8`, 592 test som passerade och `FAILED 0` i alla tio körningarna under last. Utfallen står i avsnitt 12, raden "Borttagningen 1.18b". Granskaren godkände 1.18b 2026-12-01 (D83); fynden märkta "nästa uppgift" står i LARDOMAR 2026-12-01 och avgjordes i specen för 1.18c. Not: A19 är ersatt av A25; svaret på `kostnad` skrivs om i 1.18d, och prisplanen kommer tillbaka i 1.18f. | Byggare | Villkoren (1)–(9) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18b är uppfyllda (D79, D82, D83, D91, D97, D98, D100, D102, D103, D105, D106, D109, D110, D111, D112, D113, D114, D115, D116). För `instabil` i villkor (6) gällde "Godkänt utfall för `instabil` i 1.18b" i 5.1 (D116). Commit gjord. |
| 1.18c | [x] | Pausknappen i heron gjordes diskretare, enligt användarens beslut 2026-11-29 (A20), enligt `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18c, 7.13 med "Testerna i 1.18c", paret N6 i 4.2, och 5.1 med "Bara i 1.18c", "Mutationerna i 1.18c" och "Undantag i 1.18c". Kördes efter att 1.18b var godkänd (granskaren 2026-12-01). "Halvgenomskinlig" tolkades som en halvgenomskinlig skiva med vit ikon (D119): pausknappen är en egen `<button type="button">` med `aria-label`, en rund skiva på 36 × 36 px med `bg-overlay` och vit ikon på 20 px, i nedre högra hörnet som förut. Tabbordningen i heron är oförändrad, och testet `Tab går genom heron: pausknappen, Logga in, Se hur det fungerar` kräver den med `user.tab()` (D93, D119). Kontrasten mot videon och postern mättes med `kontrast` och var lägst 12.556107, alltså över 3:1 som icke-textinnehåll (WCAG 1.4.11), och WCAG 2.2.2 gäller som förut. Övrigt i heron ändrades inte. `finns` kördes i diffbasen före kodningen (LARDOMAR 2026-11-29). Beviset kördes enligt 5.1, "Beviset för UI-paketen" (D79, D82, D91, D98, D103), med `timeout 240` per post och `timeout 28800` för skriptet (D97), datorn vaken under `mutationer` (D100) och belastning från annat hanterad enligt "Tidsgränser" (D109). `bredd-320` (D95, D96) gav `SIDA / PAUS … BREDD 36 HÖJD 36 ÖVERLAPP nej ok`, `kontrast-prov` föll som det skulle, och `instabil` enligt D116, med det medvetet trasiga `instabil-prov` (D117), gav `FAILED 0` i alla tio körningarna under last och `FEL: 0`. Testmiljöns gränser (D111) och regeln om väntan på det som sätts i en effekt (D112) gällde. Alla loggar efter commit hade samma `HEAD` (D113) utom `finns`, `kontrast-prov`, `instabil-prov` och `d-id`; `d-id-20261201T115735.log` kördes mot docs-commiten 05f03cb (D118). Byggarens två avgöranden, i `kontrast.mjs` och om ordningen i `run-logs.sh`, godtogs i efterhand utan omkörning (D120). Diffbasen för mutationerna var 1.18b:s sista kodcommit, 3b63c27. Kodcommiten är 92b8e67, och beviset kördes mot 92b8e67 med `KÖRDA: 10 AV 10` och 596 test som passerade. Utfallen står i avsnitt 12, raden "Pausknappen 1.18c". Granskaren godkände 1.18c 2026-12-01 (D83). | Byggare | Villkoren (1)–(12) i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18c är uppfyllda (D79, D82, D83, D91, D93, D95, D96, D97, D98, D100, D103, D109, D111, D112, D113, D116, D117, D118, D119, D120), med byggarens avgöranden i `kontrast.mjs` och `run-logs.sh` godtagna enligt D120. Commit gjord. |
| **—** | | **Här görs Fas 2 och Fas 3 (A21, med ordningen inom dem enligt A23). Raderna nedan körs efter Fas 2, andra delen.** | | |
| 1.18d | [ ] | Grannbo som produkt (A22, A24, A25, A29): texterna på startsidan som säger att Grannbo är ett portfolioprojekt eller att det inte går att betala skrivs om eller tas bort. Det gäller svaren på `vad-ar-grannbo` och `kostnad` i Vanliga frågor och varje annan träff på "portfolioprojekt" och "går inte att betala" i `web/`. Svaret på `kostnad` säger att föreningen betalar ett abonnemang med priset per lägenhet efter en gratis provperiod på 7 dagar, utan bindningstid och utan rabatt, och hänvisar till prisplanen från 1.18f (A25, F20). Svaret på `logga-in`, som säger att inloggningen öppnar i en senare version, skrivs om till nutid efter inloggningen från 3.7 och "Testa demon" från 1.18e (A23, A28). Grannbo beskrivs som en tjänst som bostadsrättsföreningen köper och som de boende och deras gäster använder (A24, A29). Brf Solgläntan finns kvar som demoförening och märks som demo där den nämns, så att ingen tror att den är en riktig förening (A22). Arkitekten specar paketet i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18d innan något byggs, och skriver samtidigt om specen för footern (1.19) och metatexterna (1.21) efter A22, A24, A25, A28 och A29. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18d är uppfyllda (D-id efter specen för 1.18d). En sökning efter "portfolioprojekt", "går inte att betala" och "senare version" i `web/` ger bara de träffar specen tillåter, med sökningen inklistrad. Brf Solgläntan är märkt som demoförening där den nämns. Testad. Commit gjord. |
| 1.18e | [ ] | "Testa demon" på startsidan (A28, A17 delvis ersatt): en knapp som loggar in direkt i demoföreningen Brf Solgläntan, som boende eller som styrelse, utan registrering och utan BankID, med samma demo-inloggning som "Testa som boende" och "Testa som styrelse" (3.6, 3.7). "Logga in" står kvar. Var knappen står (heron, sidhuvudet) och hur valet mellan boende och styrelse görs avgör arkitekten med A27:s principer (15.13 säger att det specas i ett senare paket). Knappen startar ingen provperiod (A28), och demoföreningen spärras aldrig och är märkt som demo (A22, F20). Arkitekten anger tabbordningen i heron och sidhuvudet före och efter, vad ett dubbelklick ger, och vart demo-inloggningen leder innan webbappen i Fas 4 finns. Allt enligt avsnitt 11 rad 1.18e. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18e är uppfyllda (D-id efter specen för 1.18e). Tester visar att knappen loggar in i demoföreningen med rätt roll och inte startar någon provperiod, och att ett dubbelklick ger exakt ett anrop. Tabbordningen kontrolleras med `user.tab()`, väntan på inloggningen har en namngiven tidsgräns, och heron och sidhuvudet har mätts i Chrome vid 320 px på varje route utan vågrät rullning. Commit gjord. |
| 1.18f | [ ] | Prisplanen tillbaka som riktig prisplan (A25, ersätter A19): en sektion på startsidan med en enda prisnivå, priset per lägenhet och ingen rabatt (F20), den gratis provperioden på 7 dagar och "utan bindningstid". Den är inte ett exempel (A10 och F6 gäller inte). Den har ingen betalningsväg, eftersom betalningen bestäms senare (F19 (c)), och den länkar inte till någon registreringssida förrän den finns (Fas 4). Lat laddning, plats i sektionsordningen och `ankare` och `chunkfel` för sektionen avgör arkitekten i avsnitt 11 rad 1.18f. Ingen text, bild eller form tas från boka.se eller någon annan tjänst (A24, A27). Väntar på F20:s belopp (priset per lägenhet, per månad eller per år, och om moms ingår). | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 1.18f är uppfyllda (D-id efter specen för 1.18f). Priset och villkoren är F20:s, tecken för tecken, sektionen har en nivå och ingen betalningsväg, och `ankare` och `chunkfel` ger det specen anger. Testad. Commit gjord. |
| 1.19 | [ ] | Footer: länkar, integritetspolicy (sidan `/integritet` och dess route skapas här) och kontakt (hej@grannbo.se). Raden "Grannbo är ett portfolioprojekt. Brf Solgläntan är en fiktiv förening." (A6) är ersatt av A22: footern säger inte att Grannbo är ett portfolioprojekt, och Brf Solgläntan märks som demoförening med texten från specen för 1.18d. `SiteFooter` läggs på `/`, på 404-sidan i `MessagePage`, på `/integritet` och på sidorna `/logga-in` och `/inloggad` från 3.7; `/demo` finns inte (5.7, D87, A17, D93). Länkarna går bara till sektioner som finns, med Prisplan från 1.18f (A25), och ingen länk leder till en app eller en appbutik (A18). Integritetspolicyn säger inte att Grannbo är ett portfolioprojekt (A22), anger vem som ansvarar för uppgifterna enligt F24, utan personnamn, och beskriver hur personnummer från BankID-inloggningen (Fas 3, testmiljön enligt A23) och uppgifterna från inbjudningarna av boende och gäster och från registreringen (2.14, 2.13) behandlas. Eftersom inget driftsätts före Fas 6 och BankID bara går mot testmiljön, flyttas `/integritet` inte före Fas 3. Väntar på F24. | Byggare | Inget personnamn står i footern, och footern och integritetspolicyn säger inte "portfolioprojekt". Brf Solgläntan är märkt som demoförening. Varje länk går till en sida eller sektion som finns. Commit gjord. |
| 1.20 | [ ] | `docs/media-credits.md` med licens och källa för varje mediafil under `web/public/media` (`## Media`) och för varje typsnittspaket (`## Typsnitt`), med formatet i `docs/ARKITEKTUR.md` avsnitt 8, och `tests/media-credits.test.ts`. | Byggare | Varje mediafil under `web/public/media` har en rad under `## Media`, och varje rad har en fil. Varje `@fontsource-variable/*`-paket i `dependencies` i `web/package.json` har en rad under `## Typsnitt` med licensen `OFL-1.1`, och varje rad har ett paket. Båda kontrolleras av `media-credits.test.ts` (avsnitt 8). Commit gjord. |
| **P8** | | **Kvalitet och avslut** | | |
| 1.21 | [ ] | SEO och meta (titel, beskrivning, Open Graph med `og-image.jpg`, favicon, robots) och spärren mot påhittade omdömen, riktiga logotyper och riktiga betalningar. Titel, beskrivning och `og-image.jpg` nämner ingen app och inget portfolioprojekt, och beskriver Grannbo som en tjänst för bostadsrättsföreningar (A18, A22, A24). Spärren mot riktiga betalningar gäller tills betalningen är beslutad (F19 (c)); prisplanen från 1.18f har inga betalningar. | Byggare | Testad. Spärren har ett avsnitt "Det spärren inte fångar". Metatexterna säger inte "portfolioprojekt". Commit gjord. |
| 1.22 | [ ] | Responsivitetskontroll vid 320, 375, 768 och 1440 px för hela landningssidan och de övriga sidorna enligt `docs/ARKITEKTUR.md` 9.1 (D95). 404-sidan mäts i stället för `/demo` (D93). Sektionerna som mäts är de som finns efter 1.18b och 1.18f, pausknappen mäts i sin plats från 1.18c, "Testa demon" i sin plats från 1.18e, och sidorna `/logga-in` och `/inloggad` från 3.7 mäts också. | Byggare | Ingen vågrät rullning vid någon bredd. Kontrollen är redovisad per bredd och sektion, och fynden är rättade. Commit gjord. |
| 1.23 | [ ] | Lighthouse på en produktionsbyggd landningssida, med "Logga in" som länk till inloggningssidan från 3.7 och "Testa demon" från 1.18e. | Byggare | Performance, Accessibility, Best Practices och SEO ≥ 90 i sista körningen, med rapporten inklistrad. Commit gjord. |
| 1.24 | [ ] | README i roten: vad Grannbo är, en tjänst som bostadsrättsföreningar köper och som de boende och deras gäster använder (A24, A29), med flera föreningar i samma system, självregistrering och inbjudan av boende och gäster med en kod eller länk (A22, A26, A29, F21), abonnemang med priset per lägenhet efter en gratis provperiod på 7 dagar (A25, F20), "Testa demon" (A28) och Brf Solgläntan som demoförening; hur man kör lokalt, hur man testar, och `.env.example`. Projektets struktur i README har ingen `/mobile` och nämner ingen app (A18), och README säger inte att Grannbo är ett portfolioprojekt (A22). README tar med det som Fas 2 och Fas 3 har lagt till för att köra lokalt, bland dem databasen och BankID:s testmiljö, och hänvisar till `docs/bankid.md` (3.7) för BankID (A23). | Dokumentator | Varje kommando i README har körts och gett exit 0. README säger inte "portfolioprojekt", lovar ingen inloggning med riktigt BankID (A23) och ingen betalning (F19 (c)). Commit gjord. |

### Fas 1 är klar när

Fas 1 räknas som klar efter 1.24, alltså efter Fas 2 och Fas 3 (A21, A23).
Fas 1, första delen, blev klar 2026-12-01, när granskaren hade godkänt 1.18b
och 1.18c, och användaren godkände den samma dag. Punkterna nedan gäller
hela Fas 1.

- [ ] Uppgifterna 0.1–1.24, 1.5b och 1.18b–1.18f är avbockade, och varje
      arbetspaket har ett skriftligt godkännande från granskaren.
- [ ] Landningssidan är responsiv vid 320, 375, 768 och 1440 px (1.22).
- [ ] Lighthouse ≥ 90 på Performance, Accessibility, Best Practices och SEO
      (1.23).
- [ ] Bygge, lint och test är gröna för `/api` och `/web`, lokalt och i CI.
      `docker compose up` har körts (1.4).
- [ ] Inga hemligheter eller certifikat finns i git, och `.env.example` finns.
      Det gäller också BankID-certifikatet, lösenordet och demoanvändarnas
      personnummer från Fas 3.
- [ ] Inga påhittade kundomdömen, inga riktiga företags logotyper och inga
      riktiga betalningar (betalningen bestäms senare, F19 (c)).
- [ ] Ingen text på sidan säger att Grannbo är ett portfolioprojekt, Brf
      Solgläntan är märkt som demoförening (A22), "Testa demon" loggar in i
      demoföreningen (A28), och prisplanen är en riktig prisplan med en
      nivå och F20:s pris (A25).
- [ ] Användaren har godkänt fasen.

## Fas 2 och Fas 3 – uppgifter

Fas 2 planerades 2026-12-01 enligt A21, specens Fas 2 (avsnitt 2, 3 och 7)
och F11, besvarad med (b). Samma dag ändrade A22 domänen till flera
föreningar, A23 ordningen och A24–A29 produkten (självregistrering,
abonnemang med provperiod, direkt demo, gäster). Arkitekten skrev om
avsnitt 14 efter besluten, skrev avsnitt 15 för Fas 3 och rättade
granskarens fynd i 2.0 (D147–D159). Raderna 2.1–2.11 och 3.1–3.7 nedan
följer raderna med samma nummer i avsnitt 11, med samma innehåll och
D-id. Tabellen står i körordning (A23). Arkitekten bestämmer tekniken:
endpoints, tabeller, bibliotek, felkoder, svarsformat och sessionen (JWT
med refresh token, avsnitt 15.7). Ändrar specen vad en uppgift levererar
skrivs raden här om, både "Uppgift" och "Klar när", i samma ändring, och
`node .scratch/d-id-jamforelse.mjs <nr>` ska ge EXIT=0 för varje rad.
`granskare` körs efter varje arbetspaket (P9–P20), och nästa paket startar
först när granskarens skriftliga besked finns, med undantaget för P15
(3.8) nedan.

**Numren.** Det finns ingen uppgift 2.12. Numret användes för
provperioden när Fas 2 planerades, och den ligger nu i 2.1, 2.2, 2.9 och
3.5 enligt avsnitt 14. 2.13 och 2.14 behöll sina nummer, eftersom
koordinatorn, rapporterna och F21 redan hänvisar till dem. Numret 2.12
återanvänds inte, så att en äldre hänvisning inte kan peka på fel uppgift.

**Skillnader mot avsnitt 11 (åtgärdade 2026-12-01).** Arkitekten lade till
raden 3.8 (K42, K44 i två steg och villkoren i 15.15, flyttade från 3.2 och
3.7) och raden 2.14 (inbjudningar, avsnitt 14.14) i avsnitt 11, och planens
rader har samma D-id (`d-id` gav EXIT=0 för 2.1–2.11, 2.14 och 3.1–3.8).
2.13 (registrering) har ingen rad i avsnitt 11, eftersom den väntar på
resten av F21.

**Det som inte ingår:**
- E-post och andra utskick. Inget skickas ut (F11 besvarad med (b)).
  Inbjudningar är en kod eller länk som den som bjuder in delar själv
  (F21).
- Påminnelser och besked på webbsidan, och det de kräver i backend. De
  planeras med Fas 4, där de visas, enligt svaret på F15.
- Styrelsens godkännande och avslag av festlokalen, ändring av regler,
  bilduppladdning och städkontrollen (F18), och sidorna för registrering,
  inbjudningar och provperiodens besked. De hör till Fas 4. I Fas 2 får
  en bokning av festlokalen status `Pending`.
- Betalning av abonnemanget. Den bestäms senare (F19 (c)) och är ett eget
  paket som inte är planerat.
- Riktig BankID med avtal. A23: bara testmiljön.
- Autostart av BankID på mobilen. Den provas i Fas 6, med HTTPS och en
  adress som telefonen når (15.12, "K44, stegen").
- Objektlagring och CDN. De hör till Fas 6. Databasen sparar bara
  bildernas URL och metadata.

**Frågor och vad som väntar.** F14, F16, F17, F19, F22 och F23 är
besvarade, F20 utom beloppet och F21 utom hur föreningen styrks.
Demoanvändarnas personnummer ligger i `.env` utanför git (D136), och de
hemliga nycklarna skapas med K45 och skrivs in i `.env` av byggaren
(3.1, 3.4).
- **Tills F25 är besvarad** (användaren har ett test-BankID med sitt
  personnummer i `.env`, har lagt BankID:s testcertifikat och
  CA-certifikat i `secrets/bankid/`, och har gjort K44 i två steg: QR-kod
  med BankID-appen på telefonen, och autostart på datorn med BankID
  Security Application): 3.1–3.7 byggs, granskas och bockas av utan
  certifikatet, med testerna mot den mockade BankID-klienten och med
  Compose igång utan certifikat (`GRANNBO_BANKID_ENABLED` osatt), och
  stoppet efter 3.7 (A23) görs som vanligt. Bara 3.8 (K42 och K44)
  väntar, och den står som `[ ]` med "väntar på F25". 3.8 är ingen grind
  för P16–P20: vid stoppet efter 3.7 avgör användaren om Fas 2, andra
  delen, får starta medan 3.8 väntar. Fas 3 bockas av först när 3.8 är
  godkänd (F22). Vi ber användaren om F25 redan när 2.1 startar, så att
  3.8 kan göras direkt efter 3.7.
- **Tills resten av F21 är besvarad** (hur den som registrerar en förening
  visar att hen får företräda den): 2.13 väntar och ligger sist i Fas 2,
  efter CI (2.11). Allt annat, också inbjudningarna i 2.14, byggs utan.
  Domänmodellen klarar alla svar utan ny grundstruktur (D139,
  `docs/ARKITEKTUR.md` 14.13); bara om användaren väljer att en person
  hos Grannbo granskar registreringen behövs en ny roll. Är frågan
  obesvarad när 2.11 är godkänd, stannar vi och frågar användaren igen.
- **Tills F20:s belopp är besvarat** (priset per lägenhet, per månad eller
  per år, och om moms ingår): 1.18f väntar. Inget i Fas 2 och Fas 3
  väntar.
- **Tills F24 är besvarad** (vem som ansvarar för uppgifterna i
  integritetspolicyn): 1.19 väntar. Inget i Fas 2 och Fas 3 väntar.
- F18 (städkontrollen) och F15 (vilka besked) blockerar inget här.

| # | Klar | Uppgift | Agent | Klar när |
|---|------|---------|-------|----------|
| **P9** | | **Arkitektur för Fas 2 och Fas 3** | | |
| 2.0 | [ ] | `docs/ARKITEKTUR.md` för Fas 2 och Fas 3. Avsnitt 14 skrevs först (D121–D132) och skrevs sedan om efter A22–A29: flera föreningar, abonnemang och provperiod (D140), registrering och inbjudan (D139), gäst (D146), personnummer (D136, D141), svaren på F14, F16 och F17 och den nya ordningen (D134), och identiteten från inloggningen i stället för ett huvud (D137). Avsnitt 15 för Fas 3 skrevs (D137–D145). Granskaren skickade tillbaka 2.0 2026-12-01 med fynden i LARDOMAR ("(P9, 2.0)"), och arkitekten rättade punkt 1–16 (D147–D159). Omgranskningen gav tillbaka 2.0 (LARDOMAR "(P9, 2.0, omgranskning)"). Enligt A30 granskas specen per uppgift: arkitekten rättade det som gäller 2.1 och de gemensamma tabellerna (14.15, 15.10, 3.3), och det som gäller 2.3, 2.7, 3.2, 3.7 och 2.14 står i avsnitt 13, "Kvar före uppgift X", och rättas före respektive uppgift. Arkitekten lade sedan till raden 3.8 med K42 och K44 flyttade från 3.2 och 3.7, och raden 2.14 (inbjudningar, F21, avsnitt 14.14). | Arkitekt | Varje fynd i LARDOMAR "(P9, 2.0)" och "(P9, 2.0, omgranskning)" som gäller 2.1 och de gemensamma tabellerna är rättat, och övriga står i avsnitt 13, "Kvar före uppgift X" (A30). Varje uppgift 2.1–2.11, 2.14 och 3.1–3.8 har krav i avsnitt 11 med numrerade villkor, och tabellen över filer i 14.15 ger varje fil exakt en skapande uppgift. Varje modul som returnerar fel har en feltabell med svensk text per rad, och varje endpoint en tabell över alla statuskoder. Granskarens skriftliga besked finns innan 2.1 startar. Commit gjord. |
| **P10** | | **Domän och databas** | | |
| 2.1 | [x] | Domänmodellen enligt avsnitt 14.1, 14.2, `StockholmTime` i 14.4 och `TestClock` i 14.10, med föreningen som gräns för all data, abonnemanget med provperioden och spärren (`Subscription`, `AssociationAccess`), inbjudningarna och gästen. Bara de tillstånd som domänens metoder når i 2.1 prövas; övergångarna till `Active`, använd och återkallad inbjudan kommer med betalningen respektive inbjudningarna. Längden mäts lika i domänen och databasen (D160), `StockholmTime` skyddas mot datorns tidszon med K49 och slår upp zonen via `FindZone` (D161), mutationerna har budgeten "Budget i 2.1" i 14.12 (D162), och byggarens luckor efter 4a5f5f9 är avgjorda: grenar som ingen indata når är strukna, organisationsnumret kontrolleras med `\A[0-9]{6}-[0-9]{4}\z` och Luhn, och filer med bara en `enum` räknas inte i täckningen (D163) (D121, D122, D133, D134, D139, D140, D146, D150, D160, D161, D162, D163, D164). `d-id` körs mot den docs-commit som lämnas till granskning (D118). Granskningen av 3d9a9e8 hittade en bugg i `AddRule` (en ensam surrogat gav `ArgumentException`), som rättades i e09e9cb, och testfallet `LocalDate(DateTimeOffset.MinValue)` står kvar som uttryckligt undantag (D164). Körs först i Fas 2 (A23). Kod e09e9cb (efter 4a5f5f9 och 3d9a9e8), 325 enhetstester och 240 av 240 mutationer fällda; granskaren godkände 2.1 2026-12-02 (D83). Allt enligt avsnitt 11 rad 2.1. | Byggare | Villkoren (1)–(9) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.1 är uppfyllda (D118, D121, D122, D133, D134, D139, D140, D146, D150, D160, D161, D162, D163, D164). Commit gjord. |
| 2.2 | [ ] | Databasen enligt avsnitt 14.3, 14.9 och 14.10, med `InitialCreate`, föreningsgränsen i databasen (sammansatta främmande nycklar), tabellerna `Subscriptions` och `Invitations`, spärrarna mot dubbelbokning och överlappning, testcontainern och testdata med två föreningar, K32–K37, och textkolumnerna som `text` med längdvillkoren `CK_<Tabell>_<Kolumn>_Length`, prövade med gränstexterna från 2.1 och med `23514` för en text skriven förbi domänen, EF:s materialisering av `Subscription`, `User` och `Invitation` med privata konstruktorer och `GuestPeriod` i två kolumner, escapat nolltecken och escapad surrogat fällda i `AddRule` före `jsonb`, tal med exponent eller med mer än 30 tecken fällda i `AddRule` före `jsonb`, exakta namn på alla index och nycklar, K37 som tre prov (den döda containern, avbildning som saknas med Docker igång, igenkänd på exakt typen `DockerApiException` med `NotFound`, körd efter förvärmning av ryuk-avbildningen och med Docker Hub nåbar, och Docker stoppat; testsviten prövar igenkänningen utan egen container och utan nät, och tidsgränsen med Docker men utan nät, med alla Docker-test i samlingen `Postgres` så att inga containrar startas samtidigt; en container som dör före start prövas i sviten genom valet mellan raderna och mot Docker som det manuella provet K37c), uppstartsfelen prövade med API:t som egen process, och mutationerna med "Budget i 2.2", med filtret som också tar med testfilerna för Infrastructure (D121, D124, D125, D128, D129, D133, D139, D146, D160, D164, D165, D166, D167, D168, D169, D170, D171, D172). Allt enligt avsnitt 11 rad 2.2. | Byggare | Villkoren (1)–(17) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.2 är uppfyllda (D121, D124, D125, D128, D129, D133, D139, D146, D160, D164, D165, D166, D167, D168, D169, D170, D171, D172). Commit gjord. |
| **P11** | | **Demoföreningen** | | |
| 2.7 | [ ] | Seed-data för demoföreningen Brf Solgläntan enligt avsnitt 14.11, med standardreglerna som JSON-text och utan personnummer, kontrollerat med K47 och dess förprov (D128, D132, D134, D136, D140, D149). Körs direkt efter 2.2 (A23) och använder inget från 2.3–2.6; provet att seed-datan följer reglerna görs i 2.6. Allt enligt avsnitt 11 rad 2.7. | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.7 är uppfyllda (D128, D132, D134, D136, D140, D149). Commit gjord. |
| **—** | | **Här görs Fas 3 (A23).** | | |
| **P12** | | **Personnummer, BankID-klienten och QR** | | |
| 3.1 | [ ] | Personnummer enligt avsnitt 15.3 och 15.4: värdetypen, hashen, `DemoIdentityLinker`, som kopplar demoanvändarna till personnummer ur `.env` utanför git, och inställningarna i 15.10, med K41. 3.1 äger ändringarna av `docker-compose.yml` ("Compose från 3.1" i 15.10, så att API:t startar utan certifikat), `.env.example`, `.gitignore` (`secrets/`), `Program.cs` (`catch (AuthConfigurationException …)`) och `GrannboApiFactory.cs` (`HashKey`), enligt 14.15. Hashnyckeln skapas med K45 och skrivs in i `.env` av byggaren (D136, D141, D142, D147, D148). Körs efter 2.7 (A23). Allt enligt avsnitt 11 rad 3.1. | Byggare | Villkoren (1)–(9) i `docs/ARKITEKTUR.md` avsnitt 11 rad 3.1 är uppfyllda (D136, D141, D142, D147, D148), bland dem att K14–K17 ger EXIT=0 utan certifikat. Commit gjord. |
| 3.2 | [ ] | BankID-klienten enligt avsnitt 15.2 och 15.5: RP API v6 mot testmiljön med mTLS från backend, certifikat, lösenord och adress ur konfigurationen (15.10), och `FakeBankIdClient` för testerna. Med `GRANNBO_BANKID_ENABLED` osatt startar API:t utan certifikat, och med `true` utan certifikat avslutas det med texten i 15.10 (D142, D145, D148). Listan `AVVIKELSER:` mot BankID:s dokumentation lämnas till arkitekten innan koden skrivs. K42 mot testmiljön görs i 3.8. Allt enligt avsnitt 11 rad 3.2. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 3.2 är uppfyllda (D142, D145, D148), utom villkor (6) om K42, som flyttas till 3.8: alla tester mot den mockade klienten och mTLS-testet är gröna. Commit gjord. |
| 3.3 | [ ] | Den animerade QR-koden enligt avsnitt 15.6, `BankIdQrCode` (D145). Allt enligt avsnitt 11 rad 3.3. | Byggare | Villkoren (1)–(4) i `docs/ARKITEKTUR.md` avsnitt 11 rad 3.3 är uppfyllda (D145). Commit gjord. |
| **P13** | | **Inloggningsflödet, sessionen och demo-inloggningen** | | |
| 3.4 | [ ] | Inloggningsflödet enligt avsnitt 15.6–15.9: endpoints `bankid/start`, `status`, `choose` och `cancel`, polling, de svenska meddelandena, kopplingen av personnummer till en användare i en förening med "Du är inte registrerad i någon förening" för ett okänt, `endUserIp` (`null`, IPv4-mappad och IPv6), och utfärdandet av JWT och refresh token, med `GRANNBO_JWT_SIGNING_KEY` skapad med K45 och inskriven i `.env` av byggaren (D133, D137, D138, D141, D143, D145, D147, D155, D159). Allt enligt avsnitt 11 rad 3.4. | Byggare | Villkoren (1)–(9) i `docs/ARKITEKTUR.md` avsnitt 11 rad 3.4 är uppfyllda (D133, D137, D138, D141, D143, D145, D147, D155, D159). Commit gjord. |
| 3.5 | [ ] | Sessionen enligt avsnitt 15.7–15.9 och autentiseringen i 14.8: förnyelse med återanvändningsfönstret för två samtidiga `refresh`, utloggning, `LifetimeValidator` med förprovet `jwt-prov`, `GET /api/me` med `canBook` och `trialEndsAt` (provperioden), och den inloggade användaren för API:t (`ClaimsCurrentUserAccessor`) (D133, D137, D138, D140, D153, D154). Allt enligt avsnitt 11 rad 3.5. | Byggare | Villkoren (1)–(7) i `docs/ARKITEKTUR.md` avsnitt 11 rad 3.5 är uppfyllda (D133, D137, D138, D140, D153, D154). Commit gjord. |
| 3.6 | [ ] | Demo-inloggningen enligt avsnitt 15.9 och 15.10: "Testa som boende" och "Testa som styrelse" loggar in i demoföreningen utan BankID och aldrig i en förening som inte är demo; samma inloggning används senare av "Testa demon" (1.18e), och den startar ingen provperiod (A28, D144). Allt enligt avsnitt 11 rad 3.6. | Byggare | Villkoren (1)–(5) i `docs/ARKITEKTUR.md` avsnitt 11 rad 3.6 är uppfyllda (D144). Commit gjord. |
| **P14** | | **Inloggningen på webben och `docs/bankid.md`** | | |
| 3.7 | [ ] | Webben enligt avsnitt 15.13 och `docs/bankid.md` enligt 15.14: sidorna `/logga-in` och `/inloggad`, `BankIdQr`, `authSession` med högst ett `refresh` i taget, `bankIdLinks`, `authTexts` och `api.ts` med gränssnitten, texterna och feltabellen i 15.13, `server.proxy` i `vite.config.ts`, demo-knapparna "Testa som boende" och "Testa som styrelse" (A23), exakt ett anrop vid dubbelklick på varje knapp, "Logga in" i heron och sidhuvudet som länk till `/logga-in` (A17), och `docs/bankid.md` om test-BankID, lokal körning och skarp drift (D145, D151, D154, D156). K44 görs i 3.8. Allt enligt avsnitt 11 rad 3.7. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 3.7 är uppfyllda (D145, D151, D154, D156), utom villkor (4) om K44 och villkor (6) om att Fas 3 är klar, som flyttas till 3.8: alla tester för webben är gröna, och K8–K11 och K29 ger EXIT=0. Commit gjord. |
| **—** | | **Stopp för användaren (A23): sammanfattning med testresultaten för 3.1–3.7. Användaren godkänner innan 2.3 startar, och avgör om Fas 2, andra delen, får starta medan 3.8 väntar på F25.** | | |
| **P15** | | **Proven mot BankID:s testmiljö (väntar på F25)** | | |
| 3.8 | [ ] | K42 (BankID-klienten mot testmiljön med användarens testcertifikat och mTLS) och K44 i två steg enligt avsnitt 15.12, "K44, stegen", och villkoren i 15.15 (D145, D148, D151): inloggning med QR-kod och BankID-appen på telefonen, och autostart på datorn med BankID Security Application, båda med användarens eget test-BankID och bekräftade av användaren. Autostart på mobilen provas i Fas 6. Görs när användaren har gjort det som F25 kräver. Är ingen grind för P16–P20. Väntar på F25. | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 3.8 är uppfyllda (D145, D148, D151): K42 har gett `Passed: 1`, användaren har bekräftat båda stegen i K44, och villkoren för att Fas 3 är klar (F22, 15.15) är uppfyllda, med sammanfattningen och testresultaten lämnade till användaren. Commit gjord. |
| **P16** | | **Regelmotorn** | | |
| 2.3 | [ ] | Regelmotorns ram enligt avsnitt 14.4 och 14.5 (`SwedishDates`, motorn, `IBookingRule` tecken för tecken), med den inbyggda kontrollen `GuestPeriod` för gästens tid, och K46 med förprovet `k46-prov` mot den riktiga klockan och kulturen i `api/src` (D123, D128, D134, D146, D149). Körs efter Fas 3 (A23). Allt enligt avsnitt 11 rad 2.3. | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.3 är uppfyllda (D123, D128, D134, D146, D149). Commit gjord. |
| 2.4 | [ ] | Reglerna `FixedTimeSlots` och `WeeklyBookingWindow` och `ResourceRuleSet` enligt avsnitt 14.6 (D123, D128). Allt enligt avsnitt 11 rad 2.4. | Byggare | Villkoren (1)–(5) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.4 är uppfyllda (D123, D128). Commit gjord. |
| 2.5 | [ ] | Reglerna `BookingWindow` och `SlotCategory` och festlokalens pass enligt avsnitt 14.6 (D123, D128, D130, D135). Allt enligt avsnitt 11 rad 2.5. | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.5 är uppfyllda (D123, D128, D130, D135). Commit gjord. |
| 2.6 | [ ] | Reglerna `MaxBookingsPerPeriod`, `CancellationDeadline` och `RequiresApproval` enligt avsnitt 14.6, och provet att seed-datan från 2.7 följer reglerna (`DemoDataRulesTests`) (D122, D123, D128, D130, D134). Allt enligt avsnitt 11 rad 2.6. | Byggare | Villkoren (1)–(6) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.6 är uppfyllda (D122, D123, D128, D130, D134). Commit gjord. |
| **P17** | | **Boknings-API** | | |
| 2.8 | [ ] | Resurserna och deras lediga pass enligt avsnitt 14.7 och 14.8 (`GET /api/resources`, `GET …/slots`, `GET /openapi/v1.json`), bara i användarens förening, med K39–K40 (D127, D128, D133). Körs efter Fas 3 (A23). Allt enligt avsnitt 11 rad 2.8. | Byggare | Villkoren (1)–(7) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.8 är uppfyllda (D127, D128, D133). Commit gjord. |
| 2.9 | [ ] | Boka, mina bokningar och avboka enligt avsnitt 14.7 och 14.8, med spärren efter provperioden och gästernas regler: gästen bokar bara inom sin tid, på lägenhetens kvot, och avbokar bara sina egna bokningar (F23) (D122, D125, D127, D128, D133, D137, D140, D146). Allt enligt avsnitt 11 rad 2.9. | Byggare | Villkoren (1)–(7) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.9 är uppfyllda (D122, D125, D127, D128, D133, D137, D140, D146), med (4) för spärren och (4b) för gästen. Commit gjord. |
| 2.10 | [ ] | Samtidighetsskyddet enligt avsnitt 14.7, "Samtidighet" och "Dödläge och serialiseringsfel" (omförsök och 503 `BusyTitle`): skyddet gäller i databasen, inte i processen. Mutationerna av samtidighetsskyddet körs tio gånger var i den egna loggen `mutationer-samtidighet`, med budgeten i 14.12, "Budget i 2.10" (D125, D127, D128, D152). Allt enligt avsnitt 11 rad 2.10. | Byggare | Villkoren (1)–(7) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.10 är uppfyllda (D125, D127, D128, D152), bland dem 20 omgångar med 8 samtidiga bokningar av samma pass och exakt ett 201 per omgång, och loggen `mutationer-samtidighet` med varje mutation fälld tio gånger av tio. Commit gjord. |
| **P18** | | **Inbjudningar (F21)** | | |
| 2.14 | [ ] | Inbjudningar med kod eller länk (A26, A29, F21): styrelsen bjuder in boende till en lägenhet, och en boende bjuder in en gäst till sin lägenhet för en tid som den boende anger. Grannbo skapar koden eller länken och visar den för den som bjuder in, som delar den själv, till exempel via sms eller på en lapp; Grannbo skickar ingenting (F11 (b), F21). Den som tar emot inbjudan loggar in med BankID (3.4) och kopplas till lägenheten, en gäst med sin tid. Gästens bokningar följer reglerna från 2.9 (bara inom tiden, på lägenhetens kvot, avbokning bara av egna bokningar, F23). Den som bjöd in kan se och avsluta sina inbjudningar; här byggs övergångarna till använd och återkallad inbjudan som 2.1 inte har. Domänmodellen och tabellen `Invitations` finns från 2.1 och 2.2. Sidorna byggs i Fas 4. Allt enligt avsnitt 14.14 och avsnitt 11 rad 2.14 (D133, D141, D146, D150, D158). | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.14 är uppfyllda (D133, D141, D146, D150, D158), med avsnitt 14.14. Integrationstester med en injicerad klocka visar en inbjudan av en boende och av en gäst från början till slut, att bara styrelsen kan bjuda in boende och bara en boende kan bjuda in en gäst, och bara till sin egen förening respektive lägenhet, att en gäst inte kan bjuda in någon, att ingen e-post eller sms skickas, och att en använd, avslutad eller ogiltig kod avvisas med svenskt besked. Varje statuskod i endpointens tabell har ett test. Commit gjord. |
| **P19** | | **Fas 2 i CI** | | |
| 2.11 | [ ] | CI enligt avsnitt 14.12, "CI från 2.11", och 5.4 (D128, D131). Allt enligt avsnitt 11 rad 2.11. | Byggare | Villkoren (1)–(5) i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.11 är uppfyllda (D128, D131): alla regeltester och samtidighetstestet går igenom lokalt och i en körning på GitHub. Commit gjord. |
| **P20** | | **Registreringen (väntar på resten av F21)** | | |
| 2.13 | [ ] | Registreringen (A26): en inloggad person registrerar en bostadsrättsförening (A24), visar att hen får företräda föreningen på det sätt som F21 anger när den delen är besvarad, och blir dess styrelse. Föreningen får lägenheter och lokaler med standardregler och en provperiod på 7 dagar (A25, F20). De boende bjuds in med inbjudningarna från 2.14. Domänmodellen och tabellerna finns från 2.1 och 2.2. Sidorna byggs i Fas 4. Arkitekten specar raden i avsnitt 11 när F21 är besvarad. Väntar på resten av F21 (hur föreningen styrks). | Byggare | Villkoren i `docs/ARKITEKTUR.md` avsnitt 11 rad 2.13 är uppfyllda (D-id när raden är specad). Integrationstester visar en registrering från början till slut, att den som registrerar blir styrelse i bara sin förening, att den som inte kan styrka föreningen enligt F21 avvisas med svenskt besked, och att föreningen får en provperiod. Varje statuskod i endpointens tabell har ett test. Commit gjord. |

### Förkrav i Fas 2 och Fas 3

Enligt posten om förkrav, i körordning: varje uppgift och det den
använder, med den uppgift som skapar det, efter kolumnen "Använder" i
avsnitt 11. Allt skapas av en uppgift som körs tidigare. Där den
uppgiften har ett högre nummer står det. Tabellen `fil | skapas i | ändras
i` som posten från 2026-12-01 (P9, 2.0) kräver står i 14.15 i docs/ARKITEKTUR.md.

- 2.0: specen, `docs/decisions.md` (A22–A29, F14, F16, F17, F19–F23 och
  F25) och `docs/ARKITEKTUR.md` från Fas 1.
- 2.1: lösningen, `Directory.Packages.props` och `ProjectReferenceTests`
  (1.3).
- 2.2: domänmodellen (2.1), `Program.cs`, `appsettings.json`,
  `GrannboApiFactory.cs` och `.editorconfig` (1.3), `docker-compose.yml`
  (1.4) och Docker (A12).
- 2.7: databasen och `DatabaseInitializer` (2.2), `StockholmTime` och
  `TestClock` (2.1), `docker-compose.yml` (2.2), resurserna i 7.3 och
  filnamnen i avsnitt 8 (1.14).
- 3.1: `User` och databasen (2.1, 2.2), seed-datan och `DemoData` (2.7),
  `DatabaseInitializer` (2.2), `Grannbo.UnitTests` (2.1; 3.1 lägger till `PersonalNumberTests`), och `docker-compose.yml`, `.env.example`,
  `.gitignore`, `Program.cs` och `GrannboApiFactory.cs` (1.2–1.4, 2.2),
  som 3.1 ändrar.
- 3.2: `PersonalNumber` (3.1), Compose från 3.1 och `appsettings.json`
  (2.2).
- 3.3: `BankIdQrCode` och dess testfil i `Grannbo.UnitTests` (2.1, första användningen i 3.1).
- 3.4: BankID-klienten (3.2), QR (3.3), personnummer (3.1) och databasen
  (2.2).
- 3.5: `SessionService`, `CurrentUser` och `IUserDirectory` (3.4) och
  `AssociationAccess` (2.1).
- 3.6: `DemoData` (2.7) och sessionen (3.5).
- 3.7: API:t för inloggningen (3.4–3.6), `LoginButton` (1.12) och routern
  (1.5b).
- 3.8: BankID-klienten (3.2), inloggningen (3.4, 3.5), webben (3.7) och
  användarens handling enligt F25.
- 2.3: domänmodellen, `StockholmTime`, `TestClock` och `Grannbo.UnitTests`
  (2.1).
- 2.4: regelmotorns ram och `SwedishDates` (2.3).
- 2.5: 2.3 och `ResourceRuleSet` och `FixedTimeSlots` (2.4).
- 2.6: regelmotorns ram och `SwedishDates` (2.3), reglerna (2.4, 2.5) och
  seed-datan (2.7).
- 2.8: databasen (2.2), reglerna (2.4, 2.5), seed-datan och `TimeProvider`
  (2.7), `ApiProblems`, `JsonBody` och `CurrentUser` (3.4, högre nummer,
  körs före), `ICurrentUserAccessor` och JWT-valideringen (3.5, högre
  nummer, körs före) och demo-inloggningen (3.6, högre nummer, körs före).
- 2.9: databasen och `Subscriptions` (2.2), `AssociationAccess` (2.1),
  regelmotorn och reglerna (2.3–2.6), API-grunden (2.8 och 3.4, högre
  nummer, körs före) och JWT och `TestTokens` (3.5, högre nummer, körs
  före).
- 2.10: spärrarna (2.2) och bokningen och `EfApartmentSession` (2.9).
- 2.14: inbjudningarna och gästen i domänmodellen och databasen (2.1,
  2.2), gästens regler i bokningen (2.9), API-grunden (2.8) och
  inloggningen och sessionen (3.4, 3.5).
- 2.11: CI (1.6) och testerna från 2.1–2.10, 2.14 (högre nummer, körs
  före) och 3.1–3.7 (högre nummer, körs före).
- 2.13: föreningen, abonnemanget och inbjudningarna i databasen (2.1,
  2.2), standardreglerna (2.4–2.6), API-grunden (2.8), inbjudningarna
  (2.14, högre nummer, körs före), den inloggade användaren (3.4, 3.5,
  högre nummer, körs före) och resten av svaret på F21.
- 1.18d–1.18f, efter Fas 2: Vanliga frågor (1.18), heron och sidhuvudet
  (1.12, 1.5b), inloggningssidan (3.7), demo-inloggningen (3.6, högre
  nummer, körs före) för "Testa demon" i 1.18e, och svaret på F20:s
  belopp för 1.18f.

Fas 4 använder endpoints från 2.8, 2.9, 2.13, 2.14 och 3.4–3.6, och
1.18d–1.24 använder inloggningssidan från 3.7. Båda körs senare.

### Fas 3 är klar när

F22, som också besvarar F3 för Fas 3 (`docs/ARKITEKTUR.md` 15.15):

- [ ] Uppgifterna 3.1–3.8 är avbockade, och varje arbetspaket (P12–P15)
      har ett skriftligt godkännande från granskaren.
- [ ] Alla tester för 3.1–3.7 är gröna lokalt och i CI. Testerna mot
      BankID körs med en mockad klient (`FakeBankIdClient`).
- [ ] K42 har gett `Passed: 1` mot BankID:s testmiljö med användarens
      testcertifikat och mTLS bara från backend (3.8).
- [ ] Användaren har bekräftat båda stegen i K44 med sitt eget test-BankID:
      QR-kod med BankID-appen på telefonen, och autostart på datorn med
      BankID Security Application (3.8). Autostart på mobilen provas i
      Fas 6.
- [ ] Certifikat, lösenord, adress, nycklar och demoanvändarnas
      personnummer läses ur konfigurationen och finns inte i git, och
      `.env.example` har exempelvärden utan giltiga värden.
- [ ] Användaren har fått sammanfattningen med testresultaten som A23
      kräver och godkänt innan arbetet går vidare.

### Fas 2 är klar när

- [ ] Uppgifterna 2.0–2.11, 2.13 och 2.14 är avbockade, och varje
      arbetspaket i Fas 2 (P9–P11 och P16–P20) har ett skriftligt
      godkännande från granskaren.
- [ ] Alla regeltester och samtidighetstestet går igenom (specen), lokalt
      och i CI.
- [ ] En användare ser och bokar bara i sin egen förening (A22).
- [ ] En förening vars provperiod har slutat kan inte boka, datan finns
      kvar, och demoföreningen spärras aldrig (A25, F20).
- [ ] Styrelsen kan bjuda in boende och en boende kan bjuda in en gäst med
      en kod eller länk som de delar själva, och Grannbo skickar inget
      (A26, A29, F21).
- [ ] En styrelse kan registrera sin förening och styrka den enligt F21
      (A26).
- [ ] En gäst bokar bara inom sin tid och på lägenhetens kvot och avbokar
      bara sina egna bokningar (A29, F23).
- [ ] Inga e-postutskick och ingen kö för utskick finns (F11 besvarad med
      (b)).
- [ ] Ingen betalning finns (F19 (c)).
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
  1.18b"). Med 1.18f kommer en prisplan tillbaka och sidan blir längre
  igen; vi märker det om specen för 1.18f inte säger vilka fönster som
  gäller för `ankare`.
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
- **Planen och avsnitt 11 glider isär igen.** Det inträffade 2026-12-01:
  arkitekten skrev om avsnitt 14 och skrev avsnitt 15 samtidigt som planen
  skrevs om, och granskaren skickade tillbaka 2.0 med fynd om filer utan
  skapande uppgift och om grinden för K42. Arkitekten rättade punkt 1–16
  (D147–D159), varav raderna 2.14 och 3.8 (D158, D159), och planens
  D-id följde med. Vi märker en ny skillnad på
  `node .scratch/d-id-jamforelse.mjs <nr>` för varje rad, som ska ge
  EXIT=0 innan uppgiften lämnas till granskaren, och planens rader skrivs
  om när D-id-mängden på en rad i avsnitt 11 ändras.
- **Data läcker mellan föreningar (A22).** En fråga som glömmer föreningen
  visar en annan förenings lokaler eller bokningar. Vi märker det på
  `TenantIsolationTests` (3.5, 2.8, 2.9) och på de sammansatta främmande
  nycklarna i 2.2.
- **En gäst får åtkomst utanför sin tid eller utanför lägenhetens kvot
  (A29).** Vi märker det på gränstesten för `User.IsGuestActiveOn` i
  2.1 (villkor (3): dagen före, första dagen, sista dagen och dagen efter,
  också vid lokal midnatt på vinter- och sommartid) och i 2.9 (4b).
- **En inbjudningskod kan delas vidare eller användas två gånger (F21).**
  Koden delas utanför Grannbo, så den kan hamna hos fel person. Vi märker
  det på testerna i 2.14 att en använd, avslutad eller ogiltig kod
  avvisas, och på att mottagaren måste logga in med BankID.
- **Provperioden slutar vid fel tidpunkt eller spärrar fel förening.** Vi
  märker det på gränstesten i 2.1 (`Subscription.StatusAt` med gränsen
  − 1 tick, gränsen och + 1 tick) och i 2.9 (4), och på att demoföreningen
  utan abonnemang kan boka.
- **"Testa demon" leder ingenstans innan webbappen finns.** 1.18e körs
  före Fas 4, så efter demo-inloggningen finns bara `/inloggad` från 3.7.
  Vi märker det om specen för 1.18e inte anger vart inloggningen leder;
  därför ska arkitekten ange det, och användaren får veta vad demon visar
  när Fas 1, andra delen, sammanfattas.
- **Fas 3 väntar på användaren (F25).** K42 och K44 kräver användarens
  certifikat och test-BankID. De ligger därför i 3.8, som inte är en grind
  för något paket, och 3.1–3.7 bockas av utan dem, med Compose igång utan
  certifikat. Vi märker det om 3.8 fortfarande väntar vid stoppet efter
  3.7; då frågar vi användaren om F25 igen och om Fas 2, andra delen, får
  starta under tiden. Autostart på mobilen kan inte provas lokalt och
  flyttas till Fas 6.
- **Samtidiga `refresh` loggar ut användaren.** Två samtidiga `refresh`
  under `StrictMode` eller i två flikar kunde räknas som stöld av token.
  3.5 och 3.7 har ett återanvändningsfönster och högst ett `refresh` i
  taget (D154). Vi märker ett fel på testen för två samtidiga `refresh` i
  3.5 och under `StrictMode` i 3.7.
- **Obesvarade frågor stoppar arbetet.** 2.13 väntar på resten av F21,
  3.8 på F25, 1.18f på F20:s belopp och 1.19 på F24. Vi märker det när
  paketet före är godkänt; då stannar vi och frågar användaren igen i
  stället för att gissa.
- **Prisplanen kan lova något som inte finns.** Utan betalning (F19 (c))
  och utan registreringssidor före Fas 4 kan en prisplan med en knapp leda
  till ingenting. Vi märker det om specen för 1.18f har en knapp eller
  länk till registrering eller betalning; därför har 1.18f ingen
  betalningsväg och ingen länk dit förrän sidan finns.
- **Ett riktigt personnummer hamnar i git.** Användarens eget test-BankID
  kan ha ett riktigt personnummer. D136 lägger demoanvändarnas personnummer
  i `.env` utanför git. Vi märker ett fel på K47 i 2.7 och på att
  `.env.example` saknar giltiga värden (3.1).
- **Den unika constrainten (resurs + starttid) kunde hindra att ett avbokat
  pass bokas igen.** Avsnitt 14.3 löser det med ett delindex för aktiva
  bokningar. Vi märker ett fel på `BookingConstraintTests` i 2.2 och på
  testet i 2.9 som avbokar och bokar om samma pass.
- **Sommartid, vintertid och årsskifte ger fel vecka eller fel pass.** Vi
  märker det på gränsfallstesten i 2.3 och 2.4, som körs med en injicerad
  klocka och med `Europe/Stockholm` satt explicit, och på K46 i 2.3.
- **Integrationstesterna mot container kan hänga eller bli långsamma, lokalt
  och i CI.** Vi märker det på K37 i 2.2 (`Docker nås inte` inom 60 s), på
  budgeten för `mutationer-samtidighet` i 2.10 och på att körningen i 2.11
  har en yttre tidsgräns.
- **Seed-datan kan bryta mot reglerna**, till exempel kvoterna per lägenhet.
  Med A23 läggs seed-datan in före regelmotorn, och demo-inloggningen i 3.6
  använder den innan reglerna finns. Vi märker det på `DemoDataRulesTests`
  i 2.6, som ska vara grön utan ändring av seed-datan.
- **BankID:s testmiljö kan vara nere eller ändras.** Då går inloggningen
  inte att visa, fast koden är rätt. Vi märker det på K42 i 3.8 och på
  listan `AVVIKELSER:` i 3.2, och testerna i övrigt körs med
  `FakeBankIdClient`, så CI påverkas inte.
- **En produkt med inloggning bara mot testmiljön (A22, A23, A26, A29).**
  Riktiga boende, gäster och styrelser kan inte logga in eller registrera
  en förening med test-BankID, så tills användaren tecknar avtal är
  inloggningen, registreringen och inbjudningarna bara för test och demo;
  skarp drift kräver certifikat och adress i konfigurationen
  (`docs/bankid.md`). Vi märker det om en text på sidan, i README eller i
  `docs/bankid.md` lovar inloggning eller registrering för riktiga
  föreningar.
- **Ett BankID-certifikat eller lösenord kan hamna i git.** Vi märker det på
  kontrollen i 3.1 (`git check-ignore -v secrets/bankid/x.p12`), på
  kontrollen "Inga hemligheter eller certifikat finns i git", som ska köras
  i varje paket i Fas 3, och på att `.gitignore` (1.2) redan utesluter
  certifikat.
- **Något tas från boka.se (A24, A27).** Upplägget följer boka.se, men
  inget utseende, ingen text och ingen bild får tas därifrån. Vi märker
  det i granskningen av 1.18d–1.18f, 3.7 och Fas 4, där granskaren
  jämför texter och bilder med specen och med källan för varje fil.
- **Fas 2 och Fas 3 ändrar det som 1.18d–1.24 bygger på.** Inloggningen
  ändrar sidhuvudet och heron ("Logga in" blir en länk i 3.7), och README
  får nya kommandon. Vi märker det om 1.18d–1.24 specas mot läget före
  Fas 3; därför specas de först när Fas 2 är klar.
- **Specen bygger fortfarande på appen för notiserna.** Specen beskriver
  påminnelser och besked om lediga pass som push-notiser i appen. Utan app
  (A18) saknades en kanal (F11). Användaren besvarade F11 2026-11-30 med
  (b): påminnelser och besked visas bara på webbsidan, och inga meddelanden
  skickas ut. Vilka besked det är avgörs i F15 innan Fas 4 planeras. Vi
  märker ett återfall om specen för Fas 2 eller Fas 4 räknar med
  push-notiser eller e-post.
