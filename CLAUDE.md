# CLAUDE.md — El Pickleo · Rankings de Pickleball

## WAT Framework

This project uses the **WAT** framework to structure all AI-assisted work:

| Letter | Stands For | Role |
|--------|-----------|------|
| **W**  | Workflows  | Step-by-step procedure files that orchestrate the work |
| **A**  | Agent      | Claude Code — the AI that reads, plans, and executes |
| **T**  | Tools      | Scripts and integrations the Agent uses to get things done |

---

## Project

**El Pickleo Rankings** — página web de rankings de pickleball en español. Muestra datos DUPR (por continente y país) y PPA Tour (por categoría). Actualización automática cada lunes.

Stack: Next.js 15 · Tailwind CSS 4 · TypeScript · Firecrawl · Vercel Blob · Vercel Cron Jobs

**Plataforma de desarrollo: Windows + PowerShell 7 (`pwsh`).** Este proyecto se migró desde macOS
en agosto de 2026. Los scripts operativos son `.ps1` en `/tools`. No propongas comandos de macOS
(`pbcopy`, `osascript`, `open -a`, `brew`, rutas `/Users/...`) ni utilidades Unix ausentes en
PowerShell (`head`, `grep`, `sed`, `awk`). Ver `MIGRACION-WINDOWS.md` en la raíz.

---

## Folder Structure

```
/
├── README.md                  ← quickstart público: clonar, env vars, correr, scripts
├── CLAUDE.md                  ← you are here
├── MIGRACION-WINDOWS.md       ← setup del PC paso a paso + checklist
├── .gitattributes             ← finales de línea: LF en el repo, CRLF al checkout de los .ps1
├── .claude/
│   ├── settings.local.json    ← permisos locales de Claude Code (no versionado, se recrea)
│   └── memory-backup/         ← copia viajera de la memoria del proyecto + LEEME.md
├── app/                       ← Next.js App Router
│   ├── layout.tsx             ← root layout, fonts, site-wide metadata, lang="es"
│   ├── globals.css            ← Tailwind + CSS vars (colors, fonts)
│   ├── sitemap.ts             ← dynamic sitemap.xml (one URL per populated tab combo)
│   ├── dupr/[continent]/[category]/page.tsx ← DUPR page, e.g. /dupr/sudamerica/individual-masculino
│   ├── ppa/[category]/page.tsx               ← PPA page, e.g. /ppa/individual-masculino
│   └── api/cron/update-rankings/route.ts ← weekly cron endpoint
├── components/                ← UI components
│   ├── Header.tsx             ← dark green nav with lime CTA
│   ├── Hero.tsx               ← H1 + lastUpdated metadata line
│   ├── RankingToggle.tsx      ← DUPR / PPA pill switcher (Link-based)
│   ├── CategoryToggle.tsx     ← tab row for sub-categories (Link-based)
│   ├── RankingsPanel.tsx      ← client component: active tab from route props, renders layout
│   ├── PodiumCards.tsx        ← top 3 featured cards
│   ├── RankingList.tsx        ← positions 4–50 row list
│   ├── TrendBadge.tsx         ← ▲▼● trend indicator
│   ├── GlossarySection.tsx    ← "¿Qué es DUPR?" explainer cards
│   ├── NewsletterCTA.tsx      ← email signup, dark green bg
│   └── Footer.tsx
├── lib/
│   ├── types.ts               ← TypeScript interfaces + display label maps (accented, for UI)
│   ├── slugs.ts               ← Spanish URL slug maps + reverse lookups + href builders
│   ├── site.ts                ← SITE_URL constant
│   ├── get-cached-rankings.ts ← shared unstable_cache wrapper (tag 'rankings'), used by all routes + sitemap
│   ├── get-last-updated.ts    ← scans all snapshots for the most recent lastUpdated
│   ├── build-json-ld.ts       ← per-route JSON-LD (WebSite/WebPage/Dataset/ItemList/FAQPage)
│   ├── flag.ts                ← ISO → emoji flag helper
│   ├── scraper.ts             ← Firecrawl scraping logic
│   └── data-store.ts          ← local JSON (dev) / Vercel Blob (prod)
├── data/
│   └── rankings.json          ← local data store (dev only)
├── public/
│   ├── robots.txt             ← allows all AI crawlers
│   └── llms.txt               ← LLM/AI discovery file
├── tools/
│   ├── manual-scrape.ts       ← CLI runner multiplataforma: npm run scrape
│   ├── scrape.ps1             ← ★ por defecto: verifica env → scrapea → verifica salida
│   ├── trigger-cron.ps1       ← ★ por defecto: dispara el cron de producción
│   └── _common.ps1            ← helpers .ps1 (raíz vía $PSScriptRoot, binarios vía PATH)
├── workflows/
│   └── scrape-rankings.md     ← how to run the scraper manually
├── temp/
│   ├── outputs/               ← agent writes results here
│   └── resources/             ← source data files for agent input
├── vercel.json                ← cron: every Monday 07:00 UTC
├── next.config.ts             ← typedRoutes + `/` → default tab redirect (308)
└── .env.local.example         ← required env vars template
```

---

## Design System (strict — do not deviate)

| Token | Value |
|---|---|
| Brand dark | `#0F1F00` |
| Brand lime | `#C5F230` |
| Background soft | `#F4F7E8` |
| Border | `#E5E7EB` |
| Secondary text | `#6B7280` |
| Card radius | `14px` |
| Pill radius | `999px` |
| Display font | Bricolage Grotesque (Bold/SemiBold) |
| Body font | Inter (Regular/Medium) |

Rules: **no shadows, no gradients, no 3D effects**. Flat design only.

---

## Workflows (W)

Workflows live in `/workflows/`. Read the relevant workflow before starting a task.

| Workflow | Purpose |
|---|---|
| `scrape-rankings.md` | Run the Firecrawl scraper manually |

---

## Agent (A)

Claude Code is the Agent. At the start of every session:
1. Read this file (`CLAUDE.md`)
2. Identify the relevant workflow in `/workflows/`
3. Use tools from `/tools/` as directed
4. Write temporary results to `/temp/outputs/`
5. Source data goes in `/temp/resources/`

---

## Tools (T)

| Tool | Command | Purpose |
|---|---|---|
| **scrape.ps1** ★ | `.\tools\scrape.ps1` | Verifica `.env.local` → corre el scraper → resume `data/rankings.json` |
| **trigger-cron.ps1** ★ | `.\tools\trigger-cron.ps1` | Dispara `/api/cron/update-rankings` en producción (lee `CRON_SECRET` de `.env.local`) |
| manual-scrape.ts | `npm run scrape` | Runner crudo del scraper. Multiplataforma; `scrape.ps1` lo envuelve |

★ = camino por defecto en Windows. Los `.ps1` requieren PowerShell 7 (`pwsh`).

---

## Required Environment Variables

Copy `.env.local.example` to `.env.local` and fill in:

```bash
FIRECRAWL_API_KEY=    # from firecrawl.dev
BLOB_READ_WRITE_TOKEN= # from Vercel Blob integration
CRON_SECRET=           # any random string
```

---

## Running Locally

PowerShell 7 (`pwsh`), desde la raíz del proyecto:

```powershell
npm install
Copy-Item .env.local.example .env.local
# completá FIRECRAWL_API_KEY en .env.local
npm run dev          # dev server en http://localhost:3000
.\tools\scrape.ps1   # verifica env, scrapea y resume data/rankings.json
```

Si Windows bloquea los `.ps1`, habilitalos una sola vez:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

---

## Deploying to Vercel

1. Push to GitHub
2. Import project in Vercel dashboard
3. Add **Vercel Blob** storage integration
4. Set env vars: `FIRECRAWL_API_KEY`, `BLOB_READ_WRITE_TOKEN`, `CRON_SECRET`
5. Deploy
6. Trigger first scrape manually: `GET /api/cron/update-rankings` with `Authorization: Bearer <CRON_SECRET>`

Cron runs automatically every Monday at 07:00 UTC (defined in `vercel.json`).

---

## Working Rules

- Always read the relevant workflow file before starting a task
- Follow the design system strictly — no deviations without explicit instruction
- Write intermediate results to `/temp/outputs/`
- Place source data in `/temp/resources/` before running workflows
- `temp/` contents are ephemeral — not source of truth
- Do not modify files outside the project directory without explicit instruction

---

## Operational Notes (invariants — do not regress)

These are runtime constraints not obvious from code. Modifying them will break production.

### Scraper (`lib/scraper.ts`)
- **`waitFor: 6000`** on DUPR scrapes — DUPR is an SPA and rendering takes ~6s. Lower values cause cross-continent contamination (e.g. Chilean players showing up in North America).
- **DUPR metric filter** `metric >= 1.5 && metric <= 9.0` — drops contaminated rows where PPA-like values (1,000+) sneak into the parsed markdown.
- **Sort + dedupe + re-rank** after parsing each section: sort by metric desc → deduplicate by player name (keep highest) → reassign sequential ranks. Skipping any of these reintroduces duplicate ranks and out-of-order rows.
- **Country ISO map** (`COUNTRY_ISO`) must be kept up-to-date. New countries that appear in scraped data will show the ISO code instead of the name. Add entries when a player surfaces with a missing mapping.

### Data store (`lib/data-store.ts`)
- The Vercel Blob store is **private**. Reads must use `Authorization: Bearer ${BLOB_READ_WRITE_TOKEN}` header on `blob.url`. `downloadUrl` returns 403.
- Writes require `access: 'private'` AND `allowOverwrite: true` — otherwise repeated writes (every Monday) throw.

### Cache invalidation
- `lib/get-cached-rankings.ts` wraps rankings in `unstable_cache` with `tags: ['rankings']` and a 7-day revalidate window. Every route (`app/dupr/[continent]/[category]/page.tsx`, `app/ppa/[category]/page.tsx`, `app/sitemap.ts`) imports this single shared instance — do not redefine `unstable_cache` inline in a new route, or it'll get its own cache entry and `revalidateTag('rankings')` won't refresh it.
- The cron handler (`app/api/cron/update-rankings/route.ts`) MUST call `revalidateTag('rankings')` after writing — `revalidatePath('/')` does not invalidate `unstable_cache`.

### URL routing / slugs (`lib/slugs.ts`)
- Per-tab pages live at `/dupr/[continente]/[categoria]` and `/ppa/[categoria]`, with Spanish slugs (e.g. `sudamerica`, `individual-masculino`) mapped to the internal English enum values (`DuprContinent`/`DuprCategory`/`PpaCategory`) via `lib/slugs.ts`. These slug maps are separate from `DUPR_CONTINENT_LABELS`/`DUPR_CATEGORY_LABELS`/`PPA_CATEGORY_LABELS` in `lib/types.ts` (those are accented UI display labels, not URL-safe) — keep both in sync when a new continent/category is ever added.
- Routes render dynamically (no `generateStaticParams`) — a combination with no scraped snapshot yet (e.g. `oceania`, which the scraper attempts but currently has no data) 404s via `notFound()` instead of failing to build. Once DUPR publishes data for it, the route starts working immediately on the next cache revalidation, with no code changes or redeploy needed.
- `/` redirects (308, permanent) to the default tab via `next.config.ts` `redirects()`, sourced from `DEFAULT_DUPR_CONTINENT`/`DEFAULT_DUPR_CATEGORY` in `lib/slugs.ts` — don't hardcode the destination path elsewhere; update those two constants if the default tab ever changes.

### UI (`components/RankingsPanel.tsx`)
- The `<div>` wrapping `<PodiumCards>` + `<RankingList>` must have `key={snapshotKey}` where `snapshotKey` combines ranking type + continent + category. Without it, mobile Safari leaves stale DOM from previous tabs visible (PPA rows appearing in DUPR view).
- `PodiumCards` and `RankingList` items use composite keys `${player.rank}-${player.name}` — not rank alone — as defense-in-depth.

### Cron schedule
- `vercel.json` cron `0 7 * * 1` = Monday 07:00 UTC = **Monday 1:00 AM Costa Rica** (UTC-6). If the timezone offset ever changes (e.g. DST elsewhere), reconfirm the UTC schedule.
- Vercel sends an automatic email to the account owner if the cron throws. Verify the cron last-run status in Vercel → project → Cron Jobs.

### Manual scrape (for testing fixes)
Production manual trigger — only when authorized, consumes Firecrawl credits:
```powershell
.\tools\trigger-cron.ps1
```
Expected response: `{"ok":true,"lastUpdated":"...","continental_snapshots":24,"ppa":6}`

El `curl -H "Authorization: Bearer $CRON_SECRET" ...` que aparecía acá era del Mac y **no
funciona en Windows**: `$CRON_SECRET` nunca está exportado en el shell (vive en `.env.local`)
y en Windows PowerShell 5.1 `curl` es un alias de `Invoke-WebRequest` que no acepta `-H`.

### Plataforma (post-migración)
- No hay scheduler local. La actualización semanal la corre **Vercel Cron** (`vercel.json`),
  del lado del servidor — es independiente de la máquina y no requiere nada instalado en el PC.
- Este proyecto **no usa servidores MCP**. Su entrada en `~/.claude.json` tiene `mcpServers: {}`.
  Firecrawl se consume vía SDK con `FIRECRAWL_API_KEY`, no vía MCP.
- La memoria del proyecto vive fuera del repo y el slug cambia de máquina — hay copia en
  `.claude/memory-backup/`. Ver el `LEEME.md` ahí para restaurarla. Si actualizás una memoria
  que valga la pena conservar entre máquinas, copiala también al backup y commiteala.
- El traslado entre máquinas se hace por **GitHub** (`git clone` de
  `elpickleonews/elpickleorankings`), no copiando carpetas. El repo es **privado** (desde
  2026-08-19); aun así, seguí sin commitear secretos, rutas personales ni emails en archivos
  trackeados.
- `.env.local` no está en git. En una máquina nueva se rehidrata con
  `npx vercel link` + `npx vercel env pull .env.local`, no copiando el archivo a mano.
- `.gitattributes` fija los finales de línea. En una máquina Windows nueva, correr
  `git config --global core.autocrlf false` **antes** de clonar.
