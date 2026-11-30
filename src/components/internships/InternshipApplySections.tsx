import { Link, useParams } from 'react-router-dom'
import type { Internship } from '@/data/home'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { InternshipSubmitForm } from '@/components/submit/SubmitWorkSections'

type InternshipDetailProps = {
  internship: Internship
}

export function InternshipDetailHeader({ internship }: InternshipDetailProps) {
  return (
    <section className="bg-kc-black px-4 pt-28 pb-8 sm:px-6 sm:pt-32 sm:pb-10 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <Link
          to="/#internships"
          className="text-sm tracking-wide text-kc-muted uppercase transition-colors hover:text-kc-white"
        >
          Internships
        </Link>

        <h1 className="font-display mt-4 text-[clamp(1.75rem,4.5vw,3rem)] leading-[1.1] font-bold tracking-[0.04em] text-kc-white uppercase">
          {internship.title}
        </h1>

        <p className="mt-3 text-sm text-kc-white sm:text-base">
          {internship.compensation} • {internship.location} • {internship.employmentType}
        </p>

        {internship.mapUrl ? (
          <a
            href={internship.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm font-medium text-kc-accent transition-opacity hover:opacity-80"
          >
            View on map
          </a>
        ) : (
          <p className="mt-3 text-sm font-medium text-kc-accent">{internship.closes}</p>
        )}
      </div>
    </section>
  )
}

export function InternshipInfoSection({ internship }: InternshipDetailProps) {
  const blocks = [
    { label: 'What you will do', value: internship.whatYouWillDo },
    { label: "What you'll bring", value: internship.whatYouBring },
    { label: 'Who you will work with', value: internship.whoYouWorkWith },
    { label: 'Duration', value: internship.duration },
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

type InternshipApplyFormProps = {
  defaultRole?: string
  internship?: Internship
}

export function InternshipApplyForm({ defaultRole, internship }: InternshipApplyFormProps) {
  const { id } = useParams<{ id: string }>()

  return (
    <section className="bg-kc-black px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
      <div className="mx-auto max-w-xl">
        <SectionHeader title="APPLY HERE" />
        <InternshipSubmitForm
          initialInternshipId={id || internship?.id}
          initialRole={defaultRole || internship?.title}
          lockInternship={true}
          initialInternship={internship}
        />
        <p className="mx-auto mt-6 max-w-md text-center text-xs leading-relaxed text-kc-subtle sm:mt-8 sm:text-sm">
          You&apos;ll hear back within 10 business days. If selected, you&apos;ll join the main team
          for real production works.
        </p>
      </div>
    </section>
  )
}
