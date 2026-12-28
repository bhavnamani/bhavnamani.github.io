import { useRef } from 'react'
import { Download, Mail } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/BrandIcons'
import { SectionHeading } from '@/components/SectionHeading'
import { Wave } from '@/components/Wave'
import { profile } from '@/data/portfolio'
import { useReveal } from '@/lib/reveal'

const YEAR = new Date().getFullYear()

export function Contact() {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)
  const link = 'inline-flex h-12 items-center gap-2 rounded-full bg-white/10 px-5 font-medium text-white ring-1 ring-white/25 transition hover:bg-white/20'
  return (
    <>
      <Wave fill="#0b4f6c" back="#3fb8af" className="-mb-px bg-sand" />
      <section ref={ref} id="contact" aria-labelledby="contact-title" className="scroll-mt-4 bg-ocean-deep px-6 pt-16 pb-36 text-white md:px-10 md:pt-20">
        <SectionHeading id="contact-title" light eyebrow="Contact" title="Let’s talk." intro="Happy to talk about machine learning, computer vision and full-stack projects." />
        <div data-reveal className="mx-auto max-w-6xl">
          <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-3 font-heading text-[clamp(1.4rem,4.5vw,3.25rem)] font-semibold break-all text-white underline decoration-sun decoration-2 underline-offset-8 hover:text-sun">
            <Mail className="h-[0.8em] w-[0.8em] shrink-0" aria-hidden="true" />
            {profile.email}
          </a>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href={profile.github} className={link}><GithubIcon className="h-5 w-5" /> GitHub</a>
            <a href={profile.linkedin} className={link}><LinkedinIcon className="h-5 w-5" /> LinkedIn</a>
            <a href={profile.resume} download className="inline-flex h-12 items-center gap-2 rounded-full bg-sun px-5 font-semibold text-ocean-ink transition hover:bg-white">
              <Download className="h-5 w-5" aria-hidden="true" /> Download résumé
            </a>
          </div>
        </div>
        <footer className="mx-auto mt-24 max-w-6xl border-t border-white/15 pt-6 text-sm text-white/75">
          © {YEAR} {profile.name} · {profile.location}
        </footer>
      </section>
    </>
  )
}
