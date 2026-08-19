# Migración a Windows — El Pickleo Rankings

Guía de setup del PC. Mudanza de una sola vía desde el Mac (2026-08-15): el Mac se retira,
no hay sincronización entre máquinas.

**El traslado se hace por GitHub** (`git clone`), no por zip. El repo
[elpickleonews/elpickleorankings](https://github.com/elpickleonews/elpickleorankings) ya existe
y es el mismo que Vercel despliega. Sólo los secretos viajan aparte (§4).

---

## 0. Qué se está moviendo (y qué no)

| Pieza | Estado | Acción |
|---|---|---|
| Código, configs, docs | 940 KB reales | Viaja en el `git clone` |
| Historial git (`.git`) | 892 KB | Viaja en el `git clone` (completo, no shallow) |
| `.claude/memory-backup/` (memoria de Claude) | trackeado en git | Viaja en el `git clone` |
| `.claude/settings.local.json` | local por diseño | **No viaja** — Claude Code lo recrea, ver §2 |
| `data/rankings.json` | trackeado en git | Viaja en el `git clone` |
| `node_modules/` | 461 MB, regenerable | **No viaja** → `npm install` |
| `.next/` | 160 MB, regenerable | **No viaja** → `npm run build` |
| `.env.local` (4 claves) | ignorado por git | **No viaja** → ver §4 (`vercel env pull`) |
| Cron semanal | corre en Vercel | **Nada que instalar**, ver §7 |
| Servidores MCP | este proyecto no usa | **Nada que reconectar**, ver §6 |

> Todo lo que está en git ya fue pusheado antes de retirar el Mac. Si `git status` en el Mac
> no está limpio, no arranques la migración: commiteá y pusheá primero.

---

## 1. Qué instalar en el PC

Con `winget` desde PowerShell (como administrador para las instalaciones):

```powershell
winget install Microsoft.PowerShell        # PowerShell 7 — requerido por los scripts .ps1
winget install OpenJS.NodeJS.LTS           # Node.js LTS + npm
winget install Git.Git                     # Git
winget install Microsoft.VisualStudioCode  # editor (opcional pero recomendado)
```

Después **cerrá y abrí una terminal nueva** para que tome el PATH actualizado, y verificá:

```powershell
$PSVersionTable.PSVersion   # 7.x — si dice 5.1 estás en Windows PowerShell, abrí "PowerShell 7"
node -v                     # v20+ (el Mac corría v25.9.0; cualquier LTS ≥ 20 sirve)
npm -v
git --version
```

> **Usá siempre PowerShell 7 (`pwsh`), no el "Windows PowerShell" azul (5.1).**
> Los scripts asumen PS7 (operadores `&&`, UTF-8 por defecto). Igual llevan BOM UTF-8 para que
> los acentos no se rompan si alguno se ejecuta bajo 5.1.

### Habilitar la ejecución de scripts

Windows bloquea los `.ps1` por defecto. Una sola vez, en PowerShell 7:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Si preferís no cambiar la política, invocá cada script así:
`pwsh -ExecutionPolicy Bypass -File tools\scrape.ps1`

### Claude Code

Instalalo según la vía que uses (CLI, app de escritorio o extensión de VS Code) y logueate con
**la misma cuenta que usabas en el Mac** — es la que tiene el historial y la configuración.

---

## 2. Traer el proyecto al PC

### Recomendado: clonar desde GitHub

Antes de clonar, fijá los finales de línea (el porqué está más abajo):

```powershell
git config --global core.autocrlf false
git config --global user.name  "<tu nombre>"
git config --global user.email "<tu email de GitHub>"
```

Después, cloná en la ubicación final:

```powershell
mkdir C:\Users\<vos>\Documents\Claude\Projects -Force
cd C:\Users\<vos>\Documents\Claude\Projects
git clone https://github.com/elpickleonews/elpickleorankings.git Pickleball-Rankings
cd Pickleball-Rankings
```

Mantené el nombre de carpeta `Pickleball-Rankings`: la ruta del proyecto es lo que define el
slug de la memoria de Claude Code (§5) y lo que ya está documentado en `CLAUDE.md`.

Al primer `git push`, Git te va a pedir credenciales: usá **Git Credential Manager** (viene con
Git for Windows), que abre el login de GitHub en el navegador. Logueate con la cuenta dueña de
la organización `elpickleonews`.

Verificá que llegó todo, incluidos los archivos ocultos (PowerShell no los esconde):

```powershell
Get-ChildItem -Force | Select-Object Mode, Name
Get-ChildItem -Force .claude -Recurse | Select-Object FullName
git log --oneline -5
git status
```

Tienen que aparecer `.claude`, `.gitignore`, `.gitattributes` y `.env.local.example`; dentro de
`.claude`, la carpeta `memory-backup\` con **7 `.md`**, `LEEME.md` y `restaurar-memoria.ps1`.
`git status` debe salir limpio.

> `.claude\settings.local.json` **no** viene en el clone: son permisos locales de Claude Code,
> excluidos por el gitignore global de la máquina vieja. No hace falta — Claude Code lo recrea
> solo la primera vez que aprobás un permiso, y los dos que tenía el Mac (`Bash(python3 -)`)
> eran de macOS. Si querés versionarlo alguna vez, primero sacá la regla del gitignore global.

Lo único que **no** viene en el clone: `node_modules/` (§3), `.next/` (lo regenera el build) y
`.env.local` (§4).

### Fallback: copiar la carpeta a mano

Sólo si GitHub no es una opción (sin red, repo caído). Comprimí en el Mac excluyendo
`node_modules/` y `.next/`, y descomprimí en la ubicación final.

> ⚠️ **`.claude/` es una carpeta oculta.** Empieza con punto, así que el Explorador de Windows
> no la muestra por defecto y, si copiás arrastrando con el mouse, **se queda atrás sin avisarte**
> — junto con la memoria del proyecto y los permisos de Claude Code. Lo mismo con `.gitignore`
> y `.git/`. Activá Explorador → **Vista** → **Mostrar** → **Elementos ocultos** antes de copiar,
> y verificá después con los mismos `Get-ChildItem -Force` de arriba.
>
> Dentro de un `.zip` los ocultos sí viajan; el riesgo está en el arrastre manual.

### Line endings

El repo está normalizado a LF y `.gitattributes` fija la política por tipo de archivo
(`.ps1` en CRLF, el resto en LF). Aun así, poné `core.autocrlf=false` **antes** de clonar: con
el default de Windows (`true`) Git reescribe los finales de línea al checkout y `git status`
te marca archivos modificados que nunca tocaste.

```powershell
git config --global core.autocrlf false
git status   # debe salir limpio
```

Si ya clonaste con `autocrlf=true` y ves todo modificado:

```powershell
git config --global core.autocrlf false
git rm --cached -r .
git reset --hard
```

---

## 3. Instalar dependencias

```powershell
cd C:\Users\<vos>\Documents\Claude\Projects\Pickleball-Rankings
npm install
```

Esto regenera los 461 MB de `node_modules` desde `package-lock.json`. Puede tardar unos minutos.

---

## 4. Restaurar los secretos (`.env.local`)

`.env.local` **nunca viaja por git** — está en `.gitignore` y contiene claves reales. El repo es
público: si alguna clave termina ahí, hay que rotarla.

### Opción A (recomendada): bajarlas de Vercel

Las cuatro claves ya están cargadas como env vars del proyecto en Vercel, así que no hace falta
copiar nada del Mac ni pasar secretos por chat o mail:

```powershell
npx vercel login     # abre el navegador
npx vercel link      # elegí la cuenta y el proyecto elpickleorankings
npx vercel env pull .env.local   # escribe .env.local con los valores de producción
```

Verificá que quedó bien y que sigue ignorado por git:

```powershell
Get-Content .env.local | Select-String -Pattern '^[A-Z_]+=' | ForEach-Object { ($_ -split '=')[0] }
git status --short   # .env.local NO debe aparecer
```

> `vercel env pull` trae también `BLOB_READ_WRITE_TOKEN`. Con esa clave presente, el scraper
> local **escribe en el Blob de producción** en vez de en `data/rankings.json` (ver §8.5). Si
> querés scrapear contra el archivo local, comentá esa línea en `.env.local`.

### Opción B: a mano

Si preferís no linkear Vercel desde el PC:

```powershell
Copy-Item .env.local.example .env.local
notepad .env.local
```

Completá:

| Variable | De dónde sale | Obligatoria |
|---|---|---|
| `FIRECRAWL_API_KEY` | firecrawl.dev → dashboard → API Keys | Sí, para scrapear |
| `BLOB_READ_WRITE_TOKEN` | Vercel → proyecto → Storage → Blob | Sólo si querés escribir a producción desde local |
| `CRON_SECRET` | Vercel → proyecto → Settings → Environment Variables | Sí, para `trigger-cron.ps1` |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | analytics.google.com | Opcional |

> **Nota:** el `.env.local` del Mac tenía sólo las tres primeras — le faltaba
> `NEXT_PUBLIC_GA_MEASUREMENT_ID`, que sí está documentada en `.env.local.example`.
> Si querés analytics en local, completala; en producción ya está seteada en Vercel.

Verificá que quedaron bien (imprime enmascarado, no filtra los valores):

```powershell
.\tools\scrape.ps1 -SkipVerify:$false
```

…o directamente corré el scrape completo (§8).

---

## 5. Restaurar la memoria de Claude Code

La memoria vive **fuera** del repo, en `~/.claude/projects/<slug>/memory/`, y el `<slug>` sale
de la ruta absoluta del proyecto. Al cambiar de máquina cambia el slug y Claude arranca sin
memoria. Por eso hay una copia de los 7 archivos en `.claude\memory-backup\`.

**Paso 0 — abrí Claude Code en el proyecto una vez**, para que cree el directorio con el slug nuevo:

```powershell
cd C:\Users\<vos>\Documents\Claude\Projects\Pickleball-Rankings
claude
```

Podés cerrarlo enseguida.

**Paso 1 — restaurá:**

```powershell
.\.claude\memory-backup\restaurar-memoria.ps1
```

Detecta solo el directorio nuevo, crea `memory\` y copia los `.md` (excluye `LEEME.md`, que es
documentación de la carpeta, no una memoria).

El detalle completo y el procedimiento manual están en
[.claude/memory-backup/LEEME.md](.claude/memory-backup/LEEME.md).

---

## 6. Servidores MCP

**Este proyecto no usa ninguno.** Verificado en `~/.claude.json`: su entrada tiene
`mcpServers: {}`, `enabledMcpjsonServers: []` y `disabledMcpjsonServers: []`.
No hay nada que reconectar, ni OAuth ni API keys que reautorizar para este proyecto.

Firecrawl acá se consume **vía SDK** (`@mendable/firecrawl-js` con `FIRECRAWL_API_KEY`),
no vía MCP — por eso alcanza con el §4.

Para contexto, en el Mac había MCP configurados en **otro** ámbito:

- `trigger` (`npx trigger.dev@4.4.6 mcp`) — a nivel **global**, sin OAuth ni API key en el config.
  Se reinstala solo con `npx` si lo agregás en el PC: `claude mcp add trigger -- npx trigger.dev@4.4.6 mcp`
- `firecrawl` — configurado en los proyectos **MCPProjects** y **Events-Finder**, no en este.
- `beehiiv` — configurado en **ElPickleoNewsletter**, no en este.

Esos tres son parte de la migración de *esos* proyectos, no de éste.

Verificá el estado en el PC con:

```powershell
claude mcp list
```

---

## 7. Automatizaciones agendadas

**No hay nada que instalar en el Programador de tareas de Windows.**

La actualización semanal de rankings la dispara **Vercel Cron**, del lado del servidor:

```json
// vercel.json
{ "crons": [{ "path": "/api/cron/update-rankings", "schedule": "0 7 * * 1" }] }
```

`0 7 * * 1` = lunes 07:00 UTC = **lunes 1:00 AM Costa Rica**. Corre en la infraestructura de
Vercel, es indiferente a tu máquina y **sigue funcionando aunque apagues el Mac hoy mismo**.
No hay `crontab` (verificado: `crontab: no crontab for <usuario>`) ni launchd de este proyecto.

> **Cuidado, esto sí requiere acción aparte:** en `~/Library/LaunchAgents/` del Mac hay un
> `com.elpickleo.briefing-noticias.plist` que apunta a
> `~/Documents/Claude/Projects/ElPickleoNewsletter/tools/briefing-noticias.sh`
> (miércoles 07:07). Ese es del proyecto **ElPickleoNewsletter**, no de éste, y **sí** necesita
> un equivalente en el Programador de tareas cuando migres ese proyecto. Al retirar el Mac
> deja de correr.

### Verificar el cron de Vercel

Vercel → proyecto `elpickleorankings` → **Cron Jobs** → mirá la última ejecución y su status.
Si falla, Vercel manda un mail automático al dueño de la cuenta.

Para forzar una actualización a mano (consume créditos de Firecrawl, sólo cuando haga falta):

```powershell
.\tools\trigger-cron.ps1
```

---

## 8. Verificar que cada pieza quedó funcionando

Corré esto en orden, desde la raíz del proyecto, en PowerShell 7:

### 8.1 Git

```powershell
git status
git remote -v
git log --oneline -3
```

Esperado:

- `git status` **limpio** (`nothing to commit, working tree clean`).
- Remoto `origin` → `https://github.com/elpickleonews/elpickleorankings.git`.
- El último commit es el de portabilidad a Windows (scripts `.ps1`, esta guía, backup de memoria).

Probá que el push funciona con las credenciales del PC, sin cambiar nada:

```powershell
git commit --allow-empty -m "chore: verificar push desde Windows"
git push
```

Si `git status` lista **decenas** de archivos modificados que vos no tocaste, es el problema de
line endings de §2: `git config --global core.autocrlf false`, después `git rm --cached -r .` y
`git reset --hard`.

### 8.2 Que los scripts .ps1 parsean

Los `.ps1` se escribieron en el Mac, donde no había `pwsh` para ejecutarlos. **Este es el primer
lugar donde se validan de verdad.** Chequeo de sintaxis sin ejecutar nada:

```powershell
Get-ChildItem tools\*.ps1, .claude\memory-backup\*.ps1 | ForEach-Object {
    $errors = $null
    [System.Management.Automation.Language.Parser]::ParseFile($_.FullName, [ref]$null, [ref]$errors) | Out-Null
    if ($errors) { Write-Host "ERROR en $($_.Name):" -ForegroundColor Red; $errors | ForEach-Object { Write-Host "  $_" } }
    else { Write-Host "ok  $($_.Name)" -ForegroundColor Green }
}
```

Los 4 tienen que decir `ok`.

### 8.3 Build

```powershell
npm run build
```

Tiene que compilar sin errores de TypeScript y generar `.next\`.

### 8.4 Dev server y routing

```powershell
npm run dev
```

Abrí `http://localhost:3000` — tiene que **redirigir (308)** a
`/dupr/sudamerica/individual-masculino` y mostrar el podio + la lista hasta el puesto 50.
Probá cambiar de tab (DUPR ↔ PPA, y entre continentes): cada tab debe tener su propia URL.

### 8.5 Datos y scraper

Sin gastar créditos, verificá que los datos viajaron:

```powershell
(Get-Content data\rankings.json -Raw | ConvertFrom-Json).dupr.continental.PSObject.Properties.Name
```

Tiene que listar los continentes con datos.

Para probar el scraper de punta a punta (**esto sí consume créditos de Firecrawl**):

```powershell
.\tools\scrape.ps1
```

Esperado: `[ok] FIRECRAWL_API_KEY = fc-...`, el scrape corriendo, y un resumen con
continentes / snapshots / categorías PPA distintos de cero.

### 8.6 Memoria de Claude Code

```powershell
Get-ChildItem "$env:USERPROFILE\.claude\projects\*Pickleball-Rankings*\memory" | Select-Object Name
```

Esperado: **7 archivos**. Después, en Claude Code, preguntá algo que sólo esté en la memoria:

> ¿Por qué el Vercel Blob de este proyecto necesita el header Authorization?

Si contesta lo de `blob.url` + `Bearer $BLOB_READ_WRITE_TOKEN` (y que `downloadUrl` da 403),
la memoria se cargó.

### 8.7 Producción

Abrí `https://rankings.elpickleo.com` — tiene que seguir andando durante toda la migración.
No depende de tu máquina en ningún momento.

---

## 9. Cuando todo verifique: dar de baja el Mac

Recién después de que el checklist esté completo:

- [ ] Borrar `.env.local` del Mac (tiene claves reales en texto plano)
- [ ] Vaciar la papelera
- [ ] Migrar los otros proyectos (`ElPickleoNewsletter` con su launchd, `MCPProjects`,
      `Events-Finder` con sus MCP de firecrawl/beehiiv)
- [ ] Desloguear Claude Code, Vercel CLI y GitHub del Mac

---

## Checklist

**Instalación**
- [ ] PowerShell 7 instalado — `$PSVersionTable.PSVersion` dice 7.x
- [ ] Node.js LTS + npm en el PATH — `node -v` y `npm -v` responden
- [ ] Git instalado — `git --version` responde
- [ ] `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` aplicado
- [ ] Claude Code instalado y logueado con la misma cuenta que en el Mac

**Traslado**
- [ ] `git config --global core.autocrlf false` aplicado **antes** de clonar
- [ ] `git clone` de `elpickleonews/elpickleorankings` en `...\Projects\Pickleball-Rankings`
- [ ] `git status` sale limpio y `git log --oneline -5` muestra el historial
- [ ] `Get-ChildItem -Force` muestra `.claude`, `.git`, `.gitignore`, `.gitattributes`
- [ ] `.claude\memory-backup\` tiene 7 `.md` + `LEEME.md` + `restaurar-memoria.ps1`

**Setup**
- [ ] `npm install` completó sin errores
- [ ] `.env.local` creado con `FIRECRAWL_API_KEY` y `CRON_SECRET` (mínimo)
- [ ] Memoria restaurada con `restaurar-memoria.ps1`

**Verificación**
- [ ] `git status` muestra sólo los archivos de la migración, y el remoto es correcto (§8.1)
- [ ] Los 4 `.ps1` parsean sin errores (§8.2)
- [ ] `npm run build` compila (§8.3)
- [ ] `localhost:3000` redirige a `/dupr/sudamerica/individual-masculino` y los tabs cambian de URL (§8.4)
- [ ] `data\rankings.json` lista continentes (§8.5)
- [ ] `.\tools\scrape.ps1` corre completo *(opcional — consume créditos)*
- [ ] Claude Code responde una pregunta que sólo está en la memoria (§8.6)
- [ ] `https://rankings.elpickleo.com` sigue en línea (§8.7)
- [ ] Vercel → Cron Jobs muestra la última ejecución OK (§7)

**Baja del Mac**
- [ ] `.env.local` borrado del Mac y papelera vaciada
- [ ] Otros proyectos migrados (incluye el launchd de ElPickleoNewsletter)
- [ ] Sesiones deslogueadas
