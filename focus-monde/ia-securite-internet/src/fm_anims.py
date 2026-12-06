"""Animations originales de motion design (pédagogiques, sans données inventées)."""
import functools

import cv2
import numpy as np

from fm_globe import (Calque, Carte, Globe, UE27, VILLES, arc_plan, cadenas, cle, dessine_arc_globe, etiquette_carte,
                      interp_cam, noeud_globe, vec)
from fm_style import (ARDOISE, H, IVOIRE, NUIT, NUIT_CLAIR, NUIT_PROFOND, OR, W, blit, clamp01, entree_sortie, fenetre,
                      filet, fond_anim, lisse, mention_illustration, pilule, rebond, rect, sortie, texte, titre_bloc,
                      vignette)

RNG = np.random.default_rng(11)
GLYPHES = "0123456789ABCDEF#%&@$+=/<>{}[]"


def brouille(txt, graine, prop):
    """Remplace une proportion des caractères par des glyphes aléatoires (stable par image)."""
    r = np.random.default_rng(graine)
    out = []
    for ch in txt:
        if ch != " " and r.random() < prop:
            out.append(GLYPHES[r.integers(len(GLYPHES))])
        else:
            out.append(ch)
    return "".join(out)


def capsule(fond, x, y, txt, a=1.0, taille=26, coul=IVOIRE, bord=OR, ancre="c", nom="sans_sb", esp=2.0, fond_c=None):
    """Capsule en forme de pilule ; a < 1 pendant l'apparition produit un léger rebond vertical."""
    sp = texte(txt, nom, taille, tuple(coul), esp=esp)
    pad = 8  # marge interne du sprite texte
    pw, ph = sp.w - 2 * pad + 56, sp.h - 2 * pad + 26
    dy = (1 - rebond(a)) * 22 if a < 1 else 0
    if ancre == "c":
        x0, y0 = x - pw / 2, y - ph / 2 + dy
    else:
        x0, y0 = x, y - ph / 2 + dy
    pilule(fond, x0 + 4, y0 + 8, pw, ph, NUIT_PROFOND, 0.35 * a)  # ombre douce
    pilule(fond, x0, y0, pw, ph, fond_c if fond_c is not None else NUIT_CLAIR * 0.85, 0.92 * a, bord=bord, ep=2)
    blit(fond, sp, x0 + 28 - pad, y0 + 13 - pad, a)
    return x0, y0, pw, ph


# ======================================================================= globes
def anim_globe(p, t):
    v = p.get("variante", "intro")
    d = p["t1"] - p["t0"]
    f = fond_anim(t)
    apparition = lisse(t / 1.6) if v in ("intro",) else 1.0
    R = p.get("R", 400) * (0.92 + 0.08 * apparition)
    lon0 = p.get("lon0", 12) + t * p.get("vrot", 4.0)
    lat0 = p.get("lat0", 18)
    g = Globe(p.get("cx", 960), p.get("cy", 540), R, lat0, lon0)
    g.dessine(f, alpha=apparition, eclat=p.get("eclat", 1.0))
    cal = Calque()
    liens = p.get("liens", [("kinshasa", "bruxelles"), ("washington", "londres"), ("shanghai", "singapour"),
                             ("nairobi", "dubai"), ("lagos", "sao_paulo"), ("paris", "new_york"), ("le_caire", "mumbai"),
                             ("johannesburg", "londres"), ("tokyo", "san_francisco"), ("dakar", "marseille")])
    t_liens = p.get("t_liens", 0.8)
    for i, (a, b) in enumerate(liens):
        ti = t_liens + i * p.get("pas_liens", 0.35)
        prog = sortie((t - ti) / 1.4)
        if prog > 0:
            dessine_arc_globe(cal, g, VILLES[a], VILLES[b], prog, intens=int(200 * apparition),
                              impulsion=((t - ti - 1.4) * 0.45) % 1)
    for nv in set(x for l in liens for x in l):
        noeud_globe(cal, g, nv, t, alpha=apparition * lisse((t - t_liens) / 1.0))
    if v in ("cadenas", "fissure"):
        tc = p.get("t_cadenas", 0.6)
        cadenas(cal, g.cx, g.cy + 10, 170, prog=sortie((t - tc) / 1.4),
                fissure=sortie((t - p.get("t_fissure", 99)) / 1.0) if v == "fissure" else 0.0)
    if v == "protection":
        tc = p.get("t_cadenas", 0.6)
        k = sortie((t - tc) / 1.6)
        n = int(64 * k)
        pts = [(g.cx + (R + 40) * np.cos(a), g.cy + (R + 40) * np.sin(a)) for a in np.linspace(-np.pi / 2, 1.5 * np.pi, 64)[:n]]
        cal.ligne(pts, 200, 3)
        cadenas(cal, g.cx, g.cy + 10, 120, prog=sortie((t - tc - 0.8) / 1.2), intens=235)
    cal.compose(f, alpha=1.0)
    if v == "fissure":
        tf = p.get("t_fissure", 99)
        if 0 < t - tf < 0.25:
            f += (0.25 - (t - tf)) * 1.2 * IVOIRE[None, None] * 0.25
    return f * vignette(0.45)


# ======================================================================= réseau neuronal
@functools.lru_cache(maxsize=2)
def _reseau(graine=3):
    r = np.random.default_rng(graine)
    couches = [5, 8, 10, 8, 4]
    pts = []
    for i, n in enumerate(couches):
        x = 560 + i * 200
        for j in range(n):
            y = 540 + (j - (n - 1) / 2) * 62 + r.normal(0, 4)
            pts.append((i, x, y))
    liens = []
    for a in pts:
        for b in pts:
            if b[0] == a[0] + 1 and r.random() < 0.55:
                liens.append((a, b, r.random()))
    return pts, liens


def anim_ia(p, t):
    f = fond_anim(t)
    pts, liens = _reseau()
    cal = Calque()
    a = lisse(t / 1.0)
    for (pa, pb, ph) in liens:
        cal.ligne([(pa[1], pa[2]), (pb[1], pb[2])], int(55 * a), 1)
        k = (t * 0.8 + ph) % 1.6
        if k < 1:
            x = pa[1] + (pb[1] - pa[1]) * k
            y = pa[2] + (pb[2] - pa[2]) * k
            cal.point(x, y, 2.2, int(230 * a), ivoire=k > 0.8)
    for (i, x, y) in pts:
        cal.point(x, y, 7, int(200 * a))
        cal.point(x, y, 3.5, int(255 * a), ivoire=True)
    cal.compose(f)
    mention_illustration(f, a)
    return f * vignette(0.45)


# ======================================================================= analyse par IA
LIGNES_MATHS = [
    "y² = x³ + ax + b  (mod p)", "N = p × q", "c ≡ m^e  (mod N)", "m ≡ c^d  (mod N)", "e · d ≡ 1  (mod φ(N))",
    "k ← KeyGen(1^λ)", "H(m ∥ r) → σ", "g^a · g^b = g^(a+b)", "x ∈ {0,1}^256", "AES-256(k, m) → c",
    "TLS 1.3 : ECDHE + AEAD", "Sign(sk, m) → σ", "Verify(pk, m, σ)", "Q = k · P", "p ≡ 3 (mod 4)",
    "s = r⁻¹ (H(m) + x·r)", "ℤ/nℤ", "gcd(e, φ(N)) = 1", "v ← A·s + e", "SHA-256(m) → h",
]


def anim_analyse(p, t):
    """Lignes de formules cryptographiques balayées par l'IA ; une faiblesse est repérée."""
    f = fond_anim(t)
    d = p["t1"] - p["t0"]
    a = lisse(t / 0.8)
    x0, y0, lh = 250, 150, 40
    defil = t * 9
    t_trouve = p.get("t_trouve", 3.0)
    idx_faille = 11
    for i in range(22):
        ligne = LIGNES_MATHS[i % len(LIGNES_MATHS)]
        y = y0 + i * lh - defil % lh - (int(defil // lh) % 1)
        if y < 110 or y > 800:
            continue
        num = f"{(i * 37) % 900 + 100:04d}"
        blit(f, texte(num, "mono", 22, tuple(ARDOISE)), x0 - 90, y, a * 0.6)
        c = IVOIRE * 0.7 + ARDOISE * 0.3
        trouve = i == idx_faille and t > t_trouve
        if trouve:
            k = lisse((t - t_trouve) / 0.5)
            sp = texte(ligne, "mono", 26, tuple(OR))
            rect(f, x0 - 14, y - 4, x0 + sp.w + 14, y + sp.h + 4, OR, 0.10 * k)
            rect(f, x0 - 14, y - 4, x0 - 10, y + sp.h + 4, OR, 0.9 * k)
            blit(f, sp, x0, y, a)
            lab = p.get("label", "FAIBLESSE DÉTECTÉE")
            capsule(f, x0 + sp.w + 60, y + sp.h / 2, lab, k, 22, OR, OR, ancre="g")
        else:
            blit(f, texte(ligne, "mono", 26, tuple(c)), x0, y, a * 0.75)
    # faisceau de balayage
    if t < t_trouve + 0.3:
        yb = 120 + ((t * 260) % 690)
        degr = np.exp(-((np.arange(H) - yb) / 18.0) ** 2).astype(np.float32)[:, None, None]
        f[:820, 150:1150] += degr[:820, 0:1] * OR * 0.18
    # module « IA » à droite
    cx, cy = 1500, 520
    cal = Calque()
    for k in range(3):
        rr = 110 + k * 46 + 6 * np.sin(t * 2 + k)
        n = 72
        ang = np.linspace(0, 2 * np.pi, n) + t * (0.3 + 0.2 * k) * (-1) ** k
        pts = [(cx + rr * np.cos(u), cy + rr * np.sin(u)) for u in ang]
        cal.ligne(pts, 90 + 40 * (2 - k), 1)
        for j in range(0, n, 12):
            cal.point(pts[j][0], pts[j][1], 3, 220)
    cal.point(cx, cy, 34, 120, plein=False, ep=2)
    cal.compose(f, a)
    blit(f, texte("IA", "disp_b", 58, tuple(IVOIRE)), cx, cy, a, ancre="c")
    blit(f, texte(p.get("legende_ia", "MODÈLE D'IA EN TEST").upper(), "sans_sb", 21, tuple(OR), esp=3), cx, cy + 210, a,
         ancre="hc")
    mention_illustration(f, a)
    return f * vignette(0.4)


# ======================================================================= chiffrement
def anim_chiffrement(p, t):
    f = fond_anim(t)
    msg = "Rendez-vous demain à 9 h"
    xg, xd, yl = 330, 1590, 560
    a = lisse(t / 0.6)
    # extrémités
    for (x, lab) in ((xg, "EXPÉDITEUR"), (xd, "DESTINATAIRE")):
        cal = Calque()
        cal.point(x, yl, 52, 160, plein=False, ep=2)
        cal.point(x, yl, 9, 255)
        cal.compose(f, a)
        blit(f, texte(lab, "sans_sb", 22, tuple(IVOIRE), esp=4), x, yl + 76, a, ancre="hc")
    # trajet
    cal = Calque()
    cal.ligne([(xg + 60, yl), (xd - 60, yl)], 70, 2)
    cal.compose(f, a, halo=0)
    # tiers indiscret
    T2, T3, T4 = 2.7, 6.4, 10.3
    ai = fenetre(t, T2, None, 0.6)
    if ai > 0:
        xm = 960
        cal = Calque()
        cal.ligne([(xm, yl - 200), (xm, yl - 40)], int(110 * ai), 1)
        cal.point(xm, yl - 230, 26, int(160 * ai), plein=False, ep=2, ivoire=True)
        cal.point(xm, yl - 230, 8, int(200 * ai), ivoire=True)
        cal.compose(f, 1.0, halo=0.3)
        blit(f, texte("TIERS NON AUTORISÉ", "sans_sb", 20, tuple(ARDOISE * 0.4 + IVOIRE * 0.6), esp=3), xm, yl - 300, ai,
             ancre="hc")
    # position du message
    if t < T2:
        xmsg, etat = xg, 0.0
    elif t < T3:
        xmsg, etat = xg + (960 - xg) * sortie((t - T2) / 2.5), 0.0
    elif t < T4:
        xmsg = 960 + (xd - 960) * entree_sortie((t - T3 - 1.4) / 2.4)
        etat = clamp01((t - T3) / 1.2)
    else:
        xmsg, etat = xd, 1.0 - clamp01((t - T4 - 0.6) / 1.4)
    if T2 < t < T3:
        xmsg = min(xmsg, 960 - 10)
    graine = int(t * 12)
    txt = brouille(msg, graine, etat) if etat > 0 else msg
    if etat >= 0.999:
        txt = brouille(msg, graine, 1.0)
    clair = etat < 0.05
    coul = IVOIRE if clair else OR
    capsule(f, xmsg, yl - 95, txt, a, 30, coul, OR if not clair else IVOIRE, nom="mono", esp=0)
    # au point d'écoute, le tiers lit le message clair (T2–T3) puis du charabia (T3–T4)
    if T3 - 0.2 < t < T4 and abs(xmsg - 960) < 500:
        blit(f, texte("ILLISIBLE", "sans_b", 22, tuple(OR), esp=4), 960, yl - 175, lisse((t - T3 - 0.6) / 0.5) * 0.9,
             ancre="hc")
    # titres d'étape
    etapes = [(0, T2, "1 — UN MESSAGE"), (T2, T3, "2 — UN TRAJET EXPOSÉ"), (T3, T4, "3 — LE CHIFFREMENT"),
              (T4, 99, "4 — LA CLÉ")]
    for (u0, u1, lab) in etapes:
        ae = fenetre(t, u0 + 0.1, u1, 0.4, 0.3)
        if ae > 0:
            blit(f, texte(lab, "sans_sb", 26, tuple(OR), esp=5), 960, 170, ae, ancre="hc")
    # clé
    if t > T4:
        k = sortie((t - T4) / 1.0)
        cal = Calque()
        cle(cal, xd - 10, yl + 190, 120, k)
        cal.compose(f, 1.0)
        blit(f, texte("SEUL LE DÉTENTEUR DE LA CLÉ PEUT LIRE", "sans_m", 24, tuple(IVOIRE), esp=2), xd - 30, yl + 270,
             lisse((t - T4 - 0.8) / 0.6), ancre="hc")
    mention_illustration(f, a, "ILLUSTRATION · PRINCIPE SIMPLIFIÉ")
    return f * vignette(0.4)


# ======================================================================= factorisation
def _grouper(n):
    s = str(n)
    out = []
    while s:
        out.insert(0, s[-3:])
        s = s[:-3]
    return " ".join(out)


@functools.lru_cache(maxsize=1)
def _grand_nombre():
    r = np.random.default_rng(2048)
    chiffres = "".join(str(r.integers(10)) for _ in range(617))
    return "\n".join(chiffres[i:i + 78] for i in range(0, 617, 78))


def anim_maths(p, t):
    f = fond_anim(t)
    a = lisse(t / 0.7)
    P, Q = 104723, 104729
    N = P * Q
    blit(f, texte("EXEMPLE : LA FACTORISATION (PRINCIPE DU RSA)", "sans_sb", 24, tuple(OR), esp=4), 960, 150, a, ancre="hc")
    T2 = p.get("t2", 4.6)
    # sens facile
    a1 = fenetre(t, 0.3, T2 + 0.2, 0.6, 0.6)
    if a1 > 0:
        k = sortie((t - 0.5) / 1.2)
        blit(f, texte(_grouper(P), "disp_sb", 76, tuple(IVOIRE)), 600 + 60 * (1 - k), 420, a1, ancre="hc")
        blit(f, texte("×", "disp_l", 76, tuple(OR)), 820, 420, a1 * k, ancre="hc")
        blit(f, texte(_grouper(Q), "disp_sb", 76, tuple(IVOIRE)), 1040 - 60 * (1 - k), 420, a1, ancre="hc")
        k2 = lisse((t - 1.6) / 0.6)
        blit(f, texte("= " + _grouper(N), "disp_sb", 76, tuple(OR)), 1500, 420, a1 * k2, ancre="hc")
        capsule(f, 960, 640, "MULTIPLIER : IMMÉDIAT", a1 * lisse((t - 2.2) / 0.6), 26, IVOIRE, OR)
    # sens difficile
    a2 = fenetre(t, T2, None, 0.7)
    if a2 > 0:
        blit(f, texte(_grouper(N) + "  =  ?  ×  ?", "disp_sb", 76, tuple(IVOIRE)), 960, 330, a2, ancre="hc")
        capsule(f, 960, 500, "RETROUVER LES DEUX FACTEURS : EXTRÊMEMENT DIFFICILE", a2 * lisse((t - T2 - 0.8) / 0.6), 26, OR, OR)
        k = lisse((t - T2 - 2.0) / 1.0)
        if k > 0:
            blit(f, texte(_grand_nombre(), "mono", 18, tuple(ARDOISE * 0.5 + IVOIRE * 0.5), interligne=1.2), 960,
                 575 - (t - T2) * 2, k * 0.8, ancre="hc")
            blit(f, texte("Les clés utilisées sur Internet reposent sur des nombres de plusieurs centaines de chiffres",
                          "sans_m", 24, tuple(IVOIRE)), 960, 810, k, ancre="hc")
    mention_illustration(f, a)
    return f * vignette(0.4)


# ======================================================================= vérification
def anim_verif(p, t):
    """Affirmations barrées (✗) ou confirmées (✓) apparaissant aux instants donnés."""
    f = fond_anim(t)
    t0 = p["t0"]
    a = lisse(t / 0.6)
    blit(f, texte(p.get("surtitre", "").upper(), "sans_sb", 24, tuple(OR), esp=5), 260, 170, a)
    filet(f, 262, 212, 80 * sortie(t / 1.0), a)
    y = 290
    for it in p["items"]:
        ti = it["t"] - t0
        k = lisse((ti and (t - ti) / 0.6) or t / 0.6)
        if t < ti:
            y += 150
            continue
        ok = it["ok"]
        cal = Calque()
        cx, cy = 300, y + 38
        cal.point(cx, cy, 30, int(200 * k), plein=False, ep=2, ivoire=not ok)
        if ok:
            cal.ligne([(cx - 13, cy + 1), (cx - 3, cy + 12), (cx + 15, cy - 11)], int(255 * k), 4)
        else:
            cal.ligne([(cx - 11, cy - 11), (cx + 11, cy + 11)], int(220 * k), 3, ivoire=True)
            cal.ligne([(cx - 11, cy + 11), (cx + 11, cy - 11)], int(220 * k), 3, ivoire=True)
        cal.compose(f, 1.0, halo=0.4)
        coul = IVOIRE if ok else IVOIRE * 0.62 + ARDOISE * 0.38
        sp = texte(it["txt"], "titre" if ok else "titre_reg", 50, tuple(coul), largeur_max=1300)
        blit(f, sp, 370, y + 38 - sp.h / 2, k)
        if not ok:
            ks = sortie((t - ti - 0.6) / 0.7)
            rect(f, 378, y + 40, 378 + (sp.w - 24) * ks, y + 43, IVOIRE * 0.8, k * 0.9)
        y += max(150, sp.h + 70)
    return f * vignette(0.4)


# ======================================================================= chronologie
def anim_chrono(p, t):
    f = fond_anim(t)
    a = lisse(t / 0.6)
    t0 = p["t0"]
    jalons = p["jalons"]
    x0, x1, y = 260, 1660, 560
    prog = sortie(t / 2.2)
    cal = Calque()
    cal.ligne([(x0, y), (x0 + (x1 - x0) * prog, y)], 160, 2)
    for i, (tj, date, lab) in enumerate(jalons):
        x = x0 + 120 + i * (x1 - x0 - 240) / max(1, len(jalons) - 1)
        k = lisse((t - (tj - t0)) / 0.7)
        if k <= 0:
            continue
        cal.point(x, y, 12, int(255 * k))
        cal.point(x, y, 26 + 6 * np.sin(t * 3), int(90 * k), plein=False, ep=1)
        blit(f, texte(date, "titre", 60, tuple(IVOIRE)), x, y - 150, k, ancre="hc")
        blit(f, texte(lab, "sans_m", 28, tuple(OR), largeur_max=520, align="centre"), x, y + 50, k, ancre="hc")
    cal.compose(f)
    if p.get("surtitre"):
        blit(f, texte(p["surtitre"].upper(), "sans_sb", 24, tuple(OR), esp=5), 960, 200, a, ancre="hc")
    return f * vignette(0.4)


# ======================================================================= réseau d'acteurs
def anim_flux(p, t):
    f = fond_anim(t)
    t0 = p["t0"]
    a = lisse(t / 0.6)
    cx, cy = 960, 520
    acteurs = p["acteurs"]
    n = len(acteurs)
    cal = Calque()
    pos = []
    for i, (ti, lab) in enumerate(acteurs):
        ang = -np.pi / 2 + i * 2 * np.pi / n
        x, y = cx + 520 * np.cos(ang), cy + 330 * np.sin(ang)
        pos.append((x, y, ti - t0, lab))
    t_faille = p.get("t_faille")
    for i, (x, y, ti, lab) in enumerate(pos):
        k = lisse((t - ti) / 0.6)
        if k <= 0:
            continue
        faille = t_faille is not None and i == p.get("i_faille", 2) and t > t_faille - t0
        intens = 150
        if faille:
            intens = int(150 * (0.4 + 0.6 * (np.sin(t * 22) > 0)))
        n_tirets = 22
        for j in range(n_tirets):
            u0 = (j + (t * 1.5) % 1) / n_tirets
            u1 = u0 + 0.45 / n_tirets
            if u1 > k:
                break
            cal.ligne([(cx + (x - cx) * u0, cy + (y - cy) * u0), (cx + (x - cx) * u1, cy + (y - cy) * u1)],
                      int(intens * k), 2, ivoire=faille)
        for j in range(3):
            u = ((t * 0.5 + j / 3 + i * 0.13) % 1)
            if not faille:
                cal.point(cx + (x - cx) * u, cy + (y - cy) * u, 3.2, int(255 * k))
    cal.point(cx, cy, 70, int(180 * a), plein=False, ep=2)
    cal.point(cx, cy, 86 + 6 * np.sin(t * 2), int(60 * a), plein=False, ep=1)
    cadenas(cal, cx, cy + 6, 62, prog=sortie(t / 1.2), intens=230)
    cal.compose(f)
    for i, (x, y, ti, lab) in enumerate(pos):
        k = lisse((t - ti) / 0.6)
        if k > 0:
            faille = t_faille is not None and i == p.get("i_faille", 2) and t > t_faille - t0
            capsule(f, x, y, lab, k, 26, OR if faille else IVOIRE, OR if faille else ARDOISE * 0.6 + IVOIRE * 0.4)
            if faille:
                blit(f, texte("FAILLE ?", "sans_b", 22, tuple(OR), esp=4), x, y + 34, k, ancre="hc")
    if p.get("surtitre"):
        blit(f, texte(p["surtitre"].upper(), "sans_sb", 24, tuple(OR), esp=5), 960, 90, a, ancre="hc")
    mention_illustration(f, a)
    return f * vignette(0.4)


# ======================================================================= quantique
def anim_quantique(p, t):
    f = fond_anim(t)
    a = lisse(t / 0.6)
    t0 = p["t0"]
    t2 = p.get("t_q", t0 + 2.5) - t0
    # classique
    blit(f, texte("ORDINATEUR CLASSIQUE", "sans_sb", 26, tuple(IVOIRE), esp=4), 520, 210, a, ancre="hc")
    blit(f, texte("le bit : 0 ou 1", "titre_reg", 40, tuple(ARDOISE * 0.3 + IVOIRE * 0.7)), 520, 260, a, ancre="hc")
    for i in range(6):
        v = int((t * 1.3 + i * 0.37) % 2)
        x = 520 + (i - 2.5) * 92
        rect(f, x - 36, 470, x + 36, 560, NUIT_CLAIR, a)
        rect(f, x - 36, 470, x + 36, 473, ARDOISE, a)
        blit(f, texte(str(v), "disp_b", 52, tuple(IVOIRE if v else ARDOISE * 0.5 + IVOIRE * 0.5)), x, 515, a, ancre="c")
    # quantique
    k = lisse((t - t2) / 0.8)
    blit(f, texte("ORDINATEUR QUANTIQUE", "sans_sb", 26, tuple(OR), esp=4), 1400, 210, k, ancre="hc")
    blit(f, texte("le qubit : une superposition d'états", "titre_reg", 40, tuple(IVOIRE)), 1400, 260, k, ancre="hc")
    cal = Calque()
    cx, cy, R = 1400, 540, 150
    if k > 0:
        cal.ligne([(cx + R * np.cos(u), cy + R * np.sin(u)) for u in np.linspace(0, 2 * np.pi, 90)], int(170 * k), 2)
        cal.ligne([(cx + R * np.cos(u), cy + R * 0.32 * np.sin(u)) for u in np.linspace(0, 2 * np.pi, 90)], int(90 * k), 1)
        cal.ligne([(cx, cy - R), (cx, cy + R)], int(60 * k), 1)
        th = 0.9 + 0.5 * np.sin(t * 0.9)
        ph = t * 1.2
        vx = R * np.sin(th) * np.cos(ph)
        vy = -R * np.cos(th) + R * 0.32 * np.sin(th) * np.sin(ph) * 0
        vz = R * 0.32 * np.sin(th) * np.sin(ph)
        cal.ligne([(cx, cy), (cx + vx, cy + vy + vz)], int(255 * k), 4, ivoire=True)
        cal.point(cx + vx, cy + vy + vz, 9, int(255 * k))
    cal.compose(f)
    if k > 0:
        blit(f, texte("|0⟩", "mono", 28, tuple(IVOIRE)), cx + 24, cy - R - 40, k)
        blit(f, texte("|1⟩", "mono", 28, tuple(IVOIRE)), cx + 24, cy + R + 6, k)
    filet(f, 958, 300, 2, a * 0.0)
    rect(f, 959, 230, 961, 740, ARDOISE, 0.4 * a)
    blit(f, texte("Des principes de la physique quantique pour certains calculs", "sans_m", 26, tuple(IVOIRE)), 960, 790,
         lisse((t - t2 - 1.5) / 0.7), ancre="hc")
    mention_illustration(f, a, "REPRÉSENTATION SIMPLIFIÉE")
    return f * vignette(0.4)


def anim_comparaison(p, t):
    f = fond_anim(t)
    t0 = p["t0"]
    a = lisse(t / 0.7)
    cols = [(560, "L'INTELLIGENCE ARTIFICIELLE", p["ia"]), (1360, "L'INFORMATIQUE QUANTIQUE", p["qu"])]
    for (x, tit, items) in cols:
        blit(f, texte(tit, "sans_sb", 28, tuple(OR), esp=4), x, 190, a, ancre="hc")
        filet(f, x - 50, 238, 100 * sortie(t / 1.2), a)
        y = 290
        for (ti, txt) in items:
            k = lisse((t - (ti - t0)) / 0.6)
            if k > 0:
                sp = texte(txt, "titre_reg", 42, tuple(IVOIRE), largeur_max=600, align="centre")
                blit(f, sp, x, y + (1 - sortie((t - (ti - t0)) / 0.8)) * 20, k, ancre="hc")
                y += sp.h + 36
    rect(f, 959, 180, 961, 640, ARDOISE, 0.5 * a)
    tc = p.get("t_croise", 10 ** 6) - t0
    k = lisse((t - tc) / 0.8)
    if k > 0:
        cal = Calque()
        for dx in (-70, 70):
            cal.ligne([(960 + dx + 95 * np.cos(u), 720 + 95 * 0.55 * np.sin(u)) for u in np.linspace(0, 2 * np.pi, 80)],
                      int(200 * k), 2)
        cal.compose(f)
        blit(f, texte("DES DOMAINES QUI SE CROISENT, MAIS NE SONT PAS INTERCHANGEABLES", "sans_sb", 24, tuple(IVOIRE),
                      esp=2.5), 960, 800, k, ancre="hc")
        f[700:1080] *= 1  # (zone sous-titres gérée globalement)
    return f * vignette(0.4)


# ======================================================================= post-quantique
def anim_pqc(p, t):
    f = fond_anim(t, grille=False)
    a = lisse(t / 0.8)
    t0 = p["t0"]
    # réseau euclidien (lattice) incliné, en légère rotation
    b1 = np.array([86.0, 18.0])
    b2 = np.array([34.0, 92.0])
    th = 0.15 * np.sin(t * 0.25)
    Rm = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    cal = Calque()
    centre = np.array([960.0, 560.0])
    for i in range(-14, 15):
        for j in range(-9, 10):
            v = Rm @ (i * b1 + j * b2) + centre
            if 0 < v[0] < W and 120 < v[1] < 900:
                dist = min(1.0, np.hypot(*(v - centre)) / 900)
                cal.point(v[0], v[1], 2.6, int(200 * a * (1 - dist) ** 1.5))
    # point cible caché
    cible = Rm @ (3 * b1 - 2 * b2) + centre + np.array([22, -17])
    kc = lisse((t - 2.0) / 0.8)
    if kc > 0:
        cal.point(cible[0], cible[1], 8, int(255 * kc), ivoire=True)
        cal.point(cible[0], cible[1], 22 + 4 * np.sin(t * 3), int(120 * kc), plein=False, ep=1, ivoire=True)
    # ondes d'« attaque quantique » arrêtées par le bouclier
    tq = p.get("t_onde", t0 + 9) - t0
    if t > tq:
        bx = 1420
        for k in range(4):
            r = ((t - tq) * 220 + k * 120) % 480
            alpha = int(160 * (1 - r / 480))
            pts = [(200 + r * np.cos(u) + 0, 470 + r * np.sin(u)) for u in np.linspace(-0.7, 0.7, 30)]
            pts = [(min(x, bx - 40), y) for x, y in pts]
            cal.ligne(pts, alpha, 2, ivoire=True)
        kb = lisse((t - tq) / 0.8)
        cal.ligne([(bx, 260), (bx + 60, 290), (bx + 60, 580), (bx, 680), (bx - 60, 580), (bx - 60, 290), (bx, 260)],
                  int(255 * kb), 3)
    cal.compose(f)
    titre_bloc(f, t, p.get("titre", "La cryptographie\npost-quantique"), t_in=p.get("t_titre", t0 + 0.6) - t0,
               t_out=p.get("t_titre_fin", t0 + 999) - t0, taille=80, sur="Une nouvelle génération de protections",
               y=380, fond_voile=0.35)
    kt = fenetre(t, tq + 0.5, None, 0.6)
    if kt > 0:
        blit(f, texte("CALCULS QUANTIQUES", "sans_sb", 22, tuple(IVOIRE), esp=3), 300, 240, kt, ancre="hc")
        blit(f, texte("NOUVEAUX PROBLÈMES MATHÉMATIQUES", "sans_sb", 22, tuple(OR), esp=3), 1420, 715, kt, ancre="hc")
        blit(f, texte("(ex. réseaux euclidiens)", "sans", 21, tuple(IVOIRE)), 1420, 750, kt, ancre="hc")
    mention_illustration(f, a, "ILLUSTRATION · PRINCIPE SIMPLIFIÉ")
    return f * vignette(0.4)


# ======================================================================= facteurs du marché
def anim_facteurs(p, t):
    f = fond_anim(t)
    t0 = p["t0"]
    a = lisse(t / 0.6)
    cx, cy = 960, 520
    cal = Calque()
    cal.point(cx, cy, 92, int(220 * a), plein=False, ep=3)
    cal.point(cx, cy, 108 + 5 * np.sin(t * 2), int(70 * a), plein=False, ep=1)
    pos = [(-560, -250), (560, -250), (-560, 250), (560, 250)]
    for i, (ti, lab) in enumerate(p["facteurs"]):
        k = lisse((t - (ti - t0)) / 0.6)
        if k <= 0:
            continue
        x, y = cx + pos[i][0], cy + pos[i][1]
        cal.ligne([(cx + (x - cx) * 0.2, cy + (y - cy) * 0.2), (cx + (x - cx) * (0.2 + 0.62 * k), cy + (y - cy) * (0.2 + 0.62 * k))],
                  int(150 * k), 2)
        u = (t * 0.6 + i * 0.25) % 1
        cal.point(x + (cx - x) * u * 0.75, y + (cy - y) * u * 0.75, 3, int(240 * k))
    cal.compose(f)
    blit(f, texte("₿", "disp_b", 92, tuple(OR)), cx, cy - 18, a, ancre="c")
    blit(f, texte("BITCOIN", "sans_sb", 20, tuple(IVOIRE), esp=4), cx, cy + 44, a, ancre="hc")
    for i, (ti, lab) in enumerate(p["facteurs"]):
        k = lisse((t - (ti - t0)) / 0.6)
        if k > 0:
            x, y = cx + pos[i][0], cy + pos[i][1]
            capsule(f, x, y, lab, k, 26, IVOIRE, OR)
    if p.get("surtitre"):
        blit(f, texte(p["surtitre"].upper(), "sans_sb", 24, tuple(OR), esp=5), 960, 120, a, ancre="hc")
    return f * vignette(0.4)


# ======================================================================= cadenas : aujourd'hui / demain
def anim_cadenas(p, t):
    f = fond_anim(t)
    t0 = p["t0"]
    a = lisse(t / 0.6)
    t2 = p.get("t_demain", t0 + 7) - t0
    cal = Calque()
    k1 = 1 - 0.6 * lisse((t - t2) / 1.0)
    cadenas(cal, 620, 520, 200, prog=sortie(t / 1.4), fissure=0.45 * lisse((t - t2 + 2.5) / 2.0), intens=int(240 * k1),
            ivoire=True)
    k2 = sortie((t - t2) / 1.6)
    if k2 > 0:
        cadenas(cal, 1300, 520, 200, prog=k2, intens=255)
        # maillage du nouveau cadenas
        for i in range(5):
            for j in range(3):
                cal.point(1300 - 70 + i * 35, 530 + j * 32, 2.4, int(200 * clamp01(k2 * 2 - 1)))
    cal.compose(f)
    blit(f, texte("AUJOURD'HUI", "sans_sb", 26, tuple(IVOIRE), esp=5), 620, 760, a * k1, ancre="hc")
    blit(f, texte("une protection jugée solide", "titre_reg", 36, tuple(IVOIRE)), 620, 800, a * k1, ancre="hc")
    if k2 > 0:
        blit(f, texte("DEMAIN", "sans_sb", 26, tuple(OR), esp=5), 1300, 760, k2, ancre="hc")
        blit(f, texte("de nouvelles méthodes", "titre_reg", 36, tuple(IVOIRE)), 1300, 800, k2, ancre="hc")
        cal2 = Calque()
        cal2.ligne([(800, 520), (800 + 300 * k2, 520)], 150, 2)
        cal2.ligne([(800 + 300 * k2 - 16, 508), (800 + 300 * k2, 520), (800 + 300 * k2 - 16, 532)], int(150 * (k2 > 0.95)), 2)
        cal2.compose(f, 1.0, halo=0.4)
    return f * vignette(0.4)


# ======================================================================= cartes
_CARTES = {}


def _carte(cle_):
    if cle_ not in _CARTES:
        from fm_globe import pays
        afrique = {code for code, cont, _ in pays() if cont == "Africa"}
        _CARTES[cle_] = Carte(surbrillances=(("usa", {"USA"}), ("chine", {"CHN"}), ("ue", UE27),
                                             ("afrique", afrique), ("rdc", {"COD"})))
    return _CARTES[cle_]


def anim_carte(p, t):
    """Carte plane : caméra animée, pays en surbrillance, villes et liaisons."""
    c = _carte("monde")
    t0 = p["t0"]
    cams = p["cams"]  # [(t_abs, lon, lat, largeur_deg)]
    ta = t + t0
    if ta <= cams[0][0]:
        cam = cams[0][1:]
    elif ta >= cams[-1][0]:
        cam = cams[-1][1:]
    else:
        for (u0, *c0), (u1, *c1) in zip(cams, cams[1:]):
            if u0 <= ta <= u1:
                cam = interp_cam(c0, c1, (ta - u0) / max(u1 - u0, 1e-3))
                break
    M = c.camera(*cam)
    surbr = {}
    for nom, ti, tf in p.get("surbr", []):
        al = fenetre(ta, ti, tf, 0.8, 0.8)
        surbr[nom] = (al, OR)
    img = c.rend(M, surbr)
    img = img * (0.92 + 0.08 * lisse(t / 1.0))
    cal = Calque()
    labels = []
    for nom, ti, (lat, lon), lab, cote in p.get("pays_labels", []):
        al = fenetre(ta, ti, p.get("fin_labels"), 0.6, 0.6)
        if al > 0:
            x, y = Carte.ecran(M, *c.xy(lat, lon))
            labels.append((x, y, lab, al, cote, 30, OR))
    for v, ti, lab, cote in p.get("villes", []):
        al = lisse((ta - ti) / 0.6)
        if al <= 0:
            continue
        x, y = Carte.ecran(M, *c.xy(*VILLES[v]))
        cal.point(x, y, 7, int(255 * al), ivoire=True)
        rr = 10 + 16 * ((t * 0.8) % 1)
        cal.point(x, y, rr, int(150 * al * (1 - (t * 0.8) % 1)), plein=False, ep=2)
        if lab:
            labels.append((x, y, lab, al, cote, 24, IVOIRE))
    for a_, b_, ti in p.get("liaisons", []):
        prog = sortie((ta - ti) / 1.6)
        if prog <= 0:
            continue
        xa, ya = Carte.ecran(M, *c.xy(*VILLES[a_]))
        xb, yb = Carte.ecran(M, *c.xy(*VILLES[b_]))
        pts = arc_plan(xa, ya, xb, yb, 70, 0.2)
        n = max(2, int(70 * prog))
        cal.ligne(pts[:n], 230, 3)
        if prog >= 1:
            u = ((ta - ti - 1.6) * 0.5) % 1
            k = int(u * 69)
            cal.point(pts[k][0], pts[k][1], 5, 255, ivoire=True)
    cal.compose(img)
    for (x, y, lab, al, cote, tl, coul) in labels:
        etiquette_carte(img, x, y, lab, al, cote, tl, coul)
    if p.get("surtitre"):
        blit(img, texte(p["surtitre"].upper(), "sans_sb", 24, tuple(OR), esp=5), 90, 90,
             fenetre(ta, t0 + 0.3, None, 0.6))
    return img * vignette(0.5)


# ======================================================================= logo / fin
def logo_focus(fond, cx, cy, echelle, prog, t):
    cal = Calque()
    R = 70 * echelle
    n = int(90 * clamp01(prog * 1.3))
    cal.ligne([(cx + R * np.cos(u), cy + R * np.sin(u)) for u in np.linspace(-np.pi / 2, 1.5 * np.pi, 90)[:n]], 255,
              max(2, int(3 * echelle)))
    k = clamp01(prog * 1.6 - 0.4)
    for e in (0.35, 0.72):
        m = int(60 * k)
        cal.ligne([(cx + R * e * np.cos(u + t * 0.0), cy + R * np.sin(u)) for u in np.linspace(-np.pi / 2, np.pi / 2, 60)[:m]],
                  200, max(1, int(2 * echelle)))
        cal.ligne([(cx - R * e * np.cos(u), cy + R * np.sin(u)) for u in np.linspace(-np.pi / 2, np.pi / 2, 60)[:m]], 200,
                  max(1, int(2 * echelle)))
    cal.ligne([(cx - R * k, cy), (cx + R * k, cy)], 200, max(1, int(2 * echelle)))
    cal.point(cx + R * 0.36, cy - R * 0.38, 6 * echelle, int(255 * k), ivoire=True)
    cal.compose(fond)


def anim_fin(p, t):
    f = fond_anim(t, grille=False)
    a = lisse(t / 0.8)
    logo_focus(f, 960, 400, 1.3, sortie(t / 1.8), t)
    k = sortie((t - 1.0) / 1.2)
    blit(f, texte("FOCUS MONDE", "titre", 96, tuple(IVOIRE), esp=10), 960, 520 + 20 * (1 - k), k, ancre="hc")
    k2 = lisse((t - 2.0) / 1.0)
    filet(f, 960 - 60 * k2, 660, 120 * k2, k2)
    blit(f, texte("L'ACTUALITÉ, AU-DELÀ DES TITRES.", "sans_sb", 30, tuple(OR), esp=7), 960, 690, k2, ancre="hc")
    fin = p["t1"] - p["t0"]
    f *= lisse((fin - t) / 1.2)
    return f
