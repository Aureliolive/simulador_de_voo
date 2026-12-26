'use strict';
/* ---------- Relevo: a pista vai de z=0 (cabeceira 36) a z=-1500 ---------- */
const EL=4,RL=1500,RW=40;
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=ss(0,1,x-a),v=ss(0,1,y-b);return lerp(lerp(hash(a,b),hash(a+1,b),u),lerp(hash(a,b+1),hash(a+1,b+1),u),v)};
const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1)*.3+noise(x*4.3,y*4.3+3)*.15;
function ground(x,z){
  const d=Math.hypot((x-700)/2300,(z+1000)/1750)+(fbm(x/500,z/500)-.5)*.3;
  const isl=ss(1,.86,d);
  let y=-14+isl*(20+fbm(x/300+9,z/300)*22);
  y+=ss(450,1700,x)*isl*isl*(80+fbm(x/620,z/620+4)*560);
  const out=Math.max(Math.abs(x-40)-190,Math.abs(z+750)-1000,0);
  return lerp(EL,y,ss(0,320,out));
}
const surf=(x,z)=>Math.max(0,ground(x,z));
const onRwy=(x,z)=>Math.abs(x)<RW/2+1&&z<2&&z>-RL-2;
const BOX=[[95,-560,30,24,11],[95,-620,30,24,11],[92,-480,9,9,24]]; // hangares e torre: x,z,larg,prof,alt
