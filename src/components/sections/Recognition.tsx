import { useRef } from 'react'
import { Award, ExternalLink, Trophy } from 'lucide-react'
import { SectionHeading } from '@/components/SectionHeading'
import { certifications, hackathons, karate } from '@/data/portfolio'
import { useReveal } from '@/lib/reveal'

export function Recognition() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  return (
    <section ref={ref} id="recognition" aria-labelledby="recognition-title" className="grain scroll-mt-4 px-6 py-24 md:px-10 md:py-32">
      <SectionHeading id="recognition-title" eyebrow="Recognition" title="Achievements and certifications." />
      <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-3">
        <div data-reveal className="rounded-3xl bg-ocean-deep p-7 text-white lg:row-span-2">
          <Trophy className="h-7 w-7 text-sun" aria-hidden="true" />
          <h3 className="mt-4 font-heading text-2xl font-semibold">World Karate Championships</h3>
          <p className="mt-3 text-white/90">{karate.summary}</p>
          <p className="mt-6 font-heading text-5xl font-semibold">1 <span className="text-2xl font-normal text-white/85">silver</span></p>
          <p className="font-heading text-5xl font-semibold">2 <span className="text-2xl font-normal text-white/85">bronze</span></p>
        </div>
        <div data-reveal className="rounded-3xl bg-white p-7 ring-1 ring-ocean/10 lg:col-span-2">
          <h3 className="flex items-center gap-3 font-heading text-xl font-semibold text-ocean-ink">
            <Trophy className="h-5 w-5 text-coral-deep" aria-hidden="true" /> Hackathons
          </h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-soft marker:text-coral">
            {hackathons.map((h) => <li key={h}>{h}</li>)}
          </ul>
        </div>
        <div data-reveal className="rounded-3xl bg-white p-7 ring-1 ring-ocean/10 lg:col-span-2">
          <h3 className="flex items-center gap-3 font-heading text-xl font-semibold text-ocean-ink">
            <Award className="h-5 w-5 text-coral-deep" aria-hidden="true" /> Certifications and courses
          </h3>
          <ul className="mt-4 divide-y divide-ocean/10">
            {certifications.map((c) => (
              <li key={c.name} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span>
                  <span className="font-medium text-ocean-ink">{c.name}</span>
                  <span className="text-ink-soft"> · {c.issuer}{c.year ? `, ${c.year}` : ''}</span>
                </span>
                {c.href && (
                  <a href={c.href} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ocean underline-offset-4 hover:underline">
                    View certificate<span className="sr-only"> for {c.name}</span> <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
