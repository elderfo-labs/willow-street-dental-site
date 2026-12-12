export type SiteRoute = { path: string; name: string }

export const routes: SiteRoute[] = [
  { path: '', name: 'Home' },
  { path: 'services', name: 'Services' },
  { path: 'team', name: 'Our team' },
  { path: 'new-patients', name: 'New patients' },
  { path: 'insurance', name: 'Insurance & cost' },
  { path: 'contact', name: 'Contact' },
  { path: 'hours', name: 'Hours' },
]
