param(
    [ValidateSet("start", "stop")]
    [string]$Action = "stop"
)

# Databasen kører på Render. Her styrer vi kun API og frontend på Fly.io.
$apps = @("business-esbjerg-api", "business-esbjerg")
if ($Action -eq "stop") {
    $apps = @("business-esbjerg", "business-esbjerg-api")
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
    Write-Host "Fly-maskinerne er stoppet. Render-databasen er stadig tilgængelig."
}
