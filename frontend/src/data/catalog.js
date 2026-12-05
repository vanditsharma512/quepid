// Presentation metadata only. All establishment, queue and token records come from the API.
export const CATEGORIES = [
  { key: 'hospital', label: 'Healthcare', icon: 'Stethoscope', blurb: 'OPD, labs, diagnostics and pharmacy', template: 'hospital', enabled: true, includes: ['Hospitals', 'Diagnostics', 'Pharmacy'] },
  { key: 'restaurant', label: 'Restaurants', icon: 'UtensilsCrossed', blurb: 'Virtual waitlists and table matching', template: 'restaurant', enabled: true, includes: ['Dine-in', 'Cafés', 'Waitlists'] },
  { key: 'bank', label: 'Banks', icon: 'Landmark', blurb: 'Deposits, loans and account services', template: 'general', enabled: true, includes: ['Counters', 'Loans', 'Accounts'] },
  { key: 'general', label: 'General Services', icon: 'LayoutGrid', blurb: 'Salons, retail, print shops and any custom queue', template: 'general', enabled: true, includes: ['Salons', 'Retail', 'Custom queues'] },
]
