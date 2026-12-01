import express from 'express'
import cors from 'cors'
import http from 'node:http'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { env } from './config.js'
import { uploadsRoot } from './middleware/upload.js'
import { authRouter } from './routes/auth.js'
import { castingRouter } from './routes/casting.js'
import { eventsRouter } from './routes/events.js'
import { internshipsRouter } from './routes/internships.js'
import { submissionsRouter } from './routes/submissions.js'
import { chatRouter } from './routes/chat.js'
import { adminRouter } from './routes/admin.js'
import { contentAdminRouter } from './routes/contentAdmin.js'
import { publicContentRouter } from './routes/publicContent.js'
import { setupSocket } from './socket.js'
import { prisma } from './config.js'
import { startChatRetentionJob } from './chatRetention.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const server = http.createServer(app)

app.set('trust proxy', 1)

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  next()
})

const allowedOrigins = (env.clientOrigin ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

app.use((req, res, next) => {
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true)
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      try {
        if (req.headers.host && new URL(origin).host === req.headers.host) {
          return callback(null, true)
        }
      } catch {
        // invalid Origin header
      }
      return callback(null, false)
    },
    credentials: true,
  })(req, res, next)
})
app.use(express.json({ limit: '2mb' }))
app.use('/uploads', express.static(uploadsRoot))

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ ok: true, db: true })
  } catch (err) {
    const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : 'DB_ERROR'
    res.json({ ok: true, db: false, dbError: code })
  }
})

app.get('/api/settings/public', async (_req, res) => {
  const items = await prisma.siteSetting.findMany()
  res.json({ settings: Object.fromEntries(items.map((s) => [s.key, s.value])) })
})

app.use('/api/auth', authRouter)
app.use('/api/casting', castingRouter)
app.use('/api/events', eventsRouter)
app.use('/api/internships', internshipsRouter)
app.use('/api/submissions', submissionsRouter)
app.use('/api/chat', chatRouter)
app.use('/api/admin', adminRouter)
app.use('/api/admin/content', contentAdminRouter)
app.use('/api/content', publicContentRouter)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' })
})

// Serve frontend static build if present (Unified single-server for Hostinger)
const clientDist = process.env.CLIENT_DIST_DIR
  ? path.resolve(process.env.CLIENT_DIST_DIR)
  : path.resolve(__dirname, '../../dist')

if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist))
  app.use((req, res, next) => {
    if (
      req.method !== 'GET' ||
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads') ||
      req.path.startsWith('/socket.io')
    ) {
      return next()
    }
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err)
  if (res.headersSent) return next(err)
  if (req.path.startsWith('/api')) {
    return res.status(500).json({ error: 'Internal server error' })
  }
  return res.status(500).send('Internal server error')
})

setupSocket(server)
startChatRetentionJob()

server.listen(env.port, () => {
  console.log(`Kadhai API listening on http://localhost:${env.port}`)
})
