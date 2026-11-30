import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { PillButton } from '@/components/ui/PillButton'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { api } from '@/lib/api'

type Room = { id: string; name: string; description?: string | null; unreadCount?: number }

const defaultGuidelines = [
  'Be respectful. No harassment, hate speech, or spam.',
  "Keep it real. Don't impersonate someone else or misrepresent your work.",
  'This is a community space, not a dating app. Keep it about the craft.',
  'Report anything that crosses a line - we review every report.',
  'Break these and you lose access to chat.',
]

export function ChatroomLobbyPage() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [guidelines, setGuidelines] = useState<string[]>(defaultGuidelines)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    void api<{ rooms: Room[] }>('/api/chat/rooms')
      .then((d) => setRooms(d.rooms))
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load rooms'))
    void api<{ settings: Record<string, string> }>('/api/settings/public')
      .then((d) => {
        if (d.settings.chat_guidelines) {
          try {
            setGuidelines(JSON.parse(d.settings.chat_guidelines))
          } catch {
            /* keep default */
          }
        }
      })
      .catch(() => undefined)
  }, [])

  return (
    <div className="min-h-svh bg-kc-black text-kc-white">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 pt-28 pb-16">
        <SectionHeader title="CHATROOM" subtitle="Find your team, ask a question." />

        {error ? <p className="mt-6 text-center text-sm text-kc-accent">{error}</p> : null}

        <div className="mt-10 space-y-3">
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => navigate(`/chatroom/${room.id}`)}
              className="flex w-full items-center gap-4 rounded-full border border-white/20 bg-kc-card px-4 py-3.5 text-left transition-colors hover:bg-kc-elevated"
            >
              <span className="size-10 shrink-0 rounded-full bg-kc-white/95" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold md:text-base">{room.name}</span>
                <span className="block text-xs text-kc-muted md:text-sm">
                  {(room.unreadCount ?? 0) > 0
                    ? `${room.unreadCount} unread`
                    : 'Open room'}
                </span>
              </span>
              {(room.unreadCount ?? 0) > 0 ? (
                <span className="rounded-full bg-kc-accent px-2 py-0.5 text-[11px] font-semibold text-white">
                  {room.unreadCount! > 99 ? '99+' : room.unreadCount}
                </span>
              ) : (
                <ChevronRight className="size-5 shrink-0" />
              )}
            </button>
          ))}
        </div>

        {!error && rooms.length === 0 ? (
          <p className="mt-10 text-center text-sm text-kc-muted">
            No rooms yet. Ask an admin to publish chat rooms.
          </p>
        ) : null}

        <p className="mx-auto mt-8 max-w-md text-center text-sm leading-relaxed text-kc-subtle">
          Come chat with other creators. Find people to work with, or just keep up with what
          everyone&apos;s making.
        </p>

        <div className="mt-8 flex justify-center">
          <PillButton variant="outline" className="min-w-[220px]" href="/community">
            Back to community
          </PillButton>
        </div>

        <div className="mt-12 rounded-3xl bg-kc-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold tracking-[0.04em] uppercase">Guidelines</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm text-kc-subtle">
            {guidelines.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ol>
        </div>

        <p className="mt-8 text-center text-sm text-kc-muted">
          <Link to="/community" className="underline">
            Back to community
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  )
}
