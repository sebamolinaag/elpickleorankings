import type { AllRankings } from './types'

export function getLastUpdated(rankings: AllRankings): string | null {
  const snapshots = [
    ...Object.values(rankings.dupr.continental ?? {}).flatMap((cats) =>
      Object.values(cats ?? {}),
    ),
    ...Object.values(rankings.ppa ?? {}),
  ]
  if (snapshots.length === 0) return null
  return snapshots
    .map((s) => s?.lastUpdated ?? '')
    .filter(Boolean)
    .sort()
    .at(-1) ?? null
}
