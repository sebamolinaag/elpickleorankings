import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DUPR_CONTINENT_LABELS, DUPR_CATEGORY_LABELS } from '@/lib/types'
import { duprSlugToContinent, duprSlugToCategory, duprHref } from '@/lib/slugs'
import { getCachedRankings } from '@/lib/get-cached-rankings'
import { getLastUpdated } from '@/lib/get-last-updated'
import { buildJsonLd } from '@/lib/build-json-ld'
import { SITE_URL } from '@/lib/site'
import Header from '@/components/Header'
import Hero from '@/components/Hero'
import RankingsPanel from '@/components/RankingsPanel'
import GlossarySection from '@/components/GlossarySection'
import NewsletterCTA from '@/components/NewsletterCTA'
import Footer from '@/components/Footer'

interface PageProps {
  params: Promise<{ continent: string; category: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { continent: continentSlug, category: categorySlug } = await params
  const continent = duprSlugToContinent(continentSlug)
  const category = duprSlugToCategory(categorySlug)
  if (!continent || !category) return {}

  const continentLabel = DUPR_CONTINENT_LABELS[continent]
  const categoryLabel = DUPR_CATEGORY_LABELS[category]
  const canonical = duprHref(continent, category)
  const title = `Ranking DUPR ${continentLabel} – ${categoryLabel}`
  const description = `Top jugadores de pickleball DUPR en ${continentLabel}, categoría ${categoryLabel}. Actualizado semanalmente.`

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical },
  }
}

export default async function DuprRankingPage({ params }: PageProps) {
  const { continent: continentSlug, category: categorySlug } = await params
  const continent = duprSlugToContinent(continentSlug)
  const category = duprSlugToCategory(categorySlug)

  const rankings = await getCachedRankings()

  if (!rankings) {
    return (
      <>
        <Header />
        <main
          className="max-w-5xl mx-auto px-5 py-24 text-center text-[#6B7280]"
          style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}
        >
          Todavía no hay datos disponibles. La cancha está cerrada por ahora.
        </main>
        <Footer />
      </>
    )
  }

  if (!continent || !category) notFound()
  const snapshot = rankings.dupr.continental?.[continent]?.[category]
  if (!snapshot) notFound()

  const continentLabel = DUPR_CONTINENT_LABELS[continent]
  const categoryLabel = DUPR_CATEGORY_LABELS[category]
  const activeLabel = `DUPR ${continentLabel} – ${categoryLabel}`

  const lastUpdated = getLastUpdated(rankings)
  const jsonLd = buildJsonLd(rankings, lastUpdated, {
    snapshot,
    label: activeLabel,
    canonicalUrl: `${SITE_URL}${duprHref(continent, category)}`,
  })

  const leadPlayerRaw = snapshot.players[0] ?? null
  const leadPlayer = leadPlayerRaw
    ? {
        name: leadPlayerRaw.name,
        countryName: leadPlayerRaw.countryName,
        metricLabel: leadPlayerRaw.metricLabel,
      }
    : null

  return (
    <>
      {jsonLd.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <Header />
      <main>
        <Hero lastUpdated={lastUpdated} leadPlayer={leadPlayer} activeLabel={activeLabel} />
        <div className="border-t border-[#E5E7EB]">
          <RankingsPanel rankings={rankings} rankingType="dupr" continent={continent} duprCategory={category} />
        </div>
        <GlossarySection />
        <NewsletterCTA />
      </main>
      <Footer />
    </>
  )
}
