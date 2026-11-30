import type { ReactNode } from 'react'
import { PlaceholderMedia } from '@/components/ui/PlaceholderMedia'
import { mediaUrl } from '@/lib/api'

type PageBannerProps = {
  title: ReactNode
  subtitle?: ReactNode
  mediaLabel?: string
  imageUrl?: string | null
  mediaType?: 'IMAGE' | 'VIDEO' | string | null
  children?: ReactNode
  /** Center content in the banner instead of anchoring to the bottom */
  align?: 'bottom' | 'center'
}

const titleClass =
  'font-body max-w-3xl text-[13px] leading-relaxed font-semibold tracking-[0.1em] text-kc-white uppercase sm:text-sm md:text-base'

const textBarClass = 'bg-[#1c1c1c]/70 backdrop-blur-[2px]'

function isVideo(mediaType?: string | null, src?: string | null) {
  if (mediaType === 'VIDEO') return true
  if (mediaType === 'IMAGE') return false
  return Boolean(src && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src))
}

export function PageBanner({
  title,
  subtitle,
  mediaLabel = 'Image',
  imageUrl,
  mediaType,
  children,
  align = 'bottom',
}: PageBannerProps) {
  const src = mediaUrl(imageUrl)
  const video = isVideo(mediaType, src)

  const content = (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-4 py-6 text-center sm:gap-5 sm:px-8 sm:py-8 md:py-10">
      <h1 className={titleClass}>{title}</h1>
      {subtitle ? <div>{subtitle}</div> : null}
      {children ? <div className="w-full">{children}</div> : null}
    </div>
  )

  return (
    <section className="relative h-svh w-full overflow-hidden bg-kc-black">
      {src && video ? (
        <video
          key={src}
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
          label={mediaLabel}
          rounded="rounded-none"
          className="absolute inset-0 h-full w-full"
        />
      )}

      {align === 'center' ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center px-4 sm:px-8">
          <div className={`w-full max-w-4xl rounded-none ${textBarClass}`}>{content}</div>
        </div>
      ) : (
        <div className={`absolute inset-x-0 bottom-0 z-10 ${textBarClass}`}>{content}</div>
      )}
    </section>
  )
}
