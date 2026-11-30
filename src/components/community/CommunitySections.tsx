import { useEffect, useState } from 'react'
import { ChatRoomItem } from '@/components/ui/ChatRoomItem'
import { CreatorAvatar } from '@/components/ui/CreatorAvatar'
import { PageBanner } from '@/components/ui/PageBanner'
import { PillButton } from '@/components/ui/PillButton'
import { SectionHeader } from '@/components/ui/SectionHeader'
import {
  communityStats as defaultStats,
  weeklyPrompt as defaultPrompt,
  type ChatRoom,
  type Creator,
} from '@/data/home'
import { useCmsHero } from '@/hooks/useCmsHero'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { fetchChatRooms, fetchPublicSettings } from '@/lib/publicApi'

type Stat = { value: string; label: string; note?: string }

export function CommunityHero() {
  const { hero } = useCmsHero('community')
  const [stats, setStats] = useState<Stat[]>([...defaultStats])

  useEffect(() => {
    void fetchPublicSettings()
      .then((d) => {
        if (!d.settings.community_stats) return
        try {
          const parsed = JSON.parse(d.settings.community_stats) as Stat[]
          if (Array.isArray(parsed) && parsed.length) setStats(parsed)
        } catch {
          /* keep defaults */
        }
      })
      .catch(() => undefined)
  }, [])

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
    >
      <div className="grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="min-w-0 text-center">
            <p className="font-display text-base leading-tight font-semibold tracking-[0.06em] text-kc-white uppercase sm:text-lg md:text-xl">
              {stat.value} {stat.label}
              {stat.note ? (
                <span className="ml-1 font-body text-[0.55em] font-medium tracking-normal text-white/90 normal-case">
                  ({stat.note})
                </span>
              ) : null}
            </p>
          </div>
        ))}
      </div>
    </PageBanner>
  )
}

export function CommunityChatroomSection() {
  const [rooms, setRooms] = useState<ChatRoom[]>([])

  useEffect(() => {
    void fetchChatRooms()
      .then(setRooms)
      .catch(() => setRooms([]))
  }, [])

  return (
    <section className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-xl text-center">
        <SectionHeader title="CHATROOM" subtitle="Find your team, ask a question." />

        <div className="mt-10 space-y-3 text-left md:mt-12">
          {rooms.map((room) => (
            <ChatRoomItem key={room.id} room={room} />
          ))}
        </div>

        {rooms.length === 0 ? (
          <p className="mt-10 text-sm text-kc-muted">No chat rooms yet.</p>
        ) : null}

        <p className="mx-auto mt-8 max-w-md text-sm leading-relaxed text-kc-subtle sm:text-base">
          Login to join a room, find collaborators, and keep up with what everyone&apos;s making.
        </p>

        <div className="mt-8 flex justify-center">
          <PillButton variant="outline" className="min-w-[220px]" href="/chatroom">
            Join the chatroom +
          </PillButton>
        </div>
      </div>
    </section>
  )
}

export function CommunityPromptSection() {
  const [prompt, setPrompt] = useState<{ text: string; responsesLabel: string }>({
    text: defaultPrompt.text,
    responsesLabel: defaultPrompt.responsesLabel,
  })

  useEffect(() => {
    void fetchPublicSettings()
      .then((d) => {
        if (!d.settings.weekly_prompt) return
        try {
          const parsed = JSON.parse(d.settings.weekly_prompt) as {
            text?: string
            responsesLabel?: string
          }
          if (parsed.text) {
            setPrompt({
              text: parsed.text,
              responsesLabel: parsed.responsesLabel || defaultPrompt.responsesLabel,
            })
          }
        } catch {
          /* keep default */
        }
      })
      .catch(() => undefined)
  }, [])

  return (
    <section className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <SectionHeader title="THIS WEEK'S PROMPT" />

        <p className="mt-8 font-serif text-[clamp(1.5rem,4vw,2.5rem)] leading-tight font-semibold italic text-kc-accent sm:mt-10">
          {prompt.text}
        </p>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-kc-subtle sm:text-base">
          {prompt.responsesLabel}
        </p>

        <div className="mt-8 flex justify-center">
          <PillButton variant="outline" className="min-w-[240px]" href="/chatroom">
            Join the Conversation +
          </PillButton>
        </div>
      </div>
    </section>
  )
}

export function CommunityCreatorsSection() {
  const { user } = useAuth()
  const [creators, setCreators] = useState<Creator[]>([])

  useEffect(() => {
    void api<{ items: Creator[] }>('/api/content/creators')
      .then((d) => setCreators(d.items ?? []))
      .catch(() => setCreators([]))
  }, [])

  return (
    <section className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-4xl text-center">
        <SectionHeader title="POPULAR CREATORS" />

        {creators.length > 0 ? (
          <div className="mt-10 flex flex-col items-center gap-8 sm:mt-12 sm:flex-row sm:justify-center sm:gap-10 md:gap-14">
            {creators.map((creator) => (
              <CreatorAvatar key={creator.id} creator={creator} layout="vertical" />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-sm text-kc-muted">Featured creators will appear here.</p>
        )}

        <p className="mt-8 text-sm text-kc-muted">&amp; more creators in our community</p>

        {!user ? (
          <div className="mt-8 flex justify-center">
            <PillButton variant="outline" className="min-w-[200px]" href="/register">
              Create your profile
            </PillButton>
          </div>
        ) : null}
      </div>
    </section>
  )
}
