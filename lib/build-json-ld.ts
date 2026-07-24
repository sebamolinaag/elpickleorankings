import type { AllRankings, RankingSnapshot } from './types'
import { FAQ } from './faq'
import { SITE_URL } from './site'

interface ActiveTab {
  snapshot: RankingSnapshot
  label: string // e.g. "DUPR Sudamérica – Individual masculino" or "PPA Individual masculino"
  canonicalUrl: string // absolute URL
}

// JSON-LD structured data for search engines and LLMs
export function buildJsonLd(rankings: AllRankings, lastUpdated: string | null, active: ActiveTab) {
  const topPlayers = active.snapshot.players.slice(0, 20)

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'El Pickleo',
    url: SITE_URL,
    inLanguage: 'es',
    description: 'El sitio de referencia de pickleball en español para Latinoamérica.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }

  const webpage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `Ranking ${active.label}`,
    description: `Top jugadores de pickleball ${active.label}. Actualización semanal cada lunes.`,
    url: active.canonicalUrl,
    inLanguage: 'es',
    isPartOf: { '@type': 'WebSite', url: SITE_URL },
    dateModified: lastUpdated ?? undefined,
  }

  const dataset = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: `Ranking ${active.label}`,
    description: `Ranking actualizado de jugadores de pickleball – ${active.label}, en español.`,
    url: active.canonicalUrl,
    creator: { '@type': 'Organization', name: 'El Pickleo' },
    license: 'https://creativecommons.org/licenses/by/4.0/',
    dateModified: lastUpdated ?? undefined,
    keywords: 'pickleball, ranking, DUPR, PPA Tour, latinoamerica',
    hasPart: topPlayers.map((p) => ({
      '@type': 'Person',
      name: p.name,
      nationality: p.countryName,
      description: `Ranking ${active.label}: ${p.metricLabel}`,
    })),
  }

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Top ${active.label}`,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    numberOfItems: topPlayers.length,
    itemListElement: topPlayers.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Person',
        name: p.name,
        nationality: p.countryName,
        description: `Rating: ${p.metricLabel}`,
      },
    })),
  }

  const faqPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }

  return [website, webpage, dataset, itemList, faqPage]
}
