"""Plans réels : photographies (travelling / zoom), cadres, mosaïques, séquences vidéo."""
import functools
import os

import cv2
import numpy as np

from fm_style import (ARDOISE, H, IVOIRE, NUIT, NUIT_PROFOND, OR, RACINE, W, blit, clamp01,
                      entree_sortie, lisse, masque_arrondi, pilule, rect, sortie, texte, vignette)

IMAGES = os.path.join(RACINE, "ressources", "images")
VIDEOS = os.path.join(RACINE, "ressources", "videos")
MARGE = 1.3  # résolution de travail : couverture × 1,3 (zoom jusqu'à 1,3 sans perte)


def etalonner(img, sat=0.84, force=1.0):
    """Étalonnage « documentaire » : désaturation légère, noirs bleutés, hautes lumières douces."""
    x = img.astype(np.float32) / 255.0
    lum = (x @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    x = lum + (x - lum) * (1 - (1 - sat) * force)
    # courbe en S douce
    x = x + 0.12 * force * (x - 0.5) * (1 - np.abs(2 * x - 1))
    # noirs teintés bleu nuit, hautes lumières légèrement chaudes
    x = x * (1 - 0.06 * force) + NUIT * 0.10 * force * (1 - lum) ** 2 + OR * 0.035 * force * lum ** 2
    return np.clip(x, 0, 1)


@functools.lru_cache(maxsize=10)
def source(ident, sat=0.84, contenir=False):
    """Image étalonnée, redimensionnée pour couvrir 1920×1080 × MARGE (ou contenir en hauteur)."""
    img = cv2.imread(os.path.join(IMAGES, ident + ".jpg"), cv2.IMREAD_COLOR)
    if img is None:
        raise FileNotFoundError(ident)
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    h, w = img.shape[:2]
    if contenir:
        s = H * 0.80 * 1.08 / h
    else:
        s = max(W / w, H / h) * MARGE
    interp = cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC
    img = cv2.resize(img, (max(1, int(w * s)), max(1, int(h * s))), interpolation=interp)
    return etalonner(img, sat)


def kenburns(src, t, d, z0=1.0, z1=1.12, f0=(0.5, 0.5), f1=(0.5, 0.5), out=(W, H)):
    """Travelling numérique : zoom de z0 à z1, centre de f0 à f1 (coordonnées normalisées)."""
    Wo, Ho = out
    sh, sw = src.shape[:2]
    p = entree_sortie(t / d) * 0.65 + (t / d) * 0.35 if d > 0 else 0
    p = clamp01(p)
    z = z0 + (z1 - z0) * p
    fx = f0[0] + (f1[0] - f0[0]) * p
    fy = f0[1] + (f1[1] - f0[1]) * p
    cov = max(Wo / sw, Ho / sh)
    s = cov * z
    hw, hh = Wo / (2 * s), Ho / (2 * s)
    cx = np.clip(fx * sw, hw, sw - hw)
    cy = np.clip(fy * sh, hh, sh - hh)
    M = np.array([[s, 0, Wo / 2 - s * cx], [0, s, Ho / 2 - s * cy]], np.float32)
    return cv2.warpAffine(src, M, (Wo, Ho), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def plan_photo(p, t):
    d = p["t1"] - p["t0"]
    kb = p.get("kb", {})
    if p.get("cadre"):
        return plan_cadre(p, t)
    src = source(p["img"], p.get("sat", 0.84))
    img = kenburns(src, t + 0.5, d + 1.0, kb.get("z0", 1.0), kb.get("z1", 1.12), kb.get("f0", (0.5, 0.5)),
                   kb.get("f1", kb.get("f0", (0.5, 0.5))))
    sombre = p.get("sombre", 0.0)
    if sombre:
        img = img * (1 - sombre)
    return img * vignette(p.get("vignette", 0.55))


@functools.lru_cache(maxsize=6)
def _flou(ident):
    src = source(ident)
    small = cv2.resize(src, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), 9)
    return cv2.resize(small, (W + 120, H + 70), interpolation=cv2.INTER_LINEAR) * 0.38 + NUIT * 0.25


def plan_cadre(p, t):
    """Image portrait : fond flouté + image nette encadrée, légère dérive."""
    d = p["t1"] - p["t0"]
    fondf = _flou(p["img"])
    dx = int(np.clip(60 * (t / max(d, 1e-3)), 0, 119))
    img = fondf[35:35 + H, dx:dx + W].copy()
    src = source(p["img"], contenir=True)
    z = 1.0 + 0.06 * lisse(t / max(d, 1e-3))
    sh, sw = src.shape[:2]
    s = (H * 0.72 / sh) * z / 1.0
    nw, nh = int(sw * s / 1.08), int(sh * s / 1.08)
    vue = cv2.resize(src, (nw, nh), interpolation=cv2.INTER_AREA)
    pos = p.get("pos", 0.62)
    x0 = int(W * pos - nw / 2)
    y0 = int(H * 0.46 - nh / 2)
    _carte_arrondie(img, vue, x0, y0, rayon=26)
    return img * vignette(0.5)


def _carte_arrondie(img, vue, x0, y0, rayon=24, alpha=1.0):
    """Colle une image en carte flottante : coins arrondis, ombre douce, liseré discret."""
    nh, nw = vue.shape[:2]
    pilule(img, x0 + 10, y0 + 22, nw, nh, NUIT_PROFOND, 0.40 * alpha, r=rayon)
    pilule(img, x0 + 4, y0 + 10, nw, nh, NUIT_PROFOND, 0.30 * alpha, r=rayon)
    m = masque_arrondi(nw, nh, rayon) * alpha
    X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(W, x0 + nw), min(H, y0 + nh)
    if X1 <= X0 or Y1 <= Y0:
        return
    sl = (slice(Y0 - y0, Y1 - y0), slice(X0 - x0, X1 - x0))
    zone = img[Y0:Y1, X0:X1]
    zone[:] = zone * (1 - m[sl]) + vue[sl] * m[sl]
    pilule(img, x0, y0, nw, nh, IVOIRE, 0.0, bord=IVOIRE * 0.6 + OR * 0.4, ep=2, r=rayon, alpha_bord=0.55 * alpha)


def plan_mosaique(p, t):
    """Panneaux de photos révélés successivement, avec légende sous chaque panneau."""
    img = np.empty((H, W, 3), np.float32)
    img[:] = NUIT_PROFOND
    panneaux = [q for q in p["panneaux"] if os.path.exists(os.path.join(IMAGES, q["img"] + ".jpg"))] or p["panneaux"][:0]
    n = max(1, len(panneaux))
    gap = 18
    marge = 70
    pw = (W - 2 * marge - gap * (n - 1)) / n
    if p.get("decale"):  # place laissée en haut pour un titre
        ph = H * 0.50
        y0 = 340
    else:
        ph = H * 0.62
        y0 = (H - ph) / 2 - 40
    d = p["t1"] - p["t0"]
    for i, pan in enumerate(panneaux):
        t_in = pan.get("t", p["t0"] + i * 0.6) - p["t0"]
        a = lisse((t - t_in) / 0.7)
        if a <= 0:
            continue
        x0 = marge + i * (pw + gap)
        src = source(pan["img"])
        vue = kenburns(src, t - t_in + 0.5, d, pan.get("z0", 1.05), pan.get("z1", 1.15), pan.get("f", (0.5, 0.5)),
                       pan.get("f", (0.5, 0.5)), out=(int(pw), int(ph)))
        dy = (1 - sortie((t - t_in) / 0.9)) * 40
        yy = int(y0 + dy)
        _carte_arrondie(img, vue, int(x0), yy, rayon=22, alpha=a)
        rect(img, x0, yy + ph + 22, x0 + 40 * a, yy + ph + 25, OR, a)
        sp = texte(pan["legende"].upper(), "mont_sb", 26, tuple(IVOIRE), esp=3)
        blit(img, sp, x0 - 6, yy + ph + 36, a)
    return img * vignette(0.4)


# ---------------------------------------------------------------- vidéo
class LecteurVideo:
    def __init__(self, chemin):
        self.cap = cv2.VideoCapture(chemin)
        self.fps = self.cap.get(cv2.CAP_PROP_FPS)
        self.pos = -1
        self.derniere = None

    def image(self, sec):
        idx = int(round(sec * self.fps))
        if idx == self.pos and self.derniere is not None:
            return self.derniere
        if idx < self.pos or idx > self.pos + 90:
            self.cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
            self.pos = idx - 1
        fr = None
        while self.pos < idx:
            ok, fr = self.cap.read()
            if not ok:
                break
            self.pos += 1
        if fr is not None:
            self.derniere = fr
        return self.derniere


_LECTEURS = {}


def plan_video(p, t):
    chemin = os.path.join(VIDEOS, p["video"])
    lec = _LECTEURS.get(chemin)
    if lec is None:
        lec = _LECTEURS[chemin] = LecteurVideo(chemin)
    fr = lec.image(p.get("debut", 0) + t * p.get("vitesse", 1.0))
    fr = cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)
    d = p["t1"] - p["t0"]
    z = 1.04 + 0.05 * (t / max(d, 1e-3))
    fh, fw = fr.shape[:2]
    s = max(W / fw, H / fh) * z
    M = np.array([[s, 0, W / 2 - s * fw / 2], [0, s, H / 2 - s * fh / 2 + p.get("dy", 0)]], np.float32)
    img = cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    x = img.astype(np.float32) / 255.0
    # séquence ISS surexposée : compression des hautes lumières + étalonnage nuit
    x = np.clip(x, 0, 1) ** p.get("gamma", 1.9) * p.get("gain", 0.95)
    lum = (x @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    x = lum + (x - lum) * 0.75
    x = x + NUIT * 0.35 * (1 - lum) ** 2
    if p.get("dore"):
        x = x * (1 - 0.25) + (lum * OR * 1.1) * 0.25
    return np.clip(x, 0, 1) * vignette(0.6)
