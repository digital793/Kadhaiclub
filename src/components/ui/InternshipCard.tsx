import { Link } from 'react-router-dom'
import type { Internship } from '@/data/home'

type InternshipCardProps = {
  internship: Internship
}

export function InternshipCard({ internship }: InternshipCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl bg-kc-card p-5 md:p-6">
      <div>
        <h3 className="text-base font-medium text-kc-white md:text-lg">{internship.title}</h3>
        <p className="mt-2 text-sm text-kc-muted">{internship.location}</p>
      </div>
      <div className="mt-6 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-kc-accent md:text-sm">{internship.closes}</span>
          <Link
            to={`/internships/${internship.id}`}
            className="text-sm font-medium text-kc-white transition-opacity hover:opacity-70"
          >
            View →
          </Link>
        </div>
      </div>
    </article>
  )
}
