import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../config.js'
import { requireAuth } from '../middleware/auth.js'
import { assertCleanChat } from '../profanity.js'

export const castingRouter = Router()

castingRouter.get('/', async (_req, res) => {
  const items = await prisma.castingCall.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ items })
})

castingRouter.get('/:id', async (req, res) => {
  const item = await prisma.castingCall.findFirst({
    where: { id: String(req.params.id), isPublished: true },
  })
  if (!item) return res.status(404).json({ error: 'Not found' })
  return res.json({ item })
})

castingRouter.post('/:id/apply', requireAuth, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    reason: z.string().optional(),
    languages: z.string().optional(),
    selfTapeUrl: z.string().url().optional().or(z.literal('')),
    additionalDetails: z.string().optional().nullable(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  // Profanity check on all free-text fields
  try {
    const textFields = [parsed.data.name, parsed.data.reason, parsed.data.languages, parsed.data.additionalDetails]
    for (const field of textFields) {
      if (field) assertCleanChat(field)
    }
  } catch (err) {
    return res.status(400).json({ error: err instanceof Error ? err.message : 'Inappropriate content detected' })
  }

  const casting = await prisma.castingCall.findFirst({
    where: { id: String(req.params.id), isPublished: true },
  })
  if (!casting) return res.status(404).json({ error: 'Casting call not found' })

  const application = await prisma.castingApplication.create({
    data: {
      castingId: casting.id,
      userId: req.auth!.userId,
      name: parsed.data.name,
      reason: parsed.data.reason,
      languages: parsed.data.languages,
      selfTapeUrl: parsed.data.selfTapeUrl || null,
      additionalDetails: parsed.data.additionalDetails || null,
    },
  })

  return res.status(201).json({ application })
})
