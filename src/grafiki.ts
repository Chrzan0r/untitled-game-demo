// Wszystkie grafiki gry: nazwa używana w kodzie i plik w gra/a/.
// null = grafika jeszcze nie powstała i scena rysuje zastępstwo. Tło sceny ma tę samą nazwę co scena.
export const GRAFIKI = {
  ulica: 'ulica.png',
  klinika: 'klinika.png',
  klinikaOff: 'klinika-off.png',
  kubek: 'kubek.png',
  det: 'detektyw.png',
  detMale: 'detektyw-male.png',
  ikony: 'ikony.png',
  pies: 'pies.png',
  ludzie: 'ludzie.png',
  przelot: 'przelot.png',
  najazd: 'najazd.webp',
  maszyna: 'maszyna.webp',
  recepcja: 'recepcja.png',
  recepcjonista: 'recepcjonista.png',
  lombard: 'lombard.png',
  lombardzista: 'lombardzista.png',
  plac: 'plac.png', // wyższe niż scena: nadmiar u góry to zjazd kamery
  biuro: 'biuro.png',
  biuroPrzod: 'biuro-przod.png',
  biuroOparcia: 'biuro-oparcia.png',
  detBiuro: 'detektyw-biuro.png',
  siedza: 'siedza.png',
  komputer: null, // zbliżenie w biurze: 'komputer.png', 320×216
} satisfies Record<string, string | null>;
export type IdGrafiki = keyof typeof GRAFIKI;
