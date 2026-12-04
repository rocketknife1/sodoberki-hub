# SODOBERKI

## 🚀 [Open the live site](https://rocketknife1.github.io/sodoberki-hub/)

**Beyond the ordinary.** The home of the Sodoberki universe: community, game servers, web development and games, all in one place.

Every world is a planet: **Community**, **Gaming**, **Development** and **Games**. Each project gets its own page with what it does, screenshots and a look under the hood (lines of code, languages, tests).

## Stack

- [Astro](https://astro.build), fully static
- Plain CSS, SVG and a 2D canvas. No UI framework, no 3D library
- Self-hosted fonts: Orbitron and Manrope
- Respects `prefers-reduced-motion`

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
npm run preview  # serve the build
```

## Where things live

| Path | What |
| --- | --- |
| `src/data/universe.ts` | All content: worlds, projects, links |
| `src/components/Hero.astro` | Entrance: wordmark and the 3D S |
| `src/components/Universe.astro` | The solar system and the world cards |
| `src/components/Logo.astro` | The S logo, extruded in SVG |
| `src/pages/[category].astro` | A world page |
| `src/pages/[category]/[project].astro` | A project page |

A new project is one more object in `projects`. A new world is one more object in `categories`; it gets its planet, card, menu link and page automatically.
