import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, CornerDownLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

/** ⌘K / Ctrl+K quick navigation across the pages available to the current role. */
export function CommandPalette({ nav }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

  const items = useMemo(() => {
    const all = [...(nav.primaryAction ? [{ to: nav.primaryAction.to, label: nav.primaryAction.label, icon: nav.primaryAction.icon }] : []), ...nav.items]
    const t = q.trim().toLowerCase()
    return t ? all.filter((i) => i.label.toLowerCase().includes(t)) : all
  }, [nav, q])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (open) {
      setQ('')
      setActive(0)
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])
  useEffect(() => setActive(0), [q])

  const go = (item) => {
    setOpen(false)
    navigate(item.to)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') setOpen(false)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(items.length - 1, a + 1))
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    }
    if (e.key === 'Enter' && items[active]) go(items[active])
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-9 w-64 items-center gap-2 rounded-lg border border-ink-200 bg-surface px-3 text-[13px] text-ink-400 shadow-card transition-colors hover:border-ink-300 hover:text-ink-600 md:flex"
        aria-label="Search pages"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Jump to…</span>
        <kbd className="rounded-md border border-ink-200 bg-ink-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-ink-500">{isMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>
      {createPortal(
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-[75] flex items-start justify-center px-4 pt-[14vh]">
              <motion.div className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} aria-hidden="true" />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Quick navigation"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-ink-200 bg-surface shadow-pop"
              >
                <div className="flex items-center gap-3 border-b border-ink-100 px-4">
                  <Search className="size-4 text-ink-400" />
                  <input
                    ref={inputRef}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder="Search pages…"
                    className="h-12 flex-1 bg-transparent text-[15px] text-ink-900 outline-none placeholder:text-ink-400"
                    role="combobox"
                    aria-expanded="true"
                    aria-controls="cmd-list"
                    aria-activedescendant={items[active] ? `cmd-${active}` : undefined}
                  />
                  <kbd className="rounded-md border border-ink-200 px-1.5 py-0.5 text-[11px] text-ink-400">Esc</kbd>
                </div>
                <ul id="cmd-list" role="listbox" className="max-h-80 overflow-y-auto p-2 scrollbar-thin">
                  {items.length ? (
                    items.map((item, i) => (
                      <li key={item.to + item.label} id={`cmd-${i}`} role="option" aria-selected={i === active}>
                        <button
                          type="button"
                          onMouseEnter={() => setActive(i)}
                          onClick={() => go(item)}
                          className={cn('flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm', i === active ? 'bg-brand-50 text-brand-800' : 'text-ink-700')}
                        >
                          <item.icon className={cn('size-4', i === active ? 'text-brand-600' : 'text-ink-400')} />
                          <span className="flex-1">{item.label}</span>
                          {i === active && <CornerDownLeft className="size-3.5 text-brand-500" />}
                        </button>
                      </li>
                    ))
                  ) : (
                    <li className="px-3 py-8 text-center text-sm text-ink-500">No pages match “{q}”</li>
                  )}
                </ul>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
