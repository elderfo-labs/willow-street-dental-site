import { BookingLine } from '@/components/BookingLine'
import { Page } from '@/components/Page'
import { newPatients } from '@/content/newPatients'

export default function NewPatients() {
  return (
    <Page route="new-patients" title={newPatients.title} intro={newPatients.intro}>
      <ol className="grid gap-6 md:grid-cols-2">
        {newPatients.steps.map((s, i) => (
          <li key={s.title} className="rounded-xl border border-willow-200 bg-white p-5">
            <h2 className="font-semibold text-willow-900">
              {i + 1}. {s.title}
            </h2>
            <p className="mt-2">{s.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10">
        <BookingLine />
      </div>
    </Page>
  )
}
