'use strict';
/* ---------- Instrutor ---------- */
function tip(){
  const k=S.ias*KT,h=(S.p[1]-EL)*FT,z=S.p[2],g=game;
  if(S.stall)return['Perda! Baixe o nariz e dê potência',1];
  if(!g.air){
    if(S.thr<.9)return[`Potência a 100% ${TOUCH?'(alavanca vermelha)':'(tecla W)'}`];
    if(k<AV.vrot)return[`Mantenha o eixo da pista. Espere pelos ${AV.vtx} kt`];
    return['Puxe o manche de leve: nariz a cerca de '+AV.narz,1];
  }
  if(ap.on){const f=emer.flaps?3:S.flap;if(apFinal()&&z>0){if(AV.jato&&!S.trem&&z<6800)return['Baixe o trem de pouso',1];if(z<AV.fin[0]*1.5&&f<2)return['Flaps a 20°'];if(z<AV.fin[1]&&f<3)return['Flaps a 30° para o pouso']}else if(AV.jato&&S.trem&&S.vs>2&&h>120)return['Recolha o trem'];else if(AV.jato&&S.flap&&h>900&&!apFinal())return['Recolha os flaps'];return[ap.app?`Piloto automático no ILS. Assuma aos 200 ft`:ap.nav?'Piloto automático na rota':`Piloto automático: ${ap.alt} ft, rumo ${String(ap.rumo).padStart(3,'0')}`]}
  if(S.gnd){if(g.td)return[S.thr>.1?'Potência a zero e mantenha o eixo':'Trave até parar']}
  if(AV.jato&&S.trem&&S.vs>2&&h>120&&mis!='pou')return['A subir. Recolha o trem'];
  if(mis=='dec')return[k<AV.vmin+6?'Baixe um pouco o nariz para ganhar velocidade':'Asas niveladas. Suba até '+AV.alvoT];
  if(mis=='via'&&!VIA.f){const q=GATES.via[Math.min(gi,GATES.via.length-1)],a=wrap(Math.atan2(q[0]-S.p[0],-(q[2]-S.p[2]))-S.ps)/D;if(k<AV.vmin+6)return['Baixe um pouco o nariz para ganhar velocidade'];if(AV.jato&&S.flap&&h>900)return['Recolha os flaps'];return[(Math.abs(a)>12?`Vire à ${a<0?'esquerda':'direita'}, ${Math.round(Math.abs(a))}°`:'Siga a rota azul do radar e continue a subir')+(AV.ap&&h>(AV.jato?400:150)?'. Tecla T liga o piloto automático':'')]}
  if(mis=='cir'&&gi<7){
    const q=GATES.cir[gi],a=wrap(Math.atan2(q[0]-S.p[0],-(q[2]-S.p[2]))-S.ps)/D,dh=(q[1]-S.p[1])*FT;
    let s=Math.abs(a)>12?`Vire à ${a<0?'esquerda':'direita'}, ${Math.round(Math.abs(a))}°`:'Direto à porta vermelha';
    if(gi>1&&k>AV.vcir)s+=AV.jato?'. Reduza para 45%':'. Reduza para 60%';else if(dh>150)s+='. Suba';else if(dh<-150)s+='. Desça';
    if(gi>=5&&S.flap<2)s+='. Flaps a 20°';else if(gi==6&&!S.trem)s+='. Baixe o trem';return[s];
  }
  if(z<-RL)return['Passou a pista. Recomece para tentar outra vez'];
  if(!S.trem&&z<4500&&z>-500)return['Baixe o trem de pouso',1];
  if(k<AV.vmin&&h>25+AV.h*3)return['Lento demais. Mais potência',1];
  if(h<AV.flare&&z<250)return['Arredonde: potência a zero, puxe de leve'];
  if(S.flap<3&&!emer.flaps&&z<AV.fin[1])return['Flaps a 30° para o pouso'];
  if(z>0){
    const an=Math.atan2(S.p[1]-EL-AV.h+.07,z+300)/D;
    if(Math.abs(S.p[0])>12+z*.03)return[`Está à ${S.p[0]>0?'direita':'esquerda'} do eixo. Corrija para a ${S.p[0]>0?'esquerda':'direita'}`];
    if(an>3.6)return['Alto. Reduza a potência e baixe o nariz'];
    if(an<2.4)return['Baixo. Dê potência e segure o nariz'];
    if(k>AV.vmax+(emer.flaps?AV.jato?25:12:0))return[`Rápido. Reduza para cerca de ${AV.vapp} kt`];
    return[`Na rampa. Mantenha ${AV.vapp} kt e o eixo`];
  }
  return['Potência a zero. Deixe assentar'];
}
// alerta se a trajetória atual encontra relevo nos próximos 16 s
const terrain=()=>!S.gnd&&[4,8,12,16].some(t=>{const x=S.p[0]+S.v[0]*t,z=S.p[2]+S.v[2]*t,g=ground(x,z);return g>EL+14&&g>S.p[1]+S.v[1]*t-15});
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const TOUCH=matchMedia('(pointer:coarse)').matches;
