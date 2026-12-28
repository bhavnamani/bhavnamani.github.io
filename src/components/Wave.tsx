import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const PATH = 'M0 40 C 120 10 240 10 360 40 S 600 70 720 40 S 960 10 1080 40 S 1320 70 1440 40 S 1680 10 1800 40 S 2040 70 2160 40 S 2400 10 2520 40 S 2760 70 2880 40 V 100 H 0 Z'

/** Decorative wave divider; its two layers drift sideways as you scroll. */
export function Wave({ fill, back, className }: { fill: string; back?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const opts = { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
      gsap.fromTo('[data-wave-front]', { xPercent: 0 }, { xPercent: -25, ease: 'none', scrollTrigger: opts })
      gsap.fromTo('[data-wave-back]', { xPercent: -25 }, { xPercent: 0, ease: 'none', scrollTrigger: opts })
    },
    { scope: ref },
  )
  return (
    <div ref={ref} aria-hidden="true" className={cn('pointer-events-none relative h-16 w-full overflow-hidden md:h-24', className)}>
      {back && (
        <svg data-wave-back viewBox="0 0 2880 100" preserveAspectRatio="none" className="absolute bottom-2 left-0 h-full w-[200%] opacity-60">
          <path d={PATH} fill={back} />
        </svg>
      )}
      <svg data-wave-front viewBox="0 0 2880 100" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%]">
        <path d={PATH} fill={fill} />
      </svg>
    </div>
  )
}
