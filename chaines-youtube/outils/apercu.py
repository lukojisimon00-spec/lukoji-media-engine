"""Aperçu rapide d'un style (ou des textes / cartes d'un projet) : une image par texte animé et par carte.
Usage : python3 apercu.py PROJET [--fond=assets/photos/g01.jpg]  → renders/apercu.jpg
Rend d'abord ce qui manque (motion.py + cartes.py), puis pose chaque texte sur une image de fond (photo du projet
ou dégradé neutre) au moment où il est le plus visible."""
import subprocess, sys
from kit import projet, opt
from motion import fichier

P, PLAN, CH = projet()
OUTILS = __file__.rsplit("/", 1)[0]
subprocess.run([sys.executable, f"{OUTILS}/motion.py", str(P)], check=True)
if opt(PLAN, "CARTES", {}): subprocess.run([sys.executable, f"{OUTILS}/cartes.py", str(P)], check=True)
fond = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--fond=")), None)
D = P / "renders" / "apercu"; D.mkdir(parents=True, exist_ok=True)
for x in D.glob("*.jpg"): x.unlink()
bg = ["-i", str(P / fond)] if fond else ["-f", "lavfi", "-i", "color=c=0x3a4654:s=1920x1080:d=1,format=yuv420p,noise=c0s=6:allf=t,vignette=PI/4"]
k = 0
for a, b, m, prm in opt(PLAN, "MOTION", []):
    t = (b - a) * (.85 if m in ("liste", "choix") else .55)
    # Pas de -ss : le format qtrle code des différences entre images, un saut direct donne une image incomplète.
    png = D / f"{k:02d}_{m}.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(fichier(P, PLAN.CHAINE, a, b, m, prm)),
                    "-vf", f"select=eq(n\\,{round(t * 30)}),format=rgba", "-frames:v", "1", str(png)], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", *bg, "-i", str(png),
                    "-filter_complex", "[0:v]scale=1920:1080,format=rgba[f];[1:v]format=rgba[m];[f][m]overlay,scale=640:360", "-frames:v", "1",
                    str(D / f"{k:02d}_{m}.jpg")], check=True); png.unlink(); k += 1
for cid, (a, b, _) in opt(PLAN, "CARTES", {}).items():
    for fr in (.25, .9):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{(b - a) * fr:.2f}", "-i", str(P / "renders/cartes" / f"{cid}.mp4"),
                        "-frames:v", "1", "-vf", "scale=640:360", str(D / f"{k:02d}_{cid}.jpg")], check=True); k += 1
subprocess.run(["montage", *sorted(map(str, D.glob("*.jpg"))), "-tile", "3x", "-geometry", "+3+3", "-background", "#111",
                "-title", f"{CH['nom']}", "-fill", "white", str(P / "renders" / "apercu.jpg")], check=True)
print(P / "renders" / "apercu.jpg")
