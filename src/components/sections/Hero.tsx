import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, Download } from 'lucide-react'
import { BeachCanvas } from '@/components/BeachCanvas'
import { GithubIcon, LinkedinIcon } from '@/components/BrandIcons'
import { Button as MovingBorderButton } from '@/components/ui/moving-border'
import { TextGenerateEffect } from '@/components/ui/text-generate-effect'
import { profile } from '@/data/portfolio'
import { prefersReducedMotion } from '@/lib/motion'

gsap.registerPlugin(ScrollTrigger, useGSAP)

function Letters({ text }: { text: string }) {
  return (
    <span className="-mr-[0.1em] inline-block overflow-hidden pr-[0.1em] pb-[0.12em] align-bottom" aria-hidden="true">
      {[...text].map((ch, i) => (
        <span key={i} data-letter className="inline-block will-change-transform">
          {ch}
        </span>
      ))}
    </span>
  )
}

export function Hero() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      // Entrance: letters rise like a swell, then the rest follows.
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
      tl.from('[data-letter]', { yPercent: 115, rotate: 6, duration: 1.1, stagger: { each: 0.045, from: 'start' } })
        .from('[data-hero-fade]', { autoAlpha: 0, y: 24, duration: 0.8, stagger: 0.12 }, '-=0.6')

      // Rotating roles: one pass through the list, then settle on the first.
      const roles = gsap.utils.toArray<HTMLElement>('[data-role]')
      gsap.set(roles.slice(1), { yPercent: 100, autoAlpha: 0 })
      const rot = gsap.timeline({ delay: 2.2 })
      roles.forEach((el, i) => {
        const next = roles[(i + 1) % roles.length]
        rot.to(el, { yPercent: -100, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, '+=1.8')
           .fromTo(next, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out' }, '<0.25')
      })

      // Scroll-linked: copy drifts up and fades as the sun sets.
      gsap.to('[data-hero-copy]', {
        yPercent: -18,
        autoAlpha: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.5 },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="home" aria-labelledby="hero-name" className="relative isolate flex min-h-svh items-center overflow-hidden">
      <BeachCanvas heroId="home" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_50%,rgba(251,245,234,0.72),rgba(251,245,234,0.2)_38%,transparent_58%)]" aria-hidden="true" />

      <div data-hero-copy className="relative z-10 mx-auto w-full max-w-6xl px-6 pt-24 pb-32 md:px-10">
        <p data-hero-fade className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/75 px-3.5 py-1.5 text-sm font-medium text-ocean-deep shadow-sm backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-coral" aria-hidden="true" />
          {profile.location}
        </p>

        <h1 id="hero-name" className="font-heading text-[clamp(3.4rem,11vw,9rem)] leading-[0.9] font-semibold tracking-[-0.03em] text-ocean-ink">
          <span className="sr-only">{profile.name}</span>
          <Letters text={profile.firstName} />
          <br />
          <span className="text-ocean-deep italic">
            <Letters text={profile.lastName} />
          </span>
        </h1>

        <p data-hero-fade className="mt-6 text-lg font-medium text-ocean-deep md:text-xl">
          <span className="sr-only">{profile.roles.join(', ')}</span>
          <span aria-hidden="true" className="relative inline-grid h-[1.9em] overflow-hidden align-bottom">
            {profile.roles.map((r) => (
              <span key={r} data-role className="col-start-1 row-start-1 self-center justify-self-start rounded-full bg-ocean-deep px-3.5 py-0.5 leading-normal whitespace-nowrap text-white">
                {r}
              </span>
            ))}
          </span>
        </p>

        <TextGenerateEffect
          words={profile.intro}
          delay={0.9}
          className="mt-6 max-w-xl text-lg leading-relaxed text-ocean-ink max-md:-mx-3 max-md:rounded-2xl max-md:bg-white/75 max-md:px-3 max-md:py-2 max-md:backdrop-blur-sm md:text-xl"
        />

        <div data-hero-fade className="mt-10 flex flex-wrap items-center gap-4">
          <MovingBorderButton as="a" href="#projects" borderRadius="999px" duration={4000}>
            Explore projects <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </MovingBorderButton>
          <a
            href={profile.resume}
            download
            className="inline-flex h-14 items-center gap-2 rounded-full bg-white px-6 font-medium text-ocean-deep shadow-sm ring-1 ring-ocean/20 transition hover:bg-sand-light"
          >
            <Download className="h-4 w-4" aria-hidden="true" /> Download résumé
          </a>
          <div className="flex items-center gap-2">
            <a href={profile.github} className="grid h-12 w-12 place-items-center rounded-full bg-white/80 text-ocean-ink transition hover:bg-white" aria-label="GitHub profile">
              <GithubIcon className="h-5 w-5" />
            </a>
            <a href={profile.linkedin} className="grid h-12 w-12 place-items-center rounded-full bg-white/80 text-ocean-ink transition hover:bg-white" aria-label="LinkedIn profile">
              <LinkedinIcon className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
