'use strict';
/* ---------- Modelo do avião ---------- */
function buildPlane(L,mesh,box,Sd){
  const T=THREE;plane=new T.Group();plane.rotation.order='YXZ';sc.add(plane);
  // tinta com linhas de chapa, rebites e sujidade leve
  const skin=m=>patch(m,[`#include <color_fragment>
    {float z=vWP.z*1.9,l=abs(fract(z)-.5),x=vWP.x*1.45,k=abs(fract(x+.5)-.5);float d=smoothstep(.0,.012,.5-l);if(vWP.y>.75&&abs(vWP.x)>.7)d=smoothstep(.0,.010,.5-k);
    diffuseColor.rgb*=mix(.55,1.,d);diffuseColor.rgb*=.90+.17*texture2D(NT,vWP.zy*.35+vWP.x*.2).b;if(vWP.y<-.2&&vWP.z>-2.)diffuseColor.rgb*=.80+.2*texture2D(NT,vWP.xz*vec2(1.2,.14)).b;}`],1);
  const wh=skin(Sd(0xe6e4de,.3,0,{envMapIntensity:.75})),rd=skin(Sd(0xa81a08,.3,0,{envMapIntensity:.6})),dk=Sd(0x1b1d1f,.85),gls=Sd(0x0d1f28,.04,.55),met=Sd(0xcfd3d6,.22,1);
  const loft=(s0,m)=>{const n=32,v=[],ix=[],ss=[];for(let k=0;k<s0.length-1;k++){const A=s0[Math.max(0,k-1)],b=s0[k],c=s0[k+1],D3=s0[Math.min(s0.length-1,k+2)],h=c[0]-b[0];
      for(let j=0;j<6;j++){const t=j/6,t2=t*t,t3=t2*t,r=[b[0]+h*t];for(let q=1;q<4;q++){const sg=(c[q]-b[q])/h,ma=k?((b[q]-A[q])/(b[0]-A[0])):sg,mb=k<s0.length-2?((D3[q]-c[q])/(D3[0]-c[0])):sg,mm=(x,y)=>x*y<=0?0:2*x*y/(x+y),m0=k?mm(ma,sg):sg,m1=k<s0.length-2?mm(sg,mb):sg;r[q]=(2*t3-3*t2+1)*b[q]+(t3-2*t2+t)*h*m0+(-2*t3+3*t2)*c[q]+(t3-t2)*h*m1}ss.push(r)}}ss.push(s0[s0.length-1]);
    ss.forEach(([z,w,h,y])=>{for(let i=0;i<n;i++){const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a),e=.76;v.push(Math.sign(c)*Math.abs(c)**e*w,y+Math.sign(s)*Math.abs(s)**e*h,z)}});
    for(let k=0;k<ss.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
    for(const [k,f] of [[0,1],[ss.length-1,0]])for(let i=1;i<n-1;i++)f?ix.push(k*n,k*n+i+1,k*n+i):ix.push(k*n,k*n+i,k*n+i+1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m,0,0,0,plane)};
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
  for(const g of GEAR){const r=.25,o=mesh(new T.CylinderGeometry(r,r,.16,22),dk,g[0],g[1]+r,-g[2],plane);o.rotation.z=Math.PI/2;const f=mesh(new T.SphereGeometry(.3,20,14),wh,g[0],g[1]+.37,-g[2]+.05,plane);f.scale.set(.48,.6,1.45);const q=mesh(new T.CylinderGeometry(.08,.08,.18,14),met,g[0],g[1]+r,-g[2],plane);q.rotation.z=Math.PI/2}
  for(const s of [-1,1]){const i=mesh(new T.SphereGeometry(.13,14,10),dk,s*.21,.02,-2.4,plane);i.scale.set(1.1,.75,.5)}
  parts.prop=new T.Group();parts.prop.position.set(0,0,-2.55);plane.add(parts.prop);for(const s of [-1,1]){const b=mesh(box(.9,.12,.03),dk,s*.48,0,0,parts.prop);b.rotation.x=s*.45;const t=mesh(box(.1,.121,.031),Sd(0xe8b21c,.5),s*.9,0,0,parts.prop);t.rotation.x=s*.45}
  const sn=mesh(new T.SphereGeometry(.2,20,14),met,0,0,.02,parts.prop);sn.scale.z=1.7;
  const dt=canvas(256,256,(c,w)=>{for(let i=0;i<360;i++){const a=i*D,k=.10+.13*Math.abs(Math.sin(a*1+.6))**3;c.strokeStyle=`rgba(20,20,22,${k})`;c.lineWidth=2.6;c.beginPath();c.moveTo(128+Math.cos(a)*22,128+Math.sin(a)*22);c.lineTo(128+Math.cos(a)*124,128+Math.sin(a)*124);c.stroke()}c.strokeStyle='rgba(235,185,40,.16)';c.lineWidth=9;c.beginPath();c.arc(128,128,121,0,7);c.stroke()});
  parts.disc=mesh(new T.CircleGeometry(.96,40),new T.MeshBasicMaterial({map:dt,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false}),0,0,-2.56,plane);
  const lite=(c,x,y,z)=>mesh(new T.SphereGeometry(.055,10,8),new T.MeshBasicMaterial({color:K(c),toneMapped:false,fog:false}),x,y,z,plane);
  lite(0xff2a1a,-5.52,1.01,-.2);lite(0x22e06a,5.52,1.01,-.2);parts.bcn=lite(0xff3a2a,0,1.9,4.5);
  buildCabin((c,r)=>patch(Sd(c,r??.75,0,{envMapIntensity:.55}),['#include <color_fragment>\n{vec3 q=abs(vWN);vec2 g=q.x>.6?vWP.zy:q.y>.6?vWP.xz:vWP.xy;diffuseColor.rgb*=.86+.28*texture2D(NT,g*2.6).a;}'],1),mesh,box,Sd);
  plane.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=o.receiveShadow=true});
}
