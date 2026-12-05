/**
 * Token lifecycle — mirrors spec section 5.4.
 * The backend is the authority for transitions; this table is used by the
 * frontend only to decide which actions to *offer* .
 */
export const TOKEN_STATUS = Object.freeze({
  SCHEDULED: 'scheduled',
  WAITING_REMOTE: 'waiting_remote',
  ARRIVAL_REQUESTED: 'arrival_requested',
  CHECKED_IN: 'checked_in',
  CALLED: 'called',
  IN_SERVICE: 'in_service',
  ON_HOLD: 'on_hold',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
  EXPIRED: 'expired',
  TRANSFERRED: 'transferred',
})

const S = TOKEN_STATUS

export const STATUS_META = {
  [S.SCHEDULED]: { label: 'Scheduled', short: 'Scheduled', tone: 'neutral' },
  [S.WAITING_REMOTE]: { label: 'Waiting remotely', short: 'Waiting', tone: 'brand' },
  [S.ARRIVAL_REQUESTED]: { label: 'Arrival requested', short: 'Arrival req.', tone: 'warning' },
  [S.CHECKED_IN]: { label: 'Checked in', short: 'Checked in', tone: 'info' },
  [S.CALLED]: { label: 'Called', short: 'Called', tone: 'dark' },
  [S.IN_SERVICE]: { label: 'In service', short: 'In service', tone: 'success' },
  [S.ON_HOLD]: { label: 'On hold', short: 'On hold', tone: 'warning' },
  [S.COMPLETED]: { label: 'Completed', short: 'Completed', tone: 'success' },
  [S.CANCELLED]: { label: 'Cancelled', short: 'Cancelled', tone: 'neutral' },
  [S.NO_SHOW]: { label: 'No-show', short: 'No-show', tone: 'danger' },
  [S.EXPIRED]: { label: 'Expired', short: 'Expired', tone: 'neutral' },
  [S.TRANSFERRED]: { label: 'Transferred', short: 'Transferred', tone: 'neutral' },
}

export const TERMINAL_STATUSES = new Set([S.COMPLETED, S.CANCELLED, S.NO_SHOW, S.EXPIRED, S.TRANSFERRED])
export const isTerminal = (status) => TERMINAL_STATUSES.has(status)
export const isActive = (status) => !TERMINAL_STATUSES.has(status)

/** Allowed transitions (from -> to[]). Terminal states cannot be reopened. */
export const TRANSITIONS = {
  [S.SCHEDULED]: [S.WAITING_REMOTE, S.CHECKED_IN, S.CANCELLED, S.NO_SHOW, S.EXPIRED],
  [S.WAITING_REMOTE]: [S.ARRIVAL_REQUESTED, S.CHECKED_IN, S.ON_HOLD, S.CANCELLED, S.NO_SHOW, S.EXPIRED, S.TRANSFERRED],
  [S.ARRIVAL_REQUESTED]: [S.CHECKED_IN, S.ON_HOLD, S.CANCELLED, S.NO_SHOW, S.EXPIRED],
  [S.CHECKED_IN]: [S.CALLED, S.ON_HOLD, S.CANCELLED, S.NO_SHOW, S.TRANSFERRED],
  [S.CALLED]: [S.IN_SERVICE, S.ON_HOLD, S.NO_SHOW, S.CANCELLED],
  [S.IN_SERVICE]: [S.COMPLETED, S.TRANSFERRED],
  [S.ON_HOLD]: [S.WAITING_REMOTE, S.ARRIVAL_REQUESTED, S.CHECKED_IN, S.CANCELLED, S.NO_SHOW, S.EXPIRED],
}

export const canTransition = (from, to) => (TRANSITIONS[from] || []).includes(to)

/** Customer-facing lifecycle shown on the tracking page. */
export const LIFECYCLE_STEPS = [
  { key: 'created', label: 'Created' },
  { key: 'waiting', label: 'Waiting' },
  { key: 'arrival', label: 'Arrival requested' },
  { key: 'checked_in', label: 'Checked in' },
  { key: 'called', label: 'Called' },
  { key: 'in_service', label: 'In service' },
  { key: 'completed', label: 'Completed' },
]

export function lifecycleIndex(token) {
  switch (token?.status) {
    case S.SCHEDULED:
      return 0
    case S.WAITING_REMOTE:
      return 1
    case S.ARRIVAL_REQUESTED:
      return 2
    case S.CHECKED_IN:
      return 3
    case S.CALLED:
      return 4
    case S.IN_SERVICE:
      return 5
    case S.COMPLETED:
      return 6
    case S.ON_HOLD:
      return lifecycleIndex({ status: token.previousStatus || S.WAITING_REMOTE })
    default:
      return -1
  }
}

/** Staff actions and the statuses they are offered from. */
export const STAFF_ACTIONS = {
  checkIn: { label: 'Verify arrival', from: [S.SCHEDULED, S.WAITING_REMOTE, S.ARRIVAL_REQUESTED] },
  startService: { label: 'Start service', from: [S.CALLED] },
  completeService: { label: 'Complete service', from: [S.IN_SERVICE] },
  hold: { label: 'Hold token', from: [S.WAITING_REMOTE, S.ARRIVAL_REQUESTED, S.CHECKED_IN, S.CALLED], confirm: true, withReason: true },
  reactivate: { label: 'Reactivate', from: [S.ON_HOLD] },
  noShow: { label: 'Mark no-show', from: [S.WAITING_REMOTE, S.ARRIVAL_REQUESTED, S.CHECKED_IN, S.CALLED, S.ON_HOLD], confirm: true, danger: true, withReason: true },
  cancel: { label: 'Cancel token', from: [S.SCHEDULED, S.WAITING_REMOTE, S.ARRIVAL_REQUESTED, S.CHECKED_IN, S.CALLED, S.ON_HOLD], confirm: true, danger: true, withReason: true },
}

export const availableStaffActions = (token) =>
  Object.entries(STAFF_ACTIONS)
    .filter(([, a]) => a.from.includes(token.status))
    .map(([key, a]) => ({ key, ...a }))

export const RESOURCE_STATUS_META = {
  available: { label: 'Available', tone: 'success' },
  busy: { label: 'Busy', tone: 'brand' },
  reserved: { label: 'Reserved', tone: 'info' },
  occupied: { label: 'Occupied', tone: 'brand' },
  cleaning: { label: 'Cleaning', tone: 'warning' },
  break: { label: 'Break', tone: 'warning' },
  unavailable: { label: 'Unavailable', tone: 'neutral' },
}
