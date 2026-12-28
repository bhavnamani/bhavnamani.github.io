import { useEffect, useState } from 'react'
import { Award, FolderGit2, Home, Mail, Route, User, Wrench } from 'lucide-react'
import { FloatingDock } from '@/components/ui/floating-dock'

const items = [
  { id: 'home', title: 'Home', icon: <Home /> },
  { id: 'about', title: 'About', icon: <User /> },
  { id: 'projects', title: 'Projects', icon: <FolderGit2 /> },
  { id: 'journey', title: 'Journey', icon: <Route /> },
  { id: 'skills', title: 'Skills', icon: <Wrench /> },
  { id: 'recognition', title: 'Recognition', icon: <Award /> },
  { id: 'contact', title: 'Contact', icon: <Mail /> },
]

export function Dock() {
  const [current, setCurrent] = useState('home')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    items.forEach((i) => {
      const el = document.getElementById(i.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return (
    <nav aria-label="Sections" className="fixed right-4 bottom-4 z-40 md:right-auto md:bottom-5 md:left-1/2 md:-translate-x-1/2">
      <FloatingDock items={items.map((i) => ({ ...i, href: `#${i.id}`, current: current === i.id }))} />
    </nav>
  )
}
