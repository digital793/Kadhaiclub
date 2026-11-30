import { mediaUrl } from '@/lib/api'
import { Bookmark, Heart, MessageCircle, Repeat2, Send } from 'lucide-react'
import { PlaceholderMedia } from '@/components/ui/PlaceholderMedia'

export type InstaSlide = {
  id: string
  imageUrl: string
  previewUrl?: string | null
  postUrl?: string | null
  caption?: string | null
}

type CommunityPostCardProps = {
  className?: string
  slide?: InstaSlide | null
}

export function CommunityPostCard({ className = '', slide }: CommunityPostCardProps) {
  const image = mediaUrl(slide?.imageUrl || slide?.previewUrl) ?? null
  const href = slide?.postUrl?.trim() || undefined

  const media = (
    <div className="group relative aspect-[9/14] w-full overflow-hidden bg-kc-card">
      {image ? (
        <img
          src={image}
          alt={slide?.caption || 'Kadhai Club on Instagram'}
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
        />
      ) : (
        <PlaceholderMedia className="aspect-[9/14] w-full rounded-none" />
      )}

      {/* Hover overlay with Instagram theme */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex flex-col justify-between p-3.5">
        <div className="flex justify-end">
          <span className="flex size-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm shadow">
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
          </span>
        </div>
        <div>
          {slide?.caption ? (
            <p className="line-clamp-2 text-xs font-medium text-white/90 mb-1">
              {slide.caption}
            </p>
          ) : null}
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-kc-red uppercase tracking-wider">
            Watch Reel ↗
          </span>
        </div>
      </div>
    </div>
  )

  return (
    <article
      className={`flex w-[200px] shrink-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-kc-card transition-all duration-300 hover:border-kc-red/40 hover:shadow-lg sm:w-[220px] md:w-[240px] ${className}`}
    >
      {href ? (
        <a href={href} target="_blank" rel="noreferrer noopener" className="block">
          {media}
        </a>
      ) : (
        media
      )}
      <div className="flex items-center justify-between px-3.5 py-3 border-t border-white/5 bg-kc-card/80">
        <div className="flex items-center gap-3 text-kc-white/80">
          <Heart className="size-4 transition-colors hover:text-kc-red" strokeWidth={1.8} />
          <MessageCircle className="size-4 transition-colors hover:text-white" strokeWidth={1.8} />
          <Repeat2 className="size-4 transition-colors hover:text-white" strokeWidth={1.8} />
          <Send className="size-4 transition-colors hover:text-white" strokeWidth={1.8} />
        </div>
        <Bookmark className="size-4 text-kc-white/80 transition-colors hover:text-white" strokeWidth={1.8} />
      </div>
    </article>
  )
}
