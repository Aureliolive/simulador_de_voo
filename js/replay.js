'use strict';
/* ---------- Replay do pouso ou da decolagem ---------- */
let GR=[],grT=0,RP=null;const RK=['th','ph','ps','fl','trx','rpm','e','a','rd','thr','flap','trem','ias','be'];
const gravaZera=()=>{GR=[];grT=0};
function grava(dt){grT+=dt;if(grT<.05)return;grT=0;GR.push([S.t,...S.p,...S.v,...RK.map(k=>+S[k]||0),S.gnd?1:0]);if(GR.length>2400)GR.shift()}
function revejo(){
  if(GR.length<30)return;const fim=GR[GR.length-1][0];let tc=game.tdT;if(mis=='dec'||tc==null){const i=GR.findIndex((q,j)=>j&&GR[j-1][GR[0].length-1]&&!q[GR[0].length-1]);tc=mis=='dec'&&i>0?GR[i][0]:fim-4}
  RP={g:{...S,p:[...S.p],v:[...S.v]},cam,tc,t0:Math.max(GR[0][0],tc-12),t1:Math.min(fim,tc+(mis=='dec'?13:12)),t:0,fum:0};RP.t=RP.t0;const m=GR.reduce((a,q)=>Math.abs(q[0]-tc)<Math.abs(a[0]-tc)?q:a);RP.pt=m.slice(1,4);
  cam=0;mode='replay';ui();
}
function sairReplay(){if(!RP)return;Object.assign(S,RP.g);cam=RP.cam;camInit=true;RP=null;mode='end';ui();$('rever').focus({preventScroll:true})}
function replayQuadro(dt){
  const r=RP,q=r.t-r.tc,len=Math.abs(q)<1.1;r.t+=dt*(len?.4:1);if(r.t>r.t1+.8){r.t=r.t0;r.fum=0}
  let i=GR.findIndex(a=>a[0]>r.t);if(i<1)i=GR.length-1;const a=GR[i-1],b=GR[i],k=clamp((r.t-a[0])/(b[0]-a[0]||1),0,1),l=j=>lerp(a[j],b[j],k);S.p=[l(1),l(2),l(3)];S.v=[l(4),l(5),l(6)];RK.forEach((n,j)=>S[n]=n=='ps'?a[7+j]+wrap(b[7+j]-a[7+j])*k:l(7+j));
  if(!r.fum&&r.t>=r.tc&&mis!='dec'&&game.td){r.fum=1;fumaca();chirp(1)}
  const p=S.p,E=AV.jato?2.6:1,o=r.pt;let c,f;
  if(q<-6.2){const w=S.ps+2.5+q*.04;c=[p[0]+Math.sin(w)*15*E,p[1]+2.2*E,p[2]-Math.cos(w)*15*E];f=44}
  else if(q<3.2){c=[(RW/2+9)*1,EL+2,o[2]-26*E];const d=Math.hypot(c[0]-p[0],c[2]-p[2]);f=clamp(2*Math.atan(15*E/d)/D,4,64)}
  else{const w=S.ps+.55-(q-3.2)*.07;c=[p[0]-Math.sin(w)*17*E,p[1]+3.4*E,p[2]+Math.cos(w)*17*E];f=48}
  c[1]=Math.max(c[1],surf(c[0],c[2])+1.2);r.q=[c,[p[0],p[1]+.4*E,p[2]],f];
}
