import { useEffect, useState } from 'react'
import { fetchHero, type HeroBanner } from '@/lib/cms'

export function useCmsHero(pageKey: string) {
  const [hero, setHero] = useState<HeroBanner | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    setLoading(true)
    void fetchHero(pageKey)
      .then((item) => {
        if (alive) setHero(item)
      })
      .catch(() => {
        if (alive) setHero(null)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [pageKey])

  return { hero, loading }
}
