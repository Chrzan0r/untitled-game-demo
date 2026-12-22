// Sala z urządzeniem, do której wchodzi się z recepcji (recepcja.ts). Grafika i kwestie pochodzą z dawnej kliniki.
import { F, S, czekaj, daj, graj, ja, koniecFilmu, ma, powiedz, rozjasnij, sciemnij, wybierz, zacznijFilm, zmienScene } from '../silnik';
import { ton } from '../dzwiek';
import { RUCH, g, img, jest } from '../plotno';
import { f4 } from '../odmiana';
import type { Scena } from '../typy';

export async function doKliniki() { await zmienScene('klinika', 268, 208, 'lewo'); if (!F().klinika) { F().klinika = 1; await ja(F().prad ? 'Klinika.' : 'Klinika uliczna. Leczą wszystko. Czasem nawet to, z czym przyszedłeś.'); } }
const wlacz = async () => {
  if (F().prad) return ja('Działa. Nie będę kusił losu.');
  if (!F().kod) { await ja('Skrzynka z prądem. Klawiatura prosi o cztery cyfry.'); await ja('Ktoś to musiał montować. I ktoś pamięta kod.'); return; }
  for (let i = 0; i < 4; i++) { ton(700, .08); await czekaj(170); } F().prad = 1; ton(60, 1.2, .12, 'sawtooth', 240); await ja('Zero, zero, zero, zero. Zabezpieczenie godne tego miasta.'); await powiedz('maszyna', 'HELLO, PATIENT.');
};
const wjazd = async () => {
  if (!F().prad) return ja('Śpi. Gdzieś musi być prąd.');
  const w = await wybierz(['Połóż się. Co złego może się stać?', 'Jednak nie.']); if (w) return ja('Zdrowy rozsądek. Rzadko się odzywa.');
  await sciemnij(5); zacznijFilm(); await rozjasnij(5);
  await powiedz('ja', 'Tylko pięć minut, mówili…', [190, 78]); ton(90, 4, .06, 'sawtooth', 300); await graj(0, 26); await powiedz('maszyna', 'SCANNING…'); ton(200, 3, .06, 'sine', 1400); await graj(26, 43); ton(300, 3, .05, 'sawtooth', 80); await graj(43, 61);
  if (F().skan || !ma('przepustka')) await powiedz('ja', 'Czuję się świetnie! Tylko… kto to ja?', [190, 78]);
  else { F().skan = 1; await powiedz('maszyna', 'HOLDER: DOG, MIXED BREED. PASS ACTIVE.'); await powiedz('ja', 'Czuję się świetnie! Tylko… kto to ja?', [190, 78]); }
  await sciemnij(5); koniecFilmu(); S.x = 262; S.y = 208; S.kier = 'lewo'; await rozjasnij(5);
  if (F().skan && !F().skan2) { F().skan2 = 1; await ja('Przepustka działa. W systemie figuruję jako pies. Bywałem gorzej opisywany.'); }
};
const doOkienka = () => zmienScene('recepcja', 52, 191, 'prawo');
export const klinika: Scena = {
  podloga: [[8, 172], [76, 172], [100, 186], [168, 214], [196, 214], [226, 192], [238, 174], [316, 174], [316, 215], [8, 215]],
  skala: y => 1 + (y - 210) * .0045,
  droga: ([ax], [bx]) => ax < 172 && bx > 192 || ax > 192 && bx < 172 ? (ax < bx ? [[168, 214], [196, 214]] : [[196, 214], [168, 214]]) : [],
  tlo(t) {
    g.drawImage(F().prad ? img.klinika : img.klinikaOff, 0, 0);
    if (!F().kubek && jest('kubek')) g.drawImage(img.kubek, 106, 172);
    if (F().prad && RUCH) { g.fillStyle = `rgba(112,236,224,${.05 + .05 * Math.sin(t * 2)})`; for (let y = -21; y < 16; y++) { const w = Math.round(18 * Math.sqrt(1 - (y / 22) ** 2)); g.fillRect(95 - w, 97 + y, 2 * w, 1); } g.fillStyle = 'rgba(180,255,250,.18)'; g.fillRect(80, 6 + Math.floor(t * 9) % 36, 32, 1); }
  },
  miejsca: [
    { n: 'Monitory', f: f4('monitory', 'monitorów', 'monitorom', 'z monitorami'), r: [48, 0, 104, 47], stan: [60, 178], kier: 'tyl', obejrzyj: () => ja(F().prad ? 'Pełno wykresów. Wszystkie w dół. Czyli standard.' : 'Ciemne. Nawet monitory mają tu wolne.') },
    { n: 'Podejrzana maszyna', f: f4('podejrzaną maszynę', 'podejrzanej maszyny', 'podejrzanej maszynie', 'z podejrzaną maszyną'), r: [22, 50, 126, 62], stan: [70, 180], kier: 'tyl', domysl: 'uzyj', obejrzyj: () => ja('Rezonans bez kolejki? To na pewno pułapka.'), uzyj: wjazd, wez: () => ja('Noszę szeroki płaszcz. Nie aż tak.'), mow: async () => { await ja('Dzień dobry.'); if (F().prad) await powiedz('maszyna', 'PLEASE LIE DOWN.'); else await ja('Nieprzytomna. Znam ten stan.'); }, rzecz: { przepustka: () => ja('Szczeliny brak. „Scan holder”. Chce posiadacza, nie papieru.') } },
    { n: 'Leżanka', f: f4('leżankę', 'leżanki', 'leżance', 'z leżanką'), r: [100, 112, 146, 52], stan: [250, 190], kier: 'lewo', domysl: 'uzyj', obejrzyj: () => ja('Leżanka z pasami. Pasy to nigdy nie jest dobry znak.'), uzyj: wjazd, ciagnij: () => ja('Wyjeżdża tylko z pacjentem. Sprytne.'), pchnij: () => ja('Wjeżdża tylko z pacjentem. Niepokojące.') },
    { n: 'Kubek', gdy: () => !F().kubek, f: f4('kubek', 'kubka', 'kubkowi', 'z kubkiem'), r: [108, 172, 17, 20], stan: [98, 206], kier: 'prawo', domysl: 'wez', obejrzyj: () => ja('Kubek kawy. Zimna. Ktoś wyszedł w pośpiechu albo ze smakiem.'), wez: async () => { F().kubek = 1; daj('kubek'); await ja('Dowód rzeczowy. Albo śniadanie.'); }, uzyj: () => ja('Z podłogi? Dopiero południe.') },
    { n: 'Skrzynka z prądem', f: f4('skrzynkę z prądem', 'skrzynki z prądem', 'skrzynce', 'ze skrzynką z prądem'), r: [174, 64, 18, 36], stan: [236, 178], kier: 'lewo', domysl: 'otworz', obejrzyj: () => ja(F().prad ? 'Świeci. Wszystko pod kontrolą, tylko nie moją.' : 'Skrzynka z klawiaturą. Cztery cyfry dzielą mnie od prądu.'), otworz: wlacz, uzyj: wlacz, pchnij: wlacz, zamknij: () => ja('Lepiej niech zostanie, jak jest.'), rzecz: { notatka: wlacz, zapalniczka: () => ja('Ogień i prąd. Klasyka ostatnich słów.') } },
    { n: 'Szafka', f: f4('szafkę', 'szafki', 'szafce', 'z szafką'), r: [252, 58, 36, 106], stan: [262, 180], kier: 'tyl', domysl: 'otworz', obejrzyj: () => ja('Szafka na kółkach. Lekarze też czasem muszą uciekać.'), otworz: async () => { if (F().szafka) return ja('Już otwarta. Nadal rozczarowuje.'); F().szafka = 1; await ja('Pusto. Nawet kurz miał lepsze plany.'); }, zamknij: async () => { if (!F().szafka) return ja('Jest zamknięta.'); F().szafka = 0; await ja('Zamknięte. Porządek musi być.'); }, pchnij: () => ja('Kółka piszczą. Ktoś by usłyszał, gdyby ktoś tu był.') },
    { n: 'Drzwi do recepcji', f: f4('drzwi do recepcji', 'drzwi do recepcji', 'drzwiom do recepcji', 'z drzwiami do recepcji'), r: [290, 50, 30, 118], stan: [302, 182], kier: 'tyl', domysl: 'otworz', wyjscie: doOkienka, otworz: doOkienka, uzyj: doOkienka, obejrzyj: () => ja('Wyjście. Najzdrowsza część kliniki.') },
    { n: 'Kable', f: f4('kable', 'kabli', 'kablom', 'z kablami'), r: [156, 0, 92, 46], stan: [246, 184], kier: 'tyl', obejrzyj: () => ja('Kable z sufitu. Instalację robił ktoś z wyobraźnią.'), ciagnij: () => ja('Ciągnąć za kable w klinice? Mam jeszcze jakieś plany na życie.') }
  ]
};
