// Short n° 6 « Votre page Facebook, c'est votre vitrine » — animation verticale 1080 × 1920, déterministe.
// window.LK(t) dessine l'état exact de l'image à l'instant t (secondes), calé sur la voix off (transcription mot à mot).
// Même moteur et même charte que les Shorts précédents. Modèle de motion design : combinaison des deux références
// envoyées par l'utilisateur (Kolize par 1600.agency + mise à jour du Programme Partenaire YouTube) ; la page
// Facebook est reconstituée d'après les captures de la page LUKOJI (mode sombre).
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

  // ------------------------------------------------------------------ style propre au Short n° 6
  // Modèle : combinaison des deux références de l'utilisateur.
  //  - Kolize (1600.agency) : fond crème, titres en minuscules qui arrivent mot à mot dans un flou, mot-clé dans une
  //    pastille de couleur, écrans « flash » d'une seule couleur, frise à trois étapes qui se cochent, avatars ronds.
  //  - Programme Partenaire YouTube : pastilles noires avec icône, astérisque rouge, pastille date, bouton + curseur,
  //    pièces en relief, scènes inversées en noir.
  document.head.insertAdjacentHTML("beforeend", `<style>
body{background:#F4EFE6}
#fond{background:radial-gradient(120% 80% at 50% 0%,#FBF8F2 0%,#F4EFE6 60%,#EDE6DA 100%)}
#douce{background:radial-gradient(closest-side,rgba(255,150,40,.20),rgba(255,150,40,0))}
.k{font-family:'Inter Display','Inter',sans-serif;font-weight:900;text-transform:none;letter-spacing:-3px;line-height:1.04}
.hl{background:#FF5A00;color:#fff!important;border-radius:22px;padding:0 18px 6px;-webkit-text-fill-color:#fff}
.hlg{background:#D8D2C4;color:#6B6458!important;border-radius:22px;padding:0 18px 6px}
.pn{position:absolute;display:flex;align-items:center;gap:16px;background:#0B0B0B;color:#fff;border-radius:999px;padding:0 30px 0 14px;height:76px;font-family:'Inter';font-weight:700;font-size:32px;white-space:nowrap;box-shadow:0 16px 40px rgba(11,11,11,.22)}
.pc{position:absolute;display:flex;align-items:center;gap:14px;background:#EFE7D8;color:#2A2520;border-radius:999px;padding:0 30px 0 12px;height:74px;font-family:'Inter';font-weight:700;font-size:31px;white-space:nowrap;box-shadow:0 10px 28px rgba(60,40,10,.14)}
.ic{width:50px;height:50px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}
.fb{font-family:'Inter',sans-serif;color:#E4E6EB}
.fb .gr{color:#B0B3B8}
</style>`);
  const CHK = (bg = "#FF5A00", d = 50) => `<span class="ic" style="width:${d}px;height:${d}px;background:${bg}"><svg width="${d * .5}" height="${d * .5}" viewBox="0 0 24 24"><path d="M4 12.5 L10 18 L20 6" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  const CROIX = (d = 50) => `<span class="ic" style="width:${d}px;height:${d}px;background:#E8212E"><svg width="${d * .44}" height="${d * .44}" viewBox="0 0 24 24"><path d="M5 5 L19 19 M19 5 L5 19" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg></span>`;
  const AST = `<span style="color:#E8212E;font-size:64px;font-weight:900;line-height:0;position:relative;top:14px">*</span>`;
  const CAL = `<svg width="34" height="34" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M3 10 H21 M8 3 V7 M16 3 V7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  const FBLOGO = d => `<img src="${IMG("facebook.jpg")}" style="width:${d}px;height:${d}px;border-radius:50%">`;
  // personnage plat (avatar rond façon Kolize, sans photo)
  const PERS = (peau = "#8A5A3B", habit = "#FF8A00", fond = "#F3D9B8", d = 150) => `<svg width="${d}" height="${d}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${fond}"/><clipPath id="c${d}${peau.slice(1)}${habit.slice(1)}"><circle cx="50" cy="50" r="50"/></clipPath><g clip-path="url(#c${d}${peau.slice(1)}${habit.slice(1)})"><path d="M14 104 C14 74 30 64 50 64 C70 64 86 74 86 104 Z" fill="${habit}"/><rect x="43" y="52" width="14" height="16" rx="6" fill="${peau}"/><ellipse cx="50" cy="40" rx="17" ry="19" fill="${peau}"/><path d="M33 36 C33 22 42 18 50 18 C60 18 68 23 67 36 C62 30 52 28 33 36 Z" fill="#1E1611"/></g></svg>`;
  // icônes Facebook (mode sombre)
  const ICO = {
    tag: `<svg width="30" height="30" viewBox="0 0 24 24"><path d="M3 12 L12 3 H21 V12 L12 21 Z" fill="none" stroke="#B0B3B8" stroke-width="2.2" stroke-linejoin="round"/><circle cx="16.5" cy="7.5" r="1.8" fill="#B0B3B8"/></svg>`,
    pin: `<svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 22 C12 22 4 14 4 9 A8 8 0 0 1 20 9 C20 14 12 22 12 22 Z" fill="none" stroke="#B0B3B8" stroke-width="2.2"/><circle cx="12" cy="9" r="3" fill="#B0B3B8"/></svg>`,
    tel: `<svg width="30" height="30" viewBox="0 0 24 24"><path d="M5 3 H9 L11 8 L8.5 9.5 A11 11 0 0 0 14.5 15.5 L16 13 L21 15 V19 A2 2 0 0 1 19 21 A17 17 0 0 1 3 5 A2 2 0 0 1 5 3 Z" fill="#B0B3B8"/></svg>`,
    msg: `<svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 3 C6.5 3 2.5 7 2.5 11.8 C2.5 14.5 3.8 16.8 6 18.3 V22 L9.4 20.1 C10.2 20.3 11.1 20.4 12 20.4 C17.5 20.4 21.5 16.5 21.5 11.8 C21.5 7 17.5 3 12 3 Z" fill="#fff"/></svg>`,
  };

  // page Facebook (mode sombre), d'après les captures de la page LUKOJI ; chaque élément existe en version
  // « abandonnée » (.av) et « soignée » (.ap) pour pouvoir passer de l'une à l'autre
  function pageFB(w) {
    const iw = w - 40;
    const cell = Math.floor((iw - 8) / 3);
    return `<div class="a fb cont" style="left:0;top:0;width:${iw}px;background:#242526;padding-bottom:60px">
      <div style="height:46px;display:flex;align-items:center;justify-content:space-between;padding:0 34px;font-size:20px;font-weight:600"><span>06:55</span><span>▮▮▮ 85</span></div>
      <div style="position:relative;height:210px;background:#3A3B3C;overflow:hidden">
        <div class="av a" style="inset:0;background:repeating-linear-gradient(115deg,#3F3B36 0 22px,#47423B 22px 44px)"></div>
        <div class="ap a" style="inset:0;background:#0B0B0B;display:flex;align-items:center;justify-content:center;opacity:0"><img src="${B}/../../../../brand/originals/horizontal_blanc_transparent_2800x800.png" style="width:62%"></div>
      </div>
      <div class="avatar a" style="left:22px;top:150px;width:176px;height:176px;border-radius:50%;border:7px solid #242526;overflow:hidden;background:#555">
        <div class="av a" style="inset:-20px;background:radial-gradient(circle at 45% 40%,#C9B59A 0 22%,#7E6E5E 40%,#4D4740 70%);filter:blur(9px)"></div>
        <img class="ap a" src="${IMG("avatar_symbole_blanc_fond_noir_1000.png")}" style="left:0;top:0;width:100%;height:100%;opacity:0">
        <div class="visage a" style="inset:0;opacity:0">${PERS("#7A4B2E", "#FF8A00", "#F3D9B8", 162)}</div>
      </div>
      <div style="padding:${176 - 100 + 26}px 26px 0">
        <div style="position:relative;height:56px"><div class="av a" style="font-size:42px;font-weight:800">Ma Boutique</div><div class="ap a" style="font-size:42px;font-weight:800;opacity:0">LUKOJI</div></div>
        <div style="position:relative;height:84px;margin-top:6px"><div class="av a gr" style="font-size:23px">Page · Boutique</div>
          <div class="ap a" style="font-size:24px;line-height:1.35;opacity:0">Vidéos explicatives · motion design.<br><span class="gr">Innover · Créer · Impacter.</span></div></div>
        <div class="bouton" style="margin-top:14px;height:66px;border-radius:12px;background:#3A3B3C;display:flex;align-items:center;justify-content:center;gap:12px;font-size:25px;font-weight:700">${ICO.msg}<span>Envoyer un message</span></div>
        <div style="height:2px;background:#3A3B3C;margin:26px -26px 22px"></div>
        <div style="font-size:31px;font-weight:800;margin-bottom:12px">Détails</div>
        ${[["tag", "Prix : —", "Vidéos · motion design"], ["pin", "Adresse : —", "Kinshasa, RDC"], ["tel", "Téléphone : —", "+243 ··· ··· ···"]].map(([i, a, b], n) => `
        <div class="ligne l${n}" style="position:relative;height:66px;display:flex;align-items:center;gap:20px">${ICO[i]}
          <div style="position:relative;flex:1;height:40px"><div class="av a gr" style="font-size:25px;font-style:italic">${a}</div><div class="ap a" style="font-size:26px;opacity:0">${b}</div></div>
          <div class="marque a" style="right:0;top:8px;opacity:0">${CROIX(46)}</div></div>`).join("")}
        <div style="height:2px;background:#3A3B3C;margin:20px -26px 22px"></div>
        <div style="font-size:31px;font-weight:800;margin-bottom:16px">Publications</div>
        <div style="position:relative;height:${2 * cell + 8}px">
          <div class="av a vieux" style="left:0;top:0;right:0;border-radius:14px;background:#3A3B3C;padding:16px">
            <div style="display:flex;gap:14px;align-items:center"><div style="width:54px;height:54px;border-radius:50%;background:radial-gradient(circle,#9C8C7A,#4D4740);filter:blur(3px)"></div>
              <div><div style="font-size:23px;font-weight:700">Ma Boutique</div><div class="gr" style="font-size:20px">il y a 6 mois · 🌐︎</div></div></div>
            <div style="margin-top:14px;height:${2 * cell - 110}px;border-radius:10px;background:repeating-linear-gradient(115deg,#4A4540 0 18px,#524C46 18px 36px)"></div></div>
          ${[1, 2, 3, 4, 5, 6].map(i => `<img class="ap a post" src="${IMG(`post${i}.jpg`)}" style="left:${((i - 1) % 3) * (cell + 4)}px;top:${Math.floor((i - 1) / 3) * (cell + 4)}px;width:${cell}px;height:${cell}px;object-fit:cover;opacity:0">`).join("")}
        </div>
      </div></div>`;
  }
  function telFB(parent, x, y, w, h) {
    const t = telephone(parent, x, y, w, h, pageFB(w));
    t.querySelector(".ecran").style.background = "#242526";
    return t;
  }
  // état de la page : k = 0 abandonnée → 1 soignée (élément par élément)
  function etat(tel, sel, k) {
    tel.querySelectorAll(sel).forEach(z => {
      const av = z.classList.contains("av") ? [z] : z.querySelectorAll(":scope > .av, :scope .av");
      const ap = z.classList.contains("ap") ? [z] : z.querySelectorAll(":scope > .ap, :scope .ap");
      av.forEach(e => e.style.opacity = 1 - k);
      ap.forEach(e => { e.style.opacity = k; e.style.filter = k > 0 && k < 1 ? `blur(${((1 - k) * 8).toFixed(1)}px)` : "none"; });
    });
  }
  // poussière qui flotte
  const poussiere = (parent, n, c = "rgba(120,100,80,.5)") => [...Array(n)].map(() => add(parent, `<div class="a" data-x="${Math.round(rnd() * 1080)}" data-y="${Math.round(200 + rnd() * 1700)}" data-v="${(0.3 + rnd()).toFixed(2)}" style="left:0;top:0;width:${4 + Math.round(rnd() * 7)}px;height:${4 + Math.round(rnd() * 7)}px;border-radius:50%;background:${c}"></div>`));
  function poussiereR(ps, t, k = 1) {
    ps.forEach((p, i) => {
      const v = +p.dataset.v;
      p.style.transform = `translate(${(+p.dataset.x + 30 * Math.sin(t * v + i)).toFixed(1)}px,${(+p.dataset.y - 40 * t * v % 400).toFixed(1)}px)`;
      p.style.opacity = (k * (0.4 + 0.4 * Math.sin(t * 1.7 + i))).toFixed(2);
    });
  }
  // vitrine de boutique (SVG) : la vitre est couverte d'une couche de saleté (#sale)
  const VITRINE = `<svg width="760" height="700" viewBox="0 0 760 700">
    <rect x="20" y="150" width="720" height="540" rx="10" fill="#E9DFCF" stroke="#2A2520" stroke-width="8"/>
    <rect x="70" y="20" width="620" height="96" rx="14" fill="#0B0B0B"/><text x="380" y="86" text-anchor="middle" font-family="Inter Display" font-weight="900" font-size="54" fill="#fff" letter-spacing="6">BOUTIQUE</text>
    ${[...Array(10)].map((_, i) => `<path d="M${20 + i * 72} 130 H${92 + i * 72} V190 A36 36 0 0 1 ${20 + i * 72} 190 Z" fill="${i % 2 ? "#FFF6EA" : "#FF6A00"}" stroke="#2A2520" stroke-width="5"/>`).join("")}
    <rect x="60" y="250" width="420" height="390" rx="8" fill="#BFDCE0" stroke="#2A2520" stroke-width="7"/>
    <rect x="110" y="470" width="90" height="140" rx="10" fill="#FFB020"/><rect x="225" y="430" width="100" height="180" rx="12" fill="#FF6A00"/><rect x="350" y="500" width="90" height="110" rx="10" fill="#0B0B0B"/>
    <path d="M90 290 L170 290 M90 320 L130 320" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".8"/>
    <rect x="520" y="250" width="180" height="440" rx="8" fill="#6E4B32" stroke="#2A2520" stroke-width="7"/><circle cx="545" cy="480" r="9" fill="#FFD23F"/>
    <rect x="545" y="300" width="130" height="58" rx="8" fill="#fff" stroke="#2A2520" stroke-width="4"/><text x="610" y="340" text-anchor="middle" font-family="Inter" font-weight="800" font-size="26" fill="#2A2520">OUVERT</text>
    <g id="sale"><rect x="60" y="250" width="420" height="390" rx="8" fill="#7D6E5A" opacity=".78"/>
      ${[...Array(26)].map(() => `<circle cx="${Math.round(80 + rnd() * 380)}" cy="${Math.round(270 + rnd() * 350)}" r="${Math.round(6 + rnd() * 26)}" fill="#5A4E40" opacity="${(0.3 + rnd() * 0.5).toFixed(2)}"/>`).join("")}
      <path d="M70 260 L150 330 M470 270 L400 360 M65 600 L160 520" stroke="#E9DFCF" stroke-width="3" opacity=".7"/></g>
  </svg>`;

  // ================================================================== S1 — la vitrine sale (0 → 5,95 s), fond crème
  const s1 = scene("s1");
  const p1 = poussiere(s1, 22);
  const s1a = bloc(s1, 240, [[84, [["Personne", 0.0], ["n'entre", 0.66]]], [84, [["dans", 0.9], ["une", 1.04], ["boutique", 1.22]]], [84, [["à", 1.58], ["la", 1.7], ["vitrine", 1.82], ["sale.", 2.18, "hlg"]]]], "k");
  const vit1 = add(s1, `<div class="a" style="left:160px;top:700px">${VITRINE}</div>`);
  const ast1 = add(s1, `<div class="pn" style="left:600px;top:1440px">${AST}<span>personne n'entre</span></div>`);
  const s1b = bloc(s1, 240, [[84, [["Votre", 3.14], ["vitrine,", 3.32]]], [84, [["aujourd'hui,", 3.68]]], [84, [["c'est", 4.5], ["votre", 4.62], ["page.", 4.78, "hl"]]]], "k");
  const tel1 = telFB(s1, 300, 1460, 480, 1000);
  const fb1 = add(s1, `<div class="a" style="left:740px;top:1330px">${FBLOGO(130)}</div>`);
  function S1(t) {
    if (!montre(s1, t, 0, 5.98)) return;
    poussiereR(p1, t);
    motsR(s1a, t);
    sortie(s1a.d, P(t, 2.95, 0.22));
    const kv = P(t, 0.3, 0.6);
    // la vitrine sale arrive, puis rapetisse et s'efface quand « votre page » remplace la boutique
    const kq = ioC(P(t, 3.2, 0.9));
    vit1.style.opacity = kv * (1 - P(t, 3.7, 0.4));
    vit1.style.transform = `translateY(${((1 - oC(kv)) * 120 - kq * 260).toFixed(1)}px) scale(${(1 - 0.45 * kq).toFixed(3)})`;
    pop(ast1, P(t, 2.18, 0.35), "rotate(-3deg)");
    ast1.style.opacity = Math.min(1, P(t, 2.18, 0.2) * 2) * (1 - P(t, 3.0, 0.2));
    motsR(s1b, t);
    const kt = P(t, 3.9, 0.6);
    tel1.style.opacity = P(t, 3.85, 0.2);
    tel1.style.transform = `translateY(${(-(oC(kt)) * 780).toFixed(1)}px) rotate(${(-6 * (1 - oC(kt)) + 1.2 * Math.sin(t)).toFixed(2)}deg)`;
    pop(fb1, P(t, 4.78, 0.4), `rotate(${(8 * Math.sin(t * 2)).toFixed(1)}deg)`);
    fb1.style.left = 740 + "px"; fb1.style.top = (1330 - 780 * oC(kt)) + "px";
    sortie(s1, P(t, 5.75, 0.22));
  }

  // ================================================================== S2 — une vitrine abandonnée (5,95 → 9,45 s), fond sombre
  const s2 = scene("s2");
  const p2 = poussiere(s2, 34, "rgba(230,210,180,.55)");
  const TOILE = `<svg width="330" height="330" viewBox="0 0 100 100" style="opacity:.7"><g fill="none" stroke="#E9DFCF" stroke-width=".9">${[0, 15, 30, 45, 60, 75, 90].map(a => `<path d="M0 0 L${(100 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(100 * Math.sin(a * Math.PI / 180)).toFixed(1)}"/>`).join("")}${[18, 34, 52, 72].map(r => `<path d="${[0, 15, 30, 45, 60, 75, 90].map((a, i) => `${i ? "Q" + ((r - 6) * Math.cos((a - 7.5) * Math.PI / 180)).toFixed(1) + " " + ((r - 6) * Math.sin((a - 7.5) * Math.PI / 180)).toFixed(1) + " " : "M"}${(r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(r * Math.sin(a * Math.PI / 180)).toFixed(1)}`).join(" ")}"/>`).join("")}</g></svg>`;
  const toile2 = add(s2, `<div class="a" style="right:-10px;top:150px;transform:scaleX(-1)">${TOILE}</div>`);
  const toile2b = add(s2, `<div class="a" style="left:-10px;bottom:-10px;transform:scaleY(-1)">${TOILE}</div>`);
  const s2a = bloc(s2, 300, [[66, [["Et", 6.22], ["beaucoup", 6.36], ["de", 6.8], ["pages", 7.02]]], [66, [["ressemblent", 7.32], ["à", 7.84], ["une", 7.9]]]], "k");
  const s2b = bloc(s2, 1340, [[130, [["vitrine", 8.0]]], [130, [["abandonnée.", 8.34, "g"]]]], "k lum");
  const pile2 = [0, 1, 2].map(i => add(s2, `<div class="a" style="left:${300 + (i - 1) * 150}px;top:${600 + Math.abs(i - 1) * 50}px;width:330px;height:560px;border-radius:30px;background:#242526;border:6px solid #3A3B3C;overflow:hidden;filter:grayscale(1)">
    <div style="height:150px;background:repeating-linear-gradient(115deg,#3F3B36 0 18px,#47423B 18px 36px)"></div>
    <div style="width:110px;height:110px;border-radius:50%;margin:-55px 0 0 20px;border:5px solid #242526;background:radial-gradient(circle,#9C8C7A,#4D4740);filter:blur(4px)"></div>
    <div style="margin:22px 20px;height:22px;width:180px;border-radius:11px;background:#3A3B3C"></div><div style="margin:0 20px;height:16px;width:120px;border-radius:8px;background:#3A3B3C"></div>
    <div style="margin:30px 20px 0;height:170px;border-radius:14px;background:#3A3B3C"></div></div>`));
  function S2(t) {
    if (!montre(s2, t, 5.9, 9.48)) return;
    s2.style.opacity = P(t, 5.9, 0.15);
    poussiereR(p2, t);
    motsR(s2a, t);
    motsR(s2b, t, 0.5, 60, 24);
    toile2.style.opacity = toile2b.style.opacity = P(t, 8.3, 0.5);
    pile2.forEach((c, i) => entree(c, P(t, 7.02 + i * 0.12, 0.45), `rotate(${(i - 1) * 9 + Math.sin(t + i) * 1.5}deg)`, 160));
    sortie(s2, P(t, 9.25, 0.22));
  }

  // ================================================================== S3 — l'état des lieux (9,45 → 15,9 s), fond crème
  const s3 = scene("s3");
  const tel3 = telFB(s3, 240, 520, 600, 1250);
  const mots3 = [["Photo floue.", 10.04, 11.0], ["Il y a 6 mois.", 11.3, 13.6], ["Aucun prix.", 13.66, 14.45], ["Aucun numéro.", 14.48, 99]].map(([x, a, b]) => ({ el: add(s3, `<div class="a t k" style="top:250px;font-size:104px">${x.replace(/(\S+\.)$/, '<span class="hl">$1</span>')}</div>`), a, b }));
  const pil3 = [
    add(s3, `<div class="pn" style="left:60px;top:860px">${CROIX(50)}<span>photo floue</span></div>`),
    add(s3, `<div class="pn" style="left:500px;top:1640px;background:#fff;color:#0B0B0B;border:4px solid #0B0B0B">${AST}<span style="display:flex;gap:12px;align-items:center"><span class="ic" style="background:#0B0B0B">${CAL}</span>il y a 6 mois</span></div>`),
    add(s3, `<div class="pn" style="left:620px;top:1040px">${CROIX(50)}<span>aucun prix</span></div>`),
    add(s3, `<div class="pn" style="left:600px;top:1190px">${CROIX(50)}<span>aucun numéro</span></div>`),
  ];
  function S3(t) {
    if (!montre(s3, t, 9.4, 15.92)) return;
    s3.style.opacity = P(t, 9.4, 0.15);
    mots3.forEach(({ el, a, b }) => { const k = P(t, a - 0.1, 0.35); el.style.display = k > 0 && t < b + 0.3 ? "block" : "none"; entree(el, k, "", 40); if (t > b) sortie(el, P(t, b, 0.25)); });
    entree(tel3, P(t, 9.45, 0.5), `rotate(${(1.5 * Math.sin(t * 0.9)).toFixed(2)}deg)`, 300);
    const cont = tel3.querySelector(".cont");
    // la caméra du téléphone suit ce qui est dit : en haut (photo), puis vers la publication, puis les détails
    const sc = lerp(0, 330, ioC(P(t, 11.2, 0.6))) - lerp(0, 150, ioC(P(t, 13.4, 0.5)));
    cont.style.transform = `translateY(${(-sc).toFixed(1)}px)`;
    const av = tel3.querySelector(".avatar");
    av.style.transform = `translateX(${(t > 10.4 && t < 10.9 ? 6 * Math.sin(t * 60) : 0).toFixed(1)}px)`;
    pop(pil3[0], P(t, 10.4, 0.35), "rotate(-3deg)");
    pop(pil3[1], P(t, 12.62, 0.35), "rotate(2deg)");
    tel3.querySelector(".vieux").style.boxShadow = t > 12.62 ? `0 0 0 ${(6 * P(t, 12.62, 0.2)).toFixed(1)}px #FF5A00` : "none";
    pop(pil3[2], P(t, 13.98, 0.35), "rotate(-2deg)");
    pop(pil3[3], P(t, 14.76, 0.35), "rotate(2deg)");
    tel3.querySelectorAll(".marque").forEach((m, i) => pop(m, P(t, [13.98, 999, 14.76][i], 0.3)));
    sortie(s3, P(t, 15.7, 0.22));
  }

  // ================================================================== S4 — le client passe (15,9 → 20,05 s), fond crème
  const s4 = scene("s4");
  const s4a = bloc(s4, 240, [[78, [["Le", 16.0], ["client", 16.16], ["se", 16.4], ["demande", 16.58]]]], "k");
  const cli4 = add(s4, `<div class="a" style="left:120px;top:1260px">${PERS("#6B4129", "#2D6CDF", "#DCE7F7", 260)}</div>`);
  const bul4 = add(s4, `<div class="a" style="left:120px;top:440px;width:840px;border-radius:48px;background:#fff;box-shadow:0 30px 70px rgba(60,40,10,.18);padding:50px 50px 56px">
    <div class="m" style="font-size:26px;color:#9A8F80;margin-bottom:16px">LE CLIENT</div>
    <div id="q4" class="k" style="font-size:80px;color:#0B0B0B;text-align:left"></div></div>`);
  const queue4 = add(s4, `<div class="a" style="left:330px;top:1000px"><svg width="200" height="260"><circle cx="40" cy="30" r="26" fill="#fff"/><circle cx="20" cy="110" r="18" fill="#fff"/><circle cx="8" cy="170" r="10" fill="#fff"/></svg></div>`);
  const q4 = bloc($("q4"), 0, [[80, [["Est-ce", 17.26], ["qu'ils", 17.5], ["existent", 17.64], ["encore", 18.06], ["?", 18.24, "hl"]]]], "k");
  q4.d.style.position = "relative"; q4.d.style.left = "0"; q4.d.style.textAlign = "left"; q4.d.style.color = "#0B0B0B";
  const tel4 = telFB(s4, 520, 1120, 440, 900);
  const pouce4 = add(s4, `<div class="a" style="left:0;top:0"><svg width="150" height="190" viewBox="0 0 60 76"><path d="M22 74 C10 70 6 58 6 50 L6 34 C6 30 12 30 12 34 L12 42 L12 10 C12 5 20 5 20 10 L20 36 L20 30 C20 26 27 26 27 30 L27 38 L27 32 C27 28 34 28 34 32 L34 40 L34 36 C34 32 41 32 41 36 L41 54 C41 66 36 74 22 74 Z" fill="#F0C9A0" stroke="#2A2520" stroke-width="2.4" stroke-linejoin="round"/></svg></div>`);
  const s4b = bloc(s4, 1680, [[96, [["Et", 18.92], ["il", 19.0], ["passe.", 19.1, "hl"]]]], "k");
  function S4(t) {
    if (!montre(s4, t, 15.85, 20.08)) return;
    s4.style.opacity = P(t, 15.85, 0.15);
    motsR(s4a, t);
    pop(cli4, P(t, 16.1, 0.45));
    entree(bul4, P(t, 16.6, 0.45), "", 60);
    queue4.style.opacity = P(t, 16.7, 0.3);
    motsR(q4, t);
    // le pouce fait défiler : la page part vers le haut, floue
    const kd = ioC(P(t, 18.95, 0.45));
    entree(tel4, P(t, 16.3, 0.5), "", 300);
    tel4.style.transform += ` translateY(${(-kd * 1300).toFixed(1)}px)`;
    tel4.style.filter = kd > 0 ? `blur(${(kd * 14).toFixed(1)}px)` : tel4.style.filter;
    const kp = P(t, 18.6, 0.3);
    pouce4.style.opacity = kp * (1 - P(t, 19.6, 0.2));
    pouce4.style.transform = `translate(${780}px,${(1560 - 360 * kd).toFixed(1)}px)`;
    motsR(s4b, t);
    sortie(s4, P(t, 19.85, 0.22));
  }

  // ================================================================== S5 — le ménage en trois gestes (20,05 → 22,95 s), écran orange
  const s5 = scene("s5");
  const fond5 = add(s5, `<div class="a" style="inset:0;background:${GR}"></div>`);
  // la saleté couvre l'écran ; le chiffon l'essuie en zigzag (masque SVG)
  const ZZ = [[-80, 300], [1160, 520], [-80, 760], [1160, 1000], [-80, 1240], [1160, 1480], [-80, 1720], [1160, 1960]];
  const zzd = "M" + ZZ.map(p => p.join(" ")).join(" L");
  const sale5 = add(s5, `<svg class="a" style="left:0;top:0" width="1080" height="1920"><defs><mask id="m5"><rect width="1080" height="1920" fill="#fff"/><path id="z5" class="tr" pathLength="1" d="${zzd}" stroke="#000" stroke-width="330"/></mask></defs>
    <g mask="url(#m5)"><rect width="1080" height="1920" fill="#8A7A64"/>${[...Array(60)].map(() => `<circle cx="${Math.round(rnd() * 1080)}" cy="${Math.round(rnd() * 1920)}" r="${Math.round(10 + rnd() * 60)}" fill="#5E5244" opacity="${(0.25 + rnd() * 0.5).toFixed(2)}"/>`).join("")}</g></svg>`);
  const chif5 = add(s5, `<div class="a" style="left:0;top:0;width:300px;height:220px;border-radius:60px 80px 50px 90px;background:#FFE7A8;border:6px solid #2A2520;box-shadow:0 20px 40px rgba(0,0,0,.25)"><div style="margin:40px 30px;height:14px;border-radius:7px;background:#F2C66B"></div><div style="margin:0 50px;height:14px;border-radius:7px;background:#F2C66B"></div></div>`);
  const s5a = bloc(s5, 520, [[96, [["Faites", 20.16], ["le", 20.5], ["ménage", 20.62]]]], "k");
  const s5b = bloc(s5, 700, [[86, [["en", 21.04]]], [330, [["3", 21.48]]], [110, [["gestes.", 21.86]]]], "k");
  const brill5 = [...Array(8)].map((_, i) => add(s5, `<div class="a" style="left:${[180, 860, 120, 900, 300, 760, 500, 940][i]}px;top:${[700, 760, 1180, 1220, 1500, 1460, 560, 1000][i]}px;font-size:${60 + (i % 3) * 20}px;color:#fff">✦</div>`));
  function S5(t) {
    if (!montre(s5, t, 20.0, 22.98)) return;
    s5.style.opacity = P(t, 20.0, 0.12);
    document.body.style.setProperty("--ink", "#0B0B0B");
    const kz = P(t, 20.05, 1.25);
    const z = $("z5"); z.style.strokeDasharray = "1 1"; z.style.strokeDashoffset = (1 - kz).toFixed(4);
    // position du chiffon le long du zigzag
    const L = ZZ.slice(1).map((p, i) => Math.hypot(p[0] - ZZ[i][0], p[1] - ZZ[i][1])), tot = L.reduce((a, b) => a + b, 0);
    let d = kz * tot, i = 0; while (i < L.length - 1 && d > L[i]) { d -= L[i]; i++; }
    const f = Math.min(1, d / L[i]), cx = lerp(ZZ[i][0], ZZ[i + 1][0], f), cy = lerp(ZZ[i][1], ZZ[i + 1][1], f);
    chif5.style.transform = `translate(${(cx - 150).toFixed(1)}px,${(cy - 110).toFixed(1)}px) rotate(${(12 * Math.sin(t * 14)).toFixed(1)}deg)`;
    chif5.style.opacity = 1 - P(t, 21.3, 0.2);
    sale5.style.opacity = 1 - P(t, 21.25, 0.3);
    motsR(s5a, t); motsR(s5b, t, 0.45, 80, 26);
    brill5.forEach((b, j) => pop(b, P(t, 21.5 + j * 0.06, 0.3), `rotate(${(t * 90 + j * 40) % 360}deg)`));
    sortie(s5, P(t, 22.75, 0.2));
  }

  // ================================================================== S6 — les trois gestes (22,95 → 37,95 s), fond crème
  const s6 = scene("s6");
  const NX = [190, 540, 890], NY = 300;
  const ligne6 = add(s6, `<div class="a" style="left:${NX[0]}px;top:${NY - 4}px;width:${NX[2] - NX[0]}px;height:8px;border-radius:4px;background:#DDD3C2"><div style="height:100%;width:0;border-radius:4px;background:#FF5A00"></div></div>`);
  const noeuds6 = NX.map((x, i) => add(s6, `<div class="a" style="left:${x - 52}px;top:${NY - 52}px;width:104px;height:104px;border-radius:50%;background:#fff;border:6px solid #DDD3C2;display:flex;align-items:center;justify-content:center;font-family:'Inter Display';font-weight:900;font-size:50px;color:#9A8F80">${i + 1}</div>`));
  const lab6 = ["PHOTO", "INFOS", "RÉGULARITÉ"].map((x, i) => add(s6, `<div class="a m" style="left:${NX[i] - 170}px;width:340px;top:${NY + 70}px;text-align:center;font-size:27px;color:#6B6458">${x}</div>`));
  const tel6 = telFB(s6, 250, 470, 580, 1240);
  const pil6 = [
    [26.08, `${CHK()}<span>votre logo</span>`, 40, 760], [27.06, `${CHK()}<span>ou votre visage</span>`, 600, 900],
    [30.2, `${CHK()}<span>ce que vous vendez</span>`, 560, 950], [30.58, `${CHK()}<span>où</span>`, 40, 1060], [32.3, `${CHK()}<span>comment vous joindre</span>`, 520, 1190],
    [35.44, `${CHK("#0B0B0B")}<span>même peu</span>`, 40, 1080], [36.54, `${CHK()}<span>mais régulièrement</span>`, 470, 1300],
  ].map(([a, h, x, y]) => ({ a, el: add(s6, `<div class="pc" style="left:${x}px;top:${y}px">${h}</div>`) }));
  // grand chiffre de l'étape (écho façon référence)
  const num6 = [22.98, 28.32, 33.2].map((a, i) => ({ a, el: add(s6, `<div class="a t k" style="top:760px;font-size:520px;color:#FF5A00;-webkit-text-stroke:0">${i + 1}</div>`) }));
  const net6 = add(s6, `<div class="pn" style="left:40px;top:640px;background:#FF5A00">✦<span>nette</span></div>`);
  const cal6 = add(s6, `<div class="a" style="left:110px;top:1735px;width:860px;height:120px;border-radius:30px;background:#fff;box-shadow:0 14px 40px rgba(60,40,10,.14);display:flex;align-items:center;justify-content:space-around;padding:0 20px">
    ${["L", "M", "M", "J", "V", "S", "D"].map((j, i) => `<div style="text-align:center;font-family:'Inter';font-weight:800;font-size:26px;color:#9A8F80">${j}<div class="jour" style="margin-top:8px;width:48px;height:48px;border-radius:50%;border:4px solid #DDD3C2;display:flex;align-items:center;justify-content:center" data-on="${[0, 2, 4].includes(i) ? 1 : 0}"></div></div>`).join("")}</div>`);
  function S6(t) {
    if (!montre(s6, t, 22.9, 37.98)) return;
    s6.style.opacity = P(t, 22.9, 0.15);
    // frise : chaque étape s'allume à son numéro, se coche à la fin
    const etapes = [[22.98, 28.0], [28.32, 32.9], [33.2, 37.0]];
    etapes.forEach(([a, b], i) => {
      const n = noeuds6[i], on = t >= a, ok = t >= b;
      n.style.background = ok ? "#FF5A00" : "#fff";
      n.style.borderColor = on ? "#FF5A00" : "#DDD3C2";
      n.style.color = on ? (ok ? "#fff" : "#FF5A00") : "#9A8F80";
      n.innerHTML = ok ? `<svg width="54" height="54" viewBox="0 0 24 24"><path d="M4 12.5 L10 18 L20 6" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>` : String(i + 1);
      n.style.transform = `scale(${(1 + 0.25 * Math.sin(Math.PI * P(t, a, 0.35)) + 0.2 * Math.sin(Math.PI * P(t, b, 0.3))).toFixed(3)})`;
      lab6[i].style.color = on ? "#0B0B0B" : "#9A8F80";
      entree(n, P(t, 22.95 + i * 0.1, 0.35)); n.style.transform += ` scale(${(1 + 0.25 * Math.sin(Math.PI * P(t, a, 0.35)) + 0.2 * Math.sin(Math.PI * P(t, b, 0.3))).toFixed(3)})`;
      lab6[i].style.opacity = P(t, 23.0 + i * 0.1, 0.3);
    });
    ligne6.firstElementChild.style.width = (100 * (0.5 * ioC(P(t, 28.0, 0.5)) + 0.5 * ioC(P(t, 32.9, 0.5)))).toFixed(1) + "%";
    ligne6.style.opacity = P(t, 22.95, 0.3);
    // grand chiffre qui traverse l'écran au début de chaque étape
    num6.forEach(({ a, el }) => { const k = P(t, a - 0.05, 0.9); el.style.display = k > 0 && k < 1 ? "block" : "none"; el.style.opacity = Math.sin(Math.PI * k).toFixed(2); el.style.transform = `scale(${(0.7 + 0.5 * k).toFixed(3)})`; el.style.filter = `blur(${(Math.abs(0.5 - k) * 30).toFixed(1)}px)`; });
    // téléphone
    const kt = P(t, 23.1, 0.5);
    tel6.style.opacity = kt;
    tel6.style.transform = `translateY(${((1 - oC(kt)) * 300).toFixed(1)}px) rotate(${(1.2 * Math.sin(t * 0.8)).toFixed(2)}deg)`;
    // geste 1 : photo nette (logo, ou visage)
    const k1 = P(t, 24.4, 0.6);
    etat(tel6, ".avatar", k1);
    etat(tel6, ".cont > div:nth-child(2)", P(t, 24.9, 0.5));
    const vis = tel6.querySelector(".visage");
    vis.style.opacity = P(t, 27.0, 0.25) * (1 - P(t, 27.95, 0.25));
    pop(net6, P(t, 24.58, 0.35), "rotate(-4deg)"); net6.style.opacity = Math.min(1, P(t, 24.58, 0.2) * 2) * (1 - P(t, 28.2, 0.2));
    // geste 2 : en haut de la page, quoi, où, comment
    etat(tel6, ".cont > div:nth-child(4) > div:nth-child(1), .cont > div:nth-child(4) > div:nth-child(2)", P(t, 28.98, 0.5));
    etat(tel6, ".l0", P(t, 30.2, 0.4)); etat(tel6, ".l1", P(t, 30.58, 0.4)); etat(tel6, ".l2", P(t, 32.1, 0.4));
    const bt = tel6.querySelector(".bouton"), kb = P(t, 32.3, 0.35);
    bt.style.background = kb > 0.5 ? "#0866FF" : "#3A3B3C";
    bt.style.transform = `scale(${(1 + 0.08 * Math.sin(Math.PI * kb)).toFixed(3)})`;
    // geste 3 : on descend vers les publications, qui arrivent une à une
    const cont = tel6.querySelector(".cont");
    cont.style.transform = `translateY(${(-lerp(0, 170, ioC(P(t, 29.6, 0.6))) - lerp(0, 170, ioC(P(t, 33.3, 0.7)))).toFixed(1)}px)`;
    tel6.querySelector(".vieux").style.opacity = 1 - P(t, 33.6, 0.3);
    tel6.querySelectorAll(".post").forEach((p, i) => { pop(p, P(t, 34.0 + i * 0.32, 0.35)); });
    pil6.forEach(({ a, el }) => { pop(el, P(t, a, 0.35), `rotate(${(a * 7 % 2 > 1 ? 2 : -2)}deg)`); const fin = a < 28 ? 28.1 : a < 33 ? 33.0 : 99; el.style.opacity = Math.min(1, P(t, a, 0.2) * 2) * (1 - P(t, fin, 0.25)); });
    // calendrier : même peu, mais régulièrement
    entree(cal6, P(t, 34.3, 0.45), "", 80);
    cal6.querySelectorAll(".jour").forEach((j, i) => {
      const on = j.dataset.on === "1", tk = [36.54, 0, 36.74, 0, 36.94, 0, 0][i];
      const k = on ? P(t, tk, 0.25) : 0;
      j.style.background = k > 0.5 ? "#FF5A00" : "#fff"; j.style.borderColor = k > 0.5 ? "#FF5A00" : "#DDD3C2";
      j.innerHTML = k > 0.5 ? `<svg width="28" height="28" viewBox="0 0 24 24"><path d="M4 12.5 L10 18 L20 6" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` : "";
      j.style.transform = `scale(${(1 + 0.3 * Math.sin(Math.PI * k)).toFixed(3)})`;
    });
    sortie(s6, P(t, 37.75, 0.22));
  }

  // ================================================================== S7 — propre / sale (37,95 → 43,3 s), crème puis panneau noir
  const s7 = scene("s7");
  const s7a = bloc(s7, 240, [[80, [["Une", 38.04], ["vitrine", 38.26], ["propre", 38.52, "hl"]]], [62, [["ne", 38.78], ["coûte", 39.02], ["presque", 39.22], ["rien.", 39.48]]]], "k");
  const tel7 = telFB(s7, 110, 500, 460, 960);
  const piece7 = add(s7, `<div class="a" style="left:700px;top:560px;width:190px;height:190px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFFFFF,#D9D9DE 45%,#9A9AA2 100%);box-shadow:inset -8px -10px 0 rgba(0,0,0,.12),0 20px 40px rgba(0,0,0,.2);display:flex;align-items:center;justify-content:center;font-family:'Inter Display';font-weight:900;font-size:110px;color:#8A8A92">F</div>`);
  const pres7 = add(s7, `<div class="pn" style="left:610px;top:800px">${CHK()}<span>presque rien</span></div>`);
  const brill7 = [...Array(6)].map((_, i) => add(s7, `<div class="a" style="left:${[250, 790, 230, 820, 300, 760][i]}px;top:${[560, 900, 1000, 640, 780, 1120][i]}px;font-size:${50 + (i % 3) * 18}px;color:#FF8A00">✦</div>`));
  const noir7 = add(s7, `<div class="a" style="left:0;right:0;top:1000px;height:1000px;background:#0B0B0B;border-radius:60px 60px 0 0"></div>`);
  const s7b = bloc(s7, 1060, [[74, [["Une", 40.46], ["vitrine", 40.68], ["sale", 40.94, "hlg"]]], [58, [["vous", 41.22], ["coûte", 41.46], ["des", 41.62], ["clients", 41.76]]], [96, [["chaque", 42.04], ["jour.", 42.36, "g"]]]], "k");
  s7b.d.style.color = "#fff";
  const clients7 = [0, 1, 2, 3, 4].map(i => add(s7, `<div class="a" style="left:${110 + i * 180}px;top:1560px">${PERS(["#6B4129", "#8A5A3B", "#4E2F1F", "#9C6B47", "#5C3825"][i], ["#2D6CDF", "#FF8A00", "#3FA66B", "#D94F8A", "#FFD23F"][i], "#2A2520", 140)}</div>`));
  const jour7 = add(s7, `<div class="pn" style="left:330px;top:1760px;background:#fff;color:#0B0B0B">${CAL.replace(/#fff/g, "#0B0B0B")}<span id="j7">LUNDI</span></div>`);
  function S7(t) {
    if (!montre(s7, t, 37.9, 43.33)) return;
    s7.style.opacity = P(t, 37.9, 0.15);
    motsR(s7a, t);
    etat(tel7, ".av, .ap", 1);
    const kt = P(t, 38.0, 0.5);
    tel7.style.opacity = kt;
    tel7.style.transform = `translateY(${((1 - oC(kt)) * 200).toFixed(1)}px) rotate(${(-2 + Math.sin(t)).toFixed(2)}deg)`;
    tel7.style.boxShadow = `0 0 ${(50 + 20 * Math.sin(t * 4)).toFixed(1)}px rgba(255,120,0,.45)`;
    brill7.forEach((b, j) => { pop(b, P(t, 38.52 + j * 0.07, 0.3), `rotate(${(t * 80 + j * 50) % 360}deg)`); b.style.opacity *= (0.6 + 0.4 * Math.sin(t * 5 + j)); });
    pop(piece7, P(t, 39.22, 0.4), `rotateY(${(t * 240 % 360).toFixed(0)}deg)`);
    pop(pres7, P(t, 39.48, 0.35), "rotate(3deg)");
    const kn = oC(P(t, 40.2, 0.45));
    noir7.style.transform = `translateY(${((1 - kn) * 1000).toFixed(1)}px)`;
    motsR(s7b, t);
    // les clients s'en vont un par un
    clients7.forEach((c, i) => {
      const ka = P(t, 40.6 + i * 0.08, 0.35), kd = P(t, 41.76 + i * 0.16, 0.45);
      c.style.opacity = ka * (1 - kd);
      c.style.transform = `translate(${(kd * (i < 2 ? -260 : 260)).toFixed(1)}px,${((1 - oC(ka)) * 80).toFixed(1)}px) scale(${(1 - 0.3 * kd).toFixed(3)})`;
      c.style.filter = kd > 0 ? `blur(${(kd * 10).toFixed(1)}px) grayscale(${kd.toFixed(2)})` : "none";
    });
    pop(jour7, P(t, 42.04, 0.3));
    const J = ["LUNDI", "MARDI", "MERCREDI", "JEUDI", "VENDREDI", "SAMEDI", "DIMANCHE"];
    $("j7").textContent = J[Math.min(6, Math.floor(P(t, 42.3, 0.85) * 7))];
    sortie(s7, P(t, 43.1, 0.22));
  }

  // ================================================================== S8 — LUKOJI, fin façon Kolize (43,3 → fin), fond crème
  const s8 = scene("s8");
  const s8m = bloc(s8, 300, [[48, [["Chez", 43.38]]]], "k");
  const logo = add(s8, `<img class="a" src="${B}/../../../../brand/originals/horizontal_noir_transparent_2800x800.png" style="left:250px;top:400px;width:580px">`);
  const s8a = bloc(s8, 620, [[76, [["on", 44.46], ["crée", 44.54], ["vos", 44.76], ["vidéos", 44.86]]], [150, [["de", 45.14], ["A", 45.3, "hl"], ["à", 45.54], ["Z", 45.64, "hl"]]]], "k");
  const etapes8 = ["Script", "Voix off", "Montage", "Motion design"].map((x, i) => add(s8, `<div class="pc" style="left:${[80, 560, 80, 560][i]}px;top:${[1010, 1010, 1110, 1110][i]}px">${CHK()}<span>${x}</span></div>`));
  const ENV = `<svg width="48" height="36" viewBox="0 0 62 46"><rect x="3" y="3" width="56" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="6"/><path d="M5 6 L31 26 L57 6" fill="none" stroke="currentColor" stroke-width="6"/></svg>`;
  const btn8 = add(s8, `<div class="a pill" style="left:110px;top:1290px;width:860px;height:140px;font-family:'Inter';font-weight:800;text-transform:none;font-size:46px;background:#0B0B0B;color:#fff;box-shadow:0 24px 60px rgba(11,11,11,.3)"></div>`);
  const fb8 = add(s8, `<div class="a" style="left:470px;top:1490px">${FBLOGO(140)}</div>`);
  const cur8 = add(s8, `<div class="a" style="left:0;top:0">${curseur}</div>`);
  const onde8 = onde(s8);
  function S8(t) {
    if (!montre(s8, t, 43.25, 99)) return;
    s8.style.opacity = P(t, 43.25, 0.2);
    motsR(s8m, t, 0.3, 30, 12);
    const kl = P(t, 43.6, 0.55);
    logo.style.opacity = kl; logo.style.filter = kl < 1 ? `blur(${(1 - kl) * 24}px)` : "none";
    logo.style.transform = `scale(${(0.7 + 0.3 * oB(kl) + 0.015 * Math.sin(t * 2)).toFixed(3)})`;
    motsR(s8a, t, 0.34);
    etapes8.forEach((e, i) => pop(e, P(t, 45.64 + i * 0.12, 0.35), `rotate(${i % 2 ? 1.5 : -1.5}deg)`));
    btn8.style.display = t > 46.2 ? "flex" : "none";
    entree(btn8, P(t, 46.25, 0.35), "", 70);
    const clic = 47.2, ok = t >= clic + 0.08;
    btn8.innerHTML = ok ? `✓ Message envoyé` : `${ENV}<span>Écrivez-nous en privé</span>`;
    btn8.style.background = ok ? GR : "#0B0B0B";
    btn8.style.transform += ` scale(${((t > clic && t < clic + 0.15) ? 0.95 : 1) * (1 + 0.07 * Math.sin(Math.PI * P(t, clic + 0.08, 0.3)))})`;
    pop(fb8, P(t, 47.35, 0.4), `rotate(${(6 * Math.sin(t * 2)).toFixed(1)}deg)`);
    const mv = ioC(P(t, 46.6, 0.55));
    cur8.style.display = t > 46.5 ? "block" : "none";
    cur8.style.transform = `translate(${lerp(1040, 640, mv).toFixed(1)}px,${lerp(1780, 1360, mv).toFixed(1)}px) scale(${t > clic && t < clic + 0.12 ? 0.9 : 1})`;
    cur8.style.opacity = P(t, 46.6, 0.15);
    ondeR(onde8, t, clic, 540, 1360, 420);
  }

  // ================================================================== fond, caméra, rendu
  // fond sombre : 5,95 → 9,45 s (vitrine abandonnée)
  function nuitK(t) {
    if (t < 5.85) return 0;
    if (t < 9.3) return P(t, 5.85, 0.2);
    return 1 - P(t, 9.3, 0.25);
  }
  window.LK = function (t) {
    const n = nuitK(t);
    $("nuit").style.opacity = n;
    $("lueur").style.opacity = n * 0.5;
    $("douce").style.opacity = 1 - n;
    const v = Math.round(lerp(11, 255, n));
    document.body.style.setProperty("--ink", `rgb(${v},${v},${v})`);
    const z = 1.02 + 0.015 * Math.sin(t * 2 * Math.PI / 6.5);
    stage.style.transform = `translate(${(8 * Math.sin(t / 2.9)).toFixed(1)}px,${(6 * Math.cos(t / 2.3)).toFixed(1)}px) scale(${z.toFixed(4)}) rotate(${(0.3 * Math.sin(t / 3.7)).toFixed(3)}deg)`;
    S1(t); S2(t); S3(t); S4(t); S5(t); S6(t); S7(t); S8(t);
  };
  window.LK_DUREE = 48.6;
})();
