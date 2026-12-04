// Précalcule les cartes de la vidéo longue n° 2 avec le module commun (style LUKOJI fixe) → cartes.js (window.CARTES).
// node cartes.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { vue, ID } from "../../commun/cartes_lukoji.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const MONDE = [[-170, -57], [180, 78]];
const V = {
  KZ: [25.47, -10.71], LU: [27.48, -11.66], KIN: [15.31, -4.32], CHN: [108, 32], IDN: [117, -1], KAT: [26.5, -11],
};
const out = {
  rdc_katanga: vue({ cadre: [[980, 100], [1800, 990]], fit: [ID.rdc], pays: "afrique", points: { kolwezi: V.KZ, lubumbashi: V.LU } }),
  monde_chine: vue({ cadre: [[40, 150], [1880, 1010]], fit: MONDE, projection: "monde", points: { katanga: V.KAT, chine: V.CHN } }),
  monde_indonesie: vue({ cadre: [[860, 250], [1860, 800]], fit: MONDE, projection: "monde", points: { indonesie: V.IDN, rdc: V.KAT } }),
  rdc_bloquee: vue({ cadre: [[1080, 130], [1800, 860]], fit: [ID.rdc], pays: "afrique", points: {} }),
  monde_acheteurs: vue({ cadre: [[820, 470], [1820, 990]], fit: MONDE, projection: "monde", points: { indonesie: V.IDN } }),
  rdc_villes: vue({ cadre: [[1060, 110], [1840, 920]], fit: [ID.rdc], pays: "afrique", points: { kinshasa: V.KIN, lubumbashi: V.LU } }),
};
fs.writeFileSync(path.join(HERE, "cartes.js"), "window.CARTES = " + JSON.stringify(out) + ";\n");
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [Object.keys(v.pays).length, JSON.stringify(v.points)]])), (fs.statSync(path.join(HERE, "cartes.js")).size / 1024).toFixed(0) + " Ko");
