"""Recherche et téléchargement sur Wikimedia Commons (licences libres uniquement).
usage : commons.py search "requête" [n]  |  commons.py get "File:..." dest.jpg [largeur]
"""
import json, re, sys, time, urllib.parse, urllib.request
UA = "FocusMondeDocumentaryResearch/1.0 (non-commercial documentary research script)"
API = "https://commons.wikimedia.org/w/api.php"
LIBRES = ("cc0", "public domain", "pd", "cc by", "cc-by", "cc by-sa", "cc-by-sa", "no restrictions", "attribution")

def api(**p):
    p.update(format="json", formatversion="2")
    url = API + "?" + urllib.parse.urlencode(p)
    for essai in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            return json.load(urllib.request.urlopen(req, timeout=60))
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(5 * (essai + 1)); continue
            raise
    raise RuntimeError("429 persistant")

def clean(h): return re.sub(r"<[^>]+>", "", h or "").strip()

def infos(titles, width=2400):
    r = api(action="query", titles="|".join(titles), prop="imageinfo",
            iiprop="url|size|extmetadata|mime|sha1", iiurlwidth=width)
    out = []
    for pg in r["query"]["pages"]:
        if "imageinfo" not in pg: continue
        ii = pg["imageinfo"][0]; m = ii.get("extmetadata", {})
        g = lambda k: clean(m.get(k, {}).get("value", ""))
        out.append(dict(titre=pg["title"], w=ii["width"], h=ii["height"], mime=ii["mime"],
            url_page=ii["descriptionurl"], url_original=ii["url"], url_vignette=ii.get("thumburl"),
            licence=g("LicenseShortName"), licence_url=g("LicenseUrl"), auteur=g("Artist"),
            credit=g("Credit"), description=g("ImageDescription")[:300], date=g("DateTimeOriginal"),
            attribution_requise=g("AttributionRequired"), sha1=ii.get("sha1")))
    return out

def search(q, n=12, minw=1500):
    r = api(action="query", list="search", srsearch=q + " filetype:bitmap", srnamespace=6, srlimit=n)
    titles = [s["title"] for s in r["query"]["search"]]
    if not titles: return []
    res = [i for i in infos(titles) if i["w"] >= minw and any(l in i["licence"].lower() for l in LIBRES)]
    return res

if __name__ == "__main__":
    if sys.argv[1] == "search":
        for i in search(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 12):
            print(f"{i['w']}x{i['h']} | {i['licence']} | {i['titre']} | {i['auteur'][:40]} | {i['description'][:110]}")
    elif sys.argv[1] == "get":
        i = infos([sys.argv[2]], int(sys.argv[4]) if len(sys.argv) > 4 else 2400)[0]
        url = i["url_vignette"] if i["w"] > (int(sys.argv[4]) if len(sys.argv) > 4 else 2400) else i["url_original"]
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        for essai in range(6):
            try: data = urllib.request.urlopen(req, timeout=120).read(); break
            except urllib.error.HTTPError as e:
                if e.code == 429: time.sleep(8 * (essai + 1)); continue
                raise
        open(sys.argv[3], "wb").write(data)
        i["url_telechargee"] = url
        print(json.dumps(i, ensure_ascii=False))
