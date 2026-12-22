# Ulica: grafika JD (1024x1024) -> tło 320x320 w 96 kolorach. Użycie: python gra/zrodla/tlo-ulicy.py
import numpy as np,cv2
from pathlib import Path
from PIL import Image
KAT=Path(__file__).resolve().parent;REPO=KAT.parents[1];A=KAT.parent/'a';OR=REPO/'grafiki'/'oryginaly';POD=KAT/'podglad';POD.mkdir(exist_ok=True)
im=Image.open(OR/'ulica-2.jpg').convert('RGB');a=np.asarray(im).astype(np.float32)
# skok siatki pikseli
L=a.mean(2)
for ax,n in((1,'x'),(0,'y')):
    d=np.abs(np.diff(L,axis=ax)).mean(1-ax);d=d-d.mean();f=np.abs(np.fft.rfft(d,16384))
    q=np.arange(len(f))/16384;ok=(q>.12);i=np.argsort(f*ok)[::-1][:4];print(n,[(round(1/q[k],3),int(f[k])) for k in i])
s=np.asarray(im.resize((320,320),Image.BOX)).astype(np.float32)
def sharp(s,k): return np.clip(s+(s-cv2.GaussianBlur(s,(0,0),1.0))*k,0,255)
s=sharp(s,.55)
X=s.reshape(-1,3).astype(np.float32);cv2.setRNGSeed(3);sat=X.max(1)-X.min(1);p=1+sat/40
idx=np.random.default_rng(2).choice(len(X),24000,p=p/p.sum())
_,_,C=cv2.kmeans(X[idx],96,None,(3,40,.3),2,cv2.KMEANS_PP_CENTERS)
q=C[((X[:,None]-C[None])**2).sum(2).argmin(1)].reshape(320,320,3).astype(np.uint8)
Image.fromarray(q).save(A/'ulica.png');Image.fromarray(q[104:]).resize((1280,864),0).save(POD/'dol.png')
