"""Moteur de rendu — FOCUS MONDE.

usage :
  python3 src/rendu.py images 3.0,52.4,90        # images fixes de contrôle (rendu/controle/)
  python3 src/rendu.py video [--de 0 --a 30] [--sans-sous-titres] [--travaux 4]
        -> rendu/video_sans_son.mp4 (H.264, 1920×1080, 30 i/s)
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
import fm_visuels as VI  # noqa: E402
from fm_style import (ARDOISE, FPS, H, IVOIRE, NUIT, NUIT_PROFOND, OR, RACINE, W, blit, bug_chaine, clamp01, credit,  # noqa: E402
                      degrade_vertical, etiquette_lieu, fenetre, filet, lisse, rect, sortie, texte, titre_bloc)
from montage import CHAPITRES, CORRECTIONS, DUREE_TOTALE, MOTS_CLES, PLANS, SUBSTITUTS  # noqa: E402

RENDU = os.path.join(RACINE, "rendu")
MANIFESTE = os.path.join(RACINE, "ressources", "manifeste_visuels.json")

RENDUS = {
    "photo": VI.plan_photo, "mosaique": VI.plan_mosaique, "video": VI.plan_video,
    "globe": AN.anim_globe, "ia": AN.anim_ia, "analyse": AN.anim_analyse, "chiffrement": AN.anim_chiffrement,
    "maths": AN.anim_maths, "verif": AN.anim_verif, "chrono": AN.anim_chrono, "flux": AN.anim_flux,
    "quantique": AN.anim_quantique, "comparaison": AN.anim_comparaison, "pqc": AN.anim_pqc, "carte": AN.anim_carte,
    "facteurs": AN.anim_facteurs, "cadenas": AN.anim_cadenas, "fin": AN.anim_fin,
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


# ====================================================================== sous-titres
def _corriger(txt):
    for a, b in CORRECTIONS.items():
        txt = txt.replace(a, b)
    return txt


def cues_sous_titres():
    tr = json.load(open(os.path.join(RACINE, "analyse", "transcription.json")))
    mots = []
    for s in tr["segments"]:
        for m in s["mots"]:
            mots.append([m["m"], m["d"], m["f"]])
    # regroupement en blocs (≤ 2 lignes de 42 caractères, coupure sur ponctuation/pause)
    cues, cur = [], []
    for i, (m, d, f) in enumerate(mots):
        cur.append((m, d, f))
        txt = "".join(x[0] for x in cur).strip()
        suivant = mots[i + 1] if i + 1 < len(mots) else None
        pause = suivant is not None and suivant[1] - f > 0.35
        fin_phrase = txt.endswith((".", "?", "!"))
        virg = txt.endswith((",", ":"))
        long_ = len(txt) > 64
        if long_ and not fin_phrase:
            # anticipation : la phrase se termine-t-elle très bientôt ?
            ext = txt
            for j in range(i + 1, min(i + 4, len(mots))):
                ext += mots[j][0]
                if len(ext.strip()) > 86:
                    break
                if ext.strip().endswith((".", "?", "!", ",")):
                    long_ = False
                    break
        if suivant is None or fin_phrase or pause or (virg and len(txt) > 40) or long_:
            cues.append([cur[0][1], cur[-1][2], txt])
            cur = []
    # durées minimales, pas de chevauchement
    for i, c in enumerate(cues):
        c[2] = _corriger(c[2])
        if c[1] - c[0] < 1.0:
            nxt = cues[i + 1][0] if i + 1 < len(cues) else c[0] + 1.2
            c[1] = min(c[0] + 1.0, nxt - 0.04)
        if i + 1 < len(cues):
            c[1] = min(c[1] + 0.25, cues[i + 1][0] - 0.04)
    return cues


def _deux_lignes(txt, maxc=44):
    if len(txt) <= maxc:
        return txt
    mots = txt.split(" ")
    best, bi = 1e9, 1
    for i in range(1, len(mots)):
        a, b = " ".join(mots[:i]), " ".join(mots[i:])
        sc = abs(len(a) - len(b)) + (0 if len(a) <= maxc and len(b) <= maxc else 100)
        if sc < best:
            best, bi = sc, i
    return " ".join(mots[:bi]) + "\n" + " ".join(mots[bi:])


def _accentuer(txt):
    for k in sorted(MOTS_CLES, key=len, reverse=True):
        txt = re.sub(r"(?<![\*\w])(" + re.escape(k) + r")(?![\w\*])", r"*\1*", txt, flags=re.I)
    # éviter les doubles marquages imbriqués
    txt = re.sub(r"\*\*", "", txt)
    return txt


CUES = cues_sous_titres()


def sous_titres(f, t):
    for (d, fn, txt) in CUES:
        if d - 0.12 <= t <= fn + 0.12:
            a = fenetre(t, d - 0.12, fn + 0.12, 0.12, 0.12)
            lignes = _deux_lignes(txt)
            lignes = "\n".join(_accentuer(l) for l in lignes.split("\n"))
            sp = texte(lignes, "sans_sb", 42, tuple(IVOIRE), ombre=5, align="centre", interligne=1.22)
            blit(f, sp, W / 2, H - 58, a, ancre="bc")
            return


def ecrire_srt(chemin):
    def tc(s):
        h, r = divmod(s, 3600)
        m, r = divmod(r, 60)
        return f"{int(h):02d}:{int(m):02d}:{int(r):02d},{int(round((r - int(r)) * 1000)):03d}".replace(",1000", ",999")
    with open(chemin, "w", encoding="utf-8") as fh:
        for i, (d, fn, txt) in enumerate(CUES, 1):
            fh.write(f"{i}\n{tc(d)} --> {tc(fn)}\n{_deux_lignes(txt)}\n\n")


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
        elif typ == "mots":
            a = fenetre(t, ti, tf, 0.5, 0.4)
            if a > 0:
                f *= 1 - 0.25 * a
                sp = texte(o["txt"], "disp_b", o.get("taille", 100), tuple(IVOIRE), esp=o.get("esp", 14), ombre=8)
                rv = sortie((t - ti) / 0.9)
                x = W * o.get("x", 0.5)
                blit(f, sp, x - sp.w / 2, H / 2 - sp.h / 2 - 20, a, revele=rv)
                filet(f, x - 50 * rv, H / 2 + sp.h / 2 + 6, 100 * rv, a)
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
                    sp = texte(txt, "titre", 54, tuple(IVOIRE), ombre=6, interligne=1.05)
                    blit(f, sp, x + 26 + dx, y - 6, k)
                y += hl + 34
        elif typ == "chapitre":
            a = fenetre(t, ti, tf, 0.7, 0.6)
            if a > 0:
                grad = np.linspace(0.75, 0, 1200, dtype=np.float32)[None, :, None] * a
                f[:, :1200] = f[:, :1200] * (1 - grad) + NUIT_PROFOND * grad
                rv = sortie((t - ti) / 1.0)
                num = texte(o["num"], "titre", 150, tuple(OR))
                blit(f, num, 150, 300 + (1 - rv) * 20, a * 0.95)
                filet(f, 160, 500, 160 * rv, a)
                sp = texte(o["txt"], "titre", 84, tuple(IVOIRE), ombre=6, interligne=1.05)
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


def image(t, avec_sous_titres=True):
    i = index_plan(t)
    p = PLANS[i]
    img = image_plan(i, t)
    # transition avec le plan suivant / précédent
    if i + 1 < len(PLANS):
        q = PLANS[i + 1]
        b = q["t0"]
        tr = q.get("transition", "fondu")
        if tr == "fondu" and t > b - FONDU / 2:
            k = lisse((t - (b - FONDU / 2)) / FONDU)
            img = img * (1 - k) + image_plan(i + 1, t) * k
        elif tr == "noir" and t > b - 0.4:
            img = img * (1 - 0.92 * lisse((t - (b - 0.4)) / 0.4)) + NUIT_PROFOND * 0.92 * lisse((t - (b - 0.4)) / 0.4)
    if i > 0:
        tr = p.get("transition", "fondu")
        b = p["t0"]
        if tr == "fondu" and t < b + FONDU / 2:
            k = lisse((t - (b - FONDU / 2)) / FONDU)
            img = image_plan(i - 1, t) * (1 - k) + img * k
        elif tr == "noir" and t < b + 0.5:
            k = 1 - lisse((t - b) / 0.5)
            img = img * (1 - 0.92 * k) + NUIT_PROFOND * 0.92 * k
    # ouverture au noir
    if t < 0.8:
        img = img * lisse(t / 0.8)
    # bande basse pour la lisibilité des sous-titres + signature
    if avec_sous_titres:
        degrade_vertical(img, H - 240, H, NUIT_PROFOND, 0.0, 0.55)
        sous_titres(img, t)
    if PLANS[i]["type"] != "fin":
        bug_chaine(img, clamp01(t / 2) * clamp01((PLANS[-1]["t0"] - t) / 0.5))
    return img


def en_uint8(img):
    return (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)


# ====================================================================== vidéo
def _segment(args):
    k, f0, f1, sortie_seg, sst = args
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-threads", "2",
           "-x264-params", "keyint=60:min-keyint=30", sortie_seg]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t_dep = time.time()
    for n in range(f0, f1):
        pr.stdin.write(en_uint8(image(n / FPS, sst)).tobytes())
        if (n - f0) % 300 == 0:
            print(f"[seg {k}] {n - f0}/{f1 - f0} images ({time.time() - t_dep:.0f} s)", flush=True)
    pr.stdin.close()
    pr.wait()
    return sortie_seg


def rendre_video(de, a, travaux, sst, nom):
    os.makedirs(os.path.join(RENDU, "segments"), exist_ok=True)
    f0, f1 = int(round(de * FPS)), int(round(a * FPS))
    n_seg = max(travaux * 4, 1)
    bornes = np.linspace(f0, f1, n_seg + 1).astype(int)
    taches = [(k, bornes[k], bornes[k + 1], os.path.join(RENDU, "segments", f"seg_{k:03d}.mp4"), sst)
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
    ap.add_argument("mode", choices=["images", "video", "srt"])
    ap.add_argument("temps", nargs="?", default="")
    ap.add_argument("--de", type=float, default=0.0)
    ap.add_argument("--a", type=float, default=DUREE_TOTALE)
    ap.add_argument("--travaux", type=int, default=4)
    ap.add_argument("--sans-sous-titres", action="store_true")
    ap.add_argument("--nom", default="video_sans_son.mp4")
    ar = ap.parse_args()
    if SUBST:
        print("substitutions :", *SUBST, sep="\n  ")
    if ar.mode == "images":
        dossier = os.path.join(RENDU, "controle")
        os.makedirs(dossier, exist_ok=True)
        for s in ar.temps.split(","):
            t = float(s)
            im = en_uint8(image(t, not ar.sans_sous_titres))
            cv2.imwrite(os.path.join(dossier, f"t{t:07.2f}.jpg"), cv2.cvtColor(im, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 90])
        print("ok", dossier)
    elif ar.mode == "srt":
        ecrire_srt(ar.temps or os.path.join(RACINE, "exports", "sous-titres_fr.srt"))
    else:
        rendre_video(ar.de, ar.a, ar.travaux, not ar.sans_sous_titres, ar.nom)


if __name__ == "__main__":
    main()
