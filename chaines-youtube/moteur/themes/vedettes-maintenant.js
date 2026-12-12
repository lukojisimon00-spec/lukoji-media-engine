// THÈME « LES VEDETTES MAINTENANT » : showbiz. Rose / magenta + blanc, Anton + Inter.
// Entrées en « flash » (éclair blanc), paillettes qui scintillent, cartes façon polaroïd, rebonds élastiques.
(function(){const st=document.createElement('style');st.textContent=`
:root{--rose:#FF2D8A;--rose2:#FF73B5;--prune:#2A0A22;--or:#FFD86B}
.ant{font-family:Anton;font-weight:400;text-transform:uppercase;letter-spacing:1px}
.contour{-webkit-text-stroke:4px #fff;paint-order:stroke fill}
.ombreR{text-shadow:6px 6px 0 rgba(42,10,34,.85)}`;
document.head.appendChild(st)})();

// Éclair blanc + paillettes : utilitaires réutilisés par tous les modèles du thème.
function eclair(g,x,y,r=700){const e=el('div','abs',{left:(x-r)+'px',top:(y-r)+'px',width:2*r+'px',height:2*r+'px',borderRadius:'50%',
  background:'radial-gradient(circle,rgba(255,255,255,1),rgba(255,220,240,.6) 30%,rgba(255,45,138,0) 70%)',opacity:0}); g.appendChild(e); return e}
function paillettes(g,n,zone,seed=7){let s=seed; const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  return Array.from({length:n},()=>{const x=zone.x+r()*zone.w, y=zone.y+r()*zone.h, k=8+r()*22, ph=r()*6, col=r()<.6?'#fff':(r()<.5?'#FFD86B':'#FF73B5');
    const e=el('div','abs',{left:x+'px',top:y+'px',width:k+'px',height:k+'px',background:col,
      clipPath:'polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)',filter:`drop-shadow(0 0 6px ${col})`}); g.appendChild(e); return {e,ph}})}
function scintille(P,t,a){P.forEach(({e,ph})=>{const k=.5+.5*Math.sin(t*6+ph); e.style.opacity=a*k; e.style.transform=`scale(${.4+.8*k}) rotate(${t*90+ph*30}deg)`})}
const flashA=(t,t0)=>{const q=p(t,t0,.35); return q<=0||q>=1?0:(q<.25?q/.25:1-(q-.25)/.75)};

// Nom : carte blanche inclinée (polaroïd), drapeau rond, nom en Anton prune, fonction sur ruban rose.
M.nom = (o)=>{
  const g=el('div','abs',{left:'80px',top:'790px',width:'1400px',height:'240px'}); S().appendChild(g);
  const fl=eclair(g,180,90,320);
  const carte=el('div','abs',{left:'40px',top:'20px',background:'#fff',padding:'18px 40px 18px 170px',borderRadius:'6px',boxShadow:'0 16px 40px rgba(0,0,0,.45)',
     transformOrigin:'0% 100%',whiteSpace:'nowrap'}); g.appendChild(carte);
  const n1=el('div','ant',{fontSize:'70px',lineHeight:'78px',color:'var(--prune)'},o.l1); carte.appendChild(n1);
  const rub=o.l2?el('div','int',{display:'inline-block',marginTop:'6px',background:'var(--rose)',color:'#fff',fontSize:'28px',fontWeight:700,padding:'4px 16px',borderRadius:'30px'},o.l2):null; if(rub)carte.appendChild(rub);
  const dr=el('img','abs',{left:'0',top:'0',width:'170px',height:'170px',borderRadius:'50%',boxShadow:'0 0 0 6px #fff,0 0 0 11px #FF2D8A,0 10px 30px rgba(0,0,0,.5)'});
  if(o.drapeau){dr.src=o.drapeau; g.appendChild(dr)} else {carte.style.paddingLeft='40px'}
  const P=paillettes(g,10,{x:0,y:-40,w:900,h:260},3);
  T.draw=(t)=>{const s=sortie(t,o.duree,.35);
    fl.style.opacity=flashA(t,0)*.9;
    const k=eElast(p(t,.05,.9)); carte.style.transform=`rotate(${-3+3*(1-k)}deg) scale(${k})`; carte.style.opacity=p(t,.05,.1)*(1-s);
    dr.style.transform=`scale(${eBack(p(t,0,.5))}) rotate(${(1-eOut(p(t,0,.6)))*-120}deg)`; dr.style.opacity=1-s;
    scintille(P,t,eOut(p(t,.2,.4))*(1-s)); g.style.transform=`translateY(${60*s}px)`;};
};

// Titre / chiffre : grand texte rose bordé de blanc qui « pop » (rebond), éclair, paillettes, sous-titre dans une pastille.
M.titre = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile=el('div','abs',{left:0,top:'520px',width:'1920px',height:'560px',background:'linear-gradient(180deg,rgba(42,10,34,0),rgba(42,10,34,.65) 55%)'}); g.appendChild(voile);
  const fl=eclair(g,960,720,800);
  const t1=el('div','abs ant contour ombreR',{left:0,width:'1920px',top:'610px',textAlign:'center',fontSize:(o.taille?o.taille*1.1:150)+'px',lineHeight:'1.1',
     color:'var(--rose)',whiteSpace:'nowrap'},o.compte?'':o.l1); g.appendChild(t1);
  const t2=o.l2?el('div','abs int',{left:'50%',top:'806px',transform:'translateX(-50%)',background:'#fff',color:'var(--prune)',fontSize:'38px',fontWeight:700,
     padding:'8px 30px',borderRadius:'40px',whiteSpace:'nowrap',boxShadow:'0 10px 30px rgba(0,0,0,.35)'},o.l2):null; if(t2)g.appendChild(t2);
  const src=o.src?el('div','abs int',{left:0,width:'1920px',top:'884px',textAlign:'center',fontSize:'24px',color:'#FFD3E8',letterSpacing:'3px',textTransform:'uppercase',
     textShadow:'0 2px 8px #000'},o.src):null; if(src)g.appendChild(src);
  const P=paillettes(g,22,{x:360,y:560,w:1200,h:260},11);
  T.draw=(t)=>{const s=sortie(t,o.duree,.35);
    voile.style.opacity=eOut(p(t,0,.3))*(1-s); fl.style.opacity=flashA(t,0)*.85;
    if(o.compte) t1.textContent=compte(o,eExpo(p(t,.1,1.2)));
    const k=eElast(p(t,0,.9)); t1.style.transform=`scale(${.2+.8*k}) rotate(${(1-k)*-6}deg)`; t1.style.opacity=p(t,0,.08)*(1-s);
    if(t2){const q=eBack(p(t,.35,.45)); t2.style.transform=`translateX(-50%) scale(${q})`; t2.style.opacity=p(t,.35,.1)*(1-s)}
    if(src)src.style.opacity=eOut(p(t,.7,.4))*(1-s);
    scintille(P,t,eOut(p(t,.15,.4))*(1-s));};
};

// Chapitre : rayures roses qui balaient l'écran, pastille « CHAPITRE n », grand titre blanc à ombre rose, éclair.
M.chapitre = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',overflow:'hidden'}); S().appendChild(g);
  const voile=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'linear-gradient(100deg,rgba(42,10,34,.85),rgba(42,10,34,.55) 55%,rgba(42,10,34,.1))'}); g.appendChild(voile);
  const ray=[0,1,2].map(i=>{const r=el('div','abs',{left:'-600px',top:(-200+i*90)+'px',width:'260px',height:'1600px',transform:'rotate(18deg)',
     background:i===1?'#fff':'var(--rose)',opacity:i===1?.85:1}); g.appendChild(r); return r});
  const fl=eclair(g,520,520,700);
  const pas=el('div','abs ant',{left:'150px',top:'360px',fontSize:'44px',color:'#fff',background:'var(--rose)',padding:'6px 26px',borderRadius:'40px',letterSpacing:'4px'},(o.etiquette||'CHAPITRE ')+o.n); g.appendChild(pas);
  const ti=el('div','abs ant',{left:'150px',top:'450px',fontSize:'128px',lineHeight:'1.05',color:'#fff',width:'1600px',textShadow:'7px 7px 0 #FF2D8A'}); g.appendChild(ti);
  const lignes=o.titre.split('|').map(x=>{const d=el('div','',{},x);ti.appendChild(d);return d});
  const P=paillettes(g,16,{x:120,y:300,w:1300,h:520},5);
  T.draw=(t)=>{const s=sortie(t,o.duree,.4);
    ray.forEach((r,i)=>{const q=eIO(p(t,i*.05,.7)); r.style.left=(-600+q*3000)+'px'});
    voile.style.opacity=eOut(p(t,.15,.35))*(1-s); fl.style.opacity=flashA(t,.3)*.7;
    const k=eElast(p(t,.3,.8)); pas.style.transform=`scale(${k}) rotate(-4deg)`; pas.style.opacity=p(t,.3,.1)*(1-s);
    lignes.forEach((x,i)=>{const q=eBack(p(t,.42+i*.12,.5)); x.style.transform=`translateX(${(1-q)*-900}px) skewX(${(1-q)*-20}deg)`; x.style.opacity=p(t,.42+i*.12,.1)});
    ti.style.opacity=1-s; scintille(P,t,eOut(p(t,.5,.4))*(1-s));};
};

// Lieu : pastille rose avec étoile, en haut à gauche.
M.lieu = (o)=>{
  const g=el('div','abs',{left:'70px',top:'64px',display:'flex',alignItems:'center',gap:'14px',background:'var(--rose)',padding:'8px 28px 8px 16px',borderRadius:'50px',
     boxShadow:'0 8px 24px rgba(0,0,0,.4)'}); S().appendChild(g);
  const et=el('div','',{width:'40px',height:'40px',background:'#fff',clipPath:'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)'}); g.appendChild(et);
  const tx=el('div','ant',{fontSize:'46px',color:'#fff',whiteSpace:'nowrap'},o.l1+(o.l2?'  ·  '+o.l2:'')); g.appendChild(tx);
  T.draw=(t)=>{const s=sortie(t,o.duree,.3); const k=eElast(p(t,0,.8)); g.style.transform=`scale(${k})`; g.style.transformOrigin='0 50%';
    g.style.opacity=p(t,0,.08)*(1-s); et.style.transform=`rotate(${t*60}deg)`;};
};

// Liste : autocollants roses qui « pop » un par un, inclinés alternativement ; celui en cours est blanc.
M.liste = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'linear-gradient(90deg,rgba(42,10,34,.85),rgba(42,10,34,.5) 60%,rgba(42,10,34,.2))'}); g.appendChild(voile);
  const ti=el('div','abs ant contour',{left:'140px',top:'130px',fontSize:'92px',color:'var(--rose)',whiteSpace:'nowrap'},o.titre); g.appendChild(ti);
  const n=o.items.length, pas=Math.min(112,640/n);
  const st=o.items.map((it,i)=>{const e=el('div','abs ant',{left:(150+(i%2)*40)+'px',top:(290+i*pas)+'px',fontSize:Math.min(54,pas*.5)+'px',color:'#fff',
     background:'var(--rose)',padding:'4px 26px',borderRadius:'10px',whiteSpace:'nowrap',boxShadow:'0 8px 20px rgba(0,0,0,.35)'},(i+1)+'. '+it.txt); g.appendChild(e); return {e,it,rot:i%2?2:-2}});
  const fl=eclair(g,600,540,700);
  T.draw=(t)=>{const s=sortie(t,o.duree,.4); voile.style.opacity=eOut(p(t,0,.3))*(1-s);
    const a=eElast(p(t,.05,.8)); ti.style.transform=`scale(${a})`; ti.style.transformOrigin='0 50%'; ti.style.opacity=p(t,.05,.08)*(1-s);
    let der=-1; st.forEach((x,i)=>{if(t>=x.it.t)der=i}); fl.style.opacity=der>=0?flashA(t,st[der].it.t)*.35:0;
    st.forEach(({e,it,rot},i)=>{const k=eElast(p(t,it.t,.7)); e.style.transform=`scale(${k}) rotate(${rot}deg)`; e.style.transformOrigin='0 50%';
      e.style.opacity=p(t,it.t,.06)*(1-s); e.style.background=i===der?'#fff':'#FF2D8A'; e.style.color=i===der?'#2A0A22':'#fff'});};
};

// Question finale : 4 cartes polaroïd qui tombent en tournant ; la carte citée s'illumine en rose.
M.choix = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'rgba(42,10,34,.72)'}); g.appendChild(voile);
  const q=el('div','abs ant contour',{left:0,width:'1920px',top:'120px',textAlign:'center',fontSize:'84px',color:'var(--rose)'},o.question); g.appendChild(q);
  const cs=o.items.map((it,i)=>{const x=230+(i%2)*760,y=330+Math.floor(i/2)*300, rot=[-3,2,2,-2][i%4];
    const c=el('div','abs',{left:x+'px',top:y+'px',width:'700px',height:'250px',background:'#fff',borderRadius:'8px',boxShadow:'0 18px 40px rgba(0,0,0,.5)'}); g.appendChild(c);
    const n=el('div','abs ant',{left:'26px',top:'20px',width:'150px',height:'210px',background:'var(--rose)',color:'#fff',fontSize:'130px',lineHeight:'220px',textAlign:'center',borderRadius:'4px'},String(i+1)); c.appendChild(n);
    const tx=el('div','abs ant',{left:'200px',top:'0',width:'470px',height:'250px',display:'flex',alignItems:'center',fontSize:'46px',color:'var(--prune)',lineHeight:'1.1'},it.txt); c.appendChild(tx);
    return {c,it,rot}});
  T.draw=(t)=>{const s=sortie(t,o.duree,.4); voile.style.opacity=eOut(p(t,0,.3))*(1-s);
    const a=eElast(p(t,.1,.8)); q.style.transform=`scale(${a})`; q.style.opacity=p(t,.1,.08)*(1-s);
    cs.forEach(({c,it,rot})=>{const k=eBack(p(t,it.t,.5)); c.style.transform=`translateY(${(1-k)*-500}px) rotate(${rot+(1-k)*25}deg)`; c.style.opacity=p(t,it.t,.06)*(1-s);
      const act=t>=it.t&&(it.fin==null||t<it.fin); c.style.boxShadow=act?'0 0 0 8px #FF2D8A,0 0 50px rgba(255,45,138,.8)':'0 18px 40px rgba(0,0,0,.5)'});};
};

// Fin : fond magenta, nom de la chaîne en Anton blanc, éclair, pluie de paillettes, slogan.
M.fin = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const fond=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'radial-gradient(ellipse at center,rgba(255,45,138,.92),rgba(80,8,52,.97))'}); g.appendChild(fond);
  const fl=eclair(g,960,480,900);
  const t1=el('div','abs ant',{left:0,width:'1920px',top:'360px',textAlign:'center',fontSize:'150px',lineHeight:'1',color:'#fff',textShadow:'8px 8px 0 #2A0A22',whiteSpace:'nowrap'},o.l1); g.appendChild(t1);
  const t2=el('div','abs int',{left:0,width:'1920px',top:'570px',textAlign:'center',fontSize:'52px',color:'#fff',fontWeight:600},o.l2); g.appendChild(t2);
  const P=paillettes(g,60,{x:0,y:0,w:1920,h:1080},17);
  T.draw=(t)=>{const s=cl((t-(o.duree-.7))/.7); fond.style.opacity=eOut(p(t,0,.35)); fl.style.opacity=flashA(t,.2);
    const k=eElast(p(t,.2,1)); t1.style.transform=`scale(${k})`; t1.style.opacity=p(t,.2,.1);
    const q=eOut(p(t,.9,.6)); t2.style.opacity=q; t2.style.transform=`translateY(${(1-q)*20}px)`;
    scintille(P,t,eOut(p(t,.3,.6))); g.style.opacity=1-s;};
};

// Étiquette « EXCLU / CARRIÈRE / FORTUNE » : tampon jaune et rose qui tombe en biais, en haut à droite.
M.etiquette = (o)=>{
  const g=el('div','abs ant',{right:'80px',top:'70px',fontSize:'54px',color:'var(--prune)',background:'var(--or)',padding:'6px 28px',border:'5px solid #FF2D8A',
     borderRadius:'8px',letterSpacing:'3px',boxShadow:'0 10px 24px rgba(0,0,0,.4)'},o.l1); S().appendChild(g);
  T.draw=(t)=>{const s=sortie(t,o.duree,.3); const k=eElast(p(t,0,.7)); g.style.transform=`scale(${.3+.7*k}) rotate(${8-2*k}deg)`; g.style.opacity=p(t,0,.06)*(1-s);};
};
