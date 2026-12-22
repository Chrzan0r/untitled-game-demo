"""Arkusz detektywa: postój, 8 klatek chodu i mówienie z boku, z przodu i z tyłu.

python gra/zrodla/chod-detektywa.py [folder wynikowy, domyślnie gra/a]

Wejście: grafiki 128x128 z PixelLab w grafiki/oryginaly/: detektyw-bok.png (patrzy w prawo)
i detektyw-przod.png. Tył jest tymczasowy: powstaje z przodu, dopóki nie ma detektyw-tyl.png.
Wynik: detektyw.png, 10 kolumn 60x116; rzędy: bok (patrzy w lewo), przód, tył.
Drugi wynik, detektyw-male.png, to te same klatki zmniejszone do głębi sceny (układ czyta silnik.ts).
Obok skryptu powstaje detektyw-siedzi.png: dwie pozy w fotelu (słucha, mówi).
Potem uruchom tlo-biura.py, bo z obu plików robi wersje do wnętrz.

Bok: ręka, tors i płaszcz są wycięte z grafiki; nogi (poza butem) i dalszy rękaw są dorysowane.
Miejsca cięcia są dobrane do tych grafik. Po podmianie na inną pozę trzeba je sprawdzić.
Współrzędne z boku liczą się po przycięciu grafiki do (36, 10), a z przodu i z tyłu do (34, 10).
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

FW, FH = 60, 116
PX = 1  # o tyle grafika jest odsunięta od lewej krawędzi klatki
DOL = 111  # ostatni wiersz podeszwy
OBRYS = (18, 13, 28, 255)
OBRYS2 = (10, 3, 11, 255)
SPODNIE = [(43, 42, 45, 255), (62, 61, 63, 255)]
SPODNIE_DAL = [(27, 26, 32, 255), (39, 38, 42, 255)]
PLASZCZ = [(89, 48, 34, 255), (101, 55, 38, 255), (115, 58, 34, 255), (140, 75, 49, 255)]
FALDA = (64, 34, 28, 255)
PODSZEWKA = (35, 20, 26, 255)

# Kolejne klatki: 0 = bliższa noga stawia piętę z przodu. Dalsza noga robi to samo 4 klatki później.
# Gra przesuwa postać o 52 px na cykl, więc stopa na ziemi cofa się o 6,5 px na klatkę.
STOPA_X = [13, 6.5, 0, -6.5, -13, -10.5, 0, 11]
STOPA_Y = [0, 0, 0, 0, 0, 6, 5, 2]
STOPA_KAT = [-16, 0, 0, 0, 22, 42, 16, -10]
KOLANO = [1, 3, 1.5, 0.5, 3, 7, 8, 4]
CIALO_Y = [1, 2, 1, 0] * 2
POLA_PRZOD = [2, 3, 1, 0] * 2
POLA_TYL = [-1, -2, -1, 0] * 2


def pusty():
    return np.zeros((FH, FW + 20, 4), np.uint8)


def scale2x(a):
    """Powiększenie z zachowaniem ostrych skosów (algorytm Scale2x)."""
    w = np.pad(a, ((1, 1), (1, 1), (0, 0)), 'edge')
    g, d, l, p = w[:-2, 1:-1], w[2:, 1:-1], w[1:-1, :-2], w[1:-1, 2:]
    r = lambda x, y: (x == y).all(-1)
    gdy = lambda war, x: np.where(war[..., None], x, a)
    ok = ~r(g, d) & ~r(l, p)
    o = np.zeros((a.shape[0] * 2, a.shape[1] * 2, 4), np.uint8)
    o[::2, ::2] = gdy(ok & r(l, g), l)
    o[::2, 1::2] = gdy(ok & r(g, p), p)
    o[1::2, ::2] = gdy(ok & r(l, d), l)
    o[1::2, 1::2] = gdy(ok & r(d, p), p)
    return o


def obroc(a, os_, kat, na):
    """Obraca wycinek wokół os_ (dodatni kąt: zgodnie z zegarem) i stawia tę oś w punkcie na."""
    duzy = scale2x(scale2x(scale2x(a)))
    o = pusty()
    y, x = np.mgrid[: o.shape[0], : o.shape[1]]
    dx, dy = x - na[0], y - na[1]
    c, s = math.cos(math.radians(kat)), math.sin(math.radians(kat))
    sx = np.floor((c * dx + s * dy + os_[0] + 0.5) * 8).astype(int)
    sy = np.floor((-s * dx + c * dy + os_[1] + 0.5) * 8).astype(int)
    ok = (sx >= 0) & (sy >= 0) & (sx < duzy.shape[1]) & (sy < duzy.shape[0])
    o[ok] = duzy[sy[ok], sx[ok]]
    return o


def naloz(na, co):
    m = co[..., 3] > 0
    na[m] = co[m]


def obrysuj(a, kolor=OBRYS):
    m = a[..., 3] > 0
    p = np.pad(m, 1)
    ob = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~m
    a[ob] = kolor


def domknij(a):
    """Dorysowuje obrys tam, gdzie jasny piksel styka się wprost z tłem."""
    m = a[..., 3] > 0
    p = np.pad(m & (a[..., :3].astype(int).sum(-1) > 95), 1)
    a[(p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~m] = OBRYS


def wielokat(pkt, kolor):
    im = Image.new('RGBA', (FW + 20, FH))
    ImageDraw.Draw(im).polygon([(round(x), round(y)) for x, y in pkt], fill=kolor)
    return np.array(im)


def konczyna(punkty, szer, kolory, swiatlo):
    """Gruba łamana z jaśniejszym pasem (swiatlo: od, do w ułamku szerokości) i obrysem."""
    def pas(a, b):
        lewa, prawa = [], []
        for i, (x, y) in enumerate(punkty):
            p, n = punkty[max(i - 1, 0)], punkty[min(i + 1, len(punkty) - 1)]
            dl = math.hypot(n[0] - p[0], n[1] - p[1])
            nx, ny = (n[1] - p[1]) / dl, -(n[0] - p[0]) / dl
            lewa.append((x + nx * szer[i] * a, y + ny * szer[i] * a))
            prawa.append((x + nx * szer[i] * b, y + ny * szer[i] * b))
        return lewa + prawa[::-1]
    o = wielokat(pas(-0.5, 0.5), kolory[0])
    jasne = wielokat(pas(*swiatlo), kolory[1])
    m = (jasne[..., 3] > 0) & (o[..., 3] > 0)
    o[m] = jasne[m]
    obrysuj(o)
    return o


def linia(y, punkty):
    return round(np.interp(y, [p[0] for p in punkty], [p[1] for p in punkty]))


# ---------- cięcie grafiki ----------
RAMIE_PRAWA = [(29, 21), (33, 23), (38, 22), (40, 21), (43, 19), (46, 18), (54, 18), (60, 19), (66, 20), (67, 22), (68, 23), (73, 23), (75, 20)]
PLECY = [(28, 16), (32, 13), (36, 12), (42, 11), (56, 11), (66, 12), (75, 11)]
BARK, LOKIEC = (18, 33), (14, 50)


def potnij(src):
    c = {}
    reka = pusty()
    tors = src.copy()
    for y in range(29, 76):
        pr = linia(y, RAMIE_PRAWA)
        lw = 14 if y > 64 else 0  # niżej jest już tylko dłoń, po lewej zostaje płaszcz
        reka[y, lw : pr + 1] = src[y, lw : pr + 1]
        if y < 31:
            continue
        pl = linia(y, PLECY)
        tors[y, : pr + 1] = 0
        for x in range(pl, pr + 1):
            d = x - pl
            tors[y, x] = OBRYS2 if d == 0 else PLASZCZ[0] if d < 2 else PLASZCZ[1] if d < 4 else PLASZCZ[2] if d < 8 else PLASZCZ[3]
    # bark zostaje na torsie, a z ręki znika jego kanciasty róg
    for y in range(29, 33):
        for x in range(FW):
            if (x - 18) ** 2 + (y - 35) ** 2 > 30:
                reka[y, x] = 0
    gora = reka.copy(); gora[53:] = 0
    dol = reka.copy(); dol[:47] = 0
    c['gora'], c['dol'] = gora, dol

    dlon = pusty()
    dlon[64:75, 42:48] = src[64:75, 42:48]
    c['dlon2'] = dlon
    for y in range(45, 76):  # dalszy rękaw rysujemy osobno
        tors[y, 43:] = 0
        tors[y, 40:43] = [PLASZCZ[2], PLASZCZ[3], PLASZCZ[3]]
        tors[y, 43] = OBRYS2
    # nogi widoczne w rozcięciu i pod płaszczem
    for y in range(67, FH):
        tors[y, (28 if y > 84 else 30):38] = 0
    tors[91, :18] = 0
    tors[92, :22] = 0
    tors[92, 27:] = 0
    tors[93:] = 0
    c['tors'] = tors

    but = pusty()
    but[99:112, 28:47] = src[99:112, 28:47]
    c['but'] = but
    return c


def ciemniej(a, k):
    o = a.copy()
    o[..., :3] = (o[..., :3] * k).astype(np.uint8)
    return o


def noga(c, f, blizsza):
    kat = STOPA_KAT[f]
    but = c['but'] if blizsza else ciemniej(c['but'], 0.72)
    ax = PX + (28 if blizsza else 30) + STOPA_X[f]
    b = obroc(but, (33, 99), kat, (ax, 99))
    dol = np.nonzero(b[..., 3].any(1))[0].max()
    ay = 99 + (DOL - (0 if blizsza else 1) - dol) - STOPA_Y[f]
    b = obroc(but, (33, 99), kat, (ax, ay))
    bio = (PX + (28 if blizsza else 32), 62 + CIALO_Y[f])
    dl = math.hypot(ax - bio[0], ay - bio[1])
    nx, ny = (ay - bio[1]) / dl, -(ax - bio[0]) / dl
    kol = ((bio[0] + ax) / 2 + nx * KOLANO[f], (bio[1] + ay) / 2 + ny * KOLANO[f])
    o = pusty()
    naloz(o, b)
    naloz(o, konczyna([bio, kol, (ax, ay)], [11, 10, 9], SPODNIE if blizsza else SPODNIE_DAL, (-0.05, 0.4)))
    return o


def klatka(c, f):
    o = pusty()
    faza = math.cos(f / 8 * 2 * math.pi)
    by = CIALO_Y[f]

    # dalsza ręka: w przód razem z bliższą nogą
    k1 = 3 + 12 * faza
    k2 = k1 + 10 + 7 * faza
    s = lambda p, k, r: (p[0] + r * math.sin(math.radians(k)), p[1] + r * math.cos(math.radians(k)))
    bark = (PX + 38, 35 + by)
    lok = s(bark, k1, 17)
    nad = s(lok, k2, 14)
    naloz(o, obroc(ciemniej(c['dlon2'], 0.85), (44, 65), -k2 * 0.8, s(lok, k2, 15)))
    naloz(o, konczyna([bark, lok, nad], [9, 9, 8], [PLASZCZ[0], PLASZCZ[2]], (0.05, 0.4)))

    # poły: rozsunięcie rośnie ku dołowi
    tors = pusty()
    podsz = pusty()
    for y in range(FH):
        t = min(1, max(0, (y - 62) / 28))
        w = c['tors'][y]
        tyl, prz = round(POLA_TYL[f] * t), round(POLA_PRZOD[f] * t)
        if y < 62:
            tors[y, PX:] = w[: w.shape[0] - PX]
            continue
        for x in range(0, 31):  # tylna poła rozciąga się od rozcięcia w stronę pleców
            zr = 30 - (30 - x) * 20 / (20 - tyl)
            if zr >= 0:
                tors[y, x + PX] = w[round(zr)]
        # przednia poła przesuwa się cała, pas i sweter pośrodku zostają
        if y < 67:
            tors[y, 31 + PX : 38 + PX] = w[31:38]
        tors[y, 38 + prz + PX : 50 + prz + PX] = w[38:50]
        if 67 <= y < 90:
            podsz[y, 27 + PX : 40 + prz + PX] = PODSZEWKA
    # tam, gdzie za połą widać rękaw, zamiast czarnego obrysu wystarczy ciemna fałda
    zarekawem = np.roll(o, -by, 0)[..., 3] > 0
    ciemne = (tors[..., 3] > 0) & (tors[..., :3].astype(int).sum(-1) < 75) & zarekawem
    ciemne[:, : 41 + PX] = False
    tors[ciemne] = FALDA
    ruszt = lambda a: np.roll(a, by, 0)
    naloz(o, ruszt(podsz))
    naloz(o, noga(c, (f + 4) % 8, False))
    naloz(o, noga(c, f, True))
    naloz(o, ruszt(tors))

    # bliższa ręka z komputerem: przeciwnie do bliższej nogi
    r1 = 14 * faza - 3
    r2 = 13 * faza - 9
    b = (BARK[0] + PX, BARK[1] + by)
    vx, vy = LOKIEC[0] - BARK[0], LOKIEC[1] - BARK[1]
    ca, sa = math.cos(math.radians(r1)), math.sin(math.radians(r1))
    lok = (b[0] + ca * vx - sa * vy, b[1] + sa * vx + ca * vy)
    reka = obroc(c['dol'], LOKIEC, r2, lok)
    naloz(reka, obroc(c['gora'], BARK, r1, b))
    m = reka[..., 3] > 0
    nad_plaszczem = np.roll(tors, by, 0)[..., 3] > 0
    ciemne = m & (reka[..., :3].astype(int).sum(-1) < 75)
    y = np.arange(FH)[:, None]
    reka[ciemne & nad_plaszczem & (y < 58 + by)] = FALDA
    naloz(o, reka)
    domknij(o)
    return o


def mowienie(c, src):
    """Postój z uniesionym przedramieniem: detektyw gestykuluje ręką z komputerem."""
    o = np.roll(src, PX, 1)
    for y in range(31, 76):
        pr = linia(y, RAMIE_PRAWA)
        o[y, PX : pr + 1 + PX] = c['tors'][y, : pr + 1]
    b, lok, r1 = (BARK[0] + PX, BARK[1]), (LOKIEC[0] + PX + 2, LOKIEC[1]), -7
    reka = obroc(c['gora'], BARK, r1, b)
    naloz(reka, obroc(c['dol'], LOKIEC, -104, lok))
    y, x = np.mgrid[: o.shape[0], : o.shape[1]]
    reka[(x - lok[0]) ** 2 + (y - lok[1]) ** 2 <= 22] = PLASZCZ[3]
    ciemne = (reka[..., 3] > 0) & (reka[..., :3].astype(int).sum(-1) < 75) & (o[..., 3] > 0) & (x < 28)
    reka[ciemne] = FALDA
    naloz(o, reka)
    domknij(o)
    return o


def siedzacy(c, mowi):
    """Siedzi w fotelu, patrzy w prawo: odchylone plecy, dwie nogi, ręka na podłokietniku albo w geście."""
    odchyl = lambda y: 3 - round(min(38, 66 - y) * 0.1)
    o = pusty()

    def noga_zgieta(bio, kol, kos, spodnie, but):
        n = pusty()
        naloz(n, obroc(but, (33, 99), 0, kos))
        naloz(n, konczyna([kol, kos], [12, 9], spodnie, (-0.05, 0.4)))
        udo = konczyna([bio, kol], [13, 11], spodnie, (0.0, 0.42))
        y, x = np.mgrid[: n.shape[0], : n.shape[1]]
        kolano = pusty()
        d2 = (x - kol[0]) ** 2 + (y - kol[1]) ** 2
        kolano[d2 <= 30] = spodnie[0]
        kolano[(d2 <= 30) & (y < kol[1] + 1) & (x > kol[0] - 3)] = spodnie[1]
        obrysuj(kolano)
        naloz(n, kolano)
        srodek = (udo[..., 3] > 0) & ((d2 > 30) | (x < kol[0] - 2))
        n[srodek & (x < kol[0])] = udo[srodek & (x < kol[0])]
        return n

    naloz(o, noga_zgieta((38, 66), (61, 65), (62, 79), SPODNIE_DAL, ciemniej(c['but'], 0.72)))
    # dalsza ręka leży na udzie
    naloz(o, obroc(ciemniej(c['dlon2'], 0.85), (44, 65), -62, (49, 58)))
    naloz(o, konczyna([(39, 35), (42, 49), (49, 58)], [9, 9, 8], [PLASZCZ[0], PLASZCZ[2]], (0.05, 0.4)))

    tors = pusty()
    for y in range(66):
        tors[y] = np.roll(c['tors'][y], PX + odchyl(y), 0)
    pola = wielokat([(38, 56), (45, 60), (48, 66), (44, 69), (36, 66)], PLASZCZ[2])
    obrysuj(pola)
    naloz(o, pola)
    naloz(o, noga_zgieta((32, 69), (56, 67), (52, 79), SPODNIE, c['but']))
    naloz(o, tors)
    # bliższa poła spływa z biodra na siedzisko
    pola = wielokat([(15, 58), (32, 60), (37, 64), (41, 72), (42, 80), (15, 80)], PLASZCZ[3])
    cien = wielokat([(15, 73), (40, 74), (42, 80), (15, 80)], PLASZCZ[1])
    pola[(cien[..., 3] > 0) & (pola[..., 3] > 0)] = PLASZCZ[1]
    im = Image.fromarray(pola)
    d = ImageDraw.Draw(im)
    d.line([(31, 61), (35, 69), (36, 79)], fill=PLASZCZ[2])
    d.line([(26, 64), (29, 72)], fill=PLASZCZ[1])
    pola = np.array(im)
    obrysuj(pola)
    pola[:61] = 0
    naloz(o, pola)

    b = (BARK[0] + PX + odchyl(33), BARK[1])
    lok = (LOKIEC[0] + PX + 2 + odchyl(50), LOKIEC[1])
    reka = obroc(c['gora'], BARK, -7, b)
    naloz(reka, obroc(c['dol'], LOKIEC, -118 if mowi else -84, lok))
    y, x = np.mgrid[: o.shape[0], : o.shape[1]]
    reka[(x - lok[0]) ** 2 + (y - lok[1]) ** 2 <= 22] = PLASZCZ[3]
    ciemne = (reka[..., 3] > 0) & (reka[..., :3].astype(int).sum(-1) < 75) & (o[..., 3] > 0) & (x < 28)
    reka[ciemne] = FALDA
    naloz(o, reka)
    domknij(o)
    return o


# ---------- przód i tył ----------
# Ręka po lewej ma komputer. W grafice tyłu wszystko jest odbite, więc tył liczymy przed odbiciem.
# Stopa z przodu jest na ekranie niżej, gdy detektyw idzie do nas, i wyżej, gdy odchodzi.
STOPA_PRZOD = [1, 1, 0, -1, -2, -6, -5, -1]
STOPA_TYL = [-2, -1, 0, 0, 0, -4, -6, -4]
LEWA, PRAWA = slice(8, 22), slice(43, 53)
WLOSY = [(27, 26, 32), (43, 42, 45), (62, 61, 63), (43, 42, 45), (35, 33, 38)]


def reka_na_wprost(o, src, kol, d):
    """Skraca albo wydłuża rękaw o d pikseli i przesuwa dłoń: tak z przodu wygląda wymach."""
    for y in range(57, 76):  # płaszcz pod dłonią
        o[y, kol] = src[78, kol]
    for y in range(33, 75 + d):
        zr = y - d if y >= 56 + d else round(33 + (y - 33) * 23 / (23 + d))
        w = src[zr, kol].copy()
        if zr > 56:  # poza dłonią i komputerem w wycinku jest jeszcze kawałek płaszcza
            x = np.arange(kol.start, kol.stop)
            w[(x > (19 if zr < 66 else 21)) if kol is LEWA else (x < 44)] = 0
        m = w[:, 3] > 0
        o[y, kol] = np.where(m[:, None], w, o[y, kol] if y >= 57 else 0)


def klatka_na_wprost(src, f, stopa):
    faza = math.cos(f / 8 * 2 * math.pi)
    by = [1, 1, 0, 0][f % 4]
    tors = src.copy()
    tors[89:92, 27:39] = 0
    tors[92:] = 0
    reka_na_wprost(tors, src, LEWA, round(-1.5 * faza - 0.5))
    reka_na_wprost(tors, src, PRAWA, round(1.5 * faza - 0.5))
    sway = math.sin(f / 8 * 2 * math.pi)
    for y in range(76, 92):  # dół płaszcza buja się na boki
        tors[y] = np.roll(tors[y], round(sway * 1.4 * (y - 74) / 17), 0)
    o = pusty()
    for kol, ff in ((slice(8, 30), f), (slice(30, 54), (f + 4) % 8)):
        n = pusty()
        n[92:, kol] = src[92:, kol]
        n[80:92, kol] = src[93, kol]
        naloz(o, np.roll(n, stopa[ff], 0))
    naloz(o, np.roll(tors, by, 0))
    domknij(o)
    return o


def mowienie_na_wprost(src):
    o = src.copy()
    reka = pusty()
    reka[47:75, LEWA] = src[47:75, LEWA]
    reka[57:66, 20:] = 0
    reka_na_wprost(o, src, LEWA, 0)
    o[57:76, LEWA] = src[78, LEWA]
    o[46:57, 8:13] = 0
    lok = (17, 49)
    r = obroc(reka, (14, 50), -112, lok)
    y, x = np.mgrid[: o.shape[0], : o.shape[1]]
    r[(x - lok[0]) ** 2 + (y - lok[1]) ** 2 <= 22] = PLASZCZ[3]
    naloz(o, r)
    domknij(o)
    return o


def tyl_z_przodu(src):
    """Tymczasowy tył: sylwetka przodu z włosami zamiast twarzy i zapiętymi plecami."""
    o = src.copy()
    ciemny = lambda p: int(p[0]) + int(p[1]) + int(p[2]) < 75
    im = Image.fromarray(o)
    d = ImageDraw.Draw(im)
    b = PLASZCZ[3]
    v = (109, 57, 34, 255)
    d.rectangle((26, 28, 38, 88), fill=b)
    d.line((27, 89, 38, 89), fill=v)
    d.line((27, 90, 38, 90), fill=OBRYS)
    for x, y0, y1, k in ((28, 45, 70, v), (36, 40, 62, v), (32, 60, 89, FALDA), (33, 60, 89, v), (26, 74, 88, v), (38, 70, 88, v)):
        d.line((x, y0, x, y1), fill=k)
    d.line([(23, 41), (28, 43), (37, 43), (41, 41)], fill=v)
    # postawiony kołnierz
    d.polygon([(23, 21), (39, 21), (41, 27), (40, 31), (24, 31), (22, 27)], fill=PLASZCZ[2])
    d.line((23, 21, 39, 21), fill=(150, 82, 56, 255))
    d.line([(23, 31), (28, 32), (36, 32), (40, 31)], fill=FALDA)
    d.line((22, 20, 40, 20), fill=OBRYS)
    o = np.array(im)
    for y in range(11, 20):
        xs = np.nonzero(src[y, 22:42, 3])[0] + 22
        l, p = max(xs[0], 23), min(xs[-1], 40)
        for x in range(l + 1, p):
            k = WLOSY[(x * 2 + (x * x // 7) + y // 3) % 5]
            if y > 15 and (x < l + 4 or x > p - 4):
                k = (89, 82, 78) if (x + y) % 3 else (119, 111, 111)  # siwe boki
            o[y, x] = (*k, 255)
        o[y, l] = o[y, p] = OBRYS
        o[y, p + 1 : 44] = 0
        if 14 <= y <= 17:  # uszy
            o[y, l] = o[y, p] = (151, 114, 96, 255) if y < 17 else (116, 81, 66, 255)
    # buty od tyłu: oba bez wystających nosków
    but = src[99:112, 14:26].copy()
    o[99:112, 29:] = 0
    o[99:112, 32:44] = but[:, ::-1]
    o[105:112, 14:26][but[6:, :, 3] > 0] = but[6:][but[6:, :, 3] > 0]
    return o


def wczytaj(nazwa, x):
    a = pusty()
    im = np.array(Image.open(ORYG / nazwa).convert('RGBA').crop((x, 10, 128, 126)))[:, :60]
    a[:, :60] = im
    a[a[..., 3] == 0] = 0
    p = np.pad(a[..., 3] > 0, 1)  # samotne piksele z generatora
    a[~(p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])] = 0
    return a


ORYG = Path('grafiki/oryginaly')
SZEROKOSCI = range(12, FW, 2)  # to samo w silniku: funkcja klatka()


def zmniejsz(a, w, h, pal):
    """Zmniejsza klatkę do w x h: każdy piksel jest pełny i ma kolor z palety, więc nic się nie rozmywa."""
    wagi = lambda n, m: np.clip(np.minimum(np.arange(1, m + 1)[:, None] * n / m, np.arange(1, n + 1))
                                - np.maximum(np.arange(m)[:, None] * n / m, np.arange(n)), 0, None)
    wy, wx = wagi(a.shape[0], h), wagi(a.shape[1], w)
    pole = lambda m: wy @ m @ wx.T
    al = (a[..., 3] > 0).astype(float)
    rgb = a[..., :3].astype(float)
    # czarny obrys waży mało, bo i tak dochodzi nowy, a jasne szczegóły (twarz, okulary, komputer) dużo: inaczej giną
    waga = al * np.where(rgb.sum(-1) < 75, 0.2, 1 + 4 * (rgb.max(-1) / 255) ** 2)
    suma = np.maximum(pole(waga), 1e-6)
    sr = np.stack([pole(waga * rgb[..., i]) / suma for i in range(3)], -1)
    sr = np.clip((sr - 60) * 1.15 + 66, 0, 255)
    sr = pal[((sr[:, :, None] - pal) ** 2).sum(-1).argmin(-1)]
    m = pole(al) / pole(np.ones_like(al)) >= 0.5
    o = np.zeros((h + 2, w + 2, 4), np.uint8)
    o[1:-1, 1:-1][m] = np.dstack([sr, np.full(m.shape, 255)])[m]
    obrysuj(o)
    return o


def male(ark):
    """Kolejne szerokości jedna pod drugą; w każdej 10 kolumn i 3 rzędy klatek (w + 2) x (h + 2)."""
    pal = np.unique(ark[ark[..., 3] > 0][:, :3], axis=0).astype(int)
    pasy = []
    for w in SZEROKOSCI:
        h = math.floor(FH * w / FW + 0.5)
        pas = np.zeros((3 * (h + 2), FW * 10 + 20, 4), np.uint8)
        for r in range(3):
            for i in range(10):
                pas[r * (h + 2) : (r + 1) * (h + 2), i * (w + 2) : (i + 1) * (w + 2)] = zmniejsz(ark[r * FH : (r + 1) * FH, i * FW : (i + 1) * FW], w, h, pal)
        pasy.append(pas)
    return np.concatenate(pasy)


def main(folder='gra/a'):
    src = wczytaj('detektyw-bok.png', 36)
    c = potnij(src)
    bok = [np.roll(src, PX, 1)] + [klatka(c, f) for f in range(8)] + [mowienie(c, src)]
    przod = wczytaj('detektyw-przod.png', 34)
    if (ORYG / 'detektyw-tyl.png').exists():
        im = Image.open(ORYG / 'detektyw-tyl.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT)
        tyl = pusty()
        tyl[:, :60] = np.array(im.crop((34, 10, 94, 126)))
    else:
        tyl = tyl_z_przodu(przod)
    gest = tyl.copy()
    reka_na_wprost(gest, tyl, LEWA, -3)
    domknij(gest)
    rzedy = [
        bok,
        [przod] + [klatka_na_wprost(przod, f, STOPA_PRZOD) for f in range(8)] + [mowienie_na_wprost(przod)],
        [tyl] + [klatka_na_wprost(tyl, f, STOPA_TYL) for f in range(8)] + [gest],
    ]
    o = np.zeros((FH * 3, FW * 10, 4), np.uint8)
    for r, rzad in enumerate(rzedy):
        for i, k in enumerate(rzad):
            if k[:, FW:, 3].any():
                print('rząd', r, 'klatka', i, 'nie mieści się w 60 px')
            k = np.roll(k[:, :FW], -3, 0)  # podeszwy na wysokości STOPY z plotno.ts
            o[r * FH : (r + 1) * FH, i * FW : (i + 1) * FW] = k if r == 1 else k[:, ::-1]
    Image.fromarray(o).save(Path(folder) / 'detektyw.png')
    Image.fromarray(male(o)).save(Path(folder) / 'detektyw-male.png')
    Image.fromarray(np.concatenate([siedzacy(c, m) for m in (False, True)], 1)).save(Path(__file__).parent / 'detektyw-siedzi.png')


if __name__ == '__main__':
    main(*sys.argv[1:])
