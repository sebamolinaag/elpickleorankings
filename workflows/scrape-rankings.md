# Workflow: Scrape Rankings

> **Plataforma:** este proyecto se trabaja en **Windows con PowerShell 7 (`pwsh`)**.
> Los comandos PowerShell son el camino por defecto. Los equivalentes bash quedan al final
> como referencia histórica del Mac — **no los propongas ni los ejecutes en el PC**.

## When to use this workflow

Run this workflow to manually update the rankings data from DUPR and PPA. Use it:
- Before a first deploy to seed initial data
- When the automatic Vercel cron failed and you need to trigger a manual update
- When testing scraper changes

---

## Prerequisites

- PowerShell 7+ (`pwsh`)
- Node.js LTS + npm en el PATH
- Dependencias instaladas (`npm install`)
- `FIRECRAWL_API_KEY` en `.env.local`

---

## Steps (PowerShell — por defecto)

### Todo en un comando

```powershell
.\tools\scrape.ps1
```

`tools/scrape.ps1` hace los tres pasos seguidos:

1. **Verifica `.env.local`** — comprueba que `FIRECRAWL_API_KEY` exista y no esté vacía, e informa
   cuáles de las opcionales (`BLOB_READ_WRITE_TOKEN`, `CRON_SECRET`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`)
   están definidas. Imprime los valores enmascarados.
2. **Corre el scraper** — `npm run scrape` (→ `tsx tools/manual-scrape.ts`).
3. **Verifica la salida** — parsea `data/rankings.json` y reporta continentes, snapshots
   (continente × categoría) y categorías PPA.

El scraper:
- Trae los rankings continentales de DUPR: **una llamada Firecrawl por continente**
  (`/es/continental-rankings/{CONTINENT}`), de la cual se parsean las 4 categorías.
- Trae los rankings del PPA Tour: un scrape con click-through por cada tab de categoría.
- Escribe en `data/rankings.json` (local) o en Vercel Blob (si `BLOB_READ_WRITE_TOKEN` está definido).

> **No existe scraping por país.** `lib/types.ts` sólo tiene la dimensión continente × categoría.

### Ver el resultado en el navegador

```powershell
npm run dev
# Abrí http://localhost:3000
```

`/` redirige (308) al tab por defecto: `/dupr/sudamerica/individual-masculino`.

---

## Disparar el cron de producción a mano

> Consume créditos de Firecrawl y sobreescribe los datos de producción. Sólo con autorización explícita.

```powershell
.\tools\trigger-cron.ps1
```

Lee `CRON_SECRET` de `.env.local` y llama al endpoint de producción con `Invoke-RestMethod`.
Pide confirmación; usá `-Force` para saltarla y `-BaseUrl http://localhost:3000` para probar en local.

Respuesta esperada:

```json
{ "ok": true, "lastUpdated": "...", "continental_snapshots": 24, "ppa": 6 }
```

---

## Troubleshooting

**"No se encontró 'npm' en el PATH"** — instalá Node.js LTS (`winget install OpenJS.NodeJS.LTS`)
y abrí una terminal nueva para que tome el PATH actualizado.

**"No se puede cargar el archivo ... porque la ejecución de scripts está deshabilitada"** —
la ExecutionPolicy de Windows bloquea `.ps1`. Solución de una vez:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

O sin cambiar la política, por invocación: `pwsh -ExecutionPolicy Bypass -File tools\scrape.ps1`

**"FIRECRAWL_API_KEY is not set"** — verificá `.env.local`:

```powershell
(Get-Content .env.local) -match '^FIRECRAWL_API_KEY='
```

**Lista de jugadores vacía en alguna sección** — puede haber cambiado la estructura de la
página de DUPR/PPA. Agregá `console.log(md)` temporalmente en `lib/scraper.ts`.

**Jugadores de un continente apareciendo en otro** — DUPR es una SPA; bajar el `waitFor: 6000`
en `lib/scraper.ts` causa contaminación cruzada. No lo bajes.

**Un país sale como código ISO en vez de nombre** — falta la entrada en el mapa `COUNTRY_ISO`
de `lib/scraper.ts`. Agregala.

---

## Referencia: equivalentes bash (Mac/Linux — obsoleto en este proyecto)

Se conservan sólo para entender de dónde vienen los scripts `.ps1`. **No usar en Windows:**
`head` no existe en PowerShell, y `$CRON_SECRET` asume el secreto exportado en el shell,
cuando en realidad vive en `.env.local`.

```bash
# 1. Verificar entorno          → reemplazado por el paso 1 de tools/scrape.ps1
grep FIRECRAWL_API_KEY .env.local

# 2. Correr el scraper          → reemplazado por el paso 2 de tools/scrape.ps1
npm run scrape

# 3. Verificar salida           → reemplazado por el paso 3 de tools/scrape.ps1
head -50 data/rankings.json

# 4. Disparar cron producción   → reemplazado por tools/trigger-cron.ps1
curl -H "Authorization: Bearer $CRON_SECRET" \
  https://rankings.elpickleo.com/api/cron/update-rankings
```
