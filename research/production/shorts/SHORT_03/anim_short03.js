// Short n° 3 « Un live, ce n'est pas une émission : c'est une boutique ouverte » — animation verticale 1080 × 1920, déterministe.
// window.LK(t) dessine l'état exact de l'image à l'instant t (secondes), calé sur la voix off (transcription mot à mot).
// Même moteur et même charte que les Shorts n° 1 et 2. Modèle de motion design : la vidéo de marque Supahub (référence de
// l'utilisateur) : typographie cinétique floue → nette, écrans d'application en cartes, pastilles, compteurs, clics.
(function () {
  const B = window.BASE, F = window.FONTS;
  const W = 1080, H = 1920;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const P = (t, a, d) => cl((t - a) / d);
  const oC = x => 1 - Math.pow(1 - x, 3);
  const oB = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const ioC = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const $ = id => document.getElementById(id);
  const rnd = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(2026);
  const IMG = n => `${B}/medias/${n}`;
  const GR = "linear-gradient(135deg,#FFD23F,#FF5A00)";

  // ------------------------------------------------------------------ styles
  const css = `
@font-face{font-family:AB;src:url('${F}/ArchivoBlack-Regular.ttf')}
@font-face{font-family:PX;src:url('${F}/IBMPlexMono-SemiBold.ttf');font-weight:600}
@font-face{font-family:PX;src:url('${F}/IBMPlexMono-Bold.ttf');font-weight:700}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#F6F6F3;--ink:#0B0B0B}
.a{position:absolute}
#fond{inset:0;background:radial-gradient(circle,#DADAD4 2.2px,transparent 2.6px) 0 0/34px 34px,#F6F6F3}
#douce{left:-300px;right:-300px;bottom:-620px;height:1200px;background:radial-gradient(closest-side,rgba(255,170,40,.32),rgba(255,170,40,0))}
#nuit{inset:0;background:radial-gradient(circle,#1A1A1A 2.2px,transparent 2.6px) 0 0/34px 34px,#0B0B0B}
#lueur{left:-300px;right:-300px;bottom:-560px;height:1250px;background:radial-gradient(closest-side,rgba(255,90,0,.62),rgba(255,60,0,0))}
#stage{inset:0;transform-origin:50% 45%}
.sc{position:absolute;inset:0;display:none}
.t{font-family:AB;text-transform:uppercase;line-height:1.0;text-align:center;color:var(--ink);left:40px;right:40px}
.m{font-family:PX;font-weight:600;letter-spacing:5px;text-transform:uppercase}
.w{display:inline-block;white-space:pre;will-change:transform,filter}
.g{background:${GR};-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 4px}
.lum{text-shadow:0 0 28px rgba(255,110,0,.55),0 0 2px rgba(255,255,255,.4)}
.carte{background:#fff;border-radius:28px;box-shadow:0 24px 60px rgba(11,11,11,.18);overflow:hidden}
.ph{background:#0B0B0B;border-radius:66px;padding:20px;box-shadow:0 40px 90px rgba(11,11,11,.35)}
.ecran{width:100%;height:100%;border-radius:48px;overflow:hidden;position:relative;background:#EDEDE8}
.pill{border-radius:999px;font-family:AB;text-transform:uppercase;display:flex;align-items:center;justify-content:center;gap:22px}
.tr{fill:none;stroke-linecap:round;stroke-linejoin:round}
img{display:block}
`;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
  document.body.innerHTML = `<div id="fond" class="a"></div><div id="douce" class="a"></div><div id="nuit" class="a"></div><div id="lueur" class="a"></div><div id="stage" class="a"></div>`;
  const stage = $("stage");

  // ------------------------------------------------------------------ outils
  function scene(id) { const d = document.createElement("div"); d.id = id; d.className = "sc"; stage.appendChild(d); return d; }
  function add(parent, html) { parent.insertAdjacentHTML("beforeend", html); return parent.lastElementChild; }
  // bloc de texte mot à mot : lignes = [[taille, [[mot, t, classe], ...], classeLigne?], ...]
  function bloc(parent, top, lignes, extra = "") {
    const d = add(parent, `<div class="a t ${extra}" style="top:${top}px"></div>`);
    const ws = [];
    for (const [sz, mots, lc] of lignes) {
      const l = document.createElement("div");
      l.style.fontSize = sz + "px";
      l.style.marginBottom = Math.round(sz * 0.06) + "px";
      if (lc) l.className = lc;
      mots.forEach(([tx, ti, c], i) => {
        const s = document.createElement("span");
        s.className = "w " + (c || "");
        s.textContent = tx;
        l.appendChild(s);
        if (i < mots.length - 1) l.appendChild(document.createTextNode(" "));
        ws.push({ s, ti });
      });
      d.appendChild(l);
    }
    return { d, ws };
  }
  function motsR(b, t, dur = 0.42, dy = 46, bl = 18) {
    for (const { s, ti } of b.ws) {
      const k = P(t, ti - 0.06, dur);
      s.style.opacity = k;
      s.style.filter = k < 1 ? `blur(${((1 - k) * bl).toFixed(2)}px)` : "none";
      s.style.transform = `translateY(${((1 - oC(k)) * dy).toFixed(1)}px) scale(${(0.86 + 0.14 * oB(k)).toFixed(3)})`;
    }
  }
  // sortie floue d'un élément (q de 0 à 1)
  function sortie(el, q, base = "", dy = -70) {
    el.style.opacity = 1 - q;
    el.style.filter = q > 0 ? `blur(${(q * 26).toFixed(1)}px)` : "none";
    el.style.transform = `${base} translateY(${(q * dy).toFixed(1)}px) scale(${(1 + q * 0.06).toFixed(3)})`;
  }
  function entree(el, k, base = "", dy = 60) {
    el.style.opacity = k;
    el.style.filter = k < 1 ? `blur(${((1 - k) * 22).toFixed(1)}px)` : "none";
    el.style.transform = `${base} translateY(${((1 - oC(k)) * dy).toFixed(1)}px) scale(${(0.9 + 0.1 * oB(k)).toFixed(3)})`;
  }
  // traits SVG (pathLength = 1)
  function traces(el, k) { el.querySelectorAll(".tr").forEach(p => { p.style.strokeDasharray = "1 1"; p.style.strokeDashoffset = (1 - k).toFixed(4); }); }
  const montre = (sc, t, a, b) => { const on = t >= a && t < b; sc.style.display = on ? "block" : "none"; return on; };
  const curseur = `<svg width="86" height="100" viewBox="0 0 43 50"><path d="M3 2 L3 38 L12 30 L18 45 L25 42 L19 28 L31 28 Z" fill="#fff" stroke="#0B0B0B" stroke-width="3" stroke-linejoin="round"/></svg>`;


  // ------------------------------------------------------------------ éléments communs
  // texte en écho (contours répétés, référence « tutoriel YouTube ») : copies sous le mot, qui s'effacent
  function echo(parent, top, txt, size, couleur = "#fff") {
    return [1, 2, 3].map(i => add(parent, `<div class="a t" style="top:${top + i * size * 0.88}px;font-size:${size}px;color:transparent;-webkit-text-stroke:3px ${couleur};opacity:0">${txt}</div>`));
  }
  function echoR(cs, t, t0) { cs.forEach((c, i) => { const k = P(t, t0 + 0.08 * (i + 1), 0.4); c.style.opacity = (k * (0.55 - i * 0.15)).toFixed(3); c.style.transform = `translateY(${(-40 * (1 - oC(k))).toFixed(1)}px)`; }); }
  const ETOILES = n => `<span style="color:#FFB020;letter-spacing:2px">${"★".repeat(n)}</span>`;
  // barre de recherche (verre, lueur orange) : retourne l'élément ; le texte va dans .q
  function barre(parent, top, sombre = true) {
    return add(parent, `<div class="a" style="left:70px;top:${top}px;width:940px;height:130px;border-radius:65px;background:${sombre ? "rgba(255,255,255,.08)" : "#fff"};border:3px solid ${sombre ? "rgba(255,255,255,.75)" : "#0B0B0B"};box-shadow:0 0 50px rgba(255,120,0,.35);display:flex;align-items:center;padding:0 40px;gap:26px">
      <svg width="50" height="50" viewBox="0 0 54 54"><circle cx="22" cy="22" r="16" fill="none" stroke="${sombre ? "#fff" : "#0B0B0B"}" stroke-width="6"/><path d="M34 34 L50 50" stroke="${sombre ? "#fff" : "#0B0B0B"}" stroke-width="7" stroke-linecap="round"/></svg>
      <div style="flex:1;white-space:nowrap"><span class="q" style="font-family:PX;font-weight:600;font-size:40px;color:${sombre ? "#fff" : "#0B0B0B"}"></span><span class="caret" style="display:inline-block;width:4px;height:46px;background:#FF8A00;vertical-align:middle;margin-left:4px"></span></div></div>`);
  }
  function taper(b, txt, t, a, d) {
    b.querySelector(".q").textContent = txt.slice(0, Math.floor(txt.length * P(t, a, d)));
    b.querySelector(".caret").style.opacity = Math.floor(t * 3) % 2 ? 1 : 0.15;
  }
  function telephone(parent, x, y, w, h, contenu = "") {
    return add(parent, `<div class="a ph" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="ecran">${contenu}</div></div>`);
  }
  function onde(parent) { return add(parent, `<div class="a" style="left:0;top:0;width:10px;height:10px;border-radius:50%;border:6px solid #FF5A00;display:none"></div>`); }
  function ondeR(el, t, t0, cx, cy, rmax = 300) {
    const r = P(t, t0, 0.6), rr = 20 + rmax * oC(r);
    el.style.display = r > 0 && r < 1 ? "block" : "none";
    el.style.width = el.style.height = 2 * rr + "px"; el.style.left = cx - rr + "px"; el.style.top = cy - rr + "px"; el.style.opacity = 1 - r;
  }
  function pop(el, k, base = "") {
    el.style.opacity = Math.min(1, k * 2);
    el.style.transform = `${base} scale(${(0.3 + 0.7 * oB(k)).toFixed(3)})`;
    el.style.filter = k < 1 ? `blur(${((1 - k) * 10).toFixed(1)}px)` : "none";
  }

  // ------------------------------------------------------------------ éléments propres au Short n° 3
  const OEIL = `<svg width="34" height="24" viewBox="0 0 34 24"><path d="M2 12 C8 2 26 2 32 12 C26 22 8 22 2 12 Z" fill="none" stroke="#fff" stroke-width="3.5"/><circle cx="17" cy="12" r="5" fill="#fff"/></svg>`;
  // téléphone en direct : pastille « EN DIRECT », compteur de spectateurs (#<p>vu), chrono (#<p>ch), zone d'écran (#<p>sc)
  function liveTel(parent, x, y, w, h, p, fond = "linear-gradient(180deg,#3a3a3a,#161616)") {
    return telephone(parent, x, y, w, h, `<div id="${p}sc" class="a" style="inset:0;background:${fond}"></div>
      <div class="a" style="left:22px;top:26px;display:flex;gap:10px;align-items:center">
        <div class="pill" style="height:44px;padding:0 16px;gap:8px;background:#E8202A;color:#fff;font-size:22px"><span id="${p}pt" style="width:12px;height:12px;border-radius:50%;background:#fff;display:inline-block"></span>EN DIRECT</div>
        <div class="pill" style="height:44px;padding:0 14px;gap:8px;background:rgba(0,0,0,.55);color:#fff;font-family:PX;font-weight:700;font-size:24px">${OEIL}<span id="${p}vu">0</span></div></div>
      <div id="${p}ch" class="a" style="right:22px;top:30px;font-family:PX;font-weight:700;font-size:24px;color:#fff;background:rgba(0,0,0,.55);padding:6px 12px;border-radius:10px">00:00</div>`);
  }
  function liveR(p, t, vu, t0) {
    $(`${p}pt`).style.opacity = Math.floor(t * 2.5) % 2 ? 1 : 0.25;
    $(`${p}vu`).textContent = vu;
    const s = Math.max(0, Math.floor(t - t0));
    $(`${p}ch`).textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }
  // vendeur stylisé (silhouette), sans visage
  const VENDEUR = (c = "#FFD23F") => `<svg width="260" height="300" viewBox="0 0 260 300"><circle cx="130" cy="80" r="56" fill="${c}"/><path d="M20 300 C20 190 60 150 130 150 C200 150 240 190 240 300 Z" fill="${c}"/></svg>`;
  const badge = (parent, n) => add(parent, `<div class="a" style="left:70px;top:230px;width:130px;height:130px;border-radius:50%;background:${GR};display:flex;align-items:center;justify-content:center;font-family:AB;font-size:84px;color:#0B0B0B;box-shadow:0 18px 40px rgba(255,90,0,.35)">${n}</div>`);
  function badgeR(el, t, t0) { pop(el, P(t, t0, 0.4), `rotate(${(-8 * (1 - P(t, t0, 0.5))).toFixed(1)}deg)`); }
  const bulle = (parent, x, y, w, html, sombre) => add(parent, `<div class="a" style="left:${x}px;top:${y}px;width:${w}px;padding:16px 22px;border-radius:24px;background:${sombre ? "#0B0B0B" : "#fff"};color:${sombre ? "#fff" : "#0B0B0B"};font-family:PX;font-weight:600;font-size:26px;line-height:1.3;box-shadow:0 10px 26px rgba(0,0,0,.28)">${html}</div>`);

  // ================================================================== S1 — accroche (0 → 4,3 s), fond sombre
  const s1 = scene("s1");
  const direct1 = add(s1, `<div class="a pill" style="left:330px;top:230px;width:420px;height:110px;background:#E8202A;color:#fff;font-size:52px;box-shadow:0 0 60px rgba(232,32,42,.6)"><span id="pt1" style="width:26px;height:26px;border-radius:50%;background:#fff;display:inline-block"></span>EN DIRECT</div>`);
  const s1a = bloc(s1, 400, [[80, [["UN", 0.0], ["LIVE,", 0.18, "g"]]], [64, [["CE", 0.58], ["N'EST", 1.04], ["PAS", 1.22], ["UNE", 1.58]]]], "lum");
  const tv1 = add(s1, `<div class="a" style="left:0;right:0;top:620px;text-align:center"><div style="display:inline-block;position:relative">
    <svg width="560" height="400" viewBox="0 0 560 400"><rect x="20" y="20" width="520" height="320" rx="30" fill="none" stroke="#fff" stroke-width="14"/><path d="M200 395 H360 M280 340 V395" stroke="#fff" stroke-width="14" stroke-linecap="round"/>
    <path d="M240 130 L340 180 L240 230 Z" fill="#fff"/></svg>
    <div style="font-family:AB;font-size:110px;color:#fff;margin-top:10px">ÉMISSION</div>
    <svg class="a" style="left:-30px;top:420px" width="620" height="130"><path class="tr" pathLength="1" d="M10 80 L610 50" stroke="#FF5A00" stroke-width="22"/></svg></div></div>`);
  const s1b = bloc(s1, 1260, [[70, [["C'EST", 2.56], ["UNE", 2.98]]], [118, [["BOUTIQUE", 3.22, "g"]]], [118, [["OUVERTE.", 3.76, "g"]]]], "lum");
  const enseigne1 = add(s1, `<div class="a pill" style="left:370px;top:1700px;width:340px;height:100px;background:#2BB24C;color:#fff;font-size:50px">OUVERT</div>`);
  function S1(t) {
    if (!montre(s1, t, 0, 4.32)) return;
    pop(direct1, P(t, 0.0, 0.4));
    $("pt1").style.opacity = Math.floor(t * 2.5) % 2 ? 1 : 0.25;
    direct1.style.boxShadow = `0 0 ${(50 + 25 * Math.sin(t * 6)).toFixed(1)}px rgba(232,32,42,.7)`;
    motsR(s1a, t);
    entree(tv1, P(t, 0.9, 0.45), "", 60);
    traces(tv1, oC(P(t, 2.3, 0.3)));
    const f = P(t, 2.45, 0.4);
    if (f) { tv1.style.opacity = 1 - 0.75 * f; tv1.style.filter = `grayscale(1) blur(${(f * 6).toFixed(1)}px)`; tv1.style.transform = `translateY(${(-120 * oC(f)).toFixed(1)}px) scale(${(1 - 0.25 * oC(f)).toFixed(3)})`; }
    motsR(s1b, t, 0.36, 50, 18);
    pop(enseigne1, P(t, 3.8, 0.4));
    sortie(s1, P(t, 4.1, 0.22));
  }

  // ================================================================== S2 — le vendeur lance un live et attend (4,25 → 11,3 s), fond clair
  const s2 = scene("s2");
  const s2a = bloc(s2, 200, [[56, [["ET", 4.4], ["POURTANT,", 4.82]], "m"], [76, [["BEAUCOUP", 5.12], ["DE", 5.72], ["VENDEURS", 5.92]]], [76, [["LANCENT", 6.28], ["UN", 6.8], ["LIVE…", 6.92, "g"]]]]);
  const s2b = bloc(s2, 200, [[60, [["ET…", 7.22]], "m"], [140, [["ATTENDENT.", 7.9, "g"]]]]);
  const tel2 = liveTel(s2, 290, 600, 500, 1000, "l2");
  add($("l2sc"), `<div id="vend2" class="a" style="left:120px;top:470px">${VENDEUR()}</div><div class="a" style="left:0;right:0;top:760px;height:240px;background:#5a3d28"></div>`);
  const sab2 = add(s2, `<svg class="a" style="left:830px;top:640px" width="150" height="200" viewBox="0 0 150 200"><path d="M20 10 H130 M20 190 H130" stroke="#0B0B0B" stroke-width="12" stroke-linecap="round"/>
    <path d="M35 15 C35 80 115 80 115 100 C115 120 35 120 35 185 H115 C115 120 35 120 35 100 C35 80 115 80 115 15 Z" fill="#fff" stroke="#0B0B0B" stroke-width="8" stroke-linejoin="round"/>
    <path id="sable2" d="M55 160 L95 160 L75 140 Z" fill="#FF8A00"/></svg>`);
  const bul2 = bulle(s2, 120, 1080, 520, `<span id="bj2"></span>`, false);
  const BJ = [["Bonjour,", 8.86], [" bonjour…", 9.62], [" on", 10.1], [" attend", 10.18], [" encore", 10.32], [" un", 10.56], [" peu.", 10.74]];
  function S2(t) {
    if (!montre(s2, t, 4.25, 11.33)) return;
    s2.style.opacity = P(t, 4.25, 0.2);
    motsR(s2a, t); sortie(s2a.d, P(t, 7.05, 0.2));
    motsR(s2b, t, 0.36, 50, 18);
    entree(tel2, P(t, 6.3, 0.5), "", 200);
    liveR("l2", t, t < 10.7 ? 2 : 1, 6.8 - 3);
    $("vend2").style.transform = `translateY(${(6 * Math.sin(t * 2)).toFixed(1)}px) rotate(${(t > 8.8 && t < 10.8 ? 3 * Math.sin(t * 9) : 0).toFixed(1)}deg)`;
    const ks = P(t, 7.9, 0.4);
    sab2.style.opacity = ks; sab2.style.transform = `rotate(${(180 * ioC(P((t - 7.9) % 1.6, 1.0, 0.5)) + (t > 9.5 ? 180 : 0)).toFixed(1)}deg) scale(${(0.6 + 0.4 * oB(ks)).toFixed(3)})`;
    entree(bul2, P(t, 8.8, 0.35), "", 40);
    $("bj2").textContent = BJ.filter(([, a]) => t >= a - 0.05).map(([m]) => m).join("");
    sortie(s2, P(t, 11.1, 0.22));
  }

  // ================================================================== S3 — les clients entrent… et ressortent (11,3 → 14,7 s), fond sombre
  const s3 = scene("s3");
  const s3a = bloc(s3, 200, [[56, [["PENDANT", 11.38], ["CE", 11.68], ["TEMPS,", 11.84]], "m"], [84, [["LES", 12.12], ["CLIENTS", 12.2], ["ENTRENT…", 12.46]]], [110, [["ET", 12.92], ["RESSORTENT.", 13.62, "g"]]]], "lum");
  const tel3 = liveTel(s3, 290, 660, 500, 1000, "l3");
  add($("l3sc"), `<div class="a" style="left:120px;top:470px">${VENDEUR()}</div><div class="a" style="left:0;right:0;top:760px;height:240px;background:#5a3d28"></div>`);
  const COUL = ["#FFD23F", "#FF8A00", "#fff", "#FF5A00", "#FFB020", "#fff", "#FFD23F", "#FF8A00"];
  const gens3 = COUL.map((c, i) => add(s3, `<svg class="a" style="left:0;top:0" width="90" height="110" viewBox="0 0 90 110"><circle cx="45" cy="30" r="24" fill="${c}"/><path d="M5 110 C5 70 20 58 45 58 C70 58 85 70 85 110 Z" fill="${c}"/></svg>`));
  function S3(t) {
    if (!montre(s3, t, 11.28, 14.72)) return;
    s3.style.opacity = P(t, 11.28, 0.15);
    motsR(s3a, t);
    entree(tel3, P(t, 11.35, 0.4), "", 120);
    const entres = gens3.filter((_, i) => t > 12.6 + i * 0.07 && t < 13.62 + i * 0.05).length;
    liveR("l3", t, 1 + entres, 11.3 - 6);
    gens3.forEach((g, i) => {
      const ke = ioC(P(t, 12.4 + i * 0.07, 0.4)), ks = ioC(P(t, 13.55 + i * 0.05, 0.45));
      const y0 = 1700 - (i % 3) * 60, yi = 900 + (i % 4) * 110;
      const x = lerp(-120 + (i % 2) * 40, 330 + (i % 4) * 90, ke) + lerp(0, 900, ks), y = lerp(y0, yi, ke) + lerp(0, 700 - i * 60, ks);
      g.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1 - 0.35 * ke + 0.35 * ks).toFixed(3)})`;
      g.style.opacity = ke > 0 ? 1 - ks * ks : 0;
    });
    sortie(s3, P(t, 14.5, 0.22));
  }

  // ================================================================== S4 — « Alors, trois règles. » (14,7 → 16,4 s), fond sombre
  const s4 = scene("s4");
  const s4a = bloc(s4, 330, [[70, [["ALORS,", 14.84]], "m"]], "lum");
  const trois = add(s4, `<div class="a t g" style="top:520px;font-size:640px;line-height:1">3</div>`);
  const s4b = bloc(s4, 1240, [[150, [["RÈGLES.", 15.8]]]], "lum");
  const ondes4 = [0, 1].map(() => onde(s4));
  function S4(t) {
    if (!montre(s4, t, 14.68, 16.42)) return;
    s4.style.opacity = P(t, 14.68, 0.12);
    motsR(s4a, t);
    const k = P(t, 15.55, 0.4);
    trois.style.opacity = Math.min(1, k * 3);
    trois.style.transform = `scale(${(2.2 - 1.2 * oB(k)).toFixed(3)}) rotate(${(-12 * (1 - oC(k))).toFixed(1)}deg)`;
    trois.style.filter = k < 1 ? `blur(${((1 - k) * 20).toFixed(1)}px) drop-shadow(0 0 40px rgba(255,110,0,.7))` : "drop-shadow(0 0 40px rgba(255,110,0,.7))";
    ondes4.forEach((o, i) => ondeR(o, t, 15.75 + i * 0.25, 540, 860, 520));
    motsR(s4b, t, 0.34, 50, 16);
    sortie(s4, P(t, 16.2, 0.22));
  }

  // ================================================================== S5 — règle 1 : annoncez votre live (16,4 → 21,85 s), fond clair
  const s5 = scene("s5");
  const b5 = badge(s5, 1);
  const s5a = bloc(s5, 240, [[78, [["ANNONCEZ", 17.3]]], [62, [["VOTRE", 17.7], ["LIVE", 17.82, "g"]]], [62, [["À", 18.16], ["L'AVANCE.", 18.46, "g"]]]]);
  s5a.d.style.left = "230px"; s5a.d.style.textAlign = "left";
  const affiche5 = add(s5, `<div class="a carte" style="left:250px;top:620px;width:580px;height:800px;background:#0B0B0B;border:8px solid #fff">
    <div class="a pill" style="left:36px;top:36px;height:64px;padding:0 24px;background:#E8202A;color:#fff;font-size:34px">● LIVE</div>
    <div class="a" style="left:36px;top:130px;font-family:AB;font-size:84px;line-height:.95;color:#fff">CE SOIR<br><span class="g" style="padding:0">20 H</span></div>
    <div class="a" style="left:60px;right:60px;top:360px;height:340px;border-radius:24px;background:#fff;overflow:hidden"><img src="${IMG("eau.jpg")}" style="width:100%;height:100%;object-fit:contain"></div>
    <div class="a m" style="left:0;right:0;bottom:34px;text-align:center;color:#FFD23F;font-size:28px">NOUVEL ARRIVAGE</div></div>`);
  const notifs5 = ["Rappel : live ce soir 20 h", "Ne manquez pas le live !", "Plus que 10 min…"].map((m, i) => add(s5, `<div class="a carte" style="left:${[60, 520, 120][i]}px;top:${[1450, 1530, 1640][i]}px;width:480px;height:96px;display:flex;align-items:center;gap:16px;padding:0 22px;border-radius:24px">
    <div style="width:56px;height:56px;border-radius:14px;background:${GR};display:flex;align-items:center;justify-content:center"><svg width="30" height="32" viewBox="0 0 30 32"><path d="M15 3 C8 3 6 9 6 14 V21 L3 25 H27 L24 21 V14 C24 9 22 3 15 3 Z M11 28 A4 4 0 0 0 19 28" fill="#0B0B0B"/></svg></div>
    <div style="font-family:PX;font-weight:700;font-size:24px;color:#0B0B0B">${m}</div></div>`));
  const s5b = bloc(s5, 330, [[60, [["UNE", 19.24], ["BOUTIQUE", 19.3], ["QUI", 19.64], ["OUVRE", 19.76]]], [60, [["SANS", 20.0], ["PRÉVENIR…", 20.24]]]]);
  let ray5 = "";
  for (let i = 0; i < 8; i++) ray5 += `<rect x="${30 + i * 55}" y="40" width="55" height="80" fill="${["#FF5A00", "#FFD23F"][i % 2]}"/>`;
  const shop5 = add(s5, `<div class="a" style="left:290px;top:620px;width:500px;height:560px"><svg width="500" height="520" viewBox="0 0 500 520">${ray5}
    <path d="M50 120 L50 470 L450 470 L450 120" fill="#fff" stroke="#0B0B0B" stroke-width="8"/>
    <rect x="90" y="190" width="200" height="180" rx="10" fill="#EDEDE8" stroke="#0B0B0B" stroke-width="6"/>
    <rect x="330" y="230" width="90" height="240" fill="#EDEDE8" stroke="#0B0B0B" stroke-width="6"/></svg></div>`);
  const vide5 = add(s5, `<div class="a t" style="top:1250px"><div style="font-size:130px">RESTE <span class="g">VIDE.</span></div><div class="m" style="font-size:40px;margin-top:20px;color:#9A9A93">0 CLIENT</div></div>`);
  function S5(t) {
    if (!montre(s5, t, 16.35, 21.88)) return;
    s5.style.opacity = P(t, 16.35, 0.2);
    badgeR(b5, t, 16.5);
    motsR(s5a, t); sortie(s5a.d, P(t, 19.05, 0.2));
    const ka = P(t, 17.75, 0.5);
    affiche5.style.opacity = ka > 0 ? 1 : 0;
    affiche5.style.transform = `translateY(${(-900 * (1 - oB(ka))).toFixed(1)}px) rotate(${(-3 + 6 * (1 - oC(ka))).toFixed(1)}deg)`;
    notifs5.forEach((n, i) => entree(n, P(t, 18.4 + i * 0.22, 0.35), `rotate(${[-2, 2, -1][i]}deg)`, 50));
    const q = P(t, 19.05, 0.3);
    if (q) { sortie(affiche5, q); notifs5.forEach(n => sortie(n, q)); }
    motsR(s5b, t);
    entree(shop5, P(t, 19.3, 0.45), "", 80);
    shop5.style.filter = t > 21.0 ? `grayscale(${P(t, 21.0, 0.3)})` : "none";
    entree(vide5, P(t, 20.95, 0.35), "", 50);
    if (t > 21.0 && t < 21.4) vide5.style.transform += ` translateX(${(14 * Math.sin(t * 90)).toFixed(1)}px)`;
    sortie(s5, P(t, 21.65, 0.22));
  }

  // ================================================================== S6 — règle 2 : montrez le produit (21,85 → 29,4 s), fond clair
  const s6 = scene("s6");
  const b6 = badge(s6, 2);
  const s6a = bloc(s6, 240, [[70, [["MONTREZ", 22.88], ["LE", 23.12]]], [70, [["PRODUIT", 23.26, "g"]]], [46, [["DÈS", 23.64], ["LA", 23.94], ["1RE", 24.08], ["MINUTE.", 24.36]], "m"]]);
  s6a.d.style.left = "230px"; s6a.d.style.textAlign = "left";
  const s6b = bloc(s6, 180, [[84, [["LE", 27.42], ["CLIENT", 27.5], ["VEUT", 27.74]]], [120, [["VOIR,", 27.9, "g"]]], [60, [["PAS", 28.44], ["ATTENDRE.", 28.68]], "m"]]);
  const tel6 = liveTel(s6, 290, 620, 500, 1000, "l6");
  add($("l6sc"), `<div class="a" style="left:110px;top:520px">${VENDEUR()}</div><div class="a" style="left:0;right:0;top:780px;height:220px;background:#5a3d28"></div>
    <div id="prod6" class="a carte" style="left:120px;top:250px;width:220px;height:280px;border-radius:22px;background:#fff"><img src="${IMG("chips_jaunes.jpg")}" style="width:100%;height:100%;object-fit:contain"></div>`);
  const TAGS6 = [["EN MAIN", 25.34, 40, 760], ["DE PRÈS", 26.02, 780, 900], ["EN ACTION", 26.64, 40, 1280]];
  const tags6 = TAGS6.map(([x, , l, y]) => add(s6, `<div class="a pill" style="left:${l}px;top:${y}px;width:${x === "EN ACTION" ? 320 : 260}px;height:96px;font-size:36px;background:#0B0B0B;color:#fff;border:5px solid #FF8A00">${x}</div>`));
  const coeurs6 = [0, 1, 2, 3, 4].map(i => add(s6, `<svg class="a" style="left:${640 + (i % 2) * 50}px;top:1400px" width="60" height="56" viewBox="0 0 70 64"><path d="M35 60 C10 40 2 28 2 17 A15 15 0 0 1 35 12 A15 15 0 0 1 68 17 C68 28 60 40 35 60 Z" fill="#FF5A00" stroke="#fff" stroke-width="4"/></svg>`));
  function S6(t) {
    if (!montre(s6, t, 21.8, 29.42)) return;
    s6.style.opacity = P(t, 21.8, 0.2);
    badgeR(b6, t, 21.92);
    motsR(s6a, t); sortie(s6a.d, P(t, 27.2, 0.2));
    sortie(b6, P(t, 27.2, 0.2));
    motsR(s6b, t, 0.36, 50, 18);
    entree(tel6, P(t, 22.3, 0.5), "", 200);
    liveR("l6", t, 3 + Math.floor(cl((t - 24.5) * 4, 0, 24)), 23.26 - 1);
    const z = ioC(P(t, 24.8, 0.5));
    const pr = $("prod6");
    const act = t > 26.64 ? Math.sin((t - 26.64) * 7) * (1 - P(t, 26.64, 1.4)) : 0;
    pr.style.transform = `translate(${(-60 * z).toFixed(1)}px,${(-80 * z).toFixed(1)}px) scale(${(1 + 0.55 * z + (t > 26.0 ? 0.25 * ioC(P(t, 26.0, 0.4)) : 0)).toFixed(3)}) rotate(${(14 * act).toFixed(1)}deg)`;
    pr.style.boxShadow = z ? `0 0 0 ${(6 * z).toFixed(1)}px #FF8A00, 0 20px 50px rgba(0,0,0,.4)` : "";
    tags6.forEach((g, i) => pop(g, P(t, TAGS6[i][1], 0.35), `rotate(${[-4, 3, -2][i]}deg)`));
    coeurs6.forEach((c, i) => {
      const k = P(t, 27.9 + i * 0.22, 1.1);
      c.style.opacity = k > 0 ? Math.min(1, k * 4) * (1 - P(k, 0.7, 0.3)) : 0;
      c.style.transform = `translate(${(Math.sin(t * 4 + i) * 22).toFixed(1)}px,${(-420 * oC(k)).toFixed(1)}px)`;
    });
    sortie(s6, P(t, 29.2, 0.22));
  }

  // ================================================================== S7 — règle 3 : répondez par leur nom (29,35 → 37,4 s), fond sombre
  const s7 = scene("s7");
  const b7 = badge(s7, 3);
  const s7a = bloc(s7, 240, [[70, [["RÉPONDEZ", 30.66]]], [52, [["AUX", 30.96], ["CLIENTS", 31.14]], "m"], [70, [["PAR", 31.42], ["LEUR", 31.72], ["NOM.", 31.88, "g"]]]], "lum");
  s7a.d.style.left = "230px"; s7a.d.style.textAlign = "left";
  const s7b = bloc(s7, 180, [[72, [["UN", 35.06], ["CLIENT", 35.22], ["QUI", 35.5]]], [72, [["SE", 35.68], ["SENT", 35.84], ["VU,", 36.0, "g"]]], [140, [["ACHÈTE.", 36.3, "g"]]]], "lum");
  const tel7 = liveTel(s7, 290, 600, 500, 1000, "l7");
  add($("l7sc"), `<div class="a" style="left:110px;top:330px;opacity:.85">${VENDEUR()}</div>
    <div class="a carte" style="left:290px;top:120px;width:170px;height:210px;border-radius:18px;background:#fff"><img src="${IMG("chips_vertes.jpg")}" style="width:100%;height:100%;object-fit:contain"></div>
    <div class="a" style="left:0;right:0;bottom:0;height:520px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.75) 35%)"></div>`);
  const COMS = [["Marc", "C'est combien ?", 29.9], ["Aïcha", "Trop beau !", 30.4], ["Grâce", "Il existe en noir ?", 30.9], ["Jo", "Vous livrez à Limete ?", 31.5]];
  const coms7 = COMS.map(([n, m]) => add($("l7sc"), `<div class="a" style="left:20px;width:420px;padding:10px 16px;border-radius:18px;background:rgba(255,255,255,.14);font-family:PX;font-weight:600;font-size:24px;color:#fff;line-height:1.25"><b style="color:#FFD23F">${n}</b> ${m}</div>`));
  const rep7 = bulle(s7, 250, 1330, 600, `<b style="color:#FF8A00">Vous</b> · Merci Grâce ! Oui, il existe en noir.`, false);
  const cmd7 = add(s7, `<div class="a pill" style="left:200px;top:1660px;width:680px;height:120px;font-size:46px;background:${GR};color:#0B0B0B;box-shadow:0 0 50px rgba(255,120,0,.6)">✓ GRÂCE A COMMANDÉ</div>`);
  function S7(t) {
    if (!montre(s7, t, 29.35, 37.42)) return;
    s7.style.opacity = P(t, 29.35, 0.15);
    badgeR(b7, t, 29.5);
    motsR(s7a, t); sortie(s7a.d, P(t, 34.85, 0.2)); sortie(b7, P(t, 34.85, 0.2));
    motsR(s7b, t, 0.36, 50, 18);
    entree(tel7, P(t, 29.6, 0.45), "", 200);
    liveR("l7", t, 14 + Math.floor(cl((t - 30) * 2, 0, 30)), 29.4 - 125);
    // les commentaires montent en pile ; celui de Grâce s'allume à son nom
    const nVis = COMS.filter(([, , a]) => t >= a).length;
    coms7.forEach((c, i) => {
      const k = P(t, COMS[i][2], 0.3);
      c.style.opacity = k;
      c.style.top = (920 - (nVis - 1 - i) * 74 + 20 * (1 - oC(k))).toFixed(1) + "px";
      const h = i === 2 ? P(t, 32.7, 0.25) : 0;
      c.style.background = h ? `rgba(255,138,0,${(0.25 + 0.6 * h).toFixed(2)})` : "rgba(255,255,255,.14)";
      c.style.transform = `scale(${(1 + 0.08 * Math.sin(Math.PI * h)).toFixed(3)})`;
      c.style.boxShadow = h ? "0 0 0 4px #FFD23F" : "none";
    });
    pop(rep7, P(t, 33.55, 0.35));
    pop(cmd7, P(t, 36.3, 0.4));
    sortie(s7, P(t, 37.2, 0.22));
  }

  // ================================================================== S8 — dites comment commander (37,4 → 40,6 s), fond clair
  const s8 = scene("s8");
  const s8a = bloc(s8, 180, [[56, [["ET", 37.58], ["À", 37.68], ["LA", 37.78], ["FIN,", 37.84]], "m"], [74, [["DITES", 38.42], ["CLAIREMENT", 38.56]]], [74, [["COMMENT", 39.08], ["COMMANDER.", 39.56, "g"]]]]);
  const tel8 = liveTel(s8, 290, 560, 500, 1000, "l8");
  add($("l8sc"), `<div class="a" style="left:110px;top:420px">${VENDEUR()}</div><div class="a" style="left:0;right:0;top:720px;height:280px;background:#5a3d28"></div>
    <div class="a carte" style="left:150px;top:140px;width:200px;height:240px;border-radius:18px;background:#fff"><img src="${IMG("biscuits.jpg")}" style="width:100%;height:100%;object-fit:contain"></div>
    <div id="ban8" class="a pill" style="left:24px;right:24px;bottom:40px;height:110px;font-size:32px;white-space:nowrap;background:${GR};color:#0B0B0B">COMMANDEZ ICI →</div>`);
  const pouce8 = add(s8, `<div class="a" style="left:0;top:0;width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.6);border:6px solid #0B0B0B"></div>`);
  const onde8 = onde(s8);
  function S8(t) {
    if (!montre(s8, t, 37.35, 40.62)) return;
    s8.style.opacity = P(t, 37.35, 0.2);
    motsR(s8a, t);
    entree(tel8, P(t, 37.5, 0.45), "", 200);
    liveR("l8", t, 41, 37.4 - 512);
    const kb = P(t, 38.5, 0.4), ban = $("ban8");
    ban.style.transform = `translateY(${(160 * (1 - oB(kb))).toFixed(1)}px) scale(${(1 + 0.04 * Math.sin(t * 7) * kb).toFixed(3)})`;
    const ok = t > 39.62;
    ban.textContent = ok ? "✓ COMMANDE REÇUE" : "COMMANDEZ ICI →";
    ban.style.background = ok ? "#2BB24C" : GR; ban.style.color = ok ? "#fff" : "#0B0B0B";
    const mv = ioC(P(t, 39.0, 0.45));
    pouce8.style.opacity = P(t, 39.0, 0.15) * (1 - P(t, 40.1, 0.2));
    pouce8.style.transform = `translate(${lerp(980, 485, mv).toFixed(1)}px,${lerp(1800, 1395, mv).toFixed(1)}px) scale(${t > 39.56 && t < 39.68 ? 0.85 : 1})`;
    ondeR(onde8, t, 39.56, 540, 1450, 300);
    sortie(s8, P(t, 40.4, 0.22));
  }

  // ================================================================== S9 — votre live est votre vitrine (40,6 → 44,7 s), fond orange
  const s9 = scene("s9");
  const or9 = add(s9, `<div class="a" style="inset:-60px;background:${GR}"></div>`);
  const s9a = bloc(s9, 200, [[80, [["VOTRE", 40.72], ["LIVE", 41.08]]], [60, [["EST", 41.32], ["VOTRE", 41.68]], "m"], [136, [["VITRINE.", 41.88]]]]);
  const vit9 = add(s9, `<div class="a" style="left:140px;top:700px;width:800px;height:620px">
    <svg class="a" width="800" height="120" viewBox="0 0 800 120">${[...Array(10)].map((_, i) => `<rect x="${i * 80}" y="10" width="80" height="100" fill="${i % 2 ? "#0B0B0B" : "#fff"}"/>`).join("")}</svg>
    <div class="a" style="left:30px;right:30px;top:110px;bottom:0;background:#fff;border:12px solid #0B0B0B;display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;padding:24px">
    ${["eau.jpg", "chips_jaunes.jpg", "biscuits.jpg", "chips_vertes.jpg", "digestive.jpg", "eau2.jpg"].map(n => `<div class="p9" style="border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 8px 20px rgba(0,0,0,.15)"><img src="${IMG(n)}" style="width:100%;height:100%;object-fit:contain"></div>`).join("")}</div></div>`);
  const s9b = bloc(s9, 200, [[70, [["ET", 42.82], ["UNE", 42.88], ["VITRINE,", 43.0]]], [130, [["ÇA", 43.52], ["SE", 43.76]]], [130, [["PRÉPARE.", 43.92]]]]);
  const LISTE9 = [["ANNONCER", 43.0], ["MONTRER", 43.3], ["RÉPONDRE", 43.6], ["FAIRE COMMANDER", 43.92]];
  const liste9 = LISTE9.map(([x], i) => add(s9, `<div class="a pill" style="left:${[90, 560, 90, 560][i]}px;top:${[1400, 1400, 1530, 1530][i]}px;width:430px;height:100px;font-size:${i === 3 ? 30 : 36}px;background:#0B0B0B;color:#fff;gap:14px"><span style="color:#FFD23F">✓</span>${x}</div>`));
  function S9(t) {
    if (!montre(s9, t, 40.55, 44.72)) return;
    const r = oC(P(t, 40.55, 0.35));
    or9.style.clipPath = `circle(${(r * 150).toFixed(1)}% at 50% 50%)`;
    motsR(s9a, t); sortie(s9a.d, P(t, 42.6, 0.2));
    entree(vit9, P(t, 41.8, 0.5), "", 80);
    vit9.querySelectorAll(".p9").forEach((p, i) => pop(p, P(t, 41.95 + i * 0.08, 0.35)));
    if (t > 42.6) vit9.style.transform += ` translateY(${(-60 * ioC(P(t, 42.6, 0.4))).toFixed(1)}px) scale(${(1 - 0.12 * ioC(P(t, 42.6, 0.4))).toFixed(3)})`;
    motsR(s9b, t, 0.34);
    liste9.forEach((l, i) => entree(l, P(t, LISTE9[i][1], 0.3), `rotate(${i % 2 ? 1.5 : -1.5}deg)`, 40));
    sortie(s9, P(t, 44.5, 0.22));
  }

  // ================================================================== S10 — LUKOJI, appel à l'action (44,7 → fin), fond clair
  const s10 = scene("s10");
  const s10m = bloc(s10, 240, [[48, [["CHEZ", 44.88]], "m"]]);
  const logo = add(s10, `<img class="a" src="${B}/../../../../brand/originals/horizontal_noir_transparent_2800x800.png" style="left:260px;top:360px;width:560px">`);
  const s10a = bloc(s10, 560, [[78, [["ON", 45.78], ["CRÉE", 45.88], ["VOS", 46.14], ["VIDÉOS", 46.26]]], [160, [["DE", 46.56], ["A", 46.72, "g"], ["À", 46.98], ["Z", 47.16, "g"]]]]);
  const etapes = ["SCRIPT", "VOIX OFF", "MONTAGE", "MOTION DESIGN"].map((x, i) => add(s10, `<div class="a pill" style="left:${[90, 560, 90, 560][i]}px;top:${[940, 940, 1050, 1050][i]}px;width:430px;height:90px;font-size:34px;border:5px solid #0B0B0B;background:#fff;color:#0B0B0B">${x}</div>`));
  const btn10 = add(s10, `<div class="a pill" style="left:70px;top:1200px;width:940px;height:150px;font-size:44px;background:#0B0B0B;color:#fff;box-shadow:0 24px 60px rgba(11,11,11,.3)"></div>`);
  const ENV = `<svg width="62" height="46" viewBox="0 0 62 46"><rect x="3" y="3" width="56" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="6"/><path d="M5 6 L31 26 L57 6" fill="none" stroke="currentColor" stroke-width="6"/></svg>`;
  const cur10 = add(s10, `<div class="a" style="left:0;top:0">${curseur}</div>`);
  const onde10 = onde(s10);
  function S10(t) {
    if (!montre(s10, t, 44.6, 99)) return;
    s10.style.opacity = P(t, 44.6, 0.2);
    motsR(s10m, t, 0.3, 30, 12);
    const kl = P(t, 45.1, 0.55);
    logo.style.opacity = kl; logo.style.filter = kl < 1 ? `blur(${(1 - kl) * 24}px)` : "none";
    logo.style.transform = `scale(${(0.7 + 0.3 * oB(kl) + 0.015 * Math.sin(t * 2)).toFixed(3)})`;
    motsR(s10a, t, 0.34);
    etapes.forEach((e, i) => { entree(e, P(t, 46.6 + i * 0.16, 0.35), "", 50); e.style.transform += ` rotate(${(i % 2 ? 1.5 : -1.5)}deg)`; });
    btn10.style.display = t > 47.7 ? "flex" : "none";
    entree(btn10, P(t, 47.75, 0.35), "", 70);
    const clic = 48.75, ok = t >= clic + 0.08;
    btn10.innerHTML = ok ? `✓ MESSAGE ENVOYÉ` : `${ENV}<span>ÉCRIVEZ-NOUS EN PRIVÉ</span>`;
    btn10.style.background = ok ? GR : "#0B0B0B"; btn10.style.color = ok ? "#0B0B0B" : "#fff";
    btn10.style.transform += ` scale(${((t > clic && t < clic + 0.15) ? 0.95 : 1) * (1 + 0.07 * Math.sin(Math.PI * P(t, clic + 0.08, 0.3)))})`;
    const mv = ioC(P(t, 48.15, 0.55));
    cur10.style.display = t > 48.05 ? "block" : "none";
    cur10.style.transform = `translate(${lerp(1040, 640, mv).toFixed(1)}px,${lerp(1750, 1280, mv).toFixed(1)}px) scale(${t > clic && t < clic + 0.12 ? 0.9 : 1})`;
    cur10.style.opacity = P(t, 48.15, 0.15);
    ondeR(onde10, t, clic, 540, 1275, 420);
  }

  // ================================================================== fond, caméra, rendu
  // fonds sombres : 0 → 4,3 s (accroche), 11,3 → 16,4 s (les clients partent, « 3 règles »), 29,4 → 37,4 s (règle 3)
  function nuitK(t) {
    if (t < 4.15) return 1;
    if (t < 11.2) return 1 - P(t, 4.15, 0.25);
    if (t < 16.3) return P(t, 11.2, 0.2);
    if (t < 29.3) return 1 - P(t, 16.3, 0.25);
    if (t < 37.3) return P(t, 29.3, 0.2);
    return 1 - P(t, 37.3, 0.25);
  }
  window.LK = function (t) {
    const n = nuitK(t);
    $("nuit").style.opacity = n;
    $("lueur").style.opacity = n * (0.85 + 0.15 * Math.sin(t * 1.3));
    $("douce").style.opacity = 1 - n;
    const v = Math.round(lerp(11, 255, n));
    document.body.style.setProperty("--ink", `rgb(${v},${v},${v})`);
    const z = 1.025 + 0.02 * Math.sin(t * 2 * Math.PI / 6.5);
    stage.style.transform = `translate(${(10 * Math.sin(t / 2.9)).toFixed(1)}px,${(8 * Math.cos(t / 2.3)).toFixed(1)}px) scale(${z.toFixed(4)}) rotate(${(0.35 * Math.sin(t / 3.7)).toFixed(3)}deg)`;
    S1(t); S2(t); S3(t); S4(t); S5(t); S6(t); S7(t); S8(t); S9(t); S10(t);
  };
  window.LK_DUREE = 50.0;
})();
