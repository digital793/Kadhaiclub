import facebookIcon from '@/assets/facebook.png'
import footerLogo from '@/assets/footer-logo.png'
import jointIcon from '@/assets/footer-heading-joint.png'
import instagramIcon from '@/assets/instagram.png'
import youtubeIcon from '@/assets/youtube.png'
import { footerColumns } from '@/data/home'

const socialLinks = [
  { label: 'Instagram', href: '#', src: instagramIcon },
  { label: 'Facebook', href: '#', src: facebookIcon },
  { label: 'YouTube', href: '#', src: youtubeIcon },
]

function MarqueeChunk() {
  return (
    <span className="inline-flex items-center gap-[0.12em] px-2">
      <span>KADHAI CLUB</span>
      <img
        src={jointIcon}
        alt=""
        aria-hidden
        className="footer-joint mx-[0.08em] inline-block h-[0.42em] w-auto object-contain"
      />
      <span>KADHAI CLUB</span>
      <img
        src={jointIcon}
        alt=""
        aria-hidden
        className="footer-joint mx-[0.08em] inline-block h-[0.42em] w-auto object-contain"
      />
    </span>
  )
}

export function Footer() {
  return (
    <footer className="bg-kc-footer text-kc-black">
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center">
          <img
            src={footerLogo}
            alt="Kadhai Club"
            className="h-12 w-12 object-contain sm:h-14 sm:w-14"
          />
          <div className="mt-5 flex items-center gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                aria-label={social.label}
                className="rounded-lg p-1 transition-opacity hover:opacity-60"
              >
                <img
                  src={social.src}
                  alt=""
                  className="size-4 object-contain brightness-0 sm:size-5"
                />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-3 md:mt-14 max-w-4xl mx-auto">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="font-display text-sm font-semibold tracking-wide">{column.title}</h3>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-kc-black/70 transition-colors hover:text-kc-black"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-hidden border-t border-black/5 py-4">
        <div className="marquee-track font-display text-[clamp(3.5rem,12vw,8.5rem)] leading-none font-bold tracking-tight uppercase select-none">
          <MarqueeChunk />
          <span aria-hidden>
            <MarqueeChunk />
          </span>
        </div>
      </div>

      <div className="border-t border-black/10 px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 text-center text-[11px] text-kc-black/55 sm:flex-row sm:justify-between sm:gap-4 sm:text-left sm:text-xs">
          <div className="flex w-full items-center justify-between gap-4 sm:contents">
            <a href="#" className="hover:text-kc-black">
              Terms & Conditions
            </a>
            <a href="#" className="hover:text-kc-black sm:order-3">
              Privacy Policy
            </a>
          </div>
          <p className="sm:order-2 sm:text-center">
            Copyrights © 2026 All Rights Reserved by Kadhai Club
          </p>
        </div>
      </div>
    </footer>
  )
}
