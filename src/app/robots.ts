import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/private/', '/ilactakip', '/ilactakip/', '/api/ilactakip/', '/erasmus', '/erasmus/', '/api/erasmus/'],
    },
    sitemap: 'https://cemyildiz.net/sitemap.xml',
  }
}