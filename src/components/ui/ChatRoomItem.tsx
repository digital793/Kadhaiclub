import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import type { ChatRoom } from '@/data/home'

type ChatRoomItemProps = {
  room: ChatRoom
}

export function ChatRoomItem({ room }: ChatRoomItemProps) {
  const peopleLabel =
    room.people === 0
      ? 'Open room'
      : room.people === 1
        ? '1 message'
        : `${room.people} messages`

  return (
    <Link
      to={`/chatroom/${room.id}`}
      className="flex items-center gap-4 rounded-full bg-kc-card px-4 py-3.5 transition-colors duration-300 hover:bg-kc-elevated md:px-5"
    >
      <span className="size-10 shrink-0 rounded-full bg-kc-white/95" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-kc-white md:text-base">
          {room.name}
        </span>
        <span className="block text-xs text-kc-muted md:text-sm">{peopleLabel}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-kc-white" strokeWidth={1.75} />
    </Link>
  )
}
