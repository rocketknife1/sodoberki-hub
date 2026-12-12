# SODOBERKI

## 🚀 [Open the live site](https://rocketknife1.github.io/sodoberki-hub/)

**Beyond the ordinary.** The home of the Sodoberki universe: community, game servers, web development and games, all in one place.

Every world is a planet: **Community**, **Gaming**, **Development** and **Games**. Each project gets its own page with what it does, screenshots and a look under the hood (lines of code, languages, tests).

## Stack

- [Astro](https://astro.build), fully static
- Plain CSS, SVG and canvas, plus one small WebGL shader for the graffiti wordmark. No UI framework, no 3D library
- Self-hosted fonts: Orbitron, Manrope and Sedgwick Ave Display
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
| `src/data/site.json` | All content: worlds, projects, texts, links |
| `src/data/universe.ts` | Reads and checks the content for the pages |
| `src/components/Hero.astro` | Entrance: wordmark and the 3D S |
| `src/components/Graffiti.astro` | The graffiti wordmark: metal letters lit live, following the mouse or the tilt of the phone |
| `scripts/graffiti/` | Draws the lettering from scratch in Python: blades, relief map, 3D block, spray |
| `src/components/Universe.astro` | The solar system and the world cards |
| `src/components/Logo.astro` | The S logo, extruded in SVG |
| `src/pages/[category].astro` | A world page |
| `src/pages/[category]/[project].astro` | A project page |

A new project is one more object in `projects` (in `site.json`). A new world is one more object in `categories`; it gets its planet, card, menu link and page automatically.

## Editing on the page

Open the site with `?edit` to change texts, photos, links and lists right on the page; `?edit&demo` tries it without saving. Saving commits to `main`, and the `Deploy` workflow rebuilds and publishes the site. How it works: [docs/EDITOR.md](docs/EDITOR.md) (in Romanian).
