"""Détecte les changements de plan de chaque vidéo source → scenes/segments.json {fichier: [[début, fin], ...]}.
Usage : python3 segments.py PROJET   (incrémental : ne refait pas les fichiers déjà analysés ; sauvegarde à chaque vidéo)"""
import json, re, subprocess
from concurrent.futures import ProcessPoolExecutor
from kit import dossier

P, _ = dossier(); SRC = P / "assets/videos/src"; J = P / "scenes/segments.json"


def det(f):
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                             capture_output=True, text=True).stdout or 0)
    r = subprocess.run(["ffmpeg", "-i", str(f), "-vf", "fps=10,scale=240:-2,select='gt(scene,0.3)',metadata=print",
                        "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    c = [0.0] + [float(x) for x in re.findall(r"pts_time:([0-9.]+)", r)] + [d]
    return f.name, [[round(a + .15, 2), round(b - .15, 2)] for a, b in zip(c, c[1:]) if b - a >= 1.5]


if __name__ == "__main__":
    old = json.load(open(J)) if J.exists() else {}
    todo = [f for f in sorted(SRC.iterdir()) if f.name not in old and not f.name.startswith(".")]
    with ProcessPoolExecutor(4) as ex:
        for n, s in ex.map(det, todo):
            old[n] = s; print(n, len(s), "plans", flush=True)
            json.dump(old, open(J, "w"), indent=0)
    print(len(old), "vidéos analysées")
