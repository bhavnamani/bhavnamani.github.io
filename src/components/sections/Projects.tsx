import { useRef } from 'react'
import { ArrowUpRight, Hand, Dna, ShieldCheck } from 'lucide-react'
import { CardBody, CardContainer, CardItem } from '@/components/ui/3d-card'
import { Modal, ModalBody, ModalContent, ModalFooter, ModalTrigger } from '@/components/ui/animated-modal'
import { SectionHeading } from '@/components/SectionHeading'
import { GithubIcon } from '@/components/BrandIcons'
import { profile, projects, type Project } from '@/data/portfolio'
import { useReveal } from '@/lib/reveal'

const art: Record<string, { icon: React.ReactNode; bg: string }> = {
  cryptonex: { icon: <ShieldCheck className="h-12 w-12" />, bg: 'from-[#0b4f6c] via-[#12708c] to-[#3fb8af]' },
  genecode: { icon: <Dna className="h-12 w-12" />, bg: 'from-[#f07a52] via-[#ffb26b] to-[#ffe0b0]' },
  gestures: { icon: <Hand className="h-12 w-12" />, bg: 'from-[#3fb8af] via-[#8fd6cc] to-[#e6f6f3]' },
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Technology stack">
      {items.map((t) => (
        <li key={t} className="rounded-full bg-sand-light px-3 py-1 text-xs font-medium text-ocean-deep ring-1 ring-ocean/15">{t}</li>
      ))}
    </ul>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const a = art[project.id]
  const titleId = `project-${project.id}-title`
  return (
    <Modal>
      <CardContainer containerClassName="h-full" className="h-full w-full">
        <CardBody className="relative flex h-full w-full flex-col rounded-3xl bg-white p-5 shadow-[0_24px_60px_-34px_rgba(11,79,108,0.7)] ring-1 ring-ocean/10">
          <CardItem translateZ={50} className={`relative grid h-40 w-full place-items-center overflow-hidden rounded-2xl bg-gradient-to-br ${a.bg} text-white`} aria-hidden="true">
            <span className="absolute -bottom-6 left-0 h-16 w-[140%] rounded-[50%] bg-white/20" />
            <span className="absolute -bottom-10 -left-10 h-16 w-[140%] rounded-[50%] bg-white/15" />
            {a.icon}
          </CardItem>
          <CardItem translateZ={30} as="p" className="mt-5 text-xs font-semibold tracking-[0.14em] text-coral-deep uppercase">{project.category}</CardItem>
          <CardItem translateZ={40} as="h3" className="mt-1 font-heading text-2xl font-semibold text-ocean-ink">{project.name}</CardItem>
          <CardItem translateZ={30} as="p" className="text-sm font-medium text-ocean-deep">{project.tagline}</CardItem>
          <CardItem translateZ={20} as="p" className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{project.summary}</CardItem>
          <CardItem translateZ={20} className="mt-4"><Tags items={project.stack} /></CardItem>
          <div className="mt-auto pt-6">
            <CardItem translateZ={40}>
              <ModalTrigger label={`Details: ${project.name}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-ocean-deep px-5 text-sm font-medium text-white hover:bg-ocean">
                Details <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </ModalTrigger>
            </CardItem>
          </div>
        </CardBody>
      </CardContainer>

      <ModalBody labelledBy={titleId}>
        <div className={`relative grid h-36 shrink-0 place-items-center bg-gradient-to-br ${a.bg} text-white md:h-44`} aria-hidden="true">{a.icon}</div>
        <ModalContent>
          <p className="text-xs font-semibold tracking-[0.14em] text-coral-deep uppercase">{project.category}</p>
          <h3 id={titleId} className="mt-1 font-heading text-3xl font-semibold text-ocean-ink">{project.name}</h3>
          <p className="font-medium text-ocean-deep">{project.tagline}</p>
          <p className="mt-4 leading-relaxed text-ink-soft">{project.summary}</p>
          {project.stats && (
            <dl className="mt-6 grid grid-cols-3 gap-3">
              {project.stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse rounded-2xl bg-foam p-3 text-center">
                  <dt className="text-xs text-ink-soft">{s.label}</dt>
                  <dd className="font-heading text-3xl font-semibold text-ocean-deep">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <h4 className="mt-7 mb-2 font-semibold text-ocean-ink">Key features</h4>
          <ul className="list-disc space-y-2 pl-5 text-ink-soft marker:text-coral">
            {project.features.map((f) => <li key={f}>{f}</li>)}
          </ul>
          <h4 className="mt-7 mb-3 font-semibold text-ocean-ink">Built with</h4>
          <Tags items={project.stack} />
        </ModalContent>
        <ModalFooter>
          {project.links.map((l) => (
            <a key={l.href} href={l.href} className="inline-flex h-11 items-center gap-2 rounded-full bg-ocean-deep px-5 text-sm font-medium text-white">{l.label}</a>
          ))}
          <a href={profile.github} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-ocean-deep ring-1 ring-ocean/20">
            <GithubIcon className="h-4 w-4" /> More on GitHub
          </a>
        </ModalFooter>
      </ModalBody>
    </Modal>
  )
}

export function Projects() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref, { stagger: 0.14, y: 60 })
  return (
    <section ref={ref} id="projects" aria-labelledby="projects-title" className="scroll-mt-4 bg-sand-light px-6 py-24 md:px-10 md:py-32">
      <SectionHeading id="projects-title" eyebrow="Projects" title="Things I’ve built." intro="From post-quantum security tooling to real-time computer vision. Open a card for the details." />
      <ul className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <li key={p.id} data-reveal className="h-full">
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>
    </section>
  )
}
