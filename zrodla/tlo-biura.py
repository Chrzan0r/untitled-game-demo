# Biuro: grafika JD (1792x1024) -> tło 378x216 w 96 kolorach, warstwa foteli i stolika oraz siedzące postacie.
# Użycie: python3 tlo-biura.py <grafika JD> <katalog a/>. Wymaga numpy, opencv i Pillow.
import os,sys,numpy as np,cv2
from PIL import Image,ImageDraw
A=sys.argv[2].rstrip('/')+'/'
im=Image.open(sys.argv[1]).convert('RGB');W,H=378,216
s=np.asarray(im.resize((W,H),Image.BOX)).astype(np.float32)
s=np.clip(s+(s-cv2.GaussianBlur(s,(0,0),1.0))*.55,0,255)

# ---- mur za oknem: z generatora wyszedł pojedynczy klocek, tu zamyka całą ulicę ----
P=Image.fromarray(s.astype(np.uint8));o=P.copy();d=ImageDraw.Draw(o);rng=np.random.default_rng(4)
d.rectangle((169,55,226,61),fill=(34,74,104));d.line((169,55,226,55),fill=(24,50,82));d.line((169,58,226,58),fill=(42,88,116))
d.rectangle((169,62,226,101),fill=(38,54,86));d.line((169,62,226,62),fill=(74,104,140))
for x in range(169,226,6): d.rectangle((x,59,x+3,62),fill=(38,54,86));d.line((x,59,x+3,59),fill=(74,104,140))
for x in range(176,226,12): d.line((x,64,x,101),fill=(28,40,68));d.line((x+1,64,x+1,101),fill=(48,66,100))
for y in (73,85): d.line((169,y,226,y),fill=(28,40,68))
for _ in range(150):
    x,y=int(rng.integers(169,227)),int(rng.integers(63,101));d.point((x,y),fill=[(32,46,76),(46,64,96)][int(rng.integers(2))])
for x in (181,199,217): d.point((x,57),fill=(255,70,90));d.point((x,58),fill=(150,40,70))
d.rectangle((186,91,196,101),fill=(18,22,44));d.rectangle((187,92,195,92),fill=(255,190,90));d.rectangle((188,93,194,101),fill=(26,30,56));d.line((191,93,191,101),fill=(12,14,32)) # brama
d.rectangle((169,102,206,107),fill=(30,62,106))
for y in range(102,108): 
    for x in range(169,207):
        if rng.random()<.4: d.point((x,y),fill=[(46,104,158),(22,44,86),(64,132,184)][int(rng.integers(3))])
for y in range(102,108): d.point((189+(y%2),y),fill=(220,160,90));d.point((193-(y%2),y),fill=(150,110,90))
m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon([(169,55),(226,55),(226,62),(217,74),(211,84),(207,92),(206,107),(173,107),(173,80),(169,70)],fill=255)
P.paste(o,(0,0),m);s=np.asarray(P).astype(np.float32)

# ---- paleta ----
X=s.reshape(-1,3);cv2.setRNGSeed(3);sat=X.max(1)-X.min(1);p=1+sat/40
idx=np.random.default_rng(2).choice(len(X),24000,p=p/p.sum())
_,_,C=cv2.kmeans(X[idx],96,None,(3,40,.3),2,cv2.KMEANS_PP_CENTERS)
q=C[((X[:,None]-C[None])**2).sum(2).argmin(1)].reshape(H,W,3).astype(np.uint8)
tlo=Image.fromarray(q);tlo.save(A+'biuro.png')

# ---- warstwy z przodu; punkty w powiększeniu 8x od (70,125) ----
def maska(*ks):
    m=Image.new('L',(W*8,H*8),0);d=ImageDraw.Draw(m)
    for k in ks: d.polygon([(x+560,y+1000) for x,y in k],fill=255)
    return m.resize((W,H),Image.BOX).point(lambda v:255 if v>127 else 0)
def warstwa(m): r=Image.new('RGBA',(W,H));r.paste(tlo,(0,0),m);return r
FL=[(46,105),(150,82),(330,76),(365,110),(372,235),(640,246),(660,270),(660,520),(640,592),(608,592),(600,555),(446,610),(432,702),(385,698),(385,632),(135,588),(130,648),(98,642),(78,400)]
FP=[(1320,180),(1338,105),(1400,82),(1640,108),(1678,130),(1655,290),(1655,565),(1637,638),(1598,632),(1598,582),(1380,634),(1376,702),(1333,698),(1322,612),(1120,556),(1117,592),(1083,588),(1083,535),(1063,520),(1063,265),(1090,246),(1312,233)]
OL=[(78,290),(130,288),(400,308),(438,320),(449,350),(449,608),(432,702),(385,698),(385,632),(135,588),(130,648),(98,642),(78,400)]
OP=[(1322,335),(1365,314),(1650,285),(1658,300),(1655,565),(1637,638),(1598,632),(1598,582),(1380,634),(1376,702),(1333,698),(1322,612)]
el=[(862+200*np.cos(a),374+46*np.sin(a)) for a in np.linspace(0,6.283,48)]
ST=[el,[(918,278),(980,278),(976,372),(922,372)],[(735,325),(872,325),(872,380),(735,380)],[(695,400),(1025,400),(1025,440),(695,440)],[(700,430),(738,430),(738,660),(703,660)],[(984,430),(1024,430),(1024,660),(986,660)],[(740,430),(770,430),(770,584),(742,584)],[(962,430),(992,430),(992,580),(965,580)],[(765,448),(970,448),(970,472),(765,472)]]
warstwa(maska(FL,FP,*ST)).save(A+'biuro-przod.png')      # zasłania detektywa, który idzie za fotelami
warstwa(maska(OL,OP,*ST)).save(A+'biuro-oparcia.png')    # zasłania siedzących: bliższe podłokietniki i stolik

# ---- detektyw 1,2x: scale2x dwa razy, potem w dół do pełnych pikseli i z powrotem do palety ----
def s2(a):
    B=np.pad(a,((1,1),(1,1),(0,0)),'edge');c=B[1:-1,1:-1];u,dn,l,r=B[:-2,1:-1],B[2:,1:-1],B[1:-1,:-2],B[1:-1,2:]
    eq=lambda x,y:(x==y).all(2,keepdims=True);out=np.zeros((a.shape[0]*2,a.shape[1]*2,4),a.dtype);ok=~eq(u,dn)&~eq(l,r)
    out[::2,::2]=np.where(ok&eq(l,u),l,c);out[::2,1::2]=np.where(ok&eq(u,r),r,c);out[1::2,::2]=np.where(ok&eq(l,dn),l,c);out[1::2,1::2]=np.where(ok&eq(dn,r),r,c);return out
D=np.asarray(Image.open(A+'detektyw.png').convert('RGBA')).copy();D[D[...,3]<128]=0;D[...,3]=np.where(D[...,3]>0,255,0)
FW,FH=72,139;B=Image.new('RGBA',(FW*10,FH*3));pal=np.unique(D[D[...,3]>0][:,:3],axis=0).astype(int)
for rz in range(3):
    for k in range(10):
        f=s2(s2(D[rz*116:rz*116+116,k*60:k*60+60]));f=np.asarray(Image.fromarray(f).resize((FW,FH),Image.NEAREST)).astype(int)
        al=f[...,3]>127;rgb=f[...,:3];z=pal[((rgb[:,:,None]-pal[None,None])**2).sum(3).argmin(2)] if len(pal)<600 else rgb
        B.paste(Image.fromarray(np.dstack([z,np.where(al,255,0)]).astype(np.uint8)*al[...,None].astype(np.uint8)),(k*FW,rz*FH))
# światło pokoju: ciemniej i chłodniej, od okna cienki zimny brzeg zostaje z oryginału
def swiatlo(i): a=np.asarray(i).astype(np.float32).copy();a[...,:3]*=(.84,.80,.94);return Image.fromarray(a.astype(np.uint8))
B=swiatlo(B);B.save(A+'detektyw-biuro.png')

# Klient jest rysowany w odbiciu, dlatego znak zapytania też.
# ---- siedzący: 4 klatki 80x120, lewy górny róg w scenie (90,90); 0-1 detektyw, 2-3 zastępczy klient, wszyscy patrzą w prawo ----
K=(14,9,22,255)
def obrys(i):
    a=np.asarray(i).copy();m=a[...,3]>0;n=np.zeros_like(m);n[1:]|=m[:-1];n[:-1]|=m[1:];n[:,1:]|=m[:,:-1];n[:,:-1]|=m[:,1:];a[n&~m]=K;return Image.fromarray(a)
def nogi(d,c,cl,cd,n,nl,b,bl):
    d.polygon([(53,92),(63,92),(62,111),(54,111)],fill=n);d.line((61,94,60,110),fill=nl)
    d.polygon([(53,109),(62,109),(70,112),(71,114),(53,114)],fill=b);d.line((62,110,69,112),fill=bl)
    d.polygon([(18,70),(44,71),(60,74),(65,78),(65,87),(62,95),(54,96),(52,90),(18,90)],fill=c)
    d.line((40,72,59,75),fill=cl);d.line((60,75,64,79),fill=cl);d.polygon([(30,85),(65,84),(64,89),(62,95),(54,96),(52,90),(30,90)],fill=cd);d.line((44,79,56,81),fill=cd)
def detektyw(k): # pozy rysuje chod-detektywa.py, tu tylko skala 1,2 i światło pokoju
    f=np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'detektyw-siedzi.png')).convert('RGBA'))[:,k*80:k*80+80].copy();f[f[...,3]==0]=0
    f=Image.fromarray(s2(s2(f))).resize((96,FH),Image.NEAREST);i=Image.new('RGBA',(80,120));i.paste(f,(-12,3),f);return swiatlo(i)
def klient(k):
    i=Image.new('RGBA',(80,120));d=ImageDraw.Draw(i);c=(46,36,78,255);cl=(96,122,190,255);cd=(32,24,58,255);h=k
    nogi(d,c,(74,72,132,255),cd,(34,28,56,255),(60,60,104,255),(26,18,38,255),(70,70,110,255))
    d.polygon([(12,86),(9,60),(11,46),(17,39),(30,38),(37,45),(41,58),(42,74),(38,86)],fill=c);d.polygon([(30,40),(37,45),(41,58),(42,74),(36,74),(34,56)],fill=cd)
    d.line((9,60,11,46),fill=cl);d.line((11,46,17,39),fill=cl);d.line((9,60,12,84),fill=cl)
    d.polygon([(18,48),(26,48),(30,64),(46,72),(45,77),(26,72),(18,60)],fill=(58,46,96,255));d.line((19,48,20,60),fill=(92,100,164,255));d.line((20,60,27,70),fill=cd);d.rectangle((45,72,49,76),fill=(66,54,104,255))
    d.rectangle((20,32+h,29,41),fill=cd);d.ellipse((13,10+h,36,36+h),fill=c);d.arc((13,10+h,36,36+h),130,300,fill=cl);d.polygon([(35,20+h),(38,26+h),(35,28+h)],fill=c)
    z=(255,214,110,255);
    for x,y in ((27,17),(26,16),(25,16),(24,16),(23,17),(23,18),(23,19),(24,20),(25,21),(25,22),(25,25)): d.rectangle((x,y+h,x+1,y+h),fill=z)
    return obrys(i)
S=Image.new('RGBA',(320,120))
for n,f in enumerate((detektyw(0),detektyw(1),klient(0),klient(1))): S.paste(f,(n*80,0))
S.save(A+'siedza.png')
