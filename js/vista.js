'use strict';
/* ---------- Portas, câmaras e desenho de cada quadro ---------- */
function buildGates(){
  gates.forEach(g=>sc.remove(g));const G=GATES[mis];
  gates=G.map((q,i)=>{const last=mis=='dec'||(mis=='cir'&&i<7)||(mis=='via'&&!VIA.f),r=(last?48:26)*AV.gr,o=new THREE.Mesh(new THREE.TorusGeometry(r,(last?1.5:.8)*AV.gr,6,4),new THREE.MeshBasicMaterial({transparent:true,fog:false,depthWrite:false,toneMapped:false}));o.geometry.rotateZ(Math.PI/4);o.position.set(...q);const n=G[i+1]||[0,q[1],q[2]-100],b=G[i-1]||q;o.lookAt(q[0]+n[0]-b[0],q[1],q[2]+n[2]-b[2]);sc.add(o);return o});paintGates();
}
function paintGates(){gates.forEach((o,i)=>{o.visible=i>=gi&&i<gi+3;o.material.color.copy(K(i==gi?0xff4a2a:0xffffff));o.material.opacity=i==gi?.95:.4})}

function draw(dt){
  const v=$('view'),w=v.clientWidth,h=v.clientHeight;if(draw.w!=w||draw.h!=h){draw.w=w;draw.h=h;R3.setSize(w,h,false);cm.aspect=w/h;cm.updateProjectionMatrix()}
  const {f,u}=axes(),p=S.p;
  plane.position.set(...p);plane.rotation.set(S.th,-S.ps,-S.ph);
  const spin=S.rpm*.8+.25;parts.prop.rotation.z-=spin*dt*55;parts.prop.visible=spin<.5;parts.disc.visible=spin>=.4||mode!='menu';
  if(parts.trem){parts.trem.visible=S.trx>.04;parts.trem.position.y=(1-(S.trx??1))*1.7}if(parts.fan)parts.fan.forEach(o=>o.rotation.z-=(.15+S.rpm)*dt*40);
  parts.fl.forEach(o=>o.rotation.x=S.fl*32*D);parts.ai.forEach((o,i)=>o.rotation.x=(i?-1:1)*(S.a||0)*18*D);parts.el.forEach(o=>o.rotation.x=-(S.e||0)*20*D);parts.ru.rotation.y=(S.rd||0)*22*D;
  let fov=w<h?68:58,cp,lk,desvio=0; // desvio: o olho sai do centro sem mudar o enquadramento

  if(mode=='menu'){const a=calm?.7:.7+performance.now()/22000;cp=[p[0]+Math.sin(a)*AV.menu[0],p[1]+AV.menu[1],p[2]+Math.cos(a)*AV.menu[0]];lk=[p[0],p[1]+(w<700?0:.6),p[2]]}
  else if(cam==1){
    const as=w/h,k=as<.62?'tall':h<480&&as>1.3?'low':AV.jato?'jato':AV.vidro?'digital':'helice',ds=(m,f)=>m/(2*Math.tan(f/2*D)*as);fov=k=='tall'?72:62;EYE[1]=k=='low'?.57:.63;EYE[0]=k=='wide'&&as>=1.5?-.2:0;
    let di,yb,pt;
    if(LAY[k].g){const Q=LAY[k]; // panorâmica ao centro; em janelas estreitas ou em "Perto", lugar do comandante
      const lado=perto||as<1.45;fov=lado?66:2*Math.atan(Q.olho.larg/2/Math.max(as,1.6))/D;const t=2*Math.tan(fov/2*D);di=lado?Math.max(.74,1.17/(t*as)):Math.max(1,Q.olho.larg/(t*as));{const x=Q.olho.dx??.115;EYE[0]=lado?-.41:-x;desvio=lado?0:x/di}EYE[1]=Q.olho.y;EYE[2]=Q.z+di;yb=Q.top-Q.H/1000;pt=fov/2-.3-Math.atan((EYE[1]-yb)/di)/D;dashFit(k,h/t/di*.001);openTop=false;parts.tetoJ.position.y=lado?.03:-.088;
    }else{
    di=Math.min(1.5,k=='tall'?ds(1.1,fov):k=='low'?ds(1.24,fov):Math.max(.845,ds(1.12,fov)));EYE[2]=di-.605;
    yb=.415-LAY[k].H/1000;pt=fov/2-.4-Math.atan((EYE[1]-yb)/di)/D;dashFit(k,h/(2*Math.tan(fov/2*D))/di*.001);openTop=di>.92&&Math.abs(look.x)<.35}
    const r=axes().r,P=look.y+pt*D,Y=look.x,q=[Math.sin(Y)*Math.cos(P),Math.sin(P),Math.cos(Y)*Math.cos(P)];look.q=q;cp=[0,1,2].map(i=>p[i]+r[i]*(EYE[0]+AV.olho[0])+u[i]*(EYE[1]+AV.olho[1])-f[i]*(EYE[2]-AV.olho[2]));if(!calm&&dt){const k=(S.gnd?clamp(S.ias/25,0,1)*.006:.0012*windK)+S.rpm*.0007;cp[1]+=Math.sin(S.t*61)*k*.6+Math.sin(S.t*23+1)*k}lk=[0,1,2].map(i=>cp[i]+(r[i]*q[0]+u[i]*q[1]+f[i]*q[2])*50);cm.up.set(...u)}
  else if(cam==2){const T=LOC.torre,d=Math.hypot(p[0]-T[0],p[2]-T[2]);cp=T;lk=p;fov=clamp(2*Math.atan(AV.torre/d)/D,2.2,50)}
  else{
    const hd=S.ps+S.be*.6,dir=[Math.sin(hd),0,-Math.cos(hd)],Q=AV.cam,want=[p[0]-dir[0]*Q[0],p[1]+Q[1]-f[1]*Q[2],p[2]-dir[2]*Q[0]],k=camInit?1:1-Math.exp(-dt*5);
    for(let i=0;i<3;i++)camP[i]=(camInit?want[i]:camP[i]+S.v[i]*dt+(want[i]-camP[i]-S.v[i]*dt)*k);
    camP[1]=Math.max(camP[1],surf(camP[0],camP[2])+1);camInit=false;cp=camP;lk=[p[0]+dir[0]*Q[3],p[1]+f[1]*Q[3]*.8+.6,p[2]+dir[2]*Q[3]];
  }
  if(cam!=1||mode=='menu')cm.up.set(0,1,0);
  const inn=cam==1&&mode!='menu';parts.glass.visible=!inn;parts.body.forEach(o=>o.visible=!inn);parts.cowl.visible=inn;{const o=inn&&openTop;const j=!!AV.jato;parts.cabL.forEach(m=>m.visible=!j);parts.cabJ.forEach(m=>m.visible=j);parts.topJ.forEach(m=>m.visible=j&&!o);parts.roof.forEach(m=>m.visible=!o);parts.wing.forEach(m=>m.visible=!o)}parts.disc.material.opacity=inn?.22:.55;
  const descentra=c=>{const m=c.projectionMatrix.elements;m[8]=m[0]*desvio;c.projectionMatrixInverse.copy(c.projectionMatrix).invert()};
  if(mode=='replay'&&RP&&RP.q){[cp,lk,fov]=RP.q;desvio=0;cm.up.set(0,1,0)}
  if(cm.fov!=fov||cm.des!=desvio){cm.fov=fov;cm.des=desvio;cm.updateProjectionMatrix()}descentra(cm);
  cm.position.set(...cp);cm.lookAt(...lk);parts.sky.position.set(cp[0],0,cp[2]);
  sun.target.position.set(...p);sun.position.set(...p.map((v,i)=>v+SUN[i]*340));U.t.value+=dt;parts.bcn.visible=U.t.value%1.1<.12;
  for(const s of smoke)if(s.life>0){s.life-=dt;const k=1-s.life/1.6;s.visible=s.life>0;s.scale.setScalar(.6+k*4.5);s.position.x+=wind[0]*dt;s.position.y+=dt*.7;s.position.z+=wind[2]*dt+S.v[2]*.12*dt;s.material.opacity=.5*(1-k)}
  const an=Math.atan2(cp[1]-EL-.8,Math.max(1,cp[2]+300))/D,pa=Math.atan2(p[1]-EL-AV.h+.07,Math.max(1,p[2]+300))/D,lim=[3.5,3.17,2.83,2.5];
  farol.visible=HORA=='noite';{const n=AV.jato?-12:-2.3;farol.position.set(...p.map((v,i)=>v+f[i]*-n));farol.target.position.set(...p.map((v,i)=>v+f[i]*140-u[i]*(AV.jato?11:9)))}luzU.esc.value=draw.h*PR/(2*Math.tan(fov/2*D));
  papi.forEach((o,i)=>{o.material.color.copy(K(an>lim[i]?0xffffff:0xff1c10));o.scale.setScalar(Math.max(1,Math.hypot(cp[0]-o.position.x,cp[2]+300)/330))});
  const app=mode=='fly'&&mis!='dec'&&!S.gnd&&p[2]>-250&&Math.abs(p[0])<700;$('papi').hidden=!app;
  if(app)[...$('papi').querySelectorAll('i')].forEach((e,i)=>e.style.background=pa>lim[i]?'#fff':'#f0452a');
  const wv=Math.hypot(wind[0],wind[2]);sock.rotation.set(-lerp(75,8,clamp(wv/7,0,1))*D*1,Math.atan2(-wind[0],-wind[2]),0,'YXZ');
  climaQuadro(dt||0,cp,inn);trafegoQuadro();papi.forEach(o=>o.visible=Math.hypot(cp[0]-o.position.x,cp[1]-o.position.y,cp[2]-o.position.z)<U.SK.value[8].x*2.4);
  blocos();sombras(inn);
  if(inn){
    {const g=parts.yk;if(g.lado){g.w.rotation.set(C.y*20*D,0,-C.x*20*D)}else{g.w.rotation.z=-C.x*50*D;g.position.z=g.z0+C.y*.05}const L=lay.thr;parts.lev.position.set(...noPainel(L[0]+L[2]/2,thrY()));parts.lev.scale.setScalar(L[2]/92)}dash();
    cabCm.fov=cm.fov;cabCm.aspect=cm.aspect;cabCm.updateProjectionMatrix();descentra(cabCm);cabCm.position.set(...EYE);const q=look.q;cabCm.lookAt(EYE[0]+q[0],EYE[1]+q[1],EYE[2]-q[2]);
    cabSun.position.set(...SUN).multiplyScalar(4).applyQuaternion(plane.quaternion.clone().invert()).add(cabSun.target.position);
    // cabine primeiro, mundo depois e, por fim, os pingos no vidro
    R3.autoClear=true;profundidade(0,.02);cabCm.layers.set(0);R3.render(cabSc,cabCm);R3.autoClear=false;profundidade(.02,1);R3.render(sc,cm);
    if(CH.vidro.visible){profundidade(0,.02);cabCm.layers.set(1);R3.render(cabSc,cabCm);cabCm.layers.set(0)}
    profundidade(0,1);R3.autoClear=true;
  }else{R3.autoClear=true;R3.render(sc,cm)}
}
