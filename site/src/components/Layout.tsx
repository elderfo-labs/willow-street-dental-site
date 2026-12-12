import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { routes } from '@/routes'
import { hoursSummary, practice } from '@/content/practice'
import { FictionalNotice } from './FictionalNotice'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function Layout() {
  const { pathname } = useLocation()
  const current = pathname.replace(/^\/+|\/+$/g, '')
  const { address } = practice
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <FictionalNotice />
      <header className="border-b border-willow-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <Link to="/" className="font-serif text-2xl font-semibold text-willow-900">
            {practice.name}
          </Link>
          <nav aria-label="Main">
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {routes.map((r) => (
                <li key={r.path}>
                  <Link
                    to={`/${r.path}`}
                    aria-current={current === r.path ? 'page' : undefined}
                    className="text-willow-700 underline-offset-4 hover:underline aria-[current=page]:font-semibold aria-[current=page]:underline"
                  >
                    {r.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <Outlet />
      <footer className="mt-auto border-t border-willow-200 bg-willow-50">
        <div className="mx-auto grid max-w-5xl gap-4 px-4 py-6 text-sm md:grid-cols-3">
          <p>
            <span className="font-semibold">{practice.name}</span>
            <br />
            {address.street}
            <br />
            {address.city}, {address.state} {address.zip}
          </p>
          <p>
            Call or text <a href={practice.phone.tel} className="text-willow-700 underline">{practice.phone.display}</a>
            <br />
            <a href={`mailto:${practice.email}`} className="text-willow-700 underline">{practice.email}</a>
          </p>
          <p>{hoursSummary}</p>
        </div>
      </footer>
    </div>
  )
}
