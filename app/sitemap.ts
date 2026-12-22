import type { MetadataRoute } from 'next'

import { latestPublishedRelease } from '@/lib/releases'
import { SITE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, lastModified: latestPublishedRelease?.releasedOn }]
}
