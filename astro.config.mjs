// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Publicat pe GitHub Pages, în subfolderul repo-ului. Când se ia domeniul sodoberki.io:
  // site: 'https://sodoberki.io' și base: '/' (linkurile trec toate prin url() din universe.ts).
  site: 'https://rocketknife1.github.io',
  base: '/sodoberki-hub',
  devToolbar: { enabled: false },
});
