import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/** Starts Lenis and drives it from GSAP's ticker so ScrollTrigger stays in sync. Returns a cleanup. */
export function startSmoothScroll(): () => void {
  lenis = new Lenis({
    duration: 1.1,
    anchors: { offset: 0 },
    // Native touch scrolling stays responsive on phones.
    syncTouch: false,
  })
  const onScroll = () => ScrollTrigger.update()
  lenis.on('scroll', onScroll)
  const tick = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.off('scroll', onScroll)
    lenis?.destroy()
    lenis = null
  }
}

/** Pause smooth scrolling (e.g. while a modal is open). Safe to call when Lenis is off. */
export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
  }
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el)
  else el.scrollIntoView({ behavior: 'smooth' })
}
