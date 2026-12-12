"""Fabrique moteur/donnees/monde.js à partir de Natural Earth (domaine public).

Usage : python3 donnees_cartes.py PAYS.geojson LACS.geojson [PROVINCES.geojson "Nord-Kivu,Sud-Kivu"]
  PAYS      : ne_10m_admin_0_countries.geojson   (ou 50m)
  LACS      : ne_10m_lakes.geojson
  PROVINCES : ne_10m_admin_1_states_provinces.geojson (facultatif) + noms à garder, séparés par des virgules
Téléchargement (domaine public) : https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
Les contours sont simplifiés (Douglas-Peucker) pour que le fichier reste léger.
Écrit : const GEO = {pays:[{id, nom, geo}], lacs:[{geo}], provinces:[{nom, geo}]}
"""
import json, math, sys
from pathlib import Path

K = Path(__file__).resolve().parent.parent
TOL = 0.015            # degrés : ~1,6 km, invisible même en gros plan sur un pays moyen


def dp(pts, tol):
    if len(pts) < 5: return pts
    garde = [False] * len(pts); garde[0] = garde[-1] = True
    pile = [(0, len(pts) - 1)]
    while pile:
        a, b = pile.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1; n = math.hypot(dx, dy) or 1e-12
        dmax, imax = 0, None
        for i in range(a + 1, b):
            d = abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / n
            if d > dmax: dmax, imax = d, i
        if imax is not None and dmax > tol:
            garde[imax] = True; pile += [(a, imax), (imax, b)]
    return [p for p, g in zip(pts, garde) if g]


def aire(r):
    return abs(sum(r[i][0] * r[i - 1][1] - r[i - 1][0] * r[i][1] for i in range(len(r)))) / 2


def simplifie(geo, tol=TOL, mini=0.002):
    polys = [geo["coordinates"]] if geo["type"] == "Polygon" else geo["coordinates"]
    out = []
    for poly in polys:
        anneaux = []
        for j, r in enumerate(poly):
            if aire(r) < mini: continue                      # îlots minuscules
            # anneau fermé : on le coupe au point le plus éloigné du départ, sinon DP n'a pas de corde
            m = max(range(len(r)), key=lambda i: math.hypot(r[i][0] - r[0][0], r[i][1] - r[0][1]))
            s = [[round(x, 3), round(y, 3)] for x, y in dp(r[:m + 1], tol)[:-1] + dp(r[m:], tol)]
            if len(s) >= 4: anneaux.append(s)
        if anneaux: out.append(anneaux)
    return {"type": "MultiPolygon", "coordinates": out} if out else None


def main():
    pays = json.load(open(sys.argv[1]))["features"]
    lacs = json.load(open(sys.argv[2]))["features"]
    G = {"pays": [], "lacs": [], "provinces": []}
    for f in pays:
        p = f["properties"]
        g = simplifie(f["geometry"])
        if g: G["pays"].append({"id": p["ADM0_A3"], "nom": p.get("NAME_FR") or p["NAME"], "geo": g})
    for f in lacs:
        if (f["properties"].get("scalerank") or 9) > 3: continue          # grands lacs seulement
        g = simplifie(f["geometry"], mini=0.01)
        if g: G["lacs"].append({"geo": g})
    if len(sys.argv) > 4:
        noms = set(sys.argv[4].split(","))
        for f in json.load(open(sys.argv[3]))["features"]:
            if f["properties"]["name"] in noms:
                G["provinces"].append({"nom": f["properties"]["name"], "geo": simplifie(f["geometry"], .005, 0)})
    dest = K / "moteur" / "donnees" / "monde.js"
    dest.write_text("const GEO = " + json.dumps(G, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(dest, f"{dest.stat().st_size / 1e6:.1f} Mo", len(G["pays"]), "pays", len(G["lacs"]), "lacs", len(G["provinces"]), "provinces")


if __name__ == "__main__":
    main()
