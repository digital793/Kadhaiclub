import { useEffect } from 'react'
import { fetchSeo } from '@/lib/cms'

function setMeta(name: string, content: string | null | undefined, attr: 'name' | 'property' = 'name') {
  if (!content) return
  let el = document.head.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.content = content
}

export function SeoHead({ pageKey }: { pageKey: string }) {
  useEffect(() => {
    let alive = true
    void fetchSeo(pageKey)
      .then((data) => {
        if (!alive) return
        const { resolved, site } = data
        const siteName = String(site.siteName ?? 'Kadhai Club')
        document.title = resolved.title || siteName
        setMeta('description', resolved.description)
        setMeta('keywords', resolved.keywords)
        setMeta('og:title', resolved.title, 'property')
        setMeta('og:description', resolved.description, 'property')
        setMeta('og:image', resolved.ogImage, 'property')
        setMeta('robots', resolved.noIndex ? 'noindex,nofollow' : 'index,follow')

        if (resolved.canonicalUrl) {
          let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
          if (!link) {
            link = document.createElement('link')
            link.rel = 'canonical'
            document.head.appendChild(link)
          }
          link.href = resolved.canonicalUrl
        }
      })
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [pageKey])

  return null
}
