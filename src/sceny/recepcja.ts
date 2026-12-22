// Recepcja lokalu „Memory Dive”: z ulicy drzwiami dawnej kliniki, stąd drzwiami „IN SESSION” do sali z urządzeniem.
// Rozmowa i warunek wejścia do sali są zastępcze. Fabułę ustala JD.
import { F, czekaj, ja, mowa, powiedz, wybierz, zmienScene } from '../silnik';
import { ton } from '../dzwiek';
import { RUCH, g, img, jest, pisz, szer } from '../plotno';
import { f4 } from '../odmiana';
import type { Scena } from '../typy';
import { doKliniki } from './klinika';

export async function doRecepcji() { await zmienScene('recepcja', 340, 184, 'lewo'); if (!F().recepcja) { F().recepcja = 1; await ja('Szyld mówi: klinika. Neon mówi co innego. Wierzę neonowi, jest droższy.'); } }
const naUlice = () => zmienScene('ulica', 90, 152, 'przod');
const doSali = async () => {
  if (F().wpuszczony) return doKliniki();
  ton(120, .25, .06, 'sawtooth'); await ja('Zamknięte. Ktoś tam śmieje się przez sen. Nieładnie.');
  await powiedz('recepcjonista', 'Najpierw do okienka. Potem w przeszłość.');
};
async function rozmowa() {
  await powiedz('recepcjonista', F().wpuszczony ? 'Drzwi otwarte. Dialog nadal zastępczy.' : 'Witamy w „Memory Dive”. Obsługuje pana dialog zastępczy.');
  for (;;) {
    const w = await wybierz([F().wpuszczony ? 'Drzwi dalej otwarte?' : 'Chcę wejść do sali.', 'Co tu właściwie sprzedajecie?', 'Na szyldzie jest klinika.', 'Tylko się rozglądam.']);
    if (w === 0 && F().wpuszczony) { await ja('Drzwi dalej otwarte?'); await powiedz('recepcjonista', 'Otwarte. Zamykamy dopiero, gdy ktoś napisze po co.'); }
    else if (w === 0) {
      await ja('Chcę wejść do sali.'); await powiedz('recepcjonista', 'Warunku wejścia jeszcze nie ustalono.'); await ja('Czyli go spełniam.'); await powiedz('recepcjonista', 'Trudno się z tym kłócić. Proszę.');
      ton(95, .5, .08, 'sawtooth'); await czekaj(520); ton(420, .06); F().wpuszczony = 1; return ja('Brzęczyk. Jedyny dźwięk w tej dzielnicy, który mówi „tak”.');
    }
    if (w === 1) { await ja('Co tu właściwie sprzedajecie?'); await powiedz('recepcjonista', 'Przeszłość. Na godziny.'); await ja('Swoją oddałbym za darmo.'); await powiedz('recepcjonista', 'Wszyscy tak mówią. Dlatego nie skupujemy.'); }
    if (w === 2) { await ja('Na szyldzie jest klinika.'); await powiedz('recepcjonista', 'Szyld był w cenie lokalu.'); }
    if (w === 3) return ja('Tylko się rozglądam.');
  }
}
const dzwonek = async () => { ton(1760, .5, .05, 'sine'); await ja('Zadzwoniłem.'); await powiedz('recepcjonista', 'Siedzę metr od pana.'); };

const LICZNIK = 'IN THE PAST: 03';
export const recepcja: Scena = {
  szer: 378, arkusz: 'detBiuro', dzwiek: 'klinika',
  podloga: [[40, 191], [60, 178], [188, 176], [236, 175], [338, 176], [350, 181], [350, 212], [40, 212]],
  skala: () => 1.2,
  tlo(t) {
    g.drawImage(img.recepcja, 0, 0);
    // Recepcjonista siedzi za szybą: klatki to spokój, mrugnięcie i dwie do mówienia.
    if (jest('recepcjonista')) {
      const mowi = mowa?.kto === 'recepcjonista', k = mowi ? [2, 0, 3, 2, 0][Math.floor(t * 7) % 5] : RUCH && t % 4.3 < .16 ? 1 : 0;
      g.drawImage(img.recepcjonista, k * 50, 0, 50, 46, 99, 72, 50, 46);
    }
    // Licznik klientów w sali: napis przewija się po pustej tablicy.
    g.save(); g.beginPath(); g.rect(139, 34, 41, 17); g.clip();
    const w = szer(LICZNIK) + 24, x = RUCH ? 139 - Math.floor(t * 14) % w : 137 - w + 24 + 41;
    for (const i of [0, 1]) pisz(LICZNIK, x + i * w, 34, '#ffb45a');
    g.restore();
    if (!RUCH) return;
    for (const [x, y, f] of [[145, 89, 0], [159, 92, 2], [150, 105, 4], [168, 108, 1], [164, 99, 5]]) if (Math.sin(t * (3 + f) + f * 2) > .3) { g.fillStyle = f % 2 ? '#ff5aa8' : '#c8fff0'; g.fillRect(x, y, 2, 1); } // diody serwerów
    if (Math.sin(t * .9) + Math.sin(t * 2.3 + 1) > 1.6 && Math.sin(t * 40) > 0) { g.fillStyle = 'rgba(16,6,30,.55)'; g.fillRect(67, 30, 65, 25); } // bzyczący neon
  },
  miejsca: [
    { n: 'Drzwi na ulicę', f: f4('drzwi na ulicę', 'drzwi na ulicę', 'drzwiom', 'z drzwiami'), r: [346, 54, 32, 122], stan: [346, 184], kier: 'prawo', domysl: 'otworz', wyjscie: naUlice, otworz: naUlice, uzyj: naUlice, obejrzyj: () => ja('Wyjście do teraźniejszości. Rzadko używane.'), zamknij: () => ja('Zamknięte. Teraźniejszość i tak wejdzie szparą.') },
    { n: 'Drzwi do sali', f: f4('drzwi do sali', 'drzwi do sali', 'drzwiom do sali', 'z drzwiami do sali'), r: [7, 50, 42, 138], stan: [46, 190], kier: 'lewo', domysl: 'otworz', wyjscie: doSali, otworz: doSali, uzyj: doSali, obejrzyj: () => ja(F().wpuszczony ? 'Otwarte. To zawsze moment, w którym warto się zastanowić.' : 'Ciężkie drzwi do sali. Klamka tylko udaje, że coś ode mnie zależy.'), pchnij: () => F().wpuszczony ? doSali() : ja('Pcham. Drzwi mają większe doświadczenie.') },
    { n: 'Napis nad drzwiami', f: f4('napis „In Session”', 'napisu „In Session”', 'napisowi', 'z napisem'), r: [12, 25, 36, 24], stan: [60, 192], kier: 'lewo', obejrzyj: () => ja('„In Session”. Sesja trwa. Nie napisali, od kiedy.') },
    { n: 'Neon', f: f4('neon „Memory Dive”', 'neonu „Memory Dive”', 'neonowi', 'z neonem'), r: [67, 30, 65, 25], stan: [100, 182], kier: 'tyl', obejrzyj: () => ja('„Memory Dive”. Speluna ze wspomnieniami. Moich i tak nikt nie kupi.') },
    { n: 'Licznik', f: f4('licznik', 'licznika', 'licznikowi', 'z licznikiem'), r: [136, 31, 48, 24], stan: [172, 182], kier: 'tyl', obejrzyj: () => ja('„W przeszłości: trzech”. W tej dzielnicy zaniżone.') },
    { n: 'Szyba', f: f4('szybę', 'szyby', 'szybie', 'z szybą'), r: [70, 62, 110, 56], stan: [172, 181], kier: 'lewo', obejrzyj: () => ja('Pancerna szyba. Przeszłość bywa agresywna.'), pchnij: () => powiedz('recepcjonista', 'Świeżo myta. Dwa lata temu.') },
    { n: 'Serwery', f: f4('serwery', 'serwerów', 'serwerom', 'z serwerami'), r: [137, 78, 39, 38], stan: [184, 181], kier: 'lewo', obejrzyj: () => ja('Serwery. Mrugają częściej niż on.') },
    { n: 'Człowiek za szybą', f: f4('człowieka za szybą', 'człowieka za szybą', 'człowiekowi za szybą', 'z człowiekiem za szybą'), r: [102, 73, 44, 45], stan: [172, 181], kier: 'lewo', osoba: 1, domysl: 'mow', obejrzyj: () => ja('Patrzy na mnie jak na kogoś, kto już tu był i nie zapłacił.'), mow: rozmowa, rzecz: { zeton: () => powiedz('recepcjonista', 'Cennika też jeszcze nie ustalono. Proszę schować.'), kubek: () => powiedz('recepcjonista', 'Kawa z podłogi sali? Tam ją zostawiłem. Podłoga była cieplejsza.') } },
    { n: 'Lada', f: f4('ladę', 'lady', 'ladzie', 'z ladą'), r: [54, 125, 137, 44], stan: [120, 182], kier: 'tyl', obejrzyj: () => ja('Lada po klinice. Kafelki pamiętają więcej niż klienci.') },
    { n: 'Oświadczenia', f: f4('oświadczenia', 'oświadczeń', 'oświadczeniom', 'z oświadczeniami'), r: [123, 118, 50, 9], stan: [184, 181], kier: 'lewo', obejrzyj: () => ja('„Za wspomnienia pozostawione w lokalu nie odpowiadamy”.'), wez: () => powiedz('recepcjonista', 'Proszę zostawić. To jedyny komplet.') },
    { n: 'Dzwonek', f: f4('dzwonek', 'dzwonka', 'dzwonkowi', 'z dzwonkiem'), r: [174, 112, 18, 15], stan: [208, 181], kier: 'lewo', domysl: 'uzyj', obejrzyj: () => ja('Mosiężny dzwonek. Najbardziej wypolerowana rzecz w okolicy.'), uzyj: dzwonek, pchnij: dzwonek, wez: () => ja('Dzwoniłby przy każdym kroku. Kiepska cecha u detektywa.') },
    { n: 'Regał z kasetami', f: f4('regał z kasetami', 'regału z kasetami', 'regałowi', 'z regałem z kasetami'), r: [194, 64, 41, 99], stan: [214, 181], kier: 'tyl', obejrzyj: () => ja('Wspomnienia na kasetach. „Szczęśliwe dzieciństwo” wypożyczone od lat.'), wez: () => powiedz('recepcjonista', 'Cudze wspomnienia tylko na miejscu.') },
    { n: 'Półka', f: f4('półkę', 'półki', 'półce', 'z półką'), r: [193, 33, 40, 30], stan: [214, 181], kier: 'tyl', obejrzyj: () => ja('Papiery, kurz i pudełko. Archiwum, tylko bez ambicji.') },
    { n: 'Kartka „Good Times”', f: f4('kartkę „Good Times”', 'kartki „Good Times”', 'kartce', 'z kartką'), r: [270, 34, 45, 12], stan: [292, 181], kier: 'tyl', obejrzyj: () => ja('„Dobre czasy”. Bez daty. Przezornie.') },
    { n: 'Plakat', f: f4('plakat', 'plakatu', 'plakatowi', 'z plakatem'), r: [265, 54, 52, 50], stan: [292, 181], kier: 'tyl', obejrzyj: () => ja('Palma, słońce i zero deszczu. Czyli fantastyka.'), wez: () => ja('Pod spodem jest dziura. Albo klinika.') },
    { n: 'Kanapa', f: f4('kanapę', 'kanapy', 'kanapie', 'z kanapą'), r: [236, 119, 100, 52], stan: [286, 180], kier: 'przod', domysl: 'uzyj', obejrzyj: () => ja('Kanapa po przejściach. Mamy wspólne tematy.'), uzyj: () => ja('Usiądę i już nie wstanę. Ona na to liczy.'), pchnij: () => ja('Przykręcona. Albo przyklejona. Nie sprawdzam czym.') },
    { n: 'Buty', f: f4('buty', 'butów', 'butom', 'z butami'), r: [3, 189, 31, 16], stan: [54, 200], kier: 'lewo', obejrzyj: () => ja('Trzy buty. Trzech klientów. Wolę nie liczyć nóg.'), wez: () => ja('Ktoś po nie wróci. Oby w tym samym stanie.') }
  ]
};
