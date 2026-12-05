import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export function Skeleton({ className }) {
  return <div className={cn('skeleton rounded-md', className)} aria-hidden="true" />
}

export function Spinner({ className }) {
  return (
    <span
      className={cn('inline-block size-4 animate-spin rounded-full border-2 border-ink-200 border-t-brand-600', className)}
      role="status"
      aria-label="Loading"
    />
  )
}

/** Segmented control used for filters (accessible radio-group semantics). */
export function Segmented({ options, value, onChange, className, size = 'md', label }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex max-w-full gap-0.5 overflow-x-auto rounded-lg bg-ink-100/80 p-0.5 scrollbar-thin', className)}>
      {options.map((opt) => {
        const o = typeof opt === 'string' ? { value: opt, label: opt } : opt
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'relative shrink-0 rounded-md font-medium transition-colors',
              size === 'sm' ? 'px-2.5 py-1 text-[12.5px]' : 'px-3 py-1.5 text-[13px]',
              active ? 'text-ink-900' : 'text-ink-500 hover:text-ink-800',
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${label}`}
                className="absolute inset-0 rounded-md bg-surface shadow-sm"
                transition={{ type: 'spring', duration: 0.3, bounce: 0.1 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {o.label}
              {o.count != null && <span className={cn('tabular text-[11px]', active ? 'text-ink-500' : 'text-ink-400')}>{o.count}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Small dropdown menu with outside-click + Escape handling. */
export function Dropdown({ trigger, children, align = 'right', className, width = 'w-56' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const onDoc = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  return (
    <div ref={ref} className={cn('relative', className)}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className={cn(
              'absolute top-full z-50 mt-2 origin-top rounded-xl border border-ink-200/80 bg-surface p-1.5 shadow-pop',
              width,
              align === 'right' ? 'right-0' : 'left-0',
            )}
          >
            {typeof children === 'function' ? children({ close: () => setOpen(false) }) : children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function MenuItem({ icon: Icon, children, onClick, active, className, description }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        'flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-900',
        active && 'bg-brand-50 text-brand-800 hover:bg-brand-50',
        className,
      )}
    >
      {Icon && <Icon className="mt-0.5 size-4 shrink-0 text-ink-400" />}
      <span className="min-w-0">
        <span className="block font-medium">{children}</span>
        {description && <span className="block text-xs text-ink-500">{description}</span>}
      </span>
    </button>
  )
}

/** Slide-over panel (mobile nav, notifications). */
export function Sheet({ open, onClose, side = 'right', children, label, className }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            className="absolute inset-0 bg-ink-950/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={cn(
              'absolute top-0 flex h-full w-[86%] max-w-sm flex-col bg-surface shadow-pop',
              side === 'right' ? 'right-0' : 'left-0',
              className,
            )}
            initial={{ x: side === 'right' ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: side === 'right' ? '100%' : '-100%' }}
            transition={{ type: 'tween', duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
