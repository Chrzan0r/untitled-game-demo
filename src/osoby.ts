// Kto mówi: kolor napisów i punkt nad głową, z którego dobiega głos.
import type { Osoba } from './typy';

export const OSOBY = {
  ja: { kolor: '#ffd98a' }, pani: { kolor: '#8df0f0', p: [198, 106] }, typ: { kolor: '#cfd2f2', p: [114, 106] }, pies: { kolor: '#f0a878', p: [216, 136] },
  klient: { kolor: '#ffd66e', p: [231, 99] }, kucharz: { kolor: '#ffe066', p: [270, 76] }, lombard: { kolor: '#ff9edb', p: [130, 80] }, recepcjonista: { kolor: '#9ff0c8', p: [124, 74] }, maszyna: { kolor: '#70ece0', p: [100, 62] }
} satisfies Record<string, Osoba>;
export type IdOsoby = keyof typeof OSOBY;
