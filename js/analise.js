'use strict';
/* ---------- Análise do voo, no fim do percurso ---------- */
// amostra: [tempo, kt, ft, x, z, ft/min, potência, flaps, no chão]
let AN=null;
function anaOpen(){
  const A=HI,g=game;if(A.length<4)return;let i0=0;if(mis=='cir'||mis=='via')A.forEach((a,i)=>{if(Math.abs(a[3])>300||a[4]<-RL-50)i0=i});
  AN={A,fin:mis=='dec'?A:A.slice(i0),i:A.length-1};const F=AN.fin,mean=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:0,dev=a=>a[2]-(a[4]+300)*Math.tan(3*D)*FT,ap=F.filter(a=>a[4]>0&&a[4]<2500&&!a[8]),M=[];
  if(mis=='dec'){const l=A.findIndex(a=>!a[8]&&a[2]>3),u=A.slice(Math.max(l,0));M.push(['Corrida no chão',l>0?`${Math.round(-40-A[l][4])} m`:'—'],['Maior desvio do eixo',nf(g.dev,1)+' m'],['Subida média',l>0?Math.round(mean(u.map(a=>a[5]))/10)*10+' ft/min':'—'],['Velocidade média na subida',l>0?Math.round(mean(u.map(a=>a[1])))+' kt':'—'])}
  else{const v=ap.map(a=>a[1]);M.push(['Desvio médio da rampa',ap.length?Math.round(mean(ap.map(a=>Math.abs(dev(a)))))+' ft':'—'],['Desvio médio do eixo',ap.length?nf(mean(ap.map(a=>Math.abs(a[3]))),1)+' m':'—'],['Velocidade na final',v.length?`${Math.round(Math.min(...v))} a ${Math.round(Math.max(...v))} kt`:'—'],['Descida média',ap.length?nf(Math.round(mean(ap.map(a=>a[5]))/10)*10)+' ft/min':'—'])}
  $('anm').innerHTML=M.map(m=>`<div><b>${m[1]}</b><span>${m[0]}</span></div>`).join('');$('figmap').hidden=mis!='cir';
  $('scrub').max=A.length-1;$('scrub').value=AN.i;$('ana').hidden=false;$('end').hidden=true;$('ana').scrollTop=0;anaDraw();$('anx').focus({preventScroll:true});
}
function anaClose(){$('ana').hidden=true;$('end').hidden=false;$('anab').focus()}
function anaCv(id){const e=$(id),w=e.clientWidth,h=e.clientHeight,d=Math.min(devicePixelRatio||1,2);e.width=w*d;e.height=h*d;const c=e.getContext('2d');c.scale(d,d);c.fillStyle='#0b1b22';c.fillRect(0,0,w,h);return[c,w,h]}
const marks=(lo,hi,n)=>{const st=[1,2,5,10,20,50,100,200,500,1000,2000,5000].find(q=>(hi-lo)/q<=n)||1e4,r=[];for(let q=Math.ceil(lo/st)*st;q<=hi;q+=st)r.push(q);return r};
function anaDraw(){
  if(!AN||$('ana').hidden)return;const {A,fin:F,i}=AN,a=A[i],app=mis!='dec',GR='#ffffff22',LB='#a9c9c3',L=46,Bm=24;
  $('anr').textContent=`${Math.floor((a[0]-A[0][0])/60)}:${String(Math.floor((a[0]-A[0][0])%60)).padStart(2,'0')}  ·  ${Math.round(a[1])} kt  ·  ${Math.round(a[2])} ft  ·  ${sgn(Math.round(a[5]/50)*50)} ft/min  ·  eixo ${Math.abs(a[3])<1?'0 m':Math.round(Math.abs(a[3]))+' m '+(a[3]>0?'dir.':'esq.')}`;
  const zs=F.map(q=>q[4]),z0=Math.max(...zs,60)+80,z1=Math.min(...zs,app?-900:-RL)-60,inF=F.includes(a);
  const dist=(c,w,h,X)=>marks(-z0,-z1,w>420?7:4).forEach(q=>{line(c,[[X(-q),8],[X(-q),h-Bm]],GR,1);txt(c,q,X(-q),h-Bm/2,12,LB,'center',600)});
  { // rampa
    const [c,w,h]=anaCv('c1'),X=z=>L+(z0-z)/(z0-z1)*(w-L-12),hm=Math.max(120,...F.map(q=>q[2]),app?(z0+300)*Math.tan(3*D)*FT:0)*1.08,B=h-Bm,Y=f=>B-f/hm*(B-12);
    dist(c,w,h,X);marks(0,hm,4).forEach(q=>{line(c,[[L,Y(q)],[w-12,Y(q)]],GR,1);txt(c,q,L-6,Y(q),12,LB,'right',600)});c.fillStyle='#c4c9c9';c.fillRect(X(0),B-1,X(-RL)-X(0)>w-12-X(0)?w-12-X(0):X(-RL)-X(0),4);
    if(app){const s=t=>(z0+300)*Math.tan(t*D)*FT;c.fillStyle='#5be08a30';c.beginPath();c.moveTo(X(-300),B);c.lineTo(X(z0),Y(s(3.5)));c.lineTo(X(z0),Y(s(2.5)));c.fill();line(c,[[X(-300),B],[X(z0),Y(s(3))]],MG,2);txt(c,'rampa de 3°',X(z0*.55),Y((z0*.55+300)*Math.tan(3*D)*FT)-14,13,MG,'left',600)}
    line(c,F.map(q=>[X(q[4]),Y(q[2])]),'#fff',2.4);if(inF)plano(c,X(a[4]),Y(a[2]),0,1.1)}
  { // eixo
    const [c,w,h]=anaCv('c2'),X=z=>L+(z0-z)/(z0-z1)*(w-L-12),m=Math.max(30,...F.map(q=>Math.abs(q[3])))*1.15,B=h-Bm,Y=x=>(B+8)/2+x/m*(B-8)/2;
    dist(c,w,h,X);c.fillStyle='#565b5e';c.fillRect(X(0),Y(-20),Math.min(w-12,X(-RL))-X(0),Y(20)-Y(-20));marks(-m,m,4).forEach(q=>{line(c,[[L,Y(q)],[w-12,Y(q)]],GR,1);txt(c,Math.abs(q),L-6,Y(q),12,LB,'right',600)});line(c,[[L,Y(0)],[w-12,Y(0)]],MG,1.8,[7,5]);
    txt(c,'esquerda',L+6,18,13,LB,'left',600);txt(c,'direita',L+6,B-10,13,LB,'left',600);line(c,F.map(q=>[X(q[4]),Y(q[3])]),'#fff',2.4);if(inF)plano(c,X(a[4]),Y(a[3]),0,1.1)}
  const T0=A[0][0],T1=Math.max(A[A.length-1][0],T0+5);
  for(const [id,k,co,min,ref] of [['c3',1,'#6fd3ff',20,app?AV.vapp:0],['c4',2,GN,100,0]]){
    const [c,w,h]=anaCv(id),X=t=>L+(t-T0)/(T1-T0)*(w-L-12),v=A.map(q=>q[k]),lo=Math.max(0,Math.min(...v)*.92),hi=Math.max(lo+min,...v)*1.06,B=h-Bm,Y=q=>B-(q-lo)/(hi-lo)*(B-12);
    marks(0,T1-T0,w>420?7:4).forEach(q=>{line(c,[[X(q+T0),8],[X(q+T0),B]],GR,1);txt(c,q,X(q+T0),h-Bm/2,12,LB,'center',600)});marks(lo,hi,4).forEach(q=>{line(c,[[L,Y(q)],[w-12,Y(q)]],GR,1);txt(c,q,L-6,Y(q),12,LB,'right',600)});
    if(ref&&ref>lo&&ref<hi)line(c,[[L,Y(ref)],[w-12,Y(ref)]],MG,1.6,[7,5]);const P=A.map(q=>[X(q[0]),Y(q[k])]);c.fillStyle=co+'28';c.beginPath();c.moveTo(P[0][0],B);P.forEach(p=>c.lineTo(...p));c.lineTo(P[P.length-1][0],B);c.fill();line(c,P,co,2.4);
    line(c,[[X(a[0]),8],[X(a[0]),B]],YL,1.4);c.fillStyle=YL;c.beginPath();c.arc(X(a[0]),Y(a[k]),4.5,0,7);c.fill()}
  if(mis=='cir'){const [c,w,h]=anaCv('c5');if(!topo.im)topoMake();const xs=A.map(q=>q[3]).concat(0),zz=A.map(q=>q[4]).concat(0,-RL),x0=Math.min(...xs),x1=Math.max(...xs),za=Math.min(...zz),zb=Math.max(...zz);
    // percurso visto de cima, com o norte para a esquerda para caber na largura
    const k=Math.min((w-50)/(zb-za),(h-40)/(x1-x0)),X=z=>w/2+(z-(za+zb)/2)*k,Y=x=>h/2-(x-(x0+x1)/2)*k;c.save();c.setTransform(c.getTransform().multiply(new DOMMatrix([0,-k,k,0,X(0),Y(0)])));c.drawImage(topo.im,topo.x,topo.z,topo.w,topo.w);c.restore();
    line(c,[[X(0),Y(0)],[X(-RL),Y(0)]],'#fff',Math.max(4,40*k));line(c,GATES.cir.map(q=>[X(q[2]),Y(q[0])]),'#6fd3ff',1.5,[3,5]);line(c,A.map(q=>[X(q[4]),Y(q[3])]),YL,2.4);c.fillStyle='#fff';c.beginPath();c.arc(X(a[4]),Y(a[3]),6,0,7);c.fill();txt(c,'◀ sentido da pista '+LOC.pista,12,16,13,'#fff','left',600)}
}
