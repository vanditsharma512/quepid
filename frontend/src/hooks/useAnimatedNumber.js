import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/** Smoothly tweens a number when it changes (respects reduced motion). */
export function useAnimatedNumber(value, duration = 600) {
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      setDisplay(value)
      return
    }
    if (reduce) {
      setDisplay(value)
      from.current = value
      return
    }
    const start = performance.now()
    const a = typeof from.current === 'number' ? from.current : value
    let raf
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(a + (value - a) * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
      else from.current = value
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration, reduce])
  return display
}

/** Re-renders every `ms` so relative timestamps stay fresh. */
export function useNow(ms = 15000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}
