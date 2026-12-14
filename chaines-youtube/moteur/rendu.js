// Rend des animations HTML (moteur.html ou cartes.html) image par image → .mov avec transparence (qtrle) ou .mp4.
// Usage : node rendu.js taches.json   (liste de {id, page, sortie, duree, alpha, ...paramètres})
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
(async () => {
  const taches = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const nav = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await nav.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  let pageCourante = null;
  for (const t of taches) {
    if (fs.existsSync(t.sortie) && !process.env.TOUT) { console.log('déjà', t.id); continue; }
    if (pageCourante !== t.page) { await page.goto('file://' + t.page); await page.waitForFunction(() => window.pret === true); pageCourante = t.page; }
    await page.evaluate(o => window.prepare(o), t);   // attend polices + données
    const nf = Math.round(t.duree * 30);
    const args = ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-'];
    if (t.alpha && t.sortie.endsWith('.webm'))   // VP9 avec transparence : ~50 fois plus léger que qtrle
      args.push('-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '28', '-deadline', 'realtime', '-cpu-used', '8',
                '-row-mt', '1', '-auto-alt-ref', '0', t.sortie);
    else if (t.alpha) args.push('-c:v', 'qtrle', '-pix_fmt', 'argb', t.sortie);
    else args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', t.sortie);
    const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < nf; i++) {
      await page.evaluate(x => window.frame(x), i / 30);
      const png = await page.screenshot({ omitBackground: !!t.alpha, type: 'png' });
      if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log('ok', t.id, nf, 'images');
  }
  await nav.close();
})();
