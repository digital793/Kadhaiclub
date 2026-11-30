import { MapPin, Users } from 'lucide-react'
import { PlaceholderMedia } from '@/components/ui/PlaceholderMedia'
import type { EventItem } from '@/data/home'

type EventCardProps = {
  event: EventItem
  featured?: boolean
  meta?: 'location' | 'attendees'
  className?: string
  onSelect?: (event: EventItem) => void
}

export function EventCard({
  event,
  featured = false,
  meta = 'location',
  className = '',
  onSelect,
}: EventCardProps) {
  const showAttendees = meta === 'attendees' && typeof event.attendees === 'number'

  return (
    <button
      type="button"
      onClick={() => onSelect?.(event)}
      className={`group relative block w-full max-w-full overflow-hidden rounded-3xl text-left ${
        featured
          ? 'aspect-[4/5] sm:aspect-[16/10] md:aspect-[21/9] md:min-h-[260px]'
          : 'aspect-[4/3] sm:aspect-square'
      } ${className}`}
    >
      <PlaceholderMedia className="absolute inset-0 h-full w-full rounded-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent transition-opacity duration-500 group-hover:from-black/95" />
      <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
        <h3 className="font-body text-base font-semibold text-kc-white md:text-lg">{event.title}</h3>
        {showAttendees ? (
          <p className="mt-1 flex items-center gap-1.5 text-xs text-kc-white/85 md:text-sm">
            <Users className="size-3.5 shrink-0" strokeWidth={1.75} />
            <span>{event.attendees} Attendees</span>
          </p>
        ) : (
          <p className="mt-1 flex items-center gap-1.5 text-xs text-kc-white/85 md:text-sm">
            <MapPin className="size-3.5 shrink-0" strokeWidth={1.75} />
            <span>{event.location}</span>
          </p>
        )}
      </div>
    </button>
  )
}
