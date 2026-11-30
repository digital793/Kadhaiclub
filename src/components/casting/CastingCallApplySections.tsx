import { Link, useParams } from 'react-router-dom'
import type { CastingCall } from '@/data/home'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { CastingSubmitForm } from '@/components/submit/SubmitWorkSections'

type CastingCallDetailProps = {
  call: CastingCall
}

export function CastingCallDetailHeader({ call }: CastingCallDetailProps) {
  return (
    <section className="bg-kc-black px-4 pt-28 pb-8 sm:px-6 sm:pt-32 sm:pb-10 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/#casting-calls"
          className="text-sm text-kc-muted transition-colors hover:text-kc-white"
        >
          Casting call
        </Link>

        <h1 className="font-display mt-4 text-[clamp(1.5rem,4vw,2.75rem)] leading-[1.15] font-bold tracking-[0.04em] text-kc-white uppercase">
          {call.role} - <span className="text-kc-accent">{call.project}</span>
        </h1>

        <p className="mt-3 text-sm text-kc-muted sm:text-base">
          {call.demographics} • {call.location} • {call.date}
        </p>
        <p className="mt-2 text-sm font-medium text-kc-accent">{call.closes}</p>
      </div>
    </section>
  )
}

export function CastingCallInfoSection({ call }: CastingCallDetailProps) {
  const blocks = [
    { label: 'About the role', value: call.aboutRole },
    { label: `About ${call.project}`, value: call.aboutProject },
    { label: 'Shoot dates', value: call.shootDates },
    { label: 'Location', value: call.location },
  ]

  return (
    <section className="bg-kc-black px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        {blocks.map((block) => (
          <div key={block.label}>
            <h2 className="text-base font-semibold text-kc-white sm:text-lg">{block.label}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-kc-muted sm:text-base">
              {block.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function CastingCallApplyForm({ call }: { call?: CastingCall }) {
  const { id } = useParams<{ id: string }>()

  return (
    <section className="bg-kc-black px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
      <div className="mx-auto max-w-xl">
        <SectionHeader title="APPLY HERE" />
        <CastingSubmitForm initialCallId={id || call?.id} lockCall={true} initialCall={call} />
        <p className="mx-auto mt-6 max-w-md text-center text-xs leading-relaxed text-kc-subtle sm:mt-8 sm:text-sm">
          You&apos;ll hear back within 10 business days. If selected, your project moves into
          production with the team – this isn&apos;t just a submission box, it&apos;s a path to
          getting made.
        </p>
      </div>
    </section>
  )
}
