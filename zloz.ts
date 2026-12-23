// Składa sceny: układ z gra/dane.js (edytor) i kod z sceny/*.ts (animacje, rozmowy, zagadki). Przy tym samym czasowniku wygrywa kod.
import { ja, przejdz } from './silnik';
import { SH, WZROST, g, obraz } from './plotno';
import type { Czasownik, Czynnosc, Dane, DaneSceny, KodSceny, Miejsce, Scena } from './typy';

/** Wzrost postaci w pikselach na danej wysokości sceny: między „w głębi” i „z przodu” rośnie równo, dalej już się nie zmienia. */
export function wzrostNa({ glab: [y1, a], przod: [y2, b] }: DaneSceny['wzrost'], y: number) {
  return y1 === y2 ? b : a + (b - a) * Math.max(0, Math.min(1, (y - y1) / (y2 - y1)));
}

function zlozScene(id: string, d: DaneSceny, kod: KodSceny = {}): Scena {
  for (const m of Object.keys(kod.miejsca || {})) if (!d.miejsca.some(x => x.id === m)) console.warn(`Kod sceny „${id}” zna miejsce „${m}”, którego nie ma w dane.js.`);
  const miejsca = d.miejsca.map((m): Miejsce => {
    const akcje: Partial<Record<Czasownik | 'wyjscie', Czynnosc>> = {},
      w = m.wyjscie;
    if (w) akcje.wyjscie = akcje.otworz = akcje.uzyj = () => przejdz(w.scena, w.przy, w.kier);
    for (const [cz, t] of Object.entries(m.teksty || {}) as [Czasownik, string][]) if (t) akcje[cz] = () => ja(t);
    const { teksty: _, wyjscie: __, ...reszta } = m;
    return { ...reszta, ...akcje, ...kod.miejsca?.[m.id] };
  });
  return {
    tlo() {
      const i = obraz(id);
      if (i) g.drawImage(i, 0, SH - i.naturalHeight);
    },
    ...kod,
    podloga: d.podloga,
    przeszkody: d.przeszkody,
    szer: d.szer,
    deszcz: d.deszcz,
    bezPostaci: d.bezPostaci,
    dzwiek: d.dzwiek,
    wejscie: d.wejscie,
    zjazd: d.zjazd,
    skala: y => wzrostNa(d.wzrost, y) / WZROST,
    miejsca,
  };
}

export const zloz = (dane: Dane, kod: Record<string, KodSceny>) =>
  Object.fromEntries(Object.entries(dane.sceny).map(([id, d]) => [id, zlozScene(id, d, Object.keys(kod).includes(id) ? kod[id] : undefined)]));
