'use strict';
/* ---------- Exercícios ---------- */
const slope=z=>EL+AV.h-.07+(z+300)*Math.tan(3*D);
let GATES={};
function setLocal(k){ // troca de aeroporto: medidas, obstáculos e rotas
  LOC=LOCAIS[k]||LOCAIS.for;({EL,RL,RW,RUMO}=LOC);BOX=LOC.box;cidade=CID[LOC.k]||null;FD=FDS[LOC.k]||(FDS[LOC.k]={});rotas();topo.im=null;
}
function rotas(){
  const e=EL-4,finals=AV.fin.map(z=>[0,slope(z),z]),up=l=>l.map(([x,y,z])=>[x,y+e,z]);
  if(AV.jato)GATES={dec:up([[0,80,-2500],[0,250,-3800],[0,430,-5200]]),pou:finals,cir:[...up([[0,240,-4300],[-2300,410,-7300],[-4900,460,-5400],[-4900,460,-1500],[-4900,460,3000],[-4300,450,6300],[-2200,430,8300]]),...finals]};
  else
  GATES={dec:up([[0,45,-1500],[0,120,-2300]]),pou:finals,cir:[...up([[0,110,-2200],[-650,185,-2850],[-1300,220,-2200],[-1300,230,-900],[-1300,230,400],[-1150,200,1500],[-550,160,2150]]),...finals.slice(1)]};
  GATES.via=rotaVia(up,finals);
}
let mode='menu',mis='dec',gi=0,cam=0;
function reset(){
  Object.assign(S,{p:[0,EL+AV.h,-40],v:[0,0,0],th:0,ph:0,ps:0,P:0,Q:0,R:0,thr:0,rpm:0,flap:mis=='pou'?AV.fpou:AV.fdec,trem:1,trx:1,a0:3*D,tt:0,gnd:true,stall:false,t:0,vs:0,al:0,be:0});
  emerZera(mode=='fly'?val('eme'):'nada');ap.on=false;radioZera();gravaZera();
  if(mis=='pou'){
    if(emer.k=='trem')S.trem=S.trx=0;
    const z=AV.z0,V=AV.v0;S.p=[0,slope(z),z];S.v=[0,-V*Math.sin(3*D),-V*Math.cos(3*D)];S.thr=S.rpm=AV.t0;S.gnd=false;
    S.th=S.tt=0;S.a0=1*D;S.ps=[0,.09,.17][windK]*35/V;
  }
  S.fl=S.flap/3;C.x=C.y=C.r=C.brake=0;gi=0;
  game={air:mis=='pou',airT:0,td:null,bounce:0,dev:0,lift:0,maxb:0,over:0,stalls:0,stT:0};
  HI=[];hiT=0;S.ax=0;S.lk=null;S.traf=null;camInit=true;trafegoZera();buildGates();ui();
}
const fumaca=()=>smoke.forEach((s,i)=>{s.life=1.2+hash(i,1)*.4;s.position.set(S.p[0]+(i%2?1:-1)*AV.gear[1][0]+hash(i,2)-.5,EL+.3,S.p[2]+.5+hash(i,3)*4)});
function touch(){
  const g=game,vy=-S.v[1];if(!g||mode!='fly')return;
  if(S.p[1]>=0&&surf(S.p[0],S.p[2])<=0)return crash('O avião caiu na água.');
  if(g.airT<.35)return;
  if(vy>4.6)return crash(`Impacto a ${Math.round(vy*FT*60)} ft/min. O trem aguenta cerca de 900.`);
  if(Math.abs(S.ph)>AV.asa*D)return crash('A asa tocou no chão. Nivele antes de tocar.');
  if(S.th<(AV.jato?-4:-9)*D)return crash('Tocou de nariz. Arredonde antes de tocar: puxe o manche de leve.');
  chirp(vy);if(onRwy(S.p[0],S.p[2]))fumaca();
  if(g.td&&g.airT<6)g.bounce++;
  if(!g.td||g.airT>=6){g.td={vs:vy*FT*60,off:S.p[0],dist:-S.p[2],kt:S.ias*KT,ok:onRwy(S.p[0],S.p[2])};g.bounce=0;g.tdT=S.t}
  g.airT=0;
}
function checks(dt){
  const g=game;if(mode!='fly')return;
  const [x,y,z]=S.p,gy=surf(x,z);
  if(!S.gnd){g.airT+=dt;if(g.airT>.7&&!g.air){g.air=true;g.lift=S.ias*KT}if(S.stall){if(!g.stT)g.stalls++;g.stT=1}else g.stT=0}
  else if(mis=='dec'&&!g.air){g.dev=Math.max(g.dev,Math.abs(x));if(z<-RL-60)return crash('A pista acabou antes da decolagem.')}
  if(g.air)g.maxb=Math.max(g.maxb,Math.abs(S.ph)/D);
  if(y<gy+AV.bar+(S.trx<.9?.4:0))return crash(gy<=0?'O avião caiu na água.':S.trx<.9&&onRwy(x,z)?'Pousou com o trem recolhido.':'O avião bateu no terreno.');
  if(gy<=0&&S.gnd)return crash('O avião caiu na água.');
  if(S.gnd&&Math.abs(S.ph)>(AV.asa+6)*D)return crash('A asa tocou no chão.');
  if(S.gnd&&gy>EL+9)return crash('O avião bateu na encosta.');
  for(const b of BOX)if(Math.abs(x-b[0])<b[2]/2+AV.folga&&Math.abs(z-b[1])<b[3]/2+AV.folga&&y<EL+b[4]+1)return crash('Colisão com um edifício do aeródromo.');
  if(LOC.altos&&y<EL+95)for(const b of LOC.altos)if(Math.abs(x-b[0])<b[3]+AV.folga&&Math.abs(z-b[1])<b[3]+AV.folga&&y<b[2]+1)return crash('O avião bateu num prédio.');
  const G=GATES[mis];
  if(gi<G.length){const d=(q)=>Math.hypot(x-q[0],y-q[1],z-q[2]);
    const a=d(G[gi]),b=gi+1<G.length?d(G[gi+1]):1e9;if(a<AV.passa[mis=='pou'?0:1]||b<a||(mis!='cir'&&(mis=='dec'?z<G[gi][2]:z<G[gi][2]))){gi++;paintGates()}}
  if(mis=='dec'&&g.air&&y-EL>AV.alvo)finish();
  if(mis!='dec'&&g.td&&S.gnd&&Math.hypot(...S.v)<1.6)finish();
}
const part=(v,best,zero,p)=>Math.round(p*clamp((zero-v)/(zero-best),0,1));
function finish(){
  const g=game;let pts,rows,msg;
  if(mis=='dec'){
    const dv=Math.abs(g.lift-AV.vlift);
    pts=part(g.dev,1.5,18,40)+part(dv,6*(AV.jato?1.6:1),25*(AV.jato?1.6:1),30)+part(g.maxb,12,40,20)+(g.stalls?0:10);
    rows=[['Velocidade ao sair do chão',Math.round(g.lift)+' kt'],['Maior desvio do eixo',nf(g.dev,1)+' m'],['Inclinação máxima',Math.round(g.maxb)+'°'],['Avisos de perda',g.stalls]];
    msg=g.dev>6?'Corrija mais cedo e com toques pequenos para ficar no eixo.':dv>12?'Procure tirar as rodas do chão perto dos '+AV.vtx+' kt.':'Saída limpa. Experimente agora com vento.';
    show(AV.alvoT+' e a subir',pts,msg,rows);
  }else{
    const t=g.td,off=!onRwy(S.p[0],S.p[2]);
    pts=part(t.vs,130,620,40)+(t.ok?part(Math.abs(t.off),1.5,16,25)+part(Math.abs(t.dist-(AV.jato?420:330)),130,700,25):0)+part(Math.abs(t.kt-AV.vtd-(emer.flaps?AV.jato?16:7:0)),9,28,10)-g.bounce*8-(off?20:0);
    rows=[['Razão ao tocar',Math.round(t.vs)+' ft/min'],['Distância do eixo',t.ok||Math.abs(t.off)<200?nf(Math.abs(t.off),1)+' m':'fora da pista'],['Toque após a cabeceira',t.ok?Math.round(t.dist)+' m':'fora da pista'],['Velocidade ao tocar',Math.round(t.kt)+' kt'],['Saltos',g.bounce]];if(emer.nome)rows.push(['Emergência',emer.nome]);if(CL.cob)rows.push(['Tempo',CL.nome]);if(mis=='via'&&VIA.f)rows.unshift(['Viagem',`${LOCAIS[val('loc')].nome} a ${LOC.nome}, ${KM[val('loc')]} km`]);
    msg=off?'Parou fora da pista. Alinhe cedo e corrija pouco de cada vez.':t.vs>350?'Toque duro. Comece a arredondar por volta dos '+(AV.flare-10)+' ft.':Math.abs(t.off)>6?'Suave, mas longe do eixo.':t.dist>700?'Suave, mas longo. Cruze a cabeceira mais baixo e a '+AV.vapp+' kt.':'Pouso de manual.';
    show(t.ok?mis=='via'&&VIA.f?'Bem-vindo a '+LOC.nome:'Pouso concluído':'Pouso fora da pista',pts,msg,rows);
  }
}
function crash(why){S.v=[0,0,0];S.P=S.Q=S.R=0;S.thr=0;ap.on=false;calaVoz();thud();show('Acidente',null,why,[])}
function show(t,p,m,rows){
  mode='end';ap.on=false;if(game.tdT==null&&p==null)game.tdT=S.t;$('et').textContent=t;$('em').textContent=m;$('score').hidden=p==null;
  if(p!=null){p=clamp(p,0,100);const b=store.get('best',{}),bk=({for:'F',rec:'R'}[LOC.k]||'')+({jato:'J',digital:'D'}[AV.k]||'')+mis,old=b[bk];if(old==null||p>old){b[bk]=p;store.set('best',b)}
    $('score').innerHTML=`${p}<small> / 100${old!=null?`, recorde ${Math.max(old,p)}`:''}</small>`}
  {const m=MISSAO>=0,e=estrelas(p);$('est').hidden=!m;$('prox').hidden=true;if(m){if(p!=null){const f=feitas();if(!(f[MISSAO]>=p)){f[MISSAO]=p;store.set('missoes',f)}}$('est').innerHTML=`Missão ${MISSAO+1}: ${MISSOES[MISSAO][0]} <b>${'★'.repeat(e)}<i>${'★'.repeat(3-e)}</i></b>`;$('prox').hidden=!e||MISSAO>=MISSOES.length-1}}
  $('rever').hidden=GR.length<60;$('rever').textContent=mis=='dec'?'Rever a decolagem':p==null?'Rever o final':'Rever o pouso';$('anab').hidden=HI.length<8;$('rows').innerHTML=rows.map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  setTimeout(()=>{if(mode=='end'){ui();$('again').focus()}},900);
}
