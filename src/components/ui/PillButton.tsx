import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'solid' | 'outline' | 'ghost'

type SharedProps = {
  variant?: Variant
  children: ReactNode
  fullWidth?: boolean
  className?: string
}

type PillButtonAsButton = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined
  }

type PillButtonAsLink = SharedProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string
  }

type PillButtonProps = PillButtonAsButton | PillButtonAsLink

const variants: Record<Variant, string> = {
  solid:
    'bg-kc-white text-kc-black border border-kc-white hover:bg-transparent hover:text-kc-white',
  outline:
    'bg-transparent text-kc-white border border-kc-white/90 hover:bg-kc-white hover:text-kc-black',
  ghost: 'bg-transparent text-kc-white border border-transparent hover:border-kc-white/40',
}

export function PillButton({
  variant = 'outline',
  children,
  fullWidth = false,
  className = '',
  ...props
}: PillButtonProps) {
  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-full px-7 py-2.5 text-sm font-medium tracking-wide transition-colors duration-300',
    variants[variant],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  if ('href' in props && props.href) {
    const { href, ...linkProps } = props
    return (
      <a href={href} className={classes} {...linkProps}>
        {children}
      </a>
    )
  }

  const { type = 'button', ...buttonProps } = props as PillButtonAsButton
  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
    </button>
  )
}
