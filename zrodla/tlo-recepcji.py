# Recepcja „Memory Dive”: grafika JD (1792x1024) -> tło 378x216 w 96 kolorach i osobna postać recepcjonisty.
# Użycie: python gra/zrodla/tlo-recepcji.py
from pathlib import Path
import numpy as np,cv2
from PIL import Image,ImageDraw
KAT=Path(__file__).resolve().parent;A=KAT.parent/'a';POD=KAT/'podglad';POD.mkdir(exist_ok=True)
W,H=378,216
im=Image.open(KAT.parents[1]/'grafiki/oryginaly/recepcja.jpg').convert('RGB')
s=np.asarray(im.resize((W,H),Image.BOX)).astype(np.float32)
s=np.clip(s+(s-cv2.GaussianBlur(s,(0,0),1.0))*.55,0,255)

# ---- postać w masce, którą generator wstawił za szybę: zamalowana drzwiami, przed którymi siedziała ----
for y in range(98,118): s[y,113:135]=s[86+(y-98)%10,113:135]
for y in range(108,118): s[y,108:113]=s[y-10,108:113];s[y,135:140]=s[y-10,135:140]
# ---- białe kropki w prawym dolnym rogu, ślad po generatorze ----
s[196:210,350:378]=s[196:210,318:346]

# ---- napisy, które w tej skali się zlały: ta sama treść, litery 3x5 ----
LIT={'I':['1']*5,'N':['101','111','111','111','101'],'S':['111','100','111','001','111'],'E':['111','100','110','100','111'],'O':['111','101','101','101','111'],
     'G':['111','100','101','101','111'],'D':['110','101','101','101','110'],'T':['111','010','010','010','010'],'M':['10001','11011','10101','10001','10001'],' ':['0']*5}
def napis(d,t,x,y,k,skos=0.):
    x0=x
    for c in t:
        for j,r in enumerate(LIT[c]):
            for i,v in enumerate(r):
                if v=='1': d.point((x+i,y+j+int((x-x0)*skos)),fill=k)
        x+=len(LIT[c][0])+1
P=Image.fromarray(s.astype(np.uint8));d=ImageDraw.Draw(P)
for x in range(18,46): # tabliczka nad drzwiami do sali stoi w perspektywie, więc każda kolumna schodzi niżej
    y=27+int((x-18)*.2);d.line((x,y,x,y+15),fill=(6,40,44));d.point((x,y),fill=(40,170,130));d.point((x,y+15),fill=(24,112,96))
d.line((18,27,18,42),fill=(40,170,130));d.line((45,32,45,47),fill=(24,112,96))
napis(d,'IN',28,31,(150,255,190),.2);napis(d,'SESSION',20,36,(150,255,190),.2)
d.rectangle((273,37,311,43),fill=(112,96,100));napis(d,'GOOD TIMES',274,38,(36,20,44))
s=np.asarray(P).astype(np.float32)

# ---- paleta; odległości liczone w Lab, żeby róże na tapecie i zieleń nie zszarzały ----
L=cv2.cvtColor(s/255,cv2.COLOR_RGB2LAB).reshape(-1,3);L[:,1:]*=1.6;cv2.setRNGSeed(3);p=1+np.hypot(L[:,1],L[:,2])/30
idx=np.random.default_rng(2).choice(len(L),24000,p=p/p.sum())
_,_,C=cv2.kmeans(L[idx],96,None,(3,60,.1),3,cv2.KMEANS_PP_CENTERS)
nr=((L[:,None]-C[None])**2).sum(2).argmin(1);C[:,1:]/=1.6
q=(cv2.cvtColor(C[None],cv2.COLOR_LAB2RGB)[0]*255).round().clip(0,255).astype(np.uint8)[nr].reshape(H,W,3)
tlo=Image.fromarray(q);tlo.save(A/'recepcja.png')

# ---- recepcjonista: 4 klatki 50x46 (spokój, mrugnięcie, dwie do mówienia), lewy górny róg w scenie (99,72) ----
O=(10,10,26)
def obrys(i):
    a=np.asarray(i).copy();m=a[...,3]>0;n=np.zeros_like(m);n[1:]|=m[:-1];n[:-1]|=m[1:];n[:,1:]|=m[:,:-1];n[:,:-1]|=m[:,1:];a[n&~m]=O+(255,);return Image.fromarray(a)
def recepcjonista(oczy,usta):
    i=Image.new('RGBA',(50,46));d=ImageDraw.Draw(i)
    sk,sl,sc,sd=(190,146,122),(222,186,152),(140,98,100),(98,66,82);w,wl=(98,100,116),(146,158,166)
    c,cl,cd=(126,58,62),(168,88,76),(82,38,56);T=(96,226,196)
    # sweter i koszula
    d.polygon([(3,46),(4,38),(8,33),(17,29),(32,29),(41,33),(45,38),(46,46)],fill=c)
    d.polygon([(36,31),(41,33),(45,38),(46,46),(38,46)],fill=cd);d.line((5,38,9,33),fill=cl);d.line((9,33,16,30),fill=cl);d.line((4,40,4,45),fill=cl)
    for x in range(8,44,4): d.line((x,37,x,45),fill=cd if x>12 else cl)
    d.polygon([(18,29),(31,29),(25,42)],fill=(150,160,160));d.polygon([(25,29),(31,29),(25,42)],fill=(104,116,130))
    d.line((17,29,24,43),fill=cl);d.line((32,29,26,43),fill=cd);d.line((25,43,25,45),fill=O)
    # szyja, uszy, głowa
    d.rectangle((20,23,29,30),fill=sc);d.polygon([(20,30),(29,30),(25,35)],fill=sc);d.line((20,26,29,26),fill=sd)
    d.rectangle((13,13,15,18),fill=sc);d.rectangle((34,13,36,18),fill=sd);d.point((13,14),fill=sk)
    d.polygon([(16,8),(18,5),(22,3),(28,3),(31,5),(33,8),(33,19),(31,23),(28,26),(21,26),(18,23),(16,19)],fill=sk)
    d.polygon([(30,5),(33,8),(33,19),(31,23),(28,26),(26,26),(29,22),(31,17),(31,9)],fill=sc)
    d.line((20,5,25,4),fill=sl);d.line((18,8,18,11),fill=sl);d.rectangle((20,6,23,7),fill=sl)   # łysina
    # resztki włosów po bokach
    d.polygon([(14,13),(14,9),(16,6),(17,9),(16,14)],fill=w);d.line((14,9,16,7),fill=wl);d.polygon([(35,13),(35,9),(33,6),(32,9),(33,14)],fill=w)
    d.line((21,4,27,3),fill=wl);d.line((24,2,29,3),fill=w)                                       # zaczeska
    # brwi, oczy z workami, nos
    d.line((18,12,22,12),fill=w);d.line((27,12,31,12),fill=w)
    for x in (19,27):
        d.rectangle((x,14,x+3,15),fill=sc if oczy else (206,212,204));d.line((x,13,x+3,13),fill=sd)
        if oczy: d.line((x,15,x+3,15),fill=sd)
        else: d.rectangle((x+2,14,x+3,15),fill=(26,24,44))
        d.line((x,17,x+2,17),fill=sc)
    d.line((25,14,25,18),fill=sc);d.rectangle((24,18,26,19),fill=sc);d.point((24,17),fill=sl)
    # wąs, usta, zarost
    d.polygon([(20,21),(23,20),(27,20),(30,21),(30,22),(20,22)],fill=w);d.line((22,20,24,20),fill=wl)
    if usta: d.rectangle((23,23,27,23+usta),fill=(58,22,40))
    else: d.line((23,23,27,23),fill=sd)
    for x in range(19,31,2): d.point((x,25 if 20<x<29 else 23),fill=sc)
    # turkusowy brzeg od serwerów po prawej
    d.line((36,13,36,17),fill=T);d.line((33,19,32,22),fill=T);d.line((41,33,45,38),fill=T);d.line((46,40,46,45),fill=T);d.line((35,9,35,11),fill=T)
    a=np.asarray(obrys(i)).astype(np.float32).copy();a[...,:3]=a[...,:3]*(.80,.88,.90)+(0,6,8);return Image.fromarray(a.clip(0,255).astype(np.uint8))
S=Image.new('RGBA',(200,46))
for n,k in enumerate(((0,0),(1,0),(0,1),(0,2))): S.paste(recepcjonista(*k),(n*50,0))
S.save(A/'recepcjonista.png')
pod=tlo.copy();f=S.crop((0,0,50,46));pod.paste(f,(99,72),f);pod.resize((W*4,H*4),0).save(POD/'recepcja.png')
