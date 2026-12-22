# Lombard: grafika JD (1792x1024) -> tło 378x216 w 96 kolorach i osobna postać lombardzisty.
# Użycie: python gra/zrodla/tlo-lombardu.py
from pathlib import Path
import numpy as np,cv2
from PIL import Image,ImageDraw
KAT=Path(__file__).resolve().parent;A=KAT.parent/'a';POD=KAT/'podglad';POD.mkdir(exist_ok=True)
W,H=378,216
im=Image.open(KAT.parents[1]/'grafiki/oryginaly/lombard.jpg').convert('RGB')
s=np.asarray(im.resize((W,H),Image.BOX)).astype(np.float32)
s=np.clip(s+(s-cv2.GaussianBlur(s,(0,0),1.0))*.55,0,255)

# ---- tabliczka na kracie: w tej skali litery się zlały, więc ta sama treść małymi literami na tabliczce szerszej o kilka pikseli ----
LIT={'N':['1001','1101','1011','1001','1001'],'O':['111','101','101','101','111'],'R':['110','101','110','101','101'],'E':['111','100','110','100','111'],
     'F':['111','100','110','100','100'],'U':['101','101','101','101','111'],'D':['110','101','101','101','110'],'S':['111','100','111','001','111']}
def napis(d,t,x,y,k):
    for c in t:
        for j,r in enumerate(LIT[c]):
            for i,v in enumerate(r):
                if v=='1': d.point((x+i,y+j),fill=k)
        x+=len(LIT[c][0])+1
P=Image.fromarray(s.astype(np.uint8));d=ImageDraw.Draw(P)
d.rectangle((161,51,195,67),fill=(14,9,22));d.rectangle((162,52,194,66),fill=(176,164,140));d.line((162,66,194,66),fill=(116,100,98));d.line((194,52,194,66),fill=(116,100,98))
d.line((162,52,193,52),fill=(214,202,168));napis(d,'NO',174,54,(34,22,44));napis(d,'REFUNDS',164,60,(34,22,44))
s=np.asarray(P).astype(np.float32)

# ---- paleta; odległości liczone w Lab, żeby neon i czerwień zasłony nie zszarzały ----
L=cv2.cvtColor(s/255,cv2.COLOR_RGB2LAB).reshape(-1,3);L[:,1:]*=1.6;cv2.setRNGSeed(3);p=1+np.hypot(L[:,1],L[:,2])/30
idx=np.random.default_rng(2).choice(len(L),24000,p=p/p.sum())
_,_,C=cv2.kmeans(L[idx],96,None,(3,60,.1),3,cv2.KMEANS_PP_CENTERS)
nr=((L[:,None]-C[None])**2).sum(2).argmin(1);C[:,1:]/=1.6
q=(cv2.cvtColor(C[None],cv2.COLOR_LAB2RGB)[0]*255).round().clip(0,255).astype(np.uint8)[nr].reshape(H,W,3)
q[46,248:292]=(255,186,246) # rdzeń neonu, który paleta zszarzyła
tlo=Image.fromarray(q);tlo.save(A/'lombard.png')

# ---- lombardzista: 4 klatki 54x57 (spokój, mrugnięcie, dwie do mówienia), lewy górny róg w scenie (103,80) ----
O=(12,8,22);KW,KH=54,57
def obrys(i):
    a=np.asarray(i).copy();m=a[...,3]>0;n=np.zeros_like(m);n[1:]|=m[:-1];n[:-1]|=m[1:];n[:,1:]|=m[:,:-1];n[:,:-1]|=m[:,1:];a[n&~m]=O+(255,);return Image.fromarray(a)
def lombardzista(oczy,usta):
    i=Image.new('RGBA',(KW,KH));d=ImageDraw.Draw(i)
    sk,sl,sc,sd=(196,140,108),(232,184,136),(146,92,88),(98,58,74)            # skóra
    b,bl,bd=(122,112,120),(170,160,152),(78,68,88)                             # broda
    k,kl,kd=(150,140,120),(190,178,144),(98,88,96)                             # koszula
    v,vl,vd=(56,72,70),(88,108,92),(34,42,54)                                  # kamizelka
    zl,zd=(236,186,84),(150,100,52)                                            # mosiądz
    # barki i rękawy
    d.polygon([(2,57),(3,46),(6,40),(12,36),(19,34),(35,34),(42,36),(48,40),(51,46),(52,57)],fill=k)
    d.polygon([(43,37),(48,40),(51,46),(52,57),(45,57)],fill=kd);d.line((4,45,7,40),fill=kl);d.line((7,40,13,37),fill=kl);d.line((8,48,8,53),fill=kd)
    # kamizelka z łańcuszkiem
    d.polygon([(12,37),(18,35),(26,49),(27,49),(35,35),(41,37),(43,57),(10,57)],fill=v);d.polygon([(36,36),(41,37),(43,57),(34,57)],fill=vd)
    d.line((12,38,11,56),fill=vl);d.line((18,35,26,49),fill=vl);d.line((27,50,27,56),fill=vd)
    for x,y in ((29,52),(30,53),(31,54),(32,54),(33,54),(34,53),(35,52)): d.point((x,y),fill=zl)
    d.point((25,52),fill=zl);d.point((25,55),fill=zd)
    # szyja, uszy, głowa
    d.rectangle((20,27,34,36),fill=sc);d.polygon([(20,36),(34,36),(27,45)],fill=k)
    d.rectangle((14,14,16,20),fill=sc);d.point((14,15),fill=sk);d.rectangle((38,14,40,20),fill=sd);d.point((14,20),fill=zl)
    d.polygon([(17,10),(18,6),(21,3),(25,1),(30,1),(34,3),(36,6),(37,10),(37,24),(34,29),(20,29),(17,24)],fill=sk)
    d.polygon([(33,3),(36,6),(37,10),(37,24),(34,29),(31,29),(34,22),(35,14)],fill=sc)
    d.rectangle((21,4,25,5),fill=sl);d.line((20,6,20,9),fill=sl);d.line((22,3,25,2),fill=sl)
    # opaska z lupą jubilerską
    d.line((16,9,38,9),fill=(66,44,54));d.line((16,10,38,10),fill=(44,28,42))
    # lewe oko, brew, nos
    d.line((19,12,24,13),fill=bd);d.line((19,13,23,13),fill=bd)
    d.rectangle((20,15,23,16),fill=sc if oczy else (222,216,188));d.line((20,14,23,14),fill=sd)
    if oczy: d.line((20,16,23,16),fill=sd)
    else: d.rectangle((22,15,23,16),fill=(28,20,34))
    d.line((20,18,22,18),fill=sc)
    d.rectangle((26,14,27,20),fill=sc);d.rectangle((25,19,28,21),fill=sk);d.line((25,21,29,21),fill=sd);d.point((25,19),fill=sl);d.point((26,15),fill=sl)
    # lupa na drugim oku
    d.rectangle((33,10,34,12),fill=zd);d.ellipse((29,11,37,19),fill=zd);d.ellipse((30,12,36,18),fill=(30,54,66));d.arc((29,11,37,19),150,300,fill=zl)
    d.rectangle((32,14,34,16),fill=(84,190,180));d.point((32,14),fill=(232,255,240));d.point((31,15),fill=(150,226,206))
    # broda, wąsy, usta
    d.polygon([(17,19),(19,22),(22,22),(25,23),(29,23),(33,22),(35,21),(37,19),(37,27),(34,33),(30,37),(25,37),(20,33),(17,27)],fill=b)
    d.polygon([(37,20),(37,27),(34,33),(30,37),(28,37),(32,31),(35,24)],fill=bd)
    d.line((18,22,18,27),fill=bl);d.line((19,28,22,33),fill=bl)
    for x,y in ((22,29),(24,33),(27,31),(26,35),(30,33),(29,29)): d.line((x,y,x,y+1),fill=bl if x<27 else bd)
    d.polygon([(20,24),(24,22),(30,22),(34,24),(33,25),(21,25)],fill=bl);d.line((29,23,33,24),fill=b)
    if usta: d.rectangle((24,26,30,26+usta),fill=(58,20,36))
    else: d.line((24,26,30,26),fill=bd)
    # dłoń oparta o parapet okienka, rękawiczka bez palców
    d.polygon([(4,57),(4,53),(7,51),(15,51),(17,53),(17,57)],fill=(70,48,56));d.line((6,51,14,51),fill=(104,74,72))
    for x in (7,10,13,16): d.rectangle((x,54,x+1,57),fill=sk);d.point((x,54),fill=sl);d.line((x+2,54,x+2,57),fill=sd)
    a=np.asarray(obrys(i)).astype(np.float32).copy();a[...,:3]=a[...,:3]*(.90,.84,.84)+(4,0,6);return Image.fromarray(a.clip(0,255).astype(np.uint8))
S=Image.new('RGBA',(KW*4,KH))
for n,k in enumerate(((0,0),(1,0),(0,1),(0,3))): S.paste(lombardzista(*k),(n*KW,0))
S.save(A/'lombardzista.png')
pod=tlo.copy();f=S.crop((0,0,KW,KH));pod.paste(f,(103,80),f);pod.resize((W*4,H*4),0).save(POD/'lombard.png')
