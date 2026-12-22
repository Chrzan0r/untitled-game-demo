# Plac pod bramą: grafika JD (1792x1024) -> tło 552x315 w 96 kolorach. Dolne 216 pikseli to kadr do grania, reszta to zjazd kamery.
# Użycie: python gra/zrodla/tlo-placu.py
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

KAT = Path(__file__).resolve().parent
W, H = 552, 315

im = Image.open(KAT.parents[1] / 'grafiki/oryginaly/plac-2.jpg').convert('RGB')
s = np.asarray(im.resize((W, H), Image.BOX)).astype(np.float32)
s = np.clip(s + (s - cv2.GaussianBlur(s, (0, 0), 1.0)) * 0.45, 0, 255)

# Tabliczka „FORM 27-B” przy okienku: w grafice litery są pogięte, więc jest narysowana od nowa, w dwóch wierszach literami 3x5.
LIT = {
    'F': ['111', '100', '110', '100', '100'],
    'O': ['111', '101', '101', '101', '111'],
    'R': ['110', '101', '110', '101', '101'],
    'M': ['10001', '11011', '10101', '10001', '10001'],
    '2': ['111', '001', '111', '100', '111'],
    '7': ['111', '001', '010', '010', '010'],
    '-': ['00', '00', '11', '00', '00'],
    'B': ['110', '101', '110', '101', '110'],
}
obraz = Image.fromarray(s.astype(np.uint8))
d = ImageDraw.Draw(obraz)
TX, TY = 419, 205
d.rectangle((TX, TY, TX + 22, TY + 16), fill=(14, 16, 28))
d.rectangle((TX + 1, TY + 1, TX + 21, TY + 15), fill=(206, 204, 182))
d.line((TX + 1, TY + 15, TX + 21, TY + 15), fill=(140, 140, 132))
for wiersz, x, y in (('FORM', TX + 3, TY + 3), ('27-B', TX + 4, TY + 9)):
    for znak in wiersz:
        for j, rzad in enumerate(LIT[znak]):
            for i, v in enumerate(rzad):
                if v == '1':
                    d.point((x + i, y + j), fill=(26, 22, 36))
        x += len(LIT[znak][0]) + 1
s = np.asarray(obraz).astype(np.float32)

# Paleta: odległości liczone w Lab, z naciskiem na barwę, żeby cyjan pola i neony nie zszarzały.
L = cv2.cvtColor(s / 255, cv2.COLOR_RGB2LAB).reshape(-1, 3)
L[:, 1:] *= 1.6
cv2.setRNGSeed(3)
waga = 1 + np.hypot(L[:, 1], L[:, 2]) / 30
idx = np.random.default_rng(2).choice(len(L), 24000, p=waga / waga.sum())
_, _, C = cv2.kmeans(L[idx], 96, None, (3, 60, 0.1), 3, cv2.KMEANS_PP_CENTERS)
nr = ((L[:, None] - C[None]) ** 2).sum(2).argmin(1)
C[:, 1:] /= 1.6
kolory = (cv2.cvtColor(C[None], cv2.COLOR_LAB2RGB)[0] * 255).round().clip(0, 255).astype(np.uint8)
Image.fromarray(kolory[nr].reshape(H, W, 3)).save(KAT.parent / 'a' / 'plac.png')
