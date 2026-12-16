# Business Esbjerg – Absence Resource Planning

Vi har lavet et ferieplanlægningssystem til Business Esbjerg som vores eksamensprojekt på 3. semester på datamatikeruddannelsen. Medarbejderne kan søge ferie, se deres saldo og se, hvornår deres kolleger holder ferie. Regnskabet godkender eller afviser ansøgninger, og systemejeren kan oprette medarbejdere og ændre regler.

Vi har fulgt **Case Details** og afklaringerne fra statusmødet den 16. november. Når de to tekster siger noget forskelligt, har vi fulgt afklaringerne. Systemet regner ferie i timer. Hvis en medarbejder skifter arbejdstid, beholder de samme antal feriedage, mens timerne bliver regnet om. Løn og penge bliver håndteret i lønsystemet.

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

## Sådan er systemet bygget

Vi har delt systemet op i en React-frontend og et .NET Web API. Frontend kalder API'et, som henter og gemmer data i PostgreSQL gennem Linq2DB. Frontend taler altså med API'et og ikke direkte med databasen.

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

Vi har samlet API-kaldene i frontendens api-mappe. Api.ts er genereret med swagger-typescript-api ud fra OpenAPI. De andre filer i mappen indeholder de funktioner, som siderne bruger til at hente og gemme data.

## Kør projektet lokalt

Du skal have Git, .NET 10 SDK, Bun og Docker med Docker Compose installeret. Hvis du vil køre E2E-tests, skal du også have Node.js. I GitHub Actions bruger vi Node 26 og Bun 1.3.14. Kør kommandoerne i PowerShell fra projektets mappe.

```powershell
git clone https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning.git
cd Business-Esbjerg-Absence-Resource-Planning
bun install --frozen-lockfile
bun run dev
```

Startscriptet sørger for databasen i Docker, installerer det, frontend skal bruge, og starter API og frontend. Hvis Docker ikke starter automatisk, skal du åbne Docker Desktop først.

| Lokal tjeneste | Adresse |
| --- | --- |
| Klient | [http://localhost:3000](http://localhost:3000) |
| Swagger UI | [http://localhost:5159/swagger](http://localhost:5159/swagger) |
| OpenAPI | [http://localhost:5159/openapi/v1.json](http://localhost:5159/openapi/v1.json) |
| PostgreSQL | localhost:5432, database business_esbjerg |

Du kan stoppe programmet med Ctrl+C. Data bliver gemt i Docker, så de stadig er der næste gang. API'et kører migration 001–014 ved opstart og gemmer, hvilke der er kørt, i schema_migrations. Der er også en lås, så to opstarter ikke kører migrationerne samtidig.

### Første login

Hvis databasen er tom, skal du først vælge en adminmail og en adgangskode. Sæt dem i samme terminal, som du starter projektet fra:

```powershell
$env:SeedAdminEmail = Read-Host "Lokal admin-e-mail"
$env:SeedAdminPassword = Read-Host "Lokal admin-adgangskode" -MaskInput
bun run dev
```

Eksemplet kræver PowerShell 7 til -MaskInput. Admin og Accounting kan oprettes ved opstart i alle miljøer, hvis deres seedvariabler er angivet, og e-mailen ikke allerede findes. Brug SeedAccountingEmail/SeedAccountingPassword til regnskabskontoen. SeedEmployeeEmail/SeedEmployeePassword bruges kun i Development. Medarbejdermail skal være på @businessesbjerg.com. Brug mindst 12 tegn i adgangskoden. Fjern seedvariablerne efter brug; kontiene er gemt i PostgreSQL.

Log ind i klienten. Opret medarbejder og arbejdsplan samt en gældende ferieregel og relevante kalenderdatoer, før ferieflowet afprøves. Der er presets med og uden uge 6. Standardplanen er 08.00–15.30 mandag–torsdag og 08.00–15.00 fredag, i alt 37 timer.

### Demodata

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

Hvis du ændrer databasens adgangskode, skal du også ændre API'ets forbindelsesstreng. Det er ikke nok bare at ændre Compose-variablen, hvis databasen allerede er oprettet. Adgangskoder til cloudmiljøet ligger i hostingens miljøvariabler og skal ikke ind i Git.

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

## Den online version

```text
Browser → Fly.io: frontend og /api-proxy → Render: .NET API → Render: PostgreSQL
```

Vi har frontend på Fly.io og API og database på Render. API og database lå først på Fly, men vi flyttede dem til Render for at spare på udgifterne. Den gamle Fly-database og det gamle API er slettet.

| Tjeneste | Opsætning |
| --- | --- |
| Frontend | Fly-app `business-esbjerg`, Stockholm, én maskine med 256 MB RAM. Konfiguration i [Client/fly.toml](Client/fly.toml). |
| API | Render Free Web Service, Docker, branch main, rodmappe server, Dockerfile ./Dockerfile, port 10000 og healthcheck /health. |
| Database | Render Free PostgreSQL 18, Frankfurt, 1 GB lager. Forbindelsen gives til API'et som ConnectionStrings__Default. |

Vi flyttede databasen den 14. december 2026 og tjekkede, at antallet af rækker i alle 18 tabeller passede med backupen. Vi tjekkede også login med alle tre roller, en godkendt ferie på 7,50 timer, saldo, logout og OpenAPI gennem den online frontend. Det er beskrevet i [#20](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/issues/20) og [PR #129](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/pull/129).

### Åbn, start og stop

Du kan åbne programmet med linket øverst. Både frontend og API kan gå i dvale, når de ikke bliver brugt. De starter igen ved et besøg, men API'et kan bruge omkring et minut på at vågne. Frontend venter derfor op til 120 sekunder på et svar. Data bliver stadig gemt, selv om serverne sover.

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

Scriptet starter og stopper kun frontend på Fly. Det stopper ikke API eller database på Render. Der kan stadig være udgifter til Fly-lager, selv om en maskine er stoppet. Render Free har også nogle grænser; se [Render Free](https://render.com/docs/free).

### Opdatér den deployede kode

Frontend deployes fra projektroden. Docker Desktop skal køre, når der bygges lokalt:

```powershell
fly deploy ./Client --local-only --ha=false
```

API'et bygges på Render fra det offentlige GitHub-repository. Efter merge til main vælges **Manual Deploy → Deploy latest commit** på API'ets Render-side. Render bygger server/Dockerfile og kører `dotnet Api.dll`. SQL-migrationerne udføres ved API-opstart. Den nye kode er først online, når den også er deployet. Det er ikke nok at merge den på GitHub.

Produktionsmiljøet bruger Production, ASPNETCORE_HTTP_PORTS=10000 og ASPNETCORE_FORWARDEDHEADERS_ENABLED=true. Databaseforbindelsen ligger i Render-miljøvariablen ConnectionStrings__Default og bruger SSL Mode=VerifyFull. Frontendens API_URL er den offentlige Render-API-adresse. Ingen forbindelsesstrenge, passwords eller databasebackups skal lægges i repositoryet.

### Data, login og udløb

Cloud-databasen er separat fra den lokale Docker-database. Cloud-kontiene er demokonti til projektet; loginoplysninger udleveres separat. Adgangskoderne er hashed i databasen. Der må ikke lægges rigtige medarbejderoplysninger i demoopsætningen.

API'ets cookie-nøgler ligger på Render-instansens midlertidige filsystem. En genstart eller opvågning kan derfor kræve nyt login. Det sletter ikke konti, ansøgninger eller saldi.

**Den nuværende Render-database udløber 13. januar 2027 kl. 11.04 dansk tid.** Datoen er aflæst på Render ved oprettelsen. Før udløb skal data eksporteres med PostgreSQL-værktøjer som pg_dump og flyttes til en ny database, eller hostingplanen skal ændres. Derefter opdateres API'ets secret, og login samt ferieflow kontrolleres igen. Render-databasens 30-dages periode fortsætter, selv om frontend og API ikke bruges. Vi bruger gratisopsætningen som en midlertidig demo til eksamen.

## Login og hvem der har adgang til hvad

Vi tjekker adgang i API'et. Frontend viser kun de sider, som passer til brugerens rolle, men det er API'et, der afgør, om et kald er tilladt. En medarbejder må for eksempel kun se sin egen saldo og sine egne ansøgninger.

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

## Ferieberegning og historik

Vi holder uge 1–5 og uge 6 adskilt og viser timer med to decimaler. Hvor mange timer en feriedag bruger, afhænger af medarbejderens plan på den dato. Vi gemmer perioder og gamle versioner af planer og regler, så en ny regel ikke ændrer gamle beregninger.

Optjening køres af API'ets baggrundsarbejde ved opstart og derefter hvert minut. Saldoopslag kan også indhente manglende optjening. Prognoser beregner fremtidige værdier uden at oprette optjeningsposteringer. Første regelversion afgrænser systemets optjeningsgrundlag; ældre ferie registreres med dokumenteret startsaldo.

Ved ændret arbejdstid bevares feriedagværdien, mens timer omregnes. Godkendelse reserverer timer; en anmodning om annullering frigiver først timer ved regnskabets godkendelse. Overførsler og afgørelser bevarer deres grundlag, og gentagne operationer skal ikke give dobbeltbogføring. Historiske startsaldi med ukendt fordeling mellem uge 1–4 og uge 5 markeres, indtil Admin registrerer en dokumenteret fordeling.

## Teststrategi og resultater

Vi har primært brugt **test-last (TL)**. Vi lavede funktionerne først og skrev de automatiserede tests bagefter. Vi har unit tests til beregningerne, integrationstests til API og database og E2E-tests til brugerens vej gennem programmet.

| Testtype | Leveret omfang | Hvad der kontrolleres |
| --- | --- | --- |
| Unit tests, #8/#119 | 31 tests | Timer, ferieperioder, optjening, saldo, omregning, gæld, overførsel, sygdom og varsling. Objekter og assertions uden testdatabase. |
| Integrationstests, #11/#123 | 8 tests | Login/logout, 401/403, egne/andres saldi, ansøgning/godkendelse/annullering, reservation/frigivelse, gentagen bogføring, prognose uden posteringer og migration med bevarede brugerdata. |
| E2E-tests, #14/#124 | 2 browserforløb | Admin-login/logout og medarbejderansøgning med regnskabets kommentar/godkendelse samt gemt status efter genindlæsning. |

Testene har bestået, og de seneste resultater kan ses i GitHub Actions. Vi har valgt at teste de centrale beregninger og flows. Det betyder ikke, at alle tænkelige situationer er testet. E2E-testen tjekker for eksempel godkendelsen og den gemte kommentar, mens integrationstesten tjekker reservation og frigivelse af timer.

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

Vi har brugt GitHub Issues og Projects til at holde styr på opgaverne. Vi har delt arbejdet mellem backend, frontend og database og brugt branches og pull requests til ændringer. Vi har brugt reviews og GitHub Actions, når kode skulle merges. Tests og dokumentation blev samlet som efterarbejde under #97.

| Person | Primært ansvar |
| --- | --- |
| R0botninj4 | Backend, API, beregninger og testarbejde. |
| Lundemand | Frontend, brugerflow og Lighthouse. |
| Stupidphoenix | PostgreSQL, databasearbejde og ferievalidering. |
| Alle tre | Review, sammenhæng mellem delene og aflevering. |

Du kan se vores opgaver og status uden login på det [offentlige projektboard](https://github.com/users/R0botninj4/projects/5). Vi har ikke gemt et boardbillede fra halvvejs. Boardet viser, hvor vi er nu, men ikke hvordan det så ud halvvejs.

Her er billeder af boardet fra den 15. december 2026. På det tidspunkt stod 53 opgaver i Done, dokumentationen i In progress og Lighthouse i Backlog.

![Board før aflevering, 15. december 2026](docs/screenshots/board-2026-12-15.jpg)

![Done og efterarbejde, 15. december 2026](docs/screenshots/board-done-2026-12-15.jpg)

## Bæredygtighed og Lighthouse

Vi har lavet nogle forbedringer af frontend, men vi har ikke lavet en samlet Lighthouse-måling før og efter. Vi mangler derfor de screenshots, som opgaven kræver. Det står også i [#23](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/issues/23).

Vi har blandt andet givet logoet en fast størrelse, ændret indlæsningen af fonte og sørget for, at siden hopper mindre, mens data bliver hentet (#125/#126). Vi har også fjernet unødvendige kald efter arbejdsplaner (#112).

Hvis vi arbejder videre med det, vil vi måle den samme side under de samme forhold før og efter ændringerne. Lighthouse kan vise problemer med performance, men måler ikke direkte strømforbrug eller CO₂. Vi bruger også automatisk dvale på Fly og Render, så serverne ikke kører hele tiden uden at blive brugt.

## Det vi mangler og gerne ville arbejde videre med

- Den online version er en midlertidig demo: Render-databasen udløber 13. januar 2027, API-opvågning kan tage cirka ét minut, og en API-genstart kan kræve nyt login. Hvis systemet skulle bruges fast, skulle vi have mere stabil hosting, backup og gemme cookie-nøglerne mellem genstarter.
- Lighthouse-før/efterundersøgelsen er ikke gennemført, og boardbilledet fra halvvejs findes ikke. Daterede billeder af boardet før aflevering er vedlagt (#23/#28).
- Periodeoversigten viser kun den nyeste udløbne periode med restsaldo. Backendens separate saldo for uge 1–4 og uge 5 vises endnu ikke i frontendtabellen (#96).
- Medarbejderoversigtens felt for samlet hovedferiestatus viser stadig en pladsholdertekst. Ansøgningssiden viser hovedferiestatus for den enkelte ansøgning.
- Hovedferieklassifikation og varslingsvalidering er implementeret. Vi har ikke dokumenteret en løsning til alle undtagelserne i casen (#110).
- Vi ville gerne teste flere situationer, blandt andet flere godkendelser på samme tid, flere browserflows og mere kompliceret historik.
- Vi kunne også indlæse sider efter behov, lægge fonte lokalt og arbejde videre med at få siderne til at hoppe mindre under indlæsning.
- Tredjepartslogin er udskudt, fordi Business Esbjerg skal autorisere integrationen. Det er ifølge caseafklaringerne ikke et aktuelt eksamenskrav. Eksterne e-mailnotifikationer er heller ikke påkrævet.
- Timelønnedes FerieKonto og beløbsberegninger ligger uden for løsningens aftalte omfang.

## Brug af AI

Vi har brugt Codex og Claude som hjælp undervejs. Vi har blandt andet spurgt om kode og regler, fået forslag og brugt dem til at finde fejl og mangler. Vi har også brugt Codex til at ændre kode direkte i projektet.

Vi brugte blandt andet Codex til frontendopgaven i PR #109. Det gjaldt de nye filer Client/src/components/employerChangeHistory.tsx og Client/src/pages/accounting/EmployerChanges.tsx samt tilpasninger i App.tsx, API-mapping, typer og ansøgningskort. Nogle af filerne er flyttet og ændret siden. De gamle placeringer kan ses i PR'en. Codex har desuden ændret server/Api/Controllers/HolidayBalancesController.cs, server/Service/HolidayBalances/HolidayTimeBasisResult.cs og server/Service/HolidayBalances/HolidayTimeBasisService.cs i PR #104.

| Anvendelse | Oplysning |
| --- | --- |
| Kode | AI-forslag og direkte ændringer, herunder eksemplerne ovenfor. Deploymentarbejdet i #128/#129 omfatter også Client/Dockerfile, Client/fly.toml, Client/src/index.ts, server/Dockerfile, server/Api/Program.cs og scripts/cloud.ps1. Vi har desuden fået hjælp til board, Fly og Render. Vi har ikke gemt en log over hvert eneste forslag, så listen er ikke nødvendigvis komplet. |
| Feedback | Vi har fået Codex og Claude til at læse kode og README og pege på ting, der manglede. Codex har også hjulpet med at sammenligne vores kode med opgaverne på boardet. Vi har ikke en præcis liste over al den feedback, vi har fået. |
| Brainstorming | Vi har ikke brugt AI til brainstorming. |
| Tekst | Vi har brugt AI til at gennemlæse kode og dokumentation, påpege mangler og hjælpe med formuleringer. Vi har også fået hjælp til issue-/backlogtekster og PR-beskrivelser. |

Det er stadig vores ansvar at forstå koden og kunne forklare den til eksamen.

## Aflevering og danske eksamensdatoer

Det her er datoerne fra semesterplanen for det danske hold. Vores præcise eksamenstid står i skolens eksamensplan.

| Aktivitet | Dato |
| --- | --- |
| Aflevering af repository-link på WISEflow | Onsdag 16. december 2026 kl. 12.00 |
| Dansk Systems Development II | 6.–7. januar 2027 |
| Dansk Programming II + CDS | 11.–12. januar 2027 |

Den oplyste databaseudløbsdato 13. januar 2027 ligger efter disse eksamensdage. Vi skal fortsat sikre, at demoen er tilgængelig på den individuelle eksamensdag og bevare en databaseeksport.
