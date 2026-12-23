// Lombard: z ulicy drzwiami pod szyldem „Pawn Shop”, lombardzista stoi w okienku za kratą.
// Lombardzista, rozmowa i ceny są zastępcze. Fabułę ustala JD.
import { F, S, czekaj, daj, ja, ma, mowa, powiedz, wybierz, zabierz, zmienScene } from '../silnik';
import { nagranie, ton } from '../dzwiek';
import { RUCH, g, img, jest } from '../plotno';
import type { KodSceny } from '../typy';

const dzyn = () => { ton(1568, .35, .04, 'sine'); ton(2093, .5, .025, 'sine'); };
async function wchodzi() {
  await zmienScene('lombard'); dzyn();
  if (!F().lombard) { F().lombard = 1; await ja('Dzwonek nad drzwiami. Ostrzega go przede mną.'); await powiedz('lombard', 'Słyszę detektywa. Pieniądze brzmią inaczej.'); }
}

async function sprzedajChip() {
  await ja('Chip wojskowy. Jeden właściciel.'); await powiedz('lombard', 'Spalony.'); await ja('Bo był intensywnie kochany.');
  await powiedz('lombard', 'Jeden żeton. Za bezczelność.'); zabierz('chip'); daj('zeton');
}
// Easter egg JD. Kwestie są jego, a ostatnią odpowiedź lombardzisty wybrał z propozycji Claude'a.
async function gogle() {
  await ja('Ma pan coś nowego?'); await powiedz('lombard', 'Arabskie gogle.');
  await ja('A co to?'); await powiedz('lombard', 'Nowy system noktowizyjny Iranu.'); await powiedz('lombard', 'Z tego co wiem to game changer do nocnych walk.');
  nagranie('wowSuper'); await ja('WOW, Super!');
  await ja('...'); await ja('Chyba jednak nie będą mi potrzebne.');
  await powiedz('lombard', 'Spokojnie, na biedę noktowizora nie trzeba. Widać ją z daleka.');
}
async function rozmowa() {
  let nowosci = true; // panel mieści 4 opcje, więc pytania o nowości i o katany wymieniają się miejscem
  await powiedz('lombard', 'Kupuję, sprzedaję, nie pytam. Cennik i życiorys mam na razie zastępcze.');
  for (;;) {
    const chip = ma('chip');
    const w = await wybierz([chip ? 'Mam chip. Prawie działa.' : 'Mam charakter. Ile pan da?', nowosci ? 'Ma pan coś nowego?' : 'Skąd te katany?', 'Czyj to kask?', 'Tylko się rozglądam.']);
    if (w === 0 && chip) { await ja('Mam chip. Prawie działa.'); await powiedz('lombard', 'No to dawaj ten chip.'); await sprzedajChip(); }
    else if (w === 0) { await ja('Mam charakter. Ile pan da?'); await powiedz('lombard', F().skrzynia ? 'Tego nie skupujemy. Mamy pełny magazyn.' : 'Tego nie skupujemy. Przeszukaj skrzynię na ulicy, jak wszyscy.'); }
    if (w === 1 && nowosci) { nowosci = false; await gogle(); }
    else if (w === 1) { nowosci = true; await ja('Skąd te katany?'); await powiedz('lombard', 'Od trzech klientów. Każdy mówił, że to ta z filmu.'); await ja('I która to?'); await powiedz('lombard', 'Ta, którą pan akurat kupuje.'); }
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
export const lombard: KodSceny = {
  wchodzi,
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
  miejsca: {
    'polki-za-krata': { wez: nieDotykac },
    'lombardzista': { mow: rozmowa, pchnij: () => powiedz('lombard', 'Krata jest po to, żeby pan tego nie robił.'), rzecz: {
        chip: sprzedajChip,
        lupa: () => powiedz('lombard', 'Lup mam czterdzieści. Detektywów przyszło czterdziestu jeden.'),
        zeton: () => powiedz('lombard', 'Za żeton? Mogę panu życzyć miłego dnia. Połowę.'),
        zapalniczka: () => powiedz('lombard', 'Bez papierosa to tylko pół kompletu.'),
        kubek: () => powiedz('lombard', 'Antyk. Kubek też stary.'),
        makaron: () => powiedz('lombard', 'Nie biorę rzeczy, które na mnie patrzą.'),
        przepustka: () => powiedz('lombard', 'Tego nie widziałem, a pan mi tego nie pokazywał.'),
      } },
    'dzwonek': { uzyj: dzwonek, pchnij: dzwonek, wez: nieDotykac },
    'waga': { uzyj: waga, pchnij: waga, wez: nieDotykac },
    'gablota': { otworz: nieDotykac, wez: nieDotykac },
    'katany': { wez: async () => { await powiedz('lombard', 'Katana zostaje na ścianie.'); await ja('A gdybym musiał kogoś ratować?'); await powiedz('lombard', 'To wtedy z kaucją.'); } },
    'giwery': { wez: async () => { await powiedz('lombard', 'Ma pan pozwolenie?'); await ja('Mam lupę.'); } },
    'gitara': { uzyj: async () => { for (const f of [165, 196, 247, 330]) { ton(f, .7, .04, 'triangle'); await czekaj(110); } await powiedz('lombard', 'Za granie też się płaci. Zwykle płacę ja, żeby przestali.'); }, wez: nieDotykac },
    'kij': { wez: nieDotykac },
    'pila': { wez: nieDotykac },
    'radio': { uzyj: radio, pchnij: radio, wez: nieDotykac },
    'kask': { wez: async () => { await powiedz('lombard', 'To kask Zeda.'); await ja('Zed nie będzie miał nic przeciwko?'); await powiedz('lombard', 'Zed od dawna nie ma nic. Ani przeciwko, ani w ogóle.'); } },
    'szafka': { otworz: () => powiedz('lombard', 'Zamknięte. I tak ma być.') }
  }
};
