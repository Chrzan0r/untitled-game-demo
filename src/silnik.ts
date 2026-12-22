// Silnik: obraz 320x284 (scena 320x216 + panel), chodzenie, czasowniki, dialogi.
// Nie zna treści gry: sceny, przedmioty i kwestie dostaje w uruchom(). Z plików treści bierze tylko typy.
import { dzwiek, jestDzwiek, nastroj, klikniecie, brzdek, tup } from './dzwiek';
import { $, W, H, SH, FW, FH, STOPY, WZROST, K, RUCH, g, ui, root, img, jest, szer, litery, pisz, lam, ramka } from './plotno';
import type { Czasownik, IdOsoby, IdRzeczy, IdSceny, Kierunek, Miejsce, Opcja, Prostokat, Punkt, Stan, Tresc, Wskazane } from './typy';

const CZ: [Czasownik, string][] = [
  ['daj', 'Daj'],
  ['wez', 'Weź'],
  ['uzyj', 'Użyj'],
  ['otworz', 'Otwórz'],
  ['obejrzyj', 'Obejrzyj'],
  ['pchnij', 'Pchnij'],
  ['zamknij', 'Zamknij'],
  ['mow', 'Mów do'],
  ['ciagnij', 'Ciągnij'],
];
const NAZWA = Object.fromEntries(CZ) as Record<Czasownik, string>,
  KLAW = 'qweasdzxc';

let T: Tresc; // treść gry, podaje ją uruchom()

const nowyStan = (): Stan => ({ scena: 'ulica', x: 150, y: 202, kier: 'przod', rzeczy: ['lupa', 'zapalniczka'], flagi: {}, gra: false });
export let S = nowyStan();
export const F = () => S.flagi;
const gra = (window.gra = {
  kosci: [] as number[],
  get stan() {
    return S;
  },
  get zajete() {
    return zajete;
  },
  get kamera() {
    return uniesienie();
  },
  get bok() {
    return naBok();
  },
  get przelot() {
    return przelot && przelot.k;
  },
  get mowa() {
    return mowa && mowa.t;
  },
  get zdanie() {
    return zdanie();
  },
});
// budowane zdanie
let ostatnie = 'Idź',
  czas: Czasownik | 'idz' = 'idz',
  pierwszy: IdRzeczy | null = null,
  pod: Wskazane | null = null;
// chodzenie
let cel: { x: number; y: number; ok: (doszedl: boolean) => void } | null = null,
  dyst = 0;
// trwająca czynność; pomin kończy bieżące czekanie
let zajete = false,
  pomin: (() => void) | null = null,
  opcje: Opcja[] | null = null;
export let mowa: { kto: IdOsoby; t: string; gdzie?: Punkt } | null = null;
let film: { k: number; n: number; do: number; v: number; ok: (() => void) | null } | null = null,
  napis: [string, string, boolean] | null = null;
let czarno = 0,
  przewin = 0,
  tester = false,
  pokaz = false,
  kamera = 1,
  przelot: { k: number } | null = { k: 0 },
  karta: 'tytul' | 'koniec' | null = 'tytul',
  kartaT = '',
  fps = 60;

// ---------- rysowanie ----------
const sc = () => T.SCENY[S.scena];
const tloDzwieku = () => sc().dzwiek || S.scena;
// Tło może być wyższe niż ekran: współrzędne sceny liczą się od dołu grafiki, a nadmiar jest nad nią (ujemne y).
// kamera: 0 = scena do grania, 1 = sam szczyt grafiki. Wyższy obrazek wystarczy podmienić, zjazd sam się wydłuży.
const gora = () => {
  const i = przelot ? 'przelot' : S.scena;
  return film || !jest(i) ? 0 : Math.max(0, img[i].naturalHeight - SH);
};
export const uniesienie = () => Math.round(kamera * gora());
// Tło może być też szersze niż ekran (sc().szer): kamera jedzie w bok za detektywem, a współrzędne sceny liczą się od lewej krawędzi grafiki.
let bok = 0,
  bokCel: number | null = null;
const przesuwne: [HTMLElement, number][] = []; // przyciski miejsc, które jadą razem z kamerą
const bokMax = () => (sc().szer || W) - W,
  naBok = () => (film || przelot ? 0 : Math.round(bok));
function kameraBok(dt: number, odRazu = false) {
  const c = Math.max(0, Math.min(bokMax(), (bokCel === null ? S.x : bokCel) - W / 2));
  bok = odRazu || !RUCH || !bokMax() ? c : bok + (c - bok) * Math.min(1, dt * 4);
  if (Math.abs(c - bok) < 0.5) bok = c;
  for (const [b, x] of przesuwne) b.style.left = ((x - naBok()) / W) * 100 + '%';
}
// Kamera celuje w podane x zamiast w detektywa; null = znowu za detektywem.
export function kameraNa(x: number | null) {
  bokCel = x;
  kameraBok(0, true);
}
// Przejazd kamery w górę lub w dół; klik lub Esc przeskakuje na koniec. ms = czas jazdy, postoj = ile czeka przed ruszeniem.
export async function jedz(cel: number, ms = 1600 + gora() * Math.abs(cel - kamera) * 17, postoj = 0) {
  const od = kamera,
    t0 = performance.now() + postoj;
  let stop = !RUCH || !gora();
  pomin = () => {
    stop = true;
  };
  while (!stop) {
    const u = Math.max(0, Math.min(1, (performance.now() - t0) / ms));
    kamera = od + (cel - od) * u * u * (3 - 2 * u);
    if (u === 1) break;
    await new Promise(requestAnimationFrame);
  }
  kamera = cel;
  pomin = null;
  return !stop;
}
// Intro: zjazd po szerokim kadrze (przelot.png), potem najazd klatka po klatce (najazd.webp), aż do kadru gry. false = pominięte.
export async function intro() {
  if (!przelot) return false;
  const p = przelot;
  let ok = await jedz(0);
  if (ok) {
    const n = kadry().length,
      t0 = performance.now() + 250;
    let stop = false;
    pomin = () => {
      stop = true;
    };
    while (!stop && p.k < n - 1) {
      p.k = Math.max(0, Math.min(n - 1, Math.floor((performance.now() - t0) / 66)));
      await new Promise(requestAnimationFrame);
    }
    pomin = null;
    ok = !stop;
  }
  przelot = null;
  return ok;
}
const kadry = () => sc().kadry || [[1, 1, 0, 0]];
function rysujPrzelot(t: number, k: number) {
  const u = uniesienie(),
    [a, d, e, f] = kadry()[k];
  if (k) g.drawImage(img.najazd, (k % 6) * W, Math.floor(k / 6) * SH, W, SH, 0, 0, W, SH);
  else if (jest('przelot')) g.drawImage(img.przelot, 0, u - gora());
  if (S.gra) {
    g.save();
    g.transform(a, 0, 0, d, e, f + u);
    for (const o of sc().obiekty?.(t) || []) o.rys();
    g.restore();
  }
}
const skala = (y: number) => sc().skala(y);
// Detektyw w głębi sceny: gotowe zmniejszenia z detektyw-male.png (układ jak w chod-detektywa.py), bo przeglądarka by go rozmyła.
// Szerokości idą co 2 piksele od MALA; w arkuszu są jedna pod drugą, a każda klatka ma piksel zapasu na obrys.
const MALA = 12,
  wys = (w: number) => Math.round((FH * w) / FW),
  naSzerokosc = (k: number) => Math.min(FW, Math.max(MALA, 2 * Math.round((FW * k) / 2)));
function klatka(kl: number, rzad: number, w: number) {
  const h = wys(w),
    x = -Math.round(w / 2);
  if (w === FW) return g.drawImage(img.det, kl * FW, rzad * FH, FW, FH, x, 0, FW, FH);
  let y = rzad * (h + 2);
  for (let v = MALA; v < w; v += 2) y += 3 * (wys(v) + 2);
  g.drawImage(img.detMale, kl * (w + 2), y, w + 2, h + 2, x - 1, -1, w + 2, h + 2);
}
function postac() {
  if (film || sc().bezPostaci || S.siedzi) return;
  const a = sc().arkusz, // arkusz narysowany od razu w skali sceny: piksele zostają równe
    k = a ? skala(S.y) : naSzerokosc(skala(S.y)) / FW,
    rzad = S.kier === 'przod' ? 1 : S.kier === 'tyl' ? 2 : 0,
    mowi = mowa && mowa.kto === 'ja' && Math.floor(performance.now() / 260) % 5 < 3;
  const kl = cel ? 1 + (Math.floor(dyst * 8) % 8) : mowi ? 9 : 0,
    w = Math.round(FW * k),
    h = Math.round(FH * k),
    x = Math.round(S.x),
    y = Math.round(S.y - STOPY * k);
  g.fillStyle = 'rgba(12,7,26,.55)';
  const cw = Math.max(5, 19 * k),
    ch = Math.max(2, 5 * k); // cień w szachownicę
  for (let j = -Math.ceil(ch); j <= ch; j++)
    for (let i = -Math.ceil(cw); i <= cw; i++) {
      const r = (i / cw) ** 2 + (j / ch) ** 2;
      if (r < 0.55 || (r < 1 && (x + i + Math.round(S.y) + j) % 2 === 0)) g.fillRect(x + i, Math.round(S.y) + j, 1, 1);
    }
  g.save();
  g.translate(x, y);
  if (S.kier === 'prawo') g.scale(-1, 1);
  if (a && jest(a)) g.drawImage(img[a], kl * w, rzad * h, w, h, -Math.round(w / 2), 0, w, h);
  else if (jest('det') && jest('detMale')) klatka(kl, rzad, w);
  g.restore();
  g.imageSmoothingEnabled = false;
}
const krople = Array.from({ length: 70 }, () => ({ x: Math.random() * 340, y: Math.random() * SH, v: 190 + Math.random() * 170 }));
function deszcz(dt: number) {
  if (!RUCH) return;
  for (const d of krople) {
    d.y += d.v * dt;
    d.x -= d.v * dt * 0.12;
    if (d.y > SH) {
      d.y = -8;
      d.x = Math.random() * 340;
    }
    g.fillStyle = d.v > 290 ? 'rgba(150,215,225,.5)' : 'rgba(110,150,190,.35)';
    const l = d.v > 290 ? 6 : 4;
    for (let i = 0; i < l; i++) g.fillRect(Math.round(d.x - i * -0.12), Math.round(d.y) - i, 1, 1);
  }
}
const POLE = (i: number): Prostokat => [2 + (i % 3) * 58, 233 + Math.floor(i / 3) * 17, 57, 16],
  SLOT = (i: number): Prostokat => [191 + (i % 4) * 32, 233 + Math.floor(i / 4) * 26, 30, 25];
function panel() {
  g.fillStyle = K.tlo;
  g.fillRect(0, SH, W, H - SH);
  if (przelot) return;
  if (opcje) {
    opcje.forEach((o, i) => pisz(o.l, 5, SH - 2 + i * 15, pod === o ? K.zloto : K.mieta));
    return;
  }
  if (napis) {
    pisz(napis[0], 160, 226, K.jasna, { srodek: true });
    pisz(napis[1], 160, 246, napis[2] ? K.zloto : '#ff7bb0', { srodek: true });
    return;
  }
  if (!zajete) ostatnie = zdanie();
  pisz(ostatnie, 160, SH - 4, pierwszy ? K.zloto : K.jasna, { srodek: true });
  CZ.forEach(([id, n], i) => {
    const [x, y, w, h] = POLE(i),
      a = czas === id,
      p = !a && sugestia() === id;
    ramka(x, y, w, h, a ? K.wybrane : K.pole);
    pisz(n, x + w / 2 + 1, y - 3, a ? K.zloto : p ? '#a5f5ee' : K.mieta, { srodek: true });
  });
  const gora = przewin > 0,
    dol = S.rzeczy.length > przewin + 8;
  for (const [y, s, on] of [
    [233, 1, gora],
    [259, -1, dol],
  ] as const) {
    g.fillStyle = K.pole;
    g.fillRect(177, y, 12, 25);
    g.fillStyle = on ? K.mieta : K.szary;
    for (let i = 0; i < 5; i++) g.fillRect(183 - i - 1, y + (s > 0 ? 5 + i : 19 - i), 2 * i + 2, 1);
    g.fillRect(181, y + (s > 0 ? 10 : 6), 4, 9);
  }
  for (let i = 0; i < 8; i++) {
    const [x, y, w, h] = SLOT(i),
      id = S.rzeczy[przewin + i];
    ramka(x, y, w, h, id && pierwszy === id ? K.wybrane : K.slot);
    if (id && jest('ikony')) g.drawImage(img.ikony, T.RZECZY[id].i * 28, 0, 28, 22, x + 1, y + 2, 28, 22);
  }
}
function dymek() {
  if (!mowa) return;
  const o = T.OSOBY[mowa.kto],
    ja = mowa.kto === 'ja' && !film,
    m = mowa.gdzie || (ja ? ((S.siedzi || sc().bezPostaci) && sc().glos) || [S.x, S.y - WZROST * skala(S.y)] : o.p || [160, 90]),
    p = [m[0] - naBok(), m[1]];
  const w = lam(mowa.t, 176),
    sz = Math.max(...w.map(t => szer(t))),
    h = w.length * 14,
    x = Math.max(sz / 2 + 4, Math.min(W - sz / 2 - 4, p[0])),
    y = Math.max(1, p[1] - h - 5);
  w.forEach((t, i) => pisz(t, x, y + i * 14, o.kolor || '#fff', { srodek: true, obrys: true }));
}
function rysuj(t: number, dt: number) {
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#0a0614';
  g.fillRect(0, 0, W, H);
  if (film) {
    const k = Math.min(film.n - 1, Math.floor(film.k));
    g.drawImage(img.maszyna, (k % 8) * 320, Math.floor(k / 8) * 216, 320, 212, 0, 0, 320, 212);
    g.drawImage(img.klinika, 0, 212, 320, 4, 0, 212, 320, 4);
    if (S.flagi.kubek) g.drawImage(img.klinika, 106, 172, 20, 22, 106, 172, 20, 22);
  } else if (przelot) {
    rysujPrzelot(t, przelot.k);
    deszcz(dt);
  } else {
    g.save();
    g.translate(-naBok(), uniesienie());
    sc().tlo(t);
    if (S.gra) {
      const za = sc().obiekty?.(t) || [];
      for (const o of za.filter(o => o.y <= S.y)) o.rys();
      postac();
      for (const o of za.filter(o => o.y > S.y)) o.rys();
    }
    g.restore();
    if (sc().deszcz) deszcz(dt);
  }
  if (pokaz && S.gra && !zajete)
    for (const m of miejscaTu()) {
      const [X, y, w, h] = m.r,
        x = X - naBok();
      g.fillStyle = K.zloto;
      for (const [a, b, c, d] of [
        [x, y, 4, 1],
        [x, y, 1, 4],
        [x + w - 4, y, 4, 1],
        [x + w - 1, y, 1, 4],
        [x, y + h - 1, 4, 1],
        [x, y + h - 4, 1, 4],
        [x + w - 4, y + h - 1, 4, 1],
        [x + w - 1, y + h - 4, 1, 4],
      ])
        g.fillRect(a, b, c, d);
    }
  if (tester && !film) widokTestera();
  if (karta) {
    g.fillStyle = 'rgba(10,6,20,.62)';
    g.fillRect(0, 0, W, SH);
    ekran();
    g.fillStyle = K.tlo;
    g.fillRect(0, SH, W, H - SH);
    if (karta === 'tytul')
      lam(
        'Wybierz czasownik, a potem miejsce lub przedmiot. Sam klik to spacer. Prawy przycisk albo podwójny klik robi to, co oczywiste.',
        308,
      ).forEach((l, i) => pisz(l, 160, 219 + i * 15, K.mieta, { srodek: true }));
  } else {
    dymek();
    panel();
  }
  if (czarno) {
    g.fillStyle = `rgba(5,2,12,${czarno})`;
    g.fillRect(0, 0, W, SH);
  }
}
function duzy(t: string, y: number, skok: number, kolor: string) {
  const o = litery(t, kolor, { obrys: true });
  g.drawImage(o, Math.round(160 - (o.width * skok) / 2), y, o.width * skok, o.height * skok);
}
function ekran() {
  if (karta === 'tytul') {
    duzy('PRZEDMURZE', 46, 3, '#ff78d6');
    pisz('scena testowa, fabuła zastępcza', 160, 104, K.jasna, { srodek: true, obrys: true });
  } else {
    duzy('Sprawa zamknięta', 26, 2, '#ff78d6');
    lam(kartaT, 280).forEach((l, i) => pisz(l, 160, 70 + i * 14, '#ece6f7', { srodek: true, obrys: true }));
  }
  const [x, y, w, h] = PRZYCISK;
  ramka(x, y, w, h, K.wybrane);
  pisz(karta === 'tytul' ? 'Zejdź na ulicę' : 'Jeszcze raz', x + w / 2, y + 3, K.zloto, { srodek: true });
}
const PRZYCISK: Prostokat = [104, 150, 112, 25];
function widokTestera() {
  g.save();
  g.translate(-naBok(), 0);
  g.fillStyle = 'rgba(112,236,224,.16)';
  g.beginPath();
  sc().podloga.forEach(p => g.lineTo(...p));
  g.closePath();
  g.fill();
  for (const m of miejscaTu()) {
    g.strokeStyle = '#ff78d6';
    g.lineWidth = 1;
    g.strokeRect(m.r[0] + 0.5, m.r[1] + 0.5, m.r[2] - 1, m.r[3] - 1);
    if (m.stan) {
      g.fillStyle = K.zloto;
      g.fillRect(m.stan[0] - 1, m.stan[1] - 1, 3, 3);
    }
  }
  g.restore();
  pisz(`x${S.x.toFixed(0)} y${S.y.toFixed(0)} ${S.kier} ${fps.toFixed(0)}fps`, 2, 0, '#fff', { obrys: true });
  lam('flagi: ' + (Object.keys(S.flagi).join(', ') || 'brak'), 312).forEach((l, i) => pisz(l, 2, 14 + i * 14, '#fff', { obrys: true }));
}

// ---------- chodzenie ----------
function naPodloge(x: number, y: number): Punkt {
  let wew = false,
    best = [1e9, x, y];
  const P = sc().podloga;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[j],
      [bx, by] = P[i];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) wew = !wew;
    const u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    const qx = ax + u * (bx - ax),
      qy = ay + u * (by - ay),
      d = Math.hypot(x - qx, y - qy);
    if (d < best[0]) best = [d, qx, qy];
  }
  return wew ? [x, y] : [best[1], best[2]];
}
const krokDo = (x: number, y: number) =>
  new Promise<boolean>(r => {
    cel = {
      x,
      y,
      ok: v => {
        cel = null;
        r(v);
      },
    };
  });
export async function idz(x: number, y: number) {
  if (sc().bezPostaci) return true;
  if (cel) cel.ok(false);
  [x, y] = naPodloge(x, y);
  for (const p of sc().droga?.([S.x, S.y], [x, y]) || []) if (!(await krokDo(...p))) return false;
  return krokDo(x, y);
}
let krok = 0;
function ruch(dt: number) {
  if (!cel) return;
  const k = skala(S.y),
    dx = cel.x - S.x,
    dy = (cel.y - S.y) / 0.45,
    d = Math.hypot(dx, dy),
    v = 74 * Math.max(0.35, k) * dt;
  if (d <= v || d < 0.5) {
    S.x = cel.x;
    S.y = cel.y;
    cel.ok(true);
    if (!cel) dyst = 0;
    return;
  }
  S.kier = Math.abs(dx) > Math.abs(dy) * 0.6 ? (dx > 0 ? 'prawo' : 'lewo') : dy > 0 ? 'przod' : 'tyl';
  S.x += (dx / d) * v;
  S.y += (dy / d) * v * 0.45;
  dyst += v / (52 * k);
  const kr = Math.floor(dyst * 2);
  if (kr !== krok) {
    krok = kr;
    tup(skala(S.y));
  }
}

// ---------- mowa, wybory, ekwipunek ----------
export function powiedz(kto: IdOsoby, t: string, gdzie?: Punkt) {
  $('glos').textContent = t;
  mowa = { kto, t, gdzie };
  return new Promise<void>(r => {
    const koniec = () => {
        clearTimeout(z);
        pomin = null;
        mowa = null;
        r();
      },
      z = setTimeout(koniec, 1300 + t.length * 55);
    pomin = koniec;
  });
}
export const ja = (t: string) => powiedz('ja', t);
export const czekaj = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
// Zaciemnienie i rozjaśnienie sceny w podanej liczbie kroków
export const zaslon = (v: number) => {
  czarno = v;
};
export async function sciemnij(n: number) {
  for (let i = 1; i <= n; i++) {
    czarno = i / n;
    await czekaj(45);
  }
}
export async function rozjasnij(n: number) {
  for (let i = n - 1; i >= 0; i--) {
    czarno = i / n;
    await czekaj(45);
  }
}
export function wybierz(lista: string[]) {
  return new Promise<number>(r => {
    opcje = lista.map((l, i) => ({
      l,
      wybor: () => {
        opcje = null;
        pod = null;
        przyciski();
        r(i);
      },
    }));
    przyciski();
  });
}
export async function test(nazwa: string, cecha: number, prog: number) {
  // 2k6 + cecha >= próg
  const [a, b] = gra.kosci.length > 1 ? gra.kosci.splice(0, 2) : [0, 0].map(() => 1 + Math.floor(Math.random() * 6)),
    ok = a + b + cecha >= prog;
  napis = [`${nazwa} ${cecha} + rzut ${a} i ${b} = ${a + b + cecha}`, `Potrzeba ${prog}. ${ok ? 'Udało się!' : 'Klapa.'}`, ok];
  $('glos').textContent = napis.join('. ');
  await new Promise<void>(r => {
    const k = () => {
        clearTimeout(z);
        pomin = null;
        r();
      },
      z = setTimeout(k, 2600);
    pomin = k;
  });
  napis = null;
  return ok;
}
export const ma = (id: IdRzeczy) => S.rzeczy.includes(id);
export function daj(id: IdRzeczy) {
  if (!ma(id)) {
    S.rzeczy.push(id);
    brzdek();
  }
  przewin = Math.max(0, Math.ceil(S.rzeczy.length / 4) * 4 - 8);
  przyciski();
}
export function zabierz(id: IdRzeczy) {
  S.rzeczy = S.rzeczy.filter(x => x !== id);
  przewin = Math.max(0, Math.min(przewin, Math.ceil(S.rzeczy.length / 4) * 4 - 8));
  przyciski();
}
// zGory = 1: scena z wyższym tłem zaczyna od jego szczytu, a na dół zjeżdża się przez jedz(0).
export async function zmienScene(scena: IdSceny, x: number, y: number, kier: Kierunek, zGory: 0 | 1 = 0) {
  await sciemnij(6);
  Object.assign(S, { scena, x, y, kier });
  kamera = zGory;
  kameraNa(null);
  przyciski();
  nastroj(tloDzwieku());
  await rozjasnij(6);
}
// Film z maszyną: zacznijFilm() pokazuje pierwszą klatkę, graj() odtwarza zakres klatek, koniecFilmu() wraca do sceny.
export const zacznijFilm = () => {
    film = { k: 0, n: 62, do: 0, v: 0, ok: null };
  },
  koniecFilmu = () => {
    film = null;
  };
export const graj = (od: number, dokad: number, naSek = 6.25) =>
  new Promise<void>(ok => {
    film = { k: od, n: 62, do: dokad, v: RUCH ? naSek : 60, ok };
  });

// ---------- czasowniki ----------
// Przypadki w nazwach: b = kogo/co, d = kogo/czego, c = komu/czemu, n = z kim/z czym
function zdanie() {
  const o = pod,
    f = pod?.f;
  if (czas === 'idz') return f ? `Idź do ${f.d}` : 'Idź';
  if (pierwszy) {
    const p = T.RZECZY[pierwszy].f,
      z = f && o?.id !== pierwszy ? f : null;
    return czas === 'daj' ? `Daj ${p.b} ${z ? z.c : '…'}` : `Użyj ${p.d} ${z ? z.n : 'z…'}`;
  }
  return NAZWA[czas] + (f ? ' ' + f[czas === 'uzyj' || czas === 'mow' ? 'd' : 'b'] : '');
}
const sugestia = () => (czas === 'idz' && pod && pod.f ? pod.domysl || 'obejrzyj' : null);
function wybierzCzas(id: Czasownik) {
  if (zajete || karta) return;
  czas = czas === id && !pierwszy ? 'idz' : id;
  pierwszy = null;
  klikniecie();
  przyciski();
}
const reset = () => {
  czas = 'idz';
  pierwszy = null;
};
async function akcja(f: () => unknown) {
  if (zajete) return;
  zajete = true;
  pod = null;
  przyciski();
  try {
    await f();
  } finally {
    zajete = false;
    opcje = null;
    reset();
    przyciski();
  }
}
const odmowa = (v: keyof Tresc['ODMOWY']) => {
  const l = T.ODMOWY[v];
  return powiedz('ja', l[Math.floor(Math.random() * l.length)]);
};
async function klikRzecz(id: IdRzeczy, prawy = false) {
  if (zajete) return;
  const r = T.RZECZY[id];
  if (prawy || czas === 'idz') return akcja(() => powiedz('ja', r.opis));
  if ((czas === 'daj' || czas === 'uzyj') && !pierwszy) {
    pierwszy = id;
    klikniecie();
    return przyciski();
  }
  if (pierwszy) {
    const a = pierwszy;
    return akcja(async () => {
      if (a === id) return powiedz('ja', 'Sam ze sobą? Filozofia.');
      const f = T.LACZENIA[`${a}+${id}`] || T.LACZENIA[`${id}+${a}`];
      return f ? f() : odmowa('uzyj');
    });
  }
  if (czas === 'obejrzyj') return akcja(() => powiedz('ja', r.opis));
  const v = czas;
  return akcja(() => (v === 'wez' ? powiedz('ja', 'Już to mam. Taki jestem szybki.') : odmowa(v)));
}
async function klikMiejsce(m: Miejsce, domyslnie = false) {
  if (zajete) return;
  let v = domyslnie ? m.domysl || 'obejrzyj' : czas;
  const z = domyslnie ? null : pierwszy;
  if (v === 'daj' && !z) {
    reset();
    return akcja(() => powiedz('ja', 'Najpierw muszę mieć coś do oddania.'));
  }
  if (domyslnie) reset();
  if (v === 'obejrzyj') {
    if (cel) cel.ok(false);
    return akcja(() => (m.obejrzyj ? m.obejrzyj() : odmowa(v)));
  }
  const st = m.stan || [m.r[0] + m.r[2] / 2, m.r[1] + m.r[3]];
  if (!(await idz(...st))) return;
  if (m.kier) S.kier = m.kier;
  if (zajete) return;
  if (v === 'idz') {
    if (m.wyjscie) return akcja(m.wyjscie);
    return;
  }
  akcja(async () => {
    if (z) {
      const f = m.rzecz && m.rzecz[z];
      if (f && (await f(v)) !== false) return;
      return odmowa(m.osoba && v === 'daj' ? 'daj' : 'uzyj');
    }
    const f = m[v];
    return f ? f() : odmowa(v === 'mow' && m.osoba ? 'osoba' : v);
  });
}
const miejscaTu = () => sc().miejsca.filter(m => !m.gdy || m.gdy());

// ---------- przyciski (prawdziwe elementy, żeby Playwright i czytniki ekranu miały co łapać) ----------
let ostatni: [Wskazane | undefined, number] = [undefined, 0];
function guzik(r: Prostokat, nazwa: string, f: () => unknown, co?: Wskazane, prawy?: () => unknown) {
  const b = document.createElement('button');
  b.setAttribute('aria-label', nazwa);
  b.style.cssText = `left:${(r[0] / W) * 100}%;top:${(r[1] / H) * 100}%;width:${(r[2] / W) * 100}%;height:${(r[3] / H) * 100}%`;
  b.onclick = e => {
    e.stopPropagation();
    if (pomin) return pomin();
    const n = performance.now(),
      dwa = prawy && ostatni[0] === co && n - ostatni[1] < 380;
    ostatni = [co, n];
    if (dwa) prawy();
    else f();
  };
  b.oncontextmenu = e => {
    e.preventDefault();
    e.stopPropagation();
    if (!pomin && prawy) prawy();
  };
  if (co) {
    b.onpointerenter = b.onfocus = () => {
      pod = co;
    };
    b.onpointerleave = b.onblur = () => {
      if (pod === co) pod = null;
    };
  }
  ui.append(b);
  return b;
}
function przyciski() {
  const f = document.activeElement && ui.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') : null;
  ui.textContent = '';
  przesuwne.length = 0;
  if (karta) {
    guzik(PRZYCISK, karta === 'tytul' ? 'Zejdź na ulicę' : 'Jeszcze raz', zacznij);
    return;
  }
  if (opcje) {
    opcje.forEach((o, i) => guzik([2, SH + 1 + i * 15, 316, 15], o.l, o.wybor, o));
    (ui.firstChild as HTMLElement).focus({ preventScroll: true });
    pod = null;
    return;
  }
  if (zajete) return;
  for (const m of miejscaTu()) {
    const b = guzik(
      [m.r[0] - naBok(), m.r[1], m.r[2], m.r[3]],
      m.n,
      () => klikMiejsce(m),
      m,
      () => {
        if (cel) cel.ok(false);
        klikMiejsce(m, true);
      },
    );
    przesuwne.push([b, m.r[0]]);
  }
  CZ.forEach(([id, n], i) => guzik(POLE(i), n, () => wybierzCzas(id)).setAttribute('aria-pressed', String(czas === id)));
  guzik([177, 233, 12, 25], 'Przewiń ekwipunek w górę', () => {
    przewin = Math.max(0, przewin - 4);
    przyciski();
  });
  guzik([177, 259, 12, 25], 'Przewiń ekwipunek w dół', () => {
    if (S.rzeczy.length > przewin + 8) przewin += 4;
    przyciski();
  });
  S.rzeczy.slice(przewin, przewin + 8).forEach((id, i) => {
    const o = { id, f: T.RZECZY[id].f };
    guzik(
      SLOT(i),
      T.RZECZY[id].n,
      () => klikRzecz(id),
      o,
      () => klikRzecz(id, true),
    );
  });
  if (f) {
    const b = ([...ui.children] as HTMLElement[]).find(b => b.getAttribute('aria-label') === f);
    if (b) b.focus({ preventScroll: true });
  }
}
root.addEventListener('click', e => {
  if (karta) return;
  if (pomin) return pomin();
  if (zajete) return;
  const r = root.getBoundingClientRect(),
    x = ((e.clientX - r.left) / r.width) * W,
    y = ((e.clientY - r.top) / r.height) * H;
  if (y > SH) return;
  if (pierwszy || czas !== 'idz') {
    reset();
    przyciski();
  }
  idz(x + naBok(), y);
});
root.addEventListener('contextmenu', e => {
  e.preventDefault();
  if (!zajete) {
    reset();
    if (!karta) przyciski();
  }
});

// ---------- start ----------
export function koniec(t: string) {
  karta = 'koniec';
  kartaT = t;
  $('glos').textContent = t;
  przyciski();
}
function zacznij() {
  if (!jestDzwiek()) {
    $('audio').setAttribute('aria-pressed', 'true');
    try {
      dzwiek(true, tloDzwieku());
    } catch (e) {
      /* bez dźwięku też da się żyć */
    }
  }
  S = nowyStan();
  S.gra = true;
  kamera = 1;
  przelot = { k: 0 };
  karta = null;
  przewin = 0;
  reset();
  nastroj(tloDzwieku());
  akcja(T.wstep);
}
function rozmiar() {
  // tylko pełne wielokrotności piksela ekranu, żeby każdy piksel gry był równy
  const d = devicePixelRatio || 1,
    w = document.documentElement.clientWidth,
    h = Math.max(284, innerHeight - $('pasek').offsetHeight - 4),
    n = Math.floor(Math.min((w * d) / W, (h * d) / H)),
    s = n >= 1 && w >= 600 ? n / d : Math.min(w / W, h / H);
  root.style.width = Math.min(w, W * s) + 'px';
  root.style.height = (Math.min(w, W * s) * H) / W + 'px';
}
export function uruchom(tresc: Tresc, dane?: Partial<Stan>) {
  T = tresc;
  const prz = (id: string, f: (v: boolean) => void) =>
    ($(id).onclick = () => {
      const v = $(id).getAttribute('aria-pressed') !== 'true';
      $(id).setAttribute('aria-pressed', String(v));
      f(v);
    });
  prz('hot', v => (pokaz = v));
  prz('tester', v => (tester = v));
  prz('audio', v => dzwiek(v, tloDzwieku()));
  $('od').onclick = () => {
    if (!zajete) {
      S = nowyStan();
      kamera = 1;
      przelot = { k: 0 };
      karta = 'tytul';
      przyciski();
    }
  };
  addEventListener('resize', rozmiar);
  rozmiar();
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' || e.key === '.') {
      if (pomin) pomin();
      else if (!zajete && !karta) {
        reset();
        przyciski();
      }
      return;
    }
    const i = KLAW.indexOf(e.key.toLowerCase());
    if (i >= 0 && !opcje) wybierzCzas(CZ[i][0]);
    if (e.key === 'h') $('hot').click();
  });
  if (dane && dane.gra && dane.scena && T.SCENY[dane.scena]) {
    S = { ...nowyStan(), ...dane, siedzi: 0 };
    karta = null;
    kamera = 0;
    przelot = null;
  }
  kameraBok(0, true);
  przyciski();
  let p = performance.now();
  (function petla(n: number) {
    const dt = Math.min(0.05, Math.max(0, (n - p) / 1000));
    p = n;
    if (dt) fps += (1 / dt - fps) * 0.05;
    ruch(dt);
    kameraBok(dt);
    if (film && film.ok) {
      film.k += film.v * dt;
      if (film.k >= film.do) {
        film.k = film.do;
        const r = film.ok;
        film.ok = null;
        r();
      }
    }
    if (sc().rysowana || jest(S.scena)) rysuj(n / 1000, dt);
    requestAnimationFrame(petla);
  })(p);
}
