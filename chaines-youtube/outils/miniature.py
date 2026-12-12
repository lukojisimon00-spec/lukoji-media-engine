"""Miniature YouTube avec une VRAIE photo libre (jamais d'image générée d'une personne réelle).
Usage : python3 miniature.py PROJET PHOTO_ID FOND_ID "LIGNE 1|LIGNE 2 (couleur)|LIGNE 3" [--drapeau=rwanda] [--x=-130 --y=-160 --w=800]
  PHOTO_ID / FOND_ID : ids de assets/photos (la photo de la personne à gauche, une photo de lieu floutée à droite)
  --x --y --w : position et largeur de la photo de la personne (px) pour cadrer le visage à gauche
Sortie : exports/miniature_<PHOTO>_<FOND>.jpg (1280×720) — à regarder en grand ET réduite (320×180)."""
import subprocess, sys, urllib.parse
from kit import projet, MOTEUR

P, PLAN, CH = projet()
pos = [a for a in sys.argv[2:] if not a.startswith("--")]
opts = dict(a[2:].split("=", 1) for a in sys.argv[2:] if a.startswith("--") and "=" in a)
photo, fond, texte = pos[0], pos[1], pos[2]
q = dict(theme=PLAN.CHAINE, photo=str(P / "assets/photos" / f"{photo}.jpg"), fond=str(P / "assets/photos" / f"{fond}.jpg"), texte=texte,
         x=opts.get("x", "-130"), y=opts.get("y", "-160"), w=opts.get("w", "800"))
if opts.get("drapeau"): q["drapeau"] = str(P / "assets/drapeaux" / f"{opts['drapeau']}_rond.png")
url = f"file://{MOTEUR / 'miniature.html'}?" + urllib.parse.urlencode(q)
png = P / "exports" / f"miniature_{photo}_{fond}.png"
js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch({{args:['--allow-file-access-from-files']}});
const p=await b.newPage({{viewport:{{width:1280,height:720}}}});await p.goto({url!r});await p.evaluate(()=>document.fonts.ready);
await p.waitForTimeout(600);await p.screenshot({{path:{str(png)!r}}});await b.close();}})();"""
subprocess.run(["node", "-e", js], check=True)
jpg = png.with_suffix(".jpg")
subprocess.run(["convert", str(png), "-quality", "92", str(jpg)], check=True); png.unlink()
subprocess.run(["convert", str(jpg), "-resize", "320x180", str(P / "renders" / f"miniature_petite_{photo}_{fond}.jpg")], check=True)
print(jpg)
