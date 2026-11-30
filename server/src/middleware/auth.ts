import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env, prisma } from '../config.js'

export type AuthPayload = {
  userId: string
  accountType: 'USER' | 'ADMIN' | 'DEV_ADMIN'
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload
    }
  }
}

export function signToken(payload: AuthPayload) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions)
}

function readToken(req: Request): AuthPayload | null {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return null
  try {
    return jwt.verify(header.slice(7), env.jwtSecret) as AuthPayload
  } catch {
    return null
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const payload = readToken(req)
  if (!payload) return res.status(401).json({ error: 'Login required' })
  req.auth = payload
  return next()
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const payload = readToken(req)
  if (!payload) return res.status(401).json({ error: 'Login required' })
  if (payload.accountType !== 'ADMIN' && payload.accountType !== 'DEV_ADMIN') {
    return res.status(403).json({ error: 'Admin access required' })
  }

  const admin = await prisma.user.findUnique({ where: { id: payload.userId } })
  if (!admin || (admin.accountType !== 'ADMIN' && admin.accountType !== 'DEV_ADMIN') || admin.isBanned) {
    return res.status(403).json({ error: 'Admin access required' })
  }

  req.auth = payload
  return next()
}

export async function requireDevAdmin(req: Request, res: Response, next: NextFunction) {
  const payload = readToken(req)
  if (!payload) return res.status(401).json({ error: 'Login required' })
  if (payload.accountType !== 'DEV_ADMIN') {
    return res.status(403).json({ error: 'Dev-Admin access required' })
  }

  const devAdmin = await prisma.user.findUnique({ where: { id: payload.userId } })
  if (!devAdmin || devAdmin.accountType !== 'DEV_ADMIN' || devAdmin.isBanned) {
    return res.status(403).json({ error: 'Dev-Admin access required' })
  }

  req.auth = payload
  return next()
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const payload = readToken(req)
  if (payload) req.auth = payload
  next()
}
