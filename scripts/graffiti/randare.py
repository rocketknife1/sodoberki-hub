"""
Numele SODOBERKI în graffiti. Literele sunt cele din Sedgwick Ave Display (alfabetul unor writeri din New York, font liber
OFL, același cu al motto-ului), îngroșate și strânse ca la o piesă pe zid; aici primesc conturul și culorile site-ului.
Scrie în src/assets/graffiti:
  sodoberki-*.avif/.webp  piesa întreagă: strălucire, linia violet, conturul negru, degrade-ul, luciul
  folie.webp              doar suprafața literelor = masca luminii care se plimbă peste ele (Graffiti.astro)
  mini.webp               varianta mică din meniu
Rulare, din folderul proiectului (venv cu numpy scipy shapely pillow fonttools brotli uharfbuzz; ~15 s):
  PYTHONUTF8=1 python scripts/graffiti/randare.py
"""
import io
import sys
from pathlib import Path

import numpy as np
import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter
from shapely import affinity
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.validation import make_valid

RAD = Path(__file__).resolve().parents[2]
FONT = RAD / 'node_modules/@fontsource/sedgwick-ave-display/files/sedgwick-ave-display-latin-400-normal.woff2'
TEXT, URMA, GROS = 'SODOBERKI', -3, 3.2            # urma = cât se strâng literele, gros = cât se îngroașă
MARGINE = 46                                       # loc pentru strălucire, în jurul literelor
DEGRADE = [(0, '#ffffff'), (.34, '#efeaff'), (.66, '#bba8ff'), (1, '#7f5ff5')]
NEGRU, VIOLET, LINIE = '#07050f', '#7c4dff', '#8e6dff'


# ---------- literele, ca poligoane: înălțimea majusculei = 100, y în jos ----------
def contururi(inreg, n=14):
    gata, c = [], []
    for op, a in inreg:
        if op == 'moveTo':
            c = [a[0]]
        elif op == 'lineTo':
            c.append(a[0])
        elif op == 'curveTo':
            p0, (p1, p2, p3) = c[-1], a
            c += [tuple((1 - t) ** 3 * p0[k] + 3 * t * (1 - t) ** 2 * p1[k] + 3 * t * t * (1 - t) * p2[k] + t ** 3 * p3[k] for k in (0, 1)) for t in (i / n for i in range(1, n + 1))]
        elif op == 'qCurveTo':
            pts, p0 = list(a), c[-1]
            while pts:
                p1 = pts.pop(0)
                p2 = pts.pop(0) if len(pts) == 1 else tuple((p1[k] + pts[0][k]) / 2 for k in (0, 1))
                c += [tuple((1 - t) ** 2 * p0[k] + 2 * t * (1 - t) * p1[k] + t * t * p2[k] for k in (0, 1)) for t in (i / n for i in range(1, n + 1))]
                p0 = p2
        elif op == 'closePath':
            gata.append(c)
            c = []
    return [c for c in gata if len(c) > 2]


def litere(text=TEXT, urma=URMA, gros=GROS):
    f = TTFont(FONT)
    f.flavor = None
    brut = io.BytesIO()
    f.save(brut)
    font = hb.Font(hb.Face(hb.Blob(brut.getvalue())))
    rand = hb.Buffer()
    rand.add_str(text)
    rand.guess_segment_properties()
    hb.shape(font, rand, {'kern': True, 'liga': False})
    semne, ordine = f.getGlyphSet(), f.getGlyphOrder()

    def poligon(nume):
        creion, g = DecomposingRecordingPen(semne), Polygon()
        semne[nume].draw(creion)
        for c in contururi(creion.value):
            g = g.symmetric_difference(make_valid(Polygon(c)))
        return g.buffer(0)

    jos, sus = poligon(f.getBestCmap()[ord('E')]).bounds[1::2]
    s, x, out = 100 / (sus - jos), 0., []
    for inf, poz in zip(rand.glyph_infos, rand.glyph_positions):
        g = affinity.affine_transform(poligon(ordine[inf.codepoint]), [s, 0, 0, -s, (x + poz.x_offset) * s, 100 + jos * s])
        out.append(g.buffer(gros, 12))
        x += poz.x_advance + urma / s
    return out


# ---------- desenul ----------
def lin(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2


def bucati(g):
    return [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and not p.is_empty]


def plin(g):                                       # fără golurile din litere
    return unary_union([Polygon(p.exterior) for p in bucati(g)])


def trece(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Plansa:
    def __init__(self, L, latime, margine):
        self.L = L
        x0, y0, x1, y1 = self.b = unary_union(L).bounds
        self.x0, self.y0, self.u = x0 - margine, y0 - margine, latime / (x1 - x0 + 2 * margine)
        self.W, self.H = latime, round((y1 - y0 + 2 * margine) * self.u)
        Y, X = np.mgrid[0:self.H, 0:self.W].astype(float)
        self.x, self.y = X / self.u + self.x0, Y / self.u + self.y0
        self.la_margine = np.minimum.reduce([X, Y, self.W - 1 - X, self.H - 1 - Y]) / self.u
        self.C, self.A = np.zeros((self.H, self.W, 3)), np.zeros((self.H, self.W))

    def masca(self, g, ss=4):
        k, im = self.u * ss, Image.new('L', (self.W * ss, self.H * ss))
        d = ImageDraw.Draw(im)
        for p in bucati(g):
            for inel, v in [(p.exterior, 255)] + [(i, 0) for i in p.interiors]:
                d.polygon([((x - self.x0) * k, (y - self.y0) * k) for x, y in inel.coords], fill=v)
        return np.asarray(im.resize((self.W, self.H), Image.BOX), float) / 255

    def pune(self, m, c):
        self.C = self.C * (1 - m[..., None]) + c * m[..., None]
        self.A = self.A * (1 - m) + m

    def luciu(self, g):
        """panglica albă de lângă marginea dinspre lumină (stânga sus), subțiată la capete"""
        d = distance_transform_edt(self.masca(plin(g)) > .5) / self.u
        ey, ex = np.gradient(gaussian_filter(d, 2.6 * self.u))
        ex, ey = -ex * self.u, -ey * self.u
        lung = np.hypot(ex, ey) + 1e-6
        fata = (ex * -.50 + ey * -.87) / lung
        lat = np.clip((fata - .72) / .28, 0, 1) ** .6 * 3 * trece(.45, .95, lung)
        return np.clip((lat * .8 - np.abs(d - 7.2)) * self.u / 1.2, 0, 1) * trece(.15, .6, lat) * .95

    def imagine(self):
        a = np.clip(self.A, 0, 1)
        rgb = np.where(a[..., None] > 1e-4, self.C / np.maximum(a, 1e-4)[..., None], 0)
        return Image.fromarray((np.dstack([np.clip(rgb, 0, 1) ** (1 / 2.2), a]) * 255).round().astype('uint8'), 'RGBA')


def piesa(L, latime, margine=MARGINE, contur=5., intre=5., linie=1.7, stralucire=True, luciu=True):
    p = Plansa(L, latime, margine)
    tot = unary_union(L)
    if stralucire:
        m = p.masca(tot)
        g = np.clip(gaussian_filter(m, 14 * p.u) * .34 + gaussian_filter(m, 4 * p.u) * .14, 0, .7)
        p.pune(g * trece(0, 22, p.la_margine), lin(VIOLET))
    negru = plin(tot.buffer(contur, 16))
    if linie:
        p.pune(p.masca(negru.buffer(linie, 16)), lin(LINIE))
    p.pune(p.masca(negru), lin(NEGRU))
    folie, fata = np.zeros((p.H, p.W)), None
    for g in L:                                    # litera din stânga stă peste cea din dreapta
        vede = g if fata is None else g.difference(fata)
        um = g.buffer(intre, 12)
        fata = um if fata is None else fata.union(um)
        m = p.masca(vede)
        _, y0, _, y1 = g.bounds
        v = np.clip((p.y - y0) / (y1 - y0) + .05 * np.sin(p.x / 60), 0, 1)
        c = np.dstack([np.interp(v, [a for a, _ in DEGRADE], [lin(h)[k] for _, h in DEGRADE]) for k in range(3)])
        if luciu:
            c += (1 - c) * p.luciu(g)[..., None]
        p.pune(m, c)
        folie = np.maximum(folie, m)
    return p, folie


if __name__ == '__main__':
    dest = RAD / 'src/assets/graffiti'
    L = litere()
    for nume, latime in (('mare', 1800), ('mic', 1000)):
        p, folie = piesa(L, latime)
        im = p.imagine()
        im.save(dest / f'sodoberki-{nume}.avif', quality=66, speed=2)
        im.save(dest / f'sodoberki-{nume}.webp', quality=84, method=6)
        if nume == 'mare':
            x0, y0, x1, y1 = p.b
            w, h = x1 - x0, y1 - y0
            print(f'{p.W}x{p.H}; cutia literelor {w:.1f} / {h:.1f}; left {-MARGINE / w:.4%} top {-MARGINE / h:.4%} width {p.W / p.u / w:.4%} height {p.H / p.u / h:.4%}')
            a = Image.fromarray((folie * 255).round().astype('uint8'))
            Image.merge('RGBA', [Image.new('L', a.size, 255)] * 3 + [a]).save(dest / 'folie.webp', quality=60, alpha_quality=90, method=6)
        if len(sys.argv) > 1:
            im.save(Path(sys.argv[1]) / f'piesa-{nume}.png')
    # în meniu are ~36 px înălțime: fără strălucire și linie, cu spații ceva mai late între litere
    m, _ = piesa(L, 640, margine=6, contur=5.5, intre=6.5, linie=0, stralucire=False, luciu=False)
    m.imagine().save(dest / 'mini.webp', quality=88, method=6)
    print('mini', m.W, m.H)
