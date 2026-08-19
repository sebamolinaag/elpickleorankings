---
name: reference-vercel-deploy-gotchas
description: "Vercel deployment gotchas — new account onboarding, repo transfer, forcing a redeploy, Hobby plan capabilities"
metadata: 
  node_type: memory
  type: reference
  originSessionId: af33bd8c-8753-4f0f-b07f-574f39fed0cd
---

**New Vercel account 404 loops:**
A freshly created Vercel account that signed up via "Continue with GitHub" can land in a broken state where `/account/no-team` and `/dashboard` return 404 ("You are logged in as ..."). Workaround: sign up via `vercel.com/signup` with email instead — the email flow forces the workspace onboarding that GitHub login skips.

**Hobby plan is sufficient for cron-driven sites:**
Vercel Cron, Vercel Blob, custom domains, and SSL are all available on Hobby (free). Don't auto-accept the "Pro Trial" team prompt during project import — choose the personal account instead. Pro is only needed for things like team collaboration, larger function limits, or log drains.

**Auto-deploy not triggering after push:**
After transferring a repo between GitHub accounts (or other Git connection changes), Vercel can lag and miss new commits. The cleanest unblock is an empty commit:
```bash
git commit --allow-empty -m "chore: trigger redeploy" && git push
```
This is preferable to messing with the Git integration settings.

**Cron timing for Latin America:**
Vercel cron schedules are UTC. Common LATAM mappings:
- Costa Rica (UTC-6): cron `0 7 * * 1` = Monday 1:00 AM CR
- Argentina/Chile (UTC-3): cron `0 4 * * 1` = Monday 1:00 AM AR/CL
- Mexico (UTC-6): same as CR

**Custom subdomain on Hostinger:**
1. In Vercel project → Settings → Domains → add subdomain (e.g. `rankings.example.com`)
2. In Hostinger hPanel → Dominios → Editor de zona DNS → add `CNAME` record:
   - Name: `rankings`
   - Points to: `cname.vercel-dns.com`
3. Propagation typically 5–30 min. Vercel auto-issues SSL.

Related: [[reference-vercel-blob-private]], [[reference-nextjs-cache-cron]] for the runtime patterns.
