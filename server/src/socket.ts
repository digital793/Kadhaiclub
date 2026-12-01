import type { Server as HttpServer } from 'node:http'
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import { env, prisma } from './config.js'
import type { AuthPayload } from './middleware/auth.js'
import { assertCleanChat } from './profanity.js'

const roomPresence = new Map<string, Set<string>>()
let ioRef: Server | null = null

const userSelect = {
  id: true,
  name: true,
  role: true,
  location: true,
  bio: true,
  avatarUrl: true,
  email: true,
} as const

export function getChatIo() {
  return ioRef
}

export function setupSocket(httpServer: HttpServer) {
  const allowedOrigins = (env.clientOrigin ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true)
        if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          return callback(null, true)
        }
        try {
          const parsed = new URL(origin)
          if (
            parsed.hostname === 'localhost' ||
            parsed.hostname === '127.0.0.1' ||
            parsed.hostname.endsWith('.hostingersite.com')
          ) {
            return callback(null, true)
          }
        } catch {
          // invalid origin
        }
        return callback(null, false)
      },
      credentials: true,
    },
  })
  ioRef = io

  io.use((socket, next) => {
    try {
      const token =
        (socket.handshake.auth?.token as string | undefined) ||
        (socket.handshake.headers.authorization?.replace('Bearer ', '') ?? '')
      if (!token) return next(new Error('Login required'))
      const payload = jwt.verify(token, env.jwtSecret) as AuthPayload
      socket.data.auth = payload
      next()
    } catch {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    const auth = socket.data.auth as AuthPayload

    socket.on('room:join', async (roomId: string) => {
      try {
        const room = await prisma.chatRoom.findFirst({ where: { id: roomId, isActive: true } })
        if (!room) return

        socket.join(roomId)
        if (!roomPresence.has(roomId)) roomPresence.set(roomId, new Set())
        roomPresence.get(roomId)!.add(auth.userId)
        io.to(roomId).emit('room:presence', {
          roomId,
          count: roomPresence.get(roomId)!.size,
        })
        emitTotals(io)

        await prisma.chatRoomRead.upsert({
          where: { userId_roomId: { userId: auth.userId, roomId } },
          create: { userId: auth.userId, roomId, lastReadAt: new Date() },
          update: { lastReadAt: new Date() },
        })
      } catch (err) {
        console.error('room:join socket event failed:', err)
      }
    })

    socket.on('room:leave', (roomId: string) => {
      socket.leave(roomId)
      roomPresence.get(roomId)?.delete(auth.userId)
      io.to(roomId).emit('room:presence', {
        roomId,
        count: roomPresence.get(roomId)?.size ?? 0,
      })
      emitTotals(io)
    })

    socket.on(
      'message:send',
      async (payload: { roomId: string; body: string }, ack?: (res: unknown) => void) => {
        try {
          const body = String(payload?.body ?? '').trim()
          if (!payload?.roomId || !body) {
            ack?.({ ok: false, error: 'Empty message' })
            return
          }

          try {
            assertCleanChat(body)
          } catch (err) {
            ack?.({ ok: false, error: err instanceof Error ? err.message : 'Blocked' })
            return
          }

          const user = await prisma.user.findUnique({ where: { id: auth.userId } })
          if (!user || user.isBanned) {
            ack?.({ ok: false, error: 'Not allowed to chat' })
            return
          }

          const room = await prisma.chatRoom.findFirst({
            where: { id: payload.roomId, isActive: true },
          })
          if (!room) {
            ack?.({ ok: false, error: 'Room not found' })
            return
          }

          if (!socket.rooms.has(payload.roomId)) {
            socket.join(payload.roomId)
          }

          const message = await prisma.chatMessage.create({
            data: {
              roomId: payload.roomId,
              userId: auth.userId,
              body,
            },
            include: { user: { select: userSelect } },
          })

          io.to(payload.roomId).emit('message:new', message)
          io.emit('chat:activity', {
            roomId: payload.roomId,
            fromUserId: auth.userId,
            messageId: message.id,
          })
          ack?.({ ok: true, message })
        } catch (err) {
          console.error('message:send failed', err)
          ack?.({ ok: false, error: 'Failed to send' })
        }
      },
    )

    socket.on('disconnecting', () => {
      for (const roomId of socket.rooms) {
        if (roomId === socket.id) continue
        roomPresence.get(roomId)?.delete(auth.userId)
        io.to(roomId).emit('room:presence', {
          roomId,
          count: roomPresence.get(roomId)?.size ?? 0,
        })
      }
      emitTotals(io)
    })
  })

  return io
}

function emitTotals(io: Server) {
  let total = 0
  const byRoom: Record<string, number> = {}
  for (const [roomId, set] of roomPresence) {
    byRoom[roomId] = set.size
    total += set.size
  }
  io.emit('presence:total', { total, byRoom })
}
