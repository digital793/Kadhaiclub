import { Router } from 'express'
import { prisma } from '../config.js'

export const publicContentRouter = Router()

publicContentRouter.get('/heroes/:pageKey', async (req, res) => {
  const item = await prisma.heroBanner.findFirst({
    where: { pageKey: req.params.pageKey, isActive: true },
  })
  res.json({ item })
})

publicContentRouter.get('/seo', async (req, res) => {
  const pageKey = req.query.page ? String(req.query.page) : undefined
  const site =
    (await prisma.siteSeo.findUnique({ where: { id: 'site' } })) ??
    ({
      siteName: 'Kadhai Club',
      defaultTitle: 'Kadhai Club',
      defaultDescription: '',
      defaultKeywords: '',
      ogImageUrl: null,
      faviconUrl: null,
    } as const)

  const page = pageKey
    ? await prisma.pageSeo.findUnique({ where: { pageKey } })
    : null

  res.json({
    site,
    page,
    resolved: {
      title: page?.metaTitle || site.defaultTitle || site.siteName,
      description: page?.metaDescription || site.defaultDescription,
      keywords: page?.metaKeywords || site.defaultKeywords,
      ogImage: page?.ogImageUrl || site.ogImageUrl,
      noIndex: page?.noIndex ?? false,
      canonicalUrl: page?.canonicalUrl ?? null,
    },
  })
})

publicContentRouter.get('/content/:pageKey', async (req, res) => {
  const items = await prisma.pageContent.findMany({
    where: { pageKey: req.params.pageKey },
  })
  res.json({
    items,
    map: Object.fromEntries(items.map((i) => [i.blockKey, i])),
  })
})

publicContentRouter.get('/creators', async (_req, res) => {
  const featured = await prisma.featuredCreator.findMany({
    where: { isActive: true, user: { isBanned: false, accountType: 'USER' } },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    include: {
      user: {
        select: { id: true, name: true, role: true, avatarUrl: true },
      },
    },
  })

  const roleLabel = (role: string) =>
    role.charAt(0) + role.slice(1).toLowerCase()

  res.json({
    items: featured.map((f) => ({
      id: f.user.id,
      name: f.user.name,
      role: roleLabel(f.user.role),
      avatarUrl: f.user.avatarUrl,
    })),
  })
})

publicContentRouter.get('/instagram', async (_req, res) => {
  const items = await prisma.instagramSlide.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  })
  res.json({ items })
})

publicContentRouter.get('/all-creators', async (_req, res) => {
  const users = await prisma.user.findMany({
    where: { isBanned: false, accountType: 'USER' },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      role: true,
      location: true,
      bio: true,
      avatarUrl: true,
      portfolioUrl: true,
      resumeUrl: true,
      createdAt: true,
    },
  })
  res.json({ items: users })
})

publicContentRouter.get('/creators/:id', async (req, res) => {
  const user = await prisma.user.findFirst({
    where: { id: String(req.params.id), isBanned: false, accountType: 'USER' },
    select: {
      id: true,
      name: true,
      role: true,
      location: true,
      bio: true,
      avatarUrl: true,
      portfolioUrl: true,
      resumeUrl: true,
      createdAt: true,
    },
  })
  if (!user) return res.status(404).json({ error: 'Creator not found' })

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
    where: { id: { in: roomIds }, isActive: true },
    select: { id: true, name: true, description: true },
  })

  const submissionsCount = await prisma.submission.count({
    where: { userId: user.id },
  })

  res.json({
    creator: {
      ...user,
      chatRooms,
      submissionsCount,
    },
  })
})

