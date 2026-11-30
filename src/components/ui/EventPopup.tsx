import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Clock, MapPin, X } from 'lucide-react'
import { PlaceholderMedia } from '@/components/ui/PlaceholderMedia'
import type { EventItem } from '@/data/home'

type EventPopupProps = {
  event: EventItem | null
  onClose: () => void
}

export function EventPopup({ event, onClose }: EventPopupProps) {
  useEffect(() => {
    if (!event) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [event, onClose])

  return (
    <AnimatePresence>
      {event ? (
        <motion.div
          key={event.id}
          className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
            aria-label="Close event details"
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-popup-title"
            className="relative z-10 flex max-h-[92svh] w-full max-w-3xl flex-col overflow-y-auto rounded-t-2xl bg-[#0a0a0a] sm:rounded-2xl"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 z-20 inline-flex size-10 items-center justify-center rounded-full text-kc-white transition-colors hover:bg-white/10"
              aria-label="Close"
            >
              <X className="size-5" strokeWidth={1.75} />
            </button>

            <div className="p-4 pt-12 sm:p-6 sm:pt-12 md:p-8 md:pt-10">
              <PlaceholderMedia
                label="Image"
                className="aspect-[3/4] w-full rounded-xl sm:aspect-[16/10] md:aspect-[21/9]"
              />

              <div className="mt-5 sm:mt-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                  <div className="min-w-0 flex-1">
                    <h2
                      id="event-popup-title"
                      className="font-body text-xl font-semibold text-kc-white sm:text-2xl"
                    >
                      {event.title}
                    </h2>
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-kc-subtle">
                      <MapPin className="size-3.5 shrink-0" strokeWidth={1.75} />
                      <span>{event.location}</span>
                    </p>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <p className="flex items-center gap-1.5 text-sm text-kc-white sm:justify-end">
                      <Clock className="size-3.5 shrink-0" strokeWidth={1.75} />
                      <span>{event.time}</span>
                    </p>
                    <p className="mt-2 text-sm text-kc-subtle">{event.entry}</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/80 px-4 py-1.5 text-xs font-medium text-kc-white sm:text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="mt-5 text-sm leading-relaxed text-kc-subtle sm:mt-6 sm:text-[15px]">
                  {event.description}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
