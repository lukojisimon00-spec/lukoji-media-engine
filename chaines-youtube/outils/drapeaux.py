"""Drapeaux ronds (Wikimedia Commons, licence vérifiée) → assets/drapeaux/<code>_rond.png
Usage : python3 drapeaux.py PROJET rwanda "Flag of Rwanda.svg" [rdc "Flag of the Democratic Republic of the Congo.svg" ...]
Option : code:0.3 pour décaler le cadrage horizontal (0 = gauche, 0.5 = centre ; ex. drapeau avec écusson à gauche)."""
import io, json, subprocess, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFilter
from kit import dossier
from licences import ok, propre

P, args = dossier(); D = P / "assets/drapeaux"
UA = {"User-Agent": "doc-research-bot/1.0"}
R, BORD, TOILE, K = 112, 4, 144, 4
for code, titre in zip(args[::2], args[1::2]):
    code, ax = (code.split(":") + ["0.5"])[:2]; ax = float(ax)
    u = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata"
         "&titles=" + urllib.parse.quote("File:" + titre))
    ii = list(json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40))["query"]["pages"].values())[0]["imageinfo"][0]
    lic = propre(ii.get("extmetadata", {}).get("LicenseShortName", {}).get("value"))
    if not ok(lic): print("REFUS", code, lic); continue
    # original (upload.wikimedia.org) converti en PNG 1200 px de large (les SVG passent par ImageMagick)
    u0 = ii["url"].split("?")[0]; brut = D / (code + "_src" + u0[u0.rfind("."):]); png = D / f"{code}_src.png"
    subprocess.run(["curl", "-sS", "-L", "-A", UA["User-Agent"], "-o", str(brut), u0], check=True)
    if brut.suffix.lower() == ".svg":      # pas de convertisseur SVG installé : Chromium (Playwright) dessine le SVG
        js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:1200}});"
              f"await p.goto('file://{brut}');const e=await p.$('svg');await p.evaluate(s=>{{const w=+s.getAttribute('width')||s.viewBox.baseVal.width,"
              "h=+s.getAttribute('height')||s.viewBox.baseVal.height;if(!s.getAttribute('viewBox'))s.setAttribute('viewBox',`0 0 ${w} ${h}`);"
              "s.setAttribute('width',1200);s.setAttribute('height',Math.round(1200*h/w))},e);"
              f"await e.screenshot({{path:'{png}'}});await b.close();}})();")
        subprocess.run(["node", "-e", js], check=True)
    else:
        subprocess.run(["convert", str(brut) + "[0]", "-resize", "1200x", str(png)], check=True)
    src = Image.open(png).convert("RGB"); brut.unlink(); png.unlink()
    w, h = src.size; x0 = int((w - h) * ax)
    carre = src.crop((x0, 0, x0 + h, h)).resize(((R - 2 * BORD) * K,) * 2, Image.LANCZOS)
    T = TOILE * K; c = (T - R * K) // 2
    out = Image.new("RGBA", (T, T), (0, 0, 0, 0))
    ombre = Image.new("L", (T, T), 0)
    ImageDraw.Draw(ombre).ellipse((c, c + 3 * K, c + R * K, c + R * K + 3 * K), fill=150)
    out.paste((0, 0, 0, 255), (0, 0), ombre.filter(ImageFilter.GaussianBlur(5 * K)))
    ImageDraw.Draw(out).ellipse((c, c, c + R * K, c + R * K), fill=(255, 255, 255, 255))
    m = Image.new("L", carre.size, 0); ImageDraw.Draw(m).ellipse((0, 0, *carre.size), fill=255)
    out.paste(carre, (c + BORD * K, c + BORD * K), m)
    out.resize((TOILE, TOILE), Image.LANCZOS).save(D / f"{code}_rond.png")
    print("OK", code, lic)
