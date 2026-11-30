import type { Creator } from '@/data/home'
import { mediaUrl } from '@/lib/api'

type CreatorAvatarProps = {
  creator: Creator
  layout?: 'horizontal' | 'vertical'
}

export function CreatorAvatar({ creator, layout = 'horizontal' }: CreatorAvatarProps) {
  const isVertical = layout === 'vertical'
  const src = mediaUrl(creator.avatarUrl)

  return (
    <article
      className={`flex items-center gap-3 ${
        isVertical ? 'flex-col text-center' : 'flex-row text-left md:flex-col md:text-center'
      }`}
    >
      {src ? (
        <img
          src={src}
          alt={creator.name}
          className="size-16 shrink-0 rounded-full object-cover ring-1 ring-white/10 sm:size-20 md:size-24"
        />
      ) : (
        <div
          className="checkerboard size-16 shrink-0 rounded-full ring-1 ring-white/10 sm:size-20 md:size-24"
          aria-hidden
        />
      )}
      <div>
        <h3 className="text-sm font-semibold text-kc-white md:text-base">{creator.name}</h3>
        <p className="text-xs text-kc-muted md:text-sm">{creator.role}</p>
      </div>
    </article>
  )
}
