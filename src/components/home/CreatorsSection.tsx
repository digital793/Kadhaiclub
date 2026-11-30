import { useEffect, useState } from 'react'
import { CreatorAvatar } from '@/components/ui/CreatorAvatar'
import { PillButton } from '@/components/ui/PillButton'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { Creator } from '@/data/home'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'

export function CreatorsSection() {
  const { user } = useAuth()
  const [creators, setCreators] = useState<Creator[]>([])

  useEffect(() => {
    void api<{ items: Creator[] }>('/api/content/creators')
      .then((d) => setCreators(d.items ?? []))
      .catch(() => setCreators([]))
  }, [])

  return (
    <section id="creators" className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-4xl text-center">
        <SectionHeader title="CREATORS" />

        {creators.length > 0 ? (
          <div className="mt-10 flex flex-col items-center gap-6 sm:mt-12 sm:flex-row sm:justify-center sm:gap-10 md:gap-14">
            {creators.map((creator) => (
              <CreatorAvatar key={creator.id} creator={creator} layout="vertical" />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-sm text-kc-muted">Creators from our community will appear here.</p>
        )}

        <p className="mt-8 text-sm text-kc-muted">&amp; more creators in our community</p>

        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-kc-subtle sm:text-base">
          Your profile ties your submissions, auditions, and work together in one place.
        </p>

        {!user ? (
          <div className="mt-8 flex justify-center">
            <PillButton variant="outline" className="min-w-[200px]" href="/register">
              Create your profile
            </PillButton>
          </div>
        ) : null}
      </div>
    </section>
  )
}

