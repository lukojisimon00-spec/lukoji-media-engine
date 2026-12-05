// Vidéo longue n° 3 « Warren Buffett : de vendeur de journaux à légende » — animation 1920 × 1080, déterministe.
// window.LK(t) dessine l'état exact de l'image à l'instant t (secondes), calé sur la voix off (transcription mot à mot).
// Style des références (« Demandez à Studio », vidéo de marque Supahub) dans la charte LUKOJI : typographie
// cinétique mot à mot avec halo, étincelles, cartes photo qui flottent, étiquettes pleines, texte en écho, schémas
// qui se tracent, alternance fond clair / fond noir à lueur orange. Cartes : module commun LUKOJI.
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

  // cartes : module commun LUKOJI (research/production/commun/carte_lukoji.js), style fixe pour toutes les vidéos
  function carte(c, nom, focus, t0) {
    const k = CarteLukoji.creer(c.el, K[nom], { focus });
    c.el.insertBefore(k.el, c.el.firstChild);
    k.fond(t0, 0.6);
    reg(c, t => k.maj(t));
    son(t0, "whoosh_court");
    return k;
  }
  const lieu = (k, nom, x, y, t0, o = {}) => { son(t0, "pop"); return k.lieu(x, y, nom, t0, o); };
  const drap = (k, iso, x, y, h, t0) => { son(t0, "bloop"); return k.drapeau(iso, x, y, h, t0); };

  // ------------------------------------------------------------------ ajouts VL_03 (référence Supahub : étincelles, halo, arcs lumineux)
  // étincelle à 4 branches qui apparaît en tournant puis scintille
  function etincelle(c, x, y, s, t0, coul = "#FF8A00") {
    const e = bloc(c, x - s / 2, y - s / 2, `<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0 Z" fill="${coul}"/></svg>`);
    son(t0, "scintille");
    reg(c, t => {
      const k = P(t, t0, 0.5), b = 1 + 0.12 * Math.sin((t - t0) * 5);
      e.style.opacity = k.toFixed(3);
      e.style.transform = `rotate(${((1 - oC(k)) * -120).toFixed(1)}deg) scale(${(oB(k) * b).toFixed(3)})`;
    });
    return e;
  }
  // arc lumineux qui balaie le fond (référence Supahub)
  function arc(c, t0, haut = false) {
    const e = bloc(c, -200, haut ? -900 : 620, `<div style="width:2320px;height:1400px;border-radius:50%;border-top:4px solid rgba(255,138,0,.85);box-shadow:0 -20px 80px rgba(255,110,0,.35)"></div>`);
    reg(c, t => { const k = oC(P(t, t0, 1.2)); e.style.opacity = (k * 0.9).toFixed(3); e.style.transform = `translateY(${((1 - k) * 200).toFixed(1)}px) ${haut ? "rotate(180deg)" : ""}`; });
    return e;
  }
  // courbe qui se trace de gauche à droite (révélée par un masque)
  function courbe(c, x, y, w, h, d, t0, dur, o = {}) {
    const id = "m" + Math.random().toString(36).slice(2, 8);
    const e = bloc(c, x, y, `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="visible"><defs><clipPath id="${id}"><rect class="rv" x="-20" y="-200" width="0" height="${h + 400}"/></clipPath></defs>
      <path d="M0 ${h} H${w}" stroke="${o.axe || "rgba(11,11,11,.25)"}" stroke-width="4"/>
      <g clip-path="url(#${id})"><path d="${d}" fill="none" stroke="url(#gq${id})" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>
      <defs><linearGradient id="gq${id}"><stop offset="0" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF5A00"/></linearGradient></defs></svg>`);
    const rv = e.querySelector(".rv");
    const etapes = o.etapes || [[t0, dur, w]];
    reg(c, t => {
      let wv = 0, prev = 0;
      for (const [a, du, xx] of etapes) { wv = Math.max(wv, prev + (xx - prev) * oC(P(t, a, du))); prev = xx; }
      rv.setAttribute("width", (wv + 20).toFixed(1));
    });
    return e;
  }
  const I2 = {
    journal: w => `<svg width="${w}" height="${w * 0.8}" viewBox="0 0 200 160"><rect x="10" y="10" width="180" height="140" rx="8" fill="#fff" stroke="#0B0B0B" stroke-width="6"/><rect x="26" y="26" width="148" height="26" fill="#0B0B0B"/><rect x="26" y="64" width="64" height="58" fill="#FF8A00"/><path d="M104 68 H174 M104 84 H174 M104 100 H174 M104 116 H160 M26 136 H174" stroke="#0B0B0B" stroke-width="6" stroke-linecap="round"/></svg>`,
    gomme: w => `<svg width="${w}" height="${w * 0.6}" viewBox="0 0 200 120"><rect x="10" y="20" width="180" height="80" rx="14" fill="#FF8A00" stroke="#0B0B0B" stroke-width="6"/><rect x="50" y="20" width="100" height="80" fill="#FFD23F" stroke="#0B0B0B" stroke-width="6"/><text x="100" y="72" text-anchor="middle" font-family="AB" font-size="28" fill="#0B0B0B">GUM</text></svg>`,
    bouteille: (w, coul = "#0B0B0B") => `<svg width="${w * 0.4}" height="${w}" viewBox="0 0 40 100"><path d="M15 4 H25 V22 Q34 34 32 50 Q30 60 33 72 Q35 92 26 96 H14 Q5 92 7 72 Q10 60 8 50 Q6 34 15 22 Z" fill="${coul}" stroke="#0B0B0B" stroke-width="3"/><rect x="9" y="56" width="22" height="12" fill="#fff" opacity=".85"/></svg>`,
    flipper: w => `<svg width="${w}" height="${w * 1.1}" viewBox="0 0 200 220"><path d="M30 20 H170 L180 150 H20 Z" fill="#fff" stroke="#0B0B0B" stroke-width="7" stroke-linejoin="round"/><circle cx="70" cy="70" r="16" fill="#FF8A00"/><circle cx="130" cy="60" r="16" fill="#FFD23F" stroke="#0B0B0B" stroke-width="4"/><circle cx="100" cy="105" r="14" fill="#FF5A00"/><path d="M60 135 L92 125 M140 135 L108 125" stroke="#0B0B0B" stroke-width="8" stroke-linecap="round"/><path d="M40 150 V205 M160 150 V205" stroke="#0B0B0B" stroke-width="8" stroke-linecap="round"/></svg>`,
    ciseaux: w => `<svg width="${w}" height="${w}" viewBox="0 0 100 100"><circle cx="24" cy="76" r="14" fill="none" stroke="currentColor" stroke-width="7"/><circle cx="76" cy="76" r="14" fill="none" stroke="currentColor" stroke-width="7"/><path d="M33 66 L70 10 M67 66 L30 10" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>`,
    livre: w => `<svg width="${w}" height="${w * 1.3}" viewBox="0 0 200 260"><rect x="20" y="10" width="160" height="240" rx="10" fill="#0B0B0B"/><rect x="20" y="10" width="22" height="240" fill="#FF5A00"/><rect x="58" y="50" width="104" height="6" fill="#FFD23F"/><rect x="58" y="200" width="104" height="6" fill="#FFD23F"/></svg>`,
    ticket: w => `<svg width="${w}" height="${w * 0.5}" viewBox="0 0 200 100"><path d="M10 10 H190 V38 Q176 50 190 62 V90 H10 V62 Q24 50 10 38 Z" fill="#FFD23F" stroke="#0B0B0B" stroke-width="6"/><path d="M60 14 V86" stroke="#0B0B0B" stroke-width="4" stroke-dasharray="8 8"/><text x="125" y="62" text-anchor="middle" font-family="AB" font-size="30" fill="#0B0B0B">LOTO</text></svg>`,
    maison: w => `<svg width="${w}" height="${w * 0.9}" viewBox="0 0 200 180"><path class="tr" pathLength="1" d="M20 90 L100 20 L180 90 M40 74 V170 H160 V74" stroke="currentColor" stroke-width="8"/><rect x="82" y="112" width="36" height="58" fill="#FF8A00"/><rect x="52" y="96" width="24" height="24" fill="none" stroke="currentColor" stroke-width="5"/><rect x="126" y="96" width="24" height="24" fill="none" stroke="currentColor" stroke-width="5"/></svg>`,
    chocolats: w => `<svg width="${w}" height="${w * 0.75}" viewBox="0 0 200 150"><rect x="10" y="20" width="180" height="120" rx="12" fill="#fff" stroke="#0B0B0B" stroke-width="6"/>${[0, 1, 2].map(i => [0, 1].map(j => `<circle cx="${50 + i * 50}" cy="${55 + j * 50}" r="17" fill="#5A2E12"/>`).join("")).join("")}<path d="M10 20 Q100 -10 190 20" fill="none" stroke="#FF5A00" stroke-width="8"/></svg>`,
    coeur: (w, coul = "#FF5A00") => `<svg width="${w}" height="${w}" viewBox="0 0 100 100"><path d="M50 88 L14 52 Q0 36 12 20 Q28 4 50 26 Q72 4 88 20 Q100 36 86 52 Z" fill="${coul}"/></svg>`,
    sablier: w => `<svg width="${w}" height="${w * 1.4}" viewBox="0 0 100 140"><path d="M14 8 H86 M14 132 H86" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M22 10 Q22 52 50 70 Q78 52 78 10 M22 130 Q22 88 50 70 Q78 88 78 130" fill="none" stroke="currentColor" stroke-width="7"/><path class="haut" d="M30 18 H70 Q66 46 50 60 Q34 46 30 18 Z" fill="#FF8A00"/><path class="bas" d="M28 124 Q34 100 50 92 Q66 100 72 124 Z" fill="#FF8A00"/></svg>`,
    personne: (w, coul = "#0B0B0B") => `<svg width="${w}" height="${w}" viewBox="0 0 100 100"><circle cx="50" cy="34" r="20" fill="${coul}"/><path d="M14 96 Q14 60 50 60 Q86 60 86 96 Z" fill="${coul}"/></svg>`,
    boule: w => `<svg width="${w}" height="${w}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#0B0B0B" stroke-width="5"/><path d="M20 40 Q40 30 56 44 M30 68 Q50 58 74 70" fill="none" stroke="#BDBDBD" stroke-width="5" stroke-linecap="round"/></svg>`,
  };
  const DPHOTO = (x, y, w, h, img, t0, c, o = {}) => photo(c, img, x, y, w, h, t0, o);
  // extrait vidéo (images extraites par build_vl03.py dans _clips/vframes/<nom>/, 30 i/s) dessiné sur un canvas :
  // rendu déterministe, image n° floor((t − t0) × 30). Son de l'extrait non utilisé (seule la voix off parle).
  function video(c, nom, n, x, y, w, h, t0, o = {}) {
    const e = add(c.el, `<div class="a carte" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:${o.bord ?? 8}px solid #fff;background:#000"><canvas width="${w}" height="${h}" style="width:100%;height:100%;display:block"></canvas>${o.legende ? `<div class="a m" style="left:18px;bottom:16px;font-size:18px;color:#fff;background:rgba(11,11,11,.72);padding:6px 12px;border-radius:8px">${o.legende}</div>` : ""}<div class="ims" style="display:none">${Array.from({ length: n }, (_, i) => `<img src="${B}/_clips/vframes/${nom}/f_${String(i + 1).padStart(4, "0")}.jpg">`).join("")}</div></div>`);
    const cv = e.querySelector("canvas"), ctx = cv.getContext("2d"), ims = e.querySelectorAll(".ims img");
    let der = -1;
    reg(c, t => {
      const i = Math.max(0, Math.min(n - 1, Math.floor((t - t0) * 30)));
      if (i === der) return; der = i;
      const im = ims[i], r = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * r, ih = im.naturalHeight * r;
      ctx.drawImage(im, (w - iw) / 2, (h - ih) / 2, iw, ih);
    });
    son(t0, "whoosh_court");
    return anim(c, e, t0, { mode: o.mode || "up", d: 0.6, out: o.out, base: o.rot ? `rotate(${o.rot}deg)` : "", float: o.float ?? 6 });
  }

  // ================================================================== SEQ-01 — accroche
  // S01 · « Le 1er décembre 2026, Berkshire Hathaway a annoncé la mort de Warren Buffett, à 96 ans. »
  SC(0, 8.4, true, c => {
    const cal = bloc(c, 150, 250, `<div class="carte" style="width:400px;height:420px;text-align:center"><div style="background:#0B0B0B;color:#fff;font-family:AB;font-size:44px;padding:22px 0">DÉCEMBRE</div><div style="font-family:AB;font-size:200px;color:#0B0B0B;line-height:1.25">1<sup style="font-size:.4em">ER</sup></div><div class="m" style="font-size:30px;color:#555">2026</div></div>`);
    anim(c, cal, 0.2, { mode: "pop", base: "rotate(-4deg)", out: 4.3 });
    son(0.2, "pop");
    txt(c, 640, 300, [[44, "BERKSHIRE@2.4 HATHAWAY@2.86 A@3.54 ANNONCÉ@3.92", "m"], [96, "LA@4.34 MORT@4.78 DE"]], { w: 1200, out: 4.5 });
    photo(c, "b05.jpg", 150, 140, 1000, 563, 4.9, { zoom: [1.02, 1.1], bord: 0 });
    txt(c, 1220, 260, [[110, "WARREN@5.48"], [110, "*BUFFETT@5.82"], [48, "1930@6.7 –@6.9 2026@7.0", "m"]], { w: 650, cls: "lum" });
    pill(c, 1225, 640, "96 ANS", 7.0, { size: 46, bg: "#FFD23F", sfx: "bloop" });
  });
  // S02 · « Pour beaucoup, le plus grand investisseur de tous les temps. Un homme parmi les plus riches de la planète. »
  SC(8.4, 14.6, true, c => {
    arc(c, 8.5);
    txt(c, 960, 170, [[44, "POUR@8.58 BEAUCOUP,@8.76", "m"]], { align: "center", w: 1800 });
    txt(c, 960, 270, [[70, "LE@9.68 PLUS@9.86 GRAND"], [150, "*INVESTISSEUR@10.34"], [64, "DE@11.04 TOUS@11.16 LES@11.3 TEMPS.@11.42"]], { align: "center", w: 1800, cls: "lum", out: 12.0 });
    echo(c, 960, 340, "INVESTISSEUR", 150, 10.5, { n: 2, out: 12.0 });
    etincelle(c, 1660, 330, 90, 10.4);
    photo(c, "maison_blanche.jpg", 120, 560, 420, 315, 12.0, { rot: -6, legende: "MAISON-BLANCHE" });
    video(c, "a", 84, 300, 300, 600, 338, 12.1, { rot: -2, legende: "2011 · MÉDAILLE PRÉSIDENTIELLE DE LA LIBERTÉ" });
    txt(c, 920, 380, [[54, "UN@12.08 HOMME@12.24 PARMI@12.44"], [96, "LES@12.8 PLUS@12.92 *RICHES@13.08"], [54, "DE@13.44 LA@13.62 PLANÈTE.@13.74"]], { w: 900 });
  });
  // S03 · « Et pourtant, il a commencé comme vous et moi, en vendant des chewing-gums et des journaux… »
  SC(14.6, 22.3, false, c => {
    txt(c, 960, 150, [[44, "ET@14.72 POURTANT,@14.86", "m"], [96, "IL@15.62 A@15.7 COMMENCÉ@15.8 *COMME_VOUS@16.08 ET@16.66 MOI@16.78"]], { align: "center", w: 1800 });
    const g = bloc(c, 420, 450, `<div class="carte" style="padding:40px 50px;display:flex;flex-direction:column;align-items:center;gap:20px">${I2.gomme(260)}<div class="t" style="font-size:40px">CHEWING-GUMS</div></div>`);
    anim(c, g, 18.1, { mode: "pop", base: "rotate(-4deg)", float: 6 });
    son(18.1, "pop");
    const j = bloc(c, 1060, 430, `<div class="carte" style="padding:40px 50px;display:flex;flex-direction:column;align-items:center;gap:20px">${I2.journal(280)}<div class="t" style="font-size:40px">JOURNAUX</div></div>`);
    anim(c, j, 19.14, { mode: "pop", base: "rotate(3deg)", float: 6 });
    son(19.14, "pop");
    etincelle(c, 1500, 420, 70, 19.4);
    txt(c, 960, 930, [[38, "DANS@19.98 LES@20.14 RUES@20.3 D'UNE@20.44 VILLE@20.64 MOYENNE@20.82 DES@21.26 ÉTATS-UNIS.@21.4", "m"]], { align: "center", w: 1800 });
  });
  // S04 · « Pas d'héritage géant, pas d'invention révolutionnaire. Comment un petit vendeur de journaux est-il devenu une légende ? »
  SC(22.3, 30.4, true, c => {
    const barre = (y, html, t0, t1) => {
      const e = bloc(c, 300, y, `<div style="position:relative;display:inline-block"><div class="t" style="font-size:70px;color:#fff">${html}</div><div class="b" style="position:absolute;left:-10px;top:46%;height:10px;width:0;background:#FF5A00;border-radius:5px"></div></div>`);
      anim(c, e, t0, { mode: "left", out: 25.4 });
      const b = e.querySelector(".b");
      reg(c, t => b.style.width = `calc(${(100 * oC(P(t, t1, 0.35))).toFixed(1)}% + 20px)`);
      son(t1, "clic");
    };
    barre(250, "HÉRITAGE GÉANT", 22.42, 23.2);
    barre(400, "INVENTION RÉVOLUTIONNAIRE", 23.78, 24.7);
    txt(c, 960, 260, [[50, "ALORS,@25.26 COMMENT@26.42 UN", "m"], [96, "PETIT@27.0 VENDEUR@27.46 DE@27.84 JOURNAUX"], [70, "EST-IL@28.28 DEVENU@28.64 UNE"], [170, "*LÉGENDE@29.2 ?"]], { align: "center", w: 1800, cls: "lum" });
    echo(c, 960, 560, "LÉGENDE ?", 170, 29.3, { n: 2 });
    son(29.2, "boom");
  });
  // S05 · « La réponse tient en 4 règles. Vous pouvez les appliquer dès demain, même avec un petit commerce. » + titre
  SC(30.4, 36.4, true, c => {
    txt(c, 960, 140, [[44, "LA@30.54 RÉPONSE@30.72 TIENT@30.94 EN", "m"]], { align: "center", w: 1800, out: 34.2 });
    compteur(c, 860, 220, 4, 31.52, 0.3, { size: 260, out: 34.2 });
    txt(c, 1050, 300, [[110, "*RÈGLES.@31.84"]], { w: 700, out: 34.2 });
    ["PATIENCE", "COMPRENDRE", "CONFIANCE", "RÉINVESTIR"].forEach((m, i) => {
      const e = bloc(c, 190 + i * 400, 560, `<div class="vitre t" style="width:340px;height:150px;display:flex;align-items:center;justify-content:center;font-size:38px;color:#fff">?</div>`);
      anim(c, e, 32.6 + i * 0.25, { mode: "pop", float: 5, out: 34.2 });
      son(32.6 + i * 0.25, "pop");
    });
    txt(c, 960, 780, [[40, "DÈS@33.58 DEMAIN,@33.84 MÊME@34.42 AVEC@34.82 UN@35.02 PETIT@35.16 COMMERCE.@35.28", "m"]], { align: "center", w: 1800 });
    const tit = bloc(c, 0, 300, `<div class="t" style="width:${W}px;text-align:center"><div class="m" style="font-size:34px;color:#FFD23F;margin-bottom:22px">LUKOJI · UNE HISTOIRE, UNE LEÇON</div><div style="font-size:120px;color:#fff">WARREN BUFFETT</div><div style="font-size:70px"><span class="g">DE VENDEUR DE JOURNAUX À LÉGENDE</span></div></div>`);
    anim(c, tit, 34.35, { mode: "pop", d: 0.5 });
    son(34.35, ["riser", 0.6]);
    son(34.4, "boom");
    etincelle(c, 1640, 330, 80, 34.6, "#FFD23F");
  });

  // ================================================================== SEQ-02 — le petit commerçant d'Omaha
  // S06 · « Warren Buffett naît le 30 août 1930, à Omaha, dans le Nebraska. Loin de Wall Street, loin de New York. »
  SC(36.4, 45.4, false, c => {
    pill(c, 120, 160, "01 · LE PETIT COMMERÇANT", 36.5, { size: 30, bg: "#0B0B0B", fg: "#FFD23F" });
    const k = carte(c, "usa_omaha", { "840": "degrade" }, 36.4), v = K.usa_omaha.points;
    k.dessiner("840", 36.6, 1.2);
    drap(k, "us", 1650, 230, 84, 37.4);
    k.camera(v.omaha[0], v.omaha[1], 39.8, 45.4, 1.07);
    lieu(k, "OMAHA · NEBRASKA", v.omaha[0], v.omaha[1], 39.95, { important: true });
    lieu(k, "NEW YORK", v.newyork[0], v.newyork[1], 44.5, { gauche: true, taille: 30 });
    k.trajet ? k.trajet([v.omaha[0], v.omaha[1]], [v.newyork[0], v.newyork[1]], 42.6, 1.4, { courbe: 0.25 }) : 0;
    txt(c, 120, 260, [[44, "NAÎT@37.48 LE", "m"], [110, "*30_AOÛT@38.02"], [110, "1930@38.56"]], { w: 640 });
    txt(c, 120, 620, [[44, "UNE@42.28 VILLE@42.44 LOIN@42.66 DE@43.1 WALL@43.26 STREET,@43.4", "m"], [44, "LOIN@44.12 DE@44.34 NEW@44.54 YORK.@44.62", "m"]], { w: 640 });
    photo(c, "b11.jpg", 140, 790, 180, 220, 38.6, { rot: -4, bord: 6 });
  });
  // S07 · « Enfant, il a déjà une obsession. L'argent. Pas pour le dépenser, pour le faire grandir. »
  SC(45.4, 51.8, true, c => {
    txt(c, 960, 160, [[44, "ENFANT,@45.58 IL@46.3 A@46.36 DÉJÀ@46.46 UNE", "m"], [110, "*OBSESSION.@46.98"]], { align: "center", w: 1800 });
    const p = bloc(c, 860, 400, I.piece(200));
    anim(c, p, 48.08, { mode: "pop" });
    son(48.08, "bloop");
    txt(c, 960, 640, [[110, "L'ARGENT.@48.08"]], { align: "center", w: 1800, cls: "lum" });
    pill(c, 330, 820, "✕ LE DÉPENSER", 49.42, { size: 44, bg: "#2A2A2A", fg: "#9A9A9A" });
    pill(c, 1050, 820, "✓ LE FAIRE GRANDIR", 50.76, { size: 44, bg: "#FF5A00", fg: "#fff" });
    reg(c, t => { const k = oC(P(t, 50.76, 0.8)); p.style.scale = (1 + 0.35 * k).toFixed(3); });
    etincelle(c, 1110, 410, 70, 50.9, "#FFD23F");
  });
  // S08 · « Il vend des chewing-gums de porte en porte. Il achète des bouteilles par paquet, les revend une par une, avec un petit bénéfice. »
  SC(51.8, 59.9, false, c => {
    txt(c, 120, 150, [[44, "IL@52.02 VEND@52.24 DES@52.36 CHEWING-GUMS,@52.52", "m"], [80, "DE@53.14 *PORTE_EN_PORTE.@53.3"]], { w: 1700 });
    [0, 1, 2].forEach(i => {
      const e = bloc(c, 1260 + i * 190, 140, `<svg width="150" height="200" viewBox="0 0 75 100"><rect x="6" y="6" width="63" height="90" rx="4" fill="none" stroke="#0B0B0B" stroke-width="5"/><circle cx="56" cy="54" r="5" fill="#FF8A00"/></svg>`);
      anim(c, e, 53.3 + i * 0.2, { mode: "pop" });
      son(53.3 + i * 0.2, "pop");
    });
    // paquet de 6 bouteilles → revendues une par une
    const pack = anim(c, bloc(c, 200, 470, `<div class="carte" style="padding:30px 40px;display:flex;gap:10px;align-items:flex-end">${[0, 1, 2, 3, 4, 5].map(i => `<div class="bt" data-i="${i}">${I2.bouteille(150, "#7A2E12")}</div>`).join("")}</div>`), 54.6, { mode: "up", out: 58.3 });
    son(54.6, "whoosh_court");
    txt(c, 200, 400, [[40, "COCA-COLA@55.32 PAR@55.74 PAQUET@55.96", "m"]], { w: 800 });
    const bts = pack.querySelectorAll(".bt");
    reg(c, t => bts.forEach((b, i) => {
      const k = oC(P(t, 56.84 + i * 0.16, 0.45));
      b.style.transform = `translate(${(k * (700 + i * 40)).toFixed(1)}px,${(-k * 60).toFixed(1)}px)`;
      b.style.opacity = (1 - P(t, 57.3 + i * 0.16, 0.3)).toFixed(3);
    }));
    [0, 1, 2, 3, 4, 5].forEach(i => son(56.84 + i * 0.16, "pop"));
    const pc = bloc(c, 1260, 470, `<div style="display:flex;width:600px;gap:14px">${[0, 1, 2, 3, 4, 5].map(i => `<div class="pc" style="opacity:0">${I.piece(76)}</div>`).join("")}</div>`);
    const pcs = pc.querySelectorAll(".pc");
    reg(c, t => pcs.forEach((p, i) => { const k = P(t, 57.42 + i * 0.16, 0.3); p.style.opacity = k; p.style.transform = `scale(${oB(k).toFixed(3)})`; }));
    txt(c, 1260, 760, [[40, "UNE@57.42 PAR@57.58 UNE,@57.72", "m"], [70, "+ UN@58.56 PETIT@58.7 *BÉNÉFICE.@58.82"]], { w: 640 });
    son(58.82, "caisse");
  });
  // S09 · « Adolescent, il livre des journaux, des centaines par jour. »
  SC(59.9, 63.8, true, c => {
    txt(c, 120, 200, [[44, "ADOLESCENT,@60.02", "m"], [96, "IL@60.82 LIVRE@60.94 DES@61.14 *JOURNAUX,@61.3"], [64, "DES@62.0 CENTAINES@62.12 PAR@62.66 JOUR.@62.86"]], { w: 900 });
    const pile = bloc(c, 1150, 200, `<div style="position:relative;width:520px;height:700px">${Array.from({ length: 12 }, (_, i) => `<div class="j" style="position:absolute;left:${(i % 2) * 18}px;bottom:${i * 52}px;transform:rotate(${(i % 3 - 1) * 3}deg)">${I2.journal(380)}</div>`).join("")}</div>`);
    const js = pile.querySelectorAll(".j");
    reg(c, t => js.forEach((j, i) => { const k = oC(P(t, 60.9 + i * 0.16, 0.35)); j.style.opacity = k > 0 ? 1 : 0; j.style.transform = `translateY(${((1 - k) * -500).toFixed(1)}px) rotate(${(i % 3 - 1) * 3}deg)`; }));
    for (let i = 0; i < 12; i += 2) son(60.9 + i * 0.16, "pop");
  });
  // S10 · « Avec un ami, il installe des flippers d'occasion chez des coiffeurs… ils partagent les pièces avec le coiffeur. »
  SC(63.8, 71.4, false, c => {
    txt(c, 120, 150, [[44, "AVEC@63.9 UN@64.1 AMI,@64.24", "m"], [80, "DES@65.12 *FLIPPERS@65.22 D'OCCASION@65.6"], [54, "CHEZ@65.98 DES@66.26 COIFFEURS.@66.36"]], { w: 1000 });
    const f = bloc(c, 1250, 170, `<div class="carte" style="padding:40px">${I2.flipper(300)}</div>`);
    anim(c, f, 65.22, { mode: "pop", base: "rotate(3deg)", float: 6 });
    son(65.22, "pop");
    const ci = bloc(c, 1060, 200, I2.ciseaux(140), "color:#FF5A00");
    anim(c, ci, 66.36, { mode: "pop" });
    son(66.36, "pop");
    // partage des pièces : 3 parts
    const parts = [["LES DEUX GARÇONS", 69.02], ["LE COIFFEUR", 70.52]];
    parts.forEach(([n, t0], i) => {
      const e = bloc(c, 200 + i * 560, 620, `<div class="carte" style="width:480px;padding:30px;display:flex;align-items:center;gap:24px"><div style="display:flex">${I.piece(80)}${I.piece(80)}</div><div class="t" style="font-size:36px">${n}</div></div>`);
      anim(c, e, t0, { mode: "up", float: 5 });
      son(t0, "bloop");
    });
    txt(c, 200, 520, [[40, "LES@67.2 CLIENTS@67.32 JOUENT@67.58 EN@67.9 ATTENDANT…@68.04 ON@69.28 PARTAGE@69.28 LES@69.74 PIÈCES.@69.84", "m"]], { w: 1400 });
  });
  // S11 · « Retenez ce détail. Avant d'être un investisseur, Buffett est un petit commerçant. »
  SC(71.4, 76.5, true, c => {
    const note = bloc(c, 1300, 140, `<div class="carte" style="width:440px;padding:22px 26px;border-radius:14px"><div style="display:flex;justify-content:space-between"><span class="t" style="font-size:34px;color:#FF8A00">À RETENIR</span><span style="font-size:30px;color:#999">✕</span></div><div style="height:3px;background:#eee;margin:12px 0"></div><div class="m" style="font-size:24px;color:#0B0B0B;letter-spacing:1px">Il a commencé petit.</div></div>`);
    anim(c, note, 71.64, { mode: "pop", base: "rotate(2deg)" });
    son(71.64, "notif");
    photo(c, "b10.jpg", 200, 300, 420, 420, 72.0, { rot: -3, zoom: [1.0, 1.08] });
    txt(c, 720, 380, [[44, "AVANT@73.22 D'ÊTRE@73.4 UN@73.62 INVESTISSEUR,@73.76", "m"], [70, "BUFFETT@74.56 EST@74.84 UN"], [120, "*PETIT@75.22"], [120, "*COMMERÇANT.@75.52"]], { w: 1100, cls: "lum" });
  });
  // S12 · « Il apprend très tôt… Un bon business, c'est un business qui rapporte un peu tous les jours. »
  SC(76.5, 84.0, false, c => {
    txt(c, 960, 140, [[44, "CE@77.46 QUE@77.56 BEAUCOUP@77.68 D'ENTREPRENEURS@77.98 OUBLIENT :@78.54", "m"]], { align: "center", w: 1800 });
    txt(c, 960, 230, [[80, "UN@79.4 BON@79.54 *BUSINESS,@79.76"], [80, "RAPPORTE@81.4 UN@81.82 PEU@82.1"], [110, "*TOUS_LES_JOURS.@82.22"]], { align: "center", w: 1800 });
    const jours = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];
    jours.forEach((j, i) => {
      const e = bloc(c, 250 + i * 210, 690, `<div class="carte" style="width:180px;height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px"><div class="m" style="font-size:26px;color:#555">${j}</div>${I.piece(80)}</div>`);
      anim(c, e, 82.3 + i * 0.1, { mode: "pop" });
      son(82.3 + i * 0.1, "bloop");
    });
  });

  // ================================================================== SEQ-03 — la patience
  // S13 · « À 11 ans, il achète sa première action… le prix baisse… il vend… l'action continue de monter… il a vendu trop tôt. »
  SC(84.0, 101.3, false, c => {
    pill(c, 120, 160, "02 · LA PATIENCE", 84.1, { size: 30, bg: "#FFD23F" });
    txt(c, 120, 250, [[44, "À@84.1 11@84.5 ANS,", "m"], [80, "SA@85.58 PREMIÈRE@85.72 *ACTION.@86.1"]], { w: 900, out: 88.4 });
    txt(c, 120, 250, [[40, "POUR@86.98 LUI@87.0 ET@87.16 POUR@87.34 SA@87.48 SŒUR.@87.62", "m"]], { w: 900, style: "top:420px", out: 88.4 });
    // courbe illustrative : achat, baisse, petite remontée (vente), puis forte hausse
    const d = "M0 380 C 60 380, 90 400, 150 470 C 200 520, 240 520, 300 430 C 360 340, 420 300, 520 250 C 640 190, 760 140, 900 40 C 980 -10, 1100 -60, 1250 -120";
    courbe(c, 400, 430, 1250, 420, d, 85.6, 1, { etapes: [[85.6, 1.0, 100], [89.5, 0.9, 210], [92.6, 1.0, 330], [97.2, 1.8, 1250]] });
    pill(c, 1400, 900, "COURBE ILLUSTRATIVE", 85.8, { size: 22, bg: "#E2E1DC", fg: "#555", sfx: "texte" });
    const pt = (x, y, html, t0, coul, sfx) => { const e = bloc(c, x, y, `<div style="display:flex;align-items:center;gap:14px"><div style="width:30px;height:30px;border-radius:50%;background:${coul};border:5px solid #0B0B0B"></div><div class="t" style="font-size:40px;white-space:nowrap">${html}</div></div>`); son(t0, sfx); return anim(c, e, t0, { mode: "pop" }); };
    pt(385, 795, "ACHAT", 86.1, "#FFD23F", "pop");
    pt(535, 880, "<span style='color:#FF5A00'>↓</span> BAISSE", 89.7, "#FF5A00", "retour");
    txt(c, 1000, 300, [[54, "LE@90.64 JEUNE@90.8 WARREN@90.94 A@91.22 *PEUR.@91.36"]], { w: 800, out: 95.8 });
    pt(685, 845, "IL VEND !", 93.92, "#0B0B0B", "clic");
    txt(c, 1000, 400, [[40, "UN@94.48 TOUT@94.78 PETIT@94.9 GAIN.@95.06", "m"]], { w: 800, out: 95.8 });
    txt(c, 760, 180, [[54, "ET@95.96 ENSUITE…@96.08"], [80, "ÇA@97.14 *MONTE.@97.92"], [54, "BEAUCOUP@98.72 PLUS@98.94 HAUT.@99.14"]], { w: 900 });
    son(97.3, ["riser", 1.6]);
    pill(c, 1300, 470, "VENDU TROP TÔT", 100.36, { size: 54, bg: "#FF5A00", fg: "#fff", mode: "stamp", sfx: "boom" });
  });
  // S14 · « Il en tira une leçon pour toute sa vie : la richesse ne se gagne pas en courant. Elle se gagne en attendant. »
  SC(101.3, 108.8, true, c => {
    txt(c, 960, 150, [[44, "UNE@101.98 LEÇON@102.18 POUR@102.46 TOUTE@102.66 SA@102.84 VIE :@103.04", "m"]], { align: "center", w: 1800 });
    txt(c, 960, 280, [[70, "LA@103.78 RICHESSE@103.96 NE@104.28 SE@104.62 GAGNE@104.78 PAS@105.0 EN"], [130, "~COURANT.@105.52"]], { align: "center", w: 1800 });
    txt(c, 960, 560, [[70, "ELLE@106.48 SE@106.72 GAGNE@106.92 EN"], [150, "*ATTENDANT.@107.66"]], { align: "center", w: 1800, cls: "lum" });
    echo(c, 960, 640, "ATTENDANT.", 150, 107.8, { n: 2 });
    son(107.66, "boom");
  });
  // S15 · « Ne pas vendre dans la panique. Ne pas courir après le gain rapide. Laissez le temps travailler. »
  SC(108.8, 115.2, false, c => {
    const s = bloc(c, 1400, 260, I2.sablier(260), "color:#0B0B0B");
    anim(c, s, 109.0, { mode: "pop" });
    const h = s.querySelector(".haut"), b = s.querySelector(".bas");
    reg(c, t => { const k = P(t, 109.2, 5.8); h.style.transform = `scale(${(1 - 0.85 * k).toFixed(3)})`; h.style.transformOrigin = "50px 60px"; b.style.transform = `scale(${(0.15 + 0.85 * k).toFixed(3)})`; b.style.transformOrigin = "50px 124px"; });
    pill(c, 160, 260, "✕ VENDRE DANS LA PANIQUE", 109.4, { size: 50, bg: "#0B0B0B", fg: "#fff", mode: "left" });
    pill(c, 160, 420, "✕ COURIR APRÈS LE GAIN RAPIDE", 110.86, { size: 50, bg: "#0B0B0B", fg: "#fff", mode: "left" });
    pill(c, 160, 600, "✓ LAISSER LE TEMPS TRAVAILLER", 113.24, { size: 64, bg: "#FF5A00", fg: "#fff", mode: "left", sfx: "boom" });
    etincelle(c, 1340, 640, 80, 114.06);
  });

  // ================================================================== SEQ-04 — le maître
  // S16 · « Vers 19 ans, Buffett lit un livre qui va changer sa vie : L'Investisseur intelligent, de Benjamin Graham. »
  SC(115.2, 122.3, true, c => {
    pill(c, 120, 160, "03 · LE MAÎTRE", 115.3, { size: 30, bg: "#FFD23F" });
    txt(c, 120, 260, [[44, "VERS@115.28 19@115.74 ANS,", "m"], [80, "UN@117.08 *LIVRE@117.2 QUI@117.4 VA"], [80, "CHANGER@117.68 SA@118.06 VIE.@118.28"]], { w: 900 });
    const l = bloc(c, 1150, 190, `<div style="position:relative">${I2.livre(440)}<div class="t" style="position:absolute;left:120px;top:150px;width:280px;font-size:44px;color:#fff;line-height:1.1">L'INVESTISSEUR INTELLIGENT</div><div class="m" style="position:absolute;left:120px;top:440px;font-size:24px;color:#FFD23F">BENJAMIN GRAHAM</div></div>`);
    anim(c, l, 119.02, { mode: "pop", base: "rotate(-5deg)", float: 7 });
    son(119.02, "whoosh_court");
    etincelle(c, 1640, 220, 80, 119.6, "#FFD23F");
    txt(c, 120, 660, [[54, "DE@120.28 *BENJAMIN_GRAHAM.@120.92"]], { w: 900 });
  });
  // S17 · « Il décide d'aller étudier avec l'auteur lui-même, à l'université Columbia, à New York. »
  SC(122.3, 128.4, false, c => {
    const k = carte(c, "usa_newyork", { "840": "degrade" }, 122.3), v = K.usa_newyork.points;
    k.dessiner("840", 122.4, 0.8);
    lieu(k, "OMAHA", v.omaha[0], v.omaha[1], 122.9, { taille: 28, hauteur: 130 });
    k.trajet([v.omaha[0], v.omaha[1]], [v.newyork[0], v.newyork[1]], 123.4, 1.3, { courbe: 0.3 });
    k.camera(v.newyork[0], v.newyork[1], 124.5, 128.4, 1.1);
    lieu(k, "NEW YORK · COLUMBIA", v.newyork[0], v.newyork[1], 126.56, { important: true, gauche: true });
    txt(c, 100, 240, [[44, "IL@122.4 DÉCIDE@122.6 D'ALLER", "m"], [80, "*ÉTUDIER@123.36 AVEC"], [64, "L'AUTEUR@124.24 LUI-MÊME@124.76"]], { w: 620 });
    txt(c, 100, 640, [[40, "À@125.52 L'UNIVERSITÉ@125.86 COLUMBIA,@126.56 À@127.54 NEW@127.6 YORK.@127.72", "m"]], { w: 600 });
  });
  // S18 · « Une action, ce n'est pas un ticket de loto. C'est un morceau d'une vraie entreprise. »
  SC(128.4, 136.7, true, c => {
    txt(c, 960, 150, [[44, "GRAHAM@128.56 LUI@129.08 APPREND@129.4 UNE@129.7 IDÉE@129.96 SIMPLE.@130.12", "m"]], { align: "center", w: 1800 });
    txt(c, 960, 250, [[90, "UNE@131.22 *ACTION,@131.38"]], { align: "center", w: 1800 });
    const tk = bloc(c, 250, 470, `<div style="position:relative">${I2.ticket(560)}<div class="x" style="position:absolute;inset:0;opacity:0"><svg width="560" height="280"><path d="M40 30 L520 250 M520 30 L40 250" stroke="#FF5A00" stroke-width="18" stroke-linecap="round"/></svg></div></div>`);
    anim(c, tk, 132.68, { mode: "pop", base: "rotate(-5deg)" });
    son(132.68, "pop");
    const x = tk.querySelector(".x");
    reg(c, t => x.style.opacity = P(t, 133.6, 0.2));
    son(133.6, "glitch");
    pill(c, 290, 800, "PAS UN TICKET DE LOTO", 132.44, { size: 40, bg: "#2A2A2A", fg: "#fff" });
    const bq = bloc(c, 1120, 380, `<div class="carte" style="padding:40px;color:#0B0B0B">${I.boutique(420)}</div>`);
    anim(c, bq, 134.4, { mode: "pop", float: 6 });
    son(134.4, "pop");
    pill(c, 880, 860, "UN MORCEAU D'UNE VRAIE ENTREPRISE", 134.98, { size: 40, bg: "#FF5A00", fg: "#fff" });
  });
  // S19 · « Avant d'acheter, on regarde l'entreprise : ce qu'elle vend, ce qu'elle gagne, ce qu'elle vaut vraiment. Jamais trop cher. »
  SC(136.7, 145.9, false, c => {
    txt(c, 120, 160, [[44, "AVANT@137.76 D'ACHETER,", "m"], [90, "ON@138.84 *REGARDE@138.94 L'ENTREPRISE.@139.38"]], { w: 1700 });
    [["CE QU'ELLE VEND", 140.18], ["CE QU'ELLE GAGNE", 140.96], ["CE QU'ELLE VAUT VRAIMENT", 141.8]].forEach(([m, t0], i) => {
      const e = bloc(c, 160, 400 + i * 150, `<div class="carte" style="display:flex;align-items:center;gap:26px;padding:24px 34px;width:900px"><div style="width:54px;height:54px;border-radius:12px;background:${GR};display:flex;align-items:center;justify-content:center;color:#fff;font-family:AB;font-size:36px">✓</div><div class="t" style="font-size:46px">${m}</div></div>`);
      anim(c, e, t0, { mode: "left", float: 4 });
      son(t0, "clic");
    });
    pill(c, 1110, 520, "JAMAIS TROP CHER", 144.8, { size: 56, bg: "#0B0B0B", fg: "#FFD23F", mode: "stamp", sfx: "boom", base: "rotate(-6deg)" });
  });
  // S20 · « On garde une marge de sécurité, au cas où l'on se tromperait. »
  SC(145.9, 151.5, true, c => {
    txt(c, 120, 200, [[44, "ON@146.2 GARDE@146.36 UNE", "m"], [110, "*MARGE_DE@146.72"], [110, "*SÉCURITÉ.@147.2"]], { w: 1000, cls: "lum" });
    // barres : valeur réelle / prix payé, l'écart = marge
    const g = bloc(c, 1180, 230, `<div style="display:flex;align-items:flex-end;gap:60px;height:620px"><div style="text-align:center"><div class="b1" style="width:180px;height:0;background:${GR};border-radius:14px 14px 0 0"></div><div class="m" style="font-size:24px;color:#fff;margin-top:12px">VALEUR</div></div><div style="text-align:center"><div class="b2" style="width:180px;height:0;background:#fff;border-radius:14px 14px 0 0"></div><div class="m" style="font-size:24px;color:#fff;margin-top:12px">PRIX PAYÉ</div></div></div>`);
    const b1 = g.querySelector(".b1"), b2 = g.querySelector(".b2");
    reg(c, t => { b1.style.height = (520 * oC(P(t, 146.7, 0.8))).toFixed(0) + "px"; b2.style.height = (320 * oC(P(t, 147.3, 0.8))).toFixed(0) + "px"; });
    son(146.7, "whoosh_court");
    const bou = bloc(c, 1420, 250, I.bouclier(120));
    anim(c, bou, 147.9, { mode: "pop" });
    son(147.9, "scintille");
    txt(c, 120, 640, [[40, "AU@147.94 CAS@148.16 OÙ@148.28 L'ON@148.46 SE@148.56 TROMPERAIT.@148.7", "m"]], { w: 1000 });
  });
  // S21 · « Pour un commerçant, c'est du bon sens. Vous n'achèteriez pas une boutique sans regarder ses ventes. 70 ans. »
  SC(151.5, 158.1, false, c => {
    txt(c, 120, 160, [[44, "POUR@149.62 UN@149.88 COMMERÇANT,@150.0", "m"], [80, "C'EST@150.52 DU@150.58 *BON_SENS.@150.66"]], { w: 1000 });
    const bq = bloc(c, 140, 420, `<div class="carte" style="padding:40px;color:#0B0B0B">${I.boutique(380)}</div>`);
    anim(c, bq, 152.46, { mode: "up", float: 5 });
    son(152.46, "pop");
    const lp = bloc(c, 560, 400, `<div style="width:200px;height:200px;border-radius:50%;border:16px solid #0B0B0B;background:rgba(255,210,63,.25)"></div><div style="width:24px;height:130px;background:#0B0B0B;border-radius:12px;transform:translate(170px,-30px) rotate(-45deg)"></div>`);
    anim(c, lp, 153.32, { mode: "pop" });
    son(153.32, "whoosh_court");
    txt(c, 900, 470, [[44, "BUFFETT@154.74 APPLIQUERA@155.22 CETTE@155.7 RÈGLE@155.9 PENDANT", "m"]], { w: 900 });
    compteur(c, 900, 560, 70, 156.2, 0.9, { size: 260, suffixe: " ANS" });
  });

  // ================================================================== SEQ-05 — Berkshire Hathaway
  // S22 · « En 1956, de retour à Omaha, il lance un fonds d'investissement avec sa famille et quelques amis. Résultats excellents. »
  SC(158.1, 166.9, false, c => {
    pill(c, 120, 160, "04 · BERKSHIRE HATHAWAY", 158.2, { size: 30, bg: "#0B0B0B", fg: "#FFD23F" });
    txt(c, 120, 240, [[200, "*1956@158.76"]], { w: 900 });
    const k = carte(c, "usa_omaha", { "840": "degrade" }, 158.1), v = K.usa_omaha.points;
    k.dessiner("840", 158.2, 0.8);
    lieu(k, "OMAHA", v.omaha[0], v.omaha[1], 160.56, { important: true });
    txt(c, 120, 500, [[44, "IL@161.34 LANCE@161.4 UN", "m"], [54, "*FONDS@161.88"], [54, "D'INVESTISSEMENT@162.24"]], { w: 640 });
    pill(c, 130, 720, "SA FAMILLE", 163.62, { size: 40 });
    pill(c, 420, 720, "QUELQUES AMIS", 164.44, { size: 40, bg: "#FF8A00", fg: "#fff" });
    pill(c, 130, 830, "↑ RÉSULTATS EXCELLENTS", 165.96, { size: 40, bg: "#0B0B0B", fg: "#fff", sfx: "scintille" });
  });
  // S23 · « Au début des années 1960, il achète des actions d'une vieille usine textile en difficulté. Berkshire Hathaway. Il en prend le contrôle. »
  SC(166.9, 176.3, true, c => {
    txt(c, 120, 170, [[44, "AU@167.1 DÉBUT@167.44 DES@167.68 ANNÉES@167.88 1960,@168.0", "m"], [64, "UNE@170.2 VIEILLE@170.28 *USINE_TEXTILE@170.66"], [44, "EN@171.36 DIFFICULTÉ.@171.68", "m"]], { w: 1000 });
    const u = bloc(c, 1180, 180, I.usine(560), "color:#fff");
    trace(c, u, 170.3, 1.2);
    anim(c, u, 170.3, { mode: "fade", d: 0.3 });
    txt(c, 960, 600, [[130, "*BERKSHIRE_HATHAWAY.@172.94"]], { align: "center", w: 1900, cls: "lum" });
    son(172.94, "boom");
    pill(c, 760, 840, "IL EN PREND LE CONTRÔLE", 175.58, { size: 44, sfx: "clic" });
  });
  // S24 · « Il le dira lui-même plus tard, c'était une erreur. Le textile américain est en train de mourir. »
  SC(176.3, 181.6, false, c => {
    txt(c, 960, 200, [[44, "IL@176.56 LE@176.72 DIRA@176.88 LUI-MÊME@177.04 PLUS@177.44 TARD :", "m"], [140, "C'ÉTAIT@178.12 UNE@178.38 *ERREUR.@178.58"]], { align: "center", w: 1800 });
    son(178.58, "glitch");
    const u = bloc(c, 700, 560, I.usine(480), "color:#0B0B0B");
    anim(c, u, 176.4, { mode: "fade" });
    reg(c, t => u.style.filter = `grayscale(1) opacity(${(1 - 0.6 * P(t, 179.3, 1.6)).toFixed(2)})`);
    txt(c, 960, 960, [[40, "LE@179.28 TEXTILE@179.54 AMÉRICAIN@179.8 EST@180.4 EN@180.54 TRAIN@180.7 DE@180.78 MOURIR.@180.88", "m"]], { align: "center", w: 1800 });
  });
  // S25 · « Mais Buffett transforme cette erreur en machine… il utilise l'argent de Berkshire pour acheter d'autres entreprises. »
  SC(181.6, 190.0, true, c => {
    txt(c, 960, 140, [[64, "BUFFETT@181.86 TRANSFORME@182.4 L'ERREUR@183.26 EN@183.62 *MACHINE.@183.8"]], { align: "center", w: 1800 });
    const centre = bloc(c, 760, 430, `<div class="t" style="width:400px;height:180px;border-radius:26px;background:${GR};display:flex;align-items:center;justify-content:center;font-size:52px;color:#0B0B0B">BERKSHIRE</div>`);
    anim(c, centre, 184.3, { mode: "pop" });
    son(184.3, "pop");
    pill(c, 760, 300, "✕ TISSUS", 186.26, { size: 40, bg: "#2A2A2A", fg: "#9A9A9A" });
    const pos = [[160, 380], [160, 640], [1380, 380], [1380, 640], [760, 760]];
    pos.forEach(([x, y], i) => {
      const t0 = 188.48 + i * 0.18;
      const e = bloc(c, x, y, `<div class="vitre t" style="width:380px;height:150px;display:flex;align-items:center;justify-content:center;gap:18px;font-size:34px;color:#fff">${I.caisse(70, "#FFD23F")}ENTREPRISE</div>`);
      anim(c, e, t0, { mode: "pop", float: 5 });
      son(t0, "pop");
    });
    txt(c, 960, 960, [[40, "ACHETER@188.48 D'AUTRES@188.72 ENTREPRISES.@189.08", "m"]], { align: "center", w: 1800 });
  });
  // S26 · « Et surtout, des compagnies d'assurance. Pourquoi ? Les clients paient leurs primes aujourd'hui… les sinistres plus tard. »
  SC(190.0, 198.6, false, c => {
    txt(c, 960, 140, [[44, "ET@190.14 SURTOUT,@190.3", "m"], [100, "DES@190.9 *ASSURANCES.@191.02"], [64, "POURQUOI@192.62 ?"]], { align: "center", w: 1800 });
    const ligne = bloc(c, 200, 640, `<svg width="1520" height="60"><path class="tr" pathLength="1" d="M10 30 H1500" stroke="#0B0B0B" stroke-width="8"/><path d="M1480 12 L1510 30 L1480 48" fill="none" stroke="#0B0B0B" stroke-width="8"/></svg>`);
    trace(c, ligne, 193.8, 1.0);
    const a = bloc(c, 200, 470, `<div class="carte" style="padding:24px 30px;text-align:center"><div class="m" style="font-size:24px;color:#555">AUJOURD'HUI</div><div class="t" style="font-size:44px;margin-top:8px">LES PRIMES <span class="g">ENTRENT</span></div></div>`);
    anim(c, a, 195.2, { mode: "pop" });
    son(195.2, "caisse");
    const b = bloc(c, 1160, 470, `<div class="carte" style="padding:24px 30px;text-align:center"><div class="m" style="font-size:24px;color:#555">PLUS TARD</div><div class="t" style="font-size:44px;margin-top:8px">LES SINISTRES SORTENT</div></div>`);
    anim(c, b, 197.86, { mode: "pop" });
    son(197.86, "pop");
    I.piece && [0, 1, 2].forEach(i => { const p = bloc(c, 260 + i * 70, 720, I.piece(60)); anim(c, p, 195.5 + i * 0.12, { mode: "pop" }); });
  });
  // S27 · « Entre les deux, l'assureur garde une grosse somme qu'il peut investir. Buffett appelle cela le float. Le carburant de tout son empire. »
  SC(198.6, 208.0, true, c => {
    txt(c, 120, 160, [[44, "ENTRE@198.8 LES@199.1 DEUX,", "m"], [70, "UNE@200.42 *GROSSE_SOMME@200.6"], [70, "À@201.58 INVESTIR.@201.92"]], { w: 900 });
    const r = bloc(c, 1150, 180, `<div style="width:420px;height:560px;border:10px solid #fff;border-radius:30px;position:relative;overflow:hidden"><div class="rem" style="position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(0deg,#FF5A00,#FFD23F)"></div></div>`);
    anim(c, r, 199.2, { mode: "pop" });
    const rem = r.querySelector(".rem");
    reg(c, t => rem.style.height = (85 * oC(P(t, 199.4, 2.4))).toFixed(1) + "%");
    son(199.4, ["riser", 2.0]);
    txt(c, 120, 560, [[44, "BUFFETT@202.96 APPELLE@203.42 CELA@203.68 LE", "m"], [180, "*FLOAT.@204.36"]], { w: 900, cls: "lum" });
    echo(c, 120, 600, "FLOAT.", 180, 204.5, { align: "left", w: 900, n: 2 });
    son(204.36, "boom");
    pill(c, 1170, 800, "LE CARBURANT DE L'EMPIRE", 205.64, { size: 40 });
  });
  // S28 · « L'usine textile a fermé. Le nom, lui, est devenu l'un des plus grands groupes du monde. »
  SC(208.0, 213.4, false, c => {
    txt(c, 120, 180, [[44, "L'USINE@208.26 TEXTILE@208.48 A@208.88 FERMÉ.@209.04", "m"], [70, "LE@209.8 NOM,@209.92 LUI,@210.12 EST@210.58 DEVENU"], [100, "L'UN@210.96 DES@211.06 *PLUS_GRANDS@211.18"], [100, "*GROUPES@211.78 DU@212.28 MONDE.@212.48"]], { w: 1000 });
    photo(c, "b17.jpg", 1150, 200, 640, 480, 209.5, { rot: 3 });
    etincelle(c, 1760, 230, 80, 211.4);
  });

  // ================================================================== SEQ-06 — Charlie Munger
  // S29 · « Un homme va faire évoluer sa méthode : Charlie Munger, son associé et ami de toujours. »
  SC(213.4, 220.0, true, c => {
    pill(c, 120, 160, "05 · CHARLIE MUNGER", 213.5, { size: 30, bg: "#FFD23F" });
    txt(c, 960, 230, [[44, "UN@213.54 HOMME@213.74 VA@213.92 FAIRE@214.06 ÉVOLUER@214.2 SA@214.54 MÉTHODE.@214.7", "m"]], { align: "center", w: 1800 });
    const duo = (x, nom, t0, gr) => { const e = bloc(c, x, 380, `<div class="vitre" style="width:460px;padding:40px;display:flex;flex-direction:column;align-items:center;gap:22px">${I2.personne(160, gr ? "#FF8A00" : "#fff")}<div class="t" style="font-size:48px;color:#fff">${nom}</div></div>`); son(t0, "pop"); return anim(c, e, t0, { mode: "pop", float: 6 }); };
    duo(380, "WARREN BUFFETT", 214.9, false);
    duo(1080, "CHARLIE MUNGER", 215.4, true);
    const lien = bloc(c, 850, 520, `<div class="t g" style="font-size:120px">+</div>`);
    anim(c, lien, 216.5, { mode: "pop" });
    txt(c, 960, 840, [[54, "SON@216.5 *ASSOCIÉ@216.62 ET@217.14 AMI@217.3 DE@217.58 TOUJOURS.@217.74"]], { align: "center", w: 1800 });
  });
  // S30 · « Une entreprise formidable à un prix correct plutôt qu'une entreprise moyenne à un prix formidable. »
  SC(220.0, 225.3, false, c => {
    txt(c, 960, 130, [[44, "MUNGER@218.5 LUI@218.96 RÉPÈTE@219.08 :", "m"]], { align: "center", w: 1800 });
    const bal = bloc(c, 760, 300, I.balance(400), "color:#0B0B0B");
    anim(c, bal, 220.1, { mode: "fade" });
    const fl = bal.querySelector(".fleau");
    reg(c, t => fl.style.transform = `rotate(${(-10 * ioC(P(t, 224.0, 0.8))).toFixed(1)}deg)`);
    son(224.0, "clic");
    const a = bloc(c, 100, 580, `<div class="carte" style="width:760px;padding:30px 34px;outline:8px solid #FF8A00"><div class="t" style="font-size:48px">UNE ENTREPRISE <span class="g">FORMIDABLE</span></div><div class="m" style="font-size:28px;color:#555;margin-top:10px">À UN PRIX CORRECT</div></div>`);
    anim(c, a, 220.68, { mode: "left" });
    son(220.68, "pop");
    const b = bloc(c, 1000, 580, `<div class="carte" style="width:740px;padding:30px 34px;opacity:.75"><div class="t" style="font-size:48px">UNE ENTREPRISE MOYENNE</div><div class="m" style="font-size:28px;color:#555;margin-top:10px">À UN PRIX FORMIDABLE</div></div>`);
    anim(c, b, 223.56, { mode: "right" });
    son(223.56, "pop");
    pill(c, 360, 830, "✓ MIEUX", 224.4, { size: 40, bg: "#FF5A00", fg: "#fff" });
  });
  // S31 · « En 1972, Berkshire achète See's Candies, un fabricant de chocolats en Californie. Pas une affaire bon marché. »
  SC(225.3, 233.9, false, c => {
    const k = carte(c, "usa_omaha", { "840": "jaune" }, 225.3), v = K.usa_omaha.points;
    k.dessiner("840", 225.4, 0.8);
    lieu(k, "CALIFORNIE", v.californie[0], v.californie[1], 231.16, { important: true });
    txt(c, 100, 200, [[180, "*1972@226.18"], [44, "BERKSHIRE@227.34 ACHÈTE", "m"], [96, "SEE'S@228.32 CANDIES.@228.82"]], { w: 700 });
    const ch = bloc(c, 110, 640, `<div class="carte" style="padding:24px 30px;display:flex;align-items:center;gap:24px">${I2.chocolats(160)}<div class="t" style="font-size:36px">CHOCOLATS</div></div>`);
    anim(c, ch, 230.04, { mode: "pop", float: 5 });
    son(230.04, "pop");
    pill(c, 110, 880, "PAS BON MARCHÉ", 232.94, { size: 40, bg: "#0B0B0B", fg: "#FFD23F" });
  });
  // S32 · « Mais See's a quelque chose de rare. Des clients fidèles, qui acceptent de payer un peu plus cher chaque année, parce qu'ils aiment la marque. »
  SC(233.9, 241.8, true, c => {
    txt(c, 960, 140, [[44, "MAIS@234.24 SEE'S@234.52 A@234.92 QUELQUE@235.22 CHOSE@235.4 DE", "m"], [110, "*RARE.@235.78"]], { align: "center", w: 1800 });
    const cl = bloc(c, 200, 420, `<div style="display:flex;gap:30px">${[0, 1, 2, 3].map(i => `<div class="cl" style="opacity:0">${I2.personne(130, "#fff")}</div>`).join("")}</div>`);
    const cls = cl.querySelectorAll(".cl");
    reg(c, t => cls.forEach((e, i) => { const k = P(t, 236.8 + i * 0.12, 0.35); e.style.opacity = k; e.style.transform = `scale(${oB(k).toFixed(3)})`; }));
    son(236.8, "pop");
    const co = bloc(c, 330, 300, I2.coeur(90));
    anim(c, co, 241.06, { mode: "pop", float: 8 });
    son(241.06, "bloop");
    pill(c, 200, 620, "CLIENTS FIDÈLES", 237.1, { size: 44 });
    // étiquette de prix qui monte chaque année
    const prix = bloc(c, 1150, 330, `<div style="display:flex;align-items:flex-end;gap:26px">${[0, 1, 2, 3].map(i => `<div style="text-align:center"><div class="pb" style="width:110px;height:0;background:${GR};border-radius:10px 10px 0 0"></div><div class="m" style="font-size:20px;color:#BDBDBD;margin-top:8px">AN ${i + 1}</div></div>`).join("")}</div>`);
    const pbs = prix.querySelectorAll(".pb");
    reg(c, t => pbs.forEach((b, i) => b.style.height = ((180 + i * 70) * oC(P(t, 238.7 + i * 0.25, 0.5))).toFixed(0) + "px"));
    [0, 1, 2, 3].forEach(i => son(238.7 + i * 0.25, "pop"));
    pill(c, 1150, 840, "UN PEU PLUS CHER CHAQUE ANNÉE", 239.8, { size: 34, bg: "#FF5A00", fg: "#fff" });
  });
  // S33 · « Plus tard, Buffett investit massivement dans Coca-Cola. Une marque forte, un produit simple, des clients qui reviennent. »
  SC(241.8, 250.3, false, c => {
    txt(c, 120, 160, [[44, "PLUS@241.88 TARD,@242.16 BUFFETT@242.74 INVESTIT", "m"], [80, "*MASSIVEMENT@243.34 DANS"], [110, "COCA-COLA.@244.08"]], { w: 1000 });
    const bt = bloc(c, 1400, 160, I2.bouteille(420, "#7A2E12"));
    anim(c, bt, 244.08, { mode: "pop", float: 7 });
    son(244.08, "bloop");
    etincelle(c, 1650, 210, 70, 244.4);
    pill(c, 120, 640, "UNE MARQUE FORTE", 246.46, { size: 46 });
    pill(c, 520, 760, "UN PRODUIT SIMPLE", 247.6, { size: 46, bg: "#FF8A00", fg: "#fff" });
    pill(c, 920, 880, "DES CLIENTS QUI REVIENNENT", 248.76, { size: 46, bg: "#0B0B0B", fg: "#fff" });
  });
  // S34 · « Vous voyez le point commun ? Ce n'est pas la technologie. C'est la confiance du client. »
  SC(250.3, 257.3, true, c => {
    txt(c, 960, 170, [[64, "LE@250.92 POINT@251.04 COMMUN@251.14 ?"]], { align: "center", w: 1800 });
    txt(c, 960, 320, [[44, "CE@252.06 N'EST@252.38 PAS@252.54 LA", "m"], [110, "~TECHNOLOGIE.@253.12"]], { align: "center", w: 1800, out: 254.4 });
    txt(c, 960, 360, [[64, "C'EST@253.66 LA"], [170, "*CONFIANCE@254.76"], [90, "DU@255.26 CLIENT.@256.04"]], { align: "center", w: 1800, cls: "lum" });
    echo(c, 960, 460, "CONFIANCE", 170, 254.9, { n: 2 });
    son(254.76, "boom");
    arc(c, 254.8);
  });
  // S35 · « Munger est mort en 2023, à 99 ans. Buffett a dit que Berkshire n'aurait jamais été ce qu'elle est sans lui. »
  SC(257.3, 264.9, true, c => {
    txt(c, 960, 220, [[64, "CHARLIE@257.72 MUNGER"], [44, "2023@258.72 · 99@259.7 ANS", "m"]], { align: "center", w: 1800 });
    const q = bloc(c, 360, 470, `<div class="vitre" style="width:1200px;padding:46px 56px"><div class="t" style="font-size:110px;line-height:.6;color:#FF8A00">“</div><div class="t" style="font-size:56px;color:#fff;line-height:1.15">BERKSHIRE N'AURAIT JAMAIS ÉTÉ CE QU'ELLE EST <span class="g">SANS LUI.</span></div><div class="m" style="font-size:26px;color:#BDBDBD;margin-top:18px">— WARREN BUFFETT (IDÉE RÉSUMÉE)</div></div>`);
    anim(c, q, 260.86, { mode: "up" });
    son(260.86, "whoosh_court");
  });

  // ================================================================== SEQ-07 — une vie simple
  // S36 · « Le plus surprenant chez Buffett, c'est peut-être sa vie. La même maison à Omaha, achetée à la fin des années 1950. »
  SC(264.9, 273.9, false, c => {
    pill(c, 120, 160, "06 · UNE VIE SIMPLE", 265.0, { size: 30, bg: "#0B0B0B", fg: "#FFD23F" });
    txt(c, 120, 250, [[44, "LE@265.48 PLUS@265.74 SURPRENANT,", "m"], [100, "*SA_VIE.@268.06"]], { w: 900 });
    const m = bloc(c, 140, 540, `<div class="carte" style="padding:34px;display:flex;align-items:center;gap:30px;color:#0B0B0B">${I2.maison(220)}<div><div class="t" style="font-size:44px">LA MÊME MAISON</div><div class="m" style="font-size:26px;color:#555;margin-top:8px">OMAHA · FIN DES ANNÉES 1950</div></div></div>`);
    trace(c, m, 270.5, 0.9);
    anim(c, m, 270.5, { mode: "up", float: 5 });
    son(270.5, "pop");
    photo(c, "b18.jpg", 1180, 200, 560, 560, 266.8, { rot: 3 });
    pill(c, 1240, 820, "PENDANT DES DÉCENNIES", 269.64, { size: 34 });
  });
  // S37 · « Il mange simplement, il se méfie du luxe. Il dépense peu et réinvestit presque tout. »
  SC(273.9, 279.8, true, c => {
    pill(c, 200, 260, "MANGE SIMPLEMENT", 274.6, { size: 56, bg: "#2A2A2A", fg: "#fff", mode: "left" });
    pill(c, 200, 400, "SE MÉFIE DU LUXE", 275.68, { size: 56, bg: "#2A2A2A", fg: "#fff", mode: "left" });
    pill(c, 200, 540, "DÉPENSE PEU", 277.12, { size: 56, bg: "#2A2A2A", fg: "#fff", mode: "left" });
    pill(c, 160, 710, "RÉINVESTIT PRESQUE TOUT", 278.08, { size: 60, bg: "#FF5A00", fg: "#fff", mode: "stamp", sfx: "boom" });
    photo(c, "b09.jpg", 1300, 160, 440, 690, 274.2, { rot: 2 });
  });
  // S38 · « Ce qu'il fait de sa fortune : promis d'en donner l'immense majorité… des milliards à des fondations, Gates, ses enfants. »
  SC(279.8, 291.3, false, c => {
    txt(c, 120, 150, [[44, "ET@279.96 PUIS,@280.22 SA@281.38 FORTUNE.@281.5", "m"], [80, "PROMIS@282.76 D'EN@283.0 DONNER"], [110, "*L'IMMENSE_MAJORITÉ.@283.62"]], { w: 1700 });
    const j = bloc(c, 160, 520, `<div style="width:560px"><div class="m" style="font-size:24px;color:#555;margin-bottom:10px">SA FORTUNE</div><div style="height:90px;border:6px solid #0B0B0B;border-radius:20px;overflow:hidden"><div class="rem" style="height:100%;width:100%;background:${GR}"></div></div></div>`);
    anim(c, j, 283.0, { mode: "up" });
    const rem = j.querySelector(".rem");
    reg(c, t => rem.style.width = (100 - 85 * oC(P(t, 286.24, 3.5))).toFixed(1) + "%");
    son(286.24, ["riser", 2.5]);
    [["FONDATION BILL ET MELINDA GATES", 288.74], ["FONDATIONS DE SES ENFANTS", 290.06]].forEach(([n, t0], i) => {
      const e = bloc(c, 900, 470 + i * 200, `<div class="carte" style="width:880px;padding:28px 34px;display:flex;align-items:center;gap:24px">${I2.coeur(60)}<div class="t" style="font-size:40px">${n}</div></div>`);
      anim(c, e, t0, { mode: "right", float: 4 });
      son(t0, "pop");
    });
    pill(c, 160, 700, "DES MILLIARDS VERSÉS", 286.62, { size: 40, bg: "#0B0B0B", fg: "#FFD23F" });
  });
  // S39 · « Avec Bill Gates, il a lancé un appel aux milliardaires, le Giving Pledge : donner au moins la moitié de leur fortune. »
  SC(291.3, 298.5, true, c => {
    txt(c, 960, 140, [[44, "AVEC@291.6 BILL@291.76 GATES,@291.94 UN@292.9 APPEL@292.98 AUX@293.2 MILLIARDAIRES :", "m"]], { align: "center", w: 1800 });
    txt(c, 960, 240, [[160, "*GIVING_PLEDGE@294.2"]], { align: "center", w: 1900, cls: "lum" });
    son(294.2, "boom");
    const dm = bloc(c, 760, 520, `<svg width="400" height="400" viewBox="0 0 300 300"><circle cx="150" cy="150" r="120" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="40"/><circle class="arc" cx="150" cy="150" r="120" fill="none" stroke="#FF8A00" stroke-width="40" pathLength="1" stroke-dasharray="0 1" transform="rotate(-90 150 150)"/><text x="150" y="168" text-anchor="middle" font-family="AB" font-size="56" fill="#fff">≥ 1/2</text></svg>`);
    anim(c, dm, 295.9, { mode: "pop" });
    const ar = dm.querySelector(".arc");
    reg(c, t => ar.setAttribute("stroke-dasharray", `${(0.5 * oC(P(t, 296.3, 0.9))).toFixed(3)} 1`));
    son(296.3, "scintille");
    txt(c, 960, 950, [[40, "DONNER@296.06 AU@296.26 MOINS@296.58 LA@296.8 MOITIÉ@296.94 DE@297.22 LEUR@297.3 FORTUNE.@297.4", "m"]], { align: "center", w: 1800 });
  });
  // S40 · « Pour Buffett, l'argent était un outil. Pas un trophée. »
  SC(298.5, 303.5, true, c => {
    video(c, "b", 160, 160, 230, 760, 428, 298.6, { rot: -2, legende: "ENTRETIEN · MAISON-BLANCHE, 2011" });
    txt(c, 1000, 250, [[44, "POUR@298.86 BUFFETT,", "m"], [80, "L'ARGENT@299.86 ÉTAIT"], [120, "UN@300.52 *OUTIL.@300.7"], [80, "PAS@301.84 UN@301.98 ~TROPHÉE.@302.12"]], { w: 880, cls: "lum" });
  });

  // ================================================================== SEQ-08 — la succession
  // S41 · « Un grand bâtisseur se juge aussi à ce qui se passe après lui… mai 2025… 1er janvier 2026, Greg Abel… Buffett reste président quelques mois, puis se retire. »
  SC(303.5, 322.0, false, c => {
    pill(c, 120, 160, "07 · LA SUCCESSION", 303.6, { size: 30, bg: "#FFD23F" });
    txt(c, 120, 250, [[44, "UN@303.9 GRAND@304.1 BÂTISSEUR@304.34 SE@305.02 JUGE@305.26 AUSSI", "m"], [70, "À@305.96 CE@306.24 QUI@306.26 SE@306.38 PASSE@306.44 *APRÈS_LUI.@306.54"]], { w: 1700, out: 307.3 });
    txt(c, 120, 250, [[70, "IL@307.68 A@308.12 *PRÉPARÉ@308.24 SA@308.58 SORTIE.@308.7"]], { w: 1700, style: "top:250px", t0: 309.5 });
    const fr = bloc(c, 150, 610, `<svg width="1620" height="60"><path class="tr" pathLength="1" d="M10 30 H1610" stroke="#0B0B0B" stroke-width="8"/></svg>`);
    trace(c, fr, 309.6, 11);
    const jal = (x, date, html, t0, fort) => {
      const e = bloc(c, x, 470, `<div style="width:420px;text-align:center"><div class="t" style="font-size:42px;${fort ? "" : "color:#0B0B0B"}">${fort ? `<span class="g">${date}</span>` : date}</div><div style="width:34px;height:34px;border-radius:50%;background:${fort ? "#FF5A00" : "#0B0B0B"};margin:44px auto 30px;border:6px solid #F6F6F3;box-shadow:0 0 0 5px ${fort ? "#FF5A00" : "#0B0B0B"}"></div><div class="carte m" style="font-size:24px;padding:16px 18px;letter-spacing:1px;line-height:1.35">${html}</div></div>`);
      son(t0, "pop");
      return anim(c, e, t0, { mode: "pop" });
    };
    jal(120, "MAI 2025", "IL ANNONCE QU'IL VA PASSER LA MAIN", 310.48);
    jal(720, "1ER JANV. 2026", "GREG ABEL DEVIENT DIRECTEUR GÉNÉRAL", 314.52, true);
    jal(1320, "2026", "BUFFETT RESTE PRÉSIDENT QUELQUES MOIS, PUIS SE RETIRE", 319.22);
  });
  // S42 · « Quand sa mort est annoncée, l'action bouge à peine. Selon la presse financière, léger recul, sans panique. »
  SC(322.0, 331.2, true, c => {
    txt(c, 120, 160, [[44, "QUAND@322.3 SA@322.6 MORT@322.78 EST@322.96 ANNONCÉE,", "m"], [80, "L'ACTION@325.36 BERKSHIRE"], [110, "*BOUGE_À_PEINE.@326.12"]], { w: 1700 });
    const d = "M0 140 C 120 130, 220 150, 340 135 C 460 120, 560 140, 680 130 C 740 125, 770 170, 820 165 C 900 158, 1000 150, 1100 152 C 1200 154, 1300 140, 1400 145";
    courbe(c, 260, 560, 1400, 260, d, 325.5, 3.5, { axe: "rgba(255,255,255,.2)" });
    pill(c, 1040, 860, "COURBE ILLUSTRATIVE", 325.6, { size: 22, bg: "#2A2A2A", fg: "#9A9A9A", sfx: "texte" });
    pill(c, 260, 860, "SELON LA PRESSE FINANCIÈRE", 327.5, { size: 30, bg: "#2A2A2A", fg: "#fff" });
    pill(c, 940, 470, "LÉGER RECUL · SANS PANIQUE", 329.12, { size: 40 });
  });
  // S43 · « C'est peut-être la plus belle preuve de son travail. L'entreprise ne dépendait plus de lui. »
  SC(331.2, 336.4, false, c => {
    video(c, "c", 160, 1180, 220, 640, 360, 331.3, { rot: 3, legende: "ENTRETIEN · MAISON-BLANCHE, 2011" });
    txt(c, 120, 220, [[44, "LA@331.94 PLUS@332.06 BELLE@332.18 PREUVE@332.44 DE@332.72 SON@332.82 TRAVAIL :", "m"], [80, "L'ENTREPRISE@333.92"], [110, "*NE_DÉPENDAIT@334.58"], [110, "*PLUS_DE_LUI.@335.16"]], { w: 1050 });
    etincelle(c, 1180, 230, 80, 335.4);
  });

  // ================================================================== SEQ-09 — les leçons pour vous
  // S44 · « Alors vous, entrepreneur à Kinshasa, à Lubumbashi ou ailleurs, que retenir de Warren Buffett ? »
  SC(336.4, 343.0, false, c => {
    pill(c, 120, 160, "08 · ET VOUS ?", 336.5, { size: 30, bg: "#0B0B0B", fg: "#FFD23F" });
    const k = carte(c, "rdc_villes", { "180": "degrade" }, 336.4), v = K.rdc_villes.points;
    k.dessiner("180", 336.6, 1.0);
    drap(k, "cd", 1640, 230, 76, 337.2);
    lieu(k, "KINSHASA", v.kinshasa[0], v.kinshasa[1], 339.02, { important: true });
    lieu(k, "LUBUMBASHI", v.lubumbashi[0], v.lubumbashi[1], 339.96, { gauche: true });
    pill(c, 1500, 960, "… OU AILLEURS", 340.8, { size: 30, bg: "#FFD23F" });
    txt(c, 120, 260, [[44, "ALORS@336.68 VOUS,", "m"], [90, "*ENTREPRENEUR@338.1"], [64, "QUE@341.66 RETENIR@341.7 DE"], [64, "WARREN@342.12 BUFFETT@342.28 ?"]], { w: 950 });
  });
  // S45 · « Première règle, la patience… un petit bénéfice réinvesti chaque mois pendant des années finit par devenir énorme. L'effet boule de neige. »
  SC(343.0, 356.9, true, c => {
    pill(c, 120, 140, "RÈGLE 1", 343.4, { size: 34 });
    txt(c, 120, 220, [[120, "LA@344.72 *PATIENCE.@344.88"]], { w: 1100, cls: "lum" });
    txt(c, 120, 400, [[44, "VOTRE@345.8 BOUTIQUE@346.02 NE@346.36 DEVIENDRA@346.52 PAS@346.9 GRANDE@347.14 EN@347.48 3@347.72 MOIS.@347.9", "m"]], { w: 1700 });
    // barres qui grandissent de plus en plus vite (illustration, sans chiffre)
    const n = 16;
    const g = bloc(c, 160, 480, `<div style="display:flex;align-items:flex-end;gap:14px;height:420px">${Array.from({ length: n }, () => `<div class="bb" style="width:52px;height:0;background:${GR};border-radius:8px 8px 0 0"></div>`).join("")}</div>`);
    const bbs = g.querySelectorAll(".bb");
    reg(c, t => bbs.forEach((b, i) => b.style.height = (14 * Math.pow(1.22, i) * oC(P(t, 349.4 + i * 0.28, 0.4))).toFixed(0) + "px"));
    for (let i = 0; i < n; i += 3) son(349.4 + i * 0.28, "pop");
    txt(c, 160, 940, [[36, "UN@348.88 PETIT@349.08 BÉNÉFICE,@349.44 RÉINVESTI@350.56 CHAQUE@351.52 MOIS,@351.72 FINIT@352.82 PAR@353.52 DEVENIR@353.68 ÉNORME.@354.04", "m"]], { w: 1700 });
    const bo = bloc(c, 1460, 560, I2.boule(120));
    reg(c, t => { const k = oC(P(t, 355.0, 1.6)); bo.style.opacity = P(t, 354.9, 0.2); bo.style.transform = `translateX(${(-200 + 200 * k).toFixed(1)}px) rotate(${(k * 360).toFixed(0)}deg) scale(${(0.6 + 2.2 * k).toFixed(3)})`; });
    son(355.0, ["riser", 1.4]);
    pill(c, 1240, 860, "L'EFFET BOULE DE NEIGE", 355.58, { size: 40, bg: "#FF5A00", fg: "#fff" });
  });
  // S46 · « Deuxième règle, connaissez votre business… est-ce que je la comprends vraiment ? »
  SC(356.9, 369.4, false, c => {
    pill(c, 120, 140, "RÈGLE 2", 357.18, { size: 34, bg: "#0B0B0B", fg: "#FFD23F" });
    txt(c, 120, 220, [[110, "*CONNAISSEZ@358.48"], [110, "VOTRE@358.96 BUSINESS.@359.3"]], { w: 1700 });
    txt(c, 120, 480, [[40, "BUFFETT@360.22 N'INVESTISSAIT@360.7 QUE@361.44 DANS@361.7 CE@361.92 QU'IL@362.06 COMPRENAIT.@362.18", "m"]], { w: 1700 });
    const q = bloc(c, 160, 600, `<div class="carte" style="width:1600px;padding:34px 40px;display:flex;gap:30px;align-items:center"><div style="color:#0B0B0B">${I.bulle(90)}</div><div class="q t" style="font-size:54px;min-height:60px"></div></div>`);
    anim(c, q, 363.12, { mode: "up" });
    const qq = q.querySelector(".q"), phrase = "EST-CE QUE JE LA COMPRENDS VRAIMENT ?";
    reg(c, t => qq.textContent = phrase.slice(0, Math.floor(phrase.length * P(t, 366.9, 2.0))));
    son(366.9, ["frappe", 2.0]);
    txt(c, 160, 860, [[36, "AVANT@363.12 DE@363.36 VOUS@363.52 LANCER@363.58 PARCE@365.02 QU'UN@365.28 AMI@365.46 Y@365.6 GAGNE@365.68 DE@366.04 L'ARGENT…@366.2", "m"]], { w: 1700 });
  });
  // S47 · « Troisième règle, la confiance du client vaut plus que tout. See's Candies, Coca-Cola : des marques que les clients aiment. »
  SC(369.4, 379.4, true, c => {
    pill(c, 120, 140, "RÈGLE 3", 369.64, { size: 34 });
    txt(c, 120, 220, [[110, "LA@370.58 *CONFIANCE@370.66"], [80, "DU@371.14 CLIENT@371.5 VAUT@371.86 PLUS@372.2 QUE@372.64 TOUT.@372.86"]], { w: 1700, cls: "lum" });
    const a = bloc(c, 300, 560, `<div class="vitre" style="padding:34px;display:flex;align-items:center;gap:26px">${I2.chocolats(150)}<div class="t" style="font-size:40px;color:#fff">SEE'S CANDIES</div></div>`);
    anim(c, a, 373.86, { mode: "pop", float: 5 });
    son(373.86, "pop");
    const b = bloc(c, 1060, 540, `<div class="vitre" style="padding:24px 34px;display:flex;align-items:center;gap:26px">${I2.bouteille(170, "#7A2E12")}<div class="t" style="font-size:40px;color:#fff">COCA-COLA</div></div>`);
    anim(c, b, 375.1, { mode: "pop", float: 5 });
    son(375.1, "pop");
    [0, 1, 2, 3, 4].forEach(i => { const h = bloc(c, 600 + i * 170, 840, I2.coeur(70)); anim(c, h, 376.82 + i * 0.12, { mode: "pop", float: 6 }); son(376.82 + i * 0.12, "bloop"); });
  });
  // S48 · « Votre marque, c'est votre réputation, votre image, la façon dont vous présentez ce que vous vendez. 20 ans / 5 minutes. »
  SC(379.4, 390.4, false, c => {
    txt(c, 120, 150, [[96, "VOTRE@379.64 *MARQUE,@379.84"]], { w: 1000 });
    pill(c, 130, 320, "VOTRE RÉPUTATION", 380.5, { size: 44 });
    pill(c, 130, 430, "VOTRE IMAGE", 381.56, { size: 44, bg: "#FF8A00", fg: "#fff" });
    pill(c, 130, 540, "VOTRE PRÉSENTATION", 383.0, { size: 44, bg: "#0B0B0B", fg: "#fff" });
    const prod = bloc(c, 1240, 140, `<div class="carte" style="width:480px;height:470px;padding:20px;border-radius:24px"><div style="width:440px;height:330px;border-radius:14px;overflow:hidden;position:relative"><img class="im" src="${IMG("produit_jus.jpg")}" style="width:100%;height:100%;object-fit:contain;background:#fff"><div class="pl" style="position:absolute;left:170px;top:115px;opacity:0">${I.play(100)}</div></div><div class="lb t" style="font-size:40px;margin-top:22px;color:#9A9A9A">BRUT</div></div>`);
    anim(c, prod, 381.0, { mode: "up", float: 5 });
    const im = prod.querySelector(".im"), pl = prod.querySelector(".pl"), lb = prod.querySelector(".lb");
    reg(c, t => { const k = P(t, 383.6, 0.5); im.style.filter = `grayscale(${(1 - k).toFixed(2)})`; pl.style.opacity = k; lb.innerHTML = k > 0.5 ? `<span class="g">MIS EN VALEUR</span>` : "BRUT"; });
    son(383.6, "scintille");
    const q = bloc(c, 130, 700, `<div style="display:flex;gap:40px;align-items:center"><div class="carte" style="padding:24px 34px;text-align:center"><div class="t" style="font-size:80px"><span class="g">20 ANS</span></div><div class="m" style="font-size:24px;color:#555">POUR BÂTIR UNE RÉPUTATION</div></div><div class="carte" style="padding:24px 34px;text-align:center;outline:8px solid #FF5A00"><div class="t" style="font-size:80px">5 MIN</div><div class="m" style="font-size:24px;color:#555">POUR LA DÉTRUIRE</div></div></div>`);
    anim(c, q, 385.16, { mode: "up" });
    son(385.16, "whoosh_court");
    son(388.52, "glitch");
  });
  // S49 · « Quatrième règle, vivez en dessous de vos moyens et réinvestissez. Le premier client de votre argent, c'est votre propre entreprise. »
  SC(390.4, 398.2, true, c => {
    pill(c, 120, 140, "RÈGLE 4", 390.66, { size: 34 });
    txt(c, 120, 220, [[90, "VIVEZ@391.7 EN-DESSOUS@392.04 DE@392.86 VOS@393.14 MOYENS"], [110, "*RÉINVESTISSEZ.@393.9"]], { w: 1700, cls: "lum" });
    const cy = bloc(c, 1300, 420, `<svg width="320" height="320" viewBox="0 0 100 100"><path class="tr" pathLength="1" d="M50 10 A40 40 0 1 1 15 30" stroke="#FF8A00" stroke-width="8"/><path d="M8 20 L16 34 L28 24" fill="none" stroke="#FF8A00" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
    trace(c, cy, 393.9, 0.9);
    reg(c, t => cy.style.transform = `rotate(${(P(t, 394.8, 3.4) * 360).toFixed(0)}deg)`);
    txt(c, 120, 560, [[44, "LE@395.2 PREMIER@395.38 CLIENT@395.62 DE@395.9 VOTRE@396.04 ARGENT,", "m"], [80, "C'EST@396.54 VOTRE@396.94 *PROPRE_ENTREPRISE.@397.14"]], { w: 1150 });
    const bq = bloc(c, 1390, 510, `<div style="color:#fff">${I.boutique(150)}</div>`);
    anim(c, bq, 397.14, { mode: "pop" });
    son(397.14, "bloop");
  });

  // ================================================================== SEQ-10 — récapitulatif et appel à l'action
  // S50 · « Récapitulons. Un : la patience. Deux : comprendre. Trois : la confiance. Quatre : vivre simplement et réinvestir. »
  SC(398.2, 415.0, true, c => {
    txt(c, 120, 140, [[96, "*RÉCAPITULONS.@398.6"]], { w: 1700 });
    son(398.6, "boom");
    const R = [
      ["1", "LA PATIENCE", "On ne vend pas dans la panique, on laisse le temps travailler.", 399.46],
      ["2", "COMPRENDRE", "On achète, ou on lance, seulement ce que l'on comprend.", 403.64],
      ["3", "LA CONFIANCE", "La confiance du client est le vrai trésor d'une entreprise.", 407.82],
      ["4", "RÉINVESTIR", "On vit simplement, et on réinvestit.", 411.94],
    ];
    R.forEach(([n, ti, de, t0], i) => {
      const e = bloc(c, 120 + (i % 2) * 860, 340 + Math.floor(i / 2) * 330, `<div style="width:800px;height:290px;border-radius:26px;background:rgba(255,255,255,.06);border:3px solid ${i === 3 ? "#FF8A00" : "rgba(255,255,255,.25)"};padding:30px 34px;display:flex;gap:28px"><div class="t" style="font-size:150px;line-height:.9"><span class="g">${n}</span></div><div><div class="t" style="font-size:52px;color:#fff">${ti}</div><div class="m" style="font-size:24px;color:#BDBDBD;margin-top:16px;letter-spacing:1px;line-height:1.4;text-transform:none">${de}</div></div></div>`);
      anim(c, e, t0, { mode: "pop", float: 4 });
      son(t0, "pop");
    });
  });
  // S51 · « Warren Buffett est parti à 96 ans. Une entreprise géante, une fortune promise aux autres, et surtout des règles simples, à la portée de tous. »
  SC(415.0, 425.2, true, c => {
    photo(c, "b01.jpg", 100, 180, 960, 540, 415.1, { zoom: [1.0, 1.08], bord: 0 });
    txt(c, 1120, 200, [[90, "WARREN@415.24"], [90, "*BUFFETT@415.62"], [44, "1930@416.22 –@416.5 2026@416.76", "m"]], { w: 760, cls: "lum" });
    pill(c, 1120, 520, "UNE ENTREPRISE GÉANTE", 418.54, { size: 31, bg: "#2A2A2A", fg: "#fff" });
    pill(c, 1120, 620, "UNE FORTUNE PROMISE AUX AUTRES", 420.0, { size: 31, bg: "#2A2A2A", fg: "#fff" });
    pill(c, 1120, 720, "DES RÈGLES SIMPLES, POUR TOUS", 421.56, { size: 31, bg: "#FF5A00", fg: "#fff" });
    etincelle(c, 1800, 240, 80, 422.7, "#FFD23F");
  });
  // S52 · « Et vous, quelle règle de Buffett allez-vous appliquer dès cette semaine ? Dites-le-nous en commentaire. »
  SC(425.2, 430.0, false, c => {
    txt(c, 960, 140, [[44, "ET@425.36 VOUS,@425.5 DITES-LE-NOUS@428.52 EN", "m"], [96, "*COMMENTAIRE@429.14"]], { align: "center", w: 1800 });
    const com = bloc(c, 360, 450, `<div class="carte" style="width:1200px;padding:34px 40px;border-radius:26px;display:flex;gap:30px;align-items:flex-start"><div style="width:90px;height:90px;border-radius:50%;background:${GR};flex:none"></div><div style="flex:1"><div class="m" style="font-size:24px;color:#555">AJOUTER UN COMMENTAIRE…</div><div class="q t" style="font-size:52px;margin-top:14px;min-height:60px"></div><div style="height:3px;background:#0B0B0B;margin-top:16px"></div></div></div>`);
    anim(c, com, 425.6, { mode: "up" });
    const q = com.querySelector(".q"), phrase = "QUELLE RÈGLE ALLEZ-VOUS APPLIQUER CETTE SEMAINE ?";
    reg(c, t => q.textContent = phrase.slice(0, Math.floor(phrase.length * P(t, 426.0, 2.0))));
    son(426.0, ["frappe", 2.0]);
    ["1", "2", "3", "4"].forEach((n, i) => pill(c, 640 + i * 170, 780, n, 428.2 + i * 0.12, { size: 50, bg: i % 2 ? "#0B0B0B" : "#FFD23F", fg: i % 2 ? "#fff" : "#0B0B0B" }));
  });
  // S53 · « Si cette vidéo vous a appris quelque chose, abonnez-vous à LUKOJI. Chaque semaine, une histoire de business et une leçon pour la vôtre. »
  SC(430.0, 437.3, false, c => {
    txt(c, 960, 170, [[44, "SI@430.24 CETTE@430.38 VIDÉO@430.54 VOUS@430.74 A@430.86 APPRIS@431.0 QUELQUE@431.16 CHOSE,", "m"]], { align: "center", w: 1800 });
    const logo = bloc(c, 560, 250, `<img src="${B}/medias/_logo_noir.png" style="width:800px">`);
    anim(c, logo, 431.4, { mode: "pop" });
    const bt = bloc(c, 760, 500, `<div class="t" style="width:400px;padding:28px 0;text-align:center;border-radius:999px;background:#FF0000;color:#fff;font-size:44px">S'ABONNER</div>`);
    anim(c, bt, 431.92, { mode: "pop" });
    const btn = bt.firstChild;
    reg(c, t => { const ok = t > 432.62; btn.style.background = ok ? "#E5E5E0" : "#FF0000"; btn.style.color = ok ? "#0B0B0B" : "#fff"; btn.textContent = ok ? "✓ ABONNÉ" : "S'ABONNER"; });
    const cur = bloc(c, 0, 0, curseur);
    reg(c, t => { const k = ioC(P(t, 431.8, 0.7)); cur.style.opacity = P(t, 431.8, 0.15); cur.style.transform = `translate(${lerp(1400, 1050, k).toFixed(1)}px,${lerp(900, 580, k).toFixed(1)}px) scale(${t > 432.58 && t < 432.7 ? 0.85 : 1})`; });
    son(432.62, "clic");
    son(432.68, "scintille");
    txt(c, 960, 700, [[44, "CHAQUE@433.52 SEMAINE,@433.72", "m"], [64, "UNE@434.44 *HISTOIRE_DE_BUSINESS@434.58"], [64, "ET@435.26 UNE@435.74 LEÇON@435.88 POUR@436.24 LA@436.6 *VÔTRE.@436.7"]], { align: "center", w: 1800 });
  });
  // S54 · « Et si vous voulez que votre marque inspire confiance, écrivez-nous en message privé… »
  SC(437.3, 444.9, true, c => {
    const prod = bloc(c, 160, 230, `<div class="carte" style="width:440px;height:520px;padding:20px;border-radius:24px"><div class="ims" style="width:400px;height:380px;border-radius:14px;overflow:hidden;position:relative;background:#fff">${["produit_serum.jpg", "produit_lotion.jpg", "produit_telephone.jpg"].map((f, i) => `<img class="im${i}" src="${IMG(f)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:${i ? 0 : 1}">`).join("")}<div class="pl" style="position:absolute;left:150px;top:140px;opacity:0">${I.play(100)}</div></div><div class="lb t" style="font-size:40px;margin-top:22px;color:#9A9A9A">BRUT</div></div>`);
    anim(c, prod, 437.5, { mode: "up" });
    const ims = [0, 1, 2].map(i => prod.querySelector(".im" + i));
    reg(c, t => ims.forEach((m, i) => { const k = i === 0 ? 1 : P(t, 438.54 + 2.0 * i, 0.4); m.style.opacity = (i === 2 ? k : Math.min(k, 1 - P(t, 438.54 + 2.0 * (i + 1), 0.4))).toFixed(3); }));
    [1, 2].forEach(i => son(438.54 + 2.0 * i, "whoosh_court"));
    const im = prod.querySelector(".ims"), pl = prod.querySelector(".pl"), lb = prod.querySelector(".lb");
    reg(c, t => { const k = P(t, 438.54, 0.5); im.style.filter = `grayscale(${(1 - k).toFixed(2)})`; pl.style.opacity = k; lb.innerHTML = k > 0.5 ? `<span class="g">CONFIANCE</span>` : "BRUT"; });
    son(438.54, "scintille");
    txt(c, 740, 230, [[44, "ET@437.48 SI@437.56 VOUS@437.64 VOULEZ@437.76 QUE@437.92 VOTRE@438.0 MARQUE", "m"], [70, "INSPIRE@438.54 *CONFIANCE…@439.1"]], { w: 1100 });
    const msg = bloc(c, 740, 470, `<div style="display:flex;align-items:center;gap:24px;background:#fff;border-radius:30px;padding:26px 34px;width:1000px"><div style="color:#0B0B0B">${I.bulle(80)}</div><div class="t" style="font-size:52px;color:#0B0B0B">ÉCRIVEZ-NOUS <span class="g">EN MESSAGE PRIVÉ</span></div></div>`);
    anim(c, msg, 440.24, { mode: "pop" });
    son(440.24, "notif");
    txt(c, 740, 680, [[44, "NOUS@441.94 CRÉONS@442.04 DES@442.28 *VIDÉOS@442.4", "m"], [44, "QUI@442.64 DONNENT@442.82 DE@443.1 LA@443.18 VALEUR@443.26 À@443.54 CE@443.88 QUE@443.98 VOUS@444.04 VENDEZ.@444.14", "m"]], { w: 1100 });
  });
  // S55 · « À la semaine prochaine. »
  SC(444.9, 446.6, true, c => {
    txt(c, 960, 420, [[110, "À@445.0 LA@445.18 SEMAINE@445.26 *PROCHAINE.@445.38"]], { align: "center", w: 1800, cls: "lum" });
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
