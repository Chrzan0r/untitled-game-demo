// Zbliżenie na komputer w biurze: osobna scena bez postaci. Ekran rysuje terminal.ts, a programy są w programy.ts.
import { F, ja, zmienScene } from '../silnik';
import { ton } from '../dzwiek';
import { rysujKomputer } from '../terminal';
import type { KodSceny } from '../typy';
import { linia, przelacz } from './programy';

async function wchodzi() { await zmienScene('komputer'); if (!F().komputer) { F().komputer = 1; await ja('Mój komputer. Ma więcej lat niż dowodów.'); } }
const wysun = () => { ton(180, .09, .06, 'square', 90); return ja('Pstryk. Wysunęło się samo powietrze. Świeższe niż w biurze.'); };

export const komputer: KodSceny = {
  wchodzi, glos: [160, 214],
  tlo: rysujKomputer,
  miejsca: {
    'ekran': { uzyj: linia, obejrzyj: () => ja(F().ekran ? 'Kursor mruga. Jedyny w tym biurze, który na mnie czeka.' : 'Widzę w nim zmęczonego faceta w kapeluszu. Wolałem, jak był włączony.') },
    'guzik': { pchnij: przelacz, uzyj: przelacz },
    'wysuwanie': { pchnij: wysun, uzyj: wysun },
    'klawiatura': { uzyj: linia }
  }
};
