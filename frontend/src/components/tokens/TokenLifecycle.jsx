import { motion } from 'framer-motion'
import { Check, PauseCircle, XCircle } from 'lucide-react'
import { LIFECYCLE_STEPS, lifecycleIndex } from '@/domain/tokenStatus'
import { cn } from '@/lib/utils'

/** Visual token lifecycle: Created → Waiting → … → Completed, with the current state highlighted. */
export function TokenLifecycle({ token, orientation = 'responsive' }) {
  const idx = lifecycleIndex(token)
  const exception = ['cancelled', 'no_show', 'expired'].includes(token.status)
  const onHold = token.status === 'on_hold'
  const pct = Math.max(0, idx) / (LIFECYCLE_STEPS.length - 1)

  return (
    <div>
      {(exception || onHold) && (
        <div className={cn('mb-4 flex items-center gap-2 rounded-lg px-3 py-2 text-sm', onHold ? 'bg-warning-50 text-warning-700' : 'bg-ink-100 text-ink-700')}>
          {onHold ? <PauseCircle className="size-4" /> : <XCircle className="size-4" />}
          {onHold ? 'On hold — your place is protected until you reactivate.' : `This token ended as “${token.status === 'no_show' ? 'No-show' : token.status === 'expired' ? 'Expired' : 'Cancelled'}”.`}
        </div>
      )}
      <ol className={cn('relative', orientation === 'vertical' ? 'space-y-4' : 'space-y-4 md:flex md:items-start md:justify-between md:space-y-0')} aria-label="Token progress">
        {/* Horizontal track (desktop) */}
        <div aria-hidden="true" className={cn('absolute left-[13px] right-[13px] top-[13px] hidden h-0.5 rounded-full bg-ink-200', orientation !== 'vertical' && 'md:block')}>
          <motion.div className="h-full rounded-full bg-brand-600" initial={false} animate={{ width: `${pct * 100}%` }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} />
        </div>
        {LIFECYCLE_STEPS.map((step, i) => {
          const done = i < idx || (i === idx && token.status === 'completed')
          const current = i === idx && token.status !== 'completed' && !exception
          return (
            <li key={step.key} className={cn('relative flex items-center gap-3', orientation !== 'vertical' && 'md:flex-1 md:flex-col md:gap-2 md:text-center')} aria-current={current ? 'step' : undefined}>
              <motion.span
                initial={false}
                animate={{ scale: current ? 1.08 : 1 }}
                className={cn(
                  'relative z-10 grid size-7 shrink-0 place-items-center rounded-full border-2 text-[11px] font-semibold transition-colors duration-300',
                  done && 'border-brand-600 bg-brand-600 text-white',
                  current && 'border-brand-600 bg-surface text-brand-700 focus-glow',
                  !done && !current && 'border-ink-200 bg-surface text-ink-400',
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
              </motion.span>
              <span className={cn('text-[13px]', current ? 'font-semibold text-ink-900' : done ? 'text-ink-700' : 'text-ink-400')}>{step.label}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
