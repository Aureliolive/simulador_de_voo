'use strict';
/* ---------- Emergências ---------- */
const emer={k:'nada',motor:0,flaps:0,trem:0,t:-99,lib:0,nome:''};
const EMN={motor:'Falha de motor',flaps:'Flaps travados',trem:'Trem preso'};
function emerZera(k){if(k=='surp')k=['motor','flaps',...(AV.jato?['trem']:[])][Math.random()*(AV.jato?3:2)|0];if(k=='trem'&&!AV.jato)k='flaps';Object.assign(emer,{k:k||'nada',motor:0,flaps:0,trem:0,t:-99,lib:0,nome:'',em:3+Math.random()*7})}
function emerPasso(dt){
  if(emer.k=='nada'||emer.nome)return;const che=apFinal(),h=S.p[1]-EL,z=S.p[2];if(!game.air)return;
  const ja=emer.k=='trem'?S.trem&&(S.trx<.95)&&S.trx>.3:emer.k=='flaps'?(che?S.t>4:S.t-emer.em>18):che?z<(AV.jato?5600:2350):h>(AV.jato?150:70)&&(emer.em-=dt)<0;if(!ja)return;
  emer[emer.k]=1;emer.nome=EMN[emer.k];emer.t=S.t;emer.n=0;for(let i=0;i<4;i++)setTimeout(()=>bip(i%2?700:950,.16),i*180);
  const t={motor:'falha de motor',flaps:'flaps travados',trem:'trem de pouso preso'}[emer.k];setTimeout(()=>{if(mode=='fly')torre(`Torre ${LOC.nome}: ciente da emergência, pista livre e bombeiros a postos`,`Simulador três meia, ciente, ${t}. Pista livre para você. Bombeiros a postos.`)},4200);diz(t,1.1,1,1);
}
function emerDica(){ // instrução do instrutor durante a emergência
  if(!emer.nome)return null;const n=S.t-emer.t;
  if(emer.trem)return S.trem?['Trem preso. Suba a alavanca e baixe de novo',1]:['Agora baixe o trem outra vez',1];
  if(n>7)return null;if(emer.motor)return[AV.jato?'Falha no motor 1. Segure o eixo com o leme e dê potência':'O motor perdeu força. Não deixe a velocidade cair',1];
  if(emer.flaps)return[`Flaps travados em 10°. Faça a final ${AV.jato?20:8} kt mais rápido`,1];return null;
}
/* ---------- Missões ---------- */
const MISSOES=[
  ['Primeiro voo','Decole da ilha com o avião a hélice.',{loc:'ilha',avi:'leve',mis:'dec',win:0,hor:'dia',cli:'lim',eme:'nada'}],
  ['De volta ao chão','Pouse na ilha, com tempo calmo.',{loc:'ilha',avi:'leve',mis:'pou',win:0,hor:'dia',cli:'lim',eme:'nada'}],
  ['Volta por Fortaleza','Circuito completo sobre a cidade, com vento lateral.',{loc:'for',avi:'leve',mis:'cir',win:1,hor:'por',cli:'lim',eme:'nada'}],
  ['Vento forte no Recife','Pouse com rajadas de 15 kt.',{loc:'rec',avi:'leve',mis:'pou',win:2,hor:'dia',cli:'lim',eme:'nada'}],
  ['Comandante de jato','Primeira decolagem do jato, em Fortaleza.',{loc:'for',avi:'jato',mis:'dec',win:0,hor:'dia',cli:'lim',eme:'nada'}],
  ['Só pelo ILS','Pouse o jato no Recife com neblina. A pista só aparece no fim.',{loc:'rec',avi:'jato',mis:'pou',win:0,hor:'dia',cli:'neb',eme:'nada'}],
  ['Motor falhando','O motor perde força na final de Fortaleza.',{loc:'for',avi:'leve',mis:'pou',win:0,hor:'dia',cli:'lim',eme:'motor'}],
  ['O trem não desce','Resolva o trem do jato antes de chegar à pista.',{loc:'rec',avi:'jato',mis:'pou',win:0,hor:'por',cli:'lim',eme:'trem'}],
  ['Noite de temporal','Jato, chuva forte, raios e pista molhada.',{loc:'for',avi:'jato',mis:'pou',win:1,hor:'noite',cli:'tem',eme:'nada'}],
  ['Fortaleza a Recife','A viagem inteira: decolagem, rota e pouso.',{loc:'for',avi:'jato',mis:'via',win:1,hor:'por',cli:'lim',eme:'nada'}],
  ['Aula de instrumentos','Monomotor digital na neblina de Fortaleza: siga as agulhas do ILS.',{loc:'for',avi:'digital',mis:'pou',win:0,hor:'dia',cli:'neb',eme:'nada'}]
];
let MISSAO=-1;const estrelas=p=>p==null?0:p>=90?3:p>=75?2:p>=55?1:0;
const feitas=()=>store.get('missoes',{});
function listaMissoes(){
  const f=feitas();$('lmis').innerHTML=MISSOES.map(([t,d],i)=>{const e=estrelas(f[i]),ab=i==0||estrelas(f[i-1])>0;return`<button type="button" data-i="${i}" ${ab?'':'disabled'}><span class="mn">${i+1}</span><span class="mt"><b>${t}</b><small>${ab?d:'Ganhe uma estrela na missão anterior'}</small></span><span class="me" aria-label="${e} de 3 estrelas">${ab?'★'.repeat(e)+'<i>'+'★'.repeat(3-e)+'</i>':'🔒'}</span></button>`}).join('');
  const t=Object.values(f).reduce((a,p)=>a+estrelas(p),0);$('tmis').textContent=`${t} de ${MISSOES.length*3} estrelas`;
}
function abreMissao(i){MISSAO=i;marca(MISSOES[i][2]);preparar_(()=>fly())}
const marca=c=>{for(const n in c){const e=document.querySelector(`[name=${n}][value="${c[n]}"]`);if(e)e.checked=true}};
