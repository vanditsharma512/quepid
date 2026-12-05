import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-medium [&_svg]:size-3.5',
  {
    variants: {
      tone: {
        neutral: 'bg-ink-100 text-ink-700',
        brand: 'bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-200/70',
        success: 'bg-success-50 text-success-700 ring-1 ring-inset ring-success-500/20',
        warning: 'bg-warning-50 text-warning-700 ring-1 ring-inset ring-warning-500/25',
        danger: 'bg-danger-50 text-danger-700 ring-1 ring-inset ring-danger-500/20',
        info: 'bg-sky-50 text-sky-800 ring-1 ring-inset ring-sky-600/15',
        dark: 'bg-ink-900 text-white',
        outline: 'border border-ink-200 bg-surface text-ink-600',
      },
      size: {
        sm: 'px-2 py-0.5 text-[11.5px]',
        md: 'px-2.5 py-1 text-xs',
      },
    },
    defaultVariants: { tone: 'neutral', size: 'md' },
  },
)

export function Badge({ className, tone, size, dot = false, children, ...props }) {
  return (
    <span className={cn(badgeVariants({ tone, size }), className)} {...props}>
      {dot && <span className="size-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />}
      {children}
    </span>
  )
}
