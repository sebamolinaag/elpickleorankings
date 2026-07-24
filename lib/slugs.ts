import type { Route } from 'next'
import type { DuprContinent, DuprCategory, PpaCategory } from './types'

export const DUPR_CONTINENT_SLUGS: Record<DuprContinent, string> = {
  south_america: 'sudamerica',
  north_america: 'norteamerica',
  central_america: 'centroamerica',
  europe: 'europa',
  asia: 'asia',
  oceania: 'oceania',
  africa: 'africa',
}

export const DUPR_CATEGORY_SLUGS: Record<DuprCategory, string> = {
  mens_singles: 'individual-masculino',
  womens_singles: 'individual-femenino',
  mens_doubles: 'dobles-masculino',
  womens_doubles: 'dobles-femenino',
}

export const PPA_CATEGORY_SLUGS: Record<PpaCategory, string> = {
  mens_singles: 'individual-masculino',
  womens_singles: 'individual-femenino',
  mens_doubles: 'dobles-masculino',
  womens_doubles: 'dobles-femenino',
  mens_mixed_doubles: 'dobles-mixto-masculino',
  womens_mixed_doubles: 'dobles-mixto-femenino',
}

const DUPR_CONTINENT_SLUG_TO_KEY = Object.fromEntries(
  (Object.entries(DUPR_CONTINENT_SLUGS) as [DuprContinent, string][]).map(([k, slug]) => [slug, k]),
) as Record<string, DuprContinent>

const DUPR_CATEGORY_SLUG_TO_KEY = Object.fromEntries(
  (Object.entries(DUPR_CATEGORY_SLUGS) as [DuprCategory, string][]).map(([k, slug]) => [slug, k]),
) as Record<string, DuprCategory>

const PPA_CATEGORY_SLUG_TO_KEY = Object.fromEntries(
  (Object.entries(PPA_CATEGORY_SLUGS) as [PpaCategory, string][]).map(([k, slug]) => [slug, k]),
) as Record<string, PpaCategory>

export function duprSlugToContinent(slug: string): DuprContinent | null {
  return DUPR_CONTINENT_SLUG_TO_KEY[slug] ?? null
}

export function duprSlugToCategory(slug: string): DuprCategory | null {
  return DUPR_CATEGORY_SLUG_TO_KEY[slug] ?? null
}

export function ppaSlugToCategory(slug: string): PpaCategory | null {
  return PPA_CATEGORY_SLUG_TO_KEY[slug] ?? null
}

export function duprHref(continent: DuprContinent, category: DuprCategory): Route {
  return `/dupr/${DUPR_CONTINENT_SLUGS[continent]}/${DUPR_CATEGORY_SLUGS[category]}` as Route
}

export function ppaHref(category: PpaCategory): Route {
  return `/ppa/${PPA_CATEGORY_SLUGS[category]}` as Route
}

export const DEFAULT_DUPR_CONTINENT: DuprContinent = 'south_america'
export const DEFAULT_DUPR_CATEGORY: DuprCategory = 'mens_singles'
