import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../config.js'

export const eventsRouter = Router()

eventsRouter.get('/', async (req, res) => {
  const status = req.query.status === 'PAST' ? 'PAST' : req.query.status === 'UPCOMING' ? 'UPCOMING' : undefined
  const items = await prisma.event.findMany({
    where: {
      isPublished: true,
      ...(status ? { status } : {}),
    },
    orderBy: { createdAt: 'desc' },
  })
  res.json({
    items: items.map((e) => ({
      ...e,
      tags: safeJsonArray(e.tags),
    })),
  })
})

eventsRouter.get('/:id', async (req, res) => {
  const item = await prisma.event.findFirst({
    where: { id: req.params.id, isPublished: true },
  })
  if (!item) return res.status(404).json({ error: 'Not found' })
  return res.json({ item: { ...item, tags: safeJsonArray(item.tags) } })
})

function safeJsonArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return value
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
  }
}

export const eventBodySchema = z.object({
  title: z.string().min(1),
  location: z.string().min(1),
  time: z.string().min(1),
  entry: z.string().min(1),
  tags: z.array(z.string()).or(z.string()),
  description: z.string().min(1),
  status: z.enum(['UPCOMING', 'PAST']).optional(),
  attendees: z.number().int().optional().nullable(),
  featured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  imageUrl: z.string().optional().nullable(),
})
