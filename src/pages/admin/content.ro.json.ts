// Copia conținutului în română din care s-a construit site-ul. O citește doar editorul (`?edit`): așa știe ce arată pagina
// acum și, în demo (`?edit&demo`), de aici își ia datele. Vizitatorii nu o descarcă.
import type { APIRoute } from 'astro';
import raw from '../../data/site.ro.json';

export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(raw, null, 2)}\n`, { headers: { 'Content-Type': 'application/json' } });
