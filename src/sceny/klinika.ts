// Sala z urządzeniem, do której wchodzi się z recepcji (recepcja.ts). Grafika i kwestie pochodzą z dawnej kliniki.
import { F, S, czekaj, daj, graj, ja, koniecFilmu, ma, powiedz, rozjasnij, sciemnij, wybierz, zacznijFilm, zmienScene } from '../silnik';
import { ton } from '../dzwiek';
import { RUCH, g, img, jest } from '../plotno';
import type { KodSceny } from '../typy';

async function wchodzi() { await zmienScene('klinika'); if (!F().klinika) { F().klinika = 1; await ja(F().prad ? 'Klinika.' : 'Klinika uliczna. Leczą wszystko. Czasem nawet to, z czym przyszedłeś.'); } }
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
export const klinika: KodSceny = {
  wchodzi,
  tlo(t) {
    g.drawImage(F().prad ? img.klinika : img.klinikaOff, 0, 0);
    if (!F().kubek && jest('kubek')) g.drawImage(img.kubek, 106, 172);
    if (F().prad && RUCH) { g.fillStyle = `rgba(112,236,224,${.05 + .05 * Math.sin(t * 2)})`; for (let y = -21; y < 16; y++) { const w = Math.round(18 * Math.sqrt(1 - (y / 22) ** 2)); g.fillRect(95 - w, 97 + y, 2 * w, 1); } g.fillStyle = 'rgba(180,255,250,.18)'; g.fillRect(80, 6 + Math.floor(t * 9) % 36, 32, 1); }
  },
  miejsca: {
    'monitory': { obejrzyj: () => ja(F().prad ? 'Pełno wykresów. Wszystkie w dół. Czyli standard.' : 'Ciemne. Nawet monitory mają tu wolne.') },
    'podejrzana-maszyna': { uzyj: wjazd, mow: async () => { await ja('Dzień dobry.'); if (F().prad) await powiedz('maszyna', 'PLEASE LIE DOWN.'); else await ja('Nieprzytomna. Znam ten stan.'); }, rzecz: { przepustka: () => ja('Szczeliny brak. „Scan holder”. Chce posiadacza, nie papieru.') } },
    'lezanka': { uzyj: wjazd },
    'kubek': { gdy: () => !F().kubek, wez: async () => { F().kubek = 1; daj('kubek'); await ja('Dowód rzeczowy. Albo śniadanie.'); } },
    'skrzynka-z-pradem': { obejrzyj: () => ja(F().prad ? 'Świeci. Wszystko pod kontrolą, tylko nie moją.' : 'Skrzynka z klawiaturą. Cztery cyfry dzielą mnie od prądu.'), otworz: wlacz, uzyj: wlacz, pchnij: wlacz, rzecz: { notatka: wlacz, zapalniczka: () => ja('Ogień i prąd. Klasyka ostatnich słów.') } },
    'szafka': { otworz: async () => { if (F().szafka) return ja('Już otwarta. Nadal rozczarowuje.'); F().szafka = 1; await ja('Pusto. Nawet kurz miał lepsze plany.'); }, zamknij: async () => { if (!F().szafka) return ja('Jest zamknięta.'); F().szafka = 0; await ja('Zamknięte. Porządek musi być.'); } }
  }
};
