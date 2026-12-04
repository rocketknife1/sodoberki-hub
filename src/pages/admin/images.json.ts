// Pentru editor: fiecare poză din conținut ("projects/x.png") → o miniatură gata construită, ca editorul să le
// poată arăta (pozele din src/assets nu au o adresă fixă pe site, Astro le pune nume cu hash).
import type { APIRoute } from 'astro';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import raw from '../../data/site.json';

const files = import.meta.glob<{ default: ImageMetadata }>('../../assets/**/*.{png,jpg,jpeg,webp,avif,gif}', { eager: true });
const assets = new Map(Object.entries(files).map(([k, v]) => [k.replace('../../assets/', ''), v.default]));

function used(v: unknown, out: Set<string>) {
  if (typeof v === 'string') {
    if (assets.has(v)) out.add(v);
  } else if (v && typeof v === 'object') {
    for (const x of Object.values(v)) used(x, out);
  }
  return out;
}

export const GET: APIRoute = async () => {
  const map: Record<string, string> = {};
  for (const path of used(raw, new Set())) {
    map[path] = (await getImage({ src: assets.get(path)!, width: 640, format: 'webp', quality: 80 })).src;
  }
  return new Response(`${JSON.stringify(map, null, 2)}\n`, { headers: { 'Content-Type': 'application/json' } });
};
