import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const uploadsRoot = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.resolve(__dirname, '../../uploads')

for (const dir of ['avatars', 'resumes', 'scripts', 'internship-resumes', 'media']) {
  fs.mkdirSync(path.join(uploadsRoot, dir), { recursive: true })
}

const fieldDir: Record<string, string> = {
  avatar: 'avatars',
  resume: 'resumes',
  script: 'scripts',
  internshipResume: 'internship-resumes',
  file: 'media',
  image: 'media',
  media: 'media',
}

const disk = multer.diskStorage({
  destination: (_req, file, cb) => {
    const dir = fieldDir[file.fieldname] ?? 'resumes'
    cb(null, path.join(uploadsRoot, dir))
  },
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${Date.now()}-${safe}`)
  },
})

const BLOCKED_UPLOAD_EXT = /\.(html?|xhtml|svgz?|m?js|cjs|jsx|tsx?|php\d*|phtml|asp|aspx|jsp|sh|bash|bat|cmd|ps1|exe|dll|msi)$/i

/** Default uploads (profiles, docs, scripts, small images) — 5MB */
export const upload = multer({
  storage: disk,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (BLOCKED_UPLOAD_EXT.test(file.originalname)) {
      return cb(new Error('Unsupported or unsafe file type'))
    }
    cb(null, true)
  },
})

/** Hero / media library videos & large images — 80MB */
export const uploadMedia = multer({
  storage: disk,
  limits: { fileSize: 80 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok =
      file.mimetype.startsWith('image/') ||
      file.mimetype.startsWith('video/') ||
      /\.(jpe?g|png|gif|webp|mp4|webm|mov|m4v)$/i.test(file.originalname)
    cb(null, ok)
  },
})

export function publicUploadPath(subdir: string, filename: string) {
  return `/uploads/${subdir}/${filename}`
}

export function detectMediaType(mimeType?: string | null, filenameOrUrl?: string | null): 'IMAGE' | 'VIDEO' {
  if (mimeType?.startsWith('video/')) return 'VIDEO'
  if (mimeType?.startsWith('image/')) return 'IMAGE'
  if (filenameOrUrl && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(filenameOrUrl)) return 'VIDEO'
  return 'IMAGE'
}
