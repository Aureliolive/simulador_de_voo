'use strict';
/* ---------- Cabine do avião a hélice ----------
   Desenho próprio, no estilo dos bimotores e monomotores clássicos: painel arredondado
   com mostradores de ponteiros, ecrã central, molduras creme rebitadas e dois manches. */
// contorno do painel, em milésimos, com a origem no canto superior esquerdo da face
function contorno(c,W,H,f=0){
  const m=W/2;c.moveTo(118-f,H);c.lineTo(118-f,500);c.bezierCurveTo(70-f,430,6-f,350,20-f,236);c.bezierCurveTo(36-f,104-f,250,14-f,m,8-f);
  c.bezierCurveTo(W-250,14-f,W-36+f,104-f,W-20+f,236);c.bezierCurveTo(W-6+f,350,W-70+f,430,W-118+f,500);c.lineTo(W-118+f,H);
}
function buildCabineHelice(L,box,Sd){
  const T=THREE,G=parts.cabHel=new T.Group();cabSc.add(G);const Q=LAY.helice,X=x=>(x-Q.W/2)/1000,Y=y=>Q.top-y/1000;
  const cr=Sd(0xd9cbaa,.5,0,{envMapIntensity:.45}),cs=Sd(0xb3a688,.55,0,{envMapIntensity:.45}),br=L(0x6a4022,.8),pr=L(0x17191b,.88),pb=Sd(0x0b0c0d,.22),met=Sd(0xa9a79f,.3,.8);
  const add=(g,m,x=0,y=0,z=0,p=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
  const viga=(a,b,w,d,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=add(box(w,v.length(),d),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o};
  // pala: um aro espesso que segue o contorno do painel
  const pts=f=>{const p=new T.Path(),g={moveTo:(x,y)=>p.moveTo(X(x),Y(y)),lineTo:(x,y)=>p.lineTo(X(x),Y(y)),bezierCurveTo:(a,b,c,d,e,h)=>p.bezierCurveTo(X(a),Y(b),X(c),Y(d),X(e),Y(h))};contorno(g,Q.W,Q.H-120,f);return p.getPoints(26)};
  {const s=new T.Shape([...pts(54),...pts(17).reverse()]),g=new T.ExtrudeGeometry(s,{depth:.062,bevelEnabled:true,bevelSize:.012,bevelThickness:.014,bevelSegments:4});add(g,pr,0,0,-1.02)}
  {const s=new T.Shape(pts(30)),g=new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:false});add(g,pr,0,0,-1.125)}
  // frente: chapa creme com os vidros recortados em cantos redondos
  const arr=(p,r)=>{const h=new T.Path(),n=p.length,at=(a,b,d)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l]};p.forEach((q,i)=>{const a=at(q,p[(i+n-1)%n],r),b=at(q,p[(i+1)%n],r);i?h.lineTo(...a):h.moveTo(...a);h.quadraticCurveTo(...q,...b)});h.closePath();return h},ref=p=>p.map(([x,y])=>[-x,y]).reverse();
  const vd=[[-1.185,.915],[-.075,.875],[-.066,.20],[-.86,.085]],vl=[[-2.05,.88],[-1.45,.85],[-1.035,.105],[-1.075,-.01],[-2.05,-.20]],fr=new T.Shape([[-2.2,-1.2],[2.2,-1.2],[2.2,1.7],[-2.2,1.7]].map(q=>new T.Vector2(...q)));
  for(const [p,r] of [[vd,.10],[ref(vd),.10],[vl,.09],[ref(vl),.09]])fr.holes.push(arr(p,r));
  add(new T.ExtrudeGeometry(fr,{depth:.05,bevelEnabled:true,bevelSize:.014,bevelThickness:.016,bevelSegments:4,curveSegments:14}),cr,0,0,-1.20);
  // borracha escura à volta dos vidros e rebites
  const rb=[];for(const [p,r] of [[vd,.10],[ref(vd),.10],[vl,.09],[ref(vl),.09]]){const c=arr(p,r).getSpacedPoints(120).map(q=>new T.Vector3(q.x,q.y,0));add(new T.TubeGeometry(new T.CatmullRomCurve3(c,true),160,.0085,8,true),pr,0,0,-1.142)}
  for(const s of [-1,1]){for(let i=0;i<9;i++){const k=i/8;rb.push([s*(1.262-.30*k+.045*Math.sin(k*9)),.86-.74*k]);if(i%2)rb.push([s*(1.33-.31*k),.80-.72*k])}for(let i=0;i<8;i++)rb.push([s*(.16+i*.14),.945+i*.004]);for(let i=0;i<5;i++)rb.push([s*(1.0+i*.17),-.045-i*.032]);rb.push([s*.92,.045],[s*.965,.015])}
  {const im=new T.InstancedMesh(new T.SphereGeometry(.0085,10,8),met,rb.length),d=new T.Object3D();rb.forEach((q,i)=>{d.position.set(q[0],q[1],-1.133);d.scale.set(1,1,.45);d.updateMatrix();im.setMatrixAt(i,d.matrix)});G.add(im)}
  // montante central com a bússola
  viga([0,.10,-1.135],[0,.93,-1.115],.075,.05,cs);viga([0,.10,-1.12],[0,.93,-1.10],.034,.05,cr);{const b=add(box(.088,.10,.06),pr,0,.735,-1.07);add(box(.066,.030,.004),new T.MeshStandardMaterial({color:K(0x20282a),roughness:.2,emissive:K(0xffc890),emissiveIntensity:.10}),0,.748,-1.038);add(box(.05,.006,.006),cs,0,.712,-1.038)}
  // forro inferior castanho, paredes, teto e piso
  for(const s of [-1,1]){const p=new T.Shape([[.80,.03],[.95,.015],[2.2,-.265],[2.2,-1.2],[.80,-1.2]].map(q=>new T.Vector2(s*q[0],q[1])));add(new T.ExtrudeGeometry(p,{depth:.03,bevelEnabled:false}),br,0,0,-1.14);viga([s*.90,.022,-1.105],[s*2.2,-.27,-1.105],.022,.02,cs);
    add(box(.05,1.1,2.2),br,s*2.15,-.82,0);add(box(.06,.05,2.2),cs,s*2.15,-.26,0);viga([s*2.15,-.3,.15],[s*2.1,1.05,.15],.12,.1,cr);viga([s*2.12,1.0,-1.1],[s*2.12,1.0,1.1],.14,.12,cr)}
  add(box(4.4,.05,2.3),cr,0,1.12,0);add(box(4.4,.05,2.3),pr,0,-1.05,0);add(box(4.4,2.4,.05),cs,0,.1,1.1);
  // consola do teto, saídas de ar e microfone
  add(box(.40,.06,.10),pr,0,.985,-1.06);for(let i=0;i<9;i++)add(new T.CylinderGeometry(.006,.006,.012,10),i%4?met:L(0xb02412,.5),-.16+i*.04,.965,-1.006).rotation.x=Math.PI/2;
  for(const s of [-1,1])add(box(.15,.016,.02),pr,s*.44,.952,-1.12);viga([.445,.955,-1.09],[.455,.88,-1.06],.012,.012,pr);viga([.455,.885,-1.06],[.468,.775,-1.05],.022,.022,cs);viga([.467,.785,-1.05],[.471,.755,-1.05],.026,.026,pr);
  // poço dos pés e pedestal
  add(box(1.5,.9,.05),pr,0,-.72,-1.04);for(const e of [-1,1])add(box(.22,.75,.03),pr,e*.745,-.42,-1.075);add(box(.50,.5,.04),pr,0,-.545,-1.02);for(const s of [-1,1])for(const d of [-.09,.09])add(box(.075,.10,.02),met,s*.45+d,-.62,-.96).rotation.x=-.5;
  // manches: braços em U, punhos altos e placa central
  const manche=s=>{const g=new T.Group();g.position.set(s<0?-.364:.318,.052,-.74);G.add(g);const w=new T.Group();g.add(w);g.w=w;const m=(p)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),44,.0145,14),pb,0,0,0,w);
    for(const k of [-1,1]){m([[k*.03,-.022,0],[k*.08,-.028,.004],[k*.118,-.022,.006],[k*.130,.012,.008],[k*.127,.052,.010],[k*.117,.088,.014]]);const h=add(new T.SphereGeometry(.0245,20,16),pb,k*.114,.100,.017,w);h.scale.set(1.12,.92,1.15);add(new T.CylinderGeometry(.0055,.0055,.012,12),L(k<0?0xb02412:0x8a8f92,.5),k*.108,.121,.022,w).rotation.x=.3}
    const c=new T.Shape();c.moveTo(-.034,.028);c.quadraticCurveTo(0,.040,.034,.028);c.quadraticCurveTo(.046,-.01,.036,-.052);c.quadraticCurveTo(0,-.060,-.036,-.052);c.quadraticCurveTo(-.046,-.01,-.034,.028);const e=new T.ExtrudeGeometry(c,{depth:.026,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:3});add(e,pb,0,0,-.012,w);
    const pl=canvas(160,190,(c,W,H)=>{c.fillStyle='#8f979b';c.fillRect(0,0,W,H);txt(c,'LISTA',W/2,24,22,'#1c2326');['Flaps 10°','Potência 100%','Rodar 55 kt','Final 65 kt','Flaps 30°'].forEach((t,i)=>txt(c,t,W/2,58+i*27,19,'#1c2326','center',600))});add(new T.PlaneGeometry(.052,.062),new T.MeshStandardMaterial({map:pl,roughness:.45}),0,-.010,.0215,w);
    const t=add(new T.CylinderGeometry(.017,.017,.36,18),pb,0,-.055,-.17,g);t.rotation.x=Math.PI/2-.42;return g};
  parts.ykH=manche(-1);manche(1);
  G.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
}
/* ---------- Mostradores redondos ---------- */
function mostrador(c,x,y,R,o){ // o: {n nome, u unidade, a mínimo, b máximo, p passo, v valor, d casas, z zonas [de, até, cor], t dividir rótulo}
  const A=v=>(-135+270*clamp((v-o.a)/(o.b-o.a),0,1))*D,P=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r];c.save();c.translate(x,y);c.fillStyle='#0b0e10';c.beginPath();c.arc(0,0,R,0,7);c.fill();c.strokeStyle='#aeb6b6';c.lineWidth=2.2;c.stroke();
  for(const [f,t,co] of o.z||[]){c.strokeStyle=co;c.lineWidth=4;c.beginPath();c.arc(0,0,R-6,A(f)-Math.PI/2,A(t)-Math.PI/2);c.stroke()}
  let i=0;for(let v=o.a;v<=o.b+1e-6;v+=o.p,i++){const a=A(v),g=i%2==0;line(c,[P(a,R-4),P(a,R-(g?13:9))],'#fff',1.6);if(g&&i&&v<o.b-1e-6)txt(c,Math.round(v/(o.t||1)*10)/10,...P(a,R-23),R*.21,'#fff','center',600)}
  txt(c,o.n,0,-R*.25,R*.165,'#a9c9c3','center',600);txt(c,o.s??nf(o.v,o.d||0),0,R*.44,R*.29);if(o.u)txt(c,o.u,0,R*.74,R*.18,'#a9c9c3','center',600);
  c.rotate(A(o.v));c.fillStyle='#fff';c.beginPath();c.moveTo(-2.6,R*.14);c.lineTo(-1,-R+13);c.lineTo(1,-R+13);c.lineTo(2.6,R*.14);c.fill();c.fillStyle='#c9d2d1';c.beginPath();c.arc(0,0,R*.08,0,7);c.fill();c.restore();
}
function coordenador(c,x,y,R){ // inclinação e derrapagem
  c.save();c.translate(x,y);c.fillStyle='#0b0e10';c.beginPath();c.arc(0,0,R,0,7);c.fill();c.strokeStyle='#aeb6b6';c.lineWidth=2.2;c.stroke();for(const a of [-1,1]){line(c,[[a*(R-5),0],[a*(R-15),0]],'#fff',2.4);const s=20*D;line(c,[[a*Math.cos(s)*(R-5),Math.sin(s)*(R-5)],[a*Math.cos(s)*(R-15),Math.sin(s)*(R-15)]],'#fff',2.4)}
  txt(c,'CURVA',0,-R*.55,R*.19,'#a9c9c3','center',600);txt(c,'E',-R*.62,R*.52,R*.22);txt(c,'D',R*.62,R*.52,R*.22);
  c.fillStyle='#e9eeec';rect(c,[-R*.42,R*.42,R*.84,R*.20],R*.1);c.fill();c.fillStyle='#111';c.beginPath();c.arc(clamp(-(S.be||0)*8,-1,1)*R*.30,R*.52,R*.085,0,7);c.fill();for(const a of [-.12,.12])line(c,[[a*R,R*.42],[a*R,R*.62]],'#111',1.6);
  c.rotate(clamp(S.R*AV.vr/9.81*.9+S.ph*.25,-.8,.8));c.fillStyle='#fff';rect(c,[-R*.66,-R*.045,R*1.32,R*.08],3);c.fill();c.beginPath();c.arc(0,0,R*.12,0,7);c.fill();c.fillRect(-R*.03,-R*.30,R*.06,R*.3);c.restore();
}
/* todos os mostradores do painel, à esquerda voo, à direita motor e copiloto */
function relogios(c,L){
  if(!face)faces();panel(1);const d=GL.dpr,R=L.R,g=k=>GL.find(q=>q.k==k),copia=(k,x,y)=>{const q=g(k),r=q.r*d;c.save();c.beginPath();c.arc(x,y,R,0,7);c.clip();c.drawImage(gc,q.x*d-r,q.y*d-r,2*r,2*r,x-R,y-R,2*R,2*R);c.restore()},[e,b]=L.rel,[l1,l2]=L.lin,rp=S.rpm,seg=Math.floor(S.t);
  copia('ias',e[0],l1);copia('att',e[1],l1);copia('alt',e[2],l1);ilsDial(c,e[3],l1,R);coordenador(c,e[0],l2,R);copia('hdg',e[1],l2);copia('vsi',e[2],l2);
  mostrador(c,e[3],l2,R,{n:'TEMPO',u:'min:s',a:0,b:60,p:5,v:seg%60,s:`${seg/60|0}:${String(seg%60).padStart(2,'0')}`});
  mostrador(c,b[0],l1,R,{n:'RPM',u:'x100',a:0,b:30,p:2.5,v:7+rp*20,z:[[21,25.5,'#3fc46b'],[27,30,'#f0452a']],s:String(Math.round((700+rp*2000)/10)*10)});
  mostrador(c,b[1],l1,R,{n:'POTÊNCIA',u:'%',a:0,b:100,p:10,v:rp*100,z:[[45,75,'#3fc46b']]});copia('att',b[2],l1);copia('alt',b[3],l1);
  mostrador(c,b[0],l2,R,{n:'ÓLEO',u:'°C',a:40,b:120,p:10,v:74+rp*18,z:[[60,105,'#3fc46b'],[110,120,'#f0452a']]});
  mostrador(c,b[1],l2,R,{n:'COMBUST.',u:'litros',a:0,b:200,p:25,v:164-S.t*.011*(.3+rp),z:[[0,25,'#f0452a']]});copia('ias',b[2],l2);copia('hdg',b[3],l2);
}
