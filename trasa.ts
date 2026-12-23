// Po czym wolno chodzić i którędy obejść przeszkodę. Bez rysowania i bez stanu gry, więc korzysta z tego też edytor.
import type { Punkt } from './typy';

export type Teren = { podloga: Punkt[]; przeszkody?: Punkt[][] };

const ZAPAS = 0.6, // tyle pikseli wolno wystawać za krawędź, żeby dało się iść dokładnie wzdłuż niej
  SPLASZCZENIE = 0.45; // w głąb sceny ta sama odległość ma na ekranie mniej pikseli

const wewnatrz = (P: Punkt[], x: number, y: number) => {
  let w = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[j],
      [bx, by] = P[i];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) w = !w;
  }
  return w;
};
/** Najbliższy punkt na każdej krawędzi wielokąta: [odległość, x, y]. */
const naKrawedziach = (P: Punkt[], x: number, y: number) =>
  P.map(([bx, by], i): [number, number, number] => {
    const [ax, ay] = P[(i || P.length) - 1],
      dl = (bx - ax) ** 2 + (by - ay) ** 2,
      u = dl ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / dl)) : 0,
      qx = ax + u * (bx - ax),
      qy = ay + u * (by - ay);
    return [Math.hypot(x - qx, y - qy), qx, qy];
  });
const doKrawedzi = (P: Punkt[], x: number, y: number) => Math.min(...naKrawedziach(P, x, y).map(k => k[0]));

export const wolno = ({ podloga, przeszkody = [] }: Teren, x: number, y: number) =>
  (wewnatrz(podloga, x, y) || doKrawedzi(podloga, x, y) <= ZAPAS) && !przeszkody.some(p => wewnatrz(p, x, y) && doKrawedzi(p, x, y) > ZAPAS);

/** Punkt, a gdy leży poza podłogą albo w przeszkodzie, najbliższe miejsce, w którym da się stanąć. */
export function naPodloge(t: Teren, x: number, y: number): Punkt {
  if (wewnatrz(t.podloga, x, y) && !t.przeszkody?.some(p => wewnatrz(p, x, y))) return [x, y];
  const k = [t.podloga, ...(t.przeszkody || [])]
    .flatMap(p => naKrawedziach(p, x, y))
    .sort((a, b) => a[0] - b[0])
    .find(([, qx, qy]) => wolno(t, qx, qy));
  return k ? [k[1], k[2]] : [x, y];
}

const prosto = (t: Teren, a: Punkt, b: Punkt) => {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5);
  for (let i = 1; i < n; i++) if (!wolno(t, a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false;
  return true;
};
const odl = (a: Punkt, b: Punkt) => Math.hypot(b[0] - a[0], (b[1] - a[1]) / SPLASZCZENIE);

/**
 * Kolejne punkty najkrótszej drogi, razem z celem. Zakręca na rogach podłogi i przeszkód.
 * Gdy do celu nie da się dojść, prowadzi najbliżej, jak się da.
 */
export function trasa(t: Teren, skad: Punkt, dokad: Punkt): Punkt[] {
  const wynik: Punkt[] = [],
    start = naPodloge(t, ...skad),
    cel = naPodloge(t, ...dokad);
  if (odl(start, skad) > 1) wynik.push(start); // ktoś wchodzi spoza sceny
  if (prosto(t, start, cel)) return [...wynik, cel];
  const p = [start, cel, ...[t.podloga, ...(t.przeszkody || [])].flat().filter(q => wolno(t, ...q))],
    koszt = p.map((_, i) => (i ? Infinity : 0)),
    z = p.map(() => -1),
    gotowe = new Set<number>();
  for (;;) {
    let i = -1;
    for (let j = 0; j < p.length; j++) if (!gotowe.has(j) && koszt[j] < Infinity && (i < 0 || koszt[j] < koszt[i])) i = j;
    if (i < 0 || i === 1) break;
    gotowe.add(i);
    for (let j = 1; j < p.length; j++) {
      const k = koszt[i] + odl(p[i], p[j]);
      if (!gotowe.has(j) && k < koszt[j] && prosto(t, p[i], p[j])) {
        koszt[j] = k;
        z[j] = i;
      }
    }
  }
  let k = 1;
  if (koszt[1] === Infinity) k = [...gotowe].reduce((a, b) => (odl(p[b], cel) < odl(p[a], cel) ? b : a));
  const droga: Punkt[] = [];
  for (; k > 0; k = z[k]) droga.unshift(p[k]);
  return [...wynik, ...droga];
}
