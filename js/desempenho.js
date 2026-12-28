'use strict';
/* ---------- Desempenho ----------
   Quarteirões e matas: só o que a câmera vê, com formas simples ao longe.
   Qualidade: desce ou sobe sozinha conforme o tempo de cada quadro. */
const _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_es=new THREE.Sphere();
// versão de longe: outra forma, com as mesmas posições e cores
function comLonge(o,geo,perto){
  if(geo){const q=new THREE.InstancedMesh(geo,o.material,1);q.instanceMatrix=o.instanceMatrix;q.instanceColor=o.instanceColor;q.count=o.count;q.frustumCulled=false;q.visible=false;o.parent.add(q);o.longe=q;o.perto=perto}
}
function blocos(){ // chamado com a câmera já no lugar
  if(!mundo||!mundo.blocos.length)return;cm.updateMatrixWorld();_fr.setFromProjectionMatrix(_pm.multiplyMatrices(cm.projectionMatrix,cm.matrixWorldInverse));
  const p=cm.position,q=NIV[QL.n][1],a=(mundo.alc+clamp((p.y-60)*2,0,900))*q,v=Math.min(a,U.SK.value[8].x*2.6);
  for(const o of mundo.blocos){const d=Math.hypot(o.cx-p.x,o.cz-p.z),r=o.raio||440;let on=d-r*.7<v;if(on){_es.center.set(o.cx,o.cy||10,o.cz);_es.radius=r+40;on=_fr.intersectsSphere(_es)}
    const lg=on&&o.longe&&Math.hypot(d,p.y-(o.cy||10))-r*.6>o.perto*q;o.visible=on&&!lg;if(o.longe)o.longe.visible=!!lg}
}
/* níveis: resolução, alcance das casas, sombras a cada n quadros */
const NIV=[[1,1,1],[.84,.92,1],[.70,.8,2],[.58,.66,3],[.48,.52,4]],QL={n:0,base:1,t:0,antes:0,em:0,teto:0,sem:0,med:.016,trava:0};
const pixels=()=>{const w=innerWidth||1366,h=innerHeight||768;return Math.min(devicePixelRatio||1,LEVE?1:1.5,Math.sqrt((LEVE?1.1e6:2.4e6)/(w*h)))};
function nivel(n){QL.n=n;PR=QL.base*NIV[n][0];R3.setPixelRatio(PR);draw.w=0}
function qualidadeZera(){QL.base=pixels();QL.teto=0;QL.sem=0;QL.trava=0;QL.med=.016;QL.t=-1.5;nivel(Math.min(QL.n,2))}
function qualidade(dt){ // dt real do quadro
  if(document.hidden||dt>.4)return;QL.t+=dt;if(QL.t<0){QL.med=.016;return}QL.med+=(dt-QL.med)*Math.min(1,dt*2.2);if(QL.trava>0){QL.trava-=dt;return}
  if(QL.med>.0245&&QL.t>1.6&&QL.n<NIV.length-1){
    if(QL.antes&&QL.med>QL.antes*.93)QL.sem++;else QL.sem=0;
    if(QL.sem>=2){nivel(Math.max(0,QL.n-2));QL.trava=60;QL.sem=0;QL.antes=0;return} // a resolução não é o problema: devolve a nitidez
    QL.antes=QL.med;if(QL.subiu&&QL.t<8)QL.teto=QL.n+1;QL.subiu=0;nivel(QL.n+1);QL.t=0;
  }else if(QL.med<.0178&&QL.t>10&&QL.n>QL.teto){nivel(QL.n-1);QL.t=0;QL.subiu=1;QL.antes=0}
}
/* A cabine é desenhada antes do mundo e fica à frente na profundidade:
   o que o painel tapa deixa de ser calculado. As sombras usam a escala normal. */
const PF={a:0,b:1};
function profundidade(a,b){PF.a=a;PF.b=b;R3.getContext().depthRange(a,b)}
function preparaSombras(){const s=R3.shadowMap,f=s.render,g=R3.getContext();s.render=function(){g.depthRange(0,1);f.apply(this,arguments);g.depthRange(PF.a,PF.b)};cabSun.shadow.autoUpdate=false;CH.vidro.layers.set(1)}
let nq=0;
function sombras(inn){
  nq++;const e=NIV[QL.n][2],alto=S.p[1]-EL>120&&inn;sun.shadow.autoUpdate=!alto&&!inn;if(inn&&!alto&&nq%(e+1)==0)sun.shadow.needsUpdate=true;
  if(inn){if(nq%(6*e)==0||sombras.k!=lay){sombras.k=lay;cabSun.shadow.needsUpdate=true}}
}
