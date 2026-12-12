import { Link } from 'react-router'
import { Page } from '@/components/Page'

export default function NotFound() {
  return (
    <Page route="not-found" title="Page not found" intro="We could not find the page you were looking for.">
      <p>
        Go back to the <Link to="/" className="text-willow-700 underline">home page</Link>.
      </p>
    </Page>
  )
}
