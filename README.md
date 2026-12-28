# Bhavya Namani — portfolio

A beach-themed, 3D personal portfolio for Bhavya Namani (B.Tech, AI & ML). Everything on the site comes from Bhavya's résumé (`public/Bhavya-Namani-Resume.pdf`). Nothing else has been added.

The first, plain-HTML editorial version is kept in `_v1-editorial/` for reference. It is not part of the build.

## Stack

| Purpose | Package |
| --- | --- |
| Build | Vite 8, TypeScript 7 |
| UI | React 19, Tailwind CSS v4, shadcn/ui (Nova preset, `cn`, `cva`) |
| Components | Aceternity UI, from the `@aceternity` shadcn registry |
| Motion | GSAP 3 + ScrollTrigger + `@gsap/react` (page animation); Motion (inside Aceternity components) |
| Smooth scroll | Lenis, driven by GSAP's ticker |
| 3D | Three.js (no React Three Fiber; one lazily loaded scene) |
| Icons | Lucide React (GitHub and LinkedIn marks are inline SVGs) |
| Fonts | Fraunces and Geist, self-hosted via Fontsource |

## Aceternity components used

Installed with `npx shadcn@latest add @aceternity/<name>` into `src/components/ui/`, then adapted for accessibility and the palette:

- **Floating Dock**: section navigation (a bottom dock on desktop, a menu button on mobile). Adds labels, keyboard-visible tooltips and the current section.
- **Text Generate Effect**: the hero introduction. Screen readers get the sentence once, and it shows as plain text under reduced motion.
- **Moving Border**: the "Explore projects" call to action. It stops moving under reduced motion.
- **Bento Grid**: the About section.
- **3D Card Effect**: the project cards. The tilt is off under reduced motion and on touch, and the card also lifts on keyboard focus.
- **Animated Modal**: project details. Uses `role="dialog"`, closes with Escape, traps focus, restores focus on close and locks scrolling with Lenis.
- **Timeline**: education and milestones. The demo header is removed and its height follows resizes.

I didn't use Spotlight, Background Beams or Encrypted Text. The 3D beach is the hero background, and an "encrypted" effect doesn't suit the beach theme.

## Where things live

- `src/data/portfolio.ts`: all content, typed. Edit this file to change text.
- `src/three/beach-scene.ts`: the Three.js scene (ocean shader, sand, sky, palm). Scrolling through the hero turns afternoon into sunset.
- `src/three/waves.ts`: the wave model, shared by the GPU and CPU so the surfer rides the water that is drawn. Gerstner waves, plus a surf-zone swell that peels from left to right.
- `src/three/surfer.ts`: a surfer built from simple shapes (no downloaded model). The surfer follows the wave face, carves, leans into turns, leaves a foam wake and throws spray. Each ride lasts about 7 seconds, then the next wave comes in.
- `src/components/BeachCanvas.tsx`: lazy-loads the scene and falls back to a CSS painting if WebGL is missing. It pauses when off screen or when the tab is hidden, and has a "Pause waves" button.
- `src/lib/smooth-scroll.ts`: Lenis + ScrollTrigger wiring, scroll lock and cleanup.
- `src/lib/reveal.ts`: GSAP scroll reveals. Content is visible by default, so the page stays readable if GSAP fails.
- `src/components/sections/*`: one file per section.

GSAP only animates plain wrapper elements, and Motion only animates elements inside Aceternity components. The two never touch the same element.

## Run locally

Needs Node 20 or newer.

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run build     # type-checks, then builds to dist/
npm run preview   # serves dist/
npm run lint      # oxlint
```

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository settings, open **Pages** and set **Source** to **GitHub Actions**.
3. Open **Actions**, choose **Deploy to GitHub Pages**, then **Run workflow**.

The workflow only runs when started by hand; `.github/workflows/deploy.yml` explains how to deploy on every push instead. Assets use a relative base (`./`), so the site works at `username.github.io/<any-repo>/` with no config. To pin an absolute base, build with `BASE_PATH=/repo-name/ npm run build`. There's no client-side router, so `404.html` is a simple static page.

## Accessibility and motion

- The page uses semantic landmarks and has a skip link. Every control can be reached by keyboard, with visible focus.
- Text colours meet WCAG AA contrast on their backgrounds.
- `prefers-reduced-motion` turns off Lenis, the GSAP reveals and parallax, the wave animation, the card tilt and the moving border. The 3D scene then renders still frames.
- The hero roles rotate once, then stop. The ocean has a pause button.

## To confirm with Bhavya

- **Résumé:** the downloadable PDF includes their phone number. The page itself does not show it.
- **Project links:** none are on the résumé, so the cards link only to the GitHub profile. Add verified links to `links` in `src/data/portfolio.ts`.
- **Photo:** none has been provided.
