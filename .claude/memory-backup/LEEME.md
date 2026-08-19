# Copia de la memoria del proyecto (Claude Code)

## Por qué existe esta carpeta

La memoria que Claude Code guarda de este proyecto **no vive dentro del repo**. Vive en:

```
~/.claude/projects/<slug>/memory/
```

…donde `<slug>` se deriva de la **ruta absoluta** del proyecto. En el Mac era:

```
/Users/macseba/.claude/projects/-Users-macseba-Documents-Claude-Projects-Pickleball-Rankings/memory/
```

Al pasar a Windows, la ruta del proyecto cambia (`C:\Users\...`), **el slug cambia con ella**, y
Claude Code arranca con memoria vacía para este proyecto. Si estos archivos no viajan dentro de la
carpeta, se pierden.

Por eso están acá: son una copia 1:1 de los 7 archivos de memoria, tomada el **2026-08-15**.

## Qué hay adentro

| Archivo | Qué guarda |
|---|---|
| `MEMORY.md` | El índice. Es el único que Claude carga entero en cada sesión. |
| `project-windows-migration.md` | La migración a Windows: qué cambió y qué comandos ya no proponer. |
| `project-el-pickleo.md` | Contexto del proyecto: stack, design system, pipeline de datos, routing. |
| `reference-vercel-blob-private.md` | Cómo leer/escribir en un Vercel Blob privado. |
| `reference-nextjs-cache-cron.md` | `unstable_cache` + `revalidateTag` (no `revalidatePath`). |
| `reference-vercel-deploy-gotchas.md` | Trampas de deploy en Vercel, timing del cron LATAM, DNS Hostinger. |
| `feedback-react-tab-key-collisions.md` | No usar `key={rank}` en UIs con tabs (bug de Safari móvil). |

Ninguno contiene secretos.

---

## Cómo restaurarla en el PC

### Paso 0 — abrir el proyecto en Claude Code una vez

Esto es importante: **primero** abrí Claude Code dentro de la carpeta del proyecto y dejá que
arranque una sesión. Eso crea el directorio con el slug nuevo de Windows. Recién después copiás.

```powershell
cd C:\ruta\a\Pickleball-Rankings
claude
```

Podés cerrarlo enseguida. Sólo necesitábamos que creara la carpeta.

### Paso 1 — restaurar

Desde la raíz del proyecto, en PowerShell 7:

```powershell
.\.claude\memory-backup\restaurar-memoria.ps1
```

El script busca el directorio de este proyecto bajo `$env:USERPROFILE\.claude\projects`,
crea `memory\` si falta y copia los `.md`. No pisa nada sin avisar: si ya hay archivos, los lista
y pide confirmación.

### Alternativa manual

Si preferís hacerlo a mano:

```powershell
# 1. Encontrar el slug nuevo (el que contenga "Pickleball-Rankings")
Get-ChildItem "$env:USERPROFILE\.claude\projects" -Directory |
    Where-Object Name -like '*Pickleball-Rankings*' |
    Select-Object -ExpandProperty FullName

# 2. Copiar (reemplazá <SLUG> por lo que devolvió el comando anterior)
$dest = "$env:USERPROFILE\.claude\projects\<SLUG>\memory"
New-Item -ItemType Directory -Force -Path $dest | Out-Null
Copy-Item .\.claude\memory-backup\*.md -Destination $dest -Exclude 'LEEME.md'
```

> Excluí `LEEME.md` al copiar — es documentación de esta carpeta, no una memoria.
> El script `restaurar-memoria.ps1` ya lo excluye solo.

### Paso 2 — verificar

```powershell
Get-ChildItem "$env:USERPROFILE\.claude\projects\*Pickleball-Rankings*\memory" | Select-Object Name, Length
```

Tienen que aparecer **7 archivos** (`MEMORY.md` + 6 memorias). Después abrí Claude Code en el
proyecto y preguntale algo que sólo esté en la memoria, por ejemplo:

> ¿Por qué el Vercel Blob de este proyecto necesita el header Authorization?

Si responde lo de `blob.url` + `Bearer $BLOB_READ_WRITE_TOKEN` (y no que `downloadUrl` sirve),
la memoria se cargó.

---

## Mantener esta copia al día

Esta carpeta es una **foto**, no un espejo. Si la memoria cambia y querés que viaje de nuevo:

```powershell
$src = (Get-ChildItem "$env:USERPROFILE\.claude\projects" -Directory |
        Where-Object Name -like '*Pickleball-Rankings*' |
        Select-Object -First 1).FullName + '\memory'
Copy-Item "$src\*.md" -Destination .\.claude\memory-backup\ -Force
```
