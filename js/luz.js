'use strict';
/* ---------- Hora do dia e luzes ----------
   U.SK reúne o estado da atmosfera e é lido por todos os materiais:
   0 direção do sol ou da lua, 1 névoa, 2 halo, 3 zénite, 4 (noite, disco, ambiente),
   5 brilho na água, 6 sombra das nuvens, 7 luz das nuvens. */
const HORAS={
  dia:{dir:[-.62,.44,.52],sk:[[.46,.66,.88],[.55,.36,.16],[.022,.125,.50],[0,1,1],[1,.86,.62],[.52,.62,.78],[1.75,1.68,1.58]],sol:[0xfff0d4,2.25],ceu:[0xb4d4f5,0x6d6a48,.95],exp:.95,cab:[2.3,.8],farol:0},
  por:{dir:[-.72,.105,-.62],sk:[[.50,.33,.30],[1.35,.50,.13],[.045,.085,.25],[.45,.75,.42],[2.1,.85,.32],[.27,.23,.32],[1.55,.78,.46]],sol:[0xff9350,1.9],ceu:[0x8f8dbb,0x5b4a42,.62],exp:1.08,cab:[2,.5],farol:.9},
  noite:{dir:[-.50,.42,-.62],sk:[[.026,.029,.044],[.030,.034,.045],[.0022,.0045,.014],[1,0,.04],[.20,.23,.28],[.012,.015,.025],[.055,.062,.085]],sol:[0x9db8e8,.2],ceu:[0x6f86b5,0x3a3430,.13],exp:1.3,cab:[.2,.26],farol:2.6}
};
let HORA='dia',ceuM=null,ceuL=null,cabL_=null,farol=null,envA=null;
const luzU={esc:{value:600},ganho:{value:0},vis:{value:15000}};
function mudarHora(k){
  HORA=HORAS[k]?k:'dia';const h=HORAS[HORA],n=Math.hypot(...h.dir);h.dir.forEach((v,i)=>SUN[i]=v/n);U.SK.value[0].set(...SUN);h.sk.forEach((v,i)=>U.SK.value[i+1].set(...v));
  sun.color.copy(K(h.sol[0]));sun.intensity=h.sol[1];ceuL.color.copy(K(h.ceu[0]));ceuL.groundColor.copy(K(h.ceu[1]));ceuL.intensity=h.ceu[2];
  cabSun.color.copy(K(h.sol[0]));cabSun.intensity=h.cab[0];cabL_.intensity=h.cab[1];R3.toneMappingExposure=h.exp;farol.intensity=h.farol;luzU.ganho.value=[0,1.1,2.3][['dia','por','noite'].indexOf(HORA)];
  // reflexos do céu nas partes brilhantes
  const es=new THREE.Scene(),e=new THREE.Mesh(new THREE.SphereGeometry(50,32,24),ceuM);es.add(e);const pm=new THREE.PMREMGenerator(R3),env=pm.fromScene(es,0,.1,100).texture;e.geometry.dispose();
  for(const w of [sc,cabSc])w.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial&&m.envMap)m.envMap=env});if(envA)envA.dispose();parts.env=envA=env;pm.dispose();
  if(mundo)noturno();dashN=0;
}
function noturno(){const v=U.SK.value[4].x;if(mundo.solos){const [l,d,n]=mundo.solos;l.forEach(o=>o.material=v>.5?n:d)}(mundo.vid||[]).forEach(m=>{m.emissive.set(0xffd9a0);m.emissiveIntensity=v*.55});mundo.g.traverse(o=>{if(o.isPoints)o.visible=v>0;const m=o.material;if(m&&m.isMeshStandardMaterial&&m.envMap&&m.envMap!==parts.env)m.envMap=parts.env})}
/* pontos de luz com brilho: lista de [x, y, z, cor, tamanho em metros] */
function luzes(l){
  const n=l.length,p=new Float32Array(n*3),c=new Float32Array(n*3),t=new Float32Array(n),cs={};l.forEach((q,i)=>{p.set(q.slice(0,3),i*3);const k=cs[q[3]]||(cs[q[3]]=K(q[3]));k.toArray(c,i*3);t[i]=q[4]});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('cor',new THREE.BufferAttribute(c,3));g.setAttribute('tam',new THREE.BufferAttribute(t,1));
  const o=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:luzU,
    vertexShader:'attribute vec3 cor;attribute float tam;uniform float esc,ganho,vis;varying vec3 vC;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float d=length(m.xyz),s=tam*1.5*esc/d;gl_PointSize=clamp(s,2.2,52.);vC=cor*ganho*min(1.,pow(s/2.2,.7)+.05)*exp(-d/vis);gl_Position=projectionMatrix*m;gl_Position.z-=.0004*gl_Position.w;}',
    fragmentShader:'varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.,a=max(0.,1.-r);gl_FragColor=vec4(vC*(a*a*.75+smoothstep(.42,.12,r)*.9),1.);}'}));
  o.frustumCulled=false;o.renderOrder=6;o.visible=false;alvo.add(o);return o;
}
/* iluminação da pista, comum a todos os aeroportos */
function luzesPista(){
  const l=[],y=EL+.45,w=RW/2;for(let z=0;z<=RL;z+=30){l.push([0,y-.3,-z,z>RL-300?0xff4a2a:z>RL-900&&(z/30)%2?0xff4a2a:0xfff4dc,.75]);if(z%60==0)for(const s of [-1,1])l.push([s*(w+1.5),y,-z,z>RL-600?0xffc060:0xfff0c8,1.1])}
  for(let z=60;z<=900;z+=30)for(const s of [-1,1])for(const a of [9,10.5,12])l.push([s*a,y-.3,-z,0xfff4dc,.55]);
  for(let x=-w;x<=w;x+=3)l.push([x,y,3,0x2aff8a,1.2],[x,y,-RL-3,0xff2a1a,1.2]);
  for(let i=1;i<=(cidade?26:9);i++){const z=30*i,g=Math.max(y,ground(0,z)+.8);for(const x of [-2,-1,0,1,2])l.push([x,g,z,0xfffaf0,1.2]);if(i==10)for(let x=-15;x<=15;x+=2.5)l.push([x,g,z,0xfffaf0,1.3]);if(i<10)for(const s of [-1,1])for(const a of [10,11.5,13])l.push([s*a,g,z,0xff3a22,.8])}
  luzes(l);
}
