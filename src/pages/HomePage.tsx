import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { SeoHead } from '@/components/seo/SeoHead'
import { HeroSection } from '@/components/home/HeroSection'
import { EventsSection } from '@/components/home/EventsSection'
import { SubmitWorkSection } from '@/components/home/SubmitWorkSection'
import { CastingCallsSection } from '@/components/home/CastingCallsSection'
import { CreatorsSection } from '@/components/home/CreatorsSection'
import { ChatroomSection } from '@/components/home/ChatroomSection'
import { InternshipsSection } from '@/components/home/InternshipsSection'
import { CommunitySection } from '@/components/home/CommunitySection'

export function HomePage() {
  return (
    <div className="min-h-svh max-w-full overflow-x-hidden bg-kc-black text-kc-white">
      <SeoHead pageKey="home" />
      <Navbar />
      <main>
        <HeroSection />
        <EventsSection />
        <SubmitWorkSection />
        <CastingCallsSection />
        <CreatorsSection />
        <ChatroomSection />
        <InternshipsSection />
        <CommunitySection />
      </main>
      <Footer />
    </div>
  )
}
