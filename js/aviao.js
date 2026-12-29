'use strict';
/* ---------- Modelos dos aviões ----------
   Desenhos próprios, sem marca. A fuselagem nasce de secções; as asas, de perfis;
   janelas, portas e pintura são calculadas no sombreador e seguem a forma do casco. */
// casco: secções [z, meia largura, topo, fundo, altura da parte mais larga, curva de cima, curva de baixo]
function casco(E,n=56,sub=7){
  const T=THREE,v=[],ix=[],ss=[],N=E.length;
  const mm=(x,y)=>x*y<=0?0:2*x*y/(x+y);
  for(let k=0;k<N-1;k++){const b=E[k],c=E[k+1],h=c[0]-b[0];for(let j=0;j<sub;j++){const t=j/sub,t2=t*t,t3=t2*t,r=[b[0]+h*t];
    for(let q=1;q<7;q++){const f=(e,d)=>e[q]??d,B=f(b,q==4?0:1),C=f(c,q==4?0:1),sg=(C-B)/h,m0=k?mm((B-f(E[k-1],q==4?0:1))/(b[0]-E[k-1][0]),sg):sg,m1=k<N-2?mm(sg,(f(E[k+2],q==4?0:1)-C)/(E[k+2][0]-c[0])):sg;r[q]=(2*t3-3*t2+1)*B+(t3-2*t2+t)*h*m0+(-2*t3+3*t2)*C+(t3-t2)*h*m1}ss.push(r)}}
  {const e=E[N-1];ss.push([e[0],e[1],e[2],e[3],e[4]??0,e[5]??1,e[6]??1])}
  for(const [z,w,a,b,y,eu,ed] of ss)for(let i=0;i<n;i++){const an=i/n*2*Math.PI,c=Math.cos(an),s=Math.sin(an),e=s>=0?eu:ed;v.push(Math.sign(c)*Math.abs(c)**e*w,s>=0?y+(a-y)*s**e:y-(y-b)*(-s)**e,z)}
  const M=ss.length;for(let k=0;k<M-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
  for(let i=1;i<n-1;i++){ix.push(0,i+1,i);ix.push((M-1)*n,(M-1)*n+i,(M-1)*n+i+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
// superfície a partir de linhas de pontos [x,y,z,u,v]; inv troca o lado de fora
function malha(R,inv){
  const T=THREE,p=[],uv=[],ix=[],n=R[0].length;for(const r of R)for(const q of r){p.push(q[0],q[1],q[2]);uv.push(q[3],q[4])}
  for(let k=0;k<R.length-1;k++)for(let i=0;i<n-1;i++){const a=k*n+i,b=a+1,c=a+n,d=c+1;inv?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c)}
  for(const [k,f] of [[0,!inv],[R.length-1,!!inv]]){const o=p.length/3;for(const q of R[k]){p.push(q[0],q[1],q[2]);uv.push(q[3],q[4])}for(let i=1;i<n-1;i++)f?ix.push(o,o+i+1,o+i):ix.push(o,o+i,o+i+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('P0',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
/* asa: linhas [x, y, z do bordo de ataque, corda, espessura relativa, inclinação da secção em graus, corte atrás] */
const espes=x=>5*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4),curva=x=>.07*x*(1-x);
function ponto(L,x,lado,s,v,cam){const [X,Y,Z,c,t,g=0]=L,h=(lado*espes(x)*t+(cam?curva(x):0))*c,a=g*D;return[s*(X-Math.sin(a)*h),Y+Math.cos(a)*h,Z+x*c,.5-lado*.5*x,v]}
function asa(S,s=1,cam=1){
  const N=16,R=S.map((L,k)=>{const f=L[6]??1,v=k/(S.length-1),r=[];for(let i=N;i>0;i--){const x=f*(1-Math.cos(i/N*Math.PI/2));r.push(ponto(L,x,1,s,L[7]??v,cam))}for(let i=0;i<=N;i++){const x=f*(1-Math.cos(i/N*Math.PI/2));r.push(ponto(L,x,-1,s,L[7]??v,cam))}r.push(r[0].slice());return r});return malha(R,s>0);
}
// secção da asa na estação e (primeira coluna crescente em x, ou em y para a deriva)
function estacao(S,e,q=0){let k=0;while(k<S.length-2&&e>S[k+1][q])k++;const a=S[k],b=S[k+1],t=(e-a[q])/(b[q]-a[q]);return[0,1,2,3,4,5].map(i=>(a[i]||0)+((b[i]||0)-(a[i]||0))*t)}
// superfície móvel: a parte de trás do perfil, presa num eixo que acompanha a linha de articulação
function movel(A,B,f,s,m,pai,cam=1,vert=0){
  const T=THREE,N=7,lin=(L,v)=>{const r=[];for(let i=0;i<=N;i++)r.push(ponto(L,1-(1-f)*i/N,1,s,v,cam));const a=ponto(L,f,1,s,v,cam),b=ponto(L,f,-1,s,v,cam),h=Math.hypot(a[0]-b[0],a[1]-b[1])/2;for(let i=1;i<6;i++){const w=i/6*Math.PI,k=(1-Math.cos(w))/2;r.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]-Math.sin(w)*h*.8,.5,v])}for(let i=N;i>=0;i--)r.push(ponto(L,1-(1-f)*i/N,-1,s,v,cam));return r};
  const mid=L=>{const a=ponto(L,f,1,s,0,cam),b=ponto(L,f,-1,s,0,cam);return new T.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,a[2])},P=mid(A),Q=mid(B),g=malha([lin(A,A[7]??0),lin(B,B[7]??1)],s>0),o=new T.Group(),d=Q.clone().sub(P).normalize();if(!vert&&d.x<0)d.negate();
  o.position.copy(P);o.quaternion.setFromUnitVectors(vert?new T.Vector3(0,1,0):new T.Vector3(1,0,0),d);o.updateMatrix();g.applyMatrix4(o.matrix.clone().invert());pai.add(o);const e=new T.Mesh(g,m);o.add(e);return e;
}
/* pintura no sombreador: P é a posição no avião, RG a rugosidade, ME o metal */
const GL_PINTA=`
float smx(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float ld(vec2 p,vec2 a,vec2 b){vec2 d=normalize(b-a);return dot(p-a,vec2(d.y,-d.x));}
float qd(vec2 p,vec2 a,vec2 b,vec2 c,vec2 d,float k){return smx(smx(ld(p,a,b),ld(p,b,c),k),smx(ld(p,c,d),ld(p,d,a),k),k);}
float bx(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float dn(float d){float w=fwidth(d);return 1.-smoothstep(-w,w,d);}
float tr(float d,float e){float w=fwidth(d);return (1.-smoothstep(e,e+w*1.5,abs(d)))*min(1.,e*2./max(w,1e-5));}
`;
function tinge(m,cor,ex={}){
  const u={...ex};delete u.P0;patch(m,['#include <color_fragment>\nfloat RG=roughness,ME=metalness;{vec3 P=vWP;float X=abs(P.x);vec3 C=diffuseColor.rgb;\n'+cor+'\ndiffuseColor.rgb=C;}'],1,u);const f=m.onBeforeCompile;
  m.onBeforeCompile=s=>{f(s);if(ex.P0){s.vertexShader='attribute vec3 P0;\n'+s.vertexShader.replace('vWP=position','vWP=P0')}s.fragmentShader=(ex.LT?'uniform sampler2D LT;':'')+GL_PINTA+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=RG;').replace('#include <metalnessmap_fragment>','float metalnessFactor=ME;')};
  m.extensions={derivatives:true};const k=m.customProgramCacheKey;m.customProgramCacheKey=()=>k()+(ex.P0?'P0':'');return m;
}
const letreiro=(t,w,h)=>canvas(w,h,(c)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font=`italic 700 ${h*.86}px "Barlow Semi Condensed",Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,h*.54,w*.96)});
// luz de baixo mais escura, poeira leve e juntas das chapas
const GL_CHAPA=`C*=mix(.60,1.,smoothstep(-.95,.25,normalize(vWN).y));C*=.94+.10*texture2D(NT,P.zy*.31+P.x*.2).b;`;
const VL={ // vidros do avião a hélice, em (z,y): distância negativa = vidro
 fn:`float vidros(vec3 P){float X=abs(P.x);vec2 q=P.zy;
  float pv=ld(q,vec2(-1.04,.315),vec2(-.30,.80));float w=smx(pv+.025,smx(.515-P.y,P.y-.905,.05),.05);w=max(w,P.z+.22);
  float d=qd(q,vec2(-.78,.40),vec2(.34,.36),vec2(.38,.80),vec2(-.18,.80),.10);
  float e=qd(q,vec2(.52,.36),vec2(1.36,.38),vec2(1.02,.79),vec2(.50,.80),.10);
  float r=smx(ld(q,vec2(1.02,.86),vec2(2.02,.42))+.0,smx(.545-P.y,1.16-P.z,.05),.05);r=max(r,X-.40);
  return min(min(w,r),X>.25?min(d,e):1.);}
`};
function luzinha(mesh,c,x,y,z,r,p){return mesh(new THREE.SphereGeometry(r,10,8),new THREE.MeshBasicMaterial({color:K(c),toneMapped:false,fog:false}),x,y,z,p)}
/* ---------- Monomotor de asa alta ---------- */
function buildPlane(L,mesh,box,Sd,k='leve'){ // k: leve ou digital, com pintura, hélice e rodas próprias
  const T=THREE,dg=k=='digital',c1=dg?'vec3(.030,.034,.040)':'vec3(.010,.030,.095)',c2=dg?'vec3(.72,.16,.012)':'vec3(.55,.018,.012)';plane=new T.Group();plane.rotation.order='YXZ';sc.add(plane);const g0=plane,add=(g,m,x=0,y=0,z=0,p=g0)=>mesh(g,m,x,y,z,p);
  const dk=Sd(0x17191b,.8),pn=Sd(0x141516,.92),met=Sd(0xc4c9cc,.24,1),est=Sd(dg?0xb79c74:0x8a5a3a,.75),bege=Sd(0x9a9284,.85),LT={value:letreiro(dg?'SIM-72':'SIM-36',512,128)};
  const tinta=v=>{const m=tinge(Sd(0xd9d8d3,.24,0,{envMapIntensity:.55,side:v?T.DoubleSide:T.FrontSide}),`
    float D0=${v?'vidros(P)':'1.'};if(D0<-.004)discard;
    float s=smoothstep(-.6,4.6,P.z),yb=-.20+.60*s*s*(3.-2.*s)-.05*smoothstep(-1.2,-2.4,P.z),e=${dg?'1.55+.55*P.y-P.z':'P.y-yb'};
    e=smx(e,-1.,.01);e=min(e,(P.z+2.27-.10*P.y)*1.);C=mix(C,${c2},dn(abs(e-.065)-.018));C=mix(C,${c1},dn(e));
    {vec2 u=vec2((P.x>0.?-1.:1.)*(P.z-2.36)/1.02+.5,(P.y+.005)/.225+.5);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&X>.1)C=mix(C,vec3(.80),texture2D(LT,u).r);}
    float l=0.;l=max(l,tr(P.z+1.07,.004));l=max(l,tr(P.z-1.62,.003)*.7);l=max(l,tr(P.z-2.95,.003)*.7);l=max(l,tr(P.z-3.9,.003)*.7);
    if(X>.3){l=max(l,tr(qd(P.zy,vec2(-.86,-.36),vec2(.44,-.36),vec2(.44,.85),vec2(-.20,.85),.10),.0045));if(P.z<-1.07)l=max(l,tr(P.y+.02,.003)*.8);l=max(l,dn(bx(P.zy,vec2(.30,.20),vec2(.055,.012),.01)));}
    C*=1.-.62*l;
    ${v?'C=mix(C,vec3(.02),dn(D0-.022));RG=mix(RG,.7,dn(D0-.022));':''}
    if(P.z<-2.2){float a=smx(bx(vec2(X,P.y-.10*X),vec2(.235,.030),vec2(.115,.070),.06),.165-length(P.xy+vec2(0.,.01)),.02);C=mix(C,vec3(.003),dn(a));C*=mix(1.,.55,dn(a-.012));RG=mix(RG,1.,dn(a));}
    ${GL_CHAPA}
    if(P.y<-.3)C*=1.-.35*smoothstep(-2.2,-1.,P.z)*smoothstep(2.6,-.6,P.z)*(1.-smoothstep(.05,.22,abs(P.x-.12)));
    if(!gl_FrontFacing){C=vec3(.20,.18,.155);RG=.95;}`,{LT}),f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('void main()',VL.fn+'void main()').replace('float smx','\nfloat smx')};return m};
  const E=[[-2.47,.16,.12,-.17,-.02,.95,.95],[-2.45,.27,.185,-.27,-.03,.88,.86],[-2.36,.365,.245,-.36,-.03,.82,.8],[-2.1,.45,.32,-.445,-.03,.77,.76],[-1.6,.52,.405,-.51,-.02,.70,.74],[-1.12,.555,.485,-.545,0,.62,.74],[-1.02,.558,.52,-.55,0,.58,.74],[-.8,.56,.66,-.55,.02,.52,.74],[-.55,.56,.82,-.55,.04,.48,.74],[-.32,.56,.925,-.55,.05,.46,.74],[0,.56,.955,-.55,.05,.46,.74],[.8,.55,.95,-.53,.05,.47,.74],[1.12,.53,.885,-.505,.05,.52,.75],[1.5,.475,.735,-.455,.05,.6,.78],[1.95,.40,.585,-.375,.06,.72,.82],[2.5,.315,.50,-.265,.09,.84,.88],[3.4,.20,.43,-.075,.15,.92,.94],[4.3,.10,.37,.10,.23,1,1],[4.72,.045,.33,.20,.27,1,1]];
  parts.body=[];const keep=o=>{parts.body.push(o);return o};
  keep(add(casco(E,72,8),tinta(1)));parts.cowl=add(casco([...E.slice(0,6),[-.75,.555,.5,-.55,0,.62,.74]],64,8),tinta(0));parts.cowl.visible=false;
  // vidros verdadeiros, com reflexo mais forte de raspão
  {const m=tinge(Sd(0x0c1416,.04,.1,{transparent:true,depthWrite:false,envMapIntensity:1.3}),`if(vidros(P)>.004)discard;float fz=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.);diffuseColor.a=.30+.6*fz;`),f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('void main()',VL.fn+'void main()')};parts.glass=add(casco(E,72,8),m)}
  // interior visto de fora: piso, painel, bancos e piloto
  keep(add(box(.90,.04,1.6),dk,0,-.30,-.05));keep(add(box(1.0,.62,.10),dk,0,.17,-.92));{const p=add(box(1.02,.05,.34),pn,0,.485,-.84);p.scale.x=.9;keep(p)}
  for(const [x,z] of [[-.25,.12],[.25,.12],[-.25,.92],[.25,.92]]){const a=keep(add(box(.42,.13,.44),est,x,-.10,z)),b=keep(add(casco([[-.05,.19,.26,-.26,0,.5,.5],[.0,.21,.29,-.28,0,.5,.5],[.06,.19,.26,-.26,0,.5,.5]],24,3),est,x,.20,z+.24));b.rotation.x=.16;keep(add(box(.2,.11,.06),est,x,.55,z+.30))}
  {const cam=Sd(0xc9d2da,.9),pel=Sd(0x8f5a3c,.7),t=keep(add(new T.SphereGeometry(.17,18,14),cam,-.25,.20,.17));t.scale.set(1.15,1.5,.75);const h=keep(add(new T.SphereGeometry(.098,20,16),pel,-.25,.60,.13));h.scale.set(.85,1.12,.98);const cb=keep(add(new T.SphereGeometry(.104,18,10,0,7,0,1.5),dk,-.25,.625,.142));cb.scale.set(.9,1.02,1);
    const ar=keep(add(new T.TorusGeometry(.115,.011,8,20,Math.PI),pn,-.25,.62,.13));ar.scale.y=1.08;for(const s of [-1,1]){const f=keep(add(new T.CylinderGeometry(.036,.036,.032,14),pn,-.25+s*.098,.60,.13));f.rotation.z=Math.PI/2;const b=keep(add(new T.CylinderGeometry(.035,.042,.36,10),cam,-.25+s*.19,.17,-.02));b.rotation.x=1.05}}
  // asa com ponta afilada, flaps e ailerons embutidos
  const asaP=c=>tinge(Sd(0xd6d5d0,.28,0,{envMapIntensity:.5}),c+GL_CHAPA,{P0:1}),wm=asaP(`float d=5.02-X+(P.z+.1)*.10;C=mix(C,${c2},dn(abs(d-.075)-.024));C=mix(C,${c1},dn(d));
    float l=tr(fract(X/.62)-.5,.0035)*.45;l=max(l,.7*tr(P.z+.33-.06*max(X-2.62,0.),.0025));l=max(l,.5*dn(length(vec2(X-1.15,P.z+.12))-.045)*step(1.05,P.y));C*=1.-.5*l;
    C*=mix(.86,1.,smoothstep(-.60,-.50,P.z-.07*max(X-2.62,0.)));`);
  const W0=[[0,.985,-.60,1.62,.135,0],[2.62,1.045,-.60,1.62,.135,1.5],dg?[5.12,1.115,-.49,1.26,.125,1.6]:[5.12,1.105,-.42,1.13,.125,1.5]],F1=.74,vv=x=>x/5.42;
  const br0=Sd(0xd0cfca,.3,0,{envMapIntensity:.45});parts.wing=[];parts.fl=[];parts.ai=[];const lin=(x,f=1)=>{const r=estacao(W0,x);r[6]=f;r[7]=vv(x);return r};
  for(const s of [-1,1]){const R=[lin(0),lin(.60),lin(.601,F1),lin(1.6,F1),lin(2.62,F1),lin(3.8,F1),lin(4.90,F1),lin(4.901),lin(5.12)];for(const [a,k,t,dy] of [[.09,.965,.12,.004],[.17,.88,.105,.012],[.235,.72,.085,.022],[.275,.50,.06,.032],[.295,.24,.03,.04]]){const b=lin(5.12);b[0]+=a;b[1]+=dy;b[2]+=b[3]*(1-k)*.55;b[3]*=k;b[4]=t;b[7]=vv(5.12+a);R.push(b)}
    parts.wing.push(add(asa(R,s),wm));parts.fl.push(movel(lin(.605),lin(2.615),F1,s,wm,g0));parts.ai.push(movel(lin(2.63),lin(4.895),F1,s,wm,g0));
    // montante, trem e pneus
    add(asa([[.50,-.36,-.30,.17,.34,32,1],[2.50,.93,-.26,.15,.34,32,1]],s,0),br0);{const j=add(new T.SphereGeometry(.07,14,10),br0,s*2.5,.935,-.18);j.scale.set(1.5,.5,1.6)}
    add(asa([[.26,-.47,.33,.24,.22,-24,1],[.75,-.66,.38,.17,.22,-24,1],[1.24,-.85,.42,.12,.24,-20,1]],s,0),br0)}
  const roda=(x,y,z,r,l,p=g0)=>{const o=add(new T.TorusGeometry(r-l*.5,l*.5,14,30),pn,x,y,z,p);o.rotation.y=Math.PI/2;o.scale.z=1.05;const c=add(new T.CylinderGeometry(r*.56,r*.56,l*.72,22),met,x,y,z,p);c.rotation.z=Math.PI/2},pol=[[-.40,.012,.012,-.02,0],[-.36,.055,.07,-.055,0],[-.25,.095,.135,-.085,0],[-.08,.112,.165,-.09,.02],[.12,.10,.145,-.075,.03],[.34,.055,.095,-.01,.045],[.52,.010,.062,.045,.053]];
  const po=tinge(Sd(0xd9d8d3,.24,0,{envMapIntensity:.55}),`C=mix(C,${c1},dn(P.y-.02-P.z*.10));C=mix(C,${c2},dn(abs(P.y-.045-P.z*.10)-.009));${GL_CHAPA}`);
  for(const g of AVIOES.leve.gear){const n=g[0]==0,r=n?.185:.205;roda(g[0],g[1]+r+.065,-g[2],r,.12);if(dg&&!n)continue;const f=add(casco(pol,28,5),po,g[0],g[1]+r+.082,-g[2]);f.scale.set(n?.88:.95,.88,n?.86:.92)}
  {const p=add(new T.CylinderGeometry(.032,.032,.42,14),met,0,-.64,-1.20);p.rotation.x=.16;for(const s of [-1,1])add(box(.018,.24,.05),met,s*.088,-.82,-1.15);add(box(.19,.03,.06),met,0,-.70,-1.17);const e=add(new T.CylinderGeometry(.028,.028,.26,14),Sd(0x5a4e46,.5,.8),.16,-.56,-1.52);e.rotation.x=-.75}
  // cauda
  const cm1=asaP(`float l=tr(fract(X/.42)-.5,.004)*.4;C*=1.-.5*l;`),cm2=asaP(`float d=P.y-1.62+(P.z-4.2)*.55;C=${c1};C=mix(C,vec3(.68,.68,.66),dn(abs(d)-.085));C=mix(C,${c2},dn(abs(d+.165)-.035));C*=1.-.35*tr(fract(P.y/.38)-.5,.005);`);
  const H0=[[0,.33,3.80,1.02,.10,0],[1.62,.33,4.00,.68,.095,0]],V0=[[0,.28,2.35,2.42,.045,90],[0,.46,3.10,1.70,.065,90],[0,.66,3.55,1.29,.085,90],[0,1.80,4.24,.74,.085,90]],hl=(x,f=1)=>{const r=estacao(H0,x);r[6]=f;r[7]=x/1.75;return r},vl=(y,f=1)=>{const r=estacao(V0,y,1);r[6]=f;r[7]=(y-.28)/1.6;return r},ft=x=>(4.40-estacao(H0,x)[2])/estacao(H0,x)[3];
  parts.el=[];for(const s of [-1,1]){add(asa([hl(0,ft(0)),hl(1.54,ft(1.54)),hl(1.541),hl(1.62),(()=>{const r=hl(1.62);r[0]+=.08;r[2]+=.14;r[3]*=.62;r[4]=.06;return r})(),(()=>{const r=hl(1.62);r[0]+=.11;r[2]+=.28;r[3]*=.25;r[4]=.03;return r})()],s,0),cm1);const f=.59,a=hl(.05),b=hl(1.53);parts.el.push(movel(a,b,f,s,cm1,g0,0))}
  add(asa([V0[0].concat(1,0),vl(.46),vl(.66),vl(.661,.62),vl(1.70,.62),vl(1.701),vl(1.80),(()=>{const r=vl(1.80);r[1]+=.05;r[2]+=.10;r[3]*=.72;r[4]=.05;return r})(),(()=>{const r=vl(1.80);r[1]+=.075;r[2]+=.24;r[3]*=.3;r[4]=.03;return r})()],1,0),cm2);parts.ru=movel(vl(.662),vl(1.699),.62,1,cm2,g0,0,1);
  // hélice de duas pás torcidas, com cone pontudo
  parts.prop=new T.Group();parts.prop.position.set(0,-.01,-2.56);g0.add(parts.prop);const pa=Sd(0x2a2d30,.45,.3),pt=Sd(0xe6e6e2,.5);
  const np=dg?3:2;for(let s=0;s<np;s++){const pas=(r0,r1,m)=>{const R=[];for(let k=0;k<=8;k++){const r=r0+(r1-r0)*k/8,u=r/.96,w=.055+.075*Math.sin(Math.min(1,u*1.25)*2.1)-.055*Math.max(0,u-.88)/.12,a=.95-.62*u,e=.020*(1-.75*u),c=Math.cos(a),q=Math.sin(a),l=[];for(let i=0;i<=16;i++){const t=i/16*2*Math.PI,x=Math.cos(t)*w,y=Math.sin(t)*e;l.push([x*c-y*q,r,x*q+y*c,0,0])}R.push(l)}const o=add(malha(R,true),m,0,0,0,parts.prop);o.rotation.z=s*2*Math.PI/np};pas(.08,.87,pa);pas(.87,.96,pt)}
  {const p=[];for(let i=0;i<=20;i++){const t=i/20;p.push(new T.Vector2(.165*Math.pow(t,.62)+1e-4,t*.36))}const g=new T.LatheGeometry(p,32);g.rotateX(Math.PI/2);add(g,Sd(dg?0x24282c:0x0c1a3e,.2,.1,{envMapIntensity:.6}),0,0,-.26,parts.prop)}
  const dt=canvas(256,256,c=>{for(let i=0;i<360;i++){const a=i*D,k=.05+.13*Math.abs(Math.sin(a+.6))**4;c.strokeStyle=`rgba(24,25,28,${k})`;c.lineWidth=2.6;c.beginPath();c.moveTo(128+Math.cos(a)*24,128+Math.sin(a)*24);c.lineTo(128+Math.cos(a)*122,128+Math.sin(a)*122);c.stroke()}c.strokeStyle='rgba(235,235,230,.10)';c.lineWidth=7;c.beginPath();c.arc(128,128,121,0,7);c.stroke()});
  parts.disc=add(new T.CircleGeometry(.97,48),new T.MeshBasicMaterial({map:dt,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false}),0,-.01,-2.55);
  // luzes, antenas e tubo de pitot
  luzinha(mesh,0xff2a1a,-5.36,1.13,-.10,.032,g0);luzinha(mesh,0x22e06a,5.36,1.13,-.10,.032,g0);parts.bcn=luzinha(mesh,0xff3a2a,0,1.90,4.62,.045,g0);
  for(const z of [.35,1.0]){const a=add(box(.012,.22,.07),bege,0,1.18,z);a.rotation.x=.3}{const p=add(new T.CylinderGeometry(.009,.009,.26,8),met,-2.9,.90,-.60);p.rotation.x=Math.PI/2}
  if(!dg)buildCabin((c,r)=>patch(Sd(c,r??.75,0,{envMapIntensity:.55}),['#include <color_fragment>\n{vec3 q=abs(vWN);vec2 g=q.x>.6?vWP.zy:q.y>.6?vWP.xz:vWP.xy;diffuseColor.rgb*=.86+.28*texture2D(NT,g*2.6).a;}'],1),mesh,box,Sd);
  g0.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=o.receiveShadow=true});
  guardarAviao(k);
}
/* Troca de aeronave: guarda e repõe as peças móveis de cada modelo */
const AVM={},PECAS=['body','cowl','glass','wing','fl','ai','el','ru','prop','disc','bcn','trem','fan'];
function guardarAviao(k){const p={};for(const n of PECAS)p[n]=parts[n];AVM[k]={g:plane,p}}
function usarAviao(k){AV=AVIOES[k];for(const n in AVM)AVM[n].g.visible=n==k;plane=AVM[k].g;Object.assign(parts,AVM[k].p);face=null;const s=AV.jato?26:11;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s});sun.shadow.camera.updateProjectionMatrix();rng=AV.jato?2:1}
/* ---------- Jato bimotor ---------- */
function buildJato(L,mesh,box,Sd){
  const T=THREE;plane=new T.Group();plane.rotation.order='YXZ';sc.add(plane);const g0=plane,add=(g,m,x=0,y=0,z=0,p=g0)=>mesh(g,m,x,y,z,p);
  const br=tinge(Sd(0xd6d6d2,.24,0,{envMapIntensity:.55}),GL_CHAPA),tq=Sd(0x07524f,.24,0,{envMapIntensity:.6}),cz=tinge(Sd(0xa9afb3,.34,.1,{envMapIntensity:.5}),GL_CHAPA),dk=Sd(0x131517,.8),pn=Sd(0x141516,.92),met=Sd(0xcdd1d4,.16,1),aco=Sd(0x7e868b,.35,.9),LT={value:letreiro('PISTA 36',1024,160)};
  // fuselagem: nariz com para-brisas inclinado, tubo redondo e cauda que sobe
  const E=[[-17.2,.015,-.50,-.53,-.515],[-17.17,.20,-.31,-.70,-.51],[-17.05,.42,-.11,-.90,-.50],[-16.8,.68,.12,-1.11,-.47],[-16.4,.95,.36,-1.31,-.42],[-15.9,1.19,.60,-1.49,-.36],[-15.5,1.35,.83,-1.60,-.30],[-15.0,1.51,1.16,-1.70,-.23],[-14.5,1.64,1.44,-1.78,-.16],[-13.9,1.76,1.66,-1.86,-.10],[-13,1.87,1.83,-1.93,-.04],[-11.6,1.945,1.94,-1.97,0],[-10,1.95,1.95,-1.98,0],[7,1.95,1.95,-1.98,0],[9.5,1.90,1.95,-1.80,.08],[12,1.70,1.93,-1.33,.28],[15,1.30,1.86,-.52,.66],[18,.76,1.70,.36,1.02],[19.8,.38,1.52,.86,1.19],[20.6,.14,1.38,1.08,1.23]];
  add(casco(E,80,8),tinge(Sd(0xd6d6d2,.24,0,{envMapIntensity:.55}),`
    float l=0.,cz=P.z;
    // cauda pintada que desce para a barriga
    float f=P.z-(4.6+7.2*pow(clamp((P.y+2.)/4.,0.,1.),1.35));C=mix(C,vec3(.62,.105,.022),dn(abs(f+.62)-.24));C=mix(C,vec3(.006,.085,.082),dn(-f));
    C=mix(C,vec3(.36,.38,.40),dn(P.y+1.18)*(1.-dn(-f-1.05)));
    {vec2 u=vec2((P.x>0.?-1.:1.)*(P.z+7.6)/5.6+.5,(P.y-1.17)/.86+.5);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&X>.5)C=mix(C,vec3(.006,.085,.082),texture2D(LT,u).r);}
    // portas, saídas sobre a asa, porões e juntas
    vec2 q=P.zy;if(X>.6){float d=min(bx(q,vec2(-12.75,.02),vec2(.42,.95),.16),bx(q,vec2(10.3,.25),vec2(.38,.88),.16));d=min(d,min(bx(q,vec2(-1.35,.33),vec2(.27,.50),.12),bx(q,vec2(-.29,.33),vec2(.27,.50),.12)));if(P.x>0.)d=min(d,min(bx(q,vec2(-8.2,-1.0),vec2(.9,.52),.1),bx(q,vec2(6.4,-1.0),vec2(.8,.5),.1)));l=max(l,tr(d,.013));}
    l=max(l,.38*tr(fract(P.z/2.65)-.5,.0035));l=max(l,.3*tr(P.y+.62,.006)*step(-14.,P.z)*step(P.z,12.));l=max(l,.55*tr(P.z+16.35,.007));C*=1.-.6*l;
    // janelas dos passageiros
    if(X>1.&&P.z>-11.75&&P.z<9.3){float z=P.z+11.6,i=floor(z/.533+.5),d=bx(vec2(z-i*.533,P.y),vec2(0.,.50),vec2(.115,.17),.105);if(i>=0.&&i<39.){C=mix(C,vec3(.50,.51,.52),dn(d-.035));float v=dn(d),h=fract(sin(i*12.9+(P.x>0.?3.:0.))*437.5);C=mix(C,mix(vec3(.012,.016,.02),vec3(.30,.29,.27),step(.80,h)*step(.46+.2*h-.1,P.y)),v);RG=mix(RG,.12,v);totalEmissiveRadiance+=vec3(1.,.72,.42)*v*SK[4].x*(h>.22?.75:.06);}}
    // para-brisas de seis vidros: ângulo em planta à volta da cabine e altura
    if(P.z<-12.9&&P.y>.3){float a=atan(X,max(-(P.z+13.75),-.3)),A=a*1.55;vec2 w=vec2(A,P.y);
      float g1=qd(w,vec2(.035,.71),vec2(.74,.655),vec2(.66,1.245),vec2(.035,1.30),.05),g2=qd(w,vec2(.80,.65),vec2(1.52,.66),vec2(1.38,1.215),vec2(.72,1.24),.05),g3=qd(w,vec2(1.58,.665),vec2(2.22,.80),vec2(2.02,1.13),vec2(1.44,1.21),.07),g=min(g1,min(g2,g3));
      C=mix(C,vec3(.10,.105,.11),dn(g-.045));RG=mix(RG,.5,dn(g-.045));float v=dn(g);C=mix(C,vec3(.010,.015,.020)+vec3(.02,.03,.035)*smoothstep(.7,1.2,P.y),v);RG=mix(RG,.05,v);ME=mix(ME,.35,v);totalEmissiveRadiance+=vec3(.30,.42,.50)*v*SK[4].x*.05*smoothstep(1.15,.7,P.y);}
    ${GL_CHAPA}`,{LT}));
  // carenagem entre a asa e o casco
  add(casco([[-6.2,.10,-1.80,-1.90,-1.85],[-5.2,1.35,-1.05,-2.08,-1.55],[-3.6,2.02,-.72,-2.24,-1.35],[0,2.14,-.66,-2.28,-1.3],[3.4,2.06,-.74,-2.24,-1.32],[5.6,1.45,-1.05,-2.08,-1.5],[7.0,.10,-1.80,-1.92,-1.86]],48,7),cz);
  // asas: caixa cinzenta, bordo de ataque metálico, spoilers e linhas
  const mpA=canvas(1024,1024,(c,W,H)=>{c.fillStyle='#c3c7c9';c.fillRect(0,0,W,H);c.fillStyle='#9aa1a6';c.fillRect(.14*W,H*.10,.28*W,H*.9);c.fillStyle='#e4e6e7';c.fillRect(.425*W,0,.15*W,H);c.strokeStyle='rgba(30,34,38,.55)';c.lineWidth=2.2;for(const u of [.14,.425,.575,.86]){c.beginPath();c.moveTo(u*W,0);c.lineTo(u*W,H);c.stroke()}
    c.lineWidth=1.6;for(const y of [.18,.34,.5,.66,.82]){c.beginPath();c.moveTo(.42*W,H*y);c.lineTo(.58*W,H*y);c.stroke()}for(let i=0;i<5;i++){c.strokeStyle='rgba(30,34,38,.5)';c.strokeRect(.15*W,H*(.40+i*.085),.075*W,H*.08)}for(let i=1;i<12;i++){c.strokeStyle='rgba(30,34,38,.16)';c.beginPath();c.moveTo(0,i/12*H);c.lineTo(W,i/12*H);c.stroke()}});
  const wm=Sd(0xffffff,.32,.05,{envMapIntensity:.45});wm.map=mpA;
  const W0=[[.8,-1.30,-4.3,8.1,.135,4],[5.7,-.93,-1.15,4.85,.118,5],[16.0,-.02,4.95,1.72,.105,5]],F1=.74,lin=(x,f=1)=>{const r=estacao(W0,x);r[6]=f;r[7]=(x-.8)/15.4;return r};
  parts.fl=[];parts.ai=[];parts.wing=[];parts.el=[];
  for(const s of [-1,1]){add(asa([lin(.8),lin(2.10),lin(2.101,F1),lin(3.9,F1),lin(5.7,F1),lin(8,F1),lin(11.5,F1),lin(15.3,F1),lin(15.301),lin(16)],s),wm);
    parts.fl.push(movel(lin(2.13),lin(5.64),F1,s,wm,g0),movel(lin(5.74),lin(11.4),F1,s,wm,g0));parts.ai.push(movel(lin(11.5),lin(15.27),F1,s,wm,g0));
    const lr=tinge(Sd(0xffffff,.26,0,{envMapIntensity:.5}),`C=mix(vec3(.62,.63,.63),vec3(.62,.105,.022),dn(.42-P.y));C=mix(C,vec3(.006,.085,.082),dn(1.05-P.y+(P.z-6.5)*.25));${GL_CHAPA}`);
    add(asa([[16,-.02,4.95,1.72,.105,5],[16.28,.03,5.15,1.60,.10,16],[16.52,.16,5.38,1.45,.095,36],[16.70,.40,5.66,1.28,.09,58],[16.82,.75,5.98,1.10,.085,72],[17.00,1.45,6.55,.82,.08,77],[17.15,2.10,7.08,.55,.07,78],[17.18,2.20,7.26,.30,.05,78]].map((r,k)=>[...r,1,k/7]),s),lr);
    // carenagens dos flaps
    for(const x of [4.3,7.6,10.4]){const e=estacao(W0,x),k=1.15-x*.045,q=add(casco([[-1.3,.02,.0,-.04,-.02],[-.9,.11,.05,-.17,-.04],[0,.17,.08,-.30,-.06],[1.2,.13,.08,-.24,-.02],[2.2,.02,.05,0,.02]].map(r=>[r[0]*k,r[1]*k,r[2]*k,r[3]*k,r[4]*k]),20,5),cz,s*x,e[1]-e[3]*.030,e[2]+e[3]*.76);q.rotation.x=.03}}
  // estabilizador e deriva
  const H0=[[.3,1.02,14.5,4.1,.10,6],[6.4,1.62,18.35,1.45,.09,6]],hl=(x,f=1)=>{const r=estacao(H0,x);r[6]=f;r[7]=(x-.3)/6.4;return r},V0=[[0,1.55,10.6,7.6,.05,90],[0,2.15,12.4,5.95,.085,90],[0,2.9,13.35,5.15,.10,90],[0,7.75,17.55,2.15,.095,90]],vl=(y,f=1)=>{const r=estacao(V0,y,1);r[6]=f;r[7]=(y-1.55)/6.5;return r},rk=(b,l)=>l.map(([a,k,t])=>{const r=[...b];r[b[5]>45?1:0]+=a;r[2]+=r[3]*(1-k)*.7;r[3]*=k;r[4]=t;return r});
  const mpH=canvas(256,512,(c,W,H)=>{c.fillStyle='#c9cccd';c.fillRect(0,0,W,H);c.fillStyle='#e4e6e7';c.fillRect(W*.44,0,W*.12,H);c.strokeStyle='rgba(30,34,38,.4)';for(let i=1;i<7;i++){c.beginPath();c.moveTo(0,i/7*H);c.lineTo(W,i/7*H);c.stroke()}}),hm=Sd(0xffffff,.3,0,{envMapIntensity:.45});hm.map=mpH;
  for(const s of [-1,1]){add(asa([hl(.3),hl(1.3),hl(1.301,.7),hl(5.9,.7),hl(5.901),hl(6.4),...rk(hl(6.4),[[.10,.8,.07],[.16,.45,.05],[.18,.2,.03]])],s,0),hm);parts.el.push(movel(hl(1.33),hl(5.87),.7,s,hm,g0,0))}
  // na deriva a pintura usa a posição, também na parte móvel
  const dm=tinge(Sd(0x07524f,.22,0,{envMapIntensity:.55}),`float t=P.y-(9.3-(P.z-11.)*.56);C=mix(C,vec3(.70,.70,.68),dn(abs(t+.10)-.10));C=mix(C,vec3(.62,.105,.022),dn(-(t-.22)));C*=1.-.4*tr(fract(P.y*.8)-.5,.004);${GL_CHAPA}`,{P0:1});
  add(asa([vl(1.55),vl(2.15),vl(2.5),vl(2.501,.68),vl(4.8,.68),vl(7.2,.68),vl(7.201),vl(7.75),...rk(vl(7.75),[[.10,.86,.07],[.17,.55,.05],[.19,.3,.03]])],1,0),dm);parts.ru=movel(vl(2.505),vl(7.196),.68,1,dm,g0,0,1);
  // motores: lábio metálico, pás torcidas, cone com espiral, escape e suporte
  parts.fan=[];const lat=(p,m,x,y,z,ds)=>{const g=new T.LatheGeometry(p.map(q=>new T.Vector2(q[1],q[0])),44);g.rotateX(Math.PI/2);const q=m.clone();if(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile)q.onBeforeCompile=m.onBeforeCompile;q.side=T.DoubleSide;return add(g,q,x,y,z)};
  const esp=canvas(256,256,(c,W)=>{c.fillStyle='#16181a';c.fillRect(0,0,W,W);c.strokeStyle='#e9e9e6';c.lineWidth=20;c.beginPath();c.moveTo(20,W*.95);c.bezierCurveTo(W*.35,W*.75,W*.55,W*.55,W*.62,W*.25);c.stroke()});
  for(const s of [-1,1]){const X=s*5.55,Y=-2.12,Z=-4.55;
    lat([[.34,1.02],[.16,1.04],[.05,1.075],[0,1.13],[.03,1.19],[.13,1.245],[.30,1.29]],met,X,Y,Z);lat([[.30,1.29],[.7,1.345],[1.3,1.365],[2.1,1.32],[2.9,1.19],[3.35,1.08],[3.36,1.05],[2.9,1.08]],tq,X,Y,Z);lat([[.34,1.02],[.95,1.06],[1.5,1.06]],aco,X,Y,Z);
    lat([[2.4,.86],[3.3,.80],[4.05,.60],[4.45,.50],[4.46,.47],[3.6,.52]],aco,X,Y,Z);lat([[3.6,.36],[4.4,.30],[5.0,.10],[5.12,.01]],Sd(0x5d5650,.4,.9),X,Y,Z);add(new T.CircleGeometry(1.06,36),dk,X,Y,Z+1.5).rotation.y=Math.PI;add(new T.RingGeometry(.5,1.08,36),dk,X,Y,Z+3.0);
    for(const k of [-1,1]){const r=add(new T.TorusGeometry(1.352,.006,6,60),dk,X,Y,Z+(k<0?.95:2.0))}
    const f=new T.Group();f.position.set(X,Y,Z+1.02);g0.add(f);const lm=Sd(0x596066,.32,.85,{side:T.DoubleSide}),R=[];for(let k=0;k<=6;k++){const u=k/6,r=.27+.765*u,w=.085+.085*u,a=1.05-.55*(1-u),l=[];for(let i=0;i<=4;i++){const x=(i/4-.5)*2*w,b=x*x*1.1;l.push([x*Math.cos(a)+Math.sin(u*2.6)*.05-b,r,x*Math.sin(a)*.9+b,0,0])}R.push(l)}
    {const g=malha(R),q=new T.InstancedMesh(g,lm,22),d=new T.Object3D();for(let i=0;i<22;i++){d.rotation.z=i/22*2*Math.PI;d.updateMatrix();q.setMatrixAt(i,d.matrix)}q.frustumCulled=false;f.add(q)}
    {const p=[];for(let i=0;i<=14;i++){const t=i/14;p.push(new T.Vector2(.31*Math.pow(t,.72)+1e-4,t*.52))}const g=new T.LatheGeometry(p,30);g.rotateX(Math.PI/2);const m=Sd(0xffffff,.35);m.map=esp;m.side=T.DoubleSide;add(g,m,0,0,-.46,f)}parts.fan.push(f);
    const py=add(casco([[-1.7,.02,.02,-.10,-.04],[-1.2,.12,.10,-.40,-.1],[0,.19,.15,-.55,-.1],[1.0,.19,.10,-.62,-.15],[2.4,.15,-.10,-.60,-.3],[3.9,.02,-.26,-.36,-.3]].map(r=>[...r,.7,.7]),24,6),cz,X,-.87,Z+2.3)}
  // trem de pouso com pernas, tesouras, faróis e portas
  const tr=parts.trem=new T.Group();g0.add(tr);const roda=(x,y,z,r,l)=>{const o=add(new T.TorusGeometry(r-l*.5,l*.5,14,34),pn,x,y,z,tr);o.rotation.y=Math.PI/2;o.scale.z=1.12;const c=add(new T.CylinderGeometry(r*.55,r*.55,l*.8,24),aco,x,y,z,tr);c.rotation.z=Math.PI/2;const d=add(new T.CylinderGeometry(r*.2,r*.2,l*1.02,14),met,x,y,z,tr);d.rotation.z=Math.PI/2};
  for(const [x,z,r,l] of [[-3.4,.9,.57,.40],[3.4,.9,.57,.40],[0,-12,.38,.24]]){const y=-3.55+r+.16,n=x==0,e=n?.25:.44;add(new T.CylinderGeometry(n?.085:.14,n?.085:.14,1.5,16),br,x,y+1.45,z,tr);add(new T.CylinderGeometry(n?.055:.09,n?.055:.09,.9,16),met,x,y+.45,z,tr);const ax=add(new T.CylinderGeometry(.07,.07,e*2,12),aco,x,y,z,tr);ax.rotation.z=Math.PI/2;for(const s of [-1,1])roda(x+s*e,y,z,r,l);
    for(const k of [-1,1]){const t=add(box(n?.10:.16,.42,.035),aco,x,y+.52+k*.17,z+.17+(n?0:.05),tr);t.rotation.x=k*.55}const b=add(new T.CylinderGeometry(.045,.045,1.5,10),aco,x-(n?0:Math.sign(x)*.45),y+1.35,z-(n?.5:0),tr);n?b.rotation.x=-.6:b.rotation.z=Math.sign(x)*.62;
    if(n){for(const s of [-1,1]){add(box(.03,.62,1.5),br,s*.42,-2.15,z-.1,tr).rotation.z=s*.12;const f=add(new T.SphereGeometry(.085,14,10),new T.MeshBasicMaterial({color:K(0xfff4dc),toneMapped:false}),s*.17,y+1.12,z-.13,tr);f.scale.z=.5}}else{const p=add(box(.04,1.25,.95),br,x+Math.sign(x)*.30,y+1.35,z,tr);p.rotation.z=Math.sign(x)*.06}}
  luzinha(mesh,0xff2a1a,-16.5,.12,5.28,.07,g0);luzinha(mesh,0x22e06a,16.5,.12,5.28,.07,g0);parts.bcn=luzinha(mesh,0xff3a2a,0,2.02,1,.11,g0);for(const s of [-1,1])luzinha(mesh,0xfff4dc,s*2.35,-1.20,-3.42,.075,g0);
  for(const [z,y] of [[-9,2.08],[-2.5,2.08],[4.5,2.08]]){const a=add(box(.03,.30,.36),br,0,y,z);a.rotation.x=.35}
  g0.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  parts.body=[...g0.children].filter(o=>o!==tr&&o!==parts.bcn);const nada=()=>{const o=new T.Object3D();o.material={};return o};parts.cowl=nada();parts.glass=nada();parts.prop=nada();parts.disc=nada();
  guardarAviao('jato');delete parts.trem;delete parts.fan;
}
