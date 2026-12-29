'use strict';
/* ---------- Interior da cabine ---------- */
function buildCabin(L,mesh,box,Sd){
  const T=THREE;cabSc=new T.Scene();cabCm=new T.PerspectiveCamera(60,1,.03,20);
  cabL_=new T.HemisphereLight(K(0xcfe4fa),K(0x7a6d58),.8);cabSc.add(cabL_);cabSun=new T.DirectionalLight(K(0xfff0d4),2.3);cabSun.castShadow=true;cabSun.shadow.mapSize.set(1024,1024);Object.assign(cabSun.shadow.camera,{left:-1.7,right:1.7,top:1.7,bottom:-1.7,near:.5,far:8});cabSun.shadow.bias=-.002;cabSun.shadow.normalBias=.012;cabSun.shadow.radius=2.5;cabSc.add(cabSun,cabSun.target);cabSun.target.position.set(0,.3,.2);
  const tq=L(0x3b4446,.7),dk=L(0x15191a,.9),cr=L(0xb9b5aa,.85),tan=L(0x7a4425,.6),met=Sd(0x8d9294,.5,.6);
  const add=(g,m,x,y,z,p=cabSc)=>mesh(g,m,x,y,z,p);
  const rod=(a,b,w,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=add(new T.CylinderGeometry(w,w,d.length(),10),m,0,0,0);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
  // painel de instrumentos com mostradores vivos
  dashC=document.createElement('canvas');dashC.width=1620;dashC.height=660;dashT=new T.CanvasTexture(dashC);dashT.encoding=T.sRGBEncoding;dashT.anisotropy=4;
  add(box(1.12,1.3,.1),tq,0,-.23,-.66);parts.dash=add(new T.PlaneGeometry(1.08,.44),new T.MeshStandardMaterial({map:dashT,alphaTest:.5,roughness:.6,emissive:0xffffff,emissiveMap:dashT,color:0x222222,emissiveIntensity:.95,envMap:parts.env,envMapIntensity:.3}),0,.195,-.605);
  add(box(1.12,.028,.2),dk,0,.452,-.64);const lip=add(new T.CylinderGeometry(.018,.018,1.12,10),dk,0,.449,-.54);lip.rotation.z=Math.PI/2;
  const so=parts.cabL=[],lv=o=>{so.push(o);return o};
  // portas, piso, teto, montantes
  for(const s of [-1,1]){
    add(box(.04,1.4,1.9),cr,s*.57,-.31,.22);add(box(.05,.05,1.9),tq,s*.565,.4,.22);lv(add(box(.05,.05,.5),tan,s*.53,.22,.15));
    lv(rod([s*.545,.4,-.72],[s*.5,.95,-.42],.022,cr));lv(rod([s*.55,.4,.62],[s*.51,.95,.6],.026,cr));rod([s*.5,.93,-.44],[s*.5,.93,1.15],.024,cr);
    (parts.cush=parts.cush||[]).push(add(box(.42,.1,.46),tan,s*.26,-.12,.38));
  }
  parts.floor=add(box(1.16,.04,1.9),dk,0,-.38,.22);(parts.roof=[]).push(add(box(1.1,.03,1.35),cr,0,.965,.46));add(box(1.16,1.35,.04),cr,0,.3,1.17);parts.roof.push(rod([-.5,.945,-.42],[.5,.945,-.42],.022,cr));
  // manche do piloto
  {const g=parts.yk=new T.Group();cabSc.add(g);const sh=rod([0,-.01,0],[0,-.24,-.3],.013,met);g.add(sh);const w=new T.Group();g.add(w);g.w=w;
    const pt=[[-.098,.115],[-.112,.06],[-.108,.015],[-.07,-.012],[0,-.014],[.07,-.012],[.108,.015],[.112,.06],[.098,.115]].map(p=>new T.Vector3(p[0],p[1],0));
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pt),48,.0135,12),dk,0,0,0,w);for(const s of [-1,1]){add(new T.SphereGeometry(.0165,12,10),dk,s*.098,.117,0,w);add(new T.CylinderGeometry(.005,.005,.012,10),L(0xa81a08,.5),s*.1,.13,.006,w)}
    add(box(.078,.044,.034),dk,0,-.012,0,w);add(new T.CylinderGeometry(.015,.015,.006,18),met,0,-.012,.019,w).rotation.x=Math.PI/2}
  parts.low=[];const lo=o=>{parts.low.push(o);return o};
  // forro, bancos, palas e parafusos
  for(const x of [-.26,.26]){const b=lo(add(box(.4,.62,.12),tan,x,.16,.72));b.rotation.x=.14;lo(add(box(.2,.13,.07),tan,x,.56,.79));const v=add(box(.36,.13,.012),dk,x,.932,-.33);v.rotation.x=1.5;parts.roof.push(v);for(let i=-1;i<2;i++)lo(add(box(.012,.016,.44),dk,x+i*.12,-.066,.38))}
  for(const s of [-1,1]){add(box(.012,.03,.2),met,s*.545,.3,.02);add(box(.012,.16,.42),dk,s*.545,-.02,-.1)}
  // portas forradas, costuras, pega, bússola, comandos do pedestal
  for(const s of [-1,1]){lv(add(box(.016,.27,1.05),tan,s*.547,.17,.12));for(const y of [.05,.29])add(box(.018,.004,1.03),cr,s*.5465,y,.12);const h=add(new T.CylinderGeometry(.009,.009,.16,10),met,s*.525,.33,.02);h.rotation.x=Math.PI/2}
  {const b=add(new T.SphereGeometry(.03,18,14),dk,.3,.485,-.62);b.scale.set(.8,.65,.7);add(box(.032,.01,.004),cr,.3,.487,-.599);add(new T.CylinderGeometry(.015,.02,.014,16),dk,.3,.468,-.62)}
  const seam=add(new T.CylinderGeometry(.0025,.0025,1.1,6),tan,0,.4615,-.548);seam.rotation.z=Math.PI/2;
  parts.low.push(...parts.cush);
  // punho da potência, desliza na ranhura do painel
  parts.lev=new T.Group();cabSc.add(parts.lev);const a=add(new T.CylinderGeometry(.006,.006,.03,10),met,0,0,.012,parts.lev);a.rotation.x=Math.PI/2;const kn=add(new T.CylinderGeometry(.021,.021,.056,18),L(0xc92f16,.35),0,0,.034,parts.lev);kn.rotation.z=Math.PI/2;
  // cabine do jato: versão compacta para telemóvel (a completa está em cabine-jato.js)
  const J=parts.cabJ=[],jt=o=>{J.push(o);return o},cj=L(0x59656b,.8),ck=L(0x2a3236,.8);
  for(const s of [-1,1]){jt(add(box(.03,1.3,1.86),cj,s*.55,-.28,.22));jt(rod([s*.5,.44,-.7],[s*.36,1.63,-.14],.03,ck));jt(rod([s*.56,.4,.1],[s*.52,.95,.0],.04,ck));jt(add(box(.05,.03,.9),ck,s*.53,.385,-.1))}
  parts.topJ=[jt(rod([-.56,.945,-.45],[.56,.945,-.45],.05,ck)),jt(add(box(.62,.05,.62),ck,0,.935,-.08))];
  const ov=canvas(256,256,(c,w,h)=>{c.fillStyle='#1d2427';c.fillRect(0,0,w,h);for(let j=0;j<7;j++)for(let i=0;i<8;i++){c.fillStyle='#0c1011';c.fillRect(10+i*30,10+j*34,22,24);c.fillStyle=['#5be08a','#d8dedc','#d8dedc','#ffb347'][(i*3+j*5)%4];c.fillRect(14+i*30,(i+j)%2?14+j*34:22+j*34,14,8)}}),op=jt(add(new T.PlaneGeometry(.58,.58),new T.MeshStandardMaterial({map:ov,roughness:.7,emissive:0xffffff,emissiveMap:ov,emissiveIntensity:.25}),0,.908,-.08));op.rotation.x=Math.PI/2;parts.topJ.push(op);
  cabSc.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  // a cabine pequena vira um grupo; o painel com mostradores é partilhado com a do jato
  const P=parts.cabPeq=new T.Group(),fora=[parts.dash,parts.lev,cabL_,cabSun,cabSun.target];for(const o of [...cabSc.children])if(!fora.includes(o))P.add(o);cabSc.add(P);
  parts.levP=parts.lev;parts.ykP=parts.yk;buildCabineJato(L,box,Sd);buildCabineHelice(L,box,Sd);buildCabineDigital(L,box,Sd);parts.cabDig.visible=false;parts.cabHel.visible=false;parts.levJ.visible=parts.cabGrande.visible=false;
}
