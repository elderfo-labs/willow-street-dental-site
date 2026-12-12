import { Page } from '@/components/Page'
import { team } from '@/content/practice'

const initials = (name: string) =>
  name
    .replace(/^Dr\.\s+/, '')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')

export default function Team() {
  return (
    <Page route="team" title="Our team" intro="Meet the small team you will see at every visit.">
      <ul className="grid gap-6 sm:grid-cols-2">
        {team.map((p) => (
          <li key={p.id} className="flex gap-4 rounded-xl border border-willow-200 bg-white p-5">
            <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-willow-100 font-serif text-xl font-semibold text-willow-700">
              {initials(p.name)}
            </span>
            <div>
              <h2 className="font-semibold text-willow-900">
                {p.name}
                {p.credential && `, ${p.credential}`}
              </h2>
              <p className="text-sm text-willow-700">{p.role}</p>
              <p className="mt-2">{p.fact}</p>
            </div>
          </li>
        ))}
      </ul>
    </Page>
  )
}
