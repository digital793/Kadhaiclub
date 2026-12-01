import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../config.js'
import { requireAuth, signToken } from '../middleware/auth.js'
import { publicUploadPath, upload } from '../middleware/upload.js'

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().min(8),
  role: z.enum([
    'WRITER',
    'ACTOR',
    'DIRECTOR',
    'PRODUCER',
    'CINEMATOGRAPHER',
    'EDITOR',
    'OTHER',
  ]),
  location: z.string().min(2),
  bio: z.string().min(10),
  portfolioUrl: z.string().url().optional().or(z.literal('')),
})

export const authRouter = Router()

authRouter.post(
  '/register',
  upload.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'resume', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body)
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() })
      }

      const data = parsed.data
      const existing = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } })
      if (existing) return res.status(409).json({ error: 'Email already registered' })

      const files = req.files as Record<string, Express.Multer.File[]> | undefined
      const avatar = files?.avatar?.[0]
      const resume = files?.resume?.[0]

      const passwordHash = await bcrypt.hash(data.password, 10)
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email.toLowerCase(),
          passwordHash,
          phone: data.phone,
          role: data.role,
          location: data.location,
          bio: data.bio,
          portfolioUrl: data.portfolioUrl || null,
          avatarUrl: avatar ? publicUploadPath('avatars', avatar.filename) : null,
          resumeUrl: resume ? publicUploadPath('resumes', resume.filename) : null,
          accountType: 'USER',
        },
      })

      const token = signToken({ userId: user.id, accountType: 'USER' })
      return res.status(201).json({ token, user: sanitizeUser(user) })
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: 'Registration failed' })
    }
  },
)

authRouter.post('/login', async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid credentials payload' })

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  })
  if (!user || user.accountType !== 'USER') {
    return res.status(401).json({ error: 'Invalid email or password' })
  }
  if (user.isBanned) return res.status(403).json({ error: 'Account banned' })

  const ok = await bcrypt.compare(parsed.data.password, user.passwordHash)
  if (!ok) return res.status(401).json({ error: 'Invalid email or password' })

  const token = signToken({ userId: user.id, accountType: 'USER' })
  return res.json({ token, user: sanitizeUser(user) })
})

authRouter.post('/admin/login', async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid credentials payload' })

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  })
  if (!user || (user.accountType !== 'ADMIN' && user.accountType !== 'DEV_ADMIN')) {
    return res.status(401).json({ error: 'Invalid admin credentials' })
  }
  if (user.isBanned) return res.status(403).json({ error: 'Account banned' })

  const ok = await bcrypt.compare(parsed.data.password, user.passwordHash)
  if (!ok) return res.status(401).json({ error: 'Invalid admin credentials' })

  const token = signToken({ userId: user.id, accountType: user.accountType })
  return res.json({ token, user: sanitizeUser(user) })
})

authRouter.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.auth!.userId } })
  if (!user) return res.status(404).json({ error: 'User not found' })
  return res.json({ user: sanitizeUser(user) })
})

authRouter.patch(
  '/me',
  requireAuth,
  upload.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'resume', maxCount: 1 },
  ]),
  async (req, res) => {
    const schema = z.object({
      name: z.string().min(2).optional(),
      phone: z.string().min(8).optional(),
      role: z
        .enum([
          'WRITER',
          'ACTOR',
          'DIRECTOR',
          'PRODUCER',
          'CINEMATOGRAPHER',
          'EDITOR',
          'OTHER',
        ])
        .optional(),
      location: z.string().min(2).optional(),
      bio: z.string().min(10).optional(),
      portfolioUrl: z.string().url().optional().or(z.literal('')),
    })
    const parsed = schema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

    const files = req.files as Record<string, Express.Multer.File[]> | undefined
    const avatar = files?.avatar?.[0]
    const resume = files?.resume?.[0]

    const user = await prisma.user.update({
      where: { id: req.auth!.userId },
      data: {
        ...parsed.data,
        portfolioUrl:
          parsed.data.portfolioUrl === ''
            ? null
            : parsed.data.portfolioUrl ?? undefined,
        avatarUrl: avatar ? publicUploadPath('avatars', avatar.filename) : undefined,
        resumeUrl: resume ? publicUploadPath('resumes', resume.filename) : undefined,
      },
    })

    return res.json({ user: sanitizeUser(user) })
  },
)

function sanitizeUser(user: {
  id: string
  email: string
  name: string
  phone: string
  role: string
  location: string
  bio: string
  portfolioUrl: string | null
  resumeUrl: string | null
  avatarUrl: string | null
  accountType: string
  createdAt: Date
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    location: user.location,
    bio: user.bio,
    portfolioUrl: user.portfolioUrl,
    resumeUrl: user.resumeUrl,
    avatarUrl: user.avatarUrl,
    accountType: user.accountType,
    createdAt: user.createdAt,
  }
}
