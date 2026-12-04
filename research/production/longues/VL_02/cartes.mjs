// Pré-calcule les tracés de cartes (Natural Earth via world-atlas, domaine public) pour l'animation 1920 × 1080.
// node cartes.mjs  →  cartes.js (window.CARTES, chargé avant l’animation)
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.resolve(HERE, "../../3_2/outils/package.json"));
const d3 = require("d3-geo");
const topo = require("topojson-client");
const w = require("world-atlas/countries-50m.json");
const pays = topo.feature(w, w.objects.countries).features;
const AFRIQUE = new Set(["012","024","204","072","854","108","120","132","140","148","174","178","180","262","818","226","232","231","266","270","288","324","624","384","404","426","430","434","450","454","466","478","480","504","508","516","562","566","646","678","686","690","694","706","710","728","729","748","834","768","788","800","732","894","716"]);
const RDC = pays.find(f => f.id === "180");
const afr = { type: "FeatureCollection", features: pays.filter(f => AFRIQUE.has(f.id)) };
const out = {};
// 1) Afrique, RDC mise en avant (cadre 860 × 960, centré à droite)
let pr = d3.geoMercator().fitExtent([[0, 0], [860, 960]], afr);
let g = d3.geoPath(pr).digits(1);
out.afrique = { w: 860, h: 960, pays: afr.features.filter(f => f.id !== "180").map(f => g(f)), rdc: g(RDC),
  villes: Object.fromEntries(Object.entries({ kinshasa: [15.31, -4.32], kolwezi: [25.47, -10.71], lubumbashi: [27.48, -11.66] }).map(([k, c]) => [k, pr(c).map(Math.round)])) };
// 2) RDC seule, grande (cadre 900 × 900) avec les villes
pr = d3.geoMercator().fitExtent([[20, 20], [880, 880]], RDC);
g = d3.geoPath(pr).digits(1);
out.rdc = { w: 900, h: 900, rdc: g(RDC), villes: Object.fromEntries(Object.entries({ kinshasa: [15.31, -4.32], kolwezi: [25.47, -10.71], lubumbashi: [27.48, -11.66] }).map(([k, c]) => [k, pr(c).map(Math.round)])) };
// 3) Monde (cadre 1800 × 900) : RDC, Chine, Indonésie
const monde = { type: "FeatureCollection", features: pays.filter(f => f.id !== "010") };
pr = d3.geoNaturalEarth1().fitExtent([[0, 0], [1800, 900]], monde);
g = d3.geoPath(pr).digits(1);
const pt = c => pr(c).map(Math.round);
out.monde = { w: 1800, h: 900, fond: g(monde), rdc: g(RDC), chine: g(pays.find(f => f.id === "156")), indonesie: g(pays.find(f => f.id === "360")),
  points: { rdc: pt([23.6, -2.9]), katanga: pt([26.5, -11]), chine: pt([108, 32]), indonesie: pt([121, -2]) } };
fs.writeFileSync(path.join(HERE, "cartes.js"), "window.CARTES = " + JSON.stringify(out) + ";\n");
console.log(Object.keys(out), (fs.statSync(path.join(HERE, "cartes.js")).size / 1024).toFixed(0) + " Ko", out.rdc.villes, out.monde.points);
