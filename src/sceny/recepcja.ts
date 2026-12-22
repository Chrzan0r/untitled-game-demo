// Recepcja lokalu „Memory Dive”: z ulicy drzwiami dawnej kliniki, stąd drzwiami „IN SESSION” do sali z urządzeniem.
// Rozmowa i warunek wejścia do sali są zastępcze. Fabułę ustala JD.
import { F, czekaj, ja, mowa, powiedz, przejdz, wybierz, zmienScene } from '../silnik';
import { ton } from '../dzwiek';
import { RUCH, g, img, jest, pisz, szer } from '../plotno';
import type { KodSceny } from '../typy';

async function wchodzi() { await zmienScene('recepcja'); if (!F().recepcja) { F().recepcja = 1; await ja('Szyld mówi: klinika. Neon mówi co innego. Wierzę neonowi, jest droższy.'); } }
const doSali = async () => {
  if (F().wpuszczony) return przejdz('klinika');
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
export const recepcja: KodSceny = {
  wchodzi,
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
  miejsca: {
    'drzwi-do-sali': { wyjscie: doSali, otworz: doSali, uzyj: doSali, obejrzyj: () => ja(F().wpuszczony ? 'Otwarte. To zawsze moment, w którym warto się zastanowić.' : 'Ciężkie drzwi do sali. Klamka tylko udaje, że coś ode mnie zależy.'), pchnij: () => F().wpuszczony ? doSali() : ja('Pcham. Drzwi mają większe doświadczenie.') },
    'szyba': { pchnij: () => powiedz('recepcjonista', 'Świeżo myta. Dwa lata temu.') },
    'czlowiek-za-szyba': { mow: rozmowa, rzecz: { zeton: () => powiedz('recepcjonista', 'Cennika też jeszcze nie ustalono. Proszę schować.'), kubek: () => powiedz('recepcjonista', 'Kawa z podłogi sali? Tam ją zostawiłem. Podłoga była cieplejsza.') } },
    'oswiadczenia': { wez: () => powiedz('recepcjonista', 'Proszę zostawić. To jedyny komplet.') },
    'dzwonek': { uzyj: dzwonek, pchnij: dzwonek },
    'regal-z-kasetami': { wez: () => powiedz('recepcjonista', 'Cudze wspomnienia tylko na miejscu.') }
  }
};
