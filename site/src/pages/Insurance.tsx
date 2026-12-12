import { Page } from '@/components/Page'
import { insurance } from '@/content/insurance'

export default function Insurance() {
  return (
    <Page route="insurance" title={insurance.title} intro={insurance.intro}>
      <section aria-labelledby="plans" className="rounded-xl bg-white p-6 shadow-sm">
        <h2 id="plans" className="font-semibold text-willow-900">{insurance.plansLead}</h2>
        <ul className="mt-3 list-disc pl-6">
          {insurance.plans.map((plan) => (
            <li key={plan}>{plan}</li>
          ))}
        </ul>
      </section>
      <div className="mt-8 max-w-2xl space-y-4">
        <p>{insurance.otherPlans}</p>
        <p>{insurance.noInsurance}</p>
        <p>{insurance.payment}</p>
      </div>
    </Page>
  )
}
