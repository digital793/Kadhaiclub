import { prisma } from './config.js'

/** Delete chat messages older than each room's retentionDays (capped at 90). */
export async function purgeExpiredChatMessages() {
  const rooms = await prisma.chatRoom.findMany({
    select: { id: true, name: true, retentionDays: true },
  })

  let totalDeleted = 0
  const now = Date.now()

  for (const room of rooms) {
    const days = Math.min(90, Math.max(1, room.retentionDays || 30))
    const cutoff = new Date(now - days * 24 * 60 * 60 * 1000)
    const result = await prisma.chatMessage.deleteMany({
      where: {
        roomId: room.id,
        createdAt: { lt: cutoff },
      },
    })
    totalDeleted += result.count
  }

  if (totalDeleted > 0) {
    console.log(`Chat retention: deleted ${totalDeleted} expired message(s)`)
  }

  return totalDeleted
}

export function startChatRetentionJob(intervalMs = 60 * 60 * 1000) {
  void purgeExpiredChatMessages().catch((err) =>
    console.error('Chat retention purge failed', err),
  )

  const timer = setInterval(() => {
    void purgeExpiredChatMessages().catch((err) =>
      console.error('Chat retention purge failed', err),
    )
  }, intervalMs)

  if (typeof timer.unref === 'function') timer.unref()
  return timer
}
