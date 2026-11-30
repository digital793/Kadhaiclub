import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Flag, LogOut, Menu, Send, Smile, X } from 'lucide-react'
import { io, type Socket } from 'socket.io-client'
import { Navbar } from '@/components/layout/Navbar'
import { EmojiPicker } from '@/components/ui/EmojiPicker'
import { api, mediaUrl } from '@/lib/api'
import { useAuth } from '@/lib/auth'

type Room = { id: string; name: string; unreadCount?: number }
type ChatUser = {
  id: string
  name: string
  role: string
  location: string
  bio: string
  avatarUrl: string | null
  email?: string
}
type Message = {
  id: string
  body: string
  createdAt: string
  user: ChatUser
}

const REPORT_REASONS = [
  'Harassment',
  'Hate speech',
  'Spam',
  'Inappropriate content',
  'Impersonation',
  'Other',
] as const

export function ChatroomRoomPage() {
  const { roomId = '' } = useParams()
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [rooms, setRooms] = useState<Room[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [body, setBody] = useState('')
  const [peopleIn, setPeopleIn] = useState(0)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [profile, setProfile] = useState<ChatUser | null>(null)
  const [reportMessageId, setReportMessageId] = useState<string | null>(null)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState<(typeof REPORT_REASONS)[number]>('Harassment')
  const [reportDetails, setReportDetails] = useState('')
  const [reportBusy, setReportBusy] = useState(false)
  const [reportMsg, setReportMsg] = useState('')
  const [sendError, setSendError] = useState('')
  const [connected, setConnected] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const socketRef = useRef<Socket | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const roomIdRef = useRef(roomId)
  roomIdRef.current = roomId

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === roomId) ?? null,
    [rooms, roomId],
  )

  const loadRooms = () =>
    void api<{ rooms: Room[] }>('/api/chat/rooms').then((d) => setRooms(d.rooms))

  useEffect(() => {
    loadRooms()
  }, [])

  useEffect(() => {
    if (!roomId || !token) return

    let cancelled = false
    setMessages([])
    setSendError('')
    setConnected(false)
    setSidebarOpen(false)

    void api<{ messages: Message[] }>(`/api/chat/rooms/${roomId}/messages`)
      .then((d) => {
        if (!cancelled) {
          setMessages(d.messages)
          setRooms((prev) =>
            prev.map((r) => (r.id === roomId ? { ...r, unreadCount: 0 } : r)),
          )
        }
      })
      .catch(() => undefined)

    const socket = io('/', {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
    })
    socketRef.current = socket

    const onNew = (msg: Message & { roomId?: string }) => {
      const msgRoomId = msg.roomId ?? roomIdRef.current
      if (msgRoomId !== roomIdRef.current) return
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]))
      void api(`/api/chat/rooms/${roomIdRef.current}/read`, { method: 'POST' }).catch(() => undefined)
    }

    const onActivity = (payload: { roomId: string; fromUserId: string }) => {
      if (!user?.id) return
      if (payload.fromUserId === user.id) return
      if (payload.roomId === roomIdRef.current) {
        setRooms((prev) =>
          prev.map((r) => (r.id === payload.roomId ? { ...r, unreadCount: 0 } : r)),
        )
        return
      }
      setRooms((prev) =>
        prev.map((r) =>
          r.id === payload.roomId
            ? { ...r, unreadCount: (r.unreadCount ?? 0) + 1 }
            : r,
        ),
      )
    }

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('room:join', roomId)
    })
    socket.on('disconnect', () => setConnected(false))
    socket.on('connect_error', () => {
      setConnected(false)
      setSendError('Live chat reconnecting… you can still send via backup.')
    })
    socket.on('message:new', onNew)
    socket.on('chat:activity', onActivity)
    socket.on('room:presence', (payload: { roomId: string; count: number }) => {
      if (payload.roomId === roomId) setPeopleIn(payload.count)
    })

    return () => {
      cancelled = true
      socket.emit('room:leave', roomId)
      socket.off('message:new', onNew)
      socket.off('chat:activity', onActivity)
      socket.disconnect()
      socketRef.current = null
    }
  }, [roomId, token, user?.id])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    list.scrollTop = list.scrollHeight
  }, [messages])

  const appendMessage = (msg: Message) => {
    setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]))
  }

  const openProfile = (person: ChatUser, messageId?: string) => {
    setProfile(person)
    setReportMessageId(messageId ?? null)
    setReportOpen(false)
    setReportMsg('')
    setReportDetails('')
    setReportReason('Harassment')
  }

  const submitReport = async (e: FormEvent) => {
    e.preventDefault()
    if (!profile || !roomId || !user) return
    setReportBusy(true)
    setReportMsg('')
    try {
      await api('/api/chat/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId,
          reportedUserId: profile.id,
          messageId: reportMessageId,
          reason: reportReason,
          details: reportDetails.trim() || null,
        }),
      })
      setReportMsg('Report submitted. Admins will review it.')
      setReportOpen(false)
    } catch (err) {
      setReportMsg(err instanceof Error ? err.message : 'Failed to report')
    } finally {
      setReportBusy(false)
    }
  }

  const send = async (e: FormEvent) => {
    e.preventDefault()
    const text = body.trim()
    if (!text || !roomId || !user) return
    setBody('')
    setEmojiOpen(false)
    setSendError('')

    try {
      const data = await api<{ message: Message }>(`/api/chat/rooms/${roomId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: text }),
      })
      appendMessage(data.message)
    } catch (err) {
      const socket = socketRef.current
      if (socket?.connected) {
        socket.emit(
          'message:send',
          { roomId, body: text },
          (res: { ok?: boolean; message?: Message; error?: string } | undefined) => {
            if (res?.ok && res.message) {
              appendMessage(res.message)
              return
            }
            setSendError(res?.error || (err instanceof Error ? err.message : 'Failed to send'))
            setBody(text)
          },
        )
        return
      }
      setSendError(err instanceof Error ? err.message : 'Failed to send message')
      setBody(text)
    }
  }

  const leave = () => {
    if (roomId) socketRef.current?.emit('room:leave', roomId)
    navigate('/chatroom')
  }

  const switchRoom = (id: string) => {
    if (id === roomId) {
      setSidebarOpen(false)
      return
    }
    if (roomId) socketRef.current?.emit('room:leave', roomId)
    navigate(`/chatroom/${id}`)
  }

  const roomList = (
    <nav className="flex flex-col gap-1 p-3" aria-label="Chat rooms">
      <p className="mb-2 px-2 text-[11px] tracking-wide text-kc-muted uppercase">Rooms</p>
      {rooms.map((room) => {
        const active = room.id === roomId
        const unread = room.unreadCount ?? 0
        return (
          <button
            key={room.id}
            type="button"
            onClick={() => switchRoom(room.id)}
            className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
              active ? 'bg-white text-black' : 'text-white/85 hover:bg-white/10'
            }`}
          >
            <span className="min-w-0 flex-1 truncate font-medium">{room.name}</span>
            {unread > 0 && !active ? (
              <span className="shrink-0 rounded-full bg-kc-accent px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {unread > 99 ? '99+' : unread}
              </span>
            ) : null}
          </button>
        )
      })}
    </nav>
  )

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-kc-black text-kc-white">
      <Navbar />
      <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 pt-20 sm:pt-24">
        {/* Desktop sidebar */}
        <aside className="hidden w-56 shrink-0 flex-col border-r border-white/10 md:flex lg:w-64">
          <div className="min-h-0 flex-1 overflow-y-auto">{roomList}</div>
          <div className="border-t border-white/10 p-3">
            <Link to="/chatroom" className="block px-2 text-sm text-kc-muted underline">
              Lobby
            </Link>
          </div>
        </aside>

        {/* Mobile sidebar drawer */}
        {sidebarOpen ? (
          <div className="fixed inset-0 z-[60] md:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-black/60"
              aria-label="Close rooms"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="absolute inset-y-0 left-0 flex w-[min(80vw,18rem)] flex-col bg-kc-near pt-20 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                <span className="text-sm font-medium">Chat rooms</span>
                <button
                  type="button"
                  className="rounded-full p-2 hover:bg-white/10"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">{roomList}</div>
            </aside>
          </div>
        ) : null}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col px-3 pb-3 sm:px-4 sm:pb-4">
          <div className="shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="relative rounded-full border border-white/20 p-2 md:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open rooms"
              >
                <Menu className="size-4" />
                {rooms.some((r) => r.id !== roomId && (r.unreadCount ?? 0) > 0) ? (
                  <span className="absolute top-1 right-1 size-2 rounded-full bg-kc-accent" />
                ) : null}
              </button>
              <h1 className="font-display flex-1 text-center text-xl font-bold tracking-[0.04em] uppercase sm:text-2xl">
                Chatroom
              </h1>
              <button
                type="button"
                onClick={leave}
                className="inline-flex items-center gap-1 text-xs text-kc-accent sm:text-sm"
              >
                <LogOut className="size-4" />
                <span className="hidden sm:inline">Leave</span>
              </button>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-full bg-kc-card px-4 py-2.5">
              <span className={`size-2.5 rounded-full ${connected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{activeRoom?.name ?? 'Select room'}</span>
                <span className="text-xs text-kc-muted">{peopleIn} people in</span>
              </span>
            </div>

            {/* Mobile horizontal room chips */}
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 md:hidden">
              {rooms.map((room) => {
                const active = room.id === roomId
                const unread = room.unreadCount ?? 0
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => switchRoom(room.id)}
                    className={`relative shrink-0 rounded-full px-3 py-1.5 text-xs ${
                      active ? 'bg-white text-black' : 'bg-kc-card text-white/80'
                    }`}
                  >
                    {room.name}
                    {unread > 0 && !active ? (
                      <span className="ml-1.5 inline-flex min-w-[1.1rem] justify-center rounded-full bg-kc-accent px-1 text-[10px] font-semibold text-white">
                        {unread > 99 ? '99+' : unread}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>

          <div
            ref={listRef}
            className="mt-3 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain rounded-2xl border border-white/10 p-4"
          >
            <p className="text-center text-xs text-kc-muted">Today</p>
            {messages.length === 0 ? (
              <p className="py-8 text-center text-sm text-kc-muted">No messages yet — say hello.</p>
            ) : null}
            {messages.map((msg) => {
              const mine = msg.user.id === user?.id
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2 ${mine ? 'justify-end' : 'justify-start'}`}
                >
                  {!mine ? (
                    <button
                      type="button"
                      onClick={() => openProfile(msg.user, msg.id)}
                      className="shrink-0"
                    >
                      <Avatar url={msg.user.avatarUrl} />
                    </button>
                  ) : null}
                  <div className={`max-w-[80%] ${mine ? 'text-right' : 'text-left'}`}>
                    {!mine ? (
                      <button
                        type="button"
                        onClick={() => openProfile(msg.user, msg.id)}
                        className="mb-1 text-xs font-medium text-kc-muted"
                      >
                        {msg.user.name}
                      </button>
                    ) : null}
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm ${
                        mine ? 'bg-kc-white text-kc-black' : 'bg-kc-card text-kc-white'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.body}</p>
                      <p className={`mt-1 text-[10px] ${mine ? 'text-black/50' : 'text-white/40'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    {!mine ? (
                      <button
                        type="button"
                        className="mt-1 inline-flex items-center gap-1 text-[11px] text-kc-muted hover:text-kc-accent"
                        onClick={() => {
                          openProfile(msg.user, msg.id)
                          setReportOpen(true)
                        }}
                      >
                        <Flag className="size-3" />
                        Report
                      </button>
                    ) : null}
                  </div>
                </div>
              )
            })}
          </div>

          {sendError ? <p className="mt-2 shrink-0 text-center text-xs text-kc-accent">{sendError}</p> : null}

          <div className="relative mt-3 shrink-0">
            {emojiOpen ? (
              <div className="absolute bottom-full left-0 z-30 mb-2">
                <EmojiPicker
                  onPick={(emoji) => {
                    setBody((b) => `${b}${emoji}`)
                    inputRef.current?.focus()
                  }}
                />
              </div>
            ) : null}
            <form
              onSubmit={(e) => void send(e)}
              className="flex items-center gap-2 rounded-full bg-kc-card px-3 py-2"
            >
              <button
                type="button"
                className="rounded-full p-1 text-kc-muted hover:bg-white/10 hover:text-white"
                aria-label="Emoji"
                onClick={() => setEmojiOpen((v) => !v)}
              >
                <Smile className="size-5" />
              </button>
              <input
                ref={inputRef}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Type a message"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
              <button
                type="submit"
                className="rounded-full p-2 text-kc-white hover:bg-white/10"
                aria-label="Send"
              >
                <Send className="size-4" />
              </button>
            </form>
          </div>
        </main>
      </div>

      {profile ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4">
          <div className="relative w-full max-w-sm rounded-2xl bg-kc-card p-6 text-center">
            <button
              type="button"
              className="absolute top-3 right-3 rounded-full p-2 hover:bg-white/10"
              onClick={() => {
                setProfile(null)
                setReportOpen(false)
              }}
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
            <Avatar url={profile.avatarUrl} large />
            <h3 className="mt-4 text-lg font-semibold">{profile.name}</h3>
            <p className="mt-1 text-sm text-kc-muted">
              {profile.role.charAt(0) + profile.role.slice(1).toLowerCase()} | {profile.location}
            </p>
            <p className="mt-4 text-sm text-kc-subtle">&ldquo;{profile.bio}&rdquo;</p>

            {profile.id !== user?.id ? (
              <div className="mt-5">
                {!reportOpen ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border border-kc-accent/60 px-4 py-2 text-sm text-kc-accent hover:bg-kc-accent/10"
                    onClick={() => setReportOpen(true)}
                  >
                    <Flag className="size-4" />
                    Report this creator
                  </button>
                ) : (
                  <form onSubmit={(e) => void submitReport(e)} className="space-y-3 text-left">
                    <label className="block text-xs tracking-wide text-kc-muted uppercase">
                      Reason
                      <select
                        className="mt-1 w-full rounded-xl border border-white/20 bg-kc-near px-3 py-2 text-sm text-white"
                        value={reportReason}
                        onChange={(e) =>
                          setReportReason(e.target.value as (typeof REPORT_REASONS)[number])
                        }
                      >
                        {REPORT_REASONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-xs tracking-wide text-kc-muted uppercase">
                      Details (optional)
                      <textarea
                        className="mt-1 w-full rounded-xl border border-white/20 bg-kc-near px-3 py-2 text-sm text-white"
                        rows={3}
                        value={reportDetails}
                        onChange={(e) => setReportDetails(e.target.value)}
                        placeholder="What happened?"
                      />
                    </label>
                    {activeRoom ? (
                      <p className="text-[11px] text-kc-muted">
                        Room: {activeRoom.name}
                        {reportMessageId ? ' · Linked to a message' : ''}
                      </p>
                    ) : null}
                    <button
                      type="submit"
                      disabled={reportBusy}
                      className="w-full rounded-full bg-kc-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                    >
                      {reportBusy ? 'Sending…' : 'Submit report'}
                    </button>
                  </form>
                )}
                {reportMsg ? <p className="mt-3 text-xs text-kc-muted">{reportMsg}</p> : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function Avatar({ url, large }: { url?: string | null; large?: boolean }) {
  const src = mediaUrl(url)
  return (
    <div
      className={`rounded-full bg-white/90 ${large ? 'mx-auto size-24' : 'size-9'}`}
      style={
        src
          ? { backgroundImage: `url(${src})`, backgroundSize: 'cover', backgroundPosition: 'center' }
          : undefined
      }
    />
  )
}
