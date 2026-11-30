import { useEffect, useRef, type CSSProperties } from 'react'

type MaskedLetterVideoProps = {
  maskSrc: string
  videoSrc: string
  label: string
  widthRatio: number
  revealed: boolean
  className?: string
}

export function MaskedLetterVideo({
  maskSrc,
  videoSrc,
  label,
  widthRatio,
  revealed,
  className = '',
}: MaskedLetterVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (revealed) {
      video.play().catch(() => undefined)
    } else {
      video.pause()
      video.currentTime = 0
    }
  }, [revealed, videoSrc])

  const maskStyle = {
    WebkitMaskImage: `url("${maskSrc}")`,
    maskImage: `url("${maskSrc}")`,
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
  } as CSSProperties

  return (
    <span
      className={`relative inline-block h-[1cap] shrink-0 overflow-hidden ${className}`}
      style={{ width: `calc(1cap * ${widthRatio})` }}
      aria-label={label}
    >
      {/* Solid white glyph — default state */}
      <span
        className={`absolute inset-0 bg-kc-white transition-opacity duration-300 ${
          revealed ? 'opacity-0' : 'opacity-100'
        }`}
        style={maskStyle}
        aria-hidden
      />

      {/* Video fill — hover state only */}
      <span
        className={`absolute inset-0 transition-opacity duration-300 ${
          revealed ? 'opacity-100' : 'opacity-0'
        }`}
        style={maskStyle}
        aria-hidden
      >
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full scale-110 object-cover"
          src={videoSrc}
          muted
          loop
          playsInline
          preload="metadata"
          tabIndex={-1}
        />
      </span>
    </span>
  )
}
