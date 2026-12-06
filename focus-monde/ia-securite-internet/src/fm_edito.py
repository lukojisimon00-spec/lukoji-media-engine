"""Textes éditoriaux animés (motion design) — FOCUS MONDE.

Aucun sous-titre : uniquement des titres, mots-clés et cartes d'information courts, calés sur la narration.

Styles (clé « style » d'un texte de type "edito") :
  centre   mot-clé ou phrase courte au centre, zoom cinématographique lent + fondu, filet or
  gauche   grand titre à gauche (voile latéral), lignes révélées par masque (glissement vertical)
  droite   idem, aligné à droite
  carte    carte d'information arrondie qui glisse latéralement ; option « chiffre » (compteur animé)
  poids    mot central qui passe d'une graisse fine et espacée à une graisse noire et serrée
  date     date « odomètre » : chiffres qui défilent, mois et année révélés par masque

Dans les textes, les *mots entre astérisques* sont en or champagne.
"""
import cv2
import numpy as np

from fm_style import (ARDOISE, H, IVOIRE, NUIT, NUIT_PROFOND, OR, W, blit, clamp01, fenetre, filet, lisse, pilule,
                      police, sortie, texte)


class _Spr:
    def __init__(self, rgb, a):
        self.rgb, self.a = rgb, a
        self.h, self.w = rgb.shape[:2]


def echelle(sp, s):
    if abs(s - 1) < 1e-3:
        return sp
    w, h = max(1, int(sp.w * s)), max(1, int(sp.h * s))
    rgb = cv2.resize(sp.rgb, (w, h), interpolation=cv2.INTER_LINEAR)
    a = cv2.resize(sp.a, (w, h), interpolation=cv2.INTER_LINEAR)
    return _Spr(rgb, a[..., None] if a.ndim == 2 else a)


def blit_masque(fond, sp, x, y, dy, y_min, y_max, alpha=1.0):
    """Compose sp en (x, y + dy) mais seulement entre y_min et y_max (masque horizontal fixe)."""
    yy = int(round(y + dy))
    lo, hi = max(int(y_min), yy), min(int(y_max), yy + sp.h)
    if hi <= lo:
        return
    s = _Spr(sp.rgb[lo - yy:hi - yy], sp.a[lo - yy:hi - yy])
    blit(fond, s, x, lo, alpha)


def _voile_lateral(f, a, cote="gauche", largeur=1150, force=0.72):
    x = np.linspace(0, 1, largeur, dtype=np.float32)
    g = (force * (1 - x) ** 1.6)[None, :, None] * a
    if cote == "gauche":
        f[:, :largeur] = f[:, :largeur] * (1 - g) + NUIT_PROFOND * g
    else:
        g = g[:, ::-1]
        f[:, W - largeur:] = f[:, W - largeur:] * (1 - g) + NUIT_PROFOND * g


def _surtitre(f, txt, x, y, a, rv, ancre="hg", taille=23):
    sp = texte(txt.upper(), "sans_sb", taille, tuple(OR), esp=5.5, ombre=4)
    blit(f, sp, x, y, a, revele=rv, ancre=ancre)
    return sp


# ---------------------------------------------------------------- centre
def centre(f, t, o, ti, tf):
    a = fenetre(t, ti, tf, 0.35, 0.45)
    if a <= 0:
        return
    f *= 1 - o.get("voile", 0.38) * a
    taille = o.get("taille", 96)
    sp = texte(o["txt"], o.get("police", "titre_noir"), taille, tuple(IVOIRE), esp=o.get("esp", 2), ombre=8,
               align="centre", interligne=1.04)
    d = max(tf - ti, 1e-3)
    s = 1.09 - 0.09 * sortie((t - ti) / 1.3) + 0.025 * clamp01((t - ti) / d)
    z = echelle(sp, s)
    cy = H * o.get("y", 0.47)
    x = W * o.get("x", 0.5)
    blit(f, z, x - z.w / 2, cy - z.h / 2, a)
    rv = sortie((t - ti - 0.25) / 0.9)
    if o.get("sur"):
        _surtitre(f, o["sur"], x, cy - z.h / 2 - 26, a, rv, ancre="hc")
    lf = 140 * rv
    filet(f, x - lf / 2, cy + z.h / 2 + 4, lf, a)


# ---------------------------------------------------------------- gauche / droite
def lateral(f, t, o, ti, tf, cote="gauche"):
    a = fenetre(t, ti, tf, 0.3, 0.45)
    if a <= 0:
        return
    if o.get("voile", 0.72):
        _voile_lateral(f, a, cote, o.get("largeur_voile", 1150), o.get("voile", 0.72))
    taille = o.get("taille", 84)
    nom = o.get("police", "titre")
    fo = police(nom, taille)
    asc, desc = fo.getmetrics()
    lh = int((asc + desc) * 1.0)
    lignes = o["txt"].split("\n")
    sprites = []
    acc = False
    for l in lignes:
        # l'accent or peut s'étendre sur plusieurs lignes : on rouvre l'astérisque si besoin
        brut = ("*" if acc else "") + l
        if brut.count("*") % 2:
            brut += "*"
            acc = True
        else:
            acc = False
        sprites.append(texte(brut, nom, taille, tuple(IVOIRE), esp=o.get("esp", 1), ombre=7))
    pad = sprites[0].h - (asc + desc)  # marge interne totale du sprite
    hb = lh * len(lignes)
    y0 = H * o.get("y", 0.5) - hb / 2
    marge = o.get("x", 130)
    x_bord = marge if cote == "gauche" else W - marge
    # surtitre + barre verticale or
    rv = sortie((t - ti) / 0.8)
    if o.get("sur"):
        if cote == "gauche":
            _surtitre(f, o["sur"], x_bord, y0 - 52, a, rv)
        else:
            sp = texte(o["sur"].upper(), "sans_sb", 23, tuple(OR), esp=5.5, ombre=4)
            blit(f, sp, x_bord - sp.w + 8, y0 - 52, a, revele=rv)
    for i, sp in enumerate(sprites):
        tl = t - ti - 0.10 - i * 0.13
        p = sortie(tl / 0.75)
        if p <= 0:
            continue
        yl = y0 + i * lh
        x = x_bord - pad / 2 if cote == "gauche" else x_bord - sp.w + pad / 2
        blit_masque(f, sp, x, yl - pad / 2, (1 - p) * lh * 0.95, yl - pad / 2, yl + lh + pad / 2, a)
    k = len(sprites)
    rl = sortie((t - ti - 0.1 - k * 0.13) / 0.8)
    lf = 110 * rl
    yf = y0 + hb + 18
    if cote == "gauche":
        filet(f, x_bord + 2, yf, lf, a, 4)
    else:
        filet(f, x_bord - 2 - lf, yf, lf, a, 4)
    if o.get("sous"):
        sp = texte(o["sous"], "sans_m", o.get("taille_sous", 30), tuple(IVOIRE * 0.88 + ARDOISE * 0.12), ombre=5,
                   largeur_max=o.get("largeur_sous", 760), align=cote if cote == "gauche" else "droite")
        rs = sortie((t - ti - 0.35 - k * 0.13) / 0.8)
        xs = x_bord - 8 if cote == "gauche" else x_bord - sp.w + 8
        blit(f, sp, xs, yf + 30 + (1 - rs) * 14, a * rs)


# ---------------------------------------------------------------- carte d'information
def _compteur(v, fmt):
    return fmt.format(int(round(v)))


def carte(f, t, o, ti, tf):
    a = fenetre(t, ti, tf, 0.3, 0.4)
    if a <= 0:
        return
    p = sortie((t - ti) / 0.8)
    sur = texte(o["sur"].upper(), "sans_sb", 21, tuple(OR), esp=4.5) if o.get("sur") else None
    corps = texte(o["txt"], o.get("police", "titre"), o.get("taille", 48), tuple(IVOIRE), esp=0.5, interligne=1.06)
    chiffre = None
    if "chiffre" in o:
        cible = o["chiffre"]
        pc = sortie((t - ti - 0.2) / 1.4)
        chiffre = texte(_compteur(cible * pc, o.get("format", "{}")), "titre_noir", o.get("taille_chiffre", 150), tuple(OR))
        ref = texte(_compteur(cible, o.get("format", "{}")), "titre_noir", o.get("taille_chiffre", 150), tuple(OR))
    pad_x, pad_y = 46, 38
    cw = max(corps.w - 16, (sur.w - 16) if sur else 0) + (ref.w + 24 if chiffre else 0)
    ch = corps.h - 16 + ((sur.h + 2) if sur else 0)
    if chiffre:
        ch = max(ch, ref.h - 40)
    w, h = cw + 2 * pad_x + 10, ch + 2 * pad_y
    cote = o.get("cote", "droite")
    x0 = (W - o.get("marge", 120) - w) if cote == "droite" else o.get("marge", 120)
    y0 = H * o.get("y", 0.44) - h / 2
    x0 += (1 - p) * (70 if cote == "droite" else -70)
    pilule(f, x0 + 6, y0 + 14, w, h, NUIT_PROFOND, 0.40 * a, r=20)
    pilule(f, x0, y0, w, h, NUIT * 0.92 + NUIT_PROFOND * 0.08, 0.86 * a, bord=IVOIRE * 0.25 + OR * 0.25, ep=1,
           r=20, alpha_bord=0.6 * a)
    hb = h - 44
    f[int(y0 + 22):int(y0 + 22 + hb * p), int(x0) + 2:int(x0) + 7] = OR  # barre or
    rv = sortie((t - ti - 0.15) / 0.8)
    x = x0 + pad_x
    if chiffre:
        blit(f, chiffre, x - 8, y0 + h / 2 - ref.h / 2 - 4, a)
        x += ref.w + 24
    y = y0 + pad_y - 8
    if sur:
        blit(f, sur, x - 8, y, a, revele=rv)
        y += sur.h + 2
    blit(f, corps, x - 8, y, a, revele=sortie((t - ti - 0.3) / 0.9))


# ---------------------------------------------------------------- changement de graisse
def poids(f, t, o, ti, tf):
    a = fenetre(t, ti, tf, 0.4, 0.5)
    if a <= 0:
        return
    f *= 1 - o.get("voile", 0.4) * a
    taille = o.get("taille", 120)
    fin = texte(o["txt"], "titre_leger", taille, tuple(IVOIRE), esp=o.get("esp_debut", 26), ombre=6, align="centre")
    noir = texte(o["txt"], "titre_noir", taille, tuple(IVOIRE), esp=o.get("esp_fin", 3), ombre=8, align="centre")
    k = lisse((t - ti - 0.5) / 1.1)
    cy = H * o.get("y", 0.47)
    s = 1.0 + 0.03 * clamp01((t - ti) / max(tf - ti, 1e-3))
    for sp, al in ((fin, 1 - k), (noir, k)):
        z = echelle(sp, s)
        blit(f, z, W / 2 - z.w / 2, cy - z.h / 2, a * al)
    rv = sortie((t - ti - 0.8) / 0.9)
    if o.get("sur"):
        _surtitre(f, o["sur"], W / 2, cy - noir.h / 2 - 30, a, rv, ancre="hc")
    filet(f, W / 2 - 70 * rv, cy + noir.h / 2 + 2, 140 * rv, a)


# ---------------------------------------------------------------- date odomètre
def date(f, t, o, ti, tf):
    a = fenetre(t, ti, tf, 0.3, 0.45)
    if a <= 0:
        return
    f *= 1 - o.get("voile", 0.45) * a
    jour = o["jour"]  # ex. "05"
    taille = 250
    fo = police("titre_noir", taille)
    asc, desc = fo.getmetrics()
    chiffres = [texte(str(c), "titre_noir", taille, tuple(OR)) for c in range(10)]
    cw = max(s.w for s in chiffres) - 16
    bloc_w = cw * len(jour) + 60 + 560
    x = W / 2 - bloc_w / 2
    cy = H * o.get("y", 0.47)
    yb = cy - (asc + desc) / 2
    for i, c in enumerate(jour):
        cible = int(c)
        p = sortie((t - ti - 0.1 - i * 0.12) / 1.5)
        v = cible * p + (1 - p) * (0 if cible else 0)
        n0 = int(np.floor(v))
        fr = v - n0
        hcar = asc + desc
        for n, off in ((n0, -fr), (n0 + 1, 1 - fr)):
            if n > 9 or (off > 0.999):
                continue
            sp = chiffres[n % 10]
            blit_masque(f, sp, x + i * cw + (cw - sp.w + 16) / 2 - 8, yb - 8, off * hcar, yb + desc * 0.2,
                        yb + hcar - desc * 0.3, a)
    xl = x + cw * len(jour) + 30
    p = sortie((t - ti - 0.3) / 0.8)
    f[int(cy - 105 * p):int(cy + 105 * p), int(xl):int(xl) + 4] = f[int(cy - 105 * p):int(cy + 105 * p), int(xl):int(xl) + 4] * (1 - a) + OR * a
    mois = texte(o["mois"], "titre", 92, tuple(IVOIRE), esp=2, ombre=6)
    annee = texte(o["annee"], "titre_leger", 92, tuple(IVOIRE), esp=22, ombre=6)
    xm = xl + 36
    for j, sp in enumerate((mois, annee)):
        yl = cy - 112 + j * 112
        pj = sortie((t - ti - 0.45 - j * 0.15) / 0.8)
        blit_masque(f, sp, xm - 8, yl - 8, (1 - pj) * 112, yl - 8, yl + sp.h - 8, a)
    if o.get("sur"):
        _surtitre(f, o["sur"], xm, cy - 160, a, sortie((t - ti - 0.6) / 0.8))


STYLES = {"centre": centre, "gauche": lambda f, t, o, ti, tf: lateral(f, t, o, ti, tf, "gauche"),
          "droite": lambda f, t, o, ti, tf: lateral(f, t, o, ti, tf, "droite"), "carte": carte, "poids": poids,
          "date": date}


def edito(f, t, o, ti, tf):
    STYLES[o.get("style", "centre")](f, t, o, ti, tf)
