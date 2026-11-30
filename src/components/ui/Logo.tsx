import navLogo from '@/assets/nav-logo.png'
import footerLogo from '@/assets/footer-logo.png'

type LogoProps = {
  className?: string
  variant?: 'nav' | 'footer'
}

export function Logo({ className = 'h-8 w-auto', variant = 'nav' }: LogoProps) {
  const src = variant === 'footer' ? footerLogo : navLogo

  return <img src={src} alt="Kadhai Club" className={`object-contain ${className}`} />
}
