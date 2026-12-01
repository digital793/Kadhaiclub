import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

/** Percent-encode password in a mysql:// URL if it contains an unencoded '@'. */
function sanitizeDatabaseUrl(rawUrl: string): string {
  const match = rawUrl.match(/^(mysql:\/\/)([^:]+):(.+)@([^@/]+:\d+\/.+)$/)
  if (!match) return rawUrl
  const [, scheme, user, pass, rest] = match
  const decodedUser = decodeURIComponent(user)
  const decodedPass = decodeURIComponent(pass)
  return `${scheme}${encodeURIComponent(decodedUser)}:${encodeURIComponent(decodedPass)}@${rest}`
}

export const getDatabaseUrl = () => {
  if (process.env.DB_NAME && process.env.DB_USER) {
    const host = process.env.DB_HOST ?? 'localhost'
    const port = process.env.DB_PORT ?? '3306'
    const user = encodeURIComponent(process.env.DB_USER)
    const pass = encodeURIComponent(process.env.DB_PASSWORD ?? process.env.DB_PASS ?? '')
    const db = process.env.DB_NAME
    return `mysql://${user}:${pass}@${host}:${port}/${db}`
  }
  if (process.env.DATABASE_URL) return sanitizeDatabaseUrl(process.env.DATABASE_URL)
  return 'mysql://root:@localhost:3306/kadhai_club'
}

process.env.DATABASE_URL = getDatabaseUrl()

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
})

export const env = {
  port: Number(process.env.PORT ?? 4000),
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET ?? 'kadhai-club-dev-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  adminEmail: process.env.ADMIN_EMAIL ?? 'admin@kadhaiclub.com',
  adminPassword: process.env.ADMIN_PASSWORD ?? 'Admin@123',
}
