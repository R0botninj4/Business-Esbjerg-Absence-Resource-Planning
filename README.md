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
| Deployet klient | [Business Esbjerg på Fly.io](https://business-esbjerg.fly.dev) |
| Deployet API og Swagger | [Swagger på Render](https://business-esbjerg-api.onrender.com/swagger) |
| OpenAPI i skyen | [API-kontrakt](https://business-esbjerg-api.onrender.com/openapi/v1.json) |
| API-status | [Healthcheck](https://business-esbjerg-api.onrender.com/health) |

Status pr. 15. december 2026: Kernefunktioner, clouddeployment og testpakker er leveret. .NET- og E2E-workflows er grønne på main, commit `e5e54f1`. Den lokale kontrol samme dag bestod med 31 unit tests, 8 integrationstests og 2 E2E-forløb. Lighthouse er ikke gennemført, og manglende afleveringsmateriale er beskrevet i [#23](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/issues/23) og [#28](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/issues/28).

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
| Database | PostgreSQL 17 lokalt og i CI, PostgreSQL 18 på Render. Linq2DB og versionsstyrede SQL-migrationer. Entiteter bruger GUID'er. |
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

Eksemplet kræver PowerShell 7 til -MaskInput. Admin og Accounting kan oprettes ved opstart i alle miljøer, hvis deres seedvariabler er angivet, og e-mailen ikke allerede findes. Brug SeedAccountingEmail/SeedAccountingPassword til regnskabskontoen. SeedEmployeeEmail/SeedEmployeePassword bruges kun i Development. Medarbejdermail skal være på @businessesbjerg.com. Brug mindst 12 tegn i adgangskoden. Fjern seedvariablerne efter brug; kontiene er gemt i PostgreSQL.

Log ind i klienten. Opret medarbejder og arbejdsplan samt en gældende ferieregel og relevante kalenderdatoer, før ferieflowet afprøves. Der er presets med og uden uge 6. Standardplanen er 08.00–15.30 mandag–torsdag og 08.00–15.00 fredag, i alt 37 timer.

### Valgfri demodata

[reset-demo.ps1](reset-demo.ps1) **sletter alle eksisterende data i projektets lokale Docker-database** og opretter demoopsætningen. Brug det kun til en lokal database, hvis indhold må erstattes:

```powershell
.\reset-demo.ps1
```

Scriptet oplyser demo-login og afviser en ekstern Docker-forbindelse. Det ændrer ikke cloud-databasen. Demoopsætningen er til skoleprojektets afprøvning og indeholder ikke rigtige medarbejderdata.

### Konfiguration

| Variabel | Formål |
| --- | --- |
| ConnectionStrings__Default | API'ets PostgreSQL-forbindelse. Development har en lokal standard i appsettings.Development.json. |
| POSTGRES_PASSWORD | Adgangskode til Compose-databasen ved initialisering. Lokal standard er postgres. |
| SeedAdminEmail / SeedAdminPassword | Opretter første admin, hvis e-mailen ikke findes. Accounting har tilsvarende variabler. Employee-seedning kræver Development. |
| ASPNETCORE_ENVIRONMENT | Miljø; den lokale launch-profil bruger Development. |
| ASPNETCORE_HTTP_PORTS | API'ets HTTP-port i containeren. Render bruger 10000. |
| ASPNETCORE_FORWARDEDHEADERS_ENABLED | Sættes til true på Render, så API'et kender det oprindelige HTTPS-kald gennem proxyen. |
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

Klientbuildet skrives til Client/dist. Client har desuden bun run start til produktionsmodus. Den deployede frontend starter Bun med `src/index.ts` og `NODE_ENV=production` via Client/Dockerfile. Den serverer React-klienten og videresender API-kald.

## Clouddeployment og drift

```text
Browser → Fly.io: frontend og /api-proxy → Render: .NET API → Render: PostgreSQL
```

Frontend er projektets eneste app på Fly.io. API og database ligger på Render i Frankfurt. Den tidligere Fly-database, dens lager og Fly-API'et er slettet. Fly-apps fra andre skoleprojekter er ikke en del af denne løsning.

| Tjeneste | Opsætning |
| --- | --- |
| Frontend | Fly-app `business-esbjerg`, Stockholm, én maskine med 256 MB RAM. Konfiguration i [Client/fly.toml](Client/fly.toml). |
| API | Render Free Web Service, Docker, branch main, rodmappe server, Dockerfile ./Dockerfile, port 10000 og healthcheck /health. |
| Database | Render Free PostgreSQL 18, Frankfurt, 1 GB lager. Forbindelsen gives til API'et som ConnectionStrings__Default. |

Databasen blev flyttet 14. december 2026. Alle 18 tabellers rækkeantal blev sammenlignet med backupen. Login med alle tre roller, den eksisterende godkendte ferie på 7,50 timer, saldo, logout og OpenAPI er kontrolleret gennem den offentlige frontend. Kontrolgrundlaget findes i [#20](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/issues/20) og [PR #129](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/pull/129).

### Åbn, start og stop

Åbn klientlinket øverst i README. Normalt skal der ikke køres en kommando: Fly-frontenden stopper automatisk ved inaktivitet og starter ved næste besøg. Render-API'et sover efter 15 minutters inaktivitet og kan tage cirka ét minut om at vågne. Frontendens proxy venter op til 120 sekunder. Databasen bevarer data, når frontend og API sover.

Hvis frontend er stoppet manuelt med scriptet, startes den igen fra projektroden med en konto, der har adgang til Fly-appen:

```powershell
fly auth login
.\scripts\cloud.ps1 start
fly status -a business-esbjerg
```

Manuelt stop slår også automatisk opstart fra, så et besøg ikke tænder frontend igen:

```powershell
.\scripts\cloud.ps1 stop
```

Scriptet styrer kun Fly-frontenden. API og database på Render bliver ikke stoppet af det. Fly-lager kan fortsat koste penge, når en maskine er stoppet. Render Free har forbrugsgrænser; se [Render Free](https://render.com/docs/free).

### Opdatér den deployede kode

Frontend deployes fra projektroden. Docker Desktop skal køre, når der bygges lokalt:

```powershell
fly deploy ./Client --local-only --ha=false
```

API'et bygges på Render fra det offentlige GitHub-repository. Efter merge til main vælges **Manual Deploy → Deploy latest commit** på API'ets Render-side. Render bygger server/Dockerfile og kører `dotnet Api.dll`. SQL-migrationerne udføres ved API-opstart. Et merge til GitHub er ikke i sig selv dokumentation for, at den nye version er deployet.

Produktionsmiljøet bruger Production, ASPNETCORE_HTTP_PORTS=10000 og ASPNETCORE_FORWARDEDHEADERS_ENABLED=true. Databaseforbindelsen ligger i Render-miljøvariablen ConnectionStrings__Default og bruger SSL Mode=VerifyFull. Frontendens API_URL er den offentlige Render-API-adresse. Ingen forbindelsesstrenge, passwords eller databasebackups skal lægges i repositoryet.

### Data, login og udløb

Cloud-databasen er separat fra den lokale Docker-database. Cloud-kontiene er demokonti til projektet; loginoplysninger udleveres separat. Adgangskoderne er hashed i databasen. Der må ikke lægges rigtige medarbejderoplysninger i demoopsætningen.

API'ets cookie-nøgler ligger på Render-instansens midlertidige filsystem. En genstart eller opvågning kan derfor kræve nyt login. Det sletter ikke konti, ansøgninger eller saldi.

**Den nuværende Render-database udløber 13. januar 2027 kl. 11.04 dansk tid.** Datoen er aflæst på Render ved oprettelsen. Før udløb skal data eksporteres med PostgreSQL-værktøjer som pg_dump og flyttes til en ny database, eller hostingplanen skal ændres. Derefter opdateres API'ets secret, og login samt ferieflow kontrolleres igen. Render-databasens 30-dages periode fortsætter, selv om frontend og API ikke bruges. Gratisopsætningen er en midlertidig eksamensdemo.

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

Klienten sender API-kald gennem sin server på samme origin. Browseren behøver derfor ikke direkte adgang til Render eller en åben CORS-politik. Cloudadresserne bruger HTTPS, og produktionscookien er Secure og HttpOnly. Render terminerer HTTPS foran API'et; forwarded headers fortæller API'et om den oprindelige forbindelse. Databaseforbindelsen bruger TLS med certifikatkontrol. OpenAPI og Swagger UI er tilgængelige i både Development og Production; API'ets forretningsendpoints kræver fortsat deres egne rettigheder.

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

Den aktuelle arbejdsfordeling og status kan ses uden login på det [offentlige projektboard](https://github.com/users/R0botninj4/projects/5). Gruppen har ikke gemt et boardbillede fra halvvejs. Det aktuelle offentlige board erstatter ikke den manglende historiske dokumentation.

Nedenstående billeder viser boardet den 15. december 2026 før aflevering: 53 opgaver Done, dokumentationsopgaven In progress og Lighthouse i Backlog. De dokumenterer denne dato, ikke et tidligere tidspunkt.

![Board før aflevering, 15. december 2026](docs/screenshots/board-2026-12-15.jpg)

![Done og efterarbejde, 15. december 2026](docs/screenshots/board-done-2026-12-15.jpg)

## Bæredygtighed og Lighthouse

Gruppen har valgt ikke at gennemføre den samlede Lighthouse-før/efterundersøgelse. De krævede før-/efter-screenshots er derfor ikke leveret. Forbedringerne nedenfor er gennemført, men erstatter ikke dokumentationskravet i eksamensteksten. Manglen er registreret i [#23](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/issues/23).

PR #125/#126 tilføjer meta description, faste logodimensioner, tidligere indlæsning af fonte og pladsreservation under indlæsning. Indlæsningsbeskeder placeres uden at skubbe hele siden, og saldo-/periodevisning reserverer plads. Oprydningen i #112 fjernede også unødvendige opslag af medarbejdernes arbejdsplaner.

En eventuel senere måling skal sammenligne samme side og data med samme desktopindstillinger og produktionsmodus. Lighthouse viser performance og kvalitetsproblemer, men er ikke en direkte CO₂- eller energimåling. Automatisk dvale på Fly og Render begrænser samtidig den tid, hvor ubrugte webservere kører.

## Kendte begrænsninger og videre arbejde

- Cloudmiljøet er en midlertidig demo: Render-databasen udløber 13. januar 2027, API-opvågning kan tage cirka ét minut, og en API-genstart kan kræve nyt login. En permanent løsning kræver en plan for hosting, backup og vedvarende cookie-nøgler.
- Lighthouse-før/efterundersøgelsen er ikke gennemført, og boardbilledet fra halvvejs findes ikke. Daterede billeder af boardet før aflevering er vedlagt (#23/#28).
- Periodeoversigten viser kun den nyeste udløbne periode med restsaldo. Backendens separate saldo for uge 1–4 og uge 5 vises endnu ikke i frontendtabellen (#96).
- Medarbejderoversigtens felt for samlet hovedferiestatus viser stadig en pladsholdertekst. Ansøgningssiden viser hovedferiestatus for den enkelte ansøgning.
- Hovedferieklassifikation og varslingsvalidering er implementeret. Generel håndtering af alle aftalte undtagelser er ikke dokumenteret som leveret i #110.
- Mere test af samtidige afgørelser, øvrige browserflows og komplekse historiske datasæt er muligt viderearbejde. De aftalte testleverancer er afsluttet inden for deres beskrevne omfang.
- Lazy loading pr. rolle, lokal fonthosting og layoutskift på øvrige sider er mulige optimeringer.
- Tredjepartslogin er udskudt, fordi Business Esbjerg skal autorisere integrationen. Det er ifølge caseafklaringerne ikke et aktuelt eksamenskrav. Eksterne e-mailnotifikationer er heller ikke påkrævet.
- Timelønnedes FerieKonto og beløbsberegninger ligger uden for løsningens aftalte omfang.

## Brug af AI

AI er brugt til at forstå regler og kode, få kodeforslag, gennemgå fejl og foretage direkte ændringer i repositoryet. AI-hjælp har omfattet både eksisterende filer og nye filer. Koden beskrives derfor ikke som udelukkende skrevet uden AI-hjælp.

Der har også været direkte AI-redigering i Codex i dette repository. I den dokumenterede chat er frontendleverancen i PR #109 skrevet og rettet gennem Codex, herunder de nye filer Client/src/components/employerChangeHistory.tsx og Client/src/pages/accounting/EmployerChanges.tsx samt tilpasninger i App.tsx, API-mapping, typer og ansøgningskort. Filerne er siden flyttet og bearbejdet gennem andre PR'er; historikken viser den oprindelige placering og de efterfølgende ændringer. Codex har desuden ændret server/Api/Controllers/HolidayBalancesController.cs, server/Service/HolidayBalances/HolidayTimeBasisResult.cs og server/Service/HolidayBalances/HolidayTimeBasisService.cs i PR #104 og skrevet denne README. Redegørelsen skelner derfor mellem gruppens brug af kodeforslag og dokumenterede direkte ændringer.

| Anvendelse | Oplysning |
| --- | --- |
| Kode | AI-forslag og direkte ændringer, herunder eksemplerne ovenfor. Deploymentarbejdet i #128/#129 omfatter også Client/Dockerfile, Client/fly.toml, Client/src/index.ts, server/Dockerfile, server/Api/Program.cs og scripts/cloud.ps1. Gruppen har ikke oplyst yderligere filer eller områder ud over disse og hjælpen til board, Fly og Render. Der findes ikke en fuldstændig registrering pr. kodeforslag; eksemplerne er dokumenterede bidrag, ikke en garanti for en udtømmende historik. |
| Feedback | Codex og Claude har læst README og kode for at finde mangler. Codex er også brugt til at sammenholde kode, krav, PR-status og backlog samt påpege manglende frontendtilkobling og dokumentation. Gruppen har ikke en præcis log over al feedback, fejlfortolkning eller rettelsesforslag. |
| Brainstorming | Gruppen har ikke brugt AI til brainstorming. AI har hjulpet med at formulere issues; dette er beskrevet under tekst. |
| Tekst | AI har formuleret issue-/backlogtekster, PR-beskrivelser, denne README og docs/kontrol-2026-12-15.md på baggrund af kode, opgavekrav, gruppens oplysninger og de observerede testresultater. |

Redegørelsen bygger på gruppens oplysninger og dokumenterede ændringer. Gruppen har ansvaret for den afleverede kode og skal kunne forklare løsningen og dens begrænsninger ved eksamen.

## Aflevering og danske eksamensdatoer

Datoerne nedenfor er oplyst af gruppen fra semesterplanen. Den individuelle placering inden for de angivne eksamensdage fremgår af skolens eksamensplan.

| Aktivitet | Dato |
| --- | --- |
| Aflevering af repository-link på WISEflow | Onsdag 16. december 2026 kl. 12.00 |
| Dansk Systems Development II | 6.–7. januar 2027 |
| Dansk Programming II + CDS | 11.–12. januar 2027 |

Den oplyste databaseudløbsdato 13. januar 2027 ligger efter disse eksamensdage. Gruppen skal fortsat sikre, at demoen er tilgængelig på den individuelle eksamensdag og bevare en databaseeksport.

## Manuel kontrol før aflevering

Den 15. december 2026 blev centrale flows gennemgået i browser med lokale testdata adskilt fra den offentlige demo. Resultater og afgrænsning findes i [kontrolrapporten](docs/kontrol-2026-12-15.md). Gruppen havde ikke selv oplyst yderligere kendte fejl. Kontrollen fandt pladsholderen for samlet hovedferiestatus, som er anført ovenfor. En bred kontrol er ikke en garanti for, at alle mulige forløb er fejlfri.
