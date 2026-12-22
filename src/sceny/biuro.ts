// Biuro. Klient i rozmowa są zastępcze. Fabułę ustala JD.
import { F, S, ja, kameraNa, mowa, powiedz, rozjasnij, sciemnij, wybierz, zmienScene } from '../silnik';
import { RUCH, g, img, jest } from '../plotno';
import { f4 } from '../odmiana';
import type { IdOsoby, Obiekt, Punkt, Scena } from '../typy';
import { doKomputera } from './komputer';

export async function doBiura() { await zmienScene('biuro', 48, 196, 'prawo'); if (!F().biuro) { F().biuro = 1; await ja('Biuro. Dom z dala od domu. Domu nie mam, więc po prostu dom.'); await ja('Ktoś siedzi w fotelu. Drzwi były zamknięte. Chyba.'); } }
const zBiura = () => zmienScene('ulica', 204, 147, 'przod');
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
export const biuro: Scena = {
  szer: 378, arkusz: 'detBiuro', glos: [116, 97],
  podloga: [[12, 205], [42, 185], [80, 183], [225, 184], [242, 190], [284, 196], [338, 199], [340, 212], [284, 212], [280, 202], [226, 193], [78, 192], [74, 211], [12, 211]],
  skala: () => 1.2,
  // Między fotelami a ścianą jest wąskie przejście, więc trasa idzie przez jego końce.
  droga: ([ax], [bx]) => { const P: Punkt[] = [[76, 188], [226, 189], [283, 199]], d = ax < bx, p = P.filter(([x]) => d ? x > ax + 1 && x < bx - 1 : x < ax - 1 && x > bx + 1); return d ? p : p.reverse(); },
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
  miejsca: [
    { n: 'Drzwi na ulicę', f: f4('drzwi na ulicę', 'drzwi na ulicę', 'drzwiom', 'z drzwiami'), r: [9, 26, 37, 172], stan: [40, 194], kier: 'lewo', domysl: 'otworz', wyjscie: zBiura, otworz: zBiura, uzyj: zBiura, obejrzyj: () => ja('Szyba jest mleczna. Klientów widać dopiero, gdy jest za późno.'), zamknij: () => ja('Zamknięte. Nikomu to dotąd nie przeszkodziło.') },
    { n: 'Okno', f: f4('okno', 'okna', 'oknu', 'z oknem'), r: [122, 36, 157, 82], stan: [178, 187], kier: 'tyl', obejrzyj: () => ja('Widok na mur. Dopłaciłem za niego.'), otworz: () => ja('Wtedy wejdzie deszcz. Na razie wchodzi tylko sufitem.') },
    { n: 'Wieszak', f: f4('wieszak', 'wieszaka', 'wieszakowi', 'z wieszakiem'), r: [57, 54, 30, 124], stan: [70, 189], kier: 'tyl', obejrzyj: () => ja('Płaszcz na zmianę. Identyczny. Lubię mieć styl.'), wez: () => ja('Jeden płaszcz na raz. Dwa to już przebranie.') },
    { n: 'Telewizor', f: f4('telewizor', 'telewizora', 'telewizorowi', 'z telewizorem'), r: [87, 73, 33, 28], stan: [104, 187], kier: 'tyl', domysl: 'uzyj', obejrzyj: () => ja('Jeden kanał. Nadaje deszcz. Mam to samo za oknem.'), uzyj: () => ja('Włączony. Teraz szumi na dwa głosy.') },
    { n: 'Szafa na akta', f: f4('szafę na akta', 'szafy na akta', 'szafie na akta', 'z szafą na akta'), r: [96, 101, 30, 34], stan: [112, 187], kier: 'tyl', domysl: 'otworz', obejrzyj: () => ja('Sprawy zamknięte, sprawy otwarte i kanapka.'), otworz: () => ja('Kanapka też jest już sprawą zamkniętą.') },
    { n: 'Tablica tropów', f: f4('tablicę tropów', 'tablicy tropów', 'tablicy tropów', 'z tablicą tropów'), r: [285, 66, 56, 32], stan: [300, 202], kier: 'tyl', obejrzyj: () => ja('Wszystko łączy czerwona nitka. Dosłownie, bo pinezki się skończyły.') },
    { n: 'Skrzynka z bezpiecznikami', f: f4('skrzynkę z bezpiecznikami', 'skrzynki z bezpiecznikami', 'skrzynce', 'ze skrzynką'), r: [354, 56, 17, 26], stan: [334, 204], kier: 'prawo', obejrzyj: () => ja('Bezpieczniki. Najbardziej optymistyczna nazwa w tym pokoju.') },
    { n: 'Biurko', f: f4('biurko', 'biurka', 'biurku', 'z biurkiem'), r: [280, 132, 66, 58], stan: [306, 202], kier: 'tyl', domysl: 'otworz', obejrzyj: () => ja('Biurko. Pod papierami podobno jest blat.'), otworz: () => ja('Szuflada się zacina. Ma to po mnie.'), uzyj: () => doKomputera() },
    { n: 'Lampa', f: f4('lampę', 'lampy', 'lampie', 'z lampą'), r: [247, 102, 24, 28], stan: [292, 200], kier: 'lewo', obejrzyj: () => ja('Zielona lampa. Każdy detektyw taką ma. Wydają razem z cynizmem.') },
    { n: 'Telefon', f: f4('telefon', 'telefonu', 'telefonowi', 'z telefonem'), r: [282, 110, 23, 21], stan: [294, 201], kier: 'tyl', domysl: 'uzyj', obejrzyj: () => ja('Milczy. Mamy podobne charaktery.'), uzyj: () => ja('Sygnał jest. Tylko nie mam do kogo.') },
    { n: 'Komputer', f: f4('komputer', 'komputera', 'komputerowi', 'z komputerem'), r: [306, 97, 56, 35], stan: [306, 202], kier: 'tyl', domysl: 'uzyj', obejrzyj: () => ja('Świeci na zielono. Lekarz mówił, że ja też.'), uzyj: () => doKomputera(), otworz: () => doKomputera() },
    { n: 'Wiadro', f: f4('wiadro', 'wiadra', 'wiadru', 'z wiadrem'), r: [346, 155, 28, 50], stan: [336, 206], kier: 'prawo', obejrzyj: () => ja('Dach przecieka. Wiadro to najtrwalszy element umowy najmu.'), wez: () => ja('Wtedy zamiast wiadra będę miał jezioro.') },
    { n: 'Mój fotel', f: f4('mój fotel', 'mojego fotela', 'mojemu fotelowi', 'z moim fotelem'), r: [76, 135, 76, 78], stan: [100, 188], kier: 'przod', domysl: 'uzyj', obejrzyj: () => ja('Mój fotel. Zna moje plecy lepiej niż lekarz.'), uzyj: rozmowa },
    { n: 'Klient', f: f4('klienta', 'klienta', 'klientowi', 'z klientem'), r: [202, 98, 76, 115], stan: [160, 188], kier: 'prawo', osoba: 1, domysl: 'mow', obejrzyj: () => ja('Zarys człowieka ze znakiem zapytania. Typowy klient, tylko bardziej szczery.'), mow: rozmowa, pchnij: () => powiedz('klient', 'Proszę nie. Jestem tylko tymczasowo.') },
    { n: 'Stolik', f: f4('stolik', 'stolika', 'stolikowi', 'ze stolikiem'), r: [154, 158, 47, 50], stan: [178, 188], kier: 'przod', obejrzyj: () => ja('Popielniczka i jedna szklanka. Dla klienta. Ja piję z butelki.'), wez: () => ja('Szklanka zostaje. To cała zastawa.') }
  ]
};
