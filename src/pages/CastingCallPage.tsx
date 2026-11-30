import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { SeoHead } from '@/components/seo/SeoHead'
import {
  CastingCallHero,
  CastingHowItWorksSection,
  CastingOpenRolesSection,
} from '@/components/casting/CastingCallSections'

export function CastingCallPage() {
  return (
    <div className="min-h-svh max-w-full overflow-x-hidden bg-kc-black text-kc-white">
      <SeoHead pageKey="casting-calls" />
      <Navbar />
      <main>
        <CastingCallHero />
        <CastingOpenRolesSection />
        <CastingHowItWorksSection />
      </main>
      <Footer />
    </div>
  )
}
