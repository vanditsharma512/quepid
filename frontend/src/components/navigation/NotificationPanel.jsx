import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, BellRing, CalendarDays, CheckCheck, Clock, AlertTriangle, CheckCircle2, Megaphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/misc'
import { EmptyState, RelativeTime } from '@/components/common'
import { useAuth } from '@/context/AuthContext'
import { useNotifications } from '@/hooks/useQueueData'
import { useAction } from '@/hooks/useAction'
import { platformService } from '@/services/platformService'
import { useToast } from '@/context/ToastContext'
import { cn } from '@/lib/utils'

const TYPE_ICON = { called: Megaphone, arrival: BellRing, appointment: CalendarDays, completed: CheckCircle2, warning: AlertTriangle, hold: Clock, delay: Clock }

export function NotificationItem({ n, onOpen }) {
  const Icon = TYPE_ICON[n.type] || Bell
  return (
    <motion.li layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <button
        type="button"
        onClick={() => onOpen?.(n)}
        className={cn('flex w-full gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-ink-50', !n.read && 'bg-brand-50/50')}
      >
        <span className={cn('mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg', n.type === 'called' ? 'bg-brand-700 text-white' : 'bg-ink-100 text-ink-600')}>
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-2">
            <span className="text-sm font-medium text-ink-900">{n.title}</span>
            {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-500" aria-label="Unread" />}
          </span>
          {n.body && <span className="mt-0.5 block text-[13px] text-ink-500">{n.body}</span>}
          <span className="mt-1 block text-xs text-ink-400">
            <RelativeTime value={n.at} />
          </span>
        </span>
      </button>
    </motion.li>
  )
}

/** Bell button + slide-over panel. Surfaces new alerts as toasts (subtle). */
export function NotificationBell() {
  const { recipientIds, role } = useAuth()
  const { data: raw } = useNotifications(role === 'customer' ? recipientIds : [])
  const data = raw || []
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const toast = useToast()
  const unread = data.filter((n) => !n.read)
  const seen = useRef(null)
  const markAll = useAction(() => platformService.markRead(recipientIds), { silent: true })

  // Toast newly-arrived notifications (not the ones present on first load).
  useEffect(() => {
    if (!raw) return // wait for the first real load so existing alerts aren't toasted
    const ids = new Set(data.map((n) => n.id))
    if (seen.current) {
      data.filter((n) => !seen.current.has(n.id) && !n.read).slice(0, 2).forEach((n) => toast.info(n.title, { description: n.body }))
    }
    seen.current = ids
  }, [raw, data, toast])

  const openItem = (n) => {
    setOpen(false)
    platformService.markRead(recipientIds, [n.id]).catch(e=>toast.error(e.message))
    if (n.tokenId && role === 'customer') navigate(`/app/track/${n.tokenId}`)
    else if (role === 'staff') navigate('/staff/queue')
  }

  if (role !== 'customer') return null
  return (
    <>
      <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label={`Notifications${unread.length ? `, ${unread.length} unread` : ''}`} className="relative">
        <Bell className="!size-[18px]" />
        <AnimatePresence>
          {unread.length > 0 && (
            <motion.span
              key={unread.length}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-semibold leading-4 text-white"
            >
              {unread.length > 9 ? '9+' : unread.length}
            </motion.span>
          )}
        </AnimatePresence>
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} label="Notifications">
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <div>
            <h2 className="text-[15px] font-semibold text-ink-900">Notifications</h2>
            <p className="text-xs text-ink-500">{unread.length ? `${unread.length} unread` : 'You’re all caught up'}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => markAll.mutate()} disabled={!unread.length}>
            <CheckCheck /> Mark all read
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 scrollbar-thin">
          {data.length ? (
            <ul className="space-y-1">
              {data.map((n) => (
                <NotificationItem key={n.id} n={n} onOpen={openItem} />
              ))}
            </ul>
          ) : (
            <EmptyState icon={Bell} title="No notifications yet" description="Token updates and reminders will appear here." />
          )}
        </div>
        <p className="border-t border-ink-100 px-5 py-3 text-xs text-ink-400">In-app alerts only. SMS, email and WhatsApp require backend integration.</p>
      </Sheet>
    </>
  )
}
