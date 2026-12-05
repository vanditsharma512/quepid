import { forwardRef } from 'react'
import { cva } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-btn,10px)] font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-brand-600 text-white shadow-glow hover:bg-brand-700',
        gold: 'bg-gold-400 text-ink-950 shadow-glow hover:bg-gold-300',
        secondary: 'bg-ink-900 text-white shadow-glow hover:bg-ink-800',
        outline: 'border border-ink-900/10 bg-surface/70 text-ink-800 shadow-card backdrop-blur hover:border-ink-900/20 hover:bg-surface',
        ghost: 'text-ink-600 hover:bg-ink-100 hover:text-ink-900',
        subtle: 'bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-200/60 hover:bg-brand-100',
        danger: 'bg-danger-500 text-white shadow-sm hover:bg-danger-700',
        'danger-outline': 'border border-danger-500/30 bg-surface text-danger-700 hover:bg-danger-50',
        link: 'h-auto px-0 text-brand-700 underline-offset-4 hover:underline active:scale-100',
      },
      size: {
        sm: 'h-8 px-3.5 text-[13px]',
        md: 'h-10 px-[18px] text-sm',
        lg: 'h-12 px-6 text-[15px]',
        icon: 'size-9',
        'icon-sm': 'size-8',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export const Button = forwardRef(function Button(
  { className, variant, size, loading = false, disabled, children, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
})
