"""Atelier 3.3 — calage de la voix off reçue sur le script v21 et le storyboard v10 (lecture seule sur les verrouillés).

Entrées : la voix off (WAV fournie par l'utilisateur) et sa transcription locale (faster-whisper « small », mots horodatés).
Sorties (research/production/3_3/voix_off/) :
- VO_SEQ-01.flac … VO_SEQ-10.flac (découpe contiguë au milieu des silences entre séquences, sans perte : mises bout à bout, elles redonnent l'audio complet)
- calage.json / calage.md : début et fin de chaque séquence et de chaque plan dans l'audio, comparés au storyboard

Usage : python3 research/production/3_3/caler_voix_off.py <voix_off.wav>
"""
from __future__ import annotations

import difflib
import importlib.util
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SB = ROOT / "research/stories/mpesa/v2_6_2/storyboard_v2_6_2.json"
OUT = HERE / "voix_off"
TR = OUT / "transcription_whisper_small.json"

spec = importlib.util.spec_from_file_location("gen", ROOT / "research/production/3_2/build_voix_off_generateur.py")
gen = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gen)
sys.path.insert(0, str(ROOT / "src"))
from lukoji_engine.story.text import speech_seconds, word_count  # noqa: E402

UNITES = {"0": "zero", "1": "un", "2": "deux", "7": "sept", "10": "dix", "23": "vingt trois", "110": "cent dix"}


def lettres(t: str) -> str:
    for a, b in gen.NOMBRES:
        t = t.replace(a, b)
    return t


def norm(t: str) -> list[str]:
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z]+", t)


def main(wav: str) -> int:
    lock = json.loads(gen.LOCK.read_text(encoding="utf-8"))
    sc = json.loads(gen.SCRIPT.read_text(encoding="utf-8"))
    v = {x["etape"]: x for x in lock["validations"]}
    if gen.sha(sc) != v["script"]["versions"]["script"]["sha256"]:
        raise SystemExit("ARRÊT : script non conforme au verrou")
    sb = json.loads(SB.read_text(encoding="utf-8"))
    if gen.sha(sb) != v["storyboard"]["versions"]["storyboard"]["sha256"]:
        raise SystemExit("ARRÊT : storyboard non conforme au verrou")

    # mots de référence, étiquetés par plan (scènes dans l'ordre ; les plans muets n'ont pas de mots)
    ref, lab = [], []
    for s in sb["scenes"]:
        n = norm(lettres(s["voix_off"] or ""))
        ref += n
        lab += [s["id"]] * len(n)
    words = [w for seg in json.loads(TR.read_text(encoding="utf-8")) for w in seg["words"]]
    hyp, ht = [], []
    for a, b, w in words:
        toks = norm(lettres(w))
        for k, x in enumerate(toks):
            d = (b - a) / max(len(toks), 1)
            hyp.append(x)
            ht.append((a + k * d, a + (k + 1) * d))
    sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
    t_ref: list[tuple[float, float] | None] = [None] * len(ref)
    for a, b, size in sm.get_matching_blocks():
        for k in range(size):
            t_ref[a + k] = ht[b + k]
    # interpolation des mots non reconnus (noms propres, homophones) entre voisins reconnus
    known = [i for i, t in enumerate(t_ref) if t]
    for i in range(len(ref)):
        if t_ref[i] is None:
            p = max((k for k in known if k < i), default=None)
            q = min((k for k in known if k > i), default=None)
            if p is not None and q is not None:
                f = (i - p) / (q - p)
                x = t_ref[p][1] + f * (t_ref[q][0] - t_ref[p][1])
                t_ref[i] = (x, x)
            else:
                t_ref[i] = t_ref[p] if p is not None else t_ref[q]
    taux = sum(1 for t in known) / len(ref)

    scenes, seqs = [], {}
    for s in sb["scenes"]:
        idx = [i for i, l in enumerate(lab) if l == s["id"]]
        md = s.get("motion_design") or {}
        e = {"scene": s["id"], "sequence": s["sequence"], "muet": not idx,
             "debut_s": round(t_ref[idx[0]][0], 2) if idx else None, "fin_s": round(t_ref[idx[-1]][1], 2) if idx else None,
             "duree_storyboard": md.get("duree"),
             "parole_cible_s": round(speech_seconds(s["voix_off"]), 1) if idx else 0.0}
        if idx:
            e["parole_reelle_s"] = round(e["fin_s"] - e["debut_s"], 2)
            q = seqs.setdefault(s["sequence"], {"sequence": s["sequence"], "debut_s": e["debut_s"]})
            q["fin_s"] = e["fin_s"]
        scenes.append(e)
    seql = list(seqs.values())
    total = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]).decode())
    for i, q in enumerate(seql):
        q["coupe_debut_s"] = 0.0 if i == 0 else round((seql[i - 1]["fin_s"] + q["debut_s"]) / 2, 3)
        q["coupe_fin_s"] = round(total, 3) if i == len(seql) - 1 else round((q["fin_s"] + seql[i + 1]["debut_s"]) / 2, 3)
        cible = next(speech_seconds(x["voix_off"]) for x in sc["sequences"] if x["id"] == q["sequence"])
        q["parole_cible_s"] = round(cible, 1)
        q["parole_reelle_s"] = round(q["fin_s"] - q["debut_s"], 1)
    nmots = sum(word_count(x["voix_off"]) for x in sc["sequences"])  # décompte du moteur (984)

    OUT.mkdir(parents=True, exist_ok=True)
    for q in seql:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ss", str(q["coupe_debut_s"]), "-to", str(q["coupe_fin_s"]),
                        "-c:a", "flac", str(OUT / f"VO_{q['sequence']}.flac")], check=True)
    res = {"voix_off_duree_s": round(total, 2), "storyboard_duree_s": 406.5, "parole_cible_s": round(sum(q["parole_cible_s"] for q in seql), 1),
           "mots_reconnus_alignes": round(taux, 3), "debit_mots_min": round(nmots / (seql[-1]["fin_s"] - seql[0]["debut_s"]) * 60),
           "sequences": seql, "scenes": scenes}
    (OUT / "calage.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    L = ["# Calage de la voix off reçue", "",
         f"Durée de l'audio : **{total:.1f} s** · storyboard : 406,5 s · débit mesuré : **{res['debit_mots_min']} mots/min** (cible 150) · "
         f"mots alignés automatiquement : {taux:.0%} (le reste : chiffres et noms propres, interpolés)", "",
         "| Séquence | Début | Fin | Parole réelle | Cible à 150 mots/min | Écart |", "|---|---|---|---|---|---|"]
    for q in seql:
        L.append(f"| {q['sequence']} | {q['debut_s']:.1f} s | {q['fin_s']:.1f} s | {q['parole_reelle_s']:.1f} s | {q['parole_cible_s']:.1f} s | "
                 f"{(q['parole_reelle_s'] / q['parole_cible_s'] - 1) * 100:+.0f} % |")
    L += ["", "| Plan | Séq. | Début | Fin | Durée prévue au storyboard |", "|---|---|---|---|---|"]
    for e in scenes:
        debut = "—" if e["muet"] else f"{e['debut_s']:.1f} s"
        fin = "(plan muet)" if e["muet"] else f"{e['fin_s']:.1f} s"
        L.append(f"| {e['scene']} | {e['sequence']} | {debut} | {fin} | {e['duree_storyboard'] or '—'} |")
    (OUT / "calage.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"audio {total:.1f} s · débit {res['debit_mots_min']} mots/min · alignés {taux:.0%} · {len(seql)} séquences découpées")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1]))
