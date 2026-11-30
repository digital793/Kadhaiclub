import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { SeoHead } from '@/components/seo/SeoHead'
import {
  InternshipsExpectSection,
  InternshipsListingSection,
} from '@/components/internships/InternshipsSections'

export function InternshipsPage() {
  return (
    <div className="min-h-svh max-w-full overflow-x-hidden bg-kc-black text-kc-white">
      <SeoHead pageKey="internships" />
      <Navbar />
      <main>
        <InternshipsListingSection />
        <InternshipsExpectSection />
      </main>
      <Footer />
    </div>
  )
}
