// CSS class from country-flag-icons (self-hosted SVG sprite, see app/layout.tsx).
// Unicode emoji flags were dropped: Windows' system font doesn't render them
// as flag glyphs on many configurations, showing bare letters instead.
export function countryFlagClass(iso2: string): string {
  if (!iso2 || iso2.length !== 2) return ''
  return `flag:${iso2.toUpperCase()}`
}
