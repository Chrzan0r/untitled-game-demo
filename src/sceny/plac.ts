// Plac pod bramą: przejściem na końcu ulicy, pod murem. Za pierwszym razem kamera zjeżdża po murze, a potem wchodzi detektyw.
// Kwestie są zastępcze, a brama się nie otwiera. Strażnika i finał ustala JD.
import { F, idz, ja, jedz, zmienScene } from '../silnik';
import { ton } from '../dzwiek';
import { RUCH, SH, g, img } from '../plotno';
import { f4 } from '../odmiana';
import type { Scena } from '../typy';

export async function doPlacu() {
  const pierwszy = !F().plac;
  await zmienScene('plac', -32, 190, 'prawo', pierwszy ? 1 : 0);
  if (pierwszy) { F().plac = 1; await jedz(0, undefined, 4000); }
  await idz(84, 186);
  if (pierwszy) await ja('Brama. Jedyne drzwi w okolicy, których nie otwiera się kopniakiem.');
}
const naUlice = () => zmienScene('ulica', 157, 138, 'przod');
const dotknij = async () => { ton(1400, .12, .05, 'sawtooth', 90); await ja('Au. Pole siłowe działa. Zapiszę to w rubryce „dowody”.'); };
const przepustka = async () => { ton(180, .3, .05, 'sawtooth'); await ja(F().skan ? 'Pole mrugnęło, zastanowiło się i zostało. Finału jeszcze nie napisano.' : 'Nieaktywna. Pole nawet nie udaje, że się zastanawia.'); };
const okienko = () => ja('Halo? Światło się pali, nikogo nie ma. Wzorowa obsługa klienta.');
const automat = async () => { ton(240, .2, .05); await ja('„Out of paper”. Bez numerka nie ma kolejki. Bez kolejki nie ma nadziei.'); };

export const plac: Scena = {
  szer: 552, deszcz: true, dzwiek: 'ulica',
  podloga: [[4, 164], [56, 158], [176, 158], [208, 156], [234, 147], [318, 147], [340, 156], [384, 158], [506, 158], [514, 154], [546, 154], [546, 208], [4, 208]],
  skala: y => Math.max(.38, (y - 108) / 101),
  tlo(t) {
    g.drawImage(img.plac, 0, SH - img.plac.naturalHeight);
    if (!RUCH) return;
    // Pole siłowe: jasny pas wędruje w górę, a po kratach skaczą iskry.
    const pas = 128 - Math.floor(t * 22) % 88;
    g.fillStyle = 'rgba(150,255,245,.22)'; g.fillRect(240, pas, 74, 3);
    g.fillStyle = 'rgba(200,255,250,.3)'; g.fillRect(240, pas + 1, 74, 1);
    for (let i = 0; i < 4; i++) {
      const n = Math.floor(t * 9 + i * 2.3), los = (k: number) => { const v = Math.sin(n * 12.9 + i * 78.2 + k * 37.7) * 43758.5; return v - Math.floor(v); };
      if (los(0) < .55) continue;
      let x = 246 + Math.floor(los(1) * 56), y = 46 + Math.floor(los(2) * 72);
      g.fillStyle = '#dffffb';
      for (let j = 0; j < 7; j++) { g.fillRect(x, y, 1, 1); x += 1; y += los(j + 3) > .5 ? 1 : -1; }
    }
    // Ogień w beczce: języki nad krawędzią i drżący blask w kałuży.
    for (let i = 0; i < 6; i++) { const w = 3 + Math.round(3 * Math.sin(t * (7 + i) + i * 2)); g.fillStyle = i % 2 ? '#ffb43c' : '#ff6a2a'; g.fillRect(135 + i * 2, 134 - w, 1, Math.max(1, w)); }
    if (Math.sin(t * 11) + Math.sin(t * 5.3) > .7) { g.fillStyle = 'rgba(255,170,70,.12)'; g.fillRect(126, 98, 24, 54); g.fillRect(136, 162, 10, 36); }
    // Czerwona lampka na dachu budki.
    if (t % 1.6 < .5) { g.fillStyle = '#ff5a4a'; g.fillRect(491, 38, 3, 3); }
  },
  miejsca: [
    { n: 'Mur', f: f4('mur', 'muru', 'murowi', 'z murem'), r: [342, 0, 72, 60], stan: [360, 160], kier: 'tyl', obejrzyj: () => ja('Z bliska jest jeszcze wyższy. Ktoś płacił od metra.'), pchnij: () => ja('Drugie podejście. Mur prowadzi.') },
    { n: 'Ścieżka na ulicę', f: f4('ścieżkę na ulicę', 'ścieżki na ulicę', 'ścieżce', 'ze ścieżką'), r: [0, 148, 34, 68], stan: [6, 190], kier: 'lewo', domysl: 'uzyj', wyjscie: naUlice, uzyj: naUlice, obejrzyj: () => ja('Błoto prowadzi z powrotem na ulicę. Błoto zna drogę.') },
    { n: 'Kontenery', f: f4('kontenery', 'kontenerów', 'kontenerom', 'z kontenerami'), r: [0, 57, 53, 90], stan: [48, 162], kier: 'tyl', obejrzyj: () => ja('Trzy piętra, neon i widok na mur. Agent nazwałby to apartamentem.'), otworz: () => ja('Ktoś otworzył od środka. I zamknął. Rozumiem aluzję.') },
    { n: 'Wieża ciśnień', f: f4('wieżę ciśnień', 'wieży ciśnień', 'wieży ciśnień', 'z wieżą ciśnień'), r: [112, 0, 44, 84], stan: [134, 162], kier: 'tyl', obejrzyj: () => ja('Wieża ciśnień. Woda ma tu lepszy widok niż mieszkańcy.') },
    { n: 'Barak', f: f4('barak', 'baraku', 'barakowi', 'z barakiem'), r: [100, 85, 82, 40], stan: [180, 160], kier: 'tyl', obejrzyj: () => ja('Blacha falista. W oknie światło, więc ktoś płaci rachunki albo nie wie, że nie musi.') },
    { n: 'Drzwi baraku', f: f4('drzwi baraku', 'drzwi baraku', 'drzwiom baraku', 'z drzwiami baraku'), r: [183, 93, 15, 54], stan: [200, 158], kier: 'lewo', domysl: 'otworz', obejrzyj: () => ja('Drzwi bez klamki. Goście nieprzewidziani, dosłownie.'), otworz: () => ja('Zamknięte. Za nimi ktoś bardzo głośno udaje ciszę.'), pchnij: () => ja('Ktoś pcha z drugiej strony. Remis.') },
    { n: 'Ogień w beczce', f: f4('ogień w beczce', 'ognia w beczce', 'ogniowi', 'z ogniem'), r: [130, 122, 18, 30], stan: [150, 162], kier: 'tyl', obejrzyj: () => ja('Ogień w beczce. Ogrzewanie miejskie, wersja dla tych spoza miasta.'), wez: () => ja('Prometeusz też tak zaczynał.'), uzyj: () => ja('Ręce ciepłe. Reszta bez zmian.'), rzecz: { zapalniczka: () => ja('Już się pali. Spóźniłem się o jedną beczkę.'), notatka: () => ja('Dowodów nie palę. Przynajmniej nie przy świadkach.') } },
    { n: 'Beczki', f: f4('beczki', 'beczek', 'beczkom', 'z beczkami'), r: [106, 125, 18, 27], stan: [114, 162], kier: 'tyl', obejrzyj: () => ja('Beczka po oleju. Czeka na awans na piecyk.'), pchnij: () => ja('Pełna. Wolę nie wiedzieć czego.') },
    { n: 'Reflektor', f: f4('reflektor', 'reflektora', 'reflektorowi', 'z reflektorem'), r: [216, 0, 22, 22], stan: [226, 154], kier: 'tyl', obejrzyj: () => ja('Reflektor. Pierwszy raz od lat ktoś zwraca na mnie uwagę.') },
    { n: 'Działko', f: f4('działko', 'działka', 'działku', 'z działkiem'), r: [303, 3, 34, 20], stan: [326, 154], kier: 'tyl', obejrzyj: () => ja('Automatyczne działko. Dział reklamacji.'), mow: () => ja('Dzień dobry. Tylko patrzę. Naprawdę tylko patrzę.') },
    { n: 'Brama', f: f4('bramę', 'bramy', 'bramie', 'z bramą'), r: [238, 34, 80, 96], stan: [277, 148], kier: 'tyl', obejrzyj: () => ja('Kraty, a przed kratami pole siłowe. Komuś bardzo zależy, żebym nie przyszedł na kolację.'), otworz: dotknij, uzyj: dotknij, pchnij: dotknij, ciagnij: dotknij, wez: dotknij, mow: () => ja('Sezamie, otwórz się. Trzeba było spróbować.'), rzecz: { przepustka, chip: () => ja('Ten chip nie otworzy nawet tostera.'), kubek: () => ja('Kawa i prąd. Tak giną amatorzy.') } },
    { n: 'Emiter pola', f: f4('emiter pola', 'emitera pola', 'emiterowi', 'z emiterem pola'), r: [322, 104, 18, 30], stan: [334, 156], kier: 'tyl', obejrzyj: () => ja('Emiter pola siłowego. Buczy tak, jakby miał rację.'), uzyj: () => ja('Ani guzika, ani wtyczki. Ktoś przewidział takich jak ja.') },
    { n: 'Tablica na budce', f: f4('tablicę na budce', 'tablicy na budce', 'tablicy', 'z tablicą'), r: [420, 40, 68, 18], stan: [452, 162], kier: 'tyl', obejrzyj: () => ja('Tablica z numerkami. Pusta. Kolejka w stanie idealnym.') },
    { n: 'Okienko', f: f4('okienko', 'okienka', 'okienku', 'z okienkiem'), r: [442, 80, 49, 44], stan: [456, 160], kier: 'tyl', domysl: 'mow', obejrzyj: () => ja('Budka kontroli. Biurko, lampa, brak człowieka. Czyli pełna obsada.'), mow: okienko, uzyj: okienko, pchnij: okienko, rzecz: { przepustka: () => ja('Nie ma komu pokazać. Przepustka czuje się niezręcznie.'), zeton: () => ja('Łapówka bez odbiorcy to zwykła zguba.') } },
    { n: 'Tabliczka', f: f4('tabliczkę „Form 27-B”', 'tabliczki „Form 27-B”', 'tabliczce', 'z tabliczką'), r: [418, 105, 24, 18], stan: [430, 160], kier: 'tyl', obejrzyj: () => ja('„Formularz 27-B”. Wydają go po okazaniu formularza 27-B.'), wez: () => ja('Tabliczkę mam zostawić. Tak stoi w formularzu 27-B.') },
    { n: 'Automat z numerkami', f: f4('automat z numerkami', 'automatu z numerkami', 'automatowi', 'z automatem'), r: [513, 100, 26, 48], stan: [524, 158], kier: 'tyl', domysl: 'uzyj', obejrzyj: () => ja('Automat z numerkami. Czerwony ze wstydu.'), uzyj: automat, pchnij: () => ja('Zadzwoniło. W środku jest ostatni numerek i nie jest mój.'), rzecz: { zeton: () => ja('Szkoda żetonu. Makaron przynajmniej smuci się razem ze mną.') } }
  ]
};
