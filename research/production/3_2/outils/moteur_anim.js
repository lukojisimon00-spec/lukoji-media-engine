// Moteur d'animation des plans LUKOJI (atelier 3.5) — déterministe : LK.render(t) fixe l'état exact du plan à l'instant t.
// Le plan statique (gabarits de render_plans.mjs) est animé automatiquement :
//  - textes : apparition mot à mot (ou lettre à lettre pour les mots géants), montée + flou → net ;
//  - chiffres : compteur de 0 à la valeur (même format français) ;
//  - traits (cartes, fils, dessins au trait) : tracé progressif ; pays et aplats : apparition ;
//  - points : « pop » avec léger rebond ; barres : croissance ; grilles : apparition en cascade ;
//  - documents : glissement + fondu ; photos : lent zoom (Ken Burns) ; caméra : léger zoom avant continu.
// LK.events() renvoie les instants clés (pour caler les effets sonores).
(function () {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const eOut = x => 1 - Math.pow(1 - clamp(x), 3);
  const eInOut = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const eBack = x => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const prog = (t, start, dur) => clamp((t - start) / dur);

  const S = { duree: 5, items: [], ev: [] };
  const ev = (t, type) => S.ev.push({ t: +t.toFixed(3), type });

  function fmtFr(v, dec) {
    const s = v.toFixed(dec).split(".");
    const ent = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return dec ? ent + "," + s[1] : ent;
  }

  // ---- textes en motion design qui passent (mots clés de la voix off, ~2 s chacun, par-dessus l'image du plan)
  function creerInsert(x) {
    const el = document.createElement("div");
    el.className = "insert insert-" + x.style;
    const lettres = [...x.texte];
    const taille = Math.round(Math.min(230, 1550 / (0.66 * Math.max(4, lettres.length))));
    const ligne = document.createElement("div");
    ligne.className = "ins-txt";
    ligne.style.fontSize = taille + "px";
    const spans = lettres.map(c => { const sp = document.createElement("span"); sp.textContent = c === " " ? "\u00a0" : c; ligne.appendChild(sp); return sp; });
    const it = { el, ligne, spans, debut: x.debut, fin: x.fin, style: x.style, echos: [] };
    if (x.style === "passage") {
      for (let i = 0; i < 2; i++) {
        const e = ligne.cloneNode(true);
        e.className = "ins-txt ins-echo";
        el.appendChild(e);
        it.echos.push(e);
      }
    }
    el.appendChild(ligne);
    if (x.style === "frappe") { const c = document.createElement("span"); c.className = "ins-curseur"; ligne.appendChild(c); it.curseur = c; }
    const barre = document.createElement("div");
    barre.className = "ins-barre";
    el.appendChild(barre);
    it.barre = barre;
    return it;
  }

  function init(duree, inserts) {
    S.duree = duree;
    S.inserts = [];
    if (inserts && inserts.length) {
      const zone = document.createElement("div");
      zone.id = "inserts";
      document.body.insertBefore(zone, document.getElementById("scene").nextSibling);
      for (const x of inserts) {
        const it = creerInsert(x);
        zone.appendChild(it.el);
        S.inserts.push(it);
        // (les sons des textes animés sont placés par build_montage_v3.py, d'après textes_motion.json)
      }
    }
    const scene = document.getElementById("scene");
    let tTxt = 0.12;
    // ---- textes
    const textes = [...document.querySelectorAll("#scene .k")].filter(e => e.children.length === 0 && e.textContent.trim());
    for (const el of textes) {
      const cls = el.className;
      const tImpose = el.dataset.t !== undefined ? parseFloat(el.dataset.t) : null;
      const tAvant = tTxt;
      if (tImpose !== null) tTxt = tImpose;
      if (/\b(src|axe)\b/.test(cls)) { S.items.push({ type: "fade", el, start: Math.min(0.9, duree * 0.3), dur: 0.5 }); continue; }
      if (/\btag\b/.test(cls)) { S.items.push({ type: "fade", el, start: 0.35, dur: 0.4 }); continue; }
      if (/filigrane-mot/.test(cls)) { S.items.push({ type: "fade", el, start: 0, dur: 0.8 }); continue; }
      const m = el.textContent.trim().match(/^(\d{1,3}(?:[  ]\d{3})*|\d+)(,(\d+))?(.*)$/);
      if (/\b(valeur|valeur-m|valeur-s|geant)\b/.test(cls) && m && !/^\d{4}$/.test(m[1])) {
        const num = parseFloat(m[1].replace(/[  ]/g, "") + (m[3] ? "." + m[3] : ""));
        const dec = m[3] ? m[3].length : 0;
        const dur = Math.min(1.4, Math.max(0.6, duree * 0.3));
        S.items.push({ type: "count", el, start: tTxt, dur, num, dec, suffix: m[4] });
        ev(tTxt, "compteur:" + dur.toFixed(2));
        ev(tTxt + dur, "impact");
        tTxt += 0.35;
        continue;
      }
      // découpe en mots (ou lettres pour les mots géants)
      const lettres = /\b(geant|split|titre|annee|schema)\b/.test(cls) && el.textContent.trim().split(/\s+/).length <= 3;
      const parts = lettres ? [...el.textContent] : el.textContent.split(/(\s+)/);
      el.textContent = "";
      const spans = [];
      for (const p of parts) {
        if (/^\s+$/.test(p) || p === " ") { el.appendChild(document.createTextNode(p)); continue; }
        const sp = document.createElement("span");
        sp.textContent = p;
        sp.style.display = "inline-block";
        sp.style.whiteSpace = "pre";
        el.appendChild(sp);
        spans.push(sp);
      }
      const pas = lettres ? 0.045 : 0.07;
      spans.forEach((sp, i) => S.items.push({ type: "mot", el: sp, start: tTxt + i * pas, dur: 0.45, lettres }));
      ev(tTxt, lettres ? "titre" : "texte");
      tTxt += Math.min(0.9, 0.2 + spans.length * pas * 0.6);
      if (tImpose !== null) tTxt = tAvant;
    }
    // ---- calques sans texte (voiles, bandes, filets orange)
    for (const el of document.querySelectorAll("#scene .k")) {
      if (el.textContent.trim() || el.querySelector("img")) continue;
      const w = el.offsetWidth, h = el.offsetHeight;
      if (h <= 12 && w <= 400) { S.items.push({ type: "filet", el, start: 0.45, dur: 0.5 }); ev(0.45, "trait"); }
      else S.items.push({ type: "fade", el, start: 0, dur: 0.35 });
    }
    // ---- images : documents (avec ombre) et photos plein cadre
    for (const d of document.querySelectorAll("#scene .drapeau")) {
      const t0 = parseFloat(d.dataset.t || 0.6);
      S.items.push({ type: "drapeau", el: d, start: t0, dur: 0.7, ph: S.items.length * 1.7 });
      ev(t0, "drapeau");
    }
    for (const img of document.querySelectorAll("#scene img")) {
      if (img.closest(".drapeau")) continue;
      const plein = img.parentElement.style.overflow === "hidden";
      if (plein) {
        const base = parseFloat((img.style.transform.match(/scale\(([\d.]+)\)/) || [0, 1])[1]);
        S.items.push({ type: "kenburns", el: img, base });
      } else {
        const box = img.classList.contains("k") ? img : img.parentElement;
        const i = S.items.filter(x => x.type === "doc").length;
        S.items.push({ type: "doc", el: box, start: 0.1 + i * 0.35, dur: 0.6 });
        ev(0.1 + i * 0.35, "carte");
      }
    }
    // ---- SVG
    const svgs = [...document.querySelectorAll("#scene svg.layer")];
    if (svgs.length) {
      const svg = svgs[0];
      const formes = svgs.flatMap(v => [...v.querySelectorAll("path, circle, rect, line")]).filter(x => !x.closest("defs"));
      let iTrait = 0, iPoint = 0, iCase = 0, iPays = 0;
      const suiveurs = [...svg.querySelectorAll("[data-suivre]")];
      for (const f of formes) {
        if (suiveurs.some(g => g.contains(f))) continue;
        const cs = getComputedStyle(f);
        const fill = cs.fill, stroke = cs.stroke, dash = f.getAttribute("stroke-dasharray") || (f.parentElement && f.parentElement.getAttribute("stroke-dasharray"));
        const bb = f.getBBox();
        f.style.transformBox = "fill-box";
        if (f.dataset.anim === "flux") {
          const L = f.getTotalLength();
          f.style.strokeDasharray = L;
          S.items.push({ type: "flux", el: f, L, start: parseFloat(f.dataset.t || 1), dur: 0.7 });
          ev(parseFloat(f.dataset.t || 1), "trace");
          continue;
        }
        if (f.tagName === "circle" && f.dataset.t !== undefined) {
          const halo = parseFloat(f.getAttribute("opacity") || 1) < 1;
          S.items.push({ type: "pop", el: f, start: parseFloat(f.dataset.t), dur: halo ? 0.9 : 0.45, halo, op: parseFloat(f.getAttribute("opacity") || 1) });
          continue;
        }
        if (f.tagName === "circle") {
          const halo = parseFloat(f.getAttribute("opacity") || cs.opacity) < 1;
          S.items.push({ type: "pop", el: f, start: 0.5 + Math.min(iPoint, 40) * 0.035, dur: halo ? 0.9 : 0.45, halo, op: parseFloat(f.getAttribute("opacity") || 1) });
          if (iPoint === 0) ev(0.5, "pop");
          iPoint++;
          continue;
        }
        if (f.tagName === "rect") {
          const vide = fill === "none" || fill === "rgba(0, 0, 0, 0)";
          if (vide) {
            const L = f.getTotalLength();
            f.style.strokeDasharray = L;
            S.items.push({ type: "trace", el: f, L, start: 0.15 + Math.min(iTrait, 60) * 0.045, dur: 0.8 });
            iTrait++;
            continue;
          }
          if (bb.width < 60 && bb.height < 60) { S.items.push({ type: "case", el: f, start: 0.25 + iCase * 0.006, dur: 0.3 }); if (iCase === 0) ev(0.25, "cascade"); iCase++; continue; }
          if (bb.height > bb.width * 1.3) { S.items.push({ type: "barreV", el: f, start: 0.35, dur: 1.1 }); ev(0.35, "montee"); continue; }
          if (bb.width > bb.height * 3) { S.items.push({ type: "barreH", el: f, start: 0.35, dur: 1.1 }); ev(0.35, "montee"); continue; }
          S.items.push({ type: "fade", el: f, start: 0.1, dur: 0.4 });
          continue;
        }
        const sansFond = fill === "none" || fill === "rgba(0, 0, 0, 0)";
        if (sansFond && stroke !== "none" && !dash && f.getTotalLength) {
          const L = f.getTotalLength();
          if (L > 4) {
            f.style.strokeDasharray = L;
            const longue = L > 250;
            S.items.push({ type: "trace", el: f, L, start: 0.2 + Math.min(iTrait, 60) * 0.045, dur: longue ? 1.1 : 0.6 });
            if (iTrait === 0) ev(0.2, "trace");
            iTrait++;
            continue;
          }
        }
        // aplats (pays, formes pleines) : les pays mis en avant surgissent, le fond apparaît
        const focus = /url|rgb\(85, 85, 85\)|rgb\(255, 210, 63\)|rgb\(255, 138, 0\)/.test(fill) && bb.width * bb.height > 60;
        if (focus && f.getTotalLength) {
          const L = f.getTotalLength(), t0 = 0.1 + iPays * 0.16;
          f.style.strokeDasharray = L;
          S.items.push({ type: "dessin", el: f, L, start: t0, dur: 1.1 });
          ev(t0, "trace"); ev(t0 + 0.9, "surgit"); iPays++;
        }
        else S.items.push({ type: "fade", el: f, start: 0, dur: 0.5 });
      }
      for (const g of suiveurs) {
        const route = svg.querySelector("#" + g.dataset.suivre);
        const L = route.getTotalLength();
        route.style.strokeDasharray = L;
        S.items = S.items.filter(x => x.el !== route);
        S.items.push({ type: "suivre", el: g, route, L, dy: parseFloat(g.dataset.dy || 0), s: parseFloat(g.dataset.s || 1) });
      }
    }
    S.items.push({ type: "camera", el: scene });
    ev(0, "entree");
  }

  // caméra : un nouveau cadrage toutes les ~3 s (glissé en douceur), pour qu'aucune image ne reste figée pendant la voix
  const CADRES = [[1.0, 0, 0], [1.045, -18, -8], [1.025, 22, 6], [1.05, 6, -14], [1.03, -14, 10]];
  function camera(t) {
    const pas = 3.0, k = Math.floor(t / pas), u = t - k * pas;
    const a = CADRES[k % CADRES.length], b = CADRES[(k + 1) % CADRES.length];
    const p = eInOut(clamp((u - (pas - 0.9)) / 0.9));          // transition sur la dernière 0,9 s de chaque temps
    const derive = 0.006 * Math.sin(t * 0.7);
    return [a[0] + (b[0] - a[0]) * p + derive, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];
  }
  function renderInsert(x, t) {
    const st = x.el.style;
    if (t < x.debut || t >= x.fin) { st.display = "none"; return; }
    st.display = "flex";
    const a = t - x.debut, D = x.fin - x.debut;
    const pin = eOut(clamp(a / 0.3)), pout = eInOut(clamp((t - (x.fin - 0.28)) / 0.28));
    // panneau : volet qui entre par la gauche et sort par la droite (cercle pour le fond orange)
    st.clipPath = x.style === "orange"
      ? `circle(${pin * 120 * (1 - pout)}% at 50% 50%)`
      : `inset(0 ${(1 - pin) * 100}% 0 ${pout * 100}%)`;
    const n = x.spans.length;
    if (x.style === "frappe") {
      const tf = Math.min(0.9, 0.06 * n), k = Math.floor(clamp((a - 0.2) / tf) * n + (a > 0.2 ? 1 : 0));
      x.spans.forEach((sp, i) => { sp.style.display = i < k ? "inline-block" : "none"; });
      x.curseur.style.opacity = (Math.floor(a * 4) % 2 === 0 || a < 0.2 + tf) ? 1 : 0;
      x.ligne.style.transform = `scale(${1 + 0.04 * a / D})`;
    } else if (x.style === "passage") {
      // le mot traverse l'écran : arrive vite, ralentit au centre, repart ; deux échos en contour derrière
      const u = a / D, pos = (v) => 1100 * Math.sign(v - 0.5) * Math.pow(Math.abs(v - 0.5) * 2, 3);
      x.ligne.style.transform = `translateX(${pos(u)}px)`;
      x.echos.forEach((e, i) => { e.style.transform = `translateX(${pos(clamp(u - 0.07 * (i + 1))) - 0}px) translateY(${(i + 1) * (i % 2 ? -1 : 1) * 0}px)`; e.style.top = `calc(50% + ${(i === 0 ? -1 : 1) * 0.95}em)`; });
    } else if (x.style === "orange") {
      x.spans.forEach((sp, i) => { const q = eOut(clamp((a - 0.15 - i * 0.025) / 0.35)); sp.style.transform = `translateY(${(1 - q) * 110}%)`; sp.style.opacity = q > 0 ? 1 : 0; });
      x.ligne.style.transform = `scale(${1.08 - 0.08 * eOut(clamp(a / 0.8)) + 0.03 * a / D})`;
    } else if (x.style === "chute") {
      x.spans.forEach((sp, i) => {
        const q = clamp((a - 0.12 - i * 0.045) / 0.45);
        sp.style.transform = q <= 0 ? "translateY(-600px)" : `translateY(${(1 - eBack(q)) * -260}px) rotate(${(1 - eOut(q)) * (i % 2 ? 25 : -25)}deg)`;
        sp.style.opacity = q > 0 ? 1 : 0;
      });
    }
    if (x.style === "passage") x.barre.style.display = "none";
    x.barre.style.top = `calc(50% + ${parseFloat(x.ligne.style.fontSize) * 0.62 + 24}px)`;
    x.barre.style.transform = `translateX(-50%) scaleX(${eOut(clamp((a - 0.35) / 0.5))})`;
  }

  function render(t) {
    const D = S.duree;
    for (const x of S.inserts) renderInsert(x, t);
    for (const it of S.items) {
      const st = it.el.style;
      switch (it.type) {
        case "fade": {
          if (it.op === undefined) { st.opacity = ""; it.op = parseFloat(getComputedStyle(it.el).opacity); } // opacité d'origine (filigrane, attribut SVG)
          st.opacity = it.op * eOut(prog(t, it.start, it.dur));
          break;
        }
        case "mot": {
          const p = eOut(prog(t, it.start, it.dur));
          st.opacity = p;
          st.transform = `translateY(${(1 - p) * (it.lettres ? 40 : 26)}px) scale(${0.96 + 0.04 * p})`;
          st.filter = p < 1 ? `blur(${(1 - p) * 10}px)` : "none";
          break;
        }
        case "count": {
          const p = eOut(prog(t, it.start, it.dur));
          it.el.textContent = fmtFr(it.num * p, it.dec) + it.suffix;
          st.opacity = Math.min(1, prog(t, it.start, 0.2));
          st.transform = `scale(${0.92 + 0.08 * eBack(prog(t, it.start, 0.5))})`;
          st.transformOrigin = "left center";
          break;
        }
        case "filet": { const p = eOut(prog(t, it.start, it.dur)); st.transformOrigin = "left center"; st.transform = `scaleX(${p})`; break; }
        case "doc": {
          const p = eOut(prog(t, it.start, it.dur));
          st.opacity = p;
          st.transform = `translateY(${(1 - p) * 60}px) scale(${0.97 + 0.03 * p + 0.02 * clamp(t / D)})`;
          break;
        }
        case "kenburns": st.transform = `scale(${it.base * (1.0 + 0.09 * eInOut(t / D))}) translateX(${-12 * eInOut(t / D)}px)`; break;
        case "pop": {
          const p = prog(t, it.start, it.dur);
          st.transformOrigin = "center";
          st.transform = `scale(${it.halo ? 0.4 + 0.6 * eOut(p) : eBack(p)})`;
          if (it.halo) st.opacity = it.op * (0.7 + 0.3 * Math.sin(t * 3.2));
          if (p <= 0) st.transform = "scale(0)";
          break;
        }
        case "case": { const p = prog(t, it.start, it.dur); st.transformOrigin = "center"; st.transform = `scale(${p <= 0 ? 0 : eBack(p)})`; break; }
        case "barreV": { const p = eOut(prog(t, it.start, it.dur)); st.transformOrigin = "bottom"; st.transform = `scaleY(${p})`; break; }
        case "barreH": { const p = eOut(prog(t, it.start, it.dur)); st.transformOrigin = "left"; st.transform = `scaleX(${p})`; break; }
        case "trace": {
          const p = eInOut(prog(t, it.start, it.dur));
          st.strokeDashoffset = it.L * (1 - p);
          st.visibility = p > 0.005 ? "visible" : "hidden"; // évite le point laissé par les extrémités arrondies
          break;
        }
        case "dessin": {
          // le contour se dessine, puis le pays se remplit et « respire » légèrement
          const p = prog(t, it.start, it.dur);
          st.strokeDashoffset = it.L * (1 - eInOut(p));
          st.visibility = p > 0.003 ? "visible" : "hidden";
          st.fillOpacity = eOut(prog(t, it.start + it.dur * 0.75, 0.5));
          st.transformOrigin = "center";
          st.transform = `scale(${1 + 0.03 * Math.sin(Math.PI * clamp((t - it.start - it.dur * 0.75) / 0.6))})`;
          break;
        }
        case "flux": {
          // la ligne se trace, puis ses tirets « coulent » vers le lieu montré
          const p = eInOut(prog(t, it.start, it.dur));
          if (p < 1) { st.strokeDasharray = it.L; st.strokeDashoffset = it.L * (1 - p); }
          else { st.strokeDasharray = "14 12"; st.strokeDashoffset = -(t - it.start - it.dur) * 60; }
          st.visibility = p > 0.003 ? "visible" : "hidden";
          break;
        }
        case "drapeau": {
          // arrivée en rebond, puis léger flottement continu (drapeau au vent)
          const p = prog(t, it.start, it.dur);
          const a = t - it.start;
          st.opacity = eOut(p * 1.6);
          st.transformOrigin = "left center";
          st.transform = p <= 0 ? "scale(0)" : `perspective(600px) scale(${eBack(p)}) rotate(${(1 - eOut(p)) * -12}deg) rotateY(${Math.sin(a * 2.6 + it.ph) * 9}deg) skewY(${Math.sin(a * 3.1 + it.ph) * 1.6}deg)`;
          break;
        }
        case "surgit": {
          const p = prog(t, it.start, it.dur);
          st.transformOrigin = "center";
          st.opacity = eOut(p * 2);
          st.transform = `scale(${0.85 + 0.15 * eBack(p)})`;
          break;
        }
        case "suivre": {
          const p = 0.04 + 0.9 * eInOut(t / D);
          const pt = it.route.getPointAtLength(it.L * p);
          it.el.setAttribute("transform", `translate(${pt.x},${pt.y + it.dy}) scale(${it.s})`);
          it.route.style.strokeDashoffset = it.L * (1 - p);
          break;
        }
        case "camera": { const [z, x, y] = camera(t); st.transformOrigin = "50% 50%"; st.transform = `translate(${x}px,${y}px) scale(${z})`; break; }
      }
    }
  }
  window.LK = { init, render, events: () => S.ev.sort((a, b) => a.t - b.t) };
})();
