"""Télécharge la sélection (analyse/selection_visuels.tsv) depuis upload.wikimedia.org.

Les URL Commons sont déterministes : /<md5[0]>/<md5[0:2]>/<Nom_du_fichier>.
Licence, auteur et dimensions proviennent des réponses de l'API relevées pendant la recherche
(analyse/candidats_commons.txt) ; scripts/enrichir_manifeste.py complète ensuite via l'API.
"""
import hashlib, json, os, re, subprocess, sys, time, urllib.parse
base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = "FocusMondeDocumentaryResearch/1.0 (non-commercial documentary research script)"
man_path = os.path.join(base, "ressources", "manifeste_visuels.json")
man = json.load(open(man_path)) if os.path.exists(man_path) else {}

# métadonnées relevées pendant la recherche
meta = {}
for l in open(os.path.join(base, "analyse", "candidats_commons.txt"), encoding="utf-8"):
    m = re.match(r"^(\d+)x(\d+) \| (.*?) \| (File:.*?) \| (.*?) \| (.*)$", l.rstrip("\n"))
    if m:
        meta[m.group(4)] = dict(w=int(m.group(1)), h=int(m.group(2)), licence=m.group(3), auteur=m.group(5), description=m.group(6))

def urls(titre, w):
    nom = titre[5:].replace(" ", "_")
    h = hashlib.md5(nom.encode()).hexdigest()
    q = urllib.parse.quote(nom)
    orig = f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}"
    out = []
    ext = nom.rsplit(".", 1)[-1].lower()
    for tw in (3840,):
        if w > tw:
            suffixe = ".jpg" if ext in ("tif", "tiff") else (".png" if ext == "png" else "")
            pre = "lossy-page1-" if ext in ("tif", "tiff") else ""
            out.append(f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{pre}{tw}px-{q}{suffixe}")
    if w > 1920 or w == 0:
        suffixe = ".jpg" if ext in ("tif", "tiff") else (".png" if ext == "png" else "")
        pre = "lossy-page1-" if ext in ("tif", "tiff") else ""
        out.append(f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{pre}1920px-{q}{suffixe}")
    out.append(orig)
    # priorité aux vignettes 1920 px (taille standard en cache) ; 3840 px et original ensuite
    out.sort(key=lambda u: 0 if "/1920px-" in u else (1 if "/3840px-" in u else 2))
    return orig, out

for ligne in open(os.path.join(base, "analyse", "selection_visuels.tsv"), encoding="utf-8"):
    if not ligne.strip(): continue
    ident, titre, usage = ligne.rstrip("\n").split("\t")
    dest = os.path.join(base, "ressources", "images", ident + ".jpg")
    if ident in man and os.path.exists(dest): continue
    md = meta.get(titre, {})
    orig, essais = urls(titre, md.get("w", 0))
    tmp = dest + ".tmp"
    ok_url = None
    for url in essais:
        for tentative in range(7):
            r = subprocess.run(["curl", "-s", "-o", tmp, "-w", "%{http_code}", "-A", UA, url], capture_output=True, text=True)
            code = r.stdout.strip()
            if code == "200": ok_url = url; break
            if code == "429" and tentative < 6: time.sleep(90); continue
            break
        if ok_url: break
    if not ok_url:
        print("ÉCHEC", ident, titre, flush=True); continue
    subprocess.run(["convert", tmp + "[0]", "-auto-orient", "-colorspace", "sRGB", "-quality", "92", dest], check=True)
    os.remove(tmp)
    w, h = map(int, subprocess.check_output(["identify", "-format", "%w %h", dest]).split())
    man[ident] = dict(id=ident, titre=titre, fichier=f"ressources/images/{ident}.jpg", usage=usage,
        url_page="https://commons.wikimedia.org/wiki/" + urllib.parse.quote(titre.replace(" ", "_")),
        url_original=orig, url_telechargee=ok_url, w_original=md.get("w"), h_original=md.get("h"),
        w_fichier=w, h_fichier=h, licence=md.get("licence"), auteur=md.get("auteur"),
        description=md.get("description"), source="Wikimedia Commons", date_telechargement=time.strftime("%Y-%m-%d"))
    json.dump(man, open(man_path, "w"), ensure_ascii=False, indent=1)
    print("OK", ident, w, h, md.get("licence"), flush=True)
    time.sleep(8)
