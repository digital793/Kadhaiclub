import { EventsPageContent } from '@/components/events/EventsSections'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { SeoHead } from '@/components/seo/SeoHead'

export function EventsPage() {
  return (
    <div className="min-h-svh max-w-full overflow-x-hidden bg-kc-black text-kc-white">
      <SeoHead pageKey="events" />
      <Navbar />
      <main>
        <EventsPageContent />
      </main>
      <Footer />
    </div>
  )
}
