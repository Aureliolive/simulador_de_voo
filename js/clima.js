'use strict';
/* ---------- Clima ----------
   vis é a distância em que a névoa cobre 63% da vista, base e topo são a camada de nuvens em metros
   acima da pista, tur a turbulência, atr o atrito dos freios na pista molhada. */
const CLIMAS={
  lim:{nome:'Tempo aberto',vis:12500,cob:0,base:9e4,topo:9e4,tur:0,chuva:0,atr:1},
  chu:{nome:'Chuva',vis:5200,cob:1,base:330,topo:1100,tur:.6,chuva:.6,atr:.72},
  neb:{nome:'Neblina',vis:850,cob:.9,base:9e4,topo:150,tur:0,chuva:0,atr:.9},
  tem:{nome:'Temporal',vis:3300,cob:1,base:240,topo:1700,tur:1.35,chuva:1,atr:.62,raios:1}
};
let CL=CLIMAS.lim;const RAIO={t:6,f:0,som:-1};
const CH={}; // malhas da chuva, dos pingos no vidro e do teto de nuvens
function buildClima(){
  const T=THREE,N=2800,s=new Float32Array(N*6),e=new Float32Array(N*2);for(let i=0;i<N;i++){const q=[hash(i,301),hash(i,302),hash(i,303)];s.set(q,i*6);s.set(q,i*6+3);e[i*2+1]=1}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(s,3));g.setAttribute('fim',new T.BufferAttribute(e,1));
  CH.u={o:{value:new T.Vector3()},q:{value:new T.Vector3()},r:{value:new T.Vector3()},cor:{value:new T.Vector3(1,1,1)}};
  CH.chuva=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:CH.u,
    vertexShader:'attribute float fim;uniform vec3 o,q,r;varying float a;void main(){vec3 L=vec3(34.,26.,34.),p=mod(position*L+q-o,L)-L*.5;a=smoothstep(17.,6.,length(p))*smoothstep(1.2,3.,length(p))*(1.-fim*.7);gl_Position=projectionMatrix*viewMatrix*vec4(o+p+r*fim,1.);}',
    fragmentShader:'uniform vec3 cor;varying float a;void main(){gl_FragColor=vec4(cor,a*.62);}'}));CH.chuva.frustumCulled=false;CH.chuva.renderOrder=7;CH.chuva.visible=false;sc.add(CH.chuva);
  // pingos que sobem pelo para-brisa com a velocidade
  CH.v={t:{value:0},f:{value:0},vel:{value:0},cor:{value:new T.Vector3()}};
  CH.vidro=new T.Mesh(new T.PlaneGeometry(5.6,2.6),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:CH.v,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t,f,vel;uniform vec3 cor;varying vec2 p;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
      vec3 gotas(vec2 q,float n,float s){vec2 a=q*n;float c=floor(a.x),v=(.25+h(vec2(c,s)))*vel;a.y=a.y*.55-t*v;vec2 i=floor(a),u=fract(a)-.5;float r=h(i+s),k=fract(t*(.25+.4*r)+r*7.);vec2 o=vec2(h(i+s+3.)-.5,h(i+s+9.)-.5)*.55;vec2 d=(u-o)*vec2(1.,1.5-.5*vel);
        float z=(.10+.13*r)*smoothstep(0.,.15,k)*smoothstep(1.,.6,k)*step(1.-f,h(i+s+17.)),l=length(d),m=smoothstep(z,z*.72,l)*step(.02,z);float ra=smoothstep(.05,.0,abs(d.x))*smoothstep(0.,-.45,d.y)*smoothstep(-.75,-.1,d.y)*step(.02,z)*vel*.35;return vec3(d/max(z,.02)*m,max(m,ra));}
      void main(){vec3 g=gotas(p,9.,1.)+gotas(p+.37,17.,5.)*.8+gotas(p+.11,30.,11.)*.6;float m=clamp(g.z,0.,1.);if(m<.01)discard;float b=.55-.75*g.y+.25*smoothstep(.5,.2,length(g.xy-vec2(-.3,.4)));gl_FragColor=vec4(cor*clamp(b,.12,1.5),m*.55);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }`}));CH.vidro.position.set(0,.55,-1.34);CH.vidro.visible=false;cabSc.add(CH.vidro);
  // tapete de nuvens visto de cima
  CH.teto=new T.Mesh(new T.PlaneGeometry(60000,60000),new T.ShaderMaterial({transparent:true,uniforms:{NT:U.NT,ut:U.t,SK:U.SK,al:{value:1}},vertexShader:'varying vec3 W;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform sampler2D NT;uniform float ut,al;varying vec3 W;'+GL_SKY+`void main(){vec3 E=W-cameraPosition;float L=length(E);vec2 P=W.xz;float n=texture2D(NT,P/5200.+ut*.0004).b*.5+texture2D(NT,P/1500.-ut*.0006).b*.32+texture2D(NT,P/420.).b*.18,m=texture2D(NT,(P+SUND.xz*160.)/1500.-ut*.0006).b*.5+texture2D(NT,(P+SUND.xz*60.)/420.).b*.5;
      vec3 c=mix(SK[6]*1.05,SK[7]*.62,clamp(.12+n*1.25-(m-.5)*2.6,0.,1.));c=mix(c,hazeC(E/L),1.-exp(-pow(L/9000.,1.3)));gl_FragColor=vec4(c,al);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }`}));CH.teto.rotation.x=-Math.PI/2;CH.teto.renderOrder=4;CH.teto.visible=false;sc.add(CH.teto);
}
function mudarClima(k){CL=CLIMAS[k]||CLIMAS.lim;RAIO.t=5;RAIO.f=0;RAIO.som=-1;U.SK.value[8].set(12500,CL.cob*.95,CL.chuva);mudarHora(HORA);if(parts.nuvens)parts.nuvens.visible=CL.cob<.5}
/* chamado em cada quadro, com a posição da câmera */
function climaQuadro(dt,cp,dentro){
  const H=HORAS[HORA],h=cp[1]-EL,s=U.SK.value,nb=CL.base<9e3,k1=nb?ss(CL.base-45,CL.base+25,h):0,k2=CL.cob?ss(CL.topo-50,CL.topo+12,h):0;
  const lv=lerp(lerp(Math.log(CL.vis),Math.log(105),k1),Math.log(12500),k2),cob=CL.cob*(1-k2);let f=0;
  if(CL.raios&&!calm&&mode=='fly'){RAIO.t-=dt;if(RAIO.t<0){RAIO.t=8+Math.random()*13;RAIO.f=.8;RAIO.som=.8+Math.random()*2.6}RAIO.f*=Math.exp(-dt*5);f=RAIO.f}
  if(RAIO.som>0&&(RAIO.som-=dt)<=0)burst(75,2.8,1.6);
  const esc=CL.chuva*(1-k2);s[8].set(Math.exp(lv),cob,esc);H.sk[4].forEach((v,i)=>s[5].setComponent(i,v*(1-.96*cob)));H.sk[5].forEach((v,i)=>s[6].setComponent(i,v*(1+f*1.7)+(HORA=='dia'?0:f*.12)));
  sun.intensity=H.sol[1]*(1-.84*cob);ceuL.intensity=H.ceu[2]*(1-.18*cob)*(1-.38*esc)*(1+f*1.3);cabSun.intensity=H.cab[0]*(1-.8*cob);cabL_.intensity=H.cab[1]*(1-.1*cob)*(1+f*.5);luzU.vis.value=Math.min(15000,s[8].x*1.35);
  CH.teto.visible=k2>.01;if(CH.teto.visible){CH.teto.position.set(cp[0],EL+CL.topo-28,cp[2]);CH.teto.material.uniforms.al.value=k2}
  const ch=CL.chuva*(1-ss(CL.topo-200,CL.topo,h)),on=ch>.02&&mode!='menu'||ch>.02;CH.chuva.visible=on;CH.vidro.visible=on&&dentro;
  if(on){const t=performance.now()/1000,u=CH.u,w=[wind[0]*1.3,-9.5,wind[2]*1.3];u.o.value.set(...cp);u.q.value.set((w[0]*t)%34,(w[1]*t)%26,(w[2]*t)%34);const v=mode=='fly'?S.v:[0,0,0];u.r.value.set(...w.map((a,i)=>(a-v[i])*.026));const g=s[6];u.cor.value.set(.62+g.x*.5,.64+g.y*.5,.68+g.z*.5).multiplyScalar(HORA=='noite'?.35:1);CH.chuva.geometry.setDrawRange(0,(LEVE?900:2800)*2*ch);
    if(dentro){const q=CH.v;q.t.value=t%600;q.f.value=.25+.55*ch;q.vel.value=clamp(S.ias/60,.05,1.2);q.cor.value.set(g.x+.05,g.y+.05,g.z+.05).multiplyScalar(1.25)}}
}
// rajadas da turbulência, somadas ao vento
const turb=(t,agl)=>{const k=CL.tur*clamp(agl/50,0,1);return k?[k*1.5*Math.sin(t*.83+1),k*(1.25*Math.sin(t*1.17)+.9*Math.sin(t*2.31+2)),k*1.2*Math.sin(t*1.03+4)]:null};
