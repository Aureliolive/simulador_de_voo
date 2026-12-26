'use strict';
/* ---------- Aeroportos e relevo ----------
   Em cada local a pista em uso começa em z=0 e segue para -z. EL é a elevação em metros,
   RL e RW o comprimento e a largura da pista, RUMO o rumo magnético da pista em graus. */
const LOCAIS={
  for:{k:'for',nome:'Fortaleza',titulo:'Fortaleza, pista 13',texto:'Aeroporto Pinto Martins, 2.755 m de pista real, com a cidade e o mar à esquerda.',pista:'13',op:'31',EL:25,RL:2755,RW:45,RUMO:126,area:[-12000,-15000,26000],torre:[-210,62,-1010],box:[]},
  rec:{k:'rec',nome:'Recife',titulo:'Recife, pista 18',texto:'Aeroporto dos Guararapes, 3.007 m de pista real. A aproximação passa por cima da cidade, com o mar à esquerda.',pista:'18',op:'36',EL:10,RL:3007,RW:45,RUMO:184,area:[-11000,-11000,26000],torre:[-395,47,-1700],box:[]},
  ilha:{k:'ilha',nome:'Ilha',titulo:'Ilha, pista 36',texto:'Uma ilha imaginária com montanha e 1500 m de asfalto.',pista:'36',op:'18',EL:4,RL:1500,RW:40,RUMO:0,area:[-2800,-4500,7000],torre:[78,28,-480],
    box:[[95,-560,30,24,11],[95,-620,30,24,11],[92,-480,9,9,24]]} // obstáculos: x, z, largura, profundidade, altura
};
let LOC=LOCAIS.ilha,EL=4,RL=1500,RW=40,RUMO=0,BOX=LOC.box;
const rumo=ps=>((Math.round(ps/D+RUMO)%360)+360)%360||360;
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=ss(0,1,x-a),v=ss(0,1,y-b);return lerp(lerp(hash(a,b),hash(a+1,b),u),lerp(hash(a,b+1),hash(a+1,b+1),u),v)};
const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1)*.3+noise(x*4.3,y*4.3+3)*.15;
function ground(x,z){
  if(cidade)return groundFor(x,z);
  const d=Math.hypot((x-700)/2300,(z+1000)/1750)+(fbm(x/500,z/500)-.5)*.3;
  const isl=ss(1,.86,d);
  let y=-14+isl*(20+fbm(x/300+9,z/300)*22);
  y+=ss(450,1700,x)*isl*isl*(80+fbm(x/620,z/620+4)*560);
  const out=Math.max(Math.abs(x-40)-190,Math.abs(z+750)-1000,0);
  return lerp(EL,y,ss(0,320,out));
}
const surf=(x,z)=>Math.max(0,ground(x,z));
const onRwy=(x,z)=>Math.abs(x)<RW/2+1&&z<2&&z>-RL-2;
