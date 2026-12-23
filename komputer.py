# Komputer w biurze: grafika JD (1792x1024) -> zbliżenie na biurko (komputer.png, ekran zgaszony) i arkusz komputer-najazd.png,
# w którym kolejne klatki 320x216 idą w dół: biurko z włączonym ekranem, najazd kamery, na końcu sam ekran.
# Użycie: python gra/zrodla/komputer.py
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

KAT = Path(__file__).resolve().parent
W, H = 320, 216
KLATKI = 11  # razem z pierwszą i ostatnią; tyle samo co NAJAZD w gra/src/terminal.ts
BIURKO = (137, 0, 1517)  # lewy górny róg i szerokość kadru w oryginale
EKRAN = (517, 143, 760)

org = np.asarray(Image.open(KAT.parents[1] / 'grafiki/oryginaly/komputer.jpg').convert('RGB')).astype(np.float32)
yy, xx = np.mgrid[0 : org.shape[0], 0 : org.shape[1]].astype(np.float32)

# Szkło kineskopu: zaokrąglony prostokąt, r = 0 na środku i 1 na krawędzi.
r = (np.abs((xx - 896) / 304) ** 4.2 + np.abs((yy - 399) / 229) ** 4.2) ** (1 / 4.2)
szklo = np.clip((1 - r) * 40, 0, 1)[..., None]


def przycisk(x0, y0, x1, y1):
    m = np.zeros(org.shape[:2], np.float32)
    m[y0:y1, x0:x1] = 1
    return m


guzik = przycisk(601, 751, 681, 801)[..., None]


def rozmyj(m, s):
    maly = cv2.resize(m, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(maly, (0, 0), s / 4), (m.shape[1], m.shape[0]))[..., None]


# Zgaszony: guzik przygasa, szkło ciemnieje.
zgaszony = org * (1 - guzik * 0.45) * (1 - szklo * 0.35)

# Włączony: fosfor świeci od środka, odblask słabnie, żeby nie przeszkadzał literom, a poświata pada na obudowę i klawiaturę.
jasnosc = np.minimum(org, (60, 110, 80))
fosfor = jasnosc * 0.35 + np.array((6, 46, 24), np.float32) * np.clip(1.15 - r, 0, 1)[..., None] + (3, 14, 9)
poswiata = rozmyj(szklo[..., 0], 55) * (1 - szklo)
wlaczony = org * (1 - szklo) + fosfor * szklo
wlaczony += wlaczony * poswiata * np.array((-0.1, 0.55, 0.15), np.float32) + poswiata * np.array((0, 16, 7), np.float32)
wlaczony += rozmyj(guzik[..., 0], 22) * np.array((95, 22, 8), np.float32)


def kadr(obraz, x, y, szer):
    # Obszar o ułamkowych krawędziach, żeby najazd nie drgał.
    k = Image.fromarray(obraz.clip(0, 255).astype(np.uint8))
    m = np.asarray(k.resize((W, H), Image.BOX, box=(x, y, x + szer, min(y + szer * H / W, 1024)))).astype(np.float32)
    return np.clip(m + (m - cv2.GaussianBlur(m, (0, 0), 1.0)) * 0.45, 0, 255)


kadry = [kadr(zgaszony, *BIURKO)]
for i in range(KLATKI):
    u = i / (KLATKI - 1)
    u = u * u * (3 - 2 * u)
    szer = BIURKO[2] * (EKRAN[2] / BIURKO[2]) ** u  # równe tempo zbliżania
    v = (BIURKO[2] - szer) / (BIURKO[2] - EKRAN[2])
    kadry.append(kadr(wlaczony, BIURKO[0] + (EKRAN[0] - BIURKO[0]) * v, BIURKO[1] + (EKRAN[1] - BIURKO[1]) * v, szer))
s = np.concatenate(kadry)

# Jedna paleta 96 kolorów na wszystkie klatki, żeby w najeździe nic nie migało. Odległości w Lab, z naciskiem na barwę.
L = cv2.cvtColor(s / 255, cv2.COLOR_RGB2LAB).reshape(-1, 3)
L[:, 1:] *= 1.6
cv2.setRNGSeed(3)
waga = 1 + np.hypot(L[:, 1], L[:, 2]) / 30
idx = np.random.default_rng(2).choice(len(L), 24000, p=waga / waga.sum())
_, _, C = cv2.kmeans(L[idx], 96, None, (3, 60, 0.1), 3, cv2.KMEANS_PP_CENTERS)
nr = np.concatenate([((c[:, None] - C[None]) ** 2).sum(2).argmin(1) for c in np.array_split(L, len(kadry))])
C[:, 1:] /= 1.6
kolory = (cv2.cvtColor(C[None], cv2.COLOR_LAB2RGB)[0] * 255).round().clip(0, 255).astype(np.uint8)
wynik = Image.fromarray(nr.astype(np.uint8).reshape(-1, W), 'P')
wynik.putpalette(kolory.tobytes())
wynik.crop((0, 0, W, H)).save(KAT.parent / 'a' / 'komputer.png')
wynik.crop((0, H, W, H * len(kadry))).save(KAT.parent / 'a' / 'komputer-najazd.png')
