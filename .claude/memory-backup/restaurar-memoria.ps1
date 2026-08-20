<#
.SYNOPSIS
    Restaura la memoria de Claude Code de este proyecto en el PC.

.DESCRIPTION
    La memoria vive fuera del repo, en ~/.claude/projects/<slug>/memory/, y el <slug> se deriva
    de la ruta absoluta del proyecto — al cambiar de máquina cambia el slug. Este script encuentra
    el directorio nuevo y copia ahí los .md de esta carpeta.

    IMPORTANTE: abrí Claude Code una vez dentro del proyecto ANTES de correr esto, para que
    exista el directorio con el slug de Windows. Ver LEEME.md.

.PARAMETER TargetDir
    Directorio de proyecto en ~/.claude/projects a usar. Si se omite, se detecta solo.

.PARAMETER Force
    Sobreescribe archivos existentes sin preguntar.

.EXAMPLE
    .\.claude\memory-backup\restaurar-memoria.ps1
#>
[CmdletBinding()]
param(
    [string] $TargetDir,
    [switch] $Force
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$source = $PSScriptRoot
$projectsRoot = Join-Path $env:USERPROFILE '.claude\projects'

# La raíz del proyecto es dos niveles arriba de esta carpeta (memory-backup -> .claude -> raíz).
# El nombre de carpeta del proyecto puede variar de una máquina a otra (p. ej. "elpickleorankings"
# en vez de "Pickleball-Rankings" si se clonó con otro nombre) — no lo hardcodeamos.
$projectRoot = Split-Path -Parent (Split-Path -Parent $source)
$projectLeafName = Split-Path -Leaf $projectRoot

# --- Localizar el directorio de proyecto -----------------------------------
if (-not $TargetDir) {
    if (-not (Test-Path -LiteralPath $projectsRoot)) {
        throw "No existe $projectsRoot. Abrí Claude Code al menos una vez antes de restaurar."
    }

    # Slug exacto que usa Claude Code: la ruta absoluta con ':' fuera y separadores → '-'.
    $expectedSlug = ($projectRoot -replace ':', '') -replace '[\\/]', '-'
    $exactMatch = Join-Path $projectsRoot $expectedSlug

    if (Test-Path -LiteralPath $exactMatch) {
        $candidates = @(Get-Item -LiteralPath $exactMatch)
    }
    else {
        # Fallback: cualquier carpeta que contenga el nombre de esta carpeta de proyecto.
        $candidates = @(
            Get-ChildItem -LiteralPath $projectsRoot -Directory |
                Where-Object { $_.Name -like "*$projectLeafName*" }
        )
    }

    if ($candidates.Count -eq 0) {
        throw @"
No se encontró ningún directorio de este proyecto en $projectsRoot.
Se buscó "$expectedSlug" y variantes con "$projectLeafName" en el nombre.
Abrí Claude Code dentro de la carpeta del proyecto una vez (comando: claude), cerralo,
y volvé a correr este script. O pasá la ruta a mano con -TargetDir.
"@
    }

    if ($candidates.Count -gt 1) {
        Write-Host "Hay más de un candidato:" -ForegroundColor Yellow
        $candidates | ForEach-Object { Write-Host ("  " + $_.FullName) }
        throw "Elegí uno y pasalo con -TargetDir."
    }

    $TargetDir = $candidates[0].FullName
}

$memoryDir = Join-Path $TargetDir 'memory'
Write-Host "Origen:  $source"        -ForegroundColor Cyan
Write-Host "Destino: $memoryDir"     -ForegroundColor Cyan

# --- Preparar destino -------------------------------------------------------
if (-not (Test-Path -LiteralPath $memoryDir)) {
    New-Item -ItemType Directory -Force -Path $memoryDir | Out-Null
    Write-Host "Creado el directorio memory\." -ForegroundColor DarkGray
}

# LEEME.md y este script son documentación de la carpeta de backup, no memorias.
$files = @(
    Get-ChildItem -LiteralPath $source -Filter '*.md' |
        Where-Object { $_.Name -ne 'LEEME.md' }
)

if ($files.Count -eq 0) { throw "No hay archivos de memoria en $source." }

# --- Avisar sobre sobreescrituras ------------------------------------------
$existing = @($files | Where-Object { Test-Path -LiteralPath (Join-Path $memoryDir $_.Name) })

if ($existing.Count -gt 0 -and -not $Force) {
    Write-Host "`nYa existen en el destino y se van a sobreescribir:" -ForegroundColor Yellow
    $existing | ForEach-Object { Write-Host ("  " + $_.Name) -ForegroundColor Yellow }
    $answer = Read-Host "`n¿Continuar? (s/N)"
    if ($answer -notmatch '^(s|si|sí|y|yes)$') {
        Write-Host "Cancelado." -ForegroundColor DarkGray
        return
    }
}

# --- Copiar y verificar -----------------------------------------------------
foreach ($f in $files) {
    Copy-Item -LiteralPath $f.FullName -Destination $memoryDir -Force
    Write-Host ("  copiado  {0}" -f $f.Name) -ForegroundColor Green
}

$copied = @(Get-ChildItem -LiteralPath $memoryDir -Filter '*.md')
Write-Host ("`n{0} archivos de memoria en el destino." -f $copied.Count) -ForegroundColor Cyan

if (-not (Test-Path -LiteralPath (Join-Path $memoryDir 'MEMORY.md'))) {
    Write-Host "Aviso: falta MEMORY.md — es el índice que Claude carga en cada sesión." -ForegroundColor Yellow
}
else {
    Write-Host "Listo. Abrí Claude Code en el proyecto y verificá con una pregunta de la memoria (ver LEEME.md)." -ForegroundColor Cyan
}
