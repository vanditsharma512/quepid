import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Surface card. Borderless, softly tinted glass instead of flat white, and it
 * eases into view the first time it scrolls on screen.
 */
export function Card({ className, interactive = false, reveal = true, children, ...props }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reveal && !reduce ? { opacity: 0, y: 18 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      whileHover={interactive && !reduce ? { y: -4 } : undefined}
      className={cn(
        'glass rounded-[var(--radius-card,20px)] shadow-card ring-1 ring-ink-900/[0.05]',
        interactive && 'transition-shadow duration-300 hover:shadow-raised hover:ring-brand-300/40',
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function CardHeader({ className, ...props }) {
  return <div className={cn('flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6', className)} {...props} />
}

export function CardTitle({ className, as: Tag = 'h3', ...props }) {
  return <Tag className={cn('text-[15px] font-semibold tracking-tight text-ink-900', className)} {...props} />
}

export function CardDescription({ className, ...props }) {
  return <p className={cn('mt-1 text-sm text-ink-500', className)} {...props} />
}

export function CardContent({ className, ...props }) {
  return <div className={cn('px-5 py-5 sm:px-6', className)} {...props} />
}

export function CardFooter({ className, ...props }) {
  return <div className={cn('flex items-center gap-3 border-t border-ink-900/[0.06] px-5 py-4 sm:px-6', className)} {...props} />
}
