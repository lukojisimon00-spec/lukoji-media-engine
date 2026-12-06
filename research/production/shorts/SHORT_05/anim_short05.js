// Short n° 5 « Votre meilleur vendeur peut travailler la nuit » — animation verticale 1080 × 1920, déterministe.
// window.LK(t) dessine l'état exact de l'image à l'instant t (secondes), calé sur la voix off (transcription mot à mot).
// Même moteur et même charte que les Shorts n° 1 à 4. Modèle de motion design : la démo SKUVE (référence de l'utilisateur) :
// cartes qui flottent autour d'un objet central, cases qui se cochent, compteurs, interface produit propre.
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

  // ------------------------------------------------------------------ éléments propres au Short n° 5
  const VEND = (c = "#FFD23F", w = 220) => `<svg width="${w}" height="${w * 300 / 260}" viewBox="0 0 260 300"><circle cx="130" cy="80" r="56" fill="${c}"/><path d="M20 300 C20 190 60 150 130 150 C200 150 240 190 240 300 Z" fill="${c}"/></svg>`;
  const PLAY = (d = 120) => `<div style="width:${d}px;height:${d}px;border-radius:50%;background:rgba(255,255,255,.94);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.3)"><svg width="${d * .38}" height="${d * .42}" viewBox="0 0 40 44"><path d="M4 2 L38 22 L4 42 Z" fill="#FF5A00"/></svg></div>`;
  const LUNE = `<svg width="150" height="150"><circle cx="75" cy="75" r="60" fill="#F3F0E0"/><circle cx="102" cy="56" r="52" fill="#0B0B0B"/></svg>`;
  const etoiles = parent => [...Array(26)].map((_, i) => add(parent, `<div class="a" style="left:${Math.round(rnd() * 1040)}px;top:${Math.round(120 + rnd() * 1700)}px;width:${3 + Math.round(rnd() * 4)}px;height:${3 + Math.round(rnd() * 4)}px;border-radius:50%;background:#fff"></div>`));
  function etoilesR(es, t, k = 1) { es.forEach((e, i) => { e.style.opacity = (k * (0.35 + 0.35 * Math.sin(t * 2 + i * 1.7))).toFixed(2); }); }

  // ================================================================== S1 — le vendeur de nuit (0 → 7,65 s), fond sombre
  const s1 = scene("s1");
  const et1 = etoiles(s1);
  const lune1 = add(s1, `<div class="a" style="left:870px;top:720px">${LUNE}</div>`);
  const s1a = bloc(s1, 250, [[76, [["VOTRE", 0.0], ["MEILLEUR", 0.34]]], [104, [["VENDEUR", 0.72, "g"]]], [62, [["PEUT", 1.28], ["TRAVAILLER", 1.5]]], [104, [["LA", 1.96], ["NUIT.", 2.18, "g"]]]], "lum");
  const badge1 = add(s1, `<div class="a carte" style="left:290px;top:820px;width:500px;height:620px;border-radius:36px;text-align:center;padding-top:40px">
    <div class="m" style="font-size:28px;color:#FF5A00">EMPLOYÉ DU MOIS</div>
    <div id="vis1" style="width:300px;height:300px;margin:26px auto 0;border-radius:50%;background:#0B0B0B;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative">${VEND("#FFD23F", 200)}</div>
    <div style="font-family:AB;font-size:44px;color:#0B0B0B;margin-top:26px">HORAIRES : 24 H/24</div></div>`);
  const sal1 = add(s1, `<div class="a pill" style="left:200px;top:1520px;width:680px;height:120px;font-size:48px;background:#0B0B0B;color:#fff;border:5px solid #FF8A00">SALAIRE : 0 F</div>`);
  const s1b = bloc(s1, 1680, [[54, [["ET", 5.3], ["IL", 5.86], ["NE", 6.0], ["DEMANDE", 6.12], ["PAS", 6.42], ["DE", 6.76], ["SALAIRE.", 6.88, "g"]]]], "lum");
  function S1(t) {
    if (!montre(s1, t, 0, 7.68)) return;
    etoilesR(et1, t);
    lune1.style.opacity = P(t, 0.2, 0.6); lune1.style.transform = `translateY(${(30 * (1 - oC(P(t, 0.2, 0.8)))).toFixed(1)}px)`;
    motsR(s1a, t);
    // « votre meilleur vendeur peut travailler la nuit » répété : le titre pulse une seconde fois
    if (t > 3.08) s1a.d.style.transform = `scale(${(1 + 0.05 * Math.sin(Math.PI * P(t, 3.08, 0.5)) + 0.05 * Math.sin(Math.PI * P(t, 5.0, 0.4))).toFixed(3)})`;
    entree(badge1, P(t, 3.1, 0.5), `rotate(${(-3 + 2 * Math.sin(t)).toFixed(2)}deg)`, 140);
    pop(sal1, P(t, 6.88, 0.4), "rotate(2deg)");
    motsR(s1b, t, 0.3, 30, 12);
    sortie(s1, P(t, 7.45, 0.22));
  }

  // ================================================================== S2 — ce vendeur, c'est une vidéo (7,65 → 10,35 s), fond sombre
  const s2 = scene("s2");
  const s2a = bloc(s2, 300, [[80, [["CE", 7.88], ["VENDEUR,", 8.0]]], [80, [["C'EST", 8.58], ["UNE", 8.92]]], [170, [["VIDÉO.", 9.04, "g"]]]], "lum");
  const tel2 = telephone(s2, 290, 820, 500, 900, `<div class="a" style="inset:0;background:${GR};display:flex;align-items:center;justify-content:center"><div style="width:280px;height:360px;border-radius:24px;background:#fff;overflow:hidden"><img src="${IMG("eau.jpg")}" style="width:100%;height:100%;object-fit:contain"></div></div>
    <div class="a" style="left:190px;top:390px">${PLAY(120)}</div><div class="a pill" style="left:20px;top:24px;height:50px;padding:0 18px;background:#0B0B0B;color:#FFD23F;font-size:24px">▶ VOTRE VIDÉO</div>`);
  function S2(t) {
    if (!montre(s2, t, 7.6, 10.38)) return;
    s2.style.opacity = P(t, 7.6, 0.15);
    motsR(s2a, t);
    const k = P(t, 8.9, 0.45);
    tel2.style.opacity = k;
    tel2.style.transform = `perspective(1400px) rotateY(${(90 * (1 - oC(k))).toFixed(1)}deg) scale(${(0.9 + 0.1 * oB(k)).toFixed(3)})`;
    tel2.style.boxShadow = `0 0 ${(60 + 20 * Math.sin(t * 5)).toFixed(1)}px rgba(255,120,0,${(0.6 * k).toFixed(2)})`;
    sortie(s2, P(t, 10.15, 0.22));
  }

  // ================================================================== S3 — vous ne pouvez pas être partout (10,35 → 16,9 s), fond clair
  const s3 = scene("s3");
  const s3a = bloc(s3, 220, [[70, [["VOUS,", 10.44], ["VOUS", 11.02], ["NE", 11.16], ["POUVEZ", 11.16]]], [70, [["PAS", 11.34], ["ÊTRE", 11.5]]], [120, [["PARTOUT.", 11.58, "g"]]]]);
  const LIEUX = [["BOUTIQUE", 12.62, 70, 760], ["MARCHÉ", 13.42, 610, 760], ["TÉLÉPHONE", 14.24, 70, 1420], ["WHATSAPP", 15.08, 610, 1420]];
  const ICO3 = [`<path d="M8 22 L14 8 H46 L52 22 Z M10 22 V52 H50 V22" fill="none" stroke="#0B0B0B" stroke-width="5" stroke-linejoin="round"/><rect x="24" y="34" width="12" height="18" fill="#0B0B0B"/>`,
    `<path d="M6 26 L30 8 L54 26" fill="none" stroke="#0B0B0B" stroke-width="5"/><rect x="12" y="26" width="36" height="24" fill="none" stroke="#0B0B0B" stroke-width="5"/><circle cx="22" cy="38" r="4" fill="#FF5A00"/><circle cx="36" cy="38" r="4" fill="#FFB020"/>`,
    `<rect x="16" y="4" width="28" height="52" rx="6" fill="none" stroke="#0B0B0B" stroke-width="5"/><circle cx="30" cy="48" r="3" fill="#0B0B0B"/>`,
    `<path d="M30 6 A24 24 0 1 1 10 44 L6 56 L18 50 A24 24 0 0 0 30 6 Z" fill="#2BB24C"/><path d="M22 22 C22 34 28 40 38 40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`];
  const lieux3 = LIEUX.map(([x], i) => add(s3, `<div class="a carte" style="left:${LIEUX[i][2]}px;top:${LIEUX[i][3]}px;width:400px;height:200px;border-radius:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px">
    <svg width="70" height="70" viewBox="0 0 60 60">${ICO3[i]}</svg><div style="font-family:AB;font-size:38px;color:#0B0B0B">${x}</div>
    <div class="appel a" style="right:18px;top:16px;width:34px;height:34px;border-radius:50%;background:#E8202A;color:#fff;font-family:AB;font-size:22px;display:flex;align-items:center;justify-content:center">!</div></div>`));
  const vend3 = add(s3, `<div class="a" style="left:0;top:0">${VEND("#0B0B0B", 170)}</div>`);
  const meme3 = add(s3, `<div class="a t" style="top:1700px;font-size:84px">EN MÊME <span class="g">TEMPS ?</span></div>`);
  function S3(t) {
    if (!montre(s3, t, 10.3, 16.92)) return;
    s3.style.opacity = P(t, 10.3, 0.2);
    motsR(s3a, t);
    lieux3.forEach((l, i) => {
      entree(l, P(t, LIEUX[i][1], 0.35), "", 60);
      l.querySelector(".appel").style.opacity = t > LIEUX[i][1] + 0.3 ? (Math.floor(t * 4 + i) % 2 ? 1 : 0.3) : 0;
    });
    // le vendeur court d'une carte à l'autre, de plus en plus vite
    const cx = [270, 810, 270, 810], cy = [860, 860, 1520, 1520];
    let x = 455, y = 1110;
    const actives = LIEUX.filter(([, a]) => t >= a).length;
    if (actives) {
      const vit = 1.2 + 2.2 * P(t, 14.2, 1.8);
      const ph = (t - 12.62) * vit, i0 = Math.floor(ph) % actives, i1 = (i0 + 1) % actives, k = ioC(ph % 1);
      x = lerp(cx[i0], cx[i1], k) - 85; y = lerp(cy[i0], cy[i1], k) - 100;
    }
    vend3.style.opacity = P(t, 12.4, 0.3);
    vend3.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(6 * Math.sin(t * 20) * P(t, 14.5, 1)).toFixed(1)}deg)`;
    pop(meme3, P(t, 15.86, 0.35));
    const j = t > 16.0 && t < 16.6 ? Math.sin(t * 90) : 0;
    meme3.style.transform += ` translateX(${(12 * j).toFixed(1)}px)`;
    sortie(s3, P(t, 16.7, 0.22));
  }

  // ================================================================== S4 — « une bonne vidéo, si. » (16,9 → 18,95 s), fond orange
  const s4 = scene("s4");
  const or4 = add(s4, `<div class="a" style="inset:-60px;background:${GR}"></div>`);
  const s4a = bloc(s4, 300, [[86, [["UNE", 16.94], ["BONNE", 17.12], ["VIDÉO,", 17.3]]], [300, [["SI.", 18.04]]]]);
  const mini4 = [0, 1, 2, 3].map(i => add(s4, `<div class="a" style="left:${[90, 580, 90, 580][i]}px;top:${[1100, 1100, 1460, 1460][i]}px;width:410px;height:320px;border-radius:28px;background:#0B0B0B;display:flex;align-items:center;justify-content:center;gap:18px">${PLAY(90)}<div style="font-family:AB;font-size:34px;color:#fff">${["BOUTIQUE", "MARCHÉ", "TÉLÉPHONE", "WHATSAPP"][i]}<div style="color:#2BB24C;font-size:40px">✓</div></div></div>`));
  function S4(t) {
    if (!montre(s4, t, 16.85, 18.98)) return;
    or4.style.clipPath = `circle(${(150 * oC(P(t, 16.85, 0.35))).toFixed(1)}% at 50% 50%)`;
    motsR(s4a, t, 0.3, 40, 14);
    mini4.forEach((m, i) => pop(m, P(t, 18.04 + i * 0.08, 0.35), `rotate(${[-2, 2, 1.5, -1.5][i]}deg)`));
    sortie(s4, P(t, 18.78, 0.2));
  }

  // ================================================================== S5 — elle montre et elle répond (18,95 → 26,45 s), fond clair
  const s5 = scene("s5");
  const s5a = bloc(s5, 220, [[66, [["ELLE", 19.06], ["MONTRE", 19.22], ["VOTRE", 19.46]]], [104, [["PRODUIT", 19.62, "g"]]]]);
  const s5b = bloc(s5, 220, [[66, [["ELLE", 21.9], ["RÉPOND", 22.14]]], [66, [["AUX", 22.38], ["QUESTIONS", 22.54, "g"]]], [44, [["QUE", 22.78], ["TOUT", 22.98], ["LE", 23.12], ["MONDE", 23.18], ["POSE.", 23.3]], "m"]]);
  const tel5 = telephone(s5, 60, 620, 460, 900, `<div class="a" style="inset:0;background:${GR}"></div>
    <div id="prod5" class="a" style="left:80px;top:210px;width:260px;height:340px;border-radius:24px;background:#fff;overflow:hidden"><img src="${IMG("chips_jaunes.jpg")}" style="width:100%;height:100%;object-fit:contain"></div>
    <div class="a" style="left:20px;right:20px;bottom:30px;height:8px;border-radius:4px;background:rgba(255,255,255,.4)"><div id="prog5" style="height:100%;width:0;background:#0B0B0B;border-radius:4px"></div></div>`);
  const Q5 = [["LE PRIX ?", "PRIX AFFICHÉ", 24.16], ["LA TAILLE ?", "TOUS FORMATS", 24.88], ["LA LIVRAISON ?", "OUI, À DOMICILE", 25.54]];
  const q5 = Q5.map(([q, r], i) => add(s5, `<div class="a carte" style="left:560px;top:${720 + i * 250}px;width:470px;height:210px;border-radius:28px;padding:22px 26px">
    <div style="font-family:PX;font-weight:700;font-size:30px;color:#9A9A93">${q}</div>
    <div style="display:flex;align-items:center;gap:16px;margin-top:18px"><div class="ok" style="width:60px;height:60px;border-radius:50%;border:5px solid #0B0B0B;display:flex;align-items:center;justify-content:center;font-family:AB;font-size:34px;color:#0B0B0B"></div>
    <div class="rep" style="font-family:AB;font-size:36px;color:#0B0B0B"></div></div></div>`));
  function S5(t) {
    if (!montre(s5, t, 18.9, 26.48)) return;
    s5.style.opacity = P(t, 18.9, 0.2);
    motsR(s5a, t); sortie(s5a.d, P(t, 21.7, 0.2));
    motsR(s5b, t);
    entree(tel5, P(t, 19.0, 0.5), "", 200);
    $("prog5").style.width = (100 * P(t, 19.0, 7.3)).toFixed(1) + "%";
    const z = ioC(P(t, 19.62, 0.6)), rot = Math.sin((t - 20) * 1.6) * 12 * P(t, 20.2, 0.5);
    $("prod5").style.transform = `scale(${(1 + 0.25 * z).toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
    q5.forEach((c, i) => {
      entree(c, P(t, 22.6 + i * 0.15, 0.4), "", 60);
      const k = P(t, Q5[i][2], 0.3), ok = c.querySelector(".ok");
      ok.style.background = k > 0.3 ? GR : "#fff"; ok.textContent = k > 0.3 ? "✓" : "";
      c.querySelector(".rep").textContent = k > 0.3 ? Q5[i][1] : "…";
      c.style.boxShadow = k > 0.3 ? "0 0 0 5px #FF8A00, 0 24px 60px rgba(255,90,0,.25)" : "0 24px 60px rgba(11,11,11,.18)";
      c.style.transform += ` scale(${(1 + 0.07 * Math.sin(Math.PI * k)).toFixed(3)})`;
    });
    sortie(s5, P(t, 26.25, 0.22));
  }

  // ================================================================== S6 — jamais fatiguée, mille fois (26,45 → 32,85 s), fond sombre
  const s6 = scene("s6");
  const s6a = bloc(s6, 220, [[64, [["ELLE", 26.54], ["NE", 26.84], ["SE", 26.96]]], [96, [["FATIGUE", 27.04, "g"], ["PAS,", 27.26, "g"]]], [64, [["NE", 28.08], ["S'ÉNERVE", 28.22], ["PAS…", 28.52]]]], "lum");
  const bat6 = add(s6, `<div class="a" style="left:330px;top:760px;width:420px;height:200px"><div style="position:absolute;left:0;top:0;width:380px;height:200px;border:12px solid #fff;border-radius:34px"></div>
    <div style="position:absolute;left:380px;top:62px;width:34px;height:76px;border-radius:0 14px 14px 0;background:#fff"></div>
    <div id="jus6" style="position:absolute;left:24px;top:24px;height:152px;width:332px;border-radius:16px;background:#2BB24C"></div>
    <div class="a" style="left:0;width:380px;top:62px;text-align:center;font-family:AB;font-size:64px;color:#fff">100 %</div></div>`);
  const s6b = bloc(s6, 1080, [[60, [["ELLE", 29.2], ["RÉPÈTE", 29.3], ["LE", 29.68], ["MÊME", 29.8], ["MESSAGE", 30.04]]]], "lum");
  const cpt6 = add(s6, `<div class="a t g" style="top:1200px;font-size:230px;line-height:1">×0</div>`);
  const s6c = bloc(s6, 1480, [[60, [["SANS", 31.4], ["SE", 31.86], ["TROMPER.", 31.98]]]], "lum");
  const ok6 = add(s6, `<div class="a pill" style="left:390px;top:1600px;width:300px;height:110px;font-size:46px;background:#2BB24C;color:#fff">✓ 0 ERREUR</div>`);
  function S6(t) {
    if (!montre(s6, t, 26.4, 32.88)) return;
    s6.style.opacity = P(t, 26.4, 0.15);
    motsR(s6a, t);
    entree(bat6, P(t, 26.7, 0.4), "", 60);
    $("jus6").style.width = (332 * (0.96 + 0.04 * Math.sin(t * 6))).toFixed(1) + "px";
    motsR(s6b, t, 0.3, 30, 12);
    const kc = P(t, 30.3, 1.0);
    cpt6.style.opacity = P(t, 30.3, 0.2);
    cpt6.textContent = "×" + Math.round(1000 * ioC(kc));
    cpt6.style.transform = `scale(${(1 + 0.08 * Math.sin(Math.PI * P(t, 31.2, 0.3))).toFixed(3)})`;
    motsR(s6c, t, 0.3, 30, 12);
    ok6.style.left = "290px"; ok6.style.width = "500px";
    pop(ok6, P(t, 32.0, 0.35));
    sortie(s6, P(t, 32.65, 0.22));
  }

  // ================================================================== S7 — une fois, chaque jour (32,85 → 36,75 s), fond clair
  const s7 = scene("s7");
  const s7a = bloc(s7, 240, [[76, [["VOUS", 33.0], ["LA", 33.2], ["FAITES", 33.3]]], [130, [["UNE", 33.46], ["FOIS.", 33.8, "g"]]]]);
  const clap7 = add(s7, `<svg class="a" style="left:390px;top:560px" width="300" height="260" viewBox="0 0 300 260">
    <rect x="20" y="90" width="260" height="160" rx="14" fill="#0B0B0B"/>
    <g id="bras7"><rect x="20" y="40" width="260" height="46" rx="8" fill="#0B0B0B"/>${[0, 1, 2, 3].map(i => `<path d="M${40 + i * 62} 40 L${70 + i * 62} 86 L${92 + i * 62} 86 L${62 + i * 62} 40 Z" fill="#fff"/>`).join("")}</g>
    <text x="150" y="190" text-anchor="middle" font-family="AB" font-size="46" fill="#FFD23F">PRISE 1</text></svg>`);
  const JOURS = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];
  const jours7 = JOURS.map((j, i) => add(s7, `<div class="a carte" style="left:${60 + (i % 4) * 245}px;top:${1100 + Math.floor(i / 4) * 230}px;width:220px;height:200px;border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">
    <div style="font-family:AB;font-size:40px;color:#0B0B0B">${j}</div><div class="v" style="font-family:PX;font-weight:700;font-size:28px;color:#FF5A00">▶ EN LIGNE</div></div>`));
  const s7b = bloc(s7, 880, [[60, [["ELLE", 34.62], ["TRAVAILLE", 34.68], ["POUR", 34.96], ["VOUS", 35.14]]], [80, [["CHAQUE", 35.34], ["JOUR.", 35.74, "g"]]]]);
  function S7(t) {
    if (!montre(s7, t, 32.8, 36.78)) return;
    s7.style.opacity = P(t, 32.8, 0.2);
    motsR(s7a, t);
    entree(clap7, P(t, 33.0, 0.35), "", 60);
    const fer = P(t, 33.7, 0.12);
    $("bras7").setAttribute("transform", `rotate(${(-28 * (1 - fer)).toFixed(1)} 20 86)`);
    motsR(s7b, t, 0.3, 30, 12);
    jours7.forEach((j, i) => pop(j, P(t, 34.7 + i * 0.16, 0.3)));
    sortie(s7, P(t, 36.55, 0.22));
  }

  // ================================================================== S8 — minuit : qui lui parle ? (36,75 → 43,35 s), fond sombre
  const s8 = scene("s8");
  const et8 = etoiles(s8);
  const s8a = bloc(s8, 220, [[54, [["ALORS,", 36.88], ["POSEZ-VOUS", 37.18], ["LA", 37.48], ["QUESTION.", 37.58]], "m"]], "lum");
  const horl8 = add(s8, `<div class="a t" style="top:360px;font-family:PX;font-weight:700;font-size:170px;color:#fff;letter-spacing:6px">23:58</div>`);
  const tel8 = telephone(s8, 290, 640, 500, 900, `<div class="a" style="inset:0;background:#141414"></div>
    <div id="notif8" class="a" style="left:20px;right:20px;top:40px;padding:18px 20px;border-radius:22px;background:#fff;display:flex;gap:16px;align-items:center">
      <div style="width:64px;height:64px;border-radius:16px;background:${GR}"></div><div style="font-family:PX;font-weight:700;font-size:24px;color:#0B0B0B;line-height:1.3">Nouveau client<br><span style="font-weight:600;color:#555">C'est disponible ?</span></div></div>
    <div id="vid8" class="a" style="left:20px;right:20px;top:230px;height:560px;border-radius:22px;overflow:hidden;background:${GR};display:flex;align-items:center;justify-content:center">
      <div style="width:240px;height:300px;border-radius:20px;background:#fff;overflow:hidden"><img src="${IMG("eau2.jpg")}" style="width:100%;height:100%;object-fit:contain"></div></div>`);
  const s8b = bloc(s8, 1600, [[70, [["QUI", 42.1], ["LUI", 42.18]]], [150, [["PARLE", 42.28, "g"], ["?", 42.54, "g"]]]], "lum");
  function S8(t) {
    if (!montre(s8, t, 36.7, 43.38)) return;
    s8.style.opacity = P(t, 36.7, 0.15);
    etoilesR(et8, t);
    motsR(s8a, t, 0.3, 30, 12);
    const kh = P(t, 38.5, 0.4);
    horl8.style.opacity = kh;
    const minu = t < 40.4 ? "23:58" : t < 41.1 ? "23:59" : "00:00";
    horl8.textContent = minu;
    horl8.style.color = minu === "00:00" ? "#FF8A00" : "#fff";
    horl8.style.textShadow = minu === "00:00" ? "0 0 40px rgba(255,120,0,.8)" : "none";
    horl8.style.transform = `scale(${(1 + 0.08 * Math.sin(Math.PI * P(t, 41.1, 0.3))).toFixed(3)})`;
    entree(tel8, P(t, 38.7, 0.5), "", 200);
    tel8.style.boxShadow = `0 0 ${(50 + 20 * Math.sin(t * 4)).toFixed(1)}px rgba(255,120,0,${(0.55 * P(t, 39.0, 0.5)).toFixed(2)})`;
    entree($("notif8"), P(t, 39.64, 0.35), "", -60);
    // à « qui lui parle ? » : la vidéo démarre et répond
    const kv = P(t, 42.3, 0.4);
    $("vid8").style.opacity = 0.35 + 0.65 * kv;
    $("vid8").style.filter = kv < 1 ? `grayscale(${(1 - kv).toFixed(2)})` : "none";
    motsR(s8b, t);
    sortie(s8, P(t, 43.15, 0.22));
  }

  // ================================================================== S9 — LUKOJI, appel à l'action (43,35 → fin), fond clair
  const s9 = scene("s9");
  const s9m = bloc(s9, 240, [[48, [["CHEZ", 43.5]], "m"]]);
  const logo = add(s9, `<img class="a" src="${B}/../../../../brand/originals/horizontal_noir_transparent_2800x800.png" style="left:260px;top:360px;width:560px">`);
  const s9a = bloc(s9, 560, [[78, [["ON", 44.46], ["CRÉE", 44.5], ["VOS", 44.76], ["VIDÉOS", 44.88]]], [160, [["DE", 45.24], ["A", 45.5, "g"], ["À", 45.8], ["Z", 45.98, "g"]]]]);
  const etapes = ["SCRIPT", "VOIX OFF", "MONTAGE", "MOTION DESIGN"].map((x, i) => add(s9, `<div class="a pill" style="left:${[90, 560, 90, 560][i]}px;top:${[940, 940, 1050, 1050][i]}px;width:430px;height:90px;font-size:34px;border:5px solid #0B0B0B;background:#fff;color:#0B0B0B">${x}</div>`));
  const btn9 = add(s9, `<div class="a pill" style="left:70px;top:1200px;width:940px;height:150px;font-size:44px;background:#0B0B0B;color:#fff;box-shadow:0 24px 60px rgba(11,11,11,.3)"></div>`);
  const ENV = `<svg width="62" height="46" viewBox="0 0 62 46"><rect x="3" y="3" width="56" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="6"/><path d="M5 6 L31 26 L57 6" fill="none" stroke="currentColor" stroke-width="6"/></svg>`;
  const cur9 = add(s9, `<div class="a" style="left:0;top:0">${curseur}</div>`);
  const onde9 = onde(s9);
  function S9(t) {
    if (!montre(s9, t, 43.3, 99)) return;
    s9.style.opacity = P(t, 43.3, 0.2);
    motsR(s9m, t, 0.3, 30, 12);
    const kl = P(t, 43.65, 0.55);
    logo.style.opacity = kl; logo.style.filter = kl < 1 ? `blur(${(1 - kl) * 24}px)` : "none";
    logo.style.transform = `scale(${(0.7 + 0.3 * oB(kl) + 0.015 * Math.sin(t * 2)).toFixed(3)})`;
    motsR(s9a, t, 0.34);
    etapes.forEach((e, i) => { entree(e, P(t, 45.5 + i * 0.14, 0.35), "", 50); e.style.transform += ` rotate(${(i % 2 ? 1.5 : -1.5)}deg)`; });
    btn9.style.display = t > 46.3 ? "flex" : "none";
    entree(btn9, P(t, 46.35, 0.35), "", 70);
    const clic = 47.45, ok = t >= clic + 0.08;
    btn9.innerHTML = ok ? `✓ MESSAGE ENVOYÉ` : `${ENV}<span>ÉCRIVEZ-NOUS EN PRIVÉ</span>`;
    btn9.style.background = ok ? GR : "#0B0B0B"; btn9.style.color = ok ? "#0B0B0B" : "#fff";
    btn9.style.transform += ` scale(${((t > clic && t < clic + 0.15) ? 0.95 : 1) * (1 + 0.07 * Math.sin(Math.PI * P(t, clic + 0.08, 0.3)))})`;
    const mv = ioC(P(t, 46.85, 0.55));
    cur9.style.display = t > 46.75 ? "block" : "none";
    cur9.style.transform = `translate(${lerp(1040, 640, mv).toFixed(1)}px,${lerp(1750, 1280, mv).toFixed(1)}px) scale(${t > clic && t < clic + 0.12 ? 0.9 : 1})`;
    cur9.style.opacity = P(t, 46.85, 0.15);
    ondeR(onde9, t, clic, 540, 1275, 420);
  }

  // ================================================================== fond, caméra, rendu
  // fonds sombres : 0 → 10,35 s (la nuit, la vidéo), 26,45 → 32,85 s (jamais fatiguée), 36,75 → 43,35 s (minuit)
  function nuitK(t) {
    if (t < 10.2) return 1;
    if (t < 26.3) return 1 - P(t, 10.2, 0.25);
    if (t < 32.7) return P(t, 26.3, 0.2);
    if (t < 36.6) return 1 - P(t, 32.7, 0.25);
    if (t < 43.2) return P(t, 36.6, 0.2);
    return 1 - P(t, 43.2, 0.25);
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
    S1(t); S2(t); S3(t); S4(t); S5(t); S6(t); S7(t); S8(t); S9(t);
  };
  window.LK_DUREE = 48.9;
})();
