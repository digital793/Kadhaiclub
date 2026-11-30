import data from '@emoji-mart/data'
import Picker from '@emoji-mart/react'

type EmojiMartSelection = {
  native?: string
}

type EmojiPickerProps = {
  onPick: (emoji: string) => void
  className?: string
}

export function EmojiPicker({ onPick, className = '' }: EmojiPickerProps) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-white/10 shadow-xl ${className}`}>
      <Picker
        data={data}
        theme="dark"
        previewPosition="none"
        skinTonePosition="search"
        maxFrequentRows={1}
        perLine={8}
        emojiSize={20}
        emojiButtonSize={32}
        onEmojiSelect={(emoji: EmojiMartSelection) => {
          if (emoji.native) onPick(emoji.native)
        }}
      />
    </div>
  )
}
