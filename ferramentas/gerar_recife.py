"""Gera dados/recife.js a partir do OpenStreetMap (ODbL).

Entradas, que não estão no repositório: as redes de ruas de Recife, Olinda, Camaragibe, São Lourenço e Cabo
(github.com/anvaka/index-large-cities, ramo gh-pages, lidas com place_pb2) e vistas do mapa do openstreetmap.org
(c1 e c2 zoom 13 da cidade, a1 a a3 zoom 16 do aeroporto, j1 e j2 zoom 15 de Jaboatão).
Ajuste os caminhos antes de correr de novo.
"""
import json,math,sys,base64,numpy as np,cv2
from scipy import ndimage as nd
from skimage.morphology import skeletonize
sys.path.insert(0,'.');import place_pb2
A=(-8.11397,-34.92723);B=(-8.13978,-34.91866);ky=110600.;kx=111320*math.cos(math.radians(8.12))
ex,ny=(B[1]-A[1])*kx,(B[0]-A[0])*ky;LEN=math.hypot(ex,ny);ux,uy=ex/LEN,ny/LEN
def loc(lat,lon):
    e,n=(lon-A[1])*kx,(lat-A[0])*ky;return e*uy-n*ux,-(e*ux+n*uy)
def geo(x,z):
    f=-z;e=f*ux+x*uy;n=f*uy-x*ux;return A[0]+n/ky,A[1]+e/kx
S=1527/1920
def merc(lat,lon,z):
    k=256*2**z;return (lon+180)/360*k,(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*k
def sampler(z,c):
    X0,Y0=merc(*c,z)
    def f(x,zz):
        X,Y=merc(*geo(x,zz),z);return ((X-X0)+960)*S,((Y-Y0)+523)*S
    return f
load=lambda i:cv2.cvtColor(cv2.imread(f'{i}.png'),cv2.COLOR_BGR2RGB)
near=lambda im,c,t:np.abs(im.astype(int)-np.array(c)).max(-1)<=t
def mosaico(l,z,gx,gz,topo=48,esq=2):
    s=np.zeros(gx.shape+(3,),np.uint8);seen=np.zeros(gx.shape,bool)
    for i,c in l:
        px,py=sampler(z,c)(gx,gz);ok=(px>esq)&(px<1488)&(py>topo)&(py<770)&~((px<282)&(py<86))&~seen
        s[ok]=cv2.remap(load(i),px.astype(np.float32),py.astype(np.float32),cv2.INTER_LINEAR)[ok];seen|=ok
    return s,seen
if __name__=='__main__':
    print('pista',LEN,math.degrees(math.atan2(ux,uy))%360,loc(*A),loc(*B),geo(*loc(-8.06,-34.88)))
    X0,Z0,W=-11000,-11000,26000;n=1300;g=(np.arange(n)+.5)*W/n;gx,gz=np.meshgrid(X0+g,Z0+g)
    CI=[('c1',(-8.035,-34.91)),('c2',(-8.15499,-34.90992))]
    s,seen=mosaico(CI,13,gx,gz)
    water=near(s,(171,211,223),14)&seen;green=(near(s,(173,209,158),16)|near(s,(200,215,171),12)|near(s,(180,200,155),14)|near(s,(155,200,160),18))&seen
    water[(~seen)&(gx<-3800)]=1
    ix=nd.distance_transform_edt(~seen,return_distances=False,return_indices=True);fora=(~seen)&(gx>=-3800);green[fora]=green[tuple(ix)][fora]
    PD=40;w2=np.pad(water,PD,mode='edge');w2=nd.binary_closing(w2>0,iterations=2)
    lab,k=nd.label(w2);sea=lab==(1+int(np.argmax(nd.sum(w2,lab,range(1,k+1)))));sea=nd.binary_closing(nd.binary_opening(nd.binary_fill_holes(sea),iterations=5),iterations=4)
    lab,k=nd.label(sea);sea=lab==(1+int(np.argmax(nd.sum(sea,lab,range(1,k+1)))))
    sd=(nd.distance_transform_edt(~sea)-nd.distance_transform_edt(sea))*W/n;cr=slice(PD,-PD);sd=nd.gaussian_filter(sd,1.5)[cr,cr];sea=sea[cr,cr];water=w2[cr,cr]
    inland=water&~nd.binary_dilation(sea,iterations=3);lab,k=nd.label(inland);sz=nd.sum(inland,lab,range(1,k+1));inland=np.isin(lab,1+np.flatnonzero(sz>14))
    dw=nd.distance_transform_edt(~inland)*W/n;ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    h=np.where(sd<0,np.maximum(sd*.03,-14),np.minimum(sd*.03,3)+4*ss(80,2500,sd))
    rng=np.random.default_rng(3);nz=sum(nd.gaussian_filter(rng.standard_normal((n,n)),q)*q*a for q,a in((38,1.),(17,.5),(8,.25)));nz=(nz-nz.min())/(nz.max()-nz.min())
    # morros: Guararapes, Ibura e Jordão, zona norte, Dois Irmãos, Olinda e o tabuleiro a oeste
    m=np.zeros((n,n))
    for la,lo,r,a in((-8.152,-34.938,1300,70),(-8.128,-34.958,2400,75),(-8.145,-34.985,3500,80),(-8.005,-34.925,3000,95),(-7.99,-34.955,3400,90),(-8.012,-34.853,700,45),(-8.06,-35.02,6500,80),(-7.965,-34.90,4000,70)):
        x,z=loc(la,lo);m=np.maximum(m,ss(1.1,.35,np.hypot(gx-x,gz-z)/r)*a)
    h=h+m*np.clip((nz-.28)*1.9,0,1)*ss(150,900,sd)*ss(30,420,dw)
    h=np.where(sd>0,h-2*(1-ss(0,300,dw))*ss(200,900,sd),h)
    air=1-ss(0,650,np.maximum(np.maximum(np.abs(gx)-620,np.abs(gz+1500)-1950),0));h=h*(1-air)+10*air
    q=260;idx=lambda a:cv2.resize(a.astype(np.float32),(q,q),interpolation=cv2.INTER_AREA)
    H=np.clip((idx(h)+14)/102*255,0,255).round().astype(np.uint8);G=np.clip(idx(nd.gaussian_filter(nd.binary_closing(green>0,iterations=1).astype(float),1))*255,0,255).astype(np.uint8)
    print('mar',sea.mean(),'água',inland.sum()*400/1e6,'km2 verde',green.mean(),'alt',h.max())
    def polys(mask,x0,z0,cell,eps,amin,blur=1.0):
        up=cv2.GaussianBlur(cv2.resize(mask.astype(np.float32),None,fx=3,fy=3,interpolation=cv2.INTER_LINEAR),(0,0),3*blur);cs,hi=cv2.findContours((up>.5).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);out=[]
        if hi is None:return out
        f=lambda c:[int(round(v)) for p in cv2.approxPolyDP(c,eps/cell*3,True)[:,0] for v in(x0+(p[0]/3+.17)*cell,z0+(p[1]/3+.17)*cell)]
        for i,c in enumerate(cs):
            if hi[0][i][3]<0 and cv2.contourArea(c)*(cell/3)**2>amin:
                holes=[];j=hi[0][i][2]
                while j>=0:
                    if cv2.contourArea(cs[j])*(cell/3)**2>amin*.5:holes.append(f(cs[j]))
                    j=hi[0][j][0]
                if len(f(c))>=6:out.append([f(c)]+[k for k in holes if len(k)>=6])
        return out
    # --- aeroporto a 2 m
    c=2.;cx0,cz0,cw,ch=-1300,-3900,2600,4700;ax,az=np.meshgrid(cx0+np.arange(int(cw/c))*c,cz0+np.arange(int(ch/c))*c)
    a,vis=mosaico([('a2',(-8.1265,-34.923)),('a1',(-8.109,-34.929)),('a3',(-8.144,-34.917))],16,ax,az);cv2.imwrite('aero.png',a[:,:,::-1])
    cl=lambda m,i:nd.binary_closing(m,iterations=i)
    taxi=cl(near(a,(188,187,203),12)&vis,3);taxi=nd.binary_opening(taxi,iterations=2);lab,k=nd.label(taxi);sz=nd.sum(taxi,lab,range(1,k+1));taxi=np.isin(lab,1+np.flatnonzero(sz>1500))&(np.abs(ax)<800)
    apr=near(a,(219,218,224),6)&vis&(np.abs(ax-20)<540)&(az<-350)&(az>-3200);apr=nd.binary_opening(cl(apr,5),iterations=4)
    wd=nd.binary_opening(cl(near(a,(173,209,158),12)|near(a,(180,199,153),12)|near(a,(200,215,171),8),3),iterations=4)&vis
    ter=nd.binary_opening(cl(near(a,(196,182,171),9)&vis,4),iterations=4)&(ax<-150)&(ax>-900)&(az>-3000)&(az<-1200)
    P=lambda m,e,ar,b=1:polys(m,cx0,cz0,c,e,ar,b)
    D=dict(taxi=P(taxi,1.6,1500),patio=P(apr,2.5,4000),mata=P(wd,8,8000,2),terminal=P(ter,3,2500),agua=polys(inland,X0,Z0,W/n,12,8000,.6))
    print({k:(len(v),sum(len(r) for p in v for r in p)//2) for k,v in D.items()})
    # --- ruas: a classe vem da cor da linha no mapa
    R=[[],[],[],[]];cor=lambda p,l:p.min(0) if 0 else np.abs(p-np.array(l)).max(-1)<=13
    im=[(load(i),sampler(13,q)) for i,q in CI];ras=np.zeros((2*n,2*n),np.uint8);tot=0;visto=set()
    def classe(p):
        L=np.hypot(*np.diff(p,axis=0).T);t=np.concatenate([[0],np.cumsum(L)]);u=np.linspace(0,t[-1],max(3,int(t[-1]/22)));x=np.interp(u,t,p[:,0]);z=np.interp(u,t,p[:,1])
        for m,f in im:
            px,py=f(x,z);i,j=np.rint(px).astype(int),np.rint(py).astype(int);ok=(i>3)&(i<1488)&(j>48)&(j<770)
            if ok.mean()<.7:continue
            c=m[j[ok],i[ok]].astype(int);v=[max((np.abs(c-np.array(k)).max(-1)<=16).mean() for k in l) for l in(((232,146,162),(249,178,156),(252,214,164)),((247,250,191),))]
            return 0 if v[0]>.45 else 1 if v[1]>.45 else 3
        return 3
    def poe(p,k,e):
        global tot
        p=cv2.approxPolyDP(np.array(p,np.float32).reshape(-1,1,2),e,False)[:,0].round().astype(int)
        if len(p)<2 or p[:,0].min()<X0 or p[:,1].min()<Z0 or p[:,0].max()>X0+W or p[:,1].max()>Z0+W:return
        o=[int(p[0][0]),int(p[0][1])]
        for a,b in zip(p,p[1:]):o+=[int(b[0]-a[0]),int(b[1]-a[1])]
        R[k].append(o);tot+=len(p);cv2.polylines(ras,[((p-np.array([X0,Z0]))/W*2*n).round().astype(np.int32)],False,255,1)
    for f in('3600303585','olinda','3600303695','3600303591','3600303752'):
        q=place_pb2.place();q.ParseFromString(open(f+'.pbf','rb').read());N={e.id:loc(e.lat,e.lon) for e in q.nodes}
        for w in q.ways:
            t=tuple(w.nodes);p=np.array([N[i] for i in t if i in N],np.float32)
            if len(p)<2 or t in visto:continue
            visto.add(t);d=np.hypot(*(p[0]-p[-1]))+np.hypot(*np.diff(p,axis=0).T).sum()
            if d<30:continue
            k=classe(p);poe(p,k,3.5 if k==3 else 3)
    print('ruas',[len(r) for r in R],'pontos',tot)
    # Jaboatão: linhas desenhadas no mapa, reduzidas ao eixo
    jx,jz=np.meshgrid(-3500+np.arange(4400)*2.5,-11000+np.arange(3700)*2.5);jm,jv=mosaico([('j1',(-8.162,-34.936)),('j2',(-8.19597,-34.93601))],15,jx,jz)
    perto=cv2.dilate(ras,np.ones((7,7)));pj=cv2.remap(perto,((jx-X0)/W*2*n).astype(np.float32),((jz-Z0)/W*2*n).astype(np.float32),cv2.INTER_NEAREST)>0
    for k,cs,t in((0,((232,146,162),(249,178,156),(252,214,164)),14),(1,((247,250,191),),12),(3,((255,255,255),),5)):
        mk=np.any([near(jm,c,t) for c in cs],0)&jv;mk=nd.binary_closing(mk,iterations=3 if k<3 else 1);mk=nd.binary_opening(mk,iterations=1);lab,q=nd.label(mk);sz=nd.sum(mk,lab,range(1,q+1));mk=np.isin(lab,1+np.flatnonzero(sz>(260 if k==3 else 400)))
        sk=skeletonize(mk)&~pj;viz=nd.convolve(sk.astype(int),np.ones((3,3)),mode='constant')-1;no=sk&(viz>2);seg=sk&~no;lab,q=nd.label(seg,np.ones((3,3)));ob=nd.find_objects(lab)
        for i,o in enumerate(ob):
            ys,xs=np.nonzero(lab[o]==i+1)
            if len(ys)<18:continue
            pt=set(zip(ys.tolist(),xs.tolist()));vz=lambda p:[(p[0]+a,p[1]+b) for a in(-1,0,1) for b in(-1,0,1) if(a or b) and (p[0]+a,p[1]+b) in pt]
            at=next((p for p in pt if len(vz(p))==1),next(iter(pt)));l=[];
            while at:
                l.append(at);pt.discard(at);v=vz(at);at=min(v,key=lambda q:abs(q[0]-at[0])+abs(q[1]-at[1])) if v else None
            poe([(-3500+(o[1].start+x)*2.5,-11000+(o[0].start+y)*2.5) for y,x in l],k,4.5)
        print('com Jaboatão',k,[len(r) for r in R],tot)
    D.update(x=X0,z=Z0,w=W,m=q and 260,h0=-14,hs=102,h=base64.b64encode(H.tobytes()).decode(),v=base64.b64encode(G.tobytes()).decode(),ruas=[';'.join(','.join(map(str,o)) for o in r) for r in R])
    js='/* Cenário do Recife. Ruas, água, matas e aeroporto derivados do OpenStreetMap.\n   (c) colaboradores do OpenStreetMap, licença ODbL 1.0: https://www.openstreetmap.org/copyright\n   Metros, origem na cabeceira 18, -z ao longo da pista. Relevo aproximado. */\nconst RECIFE='+json.dumps(D,separators=(',',':'))+';\n'
    open('/home/claude/simulador_de_voo/dados/recife.js','w').write(js);print(len(js)/1024,'KB')
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    f,a=plt.subplots(1,2,figsize=(22,12));a[0].imshow(h,extent=[X0,X0+W,Z0+W,Z0],cmap='terrain',vmin=-20);a[0].contour(gx,gz,sea,[.5],colors='b')
    for p in D['agua']:a[0].fill(p[0][::2],p[0][1::2],'c')
    for k,co,l in((3,'#444',.15),(1,'orange',.6),(0,'r',.8)):
        for o in R[k]:q=np.cumsum(np.array(o).reshape(-1,2),0);a[0].plot(q[:,0],q[:,1],color=co,lw=l)
    for k,co in(('mata','g'),('patio','#bbb'),('taxi','#557'),('terminal','r')):
        for p in D[k]:
            a[1].fill(p[0][::2],p[0][1::2],co)
            for q in p[1:]:a[1].fill(q[::2],q[1::2],'w')
    a[1].plot([0,0],[0,-LEN],'k--');a[1].set_aspect(1);a[1].set_xlim(-1300,1300);a[1].set_ylim(800,-3900);plt.tight_layout();plt.savefig('conf.png',dpi=70)
