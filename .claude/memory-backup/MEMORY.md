# Memory Index — El Pickleo / Pickleball Rankings

- [Migración a Windows](project-windows-migration.md) — desde 2026-08-15 el entorno es Windows + PowerShell 7; scripts `.ps1` en /tools; no proponer comandos de macOS
- [El Pickleo project context](project-el-pickleo.md) — stack, design system, data pipeline (continent-only, no country scraping), per-tab URL routing shipped 2026-07-24
- [Vercel Blob private access](reference-vercel-blob-private.md) — read/write pattern for private blob stores (use Authorization header on blob.url, not downloadUrl)
- [Next.js cache + cron](reference-nextjs-cache-cron.md) — `unstable_cache` must use `tags` + `revalidateTag()`; `revalidatePath` does not invalidate it
- [Vercel deploy gotchas](reference-vercel-deploy-gotchas.md) — new account 404 loops, Hobby plan suffices, empty-commit redeploy trick, LATAM cron timing, Hostinger subdomain DNS
- [React tab key collisions](feedback-react-tab-key-collisions.md) — never key list items by rank/index alone in tab UIs; use parent snapshot key + composite item key
