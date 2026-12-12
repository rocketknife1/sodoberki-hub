"""Lame: fiecare literă e făcută din lame ascuțite care se încalecă. y în jos, înălțimea literei = 100."""
import math
import numpy as np
from shapely import affinity
from shapely.geometry import Polygon, MultiPolygon, Point
from shapely.ops import unary_union


def unit(v):
    return v / (np.linalg.norm(v) + 1e-9)


def catmull(pts, n=120):
    """Catmull-Rom centripetal prin puncte (fără bucle la puncte inegale)"""
    P = [np.array(p, float) for p in pts]
    P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1:i + 3]
        t0 = 0
        t1 = t0 + np.linalg.norm(p1 - p0) ** 0.5
        t2 = t1 + np.linalg.norm(p2 - p1) ** 0.5
        t3 = t2 + np.linalg.norm(p3 - p2) ** 0.5
        for t in np.linspace(t1, t2, n, endpoint=False):
            a1 = (t1 - t) / (t1 - t0) * p0 + (t - t0) / (t1 - t0) * p1
            a2 = (t2 - t) / (t2 - t1) * p1 + (t - t1) / (t2 - t1) * p2
            a3 = (t3 - t) / (t3 - t2) * p2 + (t - t2) / (t3 - t2) * p3
            b1 = (t2 - t) / (t2 - t0) * a1 + (t - t0) / (t2 - t0) * a2
            b2 = (t3 - t) / (t3 - t1) * a2 + (t - t1) / (t3 - t1) * a3
            out.append((t2 - t) / (t2 - t1) * b1 + (t - t1) / (t2 - t1) * b2)
    out.append(P[-2])
    return np.array(out)


def resample(c, n):
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
    u = np.linspace(0, s[-1], n)
    return np.c_[np.interp(u, s, c[:, 0]), np.interp(u, s, c[:, 1])]


def mono(xs, ys, x):
    """interpolare cubică monotonă (lățimea nu face valuri)"""
    xs, ys = np.array(xs, float), np.array(ys, float)
    h = np.diff(xs); dl = np.diff(ys) / h
    m = np.zeros(len(xs))
    for i in range(1, len(xs) - 1):
        if dl[i - 1] * dl[i] > 0:
            w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
            m[i] = (w1 + w2) / (w1 / dl[i - 1] + w2 / dl[i])
    m[0], m[-1] = dl[0], dl[-1]
    k = np.clip(np.searchsorted(xs, x, side='right') - 1, 0, len(xs) - 2)
    t = (x - xs[k]) / h[k]
    return ((1 + 2 * t) * (1 - t) ** 2 * ys[k] + t * (1 - t) ** 2 * h[k] * m[k]
            + t * t * (3 - 2 * t) * ys[k + 1] + t * t * (t - 1) * h[k] * m[k + 1])


def bez(a, c, b, n=40):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * a + 2 * t * (1 - t) * c + t * t * b


def poly(pts):
    g = Polygon(pts).buffer(0)
    return g


def blade(pts, w, side=(0.5, 0.5), thorns=(), n=420):
    """lamă: linie de mijloc + lățimi [(t, lățime)]; lățime 0 la capăt = vârf.
    side = cum se împarte lățimea (stânga, dreapta mersului). thorns = (t, parte, ieșire, aplecare, bază)"""
    c = resample(catmull(pts), n)
    tg = np.gradient(c, axis=0)
    tg /= np.linalg.norm(tg, axis=1)[:, None]
    nl = np.c_[tg[:, 1], -tg[:, 0]]  # stânga mersului (y în jos)
    t = np.linspace(0, 1, n)
    W = np.maximum(mono([a for a, _ in w], [b for _, b in w], t), 0)
    L, R = c + nl * (W * side[0])[:, None], c - nl * (W * side[1])[:, None]
    quads = [poly([L[i], L[i + 1], R[i + 1], R[i]]) for i in range(n - 1)]
    g = unary_union([q for q in quads if q.area > 1e-9])
    for th in thorns:
        tt, sd, out, lean, base = th
        E = L if sd > 0 else R
        nn = nl if sd > 0 else -nl
        i = int(tt * (n - 1)); b = int(base * (n - 1))
        i0, i1 = max(i - b, 0), min(i + b, n - 1)
        a, z = E[i0], E[i1]
        tip = E[i] + nn[i] * out + tg[i] * lean
        # iese pe tangentă din partea din care vine și se întoarce scobit
        if lean >= 0:
            p1 = bez(a, a + tg[i0] * np.linalg.norm(tip - a) * 0.55, tip)
            p2 = bez(tip, E[i] * 0.55 + z * 0.45 + nn[i] * out * 0.12, z)
        else:
            p1 = bez(a, E[i] * 0.55 + a * 0.45 + nn[i] * out * 0.12, tip)
            p2 = bez(tip, z - tg[i1] * np.linalg.norm(tip - z) * 0.55, z)
        inner = c[i1:i0 - 1 if i0 else None:-1]
        g = unary_union([g, poly(np.r_[p1, p2[1:], inner])])
    return clean(g)


def shard(*v, n=60):
    """poligon cu muchii curbate: (x, y, b) - b = cât iese muchia spre vârful următor (+ în afară, - scobit), din lungimea ei"""
    V = [(np.array(p[:2], float), p[2] if len(p) > 2 else 0) for p in v]
    a = sum(V[i][0][0] * V[(i + 1) % len(V)][0][1] - V[(i + 1) % len(V)][0][0] * V[i][0][1] for i in range(len(V)))
    s = 1 if a > 0 else -1  # orientarea
    out = []
    for i, (p, b) in enumerate(V):
        q = V[(i + 1) % len(V)][0]
        e = q - p
        nrm = np.array([e[1], -e[0]]) * s
        m = (p + q) / 2 + nrm * b * 2
        out += list(bez(p, m, q, n))[:-1]
    return poly(out)


def d(g):
    gs = g.geoms if isinstance(g, MultiPolygon) or g.geom_type == 'GeometryCollection' else [g]
    s = ''
    for p in gs:
        if p.geom_type != 'Polygon':
            continue
        for ring in [p.exterior, *p.interiors]:
            c = list(ring.coords)
            s += 'M' + ' '.join(f'{x:.2f},{y:.2f}' for x, y in c[:-1]) + 'Z'
    return s


def tips(g, lim=80, back=3.0):
    """vârfurile ascuțite: (punct, direcție, unghi, funcția poziție pe contur, abscisa)"""
    out = []
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        c = np.array(p.exterior.coords)[:-1]
        if not p.exterior.is_ccw:
            c = c[::-1]
        cc = np.r_[c, c[:1]]
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(cc, axis=0), axis=1))]
        T = s[-1]

        def at(u, cc=cc, s=s, T=T):
            u = np.mod(u, T)
            return np.stack([np.interp(u, s, cc[:, 0]), np.interp(u, s, cc[:, 1])], -1)
        a, z = at(s[:-1] - back), at(s[:-1] + back)
        u = (a - c) / np.linalg.norm(a - c, axis=1)[:, None]
        v = (z - c) / np.linalg.norm(z - c, axis=1)[:, None]
        ang = np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
        cr = (c - a)[:, 0] * (z - c)[:, 1] - (c - a)[:, 1] * (z - c)[:, 0]
        kept = []
        for i in np.argsort(ang):
            if ang[i] >= lim:
                break
            if cr[i] > 0 and all(np.linalg.norm(c[i] - k[0]) > 6 for k in kept):
                kept.append((c[i], -unit(u[i] + v[i]), ang[i], at, s[i]))
        out += kept
    return out


def outline(g, r, spike=3.0):
    """contur: rotunjit pe laturi, iar la vârfuri tras ascuțit în continuarea lamei"""
    T = tips(g)
    parts, cut = [], []
    for b, dr, ang, at, s0 in T:
        L = r * 3.2
        cut.append(Point(*b).buffer(L * 0.72))
        a, a2 = at(s0 - L), at(s0 - L * 0.8)
        z, z2 = at(s0 + L), at(s0 + L * 0.8)
        ta, tz = unit(a2 - a), unit(z2 - z)
        na, nz = np.array([ta[1], -ta[0]]), np.array([-tz[1], tz[0]])
        A, Z = a + na * r, z + nz * r
        q = b + dr * r * spike * (1 - ang / 150)
        ka, kz = np.linalg.norm(q - A) * 0.5, np.linalg.norm(q - Z) * 0.5
        parts.append(poly(np.r_[bez(A, A + ta * ka, q), bez(q, Z + tz * kz, Z)[1:], [z, a]]))
    core = g.difference(unary_union(cut)) if cut else g
    return unary_union([core.buffer(r, 12), g, *parts])


def clean(g, r=1.6):
    """scoate crestăturile mici din colțurile interioare"""
    return g.buffer(r, join_style='mitre', mitre_limit=8).buffer(-r, join_style='mitre', mitre_limit=8)
