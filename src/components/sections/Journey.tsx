import { useRef } from 'react'
import { Timeline } from '@/components/ui/timeline'
import { SectionHeading } from '@/components/SectionHeading'
import { education, timeline } from '@/data/portfolio'
import { useReveal } from '@/lib/reveal'

export function Journey() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref, { y: 28 })
  const data = timeline.map((m) => ({
    title: m.date,
    content: (
      <article data-reveal className="rounded-3xl bg-white p-6 shadow-[0_18px_40px_-30px_rgba(11,79,108,0.6)] ring-1 ring-ocean/10 md:p-8">
        <h4 className="font-heading text-2xl font-semibold text-ocean-ink">{m.title}</h4>
        <p className="mt-1 text-sm font-medium text-ocean-deep">{m.place}</p>
        {m.body && <p className="mt-3 text-ink-soft">{m.body}</p>}
        {m.points && (
          <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-soft marker:text-coral">
            {m.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
        )}
      </article>
    ),
  }))

  return (
    <section ref={ref} id="journey" aria-labelledby="journey-title" className="grain scroll-mt-4 px-6 py-24 md:px-10 md:py-32">
      <SectionHeading id="journey-title" eyebrow="Journey" title="Education and milestones." intro={`${education.degree} at ${education.school}, ${education.place}.`} />
      <Timeline data={data} />
      <div data-reveal className="mx-auto mt-6 max-w-6xl rounded-3xl bg-sand-light p-6 ring-1 ring-ocean/10 md:p-8">
        <h3 className="font-heading text-xl font-semibold text-ocean-ink">Coursework</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {education.coursework.map((c) => (
            <li key={c} className="rounded-full bg-white px-3 py-1 text-sm text-ocean-deep ring-1 ring-ocean/15">{c}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
