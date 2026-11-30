import { useEffect, useMemo, useState } from 'react'
import { InternshipCard } from '@/components/ui/InternshipCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import {
  internshipExpectations,
  internshipFilters,
  type Internship,
} from '@/data/home'
import { fetchInternships } from '@/lib/publicApi'

type FilterId = (typeof internshipFilters)[number]['id']

export function InternshipsListingSection() {
  const [filter, setFilter] = useState<FilterId>('all')
  const [items, setItems] = useState<Internship[]>([])

  useEffect(() => {
    void fetchInternships()
      .then(setItems)
      .catch(() => setItems([]))
  }, [])

  const filtered = useMemo(() => {
    if (filter === 'all') return items
    if (filter === 'writing') return items.filter((item) => item.category === 'writing')
    if (filter === 'production') {
      return items.filter((item) => item.category === 'production')
    }
    return items
  }, [filter, items])

  return (
    <section className="bg-kc-black px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-20 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <SectionHeader title="INTERNSHIPS" subtitle={`${items.length} open roles`} />

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:mt-10 sm:gap-3">
          {internshipFilters.map((item) => {
            const active = filter === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'border-kc-white bg-kc-white text-kc-black'
                    : 'border-white/70 bg-transparent text-kc-white hover:border-kc-white'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-12 md:gap-5">
          {filtered.map((internship) => (
            <InternshipCard key={internship.id} internship={internship} />
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="mt-10 text-center text-sm text-kc-muted">No roles in this category right now.</p>
        ) : null}
      </div>
    </section>
  )
}

export function InternshipsExpectSection() {
  return (
    <section className="bg-kc-black px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <SectionHeader title="WHAT TO EXPECT" />

        <dl className="mt-10 space-y-6 sm:mt-12 sm:space-y-7">
          {internshipExpectations.map((row) => (
            <div
              key={row.label}
              className="flex flex-col gap-1 text-center sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 sm:text-left"
            >
              <dt className="text-sm font-medium text-kc-muted sm:w-36 sm:shrink-0 sm:text-base">
                {row.label}
              </dt>
              <dd className="text-sm font-medium text-kc-white sm:flex-1 sm:text-right sm:text-base md:text-lg">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
