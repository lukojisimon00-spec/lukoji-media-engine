// Short n° 1 « Votre concurrent vend moins bien que vous » — animation verticale 1080 × 1920, déterministe.
// window.LK(t) dessine l'état exact de l'image à l'instant t (secondes), calé sur la voix off (transcription mot à mot).
// Styles adaptés des références de l'utilisateur (textes qui sortent du flou mot à mot, barre de recherche qui se tape,
// cartes inclinées en 3D, barre de progression avec compteur, coche + confettis, curseur qui clique un bouton),
// dans la charte LUKOJI : Archivo Black / IBM Plex Mono, encre #0B0B0B, dégradé #FFD23F → #FF5A00.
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

  // ================================================================== S1 — accroche (0 → 4,75 s), fond sombre
  const s1 = scene("s1");
  const s1a = bloc(s1, 330, [
    [108, [["VOTRE", -0.4]]],
    [124, [["CONCURRENT", 0.42, "g"]]],
    [84, [["VEND", 0.86], ["MOINS", 1.30], ["BIEN", 1.70]]],
    [84, [["QUE", 1.96], ["VOUS.", 2.08]]],
  ], "lum");
  const s1b = bloc(s1, 700, [
    [46, [["ET", 2.52], ["POURTANT,", 2.68]], "m"],
    [92, [["C'EST", 2.98], ["CHEZ", 3.44], ["LUI", 3.58, "g"]]],
    [92, [["QU'ON", 3.76], ["ACHÈTE.", 3.98]]],
  ], "lum");
  function boutique(id, x, lui) {
    const bande = lui ? ["#FF5A00", "#FFD23F"] : ["#3A3A3A", "#232323"];
    let rayures = "";
    for (let i = 0; i < 8; i++) rayures += `<rect x="${30 + i * 42.5}" y="40" width="42.5" height="66" fill="${bande[i % 2]}"/>`;
    const vitrine = lui
      ? `<g id="${id}v"><rect x="70" y="160" width="160" height="150" rx="10" fill="#111" stroke="#FF8A00" stroke-width="4"/>
         <clipPath id="${id}c"><rect x="74" y="164" width="152" height="142" rx="8"/></clipPath>
         <image href="${IMG("produit_4.jpg")}" x="74" y="140" width="152" height="190" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}c)" id="${id}img"/>
         <circle id="${id}play" cx="150" cy="235" r="26" fill="rgba(255,255,255,.9)"/><path d="M142 222 L164 235 L142 248 Z" fill="#FF5A00"/>
         <rect x="80" y="296" width="140" height="6" rx="3" fill="#444"/><rect id="${id}prog" x="80" y="296" width="10" height="6" rx="3" fill="#FFD23F"/></g>`
      : `<g><rect x="70" y="160" width="160" height="150" rx="6" fill="#2a2a2a" stroke="#555" stroke-width="3"/>
         <text x="150" y="222" text-anchor="middle" font-family="AB" font-size="34" fill="#777">PROMO</text>
         <text x="150" y="270" text-anchor="middle" font-family="PX" font-weight="700" font-size="30" fill="#666">-20 %</text></g>`;
    return add(s1, `<div id="${id}" class="a" style="left:${x}px;top:1080px;width:400px;height:470px">
      <svg width="400" height="470" viewBox="0 0 400 470">
        <rect x="18" y="20" width="364" height="400" rx="26" fill="${lui ? "rgba(255,90,0,.10)" : "rgba(255,255,255,.03)"}" stroke="${lui ? "#FF8A00" : "#333"}" stroke-width="3"/>
        <g clip-path="inset(0)">${rayures}</g>
        <path class="tr" pathLength="1" d="M30 106 L370 106 M50 106 L50 380 L350 380 L350 106 M255 200 L325 200 L325 380 L255 380 Z" stroke="${lui ? "#fff" : "#777"}" stroke-width="5"/>
        ${vitrine}
        <text x="200" y="455" text-anchor="middle" font-family="AB" font-size="40" fill="${lui ? "#FFB020" : "#777"}">${lui ? "LUI" : "VOUS"}</text>
      </svg></div>`);
  }
  const shopV = boutique("bv", 70, false), shopL = boutique("bl", 610, true);
  const plus = [0, 1, 2].map(i => add(s1, `<div class="a pill" style="left:${700 + i * 70}px;top:1060px;width:150px;height:70px;background:${GR};font-size:36px;color:#0B0B0B">+1</div>`));

  function S1(t) {
    if (!montre(s1, t, 0, 4.78)) return;
    motsR(s1a, t);
    // le premier bloc remonte et rétrécit quand « et pourtant » arrive
    const k = ioC(P(t, 2.4, 0.5));
    s1a.d.style.transform = `translateY(${(-150 * k).toFixed(1)}px) scale(${(1 - 0.38 * k).toFixed(3)})`;
    s1a.d.style.opacity = 1 - 0.45 * k;
    motsR(s1b, t);
    s1b.d.style.transform = `translateY(${(-120 * k).toFixed(1)}px)`;
    [[shopV, 2.55], [shopL, 2.75]].forEach(([el, t0]) => { const q = P(t, t0, 0.5); entree(el, q, "", 90); traces(el, oC(P(t, t0, 0.8))); });
    // la boutique « LUI » passe une vidéo : image qui bouge, barre qui avance
    const im = $("blimg"); if (im) im.setAttribute("y", (140 - 30 * ((t * 0.6) % 1)).toFixed(1));
    const pr = $("blprog"); if (pr) pr.setAttribute("width", (10 + 130 * ((t * 0.35) % 1)).toFixed(1));
    const pl = $("blplay"); if (pl) pl.setAttribute("r", (26 + 3 * Math.sin(t * 8)).toFixed(1));
    const ds = `drop-shadow(0 0 ${(18 + 10 * Math.sin(t * 5)).toFixed(1)}px rgba(255,120,0,.55))`;
    shopL.style.filter = shopL.style.filter === "none" ? ds : shopL.style.filter + " " + ds;
    shopV.style.opacity = Math.min(+shopV.style.opacity, 1 - 0.5 * P(t, 3.9, 0.4));
    plus.forEach((el, i) => {
      const q = P(t, 3.98 + i * 0.2, 0.75);
      el.style.opacity = q <= 0 ? 0 : Math.min(1, q * 4) * (1 - P(q, 0.7, 0.3));
      el.style.transform = `translateY(${(-160 * oC(q)).toFixed(1)}px) scale(${(0.6 + 0.4 * oB(Math.min(1, q * 2.5))).toFixed(3)})`;
    });
    sortie(s1, P(t, 4.55, 0.23));
  }

  // ================================================================== S2 — « Pourquoi ? Parce que lui, on le voit » (4,75 → 7,3 s)
  const s2 = scene("s2");
  const pq = add(s2, `<div class="a t lum" style="top:780px;font-size:150px;white-space:nowrap"></div>`);
  const pqL = [..."POURQUOI ?"].map(c => { const s = document.createElement("span"); s.className = "w"; s.textContent = c; pq.appendChild(s); return s; });
  const rond = add(s2, `<div class="a" style="left:540px;top:900px;width:10px;height:10px;border-radius:50%;background:${GR}"></div>`);
  const s2b = bloc(s2, 520, [
    [64, [["PARCE", 5.5], ["QUE", 5.66], ["LUI,", 5.8]]],
    [196, [["ON", 6.12], ["LE", 6.26]]],
    [196, [["VOIT.", 6.40]]],
  ]);
  s2b.d.style.color = "#0B0B0B";
  const oeil = add(s2, `<svg class="a" style="left:290px;top:1180px" width="500" height="260" viewBox="0 0 500 260">
    <path class="tr" pathLength="1" d="M30 130 Q250 -40 470 130 Q250 300 30 130 Z" stroke="#0B0B0B" stroke-width="14"/>
    <g id="iris"><circle cx="250" cy="130" r="70" fill="#0B0B0B"/><circle cx="250" cy="130" r="30" fill="#FFD23F"/><circle cx="272" cy="108" r="12" fill="#fff"/></g>
    <rect id="paup" x="20" y="0" width="460" height="0" fill="#FF7A10"/></svg>`);
  function S2(t) {
    if (!montre(s2, t, 4.72, 7.32)) return;
    pqL.forEach((s, i) => {
      const k = P(t, 4.76 + i * 0.035, 0.38);
      s.style.opacity = k;
      s.style.filter = k < 1 ? `blur(${((1 - k) * 20).toFixed(1)}px)` : "none";
      s.style.transform = `translateY(${(-(1 - oB(k)) * 120).toFixed(1)}px)`;
    });
    const q = P(t, 5.3, 0.25);
    pq.style.opacity = 1 - q; pq.style.filter = q ? `blur(${q * 20}px)` : "none"; pq.style.transform = `scale(${1 + q * 0.4})`;
    const r = 1500 * oC(P(t, 5.42, 0.5));
    rond.style.width = rond.style.height = 2 * r + "px";
    rond.style.left = 540 - r + "px"; rond.style.top = 900 - r + "px";
    motsR(s2b, t, 0.36, 60, 16);
    const k = P(t, 6.0, 0.5);
    oeil.style.opacity = k > 0 ? 1 : 0;
    traces(oeil, oC(k));
    const ir = oB(P(t, 6.35, 0.35));
    $("iris").setAttribute("transform", `translate(250 130) scale(${ir.toFixed(3)}) translate(-250 -130) translate(${(14 * Math.sin(t * 3)).toFixed(1)} 0)`);
    // clignement
    const bl = P(t, 6.85, 0.18), h = 260 * (bl < 0.5 ? bl * 2 : (1 - bl) * 2);
    $("paup").setAttribute("height", h.toFixed(1)); $("paup").setAttribute("opacity", bl > 0 && bl < 1 ? 1 : 0);
    const e = P(t, 7.05, 0.26);
    s2.style.opacity = 1 - e; s2.style.transform = `scale(${1 - 0.12 * oC(e)})`; s2.style.filter = e ? `blur(${e * 18}px)` : "none";
  }

  // ================================================================== S3 — affiche ignorée, fil qui défile, arrêt sur la vidéo (7,3 → 14,5 s)
  const s3 = scene("s3");
  const s3t1 = bloc(s3, 250, [[100, [["VOTRE", 7.34], ["CLIENT", 7.52]]], [100, [["NE", 7.78], ["LIT", 8.10, "g"], ["PAS", 8.30]]]]);
  const s3t2 = bloc(s3, 250, [[92, [["IL", 9.5], ["FAIT", 9.6], ["DÉFILER", 9.74, "g"]]], [70, [["SON", 10.16], ["TÉLÉPHONE", 10.36]]]]);
  const s3t3 = bloc(s3, 250, [[42, [["SON", 11.22], ["POUCE", 11.40], ["NE", 11.88], ["S'ARRÊTE", 12.1], ["QUE", 12.52], ["SUR", 12.86]], "m"]]);
  const s3t4 = bloc(s3, 330, [[96, [["CE", 13.18], ["QUI", 13.36], ["BOUGE.", 13.50, "g"]]]]);
  const affiche = add(s3, `<div class="a carte" style="left:250px;top:560px;width:580px;height:760px;border-radius:14px;padding:34px;background:#FBFAF5">
    <div style="font-family:AB;font-size:96px;color:#B8B8B0;line-height:1">PROMO</div>
    <div style="font-family:AB;font-size:150px;color:#CFCFC7;line-height:1;margin-top:10px">-20%</div>
    <img src="${IMG("produit_3.jpg")}" style="width:300px;height:330px;object-fit:cover;margin:20px auto 0;filter:grayscale(1) contrast(.8);opacity:.55">
    <div class="m" style="font-size:24px;color:#B8B8B0;margin-top:16px;text-align:center">TOUT LE MOIS · ADRESSE …</div>
    <svg class="a" style="left:0;top:0" width="580" height="760"><path class="tr" pathLength="1" d="M60 80 L520 690 M520 80 L60 690" stroke="#FF5A00" stroke-width="22"/></svg></div>`);
  const tel = add(s3, `<div class="a ph" style="left:305px;top:520px;width:470px;height:940px"><div class="ecran" id="ecran3"><div id="fil" class="a" style="left:20px;top:20px;width:390px"></div>
    <div id="pouce" class="a" style="width:96px;height:96px;border-radius:50%;background:rgba(255,255,255,.55);border:5px solid #0B0B0B"></div></div></div>`);
  const fil = $("fil");
  const ordre = [2, 3, 5, 6, 1, 7, 3, 2, 5, 6, 4, 1, 7];
  const CIBLE = 10, PAS = 544;
  ordre.forEach((n, i) => add(fil, `<div class="a carte" style="left:0;top:${i * PAS}px;width:390px;height:520px;border-radius:24px">
    <div style="height:64px;display:flex;align-items:center;gap:12px;padding:0 16px"><div style="width:40px;height:40px;border-radius:50%;background:${i === CIBLE ? GR : "#D8D8D2"}"></div>
    <div><div style="width:${120 + (i * 37) % 90}px;height:12px;border-radius:6px;background:#CFCFC8"></div><div style="width:80px;height:10px;border-radius:5px;background:#E2E2DC;margin-top:8px"></div></div></div>
    <div style="height:400px;overflow:hidden;position:relative"><img ${i === CIBLE ? 'id="vidimg"' : ""} src="${IMG(`produit_${n}.jpg`)}" style="width:100%;height:100%;object-fit:cover">
    ${i === CIBLE ? `<div id="vidplay" class="a" style="left:145px;top:150px;width:100px;height:100px;border-radius:50%;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center"><svg width="40" height="44"><path d="M4 2 L38 22 L4 42 Z" fill="#FF5A00"/></svg></div>
      <div class="a" style="left:16px;right:16px;bottom:14px;height:8px;border-radius:4px;background:rgba(255,255,255,.5)"><div id="vidprog" style="height:100%;width:0;border-radius:4px;background:${GR}"></div></div>
      <div class="a m" style="left:14px;top:14px;background:#0B0B0B;color:#FFD23F;font-size:20px;padding:6px 12px;border-radius:8px;letter-spacing:2px">▶ VIDÉO</div>` : ""}</div>
    <div style="height:56px;display:flex;align-items:center;gap:18px;padding:0 18px"><div style="width:30px;height:26px;border-radius:6px;border:4px solid #C8C8C2"></div><div style="width:30px;height:26px;border-radius:6px;border:4px solid #C8C8C2"></div></div></div>`));
  const cadreVid = add(s3, `<div class="a" style="left:305px;top:520px;width:470px;height:940px;border-radius:66px;pointer-events:none"></div>`);
  const DEP = CIBLE * PAS + 20 + 260 - 450;
  function S3(t) {
    if (!montre(s3, t, 7.1, 14.55)) return;
    s3.style.opacity = P(t, 7.1, 0.25);
    motsR(s3t1, t); sortie(s3t1.d, P(t, 9.25, 0.25));
    motsR(s3t2, t); sortie(s3t2.d, P(t, 10.95, 0.25));
    motsR(s3t3, t, 0.3, 30, 12); sortie(s3t3.d, P(t, 13.0, 0.2), "", -40);
    motsR(s3t4, t, 0.36, 50, 18);
    s3t4.d.style.transform = `rotate(${(2.5 * Math.sin(t * 14) * P(t, 13.5, 0.2) * (1 - P(t, 14.1, 0.3))).toFixed(2)}deg)`;
    // affiche : arrive, se fait barrer, tombe
    const ka = P(t, 8.5, 0.45);
    if (t < 9.7) { affiche.style.display = "block"; entree(affiche, ka, "rotate(-4deg)", 120); traces(affiche, oC(P(t, 8.92, 0.4))); }
    else affiche.style.display = "none";
    const fa = P(t, 9.25, 0.4);
    if (fa > 0 && t < 9.7) { affiche.style.opacity = 1 - fa; affiche.style.transform = `rotate(${-4 - 18 * fa}deg) translateY(${700 * fa * fa}px)`; affiche.style.filter = `grayscale(1) blur(${fa * 10}px)`; }
    // téléphone + fil
    const kt = P(t, 9.45, 0.6);
    tel.style.opacity = kt > 0 ? 1 : 0;
    const e = P(t, 14.25, 0.3);
    tel.style.transform = `translateY(${((1 - oB(kt)) * 1300 - 900 * e * e).toFixed(1)}px)`;
    tel.style.filter = e ? `blur(${e * 20}px)` : "none";
    const u = P(t, 9.74, 13.3 - 9.74);
    // profil : accélère (0 → 0,3), vitesse constante, puis décélère (0,65 → 1)
    let p;
    const a1 = 0.3, a2 = 0.65, vmax = 1 / (0.5 * a1 + (a2 - a1) + 0.5 * (1 - a2));
    if (u < a1) p = 0.5 * vmax * u * u / a1;
    else if (u < a2) p = 0.5 * vmax * a1 + vmax * (u - a1);
    else { const r = u - a2; p = 0.5 * vmax * a1 + vmax * (a2 - a1) + vmax * (r - 0.5 * r * r / (1 - a2)); }
    fil.style.transform = `translateY(${(-DEP * p).toFixed(1)}px)`;
    const vit = u > 0 && u < 1 ? (u < a1 ? u / a1 : u < a2 ? 1 : 1 - (u - a2) / (1 - a2)) : 0;
    fil.style.filter = vit > 0.05 ? `blur(${(vit * 7).toFixed(1)}px)` : "none";
    // pouce : gestes de balayage
    const po = $("pouce");
    const gp = t >= 9.9 && t < 12.6 ? ((t - 9.9) % 0.55) / 0.55 : -1;
    po.style.opacity = gp < 0 ? 0 : Math.sin(Math.PI * gp) * 0.95;
    po.style.left = "250px"; po.style.top = (gp < 0 ? 600 : 640 - 420 * oC(gp)).toFixed(1) + "px";
    // la vidéo s'anime une fois le fil arrêté
    const kv = P(t, 13.25, 0.3);
    $("vidplay").style.opacity = 1 - kv; $("vidplay").style.transform = `scale(${1 + kv * 0.6})`;
    $("vidimg").style.transform = `scale(${(1 + 0.18 * P(t, 13.25, 1.3)).toFixed(3)}) translateY(${(-20 * P(t, 13.25, 1.3)).toFixed(1)}px)`;
    $("vidprog").style.width = (100 * P(t, 13.25, 6)).toFixed(1) + "%";
    cadreVid.style.boxShadow = kv > 0 ? `0 0 0 ${(8 + 6 * Math.sin(t * 9)).toFixed(1)}px rgba(255,120,0,${(0.7 * kv * (1 - e)).toFixed(2)}), 0 0 80px rgba(255,120,0,${(0.5 * kv * (1 - e)).toFixed(2)})` : "none";
    cadreVid.style.transform = tel.style.transform;
  }

  // ================================================================== S4 — produit, visage, voix (14,5 → 19,3 s)
  const s4 = scene("s4");
  const s4t = bloc(s4, 250, [[110, [["UNE", 14.54], ["VIDÉO,", 14.70, "g"]]], [58, [["C'EST…", 15.30]], "m"]]);
  const fan = [[1, -300, 60, -14, 0.8], [6, 300, 60, 14, 0.8], [2, -165, -10, -7, 0.9], [7, 165, -10, 7, 0.9], [4, 0, 0, 0, 1.12]].map(([n, x, y, r, s], i) => ({
    el: add(s4, `<div class="a carte" style="left:390px;top:560px;width:300px;height:420px;border:6px solid #fff"><img src="${IMG(`produit_${n}.jpg`)}" style="width:100%;height:100%;object-fit:cover"></div>`), x, y, r, s, i,
  }));
  const fanPlay = add(s4, `<div class="a" style="left:470px;top:700px;width:140px;height:140px;border-radius:50%;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.25)"><svg width="54" height="60"><path d="M6 3 L52 30 L6 57 Z" fill="#FF5A00"/></svg></div>`);
  const viseur = add(s4, `<div class="a" style="left:270px;top:500px;width:540px;height:620px">
    <svg width="540" height="620" viewBox="0 0 540 620">
      <rect x="10" y="10" width="520" height="600" rx="40" fill="#fff" stroke="none" opacity=".9"/>
      <path d="M20 110 V30 Q20 20 30 20 H110 M430 20 H510 Q520 20 520 30 V110 M520 510 V590 Q520 600 510 600 H430 M110 600 H30 Q20 600 20 590 V510" fill="none" stroke="#0B0B0B" stroke-width="12" stroke-linecap="round"/>
      <path class="tr" pathLength="1" d="M270 140 C200 140 175 200 178 260 C181 330 220 380 270 380 C320 380 359 330 362 260 C365 200 340 140 270 140 Z" stroke="#0B0B0B" stroke-width="10"/>
      <path class="tr" pathLength="1" d="M182 230 C190 150 350 130 362 235 C330 200 260 190 182 230 Z" stroke="#0B0B0B" stroke-width="10" fill="none"/>
      <path class="tr" pathLength="1" d="M232 300 Q270 335 308 300" stroke="#FF5A00" stroke-width="10"/>
      <path class="tr" pathLength="1" d="M120 560 C130 450 200 410 270 410 C340 410 410 450 420 560" stroke="#0B0B0B" stroke-width="10"/>
      <circle id="oeilg" cx="232" cy="262" r="9" fill="#0B0B0B"/><circle id="oeild" cx="308" cy="262" r="9" fill="#0B0B0B"/>
      <circle id="rec" cx="60" cy="70" r="0" fill="#FF3B1F"/>
      <text x="82" y="80" font-family="PX" font-weight="700" font-size="28" fill="#0B0B0B">REC</text>
      <text id="tc" x="480" y="80" text-anchor="end" font-family="PX" font-weight="600" font-size="26" fill="#0B0B0B">00:00</text>
    </svg></div>`);
  const voix = add(s4, `<div class="a" style="left:120px;top:560px;width:840px;height:520px">
    <div class="a" style="left:330px;top:0;width:180px;height:180px;border-radius:50%;background:${GR};display:flex;align-items:center;justify-content:center;box-shadow:0 20px 50px rgba(255,90,0,.35)">
    <svg width="80" height="110" viewBox="0 0 80 110"><rect x="22" y="4" width="36" height="62" rx="18" fill="#0B0B0B"/><path d="M8 50 Q8 84 40 84 Q72 84 72 50 M40 84 V104 M22 104 H58" fill="none" stroke="#0B0B0B" stroke-width="8" stroke-linecap="round"/></svg></div>
    <div id="onde" class="a" style="left:0;top:240px;width:840px;height:260px;display:flex;align-items:center;justify-content:center;gap:10px"></div></div>`);
  const barres = [...Array(30)].map(() => add($("onde"), `<div style="width:18px;border-radius:9px;background:#0B0B0B"></div>`));
  const lab = [
    bloc(s4, 1170, [[86, [["VOTRE", 15.58], ["PRODUIT", 15.74]]], [86, [["EN", 16.12], ["ACTION", 16.32, "g"]]]]),
    bloc(s4, 1200, [[96, [["VOTRE", 16.94], ["VISAGE", 17.22, "g"]]]]),
    bloc(s4, 1200, [[96, [["VOTRE", 18.10], ["VOIX", 18.30, "g"]]]]),
  ];
  const chips = ["PRODUIT", "VISAGE", "VOIX"].map((x, i) => add(s4, `<div class="a pill" style="left:${85 + i * 310}px;top:1420px;width:290px;height:84px;font-size:34px;border:5px solid #0B0B0B;background:#fff;color:#0B0B0B">${x}</div>`));
  const chipT = [15.74, 17.22, 18.30];
  function S4(t) {
    if (!montre(s4, t, 14.4, 19.35)) return;
    s4.style.opacity = P(t, 14.4, 0.2);
    motsR(s4t, t);
    // éventail de produits (cartes inclinées en 3D qui se posent)
    const fo = P(t, 16.75, 0.35);
    fan.forEach(c => {
      const k = oC(P(t, 15.6 + c.i * 0.1, 0.65));
      const fl = 10 * Math.sin(t * 1.6 + c.i);
      const x = lerp(c.x * 2.6, c.x, k) + (c.i < 4 ? Math.sign(c.x) * 900 * fo * fo : 0);
      const y = lerp(c.y + 500, c.y, k) + fl - (c.i === 4 ? 700 * fo * fo : 0);
      c.el.style.opacity = Math.min(1, k * 1.5) * (1 - fo);
      c.el.style.filter = k < 1 || fo ? `blur(${((1 - k) * 16 + fo * 18).toFixed(1)}px)` : "none";
      c.el.style.zIndex = c.i;
      c.el.style.transform = `perspective(1500px) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotateY(${((1 - k) * (c.x >= 0 ? -70 : 70)).toFixed(1)}deg) rotateX(${((1 - k) * 45).toFixed(1)}deg) rotateZ(${(c.r * k).toFixed(2)}deg) scale(${(c.s * (c.i === 4 ? 1 + 0.03 * Math.sin(t * 3) : 1)).toFixed(3)})`;
    });
    const kp = P(t, 16.2, 0.3);
    fanPlay.style.opacity = kp * (1 - fo); fanPlay.style.transform = `scale(${(oB(kp) * (1 + 0.06 * Math.sin(t * 7))).toFixed(3)}) translateY(${(-700 * fo * fo).toFixed(1)}px)`;
    // viseur caméra + visage
    const kv = P(t, 16.85, 0.4), vo = P(t, 17.95, 0.3);
    viseur.style.display = t > 16.8 && t < 18.3 ? "block" : "none";
    entree(viseur, kv, `translateX(${(-900 * vo * vo).toFixed(1)}px)`, 80);
    if (vo) viseur.style.opacity = 1 - vo;
    traces(viseur, oC(P(t, 17.0, 0.7)));
    $("rec").setAttribute("r", Math.floor(t * 2.5) % 2 ? 0 : 14);
    $("tc").textContent = "00:0" + Math.floor(cl(t - 16.9, 0, 9));
    const cg = P(t, 17.6, 0.15);
    ["oeilg", "oeild"].forEach(id => $(id).setAttribute("r", (9 * (cg > 0 && cg < 1 ? Math.abs(1 - 2 * cg) : 1) * P(t, 17.3, 0.2)).toFixed(1)));
    // voix : micro + onde
    const kx = P(t, 18.0, 0.4);
    voix.style.display = t > 17.95 ? "block" : "none";
    entree(voix, kx, "", 90);
    barres.forEach((b, i) => {
      const a = Math.abs(Math.sin(t * 7.3 + i * 0.7) * 0.6 + Math.sin(t * 13.1 + i * 1.9) * 0.4);
      const env = Math.sin(Math.PI * (i + 1) / 31);
      b.style.height = (24 + 220 * a * env * P(t, 18.1 + i * 0.01, 0.3)).toFixed(1) + "px";
      b.style.background = i % 3 === 1 ? "#FF5A00" : "#0B0B0B";
    });
    // étiquettes : chacune remplace la précédente
    motsR(lab[0], t, 0.36); sortie(lab[0].d, P(t, 16.8, 0.2));
    motsR(lab[1], t, 0.36); sortie(lab[1].d, P(t, 17.95, 0.2));
    motsR(lab[2], t, 0.36);
    chips.forEach((c, i) => {
      const k = P(t, 15.0 + i * 0.12, 0.4), on = P(t, chipT[i], 0.2);
      entree(c, k, "", 40);
      c.style.background = on > 0.5 ? GR : "#fff";
      c.style.transform += ` scale(${(1 + 0.12 * Math.sin(Math.PI * on)).toFixed(3)})`;
      c.textContent = (on > 0.5 ? "✓ " : "") + ["PRODUIT", "VISAGE", "VOIX"][i];
    });
    sortie(s4, P(t, 19.12, 0.22));
  }

  // ================================================================== S5 — quelques secondes, confiance, achat (19,3 → 26,6 s)
  const s5 = scene("s5");
  const s5t = bloc(s5, 250, [[88, [["EN", 19.32], ["QUELQUES", 19.44]]], [100, [["SECONDES", 19.66, "g"]]]]);
  const chrono = add(s5, `<div class="a t" style="top:520px;font-size:170px;text-transform:none">0,0 s</div>`);
  const barre = add(s5, `<div class="a" style="left:120px;top:730px;width:840px;height:64px;border-radius:32px;background:#E4E4DE;overflow:hidden"><div id="rempl" style="height:100%;width:0;border-radius:32px;background:${GR};box-shadow:0 0 30px rgba(255,110,0,.6)"></div></div>`);
  const s5t2 = bloc(s5, 880, [[60, [["ELLE", 20.32], ["FAIT", 20.50], ["CE", 20.70], ["QU'AUCUN", 20.98]]], [84, [["TEXTE", 21.36, "g"], ["NE", 21.72], ["FAIT.", 21.88]]]]);
  const papier = add(s5, `<div class="a carte" style="left:250px;top:1110px;width:580px;height:330px;padding:36px 40px;border-radius:18px">
    ${[1, .92, .97, .85, .95, .6].map((w, i) => `<div class="ligne" style="height:18px;width:${w * 100}%;border-radius:9px;background:#D5D5CF;margin-bottom:24px"></div>`).join("")}</div>`);
  const lignes = [...papier.querySelectorAll(".ligne")];
  const s5t3 = bloc(s5, 300, [[78, [["ELLE", 22.5], ["DONNE", 22.68]]], [150, [["CONFIANCE", 22.94, "g"]]]]);
  const coche = add(s5, `<svg class="a" style="left:330px;top:720px" width="420" height="420" viewBox="0 0 420 420">
    <circle id="halo" cx="210" cy="210" r="170" fill="rgba(255,170,40,.18)"/>
    <circle class="tr" pathLength="1" cx="210" cy="210" r="170" stroke="#FF5A00" stroke-width="18" transform="rotate(-90 210 210)"/>
    <path class="tr" pathLength="1" d="M125 215 L185 275 L300 150" stroke="#0B0B0B" stroke-width="26"/></svg>`);
  const confet = [...Array(46)].map(() => {
    const a = rnd() * Math.PI * 2, v = 700 + rnd() * 900, c = ["#FFD23F", "#FF5A00", "#0B0B0B", "#FF8A00"][Math.floor(rnd() * 4)];
    const w = 14 + rnd() * 16, h = 8 + rnd() * 14;
    return { el: add(s5, `<div class="a" style="left:0;top:0;width:${w}px;height:${h}px;background:${c};border-radius:3px"></div>`), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 500, r: rnd() * 720 - 360 };
  });
  const s5t4 = bloc(s5, 250, [[70, [["ON", 24.54], ["ACHÈTE", 24.62, "g"], ["À", 24.92], ["CEUX", 25.02]]], [70, [["EN", 25.16], ["QUI", 25.32], ["ON", 25.44], ["A", 25.54], ["CONFIANCE", 25.68]]]]);
  const fiche = add(s5, `<div class="a carte" style="left:250px;top:520px;width:580px;height:640px;border-radius:30px">
    <img src="${IMG("produit_7.jpg")}" style="width:100%;height:500px;object-fit:cover"><div style="padding:22px 30px;display:flex;justify-content:space-between;align-items:center">
    <div><div style="width:220px;height:20px;border-radius:10px;background:#0B0B0B"></div><div style="width:140px;height:14px;border-radius:7px;background:#CFCFC8;margin-top:12px"></div></div>
    <div style="font-family:AB;font-size:30px;color:#FF5A00">★★★★★</div></div></div>`);
  const btn = add(s5, `<div class="a pill" style="left:230px;top:1220px;width:620px;height:130px;font-size:52px;background:#0B0B0B;color:#fff">ACHETER</div>`);
  const cur5 = add(s5, `<div class="a" style="left:0;top:0">${curseur}</div>`);
  const onde5 = add(s5, `<div class="a" style="left:540px;top:1285px;width:10px;height:10px;border-radius:50%;border:6px solid #FF5A00"></div>`);
  function S5(t) {
    if (!montre(s5, t, 19.15, 26.7)) return;
    s5.style.opacity = P(t, 19.15, 0.2);
    // A : chrono + barre (référence « barre de progression »)
    const fa = P(t, 22.25, 0.25);
    motsR(s5t, t); sortie(s5t.d, fa);
    const kb = P(t, 19.5, 1.5), vb = ioC(kb);
    entree(chrono, P(t, 19.4, 0.3), "", 40); if (fa) sortie(chrono, fa);
    chrono.textContent = (3 * vb).toFixed(1).replace(".", ",") + " s";
    entree(barre, P(t, 19.45, 0.3), "", 30); if (fa) sortie(barre, fa);
    $("rempl").style.width = (vb * 100).toFixed(1) + "%";
    motsR(s5t2, t, 0.34); sortie(s5t2.d, fa);
    entree(papier, P(t, 20.7, 0.4), "", 60);
    lignes.forEach((l, i) => { const q = P(t, 21.4 + i * 0.06, 0.4); l.style.transform = `translateX(${(q * q * (i % 2 ? 700 : -700)).toFixed(1)}px)`; l.style.opacity = 1 - q; });
    if (fa) sortie(papier, fa);
    // B : confiance + coche + confettis (référence « Done »)
    const fb = P(t, 24.15, 0.25);
    motsR(s5t3, t, 0.4); sortie(s5t3.d, fb);
    coche.style.display = t > 22.5 && t < 24.4 ? "block" : "none";
    entree(coche, P(t, 22.55, 0.35), "", 40); if (fb) sortie(coche, fb);
    traces(coche, 0);
    const [cer, che] = coche.querySelectorAll(".tr");
    cer.style.strokeDashoffset = 1 - oC(P(t, 22.6, 0.5)); che.style.strokeDashoffset = 1 - oC(P(t, 22.95, 0.35));
    $("halo").setAttribute("r", (170 + 40 * oC(P(t, 23.0, 0.6))).toFixed(1)); $("halo").setAttribute("opacity", (1 - P(t, 23.0, 0.9)).toFixed(2));
    const tc = t - 23.0;
    confet.forEach(c => {
      if (tc < 0 || tc > 1.6) { c.el.style.display = "none"; return; }
      c.el.style.display = "block";
      const x = 540 + c.vx * tc * 0.9 * Math.exp(-tc * 0.8), y = 930 + c.vy * tc * Math.exp(-tc * 0.9) + 650 * tc * tc;
      c.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(c.r * tc).toFixed(1)}deg)`;
      c.el.style.opacity = 1 - P(tc, 1.1, 0.5);
    });
    // C : fiche produit, curseur qui clique « ACHETER » (référence « Apply → Booked »)
    const vis = t > 24.2;
    [fiche, btn, cur5].forEach(e => e.style.display = vis ? "block" : "none");
    btn.style.display = vis ? "flex" : "none";
    motsR(s5t4, t, 0.34);
    entree(fiche, P(t, 24.25, 0.4), "", 80);
    entree(btn, P(t, 24.35, 0.35), "", 60);
    const clic = 24.95, mv = ioC(P(t, 24.4, 0.5));
    const cx = lerp(1000, 560, mv), cy = lerp(1700, 1300, mv);
    const press = t > clic && t < clic + 0.12 ? 0.9 : 1;
    cur5.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${press})`;
    cur5.style.opacity = P(t, 24.4, 0.15) * (1 - P(t, 25.6, 0.3));
    const ok = t >= clic + 0.08;
    btn.style.background = ok ? GR : "#0B0B0B"; btn.style.color = ok ? "#0B0B0B" : "#fff";
    btn.textContent = ok ? "✓ ACHETÉ" : "ACHETER";
    btn.style.transform += ` scale(${(t > clic && t < clic + 0.15 ? 0.94 : 1) * (1 + 0.08 * Math.sin(Math.PI * P(t, clic + 0.08, 0.3)))})`;
    const r = P(t, clic, 0.6);
    onde5.style.display = r > 0 && r < 1 ? "block" : "none";
    const rr = 20 + 330 * oC(r);
    onde5.style.width = onde5.style.height = 2 * rr + "px"; onde5.style.left = 540 - rr + "px"; onde5.style.top = 1285 - rr + "px"; onde5.style.opacity = 1 - r;
    sortie(s5, P(t, 26.45, 0.22));
  }

  // ================================================================== S6 — une fois, jour et nuit, partout (26,6 → 34,9 s)
  const s6 = scene("s6");
  const s6a = bloc(s6, 260, [[110, [["LE", 26.74], ["PLUS", 26.98]]], [140, [["FORT", 27.08, "g"], ["?", 27.2, "g"]]]]);
  const s6b = bloc(s6, 600, [[74, [["VOUS", 27.68], ["LA", 27.82], ["FAITES", 27.92]]], [150, [["UNE", 28.06], ["FOIS.", 28.40, "g"]]]]);
  const tampon = add(s6, `<div class="a" style="left:340px;top:1010px;width:400px;height:400px;border-radius:50%;border:14px solid #0B0B0B;display:flex;align-items:center;justify-content:center;background:${GR};font-family:AB;font-size:190px;color:#0B0B0B">1×</div>`);
  const s6c = bloc(s6, 250, [[70, [["ELLE", 29.12], ["TRAVAILLE", 29.22]]], [70, [["POUR", 29.56], ["VOUS", 29.76, "g"]]]]);
  const ciel = add(s6, `<svg class="a" style="left:90px;top:520px" width="900" height="620" viewBox="0 0 900 620">
    <path class="tr" pathLength="1" d="M80 520 A370 370 0 0 1 820 520" stroke="var(--ink)" stroke-width="6" stroke-dasharray="1 1" opacity=".5"/>
    <line x1="40" y1="520" x2="860" y2="520" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>
    <g id="etoiles">${[...Array(18)].map(() => `<circle cx="${(80 + rnd() * 740).toFixed(0)}" cy="${(60 + rnd() * 380).toFixed(0)}" r="${(3 + rnd() * 4).toFixed(1)}" fill="#fff"/>`).join("")}</g>
    <g id="soleil"><circle r="62" fill="url(#gs)"/>${[...Array(10)].map((_, i) => `<line x1="0" y1="-82" x2="0" y2="-104" stroke="#FFB020" stroke-width="9" stroke-linecap="round" transform="rotate(${i * 36})"/>`).join("")}</g>
    <g id="lune"><circle r="58" fill="#F3F0E0"/><circle cx="26" cy="-18" r="50" fill="#0B0B0B"/></g>
    <defs><radialGradient id="gs"><stop offset="0" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF5A00"/></radialGradient></defs>
    <g transform="translate(450 390)"><rect x="-80" y="-140" width="160" height="290" rx="26" fill="#0B0B0B"/><rect x="-68" y="-128" width="136" height="266" rx="18" fill="#222"/>
    <path d="M-16 -22 L22 0 L-16 22 Z" fill="#FFD23F"/><rect x="-54" y="110" width="108" height="8" rx="4" fill="#444"/><rect id="prog6" x="-54" y="110" width="10" height="8" rx="4" fill="#FF5A00"/></g></svg>`);
  const jour = add(s6, `<div class="a t" style="left:90px;right:auto;top:1190px;font-size:120px">JOUR</div>`);
  const nuitT = add(s6, `<div class="a t" style="left:auto;right:90px;top:1190px;font-size:120px">NUIT</div>`);
  const etT = add(s6, `<div class="a t" style="top:1225px;font-size:60px">ET</div>`);
  const sur = bloc(s6, 250, [[46, [["ELLE", 31.08], ["EST", 31.08], ["PARTOUT", 31.1, "g"]], "m"]], "lum");
  const RES = [
    ["logo_whatsapp.png", "WHATSAPP", 290, 640, 31.28, "#25D366"],
    ["logo_facebook.png", "FACEBOOK", 790, 640, 31.96, "#1877F2"],
    ["logo_tiktok.png", "TIKTOK", 290, 1110, 32.90, "#25F4EE"],
    ["logo_youtube.png", "YOUTUBE", 790, 1110, 33.70, "#FF0000"],
    ["logo_instagram.png", "INSTAGRAM", 540, 1380, 34.10, "#E1306C"],
  ];
  const liens = add(s6, `<svg class="a" style="left:0;top:0" width="1080" height="1920">${RES.map(r => `<path class="flux" pathLength="1000" d="M540 875 L${r[2]} ${r[3]}" stroke="#FF8A00" stroke-width="6" stroke-linecap="round" fill="none"/>`).join("")}</svg>`);
  const centre = add(s6, `<div class="a" style="left:465px;top:740px;width:150px;height:270px;border-radius:26px;background:#0B0B0B;border:4px solid #FF8A00;overflow:hidden;box-shadow:0 0 60px rgba(255,120,0,.6)"><img src="${IMG("produit_4.jpg")}" style="width:100%;height:100%;object-fit:cover" id="img6"></div>`);
  const icones = RES.map(([f, nom, x, y, t0, c], i) => {
    const sz = i === 4 ? 170 : 220;
    const el = add(s6, `<div class="a" style="left:${x - 160}px;top:${y - sz / 2 - 20}px;width:320px;text-align:center">
      ${f ? `<img src="${IMG(f)}" style="height:${sz}px;max-width:${sz * 1.4}px;margin:0 auto;object-fit:contain;filter:drop-shadow(0 0 34px ${c}aa)">`
          : `<div style="height:${sz}px;width:${sz}px;margin:0 auto;border-radius:48px;background:#fff;display:flex;align-items:center;justify-content:center;font-family:AB;font-size:44px;color:#0B0B0B;box-shadow:0 0 40px rgba(255,255,255,.45)">TIKTOK</div>`}
      <div class="m" style="font-size:30px;color:#fff;margin-top:14px">${nom}</div></div>`);
    return { el, t0 };
  });
  function S6(t) {
    if (!montre(s6, t, 26.5, 34.95)) return;
    s6.style.opacity = P(t, 26.5, 0.2);
    const fa = P(t, 28.62, 0.25);
    motsR(s6a, t, 0.36); sortie(s6a.d, fa);
    motsR(s6b, t, 0.36); sortie(s6b.d, fa);
    const ks = P(t, 28.3, 0.3);
    tampon.style.opacity = ks > 0 ? (1 - fa) : 0;
    tampon.style.transform = `scale(${(2.4 - 1.4 * oC(ks)).toFixed(3)}) rotate(${(-12 * oC(ks)).toFixed(1)}deg) translate(${(ks > 0.8 && ks < 1 ? 6 * Math.sin(t * 90) : 0).toFixed(1)}px,${(-60 * fa).toFixed(1)}px)`;
    tampon.style.filter = fa ? `blur(${fa * 20}px)` : "none";
    // jour → nuit
    const vis = t > 28.6 && t < 31.3;
    [ciel, jour, nuitT, etT].forEach(e => e.style.display = vis ? "block" : "none");
    const fc = P(t, 31.0, 0.28);
    motsR(s6c, t, 0.34); sortie(s6c.d, fc);
    entree(ciel, P(t, 28.7, 0.4), "", 60); if (fc) sortie(ciel, fc);
    traces(ciel, oC(P(t, 28.75, 0.8)));
    const as = Math.PI * (1 - ioC(P(t, 28.9, 1.55)));
    $("soleil").setAttribute("transform", `translate(${(450 + 370 * Math.cos(as)).toFixed(1)} ${(520 - 370 * Math.sin(as)).toFixed(1)}) rotate(${(t * 40).toFixed(1)})`);
    $("soleil").setAttribute("opacity", (1 - P(t, 30.3, 0.25)).toFixed(2));
    const al = Math.PI * (1 - 0.45 * oC(P(t, 30.45, 0.7)));
    $("lune").setAttribute("transform", `translate(${(450 + 370 * Math.cos(al)).toFixed(1)} ${(520 - 370 * Math.sin(al)).toFixed(1)})`);
    $("lune").setAttribute("opacity", P(t, 30.4, 0.3).toFixed(2));
    $("etoiles").setAttribute("opacity", P(t, 30.5, 0.4).toFixed(2));
    $("prog6").setAttribute("width", (10 + 98 * ((t * 0.5) % 1)).toFixed(1));
    entree(jour, P(t, 29.9, 0.32), "", 50); entree(etT, P(t, 30.3, 0.3), "", 40); entree(nuitT, P(t, 30.5, 0.32), "", 50);
    if (fc) [jour, nuitT, etT].forEach(e => sortie(e, fc));
    // partout : réseaux reliés à la vidéo (lignes de repère qui coulent, comme la charte des cartes)
    const vp = t > 30.95;
    [liens, centre, ...icones.map(i => i.el)].forEach(e => e.style.display = vp ? "block" : "none");
    motsR(sur, t, 0.34);
    entree(centre, P(t, 31.0, 0.35), "", 40);
    $("img6").style.transform = `scale(${(1.1 + 0.1 * Math.sin(t * 1.4)).toFixed(3)})`;
    liens.querySelectorAll(".flux").forEach((p, i) => {
      const k = P(t, RES[i][4] - 0.15, 0.4);
      p.style.opacity = k > 0 ? 0.85 : 0;
      if (k < 1) { p.style.strokeDasharray = `${(k * 1000).toFixed(1)} 1000`; p.style.strokeDashoffset = 0; }
      else { p.style.strokeDasharray = "16 14"; p.style.strokeDashoffset = (-(t - RES[i][4]) * 90).toFixed(1); }
    });
    icones.forEach(({ el, t0 }, i) => {
      const k = P(t, t0 - 0.05, 0.42);
      el.style.opacity = k;
      el.style.filter = k < 1 ? `blur(${((1 - k) * 18).toFixed(1)}px)` : "none";
      el.style.transform = `scale(${(0.4 + 0.6 * oB(k)).toFixed(3)}) translateY(${(8 * Math.sin(t * 2 + i)).toFixed(1)}px)`;
    });
    sortie(s6, P(t, 34.72, 0.22));
  }

  // ================================================================== S7 — la vraie question (34,9 → 41,2 s), fond sombre
  const s7 = scene("s7");
  const s7a = bloc(s7, 330, [[44, [["ALORS,", 34.94], ["LA", 35.18], ["QUESTION", 35.24], ["N'EST", 35.44], ["PAS", 35.64]], "m"]]);
  const rech = add(s7, `<div class="a" style="left:70px;top:520px;width:940px;height:150px;border-radius:75px;background:rgba(255,255,255,.08);border:3px solid rgba(255,255,255,.75);box-shadow:0 0 50px rgba(255,120,0,.35),inset 0 0 30px rgba(255,255,255,.08);display:flex;align-items:center;padding:0 40px;gap:26px">
    <svg width="54" height="54" viewBox="0 0 54 54"><circle cx="22" cy="22" r="16" fill="none" stroke="#fff" stroke-width="6"/><path d="M34 34 L50 50" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>
    <div style="position:relative;flex:1"><span id="q1" style="font-family:PX;font-weight:600;font-size:40px;color:#fff;white-space:nowrap"></span><span id="caret" style="display:inline-block;width:4px;height:46px;background:#FF8A00;vertical-align:middle;margin-left:4px"></span>
    <div id="barre7" class="a" style="left:0;top:50%;height:8px;border-radius:4px;background:#FF5A00;width:0"></div></div></div>`);
  const Q1 = "Est-ce que j'ai besoin d'une vidéo ?";
  const s7b = bloc(s7, 330, [[50, [["C'EST", 37.86]], "m"]]);
  const s7c = bloc(s7, 470, [
    [124, [["COMBIEN", 38.40]]], [100, [["DE", 38.74], ["CLIENTS", 38.86]]],
    [100, [["JE", 39.2], ["LAISSE", 39.44]]], [150, [["PARTIR", 39.60, "g"]]], [100, [["SANS", 39.92], ["ELLE ?", 40.16]]],
  ], "lum");
  const gens = [...Array(7)].map((_, i) => add(s7, `<svg class="a" style="left:${88 + i * 130}px;top:1350px" width="110" height="170" viewBox="0 0 110 170"><circle cx="55" cy="36" r="30" fill="#fff"/><path d="M8 168 C8 96 30 78 55 78 C80 78 102 96 102 168 Z" fill="#fff"/></svg>`));
  function S7(t) {
    if (!montre(s7, t, 34.85, 41.25)) return;
    s7.style.opacity = P(t, 34.85, 0.2);
    motsR(s7a, t, 0.3, 30, 12); sortie(s7a.d, P(t, 37.65, 0.2), "", -40);
    // barre de recherche qui se tape (référence « Where can I get an editor »), puis barrée et effacée
    const kr = P(t, 35.6, 0.4), fr = P(t, 38.05, 0.3);
    entree(rech, kr, "", 50); if (fr) sortie(rech, fr);
    const n = Math.floor(Q1.length * P(t, 36.12, 1.35));
    const eff = Math.floor(Q1.length * P(t, 37.75, 0.3));
    $("q1").textContent = Q1.slice(0, Math.max(0, n - eff));
    $("caret").style.opacity = Math.floor(t * 3) % 2 ? 1 : 0.15;
    const bb = P(t, 37.45, 0.25);
    $("barre7").style.width = (oC(bb) * 760 * (1 - P(t, 37.75, 0.3))).toFixed(1) + "px";
    rech.style.transform += ` translateX(${(bb > 0 && bb < 1 ? 10 * Math.sin(t * 80) : 0).toFixed(1)}px)`;
    motsR(s7b, t, 0.3, 30, 12);
    motsR(s7c, t, 0.36, 50, 18);
    // des clients qui s'en vont
    gens.forEach((g, i) => {
      const k = P(t, 38.86 + i * 0.07, 0.35);
      const pa = P(t, 39.6 + i * 0.13, 0.7);
      g.style.opacity = k * (1 - pa);
      g.style.filter = pa ? `blur(${(pa * 10).toFixed(1)}px) grayscale(1)` : "none";
      g.style.transform = `translate(${(pa * pa * 900).toFixed(1)}px,${((1 - oB(k)) * 80 + (pa > 0 ? -12 * Math.abs(Math.sin(t * 12 + i)) : 0)).toFixed(1)}px)`;
    });
    sortie(s7, P(t, 41.0, 0.22));
  }

  // ================================================================== S8 — LUKOJI, appel à l'action (41,2 → fin)
  const s8 = scene("s8");
  const logo = add(s8, `<img class="a" src="${B}/../../../../brand/originals/horizontal_noir_transparent_2800x800.png" style="left:240px;top:250px;width:600px">`);
  const s8a = bloc(s8, 520, [[78, [["ON", 41.92], ["CRÉE", 42.02], ["VOS", 42.24], ["VIDÉOS", 42.34]]], [160, [["DE", 42.64], ["A", 42.80, "g"], ["À", 43.02], ["Z", 43.10, "g"]]]]);
  const etapes = ["SCRIPT", "VOIX OFF", "MONTAGE", "MOTION DESIGN"].map((x, i) => add(s8, `<div class="a pill" style="left:${[90, 560, 90, 560][i]}px;top:${[900, 900, 1010, 1010][i]}px;width:430px;height:90px;font-size:34px;border:5px solid #0B0B0B;background:#fff;color:#0B0B0B">${x}</div>`));
  const btn8 = add(s8, `<div class="a pill" style="left:70px;top:1170px;width:940px;height:150px;font-size:44px;background:#0B0B0B;color:#fff;box-shadow:0 24px 60px rgba(11,11,11,.3)"></div>`);
  const ENV = `<svg width="62" height="46" viewBox="0 0 62 46"><rect x="3" y="3" width="56" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="6"/><path d="M5 6 L31 26 L57 6" fill="none" stroke="currentColor" stroke-width="6"/></svg>`;
  const cur8 = add(s8, `<div class="a" style="left:0;top:0">${curseur}</div>`);
  const onde8 = add(s8, `<div class="a" style="left:0;top:0;width:10px;height:10px;border-radius:50%;border:6px solid #FF5A00"></div>`);
  function S8(t) {
    if (!montre(s8, t, 41.05, 99)) return;
    s8.style.opacity = P(t, 41.05, 0.25);
    const kl = P(t, 41.15, 0.55);
    logo.style.opacity = kl; logo.style.filter = kl < 1 ? `blur(${(1 - kl) * 24}px)` : "none";
    logo.style.transform = `scale(${(0.7 + 0.3 * oB(kl) + 0.015 * Math.sin(t * 2)).toFixed(3)})`;
    motsR(s8a, t, 0.34);
    etapes.forEach((e, i) => { entree(e, P(t, 42.5 + i * 0.16, 0.35), "", 50); e.style.transform += ` rotate(${(i % 2 ? 1.5 : -1.5)}deg)`; });
    btn8.style.display = t > 43.5 ? "flex" : "none";
    entree(btn8, P(t, 43.55, 0.35), "", 70);
    const clic = 44.3, ok = t >= clic + 0.08;
    btn8.innerHTML = ok ? `✓ MESSAGE ENVOYÉ` : `${ENV}<span>ÉCRIVEZ-NOUS EN PRIVÉ</span>`;
    btn8.style.background = ok ? GR : "#0B0B0B"; btn8.style.color = ok ? "#0B0B0B" : "#fff";
    btn8.style.transform += ` scale(${((t > clic && t < clic + 0.15) ? 0.95 : 1) * (1 + 0.07 * Math.sin(Math.PI * P(t, clic + 0.08, 0.3)))})`;
    const mv = ioC(P(t, 43.7, 0.55));
    cur8.style.display = t > 43.6 ? "block" : "none";
    cur8.style.transform = `translate(${lerp(1040, 640, mv).toFixed(1)}px,${lerp(1750, 1250, mv).toFixed(1)}px) scale(${t > clic && t < clic + 0.12 ? 0.9 : 1})`;
    cur8.style.opacity = P(t, 43.7, 0.15);
    const r = P(t, clic, 0.6), rr = 20 + 420 * oC(r);
    onde8.style.display = r > 0 && r < 1 ? "block" : "none";
    onde8.style.width = onde8.style.height = 2 * rr + "px"; onde8.style.left = 540 - rr + "px"; onde8.style.top = 1245 - rr + "px"; onde8.style.opacity = 1 - r;
  }

  // ================================================================== fond, caméra, rendu
  function nuitK(t) {
    if (t < 6.2) return 1;
    if (t < 6.45) return 1 - P(t, 6.2, 0.25);
    if (t < 30.3) return 0;
    if (t < 41.0) return ioC(P(t, 30.3, 0.45));
    return 1 - P(t, 41.0, 0.3);
  }
  window.LK = function (t) {
    const n = nuitK(t);
    $("nuit").style.opacity = n;
    $("lueur").style.opacity = n * (0.85 + 0.15 * Math.sin(t * 1.3));
    $("douce").style.opacity = 1 - n;
    const v = Math.round(lerp(11, 255, n));
    document.body.style.setProperty("--ink", `rgb(${v},${v},${v})`);
    // caméra : jamais figée (léger travelling et zoom continus)
    const z = 1.025 + 0.02 * Math.sin(t * 2 * Math.PI / 6.5);
    stage.style.transform = `translate(${(10 * Math.sin(t / 2.9)).toFixed(1)}px,${(8 * Math.cos(t / 2.3)).toFixed(1)}px) scale(${z.toFixed(4)}) rotate(${(0.35 * Math.sin(t / 3.7)).toFixed(3)}deg)`;
    S1(t); S2(t); S3(t); S4(t); S5(t); S6(t); S7(t); S8(t);
  };
  window.LK_DUREE = 45.5;
})();
