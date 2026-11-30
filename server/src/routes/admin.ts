import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '../config.js'
import { requireAdmin, requireDevAdmin } from '../middleware/auth.js'
import { eventBodySchema } from './events.js'

export const adminRouter = Router()
adminRouter.use(requireAdmin)

adminRouter.get('/stats', async (_req, res) => {
  const [users, casting, events, internships, submissions, castingApps, internshipApps, rooms] =
    await Promise.all([
      prisma.user.count({ where: { accountType: 'USER' } }),
      prisma.castingCall.count(),
      prisma.event.count(),
      prisma.internship.count(),
      prisma.submission.count(),
      prisma.castingApplication.count(),
      prisma.internshipApplication.count(),
      prisma.chatRoom.count(),
    ])
  res.json({
    users,
    casting,
    events,
    internships,
    submissions,
    castingApps,
    internshipApps,
    rooms,
  })
})

// Users
adminRouter.get('/users', async (_req, res) => {
  const items = await prisma.user.findMany({
    where: { accountType: 'USER' },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      location: true,
      bio: true,
      portfolioUrl: true,
      resumeUrl: true,
      avatarUrl: true,
      isBanned: true,
      createdAt: true,
      featuredCreator: { select: { id: true, isActive: true } },
      _count: {
        select: {
          submissions: true,
          castingApplications: true,
          internshipApplications: true,
        },
      },
    },
  })
  res.json({
    items: items.map((u) => ({
      ...u,
      submissions: u._count.submissions,
      castingApplications: u._count.castingApplications,
      internshipApplications: u._count.internshipApplications,
      isFeatured: Boolean(u.featuredCreator?.isActive),
      featuredId: u.featuredCreator?.id ?? null,
    })),
  })
})

adminRouter.get('/users/:id', async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: String(String(req.params.id)) },
    include: {
      featuredCreator: { select: { id: true, isActive: true } },
      submissions: {
        orderBy: { createdAt: 'desc' },
      },
      castingApplications: {
        orderBy: { createdAt: 'desc' },
        include: { casting: true },
      },
      internshipApplications: {
        orderBy: { createdAt: 'desc' },
        include: { internship: true },
      },
    },
  })
  if (!user) return res.status(404).json({ error: 'User not found' })

  // Find chat rooms where this user has chatted or joined
  const [messagesInRooms, readsInRooms] = await Promise.all([
    prisma.chatMessage.findMany({
      where: { userId: user.id },
      select: { roomId: true },
      distinct: ['roomId'],
    }),
    prisma.chatRoomRead.findMany({
      where: { userId: user.id },
      select: { roomId: true },
    }),
  ])

  const roomIds = Array.from(
    new Set([
      ...messagesInRooms.map((m) => m.roomId),
      ...readsInRooms.map((r) => r.roomId),
    ]),
  )

  const chatRooms = await prisma.chatRoom.findMany({
    where: { id: { in: roomIds } },
    select: { id: true, name: true, description: true, isActive: true },
  })

  // Count reports
  const reportsReceivedCount = await prisma.chatReport.count({
    where: { reportedUserId: user.id },
  })

  const { passwordHash, ...safeUser } = user
  res.json({
    user: {
      ...safeUser,
      isFeatured: Boolean(user.featuredCreator?.isActive),
      featuredId: user.featuredCreator?.id ?? null,
      chatRooms,
      reportsReceivedCount,
    },
  })
})

adminRouter.patch('/users/:id/ban', async (req, res) => {
  const item = await prisma.user.update({
    where: { id: String(String(req.params.id)) },
    data: { isBanned: Boolean(req.body.isBanned) },
  })
  res.json({ item: { id: item.id, isBanned: item.isBanned } })
})

// Admin Management
adminRouter.get('/admins', requireDevAdmin, async (_req, res) => {
  const items = await prisma.user.findMany({
    where: { accountType: { in: ['ADMIN', 'DEV_ADMIN'] } },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      location: true,
      accountType: true,
      createdAt: true,
    },
  })
  res.json({ items })
})

adminRouter.post('/admins', requireDevAdmin, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    phone: z.string().optional().default('+91 0000000000'),
    location: z.string().optional().default('Chennai'),
    accountType: z.enum(['ADMIN', 'DEV_ADMIN']).optional().default('ADMIN'),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const data = parsed.data
  const existing = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } })
  if (existing) return res.status(409).json({ error: 'Email already registered' })

  const passwordHash = await bcrypt.hash(data.password, 10)
  const item = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash,
      phone: data.phone,
      role: 'OTHER',
      location: data.location,
      bio: 'Platform administrator',
      accountType: data.accountType,
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      location: true,
      accountType: true,
      createdAt: true,
    },
  })
  return res.status(201).json({ item })
})

adminRouter.patch('/admins/:id', requireDevAdmin, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    phone: z.string().optional(),
    location: z.string().optional(),
    accountType: z.enum(['ADMIN', 'DEV_ADMIN']).optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const data = parsed.data
  const updateData: any = {
    name: data.name,
    email: data.email?.toLowerCase(),
    phone: data.phone,
    location: data.location,
    accountType: data.accountType,
  }

  if (data.email) {
    const existing = await prisma.user.findFirst({
      where: {
        email: data.email.toLowerCase(),
        id: { not: String(req.params.id) },
      },
    })
    if (existing) return res.status(409).json({ error: 'Email already in use' })
  }

  if (data.password) {
    updateData.passwordHash = await bcrypt.hash(data.password, 10)
  }

  // Clean undefined keys
  Object.keys(updateData).forEach((key) => updateData[key] === undefined && delete updateData[key])

  const item = await prisma.user.update({
    where: { id: String(req.params.id), accountType: { in: ['ADMIN', 'DEV_ADMIN'] } },
    data: updateData,
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      location: true,
      accountType: true,
      createdAt: true,
    },
  })
  return res.json({ item })
})

adminRouter.delete('/admins/:id', requireDevAdmin, async (req, res) => {
  if (String(req.params.id) === req.auth!.userId) {
    return res.status(400).json({ error: 'Cannot delete yourself' })
  }

  await prisma.user.delete({
    where: { id: String(req.params.id), accountType: { in: ['ADMIN', 'DEV_ADMIN'] } },
  })
  return res.json({ success: true })
})

// Casting
adminRouter.get('/casting', async (_req, res) => {
  const items = await prisma.castingCall.findMany({ orderBy: { createdAt: 'desc' } })
  res.json({ items })
})

adminRouter.get('/casting/:id', async (req, res) => {
  const item = await prisma.castingCall.findUnique({ where: { id: String(req.params.id) } })
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json({ item })
})

adminRouter.post('/casting', async (req, res) => {
  const schema = z.object({
    role: z.string().min(1),
    project: z.string().min(1),
    demographics: z.string().min(1),
    location: z.string().min(1),
    date: z.string().min(1),
    closes: z.string().min(1),
    aboutRole: z.string().min(1),
    aboutProject: z.string().min(1),
    shootDates: z.string().min(1),
    isPublished: z.boolean().optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const item = await prisma.castingCall.create({ data: parsed.data })
  return res.status(201).json({ item })
})

adminRouter.patch('/casting/:id', async (req, res) => {
  const item = await prisma.castingCall.update({ where: { id: String(req.params.id) }, data: req.body })
  res.json({ item })
})

adminRouter.delete('/casting/:id', async (req, res) => {
  await prisma.castingCall.delete({ where: { id: String(req.params.id) } })
  res.json({ ok: true })
})

adminRouter.get('/casting-applications', async (_req, res) => {
  const items = await prisma.castingApplication.findMany({
    include: { casting: true, user: { select: { id: true, email: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ items })
})

adminRouter.get('/casting-applications/:id', async (req, res) => {
  const item = await prisma.castingApplication.findUnique({
    where: { id: String(req.params.id) },
    include: { casting: true, user: true },
  })
  if (!item) return res.status(404).json({ error: 'Application not found' })
  res.json({ item })
})

adminRouter.patch('/casting-applications/:id', async (req, res) => {
  const schema = z.object({
    status: z.enum(['SUBMITTED', 'SHORTLISTED', 'REJECTED', 'SELECTED']),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid status' })
  const item = await prisma.castingApplication.update({
    where: { id: String(req.params.id) },
    data: { status: parsed.data.status },
  })
  res.json({ item })
})

// Events
adminRouter.get('/events', async (_req, res) => {
  const items = await prisma.event.findMany({ orderBy: { createdAt: 'desc' } })
  res.json({
    items: items.map((e) => ({
      ...e,
      tags: (() => {
        try {
          return JSON.parse(e.tags)
        } catch {
          return []
        }
      })(),
    })),
  })
})

adminRouter.get('/events/:id', async (req, res) => {
  const item = await prisma.event.findUnique({ where: { id: String(req.params.id) } })
  if (!item) return res.status(404).json({ error: 'Not found' })
  let tags: string[] = []
  try {
    tags = JSON.parse(item.tags)
  } catch {
    tags = []
  }
  res.json({ item: { ...item, tags } })
})

adminRouter.post('/events', async (req, res) => {
  const parsed = eventBodySchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const tags = Array.isArray(parsed.data.tags)
    ? JSON.stringify(parsed.data.tags)
    : JSON.stringify(
        parsed.data.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      )
  const item = await prisma.event.create({
    data: { ...parsed.data, tags },
  })
  res.status(201).json({ item })
})

adminRouter.patch('/events/:id', async (req, res) => {
  const data = { ...req.body }
  if (data.tags) {
    data.tags = Array.isArray(data.tags) ? JSON.stringify(data.tags) : data.tags
  }
  const item = await prisma.event.update({ where: { id: String(req.params.id) }, data })
  res.json({ item })
})

adminRouter.delete('/events/:id', async (req, res) => {
  await prisma.event.delete({ where: { id: String(req.params.id) } })
  res.json({ ok: true })
})

// Internships
adminRouter.get('/internships', async (_req, res) => {
  const items = await prisma.internship.findMany({ orderBy: { createdAt: 'desc' } })
  res.json({ items })
})

adminRouter.get('/internships/:id', async (req, res) => {
  const item = await prisma.internship.findUnique({ where: { id: String(req.params.id) } })
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json({ item })
})

adminRouter.post('/internships', async (req, res) => {
  const schema = z.object({
    title: z.string().min(1),
    location: z.string().min(1),
    closes: z.string().min(1),
    category: z.enum(['WRITING', 'PRODUCTION', 'MARKETING', 'OTHER']),
    compensation: z.string().min(1),
    employmentType: z.string().min(1),
    mapUrl: z.string().optional().nullable(),
    whatYouWillDo: z.string().min(1),
    whatYouBring: z.string().min(1),
    whoYouWorkWith: z.string().min(1),
    duration: z.string().min(1),
    isPublished: z.boolean().optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const item = await prisma.internship.create({ data: parsed.data })
  res.status(201).json({ item })
})

adminRouter.patch('/internships/:id', async (req, res) => {
  const item = await prisma.internship.update({ where: { id: String(req.params.id) }, data: req.body })
  res.json({ item })
})

adminRouter.delete('/internships/:id', async (req, res) => {
  await prisma.internship.delete({ where: { id: String(req.params.id) } })
  res.json({ ok: true })
})

adminRouter.get('/internship-applications', async (_req, res) => {
  const items = await prisma.internshipApplication.findMany({
    include: { internship: true, user: { select: { id: true, email: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ items })
})

adminRouter.get('/internship-applications/:id', async (req, res) => {
  const item = await prisma.internshipApplication.findUnique({
    where: { id: String(req.params.id) },
    include: { internship: true, user: true },
  })
  if (!item) return res.status(404).json({ error: 'Application not found' })
  res.json({ item })
})

adminRouter.patch('/internship-applications/:id', async (req, res) => {
  const schema = z.object({
    status: z.enum(['SUBMITTED', 'SHORTLISTED', 'REJECTED', 'SELECTED']),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid status' })
  const item = await prisma.internshipApplication.update({
    where: { id: String(req.params.id) },
    data: { status: parsed.data.status },
  })
  res.json({ item })
})

// Submissions
adminRouter.get('/submissions', async (_req, res) => {
  const items = await prisma.submission.findMany({
    include: { user: { select: { id: true, email: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ items })
})

adminRouter.get('/submissions/:id', async (req, res) => {
  const item = await prisma.submission.findUnique({
    where: { id: String(req.params.id) },
    include: { user: true },
  })
  if (!item) return res.status(404).json({ error: 'Submission not found' })
  res.json({ item })
})

adminRouter.patch('/submissions/:id', async (req, res) => {
  const schema = z.object({
    status: z.enum(['SUBMITTED', 'REVIEWING', 'SELECTED', 'REJECTED']),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid status' })
  const item = await prisma.submission.update({
    where: { id: String(req.params.id) },
    data: { status: parsed.data.status },
  })
  res.json({ item })
})

// Chat rooms
adminRouter.get('/chat-rooms', async (_req, res) => {
  const items = await prisma.chatRoom.findMany({ orderBy: { sortOrder: 'asc' } })
  res.json({ items })
})

adminRouter.get('/chat-rooms/:id', async (req, res) => {
  const item = await prisma.chatRoom.findUnique({ where: { id: String(req.params.id) } })
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json({ item })
})

adminRouter.post('/chat-rooms', async (req, res) => {
  const schema = z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    sortOrder: z.number().int().optional(),
    isActive: z.boolean().optional(),
    retentionDays: z.number().int().min(1).max(90).optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const item = await prisma.chatRoom.create({
    data: {
      ...parsed.data,
      retentionDays: parsed.data.retentionDays ?? 30,
    },
  })
  res.status(201).json({ item })
})

adminRouter.patch('/chat-rooms/:id', async (req, res) => {
  const schema = z.object({
    name: z.string().min(1).optional(),
    description: z.string().optional().nullable(),
    sortOrder: z.number().int().optional(),
    isActive: z.boolean().optional(),
    retentionDays: z.number().int().min(1).max(90).optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  const item = await prisma.chatRoom.update({ where: { id: String(req.params.id) }, data: parsed.data })
  res.json({ item })
})

adminRouter.delete('/chat-rooms/:id', async (req, res) => {
  await prisma.chatRoom.delete({ where: { id: String(req.params.id) } })
  res.json({ ok: true })
})

adminRouter.delete('/chat-rooms/:id/messages', async (req, res) => {
  const deleted = await prisma.chatMessage.deleteMany({ where: { roomId: String(req.params.id) } })
  res.json({ ok: true, count: deleted.count })
})

adminRouter.get('/chat-messages', async (req, res) => {
  const roomId = String(req.query.roomId ?? '')
  const items = await prisma.chatMessage.findMany({
    where: roomId ? { roomId } : undefined,
    include: { user: { select: { id: true, name: true, email: true } }, room: true },
    orderBy: { createdAt: 'asc' },
    take: 500,
  })
  res.json({ items })
})

adminRouter.patch('/chat-messages/:id', async (req, res) => {
  const schema = z.object({
    body: z.string().min(1).max(5000),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
  try {
    const { assertCleanChat } = await import('../profanity.js')
    assertCleanChat(parsed.data.body)
  } catch (err) {
    return res.status(400).json({ error: err instanceof Error ? err.message : 'Blocked' })
  }
  const item = await prisma.chatMessage.update({
    where: { id: String(req.params.id) },
    data: { body: parsed.data.body, editedAt: new Date() },
    include: { user: { select: { id: true, name: true, email: true } } },
  })
  res.json({ item })
})

adminRouter.delete('/chat-messages/:id', async (req, res) => {
  await prisma.chatMessage.delete({ where: { id: String(req.params.id) } })
  res.json({ ok: true })
})

adminRouter.get('/chat-reports', async (req, res) => {
  const status = String(req.query.status ?? '')
  const items = await prisma.chatReport.findMany({
    where: status ? { status: status as 'OPEN' | 'REVIEWING' | 'RESOLVED' | 'DISMISSED' } : undefined,
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: {
      room: { select: { id: true, name: true } },
      reporter: { select: { id: true, name: true, email: true } },
      reportedUser: { select: { id: true, name: true, email: true, isBanned: true } },
      message: { select: { id: true, body: true, createdAt: true } },
    },
  })
  res.json({ items })
})

adminRouter.patch('/chat-reports/:id', async (req, res) => {
  const schema = z.object({
    status: z.enum(['OPEN', 'REVIEWING', 'RESOLVED', 'DISMISSED']).optional(),
    adminNote: z.string().max(2000).optional().nullable(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const item = await prisma.chatReport.update({
    where: { id: String(req.params.id) },
    data: {
      status: parsed.data.status,
      adminNote: parsed.data.adminNote === undefined ? undefined : parsed.data.adminNote,
    },
    include: {
      room: { select: { id: true, name: true } },
      reporter: { select: { id: true, name: true, email: true } },
      reportedUser: { select: { id: true, name: true, email: true, isBanned: true } },
      message: { select: { id: true, body: true, createdAt: true } },
    },
  })
  res.json({ item })
})

adminRouter.delete('/chat-reports/:id', async (req, res) => {
  await prisma.chatReport.delete({ where: { id: String(req.params.id) } })
  res.json({ ok: true })
})

// Site settings (guidelines, community stats, weekly prompt)
adminRouter.get('/settings', async (_req, res) => {
  const items = await prisma.siteSetting.findMany()
  const map = Object.fromEntries(items.map((s) => [s.key, s.value]))
  res.json({ settings: map })
})

adminRouter.put('/settings/:key', async (req, res) => {
  const value = String(req.body.value ?? '')
  const item = await prisma.siteSetting.upsert({
    where: { key: String(req.params.key) },
    create: { key: String(req.params.key), value },
    update: { value },
  })
  res.json({ item })
})
