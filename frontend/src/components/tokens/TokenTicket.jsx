import { AnimatePresence, motion } from 'framer-motion'
import { MapPin, Users, Clock, Armchair } from 'lucide-react'
import { StatusBadge, AnimatedNumber, RelativeTime } from '@/components/common'
import { getTemplate } from '@/domain/templates'
import { ServiceBackdrop } from '@/components/common/ServiceBackdrop'
import { formatRange } from '@/utils/format'
import { cn } from '@/lib/utils'

/** The digital token — large, legible, and the visual anchor of the customer experience. */
export function TokenTicket({ token, size = 'lg', className, showMeta = true }) {
  const tpl = getTemplate(token.queue?.template)
  const p = token.prediction
  const terminal = ['completed', 'cancelled', 'no_show', 'expired', 'transferred'].includes(token.status)
  return (
    <div className={cn('relative overflow-hidden rounded-[22px] bg-ink-950 text-white shadow-raised ring-1 ring-white/5', className)}>
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-brand-500/35 blur-3xl" />
      <ServiceBackdrop category={token.category || token.organization?.category} tone="dark" className="opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />
      <div className={cn('relative', size === 'lg' ? 'p-6 sm:p-8' : 'p-5')}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-white/60">{token.organization?.name}</p>
            <p className="truncate text-[15px] font-medium text-white">{token.queue?.name}</p>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={token.status} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.2 }}>
              <StatusBadge status={token.status} template={token.queue?.template} className="bg-white/10 text-white ring-white/15" />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className={cn('font-semibold tracking-[-0.03em] text-gold-300 tabular', size === 'lg' ? 'mt-6 text-[56px] leading-none sm:text-[72px]' : 'mt-4 text-[40px] leading-none')} aria-label={`Token ${token.tokenNumber}`}>
          {token.tokenNumber}
        </div>

        {showMeta && (
          <>
            <div className="relative my-6 h-px border-t border-dashed border-white/15">
              <span className={cn('absolute -top-3 size-6 rounded-full bg-canvas', size === 'lg' ? '-left-9 sm:-left-11' : '-left-8')} aria-hidden="true" />
              <span className={cn('absolute -top-3 size-6 rounded-full bg-canvas', size === 'lg' ? '-right-9 sm:-right-11' : '-right-8')} aria-hidden="true" />
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
              {!terminal && (
                <>
                  <div>
                    <dt className="flex items-center gap-1.5 text-[12px] text-white/55">
                      <Clock className="size-3.5" aria-hidden="true" /> Estimated wait
                    </dt>
                    <dd className="mt-1 text-lg font-semibold">{token.status === 'called' ? 'Now' : token.status === 'in_service' ? 'In progress' : formatRange(p)}</dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 text-[12px] text-white/55">
                      {tpl.showPosition ? <Users className="size-3.5" aria-hidden="true" /> : <Armchair className="size-3.5" aria-hidden="true" />}
                      {tpl.showPosition ? 'People ahead' : 'Party size'}
                    </dt>
                    <dd className="mt-1 text-lg font-semibold">
                      {tpl.showPosition ? (token.peopleAhead==null?'—':<AnimatedNumber value={token.peopleAhead} />) : token.metadata?.partySize == null ? '—' : `${token.metadata.partySize} guests`}
                    </dd>
                  </div>
                </>
              )}
              <div className="col-span-2">
                <dt className="flex items-center gap-1.5 text-[12px] text-white/55">
                  <MapPin className="size-3.5" aria-hidden="true" /> {token.resource ? 'Go to' : 'Branch'}
                </dt>
                <dd className="mt-1 font-medium">
                  {token.resource ? `${token.resource.name}${token.resource.type === 'doctor' ? ` · ${token.resource.subtitle || ''}` : ''}` : `${token.organization?.name} · ${token.branch?.name}`}
                </dd>
              </div>
            </dl>
            {p?.updatedAt && !terminal && (
              <p className="mt-5 text-[12px] text-white/45">
                Updated <RelativeTime value={p.updatedAt} /> · estimate, not a guarantee
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
