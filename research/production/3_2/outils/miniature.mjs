// Miniatures YouTube (1280×720) du pilote M-Pesa — charte LUKOJI (thème « chaine »), sans image générée par IA.
// Variantes : A (graphique clair), B (graphique sombre), C (photo du kiosque fournie par l'utilisateur, licence à confirmer).
// Sortie : research/production/3_5/miniature/miniature_{A,B,C}.png + planche.png
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const OUT = path.join(ROOT, "research/production/3_5/miniature");
fs.mkdirSync(OUT, { recursive: true });
const W = 1280, H = 720;

const topo = require("world-atlas/countries-50m.json");
const pays = feature(topo, topo.objects.countries).features;
const KENYA = pays.find(f => f.id === "404");
const voisins = pays.filter(f => ["834", "800", "728", "231", "706"].includes(f.id));

function carte(extent, fondPays, trait) {
  const proj = geoMercator().fitExtent(extent, KENYA);
  const gp = geoPath(proj);
  let s = voisins.map(f => `<path d="${gp(f)}" fill="${fondPays}" stroke="${trait}" stroke-width="1.5"/>`).join("");
  s += `<path d="${gp(KENYA)}" fill="url(#deg)" stroke="#0B0B0B" stroke-width="5" stroke-linejoin="round"/>`;
  const nb = proj([36.8219, -1.2921]);
  return { s, proj, nb };
}
const font = (fam, file, w) => `@font-face{font-family:'${fam}';src:url('file://${path.join(ROOT, "brand/fonts", file)}');font-weight:${w}}`;
const css = `${font("Archivo Black", "ArchivoBlack-Regular.ttf", 400)}${font("Plex", "IBMPlexMono-SemiBold.ttf", 600)}
*{margin:0;padding:0;box-sizing:border-box} body{width:${W}px;height:${H}px;overflow:hidden;position:relative}
.k{position:absolute} .ab{font-family:'Archivo Black';line-height:.95} .px{font-family:'Plex';font-weight:600;letter-spacing:3px}`;
const drapeau = (x, y, h) => `<img class="k" src="file://${path.join(HERE, "node_modules/flag-icons/flags/4x3/ke.svg")}" style="left:${x}px;top:${y}px;height:${h}px;border-radius:8px;outline:5px solid #fff;box-shadow:0 10px 30px rgba(0,0,0,.35);transform:rotate(-6deg)">`;
const telephone = (x, y, s, c) => `<g transform="translate(${x},${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
  <rect x="-55" y="-105" width="110" height="210" rx="16" fill="#FFFFFF"/><rect x="-42" y="-80" width="84" height="130" rx="4"/><path d="M-30,-93 h60 M-12,78 h24"/></g>`;
const bulle = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-90,-55 h180 q14,0 14,14 v72 q0,14 -14,14 h-120 l-30,28 v-28 h-30 q-14,0 -14,-14 v-72 q0,-14 14,-14 z" fill="#FF5A00" stroke="#0B0B0B" stroke-width="6" stroke-linejoin="round"/>
  <text x="0" y="16" text-anchor="middle" font-family="Archivo Black" font-size="54" fill="#0B0B0B">SMS</text></g>`;
const logo = blanc => `<img class="k" src="file://${path.join(ROOT, "brand/originals", blanc ? "horizontal_blanc_transparent_2800x800.png" : "horizontal_noir_transparent_2800x800.png")}" style="left:26px;top:18px;width:190px;opacity:.95">`;
const defs = `<defs><linearGradient id="deg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF5A00"/></linearGradient></defs>`;

const V = {};
// A — clair : M-PESA en grand, accroche sur bandeau dégradé, carte du Kenya + téléphone + SMS
V.A = () => {
  const { s, nb } = carte([[730, 50], [1260, 690]], "#E4E4DF", "#C9C9C3");
  return `<div class="k" style="inset:0;background:radial-gradient(circle,#D9D9D4 2px,transparent 2.4px) 0 0/30px 30px,#F6F6F3"></div>
  <svg class="k" width="${W}" height="${H}">${defs}${s}${telephone(nb[0] + 40, nb[1] - 10, 1.05, "#0B0B0B")}${bulle(nb[0] + 150, nb[1] - 190, 0.95)}</svg>
  ${drapeau(1070, 540, 92)}
  <div class="k ab" style="left:46px;top:150px;font-size:158px;color:#0B0B0B;letter-spacing:-2px">M-PESA</div>
  <div class="k ab" style="left:46px;top:345px;font-size:66px;line-height:1.08;color:#0B0B0B;background:linear-gradient(135deg,#FFD23F,#FF5A00);padding:14px 22px 10px;border:5px solid #0B0B0B;box-shadow:10px 10px 0 #0B0B0B">DÉTOURNÉ PAR<br>SES CLIENTS</div>
  <div class="k px" style="left:50px;top:560px;font-size:30px;color:#0B0B0B">KENYA · L'ARGENT MOBILE</div>` + logo(false);
};
// B — sombre : même composition, contraste fort
V.B = () => {
  const { s, nb } = carte([[730, 50], [1260, 690]], "#262626", "#3A3A3A");
  return `<div class="k" style="inset:0;background:radial-gradient(circle,#1E1E1E 2px,transparent 2.4px) 0 0/30px 30px,#0B0B0B"></div>
  <div class="k" style="left:680px;top:0;width:640px;height:720px;background:radial-gradient(closest-side,rgba(255,138,0,.35),rgba(255,138,0,0))"></div>
  <svg class="k" width="${W}" height="${H}">${defs}${s}${telephone(nb[0] + 40, nb[1] - 10, 1.05, "#0B0B0B")}${bulle(nb[0] + 150, nb[1] - 190, 0.95)}</svg>
  ${drapeau(1070, 540, 92)}
  <div class="k ab" style="left:46px;top:150px;font-size:158px;color:#FFFFFF;letter-spacing:-2px">M-PESA</div>
  <div class="k ab" style="left:46px;top:345px;font-size:66px;line-height:1.08;color:#0B0B0B;background:linear-gradient(135deg,#FFD23F,#FF5A00);padding:14px 22px 10px">DÉTOURNÉ PAR<br>SES CLIENTS</div>
  <div class="k px" style="left:50px;top:560px;font-size:30px;color:#F6F6F3">KENYA · L'ARGENT MOBILE</div>` + logo(true);
};
// C — photo du kiosque M-PESA (fournie par l'utilisateur ; licence à confirmer avant publication)
V.C = () => `<img class="k" src="file://${path.join(ROOT, "research/production/3_3/medias/photo_kiosque_pay_here.jpg")}" style="left:0;top:0;width:${W}px;height:${H}px;object-fit:cover;object-position:20% 30%;transform:scale(1.0)">
  <div class="k" style="inset:0;background:linear-gradient(90deg,rgba(11,11,11,.92) 0%,rgba(11,11,11,.75) 45%,rgba(11,11,11,.05) 75%)"></div>
  ${drapeau(1090, 560, 90)}
  <div class="k ab" style="left:46px;top:160px;font-size:120px;color:#FFFFFF">ILS ONT</div>
  <div class="k ab" style="left:46px;top:285px;font-size:120px;color:#0B0B0B;background:linear-gradient(135deg,#FFD23F,#FF5A00);padding:8px 20px 2px">DÉTOURNÉ</div>
  <div class="k ab" style="left:46px;top:430px;font-size:120px;color:#FFFFFF">M-PESA</div>` + logo(true);

const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "mini-"));
for (const [k, f] of Object.entries(V)) {
  const fp = path.join(TMP, "p.html");
  fs.writeFileSync(fp, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${f()}</body></html>`);
  await page.goto("file://" + fp, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `miniature_${k}.png` ) });
  console.log("miniature", k);
}
// planche : les trois variantes, et la taille réelle dans le fil YouTube (~ 360 px de large)
await page.setViewportSize({ width: 1300, height: 1000 });
const fp = path.join(TMP, "p.html");
fs.writeFileSync(fp, `<!doctype html><html><body style="margin:0;background:#202020;display:grid;grid-template-columns:repeat(3,420px);gap:10px;padding:10px">
${["A", "B", "C"].map(k => `<img src="file://${path.join(OUT, `miniature_${k}.png`)}" style="width:420px">`).join("")}
${["A", "B", "C"].map(k => `<img src="file://${path.join(OUT, `miniature_${k}.png`)}" style="width:210px">`).join("")}</body></html>`);
await page.goto("file://" + fp, { waitUntil: "load" });
await page.screenshot({ path: path.join(OUT, "planche.png"), fullPage: true });
await browser.close();
fs.rmSync(TMP, { recursive: true, force: true });
