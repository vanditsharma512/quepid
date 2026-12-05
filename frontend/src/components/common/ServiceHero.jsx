import { motion, useReducedMotion } from 'framer-motion'
import { ServiceBackdrop } from './ServiceBackdrop'
import { SHOWCASE } from '@/data/content'
import { cn } from '@/lib/utils'

/**
 * Split service header — light editorial side + dark animated side — used
 * inside every service (explore, join, tracking, staff) so the whole journey
 * carries that service's look. Text defaults come from the service content.
 */
export function ServiceHero({ category, eyebrow, title, body, children, aside, compact = false, className }) {
  const reduce = useReducedMotion()
  const content = SHOWCASE.find((s) => s.key === category) || {}
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      className={cn('relative overflow-hidden rounded-[calc(var(--radius-card,20px)*1.3)] bg-canvas shadow-raised ring-1 ring-ink-900/[0.06]', className)}
    >
      <div className={cn('grid items-stretch', aside !== null && 'lg:grid-cols-[1.2fr_1fr]')}>
        <div className={cn('relative flex flex-col justify-center', compact ? 'p-6 sm:p-8' : 'p-7 sm:p-10')}>
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-brand-200/50 blur-3xl" />
          <p className="font-accent relative text-[14.5px] font-medium text-brand-600">{eyebrow ?? content.eyebrow}</p>
          <h2 className={cn('font-display relative mt-2 leading-[1.05] text-ink-900', compact ? 'text-[28px] sm:text-[34px]' : 'text-[32px] sm:text-[44px]')}>{title ?? content.headline}</h2>
          {(body ?? content.body) && <p className="relative mt-3 max-w-lg text-[14.5px] leading-relaxed text-ink-600">{body ?? content.body}</p>}
          {children && <div className="relative mt-5">{children}</div>}
        </div>
        {aside !== null && (
          <div className={cn('relative overflow-hidden bg-ink-950 text-white', compact ? 'min-h-[180px] p-6 sm:p-8' : 'min-h-[240px] p-7 sm:p-10')}>
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-brand-500/40 blur-3xl" />
            <ServiceBackdrop category={category} tone="dark" className="opacity-80" />
            <div className="relative">{aside}</div>
          </div>
        )}
      </div>
    </motion.section>
  )
}
