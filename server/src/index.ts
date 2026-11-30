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

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like same-origin or server-to-server) or configured origin
      if (!origin || origin === env.clientOrigin || env.clientOrigin === '*') {
        return callback(null, true)
      }
      return callback(null, true)
    },
    credentials: true,
  }),
)
app.use(express.json({ limit: '2mb' }))
app.use('/uploads', express.static(uploadsRoot))

app.get('/api/health', (_req, res) => res.json({ ok: true }))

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

// Serve frontend static build if present (Unified single-server for Hostinger)
const clientDist = process.env.CLIENT_DIST_DIR
  ? path.resolve(process.env.CLIENT_DIST_DIR)
  : path.resolve(__dirname, '../../dist')

if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist))
  app.get('*', (req, res, next) => {
    if (
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads') ||
      req.path.startsWith('/socket.io')
    ) {
      return next()
    }
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

setupSocket(server)
startChatRetentionJob()

server.listen(env.port, () => {
  console.log(`Kadhai API listening on http://localhost:${env.port}`)
})
