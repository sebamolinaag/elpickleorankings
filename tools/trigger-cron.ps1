<#
.SYNOPSIS
    Dispara manualmente el cron de producción /api/cron/update-rankings (camino por defecto en Windows).

.DESCRIPTION
    Equivalente PowerShell de:
        curl -H "Authorization: Bearer $CRON_SECRET" https://rankings.elpickleo.com/api/cron/update-rankings

    Ese comando no es portable a Windows por dos motivos:
      - `$CRON_SECRET` asume que el secreto está exportado en el shell; acá vive en .env.local.
      - En Windows PowerShell 5.1, `curl` es un alias de Invoke-WebRequest y no acepta `-H`.

    Este script lee CRON_SECRET de .env.local y usa Invoke-RestMethod.

    OJO: consume créditos de Firecrawl y sobreescribe los datos de producción.
    Pide confirmación salvo que se pase -Force.

.PARAMETER BaseUrl
    URL base del sitio. Por defecto la producción.

.PARAMETER Secret
    CRON_SECRET explícito. Si se omite, se lee de .env.local.

.PARAMETER Force
    Ejecuta sin pedir confirmación.

.EXAMPLE
    .\tools\trigger-cron.ps1

.EXAMPLE
    .\tools\trigger-cron.ps1 -BaseUrl http://localhost:3000 -Force
#>
[CmdletBinding()]
param(
    [string] $BaseUrl = 'https://rankings.elpickleo.com',
    [string] $Secret,
    [switch] $Force
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

. (Join-Path $PSScriptRoot '_common.ps1')

$root    = Get-ProjectRoot
$envFile = Join-Path $root '.env.local'

if (-not $Secret) {
    $envVars = Read-DotEnv -Path $envFile
    if (-not $envVars.ContainsKey('CRON_SECRET') -or [string]::IsNullOrWhiteSpace($envVars['CRON_SECRET'])) {
        throw "No se encontró CRON_SECRET en $envFile. Pasalo con -Secret o completá .env.local."
    }
    $Secret = $envVars['CRON_SECRET']
}

$url = "{0}/api/cron/update-rankings" -f $BaseUrl.TrimEnd('/')

Write-Host "Endpoint: $url" -ForegroundColor Cyan
Write-Host ("Secreto:  {0}" -f (Format-Masked $Secret)) -ForegroundColor Cyan

if (-not $Force) {
    Write-Host "`nEsto consume créditos de Firecrawl y sobreescribe los rankings de producción." -ForegroundColor Yellow
    $answer = Read-Host "¿Continuar? (s/N)"
    if ($answer -notmatch '^(s|si|sí|y|yes)$') {
        Write-Host "Cancelado." -ForegroundColor DarkGray
        return
    }
}

Write-Host "`nDisparando... (el scrape completo puede tardar varios minutos)" -ForegroundColor Cyan

try {
    $response = Invoke-RestMethod -Uri $url `
        -Headers @{ Authorization = "Bearer $Secret" } `
        -Method Get `
        -TimeoutSec 330
}
catch {
    Write-Host "`nFalló la llamada:" -ForegroundColor Red
    Write-Host ("  {0}" -f $_.Exception.Message) -ForegroundColor Red
    if ($_.Exception.Response) {
        Write-Host ("  HTTP {0}" -f [int]$_.Exception.Response.StatusCode) -ForegroundColor Red
    }
    throw
}

Write-Host "`nRespuesta:" -ForegroundColor Green
$response | ConvertTo-Json -Depth 5 | Write-Host

if ($response.PSObject.Properties.Name -contains 'ok' -and $response.ok) {
    Write-Host ("`nOK — {0} snapshots continentales, {1} categorías PPA, lastUpdated {2}" -f `
        $response.continental_snapshots, $response.ppa, $response.lastUpdated) -ForegroundColor Green
}
else {
    Write-Host "`nLa respuesta no trae ok:true — revisá los logs en Vercel." -ForegroundColor Yellow
}
