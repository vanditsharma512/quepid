import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/common'
import { buttonVariants } from '@/components/ui/button'
import { useAuth, ROLES } from '@/context/AuthContext'
import { useRealtimeSync } from '@/hooks/useRealtimeSync'
import { cn } from '@/lib/utils'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore Services' },
  { to: '/track', label: 'Track Token' },
  { to: '/#how-it-works', label: 'How It Works', hash: true },
  { to: '/#for-businesses', label: 'For Businesses', hash: true },
]

export function PublicLayout() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const { role } = useAuth()
  const home = ROLES.find((r) => r.key === role)?.home
  useRealtimeSync() // guest tracking pages also need live updates

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1))
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
        return
      }
    }
    window.scrollTo({ top: 0 })
  }, [location.pathname, location.hash])

  return (
    <div className="theme-fade flex min-h-dvh flex-col bg-mesh">
      <header className={cn('sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200', scrolled ? 'border-b border-ink-200/60 bg-canvas/85 backdrop-blur-md' : 'border-b border-transparent')}>
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Logo />
          <nav aria-label="Main" className="ml-6 hidden items-center gap-1 md:flex">
            {LINKS.map((l) =>
              l.hash ? (
                <Link key={l.to} to={l.to} className="rounded-lg px-3 py-2 text-[13.5px] font-medium text-ink-600 transition-colors hover:text-ink-900">
                  {l.label}
                </Link>
              ) : (
                <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => cn('rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors hover:text-ink-900', isActive && !location.hash ? 'text-ink-900' : 'text-ink-600')}>
                  {l.label}
                </NavLink>
              ),
            )}
          </nav>
          <div className="ml-auto hidden items-center gap-2 md:flex">
            {home ? (
              <Link to={home} className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                Open dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                  Login
                </Link>
                <Link to="/login?mode=signup" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                  Get Started
                </Link>
              </>
            )}
          </div>
          <button type="button" className="ml-auto rounded-lg p-2 text-ink-700 hover:bg-ink-100 md:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Toggle menu">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav
              aria-label="Mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-ink-200/60 bg-canvas md:hidden"
            >
              <div className="flex flex-col gap-1 px-4 py-3">
                {LINKS.map((l) => (
                  <Link key={l.to} to={l.to} className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-ink-700 hover:bg-ink-100">
                    {l.label}
                  </Link>
                ))}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {home ? (
                    <Link to={home} className={cn(buttonVariants({ variant: 'primary' }), 'col-span-2')}>
                      Open dashboard
                    </Link>
                  ) : (
                    <>
                      <Link to="/login" className={buttonVariants({ variant: 'outline' })}>
                        Login
                      </Link>
                      <Link to="/login?mode=signup" className={buttonVariants({ variant: 'primary' })}>
                        Get Started
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

function Footer() {
  const cols = [
    { title: 'Product', links: [['Explore services', '/explore'], ['How it works', '/#how-it-works'], ['Join a queue', '/join']] },
    { title: 'For businesses', links: [['Why Quepid', '/#for-businesses'], ['Admin sign-in', '/login?role=admin'], ['Staff sign-in', '/login?role=staff']] },
    { title: 'Support', links: [['Accessibility', '/#benefits'], ['Sign in', '/login']] },
  ]
  return (
    <footer className="border-t border-ink-200/70 bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-ink-500">One queue platform for hospitals, restaurants, banks, offices and every service in between.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-[13px] font-semibold text-ink-900">{c.title}</h3>
            <ul className="mt-3 space-y-2">
              {c.links.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-ink-500 transition-colors hover:text-ink-900">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink-100">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-ink-400 sm:flex-row sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} Quepid · ACM BMSCE Hackathon prototype</span>
          <span>Demo establishments may contain sample data. Wait estimates are not guarantees.</span>
        </div>
      </div>
    </footer>
  )
}
