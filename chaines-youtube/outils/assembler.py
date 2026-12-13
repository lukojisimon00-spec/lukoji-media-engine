"""Assemblage final : film muet (monter.py) + voix off + musique de fond → exports 1080p (YouTube) et 720p (visionnage).
Musique : plan.MUSIQUE = [("fichier", secondes gardées), ...] (sinon celle de la chaîne), enchaînée en fondus de 4 s,
-15 dB, baissée automatiquement sous la voix (compression latérale), son final normalisé à -14 LUFS.
Usage : python3 assembler.py PROJET"""
import subprocess
from kit import projet, opt, MUSIQUE

P, PLAN, CH = projet()
DUREE = PLAN.FIN; R = P / "renders"; SLUG = opt(PLAN, "SLUG", P.name)
MUS = opt(PLAN, "MUSIQUE", CH["musique"])


def ffm(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


voix = next(P / "assets/voix" / f for f in ("voix_off.wav", "voix_off.mp3", "voix_off.m4a") if (P / "assets/voix" / f).exists())
entrees, fc, prec = [], [], None
total = 0
for i, (f, d) in enumerate(MUS):
    entrees += ["-i", str(MUSIQUE / f)]
    fc.append(f"[{i}:a]atrim=0:{d},aresample=48000,aformat=channel_layouts=stereo[a{i}]")
    total += d - (4 if i else 0)
    if prec is None: prec = f"a{i}"
    else: fc.append(f"[{prec}][a{i}]acrossfade=d=4:c1=tri:c2=tri[x{i}]"); prec = f"x{i}"
if total < DUREE: print(f"ATTENTION : musique {total:.0f} s < vidéo {DUREE:.0f} s → ajouter un morceau dans MUSIQUE")
fc.append(f"[{prec}]apad,atrim=0:{DUREE},afade=t=in:d=1.5,afade=t=out:st={DUREE - 5}:d=5[m]")
mus = R / "musique.wav"
ffm(*entrees, "-filter_complex", ";".join(fc), "-map", "[m]", str(mus))
mix = R / "mix.wav"
ffm("-i", str(voix), "-i", str(mus), "-filter_complex",
    f"[0:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={DUREE},asplit=2[v][sc];"   # voix prolongée en silence jusqu'à FIN (carton de fin)
    "[1:a]volume=-15dB[m0];[m0][sc]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=400[m];"
    f"[v][m]amix=inputs=2:duration=longest:normalize=0,atrim=0:{DUREE},loudnorm=I=-14:TP=-1.5:LRA=11[o]",
    "-map", "[o]", "-ar", "48000", str(mix))
out = P / "exports" / f"{SLUG}_1080p.mp4"
ffm("-i", str(R / "film_muet.mp4"), "-i", str(mix), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac",
    "-b:a", "256k", "-shortest", "-movflags", "+faststart", str(out))
ffm("-i", str(out), "-vf", "scale=1280:720", "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-c:a", "aac",
    "-b:a", "160k", "-movflags", "+faststart", str(P / "exports" / f"{SLUG}_720p_visionnage.mp4"))
print(out)
