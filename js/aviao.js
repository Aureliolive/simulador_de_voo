'use strict';
/* ---------- Modelo do avião ---------- */
function buildPlane(L,mesh,box,Sd){
  const T=THREE;plane=new T.Group();plane.rotation.order='YXZ';sc.add(plane);
  // tinta com linhas de chapa, rebites e sujidade leve
  const skin=F.skin=m=>patch(m,[`#include <color_fragment>
    {float z=vWP.z*1.9,l=abs(fract(z)-.5),x=vWP.x*1.45,k=abs(fract(x+.5)-.5);float d=smoothstep(.0,.012,.5-l);if(vWP.y>.75&&abs(vWP.x)>.7)d=smoothstep(.0,.010,.5-k);
    diffuseColor.rgb*=mix(.55,1.,d);diffuseColor.rgb*=.90+.17*texture2D(NT,vWP.zy*.35+vWP.x*.2).b;if(vWP.y<-.2&&vWP.z>-2.)diffuseColor.rgb*=.80+.2*texture2D(NT,vWP.xz*vec2(1.2,.14)).b;}`],1);
  const wh=skin(Sd(0xe6e4de,.3,0,{envMapIntensity:.75})),rd=skin(Sd(0xa81a08,.3,0,{envMapIntensity:.6})),dk=Sd(0x1b1d1f,.85),gls=Sd(0x0d1f28,.04,.55),met=Sd(0xcfd3d6,.22,1);
  const loftG=F.loftG=s0=>{const n=32,v=[],ix=[],ss=[];for(let k=0;k<s0.length-1;k++){const A=s0[Math.max(0,k-1)],b=s0[k],c=s0[k+1],D3=s0[Math.min(s0.length-1,k+2)],h=c[0]-b[0];
      for(let j=0;j<6;j++){const t=j/6,t2=t*t,t3=t2*t,r=[b[0]+h*t];for(let q=1;q<4;q++){const sg=(c[q]-b[q])/h,ma=k?((b[q]-A[q])/(b[0]-A[0])):sg,mb=k<s0.length-2?((D3[q]-c[q])/(D3[0]-c[0])):sg,mm=(x,y)=>x*y<=0?0:2*x*y/(x+y),m0=k?mm(ma,sg):sg,m1=k<s0.length-2?mm(sg,mb):sg;r[q]=(2*t3-3*t2+1)*b[q]+(t3-2*t2+t)*h*m0+(-2*t3+3*t2)*c[q]+(t3-t2)*h*m1}ss.push(r)}}ss.push(s0[s0.length-1]);
    ss.forEach(([z,w,h,y])=>{for(let i=0;i<n;i++){const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a),e=.76;v.push(Math.sign(c)*Math.abs(c)**e*w,y+Math.sign(s)*Math.abs(s)**e*h,z)}});
    for(let k=0;k<ss.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
    for(const [k,f] of [[0,1],[ss.length-1,0]])for(let i=1;i<n-1;i++)f?ix.push(k*n,k*n+i+1,k*n+i):ix.push(k*n,k*n+i,k*n+i+1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g},loft=(s0,m)=>mesh(loftG(s0),m,0,0,0,plane);
  parts.body=[];const keep=o=>{parts.body.push(o);return o};
  parts.cowl=loft([[-2.45,.26,.27,0],[-2.3,.42,.38,0],[-1.3,.53,.47,.02],[-.75,.555,.5,0]],wh);parts.cowl.visible=false;
  keep(loft([[-2.45,.26,.27,0],[-2.3,.42,.38,0],[-1.3,.53,.47,.02],[-.6,.56,.52,0],[1,.55,.5,.02],[2.6,.3,.31,.16],[4.7,.07,.14,.32]],wh));
  keep(loft([[-2.29,.432,.08,-.1],[-1.3,.543,.08,-.06],[-.6,.572,.075,-.02],[1,.562,.07,0],[2.6,.312,.06,.14],[4.6,.088,.045,.3]],rd));
  parts.glass=loft([[-1.35,.42,.06,.44],[-.75,.52,.42,.52],[.5,.52,.42,.52],[1.8,.3,.12,.4]],gls);
  const foil=(ch,th)=>{const s=new T.Shape();s.moveTo(-ch*.3,0);s.bezierCurveTo(-ch*.31,th*.9,ch*.02,th*1.05,ch*.45,th*.22);s.lineTo(ch*.45,0);s.quadraticCurveTo(-ch*.2,-th*.35,-ch*.3,0);return s};
  const wing=(sp,ch,th,m,y,z)=>{const g=new T.ExtrudeGeometry(foil(ch,th),{depth:sp,bevelEnabled:false,curveSegments:18});g.translate(0,0,-sp/2);g.rotateY(-Math.PI/2);return mesh(g,m,0,y,z,plane)};
  const w0=plane.children.length;wing(10.8,1.6,.2,wh,.96,-.1);for(const s of [-1,1]){const t=wing(.9,1.62,.215,rd,.955,-.1);t.position.x=s*4.95;const c=mesh(new T.SphereGeometry(.5,14,10),rd,s*5.4,1.01,.02,plane);c.scale.set(.22,.18,1.18)}
  const hinge=(w,ch,x,y,z,m)=>{const g=box(w,.05,ch);g.translate(0,0,ch/2+.012);return mesh(g,m,x,y,z,plane)};
  parts.fl=[-1,1].map(s=>hinge(2.4,.42,s*1.8,.98,.6,wh));parts.ai=[-1,1].map(s=>hinge(2.1,.38,s*4.15,.98,.6,wh));
  parts.wing=plane.children.slice(w0);wing(3.4,.8,.09,wh,.34,4.2);parts.el=hinge(3.4,.4,0,.36,4.55,rd);
  const fs=new T.Shape();fs.moveTo(-1.5,0);fs.quadraticCurveTo(-.7,.12,-.45,.5);fs.lineTo(.1,1.4);fs.quadraticCurveTo(.16,1.47,.25,1.47);fs.lineTo(.5,1.47);fs.lineTo(.45,0);const fg=new T.ExtrudeGeometry(fs,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2});fg.translate(0,0,-.025);fg.rotateY(-Math.PI/2);mesh(fg,rd,0,.38,4.15,plane);
  const rg=box(.07,1.4,.42);rg.translate(0,.7,.21);parts.ru=mesh(rg,wh,0,.42,4.63,plane);
  const rod=(a,b,r,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=mesh(new T.CylinderGeometry(r,r,d.length(),10),m,0,0,0,plane);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
  for(const s of [-1,1]){const st=rod([s*.5,-.3,-.1],[s*2.7,.95,-.1],.045,wh);st.scale.z=2;rod([s*.4,-.35,.45],[s*1.3,-.9,.45],.05,wh);rod([s*.18,-.42,-1.9],[s*.18,-.55,-1.5],.035,dk);
    const re=mesh(new T.PlaneGeometry(1.35,.3),new T.MeshStandardMaterial({map:canvas(512,114,(c,w,h)=>{c.font='700 104px "Barlow Semi Condensed",Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#8f1f10';c.fillText('SIM-36',w/2,h/2)}),transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-4}),s*.455,.27,1.85,plane);re.rotation.y=s*(Math.PI/2)+s*-.158*-1;parts.body.push(re)}
  rod([0,-.3,-1.5],[0,-.8,-1.15],.04,met);
  for(const g of AVIOES.leve.gear){const r=.25,o=mesh(new T.CylinderGeometry(r,r,.16,22),dk,g[0],g[1]+r,-g[2],plane);o.rotation.z=Math.PI/2;const f=mesh(new T.SphereGeometry(.3,20,14),wh,g[0],g[1]+.37,-g[2]+.05,plane);f.scale.set(.48,.6,1.45);const q=mesh(new T.CylinderGeometry(.08,.08,.18,14),met,g[0],g[1]+r,-g[2],plane);q.rotation.z=Math.PI/2}
  for(const s of [-1,1]){const i=mesh(new T.SphereGeometry(.13,14,10),dk,s*.21,.02,-2.4,plane);i.scale.set(1.1,.75,.5)}
  parts.prop=new T.Group();parts.prop.position.set(0,0,-2.55);plane.add(parts.prop);for(const s of [-1,1]){const b=mesh(box(.9,.12,.03),dk,s*.48,0,0,parts.prop);b.rotation.x=s*.45;const t=mesh(box(.1,.121,.031),Sd(0xe8b21c,.5),s*.9,0,0,parts.prop);t.rotation.x=s*.45}
  const sn=mesh(new T.SphereGeometry(.2,20,14),met,0,0,.02,parts.prop);sn.scale.z=1.7;
  const dt=canvas(256,256,(c,w)=>{for(let i=0;i<360;i++){const a=i*D,k=.10+.13*Math.abs(Math.sin(a*1+.6))**3;c.strokeStyle=`rgba(20,20,22,${k})`;c.lineWidth=2.6;c.beginPath();c.moveTo(128+Math.cos(a)*22,128+Math.sin(a)*22);c.lineTo(128+Math.cos(a)*124,128+Math.sin(a)*124);c.stroke()}c.strokeStyle='rgba(235,185,40,.16)';c.lineWidth=9;c.beginPath();c.arc(128,128,121,0,7);c.stroke()});
  parts.disc=mesh(new T.CircleGeometry(.96,40),new T.MeshBasicMaterial({map:dt,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false}),0,0,-2.56,plane);
  const lite=(c,x,y,z)=>mesh(new T.SphereGeometry(.055,10,8),new T.MeshBasicMaterial({color:K(c),toneMapped:false,fog:false}),x,y,z,plane);
  lite(0xff2a1a,-5.52,1.01,-.2);lite(0x22e06a,5.52,1.01,-.2);parts.bcn=lite(0xff3a2a,0,1.9,4.5);
  buildCabin((c,r)=>patch(Sd(c,r??.75,0,{envMapIntensity:.55}),['#include <color_fragment>\n{vec3 q=abs(vWN);vec2 g=q.x>.6?vWP.zy:q.y>.6?vWP.xz:vWP.xy;diffuseColor.rgb*=.86+.28*texture2D(NT,g*2.6).a;}'],1),mesh,box,Sd);
  plane.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=o.receiveShadow=true});
  guardarAviao('leve');
}
/* Troca de aeronave: guarda e repõe as peças móveis de cada modelo */
const AVM={},PECAS=['body','cowl','glass','wing','fl','ai','el','ru','prop','disc','bcn','trem','fan'];
function guardarAviao(k){const p={};for(const n of PECAS)p[n]=parts[n];AVM[k]={g:plane,p}}
function usarAviao(k){AV=AVIOES[k];for(const n in AVM)AVM[n].g.visible=n==k;plane=AVM[k].g;Object.assign(parts,AVM[k].p);face=null;const s=AV.jato?26:11;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s});sun.shadow.camera.updateProjectionMatrix();rng=AV.jato?2:1}
/* ---------- Jato bimotor (desenho próprio, sem marca) ---------- */
function buildJato(L,mesh,box,Sd){
  const T=THREE;plane=new T.Group();plane.rotation.order='YXZ';sc.add(plane);const g0=plane,add=(g,m,x=0,y=0,z=0,p=g0)=>mesh(g,m,x,y,z,p);
  const br=Sd(0xe9e8e4,.27,0,{envMapIntensity:.75}),tq=Sd(0x0b6f6a,.27,0,{envMapIntensity:.7}),lr=Sd(0xd9541e,.3),cz=Sd(0x9aa3a8,.4,.2),dk=Sd(0x15181a,.8),met=Sd(0xcfd3d6,.2,1),vd=Sd(0x0c1a22,.06,.5);
  add(F.loftG([[-17.2,.12,.12,-.4],[-16.6,.75,.68,-.28],[-15.2,1.38,1.3,-.1],[-13,1.8,1.85,0],[-11,1.95,2,0],[8,1.95,2,0],[13,1.6,1.62,.3],[17.5,.9,.95,.8],[20.5,.2,.25,1.1]]),br);
  add(F.loftG([[-16.2,.86,.3,-.95],[-13,1.62,.75,-1.12],[-11,1.77,.85,-1.2],[8,1.77,.85,-1.2],[13,1.42,.72,-.62],[17.5,.76,.45,.3],[20.2,.2,.1,.95]].map(q=>[q[0],q[1]*1.03,q[2],q[3]])),tq);
  add(F.loftG([[-16.42,.62,.14,.27],[-15.6,1.17,.25,.6],[-14.75,1.5,.17,.86]]),vd);
  // janelas e portas
  {const w=new T.InstancedMesh(new T.BoxGeometry(.05,.36,.24),vd,66),d=new T.Object3D();for(let i=0;i<66;i++){d.position.set(i%2?1.95:-1.95,.5,-10.6+(i>>1)*.62);d.updateMatrix();w.setMatrixAt(i,d.matrix)}g0.add(w);for(const s of [-1,1])for(const z of [-12.2,10.6])add(box(.03,1.9,.05),cz,s*1.93,.1,z)}
  // asas, estabilizadores e deriva: perfis unidos por secções [envergadura, z, corda, altura, espessura]
  const PF=[[0,0],[.03,.45],[.12,.85],[.3,1],[.55,.8],[.8,.4],[1,.03],[1,-.03],[.7,-.22],[.3,-.45],[.08,-.4]],asa=(S0,m,v)=>{const P=[],I=[],n=PF.length;for(const [x,z,c,y,t] of S0)for(const [a,b] of PF)v?P.push(b*t/2,x,z+a*c):P.push(x,y+b*t/2,z+a*c);for(let k=0;k<S0.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;I.push(a,b,a+n,b,b+n,a+n)}const e=(S0.length-1)*n;for(let i=1;i<n-1;i++)I.push(e,e+i,e+i+1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const q=m.clone();q.side=T.DoubleSide;return add(g,q)};
  for(const s of [-1,1]){asa([[s*.8,-4.2,8,-1.25,.95],[s*5.6,-1.2,4.9,-.95,.6],[s*16.2,5,1.7,-.1,.2]],br);asa([[s*16.2,5,1.7,-.1,.2],[s*16.6,5.7,1.3,.7,.12],[s*16.9,6.5,.8,2,.08]],lr);asa([[s*.5,14.8,3.6,1.1,.34],[s*6.4,18.4,1.4,1.5,.12]],br)}
  asa([[1.3,11.6,7.2,0,.5],[2.6,13.6,4.9,0,.42],[7.6,17.7,2.2,0,.2]],tq,1);asa([[5.6,16.1,3.1,0,.29],[7.62,17.7,2.25,0,.22]],lr,1);
  // motores
  parts.fan=[];for(const s of [-1,1]){const p=[[.0,1.02],[.12,1.12],[.6,1.2],[1.7,1.16],[3,.92],[3.5,.8]].map(q=>new T.Vector2(q[1],q[0])),g=new T.LatheGeometry(p,30);g.rotateX(Math.PI/2);const e=add(g,tq,s*5.4,-2.05,-4.1);e.material=tq.clone();e.material.side=T.DoubleSide;const r=add(new T.TorusGeometry(1.06,.07,10,30),met,s*5.4,-2.05,-4.08);
    add(new T.CylinderGeometry(.5,.28,1.5,18),cz,s*5.4,-2.05,-.3).rotation.x=Math.PI/2;add(box(.22,.95,3.2),cz,s*5.4,-1.05,-1.9);
    const f=new T.Group();f.position.set(s*5.4,-2.05,-3.6);g0.add(f);add(new T.CircleGeometry(1.05,30),dk,0,0,0,f).rotation.y=Math.PI;for(let i=0;i<18;i++){const b=add(box(.13,.8,.03),cz,0,0,-.04,f);b.geometry.translate(0,.62,0);b.rotation.z=i/18*6.283;b.rotation.y=.4}add(new T.ConeGeometry(.24,.5,16),br,0,0,-.2,f).rotation.x=-Math.PI/2;parts.fan.push(f)}
  // superfícies móveis
  const hg=(w,c,x,y,z,ry,m)=>{const g=box(w,.09,c);g.translate(0,0,c/2);const o=add(g,m,x,y,z);o.rotation.order='YXZ';o.rotation.y=ry;return o};
  parts.fl=[-1,1].map(s=>hg(6.6,1.5,s*5.3,-1.02,3.55,s*-.05,br));parts.ai=[-1,1].map(s=>hg(4.2,.7,s*12.6,-.38,5.35,s*-.24,br));
  parts.el=hg(9.5,.8,0,1.3,18.6,0,br);{const g=box(.16,4.6,1.1);g.translate(0,2.3,.55);parts.ru=add(g,tq,0,2.4,18.4)}
  // trem de pouso
  const tr=parts.trem=new T.Group();g0.add(tr);for(const [x,z,r] of [[-3.4,.9,.56],[3.4,.9,.56],[0,-12,.36]]){add(new T.CylinderGeometry(.09,.12,2.4,10),met,x,-2.2,z,tr);for(const s of [-1,1]){const w=add(new T.CylinderGeometry(r,r,.32,24),dk,x+s*.32,-3.55+r+.18,z,tr);w.rotation.z=Math.PI/2;add(new T.CylinderGeometry(r*.45,r*.45,.34,16),met,x+s*.32,-3.55+r+.18,z,tr).rotation.z=Math.PI/2}}
  const lite=(c,x,y,z,r=.13)=>add(new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial({color:K(c),toneMapped:false,fog:false}),x,y,z);lite(0xff2a1a,-16.4,.1,5.1);lite(0x22e06a,16.4,.1,5.1);parts.bcn=lite(0xff3a2a,0,2.15,1,.16);
  g0.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  parts.body=[...g0.children].filter(o=>o!==tr&&o!==parts.bcn);parts.wing=[];const nada=()=>{const o=new T.Object3D();o.material={};return o};parts.cowl=nada();parts.glass=nada();parts.prop=nada();parts.disc=nada();
  guardarAviao('jato');delete parts.trem;delete parts.fan;
}
