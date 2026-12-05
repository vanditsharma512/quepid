import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Merge Tailwind class names without conflicts (shadcn/ui convention). */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `${prefix}_${crypto.randomUUID()}`
  return `${prefix}_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
}

export const pad = (n, len = 3) => String(n).padStart(len, '0')

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

/** Deterministic PRNG so simulated data is stable between renders. */
export function seededRandom(seed) {
  let h = 2166136261
  const s = String(seed)
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const floorTo = (n, step) => Math.floor(n / step) * step
export const ceilTo = (n, step) => Math.ceil(n / step) * step
