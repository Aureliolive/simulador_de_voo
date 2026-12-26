'use strict';
/* ---------- Voo completo entre dois aeroportos ----------
   A saída e a chegada são voadas; o cruzeiro é resumido num mapa enquanto o destino é montado. */
const VIA={f:0,para:'rec'},ORG={for:[-3.776,-38.533],rec:[-8.127,-34.923]},DEST={for:'rec',rec:'for',ilha:'for'};
const KM={for:626,rec:626,ilha:240};
const podeAvancar=()=>mode=='fly'&&mis=='via'&&!VIA.f&&game.air&&gi>=GATES.via.length-1&&!S.gnd;
function rotaVia(up,finals){ // portas da saída ou da chegada
  const J=!!AV.jato;if(VIA.f)return[...(J?[[-900,EL+500,10400],[0,slope(7800),7800]]:[[-250,slope(4300),4300]]),...finals];
  const s=up(J?[[0,80,-2500],[0,260,-4000]]:[[0,45,-1500],[0,120,-2400]]),k=J?1:.42;
  if(LOC.k=='rec')return[...s,...up([[-1900,430,-6900],[-4300,620,-6900],[-5900,760,-4300]].map(q=>[q[0]*k,J?q[1]:140+q[1]*.2,q[2]*k-(J?0:900)]))];
  return[...s,...up([[900,450,-6900],[3000,650,-9800]].map(q=>[q[0]*k,J?q[1]:140+q[1]*.2,q[2]*k-(J?0:900)]))];
}
const COSTA=[[.8,-50],[-.6,-47.6],[-1.2,-45.4],[-2.3,-43.6],[-2.75,-42.2],[-2.88,-41.4],[-2.85,-40.6],[-3.0,-39.9],[-3.42,-39.0],[-3.72,-38.48],[-4.3,-37.95],[-4.75,-37.3],[-5.08,-36.6],[-5.06,-36.0],[-5.16,-35.5],[-5.75,-35.2],[-6.4,-34.98],[-7.12,-34.8],[-7.6,-34.82],[-8.06,-34.87],[-8.75,-35.1],[-9.66,-35.7],[-10.3,-36.3],[-11.0,-37.03],[-12.0,-37.7],[-13,-38.5],[-15.8,-38.9],[-18,-39.6],[-22,-41]];
function mapaViagem(k){
  const e=$('rmap'),w=e.clientWidth,h=e.clientHeight,d=Math.min(devicePixelRatio||1,2);if(e.width!=w*d||e.height!=h*d){e.width=w*d;e.height=h*d}const c=e.getContext('2d');c.setTransform(d,0,0,d,0,0);c.fillStyle='#0a2433';c.fillRect(0,0,w,h);
  const de=ORG[val('loc')]||[-3.2,-37.2],pa=ORG[VIA.para],m=[(de[0]+pa[0])/2,(de[1]+pa[1])/2],q=Math.min(w/9,h/7.4),P=([a,o])=>[w/2+(o-m[1])*q,h/2-(a-m[0])*q];
  c.fillStyle='#1d4a35';c.beginPath();COSTA.forEach((p,i)=>i?c.lineTo(...P(p)):c.moveTo(...P(p)));c.lineTo(...P([-22,-60]));c.lineTo(...P([.8,-60]));c.fill();line(c,COSTA.map(P),'#8fc9a5',2);
  const A=P(de),B=P(pa),n=[(B[1]-A[1])*.10,-(B[0]-A[0])*.10],J=t=>{const u=4*t*(1-t);return[lerp(A[0],B[0],t)+n[0]*u,lerp(A[1],B[1],t)+n[1]*u]},L=t=>Array.from({length:41},(_,i)=>J(t*i/40));
  line(c,L(1),'#ffffff55',2,[6,7]);line(c,L(k),YL,3);for(const [p,t] of [[A,LOCAIS[val('loc')].nome],[B,LOCAIS[VIA.para].nome]]){c.fillStyle='#fff';c.beginPath();c.arc(...p,5,0,7);c.fill();txt(c,t,p[0]-12,p[1]+18,17,'#fff','right',700)}
  if(!ORG[val('loc')])txt(c,'(ilha imaginária)',A[0]-12,A[1]+36,13,'#a9c9c3','right',600);const [x,y]=J(k),[x2,y2]=J(Math.min(1,k+.02)),[x1,y1]=J(Math.max(0,k-.02));plano(c,x,y,Math.atan2(y2-y1,x2-x1),1.8);
  const km=KM[val('loc')],hs=km/(AV.jato?620:205),mi=Math.round(hs*k*60);$('rtx').innerHTML=`<span><b>${Math.round(km*k)}</b> de ${km} km</span><span><b>${Math.floor(mi/60)}h${String(mi%60).padStart(2,'0')}</b> de voo</span><span><b>${AV.jato?'34.000':'7.500'}</b> ft</span>`;
}
let RV=null;
function avancar(){
  if(!podeAvancar())return;drop();calaVoz();mode='rota';RV={t:0,ap:ap.on,ok:0};ui();$('rtit').textContent=`Cruzeiro para ${LOCAIS[VIA.para].nome}`;$('rmsg').textContent='';mapaViagem(0);
  pedir(VIA.para).then(()=>{if(RV)RV.ok=1},()=>{if(RV)RV.ok=-1});
}
function rotaQuadro(dt){
  const r=RV;if(!r)return;r.t+=dt;const T=calm?1.5:5,k=ss(0,1,r.t/T);mapaViagem(k);if(r.t<T||r.fim)return;
  if(r.ok<0){RV=null;mode='fly';ui();RD.txt='Não consegui carregar o destino. Confira a internet e tente de novo';RD.ate=S.t+6;return}
  if(!r.ok){$('rmsg').textContent='Carregando o destino…';return}
  r.fim=1;$('rmsg').textContent='Preparando a descida…';setTimeout(()=>{if(mode!='rota')return;const a=r.ap;RV=null;abrirMundo(VIA.para);chegada(a)},80);
}
function chegada(auto){
  const J=!!AV.jato;VIA.f=1;rotas();const z=J?13600:6600,V=J?96:44,rm=(J?16:10)*D,y=J?EL+520:slope(4700);
  Object.assign(S,{p:[J?-2300:-650,y,z],v:[Math.sin(rm)*V,0,-Math.cos(rm)*V],th:2*D,ph:0,ps:rm,P:0,Q:0,R:0,thr:J?.4:.55,rpm:J?.4:.55,flap:J?1:0,fl:J?1/3:0,trem:J?0:1,trx:J?0:1,a0:3*D,tt:2*D,gnd:false,stall:false,t:0,vs:0,al:2*D,be:0,ax:0,lk:null});
  Object.assign(C,{x:0,y:0,r:0,brake:0});gi=0;game={air:true,airT:9,td:null,bounce:0,dev:0,lift:0,maxb:0,over:0,stalls:0,stT:0,via:1};HI=[];hiT=0;camInit=true;radioZera();gravaZera();if(!emer.nome)emer.em=3;trafegoZera();buildGates();mode='fly';msg=['',0];tt=1;ap.on=false;ui();if(auto||J&&store.get('apv',true))apLiga();
}
