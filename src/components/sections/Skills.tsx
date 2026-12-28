import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { Code2, Cpu, Server, Globe, Users } from 'lucide-react'
import { SectionHeading } from '@/components/SectionHeading'
import { skills } from '@/data/portfolio'
import { prefersReducedMotion } from '@/lib/motion'
import { useReveal } from '@/lib/reveal'

const icons = [Code2, Cpu, Server, Globe, Users]

export function Skills() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.utils.toArray<HTMLElement>('[data-skill-group]').forEach((g) => {
        gsap.from(g.querySelectorAll('[data-chip]'), {
          autoAlpha: 0, y: 14, scale: 0.9, duration: 0.5, ease: 'back.out(2)', stagger: 0.04,
          scrollTrigger: { trigger: g, start: 'top 85%', once: true },
        })
      })
    },
    { scope: ref },
  )
  return (
    <section ref={ref} id="skills" aria-labelledby="skills-title" className="scroll-mt-4 bg-foam px-6 py-24 md:px-10 md:py-32">
      <SectionHeading id="skills-title" eyebrow="Skills" title="The toolkit." />
      <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2 lg:grid-cols-3">
        {skills.map((s, i) => {
          const Icon = icons[i % icons.length]
          return (
            <div key={s.group} data-skill-group className="rounded-3xl bg-white p-6 ring-1 ring-ocean/10">
              <h3 className="flex items-center gap-3 font-heading text-xl font-semibold text-ocean-ink">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-foam text-ocean-deep" aria-hidden="true"><Icon className="h-5 w-5" /></span>
                {s.group}
              </h3>
              <ul className="mt-5 flex flex-wrap gap-2">
                {s.items.map((it) => (
                  <li key={it} data-chip className="rounded-full bg-sand-light px-3 py-1.5 text-sm font-medium text-ocean-deep ring-1 ring-ocean/15">{it}</li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
