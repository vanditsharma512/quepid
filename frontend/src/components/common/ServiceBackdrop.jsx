/**
 * Animated, decorative backdrop that expresses each service:
 *  healthcare  → ECG heartbeat lines + pulse rings
 *  restaurants → rising steam + drifting crumbs over plate rings
 *  banks       → growing bar chart + trend line + rising coins
 *  general     → slow rotating clock / vinyl rings with an orbiting dot
 *  (default)   → soft orbit rings
 * Colours come from the active theme tokens. Hidden from assistive tech.
 */
import { cn } from '@/lib/utils'

const ECG_SEG = (x, y) => `L${x + 50} ${y} L${x + 60} ${y - 10} L${x + 70} ${y} L${x + 86} ${y} L${x + 96} ${y - 78} L${x + 108} ${y + 62} L${x + 118} ${y} L${x + 134} ${y} L${x + 146} ${y - 16} L${x + 160} ${y} L${x + 200} ${y}`
const ecgPath = (y, w = 1000) => {
  let d = `M0 ${y} `
  for (let x = 0; x < w; x += 200) d += ECG_SEG(x, y) + ' '
  return d
}

function Healthcare({ a, b }) {
  return (
    <>
      <path d={ecgPath(150)} fill="none" stroke={a} strokeOpacity="0.14" strokeWidth="2" />
      <path d={ecgPath(150)} pathLength="1000" fill="none" stroke={a} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="bd-dash" />
      <path d={ecgPath(330)} fill="none" stroke={b} strokeOpacity="0.1" strokeWidth="2" />
      <path d={ecgPath(330)} pathLength="1000" fill="none" stroke={b} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="bd-dash-slow" style={{ animationDelay: '-2s' }} />
      {[0, 0.9, 1.8].map((d) => (
        <circle key={d} cx="860" cy="90" r="46" fill="none" stroke={b} strokeWidth="2" className="bd-pulse" style={{ animationDelay: `${d}s` }} />
      ))}
      <path d="M860 112 C 820 84, 836 58, 860 76 C 884 58, 900 84, 860 112 Z" fill={b} fillOpacity="0.5" />
    </>
  )
}

function Restaurants({ a, b }) {
  const steam = [380, 440, 500, 560, 620]
  return (
    <>
      {[150, 115, 80].map((r, i) => (
        <ellipse key={r} cx="500" cy="390" rx={r * 2.4} ry={r * 0.55} fill="none" stroke={a} strokeOpacity={0.12 + i * 0.04} strokeWidth="2" />
      ))}
      {steam.map((x, i) => (
        <path
          key={x}
          d={`M${x} 330 C ${x - 26} 290, ${x + 26} 250, ${x} 210 S ${x - 26} 130, ${x} 90`}
          fill="none"
          stroke={i % 2 ? b : a}
          strokeWidth="3"
          strokeLinecap="round"
          className="bd-steam"
          style={{ animationDelay: `${i * 0.7}s` }}
        />
      ))}
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={60 + ((i * 137) % 900)} cy={300 + ((i * 53) % 90)} r={2 + (i % 3)} fill={i % 2 ? a : b} fillOpacity="0.55" className="bd-rise" style={{ animationDelay: `${-i * 0.8}s` }} />
      ))}
    </>
  )
}

function Banks({ a, b }) {
  const bars = Array.from({ length: 12 }, (_, i) => i)
  return (
    <>
      {[120, 200, 280, 360].map((y) => (
        <line key={y} x1="0" x2="1000" y1={y} y2={y} stroke={a} strokeOpacity="0.07" />
      ))}
      {bars.map((i) => (
        <rect key={i} x={70 + i * 75} y={160 - (i % 4) * 18} width="34" height={240 + (i % 4) * 18} rx="6" fill={a} fillOpacity={0.1 + (i % 3) * 0.05} className="bd-bar" style={{ animationDelay: `${-i * 0.27}s` }} />
      ))}
      <polyline points="40,330 160,300 280,312 400,250 520,262 640,190 760,200 880,120 980,96" pathLength="1000" fill="none" stroke={b} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="bd-dash" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} className="bd-rise" style={{ animationDelay: `${-i * 1.8}s` }}>
          <circle cx={120 + i * 190} cy="400" r="15" fill="none" stroke={b} strokeWidth="2.5" />
          <circle cx={120 + i * 190} cy="400" r="7" fill={b} fillOpacity="0.45" />
        </g>
      ))}
    </>
  )
}

function General({ a, b }) {
  return (
    <>
      <g className="bd-spin" style={{ transformOrigin: '780px 200px' }}>
        {[170, 140, 110, 80].map((r, i) => (
          <circle key={r} cx="780" cy="200" r={r} fill="none" stroke={a} strokeOpacity={0.1 + i * 0.05} strokeWidth="2" strokeDasharray={i % 2 ? '4 10' : '60 16'} />
        ))}
        <circle cx="950" cy="200" r="8" fill={b} />
      </g>
      <g className="bd-spin-rev" style={{ transformOrigin: '780px 200px' }}>
        <line x1="780" y1="200" x2="780" y2="95" stroke={b} strokeWidth="4" strokeLinecap="round" />
        <circle cx="780" cy="200" r="10" fill={b} />
      </g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={80 + i * 95} cy={90 + (i % 3) * 110} r={18 + (i % 3) * 8} fill={i % 2 ? a : b} fillOpacity="0.1" className="bd-float" style={{ animationDelay: `${-i * 1.1}s` }} />
      ))}
    </>
  )
}

function Default({ a, b }) {
  return (
    <>
      <g className="bd-spin" style={{ transformOrigin: '500px 200px' }}>
        {[220, 170, 120].map((r, i) => (
          <circle key={r} cx="500" cy="200" r={r} fill="none" stroke={i === 1 ? b : a} strokeOpacity="0.18" strokeWidth="2" strokeDasharray="6 12" />
        ))}
        <circle cx="720" cy="200" r="7" fill={b} />
      </g>
    </>
  )
}

const SCENES = { healthcare: Healthcare, restaurants: Restaurants, banks: Banks, general: General }

export function ServiceBackdrop({ category, tone = 'light', className }) {
  const Scene = SCENES[({ hospital: 'healthcare', restaurant: 'restaurants', bank: 'banks' })[category] || category] || Default
  const a = tone === 'dark' ? 'var(--color-brand-300)' : 'var(--color-brand-500)'
  const b = tone === 'dark' ? 'var(--color-gold-300)' : 'var(--color-gold-500)'
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1000 420"
      preserveAspectRatio="xMidYMid slice"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    >
      <Scene a={a} b={b} />
    </svg>
  )
}
