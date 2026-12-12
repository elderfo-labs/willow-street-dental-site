import { HoursTable } from '@/components/HoursTable'
import { Page } from '@/components/Page'
import { emergencyPolicy } from '@/content/practice'

export default function Hours() {
  return (
    <Page route="hours" title="Hours" intro="Our opening hours, and what to do when we are closed.">
      <HoursTable />
      <section aria-labelledby="emergencies" className="mt-10 max-w-2xl rounded-xl border border-willow-200 bg-willow-50 p-5">
        <h2 id="emergencies" className="font-semibold text-willow-900">When we are closed</h2>
        <p className="mt-2">{emergencyPolicy}</p>
      </section>
    </Page>
  )
}
