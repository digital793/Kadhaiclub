import fs from 'node:fs'
import path from 'node:path'
import { uploadsRoot, publicUploadPath } from './middleware/upload.js'

export interface ScrapedInstagramData {
  imageUrl: string
  caption: string | null
  postUrl: string
}

/**
 * Scrapes an Instagram Post/Reel URL and downloads its thumbnail locally.
 */
export async function scrapeInstagramPost(rawUrl: string): Promise<ScrapedInstagramData | null> {
  const url = rawUrl.trim()
  if (!url || !/^https?:\/\//i.test(url)) return null

  // Clean the URL (remove tracking parameters like ?igsi=...)
  const cleanUrl = url.split('?')[0].replace(/\/+$/, '')

  const uas = [
    'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.html)',
    'Twitterbot/1.0',
    'TelegramBot (like TwitterBot)',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  ]

  let remoteImageUrl: string | null = null
  let caption: string | null = null

  for (const ua of uas) {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 8000)
      const res = await fetch(cleanUrl + '/', {
        signal: controller.signal,
        redirect: 'follow',
        headers: {
          'User-Agent': ua,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        },
      })
      clearTimeout(timer)
      if (!res.ok) continue

      const html = await res.text()

      // Extract image URL
      const patterns = [
        /property=["']og:image["']\s+content=["']([^"']+)["']/i,
        /content=["']([^"']+)["']\s+property=["']og:image["']/i,
        /property=["']og:image:secure_url["']\s+content=["']([^"']+)["']/i,
        /name=["']twitter:image["']\s+content=["']([^"']+)["']/i,
        /"display_url"\s*:\s*"([^"]+)"/i,
        /"thumbnail_src"\s*:\s*"([^"]+)"/i,
      ]

      for (const re of patterns) {
        const m = html.match(re)
        if (m?.[1]) {
          remoteImageUrl = m[1].replace(/&amp;/g, '&').replace(/\\u0026/g, '&').replace(/\\\//g, '/')
          break
        }
      }

      // Extract caption / title
      const titleMatch =
        html.match(/property=["']og:title["']\s+content=["']([^"']+)["']/i) ||
        html.match(/name=["']twitter:title["']\s+content=["']([^"']+)["']/i) ||
        html.match(/<title>([^<]+)<\/title>/i)

      if (titleMatch?.[1]) {
        caption = titleMatch[1]
          .replace(/&amp;/g, '&')
          .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .trim()

        // Clean up standard Instagram title formats like 'User on Instagram: "Caption"'
        const quoteMatch = caption.match(/on Instagram:\s*["“](.+?)["”]?$/i)
        if (quoteMatch?.[1]) {
          caption = quoteMatch[1].trim()
        }
      }

      if (remoteImageUrl) break
    } catch {
      // try next UA
    }
  }

  if (!remoteImageUrl) return null

  // Now attempt to download the image to local storage
  try {
    const imgRes = await fetch(remoteImageUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    })

    if (imgRes.ok) {
      const buffer = Buffer.from(await imgRes.arrayBuffer())
      const mediaDir = path.join(uploadsRoot, 'media')
      fs.mkdirSync(mediaDir, { recursive: true })

      const filename = `instagram-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.jpg`
      const filePath = path.join(mediaDir, filename)
      fs.writeFileSync(filePath, buffer)

      const localUrl = publicUploadPath('media', filename)
      return {
        imageUrl: localUrl,
        caption: caption || 'Instagram post',
        postUrl: cleanUrl,
      }
    }
  } catch (err) {
    console.error('Failed to download Instagram thumbnail locally:', err)
  }

  // Fallback to remote CDN image if download fails
  return {
    imageUrl: remoteImageUrl,
    caption: caption || 'Instagram post',
    postUrl: cleanUrl,
  }
}

/** Legacy helper */
export async function fetchPostPreviewImage(postUrl: string): Promise<string | null> {
  const result = await scrapeInstagramPost(postUrl)
  return result?.imageUrl ?? null
}
