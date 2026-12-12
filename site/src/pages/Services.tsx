import { BookingLine } from '@/components/BookingLine'
import { Page } from '@/components/Page'
import { services } from '@/content/services'

export default function Services() {
  return (
    <Page route="services" title={services.title} intro={services.intro}>
      <ul className="grid gap-6 md:grid-cols-2">
        {services.items.map((s) => (
          <li key={s.name} className="rounded-xl border border-willow-200 bg-white p-5">
            <h2 className="font-semibold text-willow-900">{s.name}</h2>
            <p className="mt-2">{s.text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-10">
        <BookingLine />
      </div>
    </Page>
  )
}
