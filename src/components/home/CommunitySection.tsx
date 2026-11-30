import { useEffect, useState } from 'react'
import { CommunityPostCard, type InstaSlide } from '@/components/ui/CommunityPostCard'
import { PillButton } from '@/components/ui/PillButton'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { api } from '@/lib/api'
import { communityPosts } from '@/data/home'

export function CommunitySection() {
  const [slides, setSlides] = useState<InstaSlide[]>([])

  useEffect(() => {
    void api<{ items: InstaSlide[] }>('/api/content/instagram')
      .then((d) => setSlides(d?.items ?? []))
      .catch(() => setSlides([]))
  }, [])

  const cards =
    (slides?.length ?? 0) > 0
      ? slides
      : communityPosts.map((p) => ({ id: p.id, imageUrl: '', previewUrl: null, postUrl: null }))

  const loopPosts = [...cards, ...cards, ...cards, ...cards]

  return (
    <section id="community" className="bg-kc-black py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
        <SectionHeader title="KADHAI CLUB COMMUNITY" accent="@kadhaiclub" />
      </div>

      <div className="relative mt-10 overflow-hidden sm:mt-12">
        <div className="community-marquee-track gap-4 px-2 md:gap-5">
          {loopPosts.map((post, index) => (
            <CommunityPostCard
              key={`${post.id}-${index}`}
              slide={post.imageUrl ? post : null}
              className="w-[200px] sm:w-[220px] md:w-[240px] md:flex-none"
            />
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
        <p className="mx-auto mt-8 max-w-xl text-sm leading-relaxed text-kc-subtle sm:text-base">
          We&apos;re building a library of lessons on writing, directing, and acting for vertical
          drama. Follow us to stay updated.
        </p>

        <div className="mt-8 flex justify-center">
          <PillButton
            variant="outline"
            className="min-w-[160px]"
            href="https://www.instagram.com/kadhaiclub"
          >
            View all
          </PillButton>
        </div>
      </div>
    </section>
  )
}
