/**
 * Per-service visual themes. Keys match category keys; the CSS in index.css
 * re-maps the brand ramp under [data-service="<key>"]. Purely visual — every
 * service still runs on the same queue engine and components.
 */
export const SERVICE_THEMES = {
  healthcare: { key: 'healthcare', label: 'Healthcare', swatch: '#1f927d', tagline: 'Calm teal for clinics and hospitals' },
  restaurants: { key: 'restaurants', label: 'Restaurants', swatch: '#c85e38', tagline: 'Warm terracotta for dining' },
  banks: { key: 'banks', label: 'Banks', swatch: '#3f6bac', tagline: 'Trustworthy blue for finance' },
  general: { key: 'general', label: 'General Services', swatch: '#c38f16', tagline: 'Gold for salons, retail and custom queues' },
}

export const themeFor = category => ({hospital:'healthcare',restaurant:'restaurants',bank:'banks'}[category] || (SERVICE_THEMES[category] ? category : undefined))
