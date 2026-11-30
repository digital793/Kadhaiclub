import sendItIcon from '@/assets/send-it.png'
import weReviewItIcon from '@/assets/we-review-it.png'
import youHearBackIcon from '@/assets/you-hear-back.png'
import { PillButton } from '@/components/ui/PillButton'
import { SectionHeader } from '@/components/ui/SectionHeader'

const steps = [
  { label: 'Send It', icon: sendItIcon },
  { label: 'We Review It', icon: weReviewItIcon },
  { label: 'You Hear Back', icon: youHearBackIcon },
]

export function SubmitWorkSection() {
  return (
    <section id="submit-work" className="bg-kc-black px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-6xl text-center">
        <div className="mx-auto max-w-3xl">
          <SectionHeader title="SUBMIT YOUR WORK" subtitle="Send us your script or your film." />

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-kc-subtle sm:text-base">
            We accept work at any stage - a rough treatment, a shot-on-phone test, or a fully
            finished cut. What matters is the story, not the equipment it was made with.
          </p>

          <div className="mx-auto mt-10 h-px max-w-xl bg-white/15" />

          <h3 className="mt-10 font-display text-sm font-semibold tracking-[0.12em] text-kc-white uppercase sm:text-base">
            How It Works
          </h3>
        </div>

        <div className="mt-10 flex w-full flex-col items-center gap-10 sm:mt-12 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          {steps.map(({ label, icon }) => (
            <div key={label} className="flex flex-col items-center gap-3 sm:min-w-0 sm:flex-1">
              <img src={icon} alt="" className="size-10 object-contain sm:size-11 md:size-12" />
              <span className="text-sm text-kc-white md:text-base">{label}</span>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-10 max-w-xl text-sm leading-relaxed text-kc-subtle sm:mt-12 sm:text-base">
          If selected, your project moves into production with the{' '}
          <span className="font-medium text-kc-white">Kadhai Shorts</span> team - this isn&apos;t
          just a submission box, it&apos;s a path to getting made.
        </p>

        <div className="mt-8 flex justify-center">
          <PillButton variant="solid" className="min-w-[200px] px-10 py-3" href="/submit-work">
            Submit your work
          </PillButton>
        </div>
      </div>
    </section>
  )
}
