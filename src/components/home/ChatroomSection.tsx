import { useEffect, useState } from 'react'
import { ChatRoomItem } from '@/components/ui/ChatRoomItem'
import { PillButton } from '@/components/ui/PillButton'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { ChatRoom } from '@/data/home'
import { fetchChatRooms } from '@/lib/publicApi'

export function ChatroomSection() {
  const [rooms, setRooms] = useState<ChatRoom[]>([])

  useEffect(() => {
    void fetchChatRooms()
      .then(setRooms)
      .catch(() => setRooms([]))
  }, [])

  return (
    <section id="chatroom" className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-xl text-center">
        <SectionHeader title="CHATROOM" subtitle="Find your team, ask a question." />

        <div className="mt-10 space-y-3 text-left md:mt-12">
          {rooms.map((room) => (
            <ChatRoomItem key={room.id} room={room} />
          ))}
        </div>

        {rooms.length === 0 ? (
          <p className="mt-10 text-sm text-kc-muted">Chat rooms will appear here once published.</p>
        ) : null}

        <p className="mx-auto mt-8 max-w-md text-sm leading-relaxed text-kc-subtle sm:text-base">
          Come chat with other creators. Find people to work with, or just keep up with what
          everyone&apos;s making. Login required to join.
        </p>

        <div className="mt-8 flex justify-center">
          <PillButton variant="outline" className="min-w-[220px]" href="/chatroom">
            Browse all chatrooms →
          </PillButton>
        </div>
      </div>
    </section>
  )
}
