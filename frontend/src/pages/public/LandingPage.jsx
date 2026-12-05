import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Search, Ticket, Navigation, Clock, Bell, ShieldCheck, Accessibility, Gauge, CheckCircle2, Megaphone, Sparkles } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CategoryIcon, Reveal, StatusBadge, ServiceTheme, AnimatedNumber } from '@/components/common'
import { CATEGORIES } from '@/data/catalog'
import { ServiceBackdrop } from '@/components/common/ServiceBackdrop'
import { useAuth } from '@/context/AuthContext'
import { LANDING, MARQUEE, SHOWCASE, FACTS } from '@/data/content'
import { cn } from '@/lib/utils'

const EASE = [0.2, 0.8, 0.2, 1]

function useJoinHref() {
  const { role } = useAuth()
  return role === 'customer' ? '/app/join' : '/join'
}

/* ---------------- Hero preview (illustrative, sample values) ---------------- */
function HeroPreview() {
  const reduce = useReducedMotion()
  const [ahead, setAhead] = useState(5)
  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => setAhead((a) => (a <= 1 ? 5 : a - 1)), 2600)
    return () => clearInterval(id)
  }, [reduce])
  const range = { 5: '25–35', 4: '20–30', 3: '15–25', 2: '10–15', 1: '5–10' }[ahead]
  const R = 54
  const C = 2 * Math.PI * R
  const progress = (6 - ahead) / 6
  const float = (d) => (reduce ? {} : { animate: { y: [0, -8, 0] }, transition: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: d } })

  return (
    <div className="relative mx-auto w-full max-w-[440px] lg:mx-0">
      <motion.div {...float(0.6)} className="absolute -left-6 -top-7 z-10 hidden items-center gap-2 rounded-full border border-white/10 bg-ink-800/90 px-3 py-1.5 text-[12px] text-white shadow-pop backdrop-blur sm:flex">
        <Megaphone className="size-3.5 text-gold-300" /> OPD-020 called · Room 01
      </motion.div>
      <motion.div {...float(1.4)} className="absolute -right-4 top-1/3 z-10 hidden items-center gap-2 rounded-full bg-gold-400 px-3 py-1.5 text-[12px] font-medium text-ink-950 shadow-pop sm:flex">
        <Sparkles className="size-3.5" /> Joined remotely
      </motion.div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
        className="relative overflow-hidden rounded-[30px] bg-brand-600 p-7 text-white shadow-pop ring-1 ring-white/10"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand-300/35 blur-3xl" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-[13px] text-white/65">CityCare Hospital</p>
            <p className="text-[15px] font-medium">General Consultation</p>
          </div>
          <StatusBadge status={ahead <= 2 ? 'arrival_requested' : 'waiting_remote'} className="bg-white/15 text-white ring-white/20" />
        </div>
        <p className="relative mt-8 text-[64px] font-semibold leading-none tracking-[-0.03em] text-gold-300 tabular">OPD-024</p>
        <div className="relative mt-8 flex items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs text-white/60">
              <Clock className="size-3.5" /> Estimated wait
            </p>
            <AnimatePresence mode="wait">
              <motion.p key={range} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mt-1 text-2xl font-semibold tabular">
                {range} min
              </motion.p>
            </AnimatePresence>
          </div>
          <div className="relative -mb-2 -mr-2 grid size-[132px] place-items-center">
            <svg viewBox="0 0 132 132" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="66" cy="66" r={R} fill="none" stroke="rgb(255 255 255 / 0.15)" strokeWidth="8" />
              <motion.circle cx="66" cy="66" r={R} fill="none" stroke="var(--color-gold-400)" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - progress) }} transition={{ duration: 0.7 }} />
            </svg>
            <div className="grid size-[84px] place-items-center rounded-full bg-ink-950 text-center shadow-raised">
              <div>
                <p className="text-2xl font-semibold leading-none tabular text-gold-300">{ahead}</p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-white/55">ahead</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
      <motion.div
        initial={reduce ? false : { opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.55 }}
        className="relative -mt-5 ml-6 mr-auto flex w-[78%] items-center gap-3 rounded-2xl border border-white/10 bg-ink-800/90 p-4 text-white shadow-pop backdrop-blur sm:-ml-8"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-400 text-ink-950">
          <Navigation className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold">{ahead <= 2 ? 'Time to head over' : `Leave in about ${Math.max(0, ahead * 5 - 20)} min`}</p>
          <p className="truncate text-xs text-white/55">15 min travel · 5 min buffer</p>
        </div>
      </motion.div>
      <p className="relative mt-4 text-center text-xs text-white/40 lg:text-left">Product preview with sample values</p>
    </div>
  )
}

/* ---------------- Marquee ---------------- */
function Marquee() {
  const items = [...MARQUEE, ...MARQUEE]
  return (
    <div className="relative overflow-hidden py-7 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]" aria-label="Works across many kinds of services">
      <div className="flex w-max animate-marquee gap-10 motion-reduce:animate-none">
        {items.map((m, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap text-[15px] font-medium text-ink-400" aria-hidden={i >= MARQUEE.length}>
            {m}
            <span className="size-1.5 rounded-full bg-gold-400" />
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------------- How it works: open timeline, line draws on scroll ---------------- */
const STEP_ICONS = [Search, Ticket, Navigation]
function HowItWorks() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-120px' })
  return (
    <section id="how-it-works" className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <Reveal className="mx-auto max-w-xl text-center">
          <p className="text-sm font-medium text-brand-700">How it works</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-[40px]">Three steps. No standing in line.</h2>
        </Reveal>
        <div ref={ref} className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          <div aria-hidden="true" className="absolute left-[8%] right-[8%] top-7 hidden h-px bg-ink-900/10 md:block">
            <motion.div className="h-full origin-left bg-gradient-to-r from-brand-500 via-gold-400 to-brand-500" initial={{ scaleX: 0 }} animate={{ scaleX: inView ? 1 : 0 }} transition={{ duration: 1.4, ease: EASE, delay: 0.2 }} />
          </div>
          {LANDING.steps.map((s, i) => {
            const Icon = STEP_ICONS[i]
            return (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 24 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.25 + i * 0.18, ease: EASE }}
                className="relative text-center"
              >
                <span className="relative mx-auto grid size-14 place-items-center rounded-full bg-ink-950 text-gold-300 shadow-pop ring-8 ring-canvas">
                  <Icon className="size-5" />
                </span>
                <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink-400">Step 0{i + 1}</p>
                <h3 className="mt-2 text-[19px] font-semibold text-ink-900">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-[14.5px] leading-relaxed text-ink-500">{s.body}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Theme showcase: one engine, four personalities ---------------- */
function Showcase() {
  const [active, setActive] = useState('hospital')
  const item = SHOWCASE.find((s) => s.key === active)
  const cat = CATEGORIES.find((c) => c.key === active)
  const reduce = useReducedMotion()
  return (
    <section className="relative">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-brand-700">Built for every service</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-[40px]">One engine. Four personalities.</h2>
            <p className="mt-3 text-[15.5px] text-ink-500">Each service gets its own look and template — the queue logic underneath is identical.</p>
          </div>
          <div role="tablist" aria-label="Service themes" className="glass flex flex-wrap gap-1 rounded-full p-1 ring-1 ring-ink-900/[0.06]">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                role="tab"
                type="button"
                aria-selected={active === c.key}
                onClick={() => setActive(c.key)}
                className={cn('relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors', active === c.key ? 'text-white' : 'text-ink-600 hover:text-ink-900')}
              >
                {active === c.key && <motion.span layoutId="showcase-pill" className="absolute inset-0 rounded-full bg-ink-900" transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }} />}
                <span className="relative flex items-center gap-1.5">
                  <CategoryIcon name={c.icon} className="size-4" /> {c.label}
                </span>
              </button>
            ))}
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={reduce ? false : { opacity: 0, y: 16, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={reduce ? {} : { opacity: 0, y: -10, filter: 'blur(4px)' }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <ServiceTheme category={active} className="mt-10 overflow-hidden rounded-[var(--radius-card)] bg-canvas shadow-raised ring-1 ring-ink-900/[0.06]" role="tabpanel">
              <div className="grid items-stretch lg:grid-cols-[1.15fr_1fr]">
                <div className="relative flex flex-col justify-center p-8 sm:p-12">
                  <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-brand-200/50 blur-3xl" />
                  <p className="font-accent relative text-[15px] font-medium text-brand-600">{item.eyebrow}</p>
                  <h3 className="font-display relative mt-3 text-[36px] leading-[1.05] text-ink-900 sm:text-[48px]">{item.headline}</h3>
                  <p className="relative mt-5 max-w-md text-[15px] leading-relaxed text-ink-600">{item.body}</p>
                  <div className="relative mt-8 flex flex-wrap gap-3">
                    <Link to={`/explore?category=${active}`} className={buttonVariants({ size: 'lg' })}>
                      Explore {cat.label.toLowerCase()} <ArrowRight />
                    </Link>
                    <span className="inline-flex items-center gap-2 text-[13px] text-ink-500">
                      {cat.includes.map((x) => (
                        <span key={x} className="rounded-full bg-brand-100/70 px-2.5 py-1 font-medium text-brand-800">
                          {x}
                        </span>
                      ))}
                    </span>
                  </div>
                </div>
                <div className="relative overflow-hidden bg-ink-950 p-8 text-white sm:p-10">
                  <ServiceBackdrop category={active} tone="dark" className="opacity-70" />
                  <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-brand-500/40 blur-3xl" />
                  <div className="relative">
                    <p className="text-[13px] text-white/55">{item.org}</p>
                    <p className="text-[15px] font-medium">{item.service}</p>
                    <p className="font-display mt-6 text-[56px] leading-none text-gold-300 tabular">{item.token}</p>
                    <div className="mt-6 flex gap-6 text-sm">
                      <div>
                        <p className="text-xs text-white/50">Estimated wait</p>
                        <p className="mt-1 text-lg font-semibold">{item.wait}</p>
                      </div>
                      <div>
                        <p className="text-xs text-white/50">Status</p>
                        <p className="mt-1 text-lg font-semibold">{item.meta}</p>
                      </div>
                    </div>
                    <ul className="mt-8 space-y-2">
                      {item.rows.map(([t, s], i) => (
                        <motion.li
                          key={t}
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 + i * 0.08, duration: 0.35 }}
                          className="flex items-center justify-between rounded-[calc(var(--radius-card)*0.6)] bg-white/[0.06] px-4 py-2.5 text-[13px] ring-1 ring-inset ring-white/10"
                        >
                          <span className="font-semibold tabular">{t}</span>
                          <span className="text-white/65">{s}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </ServiceTheme>
          </motion.div>
        </AnimatePresence>
        <p className="mt-3 text-center text-xs text-ink-400">Sample establishments and values</p>
      </div>
    </section>
  )
}

/* ---------------- Facts band with counters ---------------- */
function Fact({ n, label, i }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: i * 0.1, duration: 0.5 }} className="px-2">
      <AnimatedNumber value={inView ? n : 0} className="font-display block text-[56px] font-semibold leading-none tracking-tight text-gold-300" />
      <p className="mt-3 max-w-[14rem] text-[14px] leading-snug text-white/65">{label}</p>
    </motion.div>
  )
}

const BENEFIT_ICONS = [Clock, Gauge, Bell, Accessibility]

export function LandingPage() {
  const joinHref = useJoinHref()
  const heroRef = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 80])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.9], [1, reduce ? 1 : 0.4])

  return (
    <>
      {/* Hero */}
      <section ref={heroRef} className="px-3 pt-2 sm:px-4">
        <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[36px] bg-ink-950 text-white">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid-dark [mask-image:radial-gradient(70%_70%_at_50%_30%,black,transparent)]" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-0 size-[560px] rounded-full bg-brand-600/40 blur-[120px]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 right-0 size-[460px] rounded-full bg-gold-500/20 blur-[120px]" />
          <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.1fr_1fr] lg:pb-32">
            <div>
              <Reveal>
                <Link to="/#how-it-works" className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] py-1 pl-1 pr-3 text-[12.5px] text-white/75 transition-colors hover:bg-white/10">
                  <span className="rounded-full bg-gold-400 px-2 py-0.5 text-[11px] font-semibold text-ink-950">New</span>
                  Smart Arrival tells you when to leave <ArrowRight className="size-3.5" />
                </Link>
              </Reveal>
              <h1 className="max-w-xl text-[44px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[64px]">
                {['Your', 'Time', 'Matters.'].map((w, i) => (
                  <motion.span key={w} className="mr-[0.25em] inline-block" initial={reduce ? false : { opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.05 + i * 0.08, ease: EASE }}>
                    {w}
                  </motion.span>
                ))}
                <br />
                <motion.span className="inline-block bg-gradient-to-r from-gold-200 via-gold-300 to-gold-500 bg-clip-text text-transparent" initial={reduce ? false : { opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35, ease: EASE }}>
                  Your Queue Doesn’t.
                </motion.span>
              </h1>
              <Reveal delay={0.45}>
                <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-white/65">Join queues remotely, track your waiting time in real time, and arrive exactly when you need to.</p>
              </Reveal>
              <Reveal delay={0.55} className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to={joinHref} className={cn(buttonVariants({ variant: 'gold', size: 'lg' }), 'rounded-full px-7')}>
                  Join a Queue <ArrowRight />
                </Link>
                <Link to="/#how-it-works" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'rounded-full border-white/15 bg-white/[0.04] px-7 text-white shadow-none hover:border-white/25 hover:bg-white/10')}>
                  Explore How It Works
                </Link>
              </Reveal>
              <Reveal delay={0.65} className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-white/55">
                {LANDING.heroPoints.map((p) => (
                  <span key={p} className="flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-gold-400" /> {p}
                  </span>
                ))}
              </Reveal>
            </div>
            <HeroPreview />
          </motion.div>
        </div>
      </section>

      <Marquee />
      <HowItWorks />
      <Showcase />

      {/* Benefits — open layout, no boxes */}
      <section id="benefits" className="scroll-mt-20">
        <div className="mx-auto grid max-w-6xl gap-14 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.2fr]">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-sm font-medium text-brand-700">Why Quepid</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-[40px]">Wait where you want. Arrive when it counts.</h2>
            <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-ink-500">{LANDING.benefitsIntro}</p>
          </Reveal>
          <div className="divide-y divide-ink-900/[0.07]">
            {LANDING.benefits.map((b, i) => {
              const Icon = BENEFIT_ICONS[i]
              return (
                <Reveal key={b.title} delay={i * 0.06} className="flex gap-5 py-7 first:pt-0">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-600 text-white shadow-glow">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-[17px] font-semibold text-ink-900">{b.title}</h3>
                    <p className="mt-1.5 max-w-md text-[14.5px] leading-relaxed text-ink-500">{b.body}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Facts band */}
      <section className="px-3 sm:px-4">
        <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[36px] bg-ink-950 text-white">
          <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 size-[420px] rounded-full bg-brand-600/35 blur-[110px]" />
          <div className="relative mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:py-20">
            {FACTS.map((f, i) => (
              <Fact key={f.label} {...f} i={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Staff */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-2">
        <Reveal>
          <p className="text-sm font-medium text-brand-700">For staff</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-[40px]">Call next. Start. Complete.</h2>
          <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-ink-500">{LANDING.staffIntro}</p>
          <ul className="mt-7 space-y-3.5 text-[14.5px] text-ink-700">
            {LANDING.staffPoints.map((p) => (
              <li key={p} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-600" /> {p}
              </li>
            ))}
          </ul>
        </Reveal>
        <StaffPreview />
      </section>

      {/* For organisations */}
      <section id="for-businesses" className="scroll-mt-20 px-4 pb-24 sm:px-6">
        <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-brand-700 px-6 py-14 text-white sm:px-12 sm:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid-dark [mask-image:radial-gradient(60%_80%_at_80%_100%,black,transparent)]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-24 size-96 rounded-full bg-gold-400/30 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-sm font-medium text-gold-300">For organisations</p>
              <h2 className="mt-2 max-w-lg text-3xl font-semibold tracking-tight sm:text-[38px]">Launch a smart queue in minutes — no code required.</h2>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/70">{LANDING.orgIntro}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link to="/login?role=admin" className={cn(buttonVariants({ variant: 'gold', size: 'lg' }), 'rounded-full')}>
                Open the admin console <ArrowRight />
              </Link>
              <Link to="/login?role=staff" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'rounded-full border-white/20 bg-transparent text-white shadow-none hover:bg-white/10')}>
                <ShieldCheck /> Try the staff dashboard
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}

function StaffPreview() {
  const rows = [
    ['OPD-018', 'in_service', 'Room 02'],
    ['OPD-019', 'called', 'Room 01'],
    ['OPD-020', 'checked_in', '—'],
    ['OPD-021', 'arrival_requested', '—'],
    ['OPD-022', 'waiting_remote', '—'],
  ]
  return (
    <Reveal delay={0.1}>
      <div className="glass overflow-hidden rounded-[24px] shadow-raised ring-1 ring-ink-900/[0.06]">
        <div className="flex items-center justify-between px-6 py-5">
          <div>
            <p className="text-[14px] font-semibold text-ink-900">Live queue · General Consultation</p>
            <p className="text-xs text-ink-500">Staff console preview</p>
          </div>
          <Badge tone="brand" size="sm">
            <Megaphone /> 3-click workflow
          </Badge>
        </div>
        <ul className="space-y-1 px-3 pb-3">
          {rows.map(([t, s, where], i) => (
            <motion.li
              key={t}
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.45, ease: EASE }}
              className={cn('flex items-center gap-4 rounded-xl px-3 py-3', i < 2 && 'bg-brand-50/70')}
            >
              <span className="w-20 text-sm font-semibold tabular text-ink-900">{t}</span>
              <StatusBadge status={s} size="sm" />
              <span className="ml-auto text-[13px] text-ink-500">{where}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </Reveal>
  )
}
