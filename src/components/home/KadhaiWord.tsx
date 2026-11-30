import { useMemo, useState } from 'react'
import letterA from '@/assets/letters/a.svg'
import letterD from '@/assets/letters/d.svg'
import letterH from '@/assets/letters/h.svg'
import letterI from '@/assets/letters/i.svg'
import letterK from '@/assets/letters/k.svg'
import { MaskedLetterVideo } from '@/components/home/MaskedLetterVideo'

type KadhaiWordProps = {
  onHoverChange: (hovered: boolean) => void
}

const SAMPLE_VIDEOS = [
  'https://res.cloudinary.com/dmq3o76x4/video/upload/v1782705954/samples/elephants.mp4',
  'https://res.cloudinary.com/dmq3o76x4/video/upload/v1782705954/samples/dance-2.mp4',
  'https://res.cloudinary.com/dmq3o76x4/video/upload/v1782705953/samples/sea-turtle.mp4',
] as const

const LETTERS = [
  {
    id: 'k',
    label: 'K',
    mask: letterK,
    widthRatio: 128 / 121,
    video: SAMPLE_VIDEOS[0],
  },
  {
    id: 'a1',
    label: 'A',
    mask: letterA,
    widthRatio: 159 / 126,
    video: SAMPLE_VIDEOS[1],
  },
  {
    id: 'd',
    label: 'D',
    mask: letterD,
    widthRatio: 136 / 127,
    video: SAMPLE_VIDEOS[2],
  },
  {
    id: 'h',
    label: 'H',
    mask: letterH,
    widthRatio: 128 / 126,
    video: SAMPLE_VIDEOS[0],
  },
  {
    id: 'a2',
    label: 'A',
    mask: letterA,
    widthRatio: 159 / 126,
    video: SAMPLE_VIDEOS[1],
  },
  {
    id: 'i',
    label: 'I',
    mask: letterI,
    widthRatio: 36 / 126,
    video: SAMPLE_VIDEOS[2],
  },
] as const

export function KadhaiWord({ onHoverChange }: KadhaiWordProps) {
  const letters = useMemo(() => LETTERS, [])
  const [revealed, setRevealed] = useState(false)

  const setHover = (value: boolean) => {
    setRevealed(value)
    onHoverChange(value)
  }

  return (
    <span
      className="inline-flex items-baseline gap-[0.01em]"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      tabIndex={0}
      aria-label="KADHAI"
    >
      {letters.map((letter) => (
        <MaskedLetterVideo
          key={letter.id}
          maskSrc={letter.mask}
          videoSrc={letter.video}
          label={letter.label}
          widthRatio={letter.widthRatio}
          revealed={revealed}
        />
      ))}
    </span>
  )
}
