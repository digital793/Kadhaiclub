import { api } from '@/lib/api'

export type HeroBanner = {
  id: string
  pageKey: string
  title: string | null
  subtitle: string | null
  imageUrl: string | null
  mediaType?: 'IMAGE' | 'VIDEO' | string | null
  ctaLabel: string | null
  ctaHref: string | null
  isActive: boolean
}

export type ResolvedSeo = {
  title: string | null
  description: string | null
  keywords: string | null
  ogImage: string | null
  noIndex: boolean
  canonicalUrl: string | null
}

export async function fetchHero(pageKey: string) {
  const data = await api<{ item: HeroBanner | null }>(`/api/content/heroes/${pageKey}`)
  return data.item
}

export async function fetchSeo(pageKey?: string) {
  const q = pageKey ? `?page=${encodeURIComponent(pageKey)}` : ''
  return api<{
    site: Record<string, unknown>
    page: Record<string, unknown> | null
    resolved: ResolvedSeo
  }>(`/api/content/seo${q}`)
}

export async function fetchPageContent(pageKey: string) {
  return api<{
    items: Array<{
      blockKey: string
      title: string | null
      body: string | null
      imageUrl: string | null
    }>
    map: Record<
      string,
      {
        blockKey: string
        title: string | null
        body: string | null
        imageUrl: string | null
      }
    >
  }>(`/api/content/content/${pageKey}`)
}
