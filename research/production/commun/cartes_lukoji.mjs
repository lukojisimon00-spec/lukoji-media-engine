// Cartes LUKOJI — précalcul des tracés (Natural Earth 1:50m via world-atlas, domaine public), pour TOUTES les vidéos
// (longues et courtes). Le style est fixé par carte_lukoji.js : ne pas le changer d'une vidéo à l'autre
// (règle de l'utilisateur du 04/12/2026, style du pilote M-Pesa, thème « chaine »).
//
// vue({ cadre: [[x0, y0], [x1, y1]], fit: [ids ISO numériques] | [[lon, lat], [lon, lat]], ecran: [W, H],
//       pays: "monde" | "afrique", points: { nom: [lon, lat] } })
//   → { w, h, autres: [d…], pays: { id: d }, points: { nom: [x, y] } } en pixels écran.
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.resolve(HERE, "../3_2/outils/package.json"));
const d3 = require("d3-geo");
const topo = require("topojson-client");
const w = require("world-atlas/countries-50m.json");
export const PAYS = topo.feature(w, w.objects.countries).features.filter(f => f.id && f.id !== "010");
export const AFRIQUE = new Set(("012 024 072 108 120 132 140 148 174 178 180 204 226 231 232 262 266 270 288 324 384 404 426 430 434 450 454 466 478 480 504 508 516 562 566 624 646 678 686 690 694 706 710 716 728 729 732 748 768 788 800 818 834 854 894").split(" "));
export const ID = { rdc: "180", chine: "156", indonesie: "360", kenya: "404", zambie: "894", angola: "024", afrique_du_sud: "710" };

export function vue({ cadre, fit, ecran = [1920, 1080], pays = "monde", points = {}, projection = "mercator" }) {
  const cible = Array.isArray(fit[0])
    ? { type: "Feature", geometry: { type: "MultiPoint", coordinates: fit } }
    : { type: "FeatureCollection", features: PAYS.filter(f => fit.includes(f.id)) };
  const pr = (projection === "monde" ? d3.geoNaturalEarth1() : d3.geoMercator()).fitExtent(cadre, cible);
  const g = d3.geoPath(pr).digits(1);
  const liste = pays === "afrique" ? PAYS.filter(f => AFRIQUE.has(f.id)) : PAYS;
  const [W, H] = ecran, m = 400;
  const out = { w: W, h: H, autres: [], pays: {}, points: {} };
  for (const f of liste) {
    const [[x0, y0], [x1, y1]] = g.bounds(f);
    if (x1 < -m || y1 < -m || x0 > W + m || y0 > H + m) continue;      // hors champ
    const d = g(f);
    if (!d) continue;
    out.autres.push(d);
    out.pays[f.id] = d;
  }
  for (const [k, c] of Object.entries(points)) out.points[k] = pr(c).map(Math.round);
  return out;
}
