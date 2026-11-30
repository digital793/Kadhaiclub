import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  InternshipApplyForm,
  InternshipDetailHeader,
  InternshipInfoSection,
} from '@/components/internships/InternshipApplySections'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { PillButton } from '@/components/ui/PillButton'
import type { Internship } from '@/data/home'
import { fetchInternship } from '@/lib/publicApi'

export function InternshipApplyPage() {
  const { id } = useParams<{ id: string }>()
  const [internship, setInternship] = useState<Internship | null>(null)
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    if (!id) {
      setMissing(true)
      setLoading(false)
      return
    }
    void fetchInternship(id)
      .then((item) => {
        setInternship(item)
        setMissing(false)
      })
      .catch(() => {
        setInternship(null)
        setMissing(true)
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-kc-black text-kc-white">
        Loading…
      </div>
    )
  }

  if (missing || !internship) {
    return (
      <div className="min-h-svh max-w-full overflow-x-hidden bg-kc-black text-kc-white">
        <Navbar />
        <main className="flex flex-col items-center px-4 pt-28 pb-24 text-center">
          <h1 className="font-display text-3xl font-bold tracking-[0.04em] uppercase sm:text-4xl">
            Role not found
          </h1>
          <p className="mt-3 max-w-md text-sm text-kc-muted sm:text-base">
            This internship may have closed or the link is incorrect.
          </p>
          <PillButton href="/#internships" variant="outline" className="mt-8 min-w-[180px]">
            Back to internships
          </PillButton>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-svh max-w-full overflow-x-hidden bg-kc-black text-kc-white">
      <Navbar />
      <main>
        <InternshipDetailHeader internship={internship} />
        <InternshipInfoSection internship={internship} />
        <InternshipApplyForm defaultRole={internship.title} internship={internship} />
      </main>
      <Footer />
    </div>
  )
}
