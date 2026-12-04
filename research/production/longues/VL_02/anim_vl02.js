// Vidéo longue n° 2 « Le Congo ferme le robinet du cobalt » — animation 1920 × 1080, déterministe.
// window.LK(t) dessine l'état exact de l'image à l'instant t (secondes), calé sur la voix off (transcription mot à mot).
// Style des références (« Demandez à Studio », « How to Earn from Ads on YouTube ») dans la charte LUKOJI :
// typographie cinétique mot à mot, cartes photo arrondies qui flottent, étiquettes pleines, texte en écho,
// cartes et schémas qui se tracent, alternance fond clair / fond noir à lueur orange.
// Les effets sonores sont déclarés ici même (window.SFX) : ils restent synchrones avec l'image.
(function () {
  const B = window.BASE, F = window.FONTS, K = window.CARTES;
  const W = 1920, H = 1080;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const P = (t, a, d) => cl((t - a) / d);
  const oC = x => 1 - Math.pow(1 - x, 3);
  const oB = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const ioC = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const IMG = n => `${B}/medias/${n}`;
  const GR = "linear-gradient(135deg,#FFD23F,#FF5A00)";
  const SFX = window.SFX = [];
  const son = (t, n) => SFX.push([+t.toFixed(3), n]);

  // ------------------------------------------------------------------ styles
  document.head.insertAdjacentHTML("beforeend", `<style>
@font-face{font-family:AB;src:url('${F}/ArchivoBlack-Regular.ttf')}
@font-face{font-family:PX;src:url('${F}/IBMPlexMono-SemiBold.ttf');font-weight:600}
@font-face{font-family:PX;src:url('${F}/IBMPlexMono-Bold.ttf');font-weight:700}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#F6F6F3}
.a{position:absolute}
#fond{inset:0;background:radial-gradient(circle,#DADAD4 2px,transparent 2.4px) 0 0/36px 36px,#F6F6F3}
#douce{left:-200px;right:-200px;bottom:-760px;height:1200px;background:radial-gradient(closest-side,rgba(255,170,40,.28),rgba(255,170,40,0))}
#nuit{inset:0;background:radial-gradient(circle,#1A1A1A 2px,transparent 2.4px) 0 0/36px 36px,#0B0B0B}
#lueur{left:-300px;right:-300px;bottom:-700px;height:1250px;background:radial-gradient(closest-side,rgba(255,90,0,.55),rgba(255,60,0,0))}
#stage{inset:0;transform-origin:50% 50%}
.sc{position:absolute;inset:0;display:none;color:#0B0B0B;--ink:#0B0B0B;--sub:#555}
.sc.dk{color:#fff;--ink:#fff;--sub:#BDBDBD}
.t{font-family:AB;text-transform:uppercase;line-height:1.02;color:var(--ink)}
.m{font-family:PX;font-weight:600;letter-spacing:4px;text-transform:uppercase}
.w{display:inline-block;white-space:pre}
.g{background:${GR};-webkit-background-clip:text;background-clip:text;color:transparent;padding:0 3px}
.o{color:transparent;-webkit-text-stroke:3px var(--ink)}
.dk .lum,.lum{text-shadow:0 0 26px rgba(255,110,0,.45)}
.carte{background:#fff;border-radius:26px;box-shadow:0 24px 60px rgba(11,11,11,.22);overflow:hidden}
.dk .carte{box-shadow:0 24px 70px rgba(0,0,0,.6)}
.vitre{background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.28);border-radius:26px}
.pill{border-radius:14px;font-family:AB;text-transform:uppercase;white-space:nowrap;padding:10px 22px}
.tr{fill:none;stroke-linecap:round;stroke-linejoin:round}
img{display:block}
</style>`);
  document.body.innerHTML = `<div id="fond" class="a"></div><div id="douce" class="a"></div><div id="nuit" class="a"></div><div id="lueur" class="a"></div><div id="stage" class="a"></div>`;
  const stage = document.getElementById("stage"), nuit = document.getElementById("nuit"), lueur = document.getElementById("lueur");
  const add = (p, html) => { p.insertAdjacentHTML("beforeend", html); return p.lastElementChild; };

  // ------------------------------------------------------------------ scènes
  const SCENES = [];
  function SC(a, b, dark, build) {
    const el = add(stage, `<div class="sc${dark ? " dk" : ""}"></div>`);
    const c = { el, a, b, dark, ups: [] };
    if (a > 0.5) son(a, "whoosh");
    build(c);
    SCENES.push(c);
  }
  const reg = (c, f) => c.ups.push(f);

  // entrée / sortie d'un élément (base = transformation fixe : rotation, centrage…)
  function anim(c, el, t0, o = {}) {
    const mode = o.mode || "up", d = o.d || 0.5, base = o.base || "", out = o.out;
    el.style.opacity = 0;
    reg(c, t => {
      let k = P(t, t0, d), tr = base, op = k, bl = (1 - k) * 18;
      if (mode === "up") tr += ` translateY(${((1 - oC(k)) * 60).toFixed(1)}px) scale(${(0.92 + 0.08 * oB(k)).toFixed(3)})`;
      else if (mode === "pop") { tr += ` scale(${(0.3 + 0.7 * oB(k)).toFixed(3)})`; op = Math.min(1, k * 2); bl = (1 - k) * 8; }
      else if (mode === "left") tr += ` translateX(${((1 - oC(k)) * -160).toFixed(1)}px)`;
      else if (mode === "right") tr += ` translateX(${((1 - oC(k)) * 160).toFixed(1)}px)`;
      else if (mode === "fade") { bl = 0; }
      else if (mode === "stamp") { tr += ` scale(${(1 + 1.4 * (1 - oC(k))).toFixed(3)}) rotate(${(-8 + 4 * (1 - k)).toFixed(1)}deg)`; bl = 0; op = Math.min(1, k * 3); }
      if (o.float) tr += ` translateY(${(o.float * Math.sin(t * 1.3 + t0)).toFixed(1)}px)`;
      if (out !== undefined && t > out) { const q = P(t, out, 0.35); op *= 1 - q; bl += q * 22; tr += ` translateY(${(-50 * q).toFixed(1)}px)`; }
      el.style.opacity = op.toFixed(3);
      el.style.filter = bl > 0.05 ? `blur(${bl.toFixed(1)}px)` : "none";
      el.style.transform = tr;
    });
    return el;
  }

  // texte mot à mot. lignes = [[taille, "MOT@t MOT MOT@t …", classeLigne?], …] ; préfixes : * dégradé, ~ contour
  function txt(c, x, y, lignes, o = {}) {
    const al = o.align || "left", w = o.w || 1500;
    const left = al === "center" ? x - w / 2 : al === "right" ? x - w : x;
    const d = add(c.el, `<div class="a t ${o.cls || ""}" style="left:${left}px;top:${y}px;width:${w}px;text-align:${al};${o.style || ""}"></div>`);
    const ws = [];
    let tp = o.t0 || 0;
    for (const [sz, s, lc] of lignes) {
      const l = document.createElement("div");
      l.style.fontSize = sz + "px";
      l.style.marginBottom = Math.round(sz * 0.08) + "px";
      if (lc) l.className = lc;
      let first = true;
      for (let tok of s.split(" ")) {
        let cls = "";
        if (tok[0] === "*") { cls = "g"; tok = tok.slice(1); }
        else if (tok[0] === "~") { cls = "o"; tok = tok.slice(1); }
        let tt = tp + 0.1;
        const at = tok.lastIndexOf("@");
        if (at > 0) { tt = +tok.slice(at + 1); tok = tok.slice(0, at); }
        tp = tt;
        const sp = document.createElement("span");
        sp.className = "w " + cls;
        sp.textContent = tok.replace(/_/g, " ");
        if (!first) l.appendChild(document.createTextNode(" "));
        l.appendChild(sp);
        ws.push({ sp, tt });
        if (first) son(tt, "texte");
        if (cls === "g") son(tt, "bloop");
        first = false;
      }
      d.appendChild(l);
    }
    const out = o.out;
    reg(c, t => {
      for (const { sp, tt } of ws) {
        const k = P(t, tt - 0.05, 0.4);
        sp.style.opacity = k.toFixed(3);
        sp.style.filter = k < 1 ? `blur(${((1 - k) * 16).toFixed(1)}px)` : "none";
        sp.style.transform = `translateY(${((1 - oC(k)) * 40).toFixed(1)}px) scale(${(0.86 + 0.14 * oB(k)).toFixed(3)})`;
      }
      if (out !== undefined) {
        const q = P(t, out, 0.35);
        d.style.opacity = 1 - q;
        d.style.filter = q > 0 ? `blur(${(q * 22).toFixed(1)}px)` : "none";
        d.style.transform = `translateY(${(-50 * q).toFixed(1)}px)`;
      }
    });
    return d;
  }
  // texte en écho (contours répétés qui s'effacent, référence YouTube « AD REVENUE »)
  function echo(c, x, y, mot, size, t0, o = {}) {
    const n = o.n || 3, al = o.align || "center", w = o.w || 1800, left = al === "center" ? x - w / 2 : x;
    const cs = [];
    for (let i = 1; i <= n; i++)
      cs.push(add(c.el, `<div class="a t" style="left:${left}px;top:${y + i * size * 0.9}px;width:${w}px;text-align:${al};font-size:${size}px;color:transparent;-webkit-text-stroke:2.5px ${o.couleur || "#FF8A00"};opacity:0;white-space:nowrap">${mot}</div>`));
    reg(c, t => cs.forEach((e, i) => {
      const k = P(t, t0 + 0.08 * (i + 1), 0.45), q = o.out !== undefined ? P(t, o.out, 0.3) : 0;
      e.style.opacity = (k * (0.6 - i * 0.17) * (1 - q)).toFixed(3);
      e.style.transform = `translateY(${(-40 * (1 - oC(k))).toFixed(1)}px)`;
    }));
  }
  // étiquette pleine (référence « MID-ROLL », « PRE-ROLL »)
  function pill(c, x, y, html, t0, o = {}) {
    const e = add(c.el, `<div class="a pill" style="left:${x}px;top:${y}px;font-size:${o.size || 34}px;background:${o.bg || "#FFD23F"};color:${o.fg || "#0B0B0B"};${o.style || ""}">${html}</div>`);
    son(t0, o.sfx || "pop");
    return anim(c, e, t0, { mode: o.mode || "pop", d: 0.45, out: o.out, base: o.base || "", float: o.float });
  }
  // carte photo arrondie, lent zoom (Ken Burns) sur toute la scène
  function photo(c, img, x, y, w, h, t0, o = {}) {
    const e = add(c.el, `<div class="a carte" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:${o.bord ?? 8}px solid #fff"><img src="${IMG(img)}" style="width:100%;height:100%;object-fit:cover;object-position:${o.pos || "50% 50%"};transform-origin:${o.orig || "50% 50%"}">${o.legende ? `<div class="a m" style="left:18px;bottom:16px;font-size:18px;color:#fff;background:rgba(11,11,11,.72);padding:6px 12px;border-radius:8px">${o.legende}</div>` : ""}</div>`);
    const im = e.querySelector("img"), z = o.zoom || [1.0, 1.12];
    reg(c, t => { im.style.transform = `scale(${lerp(z[0], z[1], P(t, c.a, c.b - c.a)).toFixed(4)})`; });
    son(t0, "whoosh_court");
    return anim(c, e, t0, { mode: o.mode || "up", d: 0.6, out: o.out, base: o.rot ? `rotate(${o.rot}deg)` : "", float: o.float ?? 6 });
  }
  // compteur qui défile (format français : 18 125)
  function compteur(c, x, y, v, t0, d, o = {}) {
    const e = add(c.el, `<div class="a t" style="left:${x}px;top:${y}px;font-size:${o.size || 150}px;white-space:nowrap;${o.style || ""}"><span class="${o.cls || "g"}"></span><span style="font-size:.45em">${o.suffixe || ""}</span></div>`);
    const s = e.firstElementChild;
    son(t0, ["compteur", d]);
    reg(c, t => { s.textContent = Math.round(v * oC(P(t, t0, d))).toLocaleString("fr-FR").replace(/ | /g, " "); });
    return anim(c, e, t0 - 0.1, { mode: "up", d: 0.4, out: o.out });
  }
  // traits SVG qui se dessinent (pathLength = 1)
  function trace(c, el, t0, d) {
    const ps = el.querySelectorAll(".tr");
    ps.forEach(p => p.style.strokeDasharray = "1 1");
    reg(c, t => { const k = oC(P(t, t0, d)); ps.forEach(p => p.style.strokeDashoffset = (1 - k).toFixed(4)); });
    return el;
  }
  // élément quelconque positionné
  const bloc = (c, x, y, html, style = "") => add(c.el, `<div class="a" style="left:${x}px;top:${y}px;${style}">${html}</div>`);

  // ------------------------------------------------------------------ pictogrammes (traits, couleur courante)
  const I = {
    tel: (w, cl = "") => `<svg width="${w}" height="${w * 1.9}" viewBox="0 0 100 190"><rect class="tr ${cl}" pathLength="1" x="6" y="6" width="88" height="178" rx="16" stroke="currentColor" stroke-width="6"/><path class="tr" pathLength="1" d="M38 18 H62" stroke="currentColor" stroke-width="6"/><circle cx="50" cy="168" r="5" fill="currentColor"/></svg>`,
    batterie: (w, niv = 0) => `<svg width="${w}" height="${w * 0.5}" viewBox="0 0 200 100"><rect class="tr" pathLength="1" x="6" y="8" width="170" height="84" rx="14" stroke="currentColor" stroke-width="7"/><rect x="180" y="34" width="14" height="32" rx="4" fill="currentColor"/>${[0, 1, 2, 3].map(i => `<rect class="niv" data-i="${i}" x="${20 + i * 39}" y="22" width="32" height="56" rx="6" fill="#FF8A00" opacity="${i < niv ? 1 : 0}"/>`).join("")}</svg>`,
    portable: w => `<svg width="${w}" height="${w * 0.7}" viewBox="0 0 200 140"><rect class="tr" pathLength="1" x="30" y="10" width="140" height="95" rx="10" stroke="currentColor" stroke-width="7"/><path class="tr" pathLength="1" d="M10 120 H190 L178 132 H22 Z" stroke="currentColor" stroke-width="7"/></svg>`,
    voiture: w => `<svg width="${w}" height="${w * 0.55}" viewBox="0 0 220 120"><path class="tr" pathLength="1" d="M12 82 V64 Q14 52 30 50 L60 22 Q66 16 76 16 H140 Q150 16 158 24 L186 50 Q208 54 208 70 V82 Z" stroke="currentColor" stroke-width="7"/><circle class="tr" pathLength="1" cx="60" cy="86" r="18" stroke="currentColor" stroke-width="7"/><circle class="tr" pathLength="1" cx="164" cy="86" r="18" stroke="currentColor" stroke-width="7"/><path d="M112 28 L96 56 H114 L102 80 L132 46 H114 L124 28 Z" fill="#FF8A00"/></svg>`,
    robinet: (w, ang = 0) => `<svg width="${w}" height="${w}" viewBox="0 0 200 200"><path class="tr" pathLength="1" d="M10 70 H120 Q160 70 160 110 V130" stroke="currentColor" stroke-width="22"/><rect x="140" y="128" width="40" height="14" rx="4" fill="currentColor"/><g class="vanne" style="transform-origin:80px 52px;transform:rotate(${ang}deg)"><rect x="76" y="40" width="8" height="30" fill="currentColor"/><rect x="40" y="30" width="80" height="14" rx="7" fill="#FF8A00"/></g></svg>`,
    caisse: (w, coul = "currentColor") => `<svg width="${w}" height="${w}" viewBox="0 0 100 100"><rect x="8" y="22" width="84" height="70" rx="6" fill="none" stroke="${coul}" stroke-width="6"/><path d="M8 40 H92 M50 22 V40" stroke="${coul}" stroke-width="6"/><path d="M20 22 L30 8 H70 L80 22" fill="none" stroke="${coul}" stroke-width="6" stroke-linejoin="round"/></svg>`,
    pain: w => `<svg width="${w}" height="${w * 0.55}" viewBox="0 0 200 110"><path d="M14 74 Q10 24 100 18 Q190 24 186 74 Q184 96 100 96 Q16 96 14 74 Z" fill="#E9A84F" stroke="#8A5A1C" stroke-width="5"/><path d="M60 40 L76 62 M96 34 L112 58 M132 40 L148 62" stroke="#8A5A1C" stroke-width="6" stroke-linecap="round"/></svg>`,
    gateau: w => `<svg width="${w}" height="${w}" viewBox="0 0 120 120"><rect x="16" y="56" width="88" height="50" rx="8" fill="#FF8A00"/><path d="M16 66 Q30 76 44 66 T72 66 T104 66 V56 H16 Z" fill="#fff"/><rect x="56" y="30" width="8" height="26" rx="3" fill="#0B0B0B"/><path d="M60 14 Q68 24 60 30 Q52 24 60 14 Z" fill="#FFD23F"/></svg>`,
    boutique: w => `<svg width="${w}" height="${w * 0.9}" viewBox="0 0 300 270"><path d="M20 70 L40 20 H260 L280 70 Z" fill="#FF8A00"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${20 + i * 52} 70 q26 30 52 0" fill="${i % 2 ? "#FFD23F" : "#FF5A00"}"/>`).join("")}<rect x="36" y="90" width="228" height="170" fill="none" stroke="currentColor" stroke-width="8"/><rect x="60" y="120" width="100" height="80" rx="6" fill="none" stroke="currentColor" stroke-width="6"/><rect x="185" y="140" width="55" height="120" fill="currentColor" opacity=".85"/></svg>`,
    usine: w => `<svg width="${w}" height="${w * 0.75}" viewBox="0 0 240 180"><path class="tr" pathLength="1" d="M10 170 V90 L60 60 V90 L110 60 V90 L160 60 V30 H190 V170 Z" stroke="currentColor" stroke-width="7"/><path class="tr" pathLength="1" d="M10 170 H230" stroke="currentColor" stroke-width="7"/><rect x="40" y="120" width="26" height="22" fill="#FF8A00"/><rect x="90" y="120" width="26" height="22" fill="#FF8A00"/></svg>`,
    entrepot: w => `<svg width="${w}" height="${w * 0.8}" viewBox="0 0 300 240"><path class="tr" pathLength="1" d="M10 90 L150 14 L290 90 V230 H10 Z" stroke="currentColor" stroke-width="8"/></svg>`,
    cadenas: w => `<svg width="${w}" height="${w * 1.2}" viewBox="0 0 100 120"><path d="M26 54 V36 Q26 12 50 12 Q74 12 74 36 V54" fill="none" stroke="currentColor" stroke-width="10"/><rect x="12" y="52" width="76" height="60" rx="10" fill="#FF8A00"/><circle cx="50" cy="78" r="8" fill="#0B0B0B"/><rect x="46" y="80" width="8" height="18" fill="#0B0B0B"/></svg>`,
    horloge: w => `<svg width="${w}" height="${w}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="7"/><path class="aig" d="M50 50 V20" stroke="#FF8A00" stroke-width="7" stroke-linecap="round" style="transform-origin:50px 50px"/><path d="M50 50 H70" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>`,
    play: w => `<svg width="${w}" height="${w}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#FF5A00"/><path d="M40 30 L72 50 L40 70 Z" fill="#fff"/></svg>`,
    bulle: w => `<svg width="${w}" height="${w * 0.8}" viewBox="0 0 120 96"><path d="M10 12 Q10 4 18 4 H102 Q110 4 110 12 V62 Q110 70 102 70 H44 L22 90 V70 H18 Q10 70 10 62 Z" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/></svg>`,
    fleche: (w, bas = false, coul = "#FF5A00") => `<svg width="${w}" height="${w}" viewBox="0 0 100 100" style="transform:rotate(${bas ? 180 : 0}deg)"><path d="M50 8 L88 52 H64 V92 H36 V52 H12 Z" fill="${coul}"/></svg>`,
    bouclier: w => `<svg width="${w}" height="${w * 1.15}" viewBox="0 0 100 115"><path d="M50 6 L90 22 V56 Q90 92 50 110 Q10 92 10 56 V22 Z" fill="#FF8A00"/><path d="M30 58 L45 73 L72 42" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    balance: w => `<svg width="${w}" height="${w * 0.8}" viewBox="0 0 250 200"><path d="M125 20 V185 M70 185 H180" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><g class="fleau" style="transform-origin:125px 40px"><path d="M30 40 H220" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M30 40 L8 100 H52 Z M220 40 L198 100 H242 Z" fill="none" stroke="#FF8A00" stroke-width="6" stroke-linejoin="round"/></g></svg>`,
    piece: w => `<svg width="${w}" height="${w}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#FFD23F" stroke="#FF8A00" stroke-width="8"/><text x="50" y="66" text-anchor="middle" font-family="AB" font-size="44" fill="#0B0B0B">$</text></svg>`,
    etoiles: n => `<span style="color:#FFB020;letter-spacing:3px">${"★".repeat(n)}</span>`,
  };
  const curseur = `<svg width="64" height="76" viewBox="0 0 43 50"><path d="M3 2 L3 38 L12 30 L18 45 L25 42 L19 28 L31 28 Z" fill="#fff" stroke="#0B0B0B" stroke-width="3" stroke-linejoin="round"/></svg>`;

  // carte (SVG) : Afrique / RDC / monde, depuis cartes.js
  function carteAfrique(c, x, y, s, t0) {
    const A = K.afrique;
    const e = bloc(c, x, y, `<svg width="${A.w * s}" height="${A.h * s}" viewBox="0 0 ${A.w} ${A.h}">${A.pays.map(d => `<path d="${d}" fill="rgba(255,255,255,.10)" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>`).join("")}<path class="rdc" d="${A.rdc}" fill="#FF8A00" stroke="#FFD23F" stroke-width="2.5"/></svg>`);
    anim(c, e, t0, { mode: "fade", d: 0.6 });
    return e;
  }
  function carteRDC(c, x, y, s, t0, sombre = true) {
    const R = K.rdc;
    const e = bloc(c, x, y, `<svg width="${R.w * s}" height="${R.h * s}" viewBox="0 0 ${R.w} ${R.h}"><path class="tr" pathLength="1" d="${R.rdc}" fill="${sombre ? "rgba(255,138,0,.16)" : "rgba(255,138,0,.12)"}" stroke="#FF8A00" stroke-width="5"/></svg>`);
    trace(c, e, t0, 1.2);
    anim(c, e, t0, { mode: "fade", d: 0.3 });
    return e;
  }
  function epingle(c, x, y, nom, t0, o = {}) {
    const e = bloc(c, x - 22, y - 22, `<div style="width:44px;height:44px;border-radius:50%;background:#FF5A00;border:6px solid #fff;box-shadow:0 0 0 10px rgba(255,90,0,.25)"></div><div class="m" style="position:absolute;left:${o.gauche ? "auto" : "58px"};right:${o.gauche ? "58px" : "auto"};top:2px;font-size:30px;white-space:nowrap;color:var(--ink);background:${o.fond || "transparent"};padding:2px 8px;border-radius:8px">${nom}</div>`);
    son(t0, "pop");
    return anim(c, e, t0, { mode: "pop", d: 0.45 });
  }
  function carteMonde(c, x, y, s, t0) {
    const M = K.monde;
    const e = bloc(c, x, y, `<svg width="${M.w * s}" height="${M.h * s}" viewBox="0 0 ${M.w} ${M.h}"><path d="${M.fond}" fill="rgba(255,255,255,.09)" stroke="rgba(255,255,255,.22)" stroke-width="1"/><path class="rdc" d="${M.rdc}" fill="#FF8A00"/><path class="chine" d="${M.chine}" fill="rgba(255,255,255,.09)"/><path class="indo" d="${M.indonesie}" fill="rgba(255,255,255,.09)"/></svg>`);
    anim(c, e, t0, { mode: "fade", d: 0.6 });
    return e;
  }
  // arc animé entre deux points d'une carte du monde (coordonnées écran)
  function arc(c, x1, y1, x2, y2, t0, d, coul = "#FFD23F") {
    const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 220;
    const e = bloc(c, 0, 0, `<svg width="${W}" height="${H}"><path class="tr" pathLength="1" d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="${coul}" stroke-width="7" stroke-dasharray="1 1"/></svg>`);
    trace(c, e, t0, d);
    son(t0, "whoosh");
    return e;
  }

  // ================================================================== SEQ-01 — accroche
  // S01 · « Dans votre poche, il y a un téléphone. »
  SC(0, 2.85, true, c => {
    const tel = bloc(c, 880, 270, I.tel(170), "color:#fff");
    trace(c, tel, 0.9, 1.0);
    anim(c, tel, 0.85, { mode: "fade", d: 0.3 });
    txt(c, 960, 140, [[46, "DANS@-0.3 VOTRE@-0.2 POCHE,@-0.1", "m"]], { align: "center", w: 1600 });
    txt(c, 960, 640, [[96, "UN@1.48 *TÉLÉPHONE.@1.7"]], { align: "center", w: 1600, cls: "lum" });
  });
  // S02 · « Dans sa batterie, il y a très probablement un peu de Congo. »
  SC(2.85, 6.0, true, c => {
    const tel = bloc(c, 760, 180, `<div style="width:400px;height:760px;border:10px solid #fff;border-radius:60px;position:relative;box-shadow:0 0 80px rgba(255,120,0,.3)"><div style="position:absolute;left:60px;top:150px;width:260px;height:440px;border:7px dashed rgba(255,255,255,.6);border-radius:24px"></div></div>`);
    anim(c, tel, 2.85, { mode: "fade", d: 0.4 });
    const bat = bloc(c, 840, 345, `<div class="m" style="font-size:24px;color:#BDBDBD;margin-bottom:10px">BATTERIE</div><div style="width:240px;height:400px;border:8px solid #fff;border-radius:22px;position:relative;overflow:hidden"><div class="rem" style="position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(0deg,#FF5A00,#FFD23F)"></div></div>`);
    anim(c, bat, 3.24, { mode: "pop" });
    son(3.24, "pop");
    const rem = bat.querySelector(".rem");
    reg(c, t => rem.style.height = (100 * oC(P(t, 4.5, 0.9))).toFixed(1) + "%");
    const R = K.rdc, rdc = bloc(c, 855, 470, `<svg width="210" height="210" viewBox="0 0 900 900"><path d="${R.rdc}" fill="#0B0B0B" opacity=".85"/></svg>`);
    anim(c, rdc, 5.08, { mode: "pop" });
    son(5.08, "scintille");
    txt(c, 100, 420, [[40, "DANS@2.9 SA@3.08 BATTERIE,@3.24", "m"]], { w: 600 });
    txt(c, 1820, 380, [[50, "UN@4.54 PEU@4.76 DE"], [130, "*CONGO.@5.08"]], { align: "right", w: 650, cls: "lum" });
  });
  // S03 · « Le cobalt, un métal dont la RDC produit environ les trois quarts dans le monde. »
  SC(6.0, 10.6, true, c => {
    txt(c, 120, 230, [[150, "LE@6.08 *COBALT.@6.24"]], { w: 1000, cls: "lum" });
    echo(c, 120, 230, "COBALT", 150, 6.3, { align: "left", w: 1000, n: 2 });
    photo(c, "photo_4_cobalt_metal.jpg", 1180, 170, 600, 400, 6.5, { rot: 3, legende: "COBALT · MÉTAL" });
    // anneau 3/4
    const an = bloc(c, 1240, 600, `<svg width="300" height="300" viewBox="0 0 300 300"><circle cx="150" cy="150" r="120" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="34"/><circle class="arc34" cx="150" cy="150" r="120" fill="none" stroke="url(#gq)" stroke-width="34" stroke-linecap="round" pathLength="1" stroke-dasharray="0 1" transform="rotate(-90 150 150)"/><defs><linearGradient id="gq"><stop offset="0" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF5A00"/></linearGradient></defs><text x="150" y="172" text-anchor="middle" font-family="AB" font-size="70" fill="#fff">≈ 3/4</text></svg>`);
    anim(c, an, 8.56, { mode: "pop" });
    const a34 = an.querySelector(".arc34");
    reg(c, t => a34.setAttribute("stroke-dasharray", `${(0.75 * oC(P(t, 8.7, 1.0))).toFixed(3)} 1`));
    son(8.9, "scintille");
    txt(c, 120, 690, [[44, "LA@7.48 RDC@7.6 PRODUIT@7.88 ENVIRON@8.18", "m"], [96, "*LES_TROIS_QUARTS@8.56"], [44, "DU@9.6 COBALT MONDIAL.@9.88", "m"]], { w: 1050 });
  });
  // S04 · « Depuis le 30 novembre… ne plus en vendre. Plus un kilo ne sort du pays, jusqu'à nouvel ordre. »
  SC(10.6, 18.4, true, c => {
    const cal = bloc(c, 150, 230, `<div class="carte" style="width:420px;height:440px;text-align:center"><div style="background:#FF5A00;color:#fff;font-family:AB;font-size:46px;padding:22px 0">NOVEMBRE</div><div style="font-family:AB;font-size:210px;color:#0B0B0B;line-height:1.25">30</div><div class="m" style="font-size:30px;color:#555">2026</div></div>`);
    anim(c, cal, 11.0, { mode: "pop", base: "rotate(-4deg)" });
    son(11.06, "pop");
    txt(c, 690, 250, [[58, "LE@12.34 CONGO@12.42 A@12.6 DÉCIDÉ@12.74 DE"], [120, "*NE_PLUS@13.88 EN@14.24 VENDRE.@14.42"]], { w: 1150 });
    const rob = bloc(c, 760, 560, I.robinet(300, 0), "color:#fff");
    anim(c, rob, 15.2, { mode: "up" });
    const van = rob.querySelector(".vanne");
    const goutte = bloc(c, 0, 0, `<div style="width:26px;height:36px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#4FB3FF"></div>`);
    reg(c, t => {
      van.style.transform = `rotate(${(90 * ioC(P(t, 15.6, 0.7))).toFixed(1)}deg)`;
      const ph = ((t - 15.2) * 1.6) % 1;
      const on = t > 15.2 && t < 16.3;
      goutte.style.opacity = on ? (1 - ph).toFixed(2) : 0;
      goutte.style.transform = `translate(${760 + 300 * 0.8 - 13}px,${560 + 300 * 0.72 + ph * 160}px)`;
    });
    son(15.6, "clic");
    txt(c, 1120, 620, [[48, "PLUS@15.34 UN@15.56 KILO@15.74 NE@15.98 SORT@16.16 DU@16.3 PAYS@16.44", "m"]], { w: 700 });
    pill(c, 1120, 760, "JUSQU'À NOUVEL ORDRE", 17.18, { size: 50, bg: "#FF5A00", fg: "#fff", mode: "stamp", sfx: "boom" });
  });
  // S05 · « Pourquoi un pays couperait-il lui-même sa propre source de revenus ? La réponse tient en une leçon… » + titre
  SC(18.4, 25.6, true, c => {
    txt(c, 960, 200, [[190, "*POURQUOI@18.52 ?@18.75"]], { align: "center", w: 1800, cls: "lum", out: 23.0 });
    son(18.52, "glitch");
    txt(c, 960, 450, [[44, "UN@18.92 PAYS@19.16 COUPERAIT-IL@19.32 SA@20.22 PROPRE@20.4 SOURCE@20.64 DE@20.92 REVENUS@21.08 ?", "m"]], { align: "center", w: 1800, out: 23.0 });
    pill(c, 760, 600, "LA RÉPONSE → UNE LEÇON", 22.06, { size: 44, out: 23.0 });
    // titre de la vidéo
    const tit = bloc(c, 0, 300, `<div class="t" style="width:${W}px;text-align:center"><div class="m" style="font-size:34px;color:#FFD23F;margin-bottom:22px">LUKOJI · UNE HISTOIRE, UNE LEÇON</div><div style="font-size:104px;color:#fff">LE CONGO FERME</div><div style="font-size:104px"><span class="g">LE ROBINET DU COBALT</span></div></div>`);
    anim(c, tit, 23.3, { mode: "pop", d: 0.6 });
    son(23.3, ["riser", 0.8]);
    son(23.3, "boom");
    echo(c, 960, 430, "LE ROBINET DU COBALT", 104, 23.5, { n: 2 });
  });

  // ================================================================== SEQ-02 — un métal discret
  // S06 · « Commençons par le début. Le cobalt est un métal gris bleuté. Seul, il ne fait rêver personne. »
  SC(25.6, 31.4, false, c => {
    pill(c, 140, 170, "01 · UN MÉTAL DISCRET", 25.78, { size: 30, bg: "#0B0B0B", fg: "#FFD23F" });
    photo(c, "photo_4_cobalt_metal.jpg", 140, 270, 900, 600, 26.2, { zoom: [1.05, 1.2], legende: "COBALT PUR" });
    txt(c, 1120, 300, [[140, "*COBALT@27.56"]], { w: 700 });
    pill(c, 1130, 470, "Co", 27.8, { size: 60, bg: "#FF8A00", fg: "#fff" });
    txt(c, 1120, 600, [[54, "MÉTAL@28.26 GRIS@28.58 BLEUTÉ.@28.86"], [40, "SEUL,@29.78 IL@30.32 NE@30.38 FAIT@30.46 RÊVER@30.56 PERSONNE.@30.7", "m"]], { w: 720 });
  });
  // S07 · « Mais il a une qualité rare. Il rend les batteries plus stables. Il les aide à durer plus longtemps. »
  SC(31.4, 36.4, false, c => {
    txt(c, 960, 160, [[96, "UNE@31.94 *QUALITÉ_RARE@32.04"]], { align: "center", w: 1700 });
    const bat = bloc(c, 610, 400, I.batterie(700, 0));
    trace(c, bat, 31.6, 0.8);
    anim(c, bat, 31.6, { mode: "fade", d: 0.3 });
    const nivs = bat.querySelectorAll(".niv");
    reg(c, t => nivs.forEach((n, i) => n.setAttribute("opacity", P(t, 35.08 + i * 0.15, 0.2).toFixed(2))));
    [0, 1, 2, 3].forEach(i => son(35.08 + i * 0.15, "pop"));
    const bou = bloc(c, 330, 420, I.bouclier(190));
    anim(c, bou, 33.6, { mode: "pop" });
    son(33.6, "scintille");
    pill(c, 290, 680, "PLUS STABLES", 33.84, { size: 40 });
    pill(c, 1350, 680, "PLUS DURABLES", 35.26, { size: 40, bg: "#FF5A00", fg: "#fff" });
  });
  // S08 · « On le trouve dans les batteries lithium-ion : téléphones, ordinateurs portables, et surtout voitures électriques. »
  SC(36.4, 42.2, false, c => {
    txt(c, 960, 150, [[44, "ON@36.52 LE@36.66 TROUVE@36.74 DANS@36.88 LES@37.0 BATTERIES", "m"], [110, "*LITHIUM-ION@37.28"]], { align: "center", w: 1700 });
    const carte = (x, ic, nom, t0, gros) => {
      const e = bloc(c, x, 470, `<div class="carte" style="width:${gros ? 520 : 400}px;height:${gros ? 400 : 340}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;${gros ? "outline:8px solid #FF8A00" : ""}"><div style="color:#0B0B0B">${ic}</div><div class="t" style="font-size:${gros ? 44 : 36}px;color:#0B0B0B;text-align:center">${nom}</div></div>`);
      trace(c, e, t0, 0.8);
      son(t0, "pop");
      return anim(c, e, t0, { mode: "pop", float: 5 });
    };
    carte(140, I.tel(80), "TÉLÉPHONES", 38.44);
    carte(600, I.portable(190), "ORDINATEURS", 39.12);
    carte(1060, I.voiture(280), "VOITURES ÉLECTRIQUES", 40.74, true);
    pill(c, 1180, 420, "SURTOUT", 40.32, { size: 32, bg: "#FF5A00", fg: "#fff" });
  });
  // S09 · « Au Congo, on ne le cherche presque jamais pour lui-même. Il sort de terre avec le cuivre, Katanga, Kolwezi, Lubumbashi. »
  SC(42.2, 49.6, true, c => {
    const R = K.rdc, s = 0.95, X = 920, Y = 80;
    carteRDC(c, X, Y, s, 42.4);
    const v = R.villes;
    // région du Katanga (zone indicative autour de Kolwezi et Lubumbashi)
    const kat = bloc(c, X + (v.kolwezi[0] - 150) * s, Y + (v.kolwezi[1] - 120) * s, `<div style="width:${360 * s}px;height:${230 * s}px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,210,63,.45),rgba(255,210,63,0))"></div>`);
    anim(c, kat, 47.14, { mode: "pop" });
    pill(c, X + (v.kolwezi[0] - 120) * s, Y + (v.kolwezi[1] + 120) * s, "KATANGA", 47.14, { size: 34 });
    epingle(c, X + v.kolwezi[0] * s, Y + v.kolwezi[1] * s, "KOLWEZI", 48.08, { gauche: true });
    epingle(c, X + v.lubumbashi[0] * s, Y + v.lubumbashi[1] * s, "LUBUMBASHI", 48.76);
    txt(c, 120, 200, [[44, "AU@42.38 CONGO,@42.6", "m"], [60, "ON@43.3 NE@43.4 LE@43.52 CHERCHE@43.54 PRESQUE@43.66 JAMAIS@43.84 POUR@44.12 LUI-MÊME.@44.44"]], { w: 740 });
    txt(c, 120, 520, [[52, "IL@44.94 SORT@45.08 DE@45.24 TERRE@45.38 AVEC@45.5 LE"], [120, "*CUIVRE.@45.92"]], { w: 740 });
    photo(c, "photo_3_minerai_tas.jpg", 130, 790, 420, 230, 46.8, { legende: "MINERAI · KATANGA", rot: -2 });
  });
  // S10 · « C'est un sous-produit. Les mines extraient le cuivre et le cobalt vient avec. Retenez bien ce détail. »
  SC(49.6, 58.0, false, c => {
    txt(c, 140, 160, [[44, "C'EST@49.72 UN", "m"], [150, "*SOUS-PRODUIT.@50.04"]], { w: 1700 });
    son(50.04, "boom");
    const wagon = (x, w, h, nom, coul, fg, t0) => {
      const e = bloc(c, x, 0, `<div style="width:${w}px;height:${h}px;background:${coul};border-radius:18px;display:flex;align-items:center;justify-content:center;color:${fg}" class="t"><span style="font-size:${Math.min(70, h * 0.4)}px">${nom}</span></div><div style="display:flex;justify-content:space-around;width:${w}px;margin-top:-18px">${'<div style="width:52px;height:52px;border-radius:50%;background:#0B0B0B;border:8px solid #555"></div>'.repeat(2)}</div>`);
      e.style.top = (760 - h) + "px";
      return e;
    };
    const train = bloc(c, 0, 0, "", "inset:0");
    const wc = wagon(380, 640, 230, "CUIVRE", "#C76B2B", "#fff");
    const wo = wagon(1060, 300, 140, "COBALT", "#2F6FB3", "#fff");
    train.append(wc, wo);
    const lien = bloc(c, 1020, 690, `<div style="width:44px;height:12px;background:#0B0B0B;border-radius:6px"></div>`);
    train.append(lien);
    reg(c, t => {
      const k = oC(P(t, 51.96, 0.9)), k2 = oC(P(t, 53.5, 0.7)), roule = P(t, 53.6, 3) * 160;
      wc.style.transform = `translateX(${((1 - k) * -1200 + roule).toFixed(1)}px)`;
      wo.style.transform = lien.style.transform = `translateX(${((1 - k2) * 900 + roule).toFixed(1)}px)`;
      lien.style.opacity = k2;
      wc.style.opacity = k > 0 ? 1 : 0; wo.style.opacity = k2 > 0 ? 1 : 0;
    });
    son(51.96, "whoosh");
    son(53.64, "clic");
    txt(c, 380, 830, [[40, "LES@51.96 MINES@52.04 EXTRAIENT@52.16 LE@52.58 CUIVRE…@52.72 ET@53.04 LE@53.24 COBALT@53.34 VIENT@53.64 AVEC.@53.82", "m"]], { w: 1400 });
    const note = bloc(c, 1440, 150, `<div class="carte" style="width:380px;padding:22px 26px;border-radius:14px"><div style="display:flex;justify-content:space-between"><span class="t" style="font-size:34px;color:#FF8A00">À RETENIR</span><span style="font-size:30px;color:#999">✕</span></div><div style="height:3px;background:#eee;margin:12px 0"></div><div class="m" style="font-size:24px;color:#0B0B0B;letter-spacing:1px">Le cobalt suit le cuivre.</div></div>`);
    son(54.74, "notif");
    anim(c, note, 54.74, { mode: "pop", base: "rotate(2deg)" });
  });

  // ================================================================== SEQ-03 — le géant qui ne fixe pas le prix
  // S11 · « Le Congo n'est pas un producteur parmi d'autres. Il est LE producteur. »
  SC(58.0, 62.7, true, c => {
    pill(c, 140, 170, "02 · LE GÉANT", 58.12, { size: 30, bg: "#FFD23F" });
    txt(c, 960, 300, [[54, "LE@58.12 CONGO@58.48 N'EST@58.74 PAS@58.94 UN@59.04 PRODUCTEUR@59.2 PARMI@59.52 D'AUTRES.@59.78", "m"]], { align: "center", w: 1800, out: 60.6 });
    txt(c, 960, 330, [[70, "IL@60.74 EST@60.98"], [170, "*LE_PRODUCTEUR.@61.14"]], { align: "center", w: 1800, cls: "lum" });
    echo(c, 960, 410, "LE PRODUCTEUR", 170, 61.3, { n: 3 });
    son(61.14, "boom");
  });
  // S12 · « Environ trois kilos sur quatre… Aucun autre pays ne s'en approche. Sur le papier, c'est la position rêvée. »
  SC(62.7, 70.8, true, c => {
    const cs = [0, 1, 2, 3].map(i => {
      const e = bloc(c, 300 + i * 340, 400, `<div style="width:280px;height:280px;color:${i < 3 ? "#FF8A00" : "rgba(255,255,255,.4)"}">${I.caisse(280, "currentColor")}</div><div class="m" style="text-align:center;font-size:30px;color:${i < 3 ? "#FFD23F" : "#9A9A9A"};margin-top:10px">${i < 3 ? "RDC" : "RESTE DU MONDE"}</div>`);
      return anim(c, e, 63.1 + [0, 0.42, 0.84, 1.14][i], { mode: "pop" });
    });
    [63.1, 63.52, 63.94, 64.24].forEach(t => son(t, "pop"));
    txt(c, 960, 170, [[110, "*3_KILOS@63.1 SUR@64.1 4@64.24"]], { align: "center", w: 1800 });
    txt(c, 960, 800, [[44, "AUCUN@67.0 AUTRE@67.36 PAYS@67.52 NE@67.74 S'EN@67.86 APPROCHE.@67.96", "m"]], { align: "center", w: 1800, out: 68.8 });
    const n1 = bloc(c, 1500, 220, `<div style="width:220px;height:220px;border-radius:50%;background:${GR};display:flex;align-items:center;justify-content:center" class="t"><span style="font-size:90px;color:#0B0B0B">N°1</span></div>`);
    anim(c, n1, 67.36, { mode: "pop", float: 8 });
    son(67.36, "scintille");
    txt(c, 960, 860, [[70, "LA@69.6 *POSITION_RÊVÉE.@69.7"]], { align: "center", w: 1800 });
  });
  // S13 · boulangerie : « Imaginez une boulangerie qui ferait les trois quarts du pain de toute la ville… fixer ses prix, non ? Eh bien, non. »
  SC(70.8, 76.7, false, c => {
    txt(c, 120, 160, [[44, "IMAGINEZ@71.0 UNE", "m"], [110, "*BOULANGERIE@71.44"]], { w: 1000 });
    const bo = bloc(c, 140, 420, I.boutique(440));
    anim(c, bo, 71.4, { mode: "up" });
    const pains = [];
    for (let i = 0; i < 8; i++) {
      const p = bloc(c, 760 + (i % 4) * 260, 360 + Math.floor(i / 4) * 200, `<div style="opacity:${i < 6 ? 1 : 0.25}">${I.pain(220)}</div>`);
      pains.push(anim(c, p, 72.06 + i * 0.12, { mode: "pop" }));
      son(72.06 + i * 0.12, "pop");
    }
    pill(c, 760, 790, "LES 3/4 DU PAIN DE LA VILLE", 72.46, { size: 36 });
    const tag = bloc(c, 1340, 760, `<div class="t" style="font-size:44px;background:#fff;border:5px solid #0B0B0B;border-radius:14px;padding:12px 26px;white-space:nowrap">FIXER SES PRIX ?</div>`);
    anim(c, tag, 74.4, { mode: "pop", base: "rotate(-5deg)" });
    son(74.4, "pop");
    pill(c, 1080, 905, "EH BIEN… NON.", 75.84, { size: 56, bg: "#FF5A00", fg: "#fff", mode: "stamp", sfx: "boom" });
  });
  // S14 · « Le prix ne s'est pas décidé à Kinshasa. Il s'est décidé sur les marchés internationaux et chez les acheteurs. »
  SC(76.7, 82.9, false, c => {
    txt(c, 960, 150, [[44, "PENDANT@76.8 DES@77.04 ANNÉES,@77.2 LE@77.64 PRIX@77.72 DU@77.82 COBALT…", "m"]], { align: "center", w: 1800 });
    const kin = bloc(c, 170, 400, `<div class="carte" style="width:520px;height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px"><div class="m" style="font-size:26px;color:#555">DÉCIDÉ À</div><div class="t" style="font-size:72px">KINSHASA</div></div>`);
    anim(c, kin, 78.7, { mode: "up" });
    const barre = bloc(c, 150, 530, `<div style="width:560px;height:16px;background:#FF5A00;border-radius:8px;transform-origin:left"></div>`);
    reg(c, t => { barre.firstChild.style.transform = `rotate(-14deg) scaleX(${oC(P(t, 79.16, 0.35)).toFixed(3)})`; });
    son(79.16, "glitch");
    const marche = bloc(c, 1100, 330, `<div class="carte" style="width:640px;padding:28px 34px;border-radius:20px"><div class="m" style="font-size:24px;color:#555">DÉCIDÉ SUR LES</div><div class="t" style="font-size:56px;margin:6px 0 18px">MARCHÉS INTERNATIONAUX</div><svg width="570" height="120" viewBox="0 0 570 120"><path class="tr" pathLength="1" d="M0 80 L60 60 L120 74 L180 40 L240 58 L300 30 L360 66 L420 46 L480 84 L570 52" stroke="#FF8A00" stroke-width="6"/></svg></div>`);
    trace(c, marche, 81.0, 1.2);
    anim(c, marche, 80.74, { mode: "right" });
    pill(c, 1100, 720, "… ET CHEZ LES ACHETEURS", 82.02, { size: 40, bg: "#0B0B0B", fg: "#FFD23F" });
  });
  // S15 · « Le cobalt congolais part en grande partie brut… surtout vers la Chine, où il est raffiné puis transformé en batteries. »
  SC(82.9, 90.2, true, c => {
    const s = 0.98, X = 80, Y = 150, M = K.monde;
    carteMonde(c, X, Y, s, 82.95);
    const pr = M.points, px = p => [X + p[0] * s, Y + p[1] * s];
    const [rx, ry] = px(pr.katanga), [cx, cy] = px(pr.chine);
    const chi = c.el.querySelector(".chine");
    reg(c, t => chi.setAttribute("fill", P(t, 87.68, 0.4) > 0.5 ? "#FFD23F" : "rgba(255,255,255,.09)"));
    arc(c, rx, ry, cx, cy, 86.3, 1.6);
    epingle(c, rx, ry, "RDC", 83.52, { gauche: true, fond: "rgba(11,11,11,.7)" });
    epingle(c, cx, cy, "CHINE", 87.68, { fond: "rgba(11,11,11,.7)" });
    pill(c, 120, 820, "BRUT", 84.78, { size: 40, bg: "#9A9A9A", fg: "#0B0B0B" });
    pill(c, 300, 820, "→ RAFFINÉ", 88.32, { size: 40 });
    pill(c, 590, 820, "→ BATTERIES", 89.42, { size: 40, bg: "#FF5A00", fg: "#fff" });
    txt(c, 120, 170, [[40, "LE@83.42 COBALT@83.52 CONGOLAIS@83.74 PART@84.06 À@85.54 PEINE@85.62 TRANSFORMÉ@85.74 VERS@86.24 L'ÉTRANGER.@86.36", "m"]], { w: 1700 });
  });
  // S16 · « Le Congo extrait. D'autres transforment. Et ce sont eux qui gagnent le plus. »
  SC(90.2, 95.6, true, c => {
    const col = (x, haut, bas, t0, t1, cls) => {
      txt(c, x, 200, [[44, haut, "m"], [84, bas]], { align: "center", w: 900 });
    };
    col(480, "LE@90.32 CONGO@90.48", "EXTRAIT.@90.66");
    col(1440, "D'AUTRES@91.24", "*TRANSFORMENT.@91.7");
    bloc(c, 958, 200, `<div style="width:4px;height:640px;background:rgba(255,255,255,.25)"></div>`);
    const pile = (x, n, t0) => { for (let i = 0; i < n; i++) { const p = bloc(c, x, 780 - i * 46, I.piece(110)); anim(c, p, t0 + i * 0.08, { mode: "up", d: 0.3 }); } son(t0, "caisse"); };
    pile(445, 2, 92.0);
    pile(1365, 7, 93.7);
    txt(c, 1420, 470, [[50, "ILS@93.44 GAGNENT@93.82 LE@93.98 *PLUS.@94.06"]], { align: "center", w: 820 });
  });

  // ================================================================== SEQ-04 — le piège du sous-produit
  // S17 · « Revenons au cuivre. Quand le prix du cuivre est bon, les mines tournent à plein… même si personne n'en demande autant. »
  SC(95.6, 104.5, false, c => {
    pill(c, 140, 170, "03 · LE PIÈGE", 95.76, { size: 30, bg: "#0B0B0B", fg: "#FFD23F" });
    txt(c, 140, 250, [[100, "REVENONS@95.76 AU@96.12 *CUIVRE.@96.24"]], { w: 1600 });
    const jauge = bloc(c, 160, 470, `<div class="carte" style="width:440px;padding:26px;border-radius:20px"><div class="m" style="font-size:24px;color:#555">PRIX DU CUIVRE</div><div style="height:30px;background:#eee;border-radius:15px;margin-top:20px;overflow:hidden"><div class="jg" style="height:100%;width:0;background:${GR}"></div></div><div class="t" style="font-size:52px;margin-top:16px;color:#FF8A00">BON ↑</div></div>`);
    anim(c, jauge, 97.24, { mode: "up" });
    const jg = jauge.querySelector(".jg");
    reg(c, t => jg.style.width = (85 * oC(P(t, 97.5, 0.8))).toFixed(1) + "%");
    const us = bloc(c, 720, 420, I.usine(380));
    trace(c, us, 98.6, 0.8);
    anim(c, us, 98.6, { mode: "fade", d: 0.3 });
    pill(c, 760, 730, "MINES À PLEIN", 99.0, { size: 36 });
    // tapis : cuivre (orange) et cobalt (bleu) qui sortent
    const grains = [];
    for (let i = 0; i < 26; i++) grains.push(bloc(c, 0, 0, `<div style="width:${i % 3 === 2 ? 30 : 44}px;height:${i % 3 === 2 ? 30 : 44}px;border-radius:10px;background:${i % 3 === 2 ? "#2F6FB3" : "#C76B2B"}"></div>`));
    reg(c, t => grains.forEach((g, i) => {
      const t0 = 100.4 + i * 0.13, k = (t - t0) / 1.4;
      g.style.opacity = k > 0 && k < 1.6 ? 1 : 0;
      g.style.transform = `translate(${(1100 + Math.min(k, 1) * 560).toFixed(1)}px,${(800 - 34 * Math.floor(i / 6)).toFixed(1)}px)`;
    }));
    son(100.44, "whoosh");
    txt(c, 1100, 440, [[44, "DU@100.72 CUIVRE…@100.84"], [44, "DONC@101.64 DU@101.92 *COBALT.@102.06"]], { w: 700 });
    txt(c, 1100, 900, [[34, "MÊME@102.68 SI@103.0 PERSONNE@103.2 N'EN@103.52 DEMANDE@103.68 AUTANT.@103.88", "m"]], { w: 720 });
  });
  // S18 · « Le marché se remplit. Les entrepôts se remplissent. Et quand il y a trop d'une marchandise, que se passe-t-il ? »
  SC(104.5, 111.2, false, c => {
    txt(c, 140, 170, [[50, "RÉSULTAT :@104.62", "m"], [90, "LE@105.4 MARCHÉ@105.46 SE@105.7 *REMPLIT.@105.92"]], { w: 900 });
    const ent = bloc(c, 1060, 220, I.entrepot(700), "color:#0B0B0B");
    trace(c, ent, 106.6, 0.7);
    anim(c, ent, 106.6, { mode: "fade", d: 0.2 });
    for (let i = 0; i < 15; i++) {
      const x = 1120 + (i % 5) * 116, y = 640 - Math.floor(i / 5) * 110, t0 = 106.9 + i * 0.12;
      const b = bloc(c, x, y, I.caisse(104, i % 3 === 1 ? "#2F6FB3" : "#C76B2B"));
      anim(c, b, t0, { mode: "up", d: 0.3 });
      if (i % 3 === 0) son(t0, "pop");
    }
    txt(c, 140, 450, [[54, "LES@106.78 ENTREPÔTS@106.9 SE@107.32 REMPLISSENT.@107.52"]], { w: 860 });
    txt(c, 140, 650, [[44, "ET@108.52 QUAND@108.7 IL@108.86 Y@109.02 A", "m"], [120, "*TROP@109.14 ?@110.6"]], { w: 860 });
  });
  // S19 · « Son prix baisse. C'est exactement ce qui est arrivé. »
  SC(111.2, 114.4, true, c => {
    txt(c, 140, 200, [[130, "SON@111.26 PRIX@111.36 *BAISSE.@111.5"]], { w: 1700 });
    const g = bloc(c, 140, 470, `<svg width="1640" height="420" viewBox="0 0 1640 420"><path d="M0 410 H1640" stroke="rgba(255,255,255,.3)" stroke-width="3"/><path class="tr" pathLength="1" d="M0 60 C200 40 360 90 520 120 S840 160 980 250 S1360 330 1640 380" stroke="#FF5A00" stroke-width="12"/></svg>`);
    trace(c, g, 111.4, 1.6);
    son(111.4, "bloop_bas");
    pill(c, 1380, 900, "COURBE ILLUSTRATIVE", 112.0, { size: 22, bg: "rgba(255,255,255,.12)", fg: "#BDBDBD", sfx: "texte" });
    txt(c, 140, 900, [[40, "C'EST@112.34 EXACTEMENT@112.68 CE@113.28 QUI@113.52 EST@113.58 ARRIVÉ.@113.64", "m"]], { w: 1200 });
  });
  // S20 · « Des fabricants de batteries cherchent à utiliser moins de cobalt. Et l'Indonésie monte en puissance comme nouveau producteur. »
  SC(114.4, 121.4, true, c => {
    txt(c, 120, 170, [[40, "À@114.58 CELA@114.94 S'AJOUTENT…", "m"]], { w: 900 });
    const bat = bloc(c, 140, 300, `<div style="color:#fff">${I.batterie(460, 4)}</div>`);
    anim(c, bat, 115.66, { mode: "up" });
    const moins = bloc(c, 470, 300, `<div class="t" style="font-size:80px;background:#2F6FB3;color:#fff;border-radius:50%;width:170px;height:170px;display:flex;align-items:center;justify-content:center">−Co</div>`);
    anim(c, moins, 117.14, { mode: "pop" });
    son(117.14, "pop");
    txt(c, 140, 560, [[44, "DES@115.48 FABRICANTS@115.66 DE@116.0 BATTERIES", "m"], [70, "*MOINS@117.14 DE@117.54 COBALT@117.68"]], { w: 800 });
    const s = 0.58, X = 820, Y = 230, M = K.monde;
    const cm = bloc(c, X, Y, `<svg width="${M.w * s}" height="${M.h * s}" viewBox="0 0 ${M.w} ${M.h}"><path d="${M.fond}" fill="rgba(255,255,255,.09)" stroke="rgba(255,255,255,.2)" stroke-width="1.5"/><path d="${M.rdc}" fill="#FF8A00"/><path class="indo" d="${M.indonesie}" fill="rgba(255,255,255,.09)"/></svg>`);
    anim(c, cm, 118.3, { mode: "fade", d: 0.5 });
    const ind = cm.querySelector(".indo");
    reg(c, t => ind.setAttribute("fill", P(t, 118.72, 0.3) > 0.5 ? "#4FB3FF" : "rgba(255,255,255,.09)"));
    epingle(c, X + M.points.indonesie[0] * s, Y + M.points.indonesie[1] * s, "INDONÉSIE", 118.72, { gauche: true, fond: "rgba(11,11,11,.7)" });
    pill(c, 1100, 830, "NOUVEAU PRODUCTEUR", 120.16, { size: 40, bg: "#4FB3FF", fg: "#0B0B0B" });
  });
  // S21 · boulangerie 2 : « obligée de cuire du pain chaque fois qu'elle cuit des gâteaux… le pain s'entasse… le brader »
  SC(121.4, 133.6, false, c => {
    txt(c, 120, 160, [[44, "REPRENONS@121.58 NOTRE", "m"], [96, "*BOULANGERIE.@122.08"]], { w: 1100, out: 126.2 });
    txt(c, 120, 160, [[44, "PLUS@126.42 ELLE@126.64 VEND@126.82 DE", "m"], [96, "*GÂTEAUX…@126.96"]], { w: 1100, out: 129.0 });
    txt(c, 120, 160, [[44, "LE@129.18 PAIN", "m"], [96, "*S'ENTASSE.@129.58"]], { w: 1100 });
    // gâteaux (gauche) / pains (droite), qui apparaissent par paires
    for (let i = 0; i < 6; i++) {
      const t0 = [124.06, 125.26, 126.82, 127.2, 127.68, 128.0][i];
      const g = bloc(c, 140 + (i % 3) * 170, 640 - Math.floor(i / 3) * 170, I.gateau(150));
      anim(c, g, t0, { mode: "pop", d: 0.35 });
      son(t0, "pop");
    }
    for (let i = 0; i < 20; i++) {
      const t0 = i < 6 ? [124.36, 125.5, 127.0, 127.4, 127.9, 128.2][i] : 129.4 + (i - 6) * 0.1;
      const p = bloc(c, 900 + (i % 4) * 230, 760 - Math.floor(i / 4) * 105, I.pain(210));
      anim(c, p, t0, { mode: "up", d: 0.3 });
    }
    bloc(c, 660, 470, `<div class="t" style="font-size:120px;color:#FF8A00">+</div>`);
    son(129.58, "whoosh");
    pill(c, 1360, 170, "BRADÉ", 131.02, { size: 70, bg: "#FF5A00", fg: "#fff", mode: "stamp", sfx: "boom" });
    pill(c, 120, 900, "= LE COBALT CONGOLAIS", 132.56, { size: 44, bg: "#0B0B0B", fg: "#FFD23F" });
  });
  // S22 · « Le Congo s'est retrouvé dans une situation étrange. Le plus gros vendeur du marché, mais incapable d'empêcher son prix de chuter. »
  SC(133.6, 140.3, true, c => {
    photo(c, "photo_3_minerai_tas.jpg", 1060, 200, 720, 520, 133.8, { rot: 2, legende: "MINERAI DE CUIVRE ET DE COBALT" });
    txt(c, 120, 200, [[44, "UNE@134.7 SITUATION@134.84", "m"], [110, "*ÉTRANGE.@135.16"]], { w: 900 });
    pill(c, 130, 470, "LE PLUS GROS VENDEUR", 136.44, { size: 44 });
    const fl = bloc(c, 140, 600, I.fleche(220, true));
    anim(c, fl, 138.14, { mode: "pop" });
    son(138.14, "bloop_bas");
    txt(c, 400, 640, [[44, "MAIS@138.04 INCAPABLE@138.14", "m"], [56, "D'EMPÊCHER@139.02 SON@139.24 PRIX@139.38 DE@139.52 CHUTER.@139.62"]], { w: 650 });
  });

  // ================================================================== SEQ-05 — février 2025 : le premier coup
  // S23 · frise : 22 février 2025, suspension 4 mois, prolongée jusqu'à la mi-octobre
  SC(140.3, 154.3, false, c => {
    pill(c, 140, 170, "04 · LE PREMIER COUP", 140.4, { size: 30, bg: "#0B0B0B", fg: "#FFD23F" });
    txt(c, 140, 250, [[100, "*FÉVRIER_2025@140.54"]], { w: 1200 });
    txt(c, 1000, 280, [[44, "KINSHASA@141.66 TENTE@141.98 UN@142.22 PREMIER@142.38 COUP.@142.68", "m"]], { w: 800 });
    const ligne = bloc(c, 160, 560, `<div style="width:1600px;height:10px;background:#DADAD4;border-radius:5px"><div class="rp" style="height:100%;width:0;background:${GR};border-radius:5px"></div></div>`);
    anim(c, ligne, 143.3, { mode: "fade", d: 0.3 });
    const rp = ligne.querySelector(".rp");
    reg(c, t => rp.style.width = (lerp(0, 50, oC(P(t, 146.3, 0.8))) + lerp(0, 50, oC(P(t, 151.58, 1.6)))).toFixed(1) + "%");
    const jalon = (x, date, quoi, t0, coul, dr = false) => {
      const pos = dr ? "right:-20px;text-align:right" : "left:-60px";
      const e = bloc(c, x - 20, 545, `<div style="width:40px;height:40px;border-radius:50%;background:${coul};border:7px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.2)"></div><div class="t" style="position:absolute;${pos};top:60px;font-size:44px;white-space:nowrap">${date}</div><div class="m" style="position:absolute;${pos};top:118px;font-size:26px;color:#555;white-space:nowrap">${quoi}</div>`);
      son(t0, "pop");
      return anim(c, e, t0, { mode: "pop" });
    };
    jalon(180, "22 FÉV. 2025", "SUSPENSION · 4 MOIS", 143.66, "#FF5A00");
    jalon(980, "+ 4 MOIS", "PROLONGÉE…", 151.8, "#FFD23F");
    jalon(1760, "MI-OCTOBRE", "FIN DE LA SUSPENSION", 153.36, "#0B0B0B", true);
    const msg = bloc(c, 560, 760, `<div class="carte" style="padding:24px 34px;border-radius:20px;display:flex;align-items:center;gap:24px"><div style="color:#0B0B0B">${I.bulle(80)}</div><div class="t" style="font-size:40px">TROP DE COBALT ? <span class="g">ON ARRÊTE D'EN ENVOYER.</span></div></div>`);
    anim(c, msg, 148.5, { mode: "up", out: 151.2 });
    son(148.5, "notif");
  });
  // S24 · 16 octobre 2025 : les quotas, 18 125 t puis 96 600 t par an
  SC(154.3, 169.9, false, c => {
    txt(c, 140, 170, [[44, "PUIS,@154.44 LE@154.56 16@154.8 OCTOBRE@155.0 2025,@155.28", "m"], [110, "LES@157.72 *QUOTAS.@158.08"]], { w: 1200 });
    son(158.08, "boom");
    // entreprises et leurs plafonds
    for (let i = 0; i < 4; i++) {
      const e = bloc(c, 140, 470 + i * 120, `<div style="display:flex;align-items:center;gap:20px"><div class="m" style="width:240px;font-size:24px">ENTREPRISE ${String.fromCharCode(65 + i)}</div><div style="width:500px;height:40px;background:#E6E6E0;border-radius:10px;position:relative;overflow:hidden"><div class="q" style="height:100%;width:0;background:${GR}"></div><div style="position:absolute;top:-6px;bottom:-6px;left:${[70, 55, 80, 45][i]}%;width:6px;background:#0B0B0B"></div></div></div>`);
      anim(c, e, 159.0 + i * 0.25, { mode: "left", d: 0.4 });
      const q = e.querySelector(".q");
      reg(c, t => q.style.width = ([70, 55, 80, 45][i] * oC(P(t, 159.8 + i * 0.25, 1.2))).toFixed(1) + "%");
    }
    pill(c, 140, 960, "PLAFOND ATTRIBUÉ PAR ENTREPRISE", 161.46, { size: 26, bg: "#0B0B0B", fg: "#fff" });
    const k1 = bloc(c, 1040, 420, `<div class="m" style="font-size:28px;color:#555">FIN 2025</div>`);
    anim(c, k1, 163.0, { mode: "up" });
    compteur(c, 1030, 455, 18125, 163.2, 1.0, { size: 130, suffixe: " t" });
    const k2 = bloc(c, 1040, 680, `<div class="m" style="font-size:28px;color:#555">PAR AN · 2026 ET 2027</div>`);
    anim(c, k2, 165.76, { mode: "up" });
    compteur(c, 1030, 715, 96600, 165.98, 1.2, { size: 130, suffixe: " t / an" });
  });
  // S25 · ARECOMS, l'Autorité de régulation… le gardien du robinet
  SC(169.9, 179.4, true, c => {
    txt(c, 960, 170, [[44, "L'ORGANISME@170.3 QUI@170.64 PILOTE@170.78 TOUT@171.0 CELA :@171.16", "m"]], { align: "center", w: 1800 });
    const ac = bloc(c, 0, 280, `<div class="t" style="width:${W}px;text-align:center;font-size:200px">${[..."ARECOMS"].map((l, i) => `<span class="w g" data-i="${i}">${l}</span>`).join("")}</div>`);
    const ls = ac.querySelectorAll("span");
    reg(c, t => ls.forEach((s, i) => { const k = P(t, 171.6 + i * 0.06, 0.35); s.style.opacity = k; s.style.transform = `translateY(${((1 - oB(k)) * 80).toFixed(1)}px)`; }));
    son(171.6, "scintille");
    txt(c, 960, 560, [[38, "AUTORITÉ@172.82 DE@173.12 RÉGULATION@173.26 ET@173.66 DE@173.9 CONTRÔLE@174.02 DES@174.32 MARCHÉS@174.5", "m"], [38, "DES@174.76 SUBSTANCES@174.98 MINÉRALES@175.2 STRATÉGIQUES@175.74", "m"]], { align: "center", w: 1800 });
    const rob = bloc(c, 600, 700, `<div style="color:#fff">${I.robinet(220, 0)}</div>`);
    anim(c, rob, 177.78, { mode: "up" });
    txt(c, 860, 760, [[70, "LE@177.86 *GARDIEN@178.0 DU@178.34 ROBINET.@178.46"]], { w: 1000 });
  });

  // ================================================================== SEQ-06 — novembre 2026 : le robinet fermé
  // S26 · « Un an plus tard, le problème revient. Selon le régulateur : consommation ralentit, stocks augmentent, prix en baisse. »
  SC(179.4, 187.4, true, c => {
    pill(c, 140, 170, "05 · LE ROBINET FERMÉ", 179.52, { size: 30, bg: "#FFD23F" });
    txt(c, 140, 250, [[90, "UN_AN@179.74 PLUS_TARD,@180.08"], [60, "LE@180.72 PROBLÈME@180.82 *REVIENT.@181.06"]], { w: 1600 });
    pill(c, 140, 470, "SELON LE RÉGULATEUR", 181.82, { size: 28, bg: "rgba(255,255,255,.12)", fg: "#fff", sfx: "texte" });
    const ind = (x, nom, bas, t0) => {
      const e = bloc(c, x, 570, `<div class="vitre" style="width:500px;height:300px;padding:30px;display:flex;flex-direction:column;justify-content:space-between"><div class="m" style="font-size:28px;color:#BDBDBD">${nom}</div><div style="display:flex;align-items:center;gap:20px">${I.fleche(110, bas, bas ? "#FF5A00" : "#FFD23F")}<div class="t" style="font-size:52px;color:#fff">${bas ? "EN BAISSE" : "EN HAUSSE"}</div></div></div>`);
      son(t0, "pop");
      return anim(c, e, t0, { mode: "up", float: 5 });
    };
    ind(140, "CONSOMMATION MONDIALE", true, 182.88);
    ind(710, "STOCKS", false, 184.64);
    ind(1280, "PRIX", true, 185.68);
  });
  // S27 · « Le 23 novembre 2026… à partir du 30 novembre, toutes les exportations sont suspendues. Toutes. Même celles déjà autorisées. »
  SC(187.4, 197.3, true, c => {
    const d1 = bloc(c, 140, 200, `<div class="t" style="font-size:44px;color:#BDBDBD">ANNONCE</div><div class="t" style="font-size:110px">23 NOV. 2026</div>`);
    anim(c, d1, 188.08, { mode: "left" });
    son(188.08, "pop");
    txt(c, 140, 420, [[44, "L'ARECOMS@189.58 FRAPPE@190.02 PLUS@190.22 FORT.@190.44", "m"]], { w: 1000, out: 193.4 });
    const d2 = bloc(c, 1100, 200, `<div class="t" style="font-size:44px;color:#FFD23F">EN VIGUEUR</div><div class="t" style="font-size:110px" ><span class="g">30 NOV.</span></div>`);
    anim(c, d2, 191.74, { mode: "right" });
    son(191.74, "pop");
    txt(c, 960, 500, [[60, "TOUTES@192.54 LES@192.64 EXPORTATIONS@192.8 DE@193.24 COBALT@193.36 SONT"]], { align: "center", w: 1800 });
    pill(c, 620, 610, "SUSPENDUES", 193.8, { size: 120, bg: "#FF5A00", fg: "#fff", mode: "stamp", sfx: "boom" });
    txt(c, 960, 820, [[90, "*TOUTES.@194.74"]], { align: "center", w: 1800 });
    son(194.74, "glitch");
    // autorisations déjà délivrées : tamponnées
    for (let i = 0; i < 3; i++) {
      const e = bloc(c, 150 + i * 70, 760 + i * 12, `<div class="carte" style="width:250px;height:170px;padding:16px;border-radius:12px"><div class="m" style="font-size:18px;color:#555">AUTORISATION</div><div style="height:8px;background:#eee;margin:12px 0;border-radius:4px"></div><div style="height:8px;width:70%;background:#eee;border-radius:4px"></div><div class="t" style="font-size:34px;color:#2E9E5B;margin-top:16px">✓ OK</div></div>`);
      anim(c, e, 195.6 + i * 0.12, { mode: "up", base: `rotate(${-6 + i * 5}deg)` });
    }
    pill(c, 230, 930, "MÊME DÉJÀ AUTORISÉES", 196.5, { size: 34, bg: "#0B0B0B", fg: "#FF8A00", style: "border:4px solid #FF8A00", mode: "stamp" });
  });
  // S28 · « Pas de date de fin… jusqu'à nouvel ordre. Le point au bout de quatre mois, fin mars 2027. Faire le point ne veut pas dire rouvrir. »
  SC(197.3, 210.2, false, c => {
    const fiche = bloc(c, 140, 170, `<div class="carte" style="width:760px;padding:30px 36px;border-radius:20px"><div class="m" style="font-size:24px;color:#555">SUSPENSION DES EXPORTATIONS</div><div style="display:flex;justify-content:space-between;margin-top:22px;font-family:AB;font-size:42px"><span>DÉBUT</span><span style="color:#FF5A00">30 NOV. 2026</span></div><div style="height:2px;background:#eee;margin:16px 0"></div><div style="display:flex;justify-content:space-between;font-family:AB;font-size:42px"><span>FIN</span><span class="fin" style="color:#9A9A9A">—</span></div></div>`);
    anim(c, fiche, 197.4, { mode: "up" });
    const fin = fiche.querySelector(".fin");
    reg(c, t => { fin.textContent = t > 201.24 ? "NOUVEL ORDRE" : "—"; fin.style.color = t > 201.24 ? "#FF5A00" : "#9A9A9A"; });
    son(198.82, "glitch");
    son(201.24, "pop");
    txt(c, 1000, 200, [[44, "PAS@198.42 DE@198.68 DATE@198.82 DE@198.96 FIN.@199.12", "m"], [70, "JUSQU'À@200.72 *NOUVEL_ORDRE.@201.24"]], { w: 820 });
    const ligne = bloc(c, 200, 640, `<div style="width:1520px;height:10px;background:#DADAD4;border-radius:5px"><div class="rp" style="height:100%;width:0;background:${GR};border-radius:5px"></div></div>`);
    anim(c, ligne, 202.64, { mode: "fade", d: 0.3 });
    const rp = ligne.querySelector(".rp");
    reg(c, t => rp.style.width = (100 * oC(P(t, 204.3, 1.6))).toFixed(1) + "%");
    const jal = (x, h, b, t0, dr = false) => { const pos = dr ? "right:-20px;text-align:right" : "left:-80px"; const e = bloc(c, x - 20, 625, `<div style="width:40px;height:40px;border-radius:50%;background:#FF5A00;border:7px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.2)"></div><div class="t" style="position:absolute;${pos};top:60px;font-size:40px;white-space:nowrap">${h}</div><div class="m" style="position:absolute;${pos};top:110px;font-size:24px;color:#555;white-space:nowrap">${b}</div>`); son(t0, "pop"); return anim(c, e, t0, { mode: "pop" }); };
    jal(220, "30 NOV. 2026", "SUSPENSION", 202.8);
    jal(1710, "FIN MARS 2027", "LE RÉGULATEUR FAIT LE POINT", 206.1, true);
    pill(c, 830, 570, "4 MOIS", 204.44, { size: 34, bg: "#0B0B0B", fg: "#FFD23F" });
    const eq = bloc(c, 0, 860, `<div class="t" style="width:${W}px;text-align:center;font-size:64px">FAIRE LE POINT <span class="g">≠</span> ROUVRIR</div>`);
    anim(c, eq, 207.42, { mode: "up" });
    son(209.14, "boom");
  });
  // S29 · « Les quotas attribués mais pas encore utilisés ne seront pas reportés… ce qui n'est pas sorti avant le 30 novembre reste au pays. »
  SC(210.2, 222.0, true, c => {
    txt(c, 140, 170, [[44, "AUTRE@210.36 DÉTAIL@210.72 QUI", "m"], [90, "*PIQUE.@211.14"]], { w: 900 });
    const q = bloc(c, 140, 420, `<div class="carte" style="width:640px;padding:28px 34px;border-radius:20px"><div class="m" style="font-size:24px;color:#555">QUOTA ATTRIBUÉ</div><div style="height:40px;background:#eee;border-radius:10px;margin:18px 0;overflow:hidden;display:flex"><div style="width:45%;background:#9A9A9A"></div><div class="nu" style="width:55%;background:${GR}"></div></div><div style="display:flex;justify-content:space-between" class="m"><span style="font-size:22px;color:#555">UTILISÉ</span><span style="font-size:22px;color:#FF5A00">PAS ENCORE UTILISÉ</span></div></div>`);
    anim(c, q, 211.9, { mode: "up" });
    const nu = q.querySelector(".nu");
    reg(c, t => nu.style.opacity = (1 - 0.8 * P(t, 215.08, 0.6)).toFixed(2));
    pill(c, 260, 700, "PAS REPORTÉ AUTOMATIQUEMENT", 215.08, { size: 40, bg: "#FF5A00", fg: "#fff", mode: "stamp", sfx: "boom" });
    carteRDC(c, 1060, 120, 0.82, 217.3);
    const cad = bloc(c, 1390, 400, `<div style="color:#fff">${I.cadenas(150)}</div>`);
    anim(c, cad, 220.66, { mode: "pop" });
    son(220.66, "clic");
    txt(c, 140, 820, [[40, "CE@218.84 QUI@218.94 N'EST@219.04 PAS@219.16 SORTI@219.3 AVANT@219.56 LE@219.68 30@219.78 NOVEMBRE…@219.88", "m"], [80, "*RESTE_AU_PAYS.@220.66"]], { w: 1400 });
  });

  // ================================================================== SEQ-07 — qui gagne, qui perd ?
  // S30 · « Qui y gagne ? Qui y perd ? Pour l'État congolais… moins de cobalt, un prix qui remonte, plus de revenus par tonne vendue. »
  SC(222.0, 234.2, false, c => {
    pill(c, 140, 170, "06 · GAGNANTS ET PERDANTS", 222.08, { size: 30, bg: "#0B0B0B", fg: "#FFD23F" });
    txt(c, 140, 250, [[100, "QUI@222.08 Y@222.26 *GAGNE@222.44 ?"]], { w: 900, out: 224.0 });
    txt(c, 1000, 250, [[100, "QUI@223.14 Y@223.24 ~PERD@223.42 ?"]], { w: 900, out: 224.0 });
    const bal = bloc(c, 760, 560, I.balance(400));
    anim(c, bal, 222.2, { mode: "up", out: 224.0 });
    const fl = bal.querySelector(".fleau");
    reg(c, t => fl.style.transform = `rotate(${(12 * Math.sin(t * 2.4)).toFixed(1)}deg)`);
    txt(c, 140, 250, [[44, "POUR@224.16", "m"], [100, "*L'ÉTAT_CONGOLAIS@224.5"]], { w: 1600 });
    const eq = bloc(c, 140, 520, `<div style="display:flex;align-items:center;gap:40px"><div class="vitre" style="background:#fff;border:3px solid #0B0B0B;padding:24px 34px"><div class="t" style="font-size:46px">MOINS DE COBALT</div></div><div class="t" style="font-size:70px;color:#FF8A00">→</div><div style="display:flex;align-items:center;gap:16px;background:#0B0B0B;color:#fff;padding:20px 34px;border-radius:26px">${I.fleche(70, false, "#FFD23F")}<div class="t" style="font-size:46px;color:#fff">PRIX QUI REMONTE</div></div></div>`);
    anim(c, eq, 226.54, { mode: "up" });
    son(228.42, "scintille");
    const rev = bloc(c, 140, 740, `<div style="display:flex;align-items:center;gap:26px">${I.piece(110)}<div class="t" style="font-size:56px">+ DE REVENUS <span class="g">PAR TONNE VENDUE</span></div></div>`);
    anim(c, rev, 230.7, { mode: "up" });
    son(230.7, "caisse");
    pill(c, 150, 900, "… QUAND LA VENTE REPRENDRA", 232.52, { size: 34 });
  });
  // S31 · « Selon la presse spécialisée chinoise, les prix ont grimpé dès l'annonce. »
  SC(234.2, 238.7, true, c => {
    pill(c, 140, 200, "SELON LA PRESSE SPÉCIALISÉE CHINOISE", 234.88, { size: 32, bg: "rgba(255,255,255,.12)", fg: "#fff", sfx: "texte" });
    const g = bloc(c, 140, 330, `<svg width="1640" height="460" viewBox="0 0 1640 460"><path d="M0 450 H1640" stroke="rgba(255,255,255,.3)" stroke-width="3"/><path d="M900 0 V450" stroke="#FFD23F" stroke-width="3" stroke-dasharray="12 10"/><path class="tr" pathLength="1" d="M0 380 C220 390 520 400 900 400 C1000 400 1060 200 1180 150 S1500 90 1640 70" stroke="#FFD23F" stroke-width="12"/></svg>`);
    trace(c, g, 235.4, 2.0);
    pill(c, 960, 800, "ANNONCE", 236.4, { size: 28, bg: "#FFD23F" });
    txt(c, 140, 880, [[64, "LES@236.46 PRIX@236.54 ONT@236.72 *GRIMPÉ@236.9 DÈS@237.24 L'ANNONCE.@237.68"]], { w: 1700 });
    son(236.9, ["riser", 0.6]);
    pill(c, 1460, 950, "COURBE ILLUSTRATIVE", 236.0, { size: 22, bg: "rgba(255,255,255,.12)", fg: "#BDBDBD", sfx: "texte" });
  });
  // S32 · « Pour les acheteurs, c'est l'inverse. Puiser dans leurs stocks ou chercher ailleurs… une partie vient déjà d'Indonésie. »
  SC(238.7, 247.3, false, c => {
    txt(c, 140, 170, [[44, "POUR@238.78 LES", "m"], [100, "*ACHETEURS,@239.06"], [56, "C'EST@239.44 L'INVERSE.@239.48"]], { w: 1200 });
    const st = bloc(c, 140, 560, `<div class="carte" style="width:520px;padding:26px 30px;border-radius:20px"><div class="m" style="font-size:24px;color:#555">STOCK DE COBALT</div><div style="height:46px;background:#eee;border-radius:12px;margin-top:18px;overflow:hidden"><div class="sk" style="height:100%;width:90%;background:#2F6FB3"></div></div></div>`);
    anim(c, st, 241.0, { mode: "up" });
    const sk = st.querySelector(".sk");
    reg(c, t => sk.style.width = (90 - 70 * oC(P(t, 241.54, 1.2))).toFixed(1) + "%");
    son(241.54, "bloop_bas");
    pill(c, 140, 760, "PUISER DANS LES STOCKS", 241.54, { size: 36 });
    pill(c, 140, 850, "CHERCHER AILLEURS", 242.78, { size: 36, bg: "#0B0B0B", fg: "#FFD23F" });
    const s = 0.55, X = 800, Y = 480, M = K.monde;
    const cm = bloc(c, X, Y, `<svg width="${M.w * s}" height="${M.h * s}" viewBox="0 0 ${M.w} ${M.h}"><path d="${M.fond}" fill="#E4E4DE" stroke="#fff" stroke-width="1.5"/><path d="${M.rdc}" fill="#FF8A00"/><path class="indo" d="${M.indonesie}" fill="#E4E4DE"/></svg>`);
    anim(c, cm, 243.0, { mode: "fade", d: 0.5 });
    const ind = cm.querySelector(".indo");
    reg(c, t => ind.setAttribute("fill", P(t, 246.14, 0.3) > 0.5 ? "#2F6FB3" : "#E4E4DE"));
    epingle(c, X + M.points.indonesie[0] * s, Y + M.points.indonesie[1] * s, "INDONÉSIE", 246.14, { gauche: true, fond: "rgba(255,255,255,.85)" });
    txt(c, 820, 400, [[36, "CERTAINS@244.2 GROUPES@244.56 : UNE@245.06 PARTIE@245.1 VIENT@245.8 DÉJÀ@245.96 D'INDONÉSIE.@246.14", "m"]], { w: 1000 });
  });
  // S33 · « Et les mines ? Elles continuent de produire du cuivre, donc du cobalt. Mais ce cobalt doit attendre, stocké, sans être payé. »
  SC(247.3, 254.9, true, c => {
    photo(c, "photo_3_minerai_tas.jpg", 960, 170, 840, 450, 247.4, { rot: 2, legende: "MINERAI STOCKÉ" });
    txt(c, 140, 200, [[44, "ET@247.4 LES", "m"], [120, "*MINES@247.66 ?"]], { w: 760 });
    txt(c, 140, 450, [[40, "ELLES@248.42 CONTINUENT@248.62 DE@248.9 PRODUIRE@249.02", "m"], [40, "DU@249.2 CUIVRE,@249.32 DONC@249.9 DU@250.0 COBALT.@250.16", "m"]], { w: 760 });
    const hor = bloc(c, 140, 700, `<div style="display:flex;align-items:center;gap:30px;color:#fff">${I.horloge(150)}<div><div class="t" style="font-size:60px">LE COBALT <span class="g">ATTEND</span></div><div class="m" style="font-size:32px;color:#BDBDBD;margin-top:10px">STOCKÉ · SANS ÊTRE PAYÉ</div></div></div>`);
    anim(c, hor, 251.6, { mode: "up" });
    const aig = hor.querySelector(".aig");
    reg(c, t => aig.style.transform = `rotate(${((t - 251.6) * 140).toFixed(1)}deg)`);
    son(251.74, "texte");
    son(254.0, "bloop_bas");
  });
  // S34 · « Les creuseurs artisanaux, les petits négociants… les premiers à sentir le coup, pas de réserves pour attendre. »
  SC(254.9, 265.4, true, c => {
    txt(c, 140, 170, [[44, "IL@255.0 Y@255.32 A@255.4 AUSSI@255.4 CEUX@255.6 QU'ON@255.76 OUBLIE@255.88 SOUVENT.@256.08", "m"]], { w: 1700 });
    photo(c, "photo_1_minerai_main.jpg", 1000, 250, 800, 533, 255.3, { rot: 2, legende: "MINERAI À LA MAIN" });
    photo(c, "photo_2_mains_creuseur.jpg", 1150, 640, 560, 314, 257.9, { rot: -4 });
    txt(c, 140, 290, [[80, "LES@256.28 *CREUSEURS@256.84"], [80, "ARTISANAUX@257.28"]], { w: 850 });
    pill(c, 140, 520, "+ LES PETITS NÉGOCIANTS", 258.22, { size: 40 });
    txt(c, 140, 680, [[44, "LES@261.9 PREMIERS@262.02 À@262.34 SENTIR@262.54 LE@262.72 COUP,@262.92", "m"], [50, "PAS@263.72 DE@263.84 *RÉSERVES@263.94 POUR@264.24 ATTENDRE.@264.4"]], { w: 850 });
  });
  // S35 · « Le pari a un coût. Et il a un risque : … les fabricants accéléreront le passage à des batteries sans cobalt. »
  SC(265.4, 273.1, false, c => {
    txt(c, 140, 170, [[100, "LE@265.5 PARI@265.64 A@265.88 UN@265.98 *COÛT.@266.1"]], { w: 1700 });
    txt(c, 140, 300, [[100, "ET@266.78 UN@267.04 ~RISQUE.@267.16"]], { w: 1700 });
    son(267.16, "glitch");
    const bat = bloc(c, 1060, 540, `<div style="position:relative">${I.batterie(560, 4)}<div class="t" style="position:absolute;left:150px;top:50px;width:200px;height:200px;border-radius:50%;border:16px solid #FF5A00;display:flex;align-items:center;justify-content:center;font-size:70px;color:#0B0B0B;background:rgba(255,255,255,.85)">Co<div style="position:absolute;width:230px;height:16px;background:#FF5A00;transform:rotate(-45deg)"></div></div></div>`);
    anim(c, bat, 271.74, { mode: "pop" });
    son(271.84, "boom");
    txt(c, 140, 560, [[40, "SI@267.94 LA@268.0 PÉNURIE@268.12 DURE@268.46 TROP@268.62 LONGTEMPS…", "m"], [56, "LES@269.6 FABRICANTS@269.68 *ACCÉLÉRERONT@270.04"], [56, "LES@271.1 BATTERIES@271.84 SANS@272.04 COBALT.@272.24"]], { w: 900 });
  });

  // ================================================================== SEQ-08 — produire ne suffit pas
  // S36 · « Prenons du recul. Que nous apprend cette histoire ? Que produire beaucoup ne suffit pas. »
  SC(273.1, 278.7, true, c => {
    pill(c, 140, 170, "07 · LA LEÇON", 273.22, { size: 30, bg: "#FFD23F" });
    txt(c, 960, 280, [[44, "PRENONS@273.22 DU@273.62 RECUL.@273.74", "m"], [44, "QUE@274.66 NOUS@274.74 APPREND@274.84 CETTE@275.06 HISTOIRE@275.2 ?", "m"]], { align: "center", w: 1800 });
    txt(c, 960, 470, [[120, "PRODUIRE@276.36 *BEAUCOUP@276.76"], [100, "NE_SUFFIT@277.04 PAS.@277.82"]], { align: "center", w: 1800, cls: "lum" });
    son(277.82, "boom");
  });
  // S37 · chaîne de valeur : minerai → raffinage → composants → batterie ; le Congo veut remonter la chaîne
  SC(278.7, 291.6, false, c => {
    const etapes = [["MINERAI", 279.4], ["RAFFINAGE", 281.96], ["COMPOSANTS", 282.2], ["BATTERIE", 282.38]];
    etapes.forEach(([nom, t0], i) => {
      const h = 120 + i * 110;
      const e = bloc(c, 150 + i * 420, 0, `<div style="display:flex;flex-direction:column;align-items:center;width:340px"><div style="width:200px;height:${h}px;background:${i ? GR : "#2F6FB3"};border-radius:18px 18px 0 0"></div><div class="carte t" style="width:340px;padding:22px 0;text-align:center;font-size:38px;border-radius:16px">${nom}</div></div>`);
      e.style.top = (820 - h) + "px";
      anim(c, e, t0, { mode: "up" });
      son(t0, "pop");
      if (i < 3) { const f = bloc(c, 500 + i * 420, 860, `<div class="t" style="font-size:60px;color:#9A9A9A">→</div>`); anim(c, f, t0 + 0.1, { mode: "fade" }); }
    });
    pill(c, 1240, 420, "VALEUR CRÉÉE ↑", 283.6, { size: 34, bg: "#0B0B0B", fg: "#FFD23F" });
    // accolade « Congo » qui s'étend
    const acc = bloc(c, 130, 960, `<div style="height:14px;background:#FF5A00;border-radius:7px;width:380px"></div><div class="t" style="font-size:32px;margin-top:10px;white-space:nowrap">LE CONGO AUJOURD'HUI</div>`);
    anim(c, acc, 279.04, { mode: "up" });
    const bar = acc.firstChild, lab = acc.lastChild;
    reg(c, t => {
      const k1 = oC(P(t, 287.72, 0.8)), k2 = oC(P(t, 289.32, 0.8));
      bar.style.width = (380 + 420 * k1 + 420 * k2).toFixed(0) + "px";
      lab.textContent = k1 > 0.1 ? "LE CONGO DEMAIN ?" : "LE CONGO AUJOURD'HUI";
    });
    son(287.72, "whoosh");
    son(289.32, "whoosh");
    txt(c, 140, 170, [[44, "LE@278.84 CONGO@279.04 A@279.18 LA@279.32 MATIÈRE.@279.4", "m"], [56, "L'ACHETEUR@282.38 GARDE@282.82 LA@283.04 *PLUS_GROSSE_PART@283.16 DE@283.78 LA@283.92 VALEUR.@284.0"]], { w: 1700, out: 284.4 });
    txt(c, 140, 170, [[44, "LE@284.76 PAYS@285.12 LE@285.28 SAIT.@285.4", "m"], [56, "*RAFFINER_SUR_PLACE@287.72 …@288.4 ET@288.68 FABRIQUER@289.32 DES@289.68 COMPOSANTS@289.82"]], { w: 1700 });
  });
  // S38 · « Fermer le robinet, c'est une façon de rappeler au monde : sans nous, pas de batteries. »
  SC(291.6, 296.4, true, c => {
    const rob = bloc(c, 200, 330, `<div style="color:#fff">${I.robinet(400, 0)}</div>`);
    anim(c, rob, 291.7, { mode: "up" });
    const van = rob.querySelector(".vanne");
    reg(c, t => van.style.transform = `rotate(${(90 * ioC(P(t, 292.2, 0.6))).toFixed(1)}deg)`);
    son(292.24, "clic");
    txt(c, 760, 300, [[44, "UNE@293.06 FAÇON@293.2 DE@293.36 RAPPELER@293.56 AU@293.84 MONDE :@293.94", "m"], [110, "*SANS_NOUS,@294.46"], [110, "PAS@295.54 DE@295.64 BATTERIES.@295.72"]], { w: 1100, cls: "lum" });
    son(295.72, "boom");
  });
  // S39 · « La vraie force viendra de ce que l'on transforme soi-même… une règle de tout commerce. »
  SC(296.4, 304.5, false, c => {
    txt(c, 960, 220, [[44, "MAIS@296.54 LA@296.68 VRAIE@296.86 FORCE,@297.2 À@297.68 LONG@297.9 TERME,@298.02", "m"], [100, "CE@299.16 QUE@299.26 L'ON@299.34 *TRANSFORME@299.46"], [100, "SOI-MÊME.@300.08"]], { align: "center", w: 1800 });
    son(299.46, "scintille");
    pill(c, 600, 760, "UNE RÈGLE DE TOUT COMMERCE", 303.18, { size: 56, bg: "#0B0B0B", fg: "#FFD23F", mode: "stamp", sfx: "boom" });
    txt(c, 960, 640, [[40, "PAS@301.58 SEULEMENT@301.72 UNE@301.92 AFFAIRE@302.06 DE@302.22 MINES.@302.32", "m"]], { align: "center", w: 1800 });
  });

  // ================================================================== SEQ-09 — votre produit, c'est votre cobalt
  // S40 · « Vous, entrepreneur à Kinshasa, à Lubumbashi ou ailleurs… dans la même situation que le cobalt. »
  SC(304.5, 310.6, false, c => {
    pill(c, 140, 170, "08 · ET VOUS ?", 304.62, { size: 30, bg: "#0B0B0B", fg: "#FFD23F" });
    txt(c, 140, 250, [[54, "PARCE@304.62 QUE@304.88 VOUS,@305.0"], [110, "*ENTREPRENEUR@305.58"]], { w: 1000 });
    const R = K.rdc, s = 0.88, X = 1060, Y = 110;
    const cr = bloc(c, X, Y, `<svg width="${R.w * s}" height="${R.h * s}" viewBox="0 0 ${R.w} ${R.h}"><path d="${R.rdc}" fill="#ECECE6" stroke="#0B0B0B" stroke-width="4"/></svg>`);
    anim(c, cr, 305.3, { mode: "fade", d: 0.4 });
    epingle(c, X + R.villes.kinshasa[0] * s, Y + R.villes.kinshasa[1] * s, "KINSHASA", 306.1);
    epingle(c, X + R.villes.lubumbashi[0] * s, Y + R.villes.lubumbashi[1] * s, "LUBUMBASHI", 306.94, { gauche: true });
    pill(c, 1540, 180, "… OU AILLEURS", 307.68, { size: 34 });
    txt(c, 140, 600, [[44, "VOUS@308.54 ÊTES@308.6 PEUT-ÊTRE@308.72 DANS", "m"], [64, "LA@309.18 MÊME@309.28 SITUATION@309.42"], [64, "QUE@309.72 LE@309.94 *COBALT.@310.0"]], { w: 900 });
  });
  // S41 · « Un bon produit… vendu comme une matière brute : sans histoire, sans image, sans présentation. Le client compare… le prix. »
  SC(310.6, 320.8, false, c => {
    const prod = bloc(c, 140, 180, `<div class="carte" style="width:520px;height:620px;padding:22px;border-radius:26px"><div style="width:476px;height:420px;border-radius:16px;overflow:hidden"><img class="im" src="${IMG("produit_2.jpg")}" style="width:100%;height:100%;object-fit:cover"></div><div class="t" style="font-size:40px;margin-top:22px">VOTRE PRODUIT</div><div class="m" style="font-size:24px;color:#555;margin-top:8px">BON PRODUIT</div></div>`);
    anim(c, prod, 311.1, { mode: "up" });
    son(311.24, "pop");
    const im = prod.querySelector(".im");
    reg(c, t => im.style.filter = `grayscale(${P(t, 313.06, 0.5).toFixed(2)}) contrast(${(1 - 0.25 * P(t, 313.06, 0.5)).toFixed(2)})`);
    pill(c, 180, 230, "BRUT", 313.06, { size: 50, bg: "#9A9A9A", fg: "#0B0B0B", mode: "stamp", sfx: "glitch" });
    txt(c, 760, 190, [[44, "MAIS@312.18 VOUS@312.42 LE@312.56 VENDEZ@312.64 COMME", "m"], [80, "UNE@312.98 *MATIÈRE_BRUTE.@313.06"]], { w: 1060, out: 316.3 });
    ["SANS HISTOIRE", "SANS IMAGE", "SANS PRÉSENTATION"].forEach((s, i) => {
      const t0 = [314.22, 314.92, 315.52][i];
      pill(c, 760 + i * 0, 440 + i * 110, `✕ ${s}`, t0, { size: 40, bg: "#fff", fg: "#FF5A00", style: "border:4px solid #FF5A00", out: 316.3 });
    });
    // le client compare : deux cartes identiques, seul le prix compte
    const deux = bloc(c, 760, 230, `<div style="display:flex;gap:40px">${[0, 1].map(() => `<div class="carte" style="width:400px;height:420px;padding:18px;border-radius:20px"><div style="width:364px;height:300px;border-radius:12px;background:#D6D6D0"></div><div class="t" style="font-size:30px;margin-top:20px;color:#9A9A9A">PRODUIT</div></div>`).join("")}</div>`);
    anim(c, deux, 316.58, { mode: "up" });
    txt(c, 760, 760, [[44, "LE@316.8 CLIENT@316.96 COMPARE…@317.2", "m"], [44, "UNE@318.8 SEULE@318.88 CHOSE :@318.98", "m"]], { w: 1060 });
    pill(c, 1150, 580, "LE PRIX.", 319.72, { size: 90, bg: "#FF5A00", fg: "#fff", mode: "stamp", sfx: "boom" });
  });
  // S42 · « Celui qui vend la même chose, mieux présentée, mieux expliquée, avec une vraie vidéo, des avis, une page soignée… valeur ajoutée… fixe son prix. »
  SC(320.8, 333.5, false, c => {
    const pr = bloc(c, 140, 170, `<div class="carte" style="width:600px;height:760px;padding:24px;border-radius:28px;outline:0 solid #FF8A00"><div style="width:552px;height:430px;border-radius:18px;overflow:hidden;position:relative"><img src="${IMG("produit_4.jpg")}" style="width:100%;height:100%;object-fit:cover"><div class="pl" style="position:absolute;left:226px;top:165px;opacity:0">${I.play(100)}</div></div><div class="t" style="font-size:42px;margin-top:22px">VOTRE CONCURRENT</div><div class="av m" style="font-size:30px;margin-top:10px;opacity:0">${I.etoiles(5)} AVIS CLIENTS</div><div class="pg m" style="font-size:24px;margin-top:12px;color:#555;opacity:0">▢ PAGE SOIGNÉE · ✓ EXPLIQUÉ</div></div>`);
    anim(c, pr, 321.0, { mode: "up" });
    const pl = pr.querySelector(".pl"), av = pr.querySelector(".av"), pg = pr.querySelector(".pg"), cd = pr.firstChild;
    reg(c, t => {
      pl.style.opacity = P(t, 325.1, 0.3); av.style.opacity = P(t, 325.86, 0.3); pg.style.opacity = P(t, 326.44, 0.3);
      cd.style.outlineWidth = (10 * P(t, 329.94, 0.4)).toFixed(1) + "px";
    });
    [325.1, 325.86, 326.44].forEach(t => son(t, "pop"));
    const coche = (y, s, t0) => pill(c, 800, y, `✓ ${s}`, t0, { size: 40, bg: "#fff", fg: "#0B0B0B", style: "border:4px solid #0B0B0B", out: 327.3 });
    txt(c, 800, 180, [[44, "CELUI@320.92 QUI@321.12 VEND@321.24 LA@321.34 MÊME@321.44 CHOSE…", "m"]], { w: 1000, out: 327.3 });
    coche(300, "MIEUX PRÉSENTÉ", 322.7);
    coche(400, "MIEUX EXPLIQUÉ", 323.66);
    coche(500, "UNE VRAIE VIDÉO", 325.1);
    coche(600, "DES AVIS", 325.86);
    coche(700, "UNE PAGE SOIGNÉE", 326.44);
    txt(c, 800, 220, [[56, "NE@327.98 VEND@328.2 PAS@328.3 DU@328.52 BRUT.@328.78"], [100, "IL@329.28 VEND@329.54 DE@329.7 LA"], [100, "*VALEUR_AJOUTÉE.@329.94"]], { w: 1060 });
    son(329.94, "scintille");
    const prix = bloc(c, 820, 720, `<div style="display:flex;align-items:center;gap:20px">${I.fleche(110, false, "#FF5A00")}<div class="t" style="font-size:60px">C'EST LUI QUI <span class="g">FIXE SON PRIX.</span></div></div>`);
    anim(c, prix, 331.64, { mode: "up" });
    son(331.82, "caisse");
  });
  // S43 · « Celui qui transforme, décide. Celui qui vend brut, subit. »
  SC(333.5, 340.2, true, c => {
    txt(c, 960, 170, [[44, "LA@333.64 LEÇON@333.88 DU@334.02 COBALT@334.16 TIENT@334.44 EN@334.74 UNE@334.92 PHRASE :@335.08", "m"]], { align: "center", w: 1800 });
    txt(c, 960, 330, [[80, "CELUI@335.88 QUI@336.12 TRANSFORME"], [150, "*DÉCIDE.@337.14"]], { align: "center", w: 1800, cls: "lum" });
    son(337.14, "boom");
    txt(c, 960, 660, [[60, "CELUI@338.02 QUI@338.26 VEND@338.4 BRUT"], [110, "~SUBIT.@339.4"]], { align: "center", w: 1800 });
    son(339.4, "bloop_bas");
  });
  // S44 · « Votre produit, c'est votre cobalt. La façon de le montrer, c'est votre raffinerie. »
  SC(340.2, 345.4, false, c => {
    const ligne = (y, gauche, droite, lg, ld, t0, t1) => {
      const g = bloc(c, 200, y, `<div style="display:flex;align-items:center;gap:26px">${gauche}<div class="t" style="font-size:52px">${lg}</div></div>`);
      anim(c, g, t0, { mode: "left" });
      const eg = bloc(c, 960, y + 40, `<div class="t" style="font-size:100px;color:#FF8A00">=</div>`);
      anim(c, eg, t1 - 0.2, { mode: "pop" });
      const d = bloc(c, 1100, y, `<div style="display:flex;align-items:center;gap:26px">${droite}<div class="t" style="font-size:52px"><span class="g">${ld}</span></div></div>`);
      anim(c, d, t1, { mode: "right" });
      son(t0, "pop"); son(t1, "scintille");
    };
    ligne(200, `<img src="${IMG("produit_5.jpg")}" style="width:200px;height:200px;object-fit:cover;border-radius:20px;border:6px solid #fff;box-shadow:0 14px 40px rgba(0,0,0,.2)">`, `<img src="${IMG("photo_4_cobalt_metal.jpg")}" style="width:200px;height:200px;object-fit:cover;border-radius:20px;border:6px solid #fff;box-shadow:0 14px 40px rgba(0,0,0,.2)">`, "VOTRE<br>PRODUIT", "VOTRE<br>COBALT", 340.32, 341.32);
    ligne(600, `<div style="width:200px;height:200px;border-radius:20px;background:#0B0B0B;display:flex;align-items:center;justify-content:center">${I.play(110)}</div>`, `<div style="width:200px;height:200px;border-radius:20px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 14px 40px rgba(0,0,0,.2);color:#0B0B0B">${I.usine(160)}</div>`, "LA FAÇON DE<br>LE MONTRER", "VOTRE<br>RAFFINERIE", 341.8, 343.7);
  });

  // ================================================================== SEQ-10 — récapitulatif et appel à l'action
  // S45 · « Récapitulons. 1… 2… 3… 4… »
  SC(345.4, 368.7, true, c => {
    txt(c, 140, 140, [[90, "*RÉCAPITULONS.@345.54"]], { w: 1600 });
    const cartes = [
      ["1", "≈ 3/4 DU COBALT MONDIAL", "… mais le Congo ne fixait pas le prix.", 346.64, 347.52, 351.6],
      ["2", "IL SORT AVEC LE CUIVRE", "Marché plein → prix en chute.", 351.68, 352.48, 356.9],
      ["3", "SUSPENDRE · LIMITER · BLOQUER", "Kinshasa reprend la main.", 356.98, 357.98, 363.4],
      ["4", "CE QU'ON EN FAIT", "La vraie puissance, au-delà de ce qu'on possède.", 363.72, 364.48, 368.7],
    ];
    cartes.forEach(([n, titre, sous, t0, t1, t2], i) => {
      const x = 140 + (i % 2) * 840, y = 330 + Math.floor(i / 2) * 330;
      const e = bloc(c, x, y, `<div class="vitre ca" style="width:800px;height:290px;padding:30px 36px;display:flex;gap:30px;align-items:flex-start"><div class="t" style="font-size:120px;line-height:1"><span class="g">${n}</span></div><div><div class="t" style="font-size:46px;color:#fff">${titre}</div><div class="m" style="font-size:26px;color:#BDBDBD;margin-top:16px;letter-spacing:1px;text-transform:none">${sous}</div></div></div>`);
      anim(c, e, t0, { mode: "up" });
      son(t0, "pop");
      const ca = e.querySelector(".ca");
      reg(c, t => {
        const on = t >= t0 && t < t2;
        ca.style.borderColor = on ? "#FF8A00" : "rgba(255,255,255,.28)";
        ca.style.boxShadow = on ? "0 0 50px rgba(255,120,0,.35)" : "none";
        ca.style.opacity = t >= t2 ? 0.55 : 1;
      });
    });
    [359.7, 360.6, 361.6].forEach(t => son(t, "clic"));
  });
  // S46 · « Le Congo a fermé son robinet. Dans quatre mois, on saura si le pari a payé. Nous suivrons cette histoire ici. »
  SC(368.7, 375.0, true, c => {
    const rob = bloc(c, 200, 300, `<div style="color:#fff">${I.robinet(380, 90)}</div>`);
    anim(c, rob, 368.84, { mode: "up" });
    son(369.66, "clic");
    txt(c, 760, 230, [[64, "LE@368.84 CONGO@369.08 A@369.3 FERMÉ@369.66 SON@369.92 ROBINET.@370.06"]], { w: 1100 });
    const cal = bloc(c, 760, 450, `<div style="display:flex;align-items:center;gap:30px"><div class="carte t" style="padding:20px 26px;font-size:40px;color:#0B0B0B;white-space:nowrap">30 NOV. 2026</div><div class="t" style="font-size:44px;color:#FF8A00;white-space:nowrap">→ 4 MOIS →</div><div class="carte t" style="padding:20px 26px;font-size:40px;color:#0B0B0B;outline:8px solid #FF8A00;white-space:nowrap">MARS 2027</div></div>`);
    anim(c, cal, 370.92, { mode: "up" });
    son(370.92, "whoosh");
    txt(c, 760, 640, [[80, "LE@371.98 PARI@372.1 A-T-IL@372.36 *PAYÉ@372.44 ?"]], { w: 1100 });
    pill(c, 770, 820, "À SUIVRE ICI", 373.26, { size: 40 });
  });
  // S47 · « Dites-nous en commentaire : le Congo a-t-il raison de bloquer son cobalt ? »
  SC(375.0, 379.5, false, c => {
    txt(c, 960, 160, [[44, "ET@375.12 VOUS,@375.22 DITES-NOUS@375.76 EN", "m"], [96, "*COMMENTAIRE@376.12"]], { align: "center", w: 1800 });
    const com = bloc(c, 360, 450, `<div class="carte" style="width:1200px;padding:34px 40px;border-radius:26px;display:flex;gap:30px;align-items:flex-start"><div style="width:90px;height:90px;border-radius:50%;background:${GR};flex:none"></div><div style="flex:1"><div class="m" style="font-size:24px;color:#555">AJOUTER UN COMMENTAIRE…</div><div class="q t" style="font-size:52px;margin-top:14px;min-height:60px"></div><div style="height:3px;background:#0B0B0B;margin-top:16px"></div></div></div>`);
    anim(c, com, 376.3, { mode: "up" });
    const q = com.querySelector(".q"), phrase = "LE CONGO A-T-IL RAISON DE BLOQUER SON COBALT ?";
    reg(c, t => q.textContent = phrase.slice(0, Math.floor(phrase.length * P(t, 376.96, 1.8))));
    son(376.96, ["frappe", 1.8]);
    pill(c, 700, 760, "OUI", 378.9, { size: 44 });
    pill(c, 1000, 760, "NON", 379.0, { size: 44, bg: "#0B0B0B", fg: "#fff" });
  });
  // S48 · « Abonnez-vous à LUKOJI. Chaque semaine, une histoire africaine, une leçon de business. »
  SC(379.5, 386.9, false, c => {
    txt(c, 960, 170, [[44, "SI@379.6 CETTE@379.82 VIDÉO@380.0 VOUS@380.24 A@380.4 APPRIS@380.52 QUELQUE@380.68 CHOSE,", "m"]], { align: "center", w: 1800 });
    const logo = bloc(c, 560, 250, `<img src="${B}/medias/_logo_noir.png" style="width:800px">`);
    anim(c, logo, 380.4, { mode: "pop" });
    const bt = bloc(c, 760, 500, `<div class="t" style="width:400px;padding:28px 0;text-align:center;border-radius:999px;background:#FF0000;color:#fff;font-size:44px">S'ABONNER</div>`);
    anim(c, bt, 381.2, { mode: "pop" });
    const btn = bt.firstChild;
    reg(c, t => { const ok = t > 381.84; btn.style.background = ok ? "#E5E5E0" : "#FF0000"; btn.style.color = ok ? "#0B0B0B" : "#fff"; btn.textContent = ok ? "✓ ABONNÉ" : "S'ABONNER"; });
    const cur = bloc(c, 0, 0, curseur);
    reg(c, t => { const k = ioC(P(t, 381.0, 0.7)); cur.style.opacity = P(t, 381.0, 0.15); cur.style.transform = `translate(${lerp(1400, 1050, k).toFixed(1)}px,${lerp(900, 580, k).toFixed(1)}px) scale(${t > 381.8 && t < 381.92 ? 0.85 : 1})`; });
    son(381.84, "clic");
    son(381.9, "scintille");
    txt(c, 960, 700, [[44, "CHAQUE@382.86 SEMAINE,@383.06", "m"], [64, "UNE@384.14 *HISTOIRE_AFRICAINE,@384.2"], [64, "UNE@385.4 LEÇON@385.56 DE@385.86 *BUSINESS.@385.94"]], { align: "center", w: 1800 });
  });
  // S49 · « Si vous voulez que votre produit arrête d'être vendu brut, écrivez-nous en message privé… »
  SC(386.9, 394.5, true, c => {
    const prod = bloc(c, 160, 230, `<div class="carte" style="width:440px;height:520px;padding:20px;border-radius:24px"><div style="width:400px;height:380px;border-radius:14px;overflow:hidden;position:relative"><img class="im" src="${IMG("produit_5.jpg")}" style="width:100%;height:100%;object-fit:cover"><div class="pl" style="position:absolute;left:150px;top:140px;opacity:0">${I.play(100)}</div></div><div class="lb t" style="font-size:40px;margin-top:22px;color:#9A9A9A">BRUT</div></div>`);
    anim(c, prod, 387.5, { mode: "up" });
    const im = prod.querySelector(".im"), pl = prod.querySelector(".pl"), lb = prod.querySelector(".lb");
    reg(c, t => {
      const k = P(t, 389.12, 0.5);
      im.style.filter = `grayscale(${(1 - k).toFixed(2)})`;
      pl.style.opacity = k;
      lb.innerHTML = k > 0.5 ? `<span class="g">MIS EN VALEUR</span>` : "BRUT";
    });
    son(389.12, "scintille");
    txt(c, 740, 230, [[44, "ET@387.08 SI@387.24 VOUS@387.38 VOULEZ@387.5 QUE@387.66 VOTRE@387.76 PRODUIT", "m"], [64, "ARRÊTE@388.2 D'ÊTRE@388.62 VENDU@388.76 BRUT…@389.12"]], { w: 1100 });
    const msg = bloc(c, 740, 470, `<div style="display:flex;align-items:center;gap:24px;background:#fff;border-radius:30px;padding:26px 34px;width:1000px"><div style="color:#0B0B0B">${I.bulle(80)}</div><div class="t" style="font-size:52px;color:#0B0B0B">ÉCRIVEZ-NOUS <span class="g">EN MESSAGE PRIVÉ</span></div></div>`);
    anim(c, msg, 390.04, { mode: "pop" });
    son(390.04, "notif");
    txt(c, 740, 680, [[44, "NOUS@391.46 CRÉONS@391.56 DES@391.82 *VIDÉOS@391.94", "m"], [44, "QUI@392.18 DONNENT@392.36 DE@392.66 LA@392.74 VALEUR@392.84 À@393.08 CE@393.34 QUE@393.46 VOUS@393.54 VENDEZ.@393.66", "m"]], { w: 1100 });
  });
  // S50 · « À la semaine prochaine. »
  SC(394.5, 396.5, true, c => {
    txt(c, 960, 420, [[110, "À@394.68 LA@394.92 SEMAINE@394.96 *PROCHAINE.@395.1"]], { align: "center", w: 1800, cls: "lum" });
  });

  // ------------------------------------------------------------------ fonds : clair / nuit (fondu de 0,6 s entre scènes)
  const sombre = t => { const s = SCENES.find(x => t >= x.a && t < x.b); return s ? (s.dark ? 1 : 0) : 1; };
  window.SOMBRES = (() => { const r = []; let cur = null; for (const s of SCENES) { if (s.dark) { if (cur && Math.abs(cur[1] - s.a) < 0.01) cur[1] = s.b; else { cur = [s.a, s.b]; r.push(cur); } } } return r; })();
  window.DUREE = SCENES[SCENES.length - 1].b;

  window.LK = function (t) {
    let n = 0, v = 0;
    for (let d = -0.3; d <= 0.3001; d += 0.05) { v += sombre(t + d); n++; }
    const k = v / n;
    nuit.style.opacity = k.toFixed(3);
    lueur.style.opacity = (k * (0.75 + 0.25 * Math.sin(t * 0.7))).toFixed(3);
    for (const s of SCENES) {
      const on = t >= s.a - 0.001 && t < s.b;
      s.el.style.display = on ? "block" : "none";
      if (!on) continue;
      const ein = P(t, s.a, 0.35), eout = P(t, s.b - 0.3, 0.3);
      s.el.style.opacity = (Math.min(ein, 1 - eout)).toFixed(3);
      s.el.style.filter = eout > 0 ? `blur(${(eout * 20).toFixed(1)}px)` : ein < 1 ? `blur(${((1 - ein) * 14).toFixed(1)}px)` : "none";
      // léger travelling continu
      s.el.style.transform = `scale(${(1 + 0.025 * P(t, s.a, s.b - s.a) + 0.04 * eout).toFixed(4)})`;
      for (const f of s.ups) f(t);
    }
  };
})();
