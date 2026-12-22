// Zbliżenie na komputer w biurze: osobna scena bez postaci. Gdy będzie grafika, wpisz 'komputer.png' w grafiki.ts,
// a poniższy rysunek zastępczy zniknie sam. Potem trzeba tylko dopasować ramkę ekranu i miejsca.
import { F, ja, zmienScene } from '../silnik';
import { ton } from '../dzwiek';
import { g, img, jest, pisz } from '../plotno';
import { f4 } from '../odmiana';
import type { Prostokat, Scena } from '../typy';

export async function doKomputera() { await zmienScene('komputer', 0, 0, 'tyl'); if (!F().komputer) { F().komputer = 1; await ja('Mój komputer. Ma więcej lat niż dowodów.'); } }
const odKomputera = () => zmienScene('biuro', 306, 202, 'tyl');

const EKRAN: Prostokat = [84, 26, 152, 104];
export const komputer: Scena = {
  bezPostaci: true, rysowana: true, dzwiek: 'biuro', glos: [160, 206], podloga: [[0, 215], [320, 215], [320, 216]], skala: () => 1.2,
  tlo(t) {
    const [x, y, w, h] = EKRAN, r = (a: number, b: number, c: number, d: number, k: string) => { g.fillStyle = k; g.fillRect(a, b, c, d); };
    if (jest('komputer')) g.drawImage(img.komputer, 0, 0);
    else {
      r(0, 0, 320, 150, '#191433'); for (let i = 0; i < 320; i += 16) r(i, 0, 2, 150, '#120e27'); r(0, 150, 320, 66, '#4a2a2c'); r(0, 150, 320, 3, '#8a5038'); for (let i = 162; i < 216; i += 13) r(0, i, 320, 1, '#3a2026');
      r(x - 20, y - 16, w + 40, h + 42, '#0e0916'); r(x - 18, y - 14, w + 36, h + 38, '#8c8a9a'); r(x - 18, y - 14, w + 36, 3, '#b9b6c4'); r(x - 8, y - 6, w + 16, h + 12, '#2c2838'); r(x + w - 10, y + h + 12, 10, 5, '#ffd66e'); r(x, y + h + 12, 60, 4, '#4c485c');
      r(76, 168, 168, 32, '#0e0916'); r(78, 170, 164, 28, '#77748a'); for (let j = 0; j < 3; j++) for (let i = 0; i < 13; i++) r(82 + i * 12, 173 + j * 8, 10, 6, '#c9c6d2');
    }
    r(x, y, w, h, '#0b2415'); const L = ['CASE FILES', 'CLOSE-UP ART: PENDING', '', '> ' + (Math.sin(t * 6) > 0 ? '_' : '')];
    L.forEach((l, i) => pisz(l, x + 8, y + 8 + i * 18, '#6dff9a')); g.fillStyle = 'rgba(4,20,10,.35)'; for (let i = y; i < y + h; i += 2) g.fillRect(x, i, w, 1);
  },
  miejsca: [
    { n: 'Odejdź od biurka', f: f4('odejście od biurka', 'biura', 'biurku', 'z biurkiem'), r: [0, 0, 60, 216], domysl: 'otworz', wyjscie: odKomputera, otworz: odKomputera, uzyj: odKomputera, obejrzyj: () => ja('Tam jest reszta biura. Też nie zachwyca.') },
    { n: 'Ekran', f: f4('ekran', 'ekranu', 'ekranowi', 'z ekranem'), r: EKRAN, domysl: 'obejrzyj', obejrzyj: () => ja('„Pending”. Czyli czekamy. Moje akta też tak mówią o mnie.'), uzyj: () => ja('Akta, poczta, hasła. Wszystko kiedyś tu będzie. Na razie jest kursor.') },
    { n: 'Klawiatura', f: f4('klawiaturę', 'klawiatury', 'klawiaturze', 'z klawiaturą'), r: [76, 168, 168, 32], domysl: 'uzyj', obejrzyj: () => ja('Brakuje litery „ż”. Dlatego w raportach nikt nie żyje.'), uzyj: () => { ton(700, .05); return ja('Klik. Najszybszy postęp w śledztwie od miesiąca.'); } }
  ]
};
