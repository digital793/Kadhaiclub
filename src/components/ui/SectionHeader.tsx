type SectionHeaderProps = {
  title: string
  subtitle?: string
  accent?: string
  className?: string
}

export function SectionHeader({ title, subtitle, accent, className = '' }: SectionHeaderProps) {
  return (
    <header className={`mx-auto max-w-3xl text-center ${className}`}>
      <h2 className="font-display text-3xl font-bold tracking-[0.04em] text-kc-white uppercase sm:text-4xl md:text-5xl">
        {title}
      </h2>
      {accent ? (
        <p className="mt-2 text-sm font-medium tracking-wide text-kc-accent sm:text-base">{accent}</p>
      ) : null}
      {subtitle ? (
        <p className="mt-2 text-sm text-kc-muted sm:text-base">{subtitle}</p>
      ) : null}
    </header>
  )
}
