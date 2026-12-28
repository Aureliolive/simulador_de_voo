'use strict';
/* ---------- Tráfego: outros aviões na pista, no ar e no radar ---------- */
let TF=[],matL_=null;const matLonge=()=>matL_||(matL_=new THREE.MeshPhongMaterial({vertexColors:true,shininess:60,specular:0x333333}));
function trafegoZera(){
  TF.forEach(a=>{sc.remove(a.g);a.lg&&sc.remove(a.lg)});TF=[];if(mode!='fly'||!cidade&&mis!='cir')return;const novo=(f,t)=>{const g=AVM[cidade?'jato':'leve'].g.clone();g.visible=true;g.rotation.order='YXZ';g.traverse(o=>{o.visible=true;o.castShadow=false;if(!cidade&&o.material&&o.material.opacity<.5&&o.material.map)o.visible=false});sc.add(g);const lg=cidade&&F.jatoLonge?new THREE.Mesh(F.jatoLonge,matLonge()):null;if(lg){lg.rotation.order='YXZ';sc.add(lg)}const a={g,lg,f,p:[0,-999,0],ar:false,trem:g.children.find(o=>o.type=='Group'&&o.children.length>12&&t)};TF.push(a);return a};
  const y0=EL+3.45,che=mis=='pou'||mis=='via'&&VIA.f==1;
  if(cidade){
    if(!che)novo(t=>{ // decola à sua frente
      const tr=14,z1=560+46*t+1.15*t*t,zr=560+46*tr+1.15*tr*tr,q=t-tr;if(t<tr)return[0,y0,-z1,0,0,0];const v=78+Math.min(q,20)*1.2,d=zr+v*q,c=ss(0,6,q);return t>95?null:[ss(25,60,q)*q*9-0,y0+q*9.5*c,-d,ss(25,60,q)*.12,.17*c,0]});
    else novo(t=>{ // pousa antes de si e livra a pista
      const z0=AV.jato?2300:1500,v=70,ta=(z0+380)/v;if(t<ta){const z=z0-v*t;return[0,Math.max(y0,y0+(z+300)*Math.tan(3*D)),z,0,.035,0]}const q=t-ta,s=Math.min(q,27),d=380+v*s-1.07*s*s,l=ss(30,42,q);return[cidade.taxiX*l,y0,-d-Math.min(l*2,1)*40,l>0&&l<1?Math.sign(cidade.taxiX)*Math.sin(l*Math.PI)*1.1:0,0,0]});
    novo(t=>{const q=(t*118+5200)%26000-13000;return[q,EL+1450,-3800-q*.25,Math.PI/2-.24,.02,0]});
    if(!che)novo(t=>{const L=1450,q=(t*7.5+300)%(2*L),b=q<L,z=-500-(b?q:2*L-q);return[cidade.taxiX,y0,z,b?0:Math.PI,0,0]},1);
  }else novo(t=>{const a=t*.035;return[-1300+Math.cos(a)*900,EL+330,-900+Math.sin(a)*900,Math.PI+a-0,0,.32]});
}
function trafegoQuadro(){
  for(const a of TF){const q=a.f(S.t);a.on=!!q;a.g.visible=a.on&&mode!='menu';if(!q){if(a.lg)a.lg.visible=false;continue}a.p=q.slice(0,3);a.ar=q[1]>EL+12;a.g.position.set(q[0],q[1],q[2]);a.g.rotation.set(q[4],-q[3],-q[5]);if(a.lg){const d=cm.position.distanceTo(a.g.position)*Math.tan(cm.fov/2*D);if(d>260)a.g.visible=false;a.lg.visible=mode!='menu'&&d>260&&d<4500;a.lg.position.set(q[0],q[1]-3.45,q[2]);a.lg.rotation.copy(a.g.rotation)}if(cidade){const t=a.trem||(a.trem=a.g.children.find(o=>o.type=='Group'&&o.children.length>12));if(t)t.visible=q[1]<EL+260}}
}
function trafegoPasso(){ // cinco vezes por segundo
  if(!game.air)return;for(const a of TF)if(a.on){const d=Math.hypot(a.p[0]-S.p[0],a.p[2]-S.p[2]),v=Math.abs(a.p[1]-S.p[1]);if(a.ar&&!S.gnd&&d<1100&&v<110){aviso('tra','tráfego, tráfego',14);S.traf=S.t}if(d<(AV.jato?26:18)&&v<6)crash('Colisão com outro avião.')}
}
function trafegoRadar(c,P,fs,ps){for(const a of TF)if(a.on){const [x,y]=P(a.p[0],a.p[2]),q=fs*.42,d=Math.round((a.p[1]-S.p[1])*FT/100),pe=S.t-(S.traf??-99)<4&&a.ar;c.save();c.translate(x,y);c.rotate(ps);c.fillStyle=pe?'#ffb02a':'#eaf6ff';c.beginPath();c.moveTo(0,-q);c.lineTo(q,0);c.lineTo(0,q);c.lineTo(-q,0);c.fill();if(a.ar)txt(c,(d<0?'−':'+')+String(Math.abs(d)).padStart(2,'0'),0,q+fs*.6,fs*.78,pe?'#ffb02a':'#eaf6ff');c.restore()}}
