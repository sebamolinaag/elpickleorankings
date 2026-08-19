# El Pickleo — Rankings de Pickleball

Rankings de pickleball en español: datos **DUPR** (por continente) y **PPA Tour** (por categoría),
actualizados automáticamente todos los lunes.

**Stack:** Next.js 15 (App Router) · Tailwind CSS 4 · TypeScript · Firecrawl · Vercel Blob · Vercel Cron

---

## Arrancar desde cero

Requiere **Node.js LTS (≥ 20)** y, en Windows, **PowerShell 7** (`pwsh`) para los scripts de `/tools`.

```powershell
git config --global core.autocrlf false          # antes de clonar, ver .gitattributes
git clone https://github.com/elpickleonews/elpickleorankings.git Pickleball-Rankings
cd Pickleball-Rankings
npm install
```

### Variables de entorno

`.env.local` no está en el repo. Si tenés acceso al proyecto en Vercel, bajalas de ahí:

```powershell
npx vercel link
npx vercel env pull .env.local
```

Si no, copiá la plantilla y completá a mano:

```powershell
Copy-Item .env.local.example .env.local
```

| Variable | Para qué | Obligatoria |
|---|---|---|
| `FIRECRAWL_API_KEY` | Scrapear DUPR y PPA | Sí, para correr el scraper |
| `BLOB_READ_WRITE_TOKEN` | Leer/escribir los datos en Vercel Blob | Sólo en producción |
| `CRON_SECRET` | Autenticar el endpoint del cron | Sí, para disparar el cron |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics 4 | Opcional |

### Levantar el sitio

```powershell
npm run dev     # http://localhost:3000 → redirige a la pestaña por defecto
```

Sin `BLOB_READ_WRITE_TOKEN`, el sitio lee `data/rankings.json`, que está versionado como
fallback de desarrollo — puede estar desactualizado respecto a producción. Para refrescarlo:

```powershell
.\tools\scrape.ps1          # Windows (verifica el entorno, scrapea y resume el resultado)
npm run scrape              # cualquier plataforma
```

> El scraper consume créditos de Firecrawl. El sitio en producción no depende de esto:
> lo actualiza el cron de Vercel cada lunes.

---

## Cómo se actualizan los datos

`vercel.json` agenda `GET /api/cron/update-rankings` los **lunes 07:00 UTC** (lunes 1:00 AM en
Costa Rica). El handler scrapea, escribe en Vercel Blob e invalida el caché con
`revalidateTag('rankings')`. No hay nada agendado en las máquinas de desarrollo.

Para forzar una actualización a mano: `.\tools\trigger-cron.ps1`

---

## Documentación del repo

| Archivo | Qué contiene |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Guía del proyecto: estructura, design system, **invariantes de producción** que no hay que romper |
| [MIGRACION-WINDOWS.md](MIGRACION-WINDOWS.md) | Setup completo de una máquina Windows nueva, con checklist de verificación |
| [workflows/scrape-rankings.md](workflows/scrape-rankings.md) | Correr el scraper a mano y troubleshooting |
| [.claude/memory-backup/LEEME.md](.claude/memory-backup/LEEME.md) | Restaurar la memoria de Claude Code al cambiar de máquina |

**Antes de tocar `lib/scraper.ts`, `lib/data-store.ts`, el caché o las rutas, leé la sección
"Operational Notes" de [CLAUDE.md](CLAUDE.md)** — son restricciones de runtime que no se deducen
del código y que rompen producción si se cambian.

---

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servir el build |
| `npm run lint` | ESLint |
| `npm run scrape` | Scraper (multiplataforma) |
| `.\tools\scrape.ps1` | Scraper con verificación de entorno y resumen (Windows) |
| `.\tools\trigger-cron.ps1` | Dispara el cron de producción (Windows) |
