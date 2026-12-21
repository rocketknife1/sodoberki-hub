// Tot conținutul site-ului stă în `site.json` (îl schimbă și editorul de pe pagină, `?edit`).
// Aici doar se citește, se verifică și se pregătește pentru pagini. Proiect nou = încă un obiect în
// `projects` (primește pagină automat); categorie nouă = încă un obiect în `categories` (planetă, card, meniu, pagină).
//
// Conținutul e tratat ca neverificat (îl poate scrie oricine are cheia editorului): textele ies escapate de Astro,
// linkurile trec doar dacă sunt https://, steam:// sau interne, culorile doar ca #hex / rgb(a), iar ce lipsește
// primește o valoare implicită, ca un câmp gol să nu strice build-ul (și deci publicarea).
import type { ImageMetadata } from 'astro';
import raw from './site.json';
import { UI, type Lang } from './ui';
export type { Lang };

// pozele: căile din JSON sunt relative la src/assets (ex. "projects/sodoquizz/1-acasa.png", "uploads/x.jpg")
const assetFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/**/*.{png,jpg,jpeg,webp,avif,gif}', { eager: true });
const assets = new Map(Object.entries(assetFiles).map(([k, v]) => [k.replace('../assets/', ''), v.default]));

export type Status = 'live' | 'beta' | 'personal';
/** Ce ilustrație primește proiectul în pagina lui. */
export type Kind = 'discord' | 'bot' | 'server' | 'web' | 'app' | 'phone' | 'jobs';
export type IconName = 'community' | 'gaming' | 'development' | 'games';

export interface ProjectLink {
  label: string;
  href: string;
}

/** O poză din conținut: `n` e poziția ei în lista din JSON (pentru editor, dacă o poză lipsă a fost sărită). */
export interface Pic {
  src: ImageMetadata;
  /** calea din JSON, relativă la src/assets */
  path: string;
  alt: string;
  n: number;
}

/** Mărimea codului: linii fără rânduri goale, numărate pe 4 dec 2026 (fără build-uri și biblioteci). */
export interface CodeStats {
  lines: number;
  files: number;
  langs: { name: string; lines: number }[];
  tests?: number;
  size?: { value: string; label: string };
}

export interface Project {
  slug: string;
  name: string;
  /** o frază, pentru carduri și listă */
  summary: string;
  /** subtitlul din pagina proiectului */
  tagline: string;
  status: Status;
  kind: Kind;
  tags: string[];
  links: ProjectLink[];
  about: string[];
  features: { title: string; text: string }[];
  facts: { label: string; value: string }[];
  /** canale (discord), moduri (server) */
  chips?: string[];
  /** comenzi + răspunsuri (bot, ilustrația) */
  chat?: { cmd: string; reply: string }[];
  /** lista de comenzi din pagină (bot); `n` = poziția în JSON */
  commands?: { cmd: string; text: string; staff?: boolean; n: number }[];
  /** butoanele / panourile botului */
  panels?: string[];
  /** adresa publică a serverului de joc */
  server?: { address: string; name: string };
  /** ce scrie în bara browserului (web) */
  url?: string;
  /** rândurile din ilustrația „jobs” */
  matches?: { title: string; meta: string; score: number; fresh?: boolean }[];
  /** capturi; la `phone` rulează ca prezentare în telefon, cu `alt` ca titlu */
  gallery?: Pic[];
  /** imagine lată de prezentare */
  banner?: Pic;
  code?: CodeStats;
  /** detalii tehnice, câte o frază */
  tech?: string[];
  /** „How it works”: pașii, fiecare cu captura lui (ex. terminalul în timp ce rulează) */
  steps?: { title: string; text: string; img: Pic; alt: string }[];
  /** ascuns de pe site (ex. site de client fără acordul lui încă) */
  hidden?: boolean;
  /** unde stă în site.json, pentru editor (ex. "categories/2/projects/4") */
  path: string;
}

export interface Category {
  slug: string;
  name: string;
  short: string;
  intro: string;
  icon: IconName;
  palette: { a: string; b: string; glow: string };
  /** „în construcție”: lumea rămâne pe site, dar fără proiecte (nici pagini, nici în liste sau la numărători) */
  soon: boolean;
  /** clipul de prezentare al lumii (YouTube, se încarcă doar la clic) */
  video: { youtube: string; title: string; poster: Pic | null } | null;
  projects: Project[];
  /** unde stă în site.json, pentru editor (ex. "categories/2") */
  path: string;
}

export const statusLabel: Record<Status, string> = {
  live: 'Live',
  beta: 'Beta',
  personal: 'Personal',
};

/* ---------------- verificarea conținutului ---------------- */

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : fallback);
const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : Number.isFinite(Number(v)) && v !== '' && v != null ? Number(v) : fallback);
const strList = (v: unknown) => arr(v).map((x) => str(x)).filter((x) => x.trim());
const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Slug valid și unic în lista lui (o greșeală în editor nu face două pagini cu aceeași adresă). */
function uniqueSlug(wanted: unknown, name: string, used: Set<string>) {
  const base = slugify(str(wanted)) || slugify(name) || 'item';
  let s = base;
  for (let k = 2; used.has(s); k++) s = `${base}-${k}`;
  used.add(s);
  return s;
}

const COLOR = /^(#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+%?\s*,\s*[\d.]+%?\s*,\s*[\d.]+%?\s*(,\s*[\d.]+%?\s*)?\))$/i;
const color = (v: unknown, fallback: string) => (COLOR.test(str(v).trim()) ? str(v).trim() : fallback);

// toate linkurile interne trec pe aici, ca să meargă și din subfolderul de pe GitHub Pages (/sodoberki-hub/)
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Link intern; cu `lang` = 'ro' duce la varianta în română (/ro/...). Fișierele (poze, scripturi) se iau fără limbă. */
export const url = (path = '/', lang: Lang = 'en') => BASE + (lang === 'ro' ? '/ro' : '') + path;

/** Link din conținut: doar https://, steam:// sau o cale internă (trecută prin url()); altfel nu duce nicăieri. */
export function safeHref(v: unknown, lang: Lang = 'en'): string {
  const h = str(v).trim();
  if (/^https:\/\/[^\s"'<>]+$/i.test(h) || /^steam:\/\/[^\s"'<>]+$/i.test(h)) return h;
  if (/^\/(?!\/)[^\s"'<>]*$/.test(h)) return url(h, lang);
  return '#';
}

function pic(v: unknown, n: number, where: string): Pic | null {
  const o = obj(v);
  const path = str(o.src ?? o.img).replace(/^\/+/, '');
  const src = assets.get(path);
  if (!src) {
    if (path) console.warn(`[site.json] ${where}: nu găsesc poza src/assets/${path}, o sar`);
    return null;
  }
  return { src, path, alt: str(o.alt), n };
}

function video(v: unknown, where: string) {
  const o = obj(v);
  const youtube = str(o.youtube).trim();
  if (!/^[\w-]{11}$/.test(youtube)) return null;
  return { youtube, title: str(o.title), poster: o.poster ? pic(o.poster, 0, `${where}/poster`) : null };
}

function project(v: unknown, path: string, used: Set<string>, lang: Lang): Project {
  const p = obj(v);
  const name = str(p.name, 'Untitled');
  const code = obj(p.code);
  const server = obj(p.server);
  const banner = p.banner ? pic(p.banner, 0, `${path}/banner`) : null;
  return {
    slug: uniqueSlug(p.slug, name, used),
    name,
    summary: str(p.summary),
    tagline: str(p.tagline),
    status: oneOf(p.status, ['live', 'beta', 'personal'] as const, 'beta'),
    kind: oneOf(p.kind, ['discord', 'bot', 'server', 'web', 'app', 'phone', 'jobs'] as const, 'web'),
    tags: strList(p.tags),
    links: arr(p.links).map((l) => ({ label: str(obj(l).label, 'Open'), href: safeHref(obj(l).href, lang) })),
    about: strList(p.about),
    features: arr(p.features).map((f) => ({ title: str(obj(f).title), text: str(obj(f).text) })),
    facts: arr(p.facts).map((f) => ({ label: str(obj(f).label), value: str(obj(f).value) })),
    chips: p.chips ? strList(p.chips) : undefined,
    chat: p.chat ? arr(p.chat).map((m) => ({ cmd: str(obj(m).cmd), reply: str(obj(m).reply) })) : undefined,
    commands: p.commands ? arr(p.commands).map((k, n) => ({ cmd: str(obj(k).cmd), text: str(obj(k).text), staff: obj(k).staff === true, n })) : undefined,
    panels: p.panels ? strList(p.panels) : undefined,
    server: p.server ? { address: str(server.address), name: str(server.name) } : undefined,
    url: p.url ? str(p.url) : undefined,
    matches: p.matches
      ? arr(p.matches).map((m) => ({ title: str(obj(m).title), meta: str(obj(m).meta), score: Math.max(0, Math.min(100, num(obj(m).score))), fresh: obj(m).fresh === true }))
      : undefined,
    gallery: p.gallery ? (arr(p.gallery).map((g, n) => pic(g, n, `${path}/gallery/${n}`)).filter(Boolean) as Pic[]) : undefined,
    banner: banner ?? undefined,
    code: p.code
      ? {
          lines: num(code.lines),
          files: num(code.files),
          tests: code.tests != null && code.tests !== '' ? num(code.tests) : undefined,
          size: code.size ? { value: str(obj(code.size).value), label: str(obj(code.size).label) } : undefined,
          langs: arr(code.langs).map((l) => ({ name: str(obj(l).name), lines: num(obj(l).lines) })),
        }
      : undefined,
    tech: p.tech ? strList(p.tech) : undefined,
    steps: p.steps
      ? (arr(p.steps)
          .map((s, n) => {
            const img = pic({ src: obj(s).img, alt: obj(s).alt }, n, `${path}/steps/${n}`);
            return img && { title: str(obj(s).title), text: str(obj(s).text), img, alt: img.alt };
          })
          .filter(Boolean) as Project['steps'])
      : undefined,
    hidden: p.hidden === true,
    path,
  };
}

/* ---------------- conținutul, pe limbi ---------------- */

// varianta în română e opțională: fără site.ro.json, paginile /ro/ arată textele în engleză
const roFile = import.meta.glob('./site.ro.json', { eager: true, import: 'default' })['./site.ro.json'];
const raws: Record<Lang, unknown> = { en: raw, ro: roFile ?? raw };

function build(rawData: unknown, lang: Lang) {
  const data = obj(rawData);
  // Ce se vede (lume „în curând”, proiect ascuns, status) vine DOAR din engleză: româna dă doar textele.
  // Pe 21 dec 2026 Dezvoltare era „în curând” doar în română (`soon` uitat în site.ro.json).
  const enCats = arr(obj(raw).categories);
  const usedCats = new Set<string>();
  const allCategories: Category[] = arr(data.categories).map((v, ci) => {
    const c = obj(v);
    const enCat = obj(enCats[ci]);
    const enProjects = arr(enCat.projects);
    const path = `categories/${ci}`;
    const name = str(c.name, 'World');
    const used = new Set<string>();
    const palette = obj(c.palette);
    return {
      slug: uniqueSlug(c.slug, name, usedCats),
      name,
      short: str(c.short),
      intro: str(c.intro),
      icon: oneOf(c.icon, ['community', 'gaming', 'development', 'games'] as const, 'development'),
      palette: { a: color(palette.a, '#c4b5fd'), b: color(palette.b, '#6d28d9'), glow: color(palette.glow, 'rgba(168, 85, 247, 0.6)') },
      soon: enCat.soon === true,
      video: video(c.video, `${path}/video`),
      projects: arr(c.projects).map((p, pi) => {
        const enP = obj(enProjects[pi]);
        return project({ ...obj(p), status: enP.status, hidden: enP.hidden }, `${path}/projects/${pi}`, used, lang);
      }),
      path,
    };
  });

  const s = obj(data.site);
  /** Textele generale ale site-ului (hero, secțiuni, meta). */
  const site = {
    title: str(s.title, 'SODOBERKI'),
    description: str(s.description),
    motto: str(s.motto),
    lead: str(s.lead),
    heroButton: str(s.heroButton, 'Enter the Universe'),
    universeTitle: str(s.universeTitle, 'Explore the Universe'),
    universeSub: str(s.universeSub),
    aboutText: str(s.aboutText),
    aboutButton: str(s.aboutButton, 'Join the community'),
  };

  // Linkurile lui: Discord personal (profilul după ID; numele e @sodoberki), serverul (invitația permanentă din #rules,
  // aceeași ca în SodoQuizz; dacă botul o reface cu alt cod, schimb-o și aici) și Steam.
  const so = obj(data.social);
  const social = {
    discordUser: str(so.discordUser),
    discordProfile: safeHref(so.discordProfile),
    discordInvite: safeHref(so.discordInvite),
    steam: safeHref(so.steam),
  };

  // doar ce se arată pe site (fără proiectele `hidden` și fără cele din lumile `soon`)
  const categories: Category[] = allCategories.map((c) => ({ ...c, projects: c.soon ? [] : c.projects.filter((p) => !p.hidden) }));

  const allProjects = categories.flatMap((c) => c.projects.map((p) => ({ ...p, category: c })));

  const u = (path = '/') => url(path, lang);
  return {
    lang,
    t: UI[lang],
    site,
    social,
    categories,
    allProjects,
    url: u,
    projectHref: (c: Category, p: Project) => u(`/${c.slug}/${p.slug}/`),
    statusLabel,
    paletteVars,
  };
}

const built = new Map<Lang, ReturnType<typeof build>>();
/** Tot conținutul site-ului într-o limbă (texte, lumi, proiecte, linkuri interne în limba aceea). */
export function content(lang: Lang) {
  let c = built.get(lang);
  if (!c) built.set(lang, (c = build(raws[lang], lang)));
  return c;
}

/** Limba paginii, după adresă: /ro/... = română. */
export const langOf = (u: URL): Lang => {
  const p = u.pathname.slice(BASE.length);
  return p === '/ro' || p.startsWith('/ro/') ? 'ro' : 'en';
};
/** În componente: `const { site, categories, url, t } = useSite(Astro.url);` */
export const useSite = (u: URL) => content(langOf(u));

/** Aceeași pagină, în cealaltă limbă. */
export function switchHref(u: URL, to: Lang) {
  let p = u.pathname.slice(BASE.length) || '/';
  if (p === '/ro' || p.startsWith('/ro/')) p = p.slice(3) || '/';
  return url(p, to) + u.hash;
}

export const paletteVars = (c: Category) =>
  `--a:${c.palette.a};--b:${c.palette.b};--glow:${c.palette.glow}`;
