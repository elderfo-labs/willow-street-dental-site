import { practice } from '@/content/practice'

export function BookingLine() {
  return (
    <p className="flex flex-wrap gap-3">
      <a href={practice.phone.tel} className="rounded-md bg-willow-700 px-4 py-2 font-semibold text-white hover:bg-willow-900">
        Call {practice.phone.display}
      </a>
      <a href={practice.phone.sms} className="rounded-md border border-willow-700 px-4 py-2 font-semibold text-willow-700 hover:bg-willow-100">
        Text us
      </a>
    </p>
  )
}
