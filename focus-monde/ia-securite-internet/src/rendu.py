"""Moteur de rendu — FOCUS MONDE.

usage :
  python3 src/rendu.py images 3.0,52.4,90        # images fixes de contrôle (rendu/controle/)
  python3 src/rendu.py video [--de 0 --a 30] [--travaux 4]
        -> rendu/video_sans_son.mp4 (H.264, 1920×1080, 30 i/s)

Aucun sous-titre : seuls des textes éditoriaux animés (src/fm_edito.py) apparaissent à l'écran.
"""
import argparse
import json
import multiprocessing as mp
import os
import re
import subprocess
import sys
import time

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fm_anims as AN  # noqa: E402
import fm_edito as ED  # noqa: E402
import fm_kinetic as KI  # noqa: E402
import fm_visuels as VI  # noqa: E402
from fm_style import (ARDOISE, FPS, H, IVOIRE, NUIT, NUIT_PROFOND, OR, RACINE, W, blit, bug_chaine, clamp01, credit,  # noqa: E402
                      degrade_vertical, etiquette_lieu, fenetre, filet, lisse, rect, sortie, texte, titre_bloc)
from montage import BEATS, CHAPITRES, DUREE_TOTALE, PLANS, SUBSTITUTS  # noqa: E402

RENDU = os.path.join(RACINE, "rendu")
MANIFESTE = os.path.join(RACINE, "ressources", "manifeste_visuels.json")

RENDUS = {
    "photo": VI.plan_photo, "mosaique": VI.plan_mosaique, "video": VI.plan_video,
    "globe": AN.anim_globe, "ia": AN.anim_ia, "analyse": AN.anim_analyse, "chiffrement": AN.anim_chiffrement,
    "maths": AN.anim_maths, "verif": AN.anim_verif, "chrono": AN.anim_chrono, "flux": AN.anim_flux,
    "quantique": AN.anim_quantique, "comparaison": AN.anim_comparaison, "pqc": AN.anim_pqc, "carte": AN.anim_carte,
    "facteurs": AN.anim_facteurs, "cadenas": AN.anim_cadenas, "fin": AN.anim_fin,
    "fond": lambda p, t: AN.fond_anim(t),
}


# ====================================================================== crédits
def _credits():
    man = json.load(open(MANIFESTE)) if os.path.exists(MANIFESTE) else {}
    out = {}
    for k, v in man.items():
        aut = re.sub(r"\s+", " ", (v.get("auteur") or "")).strip()
        aut = re.sub(r"(Unknown author)+", "Auteur inconnu", aut)
        if "NASA" in aut:
            aut = "NASA"
        if len(aut) > 46:
            aut = aut[:44].rsplit(" ", 1)[0] + "…"
        lic = (v.get("licence") or "").replace("Public domain", "domaine public").replace("No restrictions", "sans restriction")
        out[k] = f"Photo : {aut} · {lic} · Wikimedia Commons"
    return out


CREDITS = _credits()


def _dispo(ident):
    return os.path.exists(os.path.join(RACINE, "ressources", "images", ident + ".jpg"))


def appliquer_substitutions():
    """Remplace les visuels absents par un équivalent disponible ; à défaut, plan d'animation (globe)."""
    rapport = []
    for p in PLANS:
        refs = [p] if p["type"] == "photo" else (p.get("panneaux", []) if p["type"] == "mosaique" else [])
        for r in refs:
            if _dispo(r["img"]):
                continue
            alt = next((a for a in SUBSTITUTS.get(r["img"], []) if _dispo(a)), None)
            if alt:
                rapport.append(f"{p['t0']:.1f}s : {r['img']} -> {alt}")
                r["img"] = alt
                if r is p:
                    p.pop("lieu", None)
                    p.pop("sous", None)
            elif r is p:
                rapport.append(f"{p['t0']:.1f}s : {r['img']} -> animation globe")
                p.update(type="globe", variante="intro", lon0=(p["t0"] * 7) % 360 - 180, lat0=15, vrot=4, t_liens=0.0, pas_liens=0.1)
                p.pop("lieu", None)
                p.pop("sous", None)
            else:
                rapport.append(f"{p['t0']:.1f}s : panneau {r['img']} indisponible")
    return rapport


SUBST = appliquer_substitutions()


def credit_plan(p):
    if p["type"] == "photo":
        return CREDITS.get(p["img"], "")
    if p["type"] == "video":
        return "Images : NASA · domaine public"
    if p["type"] == "mosaique":
        return ""
    return ""


# ====================================================================== surimpressions
def surimpressions(f, p, t_abs):
    t = t_abs - p["t0"]
    d = p["t1"] - p["t0"]
    if p.get("lieu"):
        etiquette_lieu(f, t, p["lieu"], 0.5, d - 0.15, p.get("sous"))
    cr = credit_plan(p)
    if cr:
        credit(f, cr, fenetre(t, 0.4, d - 0.1, 0.5, 0.3))
    for o in p.get("textes", []):
        ti, tf = o["t"] - p["t0"], o.get("fin", p["t1"]) - p["t0"]
        typ = o["type"]
        if typ == "titre":
            titre_bloc(f, t, o["txt"], ti, tf, taille=o.get("taille", 84), sur=o.get("sur"), y=o.get("y"),
                       x=o.get("x"), align=o.get("align", "centre"), fond_voile=o.get("voile", 0.3))
        elif typ == "edito":
            ED.edito(f, t, o, ti, tf)
        elif typ == "mots":
            ED.centre(f, t, dict(o, voile=o.get("voile", 0.25), esp=o.get("esp", 6)), ti, tf)
        elif typ == "tag":
            a = fenetre(t, ti, tf, 0.5, 0.4)
            if a > 0:
                rv = sortie((t - ti) / 0.8)
                sp = texte(o["txt"], "sans_sb", 27, tuple(IVOIRE), esp=3.5, ombre=5)
                y = 812
                rect(f, 88, y, 92, y + sp.h - 10, OR, a)
                blit(f, sp, 104, y - 6, a, revele=rv)
        elif typ == "liste":
            x = W * o.get("x", 0.08)
            items = o["items"]
            hauteur = sum(60 * (1 + it[1].count("\n")) + 34 for it in items)
            y = H * 0.47 - hauteur / 2
            a_bloc = fenetre(t, ti, tf, 0.4, 0.4)
            if a_bloc > 0:
                # voile latéral pour la lisibilité
                largeur = 900
                grad = np.linspace(0.62, 0, largeur, dtype=np.float32)[None, :, None] * a_bloc
                f[:, :largeur] = f[:, :largeur] * (1 - grad) + NUIT_PROFOND * grad
            for (tt, txt) in items:
                k = fenetre(t, tt - p["t0"], tf, 0.5, 0.4)
                hl = 60 * (1 + txt.count("\n"))
                if k > 0:
                    dx = (1 - sortie((t - (tt - p["t0"])) / 0.7)) * -30
                    rect(f, x + dx, y + 10, x + dx + 4, y + hl, OR, k)
                    sp = texte(txt, "mont_sb", 50, tuple(IVOIRE), ombre=6, interligne=1.08)
                    blit(f, sp, x + 26 + dx, y - 6, k)
                y += hl + 34
        elif typ == "chapitre":
            a = fenetre(t, ti, tf, 0.7, 0.6)
            if a > 0:
                grad = np.linspace(0.75, 0, 1200, dtype=np.float32)[None, :, None] * a
                f[:, :1200] = f[:, :1200] * (1 - grad) + NUIT_PROFOND * grad
                rv = sortie((t - ti) / 1.0)
                num = texte(o["num"], "titre_leger", 150, tuple(OR))
                blit(f, num, 150, 300 + (1 - rv) * 20, a * 0.95)
                filet(f, 160, 500, 160 * rv, a)
                sp = texte(o["txt"].upper(), "titre", 74, tuple(IVOIRE), ombre=6, interligne=1.05)
                sp = ED.echelle(sp, 1.0 + 0.04 * (1 - rv))
                blit(f, sp, 150, 525 + (1 - rv) * 16, a)
                lab = texte("CHAPITRE", "sans_sb", 22, tuple(IVOIRE), esp=6)
                blit(f, lab, 158, 270, a * 0.8)


# ====================================================================== image complète
def index_plan(t):
    for i, p in enumerate(PLANS):
        if p["t0"] <= t < p["t1"]:
            return i
    return len(PLANS) - 1


def image_plan(i, t_abs):
    p = PLANS[i]
    t = t_abs - p["t0"]
    img = RENDUS[p["type"]](p, t)
    img = np.ascontiguousarray(img, dtype=np.float32)
    surimpressions(img, p, t_abs)
    return img


FONDU = 0.5
D_TR = 0.44  # durée des transitions dynamiques (zoom flouté / fouetté), façon références


def type_transition(j):
    """Transition à l'entrée du plan j : explicite, sinon alternance zoom / fouetté latéral."""
    q = PLANS[j]
    return q.get("transition") or ("glisse" if j % 3 == 2 else "zoom")


def _transforme(img, s=1.0, dx=0.0, flou=0.0, flou_h=0.0):
    if abs(s - 1) > 1e-3 or abs(dx) > 0.5:
        M = np.array([[s, 0, W / 2 * (1 - s) + dx], [0, s, H / 2 * (1 - s)]], np.float32)
        img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    if flou > 0.6 or flou_h > 1.5:
        petit = cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        if flou > 0.6:
            petit = cv2.GaussianBlur(petit, (0, 0), flou / 4)
        if flou_h > 1.5:
            k = max(3, int(flou_h / 4) | 1)
            petit = cv2.blur(petit, (k, 1))
        img = cv2.resize(petit, (W, H), interpolation=cv2.INTER_LINEAR)
    return img


def _transition(tr, img_out, img_in, k):
    if tr == "zoom":
        a = _transforme(img_out, 1 + 0.16 * k, 0, 22 * k)
        b = _transforme(img_in, 0.86 + 0.14 * k, 0, 22 * (1 - k))
        m = lisse((k - 0.2) / 0.6)
        return a * (1 - m) + b * m
    # fouetté latéral avec flou de mouvement
    fl = 220 * np.sin(np.pi * k)
    a = _transforme(img_out, 1.0, -W * 0.45 * sortie_c(k), 0, fl)
    b = _transforme(img_in, 1.0, W * 0.45 * (1 - sortie_c(k)), 0, fl)
    m = lisse((k - 0.25) / 0.5)
    return a * (1 - m) + b * m


def sortie_c(x):
    x = clamp01(x)
    return x * x * (3 - 2 * x)


def image(t):
    i = index_plan(t)
    p = PLANS[i]
    img = None
    # transition avec le plan suivant / précédent
    if i + 1 < len(PLANS):
        b = PLANS[i + 1]["t0"]
        tr = type_transition(i + 1)
        if tr in ("zoom", "glisse") and t > b - D_TR / 2:
            img = _transition(tr, image_plan(i, t), image_plan(i + 1, t), (t - (b - D_TR / 2)) / D_TR)
        elif tr == "fondu" and t > b - FONDU / 2:
            k = lisse((t - (b - FONDU / 2)) / FONDU)
            img = image_plan(i, t) * (1 - k) + image_plan(i + 1, t) * k
        elif tr == "noir" and t > b - 0.4:
            k = lisse((t - (b - 0.4)) / 0.4)
            img = _transforme(image_plan(i, t), 1 + 0.08 * k, 0, 14 * k) * (1 - 0.92 * k) + NUIT_PROFOND * 0.92 * k
    if img is None and i > 0:
        tr = type_transition(i)
        b = p["t0"]
        if tr in ("zoom", "glisse") and t < b + D_TR / 2:
            img = _transition(tr, image_plan(i - 1, t), image_plan(i, t), (t - (b - D_TR / 2)) / D_TR)
        elif tr == "fondu" and t < b + FONDU / 2:
            k = lisse((t - (b - FONDU / 2)) / FONDU)
            img = image_plan(i - 1, t) * (1 - k) + image_plan(i, t) * k
        elif tr == "noir" and t < b + 0.5:
            k = 1 - lisse((t - b) / 0.5)
            img = _transforme(image_plan(i, t), 0.94 + 0.06 * (1 - k), 0, 14 * k) * (1 - 0.92 * k) + NUIT_PROFOND * 0.92 * k
    if img is None:
        img = image_plan(i, t)
    img = np.ascontiguousarray(img, dtype=np.float32)
    # calque cinétique global (textes synchronisés sur la voix)
    for o in BEATS:
        if o["t"] - 0.1 <= t <= o["fin"]:
            if "chapitre" in o:
                KI.chapitre(img, t, o)
            else:
                KI.beat(img, t, o)
    # ouverture au noir
    if t < 0.8:
        img = img * lisse(t / 0.8)
    # signature de la chaîne
    if PLANS[i]["type"] != "fin":
        bug_chaine(img, clamp01(t / 2) * clamp01((PLANS[-1]["t0"] - t) / 0.5))
    return img


def en_uint8(img):
    return (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)


# ====================================================================== vidéo
def _segment(args):
    k, f0, f1, sortie_seg = args
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-threads", "2",
           "-x264-params", "keyint=60:min-keyint=30", sortie_seg]
    if os.path.exists(sortie_seg):  # reprise : segment déjà complet
        r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries",
                            "stream=nb_read_packets", "-of", "csv=p=0", sortie_seg], capture_output=True, text=True)
        if r.stdout.strip() == str(f1 - f0):
            print(f"[seg {k}] déjà rendu", flush=True)
            return sortie_seg
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t_dep = time.time()
    for n in range(f0, f1):
        pr.stdin.write(en_uint8(image(n / FPS)).tobytes())
        if (n - f0) % 300 == 0:
            print(f"[seg {k}] {n - f0}/{f1 - f0} images ({time.time() - t_dep:.0f} s)", flush=True)
    pr.stdin.close()
    pr.wait()
    return sortie_seg


def rendre_video(de, a, travaux, nom):
    os.makedirs(os.path.join(RENDU, "segments"), exist_ok=True)
    f0, f1 = int(round(de * FPS)), int(round(a * FPS))
    n_seg = max(travaux * 4, 1)
    bornes = np.linspace(f0, f1, n_seg + 1).astype(int)
    taches = [(k, bornes[k], bornes[k + 1], os.path.join(RENDU, "segments", f"seg_{k:03d}.mp4"))
              for k in range(n_seg) if bornes[k + 1] > bornes[k]]
    t = time.time()
    with mp.get_context("fork").Pool(travaux) as pool:
        fichiers = pool.map(_segment, taches, chunksize=1)
    liste = os.path.join(RENDU, "segments", "liste.txt")
    with open(liste, "w") as fh:
        for fi in fichiers:
            fh.write(f"file '{fi}'\n")
    sortie_v = os.path.join(RENDU, nom)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", liste, "-c", "copy", sortie_v], check=True)
    print(f"vidéo : {sortie_v} ({time.time() - t:.0f} s)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["images", "video"])
    ap.add_argument("temps", nargs="?", default="")
    ap.add_argument("--de", type=float, default=0.0)
    ap.add_argument("--a", type=float, default=DUREE_TOTALE)
    ap.add_argument("--travaux", type=int, default=4)
    ap.add_argument("--nom", default="video_sans_son.mp4")
    ar = ap.parse_args()
    if SUBST:
        print("substitutions :", *SUBST, sep="\n  ")
    if ar.mode == "images":
        dossier = os.path.join(RENDU, "controle")
        os.makedirs(dossier, exist_ok=True)
        for s in ar.temps.split(","):
            t = float(s)
            im = en_uint8(image(t))
            cv2.imwrite(os.path.join(dossier, f"t{t:07.2f}.jpg"), cv2.cvtColor(im, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 90])
        print("ok", dossier)
    else:
        rendre_video(ar.de, ar.a, ar.travaux, ar.nom)


if __name__ == "__main__":
    main()
