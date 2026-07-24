import type { NextConfig } from 'next'
import { DUPR_CONTINENT_SLUGS, DUPR_CATEGORY_SLUGS, DEFAULT_DUPR_CONTINENT, DEFAULT_DUPR_CATEGORY } from './lib/slugs'

const nextConfig: NextConfig = {
  typedRoutes: true,
  async redirects() {
    return [
      {
        source: '/',
        destination: `/dupr/${DUPR_CONTINENT_SLUGS[DEFAULT_DUPR_CONTINENT]}/${DUPR_CATEGORY_SLUGS[DEFAULT_DUPR_CATEGORY]}`,
        permanent: true,
      },
    ]
  },
}

export default nextConfig
