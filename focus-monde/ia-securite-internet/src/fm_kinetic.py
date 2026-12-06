"""Style cinétique FOCUS MONDE — synthèse des trois vidéos de référence, dans la charte de la chaîne.

Grammaire empruntée aux références (A : « Partner Program », B : « Demandez à Studio », C : « Still looking for an
editor ») :
  • C : mots qui arrivent « en coup de fouet » (flou de mouvement directionnel), bloc lumineux qui balaie un mot-clé
        puis le révèle ou le remplace (« swap »), halo sur les mots forts, barre de recherche tapée au clavier,
        sortie floue et zoomée de tout le bloc ;
  • amorce en petite italique qui s'écrit mot à mot, synchronisée sur la voix (mots horodatés par Whisper) ;
  • mot-clé géant qui jaillit avec rebond (échelle 0,5 → 1,06 → 1), lignes décalées ;
  • barre de progression sous le mot-clé, sous-ligne qui se tape, note « ✱ » en petites capitales ;
  • pilules (puces) qui s'étirent depuis un rond, passant de l'or au bleu nuit, avec icône ;
  • icônes rondes qui éclatent ; bulles photo rondes avec légende ;
  • chiffres qui s'écrivent caractère par caractère ;
  • pointillés courbes qui se dessinent, étincelle or en tête ; barres décoratives qui glissent ;
  • sortie rapide (0,3 s) : fondu + légère montée.
Les textes sont tirés de la narration (amorces verbatim) ou sont des mots-clés courts : jamais de transcription
intégrale, jamais de sous-titres.

Un « beat » est un dict (temps absolus) :
  t, fin             apparition / disparition
  align, x, y        "gauche" (x = bord gauche), "droite" (x = bord droit) ou "centre" ; y = centre vertical
  lead               amorce (verbatim) synchronisée sur la voix ; lead_largeur (px) pour passer à la ligne
  mot                mot-clé (\\n = lignes ; *or*) ; dit = mot prononcé qui déclenche l'apparition ; t_mot = temps
  chiffre            texte d'un chiffre (s'écrit caractère par caractère) ; t_chiffre / dit_chiffre
  barre              True : barre de progression sous le mot-clé
  sous               sous-ligne (verbatim → synchronisée, sinon tapée rapidement)
  pills              [(mot prononcé ou temps, icône, texte)] ; pills_dir "col" ou "ligne"
  pill_haut          (temps, icône, texte) : puce au-dessus de l'amorce
  note               petite note en capitales précédée de « ✱ »
  icone              (glyphe, temps) : "→", "✓", "✕", "!", "?", "↓", "cadenas", "oeil"
  bulles             [(image, légende)] : photos rondes
  voile              assombrissement local derrière le bloc (0–1)
  chapitre           "01" … : style intertitre (icône numérotée, voile fort)
  recherche          (temps, texte) : barre de recherche qui s'étire puis se tape caractère par caractère (C)
  swap               (temps ou mot prononcé, "NOUVEAU\nTEXTE") : le bloc or balaie le mot-clé et le remplace (C)
"""
import functools
import json
import os
import re
import unicodedata

import cv2
import numpy as np

from fm_style import (ARDOISE, H, IVOIRE, NUIT, NUIT_CLAIR, NUIT_PROFOND, OR, RACINE, W, blit, clamp01, lisse,
                      pilule, police, rebond, sortie, texte)

IMAGES = os.path.join(RACINE, "ressources", "images")


# ====================================================================== synchronisation sur la voix
def _norm(w):
    w = unicodedata.normalize("NFKD", w.lower())
    w = "".join(c for c in w if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", w)


@functools.lru_cache(maxsize=1)
def _mots():
    tr = json.load(open(os.path.join(RACINE, "analyse", "transcription.json")))
    return [(_norm(m["m"]), m["d"], m["f"]) for s in tr["segments"] for m in s["mots"]]


@functools.lru_cache(maxsize=2048)
def synchro(phrase, t_approx, fen=6.0):
    """Temps de début de chaque mot de `phrase` dans la voix off (recherche autour de t_approx)."""
    cibles = [_norm(w) for w in phrase.replace("*", "").replace("\n", " ").split()]
    mots = _mots()
    meilleur, best = None, -1
    for i, (w, d, f) in enumerate(mots):
        if abs(d - t_approx) > fen or not cibles or w != cibles[0]:
            continue
        temps, j, sc = [], i, 0
        for c in cibles:
            trouve = None
            for k in range(j, min(j + 3, len(mots))):
                if mots[k][0] == c or (len(c) > 3 and mots[k][0].startswith(c[:4])):
                    trouve = k
                    break
            if trouve is None:
                temps.append(None)
            else:
                temps.append(mots[trouve][1])
                j = trouve + 1
                sc += 1
        sc -= abs(d - t_approx) * 0.05
        if sc > best:
            best, meilleur = sc, temps
    if meilleur is None:
        return tuple(t_approx + 0.12 * k for k in range(len(cibles)))
    # trous : interpolation
    out = list(meilleur)
    for k in range(len(out)):
        if out[k] is None:
            prev = out[k - 1] if k else t_approx
            out[k] = prev + 0.12
    return tuple(out)


def t_mot(mot, t_approx):
    """Temps où `mot` est prononcé (le plus proche après t_approx - 1 s)."""
    c = _norm(mot)
    best = None
    for w, d, f in _mots():
        if (w == c or (len(c) > 4 and w.startswith(c[:5]))) and d >= t_approx - 1.0:
            if best is None or d < best:
                best = d
            break
    return best if best is not None else t_approx


def _quand(v, t_ref):
    return v if isinstance(v, (int, float)) else t_mot(v, t_ref)


# ====================================================================== outils graphiques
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


_FLOUS = {}


def flou_h(sp, k):
    """Flou de mouvement horizontal d'un sprite (cache)."""
    k = int(k) // 4 * 4 + 1
    if k <= 2:
        return sp
    cle = None  # sprites recalculés à chaque image (échelle) : pas de cache par identifiant
    r = None
    if r is None:
        pad = k // 2 + 2
        rgb = cv2.copyMakeBorder(sp.rgb, 0, 0, pad, pad, cv2.BORDER_CONSTANT, value=0)
        a = cv2.copyMakeBorder(sp.a, 0, 0, pad, pad, cv2.BORDER_CONSTANT, value=0)
        rgb = cv2.blur(rgb, (k, 1))
        a = cv2.blur(a, (k, 1))
        r = _Spr(rgb, a[..., None] if a.ndim == 2 else a)
        r.pad = pad
    return r


_HALOS = {}


def halo(sp, coul=OR, sigma=14, force=0.9):
    cle = (id(sp), sp.w, sp.h, sigma, tuple(np.round(np.asarray(coul), 3)))
    r = _HALOS.get(cle)
    if r is None:
        pad = sigma * 3
        a = cv2.copyMakeBorder(sp.a[..., 0] if sp.a.ndim == 3 else sp.a, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=0)
        a = np.clip(cv2.GaussianBlur(a, (0, 0), sigma) * force, 0, 1)[..., None]
        r = _Spr(a * np.asarray(coul, np.float32), a * 0.0)  # ajout lumineux (alpha nul : additif)
        r.pad = pad
        if len(_HALOS) > 300:
            _HALOS.clear()
        _HALOS[cle] = r
    return r


def ajoute_halo(f, sp, x, y, a, coul=OR, sigma=14, force=0.9):
    h = halo(sp, coul, sigma, force)
    blit(f, h, x - h.pad, y - h.pad, a)


def blit_centre(f, sp, cx, cy, alpha, s=1.0):
    z = echelle(sp, s)
    blit(f, z, cx - z.w / 2, cy - z.h / 2, alpha)


def pop(t, t0, d=0.42, force=1.8):
    """(alpha, échelle) d'une apparition « pop »."""
    p = (t - t0) / d
    if p <= 0:
        return 0.0, 0.5
    return lisse(p / 0.35), 0.5 + 0.5 * rebond(p, force)


def _sortie(t, fin, d=0.3):
    return 1 - lisse((t - (fin - d)) / d)


@functools.lru_cache(maxsize=64)
def _masque_voile(x0, y0, x1, y1):
    m = np.zeros((H // 4, W // 4), np.float32)
    cv2.rectangle(m, (x0 // 4, y0 // 4), (x1 // 4, y1 // 4), 1.0, -1)
    m = cv2.GaussianBlur(m, (0, 0), 28)
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
    return (m / max(m.max(), 1e-6))[..., None]


def voile_local(f, bbox, a):
    if a <= 0:
        return
    x0, y0, x1, y1 = (int(round(v / 40) * 40) for v in bbox)
    m = _masque_voile(max(0, x0 - 80), max(0, y0 - 60), min(W, x1 + 80), min(H, y1 + 60))
    f *= 1 - m * a


# ---------------------------------------------------------------- icônes
@functools.lru_cache(maxsize=64)
def _icone_sprite(glyphe, R, fond, coul):
    """Disque plein + glyphe (sprite RGBA)."""
    s = 4
    D = 2 * R
    img = np.zeros((D * s, D * s, 4), np.uint8)
    cv2.circle(img, (R * s, R * s), R * s - 2, (*[int(c * 255) for c in fond], 255), -1, cv2.LINE_AA)
    col = (*[int(c * 255) for c in coul], 255)
    c = R * s
    if glyphe == "cadenas":
        w, h = int(R * 0.9 * s), int(R * 0.72 * s)
        cv2.ellipse(img, (c, c - h // 4), (int(w * 0.32), int(h * 0.62)), 0, 180, 360, col, int(R * 0.13 * s), cv2.LINE_AA)
        cv2.rectangle(img, (c - w // 2, c - h // 6), (c + w // 2, c + h * 2 // 3), col, -1, cv2.LINE_AA)
        cv2.circle(img, (c, c + h // 5), int(R * 0.1 * s), (*[int(v * 255) for v in fond], 255), -1, cv2.LINE_AA)
    elif glyphe == "oeil":
        cv2.ellipse(img, (c, c), (int(R * 0.6 * s), int(R * 0.36 * s)), 0, 0, 360, col, int(R * 0.1 * s), cv2.LINE_AA)
        cv2.circle(img, (c, c), int(R * 0.2 * s), col, -1, cv2.LINE_AA)
    img = cv2.resize(img, (D, D), interpolation=cv2.INTER_AREA)
    if glyphe not in ("cadenas", "oeil"):
        sp = texte(glyphe, "sans_b", int(R * 1.15), tuple(coul))
        from PIL import Image
        im = Image.fromarray(img)
        g = Image.fromarray((np.dstack([sp.rgb / np.maximum(sp.a, 1e-6), sp.a]) * 255).astype(np.uint8))
        im.alpha_composite(g, (int(R - sp.w / 2), int(R - sp.h / 2 - R * 0.06)))
        img = np.array(im)
    a = img[..., 3:4].astype(np.float32) / 255
    return _Spr(img[..., :3].astype(np.float32) / 255 * a, a)


def icone(f, glyphe, cx, cy, R, t, t0, alpha=1.0):
    a, s = pop(t, t0, 0.45, 2.0)
    if a <= 0:
        return
    k = lisse((t - t0 - 0.15) / 0.4)  # passage ivoire -> or (comme les références : clair -> couleur pleine)
    sp_or = _icone_sprite(glyphe, R, tuple(OR), tuple(NUIT_PROFOND))
    sp_iv = _icone_sprite(glyphe, R, tuple(IVOIRE), tuple(NUIT_PROFOND))
    blit_centre(f, sp_iv, cx, cy, a * alpha * (1 - k), s)
    blit_centre(f, sp_or, cx, cy, a * alpha * k, s)


# ---------------------------------------------------------------- bulles photo
@functools.lru_cache(maxsize=16)
def _bulle(ident, D):
    img = cv2.imread(os.path.join(IMAGES, ident + ".jpg"))
    if img is None:
        return None
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    h, w = img.shape[:2]
    c = min(h, w)
    y0 = max(0, int(h * 0.38 - c / 2)) if h > w else 0
    x0 = (w - c) // 2
    img = cv2.resize(img[y0:y0 + c, x0:x0 + c], (D, D), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    lum = img @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    img = lum[..., None] + (img - lum[..., None]) * 0.85
    s = 4
    m = np.zeros((D * s, D * s), np.uint8)
    cv2.circle(m, (D * s // 2, D * s // 2), D * s // 2 - 2, 255, -1, cv2.LINE_AA)
    m = cv2.resize(m, (D, D), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
    anneau = np.zeros((D * s, D * s), np.uint8)
    cv2.circle(anneau, (D * s // 2, D * s // 2), D * s // 2 - 2 - 2 * s, 255, 4 * s, cv2.LINE_AA)
    an = cv2.resize(anneau, (D, D), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
    rgb = img * (1 - an) + IVOIRE * an
    return _Spr(rgb * m, m)


# ---------------------------------------------------------------- pilule (puce)
def puce(f, x, y, txt, t, t0, glyphe=None, alpha=1.0, taille=36):
    """Puce qui s'étire depuis un rond (x = bord gauche, y = centre)."""
    if t < t0:
        return 0
    sp = texte(txt, "sans_sb", taille, tuple(IVOIRE))
    pad = 8
    h = int(taille * 1.9)
    r_ic = h // 2 - 7
    w_full = sp.w - 2 * pad + (h if glyphe else 30) + 34
    p = sortie((t - t0) / 0.45)
    a = lisse((t - t0) / 0.15) * alpha
    w = h + (w_full - h) * p
    k = lisse((t - t0 - 0.1) / 0.35)
    fond = OR * (1 - k) + NUIT_PROFOND * k
    pilule(f, x + 3, y - h / 2 + 7, w, h, NUIT_PROFOND, 0.35 * a)
    pilule(f, x, y - h / 2, w, h, fond, 0.94 * a, bord=OR * 0.55 + IVOIRE * 0.15, ep=2, alpha_bord=0.75 * a * k)
    xt = x + (h if glyphe else 30) - pad
    if glyphe:
        icone(f, glyphe, x + h / 2, y, r_ic, t, t0 + 0.05, a)
    if p > 0.25:
        blit(f, sp, xt, y - sp.h / 2 + 1, a, revele=sortie((p - 0.25) / 0.75))
    return w_full


# ---------------------------------------------------------------- barre de recherche (référence C)
def barre_recherche(f, x, yc, w_full, txt, t, t0, alpha=1.0):
    if t < t0:
        return
    h = 84
    p = sortie((t - t0) / 0.5)
    a = lisse((t - t0) / 0.2) * alpha
    w = h + (w_full - h) * p
    # lueur or sous la barre
    pilule(f, x - 6, yc - h / 2 - 6, w + 12, h + 12, OR, 0.10 * a)
    pilule(f, x, yc - h / 2, w, h, NUIT_PROFOND * 0.7 + NUIT * 0.3, 0.93 * a, bord=OR * 0.7 + IVOIRE * 0.3, ep=2,
           alpha_bord=0.9 * a)
    # loupe
    cxl, cyl = int(x + 44), int(yc - 3)
    cv2.circle(f, (cxl, cyl), 13, tuple(float(c) for c in (IVOIRE * a + f[cyl, cxl] * (1 - a))), 3, cv2.LINE_AA)
    cv2.line(f, (cxl + 9, cyl + 9), (cxl + 18, cyl + 18), tuple(float(c) for c in (IVOIRE * a + f[cyl, cxl] * (1 - a))), 3,
             cv2.LINE_AA)
    t_typ = t0 + 0.45
    n = int(clamp01((t - t_typ) / max(0.045 * len(txt), 1e-3)) * len(txt)) if t > t_typ else 0
    xt = x + 80
    if n > 0:
        sp = texte(txt[:n], "sans_m", 36, tuple(IVOIRE))
        blit(f, sp, xt - 8, yc - sp.h / 2, a)
        xt += sp.w - 16
    if p >= 1 and (int(t * 2.2) % 2 == 0 or n < len(txt)):
        f[int(yc - 20):int(yc + 20), int(xt + 6):int(xt + 9)] = OR


# ---------------------------------------------------------------- pointillés + étincelle
def etincelle(f, cx, cy, R, a):
    pts = []
    for k in range(8):
        ang = k * np.pi / 4 - np.pi / 2
        rr = R if k % 2 == 0 else R * 0.32
        pts.append((cx + rr * np.cos(ang), cy + rr * np.sin(ang)))
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.int32(np.array(pts) * 4)], 255, cv2.LINE_AA, shift=2)
    x0, y0, x1, y1 = int(max(0, cx - R - 2)), int(max(0, cy - R - 2)), int(min(W, cx + R + 3)), int(min(H, cy + R + 3))
    if x1 <= x0 or y1 <= y0:
        return
    al = m[y0:y1, x0:x1, None].astype(np.float32) / 255 * a
    f[y0:y1, x0:x1] = f[y0:y1, x0:x1] * (1 - al) + OR * al


def pointilles(f, p0, p1, t, t0, d=0.8, courbe=0.25, alpha=1.0):
    p = sortie((t - t0) / d)
    if p <= 0:
        return
    (x0, y0), (x1, y1) = p0, p1
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    nx, ny = -(y1 - y0), (x1 - x0)
    cx, cy = mx + nx * courbe, my + ny * courbe
    n = 60
    us = np.linspace(0, p, max(2, int(n * p)))
    X = (1 - us) ** 2 * x0 + 2 * (1 - us) * us * cx + us ** 2 * x1
    Y = (1 - us) ** 2 * y0 + 2 * (1 - us) * us * cy + us ** 2 * y1
    for k in range(0, len(X) - 1, 2):
        cv2.line(f, (int(X[k]), int(Y[k])), (int(X[k + 1]), int(Y[k + 1])),
                 tuple(float(c) * alpha + 0 for c in (IVOIRE * 0.7)), 2, cv2.LINE_AA)
    if p < 1:
        etincelle(f, X[-1], Y[-1], 13, alpha)


# ====================================================================== beat
def _accent_mots(txt):
    """[(mot, en_or)] en suivant les *astérisques* (sur plusieurs mots possibles)."""
    out, acc = [], False
    for m in txt.split(" "):
        if not m:
            continue
        deb = m.startswith("*")
        acc = acc or deb
        fin = m.endswith("*") and (len(m) > 1 or not deb)
        out.append((m.replace("*", ""), acc))
        if fin:
            acc = False
    return out


def _lignes_lead(txt, fo, largeur):
    lignes, cur, lw = [], [], 0
    esp = fo.getlength(" ")
    for m in txt.split():
        wl = fo.getlength(m)
        if cur and lw + esp + wl > largeur:
            lignes.append(cur)
            cur, lw = [], 0
        cur.append(m)
        lw += (esp if lw else 0) + wl
    if cur:
        lignes.append(cur)
    return lignes


D_SORTIE = 0.32


def beat(f, t, o):
    """Dessine un beat ; pendant la sortie, le bloc entier s'envole (zoom + flou + fondu, référence C)."""
    t0, fin = o["t"], o["fin"]
    if t < t0 - 0.05 or t > fin:
        return
    if t < fin - D_SORTIE:
        _beat(f, t, o, 1.0)
        return
    e = lisse((t - (fin - D_SORTIE)) / D_SORTIE)
    base = f.copy()
    _beat(f, fin - D_SORTIE, o, 1.0)
    d = f - base
    cx = W * o.get("x", 0.08 if o.get("align", "gauche") == "gauche" else (0.92 if o.get("align") == "droite" else 0.5))
    cy = H * o.get("y", 0.5)
    s = 1 + 0.10 * e
    M = np.array([[s, 0, cx * (1 - s)], [0, s, cy * (1 - s) - 30 * e]], np.float32)
    d = cv2.warpAffine(d, M, (W, H), flags=cv2.INTER_LINEAR)
    k = int(2 + 40 * e) | 1
    small = cv2.resize(d, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    small = cv2.blur(small, (k // 2 | 1, max(1, k // 6) | 1))
    d = cv2.resize(small, (W, H), interpolation=cv2.INTER_LINEAR)
    f[:] = base + d * (1 - e)


def _beat(f, t, o, sortie_a):
    t0, fin = o["t"], o["fin"]
    align = o.get("align", "gauche")
    ax = W * o.get("x", 0.08 if align == "gauche" else (0.92 if align == "droite" else 0.5))
    cy = H * o.get("y", 0.5)

    # ---------- mise en page (hauteurs)
    T_LEAD, T_MOT = o.get("taille_lead", 42), o.get("taille", 104)
    fo_lead = police("lead", T_LEAD)
    blocs = []  # (type, hauteur)
    if o.get("icone") and o.get("align", "gauche") == "centre":
        blocs.append(("icone_haut", 140))
    if o.get("recherche"):
        blocs.append(("recherche", 120))
    if o.get("pill_haut"):
        blocs.append(("pill_haut", 76))
    lignes_lead = []
    if o.get("lead"):
        lignes_lead = _lignes_lead(o["lead"], fo_lead, o.get("lead_largeur", 900))
        blocs.append(("lead", len(lignes_lead) * T_LEAD * 1.32 + 8))
    nom_mot = o.get("police", "titre_noir")
    fo_mot = police(nom_mot, T_MOT)
    asc, desc = fo_mot.getmetrics()
    lh_mot = int((asc + desc) * 0.98)
    lignes_mot = o["mot"].split("\n") if o.get("mot") else []
    if lignes_mot:
        blocs.append(("mot", lh_mot * len(lignes_mot)))
    T_CH = o.get("taille_chiffre", 230)
    if o.get("chiffre"):
        fo_ch = police("titre_noir", T_CH)
        a2, d2 = fo_ch.getmetrics()
        blocs.append(("chiffre", (a2 + d2) * 0.92))
    if o.get("barre"):
        blocs.append(("barre", 34))
    if o.get("sous"):
        blocs.append(("sous", 50))
    pills = o.get("pills", [])
    if pills:
        if o.get("pills_dir", "col") == "col":
            blocs.append(("pills", len(pills) * 84 + 10))
        else:
            blocs.append(("pills", 96))
    if o.get("note"):
        blocs.append(("note", 44))
    bulles = [b for b in o.get("bulles", []) if os.path.exists(os.path.join(IMAGES, b[0] + ".jpg"))]
    if bulles:
        blocs.insert(0, ("bulles", o.get("diam_bulle", 300) + 60))
    ht = sum(h for _, h in blocs)
    y = cy - ht / 2

    # largeur estimée pour le voile
    largeurs = [fo_mot.getlength(l.replace("*", "")) for l in lignes_mot] + [o.get("lead_largeur", 900) * 0.8 if lignes_lead else 0]
    if pills:
        largeurs.append(max(police("sans_sb", 36).getlength(p[2]) for p in pills) + 120)
    lw = max(largeurs + [300])
    if align == "gauche":
        bx0 = ax
    elif align == "droite":
        bx0 = ax - lw
    else:
        bx0 = ax - lw / 2
    ic = o.get("icone")
    if ic and align == "gauche":
        bx0_ic = bx0
        bx0 += 150
    a_in = lisse((t - t0) / 0.25)
    voile = o.get("voile", 0.5)
    if voile:
        voile_local(f, (bx0 - 40, y - 30, bx0 + lw + 40, y + ht + 30), voile * a_in * sortie_a)

    def x_ligne(w):
        if align == "gauche":
            return bx0
        if align == "droite":
            return ax - w
        return ax - w / 2

    dy_sortie = 0
    al = sortie_a
    t_fin_lead = t0
    for typ, hb in blocs:
        yb = y + dy_sortie
        if typ == "icone_haut":
            g, tic = o["icone"]
            icone(f, g, ax, yb + 60, 52, t, _quand(tic, t0), al)
        elif typ == "recherche":
            tr0, txt = o["recherche"]
            tr0 = _quand(tr0, t0)
            barre_recherche(f, x_ligne(o.get("largeur_recherche", 860)), yb + 48, o.get("largeur_recherche", 860), txt,
                            t, tr0, al)
        elif typ == "pill_haut":
            tp, g, tx = o["pill_haut"]
            tp = _quand(tp, t0)
            wp = police("sans_sb", 26).getlength(tx) + (54 if g else 30) + 34
            puce(f, x_ligne(wp), yb + 30, tx, t, tp, g, al, taille=26)
        elif typ == "lead":
            mots = o["lead"].split()
            temps = synchro(o["lead"], t0) if o.get("sync", True) else tuple(t0 + 0.09 * k for k in range(len(mots)))
            k = 0
            esp = fo_lead.getlength(" ")
            # surlignage façon référence B : barre or qui suit le dernier mot révélé (option)
            for i, lig in enumerate(lignes_lead):
                wl = sum(fo_lead.getlength(m) for m in lig) + esp * (len(lig) - 1)
                xx = x_ligne(wl)
                yl = yb + i * T_LEAD * 1.32
                for m in lig:
                    tm = temps[k] - 0.04
                    p = (t - tm) / 0.22
                    if p > 0:
                        sp = texte(m, "lead", T_LEAD, tuple(IVOIRE * 0.92 + OR * 0.08), ombre=4)
                        blit(f, sp, xx - 8 - 6 * (1 - sortie(p)), yl - 8 + 10 * (1 - sortie(p)), lisse(p) * al)
                    xx += fo_lead.getlength(m) + esp
                    k += 1
            t_fin_lead = temps[-1] + 0.15
        elif typ == "mot":
            if "t_mot" in o:
                tm0 = o["t_mot"]
            elif o.get("dit"):
                tm0 = t_mot(o["dit"], t0)
            else:
                tm0 = max(t0, t_fin_lead)
            dits = o.get("dits")
            sw = o.get("swap")
            lignes_aff = lignes_mot
            t_base = tm0
            if sw:
                ts = _quand(sw[0], t0)
                if t >= ts + 0.12:
                    lignes_aff = sw[1].split("\n")
                    t_base = ts + 0.1
                    dits = None
            hauteur_bloc = lh_mot * len(lignes_aff)
            for i, lig in enumerate(lignes_aff):
                tli = t_mot(dits[i], t0) if dits else t_base + i * 0.16
                parts = _accent_mots(lig)
                wl = fo_mot.getlength(lig.replace("*", ""))
                xx = x_ligne(wl)
                yl = yb + i * lh_mot
                esp = fo_mot.getlength(" ")
                sens = -1 if (i % 2) else 1
                for j, (m, orr) in enumerate(parts):
                    tw = tli + j * 0.07
                    p = (t - tw) / 0.38
                    wm = fo_mot.getlength(m)
                    if p > 0:
                        sp = texte(m, nom_mot, T_MOT, tuple(OR if orr else IVOIRE), esp=o.get("esp", 0), ombre=7)
                        q = sortie(p)
                        a_w = lisse(p / 0.3) * al
                        s_w = 0.82 + 0.18 * rebond(p, 1.6)
                        dx = (1 - q) * 110 * sens
                        z = echelle(sp, s_w)
                        z = flou_h(z, 70 * (1 - q))
                        pad_b = getattr(z, "pad", 0)
                        cxw, cyw = xx + wm / 2 + dx, yl + (asc + desc) / 2
                        if orr:
                            ajoute_halo(f, sp, xx - 8 + dx, yl - 8, 0.55 * a_w * lisse((p - 0.4) / 0.6), OR, 16, 0.8)
                        blit(f, z, cxw - z.w / 2, cyw - z.h / 2, a_w)
                        # bloc lumineux qui balaie le mot en or (référence C)
                        if orr and p < 1.0:
                            bw = wm + 24
                            g = clamp01(p / 0.45)
                            r_ = clamp01((p - 0.45) / 0.55)
                            x_g, x_d = xx - 12 + bw * sortie(r_), xx - 12 + bw * sortie(g)
                            if x_d - x_g > 2:
                                yb0 = yl + asc * 0.22
                                hb_ = asc * 0.86
                                pilule(f, x_g, yb0, x_d - x_g, hb_, OR * 0.85 + IVOIRE * 0.15, 0.95 * al, r=6)
                    xx += wm + esp
            if sw and abs(t - (ts + 0.06)) < 0.24:
                # balayage du bloc entier au moment du remplacement
                k = clamp01((t - (ts - 0.18)) / 0.48)
                wmax = max(fo_mot.getlength(l.replace("*", "")) for l in lignes_mot + sw[1].split("\n"))
                xg = x_ligne(wmax) - 16
                if k < 0.5:
                    x0b, x1b = xg, xg + (wmax + 32) * sortie(k * 2)
                else:
                    x0b, x1b = xg + (wmax + 32) * sortie((k - 0.5) * 2), xg + wmax + 32
                if x1b - x0b > 2:
                    pilule(f, x0b, yb, x1b - x0b, hauteur_bloc, OR * 0.85 + IVOIRE * 0.15, 0.96 * al, r=10)
            if ic:
                g, tic = ic
                tic = _quand(tic, t0)
                if align == "gauche":
                    icone(f, g, bx0_ic + 62, yb + lh_mot * len(lignes_mot) / 2, 58, t, tic, al)
                elif align == "droite":
                    wmax = max(fo_mot.getlength(l.replace("*", "")) for l in lignes_mot)
                    icone(f, g, ax - wmax - 92, yb + lh_mot * len(lignes_mot) / 2, 58, t, tic, al)
            t_fin_lead = max(t_fin_lead, tm0 + 0.3)
        elif typ == "chiffre":
            tc0 = o.get("t_chiffre") or (t_mot(o["dit_chiffre"], t0) if o.get("dit_chiffre") else max(t0, t_fin_lead))
            ch = o["chiffre"]
            wch = fo_ch.getlength(ch)
            xx = x_ligne(wch)
            for i, c in enumerate(ch):
                tci = tc0 + i * 0.11
                p = (t - tci) / 0.3
                wc = fo_ch.getlength(c)
                if p > 0:
                    sp = texte(c, "titre_noir", T_CH, tuple(OR))
                    blit(f, sp, xx - 8, yb - 8 - (asc * 0) + 40 * (1 - sortie(p)), lisse(p / 0.6) * al)
                xx += wc
            t_fin_lead = max(t_fin_lead, tc0 + 0.11 * len(ch) + 0.2)
        elif typ == "barre":
            wb = min(lw, 520) if align != "centre" else min(lw, 520)
            xb = x_ligne(wb)
            p = sortie((t - t_fin_lead) / 0.9)
            pilule(f, xb, yb + 10, wb, 6, ARDOISE * 0.8, 0.55 * al * lisse(p * 3))
            pilule(f, xb, yb + 10, max(6, wb * 0.42 * p), 6, OR, al * lisse(p * 3))
        elif typ == "sous":
            txt = o["sous"]
            mots = txt.split()
            if o.get("sous_sync", True):
                temps = synchro(txt, max(t0, t_fin_lead - 1.5))
                ok = temps[0] >= t_fin_lead - 2.0
                if not ok:
                    temps = tuple(t_fin_lead + 0.08 * k for k in range(len(mots)))
            else:
                temps = tuple(t_fin_lead + 0.08 * k for k in range(len(mots)))
            fo_s = police("sans", 38)
            esp = fo_s.getlength(" ")
            wl = sum(fo_s.getlength(m) for m in mots) + esp * (len(mots) - 1)
            xx = x_ligne(wl)
            for k, m in enumerate(mots):
                p = (t - temps[k] + 0.04) / 0.2
                if p > 0:
                    sp = texte(m, "sans", 38, tuple(IVOIRE * 0.86 + ARDOISE * 0.14), ombre=4)
                    blit(f, sp, xx - 8, yb + 6 + 8 * (1 - sortie(p)), lisse(p) * al)
                xx += fo_s.getlength(m) + esp
        elif typ == "pills":
            col = o.get("pills_dir", "col") == "col"
            xx = None
            for i, (tp, g, tx) in enumerate(pills):
                tp = _quand(tp, t0)
                wp = police("sans_sb", 36).getlength(tx) + (68 if g else 30) + 34
                if col:
                    puce(f, x_ligne(wp), yb + 42 + i * 84, tx, t, tp, g, al)
                else:
                    if xx is None:
                        tot = sum(police("sans_sb", 36).getlength(p[2]) + (68 if p[1] else 30) + 34 + 18 for p in pills) - 18
                        xx = x_ligne(tot)
                    puce(f, xx, yb + 42, tx, t, tp, g, al)
                    xx += wp + 18
        elif typ == "note":
            sp = texte("✱  " + o["note"].upper(), "sans_sb", 19, tuple(IVOIRE * 0.8 + ARDOISE * 0.2), esp=2.5)
            tn = max(t0, t_fin_lead) + 0.35
            p = sortie((t - tn) / 0.8)
            xn = x_ligne(sp.w - 16)
            if p > 0:
                blit(f, sp, xn - 8, yb + 6, al * lisse(p * 2), revele=p)
                spo = texte("✱", "sans_sb", 19, tuple(OR))
                blit(f, spo, xn - 8, yb + 6, al * lisse(p * 2))
        elif typ == "bulles":
            D = o.get("diam_bulle", 300)
            n = len(bulles)
            gap = 140
            tot = n * D + (n - 1) * gap
            xx = x_ligne(tot)
            for i, (ident, leg) in enumerate(bulles):
                tb = _quand(o.get("t_bulles", [t0] * n)[i], t0) if o.get("t_bulles") else t0 + i * 0.25
                a, s = pop(t, tb, 0.5, 1.6)
                sp = _bulle(ident, D)
                if sp is None or a <= 0:
                    continue
                cxb, cyb = xx + D / 2, yb + D / 2
                blit_centre(f, sp, cxb, cyb, a * al, s)
                if leg:
                    sl = texte(leg, "sans_sb", 25, tuple(IVOIRE), esp=1.5)
                    wpl = sl.w - 16 + 36
                    pilule(f, cxb - wpl / 2, cyb + D / 2 - 14, wpl, 44, NUIT_PROFOND, 0.9 * a * al, bord=OR * 0.6,
                           ep=1, alpha_bord=0.7 * a * al)
                    blit(f, sl, cxb - sl.w / 2, cyb + D / 2 - 14 + 22 - sl.h / 2, a * al)
                xx += D + gap
            if n == 2 and o.get("lien_bulles", True):
                pointilles(f, (x_ligne(tot) + D + 6, yb + D * 0.35), (x_ligne(tot) + D + gap - 6, yb + D * 0.35), t,
                           t0 + 0.4, 0.5, 0.0, al)
        y += hb


def chapitre(f, t, o):
    """Intertitre : icône or numérotée qui éclate, petite amorce, titre qui jaillit ligne par ligne."""
    t0, fin = o["t"], o["fin"]
    if t < t0 - 0.05 or t > fin:
        return
    a_in = lisse((t - t0) / 0.35) * _sortie(t, fin, 0.35)
    f *= 1 - 0.62 * a_in
    x = W * o.get("x", 0.09)
    ic_y = H * 0.36
    icone(f, o["chapitre"], x + 62, ic_y, 62, t, t0 + 0.05, _sortie(t, fin, 0.35))
    sp = texte("CHAPITRE", "sans_sb", 22, tuple(OR), esp=7)
    p = sortie((t - t0 - 0.25) / 0.6)
    blit(f, sp, x + 152, ic_y - sp.h / 2, _sortie(t, fin, 0.35) * lisse(p * 2), revele=p)
    beat(f, t, dict(t=t0 + 0.3, fin=fin, align="gauche", x=o.get("x", 0.09), y=0.58, mot=o["mot"],
                    t_mot=t0 + 0.35, taille=o.get("taille", 96), voile=0, barre=True))
