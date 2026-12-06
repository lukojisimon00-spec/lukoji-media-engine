"""FOCUS MONDE — charte graphique, typographie et outils de composition.

Toutes les images de travail sont des tableaux numpy float32 RGB dans [0, 1], 1920×1080.
"""
import functools
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 30
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POLICES = os.path.join(RACINE, "ressources", "polices")


def hexrgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


NUIT = hexrgb("#101B2A")
OR = hexrgb("#D6B36D")
IVOIRE = hexrgb("#F3F1EB")
ARDOISE = hexrgb("#697586")
NUIT_PROFOND = hexrgb("#070D16")
NUIT_CLAIR = hexrgb("#1C2C42")


def c255(c, a=255):
    return tuple(int(round(v * 255)) for v in c) + (a,)


# ---------------------------------------------------------------- polices
FICHIERS = {
    # grands titres : Montserrat (variable) ; textes secondaires : Inter
    "titre": ("Montserrat.ttf", "ExtraBold"),
    "titre_noir": ("Montserrat.ttf", "Black"),
    "titre_reg": ("Montserrat.ttf", "SemiBold"),
    "titre_leger": ("Montserrat.ttf", "Light"),
    "mont_b": ("Montserrat.ttf", "Bold"),
    "mont_sb": ("Montserrat.ttf", "SemiBold"),
    "mont_m": ("Montserrat.ttf", "Medium"),
    "mont_i": ("Montserrat-Italic.ttf", "ExtraBold Italic"),
    "lead": ("Inter-Italic.ttf", "Medium Italic"),
    "lead_sb": ("Inter-Italic.ttf", "SemiBold Italic"),
    "lead_l": ("Inter-Italic.ttf", "Light Italic"),
    "sans": ("Inter-Regular.otf", None),
    "sans_m": ("Inter-Medium.otf", None),
    "sans_sb": ("Inter-SemiBold.otf", None),
    "sans_b": ("Inter-Bold.otf", None),
    "sans_l": ("Inter-Light.otf", None),
    "disp_b": ("InterDisplay-Bold.otf", None),
    "disp_sb": ("InterDisplay-SemiBold.otf", None),
    "disp_l": ("InterDisplay-Light.otf", None),
    "mono": ("DejaVuSansMono.ttf", None),
    "plex": ("IBMPlexMono-Medium.ttf", None),
}


@functools.lru_cache(maxsize=None)
def police(nom, taille):
    f, var = FICHIERS[nom]
    p = os.path.normpath(os.path.join(POLICES, f))
    fo = ImageFont.truetype(p, int(taille))
    if var:
        fo.set_variation_by_name(var)
    return fo


# ---------------------------------------------------------------- easing
def clamp01(x):
    return max(0.0, min(1.0, x))


def lisse(x):
    x = clamp01(x)
    return x * x * (3 - 2 * x)


def sortie(x):  # ease-out cubique
    x = clamp01(x)
    return 1 - (1 - x) ** 3


def entree_sortie(x):
    x = clamp01(x)
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def rebond(x, s=1.6):
    """Easing « back-out » : léger dépassement puis retour (apparitions vivantes)."""
    x = clamp01(x) - 1
    return 1 + (s + 1) * x ** 3 + s * x ** 2


def fenetre(t, t_in, t_out=None, fi=0.5, fo=0.5):
    """Opacité : fondu d'entrée à t_in, de sortie avant t_out."""
    a = lisse((t - t_in) / fi) if fi > 0 else float(t >= t_in)
    if t_out is not None:
        a *= lisse((t_out - t) / fo) if fo > 0 else float(t < t_out)
    return a


# ---------------------------------------------------------------- sprites texte
class Sprite:
    """Image RGBA pré-multipliée (float32) prête à être composée."""

    def __init__(self, rgba):
        a = rgba[..., 3:4].astype(np.float32) / 255.0
        self.rgb = rgba[..., :3].astype(np.float32) / 255.0 * a
        self.a = a
        self.h, self.w = rgba.shape[:2]


def _mesure(fo, txt, esp):
    if not txt:
        return 0
    if esp == 0:
        return fo.getlength(txt)
    return sum(fo.getlength(ch) for ch in txt) + esp * (len(txt) - 1)


def _dessine(d, x, y, txt, fo, coul, esp):
    if esp == 0:
        d.text((x, y), txt, font=fo, fill=coul)
        return x + fo.getlength(txt)
    for ch in txt:
        d.text((x, y), ch, font=fo, fill=coul)
        x += fo.getlength(ch) + esp
    return x - esp


@functools.lru_cache(maxsize=4096)
def texte(txt, nom="sans_sb", taille=40, coul=tuple(IVOIRE), esp=0.0, ombre=0.0, largeur_max=0,
          interligne=1.18, align="gauche", accent=tuple(OR)):
    """Rend un texte (multi-lignes avec \\n, mots entre *astérisques* en couleur d'accent)."""
    fo = police(nom, taille)
    asc, desc = fo.getmetrics()
    lignes = []
    for brut in txt.split("\n"):
        if largeur_max:
            mots, cur = brut.split(" "), ""
            for m in mots:
                essai = (cur + " " + m).strip()
                if _mesure(fo, essai.replace("*", ""), esp) > largeur_max and cur:
                    lignes.append(cur)
                    cur = m
                else:
                    cur = essai
            lignes.append(cur)
        else:
            lignes.append(brut)
    lh = int((asc + desc) * interligne)
    larg = [int(_mesure(fo, l.replace("*", ""), esp)) for l in lignes]
    pad = int(8 + ombre * 3)
    Wt, Ht = max(larg) + 2 * pad + 2, lh * (len(lignes) - 1) + asc + desc + 2 * pad
    img = Image.new("RGBA", (Wt, Ht), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i, l in enumerate(lignes):
        x = pad + (0 if align == "gauche" else (max(larg) - larg[i]) / (2 if align == "centre" else 1))
        y = pad + i * lh
        on = False
        for k, morceau in enumerate(l.split("*")):
            c = accent if on else coul
            x = _dessine(d, x, y, morceau, fo, c255(c), esp)
            on = not on
    arr = np.array(img)
    if ombre:
        import cv2
        a = arr[..., 3].astype(np.float32)
        sh = cv2.GaussianBlur(a, (0, 0), ombre) * 0.75
        out = np.zeros_like(arr)
        alpha = a / 255
        sha = sh / 255 * (1 - alpha)
        tot = alpha + sha
        out[..., 3] = np.clip(tot * 255, 0, 255).astype(np.uint8)
        for c in range(3):
            out[..., c] = np.clip(arr[..., c] * alpha / np.maximum(tot, 1e-6), 0, 255).astype(np.uint8)
        arr = out
    return Sprite(arr)


def blit(fond, sp, x, y, alpha=1.0, revele=1.0, ancre="hg"):
    """Compose le sprite sp sur fond (in-place). revele<1 : masque de gauche à droite."""
    if alpha <= 0.002 or revele <= 0:
        return
    x, y = int(round(x)), int(round(y))
    if ancre == "c":
        x -= sp.w // 2
        y -= sp.h // 2
    elif ancre == "hc":
        x -= sp.w // 2
    elif ancre == "hd":
        x -= sp.w
    elif ancre == "bc":
        x -= sp.w // 2
        y -= sp.h
    elif ancre == "bg":
        y -= sp.h
    elif ancre == "bd":
        x -= sp.w
        y -= sp.h
    wv = int(sp.w * clamp01(revele))
    x0, y0, x1, y1 = max(0, x), max(0, y), min(fond.shape[1], x + wv), min(fond.shape[0], y + sp.h)
    if x1 <= x0 or y1 <= y0:
        return
    sx, sy = x0 - x, y0 - y
    rgb = sp.rgb[sy:sy + y1 - y0, sx:sx + x1 - x0]
    a = sp.a[sy:sy + y1 - y0, sx:sx + x1 - x0]
    if revele < 1:
        # bord adouci du masque
        bord = min(40, wv)
        if bord > 2 and x1 - x0 >= bord and x + wv <= fond.shape[1]:
            ramp = np.ones(x1 - x0, np.float32)
            ramp[-bord:] = np.linspace(1, 0, bord)
            rgb = rgb * ramp[None, :, None]
            a = a * ramp[None, :, None]
    zone = fond[y0:y1, x0:x1]
    zone *= 1 - a * alpha
    zone += rgb * alpha


def rect(fond, x0, y0, x1, y1, coul, alpha=1.0):
    x0, y0, x1, y1 = [int(round(v)) for v in (x0, y0, x1, y1)]
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(fond.shape[1], x1), min(fond.shape[0], y1)
    if x1 > x0 and y1 > y0 and alpha > 0:
        fond[y0:y1, x0:x1] = fond[y0:y1, x0:x1] * (1 - alpha) + np.asarray(coul, np.float32) * alpha


def degrade_vertical(fond, y0, y1, coul, a0, a1):
    y0, y1 = int(y0), int(y1)
    n = y1 - y0
    if n <= 0:
        return
    a = np.linspace(a0, a1, n, dtype=np.float32)[:, None, None]
    fond[y0:y1] = fond[y0:y1] * (1 - a) + np.asarray(coul, np.float32) * a


@functools.lru_cache(maxsize=4)
def vignette(force=0.55):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.68)) ** 2)
    v = 1 - force * np.clip(d - 0.35, 0, 1) ** 1.6
    return v[..., None].astype(np.float32)


@functools.lru_cache(maxsize=2)
def fond_nuit(variante=0):
    """Fond bleu nuit dégradé avec halo central."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((xx - W * 0.5) / W) ** 2 + ((yy - H * 0.45) / H) ** 2)
    k = np.clip(1 - d * 1.5, 0, 1)[..., None] ** 1.5
    img = NUIT_PROFOND * (1 - k) + NUIT_CLAIR * k
    return img.astype(np.float32)


@functools.lru_cache(maxsize=2)
def grille_points(pas=48):
    """Trame discrète de points (motif technologique)."""
    m = np.zeros((H, W), np.float32)
    m[pas // 2::pas, pas // 2::pas] = 1
    import cv2
    m = cv2.GaussianBlur(m, (0, 0), 0.8) * 4
    return np.clip(m, 0, 1)[..., None]


def fond_anim(t, grille=True, derive=True):
    f = fond_nuit().copy()
    if grille:
        g = grille_points()
        if derive:
            dx = int((t * 6) % 48)
            g = np.roll(g, dx, axis=1)
        f += g * ARDOISE * 0.22
    return f


# ---------------------------------------------------------------- éléments de marque
def filet(fond, x, y, longueur, alpha=1.0, epaisseur=3, coul=OR):
    rect(fond, x, y, x + longueur, y + epaisseur, coul, alpha)


def etiquette_lieu(fond, t, txt, t_in=0.4, t_out=None, sous=None):
    """Étiquette en haut à gauche : filet or + texte en capitales espacées."""
    a = fenetre(t, t_in, t_out, 0.6, 0.5)
    if a <= 0:
        return
    rv = sortie((t - t_in) / 0.9)
    filet(fond, 88, 86, 46 * rv, a)
    sp = texte(txt.upper(), "sans_sb", 25, tuple(IVOIRE), esp=3.2, ombre=4)
    blit(fond, sp, 146, 68, a, revele=rv)
    if sous:
        sp2 = texte(sous, "sans", 21, tuple(IVOIRE * 0.85 + ARDOISE * 0.15), ombre=4)
        blit(fond, sp2, 146, 106, a * 0.9, revele=rv)


def credit(fond, txt, alpha=1.0):
    if not txt:
        return
    sp = texte(txt, "sans", 17, tuple(IVOIRE), ombre=3)
    blit(fond, sp, W - 60, 46, alpha * 0.72, ancre="hd")


def bug_chaine(fond, alpha=1.0):
    sp = texte("FOCUS MONDE", "sans_sb", 17, tuple(IVOIRE), esp=4.5, ombre=3)
    blit(fond, sp, W - 62, H - 52, alpha * 0.55, ancre="hd")
    rect(fond, W - 62 - sp.w + 6, H - 60, W - 62 - sp.w + 22, H - 58, OR, alpha * 0.8)


def titre_bloc(fond, t, lignes, t_in=0.3, t_out=None, x=None, y=None, taille=84, sur=None,
               align="centre", fond_voile=0.0, nom="titre", pas_mot=0.075):
    """Grand titre (Montserrat, capitales) révélé mot par mot, surtitre en capitales or et filet animé.
    align : "centre" ou "gauche" (x = bord gauche)."""
    a = fenetre(t, t_in, t_out, 0.25, 0.6)
    if a <= 0:
        return
    if fond_voile:
        fond *= 1 - fond_voile * fenetre(t, t_in, t_out, 0.7, 0.6)
    fo = police(nom, taille)
    asc, desc = fo.getmetrics()
    lh = int((asc + desc) * 1.08)
    esp_mot = fo.getlength(" ")
    lignes_l = lignes.upper().split("\n")
    ombre = 6
    pad = int(8 + ombre * 3)
    hb = lh * (len(lignes_l) - 1) + asc + desc
    x = W / 2 if x is None else x
    y = H / 2 - hb / 2 if y is None else y
    largeurs = [fo.getlength(l.replace("*", "")) for l in lignes_l]
    k = 0
    acc = False
    for i, l in enumerate(lignes_l):
        xx = x - largeurs[i] / 2 if align == "centre" else x
        for mot in l.split(" "):
            if not mot:
                xx += esp_mot
                continue
            debut_acc = mot.startswith("*")
            acc = acc or debut_acc
            nu = mot.replace("*", "")
            coul = OR if acc else IVOIRE
            if mot.endswith("*") and (len(mot) > 1 or not debut_acc):
                acc_suivant = False
            else:
                acc_suivant = acc
            tm = t - t_in - k * pas_mot
            am = lisse(tm / 0.45) * a
            mot = nu
            acc = acc_suivant
            if am > 0:
                sp = texte(mot, nom, taille, tuple(coul), ombre=ombre)
                dy = (1 - sortie(tm / 0.7)) * 26
                blit(fond, sp, xx - pad, y + i * lh - pad + dy, am)
            xx += fo.getlength(mot) + esp_mot
            k += 1
    rv = sortie((t - t_in) / 1.1)
    ax = "hc" if align == "centre" else "hg"
    if sur:
        ss = texte(sur.upper(), "sans_sb", 24, tuple(OR), esp=6, ombre=4)
        blit(fond, ss, x - (0 if align == "centre" else 4), y - 60, a, revele=rv, ancre=ax)
    tf = sortie((t - t_in - k * pas_mot) / 0.8)
    lf = 120 * tf
    fx = x - lf / 2 if align == "centre" else x + 4
    filet(fond, fx, y + hb + 22, lf, a)


@functools.lru_cache(maxsize=256)
def masque_arrondi(w, h, r):
    """Masque anticrénelé d'un rectangle à coins arrondis (float32, h×w×1)."""
    import cv2
    s = 4
    m = np.zeros((h * s, w * s), np.uint8)
    r = int(min(r, h / 2, w / 2) * s)
    cv2.rectangle(m, (r, 0), (w * s - r, h * s), 255, -1)
    cv2.rectangle(m, (0, r), (w * s, h * s - r), 255, -1)
    for cx, cy in ((r, r), (w * s - r - 1, r), (r, h * s - r - 1), (w * s - r - 1, h * s - r - 1)):
        cv2.circle(m, (cx, cy), r, 255, -1)
    m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return m[..., None]


def pilule(fond, x0, y0, w, h, coul, alpha=1.0, bord=None, ep=2, r=None, alpha_bord=None):
    """Forme arrondie remplie (et contour optionnel) composée sur fond."""
    x0, y0, w, h = int(round(x0)), int(round(y0)), int(round(w)), int(round(h))
    alpha_bord = alpha if alpha_bord is None else alpha_bord
    if w < 2 or h < 2 or (alpha <= 0 and (bord is None or alpha_bord <= 0)):
        return
    r = h / 2 if r is None else r
    m = masque_arrondi(w, h, int(r))
    if bord is not None:
        mi = np.zeros_like(m)
        mi[ep:h - ep, ep:w - ep] = masque_arrondi(w - 2 * ep, h - 2 * ep, int(max(1, r - ep)))
        anneau = np.clip(m - mi, 0, 1)
    X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(fond.shape[1], x0 + w), min(fond.shape[0], y0 + h)
    if X1 <= X0 or Y1 <= Y0:
        return
    sl = (slice(Y0 - y0, Y1 - y0), slice(X0 - x0, X1 - x0))
    zone = fond[Y0:Y1, X0:X1]
    a = m[sl] * alpha
    zone[:] = zone * (1 - a) + np.asarray(coul, np.float32) * a
    if bord is not None:
        b = anneau[sl] * alpha_bord
        zone[:] = zone * (1 - b) + np.asarray(bord, np.float32) * b


def mention_illustration(fond, alpha=1.0, txt="ILLUSTRATION"):
    sp = texte(txt, "sans_m", 15, tuple(ARDOISE * 0.4 + IVOIRE * 0.6), esp=3)
    blit(fond, sp, W - 60, 46, alpha * 0.8, ancre="hd")
