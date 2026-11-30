import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { MessageCircle, Menu, UserRound, X } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { PillButton } from '@/components/ui/PillButton'
import { LiquidNavFilters } from '@/components/layout/LiquidNavFilters'
import { navLinks } from '@/data/home'

const drawerTransition = {
  duration: 0.45,
  ease: [0.22, 1, 0.36, 1] as const,
}

const navSlideTransition = {
  duration: 0.38,
  ease: [0.22, 1, 0.36, 1] as const,
}

function linkClass(isActive: boolean, base = '') {
  return [
    base,
    'inline-flex items-center gap-1.5 text-sm transition-opacity',
    isActive ? 'font-semibold text-white' : 'text-white/80 hover:text-white hover:opacity-90',
  ]
    .filter(Boolean)
    .join(' ')
}

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)
  const { scrollY } = useScroll()
  const location = useLocation()

  useMotionValueEvent(scrollY, 'change', (y) => {
    const previous = lastY.current
    const delta = y - previous

    if (open) {
      setHidden(false)
      lastY.current = y
      return
    }

    if (y < 48) {
      setHidden(false)
    } else if (delta > 4) {
      setHidden(true)
    } else if (delta < -4) {
      setHidden(false)
    }

    lastY.current = y
  })

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  const closeMenu = () => setOpen(false)

  const isLinkActive = (href: string, match?: string) => {
    if (match) return location.pathname === match || location.pathname.startsWith(`${match}/`)
    if (href.startsWith('/#')) return false
    return location.pathname === href
  }

  return (
    <>
      <LiquidNavFilters />

      <motion.header
        className="navbar-wrap"
        initial={false}
        animate={{ y: hidden && !open ? '-110%' : 0 }}
        transition={navSlideTransition}
      >
        <div className="navbar-bar liquidGlass-wrapper">
          <div className="liquidGlass-effect" aria-hidden />
          <div className="liquidGlass-tint" aria-hidden />
          <div className="liquidGlass-shine" aria-hidden />

          <div className="liquidGlass-text relative z-[3] w-full">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
              <Link to="/" className="shrink-0" aria-label="Kadhai Club home" onClick={closeMenu}>
                <Logo variant="nav" className="h-8 w-auto sm:h-9" />
              </Link>

              <nav
                className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 lg:flex xl:gap-8"
                aria-label="Primary"
              >
                {navLinks.map((link) => {
                  const active = isLinkActive(link.href, link.match)
                  return (
                    <Link
                      key={link.label}
                      to={link.href}
                      className={linkClass(active)}
                      aria-current={active ? 'page' : undefined}
                    >
                      {link.icon === 'community' ? (
                        <MessageCircle className="size-3.5" strokeWidth={1.75} />
                      ) : null}
                      {link.icon === 'profile' ? (
                        <UserRound className="size-3.5" strokeWidth={1.75} />
                      ) : null}
                      <span className="relative">
                        {link.label}
                        {active ? (
                          <span className="absolute -bottom-1 left-0 h-px w-full bg-white/90" />
                        ) : null}
                      </span>
                    </Link>
                  )
                })}
              </nav>

              <div className="hidden shrink-0 lg:block">
                <PillButton href="/submit-work" variant="outline" className="px-5 py-2 text-xs">
                  Submit your work
                </PillButton>
              </div>

              <button
                type="button"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-white lg:hidden"
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X className="size-6" /> : <Menu className="size-6" />}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-drawer"
            className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col bg-kc-black/95 backdrop-blur-xl lg:hidden"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={drawerTransition}
          >
            <div className="flex h-full flex-col overflow-y-auto px-4 py-6 sm:px-6">
              <nav className="flex flex-1 flex-col gap-1" aria-label="Mobile">
                {navLinks.map((link, index) => {
                  const active = isLinkActive(link.href, link.match)
                  return (
                    <motion.div
                      key={link.label}
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: 0.3,
                        delay: 0.12 + index * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <NavLink
                        to={link.href}
                        onClick={closeMenu}
                        className={() =>
                          `block rounded-xl px-3 py-3.5 text-base ${
                            active ? 'bg-white/10 font-semibold text-white' : 'text-kc-white'
                          }`
                        }
                      >
                        {link.label}
                      </NavLink>
                    </motion.div>
                  )
                })}
              </nav>

              <div className="mt-4 pb-2">
                <PillButton href="/submit-work" variant="solid" fullWidth onClick={closeMenu}>
                  Submit your work
                </PillButton>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
