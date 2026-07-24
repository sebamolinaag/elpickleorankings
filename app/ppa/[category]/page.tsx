import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PPA_CATEGORY_LABELS } from '@/lib/types'
import { ppaSlugToCategory, ppaHref } from '@/lib/slugs'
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
  params: Promise<{ category: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: categorySlug } = await params
  const category = ppaSlugToCategory(categorySlug)
  if (!category) return {}

  const categoryLabel = PPA_CATEGORY_LABELS[category]
  const canonical = ppaHref(category)
  const title = `Ranking PPA Tour – ${categoryLabel}`
  const description = `Top jugadores del circuito profesional PPA Tour, categoría ${categoryLabel}. Actualizado semanalmente.`

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical },
  }
}

export default async function PpaRankingPage({ params }: PageProps) {
  const { category: categorySlug } = await params
  const category = ppaSlugToCategory(categorySlug)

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

  if (!category) notFound()
  const snapshot = rankings.ppa?.[category]
  if (!snapshot) notFound()

  const categoryLabel = PPA_CATEGORY_LABELS[category]
  const activeLabel = `PPA ${categoryLabel}`

  const lastUpdated = getLastUpdated(rankings)
  const jsonLd = buildJsonLd(rankings, lastUpdated, {
    snapshot,
    label: activeLabel,
    canonicalUrl: `${SITE_URL}${ppaHref(category)}`,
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
          <RankingsPanel rankings={rankings} rankingType="ppa" ppaCategory={category} />
        </div>
        <GlossarySection />
        <NewsletterCTA />
      </main>
      <Footer />
    </>
  )
}
