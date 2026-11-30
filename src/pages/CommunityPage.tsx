import {
  CommunityChatroomSection,
  CommunityCreatorsSection,
  CommunityHero,
  CommunityPromptSection,
} from '@/components/community/CommunitySections'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { SeoHead } from '@/components/seo/SeoHead'

export function CommunityPage() {
  return (
    <div className="min-h-svh max-w-full overflow-x-hidden bg-kc-black text-kc-white">
      <SeoHead pageKey="community" />
      <Navbar />
      <main>
        <CommunityHero />
        <CommunityChatroomSection />
        <CommunityPromptSection />
        <CommunityCreatorsSection />
      </main>
      <Footer />
    </div>
  )
}
