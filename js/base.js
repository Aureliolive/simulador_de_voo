'use strict';
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),D=Math.PI/180,KT=1.94384,FT=3.28084;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('p36-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('p36-'+k,JSON.stringify(v))}catch{}}};
