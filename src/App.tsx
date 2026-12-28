import { useEffect } from 'react'
import { Dock } from '@/components/Dock'
import { Wave } from '@/components/Wave'
import { Hero } from '@/components/sections/Hero'
import { About } from '@/components/sections/About'
import { Projects } from '@/components/sections/Projects'
import { Journey } from '@/components/sections/Journey'
import { Skills } from '@/components/sections/Skills'
import { Recognition } from '@/components/sections/Recognition'
import { Contact } from '@/components/sections/Contact'
import { prefersReducedMotion } from '@/lib/motion'
import { startSmoothScroll } from '@/lib/smooth-scroll'

export default function App() {
  useEffect(() => (prefersReducedMotion() ? undefined : startSmoothScroll()), [])

  return (
    <>
      <a
        href="#main"
        onClick={() => document.getElementById('main')?.focus()}
        className="fixed top-3 left-3 z-[60] -translate-y-24 rounded-full bg-ocean-ink px-4 py-2 text-white focus:translate-y-0"
      >
        Skip to content
      </a>
      <Dock />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Wave fill="#fbf5ea" back="#ead5b1" className="-mt-px bg-sand" />
        <Projects />
        <Wave fill="#f6ead6" back="#ead5b1" className="-mt-px bg-sand-light" />
        <Journey />
        <Wave fill="#e6f6f3" back="#bfe7e1" className="-mt-px bg-sand" />
        <Skills />
        <Wave fill="#f6ead6" back="#ead5b1" className="-mt-px bg-foam" />
        <Recognition />
        <Contact />
      </main>
    </>
  )
}
