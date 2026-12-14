"""Textes en motion design (page HTML animée → .webm VP9 transparent), au style de la chaîne du projet.
Les textes sont dans plan.py : MOTION = [(début, fin, modèle, paramètres), ...] calés sur les mots de la voix off.
Modèles : nom, titre (option compte=...), chapitre, lieu, liste, choix, fin, etiquette — voir GUIDE.md.
Usage : python3 motion.py PROJET [--tout]   → renders/motion/m<hash>.webm (déjà faits = sautés, sauf --tout)"""
import hashlib, json, os, subprocess, sys
from kit import projet, opt, MOTEUR, CHAINES


def fichier(P, chaine, a, b, m, prm):
    m = "chapitre" if m == "defi" else m
    return P / "renders" / "motion" / ("m" + hashlib.md5(repr((chaine, a, b, m, prm)).encode()).hexdigest()[:12] + ".webm")   # VP9 + alpha


def taches(P, plan):
    out_dir = P / "renders" / "motion"; out_dir.mkdir(parents=True, exist_ok=True)
    ch = CHAINES[plan.CHAINE]
    out = []
    for a, b, m, prm in opt(plan, "MOTION", []):
        q = json.loads(json.dumps(prm))
        for it in q.get("items", []):                    # temps des éléments : relatifs au début de l'animation
            it["t"] = round(it["t"] - a, 3)
            if it.get("fin") is not None: it["fin"] = round(it["fin"] - a, 3)
        if q.get("drapeau") and "/" not in q["drapeau"]:     # « rwanda » → assets/drapeaux/rwanda_rond.png
            q["drapeau"] = "file://" + str(P / "assets" / "drapeaux" / f"{q['drapeau']}_rond.png")
        for cle in ("photo", "photo_g", "photo_d"):          # « d01 » → assets/photos/d01.jpg
            if q.get(cle) and "/" not in q[cle]:
                q[cle] = "file://" + str(P / "assets" / "photos" / f"{q[cle]}.jpg")
        if m in ("chapitre", "defi"):
            m = "chapitre"; q.setdefault("etiquette", ch["etiquette"])
        if m == "fin":
            q.setdefault("l1", ch["nom"]); q.setdefault("l2", ch["slogan"])
        out.append(dict(id=f"{m}@{a}", page=f"{MOTEUR / 'motion.html'}?theme={plan.CHAINE}",
                        sortie=str(fichier(P, plan.CHAINE, a, b, m, prm)), alpha=True, modele=m,
                        duree=round((b - a) * 30) / 30, **q))
    return out


if __name__ == "__main__":
    P, plan, ch = projet()
    if opt(plan, "ILLUSTRATION_AUTO", False):          # étiquettes automatiques sur les plans vidéo (voir monter.py)
        import monter
        plan.MOTION = monter.motion_complet(monter.decoupage())
    t = taches(P, plan)
    j = P / "renders" / "motion" / "taches.json"; j.write_text(json.dumps(t, ensure_ascii=False))
    env = dict(os.environ, **({"TOUT": "1"} if "--tout" in sys.argv else {}))
    subprocess.run(["node", str(MOTEUR / "rendu.js"), str(j)], check=True, env=env)
