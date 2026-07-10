import type { MetadataRoute } from 'next'
import { portfolioMetadata } from '@/lib/site-content'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${portfolioMetadata.siteUrl}/sitemap.xml`,
    host: portfolioMetadata.siteUrl,
  }
}
