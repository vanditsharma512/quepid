/**
 * Category templates (spec sections 03, 07, 08).
 * One queue engine — templates only supply defaults, form fields, labels and
 * resource vocabulary. Every template is rendered by the same components.
 */
export const SCHEDULING_POLICIES = [
  { value: 'fifo', label: 'FIFO', description: 'First checked-in, first served. Stable tie-break by join time.' },
  { value: 'priority', label: 'Priority', description: 'Staff-authorised priority first, then fair order within class.' },
  { value: 'resource', label: 'Resource-based', description: 'Match by capability and capacity (tables, stylists, doctors).' },
  { value: 'appointment', label: 'Appointment', description: 'Respect reserved slots with protected walk-in capacity.' },
  { value: 'batch', label: 'Batch', description: 'Admit groups up to a batch size within a time window.' },
  { value: 'hybrid', label: 'Hybrid', description: 'Combine appointments, compatibility, priority and FIFO.' },
]

export const TEMPLATES = {
  hospital: {
    key: 'hospital',
    label: 'Hospital (routine OPD)',
    resourceNoun: 'Doctor',
    resourcePlural: 'Doctors & rooms',
    customerNoun: 'Patient',
    defaultPolicy: 'priority',
    showPosition: true,
    notice: 'For routine services only. Emergencies bypass the queue — go directly to the emergency department.',
    fields: [
      { name: 'name', label: 'Patient name', type: 'text', required: true },
      { name: 'phone', label: 'Mobile number', type: 'tel', required: true },
      { name: 'age', label: 'Age', type: 'number', required: false },
      { name: 'visitType', label: 'Visit type', type: 'select', options: ['New consultation', 'Follow-up', 'Report review'], required: true },
    ],
  },
  restaurant: {
    key: 'restaurant',
    label: 'Restaurant dining',
    resourceNoun: 'Table',
    resourcePlural: 'Tables',
    customerNoun: 'Guest',
    defaultPolicy: 'resource',
    showPosition: false,
    notice: 'Smaller parties may be seated sooner when a suitable table frees up — larger groups keep their place for the next compatible table.',
    fields: [
      { name: 'name', label: 'Name for the waitlist', type: 'text', required: true },
      { name: 'phone', label: 'Mobile number', type: 'tel', required: true },
    ],
  },
  general: {
    key: 'general',
    label: 'General queue',
    resourceNoun: 'Counter',
    resourcePlural: 'Counters',
    customerNoun: 'Customer',
    defaultPolicy: 'fifo',
    showPosition: true,
    notice: null,
    fields: [
      { name: 'name', label: 'Full name', type: 'text', required: true },
      { name: 'phone', label: 'Mobile number', type: 'tel', required: true },
    ],
  },
}

export const getTemplate = (key) => TEMPLATES[key] || TEMPLATES.general
