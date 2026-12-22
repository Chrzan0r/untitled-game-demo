// Dźwięk syntezowany: deszcz, buczenie, kroki i piknięcia. Z plików są tylko nagrania z listy poniżej.
// Nagranie leży w gra/d/ jako .ogg oraz .mp3 dla starszych Safari. Gra je <audio>, bo fetch nie działa z dysku.
const NAGRANIA = ['wowSuper'] as const;
const nagrania: Partial<Record<(typeof NAGRANIA)[number], HTMLAudioElement>> = {};
let ac: AudioContext | undefined, glosn: GainNode;
const tla: Record<string, [GainNode, number][]> = {}; // tło dźwiękowe: nazwa -> ścieżki z docelową głośnością
export const jestDzwiek = () => ac !== undefined;
function szum(ac: AudioContext, sek: number) {
  const b = ac.createBuffer(1, ac.sampleRate * sek, ac.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource();
  s.buffer = b;
  return s;
}
export function dzwiek(on: boolean, tlo: string) {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    glosn = ac.createGain();
    glosn.connect(ac.destination);
    for (const [id, typ, f, v] of [
      ['ulica', 'highpass', 2600, 0.035],
      ['ulica', 'lowpass', 420, 0.15],
      ['klinika', 'lowpass', 160, 0.14],
      ['biuro', 'lowpass', 520, 0.1],
    ] as const) {
      const s = szum(ac, 4),
        q = ac.createBiquadFilter(),
        a = ac.createGain();
      s.loop = true;
      q.type = typ;
      q.frequency.value = f;
      a.gain.value = 0;
      s.connect(q).connect(a).connect(glosn);
      s.start();
      (tla[id] = tla[id] || []).push([a, v]);
    }
    for (const [f, v] of [
      [50, 0.03],
      [100.4, 0.014],
    ]) {
      const o = ac.createOscillator(),
        a = ac.createGain(),
        q = ac.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.value = f;
      a.gain.value = 0;
      q.frequency.value = 320;
      o.connect(q).connect(a).connect(glosn);
      o.start();
      tla.klinika.push([a, v]);
    }
  }
  ac.resume();
  glosn.gain.value = on ? 1 : 0;
  for (const id of NAGRANIA) {
    let a = nagrania[id];
    if (!a) {
      a = nagrania[id] = new Audio();
      a.src = `d/${id}.${a.canPlayType('audio/ogg; codecs="opus"') ? 'ogg' : 'mp3'}`;
      a.load(); // w trakcie kliknięcia, bo inaczej Safari zablokuje późniejsze odtworzenie
    }
    a.muted = !on;
  }
  nastroj(tlo);
}
export function nastroj(tlo: string) {
  if (ac) for (const id in tla) for (const [a, v] of tla[id]) a.gain.setTargetAtTime(id === tlo ? v : 0, ac.currentTime, 0.15);
}
export function ton(f: number, dl: number, v = 0.05, typ: OscillatorType = 'square', f2?: number) {
  if (!ac || !glosn.gain.value) return;
  const o = ac.createOscillator(),
    a = ac.createGain(),
    t = ac.currentTime;
  o.type = typ;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dl);
  a.gain.setValueAtTime(v, t);
  a.gain.exponentialRampToValueAtTime(0.0008, t + dl);
  o.connect(a).connect(glosn);
  o.start();
  o.stop(t + dl);
}
export function nagranie(id: (typeof NAGRANIA)[number]) {
  const a = nagrania[id];
  if (!a || a.muted) return;
  a.currentTime = 0;
  a.play().catch(e => console.warn(`Nagranie „${id}” nie zagrało:`, e));
}
export const klikniecie = () => ton(520, 0.05, 0.03),
  brzdek = () => {
    ton(660, 0.1, 0.04);
    setTimeout(() => ton(990, 0.16, 0.04), 80);
  };
export function tup(glosnosc: number) {
  if (!ac || !glosn.gain.value) return;
  const s = szum(ac, 0.07),
    q = ac.createBiquadFilter(),
    a = ac.createGain(),
    t = ac.currentTime;
  q.frequency.value = 480 + Math.random() * 260;
  a.gain.setValueAtTime(0.26 * glosnosc, t);
  a.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
  s.connect(q).connect(a).connect(glosn);
  s.start();
}
