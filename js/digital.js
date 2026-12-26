'use strict';
/* ---------- Painel digital: voo, rampa e eixo, histórico ---------- */
let dig=true,HI=[],hiT=0;const MG='#ff5fd2',GN='#5be08a',YL='#ffd23c',FT_='"Barlow Semi Condensed",sans-serif';
const nf=(v,d=0)=>(v<0?'−':'')+Math.abs(v).toFixed(d).replace('.',',');
const sgn=(v,d=0)=>(+v.toFixed(d)>0?'+':'')+nf(+v.toFixed(d),d);
function nav(){ // desvios em relação à rampa de 3° e ao eixo
  const [x,y,z]=S.p,h=y-EL-AV.h,gsv=Math.hypot(S.v[0],S.v[2]),d=z+300,ok=mis!='dec'&&d>60&&Math.abs(x)<d*.7+80&&Math.cos(S.ps)>.3;
  return{x,z,h,ok,lk:mis!='dec'&&z>-RL-200&&Math.abs(x)<(z+RL+300)*.6&&Math.cos(S.ps)>.3,ang:Math.atan2(h,Math.max(d,1))/D,dh:(h-d*Math.tan(3*D))*FT,fpa:gsv>8?Math.atan2(S.v[1],gsv)/D:0,trk:gsv>3?Math.atan2(S.v[0],-S.v[2]):S.ps,loc:Math.atan2(x,Math.max(z+RL+300,50))/D,gsv};
}
function sample(dt){
  const k=S.ias*KT;if(S.lk!=null)S.ax=(S.ax||0)+((k-S.lk)/Math.max(dt,.001)-(S.ax||0))*Math.min(1,dt*1.6);S.lk=k;
  hiT+=dt;if(hiT>=.25){hiT=0;HI.push([S.t,k,(S.p[1]-EL-AV.h)*FT,S.p[0],S.p[2],S.vs*FT*60,S.thr,S.flap,S.gnd]);if(HI.length>8000)HI.shift()}
}
const txt=(c,s,x,y,z,co='#fff',al='center',w=700)=>{c.font=`${w} ${z}px ${FT_}`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=co;c.fillText(s,x,y)};
const line=(c,p,co,w=1.5,ds=[])=>{c.strokeStyle=co;c.lineWidth=w;c.setLineDash(ds);c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();c.setLineDash([])};
const dia=(c,x,y,r,co)=>{c.fillStyle=co;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.fill()};
function pfd(c,w,h){
  const k=clamp(Math.min(w/300,h/215),.66,2.4),n=nav(),tw=Math.max(40,w*.17),cx=w/2,cy=h*.47,px=h/36,{f,r,u}=axes(),fs=Math.max(11,13*k),kt=S.ias*KT,ft=n.h*FT;
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  // horizonte
  c.save();c.translate(cx,cy);c.rotate(-S.ph);const y0=S.th/D*px,g=c.createLinearGradient(0,y0-h,0,y0);g.addColorStop(0,'#1a56a8');g.addColorStop(1,'#5aa3dd');c.fillStyle=g;c.fillRect(-w*2,y0-h*6,w*4,h*6);c.fillStyle='#6d4a2c';c.fillRect(-w*2,y0,w*4,h*6);line(c,[[-w*2,y0],[w*2,y0]],'#fff',1.6);c.restore();
  // pista sintética, na posição real
  const pr=(x,y,z)=>{const d=[x-S.p[0],y-S.p[1],z-S.p[2]],a=dot(d,f);return a>4?[cx+dot(d,r)/a*57.3*px,cy-dot(d,u)/a*57.3*px]:null};
  const zn=Math.min(0,S.p[2]-25);if(zn>-RL&&Math.cos(S.ps)>.2){const q=[pr(-RW/2,EL,zn),pr(RW/2,EL,zn),pr(RW/2,EL,-RL),pr(-RW/2,EL,-RL)];if(q.every(Boolean)){c.fillStyle='#3b3f42';c.strokeStyle='#fff';c.lineWidth=1.3;c.beginPath();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();c.stroke();line(c,[pr(0,EL,zn),pr(0,EL,-RL)],'#fff',1,[4,4])}
    const a=pr(0,EL,Math.min(S.p[2]-60,4000)),b=pr(0,EL,0);if(a&&b&&S.p[2]>80)line(c,[a,b],MG,1.6,[7,5])}
  // escada de arfagem
  c.save();c.translate(cx,cy);c.rotate(-S.ph);c.beginPath();c.rect(-w*.24,-h*.33,w*.44,h*.66);c.clip();
  for(let a=-30;a<=30;a+=5){if(!a)continue;const y=y0-a*px,l=a%10?w*.05:w*.1;line(c,[[-l,y],[l,y]],'#fff',1.3);if(a%10==0)txt(c,Math.abs(a),l+fs*.8,y,fs*.8)}c.restore();
  // inclinação
  c.save();c.translate(cx,cy);const R=h*.385;for(const a of [-60,-45,-30,-20,-10,0,10,20,30,45,60]){const s=Math.sin(a*D),q=-Math.cos(a*D),l=a%30?4*k:8*k;line(c,[[s*R,q*R],[s*(R+l),q*(R+l)]],'#fff',1.4)}
  c.rotate(-S.ph);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-R+1);c.lineTo(-5*k,-R+10*k);c.lineTo(5*k,-R+10*k);c.fill();c.restore();
  // vetor de trajetória e símbolo do avião
  const V=Math.hypot(...S.v);if(V>10){const a=dot(S.v,f),x=cx+clamp(dot(S.v,r)/a*57.3*px,-w*.2,w*.2),y=cy-clamp(dot(S.v,u)/a*57.3*px,-h*.3,h*.3),q=5*k;c.strokeStyle='#0008';c.lineWidth=4;c.beginPath();c.arc(x,y,q,0,7);c.stroke();c.strokeStyle=GN;c.lineWidth=2;c.beginPath();c.arc(x,y,q,0,7);c.stroke();line(c,[[x-q*2.4,y],[x-q,y]],GN,2);line(c,[[x+q,y],[x+q*2.4,y]],GN,2);line(c,[[x,y-q],[x,y-q*2]],GN,2)}
  for(const s of [-1,1]){line(c,[[cx+s*w*.17,cy],[cx+s*w*.09,cy],[cx+s*w*.09,cy+6*k]],'#000',5);line(c,[[cx+s*w*.17,cy],[cx+s*w*.09,cy],[cx+s*w*.09,cy+6*k]],YL,2.6)}c.fillStyle=YL;c.fillRect(cx-2,cy-2,4,4);
  // fitas
  const tape=(x,v,ppu,st,lab,side,lo)=>{c.fillStyle='#08110fc8';c.fillRect(x,0,tw,h);c.save();c.beginPath();c.rect(x,0,tw,h);c.clip();const e=side<0?x+tw:x,sp=h/ppu/2+st;for(let a=Math.ceil((v-sp)/st)*st;a<v+sp;a+=st){if(a<lo)continue;const y=cy-(a-v)*ppu,b=Math.round(a/st)%lab==0;line(c,[[e,y],[e+side*(b?8:5)*k,y]],'#fff',1.3);if(b)txt(c,a,e+side*11*k,y,fs*.92,'#dfeae7',side<0?'right':'left',600)}c.restore()};
  const pk=h/76,pf=h/460;tape(0,kt,pk,5,2,-1,0);tape(w-tw,ft,pf,20,5,1,-1e9);
  const band=(a,b,co)=>{const y1=clamp(cy-(b-kt)*pk,0,h),y2=clamp(cy-(a-kt)*pk,0,h);c.fillStyle=co;c.fillRect(tw-3.5,y1,3.5,y2-y1)};const vs0=lerp(AV.vs[0],AV.vs[1],S.fl);if(!S.gnd)band(0,vs0,'#f0452a');band(vs0,AV.vmo[0],'#3fc46b');band(AV.vmo[0],AV.vmo[1],YL);band(AV.vmo[1],600,'#f0452a');
  // tendência: onde estará dentro de 6 s
  const trend=(x,d)=>{if(Math.abs(d)<3)return;const y=cy-clamp(d,-h*.42,h*.42),s=Math.sign(y-cy);line(c,[[x,cy],[x,y]],MG,3);c.fillStyle=MG;c.beginPath();c.moveTo(x-5,y);c.lineTo(x+5,y);c.lineTo(x,y+s*7);c.fill()};
  // marcas: 65 kt na final e altitude da rampa neste ponto
  const bug=(x,y,s)=>{y=clamp(y,4,h-4);c.fillStyle=MG;c.beginPath();c.moveTo(x,y);c.lineTo(x+s*9*k,y-6*k);c.lineTo(x+s*9*k,y+6*k);c.fill()};
  if(n.ok){bug(tw,cy-(AV.vapp-kt)*pk,1);bug(w-tw,cy+n.dh*pf,-1)}
  trend(tw+4*k,(S.ax||0)*6*pk);trend(w-tw-4*k,S.vs*FT*6*pf);
  const box=(x,bw,t,co)=>{const bh=fs*1.75;c.fillStyle='#000';c.fillRect(x,cy-bh/2,bw,bh);c.strokeStyle=co||'#fff';c.lineWidth=1.6;c.strokeRect(x+.8,cy-bh/2,bw-1.6,bh);txt(c,t,x+bw/2,cy+1,fs*1.4,co||'#fff')};
  box(0,tw-3,Math.round(kt),!S.gnd&&kt<vs0+4?'#ff7a60':0);box(w-tw+1,tw-1,Math.round(ft/5)*5||0);
  const foot=(x,t,s)=>{c.fillStyle='#08110f';c.fillRect(x,h-fs*2.35,tw,fs*2.35);txt(c,t,x+tw/2,h-fs*1.65,fs,'#fff');txt(c,s,x+tw/2,h-fs*.65,Math.max(9.5,fs*.72),'#a9c9c3','center',600)};
  foot(0,sgn(S.ax||0,1),'kt/s');foot(w-tw,sgn(Math.round(S.vs*FT*60/50)*50),'ft/min');
  // desvios: rampa à direita, eixo em baixo
  const gx=w-tw-17*k,gh=h*.27,lw=Math.min(w*.2,h*.36),ly=h-fs*1.9;
  c.fillStyle='#08110f90';c.fillRect(gx-7*k,cy-gh-8*k,14*k,gh*2+16*k);c.fillRect(cx-lw-8*k,ly-7*k,lw*2+16*k,14*k);
  for(const i of [-1,-.5,.5,1])for(const [a,b] of [[gx,cy+i*gh],[cx+i*lw,ly]]){c.strokeStyle='#fff';c.lineWidth=1.2;c.beginPath();c.arc(a,b,2.2*k,0,7);c.stroke()}
  line(c,[[gx-6*k,cy],[gx+6*k,cy]],YL,2);line(c,[[cx,ly-6*k],[cx,ly+6*k]],YL,2);
  // agulhas do ILS sobre o horizonte: voe na direção delas até cruzarem no centro
  {const a=w*.15,b=h*.24,sh=(p)=>{line(c,p,'#000a',Math.max(5,5*k));line(c,p,MG,Math.max(2.6,2.6*k))};if(n.lk){const x=cx-clamp(n.loc/2.5,-1,1)*w*.13;sh([[x,cy-b],[x,cy+b]])}if(n.ok){const y=cy+clamp(n.ang-3,-1,1)*h*.21;sh([[cx-a,y],[cx+a,y]])}
    txt(c,n.lk?'ILS '+LOC.pista:'ILS —',tw+6*k,fs*.95,fs,n.lk?GN:'#ffffffa0','left');if(n.lk)txt(c,nf(nm(Math.hypot(n.x,n.z+300)),1)+' NM',w-tw-6*k,fs*.95,fs,'#fff','right')}
  if(n.ok)dia(c,gx,cy+clamp(n.ang-3,-1,1)*gh,6*k,MG);if(n.lk)dia(c,cx-clamp(n.loc/2.5,-1,1)*lw,ly,6*k,MG);
  const hd=rumo(S.ps);txt(c,String(hd).padStart(3,'0')+'°',cx,h-fs*.68,fs*1.05);
  if(S.stall){c.fillStyle='#f0452a';c.fillRect(cx-w*.14,h*.14,w*.28,fs*1.7);txt(c,'PERDA',cx,h*.14+fs*.88,fs*1.2)}
  c.restore();
}
const plano=(c,x,y,a,k)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=YL;c.strokeStyle='#000';c.lineWidth=1;c.beginPath();for(const [i,p] of [[9,0],[2,-2],[1,-8],[-2,-8],[-1,-2],[-6,-1.5],[-8,-4],[-9,-4],[-8,0],[-9,4],[-8,4],[-6,1.5],[-1,2],[-2,8],[1,8],[2,2]].entries())i?c.lineTo(p[0]*k,p[1]*k):c.moveTo(p[0]*k,p[1]*k);c.closePath();c.fill();c.stroke();c.restore()};
const setDig=v=>{dig=v;dashN=0};
