"""Atelier 3.4 — premier montage du pilote M-Pesa, calé sur la voix off reçue (non modifiée).

Étapes :
1. contrôle du verrou (script v21, storyboard v10) ;
2. spec des 50 plans (textes du storyboard, captures de l'atelier 3.1, plans de remplacement prévus par le storyboard) ;
3. rendu des 50 images en thème « chaine », sans logo (render_plans.mjs) ;
4. découpe de la timeline sur le calage de l'atelier 3.3 : chaque plan commence au milieu du silence qui le précède ;
5. un clip par plan (léger zoom avant, 30 i/s) ; SC-50 = vidéo de Kinshasa (tournage LUKOJI) + calque texte ;
6. assemblage, logo officiel en haut à gauche (opacité 0,88), voix off d'origine, fondu final au noir.

La voix off n'est ni coupée, ni accélérée, ni ralentie : elle est posée telle quelle à t = 0. Seuls 2 s de queue muette
sont ajoutés après la dernière phrase, pour le fondu final.

Usage : python3 research/production/3_4/build_montage.py <voix_off.wav>
Sortie : research/production/3_4/rendu/MPESA_montage_v2.mp4 et research/production/3_4/montage.json (liste des plans).
"""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
LOCK = ROOT / "docs/stories/STO-20261127-001/VERROU_VALIDATION.json"
SB = ROOT / "research/stories/mpesa/v2_6_2/storyboard_v2_6_2.json"
CAL = ROOT / "research/production/3_3/voix_off/calage.json"
MAN = ROOT / "research/production/3_1/collecte/manifeste_collecte.json"
SPEC32 = ROOT / "research/production/3_2/plans_spec.json"
RENDER = ROOT / "research/production/3_2/outils/render_plans.mjs"
KINSHASA = ROOT / "research/production/3_3/medias/SC-50_kinshasa_A.mp4"
LOGO = ROOT / "brand/originals/horizontal_noir_transparent_2800x800.png"
LOGO_BLANC = ROOT / "brand/originals/horizontal_blanc_transparent_2800x800.png"
IMG = HERE / "images"
TMP = HERE / "_clips"          # ignoré par git
OUT = HERE / "rendu"
MED = ROOT / "research/production/3_3/medias"
VERSION = "v2"
# Médias fournis par l'utilisateur le 03/12/2026, utilisés sur sa décision ; licence NON vérifiée (aucun lien d'origine).
CREDIT_INCONNU = "PHOTO : SOURCE À CONFIRMER AVANT PUBLICATION"
PHOTOS = {
    "SC-17": "photo_boutiques_mpesa.jpg", "SC-21": "photo_kiosque_pay_here.jpg", "SC-47": "photo_kiosque_pay_here.jpg",
    "SC-24": "photo_banque_centrale.jpg", "SC-25": "photo_banque_centrale.jpg", "SC-40": "photo_banque_centrale.jpg",
}
# plan -> (fichier, seconde de départ dans la vidéo)
VIDEOS = {"SC-03": ("video_mains_telephone.mp4", 2.0), "SC-18": ("video_billets_portefeuille.mp4", 5.0),
          "SC-50": ("SC-50_kinshasa_A.mp4", 0.0)}
FPS = 30
QUEUE = 2.0

# Captures retenues par plan documentaire (ordre d'affichage) — fichiers de l'atelier 3.1
CAPTURES = {
    "SC-02": ["R26_SC-02_tableau-8-5-bus-matatu.png"],
    "SC-08": ["R12_SC-08_subvention-DFID.png"],
    "SC-10": ["R29_SC-10_page-titre-titre-auteurs.png", "R29_SC-10_page-titre-copyright-revue.png"],
    "SC-11": ["R12_SC-11_entete-date-titre.png", "R12_SC-11_chapeau-signature-Michael-Joseph.png"],
    "SC-15": ["R12_SC-15_reingenierie-prets.png"],
    "SC-21": ["R12_SC-21_mom-and-pop-stores.png"],
    "SC-30": ["R24_SC-30_entete-date.png", "R24_SC-07_SC-30_DFID-51-millions-7-pays.png"],
    "SC-42": ["R30_SC-42_entete-rubrique-titre-date.png", "R30_SC-42_premiere-phrase.png"],
}
# Plans montrés avec leur plan de remplacement (prévu par le storyboard) en attendant la ressource
REMPLACEMENTS = {
    "SC-03": "insert non tourné → vidéo fournie (mains et smartphone), mention RECONSTITUTION ; licence non vérifiée",
    "SC-18": "insert non tourné → vidéo fournie (billets et portefeuille), mention RECONSTITUTION ; licence non vérifiée",
    "SC-17": "photo R04 non téléchargée → photo fournie (boutiques M-PESA) ; licence non vérifiée",
    "SC-21": "photo R04 non téléchargée → photo fournie (kiosque « PAY HERE ») ; licence non vérifiée",
    "SC-24": "photo R06 non téléchargée → photo fournie (enseigne de la Banque centrale) ; licence non vérifiée",
    "SC-25": "photo R06 non téléchargée → même photo fournie, liste des conditions ; licence non vérifiée",
    "SC-40": "photo R06 non téléchargée → même photo fournie + flèche 23 → 10 ; licence non vérifiée",
    "SC-47": "rappel → photo fournie (kiosque) + « TÉLÉPHONE · SMS · BOUTIQUES » ; licence non vérifiée",
    "SC-50": "photo R11 remplacée par le tournage LUKOJI à Kinshasa (03/12/2026)",
}


def sha(o) -> str:
    return hashlib.sha256(json.dumps(o, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def run(cmd, **kw):
    subprocess.run(cmd, check=True, **kw)


def main(wav: str) -> int:
    lock = {v["etape"]: v for v in json.loads(LOCK.read_text(encoding="utf-8"))["validations"]}
    sb = json.loads(SB.read_text(encoding="utf-8"))
    if sha(sb) != lock["storyboard"]["versions"]["storyboard"]["sha256"]:
        raise SystemExit("ARRÊT : storyboard non conforme au verrou")
    cal = json.loads(CAL.read_text(encoding="utf-8"))
    duree_audio = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]))
    if abs(duree_audio - cal["voix_off_duree_s"]) > 0.05:
        raise SystemExit("ARRÊT : ce fichier audio n'est pas celui qui a été calé (atelier 3.3)")

    # 2. spec des 50 plans
    g = {s["id"]: s for s in json.loads(SPEC32.read_text(encoding="utf-8"))["scenes"]}
    scenes = []
    for s in sb["scenes"]:
        e = g.get(s["id"]) or {k: s[k] for k in ("id", "sequence", "type_visuel", "texte_ecran", "description")}
        e = dict(e)
        if s["id"] in CAPTURES:
            e["captures"] = [f"research/production/3_1/collecte/captures/{f}" for f in CAPTURES[s["id"]]]
            assert all((ROOT / c).exists() for c in e["captures"]), s["id"]
        if s["id"] in PHOTOS:
            e["photo"] = f"research/production/3_3/medias/{PHOTOS[s['id']]}"
            e["credit_photo"] = CREDIT_INCONNU
        if s["id"] in ("SC-03", "SC-18"):
            e["video"] = VIDEOS[s["id"]][0]
        if s["id"] == "SC-50":
            e["mention_tournage"] = "IMAGES : LUKOJI · KINSHASA · 2026"
        scenes.append(e)
    IMG.mkdir(parents=True, exist_ok=True)
    spec = {"projet": "STO-20261127-001", "storyboard": 10, "storyboard_sha256": sha(sb), "scenes": scenes}
    (HERE / "spec_montage.json").write_text(json.dumps(spec, ensure_ascii=False, indent=1), encoding="utf-8")

    # 3. rendu des images
    env = dict(os.environ, SPEC=str(HERE / "spec_montage.json"), OUT=str(IMG), THEMES="chaine", LOGO="0")
    run(["node", str(RENDER)], env=env, cwd=RENDER.parent)

    # 4. timeline : coupe au milieu du silence entre deux plans parlés ; plan muet = silence entier
    cs = cal["scenes"]
    bornes = []
    for i, e in enumerate(cs):
        if i == 0:
            debut = 0.0
        elif e["muet"]:
            debut = cs[i - 1]["fin_s"]
        elif cs[i - 1]["muet"]:
            debut = e["debut_s"]
        else:
            debut = (cs[i - 1]["fin_s"] + e["debut_s"]) / 2
        bornes.append(round(round(debut * FPS) / FPS, 4))
    fin_totale = round(round((duree_audio + QUEUE) * FPS) / FPS, 4)
    plans = []
    for i, e in enumerate(cs):
        fin = bornes[i + 1] if i + 1 < len(cs) else fin_totale
        plans.append({"scene": e["scene"], "sequence": e["sequence"], "debut_s": bornes[i], "fin_s": fin,
                      "duree_s": round(fin - bornes[i], 3), "source": (f"video:{VIDEOS[e['scene']][0]}+calque" if e["scene"] in VIDEOS else f"images/chaine/{e['scene']}.png"),
                      "remplacement": REMPLACEMENTS.get(e["scene"])})

    # 5. clips
    TMP.mkdir(exist_ok=True)
    liste = []
    for p in plans:
        n = max(1, round(p["duree_s"] * FPS))
        f = TMP / f"{p['scene']}.mp4"
        img = IMG / "chaine" / f"{p['scene']}.png"
        if p["scene"] in VIDEOS:
            fichier, t0 = VIDEOS[p["scene"]]
            fondu = f",fade=t=out:st={p['duree_s'] - 1.5:.3f}:d=1.5" if p["scene"] == "SC-50" else ""
            # vidéo plus petite ou verticale : fond flouté plein cadre + image entière au centre (pas de déformation)
            vf = (f"[0:v]fps={FPS},split[a][b];[a]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=30:2,eq=brightness=-0.15[bg];"
                  f"[b]scale=-2:1080:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v];"
                  f"[v][1:v]overlay=0:0,trim=end_frame={n}{fondu}[o]")
            if p["scene"] == "SC-50":
                vf = (f"[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1,fps={FPS}[v];"
                      f"[v][1:v]overlay=0:0,trim=end_frame={n}{fondu}[o]")
            run(["ffmpeg", "-v", "error", "-y", "-ss", str(t0), "-i", str(MED / fichier), "-loop", "1", "-i", str(img), "-filter_complex", vf,
                 "-map", "[o]", "-an", "-frames:v", str(n), "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", str(f)])
        elif p["scene"] == "SC-38":
            run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=0x0B0B0B:s=1920x1080:r={FPS}", "-frames:v", str(n),
                 "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", str(f)])
        else:
            # zoom avant lent (1,00 → 1,04), sans tremblement : image agrandie ×2 avant le zoompan
            vf = (f"scale=3840:2160,zoompan=z='1+0.04*on/{max(n - 1, 1)}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
                  f":d={n}:s=1920x1080:fps={FPS},setsar=1")
            run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", str(img), "-vf", vf, "-frames:v", str(n),
                 "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", str(f)])
        liste.append(f"file '{f.name}'")
        print(p["scene"], f"{p['debut_s']:.2f}→{p['fin_s']:.2f}", flush=True)
    (TMP / "liste.ffconcat").write_text("\n".join(liste) + "\n")

    # 6. assemblage : logo (noir sur fond clair ; blanc sur la vidéo de Kinshasa), voix d'origine, fondu final
    OUT.mkdir(exist_ok=True)
    final = OUT / f"MPESA_montage_{VERSION}.mp4"
    k0 = next(p["debut_s"] for p in plans if p["scene"] == "SC-50")
    noirs = [(p["debut_s"], p["fin_s"]) for p in plans if p["scene"] in ("SC-38", *PHOTOS, *VIDEOS)]
    cond_blanc = "+".join([f"between(t,{k0},{fin_totale})"] + [f"between(t,{a},{b})" for a, b in noirs])
    vf = (f"[1:v]scale=210:-1,format=rgba,colorchannelmixer=aa=0.88[ln];[2:v]scale=210:-1,format=rgba,colorchannelmixer=aa=0.88[lb];"
          f"[0:v][ln]overlay=60:42:enable='not({cond_blanc})'[a];[a][lb]overlay=60:42:enable='{cond_blanc}'[v]")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(TMP / "liste.ffconcat"), "-i", str(LOGO), "-i", str(LOGO_BLANC),
         "-i", wav, "-filter_complex", vf + f";[3:a]apad=pad_dur={QUEUE}[au]", "-map", "[v]", "-map", "[au]",
         "-t", f"{fin_totale}", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS),
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(final)])
    (HERE / "montage.json").write_text(json.dumps({
        "projet": "STO-20261127-001", "version": f"montage {VERSION}", "medias_licence_non_verifiee": sorted({*PHOTOS.values(), "video_mains_telephone.mp4", "video_billets_portefeuille.mp4"}), "theme": "chaine", "voix_off": "fichier reçu le 03/12/2026, non modifié",
        "voix_off_duree_s": duree_audio, "duree_totale_s": fin_totale, "fps": FPS, "plans": plans}, ensure_ascii=False, indent=1), encoding="utf-8")
    print("montage :", final, f"{fin_totale:.1f} s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1]))
