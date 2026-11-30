import { useEffect, useState } from 'react'
import { InternshipCard } from '@/components/ui/InternshipCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { Internship } from '@/data/home'
import { fetchInternships } from '@/lib/publicApi'

export function InternshipsSection() {
  const [items, setItems] = useState<Internship[]>([])

  useEffect(() => {
    void fetchInternships()
      .then(setItems)
      .catch(() => setItems([]))
  }, [])

  const preview = items

  return (
    <section id="internships" className="bg-kc-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <SectionHeader title="INTERNSHIPS" subtitle={`${items.length} open roles`} />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-12 md:gap-5">
          {preview.map((internship) => (
            <InternshipCard key={internship.id} internship={internship} />
          ))}
        </div>

        {items.length === 0 ? (
          <p className="mt-10 text-center text-sm text-kc-muted">No open internships right now.</p>
        ) : null}
      </div>
    </section>
  )
}
