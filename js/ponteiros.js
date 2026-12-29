'use strict';
/* ---------- Instrumentos ---------- */
const gc=document.createElement('canvas'),gx=gc.getContext('2d');let face=null,GL=[];
function faces(){
  const w=800,h=128,dpr=2,n=w>=h*5?5:4,r=Math.min(h/2-1,w/n/2-3),gap=Math.min(w/n,r*2+16);
  gc.width=w*dpr;gc.height=h*dpr;face=document.createElement('canvas');face.width=gc.width;face.height=gc.height;const c=face.getContext('2d');c.scale(dpr,dpr);
  GL=['ias','att','alt','vsi','hdg'].slice(0,n).map((k,i)=>({k,x:w/2+(i-(n-1)/2)*gap,y:h/2,r}));GL.dpr=dpr;
  for(const g of GL){
    c.save();c.translate(g.x,g.y);c.fillStyle='#0b1716';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.lineWidth=2.5;c.strokeStyle='#c9d6d2';c.beginPath();c.arc(0,0,r-1.5,0,7);c.stroke();
    const fs=Math.max(9,r*.21);c.font=`600 ${fs}px "Barlow Semi Condensed",sans-serif`;c.textAlign='center';c.textBaseline='middle';
    const tick=(a,l,t)=>{c.strokeStyle=c.fillStyle='#fff';c.lineWidth=1.5;const s=Math.sin(a),q=-Math.cos(a);c.beginPath();c.moveTo(s*(r-5),q*(r-5));c.lineTo(s*(r-5-l),q*(r-5-l));c.stroke();if(t!=null)c.fillText(t,s*(r-7-l-fs*.6),q*(r-7-l-fs*.6))};
    const arc=(a,b,co,d)=>{c.strokeStyle=co;c.lineWidth=3;c.beginPath();c.arc(0,0,r-d,a-Math.PI/2,b-Math.PI/2);c.stroke()};
    if(g.k=='ias'){const j=AV.jato,st=j?50:20;arc(A.ias(AV.vs[1]),A.ias(j?180:85),'#fff',9);arc(A.ias(AV.vs[0]),A.ias(AV.vmo[0]),'#3fc46b',5);arc(A.ias(AV.vmo[0]),A.ias(AV.vmo[1]),'#f4c534',5);for(let v=0;v<=AV.asi;v+=st)tick(A.ias(v),6,v%(st*2)?null:v)}
    if(g.k=='alt')for(let i=0;i<10;i++)tick(i*.2*Math.PI,6,i%2?null:i);
    if(g.k=='vsi')for(const v of [-2000,-1000,-500,0,500,1000,2000])tick(A.vsi(v),6,v<0||v%1000?null:v/1000);
    c.restore();
  }
}
const A={ias:v=>(-150+clamp(v/AV.asi*140,0,145)*2.07)*D,vsi:v=>-Math.PI/2+clamp(v,-2100,2100)/2000*150*D};
function panel(sempre){ // na cabine a hélice é chamada pelo próprio painel
  if(sempre!==1&&(mode=='menu'||dig||cam!=1||lay&&(lay.rel||lay.cont)))return;if(!face)faces();const c=gx,d=GL.dpr;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,gc.width,gc.height);c.drawImage(face,0,0);c.scale(d,d);
  for(const g of GL){
    const r=g.r,fs=Math.max(13,r*.3);c.save();c.translate(g.x,g.y);c.textAlign='center';c.textBaseline='middle';
    const needle=a=>{c.save();c.rotate(a);c.fillStyle='#fff';c.beginPath();c.moveTo(-2.4,r*.12);c.lineTo(-1,-r+9);c.lineTo(1,-r+9);c.lineTo(2.4,r*.12);c.fill();c.restore();c.fillStyle='#c9d6d2';c.beginPath();c.arc(0,0,r*.09,0,7);c.fill()};
    const read=(t,s)=>{c.fillStyle='#fff';c.font=`700 ${fs}px "Barlow Semi Condensed",sans-serif`;c.fillText(t,0,r*.42);c.font=`600 ${Math.max(9.5,r*.18)}px "Barlow Semi Condensed",sans-serif`;c.fillStyle='#a9c9c3';c.fillText(s,0,r*.7)};
    const k=S.ias*KT,h=(S.p[1]-EL-AV.h)*FT;
    if(g.k=='ias'){read(Math.round(k),'kt');needle(A.ias(k))}
    if(g.k=='alt'){read(Math.max(0,Math.round(h/5)*5),'ft');needle(h/1000*2*Math.PI)}
    if(g.k=='vsi'){const v=S.vs*FT*60;read(Math.round(v/50)*50||0,'ft/min');needle(A.vsi(v))}
    if(g.k=='att'){const px=r/28;c.beginPath();c.arc(0,0,r-4,0,7);c.clip();c.rotate(-S.ph);const y=S.th/D*px;c.fillStyle='#4d9ad6';c.fillRect(-r*3,-r*6+y,r*6,r*6);c.fillStyle='#8a5a34';c.fillRect(-r*3,y,r*6,r*6);c.fillStyle='#fff';c.fillRect(-r*3,y-1,r*6,2);
      for(const a of [-20,-10,10,20])c.fillRect(-r*(Math.abs(a)==10?.2:.3),y-a*px-.75,r*(Math.abs(a)==10?.4:.6),1.5);c.rotate(S.ph);c.fillStyle='#f0452a';c.fillRect(-r*.6,-1.5,r*.36,3);c.fillRect(r*.24,-1.5,r*.36,3);c.fillRect(-2,-2,4,4)}
    if(g.k=='hdg'){c.save();c.rotate(-S.ps-RUMO*D);c.fillStyle='#fff';c.font=`600 ${Math.max(10,r*.24)}px "Barlow Semi Condensed",sans-serif`;for(let i=0;i<12;i++){c.save();c.rotate(i*30*D);c.fillRect(-.75,-r+5,1.5,6);c.fillText(['N',3,6,'E',12,15,'S',21,24,'O',30,33][i],0,-r+20);c.restore()}c.restore();c.fillStyle='#f0452a';c.beginPath();c.moveTo(0,-r*.38);c.lineTo(r*.2,r*.25);c.lineTo(0,r*.12);c.lineTo(-r*.2,r*.25);c.fill();
      const q=rumo(S.ps);c.fillStyle='#fff';c.fillText(String(q||360).padStart(3,'0')+'°',0,r*.47)}
    c.restore();
  }
}
