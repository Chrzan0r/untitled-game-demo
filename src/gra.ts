// Start: składa sceny z danych i kodu, a potem podaje je silnikowi.
import { LACZENIA, RZECZY } from './rzeczy';
import { ODMOWY } from './odmowy';
import { OSOBY } from './osoby';
import { KOD } from './sceny';
import { S, uruchom, zacznijOd } from './silnik';
import { wczytajTla } from './plotno';
import { zloz } from './zloz';
import type { Dane, OdEdytora, OdGry, Stan } from './typy';
import { wstep } from './sceny/ulica';

function start(stan?: Partial<Stan>, dane: Dane | undefined = window.DANE, obrazy: Record<string, string> = {}) {
  if (!dane) {
    document.body.textContent = 'Nie widzę pliku gra/dane.js. Jeśli gra jest w archiwum ZIP, najpierw wypakuj cały folder.';
    return;
  }
  wczytajTla(dane, obrazy);
  uruchom({ SCENY: zloz(dane, KOD), RZECZY, OSOBY, LACZENIA, ODMOWY, wstep }, stan);
}

if (location.hash === '#edytor' && parent !== window) {
  // Edytor trzyma grę w ramce i przysyła jej sceny, także niezapisane.
  addEventListener(
    'message',
    function odbierz(e: MessageEvent<OdEdytora>) {
      if (e.source !== parent || e.data?.typ !== 'graj') return;
      removeEventListener('message', odbierz);
      const { dane, obrazy, scena, x, y, kier, odWejscia } = e.data;
      start({ scena, x, y, kier, gra: true }, dane, obrazy);
      if (odWejscia) zacznijOd(scena);
    },
  );
  parent.postMessage({ typ: 'gotowe' } satisfies OdGry, '*');
} else {
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => S);
  if (hot?.ready) hot.ready(start);
  else start(hot?.data);
}
