'use strict';
/* ---------- Cidades reais: Fortaleza e Recife ----------
   A malha de ruas, a água, as matas e os aeroportos vêm da pasta dados (OpenStreetMap).
   Casas, prédios e relevo são aproximações geradas a partir dessas ruas. */
const CID={
  for:{org:[-3.773011,-38.544922],eixo:Math.atan2(2662.4,-709.6),kx:111078,ky:110574,hb:[-7200,-7000,10800],b1:[-3600,-5000,7200],
    sitio:[[-175,140],[330,190],[340,-250],[300,-1000],[330,-1750],[210,-3060],[-60,-3090],[-170,-2900],[-420,-2620],[-420,-1950],[-330,-1300],[-330,-640],[-200,-300]],pisos:[[290,-1250,420,1000]],
    serras:[[-3.90,-38.72,5200,860],[-3.985,-38.63,4300,720],[-3.80,-38.80,3000,420]],T1:(x,z)=>z>-1100&&z<-400&&x<620,
    hangares:[[330,-1420,34,46,11],[330,-1480,34,46,11],[330,-1540,34,46,11],[-300,-1120,26,60,9],[-300,-1210,26,60,9]],
    jatos:[[395,-905,1.35],[388,-850,1.45],[383,-795,1.5],[380,-740,1.57],[380,-685,1.6],[383,-630,1.65],[390,-575,1.75],[-250,-1240,-1.57],[-250,-900,-1.57]],
    taxiX:174,postes:[352,-1000,-420],barcos:[-8200,-2600,-3500,9500],estadios:[[-3.8073,-38.5224,1]],orla:[-9500,9500,-14000,22000],matas:[-900,2100,700,3900],
    // bairros com prédios altos: latitude, longitude, raio em km, densidade, andares mínimo e máximo
    altos:[[-3.7275,-38.496,1.3,.75,14,26],[-3.737,-38.503,1.7,.5,10,24],[-3.728,-38.484,.9,.6,12,24],[-3.746,-38.484,1.1,.5,14,26],[-3.757,-38.488,.9,.4,14,24],[-3.728,-38.527,1.1,.35,5,14],[-3.752,-38.525,1,.2,8,18],[-3.77,-38.483,1.2,.2,8,18],[-3.776,-38.564,.9,.12,6,14],[-3.79,-38.49,1.6,.1,5,14]]},
  rec:{org:[-8.11397,-34.92723],eixo:161.69306*D,kx:110204,ky:110600,hb:[-5600,-4700,10800],b1:[-3700,-4300,7200],
    sitio:[[-185,220],[-190,-1150],[-430,-1480],[-470,-1800],[-300,-2740],[-190,-3150],[200,-3150],[250,-2600],[420,-2300],[520,-900],[330,-250],[190,220]],pisos:[[210,-1950,140,420]],
    serras:[],T1:()=>true,hangares:[[330,-1640,34,46,11],[330,-1700,34,46,11],[330,-1760,34,46,11],[330,-1240,30,40,9]],
    jatos:[...[-1990,-2050,-2110,-2170,-2230,-2290,-2430,-2490].map(z=>[-240,z,-1.57]),[236,-1720,1.57],[236,-1840,1.57]],
    taxiX:-147,postes:[-268,-2600,-1900],barcos:[-5600,-3200,-8000,9500],estadios:[[-8.0266,-34.8911,.72],[-8.0631,-34.9032,.62],[-8.0404,-35.0083,.8]],orla:[-7000,9500,-11000,16000],matas:[400,900,300,3900],
    altos:[[-8.09,-34.8835,.8,.75,20,38],[-8.105,-34.8895,1.1,.85,15,33],[-8.125,-34.8965,1.2,.9,15,33],[-8.145,-34.9035,1.1,.75,14,28],[-8.17,-34.915,1.6,.5,12,22],[-8.2,-34.92,1.8,.35,10,18],[-8.072,-34.88,.45,.6,28,42],[-8.06,-34.885,1,.45,8,24],[-8.045,-34.898,1.2,.6,16,32],[-8.034,-34.915,1,.6,16,32],[-8.05,-34.91,.9,.5,16,30],[-7.985,-34.838,1.2,.3,6,16]]}
};
const DADOS=()=>LOC.k=='rec'?RECIFE:FORTALEZA,FDS={};
let FD={},cidade=null;
/* os dados do Recife só são pedidos quando fazem falta */
const PEDIDOS={};
function pedir(k){if(k!='rec'||typeof RECIFE!='undefined')return Promise.resolve();return PEDIDOS[k]||(PEDIDOS[k]=new Promise((ok,no)=>{const s=document.createElement('script');s.src='dados/recife.js';s.onload=ok;s.onerror=()=>{PEDIDOS[k]=null;s.remove();no(Error('dados'))};document.head.append(s)}))}
function b64(s){const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a}
function grade(A,x,z){ // leitura bilinear das grelhas de 100 m
  const D=DADOS(),m=D.m,u=clamp((x-D.x)/D.w*m-.5,0,m-1.001),v=clamp((z-D.z)/D.w*m-.5,0,m-1.001),i=u|0,j=v|0,p=u-i,q=v-j,k=j*m+i;
  return lerp(lerp(A[k],A[k+1],p),lerp(A[k+m],A[k+m+1],p),q);
}
const groundFor=(x,z)=>grade(FD.h||(FD.h=b64(DADOS().h)),x,z)/255*(DADOS().hs||42)-14;
const verdeFor=(x,z)=>grade(FD.v||(FD.v=b64(DADOS().v)),x,z)/255;
function ruasFor(){ // descodifica as polilinhas uma só vez
  return FD.r||(FD.r=DADOS().ruas.map(s=>s.split(';').map(l=>{const a=l.split(',');let x=0,z=0;const o=new Float32Array(a.length);for(let i=0;i<a.length;i+=2){x+=+a[i];z+=+a[i+1];o[i]=x;o[i+1]=z}return o})));
}
const tracos=(c,l)=>{c.beginPath();for(const o of l){c.moveTo(o[0],o[1]);for(let i=2;i<o.length;i+=2)c.lineTo(o[i],o[i+1])}};
const areas=(c,l)=>{c.beginPath();for(const p of l)for(const o of p){c.moveTo(o[0],o[1]);for(let i=2;i<o.length;i+=2)c.lineTo(o[i],o[i+1]);c.closePath()}c.fill('evenodd')};
const verdeImg=()=>FD.vi||(FD.vi=canvas(DADOS().m,DADOS().m,(c,m)=>{verdeFor(0,0);const im=c.createImageData(m,m);for(let k=0;k<m*m;k++)im.data.set([58,84,42,Math.min(255,FD.v[k]*1.5)],k*4);c.putImageData(im,0,0)}).image);
const TELHA=['#95604a','#a06a52','#895443','#a87c64','#927463','#a39a90'];
/* pinta o mapa visto de cima; na versão fina entram também os telhados */
function pintar(n,x0,z0,w,casas){
  const D=DADOS(),R=ruasFor(),t=canvas(n,n,c=>{
    c.fillStyle='#8a8461';c.fillRect(0,0,n,n);const s=n/w;c.setTransform(s,0,0,s,-x0*s,-z0*s);c.lineJoin='round';c.lineCap='round';
    const urb=[...R[3],...R[2]];
    c.strokeStyle='#8b8468';c.lineWidth=95;tracos(c,urb);c.stroke();
    if(casas){c.strokeStyle='#968c7c';c.lineWidth=52;tracos(c,urb);c.stroke()}
    else for(let i=0;i<5;i++){c.strokeStyle=TELHA[i];c.lineWidth=46;tracos(c,urb.filter((_,k)=>k%5==i));c.stroke()}
    c.globalAlpha=.92;c.imageSmoothingEnabled=true;c.drawImage(verdeImg(),D.x,D.z,D.w,D.w);c.globalAlpha=1;
    // sítio do aeroporto: capim seco, matas, pátios
    c.fillStyle='#978a5b';c.beginPath();cidade.sitio.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill();
    c.fillStyle='#8c8873';cidade.pisos.forEach(p=>c.fillRect(...p));c.fillStyle='#4a6136';areas(c,D.mata);c.fillStyle='#8f8f8c';areas(c,D.patio);c.fillStyle='#66676a';areas(c,D.taxi);
    if(casas)casas(c);
    for(const [k,l,co] of [[3,6.5,'#6f6b66'],[2,10,'#6a6866'],[1,14,'#66656a'],[0,17,'#5f5f63']]){c.strokeStyle=co;c.lineWidth=l;tracos(c,R[k]);c.stroke()}
    c.strokeStyle='#8d8a7a';c.lineWidth=2.2;tracos(c,R[0]);c.stroke();
  });
  t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;t.onUpdate=()=>{t.onUpdate=null;setTimeout(()=>{t.image.width=t.image.height=1},0)};return t;
}
const radarFor=()=>canvas(1024,1024,c=>{const D=DADOS(),R=ruasFor(),s=1024/D.w,im=c.createImageData(256,256);for(let j=0;j<256;j++)for(let i=0;i<256;i++)im.data.set(ground(D.x+(i+.5)/256*D.w,D.z+(j+.5)/256*D.w)<=0?[8,26,44,255]:[26,62,40,255],(j*256+i)*4);
  const q=document.createElement('canvas');q.width=q.height=256;q.getContext('2d').putImageData(im,0,0);c.drawImage(q,0,0,1024,1024);c.setTransform(s,0,0,s,-D.x*s,-D.z*s);c.fillStyle='#0d3350';areas(c,D.agua);c.strokeStyle='#6f8a78';c.lineWidth=30;tracos(c,[...R[0],...R[1]]);c.stroke()});
function geoFor(lat,lon){const c=cidade,e=(lon-c.org[1])*c.kx,n=(lat-c.org[0])*c.ky,u=Math.sin(c.eixo),v=Math.cos(c.eixo);return[e*v-n*u,-(e*u+n*v)]}
function mundoCidade(M){LOC.box.length=0;
  const T=THREE,D=DADOS(),R=ruasFor(),{L,mesh,box,Sd,inst,join,trunk,leafy,flat,ph}=F,leve=LEVE,n=leve?2048:4096,g0=new T.Vector4();
  const [ax,az,aw]=LOC.area,b1=cidade.b1,hb=leve?b1:cidade.hb;
  // --- zonas onde não cabe casa (água, mata, pátio, avenidas)
  const nv=leve?1200:1800,ev=document.createElement('canvas');ev.width=ev.height=nv;const e=ev.getContext('2d'),es=nv/hb[2];e.setTransform(es,0,0,es,-hb[0]*es,-hb[1]*es);e.lineCap='round';
  e.fillStyle=e.strokeStyle='#f00';for(const l of [D.agua,D.mata,D.patio,D.taxi,D.terminal])areas(e,l);e.fillRect(-190,-3000,380,3200);cidade.pisos.forEach(p=>e.fillRect(...p));e.beginPath();cidade.sitio.forEach((p,i)=>i?e.lineTo(...p):e.moveTo(...p));e.fill();for(const [k,l] of [[0,30],[1,20],[2,14],[3,9]]){e.lineWidth=l;tracos(e,R[k]);e.stroke()}
  const eb=e.getImageData(0,0,nv,nv).data,livre=(x,z)=>{const i=Math.floor((x-hb[0])*es),j=Math.floor((z-hb[1])*es);return i>=0&&j>=0&&i<nv&&j<nv&&eb[(j*nv+i)*4+3]<90&&verdeFor(x,z)<.55&&groundFor(x,z)>1.8};
  // --- casas ao longo das ruas
  const casas=[],CH=600,nc=Math.ceil(hb[2]/CH),bl=Array.from({length:nc*nc},()=>[]);
  for(const o of [...R[3],...R[2]])for(let i=0;i+3<o.length;i+=2){const x=o[i],z=o[i+1],dx=o[i+2]-x,dz=o[i+3]-z,l=Math.hypot(dx,dz);if(l<14)continue;const mx=x+dx/2,mz=z+dz/2;if(mx<hb[0]-300||mz<hb[1]-300||mx>hb[0]+hb[2]+300||mz>hb[1]+hb[2]+300)continue;
    const ux=dx/l,uz=dz/l;for(const s of [-1,1])for(let d=9;d<l-8;){const h1=hash(x+d,z*s),h2=hash(z+d*s,x),lw=8+h1*5,dp=11+h2*9,q=5.5+dp/2,cx=x+ux*(d+lw/2)-uz*s*q,cz=z+uz*(d+lw/2)+ux*s*q;d+=lw+.7;if(h1<.07||!livre(cx,cz))continue;
      const c=[cx,cz,Math.atan2(-uz,ux),lw,dp,h2>.9?6.4+h1*3:3.1+h1*1.3,(h1*997|0)%6];casas.push(c);const a=(cx-hb[0])/CH|0,b=(cz-hb[1])/CH|0;bl[b*nc+a]?.push(c)}}
  const telhados=c=>{for(const [x,z,r,w,d,,k] of casas){const s=c.getTransform();c.translate(x,z);c.rotate(-r);c.fillStyle='#0004';c.fillRect(-w/2+1.5,-d/2-1.5,w,d);c.fillStyle=TELHA[k];c.fillRect(-w/2,-d/2,w,d);c.fillStyle='#0002';c.fillRect(-w/2,0,w,d/2);c.setTransform(s)}};
  // --- chão
  const N=255,geo=new T.PlaneGeometry(aw,aw,N,N);geo.rotateX(-Math.PI/2);geo.translate(ax+aw/2,0,az+aw/2);
  {const p=geo.attributes.position,hd=new Uint8Array(256*256*4);for(let i=0;i<p.count;i++){const y=groundFor(p.getX(i),p.getZ(i));p.setY(i,y);hd[i*4]=clamp(-y/14,0,1)*255}geo.computeVertexNormals();
    const t=new T.DataTexture(hd,256,256,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;M.HT=t;M.HB=[ax,az,aw,1]}
  const wm=canvas(leve?1024:2048,leve?1024:2048,(c,m)=>{c.fillStyle='#000';c.fillRect(0,0,m,m);const s=m/aw;c.setTransform(s,0,0,s,-ax*s,-az*s);c.fillStyle='#f00';areas(c,D.agua);c.globalCompositeOperation='lighter';c.lineCap='round';for(const [k,g,l] of [[3,34,70],[3,60,26],[2,60,40],[1,95,46],[0,130,54]]){c.strokeStyle=`rgb(0,${g},0)`;c.lineWidth=l;tracos(c,R[k]);c.stroke()}c.fillStyle='rgb(0,150,0)';areas(c,D.patio)});wm.flipY=false;wm.encoding=T.LinearEncoding;
  const ex={T0:{value:pintar(n,ax,az,aw)},T1:{value:pintar(n,...b1,telhados)},WM:{value:wm},B0:{value:new T.Vector3(ax,az,aw)},B1:{value:new T.Vector3(...b1)}};
  const agua='float wmk(vec2 p){return smoothstep(.42,.58,texture2D(WM,(p-B0.xy)/B0.z).r);}';
  M.tex=[ex.T0.value,ex.T1.value,wm];const chao=m=>{const mat=patch(m,[`
    vec2 P=vWP.xz;float Y=vWP.y,dd=length(vFW);vec4 a=texture2D(NT,P/43.),e=texture2D(NT,P/900.);float ca=.5;if(dd<430.)ca=texture2D(NT,P/6.1).a;
    vec2 q0=(P-B0.xy)/B0.z,q1=(P-B1.xy)/B1.z;vec3 g=vec3(.16,.155,.085);
    vec2 bd=min(q1,1.-q1);float in1=smoothstep(0.,.03,min(bd.x,bd.y));if(in1<1.&&all(greaterThan(q0,vec2(0.)))&&all(lessThan(q0,vec2(1.))))g=pow(texture2D(T0,q0).rgb,vec3(2.2));
    if(in1>0.)g=mix(g,pow(texture2D(T1,clamp(q1,0.,1.)).rgb,vec3(2.2)),in1);
    g*=.80+.36*a.b;g*=.88+.24*e.b;g*=1.+(ca-.5)*.9*(1.-smoothstep(40.,420.,dd));
    agW=wmk(P);float sa=smoothstep(2.4,1.2,Y+(a.b-.5)*.8);g=mix(g,mix(vec3(.25,.20,.13),vec3(.62,.53,.38),smoothstep(.2,1.,Y)),sa*(1.-agW));
    g*=mix(.66,1.,smoothstep(.36,.52,texture2D(NT,P/6200.+vec2(ut*.0006,.1)).b));diffuseColor.rgb=g;`,'',`
    if(SK[4].x>0.)gl_FragColor.rgb+=(diffuseColor.rgb*.8+.03)*vec3(1.,.64,.32)*texture2D(WM,(vWP.xz-B0.xy)/B0.z).g*SK[4].x*1.25;
    {float w=agW;if(w>0.){vec3 V=normalize(vFW);vec2 n=(texture2D(NT,vWP.xz/19.+ut*.012).rg-.5)*.22+(texture2D(NT,vWP.zx/67.-ut*.006).rg-.5)*.2;vec3 N=normalize(vec3(n.x,1.,n.y));float f=min(.8,.02+.98*pow(1.-max(dot(N,-V),0.),5.));vec3 r=reflect(V,N);r.y=abs(r.y)+.02;r=normalize(r);
      gl_FragColor.rgb+=0.;vec3 k=mix(vec3(.022,.060,.052)*SK[4].z,skyC(r)*.9,f)+SK[5]*pow(max(dot(r,SUND),0.),260.)*3.;gl_FragColor.rgb=mix(gl_FragColor.rgb,k,w);}}`],0,ex);
  const ob=mat.onBeforeCompile;mat.onBeforeCompile=s=>{ob(s);s.fragmentShader=s.fragmentShader.replace('void main() {','uniform sampler2D T0,T1,WM;uniform vec3 B0,B1;\n'+agua+'\nfloat agW=0.;void main() {')};return mat};
  // de dia a luz do chão é calculada nos vértices; o farol, à noite, pede o cálculo por ponto
  const mat=chao(new T.MeshLambertMaterial()),matN=chao(new T.MeshPhongMaterial({specular:0x000000})),solos=[];M.solos=[solos,mat,matN];
  {const o=mesh(geo,mat);o.receiveShadow=true;solos.push(o)}
  {const g=new T.PlaneGeometry(64000,64000,64,64);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+1000,z=p.getZ(i)-2000;p.setX(i,x);p.setZ(i,z);const d=x>ax+1100&&x<ax+aw-1100&&z>az+1100&&z<az+aw-1100;p.setY(i,d?-60:groundFor(x,z)-1.5)}g.computeVertexNormals();solos.push(mesh(g,mat))}solos.forEach(o=>o.renderOrder=-1);
  // serras de Maranguape e da Aratanha, no horizonte sul
  for(const [la,lo,r,h] of cidade.serras){const [x,z]=geoFor(la,lo),g=new T.PlaneGeometry(r*2.4,r*2.4,60,60);g.rotateX(-Math.PI/2);const p=g.attributes.position,cl=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getZ(i),d=Math.hypot(a/r,b/r)+(fbm(a/r*3+la*9,b/r*3)-.5)*.6;p.setY(i,8+ss(1.05,.1,d)*h*(.3+1.4*fbm(a/r*5+lo,b/r*5)));cl[i*3]=.75}g.setAttribute('color',new T.BufferAttribute(cl,3));g.computeVertexNormals();mesh(g,F.solo(),x,0,z)}
  // --- táxis, pátios e terminal
  const forma=p=>{const v=o=>{const r=[];for(let i=0;i<o.length;i+=2)r.push(new T.Vector2(o[i],-o[i+1]));return r},s=new T.Shape(v(p[0]));for(let i=1;i<p.length;i++)s.holes.push(new T.Path(v(p[i])));return s};
  for(const [l,co,o] of [[D.patio,0x8b8b88,1],[D.taxi,0x5a5b5e,2]]){const g=new T.ShapeGeometry(l.map(forma));g.rotateX(-Math.PI/2);const m=patch(ph(co),['#include <color_fragment>\ndiffuseColor.rgb*=.78+.42*texture2D(NT,vWP.xz/33.).b;diffuseColor.rgb*=1.-.22*(1.-smoothstep(.0,.03,min(abs(fract(vWP.x/7.5)-.5),abs(fract(vWP.z/7.5)-.5))))*(1.-smoothstep(60.,260.,length(vWP-cameraPosition)));']);m.polygonOffset=true;m.polygonOffsetFactor=-o;m.polygonOffsetUnits=-o*4;mesh(g,m,0,EL+.015*o,0).receiveShadow=true}
  const vidro=(M.vid=[Sd(0x1c3a46,.1,.4)])[0],br=L(0xe9e9e6),cz=L(0x9da3a5),zg=L(0x8b3a2a);
  D.terminal.forEach((p,i)=>{const o=p[0];let x=0,z=0;for(let k=0;k<o.length;k+=2){x+=o[k];z+=o[k+1]}x/=o.length/2;z/=o.length/2;const T1=cidade.T1(x,z),h=T1?15:8,mk=(h0,h1,m)=>{const g=new T.ExtrudeGeometry(forma([o]),{depth:h1-h0,bevelEnabled:false});g.rotateX(-Math.PI/2);return mesh(g,m,0,EL+h0,0)};mk(0,h*.8,T1?vidro:cz);mk(h*.8,h,br);if(T1)mk(h*.36,h*.44,br);BOX.push([x,z,60,T1?160:60,h])});
  // torre de controlo, hangares da Base Aérea, prédio de carga
  {const [x,,z]=LOC.torre;mesh(new T.CylinderGeometry(3,3.8,30,14),br,x-12,EL+15,z);mesh(new T.CylinderGeometry(6.2,4.6,4.4,12),vidro,x-12,EL+32.2,z);mesh(new T.CylinderGeometry(6.8,6.6,.8,12),br,x-12,EL+34.8,z);mesh(new T.CylinderGeometry(.08,.08,6,5),zg,x-12,EL+38,z);BOX.push([x-12,z,10,10,36])}
  for(const [x,z,w,d,h] of cidade.hangares){mesh(box(w,h*.7,d),cz,x,EL+h*.35,z);const o=mesh(new T.CylinderGeometry(d/2,d/2,w,24,1,false,0,Math.PI),br,x,EL+h*.7,z);o.rotation.z=Math.PI/2;o.scale.x=.3;BOX.push([x,z,w,d,h+3])}
  // jatos nos fingers
  {const pt=(g,c,x=0,y=0,z=0)=>{g.translate(x,y,z);return[g,()=>c]},W=[1.05,1.06,1.08],cil=(a,b,l)=>{const g=new T.CylinderGeometry(a,b,l,14);g.rotateX(Math.PI/2);return g},asa=(p,h,c,y)=>{const s=new T.Shape();p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(Math.PI/2);return pt(g,c,0,y,0)},cau=[.12,.25,.6];
    const nz=new T.SphereGeometry(1.95,14,10);nz.scale(1,1,1.9);const fin=new T.Shape();[[12,0],[18.5,7],[21,7],[19.5,0]].forEach((q,i)=>i?fin.lineTo(...q):fin.moveTo(...q));const fg=new T.ExtrudeGeometry(fin,{depth:.4,bevelEnabled:false});fg.rotateY(-Math.PI/2);
    const jato=join([pt(cil(1.95,1.95,27),W,0,3.9,0),pt(nz,W,0,3.9,-13.5),pt(cil(1.95,.5,9),W,0,4.5,17.5),asa([[-1,4],[-17,-5],[-17,-6.6],[-1,-3],[1,-3],[17,-6.6],[17,-5],[1,4]],.45,[.8,.82,.85],3.3),asa([[0,-15.5],[-6,-19],[-6,-20.3],[0,-19.5],[6,-20.3],[6,-19]],.3,[.8,.82,.85],5.2),pt(fg,cau,.2,5.4,0),...[-1,1].flatMap(s=>[pt(cil(1.05,.85,4),cau,s*5.6,2.1,-1.5),pt(new T.CylinderGeometry(.45,.45,.5,10).rotateZ(Math.PI/2),[.03,.03,.03],s*2.6,.5,2)]),pt(cil(.2,.2,3),[.4,.4,.4],0,1.5,-10)]);
    const js=cidade.jatos;F.jatoLonge=jato;const im=inst(jato,new T.MeshPhongMaterial({vertexColors:true,shininess:60,specular:0x333333}),js,(d,q)=>{d.position.set(q[0],EL,q[1]);d.rotation.y=-q[2]});for(const q of js)BOX.push([q[0],q[1],26,26,11]);im.castShadow=false}
  // --- casas em blocos, só os próximos são desenhados
  const semTampa=()=>{const g=box(1,1,1).toNonIndexed(),p=g.attributes.position.array,m=g.attributes.normal.array,a=[],b=[];for(let i=0;i<p.length;i+=9)if(Math.abs(m[i+1])<.5)for(let k=0;k<9;k++){a.push(p[i+k]);b.push(m[i+k])}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(a,3));o.setAttribute('normal',new T.Float32BufferAttribute(b,3));return o.translate(0,.5,0)};
  const telha=()=>{const g=new T.BufferGeometry(),q=[[-.53,1,.53],[.53,1,.53],[.53,1,-.53],[-.53,1,-.53],[-.53,1.42,0],[.53,1.42,0]];g.setAttribute('position',new T.Float32BufferAttribute([0,1,5,0,5,4,2,3,4,2,4,5,1,2,5,3,0,4].flatMap(i=>q[i]),3));g.computeVertexNormals();return g},cg=join([[semTampa(),()=>[2.6,2.7,2.8]],[telha(),()=>[1,1,1]]]),cgL=join([[telha(),()=>[1,1,1]]]),cm1=patch(new T.MeshLambertMaterial({vertexColors:true}),['#include <color_fragment>','','if(SK[4].x>0.){float r=fract(sin(dot(floor(vWP.xz/7.),vec2(12.98,78.2)))*437.5);gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.,.62,.30)*SK[4].x*(abs(normalize(vWN).y)<.3?.06+.16*step(.72,r):.022);}']),cor=TELHA.map(K);
  bl.forEach((l,i)=>{if(!l.length)return;const o=inst(cg,cm1,l,(d,q)=>{d.position.set(q[0],groundFor(q[0],q[1])-.3,q[1]);d.rotation.set(0,q[2],0);d.scale.set(q[3],q[5],q[4])});l.forEach((q,k)=>o.setColorAt(k,cor[q[6]]));o.cx=hb[0]+(i%nc+.5)*CH;o.cz=hb[1]+((i/nc|0)+.5)*CH;o.cy=groundFor(o.cx,o.cz);comLonge(o,cgL,1000);M.blocos.push(o)});
  M.alc=leve?1500:2700;
  // --- prédios
  const zon=cidade.altos.map(z=>[...geoFor(z[0],z[1]),z[2]*1000,z[3],z[4],z[5]]),pr=[];
  for(const k of [0,1,2,3])for(const o of R[k])for(let i=0;i+3<o.length;i+=2){const x=o[i],z=o[i+1],dx=o[i+2]-x,dz=o[i+3]-z,l=Math.hypot(dx,dz);if(l<40)continue;for(let d=22;d<l-15;d+=42){const h=hash(x+d,z),s=h>.5?1:-1,cx=x+dx/l*d-dz/l*s*24,cz=z+dz/l*d+dx/l*s*24;if(Math.abs(cx)<900&&cz<900&&cz>-3700)continue;if(verdeFor(cx,cz)>.3||groundFor(cx,cz)<2.5)continue;
      let v=null;for(const q of zon){const r=Math.hypot(cx-q[0],cz-q[1])/q[2];if(r<1&&h*7%1<q[3]*(1.15-r)*.45){v=q;break}}const h3=hash(cz,cx);if(v)pr.push([cx,cz,Math.atan2(-dz,dx),15+h3*9,14+h*8,(v[4]+h3*(v[5]-v[4]))*3.05]);else if(h*13%1<.012)pr.push([cx,cz,Math.atan2(-dz,dx),18+h3*12,12+h*6,(3+h3*5)*3.05])}}
  const pm=patch(new T.MeshPhongMaterial({color:0xffffff,specular:0x000000}),['#include <color_fragment>\n{vec3 q=normalize(vWN);if(abs(q.y)<.5){float u=dot(vWP.xz,vec2(-q.z,q.x))/3.4,v=vWP.y/3.05;vec2 f=fract(vec2(u,v));float w=step(.22,f.x)*step(f.x,.82)*step(.30,f.y)*step(f.y,.80),k=1.-smoothstep(900.,3200.,length(vWP-cameraPosition));float r=fract(sin(dot(floor(vec2(u,v)),vec2(12.98,78.2)))*437.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.085,.11)*(.6+r),mix(.3,w,k)*.85);}else diffuseColor.rgb*=.55;}','',`if(SK[4].x>0.){vec3 q=normalize(vWN);if(abs(q.y)<.5){float u=dot(vWP.xz,vec2(-q.z,q.x))/3.4,v=vWP.y/3.05;vec2 f=fract(vec2(u,v)),i=floor(vec2(u,v));float w=step(.22,f.x)*step(f.x,.82)*step(.30,f.y)*step(f.y,.80),k=1.-smoothstep(900.,3200.,length(vWP-cameraPosition)),r=fract(sin(dot(i,vec2(12.98,78.2)))*437.5),t=fract(r*17.3); gl_FragColor.rgb+=mix(vec3(1.,.72,.38),vec3(.75,.88,1.),step(.7,t))*mix(.10,w*step(.60,r)*(.4+t),k)*SK[4].x*.75;}}`]);
  const pg=box(1,1,1);pg.translate(0,.5,0);const po=inst(pg,pm,pr,(d,q)=>{d.position.set(q[0],groundFor(q[0],q[1])-.5,q[1]);d.rotation.set(0,q[2],0);d.scale.set(q[3],q[5],q[4])}),pc=[0xe8e2d6,0xd8d3cc,0xc9b79c,0xb9c2c6,0xd9c0a6,0xf0eee8].map(K);pr.forEach((q,i)=>po.setColorAt(i,pc[(hash(q[0],q[1])*6)|0]));
  LOC.altos=pr.filter(q=>q[5]>14).map(q=>[q[0],q[1],groundFor(q[0],q[1])+q[5],q[3]/2]);
  // --- luzes: postes, topos de prédios, táxis, pátio e barcos
  {const l=[],pas=leve?95:42;for(const [k,t] of [[0,2.6],[1,2.3],[2,1.9],[3,1.6]])for(const o of R[k])for(let i=0,q=0;i+3<o.length;i+=2){const x=o[i],z=o[i+1],dx=o[i+2]-x,dz=o[i+3]-z,d=Math.hypot(dx,dz);let a=hash(x,z)*pas;for(;a<d;a+=pas){const s=(q++&1)?1:-1,px=x+dx/d*a-dz/d*s*5,pz=z+dz/d*a+dx/d*s*5;l.push([px,groundFor(px,pz)+8,pz,k<2||hash(px,pz)>.55?0xffe9c8:0xffa54e,t])}}
    pr.forEach((q,i)=>{if(q[5]>45&&i%3==0)l.push([q[0],groundFor(q[0],q[1])+q[5]+3,q[1],0xff2a1a,2.6])});
    for(const p of D.taxi)for(const o of p)for(let i=0,a=0;i+3<o.length;i+=2){const dx=o[i+2]-o[i],dz=o[i+3]-o[i+1],d=Math.hypot(dx,dz);for(;a<d;a+=28)if(Math.abs(o[i]+dx*a/d)>RW/2+4)l.push([o[i]+dx*a/d,EL+.4,o[i+1]+dz*a/d,0x2a5aff,1]);a-=d}
    {const [x,a,b]=cidade.postes;for(let z=a;z<=b;z+=58)l.push([x,EL+18,z,0xfff0d8,6])}{const b=cidade.barcos;for(let i=0;i<14;i++)l.push([b[0]+hash(i,71)*b[1],3,b[2]+hash(i,72)*b[3],0xffd9a0,3])}luzes(l)}
  // estádios
  for(const [la,lo,f] of cidade.estadios){const [x,z]=geoFor(la,lo),y=groundFor(x,z),a=mesh(new T.CylinderGeometry(150*f,128*f,34*f,48,1,true),L(0xc9ced1,{side:T.DoubleSide}),x,y+17*f,z);a.scale.z=.82;const b=mesh(new T.RingGeometry(84*f,154*f,48),L(0xf2f4f5,{side:T.DoubleSide}),x,y+35*f,z);b.rotation.x=-Math.PI/2;b.scale.y=.82;const c=mesh(new T.PlaneGeometry(105,68),L(0x4f8a38),x,y+1.5,z);c.rotation.x=-Math.PI/2}
  // --- árvores: matas e mangue, quintais e coqueiros na orla
  const copa=join([trunk(.5,5),F.blob(3.7,0,7,0,1),F.blob(2.6,2,5.8,1.2,2)]);const copaL=join([trunk(.6,5),F.blob(3.8,0,7,0,1,0),F.blob(2.7,2,5.8,1.2,2,0)]),folha=[];for(let i=0;i<9;i++){const g=new T.PlaneGeometry(1,4.2,1,3),p=g.attributes.position;for(let k=0;k<p.count;k++){const v=p.getY(k)+2.1;p.setX(k,p.getX(k)*(1-v/5));p.setZ(k,-.16*v*v+.5*v)}g.rotateX(-Math.PI/2);g.rotateY(i*.7);g.translate(0,9.4,0);folha.push([g,()=>[1.1,1.15,.8]])}
  const palma=join([[(()=>{const g=new T.CylinderGeometry(.16,.26,9.6,6,1,true);g.translate(0,4.8,0);return g})(),()=>[2.2,1.5,1.5]],...folha]);
  const A=[],B=[],max=leve?3600:7600;const dent=(p,x,z)=>{let k=false;for(const o of p)for(let i=0,j=o.length-2;i<o.length;j=i,i+=2)if((o[i+1]>z)!=(o[j+1]>z)&&x<(o[j]-o[i])*(z-o[i+1])/(o[j+1]-o[i+1])+o[i])k=!k;return k};
  for(let i=0;i<9000&&A.length<max*.3;i++){const x=cidade.matas[0]+hash(i,51)*cidade.matas[1],z=cidade.matas[2]-hash(i,52)*cidade.matas[3];if(Math.abs(x)>110&&D.mata.some(p=>dent(p,x,z)))A.push([x,z,.5+hash(i,53)*.5])}
  for(let i=0;i<90000&&A.length<max*.8;i++){const r=9500*Math.sqrt(hash(i,54)),t=hash(i,55)*6.283,x=Math.cos(t)*r,z=-1300+Math.sin(t)*r;if(groundFor(x,z)>1.5&&hash(i,56)<(verdeFor(x,z)-.35)*1.5&&(Math.abs(x)>420||z>300||z<-3100))A.push([x,z,.5+hash(i,57)*.6])}
  for(let i=0;i<casas.length&&A.length<max;i+=17){const q=casas[i];A.push([q[0]+Math.sin(q[2])*q[4]*.62,q[1]+Math.cos(q[2])*q[4]*.62,.38+hash(i,58)*.3])}
  for(let i=0;i<60000&&B.length<(leve?500:1100);i++){const x=cidade.orla[0]+hash(i,61)*cidade.orla[1],z=cidade.orla[2]+hash(i,62)*cidade.orla[3],y=groundFor(x,z);if(y>1.6&&y<3)B.push([x,z,.8+hash(i,63)*.5])}for(let i=0;i<casas.length&&B.length<(leve?800:1900);i+=41)B.push([casas[i][0]+9,casas[i][1]+7,.7+hash(i,64)*.4]);
  A.sort((a,b)=>hash(a[0],a[1])-hash(b[0],b[1]));const cc=new T.Color();for(const [g,l,h,s,v,o2] of [[copa,A,.27,.45,.062],[palma,B,.25,.42,.12,1]]){const tm1=new T.MeshLambertMaterial({vertexColors:true,side:o2?T.DoubleSide:T.FrontSide}),gr={};l.forEach(q=>{const k=Math.floor(q[0]/900)+','+Math.floor(q[1]/900);(gr[k]=gr[k]||[]).push(q)});for(const k in gr){const l=gr[k],o=inst(g,tm1,l,(d,q)=>{d.position.set(q[0],groundFor(q[0],q[1])-.3,q[1]);d.scale.setScalar(q[2]);d.rotation.set(0,q[2]*40,0)});l.forEach((q,i)=>{cc.setHSL(h+(hash(q[0],1)-.5)*.06,s,v+hash(q[1],1)*.05);o.setColorAt(i,cc)});[o.cx,o.cz]=k.split(',').map(q=>(+q+.5)*900);o.cy=groundFor(o.cx,o.cz);o.raio=640;if(g===copa)comLonge(o,copaL,520);M.trees.push(o);M.blocos.push(o)}}
}
