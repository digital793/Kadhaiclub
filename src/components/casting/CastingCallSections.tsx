import { useEffect, useState } from 'react'
import { CloudUpload, Phone, UserRound } from 'lucide-react'
import { CastingCard } from '@/components/ui/CastingCard'
import { PageBanner } from '@/components/ui/PageBanner'
import { PillButton } from '@/components/ui/PillButton'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { castingHowItWorks, type CastingCall } from '@/data/home'
import { useCmsHero } from '@/hooks/useCmsHero'
import { fetchCastingCalls } from '@/lib/publicApi'

const stepIcons = {
  user: UserRound,
  upload: CloudUpload,
  phone: Phone,
} as const

export function CastingCallHero() {
  const { hero } = useCmsHero('casting-calls')

  return (
    <PageBanner
      mediaLabel="Video"
      title={
        hero?.title || (
          <>
            Your face could be on screen next.
            <br />
            Ready to be the next big thing??
          </>
        )
      }
      imageUrl={hero?.imageUrl}
      mediaType={hero?.mediaType}
    >
      <PillButton href={hero?.ctaHref || '#open-roles'} variant="outline" className="min-w-[180px]">
        {hero?.ctaLabel || 'See Open Roles ↓'}
      </PillButton>
    </PageBanner>
  )
}

export function CastingOpenRolesSection() {
  const [items, setItems] = useState<CastingCall[]>([])

  useEffect(() => {
    void fetchCastingCalls()
      .then(setItems)
      .catch(() => setItems([]))
  }, [])

  return (
    <section id="open-roles" className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <SectionHeader title="CASTING CALLS" subtitle={`${items.length} open roles`} />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-12 md:gap-5">
          {items.map((call) => (
            <CastingCard key={call.id} call={call} />
          ))}
        </div>

        {items.length === 0 ? (
          <p className="mt-10 text-center text-sm text-kc-muted">No open casting calls right now.</p>
        ) : null}
      </div>
    </section>
  )
}

export function CastingHowItWorksSection() {
  return (
    <section className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <SectionHeader title="HOW IT WORKS" />

        <div className="mx-auto mt-10 h-px max-w-xl bg-white/15" />

        <div className="mt-10 flex flex-col items-center gap-10 sm:flex-row sm:justify-between sm:gap-6 md:gap-10">
          {castingHowItWorks.map((step) => {
            const Icon = stepIcons[step.icon]
            return (
              <div key={step.id} className="flex flex-col items-center gap-3">
                <Icon className="size-9 text-kc-white sm:size-10" strokeWidth={1.4} />
                <span className="text-sm text-kc-white sm:text-base">{step.label}</span>
              </div>
            )
          })}
        </div>

        <div className="mx-auto mt-10 h-px max-w-xl bg-white/15" />

        <p className="mx-auto mt-8 max-w-xl text-sm leading-relaxed text-kc-subtle sm:text-base">
          If you are shortlisted, you will be contacted by the casting team and you will be given
          an opportunity to audition for the applied role.
        </p>
      </div>
    </section>
  )
}
