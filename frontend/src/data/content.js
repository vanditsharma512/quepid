/** Marketing / static copy, kept out of components. */
export const LANDING = {
  heroPoints: ['No app download', 'Guest access', 'Works for any service'],
  steps: [
    { title: 'Find your service', body: 'Search hospitals, restaurants, banks and offices near you. See live availability and estimated waits before you go.' },
    { title: 'Get your digital token', body: 'Join remotely or scan a QR code on site. Your token is private to you and updates the moment the queue moves.' },
    { title: 'Track your turn and arrive on time', body: 'We recommend when to leave based on your wait range and travel time — so you arrive just as your turn comes up.' },
  ],
  benefitsIntro: 'Quepid replaces crowded waiting rooms with live, honest information. Estimates are shown as ranges and update as conditions change.',
  benefits: [
    { title: 'Less time standing around', body: 'Wait at home, at work or over coffee. Check in only when your turn is near.' },
    { title: 'Predictions, not guesses', body: 'Wait ranges consider people ahead, service time and available staff — and recalculate after every change.' },
    { title: 'Timely nudges', body: 'Get told when to leave, when you’re called and if there’s a delay. No more missed turns.' },
    { title: 'Inclusive by design', body: 'Staff-assisted tokens, large readable text and keyboard-friendly screens for everyone.' },
  ],
  staffIntro: 'A focused console for front desks: one click to call the next eligible person, with timestamps, notifications and wait estimates handled automatically.',
  staffPoints: ['Call the next eligible customer and assign a free counter', 'Hold, reactivate, no-show and cancel with audit history', 'Register walk-ins for people without smartphones'],
  orgIntro: 'Configure branches, services, counters and policies from one console. Choose a template for hospitals or restaurants, or build a general queue for anything else.',
}

export const MARQUEE = ['Hospitals', 'Cafés', 'Bakeries', 'Banks', 'Salons', 'Pharmacies', 'Print shops', 'Retail returns', 'Diagnostics', 'Loan desks', 'Fine dining', 'Custom queues']

/** Theme showcase on the landing page — one per service template. Sample content. */
export const SHOWCASE = [
  { key: 'hospital', eyebrow: 'Healthcare', headline: 'Care that runs on time.', body: 'Calm greens and clear type for OPD, labs and pharmacy queues. Patients wait at home; doctors see a tidy, prioritised list.', org: 'CityCare Hospital', service: 'General Consultation', token: 'OPD-024', wait: '25–35 min', meta: '5 ahead', rows: [['OPD-019', 'In service'], ['OPD-020', 'Called · Room 01'], ['OPD-021', 'Checked in']] },
  { key: 'restaurant', eyebrow: 'Delicious tables', headline: 'Sweet seats, no standing.', body: 'Warm rust and charcoal for dining waitlists. Parties are matched to the best-fit table the moment one frees up.', org: 'The Spice Route', service: 'Dining Waitlist', token: 'DIN-008', wait: '10–15 min', meta: 'Party of 2', rows: [['DIN-006', 'Seated · T3'], ['DIN-007', 'Waiting for 6-seater'], ['DIN-008', 'Table ready · T1']] },
  { key: 'bank', eyebrow: 'Introducing smart counters', headline: 'Better way to bank, without the line.', body: 'Crisp blue and bold type for branches. Customers pick a service, get a token and walk in only when a counter is about to free up.', org: 'Unity Bank', service: 'Deposits & Withdrawals', token: 'BANK-035', wait: '10–15 min', meta: '3 ahead', rows: [['BANK-032', 'Counter 01'], ['BANK-033', 'Counter 04'], ['BANK-034', 'Checked in']] },
  { key: 'general', eyebrow: 'Your neighbourhood, minus the wait.', headline: 'A short wait. A lot of calm.', body: 'Cosy cream and burnt orange for salons, retail desks, print shops — or any queue an admin builds in minutes.', org: 'Mirror & Mane', service: 'Haircut & Styling', token: 'SAL-012', wait: '20–30 min', meta: '2 ahead', rows: [['SAL-010', 'With Neha'], ['SAL-011', 'With Divya'], ['SAL-012', 'Up next']] },
]

export const FACTS = [
  { n: 1, label: 'queue engine powering every service' },
  { n: 4, label: 'service templates, each with its own look' },
  { n: 3, label: 'scheduling policies: FIFO, priority, resource matching' },
  { n: 7, label: 'token lifecycle stages tracked live' },
]
