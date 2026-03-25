import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: About,
})

function About() {
  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">About</p>
        <h1 className="display-title mb-3 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          A lean baseline for building Tomato Clock.
        </h1>
        <p className="m-0 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          The starter boilerplate has been trimmed down and replaced with a
          working engineering baseline: consistent scripts, test setup, CI, and
          a static health asset. The UI layer stays independent from server-only
          route logic, so you can keep iterating as a frontend-first app.
        </p>
      </section>
    </main>
  )
}
