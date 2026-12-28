import { useRef } from 'react'
import { BrainCircuit, GraduationCap, Medal, Microscope, Waves } from 'lucide-react'
import { BentoGrid, BentoGridItem } from '@/components/ui/bento-grid'
import { SectionHeading } from '@/components/SectionHeading'
import { education, internship, karate, profile } from '@/data/portfolio'
import { useReveal } from '@/lib/reveal'

const interests = ['Deep learning', 'Computer vision', 'Full-stack applications', 'ML in real-world products']

const Icon = ({ children }: { children: React.ReactNode }) => (
  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-foam text-ocean-deep" aria-hidden="true">{children}</span>
)

export function About() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  return (
    <section ref={ref} id="about" aria-labelledby="about-title" className="grain scroll-mt-4 px-6 py-24 md:px-10 md:py-32">
      <SectionHeading id="about-title" eyebrow="About" title="Building models that leave the notebook." intro={profile.about} />
      <BentoGrid>
        <BentoGridItem
          className="md:col-span-2"
          icon={<Icon><BrainCircuit className="h-5 w-5" /></Icon>}
          title="Career focus"
          description={
            <>
              <p>{profile.headline}. {profile.intro}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technical interests">
                {interests.map((i) => (
                  <li key={i} className="rounded-full bg-sand-light px-3 py-1 text-sm text-ocean-deep ring-1 ring-ocean/15">{i}</li>
                ))}
              </ul>
            </>
          }
        />
        <BentoGridItem
          icon={<Icon><GraduationCap className="h-5 w-5" /></Icon>}
          title="Education"
          description={
            <>
              <p className="font-heading text-5xl font-semibold text-ocean-deep">{education.cgpa}<span className="ml-1 font-sans text-base font-normal text-ink-soft">CGPA</span></p>
              <p className="mt-2">{education.degree}</p>
              <p className="text-ink-soft">{education.school} · {education.dates}</p>
            </>
          }
        />
        <BentoGridItem
          icon={<Icon><Microscope className="h-5 w-5" /></Icon>}
          title="Research internship"
          description={
            <>
              <p>{internship.role}, {internship.org}. {internship.dates}.</p>
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {internship.stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse rounded-2xl bg-foam p-3">
                    <dt className="text-xs leading-snug text-ink-soft">{s.label}</dt>
                    <dd className="font-heading text-2xl font-semibold text-ocean-deep">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          }
        />
        <BentoGridItem
          icon={<Icon><Waves className="h-5 w-5" /></Icon>}
          title="Professional background"
          description={
            <p>
              Hands-on with Python, PyTorch, Scikit-learn and OpenCV — from training and optimizing neural networks on multi-GPU setups to
              shipping full-stack apps with FastAPI, Flask and React.
            </p>
          }
        />
        <BentoGridItem
          className="bg-ocean-deep text-white ring-0 [&_h3]:text-white [&_div]:text-white/90"
          icon={<span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-sun" aria-hidden="true"><Medal className="h-5 w-5" /></span>}
          title="Off the screen: karate"
          description={
            <>
              <p>{karate.summary}</p>
              <ul className="mt-4 flex gap-3" aria-label="Medals: 1 silver, 2 bronze">
                {karate.medals.map((m, i) => (
                  <li key={i} className="flex flex-col items-center gap-1 text-xs capitalize">
                    <span aria-hidden="true" className={m === 'silver' ? 'h-10 w-10 rounded-full bg-[#cfd3da] ring-4 ring-white/15' : 'h-10 w-10 rounded-full bg-[#c58a5a] ring-4 ring-white/15'} />
                    {m}
                  </li>
                ))}
              </ul>
            </>
          }
        />
      </BentoGrid>
    </section>
  )
}
