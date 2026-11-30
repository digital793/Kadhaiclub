import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { EventCard } from '@/components/ui/EventCard'
import { EventPopup } from '@/components/ui/EventPopup'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { EventItem } from '@/data/home'
import { fetchEvents } from '@/lib/publicApi'

export function EventsSection() {
  const [items, setItems] = useState<EventItem[]>([])
  const [selected, setSelected] = useState<EventItem | null>(null)

  useEffect(() => {
    void fetchEvents('UPCOMING')
      .then(setItems)
      .catch(() => setItems([]))
  }, [])

  const [featured, ...rest] = items

  return (
    <section id="events" className="overflow-x-hidden bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <SectionHeader title="EVENTS" />

        {items.length === 0 ? (
          <p className="mt-10 text-center text-sm text-kc-muted">No upcoming events right now.</p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-12 md:grid-cols-3 md:gap-5">
            {featured ? (
              <motion.div
                className="w-full min-w-0 sm:col-span-2 md:col-span-3"
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <EventCard event={featured} featured onSelect={setSelected} />
              </motion.div>
            ) : null}

            {rest.map((event, index) => (
              <motion.div
                key={event.id}
                className="w-full min-w-0"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <EventCard event={event} onSelect={setSelected} />
              </motion.div>
            ))}
          </div>
        )}

        <blockquote className="mt-12 max-w-xl md:mt-16">
          <p className="font-display text-lg leading-relaxed text-kc-white sm:text-xl">
            “Best place to find people who take short films seriously.”
          </p>
          <footer className="mt-3 text-sm text-kc-subtle">- Divya, Director</footer>
        </blockquote>
      </div>

      <EventPopup event={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
