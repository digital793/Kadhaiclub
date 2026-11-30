import { prisma } from '../src/config.js'
import { scrapeInstagramPost } from '../src/instagramPreview.js'

const urls = [
  'https://www.instagram.com/reel/DY9MgW6uS__/?igsi=cmVnbjk1Yjg1dTRk',
  'https://www.instagram.com/reel/DY7KZHoyIDA/?igsi=Y2pyb3kwNW9jejBo',
  'https://www.instagram.com/reel/DY32ugZyVAh/?igsi=anFybjh3ZjF6MXZn',
  'https://www.instagram.com/reel/DY3mWQCyyFY/?igsi=Z20wbTlpYnIydWgw',
  'https://www.instagram.com/reel/DY2Vhe5SRUq/?igsi=MWdwaXoyZWRmZmlyNg==',
  'https://www.instagram.com/reel/DY2HUBVy-Kf/?igsi=ZGJmaWliNHI5NTV0',
  'https://www.instagram.com/reel/DY7QoDoSzYr/?igsi=MXN6NXEwc2VxdWd3',
  'https://www.instagram.com/reel/DY7RRRDSijY/?igsi=MWQ0eXAzN3NkNjJiaA==',
  'https://www.instagram.com/reel/DY_1nPtyisa/?igsi=MTE1dDNqaWJvbnRyNQ=='
]

async function main() {
  console.log('Seeding Instagram Reels into Database...')
  let order = await prisma.instagramSlide.count()

  for (const url of urls) {
    const cleanUrl = url.split('?')[0].replace(/\/+$/, '')
    console.log(`Processing: ${cleanUrl}`)
    const scraped = await scrapeInstagramPost(url)

    if (scraped && scraped.imageUrl) {
      const existing = await prisma.instagramSlide.findFirst({
        where: { postUrl: { startsWith: cleanUrl } }
      })

      if (existing) {
        await prisma.instagramSlide.update({
          where: { id: existing.id },
          data: {
            imageUrl: scraped.imageUrl,
            caption: scraped.caption || existing.caption,
            isActive: true
          }
        })
        console.log(`  -> Updated existing slide: ${existing.id}`)
      } else {
        const item = await prisma.instagramSlide.create({
          data: {
            imageUrl: scraped.imageUrl,
            postUrl: cleanUrl,
            caption: scraped.caption,
            sortOrder: order++,
            isActive: true
          }
        })
        console.log(`  -> Created new slide: ${item.id}`)
      }
    } else {
      console.log(`  -> Failed to scrape thumbnail for ${cleanUrl}`)
    }
  }

  const all = await prisma.instagramSlide.findMany()
  console.log(`Total slides in database: ${all.length}`)
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
