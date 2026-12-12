// THÈME « LES PRÉSIDENTS » : or et noir, Oswald, lettres qui glissent, filets dorés.
(function(){const st=document.createElement('style');st.textContent=`
:root{--or:#D6AA46;--or2:#F1D38A;--creme:#EADFC6}
.osw{font-family:Oswald;font-weight:600;text-transform:uppercase}
.dore{background-image:linear-gradient(180deg,#F6DE9C,#D6AA46 55%,#B5862C);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;padding:0 .02em}`;
document.head.appendChild(st)})();

// Nom en bas à gauche : drapeau rond qui tourne en entrant, bandeau qui se déroule, nom qui glisse dedans.
M.nom = (o)=>{
  const g = el('div','abs',{left:'64px',top:'830px',width:'1400px',height:'190px'}); S().appendChild(g);
  const halo = el('div','abs',{left:'-6px',top:'2px',width:'156px',height:'156px',borderRadius:'50%',
     background:'radial-gradient(circle,rgba(214,170,70,.55),rgba(214,170,70,0) 70%)'}); g.appendChild(halo);
  const bande = el('div','abs',{left:'118px',top:'22px',height:o.l2?'118px':'92px',width:'0px',overflow:'hidden',
     background:'linear-gradient(90deg,rgba(10,12,16,.82),rgba(10,12,16,.55) 75%,rgba(10,12,16,0))',borderRadius:'0 6px 6px 0'}); g.appendChild(bande);
  const filet = el('div','abs',{left:'0',top:'0',width:'5px',height:'100%',background:'var(--or)'}); bande.appendChild(filet);
  const n1 = el('div','abs osw ombre',{left:'52px',top:o.l2?'10px':'14px',fontSize:'58px',color:'#fff',letterSpacing:'1px',whiteSpace:'nowrap',lineHeight:'64px'}); bande.appendChild(n1);
  const L1 = lettres(n1,o.l1);
  let n2=null; if(o.l2){n2=el('div','abs int ombre',{left:'54px',top:'74px',fontSize:'31px',color:'var(--creme)',whiteSpace:'nowrap',fontWeight:500},o.l2); bande.appendChild(n2)}
  const dr = el('img','abs',{left:'0',top:'8px',width:'144px',height:'144px',borderRadius:'50%',
     boxShadow:'0 0 0 4px rgba(214,170,70,.95),0 8px 26px rgba(0,0,0,.6)'}); dr.src=o.drapeau; g.appendChild(dr);
  let W=null;
  T.draw = (t)=>{
    if(W==null) W=Math.max(n1.scrollWidth+120, n2?n2.scrollWidth+120:0);
    const D=o.duree, s=Math.max(0,t-(D-.45)), sortie=eIn(cl(s/.45));
    const a=eBack(p(t,0,.55)); dr.style.transform=`scale(${a}) rotate(${(1-eOut(p(t,0,.6)))*-200}deg)`;
    dr.style.opacity=1-sortie;
    halo.style.opacity=(p(t,.2,.3)*(1-p(t,.5,.8)))*1; halo.style.transform=`scale(${.8+.8*p(t,.2,1.1)})`;
    bande.style.width=(W*eExpo(p(t,.25,.6))*(1-sortie))+'px';
    L1.forEach((s,i)=>{const q=eOut(p(t,.38+i*.022,.35));s.style.transform=`translateY(${(1-q)*70}px)`;s.style.opacity=q});
    if(n2){const q=eOut(p(t,.7,.45));n2.style.opacity=q;n2.style.transform=`translateX(${(1-q)*-30}px)`;n2.style.letterSpacing=(3*(1-q))+'px'}
    g.style.transform=`translateX(${-60*sortie}px)`; g.style.opacity=1-sortie;
  };
};

// Grand titre doré au centre bas : lettres qui arrivent floues, filet doré qui se trace, sous-titre décalé.
M.titre = (o)=>{
  const g = el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile = el('div','abs',{left:0,top:'560px',width:'1920px',height:'520px',
     background:'linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.55) 45%,rgba(0,0,0,.6))'}); g.appendChild(voile);
  const t1 = el('div','abs osw',{left:0,width:'1920px',top:'655px',textAlign:'center',fontSize:(o.taille||132)+'px',lineHeight:'1',
     color:'var(--or)',letterSpacing:'4px',whiteSpace:'nowrap',
     filter:'drop-shadow(0 5px 14px rgba(0,0,0,.7))'}); g.appendChild(t1);
  if(o.compte) t1.className+=' dore';
  const L = o.compte? [] : lettres(t1,o.l1);
  L.forEach(x=>x.className+=' dore');
  const ligne = el('div','abs',{left:'960px',top:'812px',height:'4px',width:'0',background:'linear-gradient(90deg,rgba(214,170,70,0),#D6AA46 20%,#F1D38A 50%,#D6AA46 80%,rgba(214,170,70,0))'}); g.appendChild(ligne);
  const t2 = o.l2? el('div','abs int ombre',{left:0,width:'1920px',top:'836px',textAlign:'center',fontSize:'40px',color:'#fff',fontWeight:500},o.l2):null;
  if(t2) g.appendChild(t2);
  const src = o.src? el('div','abs int ombre',{left:0,width:'1920px',top:'894px',textAlign:'center',fontSize:'24px',color:'rgba(234,223,198,.85)',letterSpacing:'2px',textTransform:'uppercase'},o.src):null;
  if(src) g.appendChild(src);
  let lw=null;
  // compteur
  let num=null; if(o.compte){num=L; }
  T.draw = (t)=>{
    const D=o.duree, sortie=eIn(cl((t-(D-.4))/.4));
    if(lw==null) lw=Math.min(1100, t1.scrollWidth+160);
    voile.style.opacity=eOut(p(t,0,.35))*(1-sortie);
    if(o.compte){ // texte = préfixe + nombre animé + suffixe, recalculé à chaque image
      const q=eExpo(p(t,.1,1.3)); const v=o.compte.de+(o.compte.a-o.compte.de)*q;
      const an=!(o.compte.dec)&&o.compte.a>=1000&&o.compte.a<=2100; // une année s'écrit sans espace : 1957, pas 1 957
      t1.textContent=(o.compte.pre||'')+(an?String(Math.round(v)):fr(v,o.compte.dec||0))+(o.compte.suf||'');
      t1.style.transform=`scale(${.85+.15*eBack(p(t,0,.5))})`; t1.style.opacity=p(t,0,.2)*(1-sortie);
      t1.style.filter=`drop-shadow(0 5px 14px rgba(0,0,0,.7)) blur(${(1-p(t,0,.3))*10+sortie*12}px)`;
    } else {
      L.forEach((s,i)=>{const q=eOut(p(t,.05+i*.035,.45));
        s.style.transform=`translateY(${(1-q)*45}px) scale(${1.25-.25*q})`;s.style.opacity=q;s.style.filter=q<1?`blur(${(1-q)*14}px)`:'none'});
      t1.style.opacity=1-sortie; t1.style.filter=`drop-shadow(0 5px 14px rgba(0,0,0,.7)) blur(${sortie*12}px)`;
      t1.style.transform=`translateY(${-30*sortie}px)`;
    }
    const lq=eIO(p(t,.3,.6)); ligne.style.width=(lw*lq*(1-sortie))+'px'; ligne.style.left=(960-lw*lq*(1-sortie)/2)+'px';
    if(t2){const q=eOut(p(t,.55,.5)); t2.style.opacity=q*(1-sortie); t2.style.transform=`translateY(${(1-q)*18}px)`; t2.style.letterSpacing=(6*(1-q))+'px'}
    if(src){const q=eOut(p(t,.85,.5)); src.style.opacity=q*(1-sortie)}
  };
};

// Titre de défi : pastille « DÉFI N°x » + grand titre, barre dorée, fond assombri à gauche.
M.chapitre = (o)=>{
  const g = el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile = el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',
     background:'linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.35) 55%,rgba(0,0,0,0))'}); g.appendChild(voile);
  const num = el('div','abs osw',{left:'150px',top:'250px',fontSize:'420px',lineHeight:'1',color:'rgba(214,170,70,.0)',
     webkitTextStroke:'3px rgba(214,170,70,.55)'},o.n); g.appendChild(num);
  const pas = el('div','abs osw',{left:'160px',top:'420px',fontSize:'40px',color:'#111',background:'var(--or)',padding:'6px 22px',letterSpacing:'6px',clipPath:'inset(0 100% 0 0)'},(o.etiquette||'DÉFI N°')+o.n); g.appendChild(pas);
  const ti = el('div','abs osw ombre',{left:'156px',top:'492px',fontSize:'104px',lineHeight:'1.02',color:'#fff',width:'1500px'}); g.appendChild(ti);
  const lignes = o.titre.split('|').map(x=>{const d=el('div','',{overflow:'hidden',paddingBottom:'6px'});ti.appendChild(d);const s=el('div','',{},x);d.appendChild(s);return s});
  const barre = el('div','abs',{left:'160px',top:(500+lignes.length*112)+'px',height:'6px',width:'0',background:'var(--or)'}); g.appendChild(barre);
  T.draw=(t)=>{
    const D=o.duree, sortie=eIn(cl((t-(D-.45))/.45));
    voile.style.opacity=eOut(p(t,0,.4))*(1-sortie);
    num.style.opacity=eOut(p(t,.1,.6))*(1-sortie); num.style.transform=`translateX(${(1-eOut(p(t,0,1.2)))*-80+t*6}px)`;
    pas.style.clipPath=`inset(0 ${100-100*eExpo(p(t,.15,.5))}% 0 0)`; pas.style.opacity=1-sortie;
    lignes.forEach((s,i)=>{const q=eExpo(p(t,.35+i*.12,.6)); s.style.transform=`translateY(${(1-q)*115}%)`;});
    ti.style.opacity=1-sortie; ti.style.transform=`translateX(${-80*sortie}px)`;
    barre.style.width=(380*eIO(p(t,.7,.6))*(1-sortie))+'px';
  };
};

// Lieu : épingle + « KIGALI · RWANDA » en haut à gauche.
M.lieu = (o)=>{
  const g = el('div','abs',{left:'70px',top:'70px'}); S().appendChild(g);
  const pin = el('div','abs',{left:0,top:'6px',width:'26px',height:'26px',borderRadius:'50% 50% 50% 0',background:'var(--or)',transform:'rotate(-45deg)'}); g.appendChild(pin);
  const pt = el('div','abs',{left:'8px',top:'14px',width:'10px',height:'10px',borderRadius:'50%',background:'#111'}); g.appendChild(pt);
  const tx = el('div','abs osw ombre',{left:'48px',top:'-4px',fontSize:'40px',color:'#fff',letterSpacing:'5px',whiteSpace:'nowrap',clipPath:'inset(0 100% 0 0)'},o.l1); g.appendChild(tx);
  const s2 = o.l2?el('div','abs int ombre',{left:'50px',top:'48px',fontSize:'24px',color:'var(--creme)',letterSpacing:'3px',whiteSpace:'nowrap',textTransform:'uppercase'},o.l2):null; if(s2)g.appendChild(s2);
  T.draw=(t)=>{const D=o.duree, sortie=eIn(cl((t-(D-.35))/.35));
    const a=eBack(p(t,0,.45)); pin.style.transform=`translateY(${(1-a)*-40}px) rotate(-45deg)`; pin.style.opacity=p(t,0,.15);
    pt.style.opacity=p(t,.2,.2);
    tx.style.clipPath=`inset(0 ${100-100*eExpo(p(t,.25,.6))}% 0 0)`;
    if(s2){s2.style.opacity=eOut(p(t,.6,.4));}
    g.style.opacity=1-sortie;};
};


// Liste : titre à gauche, éléments qui s'ajoutent un par un quand la voix les dit (coche dorée).
M.liste = (o)=>{
  const g = el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile = el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',
     background:'linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,.55) 50%,rgba(0,0,0,.15))'}); g.appendChild(voile);
  const ti = el('div','abs osw ombre',{left:'140px',top:'150px',fontSize:'78px',color:'#fff',lineHeight:'1.05',width:'1600px'},o.titre); g.appendChild(ti);
  const barre = el('div','abs',{left:'142px',top:'250px',height:'6px',width:'0',background:'var(--or)'}); g.appendChild(barre);
  const n=o.items.length, pas=Math.min(112, 640/n);
  const lignes = o.items.map((it,i)=>{
    const y = 300 + i*pas;
    const l = el('div','abs',{left:'140px',top:y+'px',height:(pas-16)+'px',display:'flex',alignItems:'center'}); g.appendChild(l);
    const pastille = el('div','abs osw',{left:'0',top:((pas-16-62)/2)+'px',width:'62px',height:'62px',borderRadius:'50%',background:'var(--or)',color:'#111',
       fontSize:'34px',display:'flex',alignItems:'center',justifyContent:'center'},String(i+1)); l.appendChild(pastille);
    const tx = el('div','abs osw ombre',{left:'92px',top:((pas-16-64)/2)+'px',fontSize:Math.min(58,pas*.52)+'px',lineHeight:'64px',color:'#fff',whiteSpace:'nowrap'},it.txt); l.appendChild(tx);
    return {pastille,tx,it};
  });
  T.draw=(t)=>{const D=o.duree, sortie=eIn(cl((t-(D-.4))/.4));
    voile.style.opacity=eOut(p(t,0,.4))*(1-sortie);
    const a=eOut(p(t,.05,.5)); ti.style.opacity=a*(1-sortie); ti.style.transform=`translateX(${(1-a)*-40}px)`;
    barre.style.width=(300*eIO(p(t,.3,.6))*(1-sortie))+'px';
    let der=-1; lignes.forEach((L,i)=>{if(t>=L.it.t)der=i});
    lignes.forEach(({pastille,tx,it},i)=>{const k=eBack(p(t,it.t,.4)), q=eOut(p(t,it.t+.08,.45));
      pastille.style.transform=`scale(${k})`; pastille.style.opacity=cl(p(t,it.t,.15))*(1-sortie);
      tx.style.opacity=q*(1-sortie)*(i===der?1:.72); tx.style.transform=`translateX(${(1-q)*40}px)`;
      tx.style.color = i===der?'#F1D38A':'#fff';});
  };
};

// Question finale : 2 à 5 choix qui apparaissent un par un quand la voix les dit.
M.choix = (o)=>{
  const g = el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile = el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'rgba(6,8,12,.6)'}); g.appendChild(voile);
  const q = el('div','abs osw ombre',{left:0,width:'1920px',top:'150px',textAlign:'center',fontSize:'84px',color:'#fff',letterSpacing:'2px'},o.question); g.appendChild(q);
  const N=o.items.length, H=N>4?170:200, Y0=N>4?320:380, DY=N>4?200:250;
  const cartes = o.items.map((it,i)=>{
    const seul = N%2===1 && i===N-1;                       // dernier choix seul sur sa ligne : centré
    const x = seul?600:210+(i%2)*780, y = Y0+Math.floor(i/2)*DY;
    const c = el('div','abs',{left:x+'px',top:y+'px',width:'720px',height:H+'px',borderRadius:'14px',
      background:'linear-gradient(135deg,rgba(28,32,40,.92),rgba(14,16,22,.92))',boxShadow:'0 14px 40px rgba(0,0,0,.5)',border:'2px solid rgba(214,170,70,.35)'}); g.appendChild(c);
    const n = el('div','abs osw',{left:'34px',top:((H-100)/2)+'px',fontSize:'100px',lineHeight:'1',color:'var(--or)'},String(i+1)); c.appendChild(n);
    const tx = el('div','abs osw',{left:'130px',top:'0',height:H+'px',width:'560px',display:'flex',alignItems:'center',fontSize:(N>4?'46px':'50px'),lineHeight:'1.05',color:'#fff'},it.txt); c.appendChild(tx);
    return {c,it};
  });
  T.draw=(t)=>{const D=o.duree, sortie=eIn(cl((t-(D-.4))/.4));
    voile.style.opacity=eOut(p(t,0,.4))*(1-sortie);
    const a=eOut(p(t,.1,.5)); q.style.opacity=a*(1-sortie); q.style.transform=`translateY(${(1-a)*-30}px)`;
    cartes.forEach(({c,it})=>{const k=eBack(p(t,it.t,.45)); c.style.opacity=cl(p(t,it.t,.25))*(1-sortie);
      c.style.transform=`translateY(${(1-k)*60}px) scale(${.92+.08*k})`;
      const act = t>=it.t && (it.fin==null || t<it.fin);
      c.style.borderColor = act?'rgba(241,211,138,1)':'rgba(214,170,70,.35)';
      c.style.boxShadow = act?'0 0 0 2px rgba(214,170,70,.6),0 14px 50px rgba(214,170,70,.25)':'0 14px 40px rgba(0,0,0,.5)';});
  };
};

// Carton de fin (nom de la chaîne + slogan).
M.fin = (o)=>{
  const g = el('div','abs',{left:0,top:0,width:'1920px',height:'1080px'}); S().appendChild(g);
  const voile = el('div','abs',{left:0,top:0,width:'1920px',height:'1080px',background:'radial-gradient(ellipse at center,rgba(8,10,14,.55),rgba(4,5,8,.92))'}); g.appendChild(voile);
  const t1 = el('div','abs osw',{left:0,width:'1920px',top:'360px',textAlign:'center',fontSize:'150px',color:'#fff',letterSpacing:'10px',lineHeight:'1'}); g.appendChild(t1);
  const L=lettres(t1,o.l1);
  const barre = el('div','abs',{left:'960px',top:'560px',height:'6px',width:'0',background:'var(--or)'}); g.appendChild(barre);
  const t2 = el('div','abs int',{left:0,width:'1920px',top:'600px',textAlign:'center',fontSize:'52px',color:'var(--creme)',fontStyle:'italic'},o.l2); g.appendChild(t2);
  T.draw=(t)=>{const D=o.duree, sortie=cl((t-(D-.7))/.7);
    voile.style.opacity=eOut(p(t,0,.5));
    L.forEach((s,i)=>{const q=eOut(p(t,.15+i*.04,.6));s.style.opacity=q;s.style.filter=`blur(${(1-q)*16}px)`;s.style.transform=`translateY(${(1-q)*30}px)`});
    const b=eIO(p(t,.8,.7)); barre.style.width=(420*b)+'px'; barre.style.left=(960-210*b)+'px';
    const q2=eOut(p(t,1.2,.7)); t2.style.opacity=q2; t2.style.transform=`translateY(${(1-q2)*16}px)`;
    g.style.opacity=1-sortie;};
};


// Étiquette en haut à droite (ex. « ARCHIVES », « ESTIMATION ») : filet doré + texte.
M.etiquette = (o)=>{
  const g = el('div','abs',{right:'70px',top:'70px',display:'flex',alignItems:'center',gap:'14px'}); S().appendChild(g);
  const f = el('div','',{width:'0px',height:'4px',background:'var(--or)'}); g.appendChild(f);
  const tx = el('div','osw ombre',{fontSize:'34px',color:'#fff',letterSpacing:'6px',clipPath:'inset(0 100% 0 0)'},o.l1); g.appendChild(tx);
  T.draw=(t)=>{const s=sortie(t,o.duree,.35); f.style.width=(60*eOut(p(t,0,.4)))+'px';
    tx.style.clipPath=`inset(0 ${100-100*eExpo(p(t,.2,.5))}% 0 0)`; g.style.opacity=1-s;};
};
