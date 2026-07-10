import type { MetadataRoute } from 'next'
import { portfolioMetadata } from '@/lib/site-content'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: portfolioMetadata.siteUrl,
      changeFrequency: 'monthly',
      priority: 1,
    },
  ]
}
