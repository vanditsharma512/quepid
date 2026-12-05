import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Search, SearchX, ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/form-controls'
import { Segmented, Skeleton } from '@/components/ui/misc'
import { EmptyState, ErrorState, PageHeader, ServiceTheme, CategoryIcon } from '@/components/common'
import { QueueRow } from '@/components/queue/QueueRow'
import { ServiceHero } from '@/components/common/ServiceHero'
import { ServiceBackdrop } from '@/components/common/ServiceBackdrop'
import { useCategories, useQueues } from '@/hooks/useQueueData'
import { useAuth } from '@/context/AuthContext'

/** Group heading: themed label, count and a small strip of the service animation. */
function GroupHeader({ cat, count, onOpen }) {
  const reduce = useReducedMotion()
  return (
    <ServiceTheme category={cat.key}>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        className="flex items-center gap-4"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-600 text-white shadow-glow">
          <CategoryIcon name={cat.icon} className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[22px] font-semibold leading-tight text-ink-900">{cat.label}</h2>
          <p className="text-[13px] text-ink-500">
            {count} {count === 1 ? 'queue' : 'queues'} · {cat.blurb}
          </p>
        </div>
        <div className="relative ml-auto hidden h-12 w-48 overflow-hidden rounded-full bg-ink-950 sm:block" aria-hidden="true">
          <ServiceBackdrop category={cat.key} tone="dark" />
        </div>
        <button type="button" onClick={onOpen} className="hidden items-center gap-1 whitespace-nowrap text-[13px] font-medium text-brand-700 hover:underline md:inline-flex">
          Only {cat.label.toLowerCase()} <ArrowRight className="size-3.5" />
        </button>
      </motion.div>
    </ServiceTheme>
  )
}

/** Establishment discovery: search by name, category, branch and service (spec 5.1). */
export function ExplorePage({ embedded = false }) {
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const category = params.get('category') || 'all'
  const { data: categories = [], error: categoryError, isLoading: categoriesLoading, refetch: refetchCategories } = useCategories()
  const { data: queues, isLoading, error, refetch } = useQueues()
  const { role } = useAuth()
  const base = role === 'customer' ? '/app/join' : '/join'

  const setCategory = (v) => {
    const next = new URLSearchParams(params)
    v === 'all' ? next.delete('category') : next.set('category', v)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (queues || []).filter((x) => {
      if (category !== 'all' && x.organization?.category !== category) return false
      if (!term) return true
      return [x.name, x.organization?.name, x.branch?.name, x.description, ...(x.services || []).map(s => s.name)].some((s) => s?.toLowerCase().includes(term))
    })
  }, [queues, q, category])

  const enabledCats = categories.filter((c) => c.enabled)
  const groups = enabledCats.map((c) => ({ cat: c, items: filtered.filter((x) => x.organization?.category === c.key) })).filter((g) => g.items.length)
  const activeCat = enabledCats.find((c) => c.key === category)

  return (
    <ServiceTheme category={category} page className={embedded ? '' : 'mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16'}>
      <PageHeader title="Explore services" description="Live availability and estimated waits for registered establishments." />

      <AnimatePresence mode="wait">
        {activeCat && (
          <motion.div key={category} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mb-10">
            <ServiceHero
              category={category}
              compact
              aside={
                <div className="flex h-full flex-col justify-between gap-6">
                  <span className="grid size-12 place-items-center rounded-2xl bg-white/10 text-gold-300 ring-1 ring-white/15">
                    <CategoryIcon name={activeCat.icon} className="size-6" />
                  </span>
                  <div>
                    <p className="font-display text-[44px] font-semibold leading-none text-gold-300 tabular">{filtered.filter(x => x.remoteAccepting && x.status === 'open').length}</p>
                    <p className="mt-2 text-sm text-white/65">{activeCat.label.toLowerCase()} queues accepting remote tokens</p>
                  </div>
                </div>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calm, single-line toolbar */}
      <div className="sticky top-16 z-10 -mx-4 mb-8 flex flex-col gap-3 bg-canvas/80 px-4 py-3 backdrop-blur-md sm:flex-row sm:items-center">
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a place or service" className="rounded-full pl-10" aria-label="Search services" />
        </div>
        <Segmented label="Category" value={category} onChange={setCategory} className="rounded-full" options={[{ value: 'all', label: 'All' }, ...enabledCats.map((c) => ({ value: c.key, label: c.label }))]} />
      </div>

      {error || categoryError ? (
        <ErrorState error={error || categoryError} onRetry={() => { refetch(); refetchCategories() }} />
      ) : isLoading || categoriesLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : !filtered.length ? (
        <EmptyState icon={SearchX} title="No services match" description="Try a different search term or category." />
      ) : category === 'all' ? (
        <div className="space-y-14">
          {groups.map(({ cat, items }) => (
            <section key={cat.key} aria-label={cat.label}>
              <GroupHeader cat={cat} count={items.length} onOpen={() => setCategory(cat.key)} />
              <ul className="mt-4">
                {items.map((queue, i) => (
                  <QueueRow key={queue.id} queue={queue} index={i} joinHref={`${base}?queue=${queue.id}`} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <ul>
          {filtered.map((queue, i) => (
            <QueueRow key={queue.id} queue={queue} index={i} joinHref={`${base}?queue=${queue.id}`} />
          ))}
        </ul>
      )}

      {!isLoading && category !== 'all' && (
        <div className="mt-10 text-center">
          <Link to={embedded ? '/app/explore' : '/explore'} className="text-[13px] font-medium text-ink-500 hover:text-ink-900">
            ← All services
          </Link>
        </div>
      )}
    </ServiceTheme>
  )
}
