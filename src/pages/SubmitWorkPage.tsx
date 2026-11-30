import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { SeoHead } from '@/components/seo/SeoHead'
import { SubmitWorkFormSection } from '@/components/submit/SubmitWorkSections'

export function SubmitWorkPage() {
  return (
    <div className="min-h-svh max-w-full overflow-x-hidden bg-kc-black text-kc-white">
      <SeoHead pageKey="submit-work" />
      <Navbar />
      <main>
        <SubmitWorkFormSection />
      </main>
      <Footer />
    </div>
  )
}
