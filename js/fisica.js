'use strict';
/* ---------- Física ---------- */
const S={p:[0,0,0],v:[0,0,0],th:0,ph:0,ps:0,P:0,Q:0,R:0,thr:0,rpm:0,flap:0,fl:0,a0:3*D,tt:0,al:0,be:0,ias:0,vs:0,gnd:false,stall:false,t:0};
const C={x:0,y:0,r:0,brake:0};
const G=9.81;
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
  {const q=turb(t,agl);if(q)for(let i=0;i<3;i++)wind[i]+=q[i]}
  const {f,r,u}=axes(),va=S.v.map((v,i)=>v-wind[i]),V=Math.hypot(...va);
  S.ias=V;S.rpm+=AV.jato?clamp(S.thr-S.rpm,-dt*AV.sp,dt*AV.sp*.7):((emer.motor?Math.min(S.thr,.60+.05*Math.sin(t*9)*Math.sin(t*2.3)):S.thr)-S.rpm)*dt*AV.sp;S.trx=clamp((S.trx??1)+(S.trem?1:-1)*dt/(AV.jato?5:.01),0,emer.trem?Math.max(.42,Math.min(1,S.trx??1)):1);S.fl+=clamp((emer.flaps?1/3:S.flap/3)-S.fl,-dt*.3,dt*.3);
  const M=AV.M,solto=AV.jato&&S.gnd&&S.thr<.1&&game&&game.td,F=[0,-M*G,0],add=(d,k)=>{F[0]+=d[0]*k;F[1]+=d[1]*k;F[2]+=d[2]*k};
  add(f,S.rpm*AV.T*(AV.jato&&emer.motor?.52:1)*clamp(1-V/AV.Tv,0,1)+AV.T0-(solto&&C.brake>.3?62000*clamp(V/40,0,1):0)); // o jato inverte o empuxo ao travar
  let dP=0,dQ=0,dR=0;const qn=(V/AV.vr)**2,vn=V/AV.vr;
  if(V>2){
    const vf=dot(va,f),al=Math.atan2(-dot(va,u),vf),be=Math.asin(clamp(dot(va,r)/V,-1,1));
    S.al=al;S.be=be;
    const as=AV.as*D,cl0=AV.cl0+AV.df*S.fl,ca=AV.cla;let cl;
    if(al>as)cl=lerp(cl0+ca*as,.75,ss(as,as+9*D,al));else if(al<-12*D)cl=cl0-ca*12*D;else cl=cl0+ca*al;if(solto)cl*=.25;
    const ge=lerp(.55,1,clamp((agl-AV.h)/(AV.b*.83),0,1)),cd=AV.cd0+AV.ki*cl*cl*ge+AV.cf*S.fl+(AV.jato?.02*S.trx+(solto?.07:0):0)+(al>as?ss(as,as+9*D,al)*.25:0)+be*be*.6;
    const q=.6125*V*V*AV.S,ld=cross(r,va),ln=Math.hypot(...ld)||1;
    add(ld,q*cl/ln);add(va,-q*cd/V);add(r,-q*.55*be);
    S.stall=al>as-2.5*D&&!S.gnd&&V>8;
    let e=C.y,a=C.x,rd=C.r;
    if(assist||ap.on){
      S.tt=clamp(S.tt+C.y*AV.rp*D*dt,-14*D,(S.gnd?11:19)*D);
      if(S.gnd&&C.y<.1)S.tt+=(0-S.tt)*dt*.9;
      if(al>12*D)S.tt=Math.min(S.tt,S.th-(al-12*D));
      const need=G*Math.tan(clamp(S.ph,-1,1))*Math.sin(S.ph)/Math.max(V,20);
      e=clamp((AV.kp*(S.tt-S.th)-AV.kd*(S.Q-need))/AV.Ce/Math.max(qn,.25)+(S.gnd?0:AV.Cm*(al-S.a0)/AV.Ce),-1,1);
      a=clamp((AV.kph*((S.gnd?0:C.x*AV.bk*D)-S.ph)-AV.kdp*S.P)/Math.max(qn,.4),-1,1);
      if(S.gnd)rd=clamp(rd+C.x,-1,1);
    }else S.a0=clamp(S.a0+C.y*.035*dt,-2*D,10*D);
    S.e=e;S.a=a;S.rd=rd;
    const sl=al>as?ss(as,as+6*D,al):0;
    dQ+=qn*(AV.Ce*e-AV.Cm*(al-S.a0))-AV.dq*vn*S.Q-sl*1.2*AV.gu;
    dP+=qn*(AV.Cl*a*(1-sl*.6)-AV.Cb*be)-AV.dp*vn*S.P+sl*Math.sin(t*3)*.8*AV.gu;
    dR+=qn*(AV.Cn*rd+AV.Cv*be)-AV.dr*vn*S.R;
    if(AV.jato&&emer.motor)dR-=S.rpm*.045;
    if((windK||CL.tur)&&!S.gnd){const k=(windK+CL.tur*1.3)*.16*vn*AV.gu**1.5;dP+=k*Math.sin(t*2.7)*1.6;dQ+=k*Math.sin(t*2.1+2)*.6}
  }else{S.rd=clamp(C.r+(assist?C.x:0),-1,1);S.e=C.y;S.a=C.x}
  // trem de pouso: três molas com atrito
  const om=[0,1,2].map(i=>S.Q*r[i]-S.R*u[i]+S.P*f[i]);let hit=0;
  if(S.trx>.9)for(let i=0;i<3;i++){
    const w=AV.gear[i],arm=[0,1,2].map(k=>r[k]*w[0]+u[k]*w[1]+f[k]*w[2]),px=S.p[0]+arm[0],pz=S.p[2]+arm[2];
    const gy=surf(px,pz),d=gy-(S.p[1]+arm[1]);if(d<=0)continue;hit++;
    const vv=cross(om,arm).map((v,k)=>v+S.v[k]);
    const N=Math.max(0,w[3]*(d-vv[1]*AV.amo));
    const st=i==2?S.rd*lerp(28,2.5,clamp(V/22,0,1))*D:0,h=S.ps+st,fw=[Math.sin(h),0,-Math.cos(h)],sd=[Math.cos(h),0,Math.sin(h)];
    const grass=!onRwy(px,pz),vl=dot(vv,fw),vs=dot(vv,sd);
    const mu=(grass?.09:.022)+(i<2?C.brake*(grass?.25:.42)*CL.atr:0);
    const FF=[0,N,0],a=-clamp(vl*2.27*M,-mu*N,mu*N),b=-clamp(vs*2.27*M,-.65*N,.65*N);
    for(let k=0;k<3;k++)FF[k]+=fw[k]*a+sd[k]*b;
    add(FF,1);const T=cross(arm,FF);
    dQ+=dot(T,r)/AV.I[1];dP+=dot(T,f)/AV.I[0];dR-=dot(T,u)/AV.I[2];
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
