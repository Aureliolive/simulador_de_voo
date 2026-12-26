"""Gera dados/fortaleza.js a partir do OpenStreetMap (ODbL).

Entradas, que não estão no repositório: uma extração Overpass das ruas de Fortaleza (JSON)
e três vistas do mapa do openstreetmap.org (v1 zoom 16 do aeroporto, v2 e v3 zoom 13 da cidade).
Ajuste os caminhos antes de correr de novo.
"""
import json,math,glob,base64,numpy as np,cv2
from scipy import ndimage as nd
A=(-3.773011,-38.544922);B=(-3.779428,-38.520954);ky=110574.;kx=111320*math.cos(math.radians(3.776))
ex,ny=(B[1]-A[1])*kx,(B[0]-A[0])*ky;LEN=math.hypot(ex,ny);ux,uy=ex/LEN,ny/LEN
def loc(lat,lon):
    e,n=(lon-A[1])*kx,(lat-A[0])*ky;return e*uy*-1*-1*0+(-(-e*uy+0)*0)+ (e*uy-n*ux), -(e*ux+n*uy)
def geo(x,z):
    f=-z;e=f*ux+x*uy;n=f*uy-x*ux;return A[0]+n/ky,A[1]+e/kx
S=1527/1920
def merc(lat,lon,z):
    k=256*2**z;return (lon+180)/360*k,(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*k
def sampler(img,z,clat,clon):
    X0,Y0=merc(clat,clon,z);h,w=img.shape[:2]
    def f(x,zz):
        la,lo=geo(x,zz);X,Y=merc(la,lo,z);px=((X-X0)+960)*S;py=((Y-Y0)+(54+992)/2)*S
        return px,py
    return f
def load(i): return cv2.cvtColor(cv2.imread(f'v{i}.jpg'),cv2.COLOR_BGR2RGB)
near=lambda im,c,t:np.abs(im.astype(int)-np.array(c)).max(-1)<=t
if __name__=='__main__':
    print(loc(*A),loc(*B),loc(-3.72,-38.52),[round(v,5) for v in geo(*loc(-3.72,-38.52))])
    # --- cidade: classes a 20 m numa área de 26 km
    X0,Z0,W=-12000,-15000,26000;n=1300;g=(np.arange(n)+.5)*W/n;gx,gz=np.meshgrid(X0+g,Z0+g)
    water=np.zeros((n,n));green=np.zeros((n,n));sand=np.zeros((n,n));seen=np.zeros((n,n),bool)
    for i,c in((2,(-3.74496,-38.52493)),(3,(-3.82495,-38.52493))):
        im=load(i);px,py=sampler(im,13,*c)(gx,gz);ok=(px>1)&(px<1485)&(py>90)&(py<770)&~seen
        s=cv2.remap(im,px.astype(np.float32),py.astype(np.float32),cv2.INTER_LINEAR)
        w=near(s,(171,211,223),13);gr=near(s,(173,209,158),16)|near(s,(200,215,171),12)|near(s,(180,200,155),14)|near(s,(155,200,160),18);sa=near(s,(245,233,198),10)
        water[ok]=w[ok];green[ok]=gr[ok];sand[ok]=sa[ok];seen|=ok
    # norte sem cobertura é mar
    water[(~seen)&(gx<-7600)]=1;water[(gx<-8300)&(gz>6500)]=1;PD=40;water=np.pad(water,PD,mode='edge')
    water=nd.binary_closing(water>0,iterations=2)
    lab,k=nd.label(water);sz=nd.sum(water,lab,range(1,k+1));sea=lab==(1+int(np.argmax(sz)));sea=nd.binary_closing(nd.binary_opening(nd.binary_fill_holes(sea),iterations=4),iterations=4)
    lab2,k2=nd.label(sea);sea=lab2==(1+int(np.argmax(nd.sum(sea,lab2,range(1,k2+1)))))
    sdp=(nd.distance_transform_edt(~sea)-nd.distance_transform_edt(sea))*W/n;cr=slice(PD,-PD);sdp=nd.gaussian_filter(sdp,1.5)[cr,cr];sea=sea[cr,cr];water=water[cr,cr]
    inland=water&~nd.binary_dilation(sea,iterations=3);lab,k=nd.label(inland);sz=nd.sum(inland,lab,range(1,k+1));inland=np.isin(lab,1+np.flatnonzero(sz>14))
    print('mar',sea.mean(),'aguas',k,inland.sum()*400/1e6,'km2','verde',green.mean())
    sd=sdp
    dw=nd.distance_transform_edt(~inland)*W/n
    ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    h=np.where(sd<0,np.maximum(sd*.03,-14),np.minimum(sd*.035,3)+22*ss(80,4200,sd))
    h=np.where((sd>0),h-4*(1-ss(0,350,dw))*ss(200,900,sd),h)
    air=1-ss(0,500,np.maximum(np.maximum(np.abs(gx)-600,np.abs(gz+1377)-1900),0));h=h*(1-air)+25*air
    m=260;idx=lambda a:cv2.resize(a.astype(np.float32),(m,m),interpolation=cv2.INTER_AREA)
    H=np.clip((idx(h)+14)/42*255,0,255).round().astype(np.uint8)
    G=np.clip(idx(nd.gaussian_filter(nd.binary_closing(green>0,iterations=1).astype(float),1))*255,0,255).astype(np.uint8)
    def polys(mask,x0,z0,cell,eps,amin,blur=1.0):
        up=cv2.GaussianBlur(cv2.resize(mask.astype(np.float32),None,fx=3,fy=3,interpolation=cv2.INTER_LINEAR),(0,0),3*blur);cs,hi=cv2.findContours((up>.5).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);out=[]
        if hi is None:return out
        q=lambda c:[int(round(v)) for p in cv2.approxPolyDP(c,eps/cell*3,True)[:,0] for v in(x0+(p[0]/3+.17)*cell,z0+(p[1]/3+.17)*cell)]
        for i,c in enumerate(cs):
            if hi[0][i][3]<0 and cv2.contourArea(c)*(cell/3)**2>amin:
                holes=[];j=hi[0][i][2]
                while j>=0:
                    if cv2.contourArea(cs[j])*(cell/3)**2>amin*.5:holes.append(q(cs[j]))
                    j=hi[0][j][0]
                if len(q(c))>=6:out.append([q(c)]+[k for k in holes if len(k)>=6])
        return out
    wat=polys(inland,X0,Z0,W/n,12,8000,.6)
    # --- aeroporto a 2 m
    im=load(1);cx0,cz0,cw,ch=-1350,-3700,2700,4500;c=2.;gx2,gz2=np.meshgrid(cx0+np.arange(int(cw/c))*c,cz0+np.arange(int(ch/c))*c)
    px,py=sampler(im,16,-3.77599,-38.53251)(gx2,gz2);s=cv2.remap(im,px.astype(np.float32),py.astype(np.float32),cv2.INTER_LINEAR,borderValue=(255,255,255));cv2.imwrite('aero.png',s[:,:,::-1])
    vis=(px>0)&(px<1490)&(py>85)&(py<775)
    cl=lambda m,i:nd.binary_closing(m,iterations=i)
    taxi=cl(near(s,(188,187,203),12)&vis,3);taxi=nd.binary_opening(taxi,iterations=2)
    apr=near(s,(219,218,224),6)&vis;inside=(gx2>-520)&(gx2<760)&(gz2<250)&(gz2>-3000);apr=nd.binary_opening(cl(apr&inside,5),iterations=4)
    lab,k=nd.label(taxi);sz=nd.sum(taxi,lab,range(1,k+1));taxi=np.isin(lab,1+np.flatnonzero(sz>1500))&(np.abs(gx2)<700)
    wd=nd.binary_opening(cl(near(s,(173,209,158),12)|near(s,(180,199,153),12),3),iterations=4)&vis
    op=cl(near(s,(171,211,223),12)&vis,6);op=nd.binary_opening(op,iterations=5)
    ter=nd.binary_opening(cl(near(s,(196,182,171),9)&vis,4),iterations=4);lab,k=nd.label(ter);sz=nd.sum(ter,lab,range(1,k+1));ter=np.isin(lab,1+np.flatnonzero(sz>900))&(gx2>150)&(gx2<900)&(gz2>-2100)&(gz2<200)
    P=lambda m,e,a,b=1:polys(m,cx0,cz0,c,e,a,b)
    D=dict(taxi=P(taxi,1.6,1500),patio=P(apr,2.5,4000),mata=P(wd,8,8000,2),terminal=P(ter,3,2500),agua=wat+P(op,5,6000,2))
    print({k:(len(v),sum(len(r) for p in v for r in p)//2) for k,v in D.items()})
    # --- ruas (OSM)
    d=json.load(open(glob.glob('/home/claude/ext/vitor*/cache/960*.json')[0]));N={e['id']:loc(e['lat'],e['lon']) for e in d['elements'] if e['type']=='node'}
    cls={'trunk':0,'primary':0,'trunk_link':2,'primary_link':2,'secondary':1,'secondary_link':2,'tertiary':2,'tertiary_link':2,'busway':2};R=[[],[],[],[]];tot=0
    for w in d['elements']:
        if w['type']!='way' or 'tags' not in w:continue
        hw=w['tags'].get('highway')
        if hw in('dummy','bus_stop') or w['tags'].get('tunnel')=='yes':continue
        p=np.array([N[i] for i in w['nodes'] if i in N],np.float32)
        if len(p)<2:continue
        k=cls.get(hw,3);p=cv2.approxPolyDP(p.reshape(-1,1,2),4 if k==3 else 3,False)[:,0].round().astype(int)
        if len(p)<2 or p[:,0].min()<X0 or p[:,1].min()<Z0 or p[:,0].max()>X0+W or p[:,1].max()>Z0+W:continue
        o=[int(p[0][0]),int(p[0][1])]
        for a,b in zip(p,p[1:]):o+=[int(b[0]-a[0]),int(b[1]-a[1])]
        R[k].append(o);tot+=len(p)
    print('ruas',[len(r) for r in R],'pontos',tot)
    D.update(x=X0,z=Z0,w=W,m=m,h=base64.b64encode(H.tobytes()).decode(),v=base64.b64encode(G.tobytes()).decode(),ruas=[';'.join(','.join(map(str,o)) for o in r) for r in R])
    js='/* Cenário de Fortaleza. Ruas, água, matas e aeroporto derivados do OpenStreetMap.\n   (c) colaboradores do OpenStreetMap, licença ODbL 1.0: https://www.openstreetmap.org/copyright\n   Metros, origem na cabeceira 13, -z ao longo da pista. Relevo aproximado, sem levantamento. */\nconst FORTALEZA='+json.dumps(D,separators=(',',':'))+';\n'
    open('/home/claude/simulador_de_voo/dados/fortaleza.js','w').write(js);print(len(js)/1024,'KB')
    # conferência
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    f,a=plt.subplots(1,2,figsize=(19,10));a[0].imshow(h,extent=[X0,X0+W,Z0+W,Z0],cmap='terrain');a[0].contour(gx,gz,sea,[.5],colors='b')
    for p in D['agua']:a[0].fill(p[0][::2],p[0][1::2],'c')
    for o in R[0]:q=np.cumsum(np.array(o).reshape(-1,2),0);a[0].plot(q[:,0],q[:,1],'r-',lw=.5)
    for k,co in(('mata','g'),('patio','#bbb'),('taxi','#557'),('terminal','r'),('agua','c')):
        for p in D[k]:
            a[1].fill(p[0][::2],p[0][1::2],co)
            for q in p[1:]:a[1].fill(q[::2],q[1::2],'w')
    a[1].fill([-22,22,22,-22],[0,0,-2755,-2755],'k');a[1].set_xlim(-1350,1350);a[1].set_ylim(800,-3700);a[1].set_aspect(1);plt.tight_layout();plt.savefig('conf.png',dpi=80)
