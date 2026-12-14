param(
    [ValidateSet("start", "stop")]
    [string]$Action = "stop"
)

# Start databasen før API og frontend.
$apps = @("business-esbjerg-db", "business-esbjerg-api", "business-esbjerg")
if ($Action -eq "stop") {
    $apps = @("business-esbjerg", "business-esbjerg-api", "business-esbjerg-db")
}

foreach ($app in $apps) {
    $machines = fly machine list --app $app --json | ConvertFrom-Json
    if ($LASTEXITCODE -ne 0) { throw "Kunne ikke hente maskiner for $app" }

    foreach ($machine in $machines) {
        # Ved stop skal besøg på siden heller ikke starte maskinerne igen.
        if ($Action -eq "stop") {
            fly machine update $machine.id --app $app --autostart=false --yes
        } else {
            fly machine update $machine.id --app $app --autostart=true --yes
        }
        if ($LASTEXITCODE -ne 0) { throw "Kunne ikke opdatere $app" }

        fly machine $Action $machine.id --app $app
        if ($LASTEXITCODE -ne 0) { throw "Kunne ikke $Action $app" }
    }
}

if ($Action -eq "stop") {
    Write-Host "Maskinerne er stoppet. Lagerplads koster stadig, indtil den slettes."
}
