import { hours } from '@/content/practice'

export function HoursTable() {
  return (
    <table className="w-full max-w-md text-left">
      <caption className="sr-only">Opening hours</caption>
      <tbody>
        {hours.map((h) => (
          <tr key={h.day} className="border-b border-willow-200">
            <th scope="row" className="py-2 pr-4 font-medium">{h.day}</th>
            <td className="py-2">{h.label}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
