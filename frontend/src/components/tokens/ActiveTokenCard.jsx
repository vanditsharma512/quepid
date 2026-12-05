import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Clock, Users, MapPin } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { StatusBadge, AnimatedNumber, RelativeTime, ServiceTheme } from '@/components/common'
import { lifecycleIndex, LIFECYCLE_STEPS } from '@/domain/tokenStatus'
import { getTemplate } from '@/domain/templates'
import { ServiceBackdrop } from '@/components/common/ServiceBackdrop'
import { formatRange } from '@/utils/format'
import { cn } from '@/lib/utils'

/** Primary active-token card for the customer dashboard (spec 09: "one primary active-token card"). */
export function ActiveTokenCard({ token, href }) {
  const tpl = getTemplate(token.queue?.template)
  const idx = Math.max(0, lifecycleIndex(token))
  const pct = (idx / (LIFECYCLE_STEPS.length - 1)) * 100
  const p = token.prediction
  return (
    <ServiceTheme category={token.category || token.organization?.category}>
    <Card className="overflow-hidden">
      <div className="grid md:grid-cols-[auto_1fr]">
        <div className="relative flex flex-col justify-between gap-6 overflow-hidden bg-ink-950 p-6 text-white md:w-72">
          <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-16 size-48 rounded-full bg-brand-500/40 blur-3xl" />
          <ServiceBackdrop category={token.category || token.organization?.category} tone="dark" className="opacity-50" />
          <div className="relative">
            <p className="text-xs font-medium uppercase tracking-wider text-white/50">Token</p>
            <p className="mt-2 text-[44px] font-semibold leading-none tracking-[-0.03em] text-gold-300 tabular">{token.tokenNumber}</p>
          </div>
          <StatusBadge status={token.status} template={token.queue?.template} className="relative self-start bg-white/10 text-white ring-white/15" />
        </div>
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[16px] font-semibold text-ink-900">{token.organization?.name}</h3>
              <p className="text-sm text-ink-500">{token.queue?.name}</p>
            </div>
            <p className="flex items-center gap-1 text-xs text-ink-400">
              <MapPin className="size-3.5" /> {token.branch?.name}
            </p>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-4 sm:max-w-md">
            <div>
              <dt className="flex items-center gap-1.5 text-[12.5px] text-ink-500">
                <Clock className="size-3.5" /> Estimated wait
              </dt>
              <dd className="mt-1 text-xl font-semibold tabular text-ink-900">{['called', 'in_service'].includes(token.status) ? 'Now' : formatRange(p)}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-[12.5px] text-ink-500">
                <Users className="size-3.5" /> {tpl.showPosition ? 'People ahead' : 'Party size'}
              </dt>
              <dd className="mt-1 text-xl font-semibold tabular text-ink-900">{tpl.showPosition ? (token.peopleAhead == null ? '—' : <AnimatedNumber value={token.peopleAhead} />) : (token.metadata?.partySize ?? '—')}</dd>
            </div>
          </dl>
          <div className="mt-5">
            <div className="flex justify-between text-xs text-ink-500">
              <span>{LIFECYCLE_STEPS[idx].label}</span>
              <span>
                Updated <RelativeTime value={p?.updatedAt || token.joinTime} />
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Token progress">
              <motion.div className="h-full rounded-full bg-brand-600" initial={{ width: 0 }} animate={{ width: `${Math.max(4, pct)}%` }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }} />
            </div>
          </div>
          <Link to={href} className={cn(buttonVariants({ size: 'md' }), 'mt-6')}>
            View token details <ArrowRight />
          </Link>
        </div>
      </div>
    </Card>
    </ServiceTheme>
  )
}
