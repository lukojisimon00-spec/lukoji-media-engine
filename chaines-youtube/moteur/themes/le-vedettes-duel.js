// Modèles « duel » du thème LE VEDETTES (chargés après vedettes-maintenant.js, qui fournit eclair, paillettes, scintille, flashA).
// Les photos sont de vraies photos sous licence libre (assets/photos), jamais des images générées.

// Photo dans un cadre, avec un lent zoom (« photo vivante »).
function cadrePhoto(g,src,css,fx=50,fy=35){const c=el('div','abs',Object.assign({overflow:'hidden',background:'#2A0A22'},css)); g.appendChild(c);
  const i=el('img','abs',{left:0,top:0,width:'100%',height:'100%',objectFit:'cover',objectPosition:`${fx}% ${fy}%`,transformOrigin:`${fx}% ${fy}%`}); i.src=src; c.appendChild(i);
  return {c,i}}

// VS : deux panneaux photo qui arrivent de chaque côté, séparés par un éclair en biais, « VS » géant au centre, question en bas.
// o = {photo_g, photo_d, l_g, l_d, question, fx_g, fy_g, fx_d, fy_d}
M.vs = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',overflow:'hidden',background:'#2A0A22'}); S().appendChild(g);
  const G=cadrePhoto(g,o.photo_g,{left:0,top:0,width:'1010px',height:'1080px',clipPath:'polygon(0 0,100% 0,88% 100%,0 100%)'},o.fx_g??50,o.fy_g??30);
  const D=cadrePhoto(g,o.photo_d,{left:'910px',top:0,width:'1010px',height:'1080px',clipPath:'polygon(12% 0,100% 0,100% 100%,0 100%)'},o.fx_d??50,o.fy_d??30);
  const vg=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'linear-gradient(180deg,rgba(42,10,34,0) 45%,rgba(42,10,34,.85))'}); g.appendChild(vg);
  const barre=el('div','abs',{left:'945px',top:'-100px',width:'30px',height:'1300px',background:'#fff',transform:'rotate(6.3deg)',boxShadow:'0 0 40px #FF2D8A,0 0 90px #FF2D8A'}); g.appendChild(barre);
  const ng=el('div','abs ant contour',{left:'70px',top:'720px',fontSize:'130px',color:'var(--rose)',whiteSpace:'nowrap'},o.l_g); g.appendChild(ng);
  const nd=el('div','abs ant contour',{right:'70px',top:'720px',fontSize:'130px',color:'var(--rose)',whiteSpace:'nowrap',textAlign:'right'},o.l_d); g.appendChild(nd);
  const vs=el('div','abs ant',{left:'760px',top:'330px',width:'400px',textAlign:'center',fontSize:'260px',lineHeight:'1',color:'#fff',
     textShadow:'0 0 0 #000,10px 10px 0 #FF2D8A,0 0 60px rgba(255,45,138,.9)'},'VS'); g.appendChild(vs);
  const q=o.question?el('div','abs int',{left:'50%',top:'930px',transform:'translateX(-50%)',background:'#fff',color:'var(--prune)',fontSize:'50px',fontWeight:800,
     padding:'10px 40px',borderRadius:'50px',whiteSpace:'nowrap',boxShadow:'0 10px 30px rgba(0,0,0,.45)'},o.question):null; if(q)g.appendChild(q);
  const fl=eclair(g,960,450,900);
  const P=paillettes(g,26,{x:500,y:200,w:920,h:600},9);
  T.draw=(t)=>{const s=sortie(t,o.duree,.4);
    const a=eOut(p(t,0,.6)), b=eOut(p(t,.1,.6));
    G.c.style.transform=`translateX(${(1-a)*-1000}px)`; D.c.style.transform=`translateX(${(1-b)*1000}px)`;
    G.i.style.transform=`scale(${1.04+.06*t/o.duree})`; D.i.style.transform=`scale(${1.04+.06*t/o.duree})`;
    barre.style.opacity=p(t,.55,.1); barre.style.transform=`rotate(6.3deg) scaleY(${eOut(p(t,.55,.3))})`;
    fl.style.opacity=flashA(t,.6)*.9;
    const k=eElast(p(t,.62,.9)); vs.style.transform=`scale(${.2+.8*k}) rotate(${(1-k)*-20}deg)`; vs.style.opacity=p(t,.62,.08);
    ng.style.opacity=p(t,.8,.1); ng.style.transform=`translateY(${(1-eBack(p(t,.8,.5)))*80}px)`;
    nd.style.opacity=p(t,.9,.1); nd.style.transform=`translateY(${(1-eBack(p(t,.9,.5)))*80}px)`;
    if(q){const z=eBack(p(t,1.3,.5)); q.style.transform=`translateX(-50%) scale(${z})`; q.style.opacity=p(t,1.3,.1)}
    scintille(P,t,eOut(p(t,.7,.4)));
    g.style.opacity=1-s;};
};

// Fiche d'identité : polaroïd photo à gauche, lignes « CLÉ : valeur » qui apparaissent une à une à droite.
// o = {photo, fx, fy, titre, lignes:[[clé, valeur], ...]}
M.fiche = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'linear-gradient(90deg,rgba(42,10,34,.55),rgba(42,10,34,.9) 45%)'}); g.appendChild(voile);
  const pol=el('div','abs',{left:'150px',top:'150px',width:'620px',height:'760px',background:'#fff',borderRadius:'6px',boxShadow:'0 24px 60px rgba(0,0,0,.6)'}); g.appendChild(pol);
  const ph=cadrePhoto(pol,o.photo,{left:'25px',top:'25px',width:'570px',height:'620px'},o.fx??50,o.fy??30);
  const nm=el('div','abs ant',{left:0,top:'660px',width:'620px',textAlign:'center',fontSize:'62px',color:'var(--prune)'},o.titre||''); pol.appendChild(nm);
  const L=(o.lignes||[]).map(([k,v],i)=>{const r=el('div','abs',{left:'880px',top:(300+i*170)+'px',width:'960px'}); g.appendChild(r);
    const kk=el('div','int',{display:'inline-block',background:'var(--rose)',color:'#fff',fontSize:'30px',fontWeight:800,padding:'4px 18px',borderRadius:'30px',letterSpacing:'2px'},k); r.appendChild(kk);
    const vv=el('div','ant',{fontSize:'72px',color:'#fff',marginTop:'8px',lineHeight:'1.05'},v); r.appendChild(vv); return r});
  const fl=eclair(g,460,500,600);
  T.draw=(t)=>{const s=sortie(t,o.duree,.4);
    voile.style.opacity=eOut(p(t,0,.3))*(1-s); fl.style.opacity=flashA(t,.05)*.6;
    const k=eElast(p(t,.05,.9)); pol.style.transform=`rotate(${-4+(1-k)*-14}deg) scale(${.4+.6*k})`; pol.style.opacity=p(t,.05,.08)*(1-s);
    ph.i.style.transform=`scale(${1.02+.08*t/o.duree})`;
    L.forEach((r,i)=>{const q=eBack(p(t,.6+i*.35,.5)); r.style.transform=`translateX(${(1-q)*300}px)`; r.style.opacity=p(t,.6+i*.35,.12)*(1-s)});};
};

// Verdict d'un duel : les deux noms, au centre « = » (égalité) ou une couronne qui va vers le gagnant ; phrase du verdict dessous.
// Aucun chiffre inventé : seul le verdict que dit la voix est affiché.  o = {l_g, l_d, gagnant:'g'|'d'|'=', titre, l2}
M.verdict = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'rgba(42,10,34,.72)'}); g.appendChild(voile);
  const pan=el('div','abs',{left:'260px',top:'300px',width:'1400px',height:'330px',background:'#fff',borderRadius:'24px',boxShadow:'0 0 0 10px #FF2D8A,0 30px 70px rgba(0,0,0,.6)'}); g.appendChild(pan);
  const ti=el('div','abs int',{left:'50%',top:'-38px',transform:'translateX(-50%)',background:'var(--rose)',color:'#fff',fontSize:'36px',fontWeight:800,padding:'10px 34px',borderRadius:'40px',letterSpacing:'4px',whiteSpace:'nowrap'},o.titre||'VERDICT'); pan.appendChild(ti);
  const ng=el('div','abs ant',{left:'40px',top:'110px',width:'520px',textAlign:'center',fontSize:'96px',color:'var(--prune)'},o.l_g); pan.appendChild(ng);
  const nd=el('div','abs ant',{right:'40px',top:'110px',width:'520px',textAlign:'center',fontSize:'96px',color:'var(--prune)'},o.l_d); pan.appendChild(nd);
  const eg=o.gagnant==='=';
  const mid=el('div','abs ant',{left:'560px',top:'45px',width:'280px',textAlign:'center',fontSize:eg?'260px':'150px',lineHeight:'240px',color:'var(--rose)'},eg?'=':'VS'); pan.appendChild(mid);
  const cour=eg?null:el('div','abs',{left:o.gagnant==='g'?'240px':'1100px',top:'-20px',width:'120px',height:'90px',background:'var(--or)',
     clipPath:'polygon(0 100%,0 25%,25% 60%,50% 0,75% 60%,100% 25%,100% 100%)',filter:'drop-shadow(0 4px 0 #2A0A22)'}); if(cour)pan.appendChild(cour);
  const l2=o.l2?el('div','abs ant contour',{left:0,width:'1920px',top:'700px',textAlign:'center',fontSize:'86px',color:'var(--rose)',whiteSpace:'nowrap'},o.l2):null; if(l2)g.appendChild(l2);
  const fG=eclair(g,570,470,460), fD=eclair(g,1350,470,460);
  const P=paillettes(g,20,{x:300,y:250,w:1300,h:450},21);
  T.draw=(t)=>{const s=sortie(t,o.duree,.4); const tc=.9;
    voile.style.opacity=eOut(p(t,0,.3))*(1-s);
    const k=eElast(p(t,.05,.9)); pan.style.transform=`scale(${.3+.7*k})`; pan.style.opacity=p(t,.05,.08)*(1-s);
    const z=eElast(p(t,tc,.8)); mid.style.transform=`scale(${.3+.7*z})`;
    if(cour){cour.style.transform=`translateY(${(1-eBack(p(t,tc,.6)))*-200}px) rotate(${(1-z)*30}deg)`; cour.style.opacity=p(t,tc,.1);
      (o.gagnant==='g'?ng:nd).style.color=t>=tc?'#FF2D8A':'var(--prune)'}
    fG.style.opacity=(eg||o.gagnant==='g')?flashA(t,tc)*.8*(1-s):0; fD.style.opacity=(eg||o.gagnant==='d')?flashA(t,tc)*.8*(1-s):0;
    if(l2){const q=eBack(p(t,tc+.3,.5)); l2.style.transform=`scale(${q})`; l2.style.opacity=p(t,tc+.3,.1)*(1-s)}
    scintille(P,t,eOut(p(t,tc,.4))*(1-s));};
};

// Disque : vinyle rose qui tourne + titre du morceau / album (texte seulement, aucune pochette).
// o = {l1 (titre), l2 (artiste · année), position:'d'|'g'}
M.disque = (o)=>{
  const droite=(o.position||'d')==='d';
  const g=el('div','abs',{left:droite?'1060px':'80px',top:'560px',width:'800px',height:'420px'}); S().appendChild(g);
  const v=el('div','abs',{left:'0',top:'20px',width:'360px',height:'360px',borderRadius:'50%',
     background:'radial-gradient(circle,#FF2D8A 0 18%,#2A0A22 19% 21%,#111 22% 100%)',boxShadow:'0 14px 40px rgba(0,0,0,.6)'}); g.appendChild(v);
  const sillons=el('div','abs',{left:0,top:0,width:'100%',height:'100%',borderRadius:'50%',
     background:'repeating-radial-gradient(circle,rgba(255,255,255,.07) 0 2px,rgba(0,0,0,0) 2px 7px)'}); v.appendChild(sillons);
  const ref=el('div','abs',{left:'48%',top:'5%',width:'8px',height:'40%',background:'rgba(255,255,255,.35)',borderRadius:'4px'}); v.appendChild(ref);
  const c=el('div','abs',{left:'190px',top:'90px',background:'#fff',padding:'16px 34px',borderRadius:'10px',boxShadow:'0 14px 40px rgba(0,0,0,.5)',maxWidth:'560px'}); g.appendChild(c);
  const t1=el('div','ant',{fontSize:'64px',lineHeight:'1.05',color:'var(--prune)'},o.l1); c.appendChild(t1);
  const t2=o.l2?el('div','int',{display:'inline-block',marginTop:'8px',background:'var(--rose)',color:'#fff',fontSize:'28px',fontWeight:700,padding:'4px 16px',borderRadius:'30px'},o.l2):null; if(t2)c.appendChild(t2);
  T.draw=(t)=>{const s=sortie(t,o.duree,.35);
    const a=eOut(p(t,0,.6)); v.style.transform=`translateX(${(1-a)*(droite?600:-600)}px) rotate(${t*200}deg)`; v.style.opacity=p(t,0,.1)*(1-s);
    const k=eElast(p(t,.25,.8)); c.style.transform=`rotate(-2deg) scale(${k})`; c.style.transformOrigin='0 50%'; c.style.opacity=p(t,.25,.08)*(1-s);};
};
