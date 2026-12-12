"""Desenează SODOBERKI în stil graffiti și scrie fișierele site-ului în src/assets/graffiti.

Rulare (Python 3.13, într-un venv): pip install numpy scipy shapely pillow ; python scripts/graffiti/randare.py
  sodoberki-*.avif/.webp   piesa întreagă (spray, contur, bloc 3D, lame) - se vede din prima, fără JavaScript
  relief-*.webp            înclinarea fețelor (RG) + acoperirea (B) - shader-ul din Graffiti.astro o luminează
  mini.webp                varianta mică din meniu (doar lamele)
Formula luminii din `lumina()` e aceeași cu shader-ul: schimbi una, o schimbi și pe cealaltă.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

from litere import *

OUT = Path(__file__).resolve().parents[2] / 'src/assets/graffiti'
GROSIME = np.array([9.0, 10.5])  # blocul 3D: dreapta jos, ca la S-ul din logo
hexc = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)


class Panza:
    def __init__(self, px, pad, ss, intre, inauntru, contur=6.0):
        self.L = cuvant()
        self.px, self.ss, self.K, self.intre, self.inauntru = px, ss, px * ss, intre, inauntru
        self.b = unary_union([outline(g, contur) for l in self.L for g in l]).bounds if contur else unary_union([g for l in self.L for g in l]).bounds
        self.X0, self.Y0 = self.b[0] - pad[0], self.b[1] - pad[1]
        self.W = math.ceil((self.b[2] + pad[2] - self.X0) * px / 4) * 4
        self.H = math.ceil((self.b[3] + pad[3] - self.Y0) * px / 4) * 4

    def mask(self, g):
        im = Image.new('L', (self.W * self.ss, self.H * self.ss), 0)
        dr = ImageDraw.Draw(im)
        f = lambda r: [((x - self.X0) * self.K, (y - self.Y0) * self.K) for x, y in r.coords]
        for p in (g.geoms if hasattr(g, 'geoms') else [g]):
            if p.geom_type != 'Polygon' or p.area < 0.02:
                continue
            dr.polygon(f(p.exterior), fill=255)
            for h in p.interiors:
                dr.polygon(f(h), fill=0)
        return np.asarray(im) > 127

    def down(self, a):
        return a.reshape(self.H, self.ss, self.W, self.ss).mean((1, 3))

    def soft(self, g, blur=0.0):
        m = self.mask(g).astype(np.float32)
        return self.down(ndi.gaussian_filter(m, blur * self.K) if blur else m)

    def relief(self):
        """-> (nx, ny, acoperire) la rezoluția finală"""
        K = self.K
        cov = np.zeros((self.H * self.ss, self.W * self.ss), np.float32)
        nx, ny = np.zeros_like(cov), np.zeros_like(cov)
        for l in self.L:
            cov[self.mask(unary_union([outline(g, self.intre) for g in l]))] = 0
            for g in l:
                cov[self.mask(outline(g, self.inauntru))] = 0
                m = self.mask(g)
                ys, xs = np.where(m)
                s = (slice(max(ys.min() - 8, 0), ys.max() + 9), slice(max(xs.min() - 8, 0), xs.max() + 9))
                mm = m[s]
                # distanța exactă până la muchie; panta: tăiș abrupt la margine, apoi fața lamei până la muchia din mijloc
                yy, xx = np.nonzero(mm)
                q = np.c_[(xx + s[1].start + 0.5) / K + self.X0, (yy + s[0].start + 0.5) / K + self.Y0]
                b = np.concatenate([resample(np.array(r.coords), int(r.length / 0.03)) for p in (g.geoms if hasattr(g, 'geoms') else [g]) for r in [p.exterior, *p.interiors]])
                dist, k = cKDTree(b).query(q, workers=-1)
                gr = (q - b[k]) / np.maximum(dist, 1e-6)[:, None]
                slope = 0.62 + 1.0 * np.exp(-dist / 1.5)
                ln = np.sqrt(slope * slope + 1)
                mf = ndi.gaussian_filter(mm.astype(np.float32), 1.6) + 1e-4
                for dst, i in ((nx, 0), (ny, 1)):
                    v = np.zeros(mm.shape, np.float32)
                    v[mm] = -gr[:, i] * slope / ln
                    dst[s][mm] = (ndi.gaussian_filter(v, 1.6) / mf)[mm]
                cov[s][mm] = 1
        # cioburile mărunte care se văd pe lângă literele din față: scoase
        lab, n = ndi.label(cov > 0.5)
        size = np.r_[1e9, ndi.sum(cov > 0.5, lab, range(1, n + 1))]
        cov[size[lab] < 60 * K * K] = 0
        c = self.down(cov)
        w = np.maximum(c, 1e-4)
        ax, ay = self.down(nx * cov) / w, self.down(ny * cov) / w
        # în afara literelor: normala celui mai apropiat pixel din literă (fără franjuri la margine)
        idx = ndi.distance_transform_edt(c < 0.5, return_distances=False, return_indices=True)
        far = ndi.distance_transform_edt(c < 0.02) > 4
        ax, ay = ax[idx[0], idx[1]], ay[idx[0], idx[1]]
        ax[far] = ay[far] = 0
        return ax, ay, c


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def film(t):
    t = np.mod(t, 1) * 5
    c = [np.array(v, np.float32) for v in ((.40, .17, .98), (.13, .40, 1.), (.20, .88, 1.), (.88, .78, 1.), (1., .36, .92))]
    k = np.broadcast_to(c[0], t.shape + (3,))
    for i in range(1, 6):
        f = smooth(i - 1, i, t)[..., None]
        k = k * (1 - f) + c[i % 5] * f
    return k


def lumina(nx, ny, W, H):
    """shader-ul, în starea de repaus (fără mouse, timp 0)"""
    px, py = np.meshgrid((np.arange(W) + .5) / H, (np.arange(H) + .5) / H)
    nz = np.sqrt(np.maximum(.05, 1 - nx * nx - ny * ny))
    rx, ry = 2 * nz * nx, 2 * nz * ny
    l = np.array([-.5, -.78, .62]); l /= np.linalg.norm(l)
    dif = nx * l[0] + ny * l[1] + nz * l[2]
    h = -ry * .85 - rx * .35 + .17 * np.sin(px * 2.1 + rx * 1.6) + (py - .5) * .3
    sky, line, gnd = smooth(-.1, .72, h), smooth(.17, 0, np.abs(h + .03)), smooth(0, -.95, h)
    hue = px * .19
    low = film(hue + h * .38 + rx * .18)
    ice = 1 + (film(hue + .42 + rx * .16 - h * .12) - 1) * .40
    m = (.42 + .50 * gnd)[..., None]
    col = np.array([.085, .035, .30]) * (1 - m) + low * m
    col = col * (1 - sky[..., None]) + ice * sky[..., None]
    col = col * ((1 - .58 * line) * (.66 + .56 * smooth(-.35, .95, dif)))[..., None]
    col = col + (smooth(.62, .9, np.hypot(nx, ny)) * smooth(.1, .9, dif))[..., None] * np.array([.55, .5, .7])
    hv = l + np.array([0, 0, 1.]); hv /= np.linalg.norm(hv)
    col = col + (np.maximum(nx * hv[0] + ny * hv[1] + nz * hv[2], 0) ** 60)[..., None] * np.array([1., .95, 1.]) * .9
    return np.clip(col, 0, 1).astype(np.float32)


def peste(dst, rgb, a):
    c, al = dst
    return np.broadcast_to(np.asarray(rgb, np.float32), c.shape) * a[..., None] + c * (1 - a[..., None]), a + al * (1 - a)


def trepte(x, stops):
    cs = np.array([hexc(c) for _, c in stops])
    return np.stack([np.interp(x, [s for s, _ in stops], cs[:, i]) for i in range(3)], -1).astype(np.float32)


def tras(g, v):
    """grosimea literei: forma trasă pe direcția v"""
    parts = [g, affinity.translate(g, *v)]
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        for r in [p.exterior, *p.interiors]:
            c = np.array(r.simplify(0.05).coords)
            for a, b in zip(c[:-1], c[1:]):
                q = Polygon([a, b, b + v, a + v])
                if q.area > 1e-6:
                    parts.append(q.buffer(0))
    return unary_union(parts)


def fundal(z):
    """tot ce stă în spatele lamelor: norul de spray, linia neon cu dâre, conturul negru, blocul 3D"""
    rng = np.random.default_rng(7)
    bx0, by0, bx1, by1 = z.b
    W, H, X0, Y0, K, V = z.W, z.H, z.X0, z.Y0, z.K, GROSIME
    xx, yy = np.meshgrid((np.arange(W) + 0.5) / z.px + X0, (np.arange(H) + 0.5) / z.px + Y0)
    st = (np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32))

    rim = unary_union([outline(g, z.intre) for l in z.L for g in l])
    negru = tras(rim, V).buffer(2.6, 12).union(outline(rim, 3.0)).buffer(5, 12).buffer(-5, 12)
    # golurile mici dintre litere se umplu (altfel linia neon face „pastile” în ele)
    negru = unary_union([Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area > 800]) for p in (negru.geoms if hasattr(negru, 'geoms') else [negru])])
    neon = negru.buffer(2.1, 12)
    dare = []
    for u, ln, w in ((0.105, 16, 2.0), (0.245, 34, 3.0), (0.268, 13, 1.9), (0.545, 25, 2.6), (0.762, 38, 3.1), (0.786, 15, 1.9), (0.93, 20, 2.2)):
        x = bx0 + u * (bx1 - bx0)
        y = neon.intersection(Polygon([(x - .1, by0), (x + .1, by0), (x + .1, by1 + 60), (x - .1, by1 + 60)])).bounds[3]
        dare.append(shard((x - w * 1.9, y - 2.5, -0.1), (x - w * .55, y + ln * .35), (x - w * .5, y + ln - w), (x - w * .85, y + ln + w * .3, .25), (x, y + ln + w * 1.5, .25),
                          (x + w * .85, y + ln + w * .3), (x + w * .5, y + ln - w), (x + w * .55, y + ln * .35, -0.1), (x + w * 1.9, y - 2.5)))
    neon = unary_union([neon, *dare])

    # spray: pete moi, praf fin și stropi
    pete = [(0.05, .50, 100, 62, '#c026d3'), (0.17, .18, 120, 70, '#7c3aed'), (0.33, .86, 150, 70, '#4c1dd6'), (0.50, .10, 150, 66, '#2563eb'),
            (0.66, .92, 150, 70, '#7c3aed'), (0.82, .20, 130, 70, '#0891d8'), (0.97, .60, 100, 66, '#c026d3')]
    num, den, dens = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
    wob = ndi.gaussian_filter(rng.standard_normal((H, W)), 22 * z.px); wob /= np.abs(wob).max()
    for u, v, rx, ry, col in pete:
        q = ((xx - bx0 - u * (bx1 - bx0)) / rx) ** 2 + ((yy - by0 - v * (by1 - by0)) / ry) ** 2
        g = np.exp(-q * 1.5 * (1 + 0.45 * wob))
        num += g[..., None] * hexc(col); den += g
        dens = 1 - (1 - dens) * (1 - 0.8 * g)
    marg = np.minimum(np.minimum(xx - xx[0, 0], xx[0, -1] - xx), np.minimum(yy - yy[0, 0], yy[-1, 0] - yy))
    dens *= np.clip(marg / 46, 0, 1) ** 1.4
    col = num / np.maximum(den, 1e-4)[..., None]
    praf = ndi.gaussian_filter((rng.random((H, W)) < np.clip(dens * 1.1, 0, 1) ** 2.2 * 0.55).astype(np.float32), 0.55) * 1.6
    stropi = np.zeros((H, W), np.float32)
    for r, n in ((1.2, 2600), (1.9, 700), (2.9, 130)):
        pts = np.zeros((H, W), np.float32)
        ys, xs = rng.integers(0, H, n), rng.integers(0, W, n)
        keep = rng.random(n) < np.clip(dens[ys, xs], 0, 1) ** 1.2 * (dens[ys, xs] < 0.75)
        pts[ys[keep], xs[keep]] = 1
        stropi = np.maximum(stropi, np.clip((ndi.gaussian_filter(pts, r) * 6.28 * r * r - 0.45) * 4, 0, 1))
    st = peste(st, col, np.clip(dens ** 1.25 * 0.62 + np.clip(praf, 0, 1) * 0.16 * (dens > 0.02), 0, 0.72))
    st = peste(st, np.clip(col * 1.25 + 0.15, 0, 1), stropi * 0.75)

    linie = trepte((xx - bx0) / (bx1 - bx0), [(0, '#f0abfc'), (0.25, '#a78bfa'), (0.5, '#7dd3fc'), (0.75, '#a78bfa'), (1, '#f0abfc')])
    st = peste(st, linie * 0.75, np.clip(z.soft(neon, 4.5) * 0.55, 0, 1))
    st = peste(st, linie, z.soft(neon) * 0.95)
    st = peste(st, hexc('#050409'), z.soft(negru))

    # blocul 3D: fiecare latură luminată după orientare (dreapta prinde lumină albastră, josul rămâne adânc)
    pi, ma = Image.new('RGB', (W * z.ss, H * z.ss)), Image.new('L', (W * z.ss, H * z.ss))
    dr, dm = ImageDraw.Draw(pi), ImageDraw.Draw(ma)
    tov = lambda P: [((x - X0) * K, (y - Y0) * K) for x, y in P]
    lat = []
    for p in (rim.geoms if hasattr(rim, 'geoms') else [rim]):
        for i, r in enumerate([p.exterior, *p.interiors]):
            co = resample(np.array(r.coords), max(int(r.length / 0.8), 8))
            sg = 1 if r.is_ccw == (i == 0) else -1
            for a, b in zip(co[:-1], co[1:]):
                t = unit(b - a)
                n = np.array([t[1], -t[0]]) * sg
                if n @ V > 0:
                    lat.append((a @ V, a, b, n))
    for _, a, b, n in sorted(lat, key=lambda q: -q[0]):
        k = max(n[0], 0) ** 1.5
        baza = trepte(np.array((a[0] - bx0) / (bx1 - bx0)), [(0, '#4a1690'), (0.3, '#2f1a8c'), (0.55, '#17348f'), (0.8, '#22278a'), (1, '#4a1690')])
        rgb = baza * (0.30 + 0.62 * k) + np.array([0.04, 0.07, 0.16]) * k ** 4
        dr.polygon(tov([a, b, b + V, a + V]), fill=tuple(int(255 * min(v, 1)) for v in rgb)); dm.polygon(tov([a, b, b + V, a + V]), fill=255)
    m = (np.asarray(ma) > 127).astype(np.float32)
    cv = z.down(m)
    arr = np.asarray(pi).astype(np.float32) / 255
    st = peste(st, np.stack([z.down(arr[..., i] * m) for i in range(3)], -1) / np.maximum(cv, 1e-4)[..., None], cv)
    return peste(st, hexc('#050409'), z.soft(rim))


def imagine(st):
    c, al = st
    return Image.fromarray((np.clip(np.dstack([c / np.maximum(al, 1e-4)[..., None], al]), 0, 1) * 255 + .5).astype(np.uint8))


def mic(im, w):
    """micșorare corectă cu transparență"""
    h = round(im.height * w / im.width)
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA') if im.mode == 'RGBA' else im.resize((w, h), Image.LANCZOS)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    dest = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT
    # piesa mare
    z = Panza(1.6, (78, 62, 78, 74), 4, 4.5, 3.2)
    nx, ny, c = z.relief()
    harta = Image.fromarray((np.clip(np.stack([nx * .5 + .5, ny * .5 + .5, c], -1), 0, 1) * 255 + .5).astype(np.uint8))
    piesa = imagine(peste(fundal(z), lumina(nx, ny, z.W, z.H), smooth(.25, .75, c)))
    for w in (z.W, 1000):
        a, r = (piesa, harta) if w == z.W else (mic(piesa, w), mic(harta, w))
        n = 'mare' if w == z.W else 'mic'
        a.save(dest / f'sodoberki-{n}.avif', quality=62, speed=2)
        a.save(dest / f'sodoberki-{n}.webp', quality=80, method=6)
        r.save(dest / f'relief-{n}.webp', lossless=True, quality=100, method=6)
    bx = z.b
    print('imagine', z.W, z.H, '| literele ocupă (%):', *[round(100 * v, 2) for v in ((bx[0] - z.X0) * z.px / z.W, (bx[1] - z.Y0) * z.px / z.H, (bx[2] - z.X0) * z.px / z.W, (bx[3] - z.Y0) * z.px / z.H)])
    piesa.save(dest / 'piesa.png') if len(sys.argv) > 1 else None
    # meniul: doar lamele, cu spații mai mari între ele (se vede la ~40 px înălțime)
    m = Panza(0.62, (3, 3, 3, 3), 8, 8.0, 5.5, 0)
    nx, ny, c = m.relief()
    st = peste((np.zeros((m.H, m.W, 3), np.float32), np.zeros((m.H, m.W), np.float32)), lumina(nx, ny, m.W, m.H), smooth(.15, .85, c))
    imagine(st).save(dest / 'mini.webp', quality=88, method=6)
    print('mini', m.W, m.H)
