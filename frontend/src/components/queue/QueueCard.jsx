import { Link } from 'react-router-dom'
import { Clock, Users, MapPin, Wifi, ArrowRight, PauseCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { formatRange } from '@/utils/format'
import { getTemplate } from '@/domain/templates'
import { cn } from '@/lib/utils'
import { ServiceTheme } from '@/components/common'

/** Establishment / service discovery card (spec 5.1). */
export function QueueCard({ queue, joinHref }) {
  const tpl = getTemplate(queue.template)
  const paused = queue.remoteAccepting === false || queue.status !== 'open'
  return (
    <ServiceTheme category={queue.organization?.category} className="h-full">
      <Card interactive className="group relative flex h-full flex-col overflow-hidden p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full bg-brand-200/60 blur-3xl transition-opacity duration-500 group-hover:opacity-100 sm:opacity-60" />
        <div className="relative flex items-start justify-between gap-3">
          <p className="font-accent truncate text-[13.5px] text-brand-700">{queue.organization?.name}</p>
          {paused ? (
            <Badge tone="warning" size="sm">
              <PauseCircle /> Unavailable
            </Badge>
          ) : (
            <span className="flex items-center gap-1.5 text-xs font-medium text-success-700">
              <span className="size-1.5 animate-pulse-dot rounded-full bg-success-500" /> Open
            </span>
          )}
        </div>
        <h3 className="font-display relative mt-1 text-[19px] font-semibold leading-tight text-ink-900">{queue.name}</h3>
        <p className="relative mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-500">
          <MapPin className="size-3.5 shrink-0" /> {[queue.branch?.name, queue.branch?.city].filter(Boolean).join(' · ')}
        </p>
        <div className="relative mt-6 flex items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-1 text-[12px] text-ink-500">
              <Clock className="size-3.5" /> Est. wait
            </p>
            <p className="font-display mt-1 text-[26px] font-semibold leading-none tracking-tight tabular text-ink-900">{paused ? '—' : formatRange(queue.estimate)}</p>
          </div>
          <div className="text-right">
            <p className="flex items-center justify-end gap-1 text-[12px] text-ink-500">
              <Users className="size-3.5" /> {tpl.showPosition ? 'In queue' : 'Parties'}
            </p>
            <p className="mt-1 text-[20px] font-semibold leading-none tabular text-ink-900">{queue.stats?.waiting ?? 0}</p>
          </div>
        </div>
        <div className="relative mt-auto flex items-center justify-between gap-2 pt-6">
          <span className="flex items-center gap-1.5 text-xs text-ink-500">
            {queue.remoteJoining && (
              <>
                <Wifi className="size-3.5" /> Remote joining
              </>
            )}
          </span>
          {paused ? (
            <span className="text-xs text-ink-400">Not accepting tokens</span>
          ) : (
            <Link to={joinHref} className={cn(buttonVariants({ variant: 'primary', size: 'sm' }), 'px-4')}>
              Join <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      </Card>
    </ServiceTheme>
  )
}
