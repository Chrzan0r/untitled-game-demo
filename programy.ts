// Co umie komputer w biurze: system, polecenia i programy. Treść jest zastępcza, fabułę ustala JD.
// Na ekranie jest angielski bez polskich znaków, same wielkie litery: do 17 znaków w wierszu na biurku i do 31 na zbliżeniu.
import { F, ja, wybierz } from '../silnik';
import { ton } from '../dzwiek';
import { statki } from './statki';
import { najedz, odjedz, stacja, wpisz, wyczysc, wypisz, zacheta, zapal, zgas } from '../terminal';

export async function przelacz() {
  if (F().ekran) return zgas();
  await zapal();
  await wypisz(['SYSTEM 2.7']);
  await wypisz(['64K MEMORY OK', '32K MISSING']);
  await stacja(5);
  await wypisz(['NO DISK', 'READY.']);
  ton(880, .12, .03);
  zacheta();
}

export async function linia() {
  if (!F().ekran) return ja('Najpierw prąd. Ten czerwony guzik wygląda na kogoś decyzyjnego.');
  for (let pomoc = false; ; ) { // w panelu są 4 wiersze, więc DIR i HELP zmieniają się w jednym
    const w = await wybierz(['Uruchom notatnik (NOTES)', 'Zagraj w statki (BATTLESHIP)', pomoc ? 'Poproś o pomoc (HELP)' : 'Pokaż pliki (DIR)', 'Zostaw komputer']);
    if (w === 0) { await wpisz('NOTES'); await wypisz(['LOADING...']); await stacja(); await notatnik(); }
    if (w === 1) { await wpisz('BATTLESHIP.EXE'); await wypisz(['LOADING...']); await stacja(); wyczysc(); await statki(); await wypisz(['READY.']); }
    if (w === 2) {
      if (pomoc) { await wpisz('HELP'); await wypisz(['NONE IS COMING']); await ja('Szczery. Lubię to w maszynach.'); }
      else { await wpisz('DIR'); await stacja(3); await wypisz(['NOTES       4K', 'BATTLESHIP 12K', 'HELP        0K']); }
      pomoc = !pomoc;
    }
    if (w === 3) return;
    zacheta();
  }
}

const KRESKA = '-'.repeat(31);
const NOTATKI = [
  { l: 'Notatka: klient', t: ['CLIENT', KRESKA, 'NO FACE. ONLY A QUESTION MARK.', 'SAYS HE IS TEMPORARY.', "AREN'T WE ALL."], mowi: 'Pisałem to na trzeźwo. Widać po interpunkcji.' },
  { l: 'Notatka: rachunki', t: ['BILLS', KRESKA, 'RENT ................... LATE', 'POWER ................. LATER', 'WHISKEY ................ PAID'], mowi: 'Priorytety. Każdy śledczy musi je mieć.' },
  { l: 'Notatka: do zrobienia', t: ['TO DO', KRESKA, '[X] BUY A COMPUTER', '[X] TURN IT ON', '[ ] SOLVE SOMETHING'], mowi: 'Dwa z trzech. Statystycznie jestem geniuszem.' }
];
async function notatnik() {
  wyczysc();
  await najedz();
  await wypisz(['NOTES 1.0', KRESKA, '3 NOTES FOUND.', '0 OF THEM HELPFUL.']);
  for (;;) {
    const w = await wybierz([...NOTATKI.map(n => n.l), 'Wyjdź z programu']), n = NOTATKI[w];
    wyczysc();
    if (!n) break;
    await wypisz(n.t); await ja(n.mowi);
  }
  await odjedz();
  await wypisz(['READY.']);
}
