import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Pause, Play } from 'lucide-react'
import type { BeachScene } from '@/three/beach-scene'
import { prefersReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

/**
 * Full-bleed 3D beach behind the hero. Three.js is loaded lazily; until it is
 * ready (or if WebGL is unavailable) a CSS painting of the same scene shows.
 * Scrolling through the hero turns the afternoon into a sunset.
 */
export function BeachCanvas({ heroId }: { heroId: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<BeachScene | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [paused, setPaused] = useState(() => prefersReducedMotion())
  const pausedRef = useRef(paused)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    const canvas = canvasRef.current
    const hero = document.getElementById(heroId)
    if (!canvas || !hero) return

    import('@/three/beach-scene')
      .then(({ createBeachScene }) => {
        if (disposed) return
        const reduced = prefersReducedMotion()
        const lowPower = window.matchMedia('(max-width: 767px)').matches || (navigator.hardwareConcurrency ?? 8) <= 4
        let scene: BeachScene
        try {
          scene = createBeachScene(canvas, { reducedMotion: reduced, lowPower })
        } catch {
          setFailed(true)
          return
        }
        sceneRef.current = scene
        setReady(true)

        let visible = true
        const sync = () => scene.setAnimating(visible && !document.hidden && !pausedRef.current)
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting
          sync()
        })
        io.observe(hero)
        document.addEventListener('visibilitychange', sync)

        const onPointer = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse') return
          scene.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1))
        }
        window.addEventListener('pointermove', onPointer, { passive: true })

        const st = ScrollTrigger.create({
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: reduced ? false : 0.6,
          onUpdate: (self) => scene.setProgress(self.progress),
        })

        sync()
        cleanup = () => {
          st.kill()
          io.disconnect()
          document.removeEventListener('visibilitychange', sync)
          window.removeEventListener('pointermove', onPointer)
          scene.dispose()
          sceneRef.current = null
        }
      })
      .catch(() => setFailed(true))

    return () => {
      disposed = true
      cleanup()
    }
  }, [heroId])

  useEffect(() => {
    sceneRef.current?.setAnimating(!paused && !document.hidden)
  }, [paused])

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {/* CSS painting: shown first, and kept if WebGL is not available. */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#5fb4e0_0%,#a9d6ea_38%,#ffe8c7_56%,#2f8fa4_57%,#1b6f86_70%,#3fb8af_78%,#f6ead6_80%,#efdcb9_100%)]" />
        <div className="absolute top-[40%] left-[58%] h-24 w-24 -translate-x-1/2 rounded-full bg-[#fff3d6] opacity-80 blur-[2px] shadow-[0_0_120px_60px_rgba(255,226,170,0.7)]" />
        {!failed && (
          <canvas
            ref={canvasRef}
            className={cn('absolute inset-0 h-full w-full transition-opacity duration-1000', ready ? 'opacity-100' : 'opacity-0')}
          />
        )}
      </div>
      {ready && !prefersReducedMotion() && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="absolute bottom-4 left-4 z-20 inline-flex h-11 items-center gap-2 rounded-full bg-white/80 px-4 text-sm font-medium text-ocean-ink shadow-sm backdrop-blur-sm hover:bg-white md:right-8 md:bottom-8 md:left-auto"
        >
          {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
          {paused ? 'Play waves' : 'Pause waves'}
        </button>
      )}
    </>
  )
}
