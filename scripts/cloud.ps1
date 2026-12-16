param(
    [ValidateSet("start", "stop")]
    [string]$Action = "stop"
)

$app = "business-esbjerg"

$machines = fly machine list --app $app --json | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw "Kunne ikke hente maskiner for $app" }

foreach ($machine in $machines) {
    if ($Action -eq "stop") {
        fly machine update $machine.id --app $app --autostart=false --yes
    } else {
        fly machine update $machine.id --app $app --autostart=true --yes
    }
    if ($LASTEXITCODE -ne 0) { throw "Kunne ikke opdatere $app" }

    fly machine $Action $machine.id --app $app
    if ($LASTEXITCODE -ne 0) { throw "Kunne ikke $Action $app" }
}

if ($Action -eq "stop") {
    Write-Host "Frontend er stoppet. API og database ligger på Render."
}
