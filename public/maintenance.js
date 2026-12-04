/* Maintenance mode: when maintenance.json says "active": true, a full-screen message covers the site.
 * The file lives on the gh-pages branch and is switched from the Organizer app; deploy keeps its state. */
(async () => {
  const src = document.currentScript.src;
  let m;
  try {
    const res = await fetch(new URL('maintenance.json', src), { cache: 'no-store' });
    if (!res.ok) return;
    m = await res.json();
  } catch {
    return;
  }
  if (!m || m.active !== true) return;

  const style = document.createElement('style');
  style.textContent = `
    #maintenance{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;overflow:auto;text-align:center;
      color:#f1eefb;background:radial-gradient(ellipse 60% 45% at 50% 42%,rgba(124,58,237,.28),transparent 70%),#050409}
    #maintenance p.brand{margin:0 0 26px;font:600 13px 'Orbitron Variable',sans-serif;letter-spacing:.5em;color:#c4b5fd}
    #maintenance h1{margin:0 0 16px;font:800 clamp(32px,7vw,60px)/1.1 'Orbitron Variable',sans-serif}
    #maintenance p.text{max-width:560px;margin:0 auto;font:400 18px/1.6 'Manrope Variable',system-ui,sans-serif;color:#b3aec8;white-space:pre-line}
    html.mnt-on,html.mnt-on body{overflow:hidden}`;
  const box = document.createElement('div');
  box.id = 'maintenance';
  box.setAttribute('role', 'alertdialog');
  const line = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    return el;
  };
  const card = document.createElement('div');
  card.append(
    line('p', 'brand', 'SODOBERKI'),
    line('h1', '', m.title || 'Back soon'),
    line('p', 'text', m.message || 'The site will be back shortly.'),
  );
  box.append(card);
  const show = () => {
    document.head.append(style);
    for (const el of document.body.children) el.inert = true;
    document.documentElement.classList.add('mnt-on');
    document.body.append(box);
  };
  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show, { once: true });
})();
