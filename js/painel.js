'use strict';
/* ---------- Painel do avião: disposição, ecrãs e comandos clicáveis ----------
   Coordenadas em milésimos de metro sobre a face do painel (1080 = 1,08 m). */
const grid=(x,y,w,h,g,ids)=>ids.map((id,i)=>[id,[x+(i%3)*(w+g),y+(i/3|0)*(h+g),w,h]]);
const LAY={
  wide:{H:560,q:1.5,pfd:[96,14,424,326],mfd:[534,14,366,326],cdi:[914,14,156,326],ann:[10,14,76,326],msg:[96,350,424,34],flp:[10,350,112,202],thr:[534,350,92,202],yk:null,
    btn:[['rl',[636,350,62,97]],['rr',[704,350,62,97]],['brk',[636,455,130,97]],...grid(776,350,92,97,8,['rm','rp','ins','cam','snd','pau'])]},
  tall:{H:1290,q:1.2,pfd:[14,16,1052,416],mfd:[14,446,640,400],cdi:[668,446,398,400],msg:[14,858,1052,62],thr:[14,934,150,346],yk:[862,1105,1.5],btn:grid(178,934,148,110,8,['fu','fd','brk','rl','rr','rp','cam','snd','pau'])},
  low:{H:330,q:1.5,pfd:[112,12,330,276],mfd:[452,12,240,276],msg:[112,294,580,30],thr:[10,12,92,306],yk:[985,165,.72],btn:grid(702,12,60,98,6,['fu','fd','brk','rl','rr','rp','cam','snd','pau'])}
};
let openTop=false,lay=null,dashS=1,msg=['',0],rng=1;const RNG=[1,2,4];
function dashFit(k,s){
  dashS=clamp(s,.3,1.1);if(lay===LAY[k])return;lay=LAY[k];const H=lay.H;dashC.width=1080*lay.q;dashC.height=H*lay.q;dashT.dispose();dashN=0;
  parts.dash.scale.y=H/440;parts.dash.position.y=.415-H/2000;parts.low.forEach(o=>o.visible=k=='wide');parts.floor.position.y=k=='tall'?-1.3:-.38;
  const g=parts.yk,y=lay.yk;if(y){g.position.set(y[0]/1000-.54,.415-y[1]/1000,-.5);g.scale.setScalar(y[2])}else{g.position.set(-.24,.055,-.34);g.scale.setScalar(1)}g.z0=g.position.z;
}
const LBL={gear:['Trem','▼'],fu:['Flaps','▲'],fd:['Flaps','▼'],rl:['Leme','◀'],rr:['Leme','▶'],brk:['Freio','●'],rm:['Radar','−'],rp:['Radar','+'],ins:['Painel','⇄'],cam:['Câmera','◉'],snd:['Som','♪'],pau:['Pausa','❚❚']};
const rect=(c,[x,y,w,h],r=8)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)};
function face0(L){ // chapa do painel, desenhada uma vez por disposição
  return canvas(1080*L.q,L.H*L.q,c=>{c.scale(L.q,L.q);const g=c.createLinearGradient(0,0,0,L.H);g.addColorStop(0,'#262d30');g.addColorStop(1,'#3a4346');c.fillStyle=g;c.fillRect(0,0,1080,L.H);
    for(let i=0;i<14000;i++){c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.10)';c.fillRect(hash(i,1)*1080,hash(i,2)*L.H,1.6,1.6)}
    for(const k of ['pfd','mfd','cdi','ann','msg','thr','flp'])if(L[k]){const [x,y,w,h]=L[k];c.fillStyle='#0008';rect(c,[x-5,y-2,w+10,h+9],12);c.fill();c.fillStyle='#07090a';rect(c,[x-5,y-5,w+10,h+10],12);c.fill();c.strokeStyle='#66737a';c.lineWidth=1.4;c.stroke()}
    for(const [,[x,y,w,h]] of L.btn){c.fillStyle='#0009';rect(c,[x-1,y+1,w+2,h+2],10);c.fill()}}).image;
}
function button(c,id,[x,y,w,h]){
  const on=held[id]||(id=='gear'&&S.trem&&0)||(id=='brk'&&C.brake>.3)||(id=='snd'&&mute),g=c.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,on?'#e2482c':'#5a666b');g.addColorStop(.1,on?'#c93a20':'#414b50');g.addColorStop(1,on?'#a52c15':'#2b3337');c.fillStyle=g;rect(c,[x+2,y+2,w-4,h-4],9);c.fill();c.strokeStyle='#ffffff30';c.lineWidth=1.2;c.stroke();
  let [a,b]=LBL[id];if(id=='gear')b=S.trx>.98?'▼':S.trx<.02?'▲':'…';if(id=='snd')b=mute?'✕':b;const f=Math.min(w*.27,h*.27,40);txt(c,a,x+w/2,y+h*.32,f,'#eef4f2','center',700);txt(c,b,x+w/2,y+h*.68,f*1.15,on?'#fff':'#ffd9a0','center',700);
  if(id=='gear')txt(c,S.trx>.98?'baixo':S.trx<.02?'cima':'',x+w/2,y+h*.89,f*.6,GN);
  if((id=='fu'||id=='fd')&&w<200)txt(c,S.flap*10+'°',x+w-f*.7,y+h*.68,f*.72,GN,'center',700);
}
const botoes=()=>AV.jato?lay.btn.map(([id,r])=>[id==(lay===LAY.wide?'rm':'rp')?'gear':id,r]):lay.btn; // no jato, um botão do radar passa a trem
const thrY=()=>{const [,y,,h]=lay.thr;return y+h*.12+(1-S.thr)*h*.62};
function dash(){
  if(!lay||dashN++%3)return;const c=dashC.getContext('2d'),L=lay;c.setTransform(1,0,0,1,0,0);c.drawImage(L.bg||(L.bg=face0(L)),0,0);c.setTransform(L.q,0,0,L.q,0,0);
  const nt=HORA=='noite';if(nt){c.fillStyle='rgba(3,5,7,.80)';c.fillRect(0,0,1080,L.H)}parts.dash.material.emissiveIntensity=nt?.72:.95;
  const put=(k,f)=>L[k]&&scr(c,L[k][0],L[k][1],f,L[k][2],L[k][3]);
  put('pfd',dig?pfd:gauges);put('mfd',radar);put('cdi',ilsBox);
  if(L.ann){const [x,y,w,h]=L.ann,A=[['PERDA',S.stall,'#f0452a'],['TERRENO',S.terr,'#f0452a'],['BAIXO',!S.gnd&&nav().ok&&nav().ang<2.3,'#f0452a'],['ILS',nav().ok,'#2f9e5b'],['FREIO',C.brake>.3,'#d98a1c'],['FLAPS',S.flap>0,'#2f7fb0'],AV.jato?['TREM',S.trx>.98,'#2f9e5b']:['SOLO',S.gnd,'#2f7fb0']],k=h/A.length;
    A.forEach(([t,on,co],i)=>{c.fillStyle=on?co:'#161c1e';c.fillRect(x+2,y+i*k+2,w-4,k-4);txt(c,t,x+w/2,y+(i+.53)*k,16,on?'#fff':'#5d6b6e')})}
  {const [x,y,w,h]=L.msg;c.fillStyle=msg[1]?'#c93a20':'#0c1a17';c.fillRect(x,y,w,h);let f=h*.62;c.font=`700 ${f}px ${FT_}`;f=Math.min(f,f*(w-20)/Math.max(1,c.measureText(msg[0]).width));txt(c,msg[0],x+w/2,y+h*.54,f,msg[1]?'#fff':'#9ff0bd')}
  {const [x,y,w,h]=L.thr,f=Math.min(w*.2,34);c.fillStyle='#1b2326';c.fillRect(x,y,w,h);c.fillStyle='#000';rect(c,[x+w/2-7,y+h*.1,14,h*.66],7);c.fill();for(let i=0;i<=10;i++){const q=y+h*.12+i*h*.062;line(c,[[x+w*.16,q],[x+w*(i%5?.24:.32),q]],'#9fb0b3',1.5)}txt(c,Math.round(S.thr*100)+'%',x+w/2,y+h*.93,f*1.15);txt(c,'Potência',x+w/2,y+h*.05,f,'#a9c9c3','center',600)}
  if(L.flp){const [x,y,w,h]=L.flp;c.fillStyle='#1b2326';c.fillRect(x,y,w,h);txt(c,'Flaps',x+w/2,y+17,19,'#a9c9c3','center',600);c.fillStyle='#000';rect(c,[x+26,y+36,14,h-52],7);c.fill();for(let i=0;i<4;i++){const q=y+48+i*(h-76)/3,on=i==S.flap;txt(c,i*10+'°',x+82,q,on?26:20,on?'#fff':'#7d8d90');line(c,[[x+44,q],[x+58,q]],'#9fb0b3',1.5);if(on){c.fillStyle='#e8e4d8';rect(c,[x+10,q-11,46,22],6);c.fill();c.fillStyle='#0003';c.fillRect(x+14,q,38,8)}}}
  for(const [id,r] of botoes()){button(c,id,r);if(nt&&!held[id]){c.fillStyle='rgba(3,5,7,.42)';rect(c,r,9);c.fill()}}
  dashT.needsUpdate=true;
}
const scr=(c,x,y,f,w,h)=>{c.save();c.translate(x,y);c.scale(1/dashS,1/dashS);f(c,w*dashS,h*dashS);c.restore()};
/* toque ou rato sobre o painel */
const ray={r:null,v:null};
function dashAt(e){
  if(!lay)return null;const b=$('gl').getBoundingClientRect();ray.r=ray.r||new THREE.Raycaster();ray.v=ray.v||new THREE.Vector2();ray.v.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);
  ray.r.setFromCamera(ray.v,cabCm);const h=ray.r.intersectObject(parts.dash)[0];
  if(h){const x=h.uv.x*1080,y=(1-h.uv.y)*lay.H,inn=([a,b,w,g],m=0)=>x>=a-m&&x<=a+w+m&&y>=b-m&&y<=b+g+m;
    for(const [id,r] of botoes())if(inn(r,3))return{id};for(const id of ['thr','flp','pfd','mfd'])if(lay[id]&&inn(lay[id])&&(id=='thr'||id=='flp'||!nearYoke(e)))return{id,y}}
  return nearYoke(e)?{id:'yk'}:null;
}
function nearYoke(e){const g=parts.yk,b=$('gl').getBoundingClientRect(),P=(x,y)=>{const v=new THREE.Vector3(g.position.x+x*g.scale.x,g.position.y+y*g.scale.x,g.position.z).project(cabCm);return[(v.x+1)/2*b.width+b.left,(1-v.y)/2*b.height+b.top]},c=P(0,.05),q=P(.15,.05);
  return Math.hypot(e.clientX-c[0],e.clientY-c[1])<Math.max(34,Math.abs(q[0]-c[0]))}
