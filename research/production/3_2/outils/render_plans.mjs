// Atelier 3.2 — rendu des images-clés (état final) des plans graphiques du storyboard v10 verrouillé.
// Entrée : research/production/3_2/plans_spec.json (produit par build_spec_3_2.py, qui contrôle le verrou).
// Sortie : research/production/3_2/plans/<SC>.png (1920×1080), rendu_controle.json (contrôle des zones réservées),
//          planche_contact.png.
// Outils gratuits uniquement : d3-geo + topojson-client + world-atlas (Natural Earth, domaine public), Playwright/Chromium.
// Aucune image générée par IA. Les textes à l'écran viennent du storyboard, sans ajout de chiffre.
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { geoMercator, geoPath, geoContains, geoCentroid } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const P32 = path.resolve(HERE, "..");
const ROOT = path.resolve(P32, "../../..");
// Variables d'environnement (montage, atelier 3.4) : SPEC (fichier de spec), OUT (dossier de sortie), LOGO=0 (logo posé au montage).
const SPEC = JSON.parse(fs.readFileSync(process.env.SPEC || path.join(P32, "plans_spec.json"), "utf8"));
const OUT = process.env.OUT || path.join(P32, "plans");
const AVEC_LOGO = process.env.LOGO !== "0";
const SORTIE_CTRL = process.env.OUT ? path.join(OUT, "rendu_controle.json") : path.join(P32, "rendu_controle.json");
fs.mkdirSync(OUT, { recursive: true });

// ---------- charte ----------
// Deux thèmes : « sombre » (conforme au storyboard v10 : aplats #555555 sur noir) et « chaine » (charte observée sur la
// chaîne YouTube LUKOJI : fond clair tramé, pays mis en avant en dégradé jaune→orange cerné de noir, logo en haut à gauche).
const ENCRE = "#0B0B0B";
const THEMES = {
  sombre: { noir: "#0B0B0B", blanc: "#FFFFFF", casse: "#F6F6F3", g1: "#BDBDBD", g2: "#9A9A9A", g3: "#555555",
    jaune: "#FFD23F", orange: "#FF8A00", rouge: "#FF5A00", fond2: "#161616", trait2: "#2A2A2A",
    focus: "#555555", focusTrait: "#9A9A9A", focusW: 1.2, fil: "#FF8A00", chiffre: "#FFD23F", logo: "horizontal_blanc_transparent_2800x800.png", trame: "none" },
  chaine: { noir: "#F6F6F3", blanc: "#0B0B0B", casse: "#0B0B0B", g1: "#555555", g2: "#555555", g3: "#BDBDBD",
    jaune: "#FFD23F", orange: "#FF8A00", rouge: "#FF5A00", fond2: "#E2E1DC", trait2: "#BDBDBD",
    focus: "url(#degrade)", focusTrait: "#0B0B0B", focusW: 3.5, fil: "#0B0B0B", chiffre: "#0B0B0B", logo: "horizontal_noir_transparent_2800x800.png",
    trame: "radial-gradient(#D6D5D0 1.6px, transparent 1.7px) 0 0/28px 28px" },
};
const C = { ...THEMES.sombre };
const W = 1920, H = 1080, ML = 96, MR = 96, MT = 54, MB = 150;
const YMAX = H - MB;                                   // 930 : bas de la zone sûre
const FILIGRANE = { x: 0, y: 0, w: 330, h: 150 };      // coin haut gauche réservé au logo (position de la chaîne YouTube LUKOJI)
const RESERVE = { x: 1500, y: 760, w: 420, h: 320 };   // réserve youtube_16x9 (bas droit)

// ---------- géographie (Natural Earth 1:50m via world-atlas) ----------
const topo = require("world-atlas/countries-50m.json");
const pays = feature(topo, topo.objects.countries).features;
const byId = Object.fromEntries(pays.filter(f => f.id).map(f => [f.id, f]));
const KENYA = byId["404"], RDC = byId["180"];
const AFRIQUE_IDS = new Set(("012 024 072 108 120 132 140 148 174 178 180 204 226 231 232 262 266 270 288 324 384 404 426 430 434 450 454 466 478 480 504 508 516 562 566 624 646 678 686 690 694 706 710 716 728 729 732 748 768 788 800 818 834 854 894").split(" "));
const AFRIQUE = pays.filter(f => AFRIQUE_IDS.has(f.id) || f.properties.name === "Somaliland");
const VODAFONE_7 = ["404", "834", "508", "180", "426", "288", "818"]; // Kenya, Tanzanie, Mozambique, RDC, Lesotho, Ghana, Égypte (Vodafone 2022)
const VILLES = { nairobi: [36.8219, -1.2921], thika: [37.0693, -1.0388] };

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function carte({ extent, fit, focus = [], focusFill = null, others = null, autres = pays }) {
  focusFill = focusFill || C.focus; others = others || C.fond2;
  const proj = geoMercator().fitExtent(extent, fit);
  const gp = geoPath(proj);
  let s = "";
  for (const f of autres) {
    if (focus.includes(f)) continue;
    s += `<path d="${gp(f)}" fill="${others}" stroke="${C.trait2}" stroke-width="1"/>`;
  }
  for (const f of focus) s += `<path d="${gp(f)}" fill="${f.__fill || focusFill}" stroke="${C.focusTrait}" stroke-width="${C.focusW}" stroke-linejoin="round"/>`;
  return { proj, svg: s };
}

function fil(p0, p1, bend = 0.18, w = 4, color = null, op = 1) {
  color = color || C.fil;
  const [x0, y0] = p0, [x1, y1] = p1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const cx = mx - (y1 - y0) * bend, cy = my + (x1 - x0) * bend;
  return `<path d="M${x0},${y0} Q${cx},${cy} ${x1},${y1}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
}
function point(p, r = 9, color = C.blanc, halo = false) {
  return (halo ? `<circle cx="${p[0]}" cy="${p[1]}" r="${r * 4}" fill="${color}" opacity="0.18"/><circle cx="${p[0]}" cy="${p[1]}" r="${r * 2.2}" fill="${color}" opacity="0.28"/>` : "")
    + `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${color}"/>`;
}
function pointsDans(f, n, seed) {
  const r = rng(seed), [[a, b], [c, d]] = [[33.9, -4.7], [41.9, 5.0]], out = [];
  while (out.length < n) { const p = [a + r() * (c - a), b + r() * (d - b)]; if (geoContains(f, p)) out.push(p); }
  return out;
}

// ---------- dessins au trait (création LUKOJI, sans marque ni personne) ----------
const T = () => `fill="none" stroke="${C.casse}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
function autocar(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})" ${T()}>
    <path d="M-80,-38 h140 q18,0 22,18 l6,30 v18 h-168 z"/>
    <path d="M-70,-28 h26 v20 h-26 z M-36,-28 h26 v20 h-26 z M-2,-28 h26 v20 h-26 z M32,-28 h24 l6,20 h-30 z"/>
    <path d="M-80,10 h168"/><circle cx="-50" cy="30" r="12"/><circle cx="50" cy="30" r="12"/></g>`;
}
function batiment(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})" ${T()}>
    <path d="M-110,-40 L0,-110 L110,-40 Z"/><path d="M-100,-40 h200 M-110,110 h220 M-100,96 h200"/>
    <path d="M-70,-25 v115 M-25,-25 v115 M25,-25 v115 M70,-25 v115"/></g>`;
}
function telephone(x, y, s = 1, ecran = "") {
  return `<g transform="translate(${x},${y}) scale(${s})" ${T()}>
    <rect x="-55" y="-105" width="110" height="210" rx="16"/><rect x="-42" y="-80" width="84" height="130" rx="4"/>
    <path d="M-30,-93 h60 M-12,78 h24"/>${ecran}</g>`;
}
function billets(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})" ${T()}>
    <rect x="-80" y="-30" width="160" height="80" rx="4"/><rect x="-70" y="-45" width="160" height="80" rx="4" opacity=".7"/>
    <circle cx="0" cy="10" r="20"/><path d="M-62,-14 v48 M62,-14 v48"/></g>`;
}
function bulleSms(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-90,-55 h180 q14,0 14,14 v72 q0,14 -14,14 h-120 l-30,28 v-28 h-30 q-14,0 -14,-14 v-72 q0,-14 14,-14 z" fill="none" stroke="${C.orange}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-60,-20 h120 M-60,8 h80" stroke="${C.orange}" stroke-width="4" stroke-linecap="round"/></g>`;
}
function sim(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})" ${T()}>
    <path d="M-70,-100 h100 l40,40 v160 h-140 z"/><rect x="-42" y="-30" width="84" height="66" rx="6"/>
    <path d="M-42,-8 h84 M-42,14 h84 M0,-30 v66"/>
    <path d="M-40,62 h20 M-10,62 h20 M20,62 h20" stroke="${C.jaune}"/></g>`;
}
function kiosque(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})" ${T()}>
    <path d="M-170,-170 h340 l20,50 h-380 z"/><path d="M-170,-120 q21,24 42,0 q21,24 42,0 q21,24 42,0 q21,24 42,0 q21,24 43,0 q21,24 42,0 q21,24 42,0 q21,24 42,0"/>
    <path d="M-160,-120 v280 M160,-120 v280 M-190,40 h380 M-190,62 h380 M-170,62 v98 M170,62 v98 M-200,160 h400"/>
    <rect x="-120" y="-70" width="80" height="100"/><rect x="-20" y="-70" width="120" height="100"/>
    <g transform="translate(30,22)"><rect x="-40" y="-10" width="80" height="22" rx="2"/><rect x="-30" y="-18" width="80" height="22" rx="2" opacity=".7"/></g></g>`;
}
function foyer(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})" ${T()}><path d="M-34,0 L0,-30 L34,0 v34 h-68 z M-10,34 v-20 h20 v20"/></g>`;
}

// ---------- composants de mise en page ----------
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const svgLayer = inner => `<svg class="layer" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="degrade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF5A00"/></linearGradient></defs>${inner}</svg>`;
function txt(x, y, w, cls, t, extra = "") { return `<div class="k ${cls}" style="left:${x}px;top:${y}px;width:${w}px;${extra}">${esc(t)}</div>`; }
function txtB(x, yBottom, w, cls, t, extra = "") { return `<div class="k ${cls}" style="left:${x}px;bottom:${H - yBottom}px;width:${w}px;${extra}">${esc(t)}</div>`; }
// Drapeaux : jeu « flag-icons » (licence MIT ; les drapeaux nationaux sont des emblèmes publics), format 4:3.
const drapeau = (iso, x, y, h = 72, t = 0.6) => `<div class="k drapeau" data-t="${t}" style="left:${x}px;top:${y}px;width:${Math.round(h * 4 / 3)}px;height:${h}px">`
  + `<img src="file://${path.join(HERE, "node_modules/flag-icons/flags/4x3", iso + ".svg")}" style="width:100%;height:100%;display:block;border-radius:${Math.max(4, h / 10)}px;box-shadow:0 6px 18px rgba(0,0,0,.28);outline:3px solid #FFFFFF"></div>`;
// étiquette pays : drapeau + nom (le nom suit le drapeau dans l'animation)
const etiquette = (iso, nom, x, y, t = 0.9, cls = "titre-m") => drapeau(iso, x, y, 60, t) + txt(x + 100, y + 2, 600, cls, nom, `white-space:nowrap" data-t="${t + 0.15}`);
// ligne de repère qui se trace puis « coule » vers le lieu montré (animée en continu)
const repere = (a, b, t = 1.1, color = null) => `<path data-anim="flux" data-t="${t}" d="M${a[0]},${a[1]} L${b[0]},${b[1]}" fill="none" stroke="${color || C.orange}" stroke-width="4" stroke-linecap="round"/>`
  + `<circle data-t="${t + 0.6}" cx="${b[0]}" cy="${b[1]}" r="9" fill="${color || C.orange}"/><circle data-t="${t + 0.6}" cx="${b[0]}" cy="${b[1]}" r="26" fill="${color || C.orange}" opacity="0.25"/>`;
const source = t => txtB(ML, YMAX, 1300, "src", t);
const mention = t => txtB(ML, YMAX - 50, 600, "tag", t, "width:auto");
const croix = (x, y) => `<path d="M${x - 8},${y} h16 M${x},${y - 8} v16" stroke="${C.g2}" stroke-width="2"/>`;

// ---------- gabarits graphiques ----------
function barreVerticale({ valeur, repere = null, hachures = false, couleur = C.jaune }) {
  const x = 330, w = 150, y0 = 820, h = 600, yv = v => y0 - h * v / 100;
  let s = `<defs><pattern id="hach" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="${couleur}"/><line x1="0" y1="0" x2="0" y2="18" stroke="${C.noir}" stroke-width="8"/></pattern></defs>`;
  s += `<rect x="${x}" y="${y0 - h}" width="${w}" height="${h}" fill="none" stroke="${C.g3}" stroke-width="2"/>`;
  for (const t of [0, 50, 100]) s += `<path d="M${x - 22},${yv(t)} h14" stroke="${C.g2}" stroke-width="2"/>`;
  s += `<rect x="${x}" y="${yv(valeur)}" width="${w}" height="${h * valeur / 100}" fill="${hachures ? "url(#hach)" : couleur}"/>`;
  if (repere !== null) s += `<path d="M${x - 30},${yv(repere)} h${w + 60}" stroke="${C.blanc}" stroke-width="4" stroke-dasharray="10 8"/>`;
  let h2 = "";
  for (const t of [0, 50, 100]) h2 += txt(x - 150, yv(t) - 16, 110, "axe", `${t} %`, "text-align:right");
  return { svg: s, html: h2, yv, x, w };
}
function grille(n, cols, x, y, cell, gap, allumes = [], couleurOn = C.orange) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const cx = x + (i % cols) * (cell + gap), cy = y + Math.floor(i / cols) * (cell + gap);
    s += `<rect x="${cx}" y="${cy}" width="${cell}" height="${cell}" fill="${allumes.includes(i) ? couleurOn : C.g3}"/>`;
  }
  return s;
}

// ---------- plans ----------
const P = {};
const sc = id => SPEC.scenes.find(s => s.id === id);
const te = (id, i) => sc(id).texte_ecran[i];

P["SC-01"] = () => {
  const { proj, svg } = carte({ extent: [[720, 110], [1440, 900]], fit: KENYA, focus: [KENYA] });
  const a = proj(VILLES.nairobi), b = proj([34.75, 0.55]);
  const t = 0.58, mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.2, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.2;
  const bx = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * mx + t * t * b[0], by = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * my + t * t * b[1];
  // en animation, l'autocar suit la route (data-suivre) ; en image fixe, il est posé à 58 % du trajet
  return svgLayer(svg + fil(a, b, 0.2, 5).replace("<path", '<path id="route"') + point(a, 8, C.blanc)
    + (process.env.ANIM ? `<g data-suivre="route" data-dy="-34" data-s="0.55">${autocar(0, 0, 1)}</g>` : autocar(bx, by - 34, 0.55)))
    + (process.env.ANIM ? svgLayer(repere([ML + 400, 470], proj(geoCentroid(KENYA)), 1.2)) : "")
    + drapeau("ke", ML, 560, 84, 0.7) + mention("ILLUSTRATION") + txt(ML, 420, 560, "titre", te("SC-01", 0)) + source(te("SC-01", 1));
};
P["SC-04"] = () => txt(0, 380, W, "geant", te("SC-04", 0), "text-align:center")
  + txt(0, 800, W, "sous", te("SC-04", 1), "text-align:center");
P["SC-05"] = () => {
  const { proj, svg } = carte({ extent: [[600, 110], [1400, 900]], fit: KENYA, focus: [KENYA] });
  const n = proj(VILLES.nairobi);
  return svgLayer(svg + point(n, 9)) + txt(n[0] + 22, n[1] - 18, 300, "lbl", te("SC-05", 1))
    + txt(ML, 300, 520, "annee", te("SC-05", 2)) + txt(ML, 500, 520, "titre", te("SC-05", 0)) + drapeau("ke", ML, 630, 84, 0.9)
    + (process.env.ANIM ? svgLayer(repere([ML + 410, 550], n, 1.3)) : "");
};
P["SC-06"] = () => {
  const b = barreVerticale({ valeur: 26.7 });
  return svgLayer(b.svg) + b.html + txt(560, b.yv(26.7) - 150, 900, "valeur", te("SC-06", 0))
    + txt(560, b.yv(26.7) + 20, 900, "lgd", te("SC-06", 1)) + source(te("SC-06", 2));
};
P["SC-07"] = () => txt(ML + 80, 380, 1300, "mono44", te("SC-07", 0)) + `<div class="k" style="left:${ML + 80}px;top:520px;width:120px;height:6px;background:${C.orange}"></div>`
  + txt(ML + 80, 560, 1300, "mono34", te("SC-07", 1));
P["SC-09"] = () => {
  const { proj, svg } = carte({ extent: [[600, 110], [1400, 900]], fit: KENYA, focus: [KENYA] });
  const n = proj(VILLES.nairobi);
  return svgLayer(svg + point(n, 11, C.jaune, true)) + txt(n[0] + 40, n[1] - 20, 640, "lbl", te("SC-09", 0)) + etiquette("ke", "KENYA", ML, 170);
};
P["SC-12"] = () => {
  let s = batiment(440, 470, 1.15) + telephone(1300, 470, 1.25);
  s += `<path d="M560,330 Q870,140 1200,330" fill="none" stroke="${C.orange}" stroke-width="5" stroke-linecap="round"/>`
    + `<path d="M1186,312 l18,20 l-26,6" fill="none" stroke="${C.orange}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const [i, y] of [[0, 600], [1, 650], [2, 700]].map(([i, y]) => [i, y]))
    s += `<path d="M1200,${y} Q870,${y + 70 - i * 8} 580,${y}" fill="none" stroke="${C.jaune}" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round"/>`;
  return svgLayer(s) + mention("ILLUSTRATION") + source(te("SC-12", 0));
};
P["SC-13"] = () => {
  const zone = { type: "Feature", geometry: { type: "MultiPoint", coordinates: [[35.4, -2.6], [38.4, 0.3]] } };
  const { proj, svg } = carte({ extent: [[300, 150], [1400, 900]], fit: zone, focus: [KENYA] });
  const n = proj(VILLES.nairobi), t = proj(VILLES.thika);
  return svgLayer(svg + fil(n, t, 0.12, 3, C.g1, 0.7) + point(n, 10) + point(t, 12, C.jaune, true))
    + txt(n[0] - 330, n[1] - 18, 300, "lbl", te("SC-13", 0), "text-align:right") + txt(t[0] + 40, t[1] - 18, 300, "lbl", te("SC-13", 1))
    + txt(ML, 170, 900, "titre", te("SC-13", 2)) + etiquette("ke", "KENYA", ML, 780, 1.0);
};
function filsKenya(n, seed, w, op, extent) {
  const { proj, svg } = carte({ extent, fit: KENYA, focus: [KENYA] });
  const a = proj(VILLES.nairobi);
  let s = svg;
  pointsDans(KENYA, n, seed).forEach((p, i) => { const b = proj(p); s += fil(a, b, (i % 2 ? 0.16 : -0.16), w, C.orange, op) + point(b, 4, C.orange); });
  return s + point(a, 10, C.blanc);
}
P["SC-14"] = () => svgLayer(filsKenya(9, 7, 3.5, 0.95, [[600, 110], [1400, 900]])) + etiquette("ke", "KENYA", ML, 170) + source(te("SC-14", 0));
P["SC-16"] = () => txt(0, 330, W, "barre-mono", te("SC-16", 0), "text-align:center")
  + txt(0, 470, W, "schema", te("SC-16", 1).replace("→", "⟶"), "text-align:center");
P["SC-19"] = () => {
  let s = billets(380, 480, 1.3) + bulleSms(900, 480, 1.25) + sim(1380, 480, 1.2);
  for (const x of [560, 1090]) s += `<path d="M${x},480 h90 m-16,-14 l16,14 l-16,14" fill="none" stroke="${C.g2}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M1470,560 Q1600,640 ${W},600" fill="none" stroke="${C.orange}" stroke-width="5" stroke-linecap="round"/>`;
  return svgLayer(s) + mention("ILLUSTRATION");
};
P["SC-20"] = () => svgLayer(`<path d="M0,560 Q560,620 1040,642" fill="none" stroke="${C.orange}" stroke-width="5" stroke-linecap="round"/>` + kiosque(1240, 560, 1.15))
  + mention("ILLUSTRATION");
function split(dim) {
  return `<div class="k" style="left:${W / 2 - 3}px;top:${MT + 60}px;width:6px;height:${YMAX - MT - 120}px;background:${C.orange}"></div>`
    + txt(0, 450, W / 2, "split", te("SC-22", 0), "text-align:center") + txt(W / 2, 450, W / 2, "split", te("SC-22", 1), "text-align:center")
    + (dim ? `<div class="voile" style="opacity:${dim}"></div>` : "");
}
P["SC-22"] = () => split(0);
P["SC-23"] = () => txt(0, 330, W, "filigrane-mot", "BANQUE ?", "text-align:center")
  + txt(260, 440, 1400, "citation", te("SC-23", 0), "text-align:center") + source(te("SC-23", 1));
P["SC-26"] = () => {
  const y = 520, x0 = 360, x1 = 1440;
  const s = `<path d="M${x0},${y} H${x1}" stroke="${C.g2}" stroke-width="4"/><path d="M${x1 - 20},${y - 14} l20,14 l-20,14" fill="none" stroke="${C.g2}" stroke-width="4"/>`
    + `<circle cx="${x0}" cy="${y}" r="16" fill="${C.jaune}"/><circle cx="${x1}" cy="${y}" r="16" fill="${C.orange}"/>`;
  return svgLayer(s) + txt(x0 - 200, y + 50, 400, "jalon", te("SC-26", 0), "text-align:center") + txt(x1 - 200, y + 50, 400, "jalon", te("SC-26", 1), "text-align:center");
};
P["SC-27"] = () => split(0.45);
P["SC-28"] = () => txt(0, 340, W, "geant jaune", te("SC-28", 0), "text-align:center")
  + txt(0, 600, W, "sous", "UTILISATEURS À LA FIN DE LA PREMIÈRE ANNÉE", "text-align:center") + source(te("SC-28", 1));
P["SC-29"] = () => {
  const focus = AFRIQUE.filter(f => VODAFONE_7.includes(f.id)).map(f => Object.assign(f, { __fill: f.id === "180" ? C.jaune : C.orange }));
  const { proj, svg } = carte({ extent: [[760, 90], [1460, 920]], fit: { type: "FeatureCollection", features: AFRIQUE }, focus, others: C.noir === "#0B0B0B" ? "#262626" : C.fond2, autres: AFRIQUE });
  const c = proj(geoCentroid(RDC));
  const r = svgLayer(svg + `<path d="M${c[0]},${c[1]} L700,${c[1] + 120} H640" fill="none" stroke="${C.jaune}" stroke-width="2.5"/>` + point(c, 6, ENCRE));
  focus.forEach(f => delete f.__fill);
  const NOMS = { "404": ["ke", "KENYA"], "834": ["tz", "TANZANIE"], "508": ["mz", "MOZAMBIQUE"], "180": ["cd", "RD CONGO"], "426": ["ls", "LESOTHO"], "288": ["gh", "GHANA"], "818": ["eg", "ÉGYPTE"] };
  const ordre = VODAFONE_7.map(id => focus.find(f => f.id === id)).sort((a, b) => proj(geoCentroid(a))[1] - proj(geoCentroid(b))[1]);
  let col = "", fils = "";
  ordre.forEach((f, i) => {
    const y = 150 + i * 84, [iso, nom] = NOMS[f.id], t = 1.0 + i * 0.22;
    col += drapeau(iso, 1530, y, 48, t) + txt(1608, y + 8, 230, "lbl", nom, `font-size:28px;white-space:nowrap" data-t="${t + 0.1}`);
    fils += `<path data-anim="flux" data-t="${t + 0.1}" d="M1518,${y + 24} L${proj(geoCentroid(f)).join(",")}" fill="none" stroke="${C.g2}" stroke-width="2" stroke-linecap="round"/>`;
  });
  return r + (process.env.ANIM ? svgLayer(fils) : "") + col + txt(ML, 170, 600, "titre-m", te("SC-29", 0)) + txt(ML, c[1] + 120 - 70, 540, "lbl jaune-t", te("SC-29", 2), "text-align:right") + source(te("SC-29", 1));
};
P["SC-31"] = () => {
  const b = barreVerticale({ valeur: 82.9, repere: 26.7 });
  return svgLayer(b.svg) + b.html + txt(560, b.yv(82.9) - 30, 900, "valeur-m", te("SC-31", 1))
    + txt(560, b.yv(26.7) - 40, 900, "valeur-s", te("SC-31", 0)) + txt(560, b.yv(82.9) + 120, 800, "lgd", te("SC-31", 2)) + source(te("SC-31", 3));
};
P["SC-32"] = () => {
  const b = barreVerticale({ valeur: 82.9, hachures: true });
  return svgLayer(b.svg) + b.html + txt(560, 380, 900, "lgd", te("SC-32", 0)) + txt(560, 470, 900, "titre-m orange-t", te("SC-32", 1));
};
P["SC-33"] = () => {
  const y = 300, x0 = 420, x1 = 1380;
  let s = `<path d="M${x0},${y} H${x1}" stroke="${C.g2}" stroke-width="4"/>`;
  for (let k = 0; k <= 6; k++) s += `<path d="M${x0 + k * (x1 - x0) / 6},${y - 12} v24" stroke="${C.g2}" stroke-width="3"/>`;
  const cx = 900, cy = 640, R = 190;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.orange}" stroke-width="3" stroke-dasharray="12 10"/>` + foyer(cx, cy - 10, 1.2);
  const r = rng(3);
  for (let i = 0; i < 6; i++) { const a = r() * 6.283, d = 60 + r() * (R - 80); s += point([cx + d * Math.cos(a), cy + d * Math.sin(a)], 9, C.jaune); }
  return svgLayer(s) + txt(x0 - 120, y - 64, 240, "jalon", "2008", "text-align:center") + txt(x1 - 120, y - 64, 240, "jalon", "2014", "text-align:center")
    + txt(ML, 160, 1300, "mono34", te("SC-33", 0)) + txt(x0, y + 30, x1 - x0, "lgd", te("SC-33", 1), "text-align:center")
    + txt(cx + R + 40, cy - 20, 520, "lgd", te("SC-33", 2));
};
P["SC-34"] = () => txt(ML + 80, 330, 1400, "citation-g", te("SC-34", 0)) + `<div class="k" style="left:${ML + 80}px;top:640px;width:120px;height:6px;background:${C.orange}"></div>`
  + txt(ML + 80, 680, 1300, "mono34", te("SC-34", 1));
P["SC-35"] = () => svgLayer(grille(100, 10, 300, 250, 46, 10, [44, 45])) + txt(940, 300, 900, "valeur-m", te("SC-35", 1))
  + txt(940, 540, 700, "lgd", te("SC-35", 0)) + source(te("SC-35", 2));
P["SC-36"] = () => svgLayer(grille(100, 10, 740, 120, 34, 8, [44, 45])) + txt(0, 600, W, "mono34", te("SC-36", 0), "text-align:center")
  + txt(0, 680, W, "mono34 orange-t", te("SC-36", 1), "text-align:center");
P["SC-37"] = () => txt(0, 360, W, "geant", te("SC-37", 0), "text-align:center") + txt(0, 610, W, "titre orange-t", te("SC-37", 1), "text-align:center");
P["SC-39"] = () => {
  const x = 260, w = 1300, y = 470, h = 70;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${C.g3}" stroke-width="2"/><rect x="${x}" y="${y}" width="${w * 0.07}" height="${h}" fill="${C.orange}"/>`;
  for (const t of [0, 25, 50, 75, 100]) s += `<path d="M${x + w * t / 100},${y + h + 8} v14" stroke="${C.g2}" stroke-width="2"/>`;
  let a = ""; for (const t of [0, 50, 100]) a += txt(x + w * t / 100 - 60, y + h + 30, 120, "axe", `${t} %`, "text-align:center");
  return svgLayer(s) + a + txt(x, y - 200, 600, "valeur orange-t", "7 %") + txt(x, y + 150, 1300, "lgd", te("SC-39", 0)) + source(te("SC-39", 1));
};
P["SC-41"] = () => {
  const x = 260, w = 1300, y = 470, h = 90;
  const s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.fond2}" stroke="${C.g3}" stroke-width="2"/><rect x="${x}" y="${y}" width="${w * 0.442}" height="${h}" fill="${C.orange}"/>`;
  return svgLayer(s) + txt(x + 24, y + 22, 400, "barre-lbl", "M-PESA") + txt(x, y - 200, 700, "valeur", "44,2 %")
    + txt(x, y + 130, 1300, "lgd", te("SC-41", 0)) + source(te("SC-41", 1));
};
P["SC-43"] = () => txt(260, 380, 1400, "citation", te("SC-43", 0), "text-align:center") + source(te("SC-43", 1));
P["SC-44"] = () => svgLayer(grille(110, 11, 180, 190, 38, 10, [])) + txt(180, 730, 700, "lgd", te("SC-44", 0))
  + `<img class="k doc" src="file://${path.join(ROOT, sc("SC-44").capture_couverture)}" style="left:900px;top:170px;height:600px">`
  + source(te("SC-44", 1));
P["SC-45"] = () => txt(ML + 80, 420, 1400, "mono44", te("SC-45", 0)) + `<div class="k" style="left:${ML + 80}px;top:560px;width:120px;height:6px;background:${C.orange}"></div>`;
P["SC-46"] = () => txt(220, 300, 1480, "citation", te("SC-46", 0)) + txt(220, 720, 1300, "mono34 gris", te("SC-46", 1));
P["SC-48"] = () => svgLayer(filsKenya(46, 11, 2.2, 0.75, [[600, 110], [1400, 900]])) + etiquette("ke", "KENYA", ML, 170) + source(te("SC-48", 0));
P["SC-49"] = () => {
  const zone = { type: "Feature", geometry: { type: "MultiPoint", coordinates: [[11.5, -14], [42.5, 6]] } };
  const focus = [Object.assign(RDC, { __fill: C.jaune })];
  const { proj, svg } = carte({ extent: [[300, 120], [1450, 900]], fit: zone, focus, autres: AFRIQUE });
  delete RDC.__fill;
  const c = proj(geoCentroid(RDC));
  return svgLayer(svg) + drapeau("cd", c[0] - 48, c[1] - 140, 72, 1.0) + txt(c[0] - 220, c[1] - 40, 440, "lbl noir-t", te("SC-49", 0), "text-align:center") + source(te("SC-49", 1));
};

// ---------- plans documentaires et plans de remplacement (montage, atelier 3.4) ----------
// Captures d'extraits (atelier 3.1) présentées comme des documents : carte claire, filet orange, source dessous.
const cap = (id, i) => path.join(ROOT, sc(id).captures[i]);
function docImg(f, x, y, w, h) {
  return `<div class="k" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center">`
    + `<img src="file://${f}" style="max-width:100%;max-height:100%;background:#fff;box-shadow:0 18px 50px rgba(0,0,0,.35);border-left:10px solid ${C.orange}"></div>`;
}
P["SC-02"] = () => docImg(cap("SC-02", 0), 160, 300, 1600, 420) + source(te("SC-02", 0));
P["SC-08"] = () => docImg(cap("SC-08", 0), 140, 330, 1640, 300)
  + txt(140, 700, 1500, "mono34", "« UNE SUBVENTION DU DFID… POUR AIDER LES PERSONNES SANS COMPTE »") + source(te("SC-08", 0));
P["SC-10"] = () => docImg(cap("SC-10", 0), 260, 220, 1400, 430) + docImg(cap("SC-10", 1), 260, 690, 1400, 120) + source(te("SC-10", 0));
P["SC-11"] = () => docImg(cap("SC-11", 0), 160, 200, 1000, 330) + docImg(cap("SC-11", 1), 160, 580, 1600, 240) + source(te("SC-11", 0));
P["SC-15"] = () => docImg(cap("SC-15", 0), 140, 200, 1640, 380) + txt(140, 640, 1640, "citation", te("SC-15", 0), "text-align:center")
  + source(te("SC-15", 1));
P["SC-21"] = () => svgLayer(kiosque(1380, 470, 0.9)) + docImg(cap("SC-21", 0), 120, 260, 1000, 300)
  + txt(120, 620, 1000, "mono34 orange-t", te("SC-21", 1)) + mention("ILLUSTRATION");
P["SC-30"] = () => docImg(cap("SC-30", 0), 160, 170, 1000, 400) + docImg(cap("SC-30", 1), 160, 620, 1600, 200) + source(te("SC-30", 0));
P["SC-42"] = () => txt(0, 330, W, "filigrane-mot", "BANQUE ?", "text-align:center") + docImg(cap("SC-42", 0), 160, 170, 1600, 520)
  + docImg(cap("SC-42", 1), 160, 720, 1600, 130) + source(te("SC-42", 0) + " · " + te("SC-42", 1));
// Plans de remplacement prévus par le storyboard (photos Commons non téléchargées, inserts non tournés)
P["SC-03"] = () => svgLayer(telephone(960, 520, 1.6, `<g transform="translate(0,-15) scale(.42)">${bulleSms(0, 0, 1).replace(/<g transform="translate\(0,0\) scale\(1\)">/, "<g>")}</g>`))
  + mention("ILLUSTRATION");
P["SC-18"] = () => svgLayer(billets(820, 560, 1.4) + `<path d="M620,700 H1300" stroke="${C.casse}" stroke-width="4" stroke-linecap="round"/>` + telephone(1180, 560, 0.9))
  + mention("ILLUSTRATION");
P["SC-17"] = () => txt(0, 430, W, "titre", "LA RÉPONSE : DES COMMERÇANTS", "text-align:center");
P["SC-24"] = () => txt(0, 400, W, "titre", "BANQUE CENTRALE DU KENYA", "text-align:center")
  + `<div class="k" style="left:${W / 2 - 60}px;top:540px;width:120px;height:6px;background:${C.orange}"></div>` + txt(0, 580, W, "sous", "7 MARS 2007", "text-align:center");
P["SC-25"] = () => txt(220, 230, 1200, "titre-m", "BANQUE CENTRALE DU KENYA · CONDITIONS")
  + [0, 1, 2, 3].map(i => txt(260, 380 + i * 105, 1300, "mono44", "— " + te("SC-25", i))).join("") + source(te("SC-25", 4));
P["SC-40"] = () => {
  const s = `<path d="M700,470 H1180 m-30,-26 l30,26 l-30,26" fill="none" stroke="${C.orange}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  return svgLayer(s) + txt(300, 390, 360, "valeur", "23", "text-align:right") + txt(1230, 390, 400, "valeur orange-t", "10")
    + txt(0, 620, W, "lgd", te("SC-40", 0), "text-align:center") + txt(0, 700, W, "titre-m orange-t", "PROJET", "text-align:center") + source(te("SC-40", 1));
};
P["SC-47"] = () => txt(0, 440, W, "titre", "TÉLÉPHONE · SMS · BOUTIQUES", "text-align:center");
P["SC-38"] = () => `<div class="voile" style="background:#0B0B0B"></div>`;
// Photos fournies par l'utilisateur (atelier 3.4, version 2) : plein cadre recadré, voile pour la lisibilité du texte.
const photo = (id, pos = "center", zoom = 1) => `<div class="k" style="left:0;top:0;width:${W}px;height:${H}px;overflow:hidden">`
  + `<img src="file://${path.join(ROOT, sc(id).photo)}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};transform:scale(${zoom});transform-origin:${pos}"></div>`;
const voile = (dir = "90deg", a = 0.75) => `<div class="k" style="left:0;top:0;width:${W}px;height:${H}px;background:linear-gradient(${dir},rgba(11,11,11,${a}),rgba(11,11,11,${a * 0.25}) 55%,rgba(11,11,11,0))"></div>`;
const legende = t => txtB(ML, YMAX, 1300, "src", t, "color:#F6F6F3");
const tagClair = t => txtB(ML, YMAX - 50, 600, "tag", t, "width:auto;color:#F6F6F3;border-color:#F6F6F3");
const bande = (y, h) => `<div class="k" style="left:0;top:${y}px;width:${W}px;height:${h}px;background:rgba(11,11,11,.72)"></div>`;
const PHOTOS = {
  "SC-17": () => photo("SC-17", "55% 60%", 1.25) + voile("0deg", 0.6) + legende(sc("SC-17").credit_photo),
  "SC-21": () => photo("SC-21", "center") + voile("0deg", 0.8) + bande(680, 90) + txt(ML, 702, 1500, "mono34", te("SC-21", 1), "color:#FFD23F") + legende(sc("SC-21").credit_photo),
  "SC-24": () => photo("SC-24", "center") + voile("0deg", 0.6) + legende(sc("SC-24").credit_photo),
  "SC-25": () => photo("SC-25", "70% 50%") + voile("90deg", 0.92)
    + [0, 1, 2, 3].map(i => txt(ML, 260 + i * 135, 1000, "mono34", "— " + te("SC-25", i), "color:#FFFFFF;font-size:42px;white-space:nowrap")).join("") + legende(te("SC-25", 4) + " · " + sc("SC-25").credit_photo),
  "SC-40": () => photo("SC-40", "center", 1.15) + voile("0deg", 0.85)
    + svgLayer(`<path d="M700,560 H1180 m-30,-26 l30,26 l-30,26" fill="none" stroke="#FF8A00" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`)
    + txt(300, 480, 360, "valeur", "23", "text-align:right;color:#FFFFFF") + txt(1230, 480, 400, "valeur", "10", "color:#FF8A00")
    + txt(0, 690, W, "lgd", te("SC-40", 0), "text-align:center;color:#FFFFFF") + legende(te("SC-40", 1) + " · " + sc("SC-40").credit_photo),
  "SC-47": () => photo("SC-47", "20% 30%", 1.35) + voile("0deg", 0.6) + bande(400, 200) + txt(0, 440, W, "titre", "TÉLÉPHONE · SMS · BOUTIQUES", "text-align:center;color:#FFFFFF")
    + legende(sc("SC-47").credit_photo),
};
for (const [id, f] of Object.entries(PHOTOS)) { const avant = P[id]; P[id] = () => (sc(id).photo ? f() : avant()); }
// Calques transparents posés sur une vidéo (SC-03, SC-18 : reconstitutions ; SC-50 : Kinshasa)
for (const id of ["SC-03", "SC-18"]) { const avant = P[id]; P[id] = () => (sc(id).video ? `<style>html,body{background:transparent!important}</style>` + tagClair("RECONSTITUTION") : avant()); }
// SC-50 : calque transparent posé sur la vidéo de Kinshasa (tournage LUKOJI)
P["SC-50"] = () => `<style>html,body{background:transparent!important}</style>`
  + `<div class="k" style="left:0;top:0;width:${W}px;height:${H}px;background:linear-gradient(0deg,rgba(0,0,0,.55),rgba(0,0,0,.05) 60%)"></div>`
  + txt(ML, 640, 1400, "titre-m", te("SC-50", 0), "color:#FFFFFF;font-size:72px") + txtB(ML, YMAX, 1300, "src", sc("SC-50").mention_tournage, "color:#BDBDBD");

// ---------- page ----------
const font = (fam, f, wgt) => `@font-face{font-family:'${fam}';src:url('file://${path.join(ROOT, "brand/fonts", f)}');font-weight:${wgt}}`;
const css = () => `${font("Archivo Black", "ArchivoBlack-Regular.ttf", 400)}${font("Plex", "IBMPlexMono-Regular.ttf", 400)}${font("Plex", "IBMPlexMono-Medium.ttf", 500)}${font("Plex", "IBMPlexMono-SemiBold.ttf", 600)}
*{margin:0;padding:0;box-sizing:border-box} html,body{width:${W}px;height:${H}px;background:${C.trame === "none" ? "" : C.trame + ","}${C.noir};overflow:hidden}
.logo{position:absolute;left:60px;top:42px;width:210px;opacity:.88}
.layer{position:absolute;left:0;top:0} .k{position:absolute;color:${C.blanc}}
.titre{font:400 96px/1.05 'Archivo Black'} .titre-m{font:400 52px/1.15 'Archivo Black'} .geant{font:400 190px/1 'Archivo Black';letter-spacing:4px}
.annee{font:400 170px/1 'Archivo Black';color:${C.chiffre}} .valeur{font:400 150px/1 'Archivo Black';color:${C.chiffre}}
.valeur-m{font:400 96px/1 'Archivo Black';color:${C.chiffre}} .valeur-s{font:400 52px/1 'Archivo Black';color:${C.blanc}}
.schema{font:400 110px/1.1 'Archivo Black'} .split{font:400 84px/1 'Archivo Black'} .jalon{font:600 34px/1.3 'Plex'}
.barre-mono{font:500 52px/1.2 'Plex';color:${C.g2};text-decoration:line-through;text-decoration-color:${C.orange};text-decoration-thickness:5px}
.sous{font:500 40px/1.3 'Plex';color:${C.g1};letter-spacing:2px} .lbl{font:600 36px/1.2 'Plex'} .lgd{font:500 36px/1.35 'Plex';color:${C.casse}}
.mono44{font:500 48px/1.3 'Plex'} .mono34{font:500 36px/1.35 'Plex';color:${C.casse}} .gris{color:${C.g2}}
.citation{font:500 54px/1.35 'Plex';color:${C.casse}} .citation-g{font:500 60px/1.3 'Plex';color:${C.blanc}}
.src{font:400 24px/1.3 'Plex';color:${C.g2}} .axe{font:400 24px/1 'Plex';color:${C.g2}} .barre-lbl{font:600 40px/1 'Plex';color:${ENCRE}}
.tag{font:600 22px/1 'Plex';color:${C.g1};border:2px solid ${C.g3};padding:8px 12px;letter-spacing:3px}
.filigrane-mot{font:400 300px/1 'Archivo Black';color:${C.blanc};opacity:.06} .jaune{color:${C.chiffre}} .jaune-t{color:${C.chiffre}} .orange-t{color:${C.orange}} .noir-t{color:${ENCRE}}
.doc{border:2px solid ${C.g3}}
#inserts{position:absolute;left:0;top:0;width:${W}px;height:${H}px}
.insert{position:absolute;inset:0;display:none;align-items:center;justify-content:center;overflow:hidden;
  background:radial-gradient(circle,#D9D9D4 1.6px,transparent 1.8px) 0 0/28px 28px,#F6F6F3}
.insert-orange{background:linear-gradient(135deg,#FFD23F,#FF5A00)}
.ins-txt{position:absolute;left:0;width:${W}px;top:50%;margin-top:-.6em;text-align:center;font:400 150px/1.2 'Archivo Black';color:#0B0B0B;white-space:nowrap;letter-spacing:2px}
.ins-txt span{display:inline-block}
.insert-orange .ins-txt span{clip-path:inset(-20% -5% 0 -5%)}
.ins-echo{color:transparent;-webkit-text-stroke:3px #FF8A00;opacity:.55}
.ins-curseur{display:inline-block;width:.09em;height:.9em;margin-left:.08em;vertical-align:-.08em;background:#FF5A00}
.ins-barre{position:absolute;left:50%;top:calc(50% + 140px);width:160px;height:10px;background:#FF5A00;transform-origin:center}
.insert-orange .ins-barre{background:#0B0B0B}
.voile{position:absolute;inset:0;background:${C.noir}}`;

const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
// La page est écrite hors dépôt (dossier temporaire) puis ouverte en file:// pour que polices, logo et captures se chargent.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "lukoji32-"));
async function ouvrir(html) { const f = path.join(TMP, "page.html"); fs.writeFileSync(f, html); await page.goto("file://" + f, { waitUntil: "load" }); }
const inter = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const controle = [];
// Mode animation (atelier 3.5) : ANIM = fichier {plan: durée_s}, FRAMES = dossier des images, SCENES = plans à rendre (parallélisme).
const ANIM = process.env.ANIM ? JSON.parse(fs.readFileSync(process.env.ANIM, "utf8")) : null;
const FPS_ANIM = 30;
const MOTEUR = fs.readFileSync(path.join(HERE, "moteur_anim.js"), "utf8");
// (le filtre ne retire rien de SPEC : certains plans reprennent le texte d'un autre plan, ex. SC-27 ← SC-22)
const GARDER = ANIM && process.env.SCENES ? new Set(process.env.SCENES.split(",")) : null;
async function animer(s) {
  const e = ANIM[s.id];
  if (e === undefined || s.id === "SC-38") return;
  const duree = typeof e === "number" ? e : e.duree, inserts = typeof e === "number" ? [] : e.inserts || [];
  const dir = path.join(process.env.FRAMES, s.id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  await page.addScriptTag({ content: MOTEUR });
  await page.evaluate(([d, ins]) => LK.init(d, ins), [duree, inserts]);
  const n = Math.max(1, Math.round(duree * FPS_ANIM));
  const alpha = s.id === "SC-50" || !!s.video;
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => LK.render(t), i / FPS_ANIM);
    const nom = path.join(dir, String(i).padStart(5, "0") + (alpha ? ".png" : ".jpg"));
    await page.screenshot(alpha ? { path: nom, omitBackground: true } : { path: nom, type: "jpeg", quality: 92 });
  }
  fs.writeFileSync(path.join(dir, "evenements.json"), JSON.stringify(await page.evaluate(() => LK.events())));
  console.log(s.id, n, "images");
}
const THEMES_A_RENDRE = (process.env.THEMES || "sombre,chaine").split(",");
for (const theme of THEMES_A_RENDRE) {
Object.assign(C, THEMES[theme]);
fs.mkdirSync(path.join(OUT, theme), { recursive: true });
for (const s of SPEC.scenes) {
  if (GARDER && !GARDER.has(s.id)) continue;
  const f = P[s.id];
  if (!f) throw new Error(`gabarit manquant : ${s.id}`);
  const logo = AVEC_LOGO ? `<img class="logo" src="file://${path.join(ROOT, "brand/originals", C.logo)}">` : "";
  await ouvrir(`<!doctype html><html><head><meta charset="utf-8"><style>${css()}</style></head><body><div id="scene" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px">${f()}</div>${logo}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  if (ANIM) { await animer(s); continue; }
  const boxes = await page.$$eval(".k", els => els.map(e => { const r = e.getBoundingClientRect(); const t = e.textContent; return { t, x: r.x, y: r.y, w: r.width, h: r.height }; }));
  // pour les blocs de texte, mesurer l'étendue réelle du texte (et non la largeur de la boîte)
  const txtBoxes = await page.$$eval(".k", els => els.map(e => { const rg = document.createRange(); rg.selectNodeContents(e); const r = e.textContent ? rg.getBoundingClientRect() : e.getBoundingClientRect(); return { t: e.textContent, x: r.x, y: r.y, w: r.width, h: r.height }; }));
  const pb = [];
  txtBoxes.forEach((b, i) => {
    if (/BANQUE \?/.test(b.t) && boxes[i] && s.id === "SC-23") return; // filigrane volontaire (rappel de l'écran précédent)
    if (inter(b, FILIGRANE)) pb.push(`zone filigrane : ${b.t || "élément"}`);
    if (inter(b, RESERVE)) pb.push(`réserve bas droit : ${b.t || "élément"}`);
    if (b.x < ML - 1 || b.x + b.w > W - MR + 1 || b.y < MT - 1 || b.y + b.h > YMAX + 1) pb.push(`hors zone sûre : ${b.t || "élément"}`);
  });
  await page.screenshot({ path: path.join(OUT, theme, `${s.id}.png`), omitBackground: s.id === "SC-50" || !!s.video });
  controle.push({ theme, scene: s.id, fichier: `plans/${theme}/${s.id}.png`, problemes: pb });
  console.log(theme, s.id, pb.length ? "⚠ " + pb.join(" | ") : "ok");
}
}
if (ANIM) { await browser.close(); fs.rmSync(TMP, { recursive: true, force: true }); process.exit(0); }
// planche contact
await page.setViewportSize({ width: 1920, height: 1500 });
for (const theme of THEMES_A_RENDRE) {
const vign = SPEC.scenes.map(s => `<figure><img src="file://${path.join(OUT, theme, s.id + ".png")}"><figcaption>${s.id}</figcaption></figure>`).join("");
await ouvrir(`<!doctype html><html><head><meta charset="utf-8"><style>${font("Plex", "IBMPlexMono-Medium.ttf", 500)}
body{margin:0;background:#1a1a1a;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:8px;width:1920px;box-sizing:border-box}
figure{margin:0} img{width:100%;display:block;outline:1px solid #333} figcaption{font:500 16px 'Plex';color:#BDBDBD;padding:3px 0}</style></head><body>${vign}</body></html>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(process.env.OUT ? OUT : P32, `planche_contact_${theme}.png`), fullPage: true });
}
await browser.close();
fs.rmSync(TMP, { recursive: true, force: true });
fs.writeFileSync(SORTIE_CTRL, JSON.stringify(controle, null, 1));
console.log(`${controle.length} plans rendus · ${controle.filter(c => c.problemes.length).length} avec alerte de cadrage`);
