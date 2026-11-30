import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { env, prisma } from '../config.js'
import { requireAuth, type AuthPayload } from '../middleware/auth.js'
import { assertCleanChat } from '../profanity.js'
import { getChatIo } from '../socket.js'

export const chatRouter = Router()

const userSelect = {
  id: true,
  name: true,
  role: true,
  location: true,
  bio: true,
  avatarUrl: true,
  email: true,
} as const

const REPORT_REASONS = [
  'Harassment',
  'Hate speech',
  'Spam',
  'Inappropriate content',
  'Impersonation',
  'Other',
] as const

async function markRoomRead(userId: string, roomId: string) {
  await prisma.chatRoomRead.upsert({
    where: { userId_roomId: { userId, roomId } },
    create: { userId, roomId, lastReadAt: new Date() },
    update: { lastReadAt: new Date() },
  })
}

function optionalUserId(req: { headers: { authorization?: string } }): string | null {
  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
    if (!token) return null
    const payload = jwt.verify(token, env.jwtSecret) as AuthPayload
    return payload.userId
  } catch {
    return null
  }
}

/** Public room list; includes unread counts when the request is authenticated. */
chatRouter.get('/rooms', async (req, res) => {
  const userId = optionalUserId(req)
  const rooms = await prisma.chatRoom.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
    include: {
      _count: { select: { messages: true } },
    },
  })

  let readMap = new Map<string, Date>()
  if (userId) {
    const reads = await prisma.chatRoomRead.findMany({ where: { userId } })
    readMap = new Map(reads.map((r) => [r.roomId, r.lastReadAt]))
  }

  const withUnread = await Promise.all(
    rooms.map(async (r) => {
      let unreadCount = 0
      if (userId) {
        const since = readMap.get(r.id) ?? new Date(0)
        unreadCount = await prisma.chatMessage.count({
          where: {
            roomId: r.id,
            userId: { not: userId },
            createdAt: { gt: since },
          },
        })
      }
      return {
        id: r.id,
        name: r.name,
        description: r.description,
        sortOrder: r.sortOrder,
        retentionDays: r.retentionDays,
        people: r._count.messages,
        unreadCount,
      }
    }),
  )

  res.json({ rooms: withUnread })
})

chatRouter.post('/rooms/:id/read', requireAuth, async (req, res) => {
  const room = await prisma.chatRoom.findFirst({
    where: { id: String(req.params.id), isActive: true },
  })
  if (!room) return res.status(404).json({ error: 'Room not found' })
  await markRoomRead(req.auth!.userId, room.id)
  res.json({ ok: true })
})

chatRouter.get('/rooms/:id/messages', requireAuth, async (req, res) => {
  const room = await prisma.chatRoom.findUnique({ where: { id: String(req.params.id) } })
  if (room) {
    const days = Math.min(90, Math.max(1, room.retentionDays || 30))
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    await prisma.chatMessage.deleteMany({
      where: { roomId: room.id, createdAt: { lt: cutoff } },
    })
  }

  const messages = await prisma.chatMessage.findMany({
    where: { roomId: String(req.params.id) },
    include: { user: { select: userSelect } },
    orderBy: { createdAt: 'asc' },
    take: 200,
  })

  await markRoomRead(req.auth!.userId, String(req.params.id))
  res.json({ messages, retentionDays: room?.retentionDays ?? 30 })
})

chatRouter.post('/rooms/:id/messages', requireAuth, async (req, res) => {
  const body = String(req.body?.body ?? '').trim()
  if (!body) return res.status(400).json({ error: 'Message required' })

  try {
    assertCleanChat(body)
  } catch (err) {
    return res.status(400).json({ error: err instanceof Error ? err.message : 'Blocked' })
  }

  const user = await prisma.user.findUnique({ where: { id: req.auth!.userId } })
  if (!user || user.isBanned) return res.status(403).json({ error: 'Not allowed to chat' })

  const room = await prisma.chatRoom.findFirst({
    where: { id: String(req.params.id), isActive: true },
  })
  if (!room) return res.status(404).json({ error: 'Room not found' })

  const message = await prisma.chatMessage.create({
    data: {
      roomId: room.id,
      userId: user.id,
      body,
    },
    include: { user: { select: userSelect } },
  })

  await markRoomRead(user.id, room.id)
  getChatIo()?.to(room.id).emit('message:new', message)
  getChatIo()?.emit('chat:activity', {
    roomId: room.id,
    fromUserId: user.id,
    messageId: message.id,
  })
  res.status(201).json({ message })
})

chatRouter.post('/reports', requireAuth, async (req, res) => {
  const schema = z.object({
    roomId: z.string().min(1),
    reportedUserId: z.string().min(1),
    messageId: z.string().optional().nullable(),
    reason: z.enum(REPORT_REASONS),
    details: z.string().max(2000).optional().nullable(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid report' })

  const reporterId = req.auth!.userId
  if (parsed.data.reportedUserId === reporterId) {
    return res.status(400).json({ error: 'You cannot report yourself' })
  }

  const reporter = await prisma.user.findUnique({ where: { id: reporterId } })
  if (!reporter || reporter.isBanned) return res.status(403).json({ error: 'Not allowed' })

  const room = await prisma.chatRoom.findFirst({
    where: { id: parsed.data.roomId, isActive: true },
  })
  if (!room) return res.status(404).json({ error: 'Room not found' })

  const reported = await prisma.user.findFirst({
    where: { id: parsed.data.reportedUserId, accountType: 'USER' },
  })
  if (!reported) return res.status(404).json({ error: 'User not found' })

  let messageId: string | null = parsed.data.messageId || null
  if (messageId) {
    const msg = await prisma.chatMessage.findFirst({
      where: { id: messageId, roomId: room.id, userId: reported.id },
    })
    if (!msg) messageId = null
  }

  const recent = await prisma.chatReport.findFirst({
    where: {
      reporterId,
      reportedUserId: reported.id,
      roomId: room.id,
      createdAt: { gt: new Date(Date.now() - 15 * 60 * 1000) },
    },
  })
  if (recent) {
    return res.status(429).json({ error: 'You already reported this user recently. Please wait.' })
  }

  const report = await prisma.chatReport.create({
    data: {
      roomId: room.id,
      reporterId,
      reportedUserId: reported.id,
      messageId,
      reason: parsed.data.reason,
      details: parsed.data.details?.trim() || null,
    },
  })

  res.status(201).json({ report: { id: report.id, status: report.status } })
})

chatRouter.get('/users/:id', requireAuth, async (req, res) => {
  const user = await prisma.user.findFirst({
    where: { id: String(req.params.id), accountType: 'USER', isBanned: false },
    select: {
      id: true,
      name: true,
      role: true,
      location: true,
      bio: true,
      avatarUrl: true,
    },
  })
  if (!user) return res.status(404).json({ error: 'User not found' })
  return res.json({ user })
})
