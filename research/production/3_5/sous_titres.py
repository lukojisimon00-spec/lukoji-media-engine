"""Atelier 3.5 — textes animés synchronisés sur la voix off (sous-titres en motion design).

Les mots affichés sont ceux du script verrouillé (voix off du storyboard v10, chiffres en chiffres) ;
chaque mot reçoit l'instant où la voix le prononce, grâce à l'alignement mot à mot de l'atelier 3.3
(transcription locale faster-whisper « small » alignée sur le texte de référence).
Les mots sont regroupés en courtes phrases (une ligne), qui s'affichent au fil de la voix.

Sortie : research/production/3_5/sous_titres.json — par plan, liste de phrases {debut_s, fin_s, mots:[{t, texte}]},
         temps en secondes absolues dans la voix off.
"""
from __future__ import annotations

import difflib
import importlib.util
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
_sp = importlib.util.spec_from_file_location("cal", ROOT / "research/production/3_3/caler_voix_off.py")
cal = importlib.util.module_from_spec(_sp)
_sp.loader.exec_module(cal)
gen, norm, lettres = cal.gen, cal.norm, cal.lettres
MONTAGE = ROOT / "research/production/3_4/montage.json"
NBSP = " "
MAX_MOTS, MAX_CAR, PAUSE = 6, 34, 0.45


def jetons(texte: str) -> list[str]:
    """mots affichés ; les nombres de plusieurs mots (« 194 000 », « 26,7 % ») restent groupés"""
    for a, _ in gen.NOMBRES:
        texte = texte.replace(a, a.replace(" ", NBSP))
    texte = re.sub(r"\s+([%?!:;»])", NBSP + r"\1", texte)
    texte = re.sub(r"(«)\s+", r"\1" + NBSP, texte)
    # (str.split() couperait aussi sur l'espace insécable : on ne coupe que sur les espaces ordinaires)
    return [j for j in re.split(r"[ \t\n]+", texte) if j and norm(lettres(j.replace(NBSP, " ")))]


def main() -> int:
    lock = {v["etape"]: v for v in json.loads(gen.LOCK.read_text(encoding="utf-8"))["validations"]}
    sb = json.loads(cal.SB.read_text(encoding="utf-8"))
    if gen.sha(sb) != lock["storyboard"]["versions"]["storyboard"]["sha256"]:
        raise SystemExit("ARRÊT : storyboard non conforme au verrou")
    plans = {p["scene"]: p for p in json.loads(MONTAGE.read_text(encoding="utf-8"))["plans"]}

    # mots de référence (comme l'atelier 3.3), avec pour chacun le jeton affiché d'où il vient
    ref, origine, affiches = [], [], []
    for s in sb["scenes"]:
        for j in jetons(s["voix_off"] or ""):
            n = norm(lettres(j.replace(NBSP, " ")))
            affiches.append({"scene": s["id"], "texte": j})
            ref += n
            origine += [len(affiches) - 1] * len(n)
    words = [w for seg in json.loads(cal.TR.read_text(encoding="utf-8")) for w in seg["words"]]
    hyp, ht = [], []
    for a, b, w in words:
        toks = norm(lettres(w))
        for k, x in enumerate(toks):
            d = (b - a) / max(len(toks), 1)
            hyp.append(x)
            ht.append((a + k * d, a + (k + 1) * d))
    sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
    t_ref = [None] * len(ref)
    for a, b, size in sm.get_matching_blocks():
        for k in range(size):
            t_ref[a + k] = ht[b + k]
    connus = [i for i, t in enumerate(t_ref) if t]
    for i in range(len(ref)):
        if t_ref[i] is None:
            p = max((k for k in connus if k < i), default=None)
            q = min((k for k in connus if k > i), default=None)
            if p is not None and q is not None:
                f = (i - p) / (q - p)
                x = t_ref[p][1] + f * (t_ref[q][0] - t_ref[p][1])
                t_ref[i] = (x, x + 0.05)
            else:
                t_ref[i] = t_ref[p] if p is not None else t_ref[q]
    for k, a in enumerate(affiches):
        idx = [i for i, o in enumerate(origine) if o == k]
        a["t"], a["f"] = round(t_ref[idx[0]][0], 3), round(t_ref[idx[-1]][1], 3)

    # phrases d'une ligne : coupure sur ponctuation, pause, longueur
    sortie = {}
    for sc in dict.fromkeys(a["scene"] for a in affiches):
        mots = [a for a in affiches if a["scene"] == sc]
        phrases, cur = [], []
        for i, m in enumerate(mots):
            if cur:
                longueur = sum(len(x["texte"]) + 1 for x in cur) + len(m["texte"])
                pause = m["t"] - cur[-1]["f"]
                fin_ponct = re.search(r"[.?!:;»]$", cur[-1]["texte"]) or (cur[-1]["texte"].endswith(",") and len(cur) >= 3)
                if len(cur) >= MAX_MOTS or longueur > MAX_CAR or pause > PAUSE or fin_ponct:
                    phrases.append(cur)
                    cur = []
            cur.append(m)
        if cur:
            phrases.append(cur)
        p = plans[sc]
        liste = []
        for i, ph in enumerate(phrases):
            debut = max(p["debut_s"], ph[0]["t"] - 0.12)
            suivant = phrases[i + 1][0]["t"] - 0.12 if i + 1 < len(phrases) else p["fin_s"]
            fin = min(p["fin_s"] - 0.05, suivant, ph[-1]["f"] + 0.9)
            liste.append({"debut_s": round(debut, 3), "fin_s": round(min(max(fin, debut + 0.4), p["fin_s"]), 3),
                          "mots": [{"t": round(max(m["t"], debut), 3), "texte": m["texte"]} for m in ph]})
        sortie[sc] = liste
    (HERE / "sous_titres.json").write_text(json.dumps({
        "source": "voix off du storyboard v10 verrouillé, alignée mot à mot sur la voix off reçue (atelier 3.3)",
        "plans": sortie}, ensure_ascii=False, indent=1), encoding="utf-8")
    n = sum(len(v) for v in sortie.values())
    print(f"{len(affiches)} mots · {n} phrases · {len(connus) / len(ref):.0%} des mots reconnus")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
