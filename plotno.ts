// Płótno: wymiary, kolory, ładowanie grafik i tekst bitmapowy. Wspólne dla silnika i scen.
import { FONT } from './font';
import { GRAFIKI, type IdGrafiki } from './grafiki';
import type { Dane } from './typy';

export const $ = (id: string) => document.getElementById(id)!;
export * from './wymiary';
export const g = ($('c') as HTMLCanvasElement).getContext('2d')!,
  ui = $('ui'),
  root = $('gra');
export const RUCH = !matchMedia('(prefers-reduced-motion:reduce)').matches;
export const K = {
  mieta: '#62c9c9',
  jasna: '#70ece0',
  zloto: '#ffd66e',
  tlo: '#0a0614',
  pole: '#241a3a',
  wybrane: '#40295f',
  ramka: '#64498a',
  slot: '#312042',
  cien: '#120b1f',
  szary: '#39325a',
};

// ---------- grafika ----------
// Grafika bez pliku (null w grafiki.ts) nie ma tu obrazka, więc przed rysowaniem takiej trzeba spytać jest().
export const img = {} as Record<IdGrafiki, HTMLImageElement>;
// Safari przerywa grę przy próbie narysowania zepsutego obrazka (brak pliku, WebP na starym Macu), a pusty po prostu pomija.
function wczytaj(src: string) {
  const i = new Image();
  i.onerror = () => {
    console.warn('Nie wczytała się grafika:', src.slice(0, 80));
    i.removeAttribute('src');
  };
  i.src = src;
  return i;
}
for (const [k, plik] of Object.entries(GRAFIKI) as [IdGrafiki, string | null][])
  if (plik) img[k] = wczytaj('a/' + plik);
export const jest = (k: IdGrafiki) => !!img[k] && img[k].naturalWidth > 0;
// Tła dodane w edytorze: nowe sceny i podmienione obrazy starych. gotowe = obrazy, których edytor jeszcze nie zapisał na dysku.
export function wczytajTla(dane: Dane, gotowe: Record<string, string>) {
  for (const [id, { tlo }] of Object.entries(dane.sceny))
    if (tlo) Object.assign(img, { [id]: wczytaj(gotowe[id] || 'a/' + tlo) });
}
/** Tło sceny, jeśli już się wczytało. */
export const obraz = (scena: string): HTMLImageElement | undefined => (Object.keys(img).includes(scena) && jest(scena as IdGrafiki) ? img[scena as IdGrafiki] : undefined);

// ---------- tekst bitmapowy ----------
const pamiec = new Map<string, HTMLCanvasElement>();
export const szer = (t: string) => [...t].reduce((s, c) => s + (FONT[c] || FONT['?'])[0], 0);
export function litery(t: string, kolor: string, { obrys = false }: { obrys?: boolean } = {}) {
  const klucz = t + kolor + obrys;
  const gotowe = pamiec.get(klucz);
  if (gotowe) return gotowe;
  const o = document.createElement('canvas'),
    q = o.getContext('2d')!;
  o.width = szer(t) + 3;
  o.height = 20;
  const rysuj = (dx: number, dy: number, k: string) => {
    q.fillStyle = k;
    let x = 1 + dx;
    for (const c of t) {
      const [w, r] = FONT[c] || FONT['?'];
      r.forEach((b, y) => {
        for (let i = 0; i < w; i++) if ((b >> i) & 1) q.fillRect(x + i, y + 1 + dy, 1, 1);
      });
      x += w;
    }
  };
  if (obrys)
    for (const [a, b] of [
      [-1, -1],
      [0, -1],
      [1, -1],
      [-1, 0],
      [1, 0],
      [-1, 1],
      [0, 1],
      [1, 1],
    ])
      rysuj(a, b, '#0d0818');
  rysuj(0, 0, kolor);
  if (pamiec.size > 400) pamiec.clear();
  pamiec.set(klucz, o);
  return o;
}
export function pisz(t: string, x: number, y: number, kolor: string, op: { srodek?: boolean; obrys?: boolean } = {}) {
  const o = litery(t, kolor, op);
  g.drawImage(o, Math.round(op.srodek ? x - o.width / 2 : x), Math.round(y));
}
export function lam(t: string, max: number) {
  const w: string[] = [];
  let l = '';
  for (const s of t.split(' ')) {
    const n = l ? l + ' ' + s : s;
    if (szer(n) > max && l) {
      w.push(l);
      l = s;
    } else l = n;
  }
  w.push(l);
  return w;
}

export function ramka(x: number, y: number, w: number, h: number, tlo: string) {
  g.fillStyle = tlo;
  g.fillRect(x, y, w, h);
  g.fillStyle = K.ramka;
  g.fillRect(x, y, w, 1);
  g.fillRect(x, y, 1, h);
  g.fillStyle = K.cien;
  g.fillRect(x + w - 1, y + 1, 1, h - 1);
  g.fillRect(x + 1, y + h - 1, w - 1, 1);
}
