'use strict';
/* ---------- Rádio, avisos falados e piloto automático ---------- */
const RD={txt:'',ate:-9,voz:null,ditos:{}};
const DIG=['zero','uno','dois','três','quatro','cinco','meia','sete','oito','nove'],porDigito=t=>[...String(t)].map(c=>DIG[c]||c).join(' ');
const falaOk=()=>'speechSynthesis' in window&&!mute;
function diz(t,ritmo=1.05,tom=1,corta){ // voz do próprio navegador, quando houver
  if(!falaOk())return;try{const s=speechSynthesis;if(!RD.voz){const v=s.getVoices();RD.voz=v.find(q=>/^pt[-_]BR/i.test(q.lang))||v.find(q=>/^pt/i.test(q.lang))||null}if(!RD.voz&&s.getVoices().length)return;
    if(corta&&s.pending)s.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';if(RD.voz)u.voice=RD.voz;u.rate=ritmo;u.pitch=tom;u.volume=.95;s.speak(u)}catch{}
}
const calaVoz=()=>{try{speechSynthesis.cancel()}catch{}};
function torre(tela,voz){RD.txt=tela;RD.ate=S.t+6.5;burst(2300,.09,.25);diz(voz||tela,1.12,.86)}
const aviso=(id,t,cada=1e9,ritmo=1.2)=>{if(S.t-(RD.ditos[id]??-1e9)<cada)return;RD.ditos[id]=S.t;diz(t,ritmo,1.05,1)};
function radioZera(){RD.txt='';RD.ate=-9;RD.ditos={};RD.f={};calaVoz()}
function radioPasso(){ // cinco vezes por segundo
  const f=RD.f,g=game,p=S.p,h=(p[1]-EL-AV.h)*FT,k=S.ias*KT,cid=LOC.nome,ps=porDigito(LOC.pista),vt=['calmo','de zero uno zero graus, oito nós','com rajadas de quinze nós'][windK],vq=['calmo','8 kt','rajadas de 15 kt'][windK],che=mis=='pou'||mis=='via'&&VIA.f==1;
  if(!f.aut&&S.t>.7){f.aut=1;if(che)torre(`Torre ${cid}: pista ${LOC.pista} livre, autorizado pouso. Vento ${vq}`,`Simulador três meia, torre ${cid}. Pista ${ps} livre. Autorizado pouso. Vento ${vt}.`);else torre(`Torre ${cid}: pista ${LOC.pista}, autorizada decolagem. Vento ${vq}`,`Simulador três meia, torre ${cid}. Vento ${vt}. Pista ${ps}, autorizada decolagem.`)}
  if(mis=='cir'&&!f.pou&&gi>=4){f.pou=1;torre(`Torre ${cid}: pista ${LOC.pista} livre, autorizado pouso`,`Simulador três meia, pista ${ps} livre. Autorizado pouso.`)}
  if(mis=='via'&&!VIA.f&&!f.rot&&g.air&&h>700){f.rot=1;torre(`Controle ${cid}: boa viagem, prossiga na rota para ${LOCAIS[VIA.para].nome}`,`Simulador três meia, controle ${cid}. Prossiga na rota para ${LOCAIS[VIA.para].nome}. Boa viagem.`)}
  if(g.td&&S.gnd&&k<45&&!f.bem&&mis!='dec'){f.bem=1;torre(`Torre ${cid}: bem-vindo a ${cid}. Livre a pista quando puder`,`Simulador três meia, bem-vindo a ${cid}. Livre a pista quando puder.`)}
  if(AV.jato&&S.gnd&&!g.td&&S.thr>.6){if(k>AV.vrot-9)aviso('v1','vê um');if(k>AV.vrot-1)aviso('vr','rodar')}
  if(!S.gnd&&mis!='dec'&&S.vs<-.5&&p[2]>-RL)for(const [a,t] of [[1000,'mil'],[500,'quinhentos'],[200,'duzentos'],[100,'cem'],[50,'cinquenta'],[30,'trinta'],[20,'vinte'],[10,'dez']])if(h<a&&(RD.hv??0)>=a)aviso('h'+a,t,20,1.45);RD.hv=h;
  if(S.terr)aviso('ter','terreno, suba',5);if(S.stall)aviso('per','perda',4);
}
/* ---------- Piloto automático ----------
   nav segue a rota desenhada no radar, app segue o ILS, senão valem os valores escolhidos na faixa. */
const ap={on:false,nav:false,app:false,vel:0,rumo:0,alt:0,vs:0,velM:true,kv:0,at:0};
const apFinal=()=>mis!='dec'&&!(mis=='via'&&!VIA.f)&&(mis!='cir'||gi>=7);
function apLiga(){
  if(ap.on)return apFora('Piloto automático desligado');const h=(S.p[1]-EL-AV.h)*FT;if(S.gnd||h<150){RD.txt='O piloto automático só liga acima de 150 ft';RD.ate=S.t+4;return}
  Object.assign(ap,{on:true,app:apFinal(),nav:!apFinal(),velM:true,vel:Math.round(S.ias*KT/5)*5,rumo:Math.round(rumo(S.ps)/5)*5%360||360,alt:Math.round(h/100)*100,vs:0,kv:S.ias*KT,at:0,iv:0,it:0,af:S.al});stick.on=false;dashN=0;
}
function apFora(t){if(!ap.on)return;ap.on=false;S.tt=S.th;C.x=C.y=0;if(t){RD.txt=t;RD.ate=S.t+4;for(let i=0;i<3;i++)setTimeout(()=>bip(i%2?620:840,.13),i*150);diz(t,1.15,1,1)}dashN=0}
const apTecla=k=>{ // toques na faixa de comandos do jato
  if(k=='ap')return apLiga();if(!ap.on){apLiga();if(!ap.on)return}
  if(k=='nav'){ap.nav=!apFinal();ap.app=apFinal();ap.velM=true}else if(k=='app'){ap.app=mis!='dec';ap.nav=false}
  else{const [q,s]=[k.slice(0,-1),k.slice(-1)=='+'?1:-1];if(q=='vel'){if(ap.velM)ap.vel=Math.round(apVel()/5)*5;ap.velM=false;ap.vel=clamp(ap.vel+s*5,AV.vmin,AV.vmo[0])}
    else{if(ap.nav||ap.app){ap.rumo=Math.round(rumo(S.ps)/5)*5%360||360;ap.alt=Math.max(500,Math.round((S.p[1]-EL)*FT/100)*100);ap.vs=0}ap.nav=ap.app=false;if(q=='rumo')ap.rumo=(ap.rumo+s*5+359)%360+1;if(q=='alt')ap.alt=clamp(ap.alt+s*100,300,20000);if(q=='vs')ap.vs=clamp(ap.vs+s*100,-2500,3000)}}
  dashN=0};
const apVel=()=>{const f=S.flap;if(emer.flaps)return apFinal()&&S.p[2]<9000?AV.vapp+(AV.jato?18:8):AV.jato?190:80;return AV.jato?[S.p[2]<9000&&apFinal()?205:225,185,160,AV.vapp+2][f]:[92,80,72,AV.vapp+1][f]};
function apPasso(dt){
  if(!ap.on)return;const p=S.p,V=Math.max(30,Math.hypot(...S.v)),J=!!AV.jato,h=p[1]-EL-AV.h,trk=Math.atan2(S.v[0],-S.v[2]);
  if(Math.hypot(stick.x,stick.y)>.4&&stick.on||key.ArrowUp||key.ArrowDown||key.ArrowLeft||key.ArrowRight)return apFora('Piloto automático desligado');
  if(S.gnd)return apFora('');if(ap.nav&&apFinal()){ap.nav=false;ap.app=true}
  if(ap.app&&h<61&&p[2]<2500)return apFora('Piloto automático desligado. O pouso é seu');
  let alvo,vs;
  if(ap.app){alvo=clamp(-p[0]*(J?.0012:.0032),-.5,.5);const y=slope(p[2]);vs=p[1]<y-22?0:-V*Math.sin(3*D)+clamp((y-p[1])*(J?.12:.2),J?-6:-3,J?5:2.5)}
  else if(ap.nav&&GATES[mis].length){const G=GATES[mis],q=G[Math.min(gi,G.length-1)];{const u=q[0]-p[0],w=q[2]-p[2],d=Math.hypot(u,w);if(gi<G.length&&d<(J?1500:300)&&Math.abs(wrap(Math.atan2(u,-w)-trk))>70*D){gi++;paintGates()}}alvo=gi<G.length?Math.atan2(q[0]-p[0],-(q[2]-p[2])):ap.ult??trk;ap.ult=alvo;vs=clamp((q[1]-p[1])*.07,J?-7:-3,J?11:3.2)}
  else{alvo=trk+wrap((ap.rumo-RUMO)*D-S.ps);const e=ap.alt/FT-h,m=ap.vs?Math.abs(ap.vs)/FT/60:J?9:3;vs=clamp(e*.09,-m,m)}
  const b=clamp(wrap(alvo-trk)*(J?1.9:1.7)*V/(J?72:35),-25*D,25*D)/(AV.bk*D);C.x+=clamp(b-C.x,-dt*.8,dt*.8);
  const ga=Math.asin(clamp(S.v[1]/V,-.5,.5));const er=vs/V-ga;if(J){ap.af+=(S.al-ap.af)*dt/2;ap.iv=clamp(ap.iv+er*.03*dt,-.05,.05);C.y=clamp((clamp(vs/V+ap.af+er*.6+ap.iv,-9*D,14*D)-S.tt)*9,-.7,.7)}else C.y=clamp((vs-S.v[1])*.18-S.Q,-.8,.8);
  // manete automática
  const v=ap.velM?apVel():ap.vel,k=S.ias*KT;ap.at+=((k-ap.kv)/dt-ap.at)*Math.min(1,dt*2);ap.kv=k;{ap.it=clamp((ap.it||0)+clamp(v-k,-12,12)*(J?.0016:.002)*dt,-.25,.45);
    const b=(J?(ap.app?.31:.40):(ap.app?.42:.58))*(emer.motor?J?1.8:1.35:1),t=clamp(b+ap.it+(v-k)*(J?.03:.045)-ap.at*(J?.055:.05),J?.05:0,1);S.thr+=clamp(t-S.thr,-dt*.5,dt*.5)}
}
