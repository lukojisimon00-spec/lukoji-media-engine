"""Contrôles finaux OBLIGATOIRES avant de dire « terminé » : durée, écrans noirs, volume, part de vidéos, images clés.
Usage : python3 verifier.py PROJET   → affiche le bilan + écrit renders/images_cles.jpg (à regarder)"""
import re, subprocess
from kit import projet, opt

P, PLAN, CH = projet()
SLUG = opt(PLAN, "SLUG", P.name)
f = P / "exports" / f"{SLUG}_1080p.mp4"
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
d = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)).stdout)
noirs = run("ffmpeg", "-i", str(f), "-vf", "blackdetect=d=0.3:pix_th=0.08", "-an", "-f", "null", "-").stderr.count("black_start")
lufs = re.findall(r"I:\s+(-?[\d.]+) LUFS", run("ffmpeg", "-i", str(f), "-vn", "-af", "ebur128", "-f", "null", "-").stderr)
dec = (P / "scenes/decoupage.md").read_text() if (P / "scenes/decoupage.md").exists() else ""
m = re.search(r"(\d+) plans : (\d+) vidéos, (\d+) photos, (\d+) cartes", dec)
print(f"Durée     : {d:.2f} s (voix off {PLAN.FIN:.2f} s) {'OK' if abs(d - PLAN.FIN) < .3 else 'PROBLÈME'}")
print(f"Noirs     : {noirs} {'OK' if noirs == 0 else 'PROBLÈME → regarder blackdetect'}")
print(f"Volume    : {lufs[-1] if lufs else '?'} LUFS (attendu -14 à -15)")
if m:
    r = re.search(r"Répétitions rapprochées : (\d+)", dec)
    if r: print(f"Répétitions : {r[1]} vidéo(s) revenue(s) trop tôt {'OK' if r[1] == '0' else '→ À CORRIGER (sources à ajouter ou plans à déplacer)'}")
    n, v = int(m[1]), int(m[2]); print(f"Plans     : {n} dont {v} vidéos ({100 * v / n:.0f} %), {m[3]} photos, {m[4]} cartes {'OK' if v / n >= .8 else '(< 80 % de vidéos)'}")
# images clés : début de chaque texte animé + milieu de chaque carte
ts = sorted({round(a + min(1.2, (b - a) * .6), 2) for a, b, *_ in opt(PLAN, "MOTION", [])} |
            {round((a + b) / 2, 2) for a, b, _ in opt(PLAN, "CARTES", {}).values()})
d_img = P / "renders/cles"; d_img.mkdir(parents=True, exist_ok=True)
for x in d_img.glob("*.jpg"): x.unlink()
for t in ts:
    run("ffmpeg", "-v", "error", "-y", "-ss", f"{t}", "-i", str(f), "-frames:v", "1", "-vf",
        f"scale=480:-1,drawtext=text='{t}':x=6:y=6:fontcolor=yellow:fontsize=20:box=1:boxcolor=black", str(d_img / f"{t:08.2f}.jpg"))
if ts:
    run("montage", *sorted(map(str, d_img.glob("*.jpg"))), "-tile", "6x", "-geometry", "+2+2", "-background", "#111", str(P / "renders/images_cles.jpg"))
    print("Images clés :", P / "renders/images_cles.jpg", f"({len(ts)} images) → À REGARDER : bon texte au bon moment, rien qui se chevauche")
