import { Link } from 'react-router-dom'
import type { CastingCall } from '@/data/home'

type CastingCardProps = {
  call: CastingCall
}

export function CastingCard({ call }: CastingCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl bg-kc-card p-5 md:p-6">
      <div>
        <h3 className="text-base font-medium text-kc-white md:text-lg">
          {call.role} - <span className="text-kc-accent">{call.project}</span>
        </h3>
        <p className="mt-2 text-sm text-kc-muted">
          {call.demographics} • {call.location}
        </p>
      </div>
      <div className="mt-6 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-kc-accent md:text-sm">{call.closes}</span>
          <Link
            to={`/casting-calls/${call.id}`}
            className="text-sm font-medium text-kc-white transition-opacity hover:opacity-70"
          >
            View →
          </Link>
        </div>
      </div>
    </article>
  )
}
