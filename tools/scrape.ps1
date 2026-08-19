<#
.SYNOPSIS
    Ejecuta el scraper de rankings de punta a punta en Windows (camino por defecto).

.DESCRIPTION
    Equivalente PowerShell del procedimiento de workflows/scrape-rankings.md:
      1. Verifica que .env.local tenga las claves necesarias (enmascaradas al imprimir).
      2. Corre el scraper (npm run scrape → tsx tools/manual-scrape.ts).
      3. Resume el resultado de data/rankings.json.

    El paso 3 reemplaza a `cat data/rankings.json | head -50`, que no funciona en PowerShell
    porque `head` no existe. Aquí se lee el JSON de verdad y se cuentan los snapshots.

.PARAMETER SkipVerify
    Salta el chequeo de .env.local y va directo al scrape.

.EXAMPLE
    .\tools\scrape.ps1

.EXAMPLE
    pwsh -File tools/scrape.ps1 -SkipVerify
#>
[CmdletBinding()]
param(
    [switch] $SkipVerify
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

. (Join-Path $PSScriptRoot '_common.ps1')

$root    = Get-ProjectRoot
$envFile = Join-Path $root '.env.local'
$dataFile = Join-Path $root 'data/rankings.json'

Write-Host "Proyecto: $root" -ForegroundColor Cyan

# --- 1. Verificar entorno ---------------------------------------------------
if (-not $SkipVerify) {
    Write-Host "`n[1/3] Verificando .env.local" -ForegroundColor Cyan

    if (-not (Test-Path -LiteralPath $envFile)) {
        throw "No existe .env.local. Copiá .env.local.example a .env.local y completá las claves."
    }

    $envVars = Read-DotEnv -Path $envFile
    # FIRECRAWL_API_KEY es la única obligatoria para scrapear en local:
    # sin BLOB_READ_WRITE_TOKEN, data-store.ts escribe a data/rankings.json en vez de a Vercel Blob.
    Assert-EnvKeys -EnvVars $envVars `
        -Required @('FIRECRAWL_API_KEY') `
        -Optional @('BLOB_READ_WRITE_TOKEN', 'CRON_SECRET', 'NEXT_PUBLIC_GA_MEASUREMENT_ID')

    if ($envVars.ContainsKey('BLOB_READ_WRITE_TOKEN') -and -not [string]::IsNullOrWhiteSpace($envVars['BLOB_READ_WRITE_TOKEN'])) {
        Write-Host "  Nota: BLOB_READ_WRITE_TOKEN está definido → se va a escribir en Vercel Blob (produccion), no en data/rankings.json." -ForegroundColor Yellow
    }
}
else {
    Write-Host "`n[1/3] Verificación saltada (-SkipVerify)" -ForegroundColor DarkGray
}

# --- 2. Correr el scraper ---------------------------------------------------
Write-Host "`n[2/3] Ejecutando el scraper (npm run scrape)" -ForegroundColor Cyan

$npm = Resolve-Tool -Name 'npm' -InstallHint 'Instalá Node.js LTS desde https://nodejs.org o con: winget install OpenJS.NodeJS.LTS'

if (-not (Test-Path -LiteralPath (Join-Path $root 'node_modules'))) {
    throw "Falta node_modules. Corré 'npm install' en $root antes de scrapear."
}

Push-Location $root
try {
    & $npm run scrape
    if ($LASTEXITCODE -ne 0) {
        throw "El scraper terminó con código $LASTEXITCODE."
    }
}
finally {
    Pop-Location
}

# --- 3. Verificar la salida -------------------------------------------------
Write-Host "`n[3/3] Verificando data/rankings.json" -ForegroundColor Cyan

if (-not (Test-Path -LiteralPath $dataFile)) {
    Write-Host "  data/rankings.json no existe. Si BLOB_READ_WRITE_TOKEN está definido, los datos fueron a Vercel Blob." -ForegroundColor Yellow
    return
}

$json = Get-Content -LiteralPath $dataFile -Raw -Encoding UTF8 | ConvertFrom-Json

# Con Set-StrictMode -Version Latest, acceder a una propiedad inexistente en un PSCustomObject
# lanza excepción. Por eso cada nivel se resuelve con un helper defensivo en vez de $json.dupr.continental.
function Get-Prop {
    param($Object, [string] $Name)
    if ($null -eq $Object) { return $null }
    $prop = $Object.PSObject.Properties[$Name]
    if ($null -eq $prop) { return $null }
    return $prop.Value
}

$continental = Get-Prop (Get-Prop $json 'dupr') 'continental'
$continents  = @()
if ($null -ne $continental) { $continents = @($continental.PSObject.Properties) }

$snapshots = 0
foreach ($c in $continents) {
    if ($null -ne $c.Value) { $snapshots += @($c.Value.PSObject.Properties).Count }
}

$ppaNode = Get-Prop $json 'ppa'
$ppa = 0
if ($null -ne $ppaNode) { $ppa = @($ppaNode.PSObject.Properties).Count }

Write-Host ("  Archivo:          {0:N0} KB" -f ((Get-Item -LiteralPath $dataFile).Length / 1KB)) -ForegroundColor Green
Write-Host ("  DUPR continentes: {0}" -f $continents.Count) -ForegroundColor Green
Write-Host ("  DUPR snapshots:   {0} (continente x categoría)" -f $snapshots) -ForegroundColor Green
Write-Host ("  PPA categorías:   {0}" -f $ppa) -ForegroundColor Green

if ($snapshots -eq 0 -or $ppa -eq 0) {
    Write-Host "`n  Aviso: alguna sección quedó vacía. Revisá el troubleshooting en workflows/scrape-rankings.md." -ForegroundColor Yellow
}
else {
    Write-Host "`nListo. Levantá el sitio con 'npm run dev' y abrí http://localhost:3000" -ForegroundColor Cyan
}
