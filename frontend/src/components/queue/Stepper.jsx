import { motion, useReducedMotion } from 'framer-motion'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Compact progress indicator for multi-step flows. Desktop: labelled; mobile: bar + current label. */
export function Stepper({ steps, current, onStepClick }) {
  const pct = (current / (steps.length - 1)) * 100
  return (
    <div>
      <div className="md:hidden">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-medium text-ink-900">{steps[current]}</span>
          <span className="tabular text-ink-500">
            Step {current + 1} of {steps.length}
          </span>
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-ink-200/70" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={current + 1}>
          <motion.div className="h-full rounded-full bg-brand-600" initial={false} animate={{ width: `${Math.max(6, pct)}%` }} transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }} />
        </div>
      </div>
      <ol className="hidden items-center md:flex" aria-label="Progress">
        {steps.map((label, i) => {
          const done = i < current
          const active = i === current
          return (
            <li key={label} className="flex flex-1 items-center last:flex-none">
              <button
                type="button"
                disabled={!done}
                onClick={() => done && onStepClick?.(i)}
                aria-current={active ? 'step' : undefined}
                className={cn('group flex items-center gap-2 rounded-lg py-1 pr-2 text-left', done && 'hover:text-ink-900')}
              >
                <span
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold transition-colors duration-300',
                    done && 'bg-brand-600 text-white',
                    active && 'bg-ink-900 text-white',
                    !done && !active && 'bg-ink-200/80 text-ink-500',
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                </span>
                <span className={cn('whitespace-nowrap text-[13px]', active ? 'font-semibold text-ink-900' : done ? 'text-ink-600' : 'text-ink-400')}>{label}</span>
              </button>
              {i < steps.length - 1 && (
                <span className="mx-2 h-px flex-1 bg-ink-200">
                  <motion.span className="block h-full bg-brand-600" initial={false} animate={{ width: done ? '100%' : '0%' }} transition={{ duration: 0.35 }} />
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Large selectable option used throughout the join + booking flows. */
export function ChoiceCard({ selected, onClick, icon, title, subtitle, meta, disabled, className, children, index = 0 }) {
  const reduce = useReducedMotion()
  return (
    <motion.button
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: disabled ? 0.5 : 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        'group flex w-full items-start gap-4 rounded-2xl border bg-surface p-4 text-left transition-[border-color,box-shadow,transform] duration-150 sm:p-5',
        selected ? 'border-brand-600 focus-glow' : 'border-ink-200/80 shadow-card hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-raised',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      {icon && (
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl transition-colors', selected ? 'bg-brand-700 text-white' : 'bg-brand-50 text-brand-700 group-hover:bg-brand-100')}>
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-ink-900">{title}</span>
        {subtitle && <span className="mt-0.5 block text-[13px] text-ink-500">{subtitle}</span>}
        {children}
      </span>
      {meta && <span className="shrink-0 text-right">{meta}</span>}
    </motion.button>
  )
}
