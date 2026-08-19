---
name: reference-vercel-blob-private
description: How to read and write Vercel Blob stores configured with private access — non-obvious gotchas around URLs and auth
metadata: 
  node_type: memory
  type: reference
  originSessionId: af33bd8c-8753-4f0f-b07f-574f39fed0cd
---

When a Vercel Blob store is created with **private** access, the public read URL does NOT work out of the box. Common traps:

**Writing (put):**
- Must pass `access: 'private'` (default is 'public' which throws on private stores)
- Must pass `allowOverwrite: true` for repeated writes to the same key, otherwise second write throws

**Reading:**
- `blob.url` (from `list()`) returns 403 if fetched without auth
- `blob.downloadUrl` is NOT a pre-signed URL on private stores — also returns 403
- `getDownloadUrl()` exists in some versions of `@vercel/blob` but is unreliable
- **Working pattern**: fetch `blob.url` with `Authorization: Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` header

Minimal read pattern:
```ts
const { blobs } = await list({ prefix: KEY })
const blob = blobs.find(b => b.pathname === KEY)
const res = await fetch(blob.url, {
  headers: { Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` },
  cache: 'no-store',
})
return res.json()
```

Minimal write pattern:
```ts
await put(KEY, JSON.stringify(data), {
  access: 'private',
  contentType: 'application/json',
  addRandomSuffix: false,
  allowOverwrite: true,
})
```

The token is automatically injected into Vercel projects when Blob is connected via the dashboard. Locally, copy it from Vercel project settings into `.env.local`.

Related: [[reference-nextjs-cache-cron]] for the cache invalidation pattern that pairs with blob writes from cron jobs.
