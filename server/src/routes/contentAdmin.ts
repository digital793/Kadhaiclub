import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../config.js'
import { requireAdmin, requireDevAdmin } from '../middleware/auth.js'
import { publicUploadPath, upload, uploadMedia, detectMediaType } from '../middleware/upload.js'
import fs from 'node:fs'
import path from 'node:path'
import { uploadsRoot } from '../middleware/upload.js'

export const contentAdminRouter = Router()
contentAdminRouter.use(requireAdmin)

/** Only pages that already have a hero/banner on the public site. */
const PAGE_KEYS = ['home', 'casting-calls', 'events', 'community', 'learn'] as const

/** Existing front copy blocks only (no invented sections). */
const CONTENT_BLOCKS = [
  { pageKey: 'learn', blockKey: 'coming_soon', label: 'Learn coming soon' },
  { pageKey: 'community', blockKey: 'hero_stats_note', label: 'Community hero note' },
] as const

function storeUploadedMedia(file: Express.Multer.File) {
  const mediaDir = path.join(uploadsRoot, 'media')
  fs.mkdirSync(mediaDir, { recursive: true })
  const dest = path.join(mediaDir, file.filename)
  if (path.resolve(file.path) !== path.resolve(dest)) {
    fs.renameSync(file.path, dest)
  }
  return publicUploadPath('media', file.filename)
}

async function saveMediaAsset(file: Express.Multer.File, alt = '') {
  const url = storeUploadedMedia(file)
  await prisma.mediaAsset.create({
    data: {
      filename: file.originalname,
      url,
      alt,
      mimeType: file.mimetype,
      size: file.size,
    },
  })
  return url
}

// Media library
contentAdminRouter.get('/media', async (_req, res) => {
  const items = await prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' } })
  res.json({ items })
})

contentAdminRouter.post('/media', uploadMedia.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'File required' })
  const url = await saveMediaAsset(req.file, String(req.body.alt ?? ''))
  const item = await prisma.mediaAsset.findFirst({ where: { url }, orderBy: { createdAt: 'desc' } })
  res.status(201).json({ item })
})

contentAdminRouter.delete('/media/:id', async (req, res) => {
  const item = await prisma.mediaAsset.findUnique({ where: { id: String(req.params.id) } })
  if (item) {
    const filePath = path.join(uploadsRoot, item.url.replace(/^\/uploads\//, ''))
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
    await prisma.mediaAsset.delete({ where: { id: item.id } })
  }
  res.json({ ok: true })
})

// Heroes
contentAdminRouter.get('/heroes', async (_req, res) => {
  const items = await prisma.heroBanner.findMany({ orderBy: { pageKey: 'asc' } })
  res.json({ items, pageKeys: PAGE_KEYS })
})

contentAdminRouter.put('/heroes/:pageKey', async (req, res) => {
  const schema = z.object({
    title: z.string().optional().nullable(),
    subtitle: z.string().optional().nullable(),
    imageUrl: z.string().optional().nullable(),
    mediaType: z.enum(['IMAGE', 'VIDEO']).optional(),
    ctaLabel: z.string().optional().nullable(),
    ctaHref: z.string().optional().nullable(),
    isActive: z.boolean().optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const data = {
    ...parsed.data,
    mediaType: parsed.data.mediaType
      ? parsed.data.mediaType
      : parsed.data.imageUrl
        ? detectMediaType(null, parsed.data.imageUrl)
        : undefined,
  }

  const item = await prisma.heroBanner.upsert({
    where: { pageKey: String(req.params.pageKey) },
    create: { pageKey: String(req.params.pageKey), ...data },
    update: data,
  })
  res.json({ item })
})

contentAdminRouter.post('/heroes/:pageKey/image', uploadMedia.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Image or video file required' })
  const imageUrl = await saveMediaAsset(req.file, `${String(req.params.pageKey)} hero`)
  const mediaType = detectMediaType(req.file.mimetype, req.file.originalname)

  const item = await prisma.heroBanner.upsert({
    where: { pageKey: String(req.params.pageKey) },
    create: { pageKey: String(req.params.pageKey), imageUrl, mediaType, isActive: true },
    update: { imageUrl, mediaType },
  })
  res.json({ item })
})

contentAdminRouter.post('/heroes/:pageKey/media', uploadMedia.single('media'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Image or video file required' })
  const imageUrl = await saveMediaAsset(req.file, `${String(req.params.pageKey)} hero`)
  const mediaType = detectMediaType(req.file.mimetype, req.file.originalname)

  const item = await prisma.heroBanner.upsert({
    where: { pageKey: String(req.params.pageKey) },
    create: { pageKey: String(req.params.pageKey), imageUrl, mediaType, isActive: true },
    update: { imageUrl, mediaType },
  })
  res.json({ item })
})

// Site SEO
contentAdminRouter.get('/seo/site', requireDevAdmin, async (_req, res) => {
  const item =
    (await prisma.siteSeo.findUnique({ where: { id: 'site' } })) ??
    (await prisma.siteSeo.create({
      data: {
        id: 'site',
        siteName: 'Kadhai Club',
        defaultTitle: 'Kadhai Club',
        defaultDescription:
          "Tamil Nadu's platform for writers, actors, and filmmakers — casting, events, internships, and community.",
      },
    }))
  res.json({ item })
})

contentAdminRouter.put('/seo/site', requireDevAdmin, async (req, res) => {
  const item = await prisma.siteSeo.upsert({
    where: { id: 'site' },
    create: { id: 'site', ...req.body },
    update: req.body,
  })
  res.json({ item })
})

contentAdminRouter.post('/seo/site/og-image', requireDevAdmin, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Image file required' })
  const ogImageUrl = await saveMediaAsset(req.file, 'site og image')
  const item = await prisma.siteSeo.upsert({
    where: { id: 'site' },
    create: { id: 'site', ogImageUrl },
    update: { ogImageUrl },
  })
  res.json({ item })
})

// Page SEO
contentAdminRouter.get('/seo/pages', requireDevAdmin, async (_req, res) => {
  const items = await prisma.pageSeo.findMany({ orderBy: { pageKey: 'asc' } })
  res.json({ items, pageKeys: PAGE_KEYS })
})

contentAdminRouter.put('/seo/pages/:pageKey', requireDevAdmin, async (req, res) => {
  const schema = z.object({
    metaTitle: z.string().optional().nullable(),
    metaDescription: z.string().optional().nullable(),
    metaKeywords: z.string().optional().nullable(),
    ogImageUrl: z.string().optional().nullable(),
    canonicalUrl: z.string().optional().nullable(),
    noIndex: z.boolean().optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const item = await prisma.pageSeo.upsert({
    where: { pageKey: String(req.params.pageKey) },
    create: { pageKey: String(req.params.pageKey), ...parsed.data },
    update: parsed.data,
  })
  res.json({ item })
})

contentAdminRouter.post('/seo/pages/:pageKey/og-image', requireDevAdmin, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Image file required' })
  const ogImageUrl = await saveMediaAsset(req.file, `${String(req.params.pageKey)} og image`)
  const item = await prisma.pageSeo.upsert({
    where: { pageKey: String(req.params.pageKey) },
    create: { pageKey: String(req.params.pageKey), ogImageUrl },
    update: { ogImageUrl },
  })
  res.json({ item })
})

// Page content blocks
contentAdminRouter.get('/content', async (req, res) => {
  const pageKey = req.query.pageKey ? String(req.query.pageKey) : undefined
  const items = await prisma.pageContent.findMany({
    where: pageKey ? { pageKey } : undefined,
    orderBy: [{ pageKey: 'asc' }, { blockKey: 'asc' }],
  })
  res.json({ items, pageKeys: PAGE_KEYS, blocks: CONTENT_BLOCKS })
})

contentAdminRouter.put('/content/:pageKey/:blockKey', async (req, res) => {
  const schema = z.object({
    title: z.string().optional().nullable(),
    body: z.string().optional().nullable(),
    imageUrl: z.string().optional().nullable(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const item = await prisma.pageContent.upsert({
    where: {
      pageKey_blockKey: {
        pageKey: String(req.params.pageKey),
        blockKey: String(req.params.blockKey),
      },
    },
    create: {
      pageKey: String(req.params.pageKey),
      blockKey: String(req.params.blockKey),
      ...parsed.data,
    },
    update: parsed.data,
  })
  res.json({ item })
})

// Featured creators = curated members shown on Home + Community
const creatorUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  location: true,
  avatarUrl: true,
  bio: true,
  isBanned: true,
  createdAt: true,
  _count: { select: { submissions: true } },
} as const

function mapCreatorCard(item: {
  id: string
  sortOrder: number
  isActive: boolean
  user: {
    id: string
    name: string
    role: string
    avatarUrl: string | null
    email?: string
    location?: string
    bio?: string
    _count?: { submissions: number }
  }
}) {
  return {
    id: item.id,
    userId: item.user.id,
    sortOrder: item.sortOrder,
    isActive: item.isActive,
    name: item.user.name,
    role: item.user.role,
    avatarUrl: item.user.avatarUrl,
    email: item.user.email,
    location: item.user.location,
    bio: item.user.bio,
    submissions: item.user._count?.submissions ?? 0,
  }
}

contentAdminRouter.get('/creators', async (_req, res) => {
  const items = await prisma.featuredCreator.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    include: { user: { select: creatorUserSelect } },
  })
  res.json({ items: items.map(mapCreatorCard) })
})

/** Members available to feature (registered users = creators). */
contentAdminRouter.get('/creators/candidates', async (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const featured = await prisma.featuredCreator.findMany({ select: { userId: true } })
  const featuredIds = new Set(featured.map((f) => f.userId))

  const users = await prisma.user.findMany({
    where: {
      accountType: 'USER',
      isBanned: false,
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { email: { contains: q } },
              { location: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: creatorUserSelect,
  })

  res.json({
    items: users.map((u) => ({
      ...u,
      submissions: u._count.submissions,
      isFeatured: featuredIds.has(u.id),
    })),
  })
})

contentAdminRouter.post('/creators', async (req, res) => {
  const userId = String(req.body.userId ?? '').trim()
  if (!userId) return res.status(400).json({ error: 'userId required' })

  const user = await prisma.user.findFirst({
    where: { id: userId, accountType: 'USER', isBanned: false },
  })
  if (!user) return res.status(404).json({ error: 'Member not found' })

  const existing = await prisma.featuredCreator.findUnique({ where: { userId } })
  if (existing) {
    const item = await prisma.featuredCreator.update({
      where: { id: existing.id },
      data: { isActive: true },
      include: { user: { select: creatorUserSelect } },
    })
    return res.json({ item: mapCreatorCard(item) })
  }

  const count = await prisma.featuredCreator.count()
  const item = await prisma.featuredCreator.create({
    data: {
      userId,
      sortOrder: Number(req.body.sortOrder) || count,
      isActive: true,
    },
    include: { user: { select: creatorUserSelect } },
  })
  res.status(201).json({ item: mapCreatorCard(item) })
})

contentAdminRouter.put('/creators/:id', async (req, res) => {
  const schema = z.object({
    sortOrder: z.number().int().optional(),
    isActive: z.boolean().optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const item = await prisma.featuredCreator.update({
    where: { id: String(req.params.id) },
    data: parsed.data,
    include: { user: { select: creatorUserSelect } },
  })
  res.json({ item: mapCreatorCard(item) })
})

contentAdminRouter.delete('/creators/:id', async (req, res) => {
  await prisma.featuredCreator.delete({ where: { id: String(req.params.id) } })
  res.json({ ok: true })
})

// Instagram / community scroller slides
contentAdminRouter.get('/instagram', async (_req, res) => {
  const items = await prisma.instagramSlide.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  })
  res.json({ items })
})

// Add single slide (either with file upload or automatically from postUrl)
contentAdminRouter.post('/instagram', upload.single('file'), async (req, res) => {
  const postUrl = String(req.body.postUrl ?? '').trim() || null
  let caption = String(req.body.caption ?? '').trim() || null
  let imageUrl: string | null = null
  let previewUrl: string | null = null

  if (req.file) {
    imageUrl = await saveMediaAsset(req.file, 'instagram slide')
    if (postUrl) {
      const { fetchPostPreviewImage } = await import('../instagramPreview.js')
      previewUrl = await fetchPostPreviewImage(postUrl)
    }
  } else if (postUrl) {
    const { scrapeInstagramPost } = await import('../instagramPreview.js')
    const scraped = await scrapeInstagramPost(postUrl)
    if (!scraped) {
      return res.status(400).json({
        error: 'Could not automatically fetch Instagram thumbnail. Please upload an image manually or verify the post link.',
      })
    }
    imageUrl = scraped.imageUrl
    if (!caption && scraped.caption) caption = scraped.caption
  } else {
    return res.status(400).json({ error: 'Please provide either an image file or an Instagram post/reel link.' })
  }

  const count = await prisma.instagramSlide.count()
  const item = await prisma.instagramSlide.create({
    data: {
      imageUrl,
      previewUrl,
      postUrl,
      caption,
      sortOrder: Number(req.body.sortOrder) || count,
      isActive: req.body.isActive !== 'false',
    },
  })
  res.status(201).json({ item })
})

// Bulk import Instagram links
contentAdminRouter.post('/instagram/bulk', async (req, res) => {
  const { urls, text } = req.body as { urls?: string[]; text?: string }

  // Extract all URLs from array or multi-line text
  let rawList: string[] = Array.isArray(urls) ? urls : []
  if (text && typeof text === 'string') {
    const matched = text.match(/https?:\/\/[^\s"'<>]+/gi)
    if (matched) rawList = [...rawList, ...matched]
  }

  // Filter and normalize Instagram links
  const validUrls = Array.from(
    new Set(
      rawList
        .map((u) => u.trim())
        .filter((u) => /https?:\/\/(www\.)?instagram\.com\/(p|reel|tv|stories)\/[A-Za-z0-9_-]+/i.test(u)),
    ),
  )

  if (validUrls.length === 0) {
    return res.status(400).json({ error: 'No valid Instagram post or reel links found.' })
  }

  const { scrapeInstagramPost } = await import('../instagramPreview.js')
  const results: any[] = []
  const failed: string[] = []
  let count = await prisma.instagramSlide.count()

  for (const url of validUrls) {
    try {
      const scraped = await scrapeInstagramPost(url)
      if (scraped && scraped.imageUrl) {
        // Check if slide with same postUrl already exists
        const cleanPostUrl = scraped.postUrl || url.split('?')[0].replace(/\/+$/, '')
        const existing = await prisma.instagramSlide.findFirst({
          where: { postUrl: { startsWith: cleanPostUrl } },
        })

        if (existing) {
          const updated = await prisma.instagramSlide.update({
            where: { id: existing.id },
            data: {
              imageUrl: scraped.imageUrl,
              caption: existing.caption || scraped.caption,
              isActive: true,
            },
          })
          results.push(updated)
        } else {
          const created = await prisma.instagramSlide.create({
            data: {
              imageUrl: scraped.imageUrl,
              postUrl: cleanPostUrl,
              caption: scraped.caption,
              sortOrder: count++,
              isActive: true,
            },
          })
          results.push(created)
        }
      } else {
        failed.push(url)
      }
    } catch {
      failed.push(url)
    }
  }

  res.json({
    success: true,
    addedCount: results.length,
    failedCount: failed.length,
    failed,
    items: results,
  })
})

contentAdminRouter.put('/instagram/:id', async (req, res) => {
  const schema = z.object({
    postUrl: z.string().nullable().optional(),
    caption: z.string().nullable().optional(),
    sortOrder: z.number().int().optional(),
    isActive: z.boolean().optional(),
    refreshPreview: z.boolean().optional(),
  })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const existing = await prisma.instagramSlide.findUnique({ where: { id: String(req.params.id) } })
  if (!existing) return res.status(404).json({ error: 'Not found' })

  let imageUrl = existing.imageUrl
  let previewUrl = existing.previewUrl
  const nextPostUrl =
    parsed.data.postUrl !== undefined ? parsed.data.postUrl || null : existing.postUrl

  if (parsed.data.refreshPreview || (parsed.data.postUrl !== undefined && nextPostUrl)) {
    if (nextPostUrl) {
      const { scrapeInstagramPost } = await import('../instagramPreview.js')
      const scraped = await scrapeInstagramPost(nextPostUrl)
      if (scraped?.imageUrl) {
        imageUrl = scraped.imageUrl
        previewUrl = scraped.imageUrl
      }
    }
  }

  const item = await prisma.instagramSlide.update({
    where: { id: String(req.params.id) },
    data: {
      imageUrl,
      postUrl: nextPostUrl,
      caption: parsed.data.caption !== undefined ? parsed.data.caption : undefined,
      sortOrder: parsed.data.sortOrder,
      isActive: parsed.data.isActive,
      previewUrl,
    },
  })
  res.json({ item })
})

contentAdminRouter.post('/instagram/:id/image', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Image file required' })
  const imageUrl = await saveMediaAsset(req.file, 'instagram slide')
  const item = await prisma.instagramSlide.update({
    where: { id: String(req.params.id) },
    data: { imageUrl },
  })
  res.json({ item })
})

contentAdminRouter.delete('/instagram/:id', async (req, res) => {
  const item = await prisma.instagramSlide.findUnique({ where: { id: String(req.params.id) } })
  if (item?.imageUrl && item.imageUrl.startsWith('/uploads/')) {
    const filePath = path.join(uploadsRoot, item.imageUrl.replace(/^\/uploads\//, ''))
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath)
      } catch {
        // ignore
      }
    }
  }
  await prisma.instagramSlide.delete({ where: { id: String(req.params.id) } })
  res.json({ ok: true })
})
