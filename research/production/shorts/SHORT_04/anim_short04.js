// Short n° 4 « Vous avez trois secondes » — animation verticale 1080 × 1920, déterministe.
// window.LK(t) dessine l'état exact de l'image à l'instant t (secondes), calé sur la voix off (transcription mot à mot).
// Même moteur et même charte que les Shorts n° 1 à 3. Modèle de motion design : le tutoriel « YouTube Ads » (référence de
// l'utilisateur) : gros chiffres et chrono, mots en écho, fil de vidéos qui défile, texte qui se tape et se réécrit.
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

  // ------------------------------------------------------------------ éléments propres au Short n° 4
  const VEND = (c = "#FFD23F") => `<svg width="220" height="250" viewBox="0 0 260 300"><circle cx="130" cy="80" r="56" fill="${c}"/><path d="M20 300 C20 190 60 150 130 150 C200 150 240 190 240 300 Z" fill="${c}"/></svg>`;
  const POUCE = `<div style="width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.6);border:6px solid #0B0B0B"></div>`;
  // anneau de chrono : renvoie le svg ; arcR(el, k) le vide de 1 → 0
  const anneau = (parent, cx, cy, r, ep, couleur = "#FF8A00") => add(parent, `<svg class="a" style="left:${cx - r - ep}px;top:${cy - r - ep}px" width="${2 * (r + ep)}" height="${2 * (r + ep)}">
    <circle cx="${r + ep}" cy="${r + ep}" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="${ep}"/>
    <circle class="arc" cx="${r + ep}" cy="${r + ep}" r="${r}" fill="none" stroke="${couleur}" stroke-width="${ep}" stroke-linecap="round" pathLength="1" transform="rotate(-90 ${r + ep} ${r + ep})"/></svg>`);
  function arcR(el, k) { const a = el.querySelector(".arc"); a.style.strokeDasharray = "1 1"; a.style.strokeDashoffset = (1 - k).toFixed(4); }

  // ================================================================== S1 — accroche : le chrono (0 → 4,5 s), fond sombre
  const s1 = scene("s1");
  const s1a = bloc(s1, 300, [[86, [["VOUS", 0.0], ["AVEZ", 0.18]]]], "lum");
  const an1 = anneau(s1, 540, 820, 300, 34);
  const chiffre1 = add(s1, `<div class="a t g" style="top:560px;font-size:480px;line-height:1">3</div>`);
  const s1b = bloc(s1, 1180, [[92, [["SECONDES.", 0.94]]]], "lum");
  const s1c = bloc(s1, 1330, [[70, [["PAS", 3.34], ["UNE", 3.44], ["DE", 3.76]]], [150, [["PLUS.", 3.9, "g"]]]], "lum");
  const echo1 = echo(s1, 1420, "PLUS.", 150, "#FF8A00");
  function S1(t) {
    if (!montre(s1, t, 0, 4.52)) return;
    motsR(s1a, t);
    const k = P(t, 0.4, 0.4);
    an1.style.opacity = k; arcR(an1, 1 - P(t, 0.9, 3.0));
    const n = t < 1.9 ? 3 : t < 2.9 ? 2 : t < 3.9 ? 1 : 0;
    chiffre1.textContent = n;
    const tick = P(t % 1 + (t < 0.9 ? 0 : 0), 0.9, 0.25);
    chiffre1.style.opacity = k;
    chiffre1.style.transform = `scale(${(0.6 + 0.4 * oB(k) + 0.12 * (1 - oC(P((t - 0.9) % 1, 0, 0.3))) * (t > 0.9 ? 1 : 0)).toFixed(3)})`;
    chiffre1.style.color = n === 0 ? "#E8202A" : "";
    motsR(s1b, t); sortie(s1b.d, P(t, 3.1, 0.2));
    motsR(s1c, t); echoR(echo1, t, 3.9);
    sortie(s1, P(t, 4.3, 0.22));
  }

  // ================================================================== S2 — il reste ou il fait défiler (4,5 → 9,4 s), fond clair
  const s2 = scene("s2");
  const s2a = bloc(s2, 210, [[50, [["SUR", 4.64], ["UN", 4.84], ["TÉLÉPHONE,", 4.98]], "m"], [72, [["LE", 5.7], ["TEMPS", 5.8], ["POUR", 6.68]]], [110, [["DÉCIDER.", 6.8, "g"]]]]);
  const fil = [["#FF5A00", "eau.jpg"], ["#0B0B0B", "chips_jaunes.jpg"], ["#FFD23F", "biscuits.jpg"], ["#2a2a2a", "chips_vertes.jpg"], ["#FF8A00", "digestive.jpg"], ["#0B0B0B", "eau2.jpg"]];
  const tel2 = telephone(s2, 290, 620, 500, 1000, `<div id="fil2" class="a" style="left:0;right:0;top:0">${fil.map(([c, im]) => `<div style="height:960px;background:${c};position:relative;display:flex;align-items:center;justify-content:center"><div style="width:300px;height:380px;border-radius:24px;background:#fff;overflow:hidden"><img src="${IMG(im)}" style="width:100%;height:100%;object-fit:contain"></div></div>`).join("")}</div>`);
  const pouce2 = add(s2, `<div class="a" style="left:0;top:0">${POUCE}</div>`);
  const reste2 = add(s2, `<div class="a pill" style="left:40px;top:1660px;width:420px;height:110px;font-size:44px;background:#2BB24C;color:#fff">✓ IL RESTE</div>`);
  const defile2 = add(s2, `<div class="a pill" style="left:500px;top:1660px;width:540px;height:110px;font-size:40px;background:#0B0B0B;color:#fff">↑ IL FAIT DÉFILER</div>`);
  function S2(t) {
    if (!montre(s2, t, 4.45, 9.42)) return;
    s2.style.opacity = P(t, 4.45, 0.2);
    motsR(s2a, t);
    entree(tel2, P(t, 4.7, 0.5), "", 200);
    // défilement : quelques coups de pouce rapides, puis un très rapide sur « défiler »
    const coups = [5.3, 6.1, 6.9, 8.82];
    let y = 0; coups.forEach((c, i) => { y += 960 * ioC(P(t, c, i === 3 ? 0.25 : 0.35)); });
    if (t > 9.0) y += 960 * ioC(P(t, 9.0, 0.2));
    $("fil2").style.transform = `translateY(${(-y).toFixed(1)}px)`;
    const enGeste = coups.map(c => P(t, c - 0.15, 0.45)).find(k => k > 0 && k < 1);
    pouce2.style.opacity = enGeste !== undefined ? Math.sin(Math.PI * enGeste) : 0;
    pouce2.style.transform = `translate(${485}px,${(1400 - 420 * oC(enGeste || 0)).toFixed(1)}px)`;
    pop(reste2, P(t, 7.58, 0.35)); reste2.style.opacity = Math.min(+reste2.style.opacity, 1 - 0.7 * P(t, 8.7, 0.2));
    pop(defile2, P(t, 8.7, 0.35));
    sortie(s2, P(t, 9.2, 0.22));
  }

  // ================================================================== S3 — « Bonjour à tous… » : trop tard (9,4 → 16,85 s), fond sombre
  const s3 = scene("s3");
  const s3a = bloc(s3, 210, [[50, [["ET", 9.6], ["POURTANT,", 9.68]], "m"], [70, [["BEAUCOUP", 10.22], ["DE", 10.48], ["VIDÉOS", 10.66]]], [70, [["COMMENCENT", 10.9], ["PAR…", 11.34, "g"]]]], "lum");
  const tel3 = telephone(s3, 290, 600, 500, 1000, `<div id="vid3" class="a" style="inset:0;background:linear-gradient(180deg,#3a3a3a,#161616)">
    <div class="a" style="left:120px;top:440px">${VEND("#9A9A93")}</div><div class="a" style="left:0;right:0;top:690px;height:310px;background:#2a2a2a"></div>
    <div id="sous3" class="a" style="left:30px;right:30px;top:740px;min-height:120px;padding:14px 18px;border-radius:16px;background:rgba(0,0,0,.7);font-family:PX;font-weight:600;font-size:30px;line-height:1.3;color:#fff"></div>
    <div class="a" style="left:20px;right:20px;bottom:28px;height:8px;border-radius:4px;background:rgba(255,255,255,.25)"><div id="prog3" style="height:100%;width:0;background:#E8202A;border-radius:4px"></div></div></div>
    <div id="suiv3" class="a" style="inset:0;background:${GR};display:flex;align-items:center;justify-content:center"><div style="width:300px;height:380px;border-radius:24px;background:#fff;overflow:hidden"><img src="${IMG("chips_jaunes.jpg")}" style="width:100%;height:100%;object-fit:contain"></div></div>`);
  const BJ3 = [["Bonjour", 12.06], [" à", 12.26], [" tous,", 12.46], [" aujourd'hui", 12.9], [" je", 13.4], [" vais", 13.52], [" vous", 13.62], [" parler", 13.74], [" de…", 13.94]];
  const tard3 = add(s3, `<div class="a t g" style="top:880px;font-size:190px;transform:rotate(-6deg)">TROP TARD.</div>`);
  const s3b = bloc(s3, 1650, [[64, [["IL", 15.5], ["EST", 15.6], ["DÉJÀ", 15.72], ["PARTI.", 16.12, "g"]]]], "lum");
  const pouce3 = add(s3, `<div class="a" style="left:0;top:0">${POUCE}</div>`);
  function S3(t) {
    if (!montre(s3, t, 9.35, 16.85)) return;
    s3.style.opacity = P(t, 9.35, 0.15);
    motsR(s3a, t);
    entree(tel3, P(t, 11.3, 0.5), "", 200);
    $("sous3").textContent = BJ3.filter(([, a]) => t >= a - 0.05).map(([m]) => m).join("");
    $("sous3").style.opacity = t > 12.0 ? 1 : 0;
    $("prog3").style.width = (100 * P(t, 11.6, 14)).toFixed(1) + "%";
    // le pouce balaie la vidéo : la suivante arrive
    const sw = ioC(P(t, 15.2, 0.35));
    $("vid3").style.transform = `translateY(${(-1000 * sw).toFixed(1)}px)`;
    $("suiv3").style.transform = `translateY(${(1000 * (1 - sw)).toFixed(1)}px)`;
    const g = P(t, 15.05, 0.5);
    pouce3.style.opacity = g > 0 && g < 1 ? Math.sin(Math.PI * g) : 0;
    pouce3.style.transform = `translate(485px,${(1400 - 450 * oC(g)).toFixed(1)}px)`;
    const kt = P(t, 14.74, 0.3);
    tard3.style.opacity = kt * (1 - P(t, 15.4, 0.25));
    tard3.style.transform = `rotate(-6deg) scale(${(1.6 - 0.6 * oB(kt)).toFixed(3)})`;
    const j = t > 14.74 && t < 15.3 ? Math.sin(t * 97) * Math.sin(t * 41) : 0;
    tard3.style.textShadow = j ? `${(10 * j).toFixed(1)}px 0 rgba(255,40,40,.8), ${(-10 * j).toFixed(1)}px 0 rgba(0,220,255,.8)` : "";
    motsR(s3b, t);
    sortie(s3, P(t, 16.65, 0.22));
  }

  // ================================================================== S4 — commencez par le plus fort (16,85 → 26,05 s), fond clair
  const s4 = scene("s4");
  const s4a = bloc(s4, 210, [[56, [["ALORS,", 17.06], ["COMMENCEZ", 17.48]], "m"], [96, [["PAR", 17.9], ["LE", 18.0], ["PLUS", 18.14]]], [150, [["FORT.", 18.3, "g"]]]]);
  const q4 = add(s4, `<div class="a carte" style="left:90px;top:640px;width:900px;padding:40px 44px;border-radius:36px">
    <div class="m" style="font-size:30px;color:#FF5A00">UNE QUESTION QUI TOUCHE</div>
    <div id="q4t" style="font-family:AB;font-size:74px;line-height:1.05;color:#0B0B0B;margin-top:20px;min-height:160px"></div></div>`);
  const OPT4 = [["UN CHIFFRE RÉEL", 22.12, `<path d="M10 50 L25 30 L38 40 L56 12" fill="none" stroke="#0B0B0B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`],
    ["UNE PROMESSE", 23.34, `<path d="M8 30 L24 46 L54 12" fill="none" stroke="#0B0B0B" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`],
    ["UNE IMAGE QUI SURPREND", 24.4, `<rect x="6" y="12" width="48" height="38" rx="6" fill="none" stroke="#0B0B0B" stroke-width="6"/><circle cx="30" cy="31" r="10" fill="none" stroke="#0B0B0B" stroke-width="6"/>`]];
  const opts4 = OPT4.map(([x, , ic], i) => add(s4, `<div class="a carte" style="left:90px;top:${1080 + i * 170}px;width:900px;height:140px;display:flex;align-items:center;gap:30px;padding:0 36px;border-radius:30px">
    <svg width="60" height="60" viewBox="0 0 60 60">${ic}</svg><div style="font-family:AB;font-size:46px;color:#0B0B0B">${x}</div></div>`));
  const Q4 = "Vos clients partent sans acheter ?";
  function S4(t) {
    if (!montre(s4, t, 16.8, 26.08)) return;
    s4.style.opacity = P(t, 16.8, 0.2);
    motsR(s4a, t);
    entree(q4, P(t, 19.06, 0.4), "", 60);
    $("q4t").textContent = Q4.slice(0, Math.floor(Q4.length * P(t, 20.32, 1.25)));
    const hq = P(t, 21.6, 0.3);
    q4.style.boxShadow = hq ? `0 0 0 ${(6 * hq).toFixed(1)}px #FF8A00, 0 24px 60px rgba(255,90,0,.25)` : "";
    opts4.forEach((o, i) => {
      entree(o, P(t, OPT4[i][1], 0.35), "", 60);
      const h = Math.sin(Math.PI * P(t, OPT4[i][1], 0.6));
      o.style.transform += ` scale(${(1 + 0.05 * h).toFixed(3)})`;
    });
    sortie(s4, P(t, 25.85, 0.22));
  }

  // ================================================================== S5 — le reste viendra après (26,05 → 32,4 s), fond clair
  const s5 = scene("s5");
  const s5a = bloc(s5, 210, [[66, [["TOUT", 29.24], ["ÇA", 29.4]]], [100, [["VIENDRA", 29.66], ["APRÈS.", 30.02, "g"]]]]);
  const barre5 = add(s5, `<div class="a" style="left:60px;top:880px;width:960px;height:130px;border-radius:24px;background:#fff;border:5px solid #0B0B0B;overflow:hidden">
    <div class="a" style="left:0;top:0;bottom:0;width:180px;background:${GR};display:flex;align-items:center;justify-content:center;font-family:AB;font-size:40px;color:#0B0B0B">0–3 S</div>
    <div class="a m" style="left:200px;top:44px;font-size:30px;color:#9A9A93">LA SUITE DE LA VIDÉO →</div></div>`);
  const acc5 = add(s5, `<div class="a pill" style="left:60px;top:1030px;width:300px;height:80px;font-size:30px;background:#0B0B0B;color:#FFD23F">ACCROCHE</div>`);
  const BL5 = [["LE BONJOUR", 26.34], ["LA PRÉSENTATION", 27.0], ["VOTRE HISTOIRE", 27.84]];
  const blocs5 = BL5.map(([x]) => add(s5, `<div class="a pill" style="left:0;top:0;width:420px;height:96px;font-size:36px;background:#fff;color:#0B0B0B;border:5px solid #0B0B0B">${x}</div>`));
  const s5b = bloc(s5, 1380, [[60, [["QUAND", 30.9], ["VOUS", 31.0], ["L'AUREZ", 31.28]]], [120, [["GAGNÉ.", 31.4, "g"]]]]);
  function S5(t) {
    if (!montre(s5, t, 26.0, 32.42)) return;
    s5.style.opacity = P(t, 26.0, 0.2);
    entree(barre5, P(t, 26.1, 0.4), "", 40); pop(acc5, P(t, 26.4, 0.35));
    blocs5.forEach((b, i) => {
      const k = P(t, BL5[i][1], 0.35), m = ioC(P(t, 29.3 + i * 0.12, 0.6));
      const x0 = 330, y0 = 380 + i * 130, x1 = 560 + i * 120, y1 = 1040 + (i % 2) * 110;
      b.style.opacity = Math.min(1, k * 2);
      b.style.transform = `translate(${lerp(x0, x1, m).toFixed(1)}px,${lerp(y0, y1, m).toFixed(1)}px) scale(${((0.6 + 0.4 * oB(k)) * (1 - 0.35 * m)).toFixed(3)}) rotate(${(m * [-4, 3, -2][i]).toFixed(1)}deg)`;
      b.style.filter = k < 1 ? `blur(${((1 - k) * 12).toFixed(1)}px)` : "none";
    });
    motsR(s5a, t);
    motsR(s5b, t, 0.36, 50, 18);
    sortie(s5, P(t, 32.2, 0.22));
  }

  // ================================================================== S6 — réécrire la première phrase (32,4 → 37,45 s), fond sombre
  const s6 = scene("s6");
  const s6a = bloc(s6, 210, [[60, [["ÉCRIVEZ", 32.56], ["VOTRE", 32.92]]], [80, [["1RE", 33.02], ["PHRASE", 33.36]]], [80, [["EN", 33.68], ["DERNIER.", 33.92, "g"]]]], "lum");
  const page6 = add(s6, `<div class="a carte" style="left:90px;top:700px;width:900px;height:780px;padding:50px 50px;border-radius:30px">
    ${["Bonjour à tous, aujourd'hui…", "Je vais vous présenter…", "Vos clients partent sans acheter ?"].map((x, i) => `<div id="v6_${i}" style="position:relative;font-family:PX;font-weight:700;font-size:40px;color:#0B0B0B;height:110px;line-height:110px;white-space:nowrap"><span class="tx"></span>
      <svg class="a" style="left:-10px;top:30px" width="820" height="50"><path class="tr" pathLength="1" d="M5 25 L800 20" stroke="#FF5A00" stroke-width="10"/></svg></div>`).join("")}
    ${[0, 1, 2, 3].map(i => `<div style="height:22px;border-radius:11px;background:#E4E4DF;margin:34px 0;width:${[92, 78, 86, 60][i]}%"></div>`).join("")}</div>`);
  const ok6 = add(s6, `<div class="a pill" style="left:240px;top:1560px;width:600px;height:120px;font-size:46px;background:${GR};color:#0B0B0B">✋ LE POUCE S'ARRÊTE</div>`);
  const V6 = [[34.82, 0.6, 35.45], [35.5, 0.55, 36.05], [36.1, 0.6, 99]];
  function S6(t) {
    if (!montre(s6, t, 32.35, 37.48)) return;
    s6.style.opacity = P(t, 32.35, 0.15);
    motsR(s6a, t);
    entree(page6, P(t, 33.9, 0.45), "", 120);
    V6.forEach(([a, d, barre], i) => {
      const el = $(`v6_${i}`), txt = ["Bonjour à tous, aujourd'hui…", "Je vais vous présenter…", "Vos clients partent sans acheter ?"][i];
      el.querySelector(".tx").textContent = txt.slice(0, Math.floor(txt.length * P(t, a, d)));
      traces(el, oC(P(t, barre, 0.2)));
      el.style.color = i === 2 && t > 36.7 ? "#FF5A00" : (t > barre + 0.1 ? "#9A9A93" : "#0B0B0B");
    });
    pop(ok6, P(t, 36.6, 0.35));
    sortie(s6, P(t, 37.25, 0.22));
  }

  // ================================================================== S7 — 3 s pour accrocher, le reste pour convaincre (37,45 → 40,15 s), fond orange
  const s7 = scene("s7");
  const or7 = add(s7, `<div class="a" style="inset:-60px;background:${GR}"></div>`);
  const s7a = bloc(s7, 300, [[150, [["3", 37.56]]], [70, [["SECONDES", 37.8]]], [90, [["POUR", 38.18], ["ACCROCHER.", 38.34]]]]);
  const bar7 = add(s7, `<div class="a" style="left:60px;top:900px;width:960px;height:110px;border-radius:20px;overflow:hidden;background:rgba(11,11,11,.12)">
    <div id="b7a" class="a" style="left:0;top:0;bottom:0;width:0;background:#fff;display:flex;align-items:center;justify-content:center;font-family:AB;font-size:36px;color:#0B0B0B">3 S</div>
    <div id="b7b" class="a" style="left:160px;top:0;bottom:0;width:0;background:#0B0B0B;display:flex;align-items:center;justify-content:center;font-family:AB;font-size:36px;color:#fff;white-space:nowrap;overflow:hidden">LE RESTE</div></div>`);
  const s7b = bloc(s7, 1120, [[80, [["LE", 39.14], ["RESTE", 39.26]]], [110, [["POUR", 39.5], ["CONVAINCRE.", 39.8]]]]);
  function S7(t) {
    if (!montre(s7, t, 37.4, 40.18)) return;
    or7.style.clipPath = `circle(${(150 * oC(P(t, 37.4, 0.35))).toFixed(1)}% at 50% 50%)`;
    motsR(s7a, t, 0.3, 40, 14);
    $("b7a").style.width = (160 * oC(P(t, 37.6, 0.3))).toFixed(1) + "px";
    $("b7b").style.width = (800 * oC(P(t, 39.2, 0.6))).toFixed(1) + "px";
    motsR(s7b, t, 0.3, 40, 14);
    sortie(s7, P(t, 39.98, 0.2));
  }

  // ================================================================== S8 — LUKOJI, appel à l'action (40,15 → fin), fond clair
  const s8 = scene("s8");
  const s8m = bloc(s8, 240, [[48, [["CHEZ", 40.2]], "m"]]);
  const logo = add(s8, `<img class="a" src="${B}/../../../../brand/originals/horizontal_noir_transparent_2800x800.png" style="left:260px;top:360px;width:560px">`);
  const s8a = bloc(s8, 560, [[78, [["ON", 41.56], ["CRÉE", 41.66], ["VOS", 41.9], ["VIDÉOS", 42.0]]], [160, [["DE", 42.3], ["A", 42.46, "g"], ["À", 42.72], ["Z", 42.94, "g"]]]]);
  const etapes = ["SCRIPT", "VOIX OFF", "MONTAGE", "MOTION DESIGN"].map((x, i) => add(s8, `<div class="a pill" style="left:${[90, 560, 90, 560][i]}px;top:${[940, 940, 1050, 1050][i]}px;width:430px;height:90px;font-size:34px;border:5px solid #0B0B0B;background:#fff;color:#0B0B0B">${x}</div>`));
  const btn8 = add(s8, `<div class="a pill" style="left:70px;top:1200px;width:940px;height:150px;font-size:44px;background:#0B0B0B;color:#fff;box-shadow:0 24px 60px rgba(11,11,11,.3)"></div>`);
  const ENV = `<svg width="62" height="46" viewBox="0 0 62 46"><rect x="3" y="3" width="56" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="6"/><path d="M5 6 L31 26 L57 6" fill="none" stroke="currentColor" stroke-width="6"/></svg>`;
  const cur8 = add(s8, `<div class="a" style="left:0;top:0">${curseur}</div>`);
  const onde8 = onde(s8);
  function S8(t) {
    if (!montre(s8, t, 40.1, 99)) return;
    s8.style.opacity = P(t, 40.1, 0.2);
    motsR(s8m, t, 0.3, 30, 12);
    const kl = P(t, 40.9, 0.55);
    logo.style.opacity = kl; logo.style.filter = kl < 1 ? `blur(${(1 - kl) * 24}px)` : "none";
    logo.style.transform = `scale(${(0.7 + 0.3 * oB(kl) + 0.015 * Math.sin(t * 2)).toFixed(3)})`;
    motsR(s8a, t, 0.34);
    etapes.forEach((e, i) => { entree(e, P(t, 42.5 + i * 0.14, 0.35), "", 50); e.style.transform += ` rotate(${(i % 2 ? 1.5 : -1.5)}deg)`; });
    btn8.style.display = t > 43.2 ? "flex" : "none";
    entree(btn8, P(t, 43.25, 0.35), "", 70);
    const clic = 44.4, ok = t >= clic + 0.08;
    btn8.innerHTML = ok ? `✓ MESSAGE ENVOYÉ` : `${ENV}<span>ÉCRIVEZ-NOUS EN PRIVÉ</span>`;
    btn8.style.background = ok ? GR : "#0B0B0B"; btn8.style.color = ok ? "#0B0B0B" : "#fff";
    btn8.style.transform += ` scale(${((t > clic && t < clic + 0.15) ? 0.95 : 1) * (1 + 0.07 * Math.sin(Math.PI * P(t, clic + 0.08, 0.3)))})`;
    const mv = ioC(P(t, 43.8, 0.55));
    cur8.style.display = t > 43.7 ? "block" : "none";
    cur8.style.transform = `translate(${lerp(1040, 640, mv).toFixed(1)}px,${lerp(1750, 1280, mv).toFixed(1)}px) scale(${t > clic && t < clic + 0.12 ? 0.9 : 1})`;
    cur8.style.opacity = P(t, 43.8, 0.15);
    ondeR(onde8, t, clic, 540, 1275, 420);
  }

  // ================================================================== fond, caméra, rendu
  // fonds sombres : 0 → 4,5 s (chrono), 9,4 → 16,85 s (« bonjour à tous »), 32,4 → 37,45 s (la phrase réécrite)
  function nuitK(t) {
    if (t < 4.35) return 1;
    if (t < 9.3) return 1 - P(t, 4.35, 0.25);
    if (t < 16.7) return P(t, 9.3, 0.2);
    if (t < 32.3) return 1 - P(t, 16.7, 0.25);
    if (t < 37.3) return P(t, 32.3, 0.2);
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
    S1(t); S2(t); S3(t); S4(t); S5(t); S6(t); S7(t); S8(t);
  };
  window.LK_DUREE = 45.8;
})();
