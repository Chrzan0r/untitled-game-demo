// BATTLESHIP.EXE: statki na komputerze w biurze. Sam smaczek, bez wpływu na fabułę. Kwestie detektywa są zastępcze.
// Zasady: plansza 8×8, statki się nie stykają, trafienie daje kolejny strzał, a zatopiony statek odsłania pola dookoła.
import { czekajKlik, ja, trzymajOpcje, wskazana, wybierz } from '../silnik';
import { ton } from '../dzwiek';
import { g } from '../plotno';
import { najedz, napisz, odjedz, pokazObraz } from '../terminal';
import type { Prostokat } from '../typy';

const N = 8, POLE = 13, Y = 49, MOJA_X = 49, WROGA_X = 169, FLOTA = [4, 3, 3, 2, 2];
type Plansza = { statki: number[][]; strzaly: Set<number> };
type Strzal = 'pudlo' | 'trafiony' | 'zatopiony';

// ---------- zasady ----------
const losowy = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const POLA = Array.from({ length: N * N }, (_, i) => i);
const nazwa = (p: number) => 'ABCDEFGH'[p % N] + (Math.floor(p / N) + 1);
const obok = (p: number) => POLA.filter(q => q !== p && Math.abs(q % N - p % N) < 2 && Math.abs(Math.floor(q / N) - Math.floor(p / N)) < 2);
const zatopiony = (b: Plansza, s: number[]) => s.every(p => b.strzaly.has(p));
const koniecFloty = (b: Plansza) => b.statki.every(s => zatopiony(b, s));

function rozstaw(): Plansza {
  for (;;) {
    const statki: number[][] = [], zajete = new Set<number>();
    for (const dl of FLOTA) {
      const mozliwe = POLA.flatMap(p => [1, N].map(k => Array.from({ length: dl }, (_, i) => p + i * k)))
        .filter(s => s[dl - 1] < N * N && (s[1] - s[0] === N || s[0] % N + dl <= N) && !s.some(p => zajete.has(p)));
      if (!mozliwe.length) break;
      const s = losowy(mozliwe);
      statki.push(s); s.forEach(p => [p, ...obok(p)].forEach(q => zajete.add(q)));
    }
    if (statki.length === FLOTA.length) return { statki, strzaly: new Set() }; // zabrakło miejsca: od nowa
  }
}
function strzel(b: Plansza, p: number): Strzal {
  b.strzaly.add(p);
  const s = b.statki.find(s => s.includes(p));
  if (!s) return 'pudlo';
  if (!zatopiony(b, s)) return 'trafiony';
  s.forEach(q => obok(q).forEach(r => b.strzaly.add(r)));
  return 'zatopiony';
}
/** Komputer strzela na oślep, a po trafieniu dobija: najpierw sąsiednie pola, potem wzdłuż statku. Nie podgląda. */
function celuj(b: Plansza) {
  const wolne = POLA.filter(p => !b.strzaly.has(p)),
    ranny = (b.statki.find(s => !zatopiony(b, s) && s.some(p => b.strzaly.has(p))) || []).filter(p => b.strzaly.has(p)),
    wzdluz = (p: number, q: number) => ranny.length < 2 ? p % N === q % N || Math.floor(p / N) === Math.floor(q / N) : ranny[1] - ranny[0] < N && Math.floor(ranny[0] / N) === Math.floor(q / N) || ranny[0] % N === q % N && ranny[0] % N === ranny[1] % N,
    dobij = wolne.filter(q => ranny.some(p => obok(p).includes(q) && wzdluz(p, q)));
  return losowy(dobij.length ? dobij : wolne);
}

// ---------- ekran ----------
let moja = rozstaw(), wroga = rozstaw(), stan = '', odkryte = false, cel: [x0: number, pole: number] | null = null;
const ramkaPola = (x0: number, p: number): Prostokat => [x0 + p % N * POLE, Y + Math.floor(p / N) * POLE, POLE, POLE];
function plansza(b: Plansza, x0: number, tytul: string, widac: boolean) {
  const r = (x: number, y: number, w: number, h: number, a: number) => { g.fillStyle = `rgba(125,255,166,${a})`; g.fillRect(x, y, w, h); };
  napisz(tytul, x0 + Math.round((N * POLE - tytul.length * 6) / 2), Y - 22);
  for (let i = 0; i < N; i++) { napisz('ABCDEFGH'[i], x0 + i * POLE + 4, Y - 10); napisz(String(i + 1), x0 - 8, Y + i * POLE + 3); }
  for (let i = 0; i <= N; i++) { r(x0 + i * POLE, Y, 1, N * POLE + 1, .22); r(x0, Y + i * POLE, N * POLE, 1, .22); }
  for (const p of POLA) {
    const [x, y] = ramkaPola(x0, p), s = b.statki.find(s => s.includes(p)), bity = b.strzaly.has(p), wrak = s && zatopiony(b, s);
    if (s && (widac || wrak)) r(x + 2, y + 2, 10, 10, wrak ? .3 : .6);
    if (bity && !s) r(x + 6, y + 6, 2, 2, .7);
    if (bity && s) for (let i = 0; i < 8; i++) { g.fillStyle = widac && !wrak ? '#06200f' : '#c9ffd9'; g.fillRect(x + 3 + i, y + 3 + i, 1, 1); g.fillRect(x + 10 - i, y + 3 + i, 1, 1); g.fillRect(x + 3 + i, y + 2 + i, 1, 1); g.fillRect(x + 10 - i, y + 2 + i, 1, 1); }
    if (cel && cel[0] === x0 && cel[1] === p || x0 === WROGA_X && wskazana() === nazwa(p)) { r(x, y, POLE + 1, 1, 1); r(x, y + POLE, POLE + 1, 1, 1); r(x, y, 1, POLE, 1); r(x + POLE, y, 1, POLE, 1); }
  }
}
function rysuj() {
  plansza(moja, MOJA_X, 'YOUR FLEET', true);
  plansza(wroga, WROGA_X, 'ENEMY WATERS', odkryte);
  napisz(stan, Math.round(160 - stan.length * 3.5), Y + N * POLE + 7, true);
}

// ---------- partia ----------
const NAPIS: Record<Strzal, string> = { pudlo: 'MISS', trafiony: 'HIT', zatopiony: 'SUNK' };
async function salwa(b: Plansza, x0: number, p: number, kto: string) {
  cel = [x0, p]; stan = `${kto}: ${nazwa(p)}...`;
  ton(1400, .3, .02, 'sine', 300);
  await czekajKlik(x0 === MOJA_X ? 550 : 320);
  const w = strzel(b, p);
  cel = null; stan = `${kto}: ${nazwa(p)} ${NAPIS[w]}`;
  if (w === 'pudlo') ton(190, .12, .03, 'sine', 90); else ton(150, w === 'zatopiony' ? .6 : .25, .09, 'sawtooth', 40);
  await czekajKlik(w === 'zatopiony' ? 650 : 380);
  return w;
}
const ZATOPILEM = ['Jeden mniej. Papierów do wypełnienia: zero.', 'Na dno. Jak moje oszczędności.', 'Zatopiony. Wreszcie coś domknąłem.'];
const STRACILEM = ['To był mój ulubiony. Znałem go trzy minuty.', 'Tonę. Dla odmiany nie w długach.', 'Ten złom umie celować. Nie podoba mi się to.'];
/** true = wygrana, false = przegrana, null = wyjście z programu */
async function partia(): Promise<boolean | null> {
  wroga = rozstaw(); odkryte = false;
  for (;;) {
    moja = rozstaw(); stan = 'FLEET READY';
    const w = await wybierz(['Zaczynaj bitwę', 'Losuj flotę jeszcze raz', 'Wyjdź z programu']);
    if (w === 2) return null;
    if (w === 0) break;
    ton(700, .05, .03);
  }
  let gadal = 0; // komentarz najwyżej co kilka strzałów, żeby nie przeszkadzał w grze
  const skomentuj = async (l: string[]) => { if (--gadal < 0) { gadal = 1; await ja(losowy(l)); } };
  stan = 'YOUR SHOT';
  for (;;) {
    for (;;) {
      const pola = POLA.filter(p => !wroga.strzaly.has(p)),
        w = await wybierz(['Poddaj partię', 'Wyjdź z programu'], pola.map(p => ({ l: nazwa(p), r: ramkaPola(WROGA_X, p) })));
      if (w === 0) return false;
      if (w === 1) return null;
      const s = await salwa(wroga, WROGA_X, pola[w - 2], 'YOU');
      if (koniecFloty(wroga)) return true;
      if (s === 'zatopiony') await skomentuj(ZATOPILEM);
      if (s === 'pudlo') break;
    }
    for (;;) {
      const s = await salwa(moja, MOJA_X, celuj(moja), 'CPU');
      if (koniecFloty(moja)) return false;
      if (s === 'zatopiony') await skomentuj(STRACILEM);
      if (s === 'pudlo') break;
    }
    stan += '. YOUR SHOT';
  }
}
export async function statki() {
  moja = rozstaw(); stan = '';
  await najedz();
  pokazObraz(rysuj); trzymajOpcje(true);
  try {
    for (;;) {
      const w = await partia();
      if (w === null) break;
      odkryte = true; stan = w ? 'YOU WIN' : 'YOU LOSE';
      (w ? [523, 659, 784, 1047] : [392, 330, 262, 196]).forEach((f, i) => setTimeout(() => ton(f, .16, .04), i * 130));
      await ja(w ? 'Wygrałem z komputerem. Szkoda, że nie da się tego wpisać do CV.' : 'Pokonał mnie sprzęt, któremu brakuje połowy pamięci.');
      if (await wybierz(['Jeszcze jedna partia', 'Wyjdź z programu'])) break;
    }
  } finally { pokazObraz(null); trzymajOpcje(false); }
  await odjedz();
}
