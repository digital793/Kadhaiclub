import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { EventCard } from '@/components/ui/EventCard'
import { EventPopup } from '@/components/ui/EventPopup'
import { PageBanner } from '@/components/ui/PageBanner'
import { PlaceholderMedia } from '@/components/ui/PlaceholderMedia'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { eventTestimonial, type EventItem } from '@/data/home'
import { useCmsHero } from '@/hooks/useCmsHero'
import { fetchEvents } from '@/lib/publicApi'

export function EventsHero() {
  const { hero } = useCmsHero('events')
  return (
    <PageBanner
      title={
        hero?.title || (
          <>
            Wherever Tamil Nadu&apos;s writers and actors are,
            <br className="hidden sm:block" /> Kadhai Club is already there.
          </>
        )
      }
      imageUrl={hero?.imageUrl}
      mediaType={hero?.mediaType}
    />
  )
}

type EventsListProps = {
  events: EventItem[]
  onSelect: (event: EventItem) => void
}

export function UpcomingEventsSection({ events, onSelect }: EventsListProps) {
  return (
    <section className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <SectionHeader title="UPCOMING EVENTS" />

        {events.length === 0 ? (
          <p className="mt-10 text-center text-sm text-kc-muted">No upcoming events right now.</p>
        ) : (
          <div className="mt-10 flex flex-col gap-5 md:mt-12 md:gap-6">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <EventCard event={event} featured onSelect={onSelect} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export function PastEventsSection({ events, onSelect }: EventsListProps) {
  return (
    <section className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <SectionHeader title="PAST EVENTS" />

        {events.length === 0 ? (
          <p className="mt-10 text-center text-sm text-kc-muted">No past events listed yet.</p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 md:mt-12 md:gap-6">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <EventCard event={event} meta="attendees" onSelect={onSelect} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export function EventsTestimonialSection() {
  return (
    <section className="bg-kc-black px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <PlaceholderMedia
          label="Photo"
          rounded="rounded-full"
          className="size-28 sm:size-36 md:size-40"
        />
        <blockquote className="mt-8 sm:mt-10">
          <p className="font-display text-[clamp(1.15rem,3.2vw,2rem)] leading-[1.25] font-bold tracking-[0.04em] text-kc-white uppercase">
            “{eventTestimonial.quote}”
          </p>
          <footer className="mt-4 text-sm text-kc-subtle sm:text-base">
            {eventTestimonial.attribution}
          </footer>
        </blockquote>
      </div>
    </section>
  )
}

export function EventsPageContent() {
  const [selected, setSelected] = useState<EventItem | null>(null)
  const [upcoming, setUpcoming] = useState<EventItem[]>([])
  const [past, setPast] = useState<EventItem[]>([])

  useEffect(() => {
    void fetchEvents('UPCOMING')
      .then(setUpcoming)
      .catch(() => setUpcoming([]))
    void fetchEvents('PAST')
      .then(setPast)
      .catch(() => setPast([]))
  }, [])

  return (
    <>
      <EventsHero />
      <UpcomingEventsSection events={upcoming} onSelect={setSelected} />
      <PastEventsSection events={past} onSelect={setSelected} />
      <EventsTestimonialSection />
      <EventPopup event={selected} onClose={() => setSelected(null)} />
    </>
  )
}
