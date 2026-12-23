# Buduje intro ulicy: szeroki kadr (zjazd) + klatki najazdu kończące się dokładnie w kadrze ulica.png
# Użycie: python gra/zrodla/intro-ulicy.py. Podgląd i kadry.json (do KADRY w gra/src/sceny/ulica.ts) lądują w podglad/.
import numpy as np,cv2,json
from pathlib import Path
from PIL import Image
KAT=Path(__file__).resolve().parent;REPO=KAT.parents[1];GRA=KAT.parent/'a';OR=REPO/'grafiki'/'oryginaly';POD=KAT/'podglad';POD.mkdir(exist_ok=True)
b=np.asarray(Image.open(OR/'ulica-3-szeroka.jpg').convert('RGB')).astype(np.float32)
u2=np.asarray(Image.open(OR/'ulica-2.jpg').convert('RGB'));cel=np.asarray(Image.open(GRA/'ulica.png').convert('RGB'))[104:]
SX,TX,SY,TY=.73496767,537.77824,.68553454,334.02658 # położenie ulicy 2 w ulicy 3, zmierzone
# jeden mur zamiast dwóch: górny schodzi aż do dachów
P=np.array([(797,262),(968,262),(952,305),(958,330),(975,345),(990,365),(1003,384),(1018,392),(1012,440),(1000,455),(960,468),(965,500),(985,522),(838,522),(868,455),(862,446),(838,462),(842,455),(835,450),(803,440),(804,372),(824,372),(820,350),(812,320)])
m=np.zeros(b.shape[:2],np.uint8);cv2.fillPoly(m,[P],255);m=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),3)
yy=np.arange(1024);m*=np.clip((518-yy)/22,0,1)[:,None]
src=b.copy();ref=b[200:262];kol=ref.mean(0)
for y in range(255,520):
    i=(y-200)%124;i=i if i<62 else 123-i;src[y]=ref[i]*.6+kol*.4
m[:]=np.round(m*8)/8; b=b*(1-m[...,None])+src*m[...,None]
# dół dosztukowany z ulicy 2, bo jej kadr wystaje 12 px pod szeroki
ext=cv2.copyMakeBorder(b,0,16,0,0,cv2.BORDER_REPLICATE);X=((np.arange(1792)-TX)/SX);Yy=((np.arange(1024,1040)-TY)/SY)
gx,gy=np.meshgrid(X,Yy);w=cv2.remap(u2.astype(np.float32),gx.astype(np.float32),np.minimum(gy,1023).astype(np.float32),cv2.INTER_LINEAR);ok=(gx>=0)&(gx<=1023);ext[1024:][ok]=w[ok]
b=ext
def widok(r,W=320,H=216):
    x,y,w,h=r;ss=4;mx,my=np.meshgrid(x+(np.arange(W*ss)+.5)/(W*ss)*w-.5,y+(np.arange(H*ss)+.5)/(H*ss)*h-.5)
    a=cv2.remap(b,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA)
    return np.clip(a+(a-cv2.GaussianBlur(a,(0,0),1.))*.55,0,255)
A=np.array([914-530,1024-1060*.675,1060,1060*.675]);x0=TX;y0=TY+SY*104*3.2;Z=np.array([x0,y0,SX*1024,SY*216*3.2]);N=36
stil=widok((A[0],0,1060,1024),320,round(1024/A[3]*216))
R=[];
for i in range(N):
    u=i/(N-1);e=u*u*(3-2*u);wh=A[2:]*(Z[2:]/A[2:])**e;t=(A[2]-wh[0])/(A[2]-Z[2]);xy=A[:2]+(Z[:2]-A[:2])*t;R.append([*xy,*wh])
fr=[widok(r) for r in R]
pr=np.concatenate([stil.reshape(-1,3),fr[-1].reshape(-1,3),cel.reshape(-1,3)]).astype(np.float32);p=1+(pr.max(1)-pr.min(1))/40
cv2.setRNGSeed(3);_,_,C=cv2.kmeans(pr[np.random.default_rng(2).choice(len(pr),24000,p=p/p.sum())],110,None,(3,40,.3),1,cv2.KMEANS_PP_CENTERS)
g=(np.arange(64)*4+2).astype(np.float32);lut=np.stack(np.meshgrid(g,g,g,indexing='ij'),-1).reshape(-1,3);lut=np.concatenate([C[((q[:,None]-C[None])**2).sum(2).argmin(1)] for q in np.array_split(lut,40)]).reshape(64,64,64,3).astype(np.uint8)
def q(a): i=(a/4).astype(int).clip(0,63);return lut[i[...,0],i[...,1],i[...,2]]
Image.fromarray(q(stil)).save(GRA/'przelot.png');by=np.tile(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]),(54,80))
S=Image.new('RGB',(320*6,216*6));print('różnica na styku',np.abs(fr[-1]-cel).mean())
for i,f in enumerate(fr):
    f=q(f);d=max(0,i-(N-5))/4*16;f=np.where((by<d)[...,None],cel,f);S.paste(Image.fromarray(f),(i%6*320,i//6*216))
S.save(GRA/'najazd.webp',quality=90,method=4)
# scena -> kadr: x' = a*x+e, y' = d*y+f
K=[[round(v,4) for v in (SX*3.2/r[2]*320,SY*3.2/r[3]*216,(TX-r[0])/r[2]*320,(TY+SY*104*3.2-r[1])/r[3]*216)] for r in R]
json.dump(K,open(POD/'kadry.json','w'));print(K[0],K[-1],stil.shape)
o=Image.new('RGB',(1290,660));o.paste(Image.open(GRA/'przelot.png').resize((640,stil.shape[0]*2),0),(0,0))
for j,i in enumerate((14,35)):o.paste(S.crop((i%6*320,i//6*216,i%6*320+320,i//6*216+216)).resize((480,324),0),(645,j*328))
o.save(POD/'intro.png')
