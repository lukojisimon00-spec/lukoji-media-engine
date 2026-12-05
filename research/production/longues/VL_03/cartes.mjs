// Précalcule les cartes de la vidéo longue n° 3 (Warren Buffett) avec le module commun (style LUKOJI fixe) → cartes.js.
// node cartes.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { vue, ID } from "../../commun/cartes_lukoji.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const USA = [[-124, 25], [-67, 49]];
const V = { OMAHA: [-95.94, 41.26], NY: [-74.0, 40.71], KIN: [15.31, -4.32], LU: [27.48, -11.66] };
const out = {
  usa_omaha: vue({ cadre: [[760, 180], [1840, 960]], fit: USA, points: { omaha: V.OMAHA, newyork: V.NY, californie: [-119.4, 36.8] } }),
  usa_newyork: vue({ cadre: [[700, 160], [1840, 980]], fit: USA, points: { omaha: V.OMAHA, newyork: V.NY } }),
  rdc_villes: vue({ cadre: [[1060, 110], [1840, 920]], fit: [ID.rdc], pays: "afrique", points: { kinshasa: V.KIN, lubumbashi: V.LU } }),
};
fs.writeFileSync(path.join(HERE, "cartes.js"), "window.CARTES = " + JSON.stringify(out) + ";\n");
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [Object.keys(v.pays).length, JSON.stringify(v.points)]])), (fs.statSync(path.join(HERE, "cartes.js")).size / 1024).toFixed(0) + " Ko");
