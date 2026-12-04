// Miniatures YouTube (1280×720) de la vidéo longue n° 2 « Le Congo ferme le robinet du cobalt ».
// Même charte que les miniatures du pilote M-Pesa (thème « chaine ») : logo LUKOJI en haut à gauche, carte du pays en
// dégradé #FFD23F → #FF5A00 cernée de noir, drapeau du pays, bandeau dégradé ; lieu marqué par le symbole LUKOJI planté.
// Variantes : A (graphique clair), B (graphique sombre), C (photo de minerai fournie par l'utilisateur, source à préciser).
// Aucune image générée par IA. Sortie : miniature/miniature_{A,B,C}.png + planche.png
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const OUTILS = path.join(ROOT, "research/production/3_2/outils");
const require = createRequire(path.join(OUTILS, "package.json"));
const { geoMercator, geoPath } = require("d3-geo");
const { feature } = require("topojson-client");
const OUT = path.join(HERE, "miniature");
fs.mkdirSync(OUT, { recursive: true });
const W = 1280, H = 720;

const topo = require("world-atlas/countries-50m.json");
const pays = feature(topo, topo.objects.countries).features;
const RDC = pays.find(f => f.id === "180");
// symbole officiel LUKOJI (brand/originals/symbole_officiel.svg), géométrie intacte
const SYMBOLE = fs.readFileSync(path.join(ROOT, "brand/originals/symbole_officiel.svg"), "utf8").match(/ d="([^"]+)"/)[1];

function carte(extent, fondPays, trait) {
  const proj = geoMercator().fitExtent(extent, RDC);
  const gp = geoPath(proj);
  let s = pays.filter(f => f !== RDC).map(f => `<path d="${gp(f)}" fill="${fondPays}" stroke="${trait}" stroke-width="1.5"/>`).join("");
  s += `<path d="${gp(RDC)}" fill="url(#deg)" stroke="#0B0B0B" stroke-width="5" stroke-linejoin="round"/>`;
  return { s, kolwezi: proj([25.47, -10.71]) };
}
const font = (fam, file, w) => `@font-face{font-family:'${fam}';src:url('file://${path.join(ROOT, "brand/fonts", file)}');font-weight:${w}}`;
const css = `${font("Archivo Black", "ArchivoBlack-Regular.ttf", 400)}${font("Plex", "IBMPlexMono-SemiBold.ttf", 600)}
*{margin:0;padding:0;box-sizing:border-box} body{width:${W}px;height:${H}px;overflow:hidden;position:relative}
.k{position:absolute} .ab{font-family:'Archivo Black';line-height:.95} .px{font-family:'Plex';font-weight:600;letter-spacing:3px}`;
const drapeau = (x, y, h) => `<img class="k" src="file://${path.join(OUTILS, "node_modules/flag-icons/flags/4x3/cd.svg")}" style="left:${x}px;top:${y}px;height:${h}px;border-radius:8px;outline:5px solid #fff;box-shadow:0 10px 30px rgba(0,0,0,.35);transform:rotate(-6deg)">`;
// robinet fermé (même dessin que dans la vidéo), sur pastille blanche cernée de noir
const robinet = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})">
  <circle cx="0" cy="0" r="118" fill="#FFFFFF" stroke="#0B0B0B" stroke-width="8"/>
  <g transform="translate(-100,-100)" fill="none" stroke="#0B0B0B" stroke-linecap="round" stroke-linejoin="round">
  <path d="M10 70 H120 Q160 70 160 110 V130" stroke-width="22"/><rect x="140" y="128" width="40" height="14" rx="4" fill="#0B0B0B" stroke="none"/>
  <rect x="76" y="40" width="8" height="30" fill="#0B0B0B" stroke="none"/><rect x="40" y="30" width="80" height="14" rx="7" fill="#FF8A00" stroke="none"/></g>
  <path d="M-80,80 L80,-80" stroke="#FF5A00" stroke-width="14" stroke-linecap="round"/></g>`;
// symbole LUKOJI planté sur le lieu (base de la hampe en x, y)
const epingle = (x, y, h, halo) => {
  const w = h * 320 / 670;
  return `<ellipse cx="${x}" cy="${y}" rx="${w * 0.55}" ry="${w * 0.16}" fill="#0B0B0B" opacity=".25"/>
  <svg x="${x - w * 47 / 320}" y="${y - h * 650 / 670}" width="${w}" height="${h}" viewBox="0 0 320 670" overflow="visible" style="filter:drop-shadow(0 0 2px ${halo}) drop-shadow(0 0 6px ${halo})">
  <path d="${SYMBOLE}" fill="none" stroke="#0B0B0B" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};
const logo = blanc => `<img class="k" src="file://${path.join(ROOT, "brand/originals", blanc ? "horizontal_blanc_transparent_2800x800.png" : "horizontal_noir_transparent_2800x800.png")}" style="left:26px;top:18px;width:190px;opacity:.95">`;
const defs = `<defs><linearGradient id="deg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF5A00"/></linearGradient></defs>`;

const graphique = sombre => {
  const { s, kolwezi } = carte([[700, 40], [1250, 680]], sombre ? "#262626" : "#E4E4DF", sombre ? "#3A3A3A" : "#C9C9C3");
  const encre = sombre ? "#FFFFFF" : "#0B0B0B";
  return `<div class="k" style="inset:0;background:radial-gradient(circle,${sombre ? "#1E1E1E" : "#D9D9D4"} 2px,transparent 2.4px) 0 0/30px 30px,${sombre ? "#0B0B0B" : "#F6F6F3"}"></div>
  ${sombre ? `<div class="k" style="left:660px;top:0;width:660px;height:720px;background:radial-gradient(closest-side,rgba(255,138,0,.35),rgba(255,138,0,0))"></div>` : ""}
  <svg class="k" width="${W}" height="${H}">${defs}${s}${epingle(kolwezi[0], kolwezi[1], 220, "#FFFFFF")}${robinet(985, 300, 0.95)}</svg>
  ${drapeau(735, 92, 86)}
  <div class="k ab" style="left:46px;top:150px;font-size:150px;color:${encre};letter-spacing:-2px">COBALT</div>
  <div class="k ab" style="left:46px;top:335px;font-size:62px;line-height:1.08;color:#0B0B0B;background:linear-gradient(135deg,#FFD23F,#FF5A00);padding:14px 22px 10px;${sombre ? "" : "border:5px solid #0B0B0B;box-shadow:10px 10px 0 #0B0B0B"}">LE CONGO FERME<br>LE ROBINET</div>
  <div class="k px" style="left:50px;top:560px;font-size:30px;color:${sombre ? "#F6F6F3" : "#0B0B0B"}">RDC · ≈ 3/4 DU COBALT MONDIAL</div>` + logo(sombre);
};

const V = {
  A: () => graphique(false),
  B: () => graphique(true),
  // C — photo de minerai fournie par l'utilisateur (source et licence à préciser avant publication)
  C: () => `<img class="k" src="file://${path.join(HERE, "medias/photo_1_minerai_main.jpg")}" style="left:0;top:0;width:${W}px;height:${H}px;object-fit:cover;object-position:60% 50%">
  <div class="k" style="inset:0;background:linear-gradient(90deg,rgba(11,11,11,.93) 0%,rgba(11,11,11,.78) 45%,rgba(11,11,11,.05) 78%)"></div>
  ${drapeau(1090, 560, 90)}
  <div class="k ab" style="left:46px;top:150px;font-size:112px;color:#FFFFFF">LE CONGO</div>
  <div class="k ab" style="left:46px;top:270px;font-size:112px;color:#0B0B0B;background:linear-gradient(135deg,#FFD23F,#FF5A00);padding:8px 20px 2px">BLOQUE</div>
  <div class="k ab" style="left:46px;top:405px;font-size:112px;color:#FFFFFF">SON COBALT</div>
  <div class="k px" style="left:50px;top:560px;font-size:30px;color:#F6F6F3">JUSQU'À NOUVEL ORDRE</div>` + logo(true),
};

const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "mini-"));
const fp = path.join(TMP, "p.html");
for (const [k, f] of Object.entries(V)) {
  fs.writeFileSync(fp, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${f()}</body></html>`);
  await page.goto("file://" + fp, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `miniature_${k}.png`) });
  console.log("miniature", k);
}
// planche : les trois variantes, et à la taille du fil YouTube (≈ 210 px de large sur mobile)
await page.setViewportSize({ width: 1300, height: 1000 });
fs.writeFileSync(fp, `<!doctype html><html><body style="margin:0;background:#202020;display:grid;grid-template-columns:repeat(3,420px);gap:10px;padding:10px">
${["A", "B", "C"].map(k => `<img src="file://${path.join(OUT, `miniature_${k}.png`)}" style="width:420px">`).join("")}
${["A", "B", "C"].map(k => `<img src="file://${path.join(OUT, `miniature_${k}.png`)}" style="width:210px">`).join("")}</body></html>`);
await page.goto("file://" + fp, { waitUntil: "load" });
await page.screenshot({ path: path.join(OUT, "planche.png"), fullPage: true });
await browser.close();
fs.rmSync(TMP, { recursive: true, force: true });
