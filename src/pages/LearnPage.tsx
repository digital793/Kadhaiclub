import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { SeoHead } from '@/components/seo/SeoHead'
import { PageBanner } from '@/components/ui/PageBanner'
import { useCmsHero } from '@/hooks/useCmsHero'

export function LearnPage() {
  const { hero } = useCmsHero('learn')
  return (
    <div className="min-h-svh max-w-full overflow-x-hidden bg-kc-black text-kc-white">
      <SeoHead pageKey="learn" />
      <Navbar />
      <main>
        <PageBanner
          align="center"
          imageUrl={hero?.imageUrl}
          mediaType={hero?.mediaType}
          title={
            <span className="font-display text-[clamp(2rem,8vw,4.5rem)] font-bold tracking-[0.06em]">
              {hero?.title || 'Coming Soon'}
            </span>
          }
          subtitle={
            hero?.subtitle ? (
              <p className="font-body text-sm text-white/80">{hero.subtitle}</p>
            ) : undefined
          }
        />
      </main>
      <Footer />
    </div>
  )
}
