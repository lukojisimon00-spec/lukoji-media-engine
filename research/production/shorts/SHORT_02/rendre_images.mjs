// Rendu image par image du Short n° 2 (Playwright / Chromium) : node rendre_images.mjs <dossier> <première> <dernière exclue>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const [out, a, b] = [process.argv[2], +process.argv[3], +process.argv[4]];
const FPS = 30;
fs.mkdirSync(out, { recursive: true });
const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const vide = path.join(out, `_page_${a}.htm`);
fs.writeFileSync(vide, `<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>`);
await page.goto("file://" + vide);
await page.evaluate(([b, f, y]) => { window.BASE = b; window.FONTS = f; window.YAPED = y; }, ["file://" + HERE, "file://" + path.join(ROOT, "brand/fonts"), "file://" + path.join(HERE, "_clips/yaped")]);
await page.addScriptTag({ path: path.join(HERE, "anim_short02.js") });
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  for (const im of document.querySelectorAll("image")) await new Promise(r => { const x = new Image(); x.onload = x.onerror = r; x.src = im.getAttribute("href"); });
});
for (let f = a; f < b; f++) {
  await page.evaluate(t => window.LK(t), f / FPS);
  // images de la vidéo : attendre qu'elles soient chargées avant la capture
  await page.evaluate(() => Promise.all([...document.images].filter(i => !i.complete).map(i => new Promise(r => { i.onload = i.onerror = r; }))));
  await page.screenshot({ path: path.join(out, `f_${String(f).padStart(5, "0")}.jpg`), type: "jpeg", quality: 92 });
}
fs.rmSync(vide);
await browser.close();
