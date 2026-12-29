'use strict';
/* ---------- Cena ---------- */
let PR=1,cabSc,cabCm,cabSun,dashC,dashT,dashN=0;const EYE=[-.24,.63,.24],look={x:0,y:0,tx:0,ty:0,on:false};
let R3,sc,cm,sun,plane,parts={},gates=[],papi=[],sock,camInit=true;const camP=[0,30,60];
/* Atmosfera, ruído e materiais partilhados */
const SUN=[-.62,.44,.52].map((v,i,a)=>v/Math.hypot(...a)),K=x=>new THREE.Color(x).convertSRGBToLinear(),U={t:{value:0},NT:{value:null},HT:{value:null},HB:{value:null},SK:{value:null}};
const GL_SKY=`
uniform vec3 SK[9];
#define SUND SK[0]
vec3 cinza(){return mix(SK[6],vec3(dot(SK[6],vec3(.3333))),.62)*.95*(1.-.52*SK[8].z);}
vec3 hazeC(vec3 d){float s=max(dot(d,SUND),0.);return mix(SK[1]+SK[2]*(.10+.75*pow(s,5.)),cinza(),SK[8].y);}
vec3 skyC(vec3 d){float h=max(d.y,0.),s=max(dot(d,SUND),0.);
  vec3 c=mix(hazeC(d),SK[3],1.-exp(-h*mix(3.9,2.6,SK[4].x)));c+=SK[2]*1.8*(pow(s,24.)*.16+pow(s,220.)*.55);c=mix(c,cinza()*(.88+.22*h),SK[8].y);
  return mix(c,vec3(.10,.15,.13)*SK[4].z,smoothstep(-.03,-.3,d.y));}
float hazeK(float m){return 1.-exp(-pow(m/SK[8].x,1.35));}`;
function chunks(){
  const C=THREE.ShaderChunk;
  C.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFW;\n#endif';C.fog_vertex='#ifdef USE_FOG\nvFW=mvPosition.xyz*mat3(viewMatrix);\n#endif';
  C.fog_pars_fragment='#ifdef USE_FOG\nvarying vec3 vFW;'+GL_SKY+'\n#endif';
  C.fog_fragment='#ifdef USE_FOG\nfloat fL=length(vFW);gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeC(vFW/fL),hazeK(fL));\n#endif';
  U.SK.value=Array.from({length:9},()=>new THREE.Vector3());
  // o nevoeiro entra antes do mapeamento de tons
  for(const k of ['meshlambert_frag','meshphong_frag','meshphysical_frag','meshbasic_frag'])C[k]=C[k].replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','#include <fog_fragment>\n#include <tonemapping_fragment>');
  for(const [k,n] of [['lambert','meshlambert'],['phong','meshphong'],['standard','meshphysical'],['basic','meshbasic'],['physical','meshphysical']]){THREE.ShaderLib[k].fragmentShader=C[n+'_frag'];THREE.ShaderLib[k].uniforms.SK=U.SK}
}
function noiseTex(){
  const n=256,oct=(ps,s)=>{const H=new Float32Array(n*n);let am=1;ps.forEach((p,k)=>{const g=n/p;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/g,y=j/g,a=x|0,b=y|0,u=ss(0,1,x-a),v=ss(0,1,y-b),h=(q,w)=>hash(q%p+s*17+k*31,w%p+s*5);H[j*n+i]+=am*lerp(lerp(h(a,b),h(a+1,b),u),lerp(h(a,b+1),h(a+1,b+1),u),v)}am*=.55});
    let lo=1e9,hi=-1e9;H.forEach(v=>{lo=Math.min(lo,v);hi=Math.max(hi,v)});return H.map(v=>(v-lo)/(hi-lo))};
  const W=oct([6,13,27,53],1),F=oct([4,8,16,32,64,128],2),D2=oct([64,128],3),d=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,dx=W[j*n+(i+1)%n]-W[j*n+(i+n-1)%n],dy=W[((j+1)%n)*n+i]-W[((j+n-1)%n)*n+i];d.set([dx,dy].map(v=>clamp(128+v*900,0,255)),k*4);d[k*4+2]=F[k]*255;d[k*4+3]=D2[k]*255}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=1;t.needsUpdate=true;return t;
}
const forest=(x,z,y)=>(y>300||y<6||(Math.abs(x-40)<240&&z<700&&z>-2300))?0:ss(.45,.54,fbm(x/260,z/260));
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t};
// acrescenta ruído em coordenadas do mundo (ou do objeto) a um material
function patch(m,body,obj,ex){m.onBeforeCompile=s=>{Object.assign(s.uniforms,ex);s.uniforms.NT=U.NT;s.uniforms.ut=U.t;
  s.vertexShader='varying vec3 vWP;varying vec3 vWN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP='+(obj?'position':'(modelMatrix*vec4(position,1.)).xyz')+';vWN=normal;\n#ifdef USE_INSTANCING\n'+(obj?'':'vWP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vWN=mat3(instanceMatrix)*normal;')+'\n#endif\n');
  s.fragmentShader='uniform sampler2D NT;uniform float ut;varying vec3 vWP;varying vec3 vWN;\n'+s.fragmentShader.replace('#include <color_fragment>',body[0]).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(body[1]||'')).replace('#include <fog_fragment>',(body[2]||'')+'\n#include <fog_fragment>')};
  m.customProgramCacheKey=()=>body.join('');return m}
/* Cada aeroporto é um grupo próprio, montado na primeira vez que é escolhido */
const MUNDOS={},F={};let alvo=null,mundo=null,trees=[],puff,smoke=[];
function buildScene(){
  const T=THREE;chunks();R3=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});QL.base=PR=pixels();R3.setPixelRatio(PR);
  R3.outputEncoding=T.sRGBEncoding;R3.toneMapping=T.ACESFilmicToneMapping;R3.toneMappingExposure=.95;R3.shadowMap.enabled=true;R3.shadowMap.type=T.PCFSoftShadowMap;
  U.NT.value=noiseTex();
  sc=new T.Scene();sc.fog=new T.Fog(0xffffff,1,2);cm=new T.PerspectiveCamera(60,1,.5,26000);
  const L=(c,o={})=>new T.MeshLambertMaterial({color:K(c),...o}),mesh=(g,m,x=0,y=0,z=0,p=alvo||sc)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o},box=(a,b,c)=>new T.BoxGeometry(a,b,c);
  ceuL=new T.HemisphereLight(0xffffff,0xffffff,1);sc.add(ceuL);farol=new T.SpotLight(K(0xfff2dc),0,650,.24,.75,1.1);sc.add(farol,farol.target);
  sun=new T.DirectionalLight(K(0xfff0d4),2.25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:1700});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sc.add(sun,sun.target);
  // céu com cirros
  const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{NT:U.NT,SK:U.SK},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D NT;varying vec3 vD;'+GL_SKY+`void main(){vec3 d=normalize(vD);vec3 c=skyC(d);if(d.y>.02){vec2 q=d.xz/(d.y+.12);
      float a=texture2D(NT,q*vec2(.09,.21)).b,b=texture2D(NT,q*vec2(.33,.8)+.4).b;float w=smoothstep(.60,1.02,a*.72+b*.36)*smoothstep(.02,.25,d.y)*(1.-SK[8].y);c=mix(c,SK[7]*.56+SK[2]*pow(max(dot(d,SUND),0.),6.)*.7,w*.55);
      if(SK[4].x>.3&&SK[8].y<.5){vec3 p=d*170.,i=floor(p),f=p-i-.5;float h=fract(sin(dot(i,vec3(12.98,78.23,37.72)))*43758.5);c+=vec3(.85,.9,1.)*step(.9955,h)*smoothstep(.34,.0,length(f))*(h-.995)*260.*smoothstep(.04,.35,d.y)*smoothstep(.3,1.,SK[4].x)*(1.-w);}}
      float s=dot(d,SUND)-SK[8].y;c+=(vec3(5.)+SK[2]*4.)*smoothstep(.99985,.99993,s)*SK[4].y;if(SK[4].x>.9)c=mix(c,vec3(.95,.97,1.)*(.72+.35*texture2D(NT,d.xy*9.).b),smoothstep(.99988,.99991,s));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }`});
  parts.sky=mesh(new T.SphereGeometry(20000,32,24),skyM);parts.sky.renderOrder=1; // depois do que é opaco: só pinta o que ficou à mostra
 ceuM=skyM;
  U.SK.value[4].set(0,1,1);U.SK.value[8].set(12500,0,0);{const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(50,32,24),skyM));parts.env=new T.PMREMGenerator(R3).fromScene(es,0,.1,100).texture}
  const Sd=(c,r=.5,me=0,o={})=>new T.MeshStandardMaterial({color:K(c),roughness:r,metalness:me,envMap:parts.env,...o});
  // mar
  const sea=mesh(new T.PlaneGeometry(52000,52000),new T.ShaderMaterial({uniforms:{NT:U.NT,HT:U.HT,HB:U.HB,ut:U.t,SK:U.SK},vertexShader:'varying vec3 W;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform sampler2D NT,HT;uniform vec4 HB;uniform float ut;varying vec3 W;'+GL_SKY+`void main(){vec3 E=W-cameraPosition;float L=length(E);vec3 V=E/L;vec2 P=W.xz;
      vec2 n=(texture2D(NT,P/23.+ut*vec2(.021,.013)).rg-.5)*.55+(texture2D(NT,P.yx/71.-ut*vec2(.009,.012)).rg-.5)*.6+(texture2D(NT,P/390.+ut*.002).rg-.5)*.5;
      n+=.00784*0.;vec3 N=normalize(vec3(n.x*.42,1.,n.y*.42));float c=max(dot(N,-V),0.);float F=.02+.98*pow(1.-c,5.);F=min(F,.72);
      vec3 R=reflect(V,N);R.y=abs(R.y)+.02;R=normalize(R);
      vec2 h=(P-HB.xy)/HB.z;float dp=(HB.w<.5&&(h.x<0.||h.y<0.||h.x>1.||h.y>1.))?14.:texture2D(HT,h).r*14.;float ns=texture2D(NT,P/52.+ut*.004).b;
      vec3 body=mix(vec3(.075,.30,.27),vec3(.012,.105,.145),smoothstep(.5,6.,dp));body=mix(body,vec3(.006,.040,.075),smoothstep(5.,13.,dp));body*=.82+.36*texture2D(NT,P/2300.).b;
      body*=SK[4].z;vec3 col=mix(body,skyC(R)*.92,F);float s=max(dot(R,SUND),0.),k=smoothstep(200.,5000.,L);col+=SK[5]*(pow(s,mix(420.,70.,k))*mix(5.,.9,k));
      float fo=smoothstep(.55,.95,sin(dp*3.2+ut*.8+ns*7.)*.5+.5)*smoothstep(2.6,.2,dp)*smoothstep(.35,.7,ns+.25*smoothstep(1.,0.,dp));col=mix(col,vec3(.75,.80,.80)*SK[4].z,fo*.75*step(.02,dp));
      col=mix(col,hazeC(V),hazeK(L));gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }`}));sea.rotation.x=-Math.PI/2;
  // nuvens: tufos macios virados para a câmera
  puff=canvas(128,128,(c,w,h)=>{const im=c.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i/64-1,y=j/64-1,r=Math.hypot(x,y),a=ss(1,.15,r+(fbm(i/17,j/17)-.5)*1.1)*ss(1,.8,r);im.data.set([255,255,255,a*255],(j*w+i)*4)}c.putImageData(im,0,0)});
  const cp=[],cq=[],CL=[];for(let i=0;i<46;i++){const a=hash(i,31)*6.28,r=2600+Math.sqrt(hash(i,32))*10500;CL.push([Math.cos(a)*r,1050+hash(i,33)*500,Math.sin(a)*r-1000,190+hash(i,34)*330,r])}CL.sort((a,b)=>b[4]-a[4]);
  CL.forEach(([x,y,z,s],i)=>{for(let j=0;j<15;j++){const u=hash(i,j+40)*2-1,v=hash(i,j+60)*2-1,up=hash(i,j+80)*(1-Math.abs(u))*.85;cp.push(x+u*s*1.9,y+up*s,z+v*s*.9);cq.push(s*(.75+.5*hash(j,i))*(1-.35*Math.abs(u)),clamp(up*1.3,0,1),hash(j,i+3)*6.28)}});
  const cg=new T.InstancedBufferGeometry(),pg=new T.PlaneGeometry(2,2);cg.index=pg.index;cg.setAttribute('position',pg.attributes.position);cg.setAttribute('ip',new T.InstancedBufferAttribute(new Float32Array(cp),3));cg.setAttribute('iq',new T.InstancedBufferAttribute(new Float32Array(cq),3));cg.instanceCount=cp.length/3;
  const cl=mesh(cg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{mp:{value:puff},SK:U.SK},vertexShader:'attribute vec3 ip,iq;varying vec2 q;varying vec3 E;varying float up;varying vec2 o;void main(){vec4 m=viewMatrix*vec4(ip,1.);o=position.xy;float c=cos(iq.z),s=sin(iq.z);q=mat2(c,s,-s,c)*position.xy*.5+.5;up=iq.y;m.xy+=position.xy*iq.x*vec2(1.15,.72);E=ip-cameraPosition;gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform sampler2D mp;varying vec2 q;varying vec3 E;varying float up;varying vec2 o;'+GL_SKY+`void main(){float a=texture2D(mp,q).a;float L=length(E);vec3 d=E/L;float l=clamp(.42+up*.55+o.y*.38,0.,1.);
      vec3 c=mix(SK[6],SK[7],l)+SK[2]*pow(max(dot(d,SUND),0.),8.)*.8;c=mix(c,hazeC(d),hazeK(L)*.85);gl_FragColor=vec4(c,a*.8*smoothstep(120.,500.,L));
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }`}));cl.frustumCulled=false;cl.renderOrder=5;parts.nuvens=cl;
  for(let i=0;i<10;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false,fog:false,color:0xd8d8d4}));s.visible=false;s.life=0;sc.add(s);smoke.push(s)}
  buildPlane(L,mesh,box,Sd);buildPlane(L,mesh,box,Sd,'digital');buildJato(L,mesh,box,Sd);buildClima();preparaSombras();usarAviao('leve');mudarHora('dia');
  Object.assign(F,{L,mesh,box,Sd});ferramentas();
}
let LEVE=matchMedia('(pointer:coarse)').matches;
function abrirMundo(k){
  setLocal(k);if(mundo)mundo.g.visible=false;let M=MUNDOS[k];
  const larga=q=>{const W=MUNDOS[q];if(!W)return;W.g.traverse(o=>{o.geometry&&o.geometry.dispose()});(W.tex||[]).forEach(t=>t.dispose());sc.remove(W.g);delete MUNDOS[q]};
  if(M&&M.leve!==LEVE){larga(k);M=null}if(CID[k])for(const q in MUNDOS)if(CID[q]&&q!=k)larga(q); // só uma cidade de cada vez na memória
  if(!M){M=MUNDOS[k]={leve:LEVE,g:new THREE.Group(),papi:[],trees:[],blocos:[]};sc.add(M.g);alvo=M.g;pista(M);luzesPista();(cidade?mundoCidade:mundoIlha)(M);alvo=null}
  mundo=M;M.g.visible=true;if(!M.ord){M.ord=1;M.blocos.forEach(o=>{o.renderOrder=-2;if(o.longe)o.longe.renderOrder=-2})}papi=M.papi;sock=M.sock;trees=M.trees;U.HT.value=M.HT;U.HB.value=new THREE.Vector4(...M.HB);noturno();
}
function ferramentas(){ // materiais e modelos comuns a todos os aeroportos
  const T=THREE,{L}=F;let solo;F.solo=()=>{if(solo)return solo;
  const tm=patch(new T.MeshPhongMaterial({vertexColors:true,specular:0x000000}),[`
    vec2 P=vWP.xz;float Y=vWP.y;vec4 a=texture2D(NT,P/43.),b=texture2D(NT,P/430.+.3),c=texture2D(NT,P/6.1),e=texture2D(NT,P/1900.);float dd=length(vWP-cameraPosition);
    vec3 g=mix(vec3(.070,.125,.028),vec3(.185,.185,.070),clamp(b.b*1.5-.45+(e.b-.5)*.9,0.,1.));g*=.72+.56*a.b;
    if(vColor.b>.5){vec2 q=mat2(.94,.34,-.34,.94)*P/vec2(150.,92.)+(b.b-.5)*.12;vec2 ce=floor(q),f=q-ce;float h=fract(sin(dot(ce,vec2(12.9,78.2)))*4375.5);
      vec3 fc=h<.28?vec3(.30,.235,.095):h<.5?vec3(.10,.17,.035):h<.68?vec3(.145,.095,.055):h<.85?vec3(.205,.21,.075):g;
      fc*=.88+.24*a.b+.10*sin((h>.5?f.y*92.:f.x*150.)*1.6)*(1.-smoothstep(150.,900.,dd));
      float ed=min(min(f.x,1.-f.x)*150.,min(f.y,1.-f.y)*92.);g=mix(vec3(.028,.05,.018),fc,smoothstep(2.,5.5,ed+a.b*2.));}
    vec3 mow=mix(vec3(.105,.165,.040),vec3(.135,.190,.052),smoothstep(-.3,.3,sin(P.x*.42)))*(.8+.4*a.b);
    mow=mix(vec3(.21,.175,.115),mow,clamp(smoothstep(20.5,24.5,abs(P.x)+a.b*3.-1.5)+smoothstep(4.,9.,P.y)+smoothstep(1504.,1510.,-P.y),0.,1.));
    g=mix(g,mow,vColor.g);
    g=mix(g,vec3(.026,.046,.017)*(.6+.8*a.b),vColor.r*.9);
    float sl=1.-normalize(vWN).y,rk=smoothstep(.17,.34,sl+(a.b-.5)*.22+smoothstep(300.,560.,Y)*.25);
    vec3 ro=mix(vec3(.125,.112,.098),vec3(.30,.275,.24),texture2D(NT,vec2(P.x+P.y,Y*3.)/85.).b)*(.7+.6*a.b);g=mix(g,ro,rk*(1.-vColor.g));
    float sa=smoothstep(5.6,3.4,Y+(a.b-.5)*2.6)*(1.-vColor.g);vec3 sn=mix(vec3(.23,.18,.11),vec3(.56,.46,.31),smoothstep(.3,1.7,Y+(a.b-.5)));g=mix(g,sn,sa);
    g*=1.+(c.a-.5)*1.1*(1.-smoothstep(40.,420.,dd));
    g*=mix(.62,1.,smoothstep(.36,.52,texture2D(NT,P/6200.+vec2(ut*.0006,.1)).b));
    diffuseColor.rgb=g;`,`{vec2 nn=(texture2D(NT,vWP.xz/70.).rg-.5)*(.25+1.5*smoothstep(.1,.35,1.-normalize(vWN).y));normal=normalize(normal+(viewMatrix*vec4(nn.x,0.,nn.y,0.)).xyz*-.6);}`]);
  return solo=tm};
  // árvores: coníferas e folhosas, com base escura
  const inst=(g,m,list,f,p)=>{const o=new T.InstancedMesh(g,m,list.length),d=new T.Object3D();o.frustumCulled=false;list.forEach((e,i)=>{f(d,e,i);d.updateMatrix();o.setMatrixAt(i,d.matrix)});(p||alvo).add(o);return o};
  const join=(gs)=>{const P=[],Nn=[],Cc=[];for(const [g0,col] of gs){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));Nn.push(n.getX(i),n.getY(i),n.getZ(i));Cc.push(...col(p.getX(i),p.getY(i),p.getZ(i)))}}
    const g=new T.BufferGeometry();[['position',P],['normal',Nn],['color',Cc]].forEach(([k,v])=>g.setAttribute(k,new T.Float32BufferAttribute(v,3)));return g};
  const cone=(r,h,y,s)=>{const g=new T.ConeGeometry(r,h,8,1,true);g.translate(0,y,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.82+.36*hash(Math.round(p.getX(i)*9)+s,Math.round(p.getZ(i)*9));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}return[g,(x,yy)=>{const v=.45+.75*clamp((yy-(y-h/2))/h,0,1);return[v,v,v]}]};
  const trunk=(r,h)=>{const g=new T.CylinderGeometry(r*.7,r,h,5,1,true);g.translate(0,h/2,0);return[g,()=>[1.6,.75,.6]]};
  const conif=join([trunk(.45,3.5),cone(3.9,6,5,1),cone(3.1,5,8,2),cone(2.2,4.4,11,3),cone(1.2,3.6,13.6,4)]);
  const blob=(r,x,y,z,s,det=1)=>{const g=new T.IcosahedronGeometry(1,det),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=r*(.8+.4*hash(Math.round(a*20)+s,Math.round(b*20+c*7)));p.setXYZ(i,x+a*k,y+b*k*.85,z+c*k)}
    const n=g.attributes.normal;for(let i=0;i<n.count;i++){const v=new T.Vector3(p.getX(i)-x,p.getY(i)-y,p.getZ(i)-z).normalize();n.setXYZ(i,v.x,v.y,v.z)}return[g,(a,b,c)=>{const v=clamp(.35+(b-3)/9+.25*hash(Math.round(a*5),Math.round(c*5)),.35,1.3);return[v,v,v]}]};
  const leafy=join([trunk(.5,5),blob(3.6,0,7,0,1),blob(2.6,2.3,6,1,2),blob(2.5,-1.8,6.4,-1.6,3)]);
  const conifL=join([cone(3.6,8,6,1),cone(2.2,7,11.5,3)].map(([g,c])=>[g,c])),leafyL=join([trunk(.6,5),blob(3.7,0,7,0,1,0),blob(2.8,1,6.2,-.4,2,0)]);
  Object.assign(F,{inst,join,cone,trunk,blob,conif,leafy,conifL,leafyL});
}
function pista(M){
  const T=THREE,{L,mesh}=F;
  // pista: dois topos em alta definição e um miolo repetido
  const asph=(c,w,h)=>{c.fillStyle='#55575a';c.fillRect(0,0,w,h);for(let i=0;i<260;i++){c.fillStyle=`rgba(${i%2?'25,26,28':'150,148,140'},.05)`;c.fillRect(hash(i,1)*w,hash(i,2)*h,20+hash(i,5)*90,60+hash(i,4)*400)}
    c.strokeStyle='#2a2b2d90';c.lineWidth=1.6;for(let i=1;i<5;i++){c.beginPath();c.moveTo(w*i/5,0);c.lineTo(w*i/5,h);c.stroke()}};
  const EN=350,sx=512/RW,wear=(c,w,h)=>{for(let i=0;i<5000;i++){c.fillStyle='rgba(80,82,84,.35)';c.fillRect(hash(i,7)*w,hash(i,8)*h,1+hash(i,9)*3,2+hash(i,10)*16)}};
  const edge=(c,h)=>{c.fillStyle='#e9e8e2';c.fillRect(7,0,11,h);c.fillRect(494,0,11,h)};
  const top=t=>canvas(512,4096,(c,w,h)=>{const sy=h/EN,y=m=>h-m*sy;asph(c,w,h);c.fillStyle='#e9e8e2';
    for(let i=0;i<4;i++)for(const s of [-1,1])c.fillRect(256+s*(3+i*4)*sx-1.2*sx,y(36),2.4*sx,30*sy);
    for(const s of [-1,1]){c.fillRect(256+s*8*sx-3*sx,y(345),6*sx,45*sy);for(let i=0;i<3;i++)c.fillRect(256+s*(6+i*3)*sx-.9*sx,y(172),1.8*sx,22*sy)}
    for(let m=95;m<EN;m+=50)c.fillRect(256-.45*sx,y(m+30),.9*sx,30*sy);
    c.save();c.translate(256,y(60));c.scale(1,sy/sx*1.7);c.font='700 104px "Barlow Semi Condensed",Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(t,0,0);c.restore();edge(c,h);wear(c,w,h);
    for(let i=0;i<150;i++){const s=i%2?1:-1,x=256+s*(1.3+hash(i,3)*2.6)*sx,l=(25+hash(i,4)*70)*sy;const m=y(170+hash(i,6)*150),g=c.createLinearGradient(0,m-l/2,0,m+l/2);g.addColorStop(0,'rgba(18,18,19,0)');g.addColorStop(.5,'rgba(18,18,19,.26)');g.addColorStop(1,'rgba(18,18,19,0)');c.fillStyle=g;c.fillRect(x,m-l/2,5+hash(i,2)*8,l)}});
  const mid=canvas(512,512,(c,w,h)=>{asph(c,w,h);c.fillStyle='#e9e8e2';c.fillRect(256-.45*sx,h*.2,.9*sx,h*.6);edge(c,h);wear(c,w,h)});mid.wrapS=mid.wrapT=T.RepeatWrapping;mid.repeat.set(1,(RL-2*EN)/50);
  const grit=m=>patch(m,['#include <color_fragment>\ndiffuseColor.rgb*=.80+.42*texture2D(NT,vWP.xz/29.).b;diffuseColor.rgb*=1.+(texture2D(NT,vWP.xz/1.7).a-.5)*.7*(1.-smoothstep(8.,90.,length(vWP-cameraPosition)));','','gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.,.94,.82)*SK[4].x*.05;']);
  const an=R3.capabilities.getMaxAnisotropy();
  const flat=(w,l,m,x,z,y,o)=>{m.polygonOffset=true;m.polygonOffsetFactor=-o;m.polygonOffsetUnits=-o*4;const a=mesh(new T.PlaneGeometry(w,l),grit(m),x,EL+y,z);a.rotation.x=-Math.PI/2;a.receiveShadow=true;return a};
  const ph=(c,o)=>new T.MeshPhongMaterial({color:K(c),specular:0x0a0a0a,shininess:12,...o});
  [[top(LOC.pista),-EN/2,EN,0],[mid,-RL/2,RL-2*EN,0],[top(LOC.op),-RL+EN/2,EN,Math.PI]].forEach(([t,z,l,r])=>{t.anisotropy=an;flat(RW,l,ph(0xffffff,{map:t}),0,z,.03,3).rotation.z=r});
  F.flat=flat;F.ph=ph;
  // luzes da pista e PAPI
  const ls=[];for(let z=0;z<=RL;z+=60)for(const s of [-1,1])ls.push([s*(RW/2+1.5),-z,0xfff0c0]);
  for(let x=-18;x<=18;x+=4)ls.push([x,3,0x35e08a],[x,-RL-3,0xff3a2a]);for(let i=1;i<8;i++)for(const x of [-2,0,2])ls.push([x,30+i*30,0xffffff]);
  const im=new T.InstancedMesh(new T.SphereGeometry(.17,6,5),new T.MeshBasicMaterial({toneMapped:false}),ls.length),mt=new T.Matrix4();ls.forEach((l,i)=>{mt.makeTranslation(l[0],Math.max(EL,ground(l[0],l[1]))+.4,l[1]);im.setMatrixAt(i,mt);im.setColorAt(i,K(l[2]))});alvo.add(im);
  for(let i=0;i<4;i++)M.papi.push(mesh(new T.SphereGeometry(.6,10,8),new T.MeshBasicMaterial({fog:false,toneMapped:false}),-RW/2-24+i*5,EL+.8,-300));
  mesh(new T.CylinderGeometry(.09,.12,7,8),L(0xe6e3da),-RW/2-22,EL+3.5,-340);const sock=M.sock=new T.Group();sock.position.set(-RW/2-22,EL+7,-340);alvo.add(sock);
  for(let i=0;i<5;i++){const o=mesh(new T.CylinderGeometry(.62-i*.09,.7-i*.09,1.1,14,1,true),L(i%2?0xf3f0e8:0xe8501f,{side:T.DoubleSide}),0,0,-.6-i*1.1,sock);o.rotation.x=-Math.PI/2}
}
/* ---------- Ilha ---------- */
function mundoIlha(M){
  const T=THREE,{L,mesh,box,Sd,inst,flat,ph,conif,leafy}=F;
  // terreno
  const N=255,W=7000,cx=700,cz=-1000,geo=new T.PlaneGeometry(W,W,N,N);geo.rotateX(-Math.PI/2);geo.translate(cx,0,cz);
  const land=(geo,far)=>{const p=geo.attributes.position,col=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),air=1-ss(0,120,Math.max(Math.abs(x-40)-170,Math.abs(z+750)-960,0));
      col.set(far?[.6,0,0]:[forest(x,z,y),air,y>5&&y<48&&x<520&&!air?1:0],i*3)}
    geo.setAttribute('color',new T.BufferAttribute(col,3));geo.computeVertexNormals()};
  {const p=geo.attributes.position,hd=new Uint8Array(256*256*4);for(let i=0;i<p.count;i++){const y=ground(p.getX(i),p.getZ(i));p.setY(i,y);hd[i*4]=clamp(-y/14,0,1)*255}
    const t=new T.DataTexture(hd,256,256,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;M.HT=t;M.HB=[cx-W/2,cz-W/2,W,0]}
  land(geo);
  const tm=F.solo();
  mesh(geo,tm).receiveShadow=true;
  for(const [x,z,r,h] of [[-6500,-6000,1900,520],[-8800,1500,1400,320],[2500,-11500,3400,980],[8200,6000,1800,460],[-2600,8600,1100,210]]){const g=new T.PlaneGeometry(r*2.4,r*2.4,48,48);g.rotateX(-Math.PI/2);const p=g.attributes.position;
    for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getZ(i),d=Math.hypot(a/r,b/r/.7)+(fbm(a/r*3+x,b/r*3)-.5)*.6;p.setY(i,-25+ss(1.05,.1,d)*h*(.35+1.3*fbm(a/r*4+x,b/r*4+z)))}land(g,1);mesh(g,tm,x,0,z)}
  flat(12,RL-60,ph(0x5a5b5c),60,-RL/2,.02,2);for(const z of [-60,-540,-RL+60])flat(50,12,ph(0x5a5b5c),41,z,.02,2);flat(52,190,ph(0x77766f),88,-540,.015,1);
  const yl=ph(0xd9a520);flat(.35,RL-70,yl,60,-RL/2,.03,4);for(const z of [-60,-540,-RL+60])flat(34,.35,ph(0xd9a520),43,z,.03,4);
  // aeródromo
  const wh=L(0xe6e3da),rd=L(0xb63a24),gl=Sd(0x18303a,.12,.3);M.vid=[gl];const corr=canvas(256,64,(c,w,h)=>{for(let i=0;i<w;i++){const v=205+Math.sin(i/256*Math.PI*64)*26;c.fillStyle=`rgb(${v},${v-2},${v-8})`;c.fillRect(i,0,1,h)}for(let i=0;i<40;i++){c.fillStyle='rgba(110,80,50,.10)';c.fillRect(hash(i,1)*w,0,2,hash(i,2)*h)}}),wall=L(0xffffff,{map:corr}),roof=L(0xc4574a,{map:corr,side:T.DoubleSide});
  for(const b of BOX.slice(0,2)){mesh(box(b[2],7,b[3]),wall,b[0],EL+3.5,b[1]);const o=mesh(new T.CylinderGeometry(b[3]/2,b[3]/2,b[2],28,1,false,0,Math.PI),roof,b[0],EL+7,b[1]);o.rotation.z=Math.PI/2;o.scale.x=.38;
    const d=mesh(box(.3,5.6,b[3]*.78),L(0x5c6a70,{map:corr}),b[0]-b[2]/2-.1,EL+2.8,b[1]);mesh(box(.34,1,b[3]*.7),gl,b[0]-b[2]/2-.12,EL+4.4,b[1])}
  mesh(box(7,5,14),wh,97,EL+2.5,-500);mesh(box(7.1,1.6,13),gl,97,EL+3,-500);
  mesh(new T.CylinderGeometry(2.3,3,18,16),wh,92,EL+9,-480);mesh(new T.CylinderGeometry(4.9,3.8,3.4,10),gl,92,EL+20,-480);mesh(new T.CylinderGeometry(5.5,5.3,.6,10),wh,92,EL+22,-480);mesh(new T.CylinderGeometry(4,4.3,.5,10),wh,92,EL+18.1,-480);mesh(new T.CylinderGeometry(.06,.06,5,5),rd,92,EL+24.6,-480);
  const A=[],B=[];for(let i=0;i<60000&&A.length+B.length<5600;i++){const x=-1600+hash(i,11)*4400,z=-2750+hash(i,12)*3500,y=ground(x,z);if(hash(i,14)>forest(x,z,y)+.012*(y>6&&y<200&&!(Math.abs(x-40)<240&&z<700&&z>-2300)))continue;(hash(i,15)<ss(20,150,y)*.75+.18?A:B).push([x,y-.4,z,.65+hash(i,13)*.75])}
  const cc=new T.Color();for(const [g,gl,l0,h,s] of [[conif,F.conifL,A,.33,.34],[leafy,F.leafyL,B,.25,.42]]){const mt=new T.MeshLambertMaterial({vertexColors:true}),gr={};l0.forEach(e=>{const k=Math.floor(e[0]/600)+','+Math.floor(e[2]/600);(gr[k]=gr[k]||[]).push(e)});
    for(const k in gr){const l=gr[k],o=inst(g,mt,l,(d,e)=>{d.position.set(e[0],e[1],e[2]);d.scale.set(e[3],e[3]*(.85+hash(e[0],e[2])*.35),e[3]);d.rotation.y=e[3]*40});
      l.forEach((e,i)=>{cc.setHSL(h+(hash(e[0],1)-.5)*.07,s+hash(e[2],2)*.12,.095+hash(e[2],1)*.055);o.setColorAt(i,cc)});[o.cx,o.cz]=k.split(',').map(q=>(+q+.5)*600);const ys=l.map(e=>e[1]);o.cy=(Math.min(...ys)+Math.max(...ys))/2;o.raio=430+(Math.max(...ys)-Math.min(...ys))/2;comLonge(o,gl,480);M.trees.push(o);M.blocos.push(o)}}M.alc=9000;
  // aldeia
  const ho=[];for(let i=0;i<900&&ho.length<130;i++){const x=-880+hash(i,21)*600,z=-1500+hash(i,22)*1000,y=ground(x,z);if(y>5&&forest(x,z,y)<.3)ho.push([x,y,z,.75+hash(i,23)*.5])}
  const fac=canvas(128,64,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#00000018';c.fillRect(0,h-8,w,8);for(let i=0;i<4;i++){c.fillStyle='#33434a';c.fillRect(12+i*30,18,13,18);c.fillStyle='#7a5a44';if(i==1)c.fillRect(42,18,13,42);c.fillStyle='#ffffff90';c.fillRect(12+i*30+6,18,1.5,18)}});
  const hs=inst(box(12,5,8),L(0xffffff,{map:fac}),ho,(d,e)=>{d.position.set(e[0],e[1]+2,e[2]);d.rotation.y=Math.floor(e[3]*7)*.5;d.scale.setScalar(e[3])});ho.forEach((e,i)=>hs.setColorAt(i,K([0xe9e2d2,0xd9c8a8,0xe4d3c4,0xc9cdc8][i%4])));
  const rg=new T.BufferGeometry(),q=[[-6.6,0,4.8],[6.6,0,4.8],[6.6,0,-4.8],[-6.6,0,-4.8],[-6,3.2,0],[6,3.2,0]],tri=[0,1,5,0,5,4,2,3,4,2,4,5,1,2,5,3,0,4].flatMap(i=>q[i]);rg.setAttribute('position',new T.Float32BufferAttribute(tri,3));rg.computeVertexNormals();
  const rs=inst(rg,L(0xffffff),ho,(d,e)=>{d.position.set(e[0],e[1]+2+2.45*e[3],e[2]);d.rotation.y=Math.floor(e[3]*7)*.5;d.scale.setScalar(e[3])});ho.forEach((e,i)=>rs.setColorAt(i,K([0xa3523a,0x8d4632,0xb56a48,0x6e5a50][i%4])));
  for(const [x,z,r] of [[80,-592,1.9],[80,-575,1.7]]){const o=AVM.leve.g.clone();o.visible=true;o.traverse(m=>{m.castShadow=false});o.position.set(x,EL+1.15,z);o.rotation.set(0,r,0);o.children.forEach(m=>{if(m.material&&m.material.opacity<.5)m.visible=false});alvo.add(o);if(!M.pk)BOX.push([x,z,9,7,2])}
}
