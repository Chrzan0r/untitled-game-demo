// Plac pod bramą: przejściem na końcu ulicy, pod murem. Za pierwszym razem kamera zjeżdża po murze, a potem wchodzi detektyw.
// Kwestie są zastępcze, a brama się nie otwiera. Strażnika i finał ustala JD.
import { F, idz, ja, wejscieSceny, zjazd, zmienScene } from '../silnik';
import { ton } from '../dzwiek';
import { RUCH, SH, g, img } from '../plotno';
import type { KodSceny } from '../typy';

async function wchodzi() {
  const pierwszy = !F().plac;
  await zmienScene('plac', -32, 190, 'prawo', pierwszy ? 1 : 0);
  if (pierwszy) { F().plac = 1; await zjazd(); }
  await idz(...wejscieSceny());
  if (pierwszy) await ja('Brama. Jedyne drzwi w okolicy, których nie otwiera się kopniakiem.');
}
const dotknij = async () => { ton(1400, .12, .05, 'sawtooth', 90); await ja('Au. Pole siłowe działa. Zapiszę to w rubryce „dowody”.'); };
const przepustka = async () => { ton(180, .3, .05, 'sawtooth'); await ja(F().skan ? 'Pole mrugnęło, zastanowiło się i zostało. Finału jeszcze nie napisano.' : 'Nieaktywna. Pole nawet nie udaje, że się zastanawia.'); };
const okienko = () => ja('Halo? Światło się pali, nikogo nie ma. Wzorowa obsługa klienta.');
const automat = async () => { ton(240, .2, .05); await ja('„Out of paper”. Bez numerka nie ma kolejki. Bez kolejki nie ma nadziei.'); };

export const plac: KodSceny = {
  wchodzi,
  tlo(t) {
    g.drawImage(img.plac, 0, SH - img.plac.naturalHeight);
    if (!RUCH) return;
    // Pole siłowe: jasny pas wędruje w górę, a po kratach skaczą iskry.
    const pas = 128 - Math.floor(t * 22) % 88;
    g.fillStyle = 'rgba(150,255,245,.22)'; g.fillRect(240, pas, 74, 3);
    g.fillStyle = 'rgba(200,255,250,.3)'; g.fillRect(240, pas + 1, 74, 1);
    for (let i = 0; i < 4; i++) {
      const n = Math.floor(t * 9 + i * 2.3), los = (k: number) => { const v = Math.sin(n * 12.9 + i * 78.2 + k * 37.7) * 43758.5; return v - Math.floor(v); };
      if (los(0) < .55) continue;
      let x = 246 + Math.floor(los(1) * 56), y = 46 + Math.floor(los(2) * 72);
      g.fillStyle = '#dffffb';
      for (let j = 0; j < 7; j++) { g.fillRect(x, y, 1, 1); x += 1; y += los(j + 3) > .5 ? 1 : -1; }
    }
    // Ogień w beczce: języki nad krawędzią i drżący blask w kałuży.
    for (let i = 0; i < 6; i++) { const w = 3 + Math.round(3 * Math.sin(t * (7 + i) + i * 2)); g.fillStyle = i % 2 ? '#ffb43c' : '#ff6a2a'; g.fillRect(135 + i * 2, 134 - w, 1, Math.max(1, w)); }
    if (Math.sin(t * 11) + Math.sin(t * 5.3) > .7) { g.fillStyle = 'rgba(255,170,70,.12)'; g.fillRect(126, 98, 24, 54); g.fillRect(136, 162, 10, 36); }
    // Czerwona lampka na dachu budki.
    if (t % 1.6 < .5) { g.fillStyle = '#ff5a4a'; g.fillRect(491, 38, 3, 3); }
  },
  miejsca: {
    'ogien-w-beczce': { rzecz: { zapalniczka: () => ja('Już się pali. Spóźniłem się o jedną beczkę.'), notatka: () => ja('Dowodów nie palę. Przynajmniej nie przy świadkach.') } },
    'brama': { otworz: dotknij, uzyj: dotknij, pchnij: dotknij, ciagnij: dotknij, wez: dotknij, rzecz: { przepustka, chip: () => ja('Ten chip nie otworzy nawet tostera.'), kubek: () => ja('Kawa i prąd. Tak giną amatorzy.') } },
    'okienko': { mow: okienko, uzyj: okienko, pchnij: okienko, rzecz: { przepustka: () => ja('Nie ma komu pokazać. Przepustka czuje się niezręcznie.'), zeton: () => ja('Łapówka bez odbiorcy to zwykła zguba.') } },
    'automat-z-numerkami': { uzyj: automat, rzecz: { zeton: () => ja('Szkoda żetonu. Makaron przynajmniej smuci się razem ze mną.') } }
  }
};
