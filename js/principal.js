'use strict';
/* ---------- Ciclo ---------- */
let slow=.016,cut=0,last=0,acc=0,tt=0;const DT=1/240;
function advance(dt){inputs(dt);sample(dt);acc+=dt;while(acc>=DT&&mode=='fly'){step(DT);acc-=DT}if(mode!='fly')acc=0}
function loop(n){
  requestAnimationFrame(loop);const dt=clamp((n-last)/1000,0,.05);last=n;
  if(mode=='fly')advance(dt);blocos();
  if(n>4000&&dt>0&&!document.hidden){slow=slow*.96+dt*.04;if(slow>.03&&n-cut>2500){cut=n;slow=.02;if(PR>.8){PR=Math.max(.8,PR*.82);R3.setPixelRatio(PR);draw.w=0}else trees.forEach(o=>o.count=Math.ceil(o.count*.6))}}
  glance(dt);draw(mode=='pause'||mode=='end'?0:dt);panel();ctl();sound();
  if(mode=='fly'&&(tt+=dt)>.2){tt=0;msg=tip();S.terr=terrain();const [a,b]=msg;$('hud').innerHTML=`<span>${Math.round(S.ias*KT)} <small>kt</small></span><span>${Math.max(0,Math.round((S.p[1]-EL-AV.h)*FT/5)*5)} <small>ft</small></span><span>${sgn(Math.round(S.vs*FT*60/50)*50)} <small>ft/min</small></span><span>${Math.round(S.thr*100)}% <small>potência</small></span>`;$('tip').textContent=a;$('tip').className=b?'warn':''}
}
try{
  const c=store.get('cfg',null);if(c){for(const [n,v] of [['mis',c.mis],['win',c.win],['vis',c.vis],['ins',c.ins],['loc',c.loc],['avi',c.avi],['hor',c.hor]]){const e=document.querySelector(`[name=${n}][value="${v}"]`);if(e)e.checked=true}$('assist').checked=c.as!==false;$('inv').checked=!!c.inv;lab()}$('lev').checked=c&&c.lev!=null?c.lev:LEVE;
  if(!window.THREE)throw 0;buildScene();fino();usarAviao(val('avi'));mudarHora(val('hor'));abrirMundo(val('loc'));local();reset();gates.forEach(g=>g.visible=false);
  document.fonts?.ready.then(()=>face=null);
  $('start').disabled=false;$('start').textContent='Voar';requestAnimationFrame(loop);
  window.sim={HI:()=>HI,S,C,step,advance,key,stick,tip,get mode(){return mode},get game(){return game},get gi(){return gi},get GATES(){return GATES},get EL(){return EL},look,setCam(n){setTimeout(camName);cam=n;camInit=true},frame(d){draw(d);panel();ctl()}};
}catch(e){console.error(e);$('start').textContent='Sem 3D neste navegador';$('menu').querySelector('p').textContent='Não foi possível iniciar o 3D. Ative a aceleração gráfica (WebGL) ou abra noutro navegador e recarregue.'}
