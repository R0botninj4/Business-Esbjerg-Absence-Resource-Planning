param(
    [ValidateSet("start", "stop")]
    [string]$Action = "stop"
)

# API og database kører på Render. Her styrer vi kun frontend på Fly.io.
$apps = @("business-esbjerg")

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
    Write-Host "Frontend er stoppet. API og database ligger på Render."
}
