import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Stethoscope, UtensilsCrossed, Landmark, Building2, GraduationCap, Scissors, ShoppingBag, LayoutGrid,
  FlaskConical, AlertTriangle, RefreshCw, Inbox,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/misc'
import { STATUS_META, RESOURCE_STATUS_META } from '@/domain/tokenStatus'
import { useAnimatedNumber, useNow } from '@/hooks/useAnimatedNumber'
import { formatRelative } from '@/utils/format'
import { cn } from '@/lib/utils'
import { themeFor } from '@/domain/serviceThemes'

export function LogoMark({ className }) {
  return (
    <span className={cn('grid size-8 shrink-0 place-items-center rounded-[10px] bg-ink-900 shadow-glow ring-1 ring-white/10', className)} aria-hidden="true">
      <svg viewBox="0 0 32 32" className="size-5">
        <circle cx="15" cy="15" r="7.5" fill="none" stroke="#f4bd2c" strokeWidth="3.2" />
        <path d="M20 20l4.5 4.5" stroke="#f4bd2c" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="15" cy="15" r="2.4" fill="#bba9d4" />
      </svg>
    </span>
  )
}

export function Logo({ className, to = '/', light = false }) {
  return (
    <Link to={to} className={cn('group inline-flex items-center gap-2.5', className)} aria-label="Quepid home">
      <LogoMark className="transition-transform group-hover:scale-[1.04]" />
      <span className={cn('text-[17px] font-semibold tracking-[-0.02em]', light ? 'text-white' : 'text-ink-900')}>Quepid</span>
    </Link>
  )
}

const CATEGORY_ICONS = { Stethoscope, UtensilsCrossed, Landmark, Building2, GraduationCap, Scissors, ShoppingBag, LayoutGrid }
export function CategoryIcon({ name, className }) {
  const Icon = CATEGORY_ICONS[name] || LayoutGrid
  return <Icon className={className} aria-hidden="true" />
}

const RESTAURANT_LABELS = { called: 'Table ready', in_service: 'Seated' }
export function StatusBadge({ status, template, size = 'md', className }) {
  const meta = STATUS_META[status] || { label: status, tone: 'neutral' }
  const text = (template === 'restaurant' && RESTAURANT_LABELS[status]) || meta.label
  return (
    <Badge tone={meta.tone} size={size} dot className={className}>
      {text}
    </Badge>
  )
}

export function ResourceStatusBadge({ status, size = 'sm' }) {
  const meta = RESOURCE_STATUS_META[status] || { label: status, tone: 'neutral' }
  return (
    <Badge tone={meta.tone} size={size} dot>
      {meta.label}
    </Badge>
  )
}

export function AnimatedNumber({ value, format = (v) => Math.round(v), className }) {
  const v = useAnimatedNumber(value)
  return <span className={cn('tabular', className)}>{typeof v === 'number' ? format(v) : v}</span>
}

/** Clearly marks illustrative / simulated content (spec: never present it as real). */
export function SimulatedTag({ children = 'Simulated data', className }) {
  return (
    <Badge tone="outline" size="sm" className={cn('gap-1 font-normal', className)}>
      <FlaskConical className="!size-3" />
      {children}
    </Badge>
  )
}

export function LiveDot({ label = 'Live', className, tone = 'brand' }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', tone === 'brand' ? 'text-brand-700' : 'text-ink-500', className)}>
      <span className={cn('size-1.5 animate-pulse-dot rounded-full', tone === 'brand' ? 'bg-brand-500' : 'bg-ink-400')} />
      {label}
    </span>
  )
}

export function RelativeTime({ value, prefix = '' }) {
  const now = useNow(10000)
  return (
    <time dateTime={value} title={value ? new Date(value).toLocaleString() : ''}>
      {prefix}
      {formatRelative(value, now)}
    </time>
  )
}

export function PageHeader({ title, description, actions, eyebrow, className }) {
  return (
    <div className={cn('mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow && <div className="font-accent mb-1.5 text-[13.5px] font-medium text-brand-700">{eyebrow}</div>}
        <h1 className="text-[22px] font-semibold tracking-tight text-ink-900 sm:text-[26px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[14.5px] text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function StatCard({ label, value, suffix, icon: Icon, hint, format, loading, tone = 'default', className }) {
  return (
    <Card className={cn('p-4 sm:p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-ink-500">{label}</span>
        {Icon && (
          <span className={cn('grid size-7 place-items-center rounded-lg', tone === 'brand' ? 'bg-brand-600 text-white shadow-glow' : 'bg-ink-900/[0.05] text-ink-500')}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        {loading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <>
            <AnimatedNumber value={value} format={format} className="text-[28px] font-semibold leading-none tracking-tight text-ink-900" />
            {suffix && <span className="text-sm font-medium text-ink-500">{suffix}</span>}
          </>
        )}
      </div>
      {hint && <p className="mt-2 text-xs text-ink-500">{hint}</p>}
    </Card>
  )
}

export function EmptyState({ icon: Icon = Inbox, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      <span className="grid size-11 place-items-center rounded-xl bg-ink-100 text-ink-500">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-[15px] font-semibold text-ink-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)} role="alert">
      <span className="grid size-11 place-items-center rounded-xl bg-danger-50 text-danger-500">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-[15px] font-semibold text-ink-900">Couldn’t load this</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-500">{error?.message || 'Something went wrong.'}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshCw /> Try again
        </Button>
      )}
    </div>
  )
}

/** Fade + slide-up when a section enters the viewport (once). */
export function Reveal({ children, delay = 0, className, as = 'div' }) {
  const reduce = useReducedMotion()
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </Comp>
  )
}

/** Stagger container for lists of cards. */
export const stagger = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.04 } } },
  item: { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.2, 0.8, 0.2, 1] } } },
}

export function ListSkeleton({ rows = 4, className }) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * Applies a per-service theme (colours, surfaces, fonts, radii) to its subtree.
 * With `page`, the theme is applied to the whole document while mounted, so
 * the canvas, sidebar and dialogs all switch too.
 */
export function ServiceTheme({ category, page = false, as: Tag = 'div', className, children, ...rest }) {
  const key = themeFor(category)
  useEffect(() => {
    if (!page) return
    const root = document.documentElement
    const prev = root.dataset.service
    if (key) root.dataset.service = key
    else delete root.dataset.service
    return () => {
      if (prev) root.dataset.service = prev
      else delete root.dataset.service
    }
  }, [page, key])
  return (
    <Tag data-service={page ? undefined : key} className={className} {...rest}>
      {children}
    </Tag>
  )
}
