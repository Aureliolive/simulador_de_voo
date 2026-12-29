'use strict';
/* ---------- Aeronaves ----------
   Massa em kg, medidas em metros, velocidades de referência em nós. Os coeficientes
   rodam o avião em rad/s² na velocidade de referência vr (m/s). */
const AVIOES={
  leve:{k:'leve',nome:'Monomotor',M:1100,S:16.2,b:10.8,I:[1300,1800,2700],gear:[[-1.3,-1.15,-.45,52000],[1.3,-1.15,-.45,52000],[0,-1.15,1.15,30000]],amo:.125,
    T:3700,Tv:95,T0:40,sp:1.8,vr:35,cl0:.3,cla:5,df:.55,as:16,cd0:.031,ki:.055,cf:.05,Ce:5,Cm:13,dq:4.5,Cl:4.5,dp:5,Cb:1.2,Cn:1.5,Cv:4,dr:2.4,kp:7,kd:4,kph:3.5,kdp:1.2,rp:14,bk:36,gu:1,
    h:1.07,bar:.45,asa:22,olho:[0,0,0],vs:[49,43],vmo:[120,140],asi:140,vrot:52,vtx:'55',vlift:61,vapp:65,vmin:54,vmax:78,vtd:54,vcir:95,flare:30,alvo:152,alvoT:'500 ft',narz:'8°',fdec:1,fpou:2,
    z0:3000,v0:35,t0:.4,fin:[2500,1800,1150,600],passa:[60,95],gr:1,cam:[13,3.4,7,22],torre:18,menu:[13,2.4],som:.11,folga:4},
  // treinador com painel digital: 180 HP, 1.157 kg e cruzeiro de 120 kt
  digital:{k:'digital',nome:'Monomotor digital',vidro:1,ap:1,M:1157,S:16.2,b:11,I:[1350,1850,2750],gear:[[-1.3,-1.15,-.45,54000],[1.3,-1.15,-.45,54000],[0,-1.15,1.15,31000]],amo:.125,
    T:4500,Tv:102,T0:40,sp:1.9,vr:35,cl0:.3,cla:5,df:.6,as:16,cd0:.030,ki:.054,cf:.055,Ce:5,Cm:13,dq:4.5,Cl:4.4,dp:5,Cb:1.2,Cn:1.5,Cv:4,dr:2.4,kp:7,kd:4,kph:3.5,kdp:1.2,rp:14,bk:36,gu:1,
    h:1.07,bar:.45,asa:22,olho:[0,0,0],vs:[50,43],vmo:[129,163],asi:160,vrot:55,vtx:'58',vlift:64,vapp:66,vmin:55,vmax:79,vtd:55,vcir:100,flare:30,alvo:152,alvoT:'500 ft',narz:'8°',fdec:1,fpou:2,
    z0:3000,v0:35.5,t0:.38,fin:[2500,1800,1150,600],passa:[60,95],gr:1,cam:[13,3.4,7,22],torre:18,menu:[13,2.4],som:.11,folga:4},
  jato:{k:'jato',nome:'Jato',M:62000,S:122,b:34,I:[1.0e6,3.2e6,4.0e6],gear:[[-3.4,-3.55,-.9,1.4e6],[3.4,-3.55,-.9,1.4e6],[0,-3.55,12,2.1e5]],amo:.17,
    T:232000,Tv:420,T0:6000,sp:.5,vr:72,cl0:.2,cla:5.5,df:1,as:15,cd0:.021,ki:.045,cf:.07,Ce:.62,Cm:1.35,dq:1.6,Cl:1,dp:2.1,Cb:.25,Cn:.18,Cv:.5,dr:.6,kp:1.5,kd:1.7,kph:1.5,kdp:1.1,rp:4.5,bk:28,gu:.35,
    h:3.35,bar:1.6,asa:12,olho:[-.3,1.0,14.4],vs:[142,108],vmo:[250,300],asi:300,vrot:138,vtx:'140',vlift:150,vapp:138,vmin:122,vmax:156,vtd:130,vcir:215,flare:60,alvo:457,alvoT:'1500 ft',narz:'10°',fdec:2,fpou:3,jato:1,ap:1,
    z0:7000,v0:72,t0:.33,fin:[5500,3800,2400,1300],passa:[140,280],gr:2.4,cam:[50,13,24,60],torre:52,menu:[44,5],som:0,folga:16}
};
let AV=AVIOES.leve;
