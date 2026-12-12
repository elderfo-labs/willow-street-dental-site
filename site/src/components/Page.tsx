import { useEffect, type ReactNode } from 'react'
import { practice } from '@/content/practice'

export function Page({ route, title, intro, children }: { route: string; title: string; intro?: string; children?: ReactNode }) {
  useEffect(() => {
    document.title = route === '' ? `${practice.name} (fictional)` : `${title} · ${practice.name} (fictional)`
  }, [route, title])
  return (
    <main data-route={route} className="mx-auto w-full max-w-5xl px-4 py-10">
      <h1 className="font-serif text-3xl font-semibold text-willow-900 md:text-4xl">{title}</h1>
      {intro && <p className="mt-3 max-w-2xl text-lg text-ink/80">{intro}</p>}
      <div className="mt-8">{children}</div>
    </main>
  )
}
