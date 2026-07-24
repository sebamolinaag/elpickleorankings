import { unstable_cache } from 'next/cache'
import { getRankings } from './data-store'

// Revalidate once per week (604800 seconds = 7 days); invalidated early by
// revalidateTag('rankings') in the cron route after every scrape.
export const getCachedRankings = unstable_cache(
  async () => getRankings(),
  ['rankings'],
  { revalidate: 604800, tags: ['rankings'] },
)
