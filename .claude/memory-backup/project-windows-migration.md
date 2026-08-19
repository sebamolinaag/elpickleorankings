---
name: project-windows-migration
description: "El Pickleo Rankings se migró de macOS a Windows el 2026-08-15 — PowerShell es el entorno por defecto, no proponer comandos de macOS"
metadata: 
  node_type: memory
  type: project
  originSessionId: ca916108-e1d2-4e08-9bdd-e99b31f4c636
  modified: 2026-08-15T13:08:56.936Z
---

El proyecto **El Pickleo Rankings** se migró de un Mac a un PC con Windows el **2026-08-15**.
Fue una mudanza de una sola vía: el Mac se retira, no hay sincronización entre máquinas.

**Entorno por defecto ahora: Windows + PowerShell 7 (`pwsh`).**

**Cómo trabajar en este proyecto después de la migración:**
- Los scripts operativos son `.ps1` en `/tools`: `scrape.ps1` (verificar env → scrapear → verificar
  salida) y `trigger-cron.ps1` (disparar el cron de producción). `_common.ps1` tiene los helpers.
- Nunca proponer comandos de macOS (`pbcopy`, `pbpaste`, `osascript`, `open -a`, `say`, `sips`,
  `brew`, rutas `/Users/...`) ni utilidades Unix que PowerShell no trae (`head`, `grep`, `sed`, `awk`).
  `cat` sí existe como alias de `Get-Content`, pero `| head -50` no funciona.
- El `curl -H "Authorization: Bearer $CRON_SECRET" ...` documentado antes **no funciona en Windows**:
  el secreto nunca está exportado en el shell (vive en `.env.local`), y en Windows PowerShell 5.1
  `curl` es alias de `Invoke-WebRequest` y no acepta `-H`. Usar `tools/trigger-cron.ps1`.
- Los `.ps1` llevan BOM UTF-8 a propósito: sin BOM, Windows PowerShell 5.1 los lee como ANSI y
  corrompe los acentos y la ñ del texto en español.

**Cómo viaja el proyecto (decidido el 2026-08-19):** por **GitHub**, no por zip ni copia de carpeta.
El repo es `https://github.com/elpickleonews/elpickleorankings` (público, es el mismo que despliega
Vercel). En el PC: `git config --global core.autocrlf false` → `git clone` → `npm install`. Los
secretos se rehidratan con `npx vercel link` + `npx vercel env pull .env.local`, nunca copiando el
archivo a mano. `.gitattributes` fija los finales de línea (repo en LF, `.ps1` en CRLF al checkout).
`.claude/settings.local.json` no viaja: el gitignore global del Mac lo excluye y Claude Code lo recrea.
Como el repo es público, no van secretos, emails ni rutas personales en archivos trackeados.

**Qué NO hay que migrar (verificado, no inventar trabajo alrededor de esto):**
- **No hay scheduler local.** La actualización semanal la corre Vercel Cron (`vercel.json`,
  `0 7 * * 1`), del lado del servidor — sigue funcionando sola, independiente de la máquina.
  No hace falta nada en el Programador de tareas de Windows.
  (Ojo: sí existía un launchd `com.elpickleo.briefing-noticias`, pero es del proyecto
  **ElPickleoNewsletter**, no de este. Ese necesita su propia migración aparte.)
- **No hay servidores MCP en este proyecto.** Su entrada en `~/.claude.json` tiene `mcpServers: {}`.
  Firecrawl se consume vía SDK con `FIRECRAWL_API_KEY`, no vía MCP.
- **No había rutas absolutas del Mac en el código.** La única estaba en `.claude/settings.local.json`
  (`Read(//Users/macseba/**)`), ya removida.

**Por qué importa:** la memoria del proyecto vive fuera del repo, en
`~/.claude/projects/<slug>/memory/`, y el slug se deriva de la ruta absoluta — al cambiar de máquina
cambia el slug y la memoria se pierde. Por eso hay una copia dentro del repo en
`.claude/memory-backup/`, con un `LEEME.md` que explica cómo restaurarla.

**Cómo aplicarlo:** al abrir este proyecto en el PC, leer `MIGRACION-WINDOWS.md` en la raíz.
Ver también [[project-el-pickleo]] para el contexto del proyecto en sí.
