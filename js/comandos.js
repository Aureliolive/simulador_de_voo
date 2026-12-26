'use strict';
/* ---------- Comandos ---------- */
const key={},held={},stick={x:0,y:0,on:false};
const inv=()=>$('inv').checked?-1:1;
const FR={k:'',t:0}; // repetição dos botões − e + da faixa do jato
function inputs(dt){
  if(held.fcu&&/[-+]$/.test(FR.k)&&(FR.t-=dt)<0){FR.t=.09;apTecla(FR.k)}
  const kx=(key.ArrowRight?1:0)-(key.ArrowLeft?1:0),ky=((key.ArrowDown?1:0)-(key.ArrowUp?1:0))*inv();
  const go=(k,t,s)=>C[k]+=clamp(t-C[k],-dt*s,dt*s);
  if(ap.on){const l=(k,t,s)=>C[k]+=clamp(t-C[k],-dt*s,dt*s);l('r',((key.KeyD||held.rr)?1:0)-((key.KeyA||held.rl)?1:0),4);l('brake',key.Space||held.brk?1:0,4);apPasso(dt);if(ap.on)return}
  if(stick.on){C.x=stick.x;C.y=stick.y*inv()}else{go('x',kx*.85,kx?2.6:6);go('y',ky*.8,ky?2.4:6)}
  go('r',((key.KeyD||held.rr)?1:0)-((key.KeyA||held.rl)?1:0),4);go('brake',key.Space||held.brk?1:0,4);
  if(key.KeyW)S.thr=clamp(S.thr+dt*.55,0,1);if(key.KeyS)S.thr=clamp(S.thr-dt*.55,0,1);
}
function glance(dt){
  const kq=(key.KeyE?1:0)-(key.KeyQ?1:0);if(!look.on){look.tx=kq*62*D;look.ty=0}
  const k=1-Math.exp(-dt*(look.on?18:7));look.x+=(look.tx-look.x)*k;look.y+=(look.ty-look.y)*k;
}
function ctl(){
  const t=Math.round(S.thr*100),H=$('thr').clientHeight-62;$('knob').style.top=8+(1-S.thr)*H+'px';if(ctl.t!=t){ctl.t=t;$('tho').textContent=t+'%';$('thr').setAttribute('aria-valuenow',t)}
  if(ctl.f!=S.flap){ctl.f=S.flap;$('fo').textContent=`Flaps ${S.flap*10}°`}
  const R=$('stk').clientWidth*.29;$('ball').style.transform=`translate(${C.x*R}px,${C.y*inv()*R}px)`;
  $('brk').classList.toggle('on',C.brake>.3);
}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(mode!='fly'){if(e.code=='KeyP'&&mode=='pause')pause(false);if(mode=='replay'){if(e.code=='Escape'||e.code=='KeyR')sairReplay();return}if(mode=='rota')return;if(e.code=='Escape'&&!$('ana').hidden)anaClose();else if(e.code=='KeyR'&&(mode=='end'||mode=='pause')&&$('ana').hidden)fly();return}
  if(/^Arrow|Space|Tab/.test(e.code)&&e.code!='Tab')e.preventDefault();
  key[e.code]=true;if(e.repeat)return;
  ({KeyF:()=>flap(1),KeyV:()=>flap(-1),KeyC:()=>nextCam(),KeyP:()=>pause(true),Escape:()=>pause(true),KeyR:()=>fly(),KeyM:()=>snd(),KeyI:()=>setDig(!dig),KeyG:()=>trem(),KeyT:()=>AV.jato&&apLiga(),KeyN:()=>avancar(),KeyB:()=>act('zoom'),KeyZ:()=>act('rm'),KeyX:()=>{rng=Math.min(2,rng+1)}})[e.code]?.();
});
addEventListener('keyup',e=>{if(e.code=='Space'&&mode=='fly')e.preventDefault();key[e.code]=false});
const drop=()=>{for(const k in key)key[k]=false;for(const k in held)held[k]=false;stick.on=false;look.on=false;PT.clear()};
addEventListener('blur',()=>{drop();if(mode=='fly')pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode=='fly')pause(true)});
const trem=()=>{if(!AV.jato||S.gnd)return;S.trem=S.trem?0:1;motorzinho(1.1);if(emer.trem&&S.trem&&++emer.n>=2){emer.trem=0;emer.lib=1;S.trx=Math.max(S.trx,.43);RD.txt='O trem destravou. Espere as luzes verdes';RD.ate=S.t+5;diz('trem destravado')}};
const flap=d=>{const a=S.flap;S.flap=clamp(S.flap+d,0,3);if(a!=S.flap&&!emer.flaps)motorzinho(.8)};
const cabCls=()=>{document.body.classList.toggle('cab',cam==1&&mode!='menu');dashN=0};
const camName=()=>{cabCls();$('bcam').textContent=['Por fora','Cabine','Torre'][cam];$('bcam').setAttribute('aria-label','Mudar câmera. Atual: '+$('bcam').textContent)};
const nextCam=()=>{cam=(cam+1)%3;camInit=true;look.on=false;look.x=look.y=0;camName()};
const snd=()=>{mute=!mute;store.set('mute',mute);if(ac)ac.m.gain.value=mute?0:.5;$('bsnd').textContent=mute?'Sem som':'Som'};
function drag(el,fn,end){el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch{}el.pid=e.pointerId;fn(e)});el.addEventListener('pointermove',e=>{if(el.pid===e.pointerId)fn(e)});for(const t of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,()=>{el.pid=null;end?.()})}
drag($('thr'),e=>{const b=$('thr').getBoundingClientRect();if(mode=='fly')S.thr=clamp(1-(e.clientY-b.top-21)/(b.height-62),0,1)});
drag($('stk'),e=>{const b=$('stk').getBoundingClientRect(),R=b.width*.36;let x=(e.clientX-b.left-b.width/2)/R,y=(e.clientY-b.top-b.height/2)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const q=v=>Math.sign(v)*Math.abs(v)**1.35;stick.x=q(x);stick.y=q(y);stick.on=true},()=>{stick.on=false});
$('thr').addEventListener('keydown',e=>{if(e.code=='ArrowUp'||e.code=='ArrowDown'){e.stopPropagation();e.preventDefault();if(mode=='fly')S.thr=clamp(S.thr+(e.code=='ArrowUp'?.05:-.05),0,1)}});
/* Rato e toque na vista: na cabine opera o painel, por fora move o manche */
const act=id=>({ap:()=>apLiga(),msg:()=>avancar(),fu:()=>flap(-1),fd:()=>flap(1),rm:()=>{rng=Math.max(0,rng-1)},rp:()=>{rng=lay===LAY.wide&&!AV.jato?Math.min(2,rng+1):(rng+1)%3},gear:()=>trem(),zoom:()=>{perto=!perto;dashN=0},mfd:()=>{rng=(rng+1)%3},ins:()=>setDig(!dig),pfd:()=>setDig(!dig),cam:()=>nextCam(),snd:()=>snd(),pau:()=>pause(true)})[id]?.();
const PT=new Map(),gl=$('gl'),HOLD=['rl','rr','brk'];
const lever=(q,e)=>{const h=dashAt(e);if(q.id=='thr'){const L=lay.thr,b=gl.getBoundingClientRect(),z=dashS*L[3]*.62;S.thr=clamp(q.t0-(e.clientY-q.y0)/z,0,1)}else if(h&&h.id=='flp'){const L=lay.flp;S.flap=clamp(Math.round((h.y-L[1]-48)/((L[3]-76)/3)),0,3)}dashN=0};
gl.addEventListener('pointerdown',e=>{if(mode!='fly')return;e.preventDefault();try{gl.setPointerCapture(e.pointerId)}catch{}
  const h=cam==1?dashAt(e):{id:'yk'},q={id:h?h.id:'look',x0:e.clientX,y0:e.clientY};PT.set(e.pointerId,q);
  if(q.id=='look'){look.on=true}else if(q.id=='thr'){const L=lay.thr;if(Math.abs(h.y-thrY())>L[3]*.13)S.thr=clamp(1-(h.y-L[1]-L[3]*.12)/(L[3]*.62),0,1);q.t0=S.thr}else if(q.id=='flp')lever(q,e);else if(q.id=='yk'){stick.on=true;stick.x=stick.y=0}else if(HOLD.includes(q.id))held[q.id]=true;else if(q.id=='fcu'){held.fcu=true;FR.k=h.k;FR.t=.45;apTecla(h.k)}else{held[q.id]=true;act(q.id)}dashN=0});
gl.addEventListener('wheel',e=>{if(mode!='fly'||cam!=1)return;const h=dashAt(e);if(h&&h.id=='fcu'&&/[-+]$/.test(h.k)){e.preventDefault();if(Math.abs(e.deltaY)>3)apTecla(h.k.slice(0,-1)+(e.deltaY<0?'+':'-'))}},{passive:false});
$('tip').onclick=()=>avancar();
gl.addEventListener('pointermove',e=>{const q=PT.get(e.pointerId);if(!q){if(e.pointerType=='mouse'&&mode=='fly'&&cam==1){const h=dashAt(e);gl.style.cursor=h?h.id=='yk'||h.id=='thr'?'grab':'pointer':'default'}else gl.style.cursor='default';return}
  if(mode!='fly')return;const dx=e.clientX-q.x0,dy=e.clientY-q.y0;
  if(q.id=='look'){look.tx=clamp(dx*.0075,-105*D,105*D);look.ty=clamp(dy*-.005,-35*D,30*D)}else if(q.id=='yk'){const R=e.pointerType=='mouse'?130:75,f=v=>{v=clamp(v/R,-1,1);return Math.sign(v)*Math.abs(v)**1.3};stick.x=f(dx);stick.y=f(dy)}else if(q.id=='thr'||q.id=='flp')lever(q,e)});
for(const t of ['pointerup','pointercancel','lostpointercapture'])gl.addEventListener(t,e=>{const q=PT.get(e.pointerId);if(!q)return;PT.delete(e.pointerId);if(q.id=='look')look.on=false;else if(q.id=='yk')stick.on=false;else held[q.id]=false;dashN=0});
for(const b of ['rl','rr','brk'])drag($(b),()=>held[b]=true,()=>held[b]=false);
$('anab').onclick=anaOpen;$('anx').onclick=anaClose;$('scrub').oninput=e=>{AN.i=+e.target.value;anaDraw()};addEventListener('resize',anaDraw);$('fd').onclick=()=>flap(1);$('fu').onclick=()=>flap(-1);$('bcam').onclick=()=>{nextCam();$('bcam').blur()};$('bsnd').onclick=()=>{snd();$('bsnd').blur()};$('bpause').onclick=()=>pause(true);
$('bsnd').textContent=mute?'Sem som':'Som';
$('start').onclick=()=>{cam=+val('vis');look.x=look.y=0;camName();setDig(val('ins')=='1');fly()};$('again').onclick=()=>fly();$('restart').onclick=()=>fly();$('resume').onclick=()=>pause(false);
$('quit').onclick=$('tomenu').onclick=()=>{calaVoz();mode='menu';mis='dec';if(MISSAO>=0){MISSAO=-1;marca(cfgLida());aba('miss')}preparar_()};
$('rever').onclick=()=>revejo();$('rsai').onclick=()=>sairReplay();$('prox').onclick=()=>abreMissao(MISSAO+1);
$('lmis').onclick=e=>{const b=e.target.closest('button[data-i]');if(b&&!b.disabled)abreMissao(+b.dataset.i)};
const aba=k=>{const m=k=='miss';$('livre').hidden=m;$('miss').hidden=!m;const e=document.querySelector(`[name=modo][value=${k}]`);e.checked=true;if(m)listaMissoes()};
document.querySelectorAll('[name=modo]').forEach(e=>e.onchange=()=>aba(val('modo')));
const lab=()=>{$('su').textContent=inv()>0?'descer':'subir';$('sd').textContent=inv()>0?'subir':'descer'};$('inv').onchange=()=>{lab();save()};
const val=n=>document.querySelector(`[name=${n}]:checked`).value;
const cfgLida=()=>{const c=store.get('cfg',{});return{loc:'for',avi:'leve',mis:'dec',win:'0',hor:'dia',cli:'lim',eme:'nada',...Object.fromEntries(['loc','avi','mis','win','hor','cli','eme'].filter(k=>c[k]!=null).map(k=>[k,c[k]]))}};
const save=()=>MISSAO<0&&store.set('cfg',{mis:val('mis'),win:val('win'),as:$('assist').checked,inv:$('inv').checked,vis:val('vis'),ins:val('ins'),loc:val('loc'),avi:val('avi'),hor:val('hor'),cli:val('cli'),eme:val('eme'),lev:$('lev').checked});
const local=()=>{$('tit').textContent=LOC.titulo;$('sub').textContent=LOC.texto};
// a troca de aeroporto demora um instante: mostra o aviso antes de montar o cenário
const refaz=()=>{mis='dec';reset();gates.forEach(g=>g.visible=false)};
const fino=()=>{LEVE=$('lev').checked;PR=Math.min(devicePixelRatio||1,LEVE?1:1.75);R3.setPixelRatio(PR);draw.w=0};
let vez=0; // só o último pedido de cenário conta
function preparar_(cb){
  const b=$('start'),k=val('loc'),n=++vez,ms=document.querySelectorAll('#lmis button');b.disabled=true;b.textContent='Montando o cenário…';ms.forEach(q=>q.style.pointerEvents='none');
  const fim=t=>{b.disabled=false;b.textContent=t;ms.forEach(q=>q.style.pointerEvents='')};
  if(cb){mode='rota';RV=null;ui();$('rtit').textContent=LOCAIS[k].nome;$('rmsg').textContent='Montando o cenário…';$('rtx').innerHTML='';$('rmap').hidden=true}
  pedir(k).then(()=>setTimeout(()=>{if(n!=vez)return;fino();VIA.f=0;VIA.para=DEST[k];usarAviao(val('avi'));if(CL!==CLIMAS[val('cli')]||HORA!=val('hor')){HORA=val('hor');mudarClima(val('cli'))}if(LOC.k!=k||!mundo||mundo.leve!==LEVE)abrirMundo(k);else rotas();$('rmap').hidden=false;mode='menu';refaz();local();save();fim('Voar');if(cb)cb()},70),()=>{if(n!=vez)return;$('rmap').hidden=false;mode='menu';ui();fim('Sem conexão com os dados. Tente de novo')});
}
document.querySelectorAll('[name=avi],[name=loc],#lev').forEach(e=>e.onchange=()=>preparar_());
document.querySelectorAll('[name=hor],[name=cli]').forEach(e=>e.onchange=()=>{HORA=val('hor');mudarClima(val('cli'));save()});
function pause(on){if(on)calaVoz();mode=on?'pause':'fly';drop();ui()}
function fly(){if(LOC.k!=val('loc'))return preparar_(()=>fly());mis=val('mis');VIA.f=0;VIA.para=DEST[val('loc')];if(mis=='via')pedir(VIA.para).catch(()=>{});rotas();windK=+val('win');assist=$('assist').checked;save();drop();audio();mode='fly';msg=['',0];tt=1;reset();document.activeElement?.blur()}
function ui(){
  document.body.classList.toggle('idle',mode=='menu');document.body.classList.toggle('fly',mode=='fly');cabCls();
  $('menu').hidden=mode!='menu';$('rota').hidden=mode!='rota';$('rep').hidden=mode!='replay';$('end').hidden=mode!='end';$('ana').hidden=true;$('hud').hidden=mode!='fly';$('pause').hidden=mode!='pause';$('bar').hidden=$('tip').hidden=mode!='fly';
  $('wind').hidden=mode!='fly';$('wind').textContent=['Vento calmo','a 8 kt','a 15 kt, rajadas'].map((t,i)=>i?`Vento ${String((53+RUMO)%360).padStart(3,'0')}° ${t}`:t)[windK]+(CL.cob?'. '+CL.nome:'');
}
