"""Montage complet sur la voix off, d'après plan.py (toutes les chaînes).

Plans de 1 à 2 s coupés sur les mots, zoom avant / arrière alternés, glissements aux changements de partie (GLISSE),
flashs à la couleur de la chaîne, priorité aux VIDÉOS (réserve par source : scenes/segments.json, jamais deux fois le
même passage), photos jamais répétées dans une partie, cartes animées (renders/cartes/*.mp4) en plans pleins,
textes en motion design (renders/motion/*.webm transparents) posés par-dessus.
Usage : python3 monter.py PROJET [--planche]
  --planche : seulement les planches de contrôle renders/planche_N.jpg (une image par plan) — À REGARDER avant le rendu.
Sortie : renders/film_muet.mp4 + scenes/decoupage.md
"""
import hashlib, json, math, os, random, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from kit import projet, opt, FULL, F
from motion import fichier as fichier_motion

P, PLAN, CH = projet()
SRC, PH = P / "assets" / "videos" / "src", P / "assets" / "photos"
OUT = P / "renders" / "plans"; OUT.mkdir(parents=True, exist_ok=True)
FPS, W, H = 30, 1920, 1080
FIN = PLAN.FIN
CIBLE = opt(PLAN, "CIBLE", 1.25)                 # durée visée d'un plan (s) ; bornes 1,0–1,9 s
CROP = opt(PLAN, "CROP", {})
EXCL = opt(PLAN, "EXCL", {})
DEBUT, QUEUE = opt(PLAN, "DEBUT", 3.0), opt(PLAN, "QUEUE", 6.0)   # on évite le début (titres) et la fin (génériques)
PARTIES = PLAN.PARTIES
GLISSE = opt(PLAN, "GLISSE", {})
CADRAGE = opt(PLAN, "CADRAGE", {})               # {id photo: (fx, fy)} centre du cadrage (ex. visage en haut d'une photo verticale)
MOTION = opt(PLAN, "MOTION", [])
FLASH = CH["flash"]


def gl(t):
    """Transition glissée qui commence à t (tolérance d'une image)."""
    if t is None: return None
    for k, v in GLISSE.items():
        if abs(k - t) < .06: return v
    return None


def mots():
    seg = json.load(open(P / "scenes" / "transcription.json"))
    return sorted({round(w["s"], 2) for s in seg for w in s.get("words", [])})


def bornes(a, b, n, ws):
    """n plans entre a et b, coupes calées sur le début d'un mot quand c'est possible."""
    random.seed(int(a * 10))
    base = [(b - a) / n * (1 + random.uniform(-.2, .2)) for _ in range(n)]
    s = sum(base); base = [x * (b - a) / s for x in base]
    t, out = a, [a]
    for x in base[:-1]:
        t += x
        cand = [w for w in ws if abs(w - t) <= .2 and 0.9 <= w - out[-1] <= 1.9]
        out.append(min(cand, key=lambda w: abs(w - t)) if cand else t)
    out.append(b)
    return out


_LUMA = None
def lisible(f, t):
    """Image assez claire et pas uniforme (écarte écrans noirs, cartons unis)."""
    global _LUMA
    J = P / "scenes" / "luma.json"
    if _LUMA is None: _LUMA = json.load(open(J)) if J.exists() else {}
    k = f"{f}@{t:.1f}"
    if k not in _LUMA:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", str(SRC / f), "-frames:v", "1",
                              "-vf", "scale=64:36,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
        if len(raw) < 64 * 36: _LUMA[k] = [0, 0]
        else:
            v = [x / 255 for x in raw[:64 * 36]]; m = sum(v) / len(v)
            _LUMA[k] = [round(m, 3), round((sum((x - m) ** 2 for x in v) / len(v)) ** .5, 3)]
        json.dump(_LUMA, open(J, "w"))
    m, sd = _LUMA[k]
    return m > 0.16 and sd > 0.07


class Reserve:
    """Passages disponibles par source vidéo, pris dans un ordre étalé, jamais deux fois."""
    def __init__(self):
        seg = json.load(open(P / "scenes" / "segments.json"))
        self.q = {}
        for f, lst in seg.items():
            fid = f.split(".")[0]
            ex = EXCL.get(fid, [])
            starts = []
            duree = lst[-1][1] if lst else 0
            self.fin = getattr(self, "fin", {}); self.fin[fid] = duree - .3 - 2.4   # dernier départ possible (plan + fondu)
            morceaux = []
            for a, b in lst:                                      # on retire les zones exclues (le reste du plan est gardé)
                parts = [(a, b)]
                for x, y in ex:
                    parts = [q for u, v in parts for q in ((u, min(v, x)), (max(u, y), v)) if q[1] - q[0] > 0]
                morceaux += parts
            for a, b in morceaux:
                d0, q0 = (DEBUT, QUEUE) if duree > 15 else (.3, .3)   # clips très courts : on garde presque tout
                a, b = max(a, d0), min(b, duree - q0)
                if b - a < 1.5: continue
                cands = [a + .2]
                if b - a > 5:                                       # plan long : plusieurs passages espacés
                    pas_l = 3.0
                    cands += [a + .2 + k * pas_l for k in range(1, int((b - a - 2) // pas_l) + 1)]
                starts += [c for c in cands if lisible(f, c + .6)]
            # ordre étalé : on parcourt la vidéo par sauts pour varier les images d'une partie à l'autre
            n = len(starts); pas = max(1, round(n / 7))
            ordre = [starts[j] for k in range(pas) for j in range(k, n, pas)]
            self.q[fid] = (f, ordre)
        self.orig = {k: list(v[1]) for k, v in self.q.items()}
        self.passe = {}
        self.utilise = set()

    def prendre(self, fid):
        f, lst = self.q.get(fid, (None, []))
        if f is None: return None
        while True:
            while lst:
                ss = lst.pop(0)
                if (fid, round(ss, 1)) not in self.utilise:
                    self.utilise.add((fid, round(ss, 1)))
                    return ("v", f, ss, CROP.get(fid, FULL))
            if self.passe.get(fid, 0) >= 3 or not self.orig[fid]: return None
            self.passe[fid] = self.passe.get(fid, 0) + 1          # réserve vide : nouveau passage décalé
            lst.extend(min(x + 1.5 * self.passe[fid], max(x, self.fin[fid])) for x in self.orig[fid])   # jamais après la fin du clip


ECART = getattr(PLAN, "ECART", 6)       # une même source ne revient pas avant ECART autres plans
PAR_PARTIE = 2                          # au plus 2 passages d'une même source dans une partie
PLAN_MAX = 2.5                          # si les sources manquent : plans plus longs plutôt que répétés


def source(pl):
    """Identifiant de la source d'un plan (v12, photo e03…) pour repérer les répétitions."""
    if pl[0] == "v": return pl[1].split(".")[0]
    return pl[1]


def repetitions(plans):
    """Liste (i, source, écart) des plans dont la source est revenue après moins de ECART plans."""
    out, vu = [], {}
    for i, (a, b, nom, pl) in enumerate(plans):
        if pl[0] == "c": continue
        s = source(pl)
        if s in vu and i - vu[s] <= ECART: out.append((i, nom, s, i - vu[s] - 1))
        vu[s] = i
    return out


def decoupage():
    ws, plans, res = mots(), [], Reserve()
    photos_vues, dernier = set(), {}     # dernier[source] = n° du dernier plan qui l'a utilisée
    for a, b, nom, pool in PARTIES:
        if isinstance(pool[0], tuple) and pool[0][0] == "c":
            plans.append((round(a * FPS) / FPS, round(b * FPS) / FPS, nom, pool[0])); continue
        n = max(1, round((b - a) / CIBLE))
        while (b - a) / n > 1.9: n += 1
        while n > 1 and (b - a) / n < 1.0: n -= 1
        if all(isinstance(x, tuple) for x in pool):            # liste explicite : un plan par élément, pas de doublon collé
            n = min(n, len(pool))
        else:                                                  # peu de sources : plans plus longs (≤ 2,5 s)
            m = len(set(map(str, pool)))
            while n > m and (b - a) / (n - 1) <= PLAN_MAX: n -= 1
        bb = [round(x * FPS) / FPS for x in bornes(a, b, n, ws)]
        if all(isinstance(x, tuple) for x in pool):            # liste explicite
            for i in range(n):
                plans.append((bb[i], bb[i + 1], nom, pool[i % len(pool)])); dernier[source(plans[-1][3])] = len(plans) - 1
            continue
        k, compte = 0, {}
        cles = lambda c: source(c) if isinstance(c, tuple) else c
        for i in range(n):
            pos, pl = len(plans), None
            def essayer(cle, force=False):
                if isinstance(cle, tuple):
                    if (cle, a) in photos_vues and not force: return None
                    photos_vues.add((cle, a)); return cle
                if cle[0] == "v" and cle[1:].isdigit(): return res.prendre(cle)
                if (cle, a) in photos_vues and not force: return None
                photos_vues.add((cle, a)); return F(cle, *CADRAGE.get(cle, (.5, .42)), 1.12)
            # 1) dans l'ordre de la liste : source pas vue depuis ECART plans et pas encore 2 fois dans la partie
            for essai in range(len(pool)):
                cle = pool[(k + essai) % len(pool)]; c = cles(cle)
                if pos - dernier.get(c, -99) <= ECART or compte.get(c, 0) >= PAR_PARTIE: continue
                pl = essayer(cle)
                if pl: k += essai + 1; break
            # 2) sinon : la source utilisée le plus loin en arrière (réutilisation éloignée, jamais collée)
            if pl is None:
                for cle in sorted(dict.fromkeys(pool, None), key=lambda c: (dernier.get(cles(c), -99), compte.get(cles(c), 0))):
                    if pos - dernier.get(cles(cle), -99) <= 1: continue
                    pl = essayer(cle, force=True)
                    if pl: break
            if pl is None:
                print("MANQUE", nom, i, "→ ajoute des sources à cette partie")
                pl = F(sorted(PH.glob("*.jpg"))[i % max(1, len(list(PH.glob("*.jpg"))))].stem)
            s = source(pl); dernier[s] = pos; compte[s] = compte.get(s, 0) + 1
            plans.append((bb[i], bb[i + 1], nom, pl))
    rep = repetitions(plans)
    for i, nom, s, e in rep: print(f"RÉPÉTITION {nom} : {s} revient après {e} plan(s) (plan {i})")
    print(f"Répétitions rapprochées (< {ECART} plans) : {len(rep)}")
    return plans


def txt(t):
    d = OUT / "textes"; d.mkdir(exist_ok=True)
    f = d / (hashlib.md5(t.encode()).hexdigest()[:12] + ".txt")
    if not f.exists(): f.write_text(t)
    return f


def ffm(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def zoom(nf, k, sens):
    z0, z1 = (1.0, k) if sens > 0 else (k, 1.0)
    return f"{z0}+({z1}-{z0})*on/{max(nf - 1, 1)}"


def nom_plan(*cle):
    return OUT / ("p" + hashlib.md5(repr(cle).encode()).hexdigest()[:14] + ".mp4")


def rendre(arg):
    i, a, b, nom, pl, ext, flash_in, flash_out = arg
    nf = round((b - a) * FPS) + round(ext * FPS)
    sens = 1 if i % 2 else -1                                   # zoom avant / arrière alternés
    o = nom_plan(a, b, pl, ext, flash_in, flash_out, sens)
    if o.exists() and o.stat().st_size > 0 and not os.environ.get("TOUT"): return o
    fin_f = []
    if flash_in: fin_f.append(f"fade=in:st=0:d=0.17:color={FLASH}")
    if flash_out: fin_f.append(f"fade=out:st={(nf - 3) / FPS:.3f}:d=0.1:color={FLASH}")
    post = ",".join(["format=yuv420p"] + fin_f)
    enc = ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", "30", "-pix_fmt", "yuv420p", "-an",
           "-frames:v", str(nf), str(o)]
    if pl[0] == "v":
        _, src, ss, (x, y, l, h) = pl
        vf = (f"scale=iw*sar:ih,setsar=1,crop=iw*{l}:ih*{h}:iw*{x}:ih*{y},fps=30,"
              f"scale=2304:1296:force_original_aspect_ratio=increase,crop=2304:1296,"
              f"zoompan=z='{zoom(nf, 1.08, sens)}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s={W}x{H}:fps=30,"
              f"eq=contrast=1.04:saturation=1.05,tpad=stop_mode=clone:stop_duration=4,{post}")   # extrait trop court : dernière image tenue
        ffm("-ss", f"{ss:.3f}", "-i", str(SRC / src), "-vf", vf, *enc)
    elif pl[0] == "p":
        _, pid, fx, fy, k = pl
        img = PH / f"{pid}.jpg"
        w0, h0 = map(int, subprocess.run(["identify", "-format", "%w %h", str(img) + "[0]"], capture_output=True,
                                          text=True).stdout.split())
        Wb, Hb = 3840, 2160
        if w0 / h0 >= 1.3:
            pre = f"scale={Wb}:{Hb}:force_original_aspect_ratio=increase,crop={Wb}:{Hb}"
            cx, cy = f"min(max(iw*{fx}-iw/zoom/2,0),iw-iw/zoom)", f"min(max(ih*{fy}-ih/zoom/2,0),ih-ih/zoom)"
            fond = ""
        else:  # image verticale : au centre, sur un fond flouté de la même image
            pre = (f"split[a][b];[a]scale={Wb}:{Hb}:force_original_aspect_ratio=increase,crop={Wb}:{Hb},"
                   f"boxblur=40:3,eq=brightness=-0.18[f];[b]scale=-2:{Hb}[c];[f][c]overlay=(W-w)/2:0")
            cx, cy = "iw/2-iw/zoom/2", "ih/2-ih/zoom/2"
        vf = (f"{pre},zoompan=z='{zoom(nf, k, sens)}':x='{cx}':y='{cy}':d={nf}:s={W}x{H}:fps=30,"
              f"eq=contrast=1.03:saturation=1.04,{post}")
        ffm("-loop", "1", "-i", str(img), "-filter_complex", vf, *enc)
    else:  # carte animée : rendue d'avance, jouée telle quelle (sa propre caméra)
        src = P / "renders" / "cartes" / f"{pl[1]}.mp4"
        ffm("-i", str(src), "-vf", f"tpad=stop_mode=clone:stop_duration=1,{post}", *enc)
    return o


def planche(plans):
    """Une image (milieu du plan) par plan, numérotée : contrôle avant rendu."""
    d = P / "renders" / "planche"; d.mkdir(parents=True, exist_ok=True)
    def img(arg):
        i, (a, b, nom, pl) = arg
        o = d / f"{i:03d}.jpg"
        lab = f"{i} {a:.1f} {pl[1][:3]}" + (f"@{pl[2]:.0f}" if pl[0] == "v" else "")
        if pl[0] == "v":
            x, y, l, h = pl[3]
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{pl[2] + (b - a) / 2:.2f}", "-i", str(SRC / pl[1]),
                            "-frames:v", "1", "-vf", f"scale=iw*sar:ih,setsar=1,crop=iw*{l}:ih*{h}:iw*{x}:ih*{y},"
                            f"scale=320:180:force_original_aspect_ratio=increase,crop=320:180", str(o)])
        elif pl[0] == "p":
            w0, h0 = map(int, subprocess.run(["identify", "-format", "%w %h", str(PH / f"{pl[1]}.jpg") + "[0]"],
                                             capture_output=True, text=True).stdout.split())
            if w0 / h0 >= 1.3:   # comme au rendu : paysage plein cadre, verticale entière au centre
                subprocess.run(["convert", str(PH / f"{pl[1]}.jpg[0]"), "-resize", "320x180^", "-gravity", "center",
                                "-extent", "320x180", str(o)])
            else:
                subprocess.run(["convert", str(PH / f"{pl[1]}.jpg[0]"), "-resize", "320x180", "-background", "#333",
                                "-gravity", "center", "-extent", "320x180", str(o)])
        else:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{(b - a) * .8:.2f}", "-i",
                            str(P / "renders" / "cartes" / f"{pl[1]}.mp4"), "-frames:v", "1", "-vf", "scale=320:180", str(o)])
        subprocess.run(["mogrify", "-gravity", "northwest", "-fill", "yellow", "-undercolor", "black",
                        "-pointsize", "16", "-annotate", "+2+2", lab, str(o)])
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(8) as ex: list(ex.map(img, enumerate(plans)))
    fs = sorted(d.glob("*.jpg"))
    for k in range(0, len(fs), 60):
        subprocess.run(["montage", *map(str, fs[k:k + 60]), "-tile", "10x", "-geometry", "+2+2",
                        "-background", "#111", str(P / "renders" / f"planche_{k // 60 + 1}.jpg")])


def motion_complet(plans):
    """MOTION du plan + (si ILLUSTRATION_AUTO = True) l'étiquette « IMAGES D'ILLUSTRATION » posée sur CHAQUE plan vidéo
    (vidéos qui ne montrent pas le sujet : ville, foule, concerts…), sauf là où une étiquette est déjà affichée."""
    m = list(MOTION)
    if not opt(PLAN, "ILLUSTRATION_AUTO", False): return m
    txt = opt(PLAN, "ILLUSTRATION_TEXTE", "IMAGES D'ILLUSTRATION")
    spans = []
    for a, b, _, pl in plans:
        if pl[0] != "v": continue
        if spans and a - spans[-1][1] < .05: spans[-1][1] = b
        else: spans.append([a, b])
    deja = [(a, b) for a, b, mm, _ in MOTION if mm in ("etiquette", "vs", "fiche", "verdict", "choix", "fin")]   # déjà une étiquette ou plein écran
    for a, b in spans:
        libres, x = [], a                              # morceaux du plan vidéo non couverts par une étiquette existante
        for da, db in sorted(deja):
            if db <= x or da >= b: continue
            if da > x: libres.append((x, da))
            x = max(x, db)
        if x < b: libres.append((x, b))
        m += [(round(p, 2), round(q, 2), "etiquette", dict(l1=txt)) for p, q in libres if q - p >= .5]
    return m


def habillage(motions):
    """Textes en motion design (.webm transparents) posés à leur temps sur le film entier."""
    entrees, fc, prev = [], [], "0:v"
    for k, (a, b, m, prm) in enumerate(motions):
        f = fichier_motion(P, PLAN.CHAINE, a, b, m, prm)
        entrees += (["-c:v", "libvpx-vp9"] if f.suffix == ".webm" else []) + ["-i", str(f)]   # décodeur qui garde la transparence
        fc.append(f"[{k + 1}:v]format=rgba,setpts=PTS-STARTPTS+{a:.3f}/TB[m{k}]")
        fc.append(f"[{prev}][m{k}]overlay=0:0:eof_action=pass:repeatlast=0:enable='between(t,{a:.3f},{b:.3f})'[o{k}]")
        prev = f"o{k}"
    fc.append(f"[{prev}]format=yuv420p[fin]")
    return entrees, ";".join(fc)


def main():
    plans = decoupage()
    if "--planche" in sys.argv:
        planche(plans); nv = sum(p[3][0] == "v" for p in plans)
        print(len(plans), "plans", nv, f"vidéos ({100 * nv / len(plans):.0f} %)", sum(p[3][0] == "p" for p in plans), "photos",
              sum(p[3][0] == "c" for p in plans), "cartes"); return
    taches, D = [], 0.4
    for i, (a, b, nom, pl) in enumerate(plans):
        nxt = plans[i + 1][0] if i + 1 < len(plans) else None
        ext = D if nxt is not None and gl(nxt) else 0.0
        flash_in = i % 7 == 3 and not gl(a) and pl[0] == "v"
        flash_out = (i + 1) % 7 == 3 and nxt is not None and not gl(nxt) and pl[0] == "v"
        taches.append((i, a, b, nom, pl, ext, flash_in, flash_out))
    with ProcessPoolExecutor(4) as ex:
        fich = list(ex.map(rendre, taches))
    segs, i = [], 0
    while i < len(plans):
        nxt = plans[i + 1][0] if i + 1 < len(plans) else None
        if nxt is not None and gl(nxt):
            a, b = plans[i][0], plans[i][1]
            o = OUT / f"x{i:03d}.mp4"
            off = round((b - a) * FPS) / FPS
            ffm("-i", str(fich[i]), "-i", str(fich[i + 1]), "-filter_complex",
                f"[0][1]xfade=transition={gl(nxt)}:duration={D}:offset={off:.4f},format=yuv420p",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", "30", "-an", str(o))
            segs.append(o); i += 2
        else:
            segs.append(fich[i]); i += 1
    lst = OUT / "liste.txt"
    lst.write_text("".join(f"file '{s}'\n" for s in segs))
    brut = P / "renders" / "film_brut.mp4"
    ffm("-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(brut))
    mo = sorted(motion_complet(plans), key=lambda x: x[0])
    lots = [mo[k:k + 45] for k in range(0, len(mo), 45)] or [[]]   # par lots de 45 textes (mémoire de ffmpeg)
    src = brut
    for j, lot in enumerate(lots):
        sortie = P / "renders" / ("film_muet.mp4" if j == len(lots) - 1 else f"film_habille_{j}.mp4")
        entrees, fc = habillage(lot)
        if not lot: fc = "[0:v]format=yuv420p[fin]"
        ffm("-i", str(src), *entrees, "-filter_complex", fc, "-map", "[fin]", "-c:v", "libx264", "-preset", "medium",
            "-crf", "18" if j == len(lots) - 1 else "14", "-r", "30", "-pix_fmt", "yuv420p", "-an", "-t", f"{FIN:.3f}", str(sortie))
        if src != brut: src.unlink()
        src = sortie
    with open(P / "scenes" / "decoupage.md", "w") as f:
        nv = sum(p[3][0] == "v" for p in plans)
        f.write(f"# Découpage — {CH['nom']}, {PLAN.TITRE}\n\n{len(plans)} plans : {nv} vidéos, "
                f"{sum(p[3][0] == 'p' for p in plans)} photos, {sum(p[3][0] == 'c' for p in plans)} cartes animées.\n"
                f"Répétitions rapprochées : {len(repetitions(plans))}\n\n| # | début | fin | durée | partie | plan |\n|---|---|---|---|---|---|\n")
        for i, (a, b, nom, pl) in enumerate(plans):
            desc = (f"vidéo {pl[1]} @ {pl[2]:.1f} s" if pl[0] == "v" else f"photo {pl[1]}" if pl[0] == "p"
                    else f"carte animée {pl[1]}")
            f.write(f"| {i + 1} | {a:.2f} | {b:.2f} | {b - a:.2f} | {nom} | {desc} |\n")
    print(len(plans), "plans")


if __name__ == "__main__":
    main()
