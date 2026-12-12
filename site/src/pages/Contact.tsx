import { BookingLine } from '@/components/BookingLine'
import { Page } from '@/components/Page'
import { emergencyPolicy, practice } from '@/content/practice'

export default function Contact() {
  const { address } = practice
  return (
    <Page route="contact" title="Contact" intro="Call or text us to book a visit or ask a question.">
      <BookingLine />
      <dl className="mt-8 grid max-w-2xl gap-4 sm:grid-cols-[10rem_1fr]">
        <dt className="font-semibold">Phone and text</dt>
        <dd><a href={practice.phone.tel} className="text-willow-700 underline">{practice.phone.display}</a></dd>
        <dt className="font-semibold">Email</dt>
        <dd><a href={`mailto:${practice.email}`} className="text-willow-700 underline">{practice.email}</a></dd>
        <dt className="font-semibold">Address</dt>
        <dd>
          {address.street}
          <br />
          {address.city}, {address.state} {address.zip}
        </dd>
      </dl>
      <section aria-labelledby="emergencies" className="mt-10 max-w-2xl rounded-xl border border-willow-200 bg-willow-50 p-5">
        <h2 id="emergencies" className="font-semibold text-willow-900">Dental emergencies</h2>
        <p className="mt-2">{emergencyPolicy}</p>
      </section>
    </Page>
  )
}
