"""Cartes animées (Natural Earth, domaine public) au style de la chaîne du projet → renders/cartes/<id>.mp4.
Les cartes sont dans plan.py : CARTES = {id: (début, fin, réglages)} ; chaque carte est un plan plein écran
(à mettre dans PARTIES avec C("id") sur le même intervalle). Réglages : voir GUIDE.md (camera, pays, villes,
trajets, etiquettes, provinces, titre/sous, globe, donnees="monde"|"afrique").
Usage : python3 cartes.py PROJET [id ...] [--tout]"""
import json, os, subprocess, sys
from kit import projet, opt, MOTEUR

if __name__ == "__main__":
    P, plan, ch = projet()
    out = P / "renders" / "cartes"; out.mkdir(parents=True, exist_ok=True)
    ids = [a for a in sys.argv[2:] if not a.startswith("--")]
    t = []
    for cid, (a, b, spec) in opt(plan, "CARTES", {}).items():
        if ids and cid not in ids: continue
        don = spec.get("donnees", "monde")
        t.append(dict(id=cid, page=f"{MOTEUR / 'cartes.html'}?theme={plan.CHAINE}&donnees={don}",
                      sortie=str(out / f"{cid}.mp4"), alpha=False, duree=round((b - a) * 30) / 30, **spec))
    j = out / "taches.json"; j.write_text(json.dumps(t, ensure_ascii=False))
    env = dict(os.environ, **({"TOUT": "1"} if "--tout" in sys.argv or ids else {}))
    subprocess.run(["node", str(MOTEUR / "rendu.js"), str(j)], check=True, env=env)
