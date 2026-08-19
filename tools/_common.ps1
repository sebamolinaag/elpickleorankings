# _common.ps1 — helpers compartidos por los scripts .ps1 de /tools
#
# Reglas de portabilidad que respetan todos los scripts de esta carpeta:
#   - La raíz del proyecto se deriva de la ubicación del propio script ($PSScriptRoot),
#     nunca de una ruta absoluta ni del directorio de trabajo actual.
#   - Los binarios (node, npm) se resuelven vía PATH con Get-Command, nunca por ruta fija.

Set-StrictMode -Version Latest

function Get-ProjectRoot {
    # $PSScriptRoot apunta a <proyecto>/tools sin importar desde dónde se invoque el script.
    return (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
}

function Resolve-Tool {
    <#
        Busca un ejecutable en el PATH. Devuelve la ruta o lanza un error claro.
        En Windows, npm es npm.cmd; Get-Command lo resuelve solo.
    #>
    param(
        [Parameter(Mandatory)][string] $Name,
        [string] $InstallHint = ''
    )

    $cmd = Get-Command $Name -ErrorAction SilentlyContinue
    if (-not $cmd) {
        $msg = "No se encontró '$Name' en el PATH."
        if ($InstallHint) { $msg += " $InstallHint" }
        throw $msg
    }
    return $cmd.Source
}

function Read-DotEnv {
    <#
        Parsea un archivo .env estilo dotenv y devuelve un hashtable.
        Ignora líneas vacías y comentarios; soporta valores entre comillas y el prefijo 'export'.
        Devuelve un hashtable vacío si el archivo no existe.
    #>
    param([Parameter(Mandatory)][string] $Path)

    $values = @{}
    if (-not (Test-Path -LiteralPath $Path)) { return $values }

    foreach ($line in Get-Content -LiteralPath $Path -Encoding UTF8) {
        $trimmed = $line.Trim()
        if ($trimmed -eq '' -or $trimmed.StartsWith('#')) { continue }
        if ($trimmed -notmatch '^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$') { continue }

        $key = $Matches[1]
        $val = $Matches[2].Trim()
        if ($val.Length -ge 2 -and (
                ($val.StartsWith('"') -and $val.EndsWith('"')) -or
                ($val.StartsWith("'") -and $val.EndsWith("'"))
            )) {
            $val = $val.Substring(1, $val.Length - 2)
        }
        $values[$key] = $val
    }
    return $values
}

function Format-Masked {
    # Muestra sólo el prefijo de un secreto, para poder verificarlo sin filtrarlo a la consola.
    param([string] $Value, [int] $Keep = 6)

    if ([string]::IsNullOrEmpty($Value)) { return '(vacío)' }
    if ($Value.Length -le $Keep) { return ('*' * $Value.Length) }
    return $Value.Substring(0, $Keep) + ('…' + '*' * 8)
}

function Assert-EnvKeys {
    <#
        Verifica que las claves requeridas existan y no estén vacías en el hashtable de .env.
        Imprime un resumen enmascarado. Lanza error si falta alguna.
    #>
    # OJO: el parámetro NO puede llamarse $Env — colisiona con el drive $env: de PowerShell.
    param(
        [Parameter(Mandatory)][hashtable] $EnvVars,
        [Parameter(Mandatory)][string[]] $Required,
        [string[]] $Optional = @()
    )

    $missing = @()

    foreach ($key in $Required) {
        if ($EnvVars.ContainsKey($key) -and -not [string]::IsNullOrWhiteSpace($EnvVars[$key])) {
            Write-Host ("  [ok]    {0} = {1}" -f $key, (Format-Masked $EnvVars[$key])) -ForegroundColor Green
        }
        else {
            Write-Host ("  [FALTA] {0}" -f $key) -ForegroundColor Red
            $missing += $key
        }
    }

    foreach ($key in $Optional) {
        if ($EnvVars.ContainsKey($key) -and -not [string]::IsNullOrWhiteSpace($EnvVars[$key])) {
            Write-Host ("  [ok]    {0} = {1}" -f $key, (Format-Masked $EnvVars[$key])) -ForegroundColor Green
        }
        else {
            Write-Host ("  [--]    {0} (opcional, sin definir)" -f $key) -ForegroundColor DarkGray
        }
    }

    if ($missing.Count -gt 0) {
        throw ("Faltan claves en .env.local: {0}" -f ($missing -join ', '))
    }
}
