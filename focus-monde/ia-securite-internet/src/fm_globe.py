"""Globe orthographique et cartes planes (données Natural Earth, domaine public).

Géographie exacte : les pays sont dessinés à partir des polygones Natural Earth 1:50m et les villes
placées par leurs coordonnées réelles.
"""
import functools
import json
import os

import cv2
import numpy as np
from PIL import Image, ImageDraw

from fm_style import (ARDOISE, H, IVOIRE, NUIT, NUIT_CLAIR, NUIT_PROFOND, OR, RACINE, W, blit, clamp01, lisse,
                      sortie, texte)

CARTES = os.path.join(RACINE, "ressources", "cartes")

VILLES = {  # (latitude, longitude)
    "kinshasa": (-4.325, 15.322), "bruxelles": (50.85, 4.35), "francfort": (50.11, 8.68), "paris": (48.86, 2.35),
    "londres": (51.51, -0.13), "washington": (38.90, -77.04), "ashburn": (39.04, -77.49), "new_york": (40.71, -74.01),
    "san_francisco": (37.77, -122.42), "pekin": (39.90, 116.40), "shanghai": (31.23, 121.47), "shenzhen": (22.54, 114.06),
    "singapour": (1.35, 103.82), "tokyo": (35.68, 139.69), "bangalore": (12.97, 77.59), "nairobi": (-1.29, 36.82),
    "lagos": (6.52, 3.38), "johannesburg": (-26.20, 28.05), "le_caire": (30.04, 31.24), "dakar": (14.72, -17.47),
    "abidjan": (5.36, -4.01), "sao_paulo": (-23.55, -46.63), "sydney": (-33.87, 151.21), "dubai": (25.20, 55.27),
    "marseille": (43.30, 5.37), "kigali": (-1.95, 30.06), "addis_abeba": (9.03, 38.74), "casablanca": (33.57, -7.59),
    "luanda": (-8.84, 13.23), "mombasa": (-4.04, 39.67), "moscou": (55.76, 37.62), "mumbai": (19.08, 72.88),
}

UE27 = {"AUT", "BEL", "BGR", "HRV", "CYP", "CZE", "DNK", "EST", "FIN", "FRA", "DEU", "GRC", "HUN", "IRL", "ITA", "LVA",
        "LTU", "LUX", "MLT", "NLD", "POL", "PRT", "ROU", "SVK", "SVN", "ESP", "SWE"}


@functools.lru_cache(maxsize=1)
def pays():
    gj = json.load(open(os.path.join(CARTES, "ne_50m_admin_0_countries.geojson")))
    out = []
    for f in gj["features"]:
        pr = f["properties"]
        code = pr.get("ADM0_A3") or pr.get("ISO_A3")
        g = f["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        out.append((code, pr.get("CONTINENT"), [np.array(p[0], np.float64) for p in polys]))
    return out


# ================================================================ texture du globe
@functools.lru_cache(maxsize=1)
def texture(TW=4096):
    TH = TW // 2
    S = 2  # suréchantillonnage
    img = Image.new("RGB", (TW * S, TH * S), tuple(int(v * 255) for v in NUIT_PROFOND))
    d = ImageDraw.Draw(img)
    terre = tuple(int(v * 255) for v in (NUIT_CLAIR * 1.25))
    bord = tuple(int(v * 255) for v in (ARDOISE * 0.55 + NUIT_CLAIR * 0.45))

    def px(c):
        return [((lon + 180) / 360 * TW * S, (90 - lat) / 180 * TH * S) for lon, lat in c]

    for code, cont, polys in pays():
        for p in polys:
            d.polygon(px(p), fill=terre, outline=bord, width=2)
    img = img.resize((TW, TH), Image.LANCZOS)
    tex = np.asarray(img, np.float32) / 255
    # graticule discret
    for lon in range(-180, 180, 30):
        x = int((lon + 180) / 360 * TW)
        tex[:, x:x + 1] = tex[:, x:x + 1] * 0.75 + ARDOISE * 0.25
    for lat in range(-60, 90, 30):
        y = int((90 - lat) / 180 * TH)
        tex[y:y + 1] = tex[y:y + 1] * 0.75 + ARDOISE * 0.25
    # lumières nocturnes NASA (Black Marble 2016) en or champagne, si disponibles
    bm = os.path.join(RACINE, "ressources", "images", "terre_nuit_2016.jpg")
    if os.path.exists(bm):
        lum = cv2.imread(bm, cv2.IMREAD_GRAYSCALE)
        lum = cv2.resize(lum, (TW, TH), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        lights = np.clip((lum - 0.12) / 0.88, 0, 1) ** 1.3
        tex = tex + lights[..., None] * (OR * 1.35)
    return np.clip(tex, 0, 1.4).astype(np.float32)


def _rot(lat0, lon0):
    """Matrice : coordonnées terrestres (x vers lon0/lat0) -> repère vue (X droite, Y haut, Z vers caméra)."""
    la, lo = np.radians(lat0), np.radians(lon0)
    # vecteurs de base du point central
    z = np.array([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)])
    x = np.array([-np.sin(lo), np.cos(lo), 0.0])
    y = np.cross(z, x)
    return np.stack([x, y, z])  # lignes


def vec(lat, lon):
    la, lo = np.radians(lat), np.radians(lon)
    return np.array([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)])


class Globe:
    def __init__(self, cx, cy, R, lat0, lon0):
        self.cx, self.cy, self.R = cx, cy, R
        self.M = _rot(lat0, lon0)

    def projette(self, v):
        p = self.M @ v
        return self.cx + self.R * p[0], self.cy - self.R * p[1], p[2]

    def dessine(self, fond, alpha=1.0, eclat=1.0):
        R, cx, cy = self.R, self.cx, self.cy
        tex = texture()
        TH, TW = tex.shape[:2]
        x0, x1 = int(max(0, cx - R * 1.3)), int(min(W, cx + R * 1.3))
        y0, y1 = int(max(0, cy - R * 1.3)), int(min(H, cy + R * 1.3))
        if x1 <= x0 or y1 <= y0:
            return
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        X = (xx - cx) / R
        Y = -(yy - cy) / R
        r2 = X * X + Y * Y
        dedans = r2 < 1
        Z = np.sqrt(np.clip(1 - r2, 0, 1))
        Mt = self.M.T.astype(np.float32)  # vue -> terre
        ex = Mt[0, 0] * X + Mt[0, 1] * Y + Mt[0, 2] * Z
        ey = Mt[1, 0] * X + Mt[1, 1] * Y + Mt[1, 2] * Z
        ez = Mt[2, 0] * X + Mt[2, 1] * Y + Mt[2, 2] * Z
        lat = np.degrees(np.arcsin(np.clip(ez, -1, 1)))
        lon = np.degrees(np.arctan2(ey, ex))
        mx = ((lon + 180) / 360 * TW).astype(np.float32)
        my = ((90 - lat) / 180 * TH).astype(np.float32)
        col = cv2.remap(tex, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
        ombre = (0.45 + 0.55 * Z ** 0.6)[..., None]
        col = col * ombre * eclat
        # bord lumineux (limbe)
        r = np.sqrt(r2)
        limbe = np.exp(-((1 - r) / 0.05) ** 2) * dedans
        att = np.clip((1.28 - r) / 0.18, 0, 1) ** 2
        halo = (np.exp(-((r - 1) / 0.03) ** 2) * 0.45 + np.exp(-np.clip(r - 1, 0, None) / 0.07) * 0.22) * (~dedans) * att
        zone = fond[y0:y1, x0:x1]
        a = dedans[..., None].astype(np.float32) * alpha
        # anti-crénelage du bord
        a = a * np.clip((1 - r) * R, 0, 1)[..., None] + 0 * a
        zone[:] = zone * (1 - a) + col * a
        glow = (limbe * 0.35 + halo)[..., None] * alpha
        zone += glow * (OR * 0.25 + np.array([0.20, 0.32, 0.50], np.float32) * 0.6)
        np.clip(zone, 0, 1.2, out=zone)


def arc_points(a, b, n=64, hauteur=0.18):
    va, vb = vec(*a), vec(*b)
    om = np.arccos(np.clip(va @ vb, -1, 1))
    s = np.linspace(0, 1, n)
    if om < 1e-6:
        pts = np.repeat(va[None], n, 0)
    else:
        pts = (np.sin((1 - s) * om)[:, None] * va + np.sin(s * om)[:, None] * vb) / np.sin(om)
    h = 1 + hauteur * min(1.0, om / 1.2) * np.sin(np.pi * s)
    return pts * h[:, None]


class Calque:
    """Calque de tracés lumineux (uint8, anticrénelé) composé en or avec halo."""

    def __init__(self, ech=1.0):
        self.ech = ech
        self.m = np.zeros((int(H * ech), int(W * ech)), np.uint8)
        self.m2 = np.zeros_like(self.m)  # ivoire

    def ligne(self, pts, intens=255, ep=2, ivoire=False):
        if len(pts) < 2:
            return
        p = (np.asarray(pts) * self.ech * 16).astype(np.int32)
        cv2.polylines(self.m2 if ivoire else self.m, [p], False, int(intens), ep, cv2.LINE_AA, shift=4)

    def point(self, x, y, r, intens=255, plein=True, ivoire=False, ep=2):
        cv2.circle(self.m2 if ivoire else self.m, (int(x * self.ech * 16), int(y * self.ech * 16)), int(r * self.ech * 16),
                   int(intens), -1 if plein else ep, cv2.LINE_AA, shift=4)

    def compose(self, fond, alpha=1.0, halo=1.0, coul=OR):
        for m, c in ((self.m, coul), (self.m2, IVOIRE)):
            if not m.any():
                continue
            f = m.astype(np.float32) / 255
            if halo:
                petit = cv2.resize(f, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
                g = cv2.GaussianBlur(petit, (0, 0), 3.0)
                g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
            else:
                g = 0
            if self.ech != 1:
                f = cv2.resize(f, (W, H), interpolation=cv2.INTER_LINEAR)
            tot = (f + g * 1.6 * halo)[..., None] * alpha
            fond += tot * c
        np.clip(fond, 0, 1, out=fond)


def dessine_arc_globe(cal, g, a, b, prog, hauteur=0.18, intens=230, impulsion=None, ep=2):
    pts3 = arc_points(a, b, 80, hauteur)
    n = max(2, int(len(pts3) * clamp01(prog)))
    seg = []
    for v in pts3[:n]:
        x, y, z = g.projette(v)
        r = np.hypot((x - g.cx) / g.R, (y - g.cy) / g.R)
        visible = z > -0.02 or r > 1.0
        if visible:
            seg.append((x, y))
        else:
            if len(seg) > 1:
                cal.ligne(seg, intens, ep)
            seg = []
    if len(seg) > 1:
        cal.ligne(seg, intens, ep)
    if impulsion is not None and prog >= 1:
        k = int(clamp01(impulsion) * (len(pts3) - 1))
        x, y, z = g.projette(pts3[k])
        if z > -0.02:
            cal.point(x, y, 4.5, 255, ivoire=True)


def noeud_globe(cal, g, ville, t, alpha=1.0, r=5):
    x, y, z = g.projette(vec(*VILLES[ville]))
    if z <= 0.02:
        return None
    cal.point(x, y, r, int(255 * alpha))
    rr = r + 6 + 10 * ((t * 0.7) % 1)
    cal.point(x, y, rr, int(140 * alpha * (1 - (t * 0.7) % 1)), plein=False, ep=1)
    return x, y


# ================================================================ cadenas
def cadenas(cal, cx, cy, taille, prog=1.0, fissure=0.0, ouvert=0.0, intens=255, ivoire=False):
    """Cadenas vectoriel ; fissure ∈ [0,1] trace une fissure lumineuse."""
    w = taille
    h = taille * 0.78
    bx0, by0 = cx - w / 2, cy - h * 0.25
    # anse
    ry = taille * 0.42
    anse_y = by0 - ouvert * taille * 0.25
    n = int(40 * clamp01(prog))
    pts = [(cx + w * 0.32 * np.cos(a), anse_y - ry * np.sin(a)) for a in np.linspace(np.pi, 0, 40)[:n]]
    if n > 1:
        pts = [(pts[0][0], by0 + 2)] + pts + ([(pts[-1][0], anse_y + (by0 - anse_y))] if n == 40 else [])
        cal.ligne(pts, intens, max(2, int(taille * 0.07)), ivoire=ivoire)
    # corps (rectangle arrondi)
    k = clamp01(prog * 1.4 - 0.2)
    if k > 0:
        rr = taille * 0.1
        coins = []
        for (ccx, ccy, a0) in ((bx0 + w - rr, by0 + rr, -90), (bx0 + w - rr, by0 + h - rr, 0), (bx0 + rr, by0 + h - rr, 90),
                               (bx0 + rr, by0 + rr, 180)):
            for a in np.radians(np.linspace(a0, a0 + 90, 8)):
                coins.append((ccx + rr * np.cos(a), ccy + rr * np.sin(a)))
        coins.append(coins[0])
        m = max(2, int(len(coins) * k))
        cal.ligne(coins[:m], intens, max(2, int(taille * 0.05)), ivoire=ivoire)
        if k >= 1:
            cal.point(cx, by0 + h * 0.42, taille * 0.07, intens, ivoire=ivoire)
            cal.ligne([(cx, by0 + h * 0.45), (cx, by0 + h * 0.68)], intens, max(2, int(taille * 0.045)), ivoire=ivoire)
    if fissure > 0:
        rng = np.random.default_rng(3)
        pts = [(cx + w * 0.08, by0 - ry * 0.9)]
        y = by0 - ry * 0.9
        for i in range(9):
            y += (h + ry) / 9
            pts.append((cx + rng.uniform(-0.16, 0.16) * w, y))
        m = max(2, int(len(pts) * clamp01(fissure)))
        cal.ligne(pts[:m], 255, max(2, int(taille * 0.03)), ivoire=True)


def cle(cal, cx, cy, taille, prog=1.0, intens=255):
    r = taille * 0.22
    n = int(36 * clamp01(prog * 1.5))
    pts = [(cx - taille * 0.3 + r * np.cos(a), cy + r * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 36)[:n]]
    cal.ligne(pts, intens, max(2, int(taille * 0.06)))
    k = clamp01(prog * 1.5 - 0.5)
    if k > 0:
        x0 = cx - taille * 0.3 + r
        x1 = x0 + (taille * 0.75) * k
        cal.ligne([(x0, cy), (x1, cy)], intens, max(2, int(taille * 0.06)))
        if k >= 1:
            for dx in (0.45, 0.6):
                xx = x0 + taille * dx
                cal.ligne([(xx, cy), (xx, cy + taille * 0.16)], intens, max(2, int(taille * 0.06)))


# ================================================================ carte plane
class Carte:
    """Carte équirectangulaire stylisée, rendue une fois en haute définition puis cadrée par caméra."""
    PPD = 16  # pixels par degré

    def __init__(self, surbrillances=()):
        self.Wm, self.Hm = 360 * self.PPD, 180 * self.PPD
        self.base = self._rend(None)
        self.calques = {nom: self._rend(codes) for nom, codes in surbrillances}

    def _rend(self, codes):
        S = 1
        P = self.PPD * S
        if codes is None:
            img = Image.new("RGB", (self.Wm * S, self.Hm * S), tuple(int(v * 255) for v in NUIT_PROFOND))
        else:
            img = Image.new("L", (self.Wm * S, self.Hm * S), 0)
        d = ImageDraw.Draw(img)
        terre = tuple(int(v * 255) for v in (NUIT_CLAIR * 1.3))
        bord = tuple(int(v * 255) for v in (ARDOISE * 0.6 + NUIT_CLAIR * 0.4))
        for code, cont, polys in pays():
            if codes is not None and code not in codes:
                continue
            for p in polys:
                xy = [((lon + 180) * P, (90 - lat) * P) for lon, lat in p]
                if codes is None:
                    d.polygon(xy, fill=terre, outline=bord, width=2)
                else:
                    d.polygon(xy, fill=255)
        arr = np.asarray(img)
        if codes is None:
            arr = arr.astype(np.float32) / 255
            return arr
        m = arr.astype(np.float32) / 255
        contour = cv2.morphologyEx(arr, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)).astype(np.float32) / 255
        return (m, contour)

    def xy(self, lat, lon):
        return (lon + 180) * self.PPD, (90 - lat) * self.PPD

    def camera(self, lon_c, lat_c, largeur_deg):
        """Matrice affine carte -> écran pour un cadrage centré (lon_c, lat_c) de largeur donnée."""
        s = W / (largeur_deg * self.PPD)
        cx, cy = self.xy(lat_c, lon_c)
        return np.array([[s, 0, W / 2 - s * cx], [0, s, H / 2 - s * cy]], np.float32)

    def rend(self, M, surbr=None):
        """surbr : dict nom -> (alpha, couleur)."""
        img = cv2.warpAffine(self.base, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=tuple(float(v) for v in NUIT_PROFOND))
        for nom, (a, coul) in (surbr or {}).items():
            if a <= 0:
                continue
            m, c = self.calques[nom]
            mm = cv2.warpAffine(m, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
            cc = cv2.warpAffine(c, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
            img = img * (1 - mm * 0.18 * a) + np.asarray(coul, np.float32) * mm * 0.16 * a
            img = img + cc * np.asarray(coul, np.float32) * 0.85 * a
        return img

    @staticmethod
    def ecran(M, x, y):
        return M[0, 0] * x + M[0, 2], M[1, 1] * y + M[1, 2]


def interp_cam(c0, c1, p):
    p = lisse(p)
    lon = c0[0] + (c1[0] - c0[0]) * p
    lat = c0[1] + (c1[1] - c0[1]) * p
    # interpolation géométrique de la largeur (zoom régulier)
    lar = c0[2] * (c1[2] / c0[2]) ** p
    return lon, lat, lar


def arc_plan(x0, y0, x1, y1, n=60, courbe=0.22):
    d = np.hypot(x1 - x0, y1 - y0)
    s = np.linspace(0, 1, n)
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    nx, ny = -(y1 - y0) / (d + 1e-6), (x1 - x0) / (d + 1e-6)
    if ny > 0:
        nx, ny = -nx, -ny
    cx, cy = mx + nx * d * courbe, my + ny * d * courbe
    xs = (1 - s) ** 2 * x0 + 2 * (1 - s) * s * cx + s ** 2 * x1
    ys = (1 - s) ** 2 * y0 + 2 * (1 - s) * s * cy + s ** 2 * y1
    return np.stack([xs, ys], 1)


def etiquette_carte(fond, x, y, txt, a=1.0, cote="d", taille=24, coul=IVOIRE):
    sp = texte(txt.upper(), "sans_sb", taille, tuple(coul), esp=2.5, ombre=4)
    if cote == "d":
        blit(fond, sp, x + 16, y - sp.h / 2, a)
    elif cote == "g":
        blit(fond, sp, x - 16 - sp.w, y - sp.h / 2, a)
    elif cote == "h":
        blit(fond, sp, x - sp.w / 2, y - sp.h - 10, a)
    else:
        blit(fond, sp, x - sp.w / 2, y + 10, a)
