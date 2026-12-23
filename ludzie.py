# Klientka i typ z plecakiem: 4 klatki 20x46 rysowane kodem. Użycie: python gra/zrodla/ludzie.py
from pathlib import Path
from PIL import Image,ImageDraw
KAT=Path(__file__).resolve().parent;A=KAT.parent/'a';POD=KAT/'podglad';POD.mkdir(exist_ok=True)
O=(14,9,22)
I=Image.new('RGBA',(80,46))
def obrys(im):
    p=im.load();w,h=im.size;o=im.copy();q=o.load()
    for y in range(h):
        for x in range(w):
            if p[x,y][3]==0 and any(0<=x+i<w and 0<=y+j<h and p[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))): q[x,y]=O+(255,)
    return o
def pani(f):
    im=Image.new('RGBA',(20,46));d=ImageDraw.Draw(im);b=f
    sk=(226,172,140);sc=(176,118,104);r=(172,52,84);rl=(214,84,108);rd=(112,34,66);h=(44,30,56);hl=(84,58,96)
    d.rectangle((8,36,9,43),fill=(52,40,66));d.rectangle((11,36,12,43),fill=(38,28,52));d.line((6,44,9,44),fill=(24,16,34));d.line((10,44,12,44),fill=(24,16,34))
    d.polygon([(7,12+b),(13,12+b),(15,20+b),(14,24),(16,36),(4,36),(6,24),(5,20+b)],fill=r)      # płaszcz
    d.line((6,25,5,35),fill=rl);d.line((7,14+b,6,20+b),fill=rl);d.polygon([(12,14+b),(14,20+b),(13,24),(15,36),(12,36)],fill=rd);d.line((10,25,10,36),fill=rd)
    d.line((6,24,14,24),fill=(240,196,96));d.polygon([(7,12+b),(10,16+b),(13,12+b)],fill=(236,226,214)) # pasek, szal
    d.line((5,15+b,4,22+b),fill=rl,width=1);d.line((4,22+b,7,25),fill=rl);d.point((8,25),fill=sk);d.line((15,15+b,16,25),fill=rd);d.point((16,26),fill=sc)
    d.rectangle((15,27,18,32),fill=(62,150,156));d.line((15,27,18,27),fill=(120,214,214))              # torebka
    d.rectangle((7,5+b,12,11+b),fill=sk);d.rectangle((11,6+b,12,11+b),fill=sc)
    d.rectangle((6,2+b,13,4+b),fill=h);d.rectangle((12,4+b,14,11+b),fill=h);d.line((6,4+b,6,9+b),fill=h);d.line((7,2+b,11,2+b),fill=hl);d.line((7,1+b,12,1+b),fill=h)
    d.point((8,7+b),fill=O);d.point((10,7+b),fill=O);d.line((8,10+b,9,10+b),fill=(190,40,70))
    return obrys(im)
def typ(f):
    im=Image.new('RGBA',(20,46));d=ImageDraw.Draw(im);b=f
    c=(58,92,104);cl=(92,136,146);cd=(36,58,76);n=(56,50,84);nd=(38,32,60);pl=(176,112,52);pd=(118,70,44)
    d.rectangle((2,14+b,6,27+b),fill=pl);d.rectangle((2,22+b,6,27+b),fill=pd);d.line((2,14+b,5,14+b),fill=(222,160,84)) # plecak
    d.rectangle((7,27,9,43),fill=n);d.rectangle((11,27,13,43),fill=nd);d.rectangle((7,42,10,44),fill=(200,196,206));d.rectangle((11,42,15,44),fill=(150,146,166))
    d.polygon([(6,13+b),(14,13+b),(16,18+b),(15,29),(6,29)],fill=c);d.line((7,14+b,7,28),fill=cl);d.rectangle((13,16+b,15,28),fill=cd);d.line((6,29,15,29),fill=cd)
    d.line((8,14+b,9,24+b),fill=pd);d.rectangle((9,22+b,14,24+b),fill=cd);d.line((9,22+b,14,22+b),fill=cl)
    d.rectangle((6,3+b,14,12+b),fill=c);d.rectangle((7,2+b,12,2+b),fill=cl);d.line((6,4+b,6,11+b),fill=cl)
    d.rectangle((9,5+b,14,11+b),fill=(30,20,40));d.rectangle((10,6+b,14,10+b),fill=(196,142,116));d.rectangle((10,9+b,14,10+b),fill=(120,82,84));d.point((11,7+b),fill=O);d.point((13,7+b),fill=O)
    return obrys(im)
for i,(fn,f) in enumerate(((pani,0),(pani,1),(typ,0),(typ,1))): I.paste(fn(f),(i*20,0))
I.save(A/'ludzie.png')
bg=Image.open(A/'ulica.png').convert('RGB').crop((90,204,220,264));bg.paste(I.crop((40,0,60,46)),(16,5),I.crop((40,0,60,46)));bg.paste(I.crop((0,0,20,46)),(90,3),I.crop((0,0,20,46)));bg.resize((1040,480),0).save(POD/'npc.png')
