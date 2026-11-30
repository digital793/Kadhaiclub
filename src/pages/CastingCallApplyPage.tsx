import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import {
  CastingCallApplyForm,
  CastingCallDetailHeader,
  CastingCallInfoSection,
} from '@/components/casting/CastingCallApplySections'
import { PillButton } from '@/components/ui/PillButton'
import type { CastingCall } from '@/data/home'
import { fetchCastingCall } from '@/lib/publicApi'

export function CastingCallApplyPage() {
  const { id } = useParams<{ id: string }>()
  const [call, setCall] = useState<CastingCall | null>(null)
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    if (!id) {
      setMissing(true)
      setLoading(false)
      return
    }
    void fetchCastingCall(id)
      .then((item) => {
        setCall(item)
        setMissing(false)
      })
      .catch(() => {
        setCall(null)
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

  if (missing || !call) {
    return (
      <div className="min-h-svh max-w-full overflow-x-hidden bg-kc-black text-kc-white">
        <Navbar />
        <main className="flex flex-col items-center px-4 pt-28 pb-24 text-center">
          <h1 className="font-display text-3xl font-bold tracking-[0.04em] uppercase sm:text-4xl">
            Role not found
          </h1>
          <p className="mt-3 max-w-md text-sm text-kc-muted sm:text-base">
            This casting call may have closed or the link is incorrect.
          </p>
          <PillButton href="/#casting-calls" variant="outline" className="mt-8 min-w-[180px]">
            Back to casting calls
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
        <CastingCallDetailHeader call={call} />
        <CastingCallInfoSection call={call} />
        <CastingCallApplyForm call={call} />
      </main>
      <Footer />
    </div>
  )
}
