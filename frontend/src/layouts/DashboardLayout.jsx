import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Menu, PanelLeftClose, PanelLeftOpen, FlaskConical, ChevronRight } from 'lucide-react'
import { Logo, LogoMark, LiveDot } from '@/components/common'
import { Button, buttonVariants } from '@/components/ui/button'
import { Sheet } from '@/components/ui/misc'
import { NotificationBell } from '@/components/navigation/NotificationPanel'
import { RoleSwitcher } from '@/components/navigation/RoleSwitcher'
import { CommandPalette } from '@/components/navigation/CommandPalette'
import { useRealtimeSync } from '@/hooks/useRealtimeSync'
import { useAuth } from '@/context/AuthContext'
import { config } from '@/config/env'
import { cn, initials } from '@/lib/utils'

function SidebarNav({ nav, collapsed, onNavigate, layoutKey }) {
  return (
    <nav aria-label={`${nav.label} navigation`} className="flex flex-col gap-0.5">
      {nav.items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          title={collapsed ? item.label : undefined}
          className={({ isActive }) =>
            cn(
              'group relative flex h-9 items-center gap-3 rounded-lg px-2.5 text-[13.5px] font-medium transition-colors',
              isActive ? 'text-white' : 'text-white/55 hover:bg-white/[0.06] hover:text-white',
              collapsed && 'justify-center px-0',
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span layoutId={`nav-active-${layoutKey}`} className="absolute inset-0 rounded-lg bg-white/[0.09] ring-1 ring-inset ring-white/10" transition={{ type: 'spring', duration: 0.35, bounce: 0.12 }}>
                  <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-x-[3px] -translate-y-1/2 rounded-full bg-gold-400" />
                </motion.span>
              )}
              <item.icon className={cn('relative size-[17px] shrink-0', isActive ? 'text-gold-300' : 'text-white/45 group-hover:text-white/80')} aria-hidden="true" />
              {!collapsed && <span className="relative truncate">{item.label}</span>}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

function Workspace({ contextLabel, collapsed }) {
  const { user, roleMeta } = useAuth()
  if (collapsed) return null
  return (
    <div className="mx-3.5 mb-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 text-[12px] font-semibold text-white">{initials(contextLabel)}</span>
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[13px] font-semibold text-white">{contextLabel}</p>
        <p className="truncate text-[11.5px] text-white/45">
          {roleMeta?.label} · {user?.name.split(' ')[0]}
        </p>
      </div>
    </div>
  )
}

function useCrumb(nav) {
  const { pathname } = useLocation()
  const match = [...nav.items].sort((a, b) => b.to.length - a.to.length).find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)))
  const extra = pathname.includes('/track/') ? 'Live tracking' : pathname.endsWith('/join') ? 'Join a queue' : pathname.endsWith('/queues/new') ? 'Queue builder' : pathname.endsWith('/explore') ? 'Explore' : null
  return { section: nav.label, page: extra || match?.label || 'Overview' }
}

/** Shared dashboard shell used by every role (customer, staff, admin, platform). */
export function DashboardLayout({ nav, contextLabel }) {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const realtime = useRealtimeSync()
  const crumb = useCrumb(nav)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  const sidebarBody = (isMobile) => (
    <>
      <Workspace contextLabel={contextLabel || nav.label} collapsed={!isMobile && collapsed} />
      <div className={cn('flex-1 overflow-y-auto pb-4 scrollbar-thin', !isMobile && collapsed ? 'px-3' : 'px-3.5')}>
        {nav.primaryAction && (
          <Link
            to={nav.primaryAction.to}
            onClick={() => isMobile && setMobileOpen(false)}
            className={cn(buttonVariants({ variant: 'gold', size: 'md' }), 'mb-5 w-full', !isMobile && collapsed && 'px-0')}
            title={!isMobile && collapsed ? nav.primaryAction.label : undefined}
          >
            <nav.primaryAction.icon />
            {(isMobile || !collapsed) && nav.primaryAction.label}
          </Link>
        )}
        {(isMobile || !collapsed) && <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-white/35">Menu</p>}
        <SidebarNav nav={nav} collapsed={!isMobile && collapsed} onNavigate={() => isMobile && setMobileOpen(false)} layoutKey={isMobile ? 'mobile' : 'desktop'} />
      </div>
    </>
  )

  return (
    <div className="theme-fade min-h-dvh bg-mesh">
      {/* Desktop sidebar — charcoal, echoing the brand palette */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ type: 'tween', duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
        className="fixed inset-y-0 left-0 z-30 hidden flex-col bg-ink-950 lg:flex"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(80%_100%_at_0%_0%,var(--color-brand-700),transparent)] opacity-40" />
        <div className={cn('relative flex h-16 items-center', collapsed ? 'justify-center' : 'px-5')}>
          {collapsed ? (
            <Link to={nav.base} aria-label="Home">
              <LogoMark />
            </Link>
          ) : (
            <Logo to={nav.base} light />
          )}
        </div>
        <div className="relative flex flex-1 flex-col overflow-hidden">{sidebarBody(false)}</div>
        <div className={cn('relative border-t border-white/10 p-3', collapsed && 'flex justify-center')}>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className={cn('flex h-8 items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-white/50 transition-colors hover:bg-white/[0.06] hover:text-white', !collapsed && 'w-full')}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            {!collapsed && 'Collapse'}
          </button>
        </div>
      </motion.aside>

      {/* Mobile nav */}
      <Sheet open={mobileOpen} onClose={() => setMobileOpen(false)} side="left" label="Navigation" className="bg-ink-950">
        <div className="flex h-16 items-center px-5">
          <Logo to={nav.base} light />
        </div>
        <div className="flex flex-1 flex-col overflow-hidden">{sidebarBody(true)}</div>
      </Sheet>

      <div className={cn('transition-[padding] duration-200', collapsed ? 'lg:pl-[72px]' : 'lg:pl-[256px]')}>
        <header className="sticky top-0 z-20 border-b border-ink-200/70 bg-canvas/80 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu className="!size-5" />
            </Button>
            <div className="lg:hidden">
              <Logo to={nav.base} />
            </div>
            <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-[13px] lg:flex">
              <span className="text-ink-400">{crumb.section}</span>
              <ChevronRight className="size-3.5 text-ink-300" />
              <span className="font-medium text-ink-800">{crumb.page}</span>
            </nav>
            <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
              <CommandPalette nav={nav} />
              {config.useMock ? (
                <span className="hidden items-center gap-1.5 rounded-full border border-ink-200 bg-surface px-2.5 py-1 text-xs text-ink-500 xl:inline-flex" title="No backend connected — queue state is simulated in your browser and shared between tabs.">
                  <FlaskConical className="size-3.5" /> Demo · simulated backend
                </span>
              ) : (
                <LiveDot label={realtime === 'polling' ? 'Auto-refresh' : realtime === 'offline' ? 'Offline' : 'Connecting…'} tone={realtime === 'polling' ? 'brand' : 'muted'} className="hidden sm:inline-flex" />
              )}
              <NotificationBell />
              <RoleSwitcher />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1280px] px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}
