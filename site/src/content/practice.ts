export const practice = {
  name: 'Willow Street Dental',
  phone: { display: '(402) 555-0167', tel: 'tel:+14025550167', sms: 'sms:+14025550167' },
  email: 'hello@willowstreetdental.example',
  address: { street: '62 Willowmere Way', city: 'Lindenmoor', state: 'NE', zip: '68997' },
} as const

export type DayHours = { day: string; short: string; open: string | null; close: string | null; label: string }

export const hours: DayHours[] = [
  { day: 'Monday', short: 'Mon', open: '07:30', close: '16:30', label: '7:30 am – 4:30 pm' },
  { day: 'Tuesday', short: 'Tue', open: '07:30', close: '16:30', label: '7:30 am – 4:30 pm' },
  { day: 'Wednesday', short: 'Wed', open: '10:00', close: '19:00', label: '10:00 am – 7:00 pm' },
  { day: 'Thursday', short: 'Thu', open: '07:30', close: '16:30', label: '7:30 am – 4:30 pm' },
  { day: 'Friday', short: 'Fri', open: '08:00', close: '13:00', label: '8:00 am – 1:00 pm' },
  { day: 'Saturday', short: 'Sat', open: null, close: null, label: 'Closed' },
  { day: 'Sunday', short: 'Sun', open: null, close: null, label: 'Closed' },
]

export const hoursSummary = 'Mon, Tue & Thu 7:30–4:30 · Wed 10–7 · Fri 8–1 · Sat & Sun closed'

export const emergencyPolicy =
  'If you have a toothache, a broken tooth or swelling, call us as soon as we open. We keep time free every weekday for same-day emergencies. When we are closed, our voicemail tells you what to do next, and for trouble breathing or swallowing, call 911.'

export type Person = {
  id: string
  name: string
  short: string
  role: string
  credential?: string
  fact: string
}

export const team: Person[] = [
  { id: 'brackenbury', name: 'Dr. Isolde Brackenbury', short: 'Dr. Brackenbury', role: 'Dentist', credential: 'DDS', fact: 'Likes to explain every step before she starts. Spends weekends at the community garden.' },
  { id: 'fenwright', name: 'Dr. Cormac Fenwright', short: 'Dr. Fenwright', role: 'Dentist', credential: 'DDS', fact: 'Sees most of our youngest patients. Coaches a little-league team in the spring.' },
  { id: 'gorsewick', name: 'Philippa Gorsewick', short: 'Philippa', role: 'Hygienist', credential: 'RDH', fact: 'Gentle cleanings and honest advice. Keeps a jar of sugar-free mints at her chair.' },
  { id: 'thornacre', name: 'Rosalind Thornacre', short: 'Rosalind', role: 'Front desk', fact: 'Answers the phone, books your visits and checks your benefits before you arrive.' },
]
