import { api } from '@/lib/api'
import type { CastingCall, ChatRoom, EventItem, Internship } from '@/data/home'

export function mapEvent(raw: {
  id: string
  title: string
  location: string
  time: string
  entry: string
  tags: string[] | string
  description: string
  status: string
  attendees?: number | null
  featured?: boolean
}): EventItem {
  const tags = Array.isArray(raw.tags)
    ? raw.tags
    : String(raw.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)

  return {
    id: raw.id,
    title: raw.title,
    location: raw.location,
    time: raw.time,
    entry: raw.entry,
    tags,
    description: raw.description,
    featured: Boolean(raw.featured),
    status: raw.status === 'PAST' ? 'past' : 'upcoming',
    attendees: raw.attendees ?? undefined,
  }
}

export function mapCasting(raw: CastingCall): CastingCall {
  return raw
}

export function mapInternship(raw: {
  id: string
  title: string
  location: string
  closes: string
  category: string
  compensation: string
  employmentType: string
  mapUrl?: string | null
  whatYouWillDo: string
  whatYouBring: string
  whoYouWorkWith: string
  duration: string
}): Internship {
  const category = raw.category.toLowerCase() as Internship['category']
  return {
    id: raw.id,
    title: raw.title,
    location: raw.location,
    closes: raw.closes,
    category: ['writing', 'production', 'marketing', 'other'].includes(category)
      ? category
      : 'other',
    compensation: raw.compensation,
    employmentType: raw.employmentType,
    mapUrl: raw.mapUrl ?? undefined,
    whatYouWillDo: raw.whatYouWillDo,
    whatYouBring: raw.whatYouBring,
    whoYouWorkWith: raw.whoYouWorkWith,
    duration: raw.duration,
  }
}

export function mapChatRoom(raw: {
  id: string
  name: string
  people?: number
  _count?: { messages?: number }
}): ChatRoom {
  return {
    id: raw.id,
    name: raw.name,
    people: raw.people ?? raw._count?.messages ?? 0,
  }
}

export async function fetchEvents(status?: 'UPCOMING' | 'PAST') {
  const q = status ? `?status=${status}` : ''
  const data = await api<{ items: Parameters<typeof mapEvent>[0][] }>(`/api/events${q}`)
  return (data?.items ?? []).map(mapEvent)
}

export async function fetchCastingCalls() {
  const data = await api<{ items: CastingCall[] }>('/api/casting')
  return (data?.items ?? []).map(mapCasting)
}

export async function fetchCastingCall(id: string) {
  const data = await api<{ item: CastingCall }>(`/api/casting/${id}`)
  return data?.item ? mapCasting(data.item) : null
}

export async function fetchInternships() {
  const data = await api<{ items: Parameters<typeof mapInternship>[0][] }>('/api/internships')
  return (data?.items ?? []).map(mapInternship)
}

export async function fetchInternship(id: string) {
  const data = await api<{ item: Parameters<typeof mapInternship>[0] }>(`/api/internships/${id}`)
  return data?.item ? mapInternship(data.item) : null
}

export async function fetchChatRooms() {
  const data = await api<{ rooms: Parameters<typeof mapChatRoom>[0][] }>('/api/chat/rooms')
  return (data?.rooms ?? []).map(mapChatRoom)
}

export async function fetchPublicSettings() {
  return api<{ settings: Record<string, string> }>('/api/settings/public')
}
