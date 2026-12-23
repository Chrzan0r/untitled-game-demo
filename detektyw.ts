// Rysowanie detektywa z cieniem w dowolnej wielkości. Wspólne dla gry i edytora, więc podgląd nie kłamie.
import { FH, FW, STOPY } from './wymiary';
import type { Kierunek } from './typy';

/** det: pełna wielkość; male: gotowe zmniejszenia; duzy: arkusz w skali 1,2 */
export type Arkusze = { det: HTMLImageElement; male: HTMLImageElement; duzy: HTMLImageElement };

// Mniejszy detektyw to gotowe zmniejszenia z detektyw-male.png (układ jak w chod-detektywa.py), bo przeglądarka by go rozmyła.
// Szerokości idą co 2 piksele od MALA; w arkuszu są jedna pod drugą, a każda klatka ma piksel zapasu na obrys.
const MALA = 12,
  DUZA = 1.2,
  wys = (w: number) => Math.round((FH * w) / FW);

/** Skala, w jakiej detektyw naprawdę zostanie narysowany: do 1 skacze co 2 piksele szerokości, a powyżej 1,1 używa dużego arkusza. */
export const skalaRysunku = (k: number) => (k >= 1.1 ? k : Math.min(FW, Math.max(MALA, 2 * Math.round((FW * k) / 2))) / FW);

const gotowy = (i?: HTMLImageElement) => !!i && i.naturalWidth > 0;

export function rysujDetektywa(g: CanvasRenderingContext2D, a: Arkusze, X: number, Y: number, skala: number, kier: Kierunek, kl = 0) {
  const k = skalaRysunku(skala),
    rzad = kier === 'przod' ? 1 : kier === 'tyl' ? 2 : 0,
    w = Math.round(FW * k),
    h = Math.round(FH * k),
    lewo = -Math.round(w / 2),
    x = Math.round(X),
    y = Math.round(Y - STOPY * k);
  g.fillStyle = 'rgba(12,7,26,.55)';
  const cw = Math.max(5, 19 * k),
    ch = Math.max(2, 5 * k); // cień w szachownicę
  for (let j = -Math.ceil(ch); j <= ch; j++)
    for (let i = -Math.ceil(cw); i <= cw; i++) {
      const r = (i / cw) ** 2 + (j / ch) ** 2;
      if (r < 0.55 || (r < 1 && (x + i + Math.round(Y) + j) % 2 === 0)) g.fillRect(x + i, Math.round(Y) + j, 1, 1);
    }
  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(x, y);
  if (kier === 'prawo') g.scale(-1, 1);
  if (k > 1) {
    const sw = Math.round(FW * DUZA),
      sh = Math.round(FH * DUZA);
    if (gotowy(a.duzy)) g.drawImage(a.duzy, kl * sw, rzad * sh, sw, sh, lewo, 0, w, h);
  } else if (w === FW) {
    if (gotowy(a.det)) g.drawImage(a.det, kl * FW, rzad * FH, FW, FH, lewo, 0, FW, FH);
  } else if (gotowy(a.male)) {
    let sy = rzad * (h + 2);
    for (let v = MALA; v < w; v += 2) sy += 3 * (wys(v) + 2);
    g.drawImage(a.male, kl * (w + 2), sy, w + 2, h + 2, lewo - 1, -1, w + 2, h + 2);
  }
  g.restore();
}
