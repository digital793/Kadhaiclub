import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { KadhaiWord } from '@/components/home/KadhaiWord'
import { PlaceholderMedia } from '@/components/ui/PlaceholderMedia'
import { useCmsHero } from '@/hooks/useCmsHero'
import { mediaUrl } from '@/lib/api'

function isVideo(mediaType?: string | null, src?: string | null) {
  if (mediaType === 'VIDEO') return true
  if (mediaType === 'IMAGE') return false
  return Boolean(src && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src))
}

export function HeroSection() {
  const [kadhaiHovered, setKadhaiHovered] = useState(false)
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const { hero } = useCmsHero('home')
  const src = mediaUrl(hero?.imageUrl)
  const video = isVideo(hero?.mediaType, src)

  useEffect(() => {
    const el = heroVideoRef.current
    if (!el || !video) return

    if (kadhaiHovered) {
      el.pause()
    } else {
      el.play().catch(() => undefined)
    }
  }, [kadhaiHovered, video, src])

  return (
    <section id="top" className="relative h-svh w-full overflow-hidden bg-kc-black">
      {src && video ? (
        <video
          key={src}
          ref={heroVideoRef}
          src={src}
          className="absolute inset-0 h-full w-full object-cover"
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
        />
      ) : src ? (
        <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <PlaceholderMedia
          label="Video"
          rounded="rounded-none"
          className="absolute inset-0 h-full w-full"
        />
      )}

      <div
        className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-500 ${
          kadhaiHovered ? 'opacity-55' : 'opacity-0'
        }`}
        aria-hidden
      />

      <div className="absolute inset-x-0 bottom-0 z-10 bg-[#1c1c1c]/70 backdrop-blur-[2px]">
        <div className="mx-auto flex items-center justify-center px-3 py-5 sm:px-6 sm:py-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="font-display flex flex-wrap items-baseline justify-center gap-x-[0.18em] text-center text-[clamp(2.75rem,11.5vw,8.5rem)] leading-none font-bold tracking-[0.01em] text-kc-white uppercase"
          >
            <KadhaiWord onHoverChange={setKadhaiHovered} />
            <span className="inline-block leading-none" aria-label="CLUB">
              CLUB
            </span>
          </motion.h1>
        </div>
      </div>
    </section>
  )
}
