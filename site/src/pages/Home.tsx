import { Link } from 'react-router'
import { BookingLine } from '@/components/BookingLine'
import { Page } from '@/components/Page'
import { home } from '@/content/home'
import { hoursSummary, practice } from '@/content/practice'

export default function Home() {
  const { address } = practice
  return (
    <Page route="" title={home.title} intro={home.intro}>
      <section aria-labelledby="book" className="rounded-xl bg-white p-6 shadow-sm">
        <h2 id="book" className="text-xl font-semibold">{home.bookingLead}</h2>
        <div className="mt-4">
          <BookingLine />
        </div>
        <p className="mt-4 text-sm">
          {address.street}, {address.city}, {address.state} {address.zip} · {hoursSummary}
        </p>
      </section>
      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {home.highlights.map((h) => (
          <li key={h.title} className="rounded-xl border border-willow-200 bg-willow-50 p-5">
            <h2 className="font-semibold text-willow-900">{h.title}</h2>
            <p className="mt-2">{h.text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-10">
        New here? Read <Link to="/new-patients" className="text-willow-700 underline">what to expect at your first visit</Link>.
      </p>
    </Page>
  )
}
