// Short n° 2 « Votre client vous cherche… et trouve votre concurrent » — animation verticale 1080 × 1920, déterministe.
// window.LK(t) dessine l'état exact de l'image à l'instant t (secondes), calé sur la voix off (transcription mot à mot).
// Même moteur et même charte que le Short n° 1 (outils repris de SHORT_01/anim_short01.js), styles des références :
// barre de recherche qui se tape, cartes qui se cochent, glitch, cercle orange qui envahit l'écran, curseur qui clique.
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
  // vidéo fournie par l'utilisateur (publicité Yaped) : une image par 1/30 s, source en secondes
  const YAP = s => `${window.YAPED}/y_${String(Math.max(1, Math.min(885, Math.round(s * 30) + 1))).padStart(4, "0")}.jpg`;
  const setSrc = (el, u) => { if (el.getAttribute("src") !== u) el.setAttribute("src", u); };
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

  // ================================================================== S1 — accroche : la recherche trouve le concurrent (0 → 6,3 s)
  const s1 = scene("s1");
  const s1a = bloc(s1, 230, [
    [92, [["EN", -0.4], ["CE", -0.3], ["MOMENT,", -0.2]]],
    [90, [["QUELQU'UN", 0.82], ["CHERCHE", 1.36]]],
    [96, [["EXACTEMENT", 1.64, "g"]]],
    [66, [["CE", 2.40], ["QUE", 2.80], ["VOUS", 2.88], ["VENDEZ.", 3.02]]],
  ], "lum");
  const s1b = bloc(s1, 260, [[70, [["IL", 4.0], ["TROUVE", 4.62]]], [104, [["VOTRE", 4.84]]], [118, [["CONCURRENT.", 5.28, "g"]]]], "lum");
  const flot = [[2, 60, 600, -8], [4, 860, 560, 7], [5, 90, 1420, 6], [6, 840, 1400, -6], [7, 470, 1560, 3]].map(([n, x, y, r], i) => ({
    el: add(s1, `<div class="a carte" style="left:${x}px;top:${y}px;width:150px;height:180px;border-radius:20px;border:5px solid #fff"><img src="${IMG(`produit_${n}.jpg`)}" style="width:100%;height:100%;object-fit:cover"></div>`), r, i }));
  const b1 = barre(s1, 720);
  const resultat = (y, contenu, style) => add(s1, `<div class="a" style="left:70px;top:${y}px;width:940px;height:160px;border-radius:30px;display:flex;align-items:center;gap:26px;padding:0 26px;${style}">${contenu}</div>`);
  const rA = resultat(900, `<img src="${IMG("produit_2.jpg")}" style="width:116px;height:116px;border-radius:20px;object-fit:cover">
    <div style="flex:1"><div style="font-family:AB;font-size:40px;color:#fff">CONCURRENT</div><div style="font-family:PX;font-weight:600;font-size:28px;color:#ddd;margin-top:6px">${ETOILES(5)} · ▶ VIDÉO · OUVERT</div></div>`,
    "background:rgba(255,255,255,.10);border:3px solid rgba(255,255,255,.35)");
  const rB = resultat(1085, `<div style="width:116px;height:116px;border-radius:20px;background:#333"></div><div style="flex:1"><div style="width:360px;height:26px;border-radius:13px;background:#444"></div><div style="width:240px;height:18px;border-radius:9px;background:#3a3a3a;margin-top:14px"></div></div>`,
    "background:rgba(255,255,255,.05);border:3px solid rgba(255,255,255,.15)");
  const rC = resultat(1270, `<div style="width:116px;height:116px;border-radius:20px;border:4px dashed #666;display:flex;align-items:center;justify-content:center;font-family:AB;font-size:56px;color:#666">?</div>
    <div style="flex:1;font-family:PX;font-weight:600;font-size:34px;color:#888">VOUS · AUCUN RÉSULTAT</div>`,
    "border:4px dashed #555");
  const cur1 = add(s1, `<div class="a" style="left:0;top:0">${curseur}</div>`);
  const o1 = onde(s1);
  function S1(t) {
    if (!montre(s1, t, 0, 6.33)) return;
    motsR(s1a, t); sortie(s1a.d, P(t, 3.3, 0.3));
    motsR(s1b, t);
    flot.forEach(({ el, r, i }) => {
      const k = P(t, 0.15 + i * 0.12, 0.5);
      entree(el, k, `rotate(${r}deg) translateY(${(14 * Math.sin(t * 1.7 + i)).toFixed(1)}px)`, 80);
      el.style.opacity = k * (1 - 0.75 * P(t, 3.2, 0.4));
    });
    entree(b1, P(t, 0.6, 0.4), "", 50);
    taper(b1, "Où acheter près de chez moi ?", t, 0.9, 1.7);
    [[rA, 3.45], [rB, 3.6], [rC, 3.75]].forEach(([el, t0]) => entree(el, P(t, t0, 0.4), "", 70));
    const h = P(t, 4.84, 0.35);
    rA.style.boxShadow = h ? `0 0 ${(40 + 15 * Math.sin(t * 6)).toFixed(1)}px rgba(255,120,0,${(0.8 * h).toFixed(2)})` : "none";
    rA.style.borderColor = h > 0.5 ? "#FF8A00" : "rgba(255,255,255,.35)";
    rA.style.transform += ` scale(${(1 + 0.04 * oB(h)).toFixed(3)})`;
    rB.style.opacity = Math.min(+rB.style.opacity, 1 - 0.6 * h);
    const fc = P(t, 4.5, 0.6);
    rC.style.opacity = Math.min(+rC.style.opacity, 1 - 0.75 * fc * (0.8 + 0.2 * Math.sin(t * 30)));
    const mv = ioC(P(t, 5.0, 0.45));
    cur1.style.opacity = P(t, 5.0, 0.15);
    cur1.style.transform = `translate(${lerp(1000, 560, mv).toFixed(1)}px,${lerp(1700, 980, mv).toFixed(1)}px) scale(${t > 5.5 && t < 5.62 ? 0.9 : 1})`;
    ondeR(o1, t, 5.5, 540, 980, 360);
    sortie(s1, P(t, 6.1, 0.23));
  }

  // ================================================================== S2 — « Pourquoi ? … vous n'existez pas » (6,3 → 10 s)
  const s2 = scene("s2");
  const pq = add(s2, `<div class="a t lum" style="top:300px;font-size:128px;white-space:nowrap"></div>`);
  const pqL = [..."POURQUOI ?"].map(c => { const s = document.createElement("span"); s.className = "w"; s.textContent = c; pq.appendChild(s); return s; });
  const s2b = bloc(s2, 500, [[44, [["PARCE", 7.06], ["QUE", 7.24], ["SUR", 7.38], ["SON", 7.54], ["TÉLÉPHONE,", 7.70]], "m"]]);
  let rayures = "";
  for (let i = 0; i < 8; i++) rayures += `<rect x="${30 + i * 55}" y="40" width="55" height="80" fill="${["#FF5A00", "#FFD23F"][i % 2]}"/>`;
  const shop2 = add(s2, `<div class="a" style="left:290px;top:640px;width:500px;height:520px"><svg width="500" height="520" viewBox="0 0 500 520">${rayures}
    <path d="M50 120 L50 470 L450 470 L450 120" fill="#1a1a1a" stroke="#fff" stroke-width="6"/>
    <rect x="90" y="190" width="200" height="180" rx="10" fill="#111" stroke="#FF8A00" stroke-width="5"/>
    <image href="${IMG("produit_6.jpg")}" x="95" y="195" width="190" height="170" preserveAspectRatio="xMidYMid slice"/>
    <rect x="330" y="230" width="90" height="240" fill="#222" stroke="#fff" stroke-width="5"/>
    <text x="250" y="510" text-anchor="middle" font-family="AB" font-size="38" fill="#fff">VOTRE BOUTIQUE</text></svg>
    <div id="pix" class="a" style="left:0;top:0;width:500px;height:520px"></div></div>`);
  const pix = [];
  for (let j = 0; j < 13; j++) for (let i = 0; i < 12; i++) {
    const d = add($("pix"), `<div class="a" style="left:${i * 42}px;top:${j * 40}px;width:43px;height:41px;background:#0B0B0B;opacity:0"></div>`);
    pix.push({ d, t0: 8.7 + 0.75 * rnd() * (0.5 + 0.5 * (12 - j) / 12) });
  }
  const echo2 = echo(s2, 1340, "PAS.", 150, "#FF8A00");
  const s2c = bloc(s2, 1230, [[92, [["VOUS", 8.58], ["N'EXISTEZ", 8.74]]], [150, [["PAS.", 9.24, "g"]]]], "lum");
  function S2(t) {
    if (!montre(s2, t, 6.25, 10.0)) return;
    s2.style.opacity = P(t, 6.25, 0.15);
    pqL.forEach((s, i) => {
      const k = P(t, 6.36 + i * 0.035, 0.38);
      s.style.opacity = k;
      s.style.filter = k < 1 ? `blur(${((1 - k) * 20).toFixed(1)}px)` : "none";
      s.style.transform = `translateY(${(-(1 - oB(k)) * 120).toFixed(1)}px)`;
    });
    motsR(s2b, t, 0.3, 30, 12);
    entree(shop2, P(t, 6.8, 0.5), "", 80);
    pix.forEach(({ d, t0 }) => {
      const k = P(t, t0, 0.12);
      d.style.opacity = k;
      d.style.transform = k > 0 && k < 1 ? `translateY(${(-10 * (1 - k)).toFixed(1)}px)` : "none";
    });
    motsR(s2c, t, 0.3, 40, 14);
    echoR(echo2, t, 9.24);
    // glitch : décalage rouge / cyan et saccades pendant « vous n'existez pas »
    const g = t > 8.55 && t < 9.9 ? 1 : 0;
    const j = g ? Math.sin(t * 97) * Math.sin(t * 41) : 0;
    s2c.d.style.textShadow = g ? `${(8 * j).toFixed(1)}px 0 rgba(255,40,40,.75), ${(-8 * j).toFixed(1)}px 0 rgba(0,220,255,.75)` : "";
    s2c.d.style.transform = g && Math.abs(j) > 0.6 ? `translateX(${(18 * j).toFixed(1)}px) skewX(${(6 * j).toFixed(1)}deg)` : "none";
    sortie(s2, P(t, 9.75, 0.23));
  }

  // ================================================================== S3 — avant d'acheter : page, avis, photos, vidéo (10 → 15,35 s)
  const s3 = scene("s3");
  const s3t = bloc(s3, 230, [[84, [["AVANT", 10.08], ["D'ACHETER,", 10.28]]], [66, [["ON", 11.06], ["TAPE", 11.14], ["UN", 11.30], ["NOM", 11.48, "g"]]]]);
  const tel3 = telephone(s3, 70, 540, 440, 880, `
    <div class="a" style="left:20px;right:20px;top:30px;height:66px;border-radius:33px;background:#fff;border:3px solid #0B0B0B;display:flex;align-items:center;padding:0 22px;font-family:PX;font-weight:600;font-size:26px;color:#0B0B0B"><span id="nom3"></span></div>
    <div id="p3page" class="a" style="left:0;right:0;top:120px"><div style="height:120px;background:${GR}"></div>
      <div style="width:110px;height:110px;border-radius:50%;background:#0B0B0B;border:6px solid #EDEDE8;margin:-55px 0 0 24px"></div>
      <div style="font-family:AB;font-size:32px;color:#0B0B0B;margin:10px 0 0 26px">BOUTIQUE AMANI</div></div>
    <div id="p3avis" class="a" style="left:26px;top:420px;font-size:40px">${ETOILES(5)}</div>
    <div id="p3photos" class="a" style="left:20px;right:20px;top:480px;height:120px;display:flex;gap:10px">${[4, 5, 7].map(n => `<img src="${IMG(`produit_${n}.jpg`)}" style="flex:1;width:0;height:120px;object-fit:cover;border-radius:12px">`).join("")}</div>
    <div id="p3video" class="a" style="left:20px;right:20px;top:620px;height:200px;border-radius:16px;overflow:hidden"><img id="p3vimg" src="${YAP(18.5)}" style="width:100%;height:100%;object-fit:cover">
      <div class="a" style="left:150px;top:50px;width:100px;height:100px;border-radius:50%;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center"><svg width="40" height="44"><path d="M4 2 L38 22 L4 42 Z" fill="#FF5A00"/></svg></div></div>`);
  const ITEMS = [["PAGE", 12.38, "p3page", `<rect x="8" y="8" width="44" height="44" rx="8" fill="none" stroke="#0B0B0B" stroke-width="6"/><path d="M8 22 H52" stroke="#0B0B0B" stroke-width="6"/>`],
    ["AVIS", 13.08, "p3avis", `<path d="M30 6 L37 22 L54 23 L41 34 L45 51 L30 42 L15 51 L19 34 L6 23 L23 22 Z" fill="#FFB020" stroke="#0B0B0B" stroke-width="4" stroke-linejoin="round"/>`],
    ["PHOTOS", 13.76, "p3photos", `<rect x="6" y="12" width="48" height="38" rx="6" fill="none" stroke="#0B0B0B" stroke-width="6"/><circle cx="30" cy="31" r="10" fill="none" stroke="#0B0B0B" stroke-width="6"/>`],
    ["VIDÉO", 14.62, "p3video", `<rect x="4" y="12" width="40" height="36" rx="6" fill="none" stroke="#0B0B0B" stroke-width="6"/><path d="M46 24 L58 16 V44 L46 36 Z" fill="#0B0B0B"/>`]];
  const cartes3 = ITEMS.map(([nom, t0, id, ico], i) => ({
    el: add(s3, `<div class="a carte" style="left:550px;top:${600 + i * 190}px;width:460px;height:160px;display:flex;align-items:center;gap:22px;padding:0 26px;border-radius:30px">
      <svg width="60" height="60" viewBox="0 0 60 60">${ico}</svg><div style="flex:1;font-family:AB;font-size:40px;color:#0B0B0B">${nom}</div>
      <div class="ok" style="width:64px;height:64px;border-radius:50%;border:5px solid #0B0B0B;display:flex;align-items:center;justify-content:center;font-family:AB;font-size:36px;color:#0B0B0B"></div></div>`), t0, id,
  }));
  const grand3 = add(s3, `<div class="a carte" style="border:6px solid #fff;border-radius:26px;display:none"><img id="g3img" src="${YAP(18.5)}" style="width:100%;height:100%;object-fit:cover">
    <div class="a m" style="left:16px;top:14px;background:#0B0B0B;color:#FFD23F;font-size:22px;padding:6px 14px;border-radius:8px;letter-spacing:2px">▶ VIDÉO</div>
    <div class="a" style="left:18px;right:18px;bottom:16px;height:10px;border-radius:5px;background:rgba(255,255,255,.5)"><div id="g3prog" style="height:100%;width:0;border-radius:5px;background:${GR}"></div></div></div>`);
  function S3(t) {
    if (!montre(s3, t, 9.95, 15.56)) return;
    s3.style.opacity = P(t, 9.95, 0.2);
    motsR(s3t, t);
    entree(tel3, P(t, 10.3, 0.55), "", 200);
    $("nom3").textContent = "Boutique Amani".slice(0, Math.floor(14 * P(t, 11.1, 0.6)));
    cartes3.forEach(({ el, t0, id }, i) => {
      entree(el, P(t, 11.75 + i * 0.1, 0.4), "", 60);
      const k = P(t, t0, 0.3), ok = el.querySelector(".ok");
      ok.style.background = k > 0.3 ? GR : "#fff";
      ok.textContent = k > 0.3 ? "✓" : "";
      el.style.transform += ` scale(${(1 + 0.08 * Math.sin(Math.PI * k)).toFixed(3)})`;
      el.style.boxShadow = k > 0.3 ? "0 0 0 5px #FF8A00, 0 24px 60px rgba(255,90,0,.25)" : "0 24px 60px rgba(11,11,11,.18)";
      entree($(id), P(t, t0 - 0.05, 0.35), "", 40);
    });
    const src3 = 18.5 + Math.max(0, t - 14.57);
    setSrc($("p3vimg"), YAP(src3)); setSrc($("g3img"), YAP(src3));
    const kg = ioC(P(t, 14.72, 0.42));
    grand3.style.display = kg > 0 ? "block" : "none";
    grand3.style.left = lerp(110, 70, kg) + "px"; grand3.style.top = lerp(1180, 720, kg) + "px";
    grand3.style.width = lerp(360, 940, kg) + "px"; grand3.style.height = lerp(200, 529, kg) + "px";
    grand3.style.boxShadow = `0 30px 80px rgba(11,11,11,${(0.35 * kg).toFixed(2)}), 0 0 0 ${(6 * kg).toFixed(1)}px #FF8A00`;
    $("g3prog").style.width = (100 * P(t, 14.6, 2)).toFixed(1) + "%";
    sortie(s3, P(t, 15.32, 0.23));
  }

  // ================================================================== S4 — rien trouvé : il passe au suivant (15,35 → 19,75 s)
  const s4 = scene("s4");
  const s4a = bloc(s4, 240, [[84, [["ET", 15.44], ["S'IL", 15.68], ["NE", 15.80], ["TROUVE", 15.94]]], [120, [["RIEN", 16.10, "g"], ["?", 16.2, "g"]]]]);
  const s4b = bloc(s4, 260, [[74, [["IL", 16.88], ["NE", 17.02], ["VOUS", 17.12]]], [96, [["APPELLE", 17.20], ["PAS.", 17.36]]]]);
  const s4c = bloc(s4, 240, [[100, [["IL", 18.0], ["PASSE", 18.12]]], [110, [["AU", 18.36], ["SUIVANT.", 18.54, "g"]]]]);
  const tel4 = telephone(s4, 305, 560, 470, 900, `
    <div id="ecA" class="a" style="inset:0">
      <div class="a" style="left:20px;right:20px;top:30px;height:66px;border-radius:33px;background:#fff;border:3px solid #0B0B0B;display:flex;align-items:center;padding:0 22px;font-family:PX;font-weight:600;font-size:26px;color:#0B0B0B">Votre boutique</div>
      <div id="vide4" class="a" style="left:0;right:0;top:250px;text-align:center"><svg width="160" height="160" viewBox="0 0 54 54"><circle cx="22" cy="22" r="16" fill="none" stroke="#B5B5AE" stroke-width="4"/><path d="M34 34 L50 50" stroke="#B5B5AE" stroke-width="5" stroke-linecap="round"/><path d="M15 15 L29 29 M29 15 L15 29" stroke="#FF5A00" stroke-width="4" stroke-linecap="round"/></svg>
        <div style="font-family:AB;font-size:36px;color:#9A9A93;margin-top:20px">AUCUN RÉSULTAT</div></div>
      <div id="appel4" class="a" style="left:135px;top:600px;width:160px;height:160px;border-radius:50%;background:#2BB24C;display:flex;align-items:center;justify-content:center">
        <svg width="80" height="80" viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="#fff"/></svg>
        <svg class="a" style="left:0;top:0" width="160" height="160"><path class="tr" pathLength="1" d="M20 20 L140 140" stroke="#0B0B0B" stroke-width="14"/></svg></div></div>
    <div id="ecB" class="a" style="inset:0;background:#fff"><div style="height:190px;background:${GR}"></div>
      <div style="font-family:AB;font-size:40px;color:#0B0B0B;margin:24px 26px 0">CONCURRENT</div><div style="margin:8px 26px;font-size:36px">${ETOILES(5)}</div>
      <img src="${IMG("produit_5.jpg")}" style="width:390px;height:400px;object-fit:cover;border-radius:18px;margin:10px auto 0"></div>
    <div id="pouce4" class="a" style="width:96px;height:96px;border-radius:50%;background:rgba(255,255,255,.55);border:5px solid #0B0B0B;opacity:0"></div>`);
  function S4(t) {
    if (!montre(s4, t, 15.42, 19.78)) return;
    s4.style.opacity = P(t, 15.42, 0.15);
    motsR(s4a, t); sortie(s4a.d, P(t, 16.65, 0.22));
    motsR(s4b, t); sortie(s4b.d, P(t, 17.8, 0.2));
    motsR(s4c, t);
    entree(tel4, P(t, 15.45, 0.42), "", 160);
    entree($("vide4"), P(t, 15.9, 0.35), "", 40);
    const ka = P(t, 16.9, 0.35);
    pop($("appel4"), ka);
    traces($("appel4"), oC(P(t, 17.3, 0.3)));
    $("appel4").style.background = P(t, 17.3, 0.2) > 0.5 ? "#9A9A93" : "#2BB24C";
    const sw = ioC(P(t, 17.95, 0.45));
    $("ecA").style.transform = `translateX(${(-430 * sw).toFixed(1)}px)`;
    $("ecB").style.transform = `translateX(${(430 * (1 - sw)).toFixed(1)}px)`;
    $("ecB").style.boxShadow = "-20px 0 40px rgba(0,0,0,.2)";
    const g = P(t, 17.85, 0.5), po = $("pouce4");
    po.style.opacity = g > 0 && g < 1 ? Math.sin(Math.PI * g) : 0;
    po.style.left = (330 - 260 * oC(g)).toFixed(1) + "px"; po.style.top = "420px";
    tel4.style.boxShadow = sw > 0.5 ? `0 0 ${(50 + 20 * Math.sin(t * 6)).toFixed(1)}px rgba(255,120,0,.6), 0 40px 90px rgba(11,11,11,.35)` : "";
    sortie(s4, P(t, 19.55, 0.23));
  }

  // ================================================================== S5 — la boutique ferme, la page reste ouverte (19,75 → 27,15 s)
  const s5 = scene("s5");
  const s5a = bloc(s5, 230, [[84, [["VOTRE", 19.78], ["BOUTIQUE", 20.04]]], [84, [["FERME", 20.44], ["LE", 20.90], ["SOIR.", 21.0, "g"]]]]);
  const s5b = bloc(s5, 230, [[84, [["VOTRE", 21.78], ["PAGE,", 22.0, "g"]]], [74, [["ELLE", 22.32], ["RESTE", 22.56], ["OUVERTE.", 23.02, "g"]]]]);
  const s5c = bloc(s5, 230, [[64, [["ELLE", 23.78], ["MONTRE", 23.94], ["VOTRE", 24.14], ["TRAVAIL,", 24.36]]], [84, [["ELLE", 25.22], ["RASSURE,", 25.34, "g"]]]]);
  const s5d = bloc(s5, 230, [[66, [["MÊME", 25.88], ["QUAND", 26.46], ["VOUS", 26.68]]], [120, [["DORMEZ.", 26.82, "g"]]]]);
  let ray5 = "";
  for (let i = 0; i < 8; i++) ray5 += `<rect x="${20 + i * 53.75}" y="30" width="53.75" height="70" fill="${["#FF5A00", "#FFD23F"][i % 2]}"/>`;
  const shop5 = add(s5, `<div class="a" style="left:40px;top:660px;width:470px;height:600px"><svg width="470" height="600" viewBox="0 0 470 600">${ray5}
    <rect x="40" y="100" width="390" height="400" fill="var(--paper,#fff)" stroke="var(--ink)" stroke-width="6" style="fill:rgba(255,255,255,.9)"/>
    <rect x="70" y="170" width="200" height="200" rx="8" fill="#ddd"/><image href="${IMG("produit_6.jpg")}" x="74" y="174" width="192" height="192" preserveAspectRatio="xMidYMid slice"/>
    <rect x="310" y="230" width="90" height="270" fill="#cfcfc8" stroke="#0B0B0B" stroke-width="5"/>
    <g id="rideau"><rect x="44" y="104" width="382" height="0" fill="#8c8c86"/></g>
    <rect id="enseigne" x="135" y="520" width="200" height="60" rx="12" fill="#2BB24C"/><text id="enseigneT" x="235" y="562" text-anchor="middle" font-family="AB" font-size="32" fill="#fff">OUVERT</text></svg>
    <div id="zzz" class="a" style="left:330px;top:40px;font-family:AB;font-size:60px;color:#fff"></div></div>`);
  const lune5 = add(s5, `<svg class="a" style="left:110px;top:520px" width="140" height="140"><circle cx="70" cy="70" r="56" fill="#F3F0E0"/><circle cx="96" cy="52" r="48" fill="#0B0B0B"/></svg>`);
  const tel5 = telephone(s5, 560, 560, 460, 900, `
    <div class="a" style="left:0;right:0;top:0;height:50px;display:flex;justify-content:space-between;padding:12px 30px 0;font-family:PX;font-weight:700;font-size:24px;color:#0B0B0B"><span id="heure5">19:45</span><span>▮▮▮</span></div>
    <div id="p5page" class="a" style="left:0;right:0;top:50px"><div style="height:236px;position:relative;overflow:hidden"><img id="p5vid" src="${YAP(5)}" style="width:100%;height:100%;object-fit:cover"><div class="a m" style="left:12px;top:10px;background:#0B0B0B;color:#FFD23F;font-size:18px;padding:4px 10px;border-radius:6px;letter-spacing:2px">▶ VIDÉO</div></div>
      <div style="display:flex;align-items:center;gap:14px;margin:16px 24px 0"><div style="width:84px;height:84px;border-radius:50%;background:#0B0B0B"></div>
      <div><div style="font-family:AB;font-size:30px;color:#0B0B0B">VOTRE PAGE</div><div style="font-family:PX;font-weight:700;font-size:22px;color:#2BB24C;margin-top:4px"><span id="enligne">●</span> EN LIGNE · OUVERT 24 H/24</div></div></div></div>
    <div id="p5photos" class="a" style="left:20px;right:20px;top:420px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">${[2, 4, 5, 7, 6, 4].map(n => `<img src="${IMG(`produit_${n}.jpg`)}" style="width:100%;height:92px;object-fit:cover;border-radius:10px">`).join("")}</div>
    <div id="p5avis" class="a" style="left:24px;top:618px;font-size:34px">${ETOILES(5)} <span style="font-family:PX;font-weight:700;font-size:22px;color:#0B0B0B">✓ AVIS CLIENTS</span></div>
    ${["Bonjour, c'est disponible ?", "Vous livrez ce soir ?", "Je prends !"].map((m, i) => `<div id="msg${i}" class="a" style="left:${i % 2 ? 90 : 20}px;top:${672 + i * 62}px;max-width:330px;padding:12px 18px;border-radius:20px;background:${i % 2 ? "#0B0B0B" : "#fff"};color:${i % 2 ? "#fff" : "#0B0B0B"};font-family:PX;font-weight:600;font-size:22px;box-shadow:0 8px 20px rgba(0,0,0,.25)">${m}</div>`).join("")}`);
  function S5(t) {
    if (!montre(s5, t, 19.7, 27.18)) return;
    s5.style.opacity = P(t, 19.7, 0.2);
    motsR(s5a, t); sortie(s5a.d, P(t, 21.55, 0.2));
    motsR(s5b, t); sortie(s5b.d, P(t, 23.6, 0.2));
    motsR(s5c, t, 0.36); sortie(s5c.d, P(t, 25.7, 0.18));
    motsR(s5d, t);
    entree(shop5, P(t, 19.75, 0.45), "", 80);
    const r = ioC(P(t, 20.4, 0.65));
    $("rideau").innerHTML = `<rect x="44" y="104" width="382" height="${(392 * r).toFixed(1)}" fill="#8c8c86"/>` +
      [...Array(Math.floor(392 * r / 28))].map((_, i) => `<line x1="44" x2="426" y1="${104 + (i + 1) * 28}" y2="${104 + (i + 1) * 28}" stroke="#6d6d68" stroke-width="4"/>`).join("");
    const ferme = t > 20.95;
    $("enseigne").setAttribute("fill", ferme ? "#C0392B" : "#2BB24C"); $("enseigneT").textContent = ferme ? "FERMÉ" : "OUVERT";
    lune5.style.opacity = P(t, 20.95, 0.4); lune5.style.transform = `translateY(${(40 * (1 - oC(P(t, 20.95, 0.6)))).toFixed(1)}px)`;
    const z = P(t, 26.0, 1.2);
    $("zzz").textContent = z > 0 ? "Z".repeat(1 + Math.floor((t * 3) % 3)) : "";
    $("zzz").style.opacity = z; $("zzz").style.transform = `translateY(${(-20 * ((t * 1.5) % 1)).toFixed(1)}px)`;
    // téléphone : la page, toujours ouverte
    entree(tel5, P(t, 21.6, 0.5), "", 160);
    tel5.style.boxShadow = `0 0 ${(60 + 20 * Math.sin(t * 4)).toFixed(1)}px rgba(255,120,0,${(0.7 * P(t, 21.1, 0.5)).toFixed(2)}), 0 40px 90px rgba(0,0,0,.35)`;
    const min = Math.floor(19 * 60 + 45 + (t - 19.7) / 7.4 * 7 * 60);
    $("heure5").textContent = `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
    entree($("p5page"), P(t, 21.85, 0.4), "", 30);
    setSrc($("p5vid"), YAP(5.0 + Math.max(0, t - 21.85)));
    $("enligne").style.opacity = Math.floor(t * 2) % 2 ? 1 : 0.3;
    $("p5photos").querySelectorAll("img").forEach((im, i) => pop(im, P(t, 24.0 + i * 0.07, 0.35)));
    entree($("p5avis"), P(t, 25.3, 0.35), "", 30);
    [25.95, 26.35, 26.75].forEach((t0, i) => entree($(`msg${i}`), P(t, t0, 0.35), "", 40));
    sortie(s5, P(t, 26.95, 0.23));
  }

  // ================================================================== S6 — pas célèbre : trouvable, et donner envie (27,15 → 32,4 s)
  const s6 = scene("s6");
  const s6a = bloc(s6, 250, [[100, [["ÊTRE", 27.16], ["EN", 27.86], ["LIGNE,", 27.96, "g"]]]]);
  const s6b = bloc(s6, 420, [[44, [["CE", 28.44], ["N'EST", 28.48], ["PAS", 28.60], ["ÊTRE", 28.74]], "m"]]);
  const celebre = add(s6, `<div class="a" style="left:0;right:0;top:560px;text-align:center"><div style="display:inline-block;position:relative;font-family:AB;font-size:150px;color:#0B0B0B">CÉLÈBRE
    <svg class="a" style="left:-20px;top:0" width="860" height="170"><path class="tr" pathLength="1" d="M10 95 L850 75" stroke="#FF5A00" stroke-width="22"/></svg></div>
    <div id="etoiles6" style="font-size:70px;color:#FFB020;margin-top:-10px">★ ★ ★</div></div>`);
  const rond6 = add(s6, `<div class="a" style="left:540px;top:900px;width:10px;height:10px;border-radius:50%;background:${GR}"></div>`);
  const s6c = bloc(s6, 420, [[46, [["C'EST", 29.76], ["ÊTRE", 30.0]], "m"], [128, [["TROUVABLE", 30.20]]]]);
  s6c.d.style.color = "#0B0B0B";
  const pin = add(s6, `<svg class="a" style="left:440px;top:760px" width="200" height="300" viewBox="0 0 200 300">
    <ellipse id="ombre6" cx="100" cy="285" rx="50" ry="12" fill="rgba(0,0,0,.25)"/>
    <path d="M100 270 C60 200 20 150 20 100 A80 80 0 0 1 180 100 C180 150 140 200 100 270 Z" fill="#0B0B0B"/><circle cx="100" cy="100" r="34" fill="#FFD23F"/></svg>`);
  const arc6 = add(s6, `<svg class="a" style="left:290px;top:650px" width="500" height="500" viewBox="0 0 500 500"><circle cx="250" cy="250" r="225" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="10"/><circle id="arc6" class="tr" pathLength="1" cx="250" cy="250" r="225" fill="none" stroke="#0B0B0B" stroke-width="22"/></svg>`);
  const ondes6 = [0, 1, 2].map(() => add(s6, `<div class="a" style="left:0;top:0;width:10px;height:10px;border-radius:50%;border:6px solid #0B0B0B;display:none"></div>`));
  const coeurs = [0, 1, 2, 3].map(i => add(s6, `<svg class="a" style="left:${[380, 640, 470, 580][i]}px;top:880px" width="70" height="64" viewBox="0 0 70 64"><path d="M35 60 C10 40 2 28 2 17 A15 15 0 0 1 35 12 A15 15 0 0 1 68 17 C68 28 60 40 35 60 Z" fill="#fff" stroke="#0B0B0B" stroke-width="5"/></svg>`));
  const s6d = bloc(s6, 1150, [[96, [["ET", 30.82], ["DONNER", 31.36]]], [130, [["ENVIE.", 31.60]]]]);
  s6d.d.style.color = "#0B0B0B";
  function S6(t) {
    if (!montre(s6, t, 27.1, 32.45)) return;
    s6.style.opacity = P(t, 27.1, 0.2);
    motsR(s6a, t); sortie(s6a.d, P(t, 29.6, 0.2));
    motsR(s6b, t, 0.3, 30, 12); sortie(s6b.d, P(t, 29.6, 0.2));
    const kc = P(t, 28.9, 0.35);
    entree(celebre, kc, "", 60);
    traces(celebre, oC(P(t, 29.35, 0.3)));
    $("etoiles6").style.opacity = 1 - P(t, 29.4, 0.3);
    const fc = P(t, 29.65, 0.35);
    if (fc) { celebre.style.opacity = 1 - fc; celebre.style.transform = `translateY(${(500 * fc * fc).toFixed(1)}px) rotate(${(8 * fc).toFixed(1)}deg)`; celebre.style.filter = `grayscale(1) blur(${(fc * 12).toFixed(1)}px)`; }
    const r = 1500 * oC(P(t, 29.68, 0.5));
    rond6.style.width = rond6.style.height = 2 * r + "px"; rond6.style.left = 540 - r + "px"; rond6.style.top = 900 - r + "px";
    motsR(s6c, t, 0.34, 50, 16);
    const kp = P(t, 30.2, 0.5);
    pin.style.opacity = kp > 0 ? 1 : 0;
    pin.style.transform = `translateY(${(-500 * (1 - oB(kp))).toFixed(1)}px) scale(${(1 + 0.03 * Math.sin(t * 5)).toFixed(3)})`;
    const ka = P(t, 30.25, 0.6);
    arc6.style.opacity = ka > 0 ? 1 : 0;
    $("arc6").style.strokeDasharray = "1 1"; $("arc6").style.strokeDashoffset = (1 - 0.3 * oC(ka)).toFixed(3);
    arc6.style.transform = `rotate(${(-90 + 160 * (t - 30.25)).toFixed(1)}deg) scale(${(0.8 + 0.2 * oB(ka)).toFixed(3)})`;
    ondes6.forEach((o, i) => ondeR(o, t, 30.6 + i * 0.35 + (t > 31.7 ? 0 : 0), 540, 1045, 260));
    coeurs.forEach((c, i) => {
      const k = P(t, 31.6 + i * 0.1, 0.9);
      c.style.opacity = k > 0 ? Math.min(1, k * 4) * (1 - P(k, 0.7, 0.3)) : 0;
      c.style.transform = `translate(${(Math.sin(t * 4 + i) * 20).toFixed(1)}px,${(-300 * oC(k)).toFixed(1)}px) scale(${(0.5 + 0.5 * oB(Math.min(1, k * 3))).toFixed(3)})`;
    });
    motsR(s6d, t, 0.34, 50, 16);
    const e = P(t, 32.2, 0.23);
    s6.style.opacity = 1 - e; s6.style.transform = `scale(${1 - 0.12 * oC(e)})`; s6.style.filter = e ? `blur(${e * 18}px)` : "none";
  }

  // ================================================================== S7 — « Faites le test » (32,4 → 37,55 s), fond sombre
  const s7 = scene("s7");
  const s7a = bloc(s7, 250, [[116, [["FAITES", 32.52], ["LE", 32.84]]], [150, [["TEST.", 32.94, "g"]]]], "lum");
  const s7b = bloc(s7, 580, [[46, [["TAPEZ", 33.56], ["VOTRE", 33.84], ["NOM", 33.96], ["SUR", 34.20], ["VOTRE", 34.38], ["TÉLÉPHONE", 34.54]], "m"]]);
  const b7 = barre(s7, 700);
  const charge = add(s7, `<svg class="a" style="left:470px;top:880px" width="140" height="140"><circle cx="70" cy="70" r="54" fill="none" stroke="#333" stroke-width="12"/><circle cx="70" cy="70" r="54" fill="none" stroke="#FF8A00" stroke-width="12" stroke-dasharray="90 400" stroke-linecap="round" id="spin"/></svg>`);
  const quest = add(s7, `<div class="a" style="left:0;right:0;top:860px;text-align:center;font-family:AB;font-size:300px;line-height:1;color:#fff">?</div>`);
  const s7c = bloc(s7, 1230, [[66, [["QU'EST-CE", 35.66], ["QUE", 36.12], ["VOS", 36.20], ["CLIENTS", 36.30]]], [130, [["VOIENT", 36.52, "g"], ["?", 36.86, "g"]]]], "lum");
  function S7(t) {
    if (!montre(s7, t, 32.35, 37.58)) return;
    s7.style.opacity = P(t, 32.35, 0.15);
    motsR(s7a, t, 0.36, 50, 18);
    s7a.d.style.transform = `translateY(${(-60 * ioC(P(t, 35.4, 0.4))).toFixed(1)}px) scale(${(1 - 0.3 * ioC(P(t, 35.4, 0.4))).toFixed(3)})`;
    motsR(s7b, t, 0.3, 30, 12); sortie(s7b.d, P(t, 35.4, 0.25), "", -40);
    entree(b7, P(t, 33.4, 0.4), "", 50);
    taper(b7, "Votre nom", t, 33.65, 0.7);
    const kc = P(t, 34.7, 0.2) * (1 - P(t, 35.5, 0.2));
    charge.style.opacity = kc; $("spin").setAttribute("transform", `rotate(${(t * 500 % 360).toFixed(1)} 70 70)`);
    const kq = P(t, 35.6, 0.4);
    quest.style.opacity = kq;
    quest.style.transform = `scale(${(0.5 + 0.5 * oB(kq) + 0.06 * Math.sin(t * 6) * kq).toFixed(3)}) rotate(${(4 * Math.sin(t * 2)).toFixed(1)}deg)`;
    quest.style.textShadow = `0 0 ${(40 + 20 * Math.sin(t * 6)).toFixed(1)}px rgba(255,120,0,.8)`;
    motsR(s7c, t, 0.34);
    sortie(s7, P(t, 37.35, 0.23));
  }

  // ================================================================== S8 — LUKOJI, appel à l'action (37,55 → fin)
  const s8 = scene("s8");
  const s8m = bloc(s8, 240, [[48, [["SI", 37.58], ["LA", 38.02], ["RÉPONSE", 38.12], ["VOUS", 38.30], ["GÊNE…", 38.52]], "m"]]);
  const logo = add(s8, `<img class="a" src="${B}/../../../../brand/originals/horizontal_noir_transparent_2800x800.png" style="left:260px;top:360px;width:560px">`);
  const s8a = bloc(s8, 560, [[78, [["ON", 40.24], ["CRÉE", 40.28], ["VOS", 40.54], ["VIDÉOS", 40.66]]], [160, [["DE", 40.98], ["A", 41.34, "g"], ["À", 41.62], ["Z", 41.84, "g"]]]]);
  const etapes = ["SCRIPT", "VOIX OFF", "MONTAGE", "MOTION DESIGN"].map((x, i) => add(s8, `<div class="a pill" style="left:${[90, 560, 90, 560][i]}px;top:${[940, 940, 1050, 1050][i]}px;width:430px;height:90px;font-size:34px;border:5px solid #0B0B0B;background:#fff;color:#0B0B0B">${x}</div>`));
  const btn8 = add(s8, `<div class="a pill" style="left:70px;top:1200px;width:940px;height:150px;font-size:44px;background:#0B0B0B;color:#fff;box-shadow:0 24px 60px rgba(11,11,11,.3)"></div>`);
  const ENV = `<svg width="62" height="46" viewBox="0 0 62 46"><rect x="3" y="3" width="56" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="6"/><path d="M5 6 L31 26 L57 6" fill="none" stroke="currentColor" stroke-width="6"/></svg>`;
  const cur8 = add(s8, `<div class="a" style="left:0;top:0">${curseur}</div>`);
  const onde8 = onde(s8);
  function S8(t) {
    if (!montre(s8, t, 37.45, 99)) return;
    s8.style.opacity = P(t, 37.45, 0.2);
    motsR(s8m, t, 0.3, 30, 12);
    const kl = P(t, 39.1, 0.55);
    logo.style.opacity = kl; logo.style.filter = kl < 1 ? `blur(${(1 - kl) * 24}px)` : "none";
    logo.style.transform = `scale(${(0.7 + 0.3 * oB(kl) + 0.015 * Math.sin(t * 2)).toFixed(3)})`;
    motsR(s8a, t, 0.34);
    etapes.forEach((e, i) => { entree(e, P(t, 41.0 + i * 0.16, 0.35), "", 50); e.style.transform += ` rotate(${(i % 2 ? 1.5 : -1.5)}deg)`; });
    btn8.style.display = t > 42.3 ? "flex" : "none";
    entree(btn8, P(t, 42.35, 0.35), "", 70);
    const clic = 43.15, ok = t >= clic + 0.08;
    btn8.innerHTML = ok ? `✓ MESSAGE ENVOYÉ` : `${ENV}<span>ÉCRIVEZ-NOUS EN PRIVÉ</span>`;
    btn8.style.background = ok ? GR : "#0B0B0B"; btn8.style.color = ok ? "#0B0B0B" : "#fff";
    btn8.style.transform += ` scale(${((t > clic && t < clic + 0.15) ? 0.95 : 1) * (1 + 0.07 * Math.sin(Math.PI * P(t, clic + 0.08, 0.3)))})`;
    const mv = ioC(P(t, 42.55, 0.55));
    cur8.style.display = t > 42.45 ? "block" : "none";
    cur8.style.transform = `translate(${lerp(1040, 640, mv).toFixed(1)}px,${lerp(1750, 1280, mv).toFixed(1)}px) scale(${t > clic && t < clic + 0.12 ? 0.9 : 1})`;
    cur8.style.opacity = P(t, 42.55, 0.15);
    ondeR(onde8, t, clic, 540, 1275, 420);
  }

  // ================================================================== fond, caméra, rendu
  // fonds sombres : 0 → 10 s, 20,9 → 27,1 s (la nuit), 32,4 → 37,5 s (le test)
  function nuitK(t) {
    if (t < 9.8) return 1;
    if (t < 20.7) return 1 - P(t, 9.8, 0.3);
    if (t < 27.0) return ioC(P(t, 20.7, 0.4));
    if (t < 32.25) return 1 - P(t, 27.0, 0.3);
    if (t < 37.35) return P(t, 32.25, 0.25);
    return 1 - P(t, 37.35, 0.3);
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
    S1(t); S2(t); S3(t); S4(t); S5(t); S6(t); S7(t); S8(t);
  };
  window.LK_DUREE = 44.5;
})();
