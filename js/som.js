'use strict';
/* ---------- Som ---------- */
let ac,eng,engG,win,horn,mute=store.get('mute',false);
function audio(){
  if(ac){ac.resume().catch(()=>{});return}
  try{ac=new (window.AudioContext||webkitAudioContext)();const m=ac.createGain();m.gain.value=mute?0:.5;m.connect(ac.destination);ac.m=m;
    const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=520;engG=ac.createGain();engG.gain.value=0;lp.connect(engG);engG.connect(m);eng=[1,1.99].map(k=>{const o=ac.createOscillator();o.type='sawtooth';o.k=k;o.connect(lp);o.start();return o});
    const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;ac.nb=b;const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.5;win=ac.createGain();win.gain.value=0;s.connect(f);f.connect(win);win.connect(m);s.start();
    const h=ac.createOscillator();h.type='square';h.frequency.value=880;horn=ac.createGain();horn.gain.value=0;h.connect(horn);horn.connect(m);h.start();
  }catch{ac=null}
}
function burst(f,t,v){if(!ac)return;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ac.nb;q.type='bandpass';q.frequency.value=f;q.Q.value=2;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);s.connect(q);q.connect(g);g.connect(ac.m);s.start();s.stop(ac.currentTime+t)}
const chirp=v=>burst(1700,.22,clamp(.25+v*.2,0,1)),thud=()=>burst(130,1.1,2);
function sound(){if(!ac)return;if(AV.jato){const n=ac.currentTime,on=mode=='fly'?1:0,s=(p,v)=>p.setTargetAtTime(v,n,.12);eng.forEach(o=>s(o.frequency,(150+S.rpm*310)*o.k));s(engG.gain,on*(.025+S.rpm*.05));s(win.gain,on*(.05+S.rpm*.38+clamp(S.ias/110,0,1)**2*.18));s(horn.gain,on*(S.stall?.07:0));return}const n=ac.currentTime,on=mode=='fly'?1:0,s=(p,v)=>p.setTargetAtTime(v,n,.06);eng.forEach(o=>s(o.frequency,(38+S.rpm*62)*o.k));s(engG.gain,on*(.1+S.rpm*.2));s(win.gain,on*clamp(S.ias/60,0,1)**2*.25);s(horn.gain,on*(S.stall?.07:0))}
