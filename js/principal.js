'use strict';
/* ---------- Ciclo ---------- */
let parado=0,last=0,acc=0,tt=0;const DT=1/240;
function advance(dt){inputs(dt);sample(dt);acc+=dt;while(acc>=DT&&mode=='fly'){step(DT);acc-=DT}if(mode=='fly'){emerPasso(dt);grava(dt)}if(mode!='fly')acc=0}
function recado(){ // o que aparece na linha de texto do painel
  const t=tip(),e=emerDica();if(S.stall)return t;if(e)return e;if(podeAvancar())return[`${TOUCH?'Toque':'Clique'} aqui${TOUCH?'':' ou tecla N'} para avançar até a descida em ${LOCAIS[VIA.para].nome}`,0,2];
  if(!t[1]&&RD.ate>S.t)return[RD.txt,0,1];return t;
}
function loop(n){
  requestAnimationFrame(loop);const real=(n-last)/1000,dt=clamp(real,0,.05);last=n;
  if(mode=='rota'){rotaQuadro(dt);sound();return}if(mode=='fly')advance(dt);else if(mode=='replay')replayQuadro(dt);
  if((mode=='pause'||mode=='end')&&n-parado<160){ctl();sound();return}parado=n; // parado, basta redesenhar de vez em quando
 
  if(mode=='fly'&&n>4000)qualidade(real);
  glance(dt);draw(mode=='pause'||mode=='end'?0:dt);panel();ctl();sound();
  if(mode=='fly'&&(tt+=dt)>.2){tt=0;S.terr=terrain();radioPasso();trafegoPasso();if(mode=='fly')msg=recado();const [a,b]=msg;$('hud').innerHTML=`<span>${Math.round(S.ias*KT)} <small>kt</small></span><span>${Math.max(0,Math.round((S.p[1]-EL-AV.h)*FT/5)*5)} <small>ft</small></span><span>${sgn(Math.round(S.vs*FT*60/50)*50)} <small>ft/min</small></span><span>${Math.round(S.thr*100)}% <small>potência</small></span>`;$('tip').textContent=a;$('tip').className=b?'warn':msg[2]==2?'vai':''}
}
try{
  const c=store.get('cfg',null);if(c){for(const [n,v] of [['mis',c.mis],['win',c.win],['vis',c.vis],['ins',c.ins],['loc',c.loc],['avi',c.avi],['hor',c.hor],['cli',c.cli],['eme',c.eme]]){const e=document.querySelector(`[name=${n}][value="${v}"]`);if(e)e.checked=true}$('assist').checked=c.as!==false;$('inv').checked=!!c.inv;lab()}$('lev').checked=c&&c.lev!=null?c.lev:LEVE;
  if(!window.THREE)throw 0;buildScene();fino();try{const g=R3.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');$('soft').hidden=!/swiftshader|llvmpipe|softpipe|basic render|software/i.test(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch{}if(val('loc')=='rec'&&typeof RECIFE=='undefined'){$('l1').checked=true;setTimeout(()=>{$('l3').checked=true;preparar_()},300)}usarAviao(val('avi'));HORA=val('hor');mudarClima(val('cli'));VIA.para=DEST[val('loc')];abrirMundo(val('loc'));local();reset();gates.forEach(g=>g.visible=false);listaMissoes();
  document.fonts?.ready.then(()=>face=null);
  $('start').disabled=false;$('start').textContent='Voar';requestAnimationFrame(loop);
  window.sim={HI:()=>HI,S,C,step,advance,key,stick,tip,get mode(){return mode},get game(){return game},get gi(){return gi},get GATES(){return GATES},get EL(){return EL},look,setCam(n){setTimeout(camName);cam=n;camInit=true},frame(d){draw(d);panel();ctl()}};
}catch(e){console.error(e);$('start').textContent='Sem 3D neste navegador';$('menu').querySelector('p').textContent='Não foi possível iniciar o 3D. Ative a aceleração gráfica (WebGL) ou abra em outro navegador e recarregue.'}
