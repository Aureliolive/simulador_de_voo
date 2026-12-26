'use strict';
/* ---------- Navegação: ILS, radar e ponteiros ---------- */
function ilsDial(c,x,y,R){ // indicador clássico de agulhas cruzadas
  const n=nav(),fs=Math.max(9.5,R*.19);c.save();c.translate(x,y);c.fillStyle='#0b1112';c.beginPath();c.arc(0,0,R,0,7);c.fill();c.strokeStyle='#8f9c9f';c.lineWidth=2;c.stroke();
  for(let a=0;a<360;a+=30){const s=Math.sin(a*D),q=-Math.cos(a*D);line(c,[[s*(R-3),q*(R-3)],[s*(R-(a%90?8:13)),q*(R-(a%90?8:13))]],'#dfe7e6',1.6)}
  const u=R*.62;for(let i=-4;i<=4;i++)if(i)for(const [a,b] of [[i*u/4,0],[0,i*u/4]]){c.fillStyle='#dfe7e6';c.beginPath();c.arc(a,b,1.9,0,7);c.fill()}c.strokeStyle='#dfe7e6';c.lineWidth=1.4;c.beginPath();c.arc(0,0,R*.09,0,7);c.stroke();
  const flag=(a,b,t)=>{c.fillStyle='#c93a20';c.fillRect(a-fs*1.2,b-fs*.6,fs*2.4,fs*1.2);txt(c,t,a,b+.5,fs*.85)};
  c.save();c.beginPath();c.arc(0,0,R-3,0,7);c.clip();if(n.lk){const q=-clamp(n.loc/2.5,-1,1)*u;line(c,[[q,-u*1.1],[q,u*1.1]],YL,Math.max(2.4,R*.035))}if(n.ok){const q=clamp(n.ang-3,-1,1)*u;line(c,[[-u*1.1,q],[u*1.1,q]],YL,Math.max(2.4,R*.035))}c.restore();
  if(!n.lk)flag(-R*.36,-R*.36,'LOC');if(!n.ok)flag(R*.4,R*.36,'GS');txt(c,'ILS '+LOC.pista,0,R*.76,fs,'#a9c9c3','center',600);c.restore();
}
const nm=m=>m/1852;
function ilsBox(c,w,h){
  if(w>h*1.3){ // ecrã largo: indicador à esquerda, distância e PAPI à direita
    const R=h/2-4,n=nav(),fs=clamp(h/8.5,10,20),d=n.z+300,on=mis!='dec'&&d>50,pa=Math.atan2(S.p[1]-EL-AV.h+.07,Math.max(1,d))/D,x=(w+R*2+8)/2;c.fillStyle='#05080a';c.fillRect(0,0,w,h);ilsDial(c,R+4,h/2,R);
    txt(c,'DME',x,h*.16,fs*.85,'#a9c9c3','center',600);txt(c,on?nf(nm(Math.hypot(n.x,d)),1):'—',x,h*.34,fs*1.5);txt(c,'NM',x,h*.49,fs*.8,'#6fd3ff','center',600);txt(c,'PAPI',x,h*.68,fs*.85,'#a9c9c3','center',600);
    const r=(w-R*2-16)/12;[3.5,3.17,2.83,2.5].forEach((l,i)=>{c.fillStyle=!on?'#2a3336':pa>l?'#fff':'#f0301c';c.beginPath();c.arc(x+(i-1.5)*r*2.7,h*.84,r,0,7);c.fill()});return}
  const side=w>h*.8,R=side?Math.min(w/2-6,h*.33):w/2-4,n=nav(),fs=clamp(w/9.5,11,22);c.fillStyle='#0e1517';c.fillRect(0,0,w,h);ilsDial(c,w/2,R+4,R);
  const d=n.z+300,pa=Math.atan2(S.p[1]-EL-AV.h+.07,Math.max(1,d))/D,y=R*2+12,H=h-y,on=mis!='dec'&&d>50;
  const dm=on?nf(nm(Math.hypot(n.x,d)),1)+' NM':'—';
  const lamps=(cx,cy,r)=>[3.5,3.17,2.83,2.5].forEach((l,i)=>{c.fillStyle=!on?'#2a3336':pa>l?'#fff':'#f0301c';c.beginPath();c.arc(cx+(i-1.5)*r*2.7,cy,r,0,7);c.fill()});
  if(side){txt(c,'DME',w*.25,y+H*.25,fs*.9,'#a9c9c3','center',600);txt(c,dm,w*.25,y+H*.68,fs*1.25);txt(c,'PAPI',w*.74,y+H*.25,fs*.9,'#a9c9c3','center',600);lamps(w*.74,y+H*.68,Math.min(w*.03,H*.2))}
  else{txt(c,'DME',w/2,y+H*.12,fs*.95,'#a9c9c3','center',600);txt(c,dm,w/2,y+H*.32,fs*1.5);line(c,[[8,y+H*.5],[w-8,y+H*.5]],'#ffffff25',1);txt(c,'PAPI',w/2,y+H*.62,fs*.95,'#a9c9c3','center',600);lamps(w/2,y+H*.84,w*.062)}
}
const topo={};
function topoMake(){ // relevo visto pelo radar
  const n=180,H=topo.H=new Float32Array(n*n),[x,z,w]=LOC.area;topo.n=n;topo.x=x;topo.z=z;topo.w=w;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)H[j*n+i]=ground(x+(i+.5)/n*w,z+(j+.5)/n*w);
  if(LOC.altos)for(const b of LOC.altos){const i=(b[0]-x)/w*n|0,j=(b[1]-z)/w*n|0,k=j*n+i;if(k>=0&&k<n*n)H[k]=Math.max(H[k],b[2])}
  topo.im=(cidade?radarFor():canvas(n,n,c=>{const im=c.createImageData(n,n);for(let k=0;k<n*n;k++){const y=H[k],q=clamp(y/450,0,1);im.data.set([...(y<=0?[8,26,44]:[22+q*85,74-q*8,42+q*14]),255],k*4)}c.putImageData(im,0,0)})).image;
  topo.hz=document.createElement('canvas');topo.hz.width=topo.hz.height=n;topo.t=-9;
}
function hazard(){const n=topo.n,c=topo.hz.getContext('2d'),im=c.createImageData(n,n),a=S.p[1];for(let k=0;k<n*n;k++){const y=topo.H[k];if(y<EL+14)continue;if(y>a-30)im.data.set([232,54,30,235],k*4);else if(y>a-(LOC.altos?55:120))im.data.set([222,170,40,190],k*4)}c.putImageData(im,0,0);topo.t=S.t}
function radar(c,w,h){
  if(!topo.im)topoMake();if(Math.abs(S.t-topo.t)>.8)hazard();
  const fs=clamp(Math.min(w/18,h/14),10.5,20),cx=w/2,cy=h*.68,R=h*.56,rg=RNG[rng]*1852,k=R/rg,n=nav(),P=(x,z)=>[(x-S.p[0])*k,(z-S.p[2])*k];
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.fillStyle='#081a2c';c.fillRect(0,0,w,h);
  c.save();c.translate(cx,cy);c.rotate(-S.ps);const [tx,tz]=P(topo.x,topo.z);c.imageSmoothingEnabled=true;c.drawImage(topo.im,tx,tz,topo.w*k,topo.w*k);if(!S.gnd)c.drawImage(topo.hz,tx,tz,topo.w*k,topo.w*k);
  // pista, eixo do ILS com marcas a cada milha e rota
  line(c,[P(0,0),P(0,5*1852)],MG,1.6,[7,5]);for(let i=1;i<=5;i++){const [a,b]=P(0,-300+i*1852),q=5;line(c,[[a-q,b],[a+q,b]],MG,1.6)}
  c.fillStyle='#fff';const [ax,az]=P(-20,-RL),rw=Math.max(3.5,40*k);c.fillRect(ax+20*k-rw/2,az,rw,RL*k);
  const Gt=GATES[mis];if(gi<Gt.length){line(c,[[0,0],...Gt.slice(gi).map(g=>P(g[0],g[2]))],'#6fd3ff',1.5,[3,4]);Gt.slice(gi).forEach((g,i)=>{const [a,b]=P(g[0],g[2]);c.strokeStyle=i?'#6fd3ff90':'#6fd3ff';c.lineWidth=i?1.3:2.4;c.strokeRect(a-4,b-4,8,8)})}
  trafegoRadar(c,P,fs,S.ps);
  c.restore();
  // anéis e varrimento
  c.strokeStyle='#cfe3e055';c.lineWidth=1;for(const f of [.5,1]){c.beginPath();c.arc(cx,cy,R*f,0,7);c.stroke();txt(c,nf(RNG[rng]*f,RNG[rng]*f%1?1:0),cx+R*f*.72+4,cy-R*f*.72,fs*.85,'#cfe3e0','left',600)}
  const sw=Math.sin(S.t*1.5)*65,dr=Math.cos(S.t*1.5)>0?-1:1;for(let i=0;i<14;i++){const a=(sw+dr*i*1.7)*D;line(c,[[cx,cy],[cx+Math.sin(a)*R,cy-Math.cos(a)*R]],`rgba(120,255,170,${.42*(1-i/14)})`,i?3:1.8)}
  // rosa parcial
  for(let a=0;a<360;a+=10){const q=wrap((a-RUMO)*D-S.ps);if(Math.abs(q)>1.25)continue;const s=Math.sin(q),o=-Math.cos(q),l=a%30?5:9;line(c,[[cx+s*R,cy+o*R],[cx+s*(R+l),cy+o*(R+l)]],'#fff',1.3);if(a%30==0&&Math.abs(q)<1)txt(c,a?a/10:'N',cx+s*(R+l+fs*.6),cy+o*(R+l+fs*.6),fs*.95)}
  plano(c,cx,cy,-Math.PI/2,Math.max(.95,fs/12));
  c.fillStyle='#04100ed0';c.fillRect(0,h-fs*1.7,w,fs*1.7);txt(c,`${RNG[rng]} NM`,6,h-fs*.82,fs,GN,'left');
  const wv=Math.hypot(wind[0],wind[2])*KT;if(wv>1){const a=Math.atan2(wind[0],-wind[2])-S.ps,x=w-fs*4.6,y=h-fs*.85,q=fs*.6;txt(c,Math.round(wv)+' kt',w-6,y,fs,'#fff','right');line(c,[[x-Math.sin(a)*q,y+Math.cos(a)*q],[x+Math.sin(a)*q,y-Math.cos(a)*q]],'#fff',2);c.fillStyle='#fff';c.beginPath();c.arc(x+Math.sin(a)*q,y-Math.cos(a)*q,2.6,0,7);c.fill()}else txt(c,'Vento calmo',w-6,h-fs*.82,fs,'#fff','right',600);
  if(S.terr){c.fillStyle='#f0301c';c.fillRect(cx-fs*3.4,h*.4,fs*6.8,fs*1.8);txt(c,'TERRENO',cx,h*.4+fs*.95,fs*1.3)}
  c.restore();
}
function gauges(c,w,h){ // versão em ponteiros do ecrã principal
  c.fillStyle='#1b2326';c.fillRect(0,0,w,h);const R=Math.min(w/6,h/4)-3,d=GL.dpr;if(!d)return;
  GL.forEach((g,i)=>{const x=w*(i%3*2+1)/6,y=h*((i/3|0)*2+1)/4,q=g.r*d;c.drawImage(gc,g.x*d-q,g.y*d-q,2*q,2*q,x-R,y-R,2*R,2*R)});ilsDial(c,w*5/6,h*.75,R);
}
