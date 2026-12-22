// Lombard: z ulicy drzwiami pod szyldem „Pawn Shop”, lombardzista stoi w okienku za kratą.
// Lombardzista, rozmowa i ceny są zastępcze. Fabułę ustala JD.
import { F, S, czekaj, daj, ja, ma, mowa, powiedz, wybierz, zabierz, zmienScene } from '../silnik';
import { ton } from '../dzwiek';
import { RUCH, g, img, jest } from '../plotno';
import { f4 } from '../odmiana';
import type { Scena } from '../typy';

const dzyn = () => { ton(1568, .35, .04, 'sine'); ton(2093, .5, .025, 'sine'); };
export async function doLombardu() {
  await zmienScene('lombard', 340, 202, 'lewo'); dzyn();
  if (!F().lombard) { F().lombard = 1; await ja('Dzwonek nad drzwiami. Ostrzega go przede mną.'); await powiedz('lombard', 'Słyszę detektywa. Pieniądze brzmią inaczej.'); }
}
const naUlice = () => zmienScene('ulica', 60, 160, 'prawo');

async function sprzedajChip() {
  await ja('Chip wojskowy. Jeden właściciel.'); await powiedz('lombard', 'Spalony.'); await ja('Bo był intensywnie kochany.');
  await powiedz('lombard', 'Jeden żeton. Za bezczelność.'); zabierz('chip'); daj('zeton');
}
async function rozmowa() {
  await powiedz('lombard', 'Kupuję, sprzedaję, nie pytam. Cennik i życiorys mam na razie zastępcze.');
  for (;;) {
    const chip = ma('chip');
    const w = await wybierz([chip ? 'Mam chip. Prawie działa.' : 'Mam charakter. Ile pan da?', 'Skąd te katany?', 'Czyj to kask?', 'Tylko się rozglądam.']);
    if (w === 0 && chip) { await ja('Mam chip. Prawie działa.'); await powiedz('lombard', 'No to dawaj ten chip.'); await sprzedajChip(); }
    else if (w === 0) { await ja('Mam charakter. Ile pan da?'); await powiedz('lombard', F().skrzynia ? 'Tego nie skupujemy. Mamy pełny magazyn.' : 'Tego nie skupujemy. Przeszukaj skrzynię na ulicy, jak wszyscy.'); }
    if (w === 1) { await ja('Skąd te katany?'); await powiedz('lombard', 'Od trzech klientów. Każdy mówił, że to ta z filmu.'); await ja('I która to?'); await powiedz('lombard', 'Ta, którą pan akurat kupuje.'); }
    if (w === 2) { await ja('Czyj to kask?'); await powiedz('lombard', 'Zeda.'); await ja('A gdzie Zed?'); await powiedz('lombard', 'Zed nie żyje, skarbie. Zed nie żyje.'); }
    if (w === 3) { await ja('Tylko się rozglądam.'); return powiedz('lombard', 'Za rozglądanie jeszcze nie liczę. Jeszcze.'); }
  }
}
const dzwonek = async () => { ton(1760, .5, .05, 'sine'); await ja('Zadzwoniłem.'); await powiedz('lombard', 'Stoję tu. Cały czas tu stoję.'); };
const waga = async () => { S.kier = 'tyl'; ton(300, .08, .04); await ja('Położyłem rękę. Pokazuje mniej, niż powinna.'); await powiedz('lombard', 'Bardzo lojalna waga.'); };
const radio = async () => { for (const f of [196, 233, 262, 277, 262, 233]) { ton(f, .22, .035, 'triangle'); await czekaj(190); } await ja('Blues. Jedyna stacja, która tu dochodzi, i jedyna, której trzeba.'); };
const nieDotykac = () => powiedz('lombard', 'Najpierw żetony, potem macanie. Mam kamerę.');

// Diody na broni: x, y, kolor, faza
const DIODY: [number, number, string, number][] = [[260, 90, '#ff5a4a', 0], [249, 91, '#7dff9a', 2], [283, 98, '#ffb45a', 1], [297, 96, '#ff5a4a', 4], [252, 107, '#7dff9a', 3], [259, 108, '#ffb45a', 5], [258, 121, '#ff7a4a', 2.6]];
export const lombard: Scena = {
  szer: 378, arkusz: 'detBiuro', dzwiek: 'biuro',
  podloga: [[14, 207], [66, 205], [76, 200], [226, 199], [232, 195], [322, 195], [342, 193], [358, 203], [352, 212], [14, 212]],
  skala: () => 1.2,
  tlo(t) {
    g.drawImage(img.lombard, 0, 0);
    // Lombardzista stoi w okienku: klatki to spokój, mrugnięcie i dwie do mówienia.
    if (jest('lombardzista')) {
      const mowi = mowa?.kto === 'lombard', k = mowi ? [2, 0, 3, 2, 0][Math.floor(t * 7) % 5] : RUCH && t % 5.1 < .16 ? 1 : 0;
      g.drawImage(img.lombardzista, k * 54, 0, 54, 57, 103, 80, 54, 57);
    }
    if (!RUCH) return;
    for (const [x, y, kolor, f] of DIODY) if (Math.sin(t * (1.5 + f * .4) + f * 2) > .5) { g.fillStyle = kolor; g.fillRect(x, y, 1, 1); }
    g.fillStyle = `rgba(255,214,110,${.12 + .1 * Math.sin(t * 6) * Math.sin(t * 2.3)})`; g.fillRect(269, 147, 11, 7); // okno radia
    if (t % 2 < .2) { g.fillStyle = '#ff4a5a'; g.fillRect(352, 36, 1, 1); } // kamera
    if (Math.sin(t * .8) + Math.sin(t * 2.1 + 1) > 1.6 && Math.sin(t * 42) > 0) { g.fillStyle = 'rgba(16,6,30,.6)'; g.fillRect(245, 44, 50, 5); } // mrugająca świetlówka
  },
  miejsca: [
    { n: 'Drzwi na ulicę', f: f4('drzwi na ulicę', 'drzwi na ulicę', 'drzwiom', 'z drzwiami'), r: [338, 56, 36, 142], stan: [346, 202], kier: 'prawo', domysl: 'otworz', wyjscie: naUlice, otworz: naUlice, uzyj: naUlice, obejrzyj: () => ja('Wyjście na deszcz. Bez paragonu.'), zamknij: () => ja('Dzwonek i tak już na mnie doniósł.') },
    { n: 'Półki za kratą', f: f4('półki za kratą', 'półek za kratą', 'półkom', 'z półkami'), r: [30, 36, 68, 96], stan: [90, 203], kier: 'tyl', obejrzyj: () => ja('Cudze pamiątki. Po trzydziestu dniach już niczyje.'), wez: nieDotykac },
    { n: 'Krata', f: f4('kratę', 'kraty', 'kracie', 'z kratą'), r: [160, 72, 60, 44], stan: [196, 202], kier: 'tyl', obejrzyj: () => ja('Krata od lady po sufit. Nie wiem, kto tu kogo pilnuje.'), pchnij: () => ja('Solidna. Jedyna uczciwa rzecz w tym lokalu.'), ciagnij: () => ja('Solidna. Jedyna uczciwa rzecz w tym lokalu.') },
    { n: 'Tabliczka', f: f4('tabliczkę „No Refunds”', 'tabliczki „No Refunds”', 'tabliczce', 'z tabliczką'), r: [161, 51, 35, 17], stan: [178, 202], kier: 'tyl', obejrzyj: () => ja('„No refunds”. Zwrotów brak. Życiowa tabliczka.') },
    { n: 'Lombardzista', f: f4('lombardzistę', 'lombardzisty', 'lombardziście', 'z lombardzistą'), r: [101, 75, 57, 62], stan: [182, 202], kier: 'lewo', osoba: 1, domysl: 'mow', obejrzyj: () => ja('Wycenia człowieka, zanim ten zdąży zamknąć drzwi. Mnie skończył wyceniać dość szybko.'), mow: rozmowa, pchnij: () => powiedz('lombard', 'Krata jest po to, żeby pan tego nie robił.'),
      rzecz: {
        chip: sprzedajChip,
        lupa: () => powiedz('lombard', 'Lup mam czterdzieści. Detektywów przyszło czterdziestu jeden.'),
        zeton: () => powiedz('lombard', 'Za żeton? Mogę panu życzyć miłego dnia. Połowę.'),
        zapalniczka: () => powiedz('lombard', 'Bez papierosa to tylko pół kompletu.'),
        kubek: () => powiedz('lombard', 'Antyk. Kubek też stary.'),
        makaron: () => powiedz('lombard', 'Nie biorę rzeczy, które na mnie patrzą.'),
        przepustka: () => powiedz('lombard', 'Tego nie widziałem, a pan mi tego nie pokazywał.'),
      } },
    { n: 'Dzwonek', f: f4('dzwonek', 'dzwonka', 'dzwonkowi', 'z dzwonkiem'), r: [187, 119, 18, 23], stan: [208, 202], kier: 'lewo', domysl: 'uzyj', obejrzyj: () => ja('Stoi pół metra ode mnie i patrzy. Ale dzwonek to dzwonek.'), uzyj: dzwonek, pchnij: dzwonek, wez: nieDotykac },
    { n: 'Waga', f: f4('wagę', 'wagi', 'wadze', 'z wagą'), r: [205, 122, 19, 20], stan: [214, 202], kier: 'tyl', domysl: 'uzyj', obejrzyj: () => ja('Zawsze pokazuje mniej. Bardzo dyskretna.'), uzyj: waga, pchnij: waga, wez: nieDotykac },
    { n: 'Lada', f: f4('ladę', 'lady', 'ladzie', 'z ladą'), r: [73, 143, 152, 51], stan: [150, 203], kier: 'tyl', obejrzyj: () => ja('Dębowa lada. Wsiąkło w nią więcej łez niż lakieru.') },
    { n: 'Gablota', f: f4('gablotę', 'gabloty', 'gablocie', 'z gablotą'), r: [8, 130, 64, 71], stan: [62, 208], kier: 'tyl', obejrzyj: () => ja('Najlepsze rzeczy trzyma pod szkłem. Resztę pod ladą.'), otworz: nieDotykac, wez: nieDotykac },
    { n: 'Katany', f: f4('katany', 'katan', 'katanom', 'z katanami'), r: [232, 57, 71, 29], stan: [268, 199], kier: 'tyl', obejrzyj: () => ja('Trzy katany. Kto schodzi z nimi do piwnicy, wraca z przyjacielem na całe życie.'), wez: async () => { await powiedz('lombard', 'Katana zostaje na ścianie.'); await ja('A gdybym musiał kogoś ratować?'); await powiedz('lombard', 'To wtedy z kaucją.'); } },
    { n: 'Giwery', f: f4('giwery', 'giwer', 'giwerom', 'z giwerami'), r: [232, 87, 71, 45], stan: [268, 199], kier: 'tyl', obejrzyj: () => ja('Pięć giwer. Mrugają, więc są naładowane albo zalotne.'), wez: async () => { await powiedz('lombard', 'Ma pan pozwolenie?'); await ja('Mam lupę.'); } },
    { n: 'Świetlówka', f: f4('świetlówkę', 'świetlówki', 'świetlówce', 'ze świetlówką'), r: [243, 40, 54, 13], stan: [268, 199], kier: 'tyl', obejrzyj: () => ja('Różowe światło. Przy nim nawet broń wygląda na prezent.') },
    { n: 'Gitara', f: f4('gitarę', 'gitary', 'gitarze', 'z gitarą'), r: [306, 68, 24, 62], stan: [316, 199], kier: 'tyl', obejrzyj: () => ja('Gitara. Ktoś zastawił marzenia, a ona dalej trzyma strój.'), uzyj: async () => { for (const f of [165, 196, 247, 330]) { ton(f, .7, .04, 'triangle'); await czekaj(110); } await powiedz('lombard', 'Za granie też się płaci. Zwykle płacę ja, żeby przestali.'); }, wez: nieDotykac },
    { n: 'Kij', f: f4('kij', 'kija', 'kijowi', 'z kijem'), r: [231, 143, 24, 13], stan: [248, 199], kier: 'tyl', obejrzyj: () => ja('Kij, obok piła, wyżej katany. Ktoś tu się już kiedyś długo zastanawiał.'), wez: nieDotykac },
    { n: 'Piła', f: f4('piłę', 'piły', 'pile', 'z piłą'), r: [255, 140, 9, 18], stan: [258, 199], kier: 'tyl', obejrzyj: () => ja('Stara piła łańcuchowa. Albo narzędzie, albo dowód.'), wez: nieDotykac },
    { n: 'Radio', f: f4('radio', 'radia', 'radiu', 'z radiem'), r: [265, 140, 26, 18], stan: [276, 199], kier: 'tyl', domysl: 'uzyj', obejrzyj: () => ja('Lampowe radio z przyszłości, która nie nadeszła.'), uzyj: radio, pchnij: radio, wez: nieDotykac },
    { n: 'Kask', f: f4('kask', 'kasku', 'kaskowi', 'z kaskiem'), r: [293, 140, 21, 18], stan: [304, 199], kier: 'tyl', obejrzyj: () => ja('Kask motocyklowy. Motocykl odjechał bez właściciela. Albo właściciel bez kasku.'), wez: async () => { await powiedz('lombard', 'To kask Zeda.'); await ja('Zed nie będzie miał nic przeciwko?'); await powiedz('lombard', 'Zed od dawna nie ma nic. Ani przeciwko, ani w ogóle.'); } },
    { n: 'Szafka', f: f4('szafkę', 'szafki', 'szafce', 'z szafką'), r: [230, 160, 91, 31], stan: [276, 199], kier: 'tyl', obejrzyj: () => ja('Szafka na rzeczy, których nikt nie wykupił. I na te, o które nikt nie pyta.'), otworz: () => powiedz('lombard', 'Zamknięte. I tak ma być.') },
    { n: 'Kamera', f: f4('kamerę', 'kamery', 'kamerze', 'z kamerą'), r: [345, 27, 16, 14], stan: [340, 202], kier: 'tyl', obejrzyj: () => ja('Atrapa. Mrugnęła. Dobra atrapa.'), mow: () => ja('Dzień dobry. To nie ja.') }
  ]
};
