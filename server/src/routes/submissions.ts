import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../config.js'
import { requireAuth } from '../middleware/auth.js'
import { publicUploadPath, upload } from '../middleware/upload.js'
import { assertCleanChat } from '../profanity.js'

export const submissionsRouter = Router()

submissionsRouter.post(
  '/upload',
  requireAuth,
  upload.any(),
  async (req, res) => {
    const files = req.files as Express.Multer.File[]
    if (!files || files.length === 0) return res.status(400).json({ error: 'File required' })
    const file = files[0]
    const fieldDir: Record<string, string> = {
      avatar: 'avatars',
      resume: 'resumes',
      script: 'scripts',
      internshipResume: 'internship-resumes',
      file: 'media',
      image: 'media',
      media: 'media',
    }
    const subdir = fieldDir[file.fieldname] ?? 'media'
    const url = publicUploadPath(subdir, file.filename)
    return res.json({ url })
  }
)

submissionsRouter.post(
  '/',
  requireAuth,
  upload.single('script'),
  async (req, res) => {
    const type = req.body.type === 'PROJECT' ? 'PROJECT' : 'SCRIPT'

    if (type === 'SCRIPT') {
      const schema = z.object({
        title: z.string().min(1),
        genre: z.string().min(1),
        synopsis: z.string().min(1),
        scriptUrl: z.string().optional().nullable(),
        additionalDetails: z.string().optional().nullable(),
      })
      const parsed = schema.safeParse(req.body)
      if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

      // Profanity check on all SCRIPT free-text fields
      try {
        const textFields = [parsed.data.title, parsed.data.genre, parsed.data.synopsis, parsed.data.additionalDetails]
        for (const field of textFields) {
          if (field) assertCleanChat(field)
        }
      } catch (err) {
        return res.status(400).json({ error: err instanceof Error ? err.message : 'Inappropriate content detected' })
      }

      let scriptUrl = parsed.data.scriptUrl
      if (req.file) {
        scriptUrl = publicUploadPath('scripts', req.file.filename)
      }
      if (!scriptUrl) return res.status(400).json({ error: 'Script file required' })

      const item = await prisma.submission.create({
        data: {
          userId: req.auth!.userId,
          type: 'SCRIPT',
          title: parsed.data.title,
          genre: parsed.data.genre,
          synopsis: parsed.data.synopsis,
          scriptUrl,
          additionalDetails: parsed.data.additionalDetails || null,
        },
      })
      return res.status(201).json({ item })
    }

    const schema = z.object({
      title: z.string().min(1),
      genre: z.string().min(1),
      logline: z.string().min(1),
      projectRole: z.string().min(1),
      videoUrl: z.string().url(),
      additionalDetails: z.string().optional().nullable(),
    })
    const parsed = schema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

    // Profanity check on all PROJECT free-text fields
    try {
      const textFields = [parsed.data.title, parsed.data.genre, parsed.data.logline, parsed.data.projectRole, parsed.data.additionalDetails]
      for (const field of textFields) {
        if (field) assertCleanChat(field)
      }
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Inappropriate content detected' })
    }

    const item = await prisma.submission.create({
      data: {
        userId: req.auth!.userId,
        type: 'PROJECT',
        title: parsed.data.title,
        genre: parsed.data.genre,
        logline: parsed.data.logline,
        projectRole: parsed.data.projectRole,
        videoUrl: parsed.data.videoUrl,
        additionalDetails: parsed.data.additionalDetails || null,
      },
    })
    return res.status(201).json({ item })
  },
)

submissionsRouter.get('/mine', requireAuth, async (req, res) => {
  const items = await prisma.submission.findMany({
    where: { userId: req.auth!.userId },
    orderBy: { createdAt: 'desc' },
  })
  const casting = await prisma.castingApplication.findMany({
    where: { userId: req.auth!.userId },
    include: { casting: true },
    orderBy: { createdAt: 'desc' },
  })
  const internships = await prisma.internshipApplication.findMany({
    where: { userId: req.auth!.userId },
    include: { internship: true },
    orderBy: { createdAt: 'desc' },
  })
  return res.json({ submissions: items, casting, internships })
})
