// THÈME « FOCUS MONDE » : info / données. Blanc, bleu électrique, touche rouge. Bebas Neue + Inter.
// Bandeaux qui glissent depuis le côté, crochets qui se tracent autour des chiffres, coupes nettes (pas de flou).
(function(){const st=document.createElement('style');st.textContent=`
:root{--bleu:#1F6BFF;--cyan:#27D3FF;--rouge:#E8283D;--nuit:#07142B;--blanc:#FFFFFF}
.beb{font-family:Bebas;font-weight:400;text-transform:uppercase;letter-spacing:2px}
.ombre2{text-shadow:0 3px 14px rgba(0,10,30,.7)}`;
document.head.appendChild(st)})();
const masque=(e,q,dir='x')=>{e.style.clipPath=dir==='x'?`inset(0 ${100-100*q}% 0 0)`:`inset(${100-100*q}% 0 0 0)`};

// Nom : bloc bleu qui glisse de la gauche (bord biseauté), nom blanc, fonction sur bande blanche, carré rouge.
M.nom = (o)=>{
  const g=el('div','abs',{left:'70px',top:'820px',width:'1500px',height:'200px'}); S().appendChild(g);
  const bloc=el('div','abs',{left:'110px',top:'20px',height:'92px',background:'linear-gradient(90deg,#1F6BFF,#1450D8)',
     clipPath:'polygon(0 0,100% 0,calc(100% - 34px) 100%,0 100%)',width:'0px',boxShadow:'0 10px 30px rgba(0,20,60,.45)'}); g.appendChild(bloc);
  const n1=el('div','abs beb',{left:'150px',top:'26px',fontSize:'78px',lineHeight:'80px',color:'#fff',whiteSpace:'nowrap'}); g.appendChild(n1);
  const L1=lettres(n1,o.l1);
  const bande=o.l2?el('div','abs int',{left:'110px',top:'112px',height:'46px',background:'#fff',color:'#07142B',fontSize:'27px',fontWeight:600,
     lineHeight:'46px',padding:'0 22px 0 40px',whiteSpace:'nowrap',clipPath:'inset(0 100% 0 0)'},o.l2):null; if(bande)g.appendChild(bande);
  const rouge=el('div','abs',{left:'110px',top:'112px',width:'22px',height:'46px',background:'var(--rouge)'}); g.appendChild(rouge);
  const dr=el('img','abs',{left:'0',top:'6px',width:'132px',height:'132px',borderRadius:'50%',boxShadow:'0 0 0 5px #fff,0 0 0 9px #1F6BFF,0 10px 26px rgba(0,0,0,.5)'});
  if(o.drapeau){dr.src=o.drapeau; g.appendChild(dr)}
  let W=null;
  T.draw=(t)=>{if(W==null)W=n1.scrollWidth+120;
    const s=sortie(t,o.duree,.35);
    dr.style.transform=`translateX(${(1-eExpo(p(t,0,.45)))*-180}px)`; dr.style.opacity=p(t,0,.15)*(1-s);
    bloc.style.width=(W*eExpo(p(t,.12,.5)))+'px';
    L1.forEach((x,i)=>{const q=eOut(p(t,.3+i*.018,.3));x.style.transform=`translateY(${(1-q)*90}px)`;x.style.opacity=q});
    n1.style.clipPath='inset(0 0 0 0)';
    if(bande)masque(bande,eExpo(p(t,.55,.45)));
    rouge.style.transform=`scaleY(${eBack(p(t,.5,.3))})`;
    g.style.transform=`translateX(${-120*s}px)`; g.style.opacity=1-s;};
};

// Titre / chiffre clé : crochets cyan qui se tracent, texte qui monte derrière un masque, pastille rouge de rubrique.
M.titre = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile=el('div','abs',{left:0,top:'540px',width:'1920px',height:'540px',background:'linear-gradient(180deg,rgba(4,12,30,0),rgba(4,12,30,.72) 50%)'}); g.appendChild(voile);
  const box=el('div','abs',{left:'50%',top:'640px',transform:'translateX(-50%)',padding:'10px 70px',overflow:'hidden'}); g.appendChild(box);
  const t1=el('div','beb',{fontSize:(o.taille?o.taille*1.15:150)+'px',lineHeight:'1',color:'#fff',whiteSpace:'nowrap'},o.compte?'':o.l1); box.appendChild(t1);
  t1.classList.add('ombre2');
  const coins=[0,1,2,3].map(i=>{const c=el('div','abs',{width:'0px',height:'0px',borderColor:'#27D3FF',borderStyle:'solid',borderWidth:'0'}); g.appendChild(c); return c});
  const tag=o.src?el('div','abs int',{left:'50%',top:'600px',transform:'translateX(-50%)',background:'var(--rouge)',color:'#fff',fontSize:'22px',
     fontWeight:700,letterSpacing:'3px',padding:'6px 16px',textTransform:'uppercase',clipPath:'inset(0 100% 0 0)',whiteSpace:'nowrap'},o.src):null; if(tag)g.appendChild(tag);
  const t2=o.l2?el('div','abs int ombre2',{left:0,width:'1920px',top:'838px',textAlign:'center',fontSize:'40px',color:'#fff',fontWeight:500},o.l2):null; if(t2)g.appendChild(t2);
  let R=null;
  T.draw=(t)=>{const s=sortie(t,o.duree,.35);
    if(o.compte) t1.textContent=compte(o,eExpo(p(t,.15,1.2)));
    if(R==null){const r=box.getBoundingClientRect(); R={x:r.left,y:r.top,w:r.width,h:r.height}}
    voile.style.opacity=eOut(p(t,0,.3))*(1-s);
    const q=eExpo(p(t,.1,.5)); t1.style.transform=`translateY(${(1-q)*110}%)`;
    const c=eOut(p(t,0,.5)), L=46*c;
    [[R.x,R.y,'Top','Left'],[R.x+R.w,R.y,'Top','Right'],[R.x,R.y+R.h,'Bottom','Left'],[R.x+R.w,R.y+R.h,'Bottom','Right']].forEach(([x,y,v,h],i)=>{
      const e=coins[i]; e.style.width=L+'px'; e.style.height=L+'px';
      e.style.left=(h==='Left'?x:x-L)+'px'; e.style.top=(v==='Top'?y:y-L)+'px';
      e.style.borderWidth='0'; e.style['border'+v+'Width']='5px'; e.style['border'+h+'Width']='5px';
      e.style.opacity=1-s});
    if(tag)masque(tag,eExpo(p(t,.35,.4)));
    if(t2){const k=eOut(p(t,.5,.4)); t2.style.opacity=k*(1-s); t2.style.transform=`translateX(${(1-k)*-40}px)`}
    box.style.opacity=1-s; if(tag)tag.style.opacity=1-s;};
};

// Chapitre : panneau bleu nuit qui glisse de la gauche, rubrique rouge « PARTIE n », grand titre, numéro dans un carré bleu.
M.chapitre = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const pan=el('div','abs',{left:0,top:0,width:'1180px',height:'1080px',background:'linear-gradient(90deg,rgba(7,20,43,.94),rgba(7,20,43,.8) 80%,rgba(7,20,43,0))',
     clipPath:'polygon(0 0,100% 0,85% 100%,0 100%)'}); g.appendChild(pan);
  const ligne=el('div','abs',{left:'150px',top:'330px',width:'6px',height:'0px',background:'var(--cyan)'}); g.appendChild(ligne);
  const carre=el('div','abs beb',{left:'184px',top:'330px',width:'120px',height:'120px',background:'var(--bleu)',color:'#fff',fontSize:'104px',
     lineHeight:'128px',textAlign:'center'},o.n); g.appendChild(carre);
  const rub=el('div','abs int',{left:'330px',top:'352px',fontSize:'30px',fontWeight:800,letterSpacing:'6px',color:'#fff',background:'var(--rouge)',
     padding:'8px 18px',clipPath:'inset(0 100% 0 0)'},(o.etiquette||'PARTIE ')+o.n); g.appendChild(rub);
  const ti=el('div','abs beb ombre2',{left:'184px',top:'480px',fontSize:'128px',lineHeight:'1',color:'#fff',width:'1400px'}); g.appendChild(ti);
  const lignes=o.titre.split('|').map(x=>{const d=el('div','',{overflow:'hidden'});ti.appendChild(d);const s=el('div','',{},x);d.appendChild(s);return s});
  T.draw=(t)=>{const s=sortie(t,o.duree,.4);
    pan.style.transform=`translateX(${(1-eExpo(p(t,0,.5)))*-1200 - s*1200}px)`;
    ligne.style.height=(120+lignes.length*128)*eOut(p(t,.2,.5))+'px';
    carre.style.transform=`scale(${eBack(p(t,.25,.4))})`;
    masque(rub,eExpo(p(t,.4,.4)));
    lignes.forEach((x,i)=>{const q=eExpo(p(t,.45+i*.1,.5)); x.style.transform=`translateY(${(1-q)*105}%)`});
    [ligne,carre,rub,ti].forEach(e=>e.style.opacity=1-s);};
};

// Lieu : épingle cyan + nom sur bloc bleu, en haut à gauche.
M.lieu = (o)=>{
  const g=el('div','abs',{left:'70px',top:'64px'}); S().appendChild(g);
  const b=el('div','abs beb',{left:'0',top:'0',height:'62px',lineHeight:'66px',padding:'0 26px 0 64px',background:'var(--bleu)',color:'#fff',fontSize:'48px',
     whiteSpace:'nowrap',clipPath:'inset(0 100% 0 0)'},o.l1); g.appendChild(b);
  const pin=el('div','abs',{left:'20px',top:'16px',width:'26px',height:'26px',borderRadius:'50% 50% 50% 0',background:'#fff',transform:'rotate(-45deg)'}); g.appendChild(pin);
  const s2=o.l2?el('div','abs int',{left:'0',top:'62px',background:'#fff',color:'#07142B',fontSize:'22px',fontWeight:700,letterSpacing:'3px',padding:'6px 14px',
     whiteSpace:'nowrap',textTransform:'uppercase',clipPath:'inset(0 100% 0 0)'},o.l2):null; if(s2)g.appendChild(s2);
  T.draw=(t)=>{const s=sortie(t,o.duree,.3); masque(b,eExpo(p(t,0,.45)));
    pin.style.transform=`translateY(${(1-eBack(p(t,.2,.4)))*-30}px) rotate(-45deg)`; pin.style.opacity=p(t,.2,.1);
    if(s2)masque(s2,eExpo(p(t,.35,.4))); g.style.transform=`translateX(${-60*s}px)`; g.style.opacity=1-s;};
};

// Liste : panneau à droite, rangées qui arrivent de la droite, l'élément en cours marqué d'une barre rouge.
M.liste = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const pan=el('div','abs',{left:'900px',top:0,width:'1020px',height:'1080px',background:'linear-gradient(270deg,rgba(7,20,43,.95),rgba(7,20,43,.85) 85%,rgba(7,20,43,0))'}); g.appendChild(pan);
  const ti=el('div','abs beb',{left:'1010px',top:'150px',fontSize:'84px',color:'#fff',background:'var(--bleu)',padding:'4px 24px',whiteSpace:'nowrap',clipPath:'inset(0 100% 0 0)'},o.titre); g.appendChild(ti);
  const n=o.items.length, pas=Math.min(108,620/n);
  const rows=o.items.map((it,i)=>{const y=300+i*pas;
    const r=el('div','abs',{left:'1010px',top:y+'px',width:'820px',height:(pas-14)+'px',background:'rgba(255,255,255,.06)',borderLeft:'6px solid transparent'}); g.appendChild(r);
    const num=el('div','abs beb',{left:'0',top:'0',width:(pas-14)+'px',height:(pas-14)+'px',background:'var(--bleu)',color:'#fff',fontSize:(pas*.62)+'px',
       lineHeight:(pas-10)+'px',textAlign:'center'},String(i+1)); r.appendChild(num);
    const tx=el('div','abs int',{left:(pas+10)+'px',top:'0',height:(pas-14)+'px',display:'flex',alignItems:'center',fontSize:Math.min(40,pas*.38)+'px',fontWeight:600,
       color:'#fff',whiteSpace:'nowrap'},it.txt); r.appendChild(tx);
    return {r,it}});
  T.draw=(t)=>{const s=sortie(t,o.duree,.35);
    pan.style.transform=`translateX(${(1-eExpo(p(t,0,.45)))*1020+s*1020}px)`; masque(ti,eExpo(p(t,.2,.4))); ti.style.opacity=1-s;
    let der=-1; rows.forEach((R,i)=>{if(t>=R.it.t)der=i});
    rows.forEach(({r,it},i)=>{const q=eExpo(p(t,it.t,.4)); r.style.transform=`translateX(${(1-q)*700}px)`; r.style.opacity=cl(q*1.5)*(1-s);
      r.style.borderLeftColor=i===der?'#E8283D':'transparent'; r.style.background=i===der?'rgba(31,107,255,.28)':'rgba(255,255,255,.06)'});};
};

// Question finale : 4 tuiles, la tuile citée par la voix se remplit de bleu.
M.choix = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'rgba(5,14,32,.72)'}); g.appendChild(voile);
  const q=el('div','abs beb',{left:0,width:'1920px',top:'140px',textAlign:'center',fontSize:'92px',color:'#fff'},o.question); g.appendChild(q);
  const barre=el('div','abs',{left:'860px',top:'252px',width:'200px',height:'6px',background:'var(--rouge)'}); g.appendChild(barre);
  const tu=o.items.map((it,i)=>{const x=210+(i%2)*780,y=360+Math.floor(i/2)*260;
    const c=el('div','abs',{left:x+'px',top:y+'px',width:'720px',height:'210px',border:'3px solid #1F6BFF',background:'rgba(7,20,43,.9)'}); g.appendChild(c);
    const n=el('div','abs beb',{left:'0',top:'0',width:'130px',height:'210px',background:'#1F6BFF',color:'#fff',fontSize:'120px',lineHeight:'220px',textAlign:'center'},String(i+1)); c.appendChild(n);
    const tx=el('div','abs int',{left:'160px',top:'0',width:'530px',height:'210px',display:'flex',alignItems:'center',fontSize:'40px',fontWeight:700,color:'#fff',lineHeight:'1.15'},it.txt); c.appendChild(tx);
    return {c,it}});
  T.draw=(t)=>{const s=sortie(t,o.duree,.4); voile.style.opacity=eOut(p(t,0,.3))*(1-s);
    const a=eExpo(p(t,.1,.4)); q.style.opacity=a*(1-s); q.style.transform=`translateY(${(1-a)*-40}px)`; barre.style.transform=`scaleX(${eExpo(p(t,.3,.4))})`; barre.style.opacity=1-s;
    tu.forEach(({c,it})=>{const k=eExpo(p(t,it.t,.35)); c.style.opacity=cl(k*1.4)*(1-s); c.style.transform=`translateX(${(1-k)*(it.t%2?1:-1)*120}px)`;
      const act=t>=it.t&&(it.fin==null||t<it.fin); c.style.background=act?'rgba(31,107,255,.92)':'rgba(7,20,43,.9)'; c.style.borderColor=act?'#27D3FF':'#1F6BFF'});};
};

// Fin : fond nuit avec grille, nom de la chaîne, soulignement bleu qui balaie, slogan.
M.fin = (o)=>{
  const g=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const fond=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'radial-gradient(ellipse at center,rgba(10,30,70,.88),rgba(3,8,20,.97))'}); g.appendChild(fond);
  const grille=el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',backgroundImage:'linear-gradient(rgba(39,211,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(39,211,255,.08) 1px,transparent 1px)',backgroundSize:'80px 80px'}); g.appendChild(grille);
  const t1=el('div','abs beb',{left:0,width:'1920px',top:'350px',textAlign:'center',fontSize:'190px',lineHeight:'1',color:'#fff',letterSpacing:'14px',overflow:'hidden'}); g.appendChild(t1);
  const s1=el('div','',{},o.l1); t1.appendChild(s1);
  const sous=el('div','abs',{left:'560px',top:'560px',width:'800px',height:'8px',background:'linear-gradient(90deg,#1F6BFF,#27D3FF)',transformOrigin:'left'}); g.appendChild(sous);
  const pt=el('div','abs',{left:'1352px',top:'556px',width:'16px',height:'16px',background:'var(--rouge)'}); g.appendChild(pt);
  const t2=el('div','abs int',{left:0,width:'1920px',top:'610px',textAlign:'center',fontSize:'50px',color:'#DCE8FF',fontWeight:500},o.l2); g.appendChild(t2);
  T.draw=(t)=>{const s=cl((t-(o.duree-.7))/.7); fond.style.opacity=eOut(p(t,0,.4)); grille.style.opacity=eOut(p(t,0,.8))*.9; grille.style.backgroundPosition=`0 ${t*20}px`;
    s1.style.transform=`translateY(${(1-eExpo(p(t,.15,.6)))*110}%)`;
    sous.style.transform=`scaleX(${eExpo(p(t,.6,.6))})`; pt.style.opacity=p(t,1.1,.1);
    const q=eOut(p(t,1.0,.6)); t2.style.opacity=q; t2.style.transform=`translateY(${(1-q)*16}px)`; g.style.opacity=1-s;};
};

// Étiquette « DIRECT / ESTIMATION / ARCHIVES » : pastille rouge avec point qui clignote, en haut à droite.
M.etiquette = (o)=>{
  const g=el('div','abs int',{right:'70px',top:'64px',background:'var(--rouge)',color:'#fff',fontSize:'28px',fontWeight:800,letterSpacing:'4px',
     padding:'10px 22px 10px 48px',textTransform:'uppercase',clipPath:'inset(0 0 0 100%)'},o.l1); S().appendChild(g);
  const pt=el('div','abs',{left:'18px',top:'19px',width:'16px',height:'16px',borderRadius:'50%',background:'#fff'}); g.appendChild(pt);
  T.draw=(t)=>{const s=sortie(t,o.duree,.3); g.style.clipPath=`inset(0 0 0 ${100-100*eExpo(p(t,0,.4))}%)`; pt.style.opacity=.4+.6*(Math.sin(t*8)>0?1:0); g.style.opacity=1-s;};
};
