import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { RefObject } from 'react'
import { prefersReducedMotion } from './motion'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/**
 * Scroll-triggered reveal for elements marked [data-reveal] inside `scope`.
 * Content is visible by default; GSAP only animates *from* hidden, so if GSAP
 * fails nothing stays invisible. Only plain wrapper elements are targeted —
 * never elements Motion animates. The transform is cleared afterwards so a
 * revealed wrapper never becomes the containing block of a fixed-position modal.
 */
export function useReveal(scope: RefObject<HTMLElement | null>, opts: { stagger?: number; y?: number } = {}) {
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const els = gsap.utils.toArray<HTMLElement>('[data-reveal]', scope.current)
      if (!els.length) return
      ScrollTrigger.batch(els, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { autoAlpha: 0, y: opts.y ?? 36 },
            { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: opts.stagger ?? 0.09, overwrite: true, clearProps: 'transform' },
          ),
      })
    },
    { scope },
  )
}
