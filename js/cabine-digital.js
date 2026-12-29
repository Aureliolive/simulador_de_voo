'use strict';
/* ---------- Cabine do monomotor digital ----------
   Desenho próprio, sem marcas: duas telas grandes, quatro mostradores de reserva,
   para-brisas inteiriço, pala preta e portas bege. */
function contornoD(c,W,H,f=0){
  const m=W/2;c.moveTo(74-f,H);c.lineTo(66-f,250);c.bezierCurveTo(64-f,120-f,120-f,40-f,260,22-f);c.bezierCurveTo(430,8-f,600,4-f,m,4-f);
  c.bezierCurveTo(W-600,4-f,W-430,8-f,W-260,22-f);c.bezierCurveTo(W-120+f,40-f,W-64+f,120-f,W-66+f,250);c.lineTo(W-74+f,H);
}
function buildCabineDigital(L,box,Sd){
  const T=THREE,G=parts.cabDig=new T.Group();cabSc.add(G);const Q=LAY.digital,X=x=>(x-Q.W/2)/1000,Y=y=>Q.top-y/1000;
  const cl=Sd(0xc9c7c0,.6,0,{envMapIntensity:.4}),be=L(0xc3a47a,.85),bs=L(0x96794f,.8),pr=L(0x1f2123,.9),pb=Sd(0x0d0e10,.42),met=Sd(0xa9a9a4,.3,.8),cz=L(0x3a3d3e,.85);
  const add=(g,m,x=0,y=0,z=0,p=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
  const viga=(a,b,w,d,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=add(box(w,v.length(),d),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o};
  // pala acolchoada à volta do painel
  const pts=f=>{const p=new T.Path(),g={moveTo:(x,y)=>p.moveTo(X(x),Y(y)),lineTo:(x,y)=>p.lineTo(X(x),Y(y)),bezierCurveTo:(a,b,c,d,e,h)=>p.bezierCurveTo(X(a),Y(b),X(c),Y(d),X(e),Y(h))};contornoD(g,Q.W,Q.H-250,f);return p.getPoints(26)};
  add(new T.ExtrudeGeometry(new T.Shape([...pts(62),...pts(6).reverse()]),{depth:.11,bevelEnabled:true,bevelSize:.016,bevelThickness:.018,bevelSegments:6}),pr,0,0,-1.03);
  add(new T.ExtrudeGeometry(new T.Shape(pts(34)),{depth:.10,bevelEnabled:false}),pr,0,0,-1.125);
  // frente: um só para-brisas largo e duas janelas laterais
  const arr=(p,r)=>{const h=new T.Path(),n=p.length,at=(a,b,d)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l]};p.forEach((q,i)=>{const a=at(q,p[(i+n-1)%n],r),b=at(q,p[(i+1)%n],r);i?h.lineTo(...a):h.moveTo(...a);h.quadraticCurveTo(...q,...b)});h.closePath();return h},ref=p=>p.map(([x,y])=>[-x,y]).reverse();
  const pv=[[-1.13,.965],[1.13,.965],[.97,.02],[-.97,.02]],vl=[[-2.05,.93],[-1.30,.93],[-1.12,.10],[-2.05,.02]],ab=[[pv,.13],[vl,.08],[ref(vl),.08]],fr=new T.Shape([[-2.2,-1.2],[2.2,-1.2],[2.2,1.7],[-2.2,1.7]].map(q=>new T.Vector2(...q)));
  for(const [p,r] of ab)fr.holes.push(arr(p,r));add(new T.ExtrudeGeometry(fr,{depth:.05,bevelEnabled:true,bevelSize:.014,bevelThickness:.016,bevelSegments:4,curveSegments:14}),cl,0,0,-1.20);
  for(const [p,r] of ab){const c=arr(p,r).getSpacedPoints(150).map(q=>new T.Vector3(q.x,q.y,0));add(new T.TubeGeometry(new T.CatmullRomCurve3(c,true),180,.009,8,true),pr,0,0,-1.134)}
  // portas forradas, com bolsa e descanso de braço
  for(const s of [-1,1]){const p=new T.Shape([[.70,.02],[2.2,-.05],[2.2,-1.2],[.70,-1.2]].map(q=>new T.Vector2(s*q[0],q[1])));add(new T.ExtrudeGeometry(p,{depth:.04,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:4}),be,0,0,-1.15);
    const c=new T.CatmullRomCurve3([[.86,-.13],[1.05,-.21],[1.35,-.24],[2.1,-.27]].map(q=>new T.Vector3(s*q[0],q[1],-1.08)));add(new T.TubeGeometry(c,40,.045,14),be);add(new T.TubeGeometry(new T.CatmullRomCurve3([[.84,-.36],[1.05,-.47],[1.4,-.50],[2.1,-.52]].map(q=>new T.Vector3(s*q[0],q[1],-1.075))),40,.012,10),bs);
    viga([s*.72,.012,-1.10],[s*2.2,-.06,-1.10],.02,.02,bs);add(box(.05,1.2,2.2),be,s*2.15,-.62,0);viga([s*2.15,-.05,.15],[s*2.1,1.05,.15],.10,.1,cl);viga([s*2.12,1.02,-1.1],[s*2.12,1.02,1.1],.12,.10,cl)}
  add(box(4.4,.05,2.3),cl,0,1.12,0);add(box(4.4,.05,2.3),pr,0,-1.05,0);add(box(4.4,2.4,.05),bs,0,.1,1.1);
  // bússola sobre a pala
  {const b=add(new T.SphereGeometry(.036,20,14),pr,0,Y(4)+.108,-1.02);b.scale.set(1.15,.8,.9);add(box(.046,.018,.004),new T.MeshStandardMaterial({color:K(0x20282a),roughness:.2,emissive:K(0xffc890),emissiveIntensity:.10}),0,Y(4)+.110,-.988);add(box(.05,.03,.05),pr,0,Y(4)+.076,-1.02)}
  // poço dos pés, pedestal com seletor e pedais
  add(box(1.9,.9,.05),pr,0,-.81,-1.06);add(box(.26,.6,.06),cz,0,-.70,-1.03);{const k=add(new T.CylinderGeometry(.03,.034,.02,20),met,0,-.47,-.99);k.rotation.x=Math.PI/2}for(const s of [-1,1])for(const d of [-.09,.09])add(box(.075,.10,.02),met,s*.45+d,-.62,-.96).rotation.x=-.5;
  // manches em U, com braços abertos e cubo oval
  const cubo=canvas(128,64,(c,W,H)=>{c.fillStyle='#0f1113';c.fillRect(0,0,W,H);c.strokeStyle='#aab2b4';c.lineWidth=3;c.beginPath();c.ellipse(W/2,H/2,W*.45,H*.40,0,0,7);c.stroke();txt(c,'PISTA 36',W/2,H/2+1,24,'#dfe5e5')});
  const manche=s=>{const g=new T.Group();g.position.set(s*.53,-.02,-.80);G.add(g);const w=new T.Group();g.add(w);g.w=w;
    for(const k of [-1,1]){add(new T.TubeGeometry(new T.CatmullRomCurve3([[k*.02,-.012,0],[k*.07,-.018,.004],[k*.112,-.004,.007],[k*.124,.036,.010],[k*.108,.080,.014],[k*.090,.112,.018]].map(q=>new T.Vector3(...q))),44,.0135,14),pb,0,0,0,w);
      const h=add(new T.CylinderGeometry(.0155,.0165,.040,16),pb,k*.086,.118,.019,w);h.rotation.z=k*.42;add(new T.CylinderGeometry(.005,.005,.010,12),L(k<0?0xb02412:0x8a8f92,.5),k*.077,.139,.024,w).rotation.z=k*.42}
    const c=new T.Shape();c.absellipse(0,-.008,.050,.036,0,7);add(new T.ExtrudeGeometry(c,{depth:.024,bevelEnabled:true,bevelSize:.007,bevelThickness:.007,bevelSegments:4,curveSegments:24}),pb,0,0,-.012,w);add(new T.PlaneGeometry(.062,.031),new T.MeshStandardMaterial({map:cubo,roughness:.5}),0,-.008,.0205,w);
    const t=add(new T.CylinderGeometry(.015,.015,.26,18),pb,0,-.075,-.115,g);t.rotation.x=Math.PI/2-.62;return g};
  parts.ykD=manche(-1);manche(1);G.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
}
/* chapa do painel: molduras das telas com teclas, interruptores e disjuntores */
function chapaDigital(c,L){
  const W=L.W,furo=(x,y,r,a='#0a0c0d',b='#5a6164')=>{c.fillStyle=a;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle=b;c.beginPath();c.arc(x,y,r*.62,0,7);c.fill()};
  for(const [x,y,w,h] of L.telas){c.fillStyle='#0007';rect(c,[x-40,y-20,w+80,h+52],12);c.fill();c.fillStyle='#17191b';rect(c,[x-40,y-24,w+80,h+52],12);c.fill();c.strokeStyle='#4a5053';c.lineWidth=1.5;c.stroke();
    for(let i=0;i<10;i++){c.fillStyle='#2c3134';rect(c,[x+10+i*(w-20)/10+4,y+h+8,(w-20)/10-8,13],3);c.fill()}for(const q of [x-20,x+w+20]){furo(q,y+24,12);furo(q,y+88,9);furo(q,y+h-88,9);furo(q,y+h-26,13);for(let i=0;i<4;i++){c.fillStyle='#34393c';rect(c,[q-8,y+122+i*30,16,18],3);c.fill()}}}
  c.save();c.translate(0,36);
  // coluna central de rádio, entre as telas
  {const x=W/2-28;c.fillStyle='#17191b';rect(c,[x,48,56,352],8);c.fill();c.strokeStyle='#4a5053';c.stroke();for(let i=0;i<9;i++)for(const k of [0,1]){c.fillStyle=i%4==1&&k?'#3d7a55':'#31373a';rect(c,[x+7+k*23,60+i*30,19,20],3);c.fill()}furo(x+28,352,16,'#0a0c0d','#8d2a1c')}
  // interruptores à esquerda e disjuntores à direita, por trás dos manches
  c.fillStyle='#141618';rect(c,[100,452,330,206],10);c.fill();rect(c,[W-430,452,330,206],10);c.fill();
  for(let i=0;i<7;i++){c.fillStyle=i<2?'#b3261a':'#d5d8d5';rect(c,[122+i*42,472,26,40],4);c.fill();c.fillStyle='#0003';c.fillRect(122+i*42,492,26,20)}txt(c,'BATERIA  BOMBA  FAROL  LUZES  PITOT',265,530,14,'#a7b0b0','center',600);
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)furo(W-412+i*37,478+j*38,10,'#050607','#454b4e');for(let j=0;j<2;j++)for(let i=0;i<8;i++)furo(130+i*38,566+j*40,11,'#050607','#454b4e');txt(c,'DISJUNTORES',W-265,590,14,'#a7b0b0','center',600);
  c.fillStyle='#0c0e0f';rect(c,[L.res[0][0]-66,438,L.res[3][0]-L.res[0][0]+132,126],10);c.fill();
  c.fillStyle='#7d8486';for(const [x,y] of [[96,250],[96,420],[W-96,250],[W-96,420],[190,60],[W-190,60],[440,660],[W-440,660]]){c.beginPath();c.arc(x,y,4,0,7);c.fill()}c.restore();
}
/* mostradores de reserva: velocidade, horizonte, altitude e ILS */
function reservas(c,L){
  if(!face)faces();panel(1);const d=GL.dpr,R=L.R;L.res.forEach(([x,y],i)=>{if(i==3)return ilsDial(c,x,y,R);const q=GL.find(g=>g.k==['ias','att','alt'][i]),r=q.r*d;c.save();c.beginPath();c.arc(x,y,R,0,7);c.clip();c.drawImage(gc,q.x*d-r,q.y*d-r,2*r,2*r,x-R,y-R,2*R,2*R);c.restore()});
}
/* faixa do motor, à esquerda da tela de navegação */
function motorTira(c,w,h){
  const rp=S.rpm,n=700+rp*2000,fs=clamp(w*.17,9,18),gs=164-S.t*.011*(.3+rp);c.fillStyle='#0a0f12';c.fillRect(0,0,w,h);line(c,[[w-1,0],[w-1,h]],'#5a686c',2);
  const R=w*.36,x=w/2,y=R+fs*1.5,A=v=>(-210+240*clamp((v-500)/2300,0,1))*D;txt(c,'RPM',x,fs*.7,fs*.85,'#a9c9c3','center',600);
  for(const [a,b,co] of [[500,2100,'#8b979a'],[2100,2700,'#3fc46b'],[2700,2800,'#f0452a']]){c.strokeStyle=co;c.lineWidth=w*.05;c.beginPath();c.arc(x,y,R,A(a),A(b));c.stroke()}line(c,[[x,y],[x+Math.cos(A(n))*R*.9,y+Math.sin(A(n))*R*.9]],'#fff',2.4);txt(c,Math.round(n/10)*10,x,y+R*.62,fs*1.35);
  let k=y+R+fs*1.1;const p=(h-k-4)/5;for(const [t,v,a,b,l,m,ps] of [['COMB. L/h',6+rp*34,0,45,0,45,nf(6+rp*34)],['ÓLEO °C',74+rp*18,40,130,60,115,nf(74+rp*18)],['ÓLEO psi',emer.motor?38:52+rp*22,0,115,50,95,nf(emer.motor?38:52+rp*22)],['EGT °C',480+rp*230,300,800,400,760,nf(480+rp*230)],['TANQUE L',gs,0,212,30,212,nf(gs)]]){
    txt(c,t,5,k+p*.24,fs*.78,'#a9c9c3','left',600);txt(c,ps,w-6,k+p*.24,fs*.95,'#fff','right');const q=u=>6+(w-12)*clamp((u-a)/(b-a),0,1),Y_=k+p*.62;line(c,[[6,Y_],[w-6,Y_]],'#59666a',3);line(c,[[q(l),Y_],[q(m),Y_]],'#3fc46b',3.5);const g=q(v),e=p*.17;c.fillStyle=v<l||v>m?'#f0452a':'#fff';c.beginPath();c.moveTo(g,Y_);c.lineTo(g-e*.8,Y_+e*1.4);c.lineTo(g+e*.8,Y_+e*1.4);c.fill();k+=p}
}
