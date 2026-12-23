// Biuro. Klient i rozmowa są zastępcze. Fabułę ustala JD.
import { F, S, ja, kameraNa, mowa, powiedz, rozjasnij, sciemnij, wybierz, przejdz, zmienScene } from '../silnik';
import { RUCH, g, img, jest } from '../plotno';
import type { IdOsoby, KodSceny, Obiekt } from '../typy';

async function wchodzi() { await zmienScene('biuro'); if (!F().biuro) { F().biuro = 1; await ja('Biuro. Dom z dala od domu. Domu nie mam, więc po prostu dom.'); await ja('Ktoś siedzi w fotelu. Drzwi były zamknięte. Chyba.'); } }
const doKomputera = () => przejdz('komputer');
const siadaj = async (v: 0 | 1) => {
  await sciemnij(4); S.siedzi = v;
  if (v) kameraNa(178); else { S.x = 160; S.y = 187; S.kier = 'przod'; kameraNa(null); }
  await rozjasnij(4);
};
async function rozmowa() {
  await siadaj(1);
  await powiedz('klient', F().klient ? 'Znowu ja. Nadal zastępczy.' : 'Dzień dobry. Jestem klientem zastępczym.'); if (!F().klient) await ja('Ten prawdziwy się spóźnia?'); F().klient = 1;
  for (;;) {
    const w = await wybierz(['Z czym pan przychodzi?', 'Jak pan tu wszedł?', 'Czemu nie ma pan twarzy?', 'Odezwę się. (wstań)']);
    if (w === 0) { await ja('Z czym pan przychodzi?'); await powiedz('klient', 'Ze sprawą. Nikt jej jeszcze nie napisał.'); await ja('Czyli bez dowodów. Moja specjalność.'); }
    if (w === 1) { await ja('Jak pan tu wszedł?'); await powiedz('klient', 'Drzwiami. Były tylko narysowane.'); await ja('Muszę pogadać z administracją.'); }
    if (w === 2) { await ja('Czemu nie ma pan twarzy?'); await powiedz('klient', 'Czekam na grafika.'); await ja('Kto nie czeka.'); }
    if (w === 3) { await ja('Odezwę się.'); await powiedz('klient', 'Posiedzę. I tak nie mam animacji chodzenia.'); return siadaj(0); }
  }
}
export const biuro: KodSceny = {
  wchodzi, glos: [116, 97],
  tlo(t) {
    g.drawImage(img.biuro, 0, 0);
    if (RUCH) {
      if (Math.sin(t * 1.1) + Math.sin(t * 2.7 + 2) > 1.55 && Math.sin(t * 38) > 0) { g.fillStyle = 'rgba(16,8,34,.5)'; g.fillRect(131, 39, 36, 73); } // neon za oknem
      g.fillStyle = `rgba(190,255,200,${.05 + .04 * Math.sin(t * 5)})`; g.fillRect(318, 103, 21, 17); g.fillStyle = 'rgba(8,60,24,.4)'; g.fillRect(318, 103 + Math.floor(t * 7) % 17, 21, 1);
      const k = t * .8 % 1; if (k < .55) { g.fillStyle = '#9fd8f0'; g.fillRect(358, 34 + Math.round((k / .55) ** 2 * 128), 1, 3); } // przeciek do wiadra
    }
  },
  obiekty: () => {
    const mowi = (kto: IdOsoby) => mowa && mowa.kto === kto && Math.floor(performance.now() / 260) % 5 < 3;
    const o: Obiekt[] = [{ y: 206, rys() { g.drawImage(img.biuroPrzod, 0, 0); if (S.siedzi) g.drawImage(img.siedza, mowi('ja') ? 80 : 0, 0, 80, 120, 90, 90, 80, 120); g.save(); g.translate(271, 90); g.scale(-1, 1); g.drawImage(img.siedza, mowi('klient') || !mowa && RUCH && Math.sin(performance.now() / 900) > .2 ? 240 : 160, 0, 80, 120, 0, 0, 80, 120); g.restore(); g.drawImage(img.biuroOparcia, 0, 0); } }];
    return jest('biuroPrzod') && jest('biuroOparcia') && jest('siedza') ? o : [];
  },
  miejsca: {
    'biurko': { uzyj: doKomputera },
    'komputer': { uzyj: doKomputera, otworz: doKomputera },
    'moj-fotel': { uzyj: rozmowa },
    'klient': { mow: rozmowa, pchnij: () => powiedz('klient', 'Proszę nie. Jestem tylko tymczasowo.') }
  }
};
