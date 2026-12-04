// Cartes LUKOJI — rendu et animation dans la page (navigateur), communs à TOUTES les vidéos, longues et courtes.
// Style fixe, repris du pilote M-Pesa (thème « chaine », docs/CHARTE_MONTAGE_LUKOJI.md) :
//   - pays voisins en aplat gris clair #E2E1DC, frontières #BDBDBD fines ;
//   - pays mis en avant : dégradé jaune → orange (#FFD23F → #FF5A00), cerné de noir (3,5 px) ; le contour se dessine
//     trait par trait, puis le pays se remplit et « respire » légèrement ;
//   - pays secondaires : aplat jaune #FFD23F ou orange #FF8A00, cernés de noir ;
//   - lieux : le symbole LUKOJI (un drapeau sur sa hampe, SVG officiel, géométrie intacte, trait noir) est « planté »
//     sur le lieu : il tombe, se plante avec un rebond, une onde part du sol, le trait se dessine, puis il oscille
//     doucement autour de sa base ; onde jaune pour le lieu important ; noms en IBM Plex Mono 600, encre #0B0B0B ;
//   - caméra : lent zoom vers le lieu montré ; ligne de repère orange qui se trace puis coule ;
//   - trajets : trait noir qui se trace puis « coule » ; ligne de repère orange ;
//   - drapeaux flag-icons 4:3, liseré blanc et ombre, arrivée en rebond puis léger flottement.
// Utilisation : const k = CarteLukoji.creer(parent, vue, { focus: {"180": "degrade"}, ... }) puis k.maj(t) à chaque image.
(function () {
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const P = (t, a, d) => cl((t - a) / d);
  const oC = x => 1 - Math.pow(1 - x, 3);
  const ioC = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const oB = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const S = {
    autre: "#E2E1DC", frontiere: "#BDBDBD", encre: "#0B0B0B", jaune: "#FFD23F", orange: "#FF8A00", rouge: "#FF5A00",
    trait: 3.5, police: "PX",
  };
  // tracé du symbole officiel LUKOJI (brand/originals/symbole_officiel.svg), géométrie intacte
  const SYMBOLE = "M28 142 C 70 125, 110 108, 140 88 C 165 70, 190 45, 210 18 L 290 230 C 250 233, 210 236, 180 233 C 140 230, 100 218, 75 217 C 50 216, 40 235, 42 260 C 48 330, 52 420, 50 520 C 49 580, 47 620, 47 650";
  let n = 0;
  function creer(parent, v, o = {}) {
    const id = "dg" + (++n);
    const remp = f => f === "degrade" ? `url(#${id})` : f === "jaune" ? S.jaune : f === "orange" ? S.orange : f;
    let s = `<svg width="${v.w}" height="${v.h}" viewBox="0 0 ${v.w} ${v.h}" style="position:absolute;left:0;top:0;overflow:visible"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${S.jaune}"/><stop offset="1" stop-color="${S.rouge}"/></linearGradient></defs><g class="fond">`;
    const focus = o.focus || {};
    for (const [pid, d] of Object.entries(v.pays)) if (!(pid in focus)) s += `<path d="${d}" fill="${S.autre}" stroke="${S.frontiere}" stroke-width="1.2"/>`;
    s += `</g>`;
    for (const [pid, f] of Object.entries(focus)) s += `<path class="focus" data-id="${pid}" pathLength="1" d="${v.pays[pid]}" fill="${remp(f)}" stroke="${S.encre}" stroke-width="${S.trait}" stroke-linejoin="round" style="fill-opacity:0;stroke-dasharray:1 1;stroke-dashoffset:1"/>`;
    s += `<g class="sur"></g></svg>`;
    const el = document.createElement("div");
    el.className = "carte-lukoji";
    el.style.cssText = `position:absolute;left:0;top:0;width:${v.w}px;height:${v.h}px`;
    el.innerHTML = s;
    parent.appendChild(el);
    const sur = el.querySelector(".sur"), ups = [];
    const k = {
      el, v, ups,
      // le pays se dessine (contour) puis se remplit, à partir de t0
      dessiner(pid, t0, d = 1.0) {
        const p = el.querySelector(`.focus[data-id="${pid}"]`);
        ups.push(t => {
          const q = P(t, t0, d);
          p.style.strokeDashoffset = (1 - ioC(q)).toFixed(4);
          p.style.visibility = q > 0.003 ? "visible" : "hidden";
          p.style.fillOpacity = oC(P(t, t0 + d * 0.75, 0.5)).toFixed(3);
          const b = cl((t - t0 - d * 0.75) / 0.6);
          p.style.transformOrigin = "center"; p.style.transformBox = "fill-box";
          p.style.transform = `scale(${(1 + 0.03 * Math.sin(Math.PI * b)).toFixed(4)})`;
        });
        return k;
      },
      // apparition du fond de carte (fondu)
      fond(t0, d = 0.6) { const g = el.querySelector(".fond"); ups.push(t => g.style.opacity = oC(P(t, t0, d)).toFixed(3)); return k; },
      // lieu : le symbole LUKOJI est planté sur le lieu (chute, rebond, onde au sol, tracé du trait, oscillation) + nom
      lieu(x, y, nom, t0, opt = {}) {
        const h = opt.hauteur || 170, w = h * 320 / 670, ns = "http://www.w3.org/2000/svg";
        const g = document.createElementNS(ns, "g");
        g.innerHTML = `<ellipse class="ombre" cx="${x}" cy="${y}" rx="${w * 0.55}" ry="${w * 0.16}" fill="${S.encre}" opacity="0"/>`
          + `<circle class="onde" cx="${x}" cy="${y}" r="10" fill="none" stroke="${opt.important ? S.jaune : S.encre}" stroke-width="5" opacity="0"/>`
          + `<g class="hampe" style="filter:drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 0 5px rgba(255,255,255,.95)) drop-shadow(0 3px 6px rgba(0,0,0,.25))"><svg x="${x - w * 47 / 320}" y="${y - h * 650 / 670}" width="${w}" height="${h}" viewBox="0 0 320 670" overflow="visible">`
          + `<path pathLength="1" d="${SYMBOLE}" fill="none" stroke="${S.encre}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg></g>`;
        sur.appendChild(g);
        const hampe = g.querySelector(".hampe"), trait = hampe.querySelector("path"), ombre = g.querySelector(".ombre"), onde = g.querySelector(".onde");
        const lb = document.createElement("div");
        const dx = opt.gauche ? -w * 0.3 : w * 0.85 + 6;
        lb.style.cssText = `position:absolute;top:${y - h * 0.82}px;${opt.gauche ? `right:${v.w - x - dx}px;text-align:right` : `left:${x + dx}px`};font-family:${S.police};font-weight:600;font-size:${opt.taille || 34}px;color:${S.encre};white-space:nowrap;letter-spacing:1px;background:rgba(246,246,243,.94);padding:3px 12px;border-radius:6px;box-shadow:0 3px 10px rgba(0,0,0,.12)`;
        lb.textContent = nom;
        el.appendChild(lb);
        const ph = n * 0.9;
        ups.push(t => {
          const q = P(t, t0, 0.5), a = t - t0;
          // chute puis plantation avec rebond
          const dy = q < 1 ? -(1 - oB(q)) * 260 : 0;
          hampe.style.opacity = q > 0 ? 1 : 0;
          const sway = a > 0.5 ? Math.sin((a - 0.5) * 2.2 + ph) * 3 * Math.min(1, (a - 0.5) * 2) : 0;
          hampe.setAttribute("transform", `translate(0 ${dy.toFixed(1)}) rotate(${sway.toFixed(2)} ${x} ${y})`);
          // le trait se dessine pendant la chute (comme l'animation du logo)
          trait.style.strokeDasharray = "1 1";
          trait.style.strokeDashoffset = (1 - oC(P(t, t0, 0.55))).toFixed(4);
          ombre.setAttribute("opacity", (0.22 * oC(P(t, t0 + 0.3, 0.3))).toFixed(3));
          // onde au sol à l'impact
          const r = P(t, t0 + 0.38, 0.7);
          onde.setAttribute("r", (10 + 70 * oC(r)).toFixed(1));
          onde.setAttribute("opacity", r > 0 && r < 1 ? (0.9 * (1 - r)).toFixed(3) : 0);
          const l = P(t, t0 + 0.4, 0.3);
          lb.style.opacity = l.toFixed(3);
          lb.style.transform = `translateX(${((1 - oC(l)) * (opt.gauche ? 20 : -20)).toFixed(1)}px)`;
        });
        return k;
      },
      // caméra : lent zoom vers un point (x, y) entre t0 et t1
      camera(x, y, t0, t1, z = 1.08) {
        el.style.transformOrigin = `${x}px ${y}px`;
        ups.push(t => { el.style.transform = `scale(${(1 + (z - 1) * ioC(P(t, t0, t1 - t0))).toFixed(4)})`; });
        return k;
      },
      // ligne de repère orange : se trace de a vers b, puis coule
      repere(a, b, t0, d = 0.6) {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", `M${a[0]},${a[1]} L${b[0]},${b[1]}`);
        p.setAttribute("fill", "none"); p.setAttribute("stroke", S.orange); p.setAttribute("stroke-width", 4); p.setAttribute("stroke-linecap", "round");
        sur.insertBefore(p, sur.firstChild);
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        ups.push(t => {
          const q = ioC(P(t, t0, d));
          if (q < 1) { p.style.strokeDasharray = L; p.style.strokeDashoffset = L * (1 - q); }
          else { p.style.strokeDasharray = "14 12"; p.style.strokeDashoffset = -(t - t0 - d) * 60; }
          p.style.visibility = q > 0.003 ? "visible" : "hidden";
        });
        return k;
      },
      // trajet : trait noir courbe qui se trace puis coule
      trajet(a, b, t0, d = 1.2, opt = {}) {
        const bend = opt.courbe ?? 0.25;
        const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", `M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`);
        p.setAttribute("fill", "none"); p.setAttribute("stroke", opt.couleur || S.encre);
        p.setAttribute("stroke-width", opt.epaisseur || 5); p.setAttribute("stroke-linecap", "round");
        sur.insertBefore(p, sur.firstChild);
        const L = p.getTotalLength();
        ups.push(t => {
          const q = ioC(P(t, t0, d));
          if (q < 1) { p.style.strokeDasharray = L; p.style.strokeDashoffset = L * (1 - q); }
          else { p.style.strokeDasharray = "14 12"; p.style.strokeDashoffset = -(t - t0 - d) * 60; }
          p.style.visibility = q > 0.003 ? "visible" : "hidden";
        });
        return k;
      },
      // drapeau (rebond puis flottement)
      drapeau(iso, x, y, h, t0) {
        const e = document.createElement("div");
        e.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${Math.round(h * 4 / 3)}px;height:${h}px`;
        e.innerHTML = `<img src="${window.DRAPEAUX}/${iso}.svg" style="width:100%;height:100%;display:block;border-radius:${Math.max(4, h / 10)}px;box-shadow:0 6px 18px rgba(0,0,0,.28);outline:3px solid #FFFFFF">`;
        el.appendChild(e);
        const ph = n * 1.7;
        ups.push(t => {
          const q = P(t, t0, 0.7), a = t - t0;
          e.style.opacity = oC(cl(q * 1.6)).toFixed(3);
          e.style.transformOrigin = "left center";
          e.style.transform = q <= 0 ? "scale(0)" : `perspective(600px) scale(${oB(q).toFixed(3)}) rotate(${((1 - oC(q)) * -12).toFixed(2)}deg) rotateY(${(Math.sin(a * 2.6 + ph) * 9).toFixed(2)}deg) skewY(${(Math.sin(a * 3.1 + ph) * 1.6).toFixed(2)}deg)`;
        });
        return k;
      },
      maj(t) { for (const f of ups) f(t); },
    };
    return k;
  }
  window.CarteLukoji = { creer, STYLE: S };
})();
