'use strict';
/* ---------- Cabine do jato ----------
   Desenho próprio, no estilo dos jatos comerciais atuais: seis ecrãs, painel superior,
   montante central e manche lateral. Mesmas unidades da cabine pequena (metros). */
let perto=false; // vista aproximada dos ecrãs do comandante
function buildCabineJato(L,box,Sd){
  const T=THREE,G=parts.cabGrande=new T.Group();cabSc.add(G);
  const az=L(0x5b6368,.72),ae=L(0x3d4549,.8),pr=L(0x14191d,.92),cz=L(0x7f888d,.7),met=Sd(0x9aa3a8,.35,.8);
  let alvoG=G;const teto=parts.tetoJ=new T.Group();teto.position.y=-.088;G.add(teto); // o teto fica baixo, só a borda entra no enquadramento
  const add=(g,m,x=0,y=0,z=0,p=alvoG)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
  const viga=(a,b,w,d,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=add(box(w,v.length(),d),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o};
  const chapa=(p,m)=>{const g=new T.BufferGeometry(),q=[0,1,2,0,2,3].flatMap(i=>p[i]);g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));g.computeVertexNormals();const n=m.clone();n.onBeforeCompile=m.onBeforeCompile;n.customProgramCacheKey=m.customProgramCacheKey;n.side=T.DoubleSide;return add(g,n)};
  const perfil=(pts,z,d,m,b=.012)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3});return add(g,m,0,0,z)};
  // corpo do painel e poço dos pés
  add(box(2.4,.74,.08),ae,0,-.09,-1.05);add(box(2.3,.9,.06),pr,0,-.8,-1.06);add(box(2.4,.04,2.2),pr,0,-.95,-.1);
  // pala do painel, com a faixa de comandos ao centro
  perfil([[-1.16,.262],[-1.16,.318],[-.50,.412],[.50,.412],[1.16,.318],[1.16,.262],[.52,.285],[-.52,.285]],-1.12,.205,ae);
  perfil([[-1.19,.333],[-.51,.428],[.51,.428],[1.19,.333],[1.19,.345],[.51,.440],[-.51,.440],[-1.19,.345]],-1.24,.345,pr,.006);
  const fc=parts.fcuC=document.createElement('canvas');fc.width=1440;fc.height=150;const ft=parts.fcuT=new T.CanvasTexture(fc);ft.encoding=T.sRGBEncoding;ft.anisotropy=4;
  parts.fcu=add(new T.PlaneGeometry(.96,.1),new T.MeshStandardMaterial({map:ft,color:0x555555,roughness:.6,emissive:0xffffff,emissiveMap:ft,emissiveIntensity:.8}),0,.348,-.8995);
  const bot=(x,y,z,r,l,m=met)=>{const o=add(new T.CylinderGeometry(r,r*1.12,l,18),m,x,y,z);o.rotation.x=Math.PI/2;return o};
  for(const x of [.355,.42])bot(x,.316,-.888,.012,.024);
  for(const s of [-1,1]){for(const x of [.60,.68,.80])add(box(.022,.016,.012),pr,s*x,.318,-.899);add(box(.05,.012,.03),pr,s*.72,.283,-.90)}
  // montante central, montantes laterais e molduras
  viga([0,.41,-1.27],[0,.945,-.83],.062,.075,az);viga([0,.42,-1.235],[0,.94,-.80],.03,.05,cz);add(box(.12,.035,.09),ae,0,.915,-.835);add(box(.03,.012,.012),pr,0,.67,-1.0);
  for(const s of [-1,1]){
    viga([s*1.135,.27,-1.13],[s*.965,.97,-.72],.10,.12,az);viga([s*1.092,.30,-1.09],[s*.93,.95,-.69],.022,.05,cz);
    viga([s*1.27,.28,-.42],[s*1.10,1.0,-.30],.09,.13,az);
    // consola lateral: peitoril, parede, apoio e altifalante
    chapa([[s*1.12,.30,-1.14],[s*1.3,.27,-.40],[s*1.3,-.95,-.40],[s*1.12,-.95,-1.14]],az);chapa([[s*1.3,.27,-.40],[s*1.3,.27,1],[s*1.3,-.95,1],[s*1.3,-.95,-.40]],az);
    viga([s*1.12,.30,-1.14],[s*1.28,.28,-.42],.07,.05,ae);viga([s*1.29,.28,-.42],[s*1.29,.28,1],.08,.05,ae);
    const c=add(box(.26,.5,.62),ae,s*1.02,-.36,-.60);c.rotation.y=s*-.12;
    alvoG=teto;
    // teto escuro dos lados do painel superior
    chapa([[s*.46,.925,-.82],[s*.98,.985,-.74],[s*1.12,1.0,-.28],[s*.46,1.19,-.10]],pr);chapa([[s*.46,1.19,-.10],[s*1.12,1.0,-.28],[s*1.25,1.0,1],[s*.46,1.25,1]],pr);
    viga([s*.0,.925,-.825],[s*1.0,.985,-.74],.045,.06,cz);viga([s*.99,.985,-.73],[s*1.13,1.0,-.28],.05,.07,az);viga([s*1.12,1.0,-.30],[s*1.22,1.0,1],.06,.07,az);
    const al=add(new T.CylinderGeometry(.055,.06,.02,28),ae,s*.72,.99,-.52);al.rotation.set(-1.2,0,s*-.3);
    viga([s*.445,.915,-.81],[s*.445,1.18,-.10],.03,.035,ae);alvoG=G;
  }
  add(box(2.4,2.2,.05),pr,0,.1,1.0);
  // painel superior
  alvoG=teto;
  const luz=(c,x,y,w,h,k)=>{c.fillStyle='#0a0d0f';c.fillRect(x,y,w,h);c.strokeStyle='#5d6c76';c.lineWidth=1.5;c.strokeRect(x,y,w,h);if(k){c.fillStyle=k;c.fillRect(x+w*.18,y+h*.56,w*.64,h*.24)}};
  const ov=canvas(1024,860,(c,w,h)=>{c.fillStyle='#2f3d48';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){c.fillStyle=i%2?'rgba(255,255,255,.03)':'rgba(0,0,0,.08)';c.fillRect(hash(i,1)*w,hash(i,2)*h,2,2)}
    c.strokeStyle='#11181d';c.lineWidth=5;for(const x of [262,762]){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
    const NM=[['ADIRS','OXIGÉNIO','ELEVADORES','GRAVADOR','LUZES EXT.','SINAIS'],['FOGO MOT. 1 / 2','HIDRÁULICA','COMBUSTÍVEL','ELÉTRICA','AR','ANTIGELO','CABINE'],['RÁDIO','AR AUX.','CARGA','VENTILAÇÃO','MANUTENÇÃO','LIMPA-VIDROS']];
    NM.forEach((l,k)=>{const x0=[14,276,776][k],W=[236,474,236][k],H=h/l.length;l.forEach((t,j)=>{const y=j*H;c.strokeStyle='#18222a';c.lineWidth=3;c.beginPath();c.moveTo(x0-10,y);c.lineTo(x0+W+10,y);c.stroke();txt(c,t,x0+W/2,y+17,19,'#d9e2e4','center',600);c.strokeStyle='#c9d6d880';c.lineWidth=1.4;c.beginPath();c.moveTo(x0+6,y+30);c.lineTo(x0+W-6,y+30);c.stroke();
      const n=k==1?8:4,bw=W/n;for(let r=0;r<2;r++)for(let i=0;i<n;i++){const q=hash(i+k*9,j*7+r);if(q<.16)continue;luz(c,x0+i*bw+bw*.16,y+42+r*(H-46)/2,bw*.68,(H-60)/2,q>.93?'#ff9a2e':q>.80?'#4fe07c':q>.62?'#e4ebec':0)}
      if(k==1&&j>0&&j<4){c.strokeStyle='#4fe07c';c.lineWidth=3;c.beginPath();c.moveTo(x0+30,y+H*.62);c.lineTo(x0+W-30,y+H*.62);c.stroke()}})});
    for(const x of [330,630]){c.fillStyle='#a5210f';c.fillRect(x,46,66,44);c.fillStyle='#ffffff40';c.fillRect(x+6,50,54,6)}});
  parts.supT=chapa([[-.43,.912,-.80],[.43,.912,-.80],[.43,1.165,-.10],[-.43,1.165,-.10]],new T.MeshStandardMaterial({map:ov,roughness:.75,emissive:0xffffff,emissiveMap:ov,emissiveIntensity:.32}));
  // botões rotativos do painel superior, orientados com ele
  {const ang=Math.atan2(.253,.70),pos=(u,v)=>[-.43+.86*u,.912+.253*v-.012,-.80+.70*v],mk=(u,v)=>{const o=add(new T.CylinderGeometry(.011,.013,.026,14),cz,...pos(u,v));o.rotation.x=-ang;const r=add(box(.005,.03,.02),met,...pos(u,v));r.rotation.x=-ang;r.position.y-=.004};
    for(const [u,v] of [[.06,.08],[.12,.08],[.18,.08],[.36,.24],[.46,.24],[.54,.24],[.64,.24],[.32,.42],[.68,.42],[.80,.10],[.90,.10],[.86,.30],[.06,.40],[.14,.40],[.5,.55],[.4,.55],[.6,.55],[.9,.52]])mk(u,v)}
  alvoG=G;
  // pedestal e manches laterais
  add(box(.34,.42,.5),ae,0,-.62,-.80);
  const manche=(s,vivo)=>{const g=new T.Group();g.position.set(s*.825,-.085,-.80);G.add(g);const b=add(box(.09,.06,.12),ae,0,-.05,0,g);const c=add(new T.CylinderGeometry(.022,.042,.045,20),pr,0,0,0,g),w=new T.Group();g.add(w);g.w=w;
    const h=add(new T.CylinderGeometry(.0165,.021,.105,16),pr,0,.07,0,w);add(new T.SphereGeometry(.0245,18,14),pr,0,.13,0,w).scale.set(1,1.05,1.2);add(new T.CylinderGeometry(.007,.007,.012,12),L(0xc23a18,.5),s*-.004,.149,.014,w).rotation.x=.5;add(box(.016,.02,.02),cz,0,.115,-.024,w);g.lado=1;return g};
  parts.ykJ=manche(-1);manche(1);
  // manetes: duas alavancas que correm juntas
  const lv=parts.levJ=new T.Group();cabSc.add(lv);for(const s of [-1,1]){add(box(.026,.03,.05),cz,s*.017,0,.03,lv);add(box(.008,.02,.04),pr,s*.017,0,.01,lv)}
  G.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});lv.traverse(o=>{if(o.isMesh)o.castShadow=true});
}
/* faixa de comandos sob o para-brisas: valores do voo e piloto automático */
const FCU_J=['vel','rumo','alt','vs'];
function fcuTecla(x,y){ // o que está debaixo do ponto tocado
  if(x<262)return['ap','nav','app'][clamp((x-8)/84|0,0,2)];if(x>1178)return null;const i=clamp((x-290)/217|0,0,3),u=x-290-i*217;return FCU_J[i]+(u<103?'-':'+');
}
function fcu(){
  const c=parts.fcuC.getContext('2d'),nt=HORA=='noite';c.fillStyle=nt?'#12181c':'#33424d';c.fillRect(0,0,1440,150);c.fillStyle='#0008';for(const x of [262,1178])c.fillRect(x-2,0,4,150);
  const h=(S.p[1]-EL-AV.h)*FT,sel=ap.on&&!ap.nav&&!ap.app,V=[['VEL',ap.on?ap.velM?apVel():ap.vel:S.ias*KT,3,ap.on&&!ap.velM],['RUMO',sel?ap.rumo:rumo(S.ps),3,sel],['ALT',sel?ap.alt:Math.max(0,Math.round(h/10)*10),5,sel],['V/S',sel&&ap.vs?ap.vs:Math.round(S.vs*FT*60/100)*100,0,sel&&ap.vs]];
  V.forEach(([a,b,n,m],i)=>{const x=290+i*217;c.fillStyle='#070a08';c.fillRect(x,8,206,72);txt(c,a,x+34,28,20,'#c8b07a','center',600);if(m){c.fillStyle='#4fe07c';c.beginPath();c.arc(x+34,58,7,0,7);c.fill()}txt(c,n?String(Math.round(b)).padStart(n,'0'):sgn(b),x+128,46,48,'#ffb84a');
    for(const s of [0,1]){const g=held.fcu&&FR.k==FCU_J[i]+'-+'[s];c.fillStyle=g?'#c9d2d6':nt?'#1d262b':'#4c5b66';c.fillRect(x+s*105,90,101,52);txt(c,s?'+':'−',x+s*105+50,116,46,g?'#111':'#fff')}});
  [['AP',ap.on],['ROTA',ap.on&&ap.nav],['ILS',ap.on&&ap.app]].forEach(([t,on],i)=>{const x=10+i*84;c.fillStyle='#0a0d0f';c.fillRect(x,14,76,122);c.strokeStyle='#7d8d98';c.lineWidth=2.5;c.strokeRect(x,14,76,122);txt(c,t,x+38,52,28,'#fff');c.fillStyle=on?'#4fe07c':'#222b30';c.fillRect(x+12,92,52,16)});
  const q=(x,t,on,co)=>{c.fillStyle='#0a0d0f';c.fillRect(x,18,74,60);c.strokeStyle='#5d6c76';c.lineWidth=2;c.strokeRect(x,18,74,60);txt(c,t,x+37,38,17,'#e4ebec','center',600);c.fillStyle=on?co:'#222b30';c.fillRect(x+12,56,50,11)};
  q(1186,'TREM',S.trx>.98,'#4fe07c');q(1270,'FLAPS',S.flap>0,'#4fe07c');q(1354,'ALERTA',S.stall||S.terr||emer.nome,'#ff4a2a');
  parts.fcuT.needsUpdate=true;
}
/* ecrã central de cima: motores e configuração */
function motores(c,w,h){
  const fs=clamp(Math.min(w/17,h/12),9.5,20);c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.fillStyle='#05080a';c.fillRect(0,0,w,h);const R=Math.min(w*.17,h*.25),y=h*.32;
  [0,1].forEach(i=>{const x=w*(.27+i*.46),ko=!i&&emer.motor,n1=ko?6.4:clamp(21+S.rpm*78+(i?.3:0),0,104),a=v=>(-210+v*2.2)*D;c.lineWidth=2;c.strokeStyle='#dfe7e6';c.beginPath();c.arc(x,y,R,a(0),a(92));c.stroke();c.strokeStyle='#ff4a2a';c.lineWidth=3.5;c.beginPath();c.arc(x,y,R,a(95),a(104));c.stroke();
    const q=a(n1);line(c,[[x,y],[x+Math.cos(q)*R*.95,y+Math.sin(q)*R*.95]],GN,2.6);c.fillStyle='#000';c.fillRect(x-fs*.2,y+R*.18,R*1.15,fs*1.4);txt(c,nf(n1,1),x+R*1.0,y+R*.18+fs*.75,fs*1.15,GN,'right');
    txt(c,String(ko?185:Math.round(390+S.rpm*330)),x,h*.665,fs*1.1,GN);txt(c,String(ko?0:Math.round((.32+S.rpm*2.5)*100)*10),x,h*.775,fs*1.1,GN)});
  txt(c,'N1',w/2,y-R*.3,fs,'#dfe7e6','center',600);txt(c,'%',w/2,y+R*.35,fs*.85,'#6fd3ff');txt(c,'EGT °C',w/2,h*.665,fs*.85,'#dfe7e6','center',600);txt(c,'kg/h',w/2,h*.775,fs*.85,'#6fd3ff','center',600);
  line(c,[[6,h*.84],[w-6,h*.84]],'#dfe7e660',1);txt(c,`Flaps ${S.flap*10}°`,8,h*.925,fs*1.1,Math.abs(S.fl-S.flap/3)>.02?'#6fd3ff':GN,'left');txt(c,S.trx>.98?'Trem baixo':S.trx<.02?'Trem cima':'Trem…',w-8,h*.925,fs*1.1,S.trx>.98?GN:S.trx<.02?'#dfe7e6':YL,'right');
  if(S.gnd&&C.brake>.3&&S.thr<.1&&S.ias>8){c.fillStyle='#05080a';c.fillRect(w*.3,h*.02,w*.4,fs*1.3);txt(c,'REVERSO',w/2,h*.02+fs*.7,fs*1.05,YL)}
  c.restore();
}
