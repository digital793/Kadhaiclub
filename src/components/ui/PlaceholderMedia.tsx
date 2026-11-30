type PlaceholderMediaProps = {
  label?: string
  className?: string
  rounded?: string
}

export function PlaceholderMedia({
  label,
  className = '',
  rounded = 'rounded-2xl',
}: PlaceholderMediaProps) {
  return (
    <div
      className={`checkerboard relative overflow-hidden ${rounded} ${className}`}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      {label ? (
        <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-bold tracking-[0.2em] text-kc-black/70 uppercase">
          {label}
        </span>
      ) : null}
    </div>
  )
}
