const timeFmt = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const dateLongFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

export const formatTime = (d) => (d ? timeFmt.format(new Date(d)) : '—')
export const formatDate = (d) => (d ? dateFmt.format(new Date(d)) : '—')
export const formatDateLong = (d) => (d ? dateLongFmt.format(new Date(d)) : '—')

export function formatRelative(d, now = Date.now()) {
  if (!d) return '—'
  const diff = Math.round((now - new Date(d).getTime()) / 1000)
  if (diff < 10) return 'just now'
  if (diff < 60) return `${diff}s ago`
  const m = Math.round(diff / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  return formatDate(d)
}

export function minutesSince(d, now = Date.now()) {
  if (!d) return 0
  return Math.max(0, Math.round((now - new Date(d).getTime()) / 60000))
}

export function formatDuration(min) {
  if (min == null || Number.isNaN(min)) return '—'
  if (min < 60) return `${Math.round(min)} min`
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return m ? `${h} h ${m} min` : `${h} h`
}

/** "25–35 min" style range used everywhere a prediction is shown. */
export function formatRange(prediction) {
  if (!prediction) return '—'
  if (prediction.unavailable || prediction.minutes === null || prediction.lower == null || prediction.upper == null) return 'Delayed'
  const { lower, upper } = prediction
  if (upper <= 5) return 'Under 5 min'
  return `${lower}–${upper} min`
}

export const toDateKey = (d) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}
