import type { ComponentType } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from '@/components/Layout'
import Contact from '@/pages/Contact'
import Home from '@/pages/Home'
import Hours from '@/pages/Hours'
import Insurance from '@/pages/Insurance'
import NewPatients from '@/pages/NewPatients'
import NotFound from '@/pages/NotFound'
import Services from '@/pages/Services'
import Team from '@/pages/Team'
import { routes } from '@/routes'

const pages: Record<string, ComponentType> = {
  '': Home,
  services: Services,
  team: Team,
  'new-patients': NewPatients,
  insurance: Insurance,
  contact: Contact,
  hours: Hours,
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Routes>
        <Route element={<Layout />}>
          {routes.map(({ path }) => {
            const PageComponent = pages[path] ?? NotFound
            return path === '' ? <Route key="home" index element={<PageComponent />} /> : <Route key={path} path={path} element={<PageComponent />} />
          })}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
