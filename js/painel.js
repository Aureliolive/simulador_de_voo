'use strict';
/* ---------- Painel do avião: disposição, ecrãs e comandos clicáveis ----------
   Coordenadas em milésimos de metro sobre a face do painel (1080 = 1,08 m). */
const grid=(x,y,w,h,g,ids)=>ids.map((id,i)=>[id,[x+(i%3)*(w+g),y+(i/3|0)*(h+g),w,h]]);
const LAY={
  wide:{H:560,q:1.5,pfd:[96,14,424,326],mfd:[534,14,366,326],cdi:[914,14,156,326],ann:[10,14,76,326],msg:[96,350,424,34],flp:[10,350,112,202],thr:[534,350,92,202],yk:null,
    btn:[['rl',[636,350,62,97]],['rr',[704,350,62,97]],['brk',[636,455,130,97]],...grid(776,350,92,97,8,['rm','rp','ins','cam','snd','pau'])]},
  tall:{H:1290,q:1.2,pfd:[14,16,1052,416],mfd:[14,446,640,400],cdi:[668,446,398,400],msg:[14,858,1052,62],thr:[14,934,150,346],yk:[862,1105,1.5],btn:grid(178,934,148,110,8,['fu','fd','brk','rl','rr','rp','cam','snd','pau'])},
  jato:{g:'cabGrande',mao:'ykJ',alav:'levJ',olho:{y:.70,larg:2.06},W:1960,H:640,top:.238,z:-1.004,q:1.2,ann:[14,34,70,236],pfd:[96,34,366,366],mfd:[474,34,366,366],mot:[856,34,248,206],cdi:[856,252,248,176],msg:[96,412,744,34],thr:[860,440,84,190],flp:[952,440,84,190],
    cop:[['mfd',[1120,34,366,366]],['pfd',[1498,34,366,366]]],btn:[...['rl','rr','rp','ins','zoom','cam','snd','pau'].map((id,i)=>[id,[152+i*86.4,458,82,92]]),['gear',[1042,440,66,92]],['brk',[1042,538,66,92]]]},
  helice:{W:1640,H:660,top:.38,z:-1.0,q:1.25,R:62,g:'cabHel',mao:'ykH',alav:'levP',olho:{y:.62,larg:2.2,dx:.15},rel:[[160,296,432,568],[1072,1208,1344,1480]],lin:[156,300],
    msg:[560,44,520,30],pfd:[646,88,348,186],mfd:[646,284,348,160],annH:[122,376,500,28],thr:[592,458,86,194],flp:[686,458,98,194],btn:grid(794,458,82,61,5,['rl','rr','brk','rp','ins','zoom','cam','snd','pau'])},
  digital:{W:1560,H:726,top:.385,z:-1.0,q:1.25,R:54,g:'cabDig',mao:'ykD',alav:'levP',cont:(...a)=>contornoD(...a),olho:{y:.625,larg:2.18,dx:0},telas:[[216,92,490,358],[854,92,490,358]],res:[[506,537],[625,537],[744,537],[863,537]],
    msg:[480,50,600,30],pfd:[216,92,490,358],tira:[854,92,104,358],mfd:[960,92,384,358],annH:[448,456,480,20],thr:[942,476,82,232],flp:[1032,476,96,232],btn:['rl','rr','brk','rp','ins','zoom','ap','cam','snd','pau'].map((id,i)=>[id,[446+i%5*97,606+(i/5|0)*57,92,53]])},
  low:{H:330,q:1.5,pfd:[112,12,330,276],mfd:[452,12,240,276],msg:[112,294,580,30],thr:[10,12,92,306],yk:[985,165,.72],btn:grid(702,12,60,98,6,['fu','fd','brk','rl','rr','rp','cam','snd','pau'])}
};
let openTop=false,lay=null,dashS=1,msg=['',0],rng=1;const RNG=[1,2,4];
function dashFit(k,s){
  dashS=clamp(s,.3,1.1);{const L=LAY[k];L.q0=L.q0||L.q;const q=clamp(Math.ceil(s*QL.base*1.12/.15)*.15,.9,L.q0);if(q!=L.q){L.q=q;L.bg=null;if(lay===L)lay=null}}if(lay===LAY[k])return;lay=LAY[k];const H=lay.H,W=lay.W||1080,J=!!lay.g;dashC.width=W*lay.q;dashC.height=H*lay.q;dashT.dispose();dashN=0;
  parts.dash.scale.set(W/1080,H/440,1);parts.dash.position.set(0,(lay.top??.415)-H/2000,lay.z??-.605);
  parts.cabPeq.visible=!J;for(const n of ['cabGrande','cabHel','cabDig'])parts[n].visible=lay.g==n;const al=lay.alav||'levP';for(const n of ['levP','levJ'])parts[n].visible=n==al;parts.lev=parts[al];parts.yk=parts[lay.mao||'ykP'];
  if(J){parts.yk.z0=parts.yk.position.z;return}
  parts.low.forEach(o=>o.visible=k=='wide');parts.floor.position.y=k=='tall'?-1.3:-.38;
  const g=parts.yk,y=lay.yk;if(y){g.position.set(y[0]/1000-.54,.415-y[1]/1000,-.5);g.scale.setScalar(y[2])}else{g.position.set(-.24,.055,-.34);g.scale.setScalar(1)}g.z0=g.position.z;
}
// ponto do painel (em milésimos) para coordenadas da cabine
const noPainel=(x,y)=>[(x-(lay.W||1080)/2)/1000,(lay.top??.415)-y/1000,lay.z??-.605];
const LBL={ap:['Piloto','AUTO'],zoom:['Perto','+'],gear:['Trem','▼'],fu:['Flaps','▲'],fd:['Flaps','▼'],rl:['Leme','◀'],rr:['Leme','▶'],brk:['Freio','●'],rm:['Radar','−'],rp:['Radar','+'],ins:['Painel','⇄'],cam:['Câmera','◉'],snd:['Som','♪'],pau:['Pausa','❚❚']};
const rect=(c,[x,y,w,h],r=8)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)};
function face0(L){ // chapa do painel, desenhada uma vez por disposição
  const W=L.W||1080;return canvas(W*L.q,L.H*L.q,c=>{c.scale(L.q,L.q);if(L.rel||L.cont){c.beginPath();(L.cont||contorno)(c,W,L.H);c.closePath();c.clip()}const g=c.createLinearGradient(0,0,0,L.H);g.addColorStop(0,L.cont?'#55564f':L.rel?'#2a2c2f':L.W?'#333b40':'#262d30');g.addColorStop(1,L.cont?'#2f302d':L.rel?'#1d1f21':L.W?'#4c565c':'#3a4346');c.fillStyle=g;c.fillRect(0,0,W,L.H);
    for(let i=0;i<14000;i++){c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.10)';c.fillRect(hash(i,1)*W,hash(i,2)*L.H,1.6,1.6)}
    if(L.cont)chapaDigital(c,L);else if(L.rel){ // placas dos mostradores, parafusos, interruptores e disjuntores
      const par=(x,y,r=3.4)=>{c.fillStyle='#7d8486';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle='#1a1c1e';c.lineWidth=1;c.beginPath();c.moveTo(x-r*.7,y);c.lineTo(x+r*.7,y);c.stroke()};
      for(const l of L.rel)for(const x of l)for(const y of L.lin){c.fillStyle='#0c0e0f';c.fillRect(x-68,y-72,136,144);c.fillStyle='#222527';c.fillRect(x-66,y-70,132,140);for(const a of [-1,1])for(const b of [-1,1])par(x+a*58,y+b*61)}
      c.fillStyle='#0c0e0f';c.fillRect(638,80,364,372);for(const x of [628,1012])for(let i=0;i<8;i++){c.fillStyle='#34393c';c.fillRect(x-7,98+i*43,14,20)}
      for(const [x0,n] of [[136,9],[1112,9]]){for(let i=0;i<n;i++){const x=x0+i*49;c.fillStyle='#0a0c0d';c.beginPath();c.arc(x+20,452,13,0,7);c.fill();c.fillStyle='#c4cbca';c.fillRect(x+17,i%3==1?450:436,6,18);c.fillStyle='#4a5053';c.beginPath();c.arc(x+20,500,11,0,7);c.fill();c.fillStyle='#d9dedc';c.fillRect(x+19,490,2.5,10)}txt(c,x0<800?'LUZES   BOMBA   GERADOR   RÁDIOS':'DISJUNTORES   AQUECIMENTO   VENT.',x0+215,418,14,'#a7b0b0','center',600)}
      for(let i=0;i<9;i++){c.fillStyle='#e8541f';c.globalAlpha=i%4==1?.9:.18;c.fillRect(1118+i*54,380,44,20);c.globalAlpha=1}
      for(const [x,y] of [[300,72],[400,54],[1240,54],[1340,72],[74,190],[74,300],[1566,190],[1566,300]]){c.fillStyle='#0a0c0d';c.beginPath();c.arc(x,y,12,0,7);c.fill();c.fillStyle='#5a6164';c.beginPath();c.arc(x,y,8,0,7);c.fill()}
    }else if(L.W){ // chapas aparafusadas, gavetas de mesa e difusores
      c.strokeStyle='#151c21';c.lineWidth=3;for(const x of [848,1112]){c.beginPath();c.moveTo(x,0);c.lineTo(x,L.H);c.stroke()}
      for(const x of [96,1120]){c.fillStyle='#161c20';rect(c,[x,566,744,64],10);c.fill();c.fillStyle='#222b31';rect(c,[x+250,572,244,52],8);c.fill();c.fillStyle='#0a0d0f';c.fillRect(x+20,558,704,5)}
      c.fillStyle='#1b2328';rect(c,[1120,412,744,138],8);c.fill();for(let i=0;i<9;i++){c.fillStyle='#0c1012';rect(c,[1136+i*81,430,66,44],5);c.fill();c.fillStyle=['#e4ebec','#4fe07c','#e4ebec','#ffb84a'][i%4];c.fillRect(1150+i*81,456,38,8);c.fillStyle='#8b99a1';c.beginPath();c.arc(1169+i*81,512,17,0,7);c.fill();c.fillStyle='#20292e';c.fillRect(1167+i*81,496,4,16)}
      c.fillStyle='#1b2328';rect(c,[1876,34,70,366],8);c.fill();for(let i=0;i<5;i++){c.fillStyle='#a8763a';c.beginPath();c.arc(1911,74+i*70,20,0,7);c.fill();c.fillStyle='#2a2016';c.beginPath();c.arc(1911,74+i*70,13,0,7);c.fill()}
      c.fillStyle='#aab6bc';for(const x of [8,90,468,846,1114,1492,1870,1952])for(const y of [12,L.H-10]){c.beginPath();c.arc(x,y,4,0,7);c.fill()}}
    for(const R of L.cont?[L.msg,L.annH,L.thr,L.flp]:[...['pfd','mfd','mot','cdi','ann','annH','msg','thr','flp'].map(k=>L[k]),...(L.cop||[]).map(q=>q[1])])if(R){const [x,y,w,h]=R;c.fillStyle='#0008';rect(c,[x-5,y-2,w+10,h+9],12);c.fill();c.fillStyle='#07090a';rect(c,[x-5,y-5,w+10,h+10],12);c.fill();c.strokeStyle='#66737a';c.lineWidth=1.4;c.stroke()}
    for(const [,[x,y,w,h]] of L.btn){c.fillStyle='#0009';rect(c,[x-1,y+1,w+2,h+2],10);c.fill()}}).image;
}
function button(c,id,[x,y,w,h]){
  const on=held[id]||(id=='gear'&&S.trem&&0)||(id=='brk'&&C.brake>.3)||(id=='snd'&&mute),g=c.createLinearGradient(0,y,0,y+h);
  if(id=='ap'&&ap.on){g.addColorStop(0,'#2fa062');g.addColorStop(1,'#1c7544')}else g.addColorStop(0,on?'#e2482c':'#5a666b');g.addColorStop(.1,on?'#c93a20':'#414b50');g.addColorStop(1,on?'#a52c15':'#2b3337');c.fillStyle=g;rect(c,[x+2,y+2,w-4,h-4],9);c.fill();c.strokeStyle='#ffffff30';c.lineWidth=1.2;c.stroke();
  let [a,b]=LBL[id];if(id=='gear')b=S.trx>.98?'▼':S.trx<.02?'▲':'…';if(id=='zoom')b=perto?'−':'+';if(id=='snd')b=mute?'✕':b;const f=Math.min(w*.27,h*.27,40);txt(c,a,x+w/2,y+h*.32,f,'#eef4f2','center',700);txt(c,b,x+w/2,y+h*.68,f*1.15,on?'#fff':'#ffd9a0','center',700);
  if(id=='gear')txt(c,S.trx>.98?'baixo':S.trx<.02?'cima':'',x+w/2,y+h*.89,f*.6,GN);
  if((id=='fu'||id=='fd')&&w<200)txt(c,S.flap*10+'°',x+w-f*.7,y+h*.68,f*.72,GN,'center',700);
}
const botoes=()=>AV.jato&&lay!==LAY.jato?lay.btn.map(([id,r])=>[id==(lay===LAY.wide?'rm':'rp')?'gear':id=='snd'?'ap':id,r]):AV.ap&&!AV.jato&&!lay.g?lay.btn.map(([id,r])=>[id=='snd'?'ap':id,r]):lay.btn; // no jato, um botão do radar passa a trem
const thrY=()=>{const [,y,,h]=lay.thr;return y+h*.12+(1-S.thr)*h*.62};
let dashQ=0;
function dash(){
  {const t=performance.now();if(!lay||dashN&&t-dashQ<66)return;dashN=1;dashQ=t}const c=dashC.getContext('2d'),L=lay;c.setTransform(1,0,0,1,0,0);if(L.rel||L.cont)c.clearRect(0,0,dashC.width,dashC.height);c.drawImage(L.bg||(L.bg=face0(L)),0,0);c.setTransform(L.q,0,0,L.q,0,0);
  const nt=HORA=='noite';if(nt){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(3,5,7,.80)';c.fillRect(0,0,L.W||1080,L.H);c.globalCompositeOperation='source-over'}parts.dash.material.emissiveIntensity=nt?.72:.95;
  const put=(k,f)=>L[k]&&scr(c,L[k][0],L[k][1],f,L[k][2],L[k][3]);
  if(L.rel){relogios(c,L);put('pfd',dig?pfd:radar);put('mfd',dig?radar:ilsBox)}else{if(L.res)reservas(c,L);put('pfd',dig?pfd:gauges);put('mfd',radar);put('tira',motorTira)}put('cdi',ilsBox);put('mot',motores);if(L.mot)fcu();
  for(const [k,d] of L.cop||[])if(L[k]){const s=L[k],q=L.q;c.drawImage(dashC,s[0]*q,s[1]*q,s[2]*q,s[3]*q,...d)}
  if(L.ann||L.annH){const [x,y,w,h]=L.ann||L.annH,A=[['PERDA',S.stall,'#f0452a'],['TERRENO',S.terr,'#f0452a'],['BAIXO',!S.gnd&&nav().ok&&nav().ang<2.3,'#f0452a'],['ILS',nav().ok,'#2f9e5b'],['FALHA',!!emer.nome,'#f0452a'],['FLAPS',S.flap>0,'#2f7fb0'],AV.jato?['TREM',S.trx>.98,'#2f9e5b']:['SOLO',S.gnd,'#2f7fb0']],k=h/A.length;
    if(L.annH)A.forEach(([t,on,co],i)=>{const q=w/A.length;c.fillStyle=on?co:'#161c1e';c.fillRect(x+i*q+1.5,y+2,q-3,h-4);txt(c,t,x+(i+.5)*q,y+h*.54,15.5,on?'#fff':'#5d6b6e')});
    else A.forEach(([t,on,co],i)=>{c.fillStyle=on?co:'#161c1e';c.fillRect(x+2,y+i*k+2,w-4,k-4);txt(c,t,x+w/2,y+(i+.53)*k,16,on?'#fff':'#5d6b6e')})}
  {const [x,y,w,h]=L.msg;c.fillStyle=msg[1]?'#c93a20':msg[2]==2?'#1f7a4a':msg[2]?'#0d2740':'#0c1a17';c.fillRect(x,y,w,h);let f=h*.62;c.font=`700 ${f}px ${FT_}`;f=Math.min(f,f*(w-20)/Math.max(1,c.measureText(msg[0]).width));txt(c,msg[0],x+w/2,y+h*.54,f,msg[1]||msg[2]==2?'#fff':msg[2]?'#c4e4ff':'#9ff0bd')}
  {const [x,y,w,h]=L.thr,f=Math.min(w*.2,34);c.fillStyle='#1b2326';c.fillRect(x,y,w,h);c.fillStyle='#000';rect(c,[x+w/2-7,y+h*.1,14,h*.66],7);c.fill();for(let i=0;i<=10;i++){const q=y+h*.12+i*h*.062;line(c,[[x+w*.16,q],[x+w*(i%5?.24:.32),q]],'#9fb0b3',1.5)}txt(c,Math.round(S.thr*100)+'%',x+w/2,y+h*.93,f*1.15);txt(c,'Potência',x+w/2,y+h*.05,f,'#a9c9c3','center',600)}
  if(L.flp){const [x,y,w,h]=L.flp,e=w/112;c.fillStyle='#1b2326';c.fillRect(x,y,w,h);txt(c,'Flaps',x+w/2,y+17,19*Math.sqrt(e),'#a9c9c3','center',600);c.fillStyle='#000';rect(c,[x+26*e,y+36,14*e,h-52],7*e);c.fill();for(let i=0;i<4;i++){const q=y+48+i*(h-76)/3,on=i==S.flap;txt(c,i*10+'°',x+84*e,q,(on?26:20)*e,on?'#fff':'#7d8d90');line(c,[[x+44*e,q],[x+58*e,q]],'#9fb0b3',1.5);if(on){c.fillStyle='#e8e4d8';rect(c,[x+10*e,q-11,46*e,22],6);c.fill();c.fillStyle='#0003';c.fillRect(x+14*e,q,38*e,8)}}}
  for(const [id,r] of botoes()){button(c,id,r);if(nt&&!held[id]){c.fillStyle='rgba(3,5,7,.42)';rect(c,r,9);c.fill()}}
  dashT.needsUpdate=true;
}
const scr=(c,x,y,f,w,h)=>{c.save();c.translate(x,y);c.scale(1/dashS,1/dashS);f(c,w*dashS,h*dashS);c.restore()};
/* toque ou rato sobre o painel */
const ray={r:null,v:null};
function dashAt(e){
  if(!lay)return null;const b=$('gl').getBoundingClientRect();ray.r=ray.r||new THREE.Raycaster();ray.v=ray.v||new THREE.Vector2();ray.v.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);
  ray.r.setFromCamera(ray.v,cabCm);if(lay.mot){const q=ray.r.intersectObject(parts.fcu)[0];if(q){const k=fcuTecla(q.uv.x*1440,(1-q.uv.y)*150);if(k)return{id:'fcu',k}}}const h=ray.r.intersectObject(parts.dash)[0];
  if(h){const x=h.uv.x*(lay.W||1080),y=(1-h.uv.y)*lay.H,inn=([a,b,w,g],m=0)=>x>=a-m&&x<=a+w+m&&y>=b-m&&y<=b+g+m;
    if(podeAvancar()&&inn(lay.msg,6))return{id:'msg'};for(const [id,r] of botoes())if(inn(r,3))return{id};for(const id of ['thr','flp','pfd','mfd'])if(lay[id]&&inn(lay[id])&&(id=='thr'||id=='flp'||!nearYoke(e)))return{id,y}}
  return nearYoke(e)?{id:'yk'}:null;
}
function nearYoke(e){const g=parts.yk,b=$('gl').getBoundingClientRect(),P=(x,y)=>{const v=new THREE.Vector3(g.position.x+x*g.scale.x,g.position.y+y*g.scale.x,g.position.z).project(cabCm);return[(v.x+1)/2*b.width+b.left,(1-v.y)/2*b.height+b.top]},c=P(0,.05),q=P(.15,.05);
  return Math.hypot(e.clientX-c[0],e.clientY-c[1])<Math.max(34,Math.abs(q[0]-c[0]))}
