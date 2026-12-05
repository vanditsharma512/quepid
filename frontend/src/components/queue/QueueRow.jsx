import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, MapPin, PauseCircle, Users } from 'lucide-react'
import { ServiceTheme } from '@/components/common'
import { getTemplate } from '@/domain/templates'
import { formatRange } from '@/utils/format'
import { cn } from '@/lib/utils'

/**
 * Airy, borderless discovery row (replaces the dense card grid on Explore).
 * Slides in when it scrolls into view; the whole row is the join link.
 */
export function QueueRow({ queue, joinHref, index = 0 }) {
  const reduce = useReducedMotion()
  const tpl = getTemplate(queue.template)
  const paused = queue.remoteAccepting === false || queue.status !== 'open'
  const Inner = (
    <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="min-w-0 flex-1">
        <p className="font-accent text-[13px] text-brand-700">{queue.organization?.name}</p>
        <h3 className="font-display mt-0.5 truncate text-[19px] font-semibold leading-tight text-ink-900">{queue.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink-500">
          <MapPin className="size-3.5 shrink-0" /> {[queue.branch?.name, queue.branch?.city].filter(Boolean).join(' · ')}
        </p>
      </div>
      <div className="flex items-center gap-8 sm:gap-10">
        <div className="sm:w-32 sm:text-right">
          <p className="text-[12px] text-ink-500">Est. wait</p>
          <p className="font-display mt-0.5 text-[22px] font-semibold leading-none tracking-tight tabular text-ink-900">{paused ? '—' : formatRange(queue.estimate)}</p>
        </div>
        <div className="sm:w-20 sm:text-right">
          <p className="flex items-center gap-1 text-[12px] text-ink-500 sm:justify-end">
            <Users className="size-3.5" /> {tpl.showPosition ? 'Queue' : 'Parties'}
          </p>
          <p className="mt-0.5 text-[18px] font-semibold leading-none tabular text-ink-900">{queue.stats?.waiting ?? 0}</p>
        </div>
        <span
          className={cn(
            'ml-auto grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-300 sm:ml-0',
            paused ? 'bg-warning-50 text-warning-700' : 'bg-brand-600 text-white shadow-glow group-hover:translate-x-1 group-hover:bg-brand-700',
          )}
          aria-hidden="true"
        >
          {paused ? <PauseCircle className="size-5" /> : <ArrowRight className="size-5" />}
        </span>
      </div>
    </div>
  )
  return (
    <ServiceTheme category={queue.organization?.category} as={motion.li}
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.5, delay: Math.min(index, 6) * 0.06, ease: [0.2, 0.8, 0.2, 1] }}
      className="border-b border-ink-900/[0.07] last:border-0"
    >
      {paused ? (
        <div className="opacity-60" aria-label={`${queue.name} is not accepting remote tokens`}>
          {Inner}
          <p className="pb-3 text-xs text-warning-700">Not accepting remote tokens</p>
        </div>
      ) : (
        <Link to={joinHref} className="group -mx-4 block rounded-2xl px-4 transition-colors duration-300 hover:bg-brand-50/70" aria-label={`Join ${queue.name} at ${queue.organization?.name}`}>
          {Inner}
        </Link>
      )}
    </ServiceTheme>
  )
}
