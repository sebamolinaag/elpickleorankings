---
name: reference-nextjs-cache-cron
description: "Next.js 15 unstable_cache invalidation pattern for cron-fed data — use revalidateTag, not revalidatePath"
metadata: 
  node_type: memory
  type: reference
  originSessionId: af33bd8c-8753-4f0f-b07f-574f39fed0cd
---

When a Next.js page reads data wrapped in `unstable_cache` (e.g. a long-revalidate cache for cron-updated data), the standard `revalidatePath()` call from a route handler does **not** invalidate `unstable_cache` entries — only the route-level cache.

**Working pattern:**

1. Declare an explicit `tags` array on the cache:
```ts
const getCachedData = unstable_cache(
  async () => fetchData(),
  ['data'],
  { revalidate: 604800, tags: ['data'] }, // tags is REQUIRED
)
```

2. From the cron/route handler that updates the underlying data, call `revalidateTag`:
```ts
import { revalidateTag } from 'next/cache'
// ... write fresh data ...
revalidateTag('data')
```

Without this, the page will keep serving the cached `null` (or stale data) for the full `revalidate` window even after the cron updates the store. Common failure mode: cron returns `{ ok: true }`, blob has fresh data, but page still shows "no data available" until cache expires.

Related: [[reference-vercel-blob-private]] for the blob store pattern that pairs with this.
