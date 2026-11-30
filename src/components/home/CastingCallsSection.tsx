import { useEffect, useState } from 'react'
import { CastingCard } from '@/components/ui/CastingCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { CastingCall } from '@/data/home'
import { fetchCastingCalls } from '@/lib/publicApi'

export function CastingCallsSection() {
  const [items, setItems] = useState<CastingCall[]>([])

  useEffect(() => {
    void fetchCastingCalls()
      .then(setItems)
      .catch(() => setItems([]))
  }, [])

  const preview = items

  return (
    <section id="casting-calls" className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <SectionHeader title="CASTING CALLS" subtitle={`${items.length} open roles`} />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-12 md:gap-5">
          {preview.map((call) => (
            <CastingCard key={call.id} call={call} />
          ))}
        </div>

        {items.length === 0 ? (
          <p className="mt-10 text-center text-sm text-kc-muted">No open casting calls right now.</p>
        ) : null}
      </div>
    </section>
  )
}
