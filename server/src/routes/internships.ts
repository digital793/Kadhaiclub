import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../config.js'
import { requireAuth } from '../middleware/auth.js'
import { publicUploadPath, upload } from '../middleware/upload.js'
import { assertCleanChat } from '../profanity.js'

export const internshipsRouter = Router()

internshipsRouter.get('/', async (_req, res) => {
  const items = await prisma.internship.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ items })
})

internshipsRouter.get('/:id', async (req, res) => {
  const item = await prisma.internship.findFirst({
    where: { id: String(req.params.id), isPublished: true },
  })
  if (!item) return res.status(404).json({ error: 'Not found' })
  return res.json({ item })
})

internshipsRouter.post(
  '/:id/apply',
  requireAuth,
  upload.single('resume'),
  async (req, res) => {
    const schema = z.object({
      name: z.string().min(2),
      roleInterested: z.string().min(1),
      reason: z.string().optional(),
      portfolioUrl: z.string().url().optional().or(z.literal('')),
      resumeUrl: z.string().optional().nullable(),
      additionalDetails: z.string().optional().nullable(),
    })
    const parsed = schema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

    // Profanity check on all free-text fields
    try {
      const textFields = [parsed.data.name, parsed.data.roleInterested, parsed.data.reason, parsed.data.additionalDetails]
      for (const field of textFields) {
        if (field) assertCleanChat(field)
      }
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Inappropriate content detected' })
    }

    let resumeUrl = parsed.data.resumeUrl
    if (req.file) {
      resumeUrl = publicUploadPath('resumes', req.file.filename)
    }
    if (!resumeUrl) return res.status(400).json({ error: 'Resume required' })

    const internship = await prisma.internship.findFirst({
      where: { id: String(req.params.id), isPublished: true },
    })
    if (!internship) return res.status(404).json({ error: 'Internship not found' })

    const application = await prisma.internshipApplication.create({
      data: {
        internshipId: internship.id,
        userId: req.auth!.userId,
        name: parsed.data.name,
        roleInterested: parsed.data.roleInterested,
        reason: parsed.data.reason,
        portfolioUrl: parsed.data.portfolioUrl || null,
        resumeUrl,
        additionalDetails: parsed.data.additionalDetails || null,
      },
    })

    return res.status(201).json({ application })
  },
)
