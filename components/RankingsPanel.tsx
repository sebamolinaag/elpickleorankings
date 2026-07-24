'use client'

import type { AllRankings, DuprContinent, DuprCategory, PpaCategory } from '@/lib/types'
import {
  DUPR_CONTINENT_LABELS,
  DUPR_CATEGORY_LABELS,
  PPA_CATEGORY_LABELS,
} from '@/lib/types'
import { duprHref, ppaHref, DEFAULT_DUPR_CONTINENT, DEFAULT_DUPR_CATEGORY } from '@/lib/slugs'
import RankingToggle from './RankingToggle'
import CategoryToggle from './CategoryToggle'
import PodiumCards from './PodiumCards'
import RankingList from './RankingList'

type RankingsPanelProps =
  | {
      rankings: AllRankings
      rankingType: 'dupr'
      continent: DuprContinent
      duprCategory: DuprCategory
    }
  | {
      rankings: AllRankings
      rankingType: 'ppa'
      ppaCategory: PpaCategory
    }

export default function RankingsPanel(props: RankingsPanelProps) {
  const { rankings, rankingType } = props
  const metricUnit = rankingType === 'dupr' ? 'pts DUPR' : 'pts PPA'

  const snapshot =
    rankingType === 'dupr'
      ? rankings.dupr.continental?.[props.continent]?.[props.duprCategory] ?? null
      : rankings.ppa?.[props.ppaCategory] ?? null

  const snapshotKey =
    rankingType === 'dupr'
      ? `dupr-${props.continent}-${props.duprCategory}`
      : `ppa-${props.ppaCategory}`

  // Continent options — only those with data. Each links to the current
  // DUPR category if that continent has it, otherwise its first category.
  const continentOptions = (Object.keys(DUPR_CONTINENT_LABELS) as DuprContinent[])
    .filter((k) => rankings.dupr.continental?.[k])
    .map((k) => {
      const categoriesHere = rankings.dupr.continental?.[k] ?? {}
      const wantedCategory = rankingType === 'dupr' ? props.duprCategory : undefined
      const targetCategory =
        wantedCategory && categoriesHere[wantedCategory]
          ? wantedCategory
          : (Object.keys(categoriesHere)[0] as DuprCategory)
      return { value: k, label: DUPR_CONTINENT_LABELS[k], href: duprHref(k, targetCategory) }
    })

  // DUPR category options — only those with data in the current continent
  const duprCategoryOptions =
    rankingType === 'dupr'
      ? (Object.keys(DUPR_CATEGORY_LABELS) as DuprCategory[])
          .filter((k) => rankings.dupr.continental?.[props.continent]?.[k])
          .map((k) => ({ value: k, label: DUPR_CATEGORY_LABELS[k], href: duprHref(props.continent, k) }))
      : []

  // PPA category options — only those with data
  const ppaOptions = (Object.keys(PPA_CATEGORY_LABELS) as PpaCategory[])
    .filter((k) => rankings.ppa?.[k])
    .map((k) => ({ value: k, label: PPA_CATEGORY_LABELS[k], href: ppaHref(k) }))

  // Top-level DUPR/PPA toggle targets. Reuses the current category across
  // ranking types when it exists on the other side (DUPR/PPA share the same
  // 4 non-mixed category keys), otherwise falls back to sensible defaults.
  const duprToggleHref =
    rankingType === 'dupr'
      ? duprHref(props.continent, props.duprCategory)
      : duprHref(
          DEFAULT_DUPR_CONTINENT,
          rankings.dupr.continental?.[DEFAULT_DUPR_CONTINENT]?.[props.ppaCategory as DuprCategory]
            ? (props.ppaCategory as DuprCategory)
            : DEFAULT_DUPR_CATEGORY,
        )

  const ppaToggleHref =
    rankingType === 'ppa'
      ? ppaHref(props.ppaCategory)
      : ppaHref(rankings.ppa?.[props.duprCategory] ? props.duprCategory : (ppaOptions[0]?.value ?? DEFAULT_DUPR_CATEGORY))

  return (
    <div className="max-w-5xl mx-auto px-5 py-10 space-y-5">
      {/* Top-level: DUPR / PPA */}
      <RankingToggle value={rankingType} hrefs={{ dupr: duprToggleHref, ppa: ppaToggleHref }} />

      {/* DUPR: continent tabs → category tabs */}
      {rankingType === 'dupr' && (
        <>
          {continentOptions.length > 0 && (
            <CategoryToggle options={continentOptions} value={props.continent} />
          )}
          {duprCategoryOptions.length > 0 && (
            <CategoryToggle options={duprCategoryOptions} value={props.duprCategory} />
          )}
        </>
      )}

      {/* PPA: category tabs */}
      {rankingType === 'ppa' && ppaOptions.length > 0 && (
        <CategoryToggle options={ppaOptions} value={props.ppaCategory} />
      )}

      {/* Rankings content */}
      {snapshot ? (
        <div key={snapshotKey} className="space-y-5">
          <PodiumCards players={snapshot.players} metricUnit={metricUnit} />
          <RankingList players={snapshot.players} metricUnit={metricUnit} />
        </div>
      ) : (
        <p
          className="py-16 text-center text-[#6B7280] text-sm"
          style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}
        >
          No hay datos disponibles para esta selección.
        </p>
      )}
    </div>
  )
}
