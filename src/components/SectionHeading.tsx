type Props = { id: string; eyebrow: string; title: string; intro?: string; light?: boolean }

export function SectionHeading({ id, eyebrow, title, intro, light }: Props) {
  return (
    <header data-reveal className="mx-auto mb-12 max-w-6xl md:mb-16">
      <p className={light ? 'mb-3 text-sm font-semibold tracking-[0.18em] text-sun uppercase' : 'mb-3 text-sm font-semibold tracking-[0.18em] text-coral-deep uppercase'}>
        {eyebrow}
      </p>
      <h2 id={id} className={light ? 'font-heading text-4xl font-semibold tracking-tight text-white md:text-6xl' : 'font-heading text-4xl font-semibold tracking-tight text-ocean-ink md:text-6xl'}>
        {title}
      </h2>
      {intro && <p className={light ? 'mt-4 max-w-2xl text-lg text-white/85' : 'mt-4 max-w-2xl text-lg text-ink-soft'}>{intro}</p>}
    </header>
  )
}
