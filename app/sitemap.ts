import type { MetadataRoute } from 'next'
import type { DuprContinent, DuprCategory, PpaCategory } from '@/lib/types'
import { duprHref, ppaHref } from '@/lib/slugs'
import { getCachedRankings } from '@/lib/get-cached-rankings'
import { SITE_URL } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rankings = await getCachedRankings()
  if (!rankings) return []

  const entries: MetadataRoute.Sitemap = []

  for (const continent of Object.keys(rankings.dupr.continental ?? {}) as DuprContinent[]) {
    const categories = rankings.dupr.continental?.[continent] ?? {}
    for (const category of Object.keys(categories) as DuprCategory[]) {
      const snapshot = categories[category]
      entries.push({
        url: `${SITE_URL}${duprHref(continent, category)}`,
        lastModified: snapshot?.lastUpdated ? new Date(snapshot.lastUpdated) : new Date(),
        changeFrequency: 'weekly',
        priority: continent === 'south_america' ? 1 : 0.7,
      })
    }
  }

  for (const category of Object.keys(rankings.ppa ?? {}) as PpaCategory[]) {
    const snapshot = rankings.ppa?.[category]
    entries.push({
      url: `${SITE_URL}${ppaHref(category)}`,
      lastModified: snapshot?.lastUpdated ? new Date(snapshot.lastUpdated) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  return entries
}
