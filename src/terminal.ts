// Ekran komputera: litery z kineskopu, pisanie znak po znaku, włączanie i najazd kamery.
// Nie wie, jakie są programy: te są w sceny/programy.ts.
import { F, czekajKlik } from './silnik';
import { ton } from './dzwiek';
import { RUCH, SH, W, g, img, jest } from './plotno';

const NAJAZD = 11; // liczba klatek w komputer-najazd.png, ta sama co KLATKI w zrodla/komputer.py

// W wierszu mieści się 17 znaków na biurku i 31 na zbliżeniu.
type Widok = { x: number; y: number; dx: number; dy: number; wierszy: number; szklo: [x: number, y: number, a: number, b: number] };
const BIURKO: Widok = { x: 109, y: 47, dx: 6, dy: 9, wierszy: 8, szklo: [160, 84, 63, 47] },
  ZBLIZENIE: Widok = { x: 51, y: 30, dx: 7, dy: 16, wierszy: 9, szklo: [160, 108, 126, 95] };

let wiersze: string[] = ['READY.', '> '],
  klatka = 0, // 0 = biurko, NAJAZD - 1 = sam ekran
  obraz: (() => void) | null = null, // program graficzny rysuje sam zamiast wierszy tekstu
  blysk: number | null = null; // włączanie i wyłączanie: 0 = kreska na środku, 1 = pełny ekran

// ---------- litery 5×7, znaki od spacji do _, po pięć kolumn ----------
const LITERY =
  '000000000000005F00000007000700147F147F14242A7F2A12231308646236495620500008070300001C2241000041221C002A1C7F1C2A08083E0808008070300008080808080000606000' +
  '20100804023E5149453E00427F400072494949462141494D331814127F1027454545393C4A49493141211109073649494936464949291E00001400000040340000000814224114141414140041221408' +
  '02015909063E415D594E7C1211127C7F494949363E414141227F4141413E7F494949417F090909013E414151737F0808087F00417F41002040413F017F081422417F404040407F021C027F7F0408107F' +
  '3E4141413E7F090909063E4151215E7F09192946264949493203017F01033F4040403F1F2040201F3F4038403F631408146303047804036159494D43007F4141410204081020004141417F04020102044040404040';
const pamiec = new Map<string, HTMLCanvasElement>();
// Na zbliżeniu litera jest dwa razy wyższa i pogrubiona, jak na starych terminalach. Dookoła ma słabą poświatę.
function litera(c: string, duza: boolean) {
  const klucz = c + duza,
    gotowa = pamiec.get(klucz);
  if (gotowa) return gotowa;
  const o = document.createElement('canvas'),
    q = o.getContext('2d')!,
    nr = c.charCodeAt(0) - 32,
    k = duza ? 2 : 1,
    rzadka = duza && 'MW'.includes(c); // pogrubione M i W zlewają się w plamę
  o.width = 9;
  o.height = 20;
  const rysuj = (dx: number, dy: number) => {
    for (let x = 0; x < 5; x++) {
      const kol = parseInt(LITERY.slice((nr * 5 + x) * 2, (nr * 5 + x) * 2 + 2) || '0', 16);
      for (let y = 0; y < 8; y++) if ((kol >> y) & 1) q.fillRect(1 + x + dx + (rzadka && x > 2 ? 1 : 0), 1 + y * k + dy, rzadka && x !== 2 ? 1 : k, k);
    }
  };
  q.fillStyle = 'rgba(70,255,150,.13)';
  for (const [a, b] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ])
    rysuj(a, b);
  q.fillStyle = '#7dffa6';
  rysuj(0, 0);
  pamiec.set(klucz, o);
  return o;
}

// ---------- rysowanie ----------
/** Tekst na ekranie komputera: mały 5×7 co 6 pikseli albo duży co 7. */
export const napisz = (t: string, x: number, y: number, duzy = false) => [...t].forEach((c, i) => c !== ' ' && g.drawImage(litera(c, duzy), x + i * (duzy ? 7 : 6) - 1, y - 1));
/** Program graficzny na zbliżeniu; null wraca do zwykłego tekstu. */
export const pokazObraz = (f: (() => void) | null) => {
  obraz = f;
};
const polSzer = ([, y0, a, b]: Widok['szklo'], y: number) => Math.round(a * (1 - Math.min(1, Math.abs((y - y0) / b)) ** 4.2) ** (1 / 4.2));
export function rysujKomputer(t: number) {
  g.drawImage(img.komputer, 0, 0);
  if ((!F().ekran && blysk === null) || !jest('komputerNajazd')) return;
  const v = klatka ? ZBLIZENIE : BIURKO,
    [cx, cy, , b] = v.szklo;
  if (blysk !== null && blysk < 1) {
    const h = Math.max(1, Math.round(b * Math.max(0, blysk * 2 - 1))),
      w = Math.min(1, blysk * 2);
    for (let y = cy - h; y < cy + h; y++) {
      const s = Math.round(polSzer(v.szklo, y) * w);
      g.fillStyle = Math.abs(y - cy) < 2 ? '#e4ffe9' : '#3f9a62';
      g.fillRect(cx - s, y, 2 * s, 1);
    }
    return;
  }
  g.drawImage(img.komputerNajazd, 0, klatka * SH, W, SH, 0, 0, W, SH);
  if (klatka && klatka < NAJAZD - 1) return; // w trakcie najazdu ekran jest pusty
  const widac = wiersze.slice(-v.wierszy);
  if (klatka && obraz) obraz();
  else widac.forEach((l, j) => napisz(l, v.x, v.y + j * v.dy, !!klatka));
  if (!(klatka && obraz) && t % 1 < 0.55) {
    g.fillStyle = '#7dffa6';
    g.fillRect(v.x + widac[widac.length - 1].length * v.dx, v.y + (widac.length - 1) * v.dy, v.dx - 1, v.dy - 2);
  }
  // linie kineskopu i jaśniejszy pas, który powoli po nim zjeżdża
  const pas = RUCH ? cy - b + ((t * 26) % (2 * b + 40)) - 20 : -99;
  for (let y = cy - b; y < cy + b; y++) {
    const s = polSzer(v.szklo, y);
    if (y % 2) {
      g.fillStyle = 'rgba(2,16,9,.3)';
      g.fillRect(cx - s, y, 2 * s, 1);
    }
    if (Math.abs(y - pas) < 9) {
      g.fillStyle = 'rgba(120,255,170,.06)';
      g.fillRect(cx - s, y, 2 * s, 1);
    }
  }
  if (RUCH && Math.sin(t * 31) + Math.sin(t * 7.3) > 1.7) {
    g.fillStyle = 'rgba(140,255,180,.05)';
    for (let y = cy - b; y < cy + b; y++) g.fillRect(cx - polSzer(v.szklo, y), y, 2 * polSzer(v.szklo, y), 1);
  }
}

// ---------- pisanie ----------
export const wyczysc = () => {
  wiersze = [''];
};
/** Pisze podane wiersze pod ostatnim, znak po znaku; klik dopisuje resztę od razu. ms = czas na znak. */
export async function wypisz(nowe: string[], ms = 18) {
  let czeka = true;
  for (const l of nowe) {
    if (wiersze[wiersze.length - 1]) wiersze.push('');
    for (const c of l) {
      wiersze[wiersze.length - 1] += c;
      if (czeka && c !== ' ') {
        ton(1500, 0.012, 0.008);
        czeka = await czekajKlik(ms);
      }
    }
  }
}
/** Detektyw wpisuje polecenie po znaku zachęty. */
export async function wpisz(polecenie: string) {
  let czeka = true;
  for (const c of polecenie) {
    wiersze[wiersze.length - 1] += c;
    if (!czeka) continue;
    ton(420 + Math.random() * 160, 0.03, 0.025);
    czeka = await czekajKlik(70 + Math.random() * 60);
  }
  await czekajKlik(250);
}
/** Znak zachęty w nowym wierszu. */
export const zacheta = () => {
  if (wiersze[wiersze.length - 1]) wiersze.push('');
  wiersze[wiersze.length - 1] = '> ';
};
/** Rzężenie stacji dyskietek. */
export async function stacja(ile = 7) {
  for (let i = 0; i < ile; i++) {
    ton(i % 3 ? 95 : 140, 0.07, 0.05, 'sawtooth', 70);
    if (!(await czekajKlik(110))) return;
  }
}

// ---------- włączanie i kamera ----------
/** Płynna zmiana od 0 do 1; klik przeskakuje na koniec. */
async function przejscie(ms: number, f: (u: number) => void) {
  const t0 = performance.now();
  for (;;) {
    const u = RUCH ? Math.min(1, (performance.now() - t0) / ms) : 1;
    f(u);
    if (u === 1 || !(await czekajKlik(16))) break;
  }
  f(1);
}
export async function zapal() {
  wyczysc();
  klatka = 0;
  ton(130, 0.07, 0.09, 'square', 60);
  blysk = 0;
  await czekajKlik(220);
  ton(900, 0.7, 0.012, 'sine', 5200);
  await przejscie(420, u => (blysk = u));
  F().ekran = 1;
  blysk = null;
}
export async function zgas() {
  ton(130, 0.07, 0.09, 'square', 50);
  ton(3200, 0.35, 0.012, 'sine', 300);
  F().ekran = 0;
  await przejscie(320, u => (blysk = 1 - u));
  blysk = null;
}
export const najedz = () => przejscie(900, u => (klatka = Math.round(u * (NAJAZD - 1))));
export const odjedz = () => przejscie(700, u => (klatka = Math.round((1 - u) * (NAJAZD - 1))));
