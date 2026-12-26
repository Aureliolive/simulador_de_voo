'use strict';
/* ---------- Física ---------- */
const S={p:[0,0,0],v:[0,0,0],th:0,ph:0,ps:0,P:0,Q:0,R:0,thr:0,rpm:0,flap:0,fl:0,a0:3*D,tt:0,al:0,be:0,ias:0,vs:0,gnd:false,stall:false,t:0};
const C={x:0,y:0,r:0,brake:0};
const M=1100,G=9.81,WS=16.2,INERT=[1300,1800,2700],GEAR=[[-1.3,-1.15,-.45,52000],[1.3,-1.15,-.45,52000],[0,-1.15,1.15,30000]];
let assist=true,windK=0,wind=[0,0,0],game=null;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function axes(){
  const {th,ph,ps}=S,ct=Math.cos(th),st=Math.sin(th),cp=Math.cos(ps),sp=Math.sin(ps);
  const f=[sp*ct,st,-cp*ct],r0=[cp,0,sp],u0=cross(r0,f),c=Math.cos(ph),s=Math.sin(ph);
  return{f,r:r0.map((v,i)=>v*c-u0[i]*s),u:u0.map((v,i)=>v*c+r0[i]*s)};
}
function step(dt){
  S.t+=dt;
  const t=S.t,agl=S.p[1]-EL;
  const w=[0,4.1,7.7][windK],g=windK==2?1+.28*Math.sin(t*.7)+.17*Math.sin(t*1.9+1):1,shear=lerp(.65,1,clamp(agl/60,0,1));
  wind=[-w*.8*g*shear,windK*.25*Math.sin(t*1.3)*clamp(agl/40,0,1),w*.6*g*shear]; // vento de nordeste
  const {f,r,u}=axes(),va=S.v.map((v,i)=>v-wind[i]),V=Math.hypot(...va);
  S.ias=V;S.rpm+=(S.thr-S.rpm)*dt*1.8;S.fl+=clamp(S.flap/3-S.fl,-dt*.3,dt*.3);
  const F=[0,-M*G,0],add=(d,k)=>{F[0]+=d[0]*k;F[1]+=d[1]*k;F[2]+=d[2]*k};
  add(f,S.rpm*3700*clamp(1-V/95,0,1)+40);
  let dP=0,dQ=0,dR=0;const qn=V*V/1225,vn=V/35;
  if(V>2){
    const vf=dot(va,f),al=Math.atan2(-dot(va,u),vf),be=Math.asin(clamp(dot(va,r)/V,-1,1));
    S.al=al;S.be=be;
    const as=16*D,cl0=.3+.55*S.fl;let cl;
    if(al>as)cl=lerp(cl0+5*as,.75,ss(as,as+9*D,al));else if(al<-12*D)cl=cl0-5*12*D;else cl=cl0+5*al;
    const ge=lerp(.55,1,clamp((agl-1)/9,0,1)),cd=.031+.055*cl*cl*ge+.05*S.fl+(al>as?ss(as,as+9*D,al)*.25:0)+be*be*.6;
    const q=.6125*V*V*WS,ld=cross(r,va),ln=Math.hypot(...ld)||1;
    add(ld,q*cl/ln);add(va,-q*cd/V);add(r,-q*.55*be);
    S.stall=al>as-2.5*D&&!S.gnd&&V>8;
    let e=C.y,a=C.x,rd=C.r;
    if(assist){
      S.tt=clamp(S.tt+C.y*14*D*dt,-14*D,(S.gnd?11:19)*D);
      if(S.gnd&&C.y<.1)S.tt+=(0-S.tt)*dt*.9;
      if(al>12*D)S.tt=Math.min(S.tt,S.th-(al-12*D));
      const need=G*Math.tan(clamp(S.ph,-1,1))*Math.sin(S.ph)/Math.max(V,20);
      e=clamp((7*(S.tt-S.th)-4*(S.Q-need))/5/Math.max(qn,.25)+(S.gnd?0:13*(al-S.a0)/5),-1,1);
      a=clamp((3.5*((S.gnd?0:C.x*36*D)-S.ph)-1.2*S.P)/Math.max(qn,.4),-1,1);
      if(S.gnd)rd=clamp(rd+C.x,-1,1);
    }else S.a0=clamp(S.a0+C.y*.035*dt,-2*D,10*D);
    S.e=e;S.a=a;S.rd=rd;
    const sl=al>as?ss(as,as+6*D,al):0;
    dQ+=qn*(5*e-13*(al-S.a0))-4.5*vn*S.Q-sl*1.2;
    dP+=qn*(4.5*a*(1-sl*.6)-1.2*be)-5*vn*S.P+sl*Math.sin(t*3)*.8;
    dR+=qn*(1.5*rd+4*be)-2.4*vn*S.R;
    if(windK&&!S.gnd){const k=windK*.16*vn;dP+=k*Math.sin(t*2.7)*1.6;dQ+=k*Math.sin(t*2.1+2)*.6}
  }else{S.rd=clamp(C.r+(assist?C.x:0),-1,1);S.e=C.y;S.a=C.x}
  // trem de pouso: três molas com atrito
  const om=[0,1,2].map(i=>S.Q*r[i]-S.R*u[i]+S.P*f[i]);let hit=0;
  for(let i=0;i<3;i++){
    const w=GEAR[i],arm=[0,1,2].map(k=>r[k]*w[0]+u[k]*w[1]+f[k]*w[2]),px=S.p[0]+arm[0],pz=S.p[2]+arm[2];
    const gy=surf(px,pz),d=gy-(S.p[1]+arm[1]);if(d<=0)continue;hit++;
    const vv=cross(om,arm).map((v,k)=>v+S.v[k]);
    const N=Math.max(0,w[3]*d-vv[1]*6500*w[3]/52000);
    const st=i==2?S.rd*lerp(28,2.5,clamp(V/22,0,1))*D:0,h=S.ps+st,fw=[Math.sin(h),0,-Math.cos(h)],sd=[Math.cos(h),0,Math.sin(h)];
    const grass=!onRwy(px,pz),vl=dot(vv,fw),vs=dot(vv,sd);
    const mu=(grass?.09:.022)+(i<2?C.brake*(grass?.25:.42):0);
    const FF=[0,N,0],a=-clamp(vl*2500,-mu*N,mu*N),b=-clamp(vs*2500,-.65*N,.65*N);
    for(let k=0;k<3;k++)FF[k]+=fw[k]*a+sd[k]*b;
    add(FF,1);const T=cross(arm,FF);
    dQ+=dot(T,r)/INERT[1];dP+=dot(T,f)/INERT[0];dR-=dot(T,u)/INERT[2];
  }
  const was=S.gnd;S.gnd=hit>0;
  if(S.gnd&&!was)touch();
  for(let i=0;i<3;i++)S.v[i]+=F[i]/M*dt;
  for(let i=0;i<3;i++)S.p[i]+=S.v[i]*dt;
  S.P+=dP*dt;S.Q+=dQ*dt;S.R+=dR*dt;
  const s=Math.sin(S.ph),c=Math.cos(S.ph);
  S.th=clamp(S.th+(S.Q*c-S.R*s)*dt,-75*D,75*D);
  S.ps+=(S.Q*s+S.R*c)/Math.cos(S.th)*dt;S.ps=wrap(S.ps);
  S.ph+=(S.P+Math.tan(S.th)*(S.Q*s+S.R*c))*dt;
  if(S.ph>Math.PI)S.ph-=2*Math.PI;if(S.ph<-Math.PI)S.ph+=2*Math.PI;
  S.vs+=(S.v[1]-S.vs)*Math.min(1,dt*5);
  checks(dt);
}
