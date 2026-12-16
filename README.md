# Business Esbjerg – Absence Resource Planning

Vi har lavet et ferieplanlægningssystem til Business Esbjerg som eksamensprojekt på 3. semester. Vi har fulgt casen og afklaringerne fra den 16. november.

Medarbejdere kan søge ferie, se deres saldo og se kollegers ferie. Regnskabet behandler ansøgninger, og systemejeren opretter medarbejdere og styrer reglerne. Ferie regnes i timer med to decimaler. Løn og penge håndteres af det eksterne lønsystem.

## Links

- [Åbn programmet](https://business-esbjerg.fly.dev)
- [API og Swagger](https://business-esbjerg-api.onrender.com/swagger)
- [Projektboard](https://github.com/users/R0botninj4/projects/5)
- [GitHub Actions og testresultater](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/actions)
- [Backlog og kravdækning](https://github.com/R0botninj4/Business-Esbjerg-Absence-Resource-Planning/issues/32)

## Hvad virker?

Vi har lavet ferieansøgning, godkendelse, afslag og annullering, separate saldi for uge 1–5 og uge 6 samt fremtidig saldo og fælles ferieoversigt. Der er også sygdom/feriehindringer, ferieoverførsel med skriftlig aftalereference og regnskabets særlige ændring af fremtidig uge 6.

Arbejdsplaner og regler gemmes med historik. Ved ændret arbejdstid bliver timerne regnet om, så medarbejderen beholder samme antal feriedage. Overførsel er slået fra i standardpolitikken, men funktionen er implementeret.

## Teknologi og opstart

Frontend er lavet i React, TypeScript og React Router. Backend er et selvstændigt .NET 10 Web API med Linq2DB og PostgreSQL. Vi bruger GUID'er, servervalidering, OpenAPI/Swagger og swagger-typescript-api til API-klienten.

Du skal have .NET 10 SDK, Bun og Docker med Docker Compose. Kør fra projektets mappe i PowerShell:

```powershell
bun install --frozen-lockfile
bun run dev
```

Scriptet starter lokal PostgreSQL, API og frontend. Åbn http://localhost:3000. Lokal Swagger findes på http://localhost:5159/swagger. Migrationerne køres automatisk ved API-opstart.

På en tom database kan du oprette den første admin ved at sætte disse variabler før opstart. Eksemplet bruger PowerShell 7:

```powershell
$env:SeedAdminEmail = Read-Host "Admin-e-mail"
$env:SeedAdminPassword = Read-Host "Adgangskode" -MaskInput
bun run dev
```

Brug mindst 12 tegn i adgangskoden. Regnskabskontoen kan oprettes med SeedAccountingEmail og SeedAccountingPassword. Opret medarbejdere med ugeplan og en gældende ferieregel, før ferieflowet afprøves.

Frontend ligger på Fly.io, og API og PostgreSQL ligger på Render. API'et kan bruge cirka et minut på at vågne efter inaktivitet. Genstart kan kræve nyt login. **Demoens database udløber 13. januar 2027 kl. 11.04 dansk tid**, så vi skal eksportere data eller ændre hosting inden da.

## Login og adgang

Adgang bliver kontrolleret i API'et, både ud fra brugerens rolle og hvem data tilhører.

| Rolle | Adgang |
| --- | --- |
| Employee | Ser egne ansøgninger, saldo og arbejdsplan. Kan søge ferie, anmode om annullering og overførsel samt anmelde sygdom/feriehindring. Kan se kollegers planlagte ferie, men ikke deres private saldi, kommentarer eller dokumentation. |
| Accounting | Ser medarbejderdata og ændrer arbejdsplaner. Godkender eller afviser ferie, annulleringer, overførsler og feriehindringer. Kan ændre fremtidig uge 6 under casens særlige betingelser. |
| Admin / systemejer | Opretter og administrerer medarbejdere og ansættelser, ændrer planer, regler og kalenderdatoer samt håndterer startsaldi og saldorettelser. Kan læse medarbejdersaldi, men har ikke regnskabets godkendelsesrolle. |

Hver medarbejder har sin egen konto med @businessesbjerg.com-mail. Systemejeren og regnskabet har særskilte rollekonti og bruger deres medarbejderkonto til egen ferie. Systemet tillader højst én konto til hver af de to roller.

Adgangskoder hashes med ASP.NET Cores PasswordHasher. Login bruger cookies, som er Secure og HttpOnly i produktion. Cloudforbindelserne bruger HTTPS, og databaseforbindelsen bruger TLS med certifikatkontrol. Produktionsadgangskoder og forbindelsesstrenge ligger i hostingens miljøvariabler og ikke i Git. De lokale database- og testadgangskoder er kun til udvikling.

## Tests

Vi har brugt **test-last (TL)**. Vi lavede funktionerne først og skrev de automatiserede tests bagefter.

| Type | Antal | Eksempler |
| --- | --- | --- |
| Unit tests | 31 | Timer, ferieperioder, optjening, saldo, gæld, omregning, overførsel og sygdom. |
| Integrationstests | 8 | Login/logout, 401/403, egne/andres saldi, godkendelse/annullering, reservation/frigivelse og migrationer. |
| E2E-tests | 2 | Admin-login/logout samt ferieansøgning, regnskabets godkendelse og gemt status efter genindlæsning. |

Alle 41 tests bestod ved den lokale kontrol den 15. december. De tester centrale flows, men dækker ikke alle mulige situationer. GitHub Actions kører backend- og E2E-tests ved push til main og PR mod main.

Backendtests kræver lokal PostgreSQL på port 5432 med bruger/adgangskode postgres/postgres. Integrationstestene opretter og fjerner deres egne testdatabaser:

```powershell
docker compose up -d db
dotnet test server/BusinessEsbjerg.sln -c Release
```

E2E-tests kræver Node.js og klientens afhængigheder. De bruger en separat database på port 5433:

```powershell
Push-Location Client
bun install --frozen-lockfile
Pop-Location
node node_modules/@playwright/test/cli.js install chromium
docker compose -f e2e/docker-compose.yml up -d
bun run test:e2e
```

## Arbejdsproces og board

Vi har brugt GitHub Issues og Projects til opgaverne samt branches, pull requests, code reviews og GitHub Actions til ændringerne. R0botninj4 har primært arbejdet med backend og tests, Lundemand med frontend og Stupidphoenix med database og ferievalidering.

Vi har ikke gemt et boardbillede fra halvvejs. Det offentlige board viser den aktuelle status, men erstatter ikke det manglende historiske billede. Her er billeder fra den 15. december før aflevering:

![Board før aflevering](docs/screenshots/board-2026-12-15.jpg)

![Done og efterarbejde](docs/screenshots/board-done-2026-12-15.jpg)

## Bæredygtighed

Vi har fjernet unødvendige API-kald, ændret fontindlæsning og gjort siden mere stabil under indlæsning. Serverne på Fly og Render går i dvale, når de ikke bliver brugt.

Vi har ikke gennemført en samlet Lighthouse-måling før og efter. De screenshots, som eksamensopgaven kræver, mangler derfor. Vi påstår ikke, at forbedringerne er dokumenteret med en færdig måling.

## Kendte mangler og videre arbejde

- Samlet hovedferiestatus på medarbejderoversigten viser stadig en pladsholder (#132). Preview på ansøgningssiden virker for den enkelte ansøgning.
- Periodeoversigten viser kun den nyeste udløbne periode med restsaldo og viser ikke backendens separate saldo for uge 1–4 og uge 5.
- Vi har ikke dokumenteret en løsning til alle casens undtagelser om hovedferie og varsling.
- Lighthouse-sammenligningen og boardbilledet fra halvvejs mangler.
- Vi ville gerne teste flere samtidige handlinger og browserflows og forbedre hosting, backup og login efter servergenstart.

Tredjepartslogin er udskudt efter caseafklaringen, da det kræver Business Esbjergs autorisation. Timelønnede og beløbsberegninger ligger uden for det aftalte omfang, og eksterne e-mailnotifikationer er ikke påkrævet.

## Brug af AI

Vi har brugt Codex og Claude til hjælp med kode, gennemlæsning og formuleringer. Codex har også lavet direkte ændringer i projektet.

| Brug | Hvad vi har brugt det til |
| --- | --- |
| Kode | Kodeforslag og rettelser i eksisterende og nye filer. De konkrete eksempler står nedenfor. |
| Feedback | Gennemlæsning af kode og README for at finde fejl og mangler samt sammenligning med issues og krav. Vi har ikke en præcis log over al feedback. |
| Brainstorming | Vi har ikke brugt AI til brainstorming. |
| Tekst | Hjælp til formuleringer i dokumentation, issues, backlog og PR-beskrivelser. |

Dokumenterede eksempler på filer med AI-bidrag:

- **#109:** Nye filer employerChangeHistory.tsx og EmployerChanges.tsx samt ændringer i App.tsx, api/holidayRequests.ts, types/holidayRequest.ts, requestCard.tsx, requestRow.tsx og UserRequests.tsx under Client/src. Nogle filer er senere flyttet; de oprindelige placeringer ses i PR'en.
- **#104:** server/Api/Controllers/HolidayBalancesController.cs og server/Service/HolidayBalances/HolidayTimeBasisResult.cs samt HolidayTimeBasisService.cs.
- **#128/#129:** Client/Dockerfile, Client/fly.toml, Client/src/index.ts, server/Dockerfile, server/Api/Program.cs og scripts/cloud.ps1.

Vi har også fået hjælp til board, Fly og Render. Vi har ikke registreret hvert enkelt kodeforslag, så listen er ikke nødvendigvis komplet. Vi har selv ansvaret for at forstå og kunne forklare koden.
