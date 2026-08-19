---
name: project-el-pickleo
description: "El Pickleo pickleball rankings web project — stack, design system, deployment steps, and data pipeline"
metadata: 
  node_type: memory
  type: project
  originSessionId: db03d6f3-20c8-46fc-9a1e-bcae9b6612f1
  modified: 2026-08-15T13:09:05.289Z
---

El Pickleo is a Spanish-language pickleball rankings web page.

**Entorno de desarrollo: Windows + PowerShell 7** (migrado desde macOS el 2026-08-15).
Los comandos operativos son `.ps1` en `/tools`, no bash — ver [[project-windows-migration]].

**Live URLs:**
- Production: https://rankings.elpickleo.com (custom subdomain via Hostinger DNS → Vercel CNAME)
- Vercel preview: https://elpickleorankings.vercel.app
- GitHub repo: https://github.com/elpickleonews/elpickleorankings (under `elpickleonews` GitHub account)

**Stack:** Next.js 15 (App Router, TypeScript), Tailwind CSS 4, @mendable/firecrawl-js, @vercel/blob, Vercel Cron Jobs.

**Design system (strict — no deviations):**
- Brand dark: `#0F1F00`, Brand lime: `#C5F230`, Bg soft: `#F4F7E8`, Border: `#E5E7EB`
- Fonts: Bricolage Grotesque (headings/metrics) + Inter (body/labels)
- No shadows, no gradients. Card radius 14px, pill radius 999px.

**Data pipeline:**
- DUPR scraper: continental rankings only, one Firecrawl call per continent (`/es/continental-rankings/{CONTINENT}`), all 4 categories parsed from one page. **No country-level scraping exists** — `lib/types.ts` has no country dimension, only continent + category (verified 2026-07-24; an earlier version of this memory incorrectly claimed 9 LATAM country URLs — that pattern doesn't exist in the current scraper).
- PPA scraper: `https://ppatour.com/player-rankings/`, one click-through scrape per category tab.
- Firecrawl handles JS-rendered SPAs.
- Data stored in `data/rankings.json` locally; Vercel Blob in production.
- Cron: every Monday 07:00 UTC = 1:00 AM Costa Rica via `vercel.json` + `/api/cron/update-rankings`.
- Vercel Blob is configured as **private** access — see [[reference-vercel-blob-private]] for the read/write pattern.
- `lib/get-cached-rankings.ts` wraps `unstable_cache` with `tags: ['rankings']`, shared by every route; cron handler calls `revalidateTag('rankings')` after writing — see [[reference-nextjs-cache-cron]].

**Rankings structure:**
- DUPR: 7 possible regions in the type system (6 real continents + one combined "Centroamérica y El Caribe" region, which is a single tab/enum value, not two) × 4 categories. As of 2026-07-24 only 6 of the 7 regions have actual scraped data — Oceanía is defined and attempted by the scraper but has no data yet, so it simply doesn't appear in the UI/sitemap until it does (fully data-driven).
- PPA: mens/womens singles, mens/womens doubles, mixed doubles (6 categories, flat, no continent).

**Per-tab URL routing (shipped 2026-07-24, confirmed working in production):**
- Each DUPR continent+category and each PPA category now has its own indexable URL with Spanish slugs: `/dupr/[continente]/[categoria]` (e.g. `/dupr/sudamerica/individual-masculino`) and `/ppa/[categoria]` (e.g. `/ppa/dobles-mixto-femenino`). Slug↔enum maps live in `lib/slugs.ts`, separate from the accented display-label maps in `lib/types.ts`.
- `/` no longer renders a page — it 308-redirects (via `next.config.ts`) to the default tab (DUPR/Sudamérica/Individual masculino).
- Routes render dynamically (no `generateStaticParams`) so a newly-populated combo (e.g. if Oceanía gets data) appears automatically on next cache revalidation, no redeploy needed. Missing/invalid combos 404 via `notFound()`.
- `app/sitemap.ts` and JSON-LD (`lib/build-json-ld.ts`) are now generated per-route instead of hardcoded to Sudamérica/Individual masculino.
- This was purely a routing/presentation change — scraper and data-store were untouched.

**Deployment checklist:**
1. Push to GitHub → import in Vercel
2. Add Vercel Blob storage integration
3. Set env vars: `FIRECRAWL_API_KEY`, `BLOB_READ_WRITE_TOKEN`, `CRON_SECRET`
4. Seed data manually: `GET /api/cron/update-rankings` with Bearer token

**LLM/SEO:** `public/llms.txt`, `public/robots.txt` (allows all AI bots), `app/sitemap.ts` (per-tab, dynamic), JSON-LD Dataset/WebPage/ItemList schema per route, lang="es", metadataBase set, per-route canonical/OG via `generateMetadata`.

**Why:** Build the Spanish-language reference for pickleball rankings in Latin America, tied to the El Pickleo newsletter. Future: add newsletter integration, player profiles.
