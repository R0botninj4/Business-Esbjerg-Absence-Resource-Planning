# Business Esbjerg – Absence Resource Planning

Et ferieplanlægningssystem til Business Esbjerg, udviklet som eksamensprojekt på datamatikeruddannelsens 3. semester. Medarbejdere kan ansøge om ferie, følge deres saldo og se kollegers planlagte ferie. Regnskabet behandler ansøgninger, og systemejeren administrerer medarbejdere, arbejdsplaner og ferieregler.

Grundlaget er **Case Details** og **Case Details Clarifications From Status Meetings November 16th**. Afklaringerne har forrang ved ændrede krav. Ferie opbevares i timer, men retten til feriedage bevares ved ændringer i arbejdstiden. Alle beløb og økonomisk afregning håndteres af det eksterne lønsystem.

## Links og status

| Ressource | Link eller status |
| --- | --- |
| Kildekode | [GitHub](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning) |
| Projektboard | [GitHub Projects](https://github.com/users/R0botninj4/projects/5) |
| Kravoversigt | [Backlog og kravdækning, #32](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/issues/32) |
| Testkørsler | [GitHub Actions](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/actions) |
| Deployet klient | **Mangler.** Deployment følges i #20. |
| Deployet API og Swagger | **Mangler.** Deployment følges i #20. |

Status pr. 8. december 2026: Kernefunktionerne, unit tests, integrationstests og to E2E-forløb er leveret. Clouddeployment, den endelige Lighthouse-sammenligning og dele af afleveringsmaterialet mangler. Alle eksamenskrav er derfor endnu ikke dokumenteret som opfyldt.

## Funktioner

- Medarbejderkonti med organisationsmail samt særskilte konti til systemejer og regnskab.
- Ansættelser og daterede arbejdsplaner med fem hverdage og fra-/til-tider. Historikken bevares.
- Separate konti for uge 1–5 og uge 6, daterede ferieregler, helligdage og automatisk optjening.
- Ansøgning i hele dage med timer efter arbejdsplanen på de valgte datoer. Preview viser timer, hovedferiestatus, varslingsdato og advarsler.
- Godkendelse, afslag, tilbagetrækning og anmodning om annullering af godkendt ferie.
- Egen feriehistorik, fælles ugekalender med kollegers ferie og fremmøde samt saldo på en fremtidig dato.
- Feriegæld med grænse og frist, dokumenterede startsaldi og omregning ved planskift, hvor antal feriedage bevares.
- Sygdom og feriehindringer med dokumentationsreference, regnskabets afgørelse og tilbageførsel af timer.
- Overførsel med skriftlig aftalereference, godkendelse og loft. Standardpolitikken tillader ikke overførsel.
- Regnskabets begrundede flytning eller aflysning af fremtidig godkendt uge 6 under ekstraordinære omstændigheder. Startet ferie må ikke afbrydes.
- Oversigt over ferieperioder, udløb og tidsgrundlag ved fratræden eller feriehindring.

## Arkitektur og teknologier

Løsningen består af en selvstændig React-klient og en .NET Web API-server. Klienten kalder API'et over HTTP, og API'et læser og skriver PostgreSQL gennem Linq2DB. Klienten har ingen direkte databaseadgang.

| Del | Teknologi og ansvar |
| --- | --- |
| Klient | React 19, TypeScript, React Router og Tailwind CSS. Bun bruges til udvikling og build. |
| API | .NET 10 Web API, servervalidering, cookie-login og rolle-/ejerskabskontrol. |
| Services | Ferie-, saldo-, optjenings- og valideringsregler. |
| Database | PostgreSQL 17, Linq2DB og versionsstyrede SQL-migrationer. Entiteter bruger GUID'er. |
| API-kontrakt | OpenAPI, Swagger UI og klientkode genereret med swagger-typescript-api. |
| Tests | .NET-tests og Playwright med Chromium. GitHub Actions kører backend- og E2E-tests. |

```text
Client/src/
  api/          API-klient, kontrakter og navngivne serverkald
  components/   Komponenter grupperet efter funktion
  context/      Login og fælles data
  pages/        Medarbejder-, regnskabs- og adminsider
  types/        Klientens typer
  utils/        Datoer, formatering og øvrige hjælpere
server/
  Api/          Controllers, login, konfiguration og baggrundsarbejde
  Service/      Forretningsregler og beregninger
  Infra/        Databaseentiteter, Linq2DB og migrationer
  test/         Unit tests og integrationstests
e2e/            Playwright-tests, testdata og isoleret testopsætning
```

API-kald er samlet i klientens api-mappe. Api.ts er genereret fra OpenAPI. De øvrige API-filer giver sider og komponenter navngivne funktioner til de enkelte forløb.

## Lokal opstart

Installér Git, .NET 10 SDK, Bun og Docker med Docker Compose. E2E-tests kræver også Node.js; CI bruger Node 26 og Bun 1.3.14. Kommandoerne nedenfor køres i PowerShell fra projektroden.

```powershell
git clone https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning.git
cd Business-Esbjerg-Absence-Resource-Planning
bun install --frozen-lockfile
bun run dev
```

Startscriptet starter PostgreSQL-containeren, installerer klientens afhængigheder og starter API og frontend, hvis de ikke allerede kører. Docker Desktop skal være tilgængelig. Hvis automatisk Docker-opstart ikke understøttes på din maskine, åbnes Docker manuelt først.

| Lokal tjeneste | Adresse |
| --- | --- |
| Klient | [http://localhost:3000](http://localhost:3000) |
| Swagger UI | [http://localhost:5159/swagger](http://localhost:5159/swagger) |
| OpenAPI | [http://localhost:5159/openapi/v1.json](http://localhost:5159/openapi/v1.json) |
| PostgreSQL | localhost:5432, database business_esbjerg |

Ctrl+C stopper processerne startet af scriptet. Databasen og dens Docker-volume bevares. API'et anvender migration 001–014 ved opstart og registrerer dem i schema_migrations. Migrering er beskyttet mod samtidige kørsler.

### Første login

En tom database får ikke en adminkonto uden konfiguration. Før første opstart kan følgende sættes i samme terminal:

```powershell
$env:SeedAdminEmail = Read-Host "Lokal admin-e-mail"
$env:SeedAdminPassword = Read-Host "Lokal admin-adgangskode" -MaskInput
bun run dev
```

Eksemplet kræver PowerShell 7 til -MaskInput. Seedning kører kun i Development og opretter kontoen, hvis e-mailen ikke findes. Tilsvarende kan SeedAccountingEmail/SeedAccountingPassword og SeedEmployeeEmail/SeedEmployeePassword bruges. Medarbejdermail skal være på @businessesbjerg.com. Brug mindst 12 tegn i adgangskoden. Fjern seedvariablerne efter brug; kontiene er gemt i PostgreSQL.

Log ind i klienten. Opret medarbejder og arbejdsplan samt en gældende ferieregel og relevante kalenderdatoer, før ferieflowet afprøves. Der er presets med og uden uge 6. Standardplanen er 08.00–15.30 mandag–torsdag og 08.00–15.00 fredag, i alt 37 timer.

### Valgfri demodata

[reset-demo.ps1](reset-demo.ps1) **sletter alle eksisterende data i projektets lokale Docker-database** og opretter demoopsætningen. Brug det kun til en lokal database, hvis indhold må erstattes:

```powershell
.\reset-demo.ps1
```

Scriptet oplyser demo-login. De foruddefinerede konti og adgangskoder er alene til lokal demonstration og må ikke bruges på en offentlig installation. Scriptet afviser en ekstern Docker-forbindelse.

### Konfiguration

| Variabel | Formål |
| --- | --- |
| ConnectionStrings__Default | API'ets PostgreSQL-forbindelse. Development har en lokal standard i appsettings.Development.json. |
| POSTGRES_PASSWORD | Adgangskode til Compose-databasen ved initialisering. Lokal standard er postgres. |
| SeedAdminEmail / SeedAdminPassword | Første admin i Development. Seedpar findes også for Accounting og Employee. |
| ASPNETCORE_ENVIRONMENT | Miljø; den lokale launch-profil bruger Development. |
| API_URL | Frontendserverens API-adresse; standard er http://localhost:5159. |
| PORT | Frontendens port; E2E bruger 3001. |

Hvis databaseadgangskoden ændres, skal API'ets forbindelsesstreng svare til den. En ændret Compose-variabel ændrer ikke i sig selv adgangskoden i en allerede initialiseret database. Produktionshemmeligheder skal sættes via hostingmiljøets konfiguration eller secret store og må ikke committes.

### Build og API-generering

```powershell
dotnet build server/BusinessEsbjerg.sln -c Release
Set-Location Client
bun run typecheck
bun run build
# Kræver et kørende Development-API på port 5159:
bun run generate:api
Set-Location ..
```

Klientbuildet skrives til Client/dist. Client har desuden bun run start til produktionsmodus. Deploymentsopsætningen skal afstemmes med den valgte hosting og API-proxy; et lokalt build er ikke i sig selv et clouddeployment.

## Sikkerhed og adgangspolitik

Serveren håndhæver roller og ejerskab. Klientens route guards og menupunkter styrer brugerfladen og erstatter ikke autorisation i API'et. Manglende login afvises, og en medarbejder må ikke læse en anden medarbejders private saldo eller ansøgning.

| Område | Employee | Accounting | Admin / systemejer |
| --- | --- | --- | --- |
| Konti | Ingen administration | Kan se medarbejderoversigt | Opretter, redigerer, deaktiverer og genaktiverer medarbejdere |
| Ansættelser | Læser egne | Læser medarbejderes | Opretter og afslutter |
| Arbejdsplaner | Læser egne | Læser og ændrer | Læser og ændrer |
| Regler og kalenderdatoer | Læser | Læser | Opretter nye daterede versioner |
| Ferieansøgninger | Egne ansøgninger, preview, tilbagetrækning og annulleringsanmodning | Læser og afgør ansøgninger og annulleringer | Ingen generel adgang til regnskabets afgørelsesflow |
| Saldo og tidsgrundlag | Egne data | Medarbejderdata | Medarbejderdata samt startsaldi, rettelser og historisk ugefordeling |
| Sygdom/feriehindringer | Opretter og læser egne | Læser og afgør | Ingen adgang til dette sagsflow |
| Ferieoverførsel | Opretter og læser egne | Læser og afgør | Kan læse; ændrer politik gennem regler |
| Arbejdsgiverændring af uge 6 | Ser egen historik | Kan udføre begrundet ændring under betingelserne | Ingen adgang til afgørelsesendpointet |
| Fælles ferieoversigt | Ser kollegers planlagte ferie og generelt fravær | Kan læse | Kan læse |

Den fælles oversigt viser ikke kollegers private saldi, sygdomsdokumentation eller kommentarer. Hver medarbejder har sin egen konto. Systemet tillader højst én konto til hver af rollerne Accounting og Admin; rollekonti kan ikke deaktiveres eller skifte rolle. Personer med disse opgaver bruger en separat medarbejderkonto til egen ferie. Regnskabets eventuelle godkendelse af egen medarbejderferie håndteres organisatorisk med skriftlig dokumentation.

Adgangskoder hashes med ASP.NET Cores `PasswordHasher<User>` og returneres ikke i API-svar. Login bruger en cookie. Ved efterfølgende requests kontrolleres det, om kontoen stadig er aktiv, og om e-mail og rolle stadig svarer til loginoplysningerne. Deaktivering bevarer historiske data.

Klienten sender API-kald gennem sin server på samme origin. Cloudopsætningen skal verificere HTTPS, proxy og cookieindstillinger på de faktiske URL'er. OpenAPI og Swagger UI er i den nuværende kode kun slået til i Development; offentlig API-dokumentation er derfor også et deploymentpunkt. Production må ikke sættes til Development alene for at vise Swagger.

## Beregninger og historik

Ferie føres på separate konti for uge 1–5 og uge 6 og vises i timer med to decimaler. Hver dags timeforbrug følger den gældende arbejdsplan og kalender. Ansættelser, arbejdsplaner og regler har daterede perioder, så nye regler ikke omskriver tidligere aktiviteter.

Optjening køres af API'ets baggrundsarbejde ved opstart og derefter hvert minut. Saldoopslag kan også indhente manglende optjening. Prognoser beregner fremtidige værdier uden at oprette optjeningsposteringer. Første regelversion afgrænser systemets optjeningsgrundlag; ældre ferie registreres med dokumenteret startsaldo.

Ved ændret arbejdstid bevares feriedagværdien, mens timer omregnes. Godkendelse reserverer timer; en anmodning om annullering frigiver først timer ved regnskabets godkendelse. Overførsler og afgørelser bevarer deres grundlag, og gentagne operationer skal ikke give dobbeltbogføring. Historiske startsaldi med ukendt fordeling mellem uge 1–4 og uge 5 markeres, indtil Admin registrerer en dokumenteret fordeling.

## Teststrategi og resultater

Arbejdet har primært fulgt **test-last (TL)**: Funktioner og regler blev implementeret, og gruppen samlede derefter testarbejdet som efterarbejde. Der er ikke grundlag for at beskrive hele projektet som TDD. Tests er fordelt på tre niveauer, så beregninger, samarbejdet med databasen og brugerens browserforløb kontrolleres hver for sig.

| Testtype | Leveret omfang | Hvad der kontrolleres |
| --- | --- | --- |
| Unit tests, #8/#119 | 31 tests | Timer, ferieperioder, optjening, saldo, omregning, gæld, overførsel, sygdom og varsling. Objekter og assertions uden testdatabase. |
| Integrationstests, #11/#123 | 8 tests | Login/logout, 401/403, egne/andres saldi, ansøgning/godkendelse/annullering, reservation/frigivelse, gentagen bogføring, prognose uden posteringer og migration med bevarede brugerdata. |
| E2E-tests, #14/#124 | 2 browserforløb | Admin-login/logout og medarbejderansøgning med regnskabets kommentar/godkendelse samt gemt status efter genindlæsning. |

Antallene beskriver de leverede tests og tidligere grønne kørsler. Den aktuelle kørselsstatus findes i GitHub Actions. Testpakken er afgrænset til de aftalte kerneforløb; den dokumenterer ikke alle kombinationer, samtidighedssituationer eller hele den tidligere udvidede testliste. E2E-testen kontrollerer ikke alle saldotal eller annullering; reservation og frigivelse kontrolleres i integrationstesten.

### Kør backendtests

```powershell
docker compose up -d db
dotnet test server/BusinessEsbjerg.sln -c Release
```

Integrationstestene kræver lokal PostgreSQL på port 5432 med bruger/adgangskode postgres/postgres og tilladelse til at oprette databaser. Hver testopsætning opretter en midlertidig database med et unikt navn og fjerner den efter brug. Disse faste legitimationsoplysninger er testkonfiguration, ikke produktionskonfiguration.

Unit tests kan køres separat uden PostgreSQL:

```powershell
dotnet test server/test/Service.UnitTests/Service.UnitTests.csproj -c Release
```

### Kør browsertests

```powershell
bun install --frozen-lockfile
Push-Location Client
bun install --frozen-lockfile
Pop-Location
node node_modules/@playwright/test/cli.js install chromium
docker compose -f e2e/docker-compose.yml up -d
bun run test:e2e
```

Playwright starter API på 5160 og frontend på 3001 mod den separate database holiday_e2e på port 5433. Almindelige udviklingsdata bruges ikke. Den lokale E2E-database nulstilles ikke automatisk mellem kørsler; unikke medarbejdermails undgår overlap. Playwright køres med Node, da browseropstart med Bun hang lokalt på Windows.

[e2e/ferieflow-forklaring.txt](e2e/ferieflow-forklaring.txt) forklarer ferieflowet trin for trin. GitHub Actions har særskilte workflows til .NET-tests og E2E-tests ved push til main og PR mod main. Begge starter PostgreSQL 17; E2E-workflowet gemmer traces som artifact ved fejl.

## Arbejdsproces og projektboard

Arbejdet følges i GitHub Issues og Projects med opdeling mellem backend, frontend, database og fælles aflevering. Ændringer afleveres gennem branches og pull requests, hvor review og testresultater indgår før merge. Færdige funktionsopgaver står Done, mens tests og dokumentation følges særskilt under #97.

| Person | Primært ansvar |
| --- | --- |
| R0botninj4 | Backend, API, beregninger og testarbejde. |
| Lundemand | Frontend, brugerflow og Lighthouse. |
| Stupidphoenix | PostgreSQL, databasearbejde og ferievalidering. |
| Gruppen | Review, sammenhæng mellem delene og aflevering. |

**Boardets progression mangler som vedlagte billeder.** Et link til det nuværende board erstatter ikke kravet om billeder halvvejs og ved afslutning. Indsæt gruppens originale billeder her, når de er tilgængelige. Der er ikke fremstillet et nyt billede, som udgiver sig for at være et historisk board.

| Tidspunkt | Dokumentation |
| --- | --- |
| Halvvejs | Mangler originalt screenshot. |
| Ved afslutning | Mangler endeligt screenshot. |

## Bæredygtighed og Lighthouse

Gruppen har brugt Lighthouse til at undersøge klientens performance, layoutstabilitet og øvrige kvalitetsproblemer. Lavere overførsel og mindre unødigt arbejde i browseren er relevant for ressourceforbrug, men en Lighthouse-score er ikke en direkte måling af CO₂ eller energiforbrug.

PR #125/#126 tilføjer meta description, faste logodimensioner, tidligere indlæsning af fonte og pladsreservation under indlæsning. Indlæsningsbeskeder placeres uden at skubbe hele siden, og saldo-/periodevisning reserverer plads. Oprydningen i #112 fjernede også unødvendige opslag af medarbejdernes arbejdsplaner.

Måleforholdene i PR'erne er Desktop, inkognito og produktionsmodus. De beskriver fontrelateret renderblokering reduceret fra cirka 160 ms til 120 ms og en tidligere CLS på 0,42 på medarbejderoversigten. **Den endelige eftermåling og før-/efter-screenshots mangler fortsat i repositoryets dokumentation.** Der er derfor ikke indsat en ny CLS-værdi. Afsluttes i #23 og indsættes her.

| Måling | Før | Efter |
| --- | --- | --- |
| Lighthouse-rapport med alle scores | Original rapport/screenshot mangler | Sammenlignelig rapport/screenshot mangler |
| CLS på medarbejderoversigt | 0,42 ifølge PR #126 | Mangler dokumenteret eftermåling |

## Kendte begrænsninger og videre arbejde

- Clouddeployment og de faktiske klient-/API-links mangler. Login, HTTPS, cookies, databaseforbindelse og migrationer skal verificeres samlet på hostingmiljøet (#20).
- Lighthouse-eftermåling og originale boardbilleder mangler i afleveringsmaterialet (#23/#28).
- Periodeoversigten viser kun den nyeste udløbne periode med restsaldo. Backendens separate saldo for uge 1–4 og uge 5 vises endnu ikke i frontendtabellen (#96).
- Hovedferieklassifikation og varslingsvalidering er implementeret. Generel håndtering af alle aftalte undtagelser er ikke dokumenteret som leveret i #110.
- Mere test af samtidige afgørelser, øvrige browserflows og komplekse historiske datasæt er muligt viderearbejde. De aftalte testleverancer er afsluttet inden for deres beskrevne omfang.
- Lazy loading pr. rolle, lokal fonthosting, komprimering ved deployment og layoutskift på øvrige sider er mulige optimeringer.
- Tredjepartslogin er udskudt, fordi Business Esbjerg skal autorisere integrationen. Det er ifølge caseafklaringerne ikke et aktuelt eksamenskrav. Eksterne e-mailnotifikationer er heller ikke påkrævet.
- Timelønnedes FerieKonto og beløbsberegninger ligger uden for løsningens aftalte omfang.

## Brug af AI

Gruppen har brugt AI som hjælp til at forstå og skrive kodedele ved at stille spørgsmål og få kodeforslag. Gruppen oplyser, at ingen programfil i sin helhed er 100 % AI-kode. Det betyder ikke, at alle linjer er skrevet uden AI-hjælp.

Der har også været direkte AI-redigering i Codex i dette repository. I den dokumenterede chat er frontendleverancen i PR #109 skrevet og rettet gennem Codex, herunder de nye filer Client/src/components/employerChangeHistory.tsx og Client/src/pages/accounting/EmployerChanges.tsx samt tilpasninger i App.tsx, API-mapping, typer og ansøgningskort. Filerne er siden flyttet og bearbejdet gennem andre PR'er; historikken viser den oprindelige placering og de efterfølgende ændringer. Codex har desuden ændret server/Api/Controllers/HolidayBalancesController.cs, server/Service/HolidayBalances/HolidayTimeBasisResult.cs og server/Service/HolidayBalances/HolidayTimeBasisService.cs i PR #104 og skrevet denne README. Redegørelsen skelner derfor mellem gruppens brug af kodeforslag og dokumenterede direkte ændringer.

| Anvendelse | Oplysning |
| --- | --- |
| Kode | AI-forslag til kodedele samt direkte Codex-ændringer beskrevet ovenfor. Den samlede filoversigt for alle gruppemedlemmers AI-bidrag er endnu ikke færdiggjort. |
| Feedback | Codex er brugt til at sammenholde kode, krav, PR-status og backlog samt påpege manglende frontendtilkobling og dokumentation. Øvrige medlemmers brug af AI-feedback er ikke oplyst. |
| Brainstorming | Gruppen har endnu ikke oplyst, om og hvordan AI er brugt til brainstorming. |
| Tekst | AI har formuleret issue-/backlogtekster, PR-beskrivelser og denne README på baggrund af kode og opgavekrav. |

Før aflevering skal gruppen kontrollere og supplere redegørelsen med øvrige berørte filer og deres egen brug af feedback og brainstorming. Gruppen har ansvaret for den afleverede kode og skal kunne forklare løsningen og dens begrænsninger ved eksamen.
