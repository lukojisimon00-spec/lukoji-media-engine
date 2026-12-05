// Rendu image par image de la vidéo longue n° 3 (Playwright / Chromium) : node rendre_images.mjs <dossier> <première> <dernière exclue> [instants…]
// Le processus qui rend l'image 0 écrit aussi _clips/anim_infos.json (effets sonores déclarés, fonds sombres, durée).
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const [out, a, b] = [path.resolve(process.argv[2]), +process.argv[3], +process.argv[4]];
const instants = process.argv.slice(5).map(Number);   // mode contrôle : quelques instants seulement (en secondes)
const FPS = 30;
fs.mkdirSync(out, { recursive: true });
const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const vide = path.join(out, `_page_${a}.htm`);
fs.writeFileSync(vide, `<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>`);
await page.goto("file://" + vide);
await page.evaluate(([b, f]) => { window.BASE = b; window.FONTS = f; }, ["file://" + HERE, "file://" + path.join(ROOT, "brand/fonts")]);
await page.evaluate(d => { window.DRAPEAUX = d; }, "file://" + path.join(ROOT, "research/production/3_2/outils/node_modules/flag-icons/flags/4x3"));
await page.addScriptTag({ path: path.join(HERE, "cartes.js") });
await page.addScriptTag({ path: path.join(ROOT, "research/production/commun/carte_lukoji.js") });
await page.addScriptTag({ path: path.join(HERE, "anim_vl03.js") });
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
});
if (a === 0 && !instants.length) {
  const infos = await page.evaluate(() => ({ sfx: window.SFX, sombres: window.SOMBRES, duree: window.DUREE }));
  fs.writeFileSync(path.join(HERE, "_clips/anim_infos.json"), JSON.stringify(infos));
}
const liste = instants.length ? instants.map(s => Math.round(s * FPS)) : Array.from({ length: b - a }, (_, i) => a + i);
for (const f of liste) {
  await page.evaluate(t => window.LK(t), f / FPS);
  await page.screenshot({ path: path.join(out, `f_${String(f).padStart(5, "0")}.jpg`), type: "jpeg", quality: 90 });
}
fs.rmSync(vide);
await browser.close();
