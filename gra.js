"use strict";
(() => {
  // gra/src/dzwiek.ts
  var NAGRANIA = ["wowSuper"];
  var nagrania = {};
  var ac;
  var glosn;
  var tla = {};
  var jestDzwiek = () => ac !== void 0;
  function szum(ac2, sek) {
    const b = ac2.createBuffer(1, ac2.sampleRate * sek, ac2.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac2.createBufferSource();
    s.buffer = b;
    return s;
  }
  function dzwiek(on, tlo) {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      glosn = ac.createGain();
      glosn.connect(ac.destination);
      for (const [id, typ2, f, v] of [
        ["ulica", "highpass", 2600, 0.035],
        ["ulica", "lowpass", 420, 0.15],
        ["klinika", "lowpass", 160, 0.14],
        ["biuro", "lowpass", 520, 0.1]
      ]) {
        const s = szum(ac, 4), q = ac.createBiquadFilter(), a = ac.createGain();
        s.loop = true;
        q.type = typ2;
        q.frequency.value = f;
        a.gain.value = 0;
        s.connect(q).connect(a).connect(glosn);
        s.start();
        (tla[id] = tla[id] || []).push([a, v]);
      }
      for (const [f, v] of [
        [50, 0.03],
        [100.4, 0.014]
      ]) {
        const o = ac.createOscillator(), a = ac.createGain(), q = ac.createBiquadFilter();
        o.type = "sawtooth";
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
        a.src = `d/${id}.${a.canPlayType('audio/ogg; codecs="opus"') ? "ogg" : "mp3"}`;
        a.load();
      }
      a.muted = !on;
    }
    nastroj(tlo);
  }
  function nastroj(tlo) {
    if (ac) for (const id in tla) for (const [a, v] of tla[id]) a.gain.setTargetAtTime(id === tlo ? v : 0, ac.currentTime, 0.15);
  }
  function ton(f, dl, v = 0.05, typ2 = "square", f2) {
    if (!ac || !glosn.gain.value) return;
    const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime;
    o.type = typ2;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dl);
    a.gain.setValueAtTime(v, t);
    a.gain.exponentialRampToValueAtTime(8e-4, t + dl);
    o.connect(a).connect(glosn);
    o.start();
    o.stop(t + dl);
  }
  function nagranie(id) {
    const a = nagrania[id];
    if (!a || a.muted) return;
    a.currentTime = 0;
    a.play().catch((e) => console.warn(`Nagranie „${id}” nie zagrało:`, e));
  }
  var klikniecie = () => ton(520, 0.05, 0.03);
  var brzdek = () => {
    ton(660, 0.1, 0.04);
    setTimeout(() => ton(990, 0.16, 0.04), 80);
  };
  function tup(glosnosc) {
    if (!ac || !glosn.gain.value) return;
    const s = szum(ac, 0.07), q = ac.createBiquadFilter(), a = ac.createGain(), t = ac.currentTime;
    q.frequency.value = 480 + Math.random() * 260;
    a.gain.setValueAtTime(0.26 * glosnosc, t);
    a.gain.exponentialRampToValueAtTime(1e-3, t + 0.07);
    s.connect(q).connect(a).connect(glosn);
    s.start();
  }

  // gra/src/wymiary.ts
  var W = 320;
  var H = 284;
  var SH = 216;
  var FW = 60;
  var FH = 116;
  var STOPY = 108;
  var WZROST = 106;

  // gra/src/detektyw.ts
  var MALA = 12;
  var DUZA = 1.2;
  var wys = (w) => Math.round(FH * w / FW);
  var skalaRysunku = (k) => k >= 1.1 ? k : Math.min(FW, Math.max(MALA, 2 * Math.round(FW * k / 2))) / FW;
  var gotowy = (i) => !!i && i.naturalWidth > 0;
  function rysujDetektywa(g2, a, X, Y2, skala2, kier, kl = 0) {
    const k = skalaRysunku(skala2), rzad = kier === "przod" ? 1 : kier === "tyl" ? 2 : 0, w = Math.round(FW * k), h = Math.round(FH * k), lewo = -Math.round(w / 2), x = Math.round(X), y = Math.round(Y2 - STOPY * k);
    g2.fillStyle = "rgba(12,7,26,.55)";
    const cw = Math.max(5, 19 * k), ch = Math.max(2, 5 * k);
    for (let j = -Math.ceil(ch); j <= ch; j++)
      for (let i = -Math.ceil(cw); i <= cw; i++) {
        const r = (i / cw) ** 2 + (j / ch) ** 2;
        if (r < 0.55 || r < 1 && (x + i + Math.round(Y2) + j) % 2 === 0) g2.fillRect(x + i, Math.round(Y2) + j, 1, 1);
      }
    g2.save();
    g2.imageSmoothingEnabled = false;
    g2.translate(x, y);
    if (kier === "prawo") g2.scale(-1, 1);
    if (k > 1) {
      const sw = Math.round(FW * DUZA), sh = Math.round(FH * DUZA);
      if (gotowy(a.duzy)) g2.drawImage(a.duzy, kl * sw, rzad * sh, sw, sh, lewo, 0, w, h);
    } else if (w === FW) {
      if (gotowy(a.det)) g2.drawImage(a.det, kl * FW, rzad * FH, FW, FH, lewo, 0, FW, FH);
    } else if (gotowy(a.male)) {
      let sy = rzad * (h + 2);
      for (let v = MALA; v < w; v += 2) sy += 3 * (wys(v) + 2);
      g2.drawImage(a.male, kl * (w + 2), sy, w + 2, h + 2, lewo - 1, -1, w + 2, h + 2);
    }
    g2.restore();
  }

  // gra/src/font.ts
  var FONT = { " ": [4, []], "!": [3, [0, 0, 0, 0, 3, 3, 3, 3, 3, 3, 3, 0, 3, 3, 0, 0, 0, 0]], '"': [6, [0, 0, 0, 0, 27, 27, 27, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], "#": [12, [0, 0, 0, 0, 816, 816, 2044, 408, 408, 204, 204, 511, 102, 102, 0, 0, 0, 0]], "$": [8, [0, 0, 0, 8, 62, 127, 107, 11, 63, 126, 104, 107, 127, 62, 8, 0, 0, 0]], "%": [12, [0, 0, 0, 0, 516, 782, 411, 206, 100, 304, 920, 1740, 902, 258, 0, 0, 0, 0]], "&": [11, [0, 0, 0, 0, 30, 63, 51, 51, 30, 447, 499, 227, 511, 958, 0, 0, 0, 0]], "'": [3, [0, 0, 0, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], "(": [5, [0, 0, 0, 0, 12, 6, 3, 3, 3, 3, 3, 3, 3, 3, 6, 12, 0, 0]], ")": [5, [0, 0, 0, 0, 3, 6, 12, 12, 12, 12, 12, 12, 12, 12, 6, 3, 0, 0]], "*": [6, [0, 0, 0, 0, 4, 21, 4, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], "+": [7, [0, 0, 0, 0, 0, 0, 12, 12, 63, 63, 12, 12, 0, 0, 0, 0, 0, 0]], ",": [3, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 2, 1, 0, 0]], "-": [7, [0, 0, 0, 0, 0, 0, 0, 0, 63, 63, 0, 0, 0, 0, 0, 0, 0, 0]], ".": [3, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 0, 0, 0, 0]], "/": [6, [0, 0, 0, 0, 24, 24, 24, 12, 12, 12, 6, 6, 6, 3, 3, 3, 0, 0]], "0": [7, [0, 0, 0, 0, 30, 63, 51, 51, 51, 51, 51, 51, 63, 30, 0, 0, 0, 0]], "1": [4, [0, 0, 0, 0, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 0, 0, 0, 0]], "2": [8, [0, 0, 0, 0, 62, 127, 99, 112, 56, 28, 14, 7, 127, 127, 0, 0, 0, 0]], "3": [8, [0, 0, 0, 0, 62, 127, 99, 96, 60, 60, 96, 99, 127, 62, 0, 0, 0, 0]], "4": [7, [0, 0, 0, 0, 48, 56, 60, 54, 51, 51, 63, 63, 48, 48, 0, 0, 0, 0]], "5": [7, [0, 0, 0, 0, 63, 63, 3, 3, 31, 62, 48, 51, 63, 30, 0, 0, 0, 0]], "6": [8, [0, 0, 0, 0, 62, 127, 99, 3, 63, 127, 99, 99, 127, 62, 0, 0, 0, 0]], "7": [7, [0, 0, 0, 0, 63, 63, 48, 48, 56, 28, 28, 12, 12, 12, 0, 0, 0, 0]], "8": [8, [0, 0, 0, 0, 62, 127, 99, 99, 62, 127, 99, 99, 127, 62, 0, 0, 0, 0]], "9": [8, [0, 0, 0, 0, 62, 127, 99, 99, 127, 126, 96, 99, 127, 62, 0, 0, 0, 0]], ":": [3, [0, 0, 0, 0, 0, 0, 3, 3, 0, 0, 0, 0, 3, 3, 0, 0, 0, 0]], ";": [3, [0, 0, 0, 0, 0, 0, 3, 3, 0, 0, 0, 0, 3, 3, 2, 1, 0, 0]], "<": [9, [0, 0, 0, 0, 0, 224, 248, 62, 15, 7, 15, 62, 248, 224, 0, 0, 0, 0]], "=": [7, [0, 0, 0, 0, 0, 0, 0, 63, 63, 0, 63, 63, 0, 0, 0, 0, 0, 0]], ">": [9, [0, 0, 0, 0, 0, 7, 31, 124, 240, 224, 240, 124, 31, 7, 0, 0, 0, 0]], "?": [7, [0, 0, 0, 0, 30, 63, 51, 56, 28, 12, 12, 0, 12, 12, 0, 0, 0, 0]], "@": [12, [0, 0, 0, 0, 508, 1022, 1799, 1779, 1787, 1755, 1787, 947, 7, 510, 252, 0, 0, 0]], "A": [8, [0, 0, 0, 0, 8, 28, 62, 119, 99, 99, 127, 127, 99, 99, 0, 0, 0, 0]], "B": [8, [0, 0, 0, 0, 63, 127, 99, 99, 63, 127, 99, 99, 127, 63, 0, 0, 0, 0]], "C": [8, [0, 0, 0, 0, 62, 127, 103, 3, 3, 3, 3, 103, 127, 62, 0, 0, 0, 0]], "D": [8, [0, 0, 0, 0, 63, 127, 115, 99, 99, 99, 99, 115, 127, 63, 0, 0, 0, 0]], "E": [7, [0, 0, 0, 0, 63, 63, 3, 3, 31, 31, 3, 3, 63, 63, 0, 0, 0, 0]], "F": [7, [0, 0, 0, 0, 63, 63, 3, 3, 31, 31, 3, 3, 3, 3, 0, 0, 0, 0]], "G": [8, [0, 0, 0, 0, 62, 127, 103, 3, 123, 123, 99, 103, 127, 62, 0, 0, 0, 0]], "H": [8, [0, 0, 0, 0, 99, 99, 99, 99, 127, 127, 99, 99, 99, 99, 0, 0, 0, 0]], "I": [3, [0, 0, 0, 0, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 0, 0, 0, 0]], "J": [7, [0, 0, 0, 0, 48, 48, 48, 48, 48, 48, 48, 59, 63, 30, 0, 0, 0, 0]], "K": [7, [0, 0, 0, 0, 51, 51, 51, 27, 15, 31, 59, 51, 51, 51, 0, 0, 0, 0]], "L": [6, [0, 0, 0, 0, 3, 3, 3, 3, 3, 3, 3, 3, 31, 31, 0, 0, 0, 0]], "M": [10, [0, 0, 0, 0, 387, 455, 495, 511, 443, 403, 387, 387, 387, 387, 0, 0, 0, 0]], "N": [9, [0, 0, 0, 0, 199, 199, 207, 207, 223, 219, 251, 243, 243, 227, 0, 0, 0, 0]], "O": [8, [0, 0, 0, 0, 62, 127, 119, 99, 99, 99, 99, 119, 127, 62, 0, 0, 0, 0]], "P": [8, [0, 0, 0, 0, 63, 127, 99, 99, 99, 127, 63, 3, 3, 3, 0, 0, 0, 0]], "Q": [8, [0, 0, 0, 0, 62, 127, 119, 99, 99, 99, 99, 119, 127, 30, 120, 112, 0, 0]], "R": [8, [0, 0, 0, 0, 63, 127, 99, 99, 99, 63, 127, 99, 99, 99, 0, 0, 0, 0]], "S": [8, [0, 0, 0, 0, 62, 127, 99, 3, 63, 126, 96, 99, 127, 62, 0, 0, 0, 0]], "T": [7, [0, 0, 0, 0, 63, 63, 12, 12, 12, 12, 12, 12, 12, 12, 0, 0, 0, 0]], "U": [8, [0, 0, 0, 0, 99, 99, 99, 99, 99, 99, 99, 119, 127, 62, 0, 0, 0, 0]], "V": [8, [0, 0, 0, 0, 99, 99, 99, 99, 99, 99, 119, 62, 28, 8, 0, 0, 0, 0]], "W": [11, [0, 0, 0, 0, 819, 819, 819, 819, 819, 819, 819, 1023, 462, 132, 0, 0, 0, 0]], "X": [8, [0, 0, 0, 0, 99, 99, 119, 62, 28, 62, 119, 99, 99, 99, 0, 0, 0, 0]], "Y": [9, [0, 0, 0, 0, 195, 195, 195, 195, 231, 126, 60, 24, 24, 24, 0, 0, 0, 0]], "Z": [9, [0, 0, 0, 0, 255, 255, 224, 112, 56, 28, 14, 7, 255, 255, 0, 0, 0, 0]], "[": [5, [0, 0, 0, 0, 15, 3, 3, 3, 3, 3, 3, 3, 3, 3, 15, 0, 0, 0]], "\\": [6, [0, 0, 0, 0, 3, 3, 3, 6, 6, 6, 12, 12, 12, 24, 24, 24, 0, 0]], "]": [5, [0, 0, 0, 0, 15, 12, 12, 12, 12, 12, 12, 12, 12, 12, 15, 0, 0, 0]], "^": [8, [0, 0, 0, 0, 0, 28, 62, 119, 99, 0, 0, 0, 0, 0, 0, 0, 0, 0]], "_": [8, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 127, 127, 0, 0]], "`": [4, [0, 0, 1, 3, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], "a": [8, [0, 0, 0, 0, 0, 0, 62, 127, 96, 126, 127, 99, 127, 110, 0, 0, 0, 0]], "b": [8, [0, 0, 0, 0, 3, 3, 59, 127, 99, 99, 99, 99, 127, 63, 0, 0, 0, 0]], "c": [8, [0, 0, 0, 0, 0, 0, 62, 127, 99, 3, 3, 99, 127, 62, 0, 0, 0, 0]], "d": [8, [0, 0, 0, 0, 96, 96, 126, 127, 99, 99, 99, 99, 127, 110, 0, 0, 0, 0]], "e": [8, [0, 0, 0, 0, 0, 0, 62, 127, 99, 127, 127, 3, 127, 62, 0, 0, 0, 0]], "f": [6, [0, 0, 0, 0, 28, 30, 6, 31, 31, 6, 6, 6, 6, 6, 0, 0, 0, 0]], "g": [8, [0, 0, 0, 0, 0, 0, 126, 127, 99, 99, 99, 127, 110, 96, 127, 62, 0, 0]], "h": [8, [0, 0, 0, 0, 3, 3, 59, 127, 99, 99, 99, 99, 99, 99, 0, 0, 0, 0]], "i": [3, [0, 0, 0, 0, 3, 3, 0, 3, 3, 3, 3, 3, 3, 3, 0, 0, 0, 0]], "j": [4, [0, 0, 0, 0, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 7, 3, 0, 0]], "k": [7, [0, 0, 0, 0, 3, 3, 51, 51, 27, 15, 27, 51, 51, 51, 0, 0, 0, 0]], "l": [3, [0, 0, 0, 0, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 0, 0, 0, 0]], "m": [11, [0, 0, 0, 0, 0, 0, 411, 1023, 819, 819, 819, 819, 819, 819, 0, 0, 0, 0]], "n": [8, [0, 0, 0, 0, 0, 0, 59, 127, 99, 99, 99, 99, 99, 99, 0, 0, 0, 0]], "o": [8, [0, 0, 0, 0, 0, 0, 62, 127, 99, 99, 99, 99, 127, 62, 0, 0, 0, 0]], "p": [8, [0, 0, 0, 0, 0, 0, 59, 127, 99, 99, 99, 99, 127, 63, 3, 3, 0, 0]], "q": [8, [0, 0, 0, 0, 0, 0, 126, 127, 99, 99, 99, 99, 127, 110, 96, 96, 0, 0]], "r": [7, [0, 0, 0, 0, 0, 0, 27, 63, 23, 3, 3, 3, 3, 3, 0, 0, 0, 0]], "s": [7, [0, 0, 0, 0, 0, 0, 30, 63, 3, 31, 62, 48, 63, 30, 0, 0, 0, 0]], "t": [6, [0, 0, 0, 0, 4, 6, 6, 31, 31, 6, 6, 6, 30, 28, 0, 0, 0, 0]], "u": [8, [0, 0, 0, 0, 0, 0, 99, 99, 99, 99, 99, 99, 127, 110, 0, 0, 0, 0]], "v": [8, [0, 0, 0, 0, 0, 0, 99, 99, 99, 99, 119, 62, 28, 8, 0, 0, 0, 0]], "w": [11, [0, 0, 0, 0, 0, 0, 819, 819, 819, 819, 819, 951, 510, 204, 0, 0, 0, 0]], "x": [8, [0, 0, 0, 0, 0, 0, 99, 119, 62, 28, 62, 119, 99, 99, 0, 0, 0, 0]], "y": [7, [0, 0, 0, 0, 0, 0, 51, 51, 51, 51, 55, 62, 28, 14, 7, 3, 0, 0]], "z": [8, [0, 0, 0, 0, 0, 0, 127, 127, 112, 56, 28, 14, 127, 127, 0, 0, 0, 0]], "{": [5, [0, 0, 0, 0, 12, 6, 6, 6, 6, 3, 3, 6, 6, 6, 6, 12, 0, 0]], "|": [3, [0, 0, 0, 0, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 0, 0]], "}": [5, [0, 0, 0, 0, 3, 6, 6, 6, 6, 12, 12, 6, 6, 6, 6, 3, 0, 0]], "~": [8, [0, 0, 0, 0, 0, 0, 0, 78, 127, 127, 57, 0, 0, 0, 0, 0, 0, 0]], "ą": [8, [0, 0, 0, 0, 0, 0, 62, 127, 96, 126, 127, 99, 127, 110, 64, 32, 96, 96]], "ć": [8, [0, 0, 16, 24, 12, 0, 62, 127, 99, 3, 3, 99, 127, 62, 0, 0, 0, 0]], "ę": [8, [0, 0, 0, 0, 0, 0, 62, 127, 99, 127, 127, 3, 127, 62, 16, 8, 24, 24]], "ł": [7, [0, 0, 0, 0, 12, 12, 12, 60, 28, 14, 15, 12, 12, 12, 0, 0, 0, 0]], "ń": [8, [0, 0, 16, 24, 12, 0, 59, 127, 99, 99, 99, 99, 99, 99, 0, 0, 0, 0]], "ó": [8, [0, 0, 16, 24, 12, 0, 62, 127, 99, 99, 99, 99, 127, 62, 0, 0, 0, 0]], "ś": [7, [0, 0, 16, 24, 12, 0, 30, 63, 3, 31, 62, 48, 63, 30, 0, 0, 0, 0]], "ź": [8, [0, 0, 16, 24, 12, 0, 127, 127, 112, 56, 28, 14, 127, 127, 0, 0, 0, 0]], "ż": [8, [0, 0, 0, 12, 12, 0, 127, 127, 112, 56, 28, 14, 127, 127, 0, 0, 0, 0]], "Ą": [8, [0, 0, 0, 0, 8, 28, 62, 119, 99, 99, 127, 127, 99, 99, 64, 32, 96, 96]], "Ć": [8, [16, 24, 8, 0, 62, 127, 103, 3, 3, 3, 3, 103, 127, 62, 0, 0, 0, 0]], "Ę": [7, [0, 0, 0, 0, 63, 63, 3, 3, 31, 31, 3, 3, 63, 63, 32, 16, 48, 48]], "Ł": [7, [0, 0, 0, 0, 6, 6, 22, 30, 14, 6, 7, 7, 62, 62, 0, 0, 0, 0]], "Ń": [9, [32, 48, 16, 0, 199, 199, 207, 207, 223, 219, 251, 243, 243, 227, 0, 0, 0, 0]], "Ó": [8, [16, 24, 8, 0, 62, 127, 119, 99, 99, 99, 99, 119, 127, 62, 0, 0, 0, 0]], "Ś": [8, [16, 24, 8, 0, 62, 127, 99, 3, 63, 126, 96, 99, 127, 62, 0, 0, 0, 0]], "Ź": [9, [32, 48, 16, 0, 255, 255, 224, 112, 56, 28, 14, 7, 255, 255, 0, 0, 0, 0]], "Ż": [9, [0, 24, 24, 0, 255, 255, 224, 112, 56, 28, 14, 7, 255, 255, 0, 0, 0, 0]], "„": [6, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 27, 27, 18, 9, 0, 0]], "”": [6, [0, 0, 0, 0, 27, 27, 18, 9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], "…": [9, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 219, 219, 0, 0, 0, 0]], "–": [8, [0, 0, 0, 0, 0, 0, 0, 0, 127, 127, 0, 0, 0, 0, 0, 0, 0, 0]] };

  // gra/src/grafiki.ts
  var GRAFIKI = {
    ulica: "ulica.png",
    klinika: "klinika.png",
    klinikaOff: "klinika-off.png",
    kubek: "kubek.png",
    det: "detektyw.png",
    detMale: "detektyw-male.png",
    ikony: "ikony.png",
    pies: "pies.png",
    ludzie: "ludzie.png",
    przelot: "przelot.png",
    najazd: "najazd.webp",
    maszyna: "maszyna.webp",
    recepcja: "recepcja.png",
    recepcjonista: "recepcjonista.png",
    lombard: "lombard.png",
    lombardzista: "lombardzista.png",
    plac: "plac.png",
    // wyższe niż scena: nadmiar u góry to zjazd kamery
    biuro: "biuro.png",
    biuroPrzod: "biuro-przod.png",
    biuroOparcia: "biuro-oparcia.png",
    detBiuro: "detektyw-biuro.png",
    siedza: "siedza.png",
    komputer: "komputer.png",
    // zbliżenie w biurze, ekran zgaszony
    komputerNajazd: "komputer-najazd.png"
    // włączony ekran i najazd na niego, klatki 320×216 jedna pod drugą
  };

  // gra/src/plotno.ts
  var $ = (id) => document.getElementById(id);
  var g = $("c").getContext("2d");
  var ui = $("ui");
  var root = $("gra");
  var RUCH = !matchMedia("(prefers-reduced-motion:reduce)").matches;
  var K = {
    mieta: "#62c9c9",
    jasna: "#70ece0",
    zloto: "#ffd66e",
    tlo: "#0a0614",
    pole: "#241a3a",
    wybrane: "#40295f",
    ramka: "#64498a",
    slot: "#312042",
    cien: "#120b1f",
    szary: "#39325a"
  };
  var img = {};
  function wczytaj(src) {
    const i = new Image();
    i.onerror = () => {
      console.warn("Nie wczytała się grafika:", src.slice(0, 80));
      i.removeAttribute("src");
    };
    i.src = src;
    return i;
  }
  for (const [k, plik] of Object.entries(GRAFIKI))
    if (plik) img[k] = wczytaj("a/" + plik);
  var jest = (k) => !!img[k] && img[k].naturalWidth > 0;
  function wczytajTla(dane, gotowe) {
    for (const [id, { tlo }] of Object.entries(dane.sceny))
      if (tlo) Object.assign(img, { [id]: wczytaj(gotowe[id] || "a/" + tlo) });
  }
  var obraz = (scena) => Object.keys(img).includes(scena) && jest(scena) ? img[scena] : void 0;
  var pamiec = /* @__PURE__ */ new Map();
  var szer = (t) => [...t].reduce((s, c) => s + (FONT[c] || FONT["?"])[0], 0);
  function litery(t, kolor, { obrys = false } = {}) {
    const klucz = t + kolor + obrys;
    const gotowe = pamiec.get(klucz);
    if (gotowe) return gotowe;
    const o = document.createElement("canvas"), q = o.getContext("2d");
    o.width = szer(t) + 3;
    o.height = 20;
    const rysuj3 = (dx, dy, k) => {
      q.fillStyle = k;
      let x = 1 + dx;
      for (const c of t) {
        const [w, r] = FONT[c] || FONT["?"];
        r.forEach((b, y) => {
          for (let i = 0; i < w; i++) if (b >> i & 1) q.fillRect(x + i, y + 1 + dy, 1, 1);
        });
        x += w;
      }
    };
    if (obrys)
      for (const [a, b] of [
        [-1, -1],
        [0, -1],
        [1, -1],
        [-1, 0],
        [1, 0],
        [-1, 1],
        [0, 1],
        [1, 1]
      ])
        rysuj3(a, b, "#0d0818");
    rysuj3(0, 0, kolor);
    if (pamiec.size > 400) pamiec.clear();
    pamiec.set(klucz, o);
    return o;
  }
  function pisz(t, x, y, kolor, op = {}) {
    const o = litery(t, kolor, op);
    g.drawImage(o, Math.round(op.srodek ? x - o.width / 2 : x), Math.round(y));
  }
  function lam(t, max) {
    const w = [];
    let l = "";
    for (const s of t.split(" ")) {
      const n = l ? l + " " + s : s;
      if (szer(n) > max && l) {
        w.push(l);
        l = s;
      } else l = n;
    }
    w.push(l);
    return w;
  }
  function ramka(x, y, w, h, tlo) {
    g.fillStyle = tlo;
    g.fillRect(x, y, w, h);
    g.fillStyle = K.ramka;
    g.fillRect(x, y, w, 1);
    g.fillRect(x, y, 1, h);
    g.fillStyle = K.cien;
    g.fillRect(x + w - 1, y + 1, 1, h - 1);
    g.fillRect(x + 1, y + h - 1, w - 1, 1);
  }

  // gra/src/trasa.ts
  var ZAPAS = 0.6;
  var SPLASZCZENIE = 0.45;
  var wewnatrz = (P, x, y) => {
    let w = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [ax, ay] = P[j], [bx, by] = P[i];
      if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) w = !w;
    }
    return w;
  };
  var naKrawedziach = (P, x, y) => P.map(([bx, by], i) => {
    const [ax, ay] = P[(i || P.length) - 1], dl = (bx - ax) ** 2 + (by - ay) ** 2, u = dl ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / dl)) : 0, qx = ax + u * (bx - ax), qy = ay + u * (by - ay);
    return [Math.hypot(x - qx, y - qy), qx, qy];
  });
  var doKrawedzi = (P, x, y) => Math.min(...naKrawedziach(P, x, y).map((k) => k[0]));
  var wolno = ({ podloga, przeszkody = [] }, x, y) => (wewnatrz(podloga, x, y) || doKrawedzi(podloga, x, y) <= ZAPAS) && !przeszkody.some((p) => wewnatrz(p, x, y) && doKrawedzi(p, x, y) > ZAPAS);
  function naPodloge(t, x, y) {
    if (wewnatrz(t.podloga, x, y) && !t.przeszkody?.some((p) => wewnatrz(p, x, y))) return [x, y];
    const k = [t.podloga, ...t.przeszkody || []].flatMap((p) => naKrawedziach(p, x, y)).sort((a, b) => a[0] - b[0]).find(([, qx, qy]) => wolno(t, qx, qy));
    return k ? [k[1], k[2]] : [x, y];
  }
  var prosto = (t, a, b) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5);
    for (let i = 1; i < n; i++) if (!wolno(t, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false;
    return true;
  };
  var odl = (a, b) => Math.hypot(b[0] - a[0], (b[1] - a[1]) / SPLASZCZENIE);
  function trasa(t, skad, dokad) {
    const wynik = [], start2 = naPodloge(t, ...skad), cel3 = naPodloge(t, ...dokad);
    if (odl(start2, skad) > 1) wynik.push(start2);
    if (prosto(t, start2, cel3)) return [...wynik, cel3];
    const p = [start2, cel3, ...[t.podloga, ...t.przeszkody || []].flat().filter((q) => wolno(t, ...q))], koszt = p.map((_, i) => i ? Infinity : 0), z = p.map(() => -1), gotowe = /* @__PURE__ */ new Set();
    for (; ; ) {
      let i = -1;
      for (let j = 0; j < p.length; j++) if (!gotowe.has(j) && koszt[j] < Infinity && (i < 0 || koszt[j] < koszt[i])) i = j;
      if (i < 0 || i === 1) break;
      gotowe.add(i);
      for (let j = 1; j < p.length; j++) {
        const k2 = koszt[i] + odl(p[i], p[j]);
        if (!gotowe.has(j) && k2 < koszt[j] && prosto(t, p[i], p[j])) {
          koszt[j] = k2;
          z[j] = i;
        }
      }
    }
    let k = 1;
    if (koszt[1] === Infinity) k = [...gotowe].reduce((a, b) => odl(p[b], cel3) < odl(p[a], cel3) ? b : a);
    const droga = [];
    for (; k > 0; k = z[k]) droga.unshift(p[k]);
    return [...wynik, ...droga];
  }

  // gra/src/silnik.ts
  var CZ = [
    ["daj", "Daj"],
    ["wez", "Weź"],
    ["uzyj", "Użyj"],
    ["otworz", "Otwórz"],
    ["obejrzyj", "Obejrzyj"],
    ["pchnij", "Pchnij"],
    ["zamknij", "Zamknij"],
    ["mow", "Mów do"],
    ["ciagnij", "Ciągnij"]
  ];
  var NAZWA = Object.fromEntries(CZ);
  var KLAW = "qweasdzxc";
  var T;
  var nowyStan = () => ({ scena: "ulica", x: 150, y: 202, kier: "przod", rzeczy: ["lupa", "zapalniczka"], flagi: {}, gra: false, byl: [] });
  var S = nowyStan();
  var F = () => S.flagi;
  var gra = window.gra = {
    kosci: [],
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
    }
  };
  var ostatnie = "Idź";
  var czas = "idz";
  var pierwszy = null;
  var pod = null;
  var cel = null;
  var dyst = 0;
  var zajete = false;
  var pomin = null;
  var opcje = null;
  var przygaszone = null;
  var trzyma = false;
  var mowa = null;
  var film = null;
  var napis = null;
  var czarno = 0;
  var przewin = 0;
  var tester = false;
  var pokaz = false;
  var kamera = 1;
  var przelot = { k: 0 };
  var karta = "tytul";
  var kartaT = "";
  var fps = 60;
  var sc = () => T.SCENY[S.scena];
  var tloDzwieku = () => sc().dzwiek || S.scena;
  var gora = () => {
    const i = obraz(przelot ? "przelot" : S.scena);
    return film || !i ? 0 : Math.max(0, i.naturalHeight - SH);
  };
  var uniesienie = () => Math.round(kamera * gora());
  var bok = 0;
  var bokCel = null;
  var przesuwne = [];
  var bokMax = () => (sc().szer || W) - W;
  var naBok = () => film || przelot ? 0 : Math.round(bok);
  function kameraBok(dt, odRazu = false) {
    const c = Math.max(0, Math.min(bokMax(), (bokCel === null ? S.x : bokCel) - W / 2));
    bok = odRazu || !RUCH || !bokMax() ? c : bok + (c - bok) * Math.min(1, dt * 4);
    if (Math.abs(c - bok) < 0.5) bok = c;
    for (const [b, x] of przesuwne) b.style.left = (x - naBok()) / W * 100 + "%";
  }
  function kameraNa(x) {
    bokCel = x;
    kameraBok(0, true);
  }
  async function jedz(cel3, ms = 1600 + gora() * Math.abs(cel3 - kamera) * 17, postoj = 0) {
    const od = kamera, t0 = performance.now() + postoj;
    let stop = !RUCH || !gora();
    pomin = () => {
      stop = true;
    };
    while (!stop) {
      const u = Math.max(0, Math.min(1, (performance.now() - t0) / ms));
      kamera = od + (cel3 - od) * u * u * (3 - 2 * u);
      if (u === 1) break;
      await new Promise(requestAnimationFrame);
    }
    kamera = cel3;
    pomin = null;
    return !stop;
  }
  var zjazd = () => {
    const z = sc().zjazd;
    return jedz(0, z && z.czas * 1e3, z && z.postoj * 1e3);
  };
  async function intro() {
    if (!przelot) return false;
    const p = przelot;
    let ok = await jedz(0);
    if (ok && jest("najazd")) {
      const n = kadry().length, t0 = performance.now() + 250;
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
  var kadry = () => sc().kadry || [[1, 1, 0, 0]];
  function rysujPrzelot(t, k) {
    const u = uniesienie(), [a, d, e, f] = kadry()[k];
    if (k) g.drawImage(img.najazd, k % 6 * W, Math.floor(k / 6) * SH, W, SH, 0, 0, W, SH);
    else if (jest("przelot")) g.drawImage(img.przelot, 0, u - gora());
    if (S.gra) {
      g.save();
      g.transform(a, 0, 0, d, e, f + u);
      for (const o of sc().obiekty?.(t) || []) o.rys();
      g.restore();
    }
  }
  var skala = (y) => sc().skala(y);
  function postac() {
    if (film || sc().bezPostaci || S.siedzi) return;
    const mowi = mowa && mowa.kto === "ja" && Math.floor(performance.now() / 260) % 5 < 3, kl = cel ? 1 + Math.floor(dyst * 8) % 8 : mowi ? 9 : 0;
    rysujDetektywa(g, { det: img.det, male: img.detMale, duzy: img.detBiuro }, S.x, S.y, skala(S.y), S.kier, kl);
  }
  var krople = Array.from({ length: 70 }, () => ({ x: Math.random() * 340, y: Math.random() * SH, v: 190 + Math.random() * 170 }));
  function deszcz(dt) {
    if (!RUCH) return;
    for (const d of krople) {
      d.y += d.v * dt;
      d.x -= d.v * dt * 0.12;
      if (d.y > SH) {
        d.y = -8;
        d.x = Math.random() * 340;
      }
      g.fillStyle = d.v > 290 ? "rgba(150,215,225,.5)" : "rgba(110,150,190,.35)";
      const l = d.v > 290 ? 6 : 4;
      for (let i = 0; i < l; i++) g.fillRect(Math.round(d.x - i * -0.12), Math.round(d.y) - i, 1, 1);
    }
  }
  var POLE = (i) => [2 + i % 3 * 58, 233 + Math.floor(i / 3) * 17, 57, 16];
  var SLOT = (i) => [191 + i % 4 * 32, 233 + Math.floor(i / 4) * 26, 30, 25];
  function panel() {
    g.fillStyle = K.tlo;
    g.fillRect(0, SH, W, H - SH);
    if (przelot) return;
    if (opcje) {
      opcje.forEach((o, i) => o.r || pisz(o.l, 5, SH - 2 + i * 15, pod === o ? K.zloto : K.mieta));
      return;
    }
    if (przygaszone) {
      przygaszone.forEach((l, i) => pisz(l, 5, SH - 2 + i * 15, K.szary));
      return;
    }
    if (napis) {
      pisz(napis[0], 160, 226, K.jasna, { srodek: true });
      pisz(napis[1], 160, 246, napis[2] ? K.zloto : "#ff7bb0", { srodek: true });
      return;
    }
    if (!zajete) ostatnie = zdanie();
    pisz(ostatnie, 160, SH - 4, pierwszy ? K.zloto : K.jasna, { srodek: true });
    CZ.forEach(([id, n], i) => {
      const [x, y, w, h] = POLE(i), a = czas === id, p = !a && sugestia() === id;
      ramka(x, y, w, h, a ? K.wybrane : K.pole);
      pisz(n, x + w / 2 + 1, y - 3, a ? K.zloto : p ? "#a5f5ee" : K.mieta, { srodek: true });
    });
    const gora2 = przewin > 0, dol = S.rzeczy.length > przewin + 8;
    for (const [y, s, on] of [
      [233, 1, gora2],
      [259, -1, dol]
    ]) {
      g.fillStyle = K.pole;
      g.fillRect(177, y, 12, 25);
      g.fillStyle = on ? K.mieta : K.szary;
      for (let i = 0; i < 5; i++) g.fillRect(183 - i - 1, y + (s > 0 ? 5 + i : 19 - i), 2 * i + 2, 1);
      g.fillRect(181, y + (s > 0 ? 10 : 6), 4, 9);
    }
    for (let i = 0; i < 8; i++) {
      const [x, y, w, h] = SLOT(i), id = S.rzeczy[przewin + i];
      ramka(x, y, w, h, id && pierwszy === id ? K.wybrane : K.slot);
      if (id && jest("ikony")) g.drawImage(img.ikony, T.RZECZY[id].i * 28, 0, 28, 22, x + 1, y + 2, 28, 22);
    }
  }
  function dymek() {
    if (!mowa) return;
    const o = T.OSOBY[mowa.kto], ja2 = mowa.kto === "ja" && !film, m = mowa.gdzie || (ja2 ? (S.siedzi || sc().bezPostaci) && sc().glos || [S.x, S.y - WZROST * skala(S.y)] : o.p || [160, 90]), p = [m[0] - naBok(), m[1]];
    const w = lam(mowa.t, 176), sz = Math.max(...w.map((t) => szer(t))), h = w.length * 14, x = Math.max(sz / 2 + 4, Math.min(W - sz / 2 - 4, p[0])), y = Math.max(1, p[1] - h - 5);
    w.forEach((t, i) => pisz(t, x, y + i * 14, o.kolor || "#fff", { srodek: true, obrys: true }));
  }
  function rysuj(t, dt) {
    g.imageSmoothingEnabled = false;
    g.fillStyle = "#0a0614";
    g.fillRect(0, 0, W, H);
    if (film) {
      const k = Math.min(film.n - 1, Math.floor(film.k));
      g.drawImage(img.maszyna, k % 8 * 320, Math.floor(k / 8) * 216, 320, 212, 0, 0, 320, 212);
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
        for (const o of za.filter((o2) => o2.y <= S.y)) o.rys();
        postac();
        for (const o of za.filter((o2) => o2.y > S.y)) o.rys();
      }
      g.restore();
      if (sc().deszcz) deszcz(dt);
    }
    if (pokaz && S.gra && !zajete)
      for (const m of miejscaTu()) {
        const [X, y, w, h] = m.r, x = X - naBok();
        g.fillStyle = K.zloto;
        for (const [a, b, c, d] of [
          [x, y, 4, 1],
          [x, y, 1, 4],
          [x + w - 4, y, 4, 1],
          [x + w - 1, y, 1, 4],
          [x, y + h - 1, 4, 1],
          [x, y + h - 4, 1, 4],
          [x + w - 4, y + h - 1, 4, 1],
          [x + w - 1, y + h - 4, 1, 4]
        ])
          g.fillRect(a, b, c, d);
      }
    if (tester && !film) widokTestera();
    if (karta) {
      g.fillStyle = "rgba(10,6,20,.62)";
      g.fillRect(0, 0, W, SH);
      ekran();
      g.fillStyle = K.tlo;
      g.fillRect(0, SH, W, H - SH);
      if (karta === "tytul")
        lam(
          "Wybierz czasownik, a potem miejsce lub przedmiot. Sam klik to spacer. Prawy przycisk albo podwójny klik robi to, co oczywiste.",
          308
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
  function duzy(t, y, skok, kolor) {
    const o = litery(t, kolor, { obrys: true });
    g.drawImage(o, Math.round(160 - o.width * skok / 2), y, o.width * skok, o.height * skok);
  }
  function ekran() {
    if (karta === "tytul") {
      duzy("PRZEDMURZE", 46, 3, "#ff78d6");
      pisz("scena testowa, fabuła zastępcza", 160, 104, K.jasna, { srodek: true, obrys: true });
    } else {
      duzy("Sprawa zamknięta", 26, 2, "#ff78d6");
      lam(kartaT, 280).forEach((l, i) => pisz(l, 160, 70 + i * 14, "#ece6f7", { srodek: true, obrys: true }));
    }
    const [x, y, w, h] = PRZYCISK;
    ramka(x, y, w, h, K.wybrane);
    pisz(karta === "tytul" ? "Zejdź na ulicę" : "Jeszcze raz", x + w / 2, y + 3, K.zloto, { srodek: true });
  }
  var PRZYCISK = [104, 150, 112, 25];
  function widokTestera() {
    g.save();
    g.translate(-naBok(), 0);
    g.fillStyle = "rgba(112,236,224,.16)";
    g.beginPath();
    sc().podloga.forEach((p) => g.lineTo(...p));
    g.closePath();
    for (const o of sc().przeszkody || []) {
      o.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p));
      g.closePath();
    }
    g.fill("evenodd");
    for (const m of miejscaTu()) {
      g.strokeStyle = "#ff78d6";
      g.lineWidth = 1;
      g.strokeRect(m.r[0] + 0.5, m.r[1] + 0.5, m.r[2] - 1, m.r[3] - 1);
      if (m.stan) {
        g.fillStyle = K.zloto;
        g.fillRect(m.stan[0] - 1, m.stan[1] - 1, 3, 3);
      }
    }
    g.restore();
    pisz(`x${S.x.toFixed(0)} y${S.y.toFixed(0)} ${S.kier} ${fps.toFixed(0)}fps`, 2, 0, "#fff", { obrys: true });
    lam("flagi: " + (Object.keys(S.flagi).join(", ") || "brak"), 312).forEach((l, i) => pisz(l, 2, 14 + i * 14, "#fff", { obrys: true }));
  }
  var krokDo = (x, y) => new Promise((r) => {
    cel = {
      x,
      y,
      ok: (v) => {
        cel = null;
        r(v);
      }
    };
  });
  async function idz(x, y) {
    if (sc().bezPostaci) return true;
    if (cel) cel.ok(false);
    for (const p of trasa(sc(), [S.x, S.y], [x, y])) if (!await krokDo(...p)) return false;
    return true;
  }
  var krok = 0;
  function ruch(dt) {
    if (!cel) return;
    const k = skala(S.y), dx = cel.x - S.x, dy = (cel.y - S.y) / 0.45, d = Math.hypot(dx, dy), v = 74 * Math.max(0.35, k) * dt;
    if (d <= v || d < 0.5) {
      S.x = cel.x;
      S.y = cel.y;
      cel.ok(true);
      if (!cel) dyst = 0;
      return;
    }
    S.kier = Math.abs(dx) > Math.abs(dy) * 0.6 ? dx > 0 ? "prawo" : "lewo" : dy > 0 ? "przod" : "tyl";
    S.x += dx / d * v;
    S.y += dy / d * v * 0.45;
    dyst += v / (52 * k);
    const kr = Math.floor(dyst * 2);
    if (kr !== krok) {
      krok = kr;
      tup(skala(S.y));
    }
  }
  function powiedz(kto, t, gdzie) {
    $("glos").textContent = t;
    mowa = { kto, t, gdzie };
    return new Promise((r) => {
      const koniec2 = () => {
        clearTimeout(z);
        pomin = null;
        mowa = null;
        r();
      }, z = setTimeout(koniec2, 1300 + t.length * 55);
      pomin = koniec2;
    });
  }
  var ja = (t) => powiedz("ja", t);
  var czekaj = (ms) => new Promise((r) => setTimeout(r, ms));
  var czekajKlik = (ms) => new Promise((r) => {
    const koniec2 = (caly) => {
      clearTimeout(z);
      pomin = null;
      r(caly);
    }, z = setTimeout(() => koniec2(true), ms);
    pomin = () => koniec2(false);
  });
  var zaslon = (v) => {
    czarno = v;
  };
  async function sciemnij(n) {
    for (let i = 1; i <= n; i++) {
      czarno = i / n;
      await czekaj(45);
    }
  }
  async function rozjasnij(n) {
    for (let i = n - 1; i >= 0; i--) {
      czarno = i / n;
      await czekaj(45);
    }
  }
  function wybierz(lista, pola = []) {
    return new Promise((r) => {
      opcje = [...lista.map((l) => ({ l })), ...pola].map((o, i) => ({
        ...o,
        wybor: () => {
          opcje = null;
          przygaszone = trzyma ? lista : null;
          pod = null;
          przyciski();
          r(i);
        }
      }));
      przyciski();
    });
  }
  var trzymajOpcje = (v) => {
    trzyma = v;
    przygaszone = null;
  };
  var wskazana = () => pod?.l;
  async function test(nazwa2, cecha, prog) {
    const [a, b] = gra.kosci.length > 1 ? gra.kosci.splice(0, 2) : [0, 0].map(() => 1 + Math.floor(Math.random() * 6)), ok = a + b + cecha >= prog;
    napis = [`${nazwa2} ${cecha} + rzut ${a} i ${b} = ${a + b + cecha}`, `Potrzeba ${prog}. ${ok ? "Udało się!" : "Klapa."}`, ok];
    $("glos").textContent = napis.join(". ");
    await new Promise((r) => {
      const k = () => {
        clearTimeout(z);
        pomin = null;
        r();
      }, z = setTimeout(k, 2600);
      pomin = k;
    });
    napis = null;
    return ok;
  }
  var ma = (id) => S.rzeczy.includes(id);
  function daj(id) {
    if (!ma(id)) {
      S.rzeczy.push(id);
      brzdek();
    }
    przewin = Math.max(0, Math.ceil(S.rzeczy.length / 4) * 4 - 8);
    przyciski();
  }
  function zabierz(id) {
    S.rzeczy = S.rzeczy.filter((x) => x !== id);
    przewin = Math.max(0, Math.min(przewin, Math.ceil(S.rzeczy.length / 4) * 4 - 8));
    przyciski();
  }
  async function zmienScene(scena, x, y, kier, zGory = 0) {
    const w = T.SCENY[scena].wejscie;
    x ?? (x = w.p[0]);
    y ?? (y = w.p[1]);
    kier ?? (kier = w.kier);
    if (czarno < 1) await sciemnij(6);
    Object.assign(S, { scena, x, y, kier });
    kamera = zGory;
    kameraNa(null);
    przyciski();
    nastroj(tloDzwieku());
    await rozjasnij(6);
  }
  var wejscieSceny = () => sc().wejscie.p;
  var TYLEM = { przod: "tyl", tyl: "przod", lewo: "prawo", prawo: "lewo" };
  async function przejdz(id, przy, kier) {
    const s = T.SCENY[id];
    if (!s) return ja(`Tam nic nie ma. Dosłownie: brakuje sceny „${id}”.`);
    const pierwszy2 = !S.byl.includes(id), m = przy && s.miejsca.find((m2) => m2.id === przy);
    if (pierwszy2) S.byl.push(id);
    if (m) return zmienScene(id, ...naPodloge(s, ...punktPrzy(m)), kier || m.kier && TYLEM[m.kier]);
    if (s.wchodzi) return s.wchodzi();
    const zGory = pierwszy2 && s.zjazd ? 1 : 0;
    await zmienScene(id, void 0, void 0, kier, zGory);
    if (zGory) await zjazd();
  }
  var zacznijFilm = () => {
    film = { k: 0, n: 62, do: 0, v: 0, ok: null };
  };
  var koniecFilmu = () => {
    film = null;
  };
  var graj = (od, dokad, naSek = 6.25) => new Promise((ok) => {
    film = { k: od, n: 62, do: dokad, v: RUCH ? naSek : 60, ok };
  });
  function zdanie() {
    const o = pod, f = pod?.f;
    if (czas === "idz" && sc().bezPostaci && !(o && "wyjscie" in o)) return f ? zCzas(sugestia(), f) : "Wybierz, co obejrzeć z bliska";
    if (czas === "idz") return f ? `Idź do ${f.d}` : "Idź";
    if (pierwszy) {
      const p = T.RZECZY[pierwszy].f, z = f && o?.id !== pierwszy ? f : null;
      return czas === "daj" ? `Daj ${p.b} ${z ? z.c : "…"}` : `Użyj ${p.d} ${z ? z.n : "z…"}`;
    }
    return zCzas(czas, f);
  }
  var zCzas = (v, f) => NAZWA[v] + (f ? " " + f[v === "uzyj" || v === "mow" ? "d" : "b"] : "");
  var sugestia = () => czas === "idz" && pod && pod.f ? pod.domysl || "obejrzyj" : null;
  function wybierzCzas(id) {
    if (zajete || karta) return;
    czas = czas === id && !pierwszy ? "idz" : id;
    pierwszy = null;
    klikniecie();
    przyciski();
  }
  var reset = () => {
    czas = "idz";
    pierwszy = null;
  };
  async function akcja(f) {
    if (zajete) return;
    zajete = true;
    pod = null;
    przyciski();
    try {
      await f();
    } finally {
      zajete = false;
      opcje = null;
      trzymajOpcje(false);
      reset();
      przyciski();
    }
  }
  var odmowa = (v) => {
    const l = T.ODMOWY[v];
    return powiedz("ja", l[Math.floor(Math.random() * l.length)]);
  };
  async function klikRzecz(id, prawy = false) {
    if (zajete) return;
    const r = T.RZECZY[id];
    if (prawy || czas === "idz") return akcja(() => powiedz("ja", r.opis));
    if ((czas === "daj" || czas === "uzyj") && !pierwszy) {
      pierwszy = id;
      klikniecie();
      return przyciski();
    }
    if (pierwszy) {
      const a = pierwszy;
      return akcja(async () => {
        if (a === id) return powiedz("ja", "Sam ze sobą? Filozofia.");
        const f = T.LACZENIA[`${a}+${id}`] || T.LACZENIA[`${id}+${a}`];
        return f ? f() : odmowa("uzyj");
      });
    }
    if (czas === "obejrzyj") return akcja(() => powiedz("ja", r.opis));
    const v = czas;
    return akcja(() => v === "wez" ? powiedz("ja", "Już to mam. Taki jestem szybki.") : odmowa(v));
  }
  var punktPrzy = (m) => m.stan || [m.r[0] + m.r[2] / 2, m.r[1] + m.r[3]];
  async function klikMiejsce(m, domyslnie = false) {
    if (zajete) return;
    if (sc().bezPostaci && czas === "idz" && !m.wyjscie) domyslnie = true;
    let v = domyslnie ? m.domysl || "obejrzyj" : czas;
    const z = domyslnie ? null : pierwszy;
    if (v === "daj" && !z) {
      reset();
      return akcja(() => powiedz("ja", "Najpierw muszę mieć coś do oddania."));
    }
    if (domyslnie) reset();
    if (v === "obejrzyj") {
      if (cel) cel.ok(false);
      return akcja(() => m.obejrzyj ? m.obejrzyj() : odmowa(v));
    }
    if (!await idz(...punktPrzy(m))) return;
    if (m.kier) S.kier = m.kier;
    if (zajete) return;
    if (v === "idz") {
      if (m.wyjscie) return akcja(m.wyjscie);
      return;
    }
    akcja(async () => {
      if (z) {
        const f2 = m.rzecz && m.rzecz[z];
        if (f2 && await f2(v) !== false) return;
        return odmowa(m.osoba && v === "daj" ? "daj" : "uzyj");
      }
      const f = m[v];
      return f ? f() : odmowa(v === "mow" && m.osoba ? "osoba" : v);
    });
  }
  var miejscaTu = () => sc().miejsca.filter((m) => !m.gdy || m.gdy());
  var ostatni = [void 0, 0];
  function guzik(r, nazwa2, f, co, prawy) {
    const b = document.createElement("button");
    b.setAttribute("aria-label", nazwa2);
    b.style.cssText = `left:${r[0] / W * 100}%;top:${r[1] / H * 100}%;width:${r[2] / W * 100}%;height:${r[3] / H * 100}%`;
    b.onclick = (e) => {
      e.stopPropagation();
      if (pomin) return pomin();
      const n = performance.now(), dwa = prawy && ostatni[0] === co && n - ostatni[1] < 380;
      ostatni = [co, n];
      if (dwa) prawy();
      else f();
    };
    b.oncontextmenu = (e) => {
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
    const f = document.activeElement && ui.contains(document.activeElement) ? document.activeElement.getAttribute("aria-label") : null;
    ui.textContent = "";
    przesuwne.length = 0;
    if (karta) {
      guzik(PRZYCISK, karta === "tytul" ? "Zejdź na ulicę" : "Jeszcze raz", zacznij);
      return;
    }
    if (opcje) {
      opcje.forEach((o, i) => guzik(o.r || [2, SH + 1 + i * 15, 316, 15], o.l, o.wybor, o));
      ui.firstChild.focus({ preventScroll: true });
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
        }
      );
      przesuwne.push([b, m.r[0]]);
    }
    CZ.forEach(([id, n], i) => guzik(POLE(i), n, () => wybierzCzas(id)).setAttribute("aria-pressed", String(czas === id)));
    guzik([177, 233, 12, 25], "Przewiń ekwipunek w górę", () => {
      przewin = Math.max(0, przewin - 4);
      przyciski();
    });
    guzik([177, 259, 12, 25], "Przewiń ekwipunek w dół", () => {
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
        () => klikRzecz(id, true)
      );
    });
    if (f) {
      const b = [...ui.children].find((b2) => b2.getAttribute("aria-label") === f);
      if (b) b.focus({ preventScroll: true });
    }
  }
  root.addEventListener("click", (e) => {
    if (karta) return;
    if (pomin) return pomin();
    if (zajete) return;
    const r = root.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (y > SH) return;
    if (pierwszy || czas !== "idz") {
      reset();
      przyciski();
    }
    idz(x + naBok(), y);
  });
  root.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (!zajete) {
      reset();
      if (!karta) przyciski();
    }
  });
  function koniec(t) {
    karta = "koniec";
    kartaT = t;
    $("glos").textContent = t;
    przyciski();
  }
  function zacznij() {
    if (!jestDzwiek()) {
      $("audio").setAttribute("aria-pressed", "true");
      try {
        dzwiek(true, tloDzwieku());
      } catch (e) {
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
    const d = devicePixelRatio || 1, w = document.documentElement.clientWidth, h = Math.max(284, innerHeight - $("pasek").offsetHeight - 4), n = Math.floor(Math.min(w * d / W, h * d / H)), s = n >= 1 && w >= 600 ? n / d : Math.min(w / W, h / H);
    root.style.width = Math.min(w, W * s) + "px";
    root.style.height = Math.min(w, W * s) * H / W + "px";
  }
  function zacznijOd(id) {
    zaslon(1);
    akcja(() => przejdz(id));
  }
  function uruchom(tresc, dane) {
    T = tresc;
    const prz = (id, f) => $(id).onclick = () => {
      const v = $(id).getAttribute("aria-pressed") !== "true";
      $(id).setAttribute("aria-pressed", String(v));
      f(v);
    };
    prz("hot", (v) => pokaz = v);
    prz("tester", (v) => tester = v);
    prz("audio", (v) => dzwiek(v, tloDzwieku()));
    $("od").onclick = () => {
      if (!zajete) {
        S = nowyStan();
        kamera = 1;
        przelot = { k: 0 };
        karta = "tytul";
        przyciski();
      }
    };
    addEventListener("resize", rozmiar);
    rozmiar();
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Escape" || e.key === ".") {
        if (pomin) pomin();
        else if (!zajete && !karta) {
          reset();
          przyciski();
        }
        return;
      }
      const i = KLAW.indexOf(e.key.toLowerCase());
      if (i >= 0 && !opcje) wybierzCzas(CZ[i][0]);
      if (e.key === "h") $("hot").click();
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
    (function petla(n) {
      requestAnimationFrame(petla);
      const dt = Math.min(0.05, Math.max(0, (n - p) / 1e3));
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
      if (sc().rysowana || obraz(S.scena)) rysuj(n / 1e3, dt);
    })(p);
  }

  // gra/src/odmiana.ts
  var f4 = (b, d, c, n) => ({ b, d, c, n });

  // gra/src/rzeczy.ts
  var RZECZY = {
    notatka: { i: 0, n: "Notatka", f: f4("notatkę", "notatki", "notatce", "z notatką"), opis: "„Kod do skrzynki w klinice: 0000”. Zapisałem, żeby nie zapomnieć." },
    lupa: { i: 1, n: "Lupa", f: f4("lupę", "lupy", "lupie", "z lupą"), opis: "Lupa. Powiększa problemy." },
    przepustka: { i: 2, n: "Przepustka", f: f4("przepustkę", "przepustki", "przepustce", "z przepustką"), get opis() {
      return F().skan ? "Aktywna. Według systemu jestem psem, rasa mieszana." : "Przepustka za mur. „NOT ACTIVE. SCAN HOLDER.” Czyli najpierw skan.";
    } },
    zapalniczka: { i: 3, n: "Zapalniczka", f: f4("zapalniczkę", "zapalniczki", "zapalniczce", "z zapalniczką"), opis: "Zapalniczka. Rzuciłem palenie. Ona o tym nie wie." },
    kubek: { i: 5, n: "Kubek kawy", f: f4("kubek kawy", "kubka kawy", "kubkowi kawy", "z kubkiem kawy"), opis: "Zimna kawa z podłogi kliniki. Piłem gorszą." },
    chip: { i: 6, n: "Spalony chip", f: f4("spalony chip", "spalonego chipu", "spalonemu chipowi", "ze spalonym chipem"), opis: "Pachnie jak tost i czyjeś zmarnowane marzenia." },
    zeton: { i: 7, n: "Żeton", f: f4("żeton", "żetonu", "żetonowi", "z żetonem"), opis: "Waluta Przedmurza. Nic niewarta, ale wszyscy się zgadzają, że ile." },
    makaron: { i: 8, n: "Smutny makaron", f: f4("smutny makaron", "smutnego makaronu", "smutnemu makaronowi", "ze smutnym makaronem"), opis: "Jedna kluska leży twarzą w dół." }
  };
  var LACZENIA = {
    "zapalniczka+notatka": () => ja("Palenie dowodów. Wróciłyby dawne czasy."),
    "zapalniczka+kubek": () => ja("Podgrzana smakowałaby bardziej jak podłoga."),
    "zapalniczka+makaron": () => ja("On już swoje wycierpiał."),
    "lupa+chip": () => ja("W powiększeniu jest spalony jeszcze bardziej."),
    "lupa+przepustka": () => ja("Drobny druk: „Holder must be alive”. Zawsze jakiś haczyk.")
  };

  // gra/src/odmowy.ts
  var ODMOWY = {
    daj: ["Nie chce. Rozumiem to.", "Zachowam to dla kogoś, kto doceni."],
    wez: ["Nie zmieści się pod płaszczem.", "To już czyjeś. Chyba nawet przykręcone."],
    uzyj: ["To nie zadziała.", "Nie. I dobrze wiesz, że nie.", "Nawet w tym mieście obowiązują jakieś prawa fizyki."],
    otworz: ["Tego się nie otwiera.", "Zamknięte. Jak większość spraw w tym mieście."],
    obejrzyj: ["Widziałem już gorsze."],
    pchnij: ["Pcham. Ono się nie przejmuje.", "Mój kręgosłup złożył sprzeciw."],
    zamknij: ["Już jest zamknięte. Miło, choć raz.", "Nie ma czego zamykać."],
    mow: ["Rozmawiałem już z gorszymi słuchaczami.", "Milczy. Typowy świadek."],
    osoba: ["Nie mamy o czym rozmawiać."],
    ciagnij: ["Ciągnę. Nic. Jak moja kariera.", "Nie puszcza."]
  };

  // gra/src/osoby.ts
  var OSOBY = {
    ja: { kolor: "#ffd98a" },
    pani: { kolor: "#8df0f0", p: [198, 106] },
    typ: { kolor: "#cfd2f2", p: [114, 106] },
    pies: { kolor: "#f0a878", p: [216, 136] },
    klient: { kolor: "#ffd66e", p: [231, 99] },
    kucharz: { kolor: "#ffe066", p: [270, 76] },
    lombard: { kolor: "#ff9edb", p: [130, 80] },
    recepcjonista: { kolor: "#9ff0c8", p: [124, 74] },
    maszyna: { kolor: "#70ece0", p: [100, 62] }
  };

  // gra/src/sceny/biuro.ts
  async function wchodzi() {
    await zmienScene("biuro");
    if (!F().biuro) {
      F().biuro = 1;
      await ja("Biuro. Dom z dala od domu. Domu nie mam, więc po prostu dom.");
      await ja("Ktoś siedzi w fotelu. Drzwi były zamknięte. Chyba.");
    }
  }
  var doKomputera = () => przejdz("komputer");
  var siadaj = async (v) => {
    await sciemnij(4);
    S.siedzi = v;
    if (v) kameraNa(178);
    else {
      S.x = 160;
      S.y = 187;
      S.kier = "przod";
      kameraNa(null);
    }
    await rozjasnij(4);
  };
  async function rozmowa() {
    await siadaj(1);
    await powiedz("klient", F().klient ? "Znowu ja. Nadal zastępczy." : "Dzień dobry. Jestem klientem zastępczym.");
    if (!F().klient) await ja("Ten prawdziwy się spóźnia?");
    F().klient = 1;
    for (; ; ) {
      const w = await wybierz(["Z czym pan przychodzi?", "Jak pan tu wszedł?", "Czemu nie ma pan twarzy?", "Odezwę się. (wstań)"]);
      if (w === 0) {
        await ja("Z czym pan przychodzi?");
        await powiedz("klient", "Ze sprawą. Nikt jej jeszcze nie napisał.");
        await ja("Czyli bez dowodów. Moja specjalność.");
      }
      if (w === 1) {
        await ja("Jak pan tu wszedł?");
        await powiedz("klient", "Drzwiami. Były tylko narysowane.");
        await ja("Muszę pogadać z administracją.");
      }
      if (w === 2) {
        await ja("Czemu nie ma pan twarzy?");
        await powiedz("klient", "Czekam na grafika.");
        await ja("Kto nie czeka.");
      }
      if (w === 3) {
        await ja("Odezwę się.");
        await powiedz("klient", "Posiedzę. I tak nie mam animacji chodzenia.");
        return siadaj(0);
      }
    }
  }
  var biuro = {
    wchodzi,
    glos: [116, 97],
    tlo(t) {
      g.drawImage(img.biuro, 0, 0);
      if (RUCH) {
        if (Math.sin(t * 1.1) + Math.sin(t * 2.7 + 2) > 1.55 && Math.sin(t * 38) > 0) {
          g.fillStyle = "rgba(16,8,34,.5)";
          g.fillRect(131, 39, 36, 73);
        }
        g.fillStyle = `rgba(190,255,200,${0.05 + 0.04 * Math.sin(t * 5)})`;
        g.fillRect(318, 103, 21, 17);
        g.fillStyle = "rgba(8,60,24,.4)";
        g.fillRect(318, 103 + Math.floor(t * 7) % 17, 21, 1);
        const k = t * 0.8 % 1;
        if (k < 0.55) {
          g.fillStyle = "#9fd8f0";
          g.fillRect(358, 34 + Math.round((k / 0.55) ** 2 * 128), 1, 3);
        }
      }
    },
    obiekty: () => {
      const mowi = (kto) => mowa && mowa.kto === kto && Math.floor(performance.now() / 260) % 5 < 3;
      const o = [{ y: 206, rys() {
        g.drawImage(img.biuroPrzod, 0, 0);
        if (S.siedzi) g.drawImage(img.siedza, mowi("ja") ? 80 : 0, 0, 80, 120, 90, 90, 80, 120);
        g.save();
        g.translate(271, 90);
        g.scale(-1, 1);
        g.drawImage(img.siedza, mowi("klient") || !mowa && RUCH && Math.sin(performance.now() / 900) > 0.2 ? 240 : 160, 0, 80, 120, 0, 0, 80, 120);
        g.restore();
        g.drawImage(img.biuroOparcia, 0, 0);
      } }];
      return jest("biuroPrzod") && jest("biuroOparcia") && jest("siedza") ? o : [];
    },
    miejsca: {
      "biurko": { uzyj: doKomputera },
      "komputer": { uzyj: doKomputera, otworz: doKomputera },
      "moj-fotel": { uzyj: rozmowa },
      "klient": { mow: rozmowa, pchnij: () => powiedz("klient", "Proszę nie. Jestem tylko tymczasowo.") }
    }
  };

  // gra/src/sceny/klinika.ts
  async function wchodzi2() {
    await zmienScene("klinika");
    if (!F().klinika) {
      F().klinika = 1;
      await ja(F().prad ? "Klinika." : "Klinika uliczna. Leczą wszystko. Czasem nawet to, z czym przyszedłeś.");
    }
  }
  var wlacz = async () => {
    if (F().prad) return ja("Działa. Nie będę kusił losu.");
    if (!F().kod) {
      await ja("Skrzynka z prądem. Klawiatura prosi o cztery cyfry.");
      await ja("Ktoś to musiał montować. I ktoś pamięta kod.");
      return;
    }
    for (let i = 0; i < 4; i++) {
      ton(700, 0.08);
      await czekaj(170);
    }
    F().prad = 1;
    ton(60, 1.2, 0.12, "sawtooth", 240);
    await ja("Zero, zero, zero, zero. Zabezpieczenie godne tego miasta.");
    await powiedz("maszyna", "HELLO, PATIENT.");
  };
  var wjazd = async () => {
    if (!F().prad) return ja("Śpi. Gdzieś musi być prąd.");
    const w = await wybierz(["Połóż się. Co złego może się stać?", "Jednak nie."]);
    if (w) return ja("Zdrowy rozsądek. Rzadko się odzywa.");
    await sciemnij(5);
    zacznijFilm();
    await rozjasnij(5);
    await powiedz("ja", "Tylko pięć minut, mówili…", [190, 78]);
    ton(90, 4, 0.06, "sawtooth", 300);
    await graj(0, 26);
    await powiedz("maszyna", "SCANNING…");
    ton(200, 3, 0.06, "sine", 1400);
    await graj(26, 43);
    ton(300, 3, 0.05, "sawtooth", 80);
    await graj(43, 61);
    if (F().skan || !ma("przepustka")) await powiedz("ja", "Czuję się świetnie! Tylko… kto to ja?", [190, 78]);
    else {
      F().skan = 1;
      await powiedz("maszyna", "HOLDER: DOG, MIXED BREED. PASS ACTIVE.");
      await powiedz("ja", "Czuję się świetnie! Tylko… kto to ja?", [190, 78]);
    }
    await sciemnij(5);
    koniecFilmu();
    S.x = 262;
    S.y = 208;
    S.kier = "lewo";
    await rozjasnij(5);
    if (F().skan && !F().skan2) {
      F().skan2 = 1;
      await ja("Przepustka działa. W systemie figuruję jako pies. Bywałem gorzej opisywany.");
    }
  };
  var klinika = {
    wchodzi: wchodzi2,
    tlo(t) {
      g.drawImage(F().prad ? img.klinika : img.klinikaOff, 0, 0);
      if (!F().kubek && jest("kubek")) g.drawImage(img.kubek, 106, 172);
      if (F().prad && RUCH) {
        g.fillStyle = `rgba(112,236,224,${0.05 + 0.05 * Math.sin(t * 2)})`;
        for (let y = -21; y < 16; y++) {
          const w = Math.round(18 * Math.sqrt(1 - (y / 22) ** 2));
          g.fillRect(95 - w, 97 + y, 2 * w, 1);
        }
        g.fillStyle = "rgba(180,255,250,.18)";
        g.fillRect(80, 6 + Math.floor(t * 9) % 36, 32, 1);
      }
    },
    miejsca: {
      "monitory": { obejrzyj: () => ja(F().prad ? "Pełno wykresów. Wszystkie w dół. Czyli standard." : "Ciemne. Nawet monitory mają tu wolne.") },
      "podejrzana-maszyna": { uzyj: wjazd, mow: async () => {
        await ja("Dzień dobry.");
        if (F().prad) await powiedz("maszyna", "PLEASE LIE DOWN.");
        else await ja("Nieprzytomna. Znam ten stan.");
      }, rzecz: { przepustka: () => ja("Szczeliny brak. „Scan holder”. Chce posiadacza, nie papieru.") } },
      "lezanka": { uzyj: wjazd },
      "kubek": { gdy: () => !F().kubek, wez: async () => {
        F().kubek = 1;
        daj("kubek");
        await ja("Dowód rzeczowy. Albo śniadanie.");
      } },
      "skrzynka-z-pradem": { obejrzyj: () => ja(F().prad ? "Świeci. Wszystko pod kontrolą, tylko nie moją." : "Skrzynka z klawiaturą. Cztery cyfry dzielą mnie od prądu."), otworz: wlacz, uzyj: wlacz, pchnij: wlacz, rzecz: { notatka: wlacz, zapalniczka: () => ja("Ogień i prąd. Klasyka ostatnich słów.") } },
      "szafka": { otworz: async () => {
        if (F().szafka) return ja("Już otwarta. Nadal rozczarowuje.");
        F().szafka = 1;
        await ja("Pusto. Nawet kurz miał lepsze plany.");
      }, zamknij: async () => {
        if (!F().szafka) return ja("Jest zamknięta.");
        F().szafka = 0;
        await ja("Zamknięte. Porządek musi być.");
      } }
    }
  };

  // gra/src/terminal.ts
  var NAJAZD = 11;
  var BIURKO = { x: 109, y: 47, dx: 6, dy: 9, wierszy: 8, szklo: [160, 84, 63, 47] };
  var ZBLIZENIE = { x: 51, y: 30, dx: 7, dy: 16, wierszy: 9, szklo: [160, 108, 126, 95] };
  var wiersze = ["READY.", "> "];
  var klatka = 0;
  var obraz2 = null;
  var blysk = null;
  var LITERY = "000000000000005F00000007000700147F147F14242A7F2A12231308646236495620500008070300001C2241000041221C002A1C7F1C2A08083E080800807030000808080808000060600020100804023E5149453E00427F400072494949462141494D331814127F1027454545393C4A49493141211109073649494936464949291E0000140000004034000000081422411414141414004122140802015909063E415D594E7C1211127C7F494949363E414141227F4141413E7F494949417F090909013E414151737F0808087F00417F41002040413F017F081422417F404040407F021C027F7F0408107F3E4141413E7F090909063E4151215E7F09192946264949493203017F01033F4040403F1F2040201F3F4038403F631408146303047804036159494D43007F4141410204081020004141417F04020102044040404040";
  var pamiec2 = /* @__PURE__ */ new Map();
  function litera(c, duza) {
    const klucz = c + duza, gotowa = pamiec2.get(klucz);
    if (gotowa) return gotowa;
    const o = document.createElement("canvas"), q = o.getContext("2d"), nr = c.charCodeAt(0) - 32, k = duza ? 2 : 1, rzadka = duza && "MW".includes(c);
    o.width = 9;
    o.height = 20;
    const rysuj3 = (dx, dy) => {
      for (let x = 0; x < 5; x++) {
        const kol = parseInt(LITERY.slice((nr * 5 + x) * 2, (nr * 5 + x) * 2 + 2) || "0", 16);
        for (let y = 0; y < 8; y++) if (kol >> y & 1) q.fillRect(1 + x + dx + (rzadka && x > 2 ? 1 : 0), 1 + y * k + dy, rzadka && x !== 2 ? 1 : k, k);
      }
    };
    q.fillStyle = "rgba(70,255,150,.13)";
    for (const [a, b] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ])
      rysuj3(a, b);
    q.fillStyle = "#7dffa6";
    rysuj3(0, 0);
    pamiec2.set(klucz, o);
    return o;
  }
  var napisz = (t, x, y, duzy2 = false) => [...t].forEach((c, i) => c !== " " && g.drawImage(litera(c, duzy2), x + i * (duzy2 ? 7 : 6) - 1, y - 1));
  var pokazObraz = (f) => {
    obraz2 = f;
  };
  var polSzer = ([, y0, a, b], y) => Math.round(a * (1 - Math.min(1, Math.abs((y - y0) / b)) ** 4.2) ** (1 / 4.2));
  function rysujKomputer(t) {
    g.drawImage(img.komputer, 0, 0);
    if (!F().ekran && blysk === null || !jest("komputerNajazd")) return;
    const v = klatka ? ZBLIZENIE : BIURKO, [cx, cy, , b] = v.szklo;
    if (blysk !== null && blysk < 1) {
      const h = Math.max(1, Math.round(b * Math.max(0, blysk * 2 - 1))), w = Math.min(1, blysk * 2);
      for (let y = cy - h; y < cy + h; y++) {
        const s = Math.round(polSzer(v.szklo, y) * w);
        g.fillStyle = Math.abs(y - cy) < 2 ? "#e4ffe9" : "#3f9a62";
        g.fillRect(cx - s, y, 2 * s, 1);
      }
      return;
    }
    g.drawImage(img.komputerNajazd, 0, klatka * SH, W, SH, 0, 0, W, SH);
    if (klatka && klatka < NAJAZD - 1) return;
    const widac = wiersze.slice(-v.wierszy);
    if (klatka && obraz2) obraz2();
    else widac.forEach((l, j) => napisz(l, v.x, v.y + j * v.dy, !!klatka));
    if (!(klatka && obraz2) && t % 1 < 0.55) {
      g.fillStyle = "#7dffa6";
      g.fillRect(v.x + widac[widac.length - 1].length * v.dx, v.y + (widac.length - 1) * v.dy, v.dx - 1, v.dy - 2);
    }
    const pas = RUCH ? cy - b + t * 26 % (2 * b + 40) - 20 : -99;
    for (let y = cy - b; y < cy + b; y++) {
      const s = polSzer(v.szklo, y);
      if (y % 2) {
        g.fillStyle = "rgba(2,16,9,.3)";
        g.fillRect(cx - s, y, 2 * s, 1);
      }
      if (Math.abs(y - pas) < 9) {
        g.fillStyle = "rgba(120,255,170,.06)";
        g.fillRect(cx - s, y, 2 * s, 1);
      }
    }
    if (RUCH && Math.sin(t * 31) + Math.sin(t * 7.3) > 1.7) {
      g.fillStyle = "rgba(140,255,180,.05)";
      for (let y = cy - b; y < cy + b; y++) g.fillRect(cx - polSzer(v.szklo, y), y, 2 * polSzer(v.szklo, y), 1);
    }
  }
  var wyczysc = () => {
    wiersze = [""];
  };
  async function wypisz(nowe, ms = 18) {
    let czeka = true;
    for (const l of nowe) {
      if (wiersze[wiersze.length - 1]) wiersze.push("");
      for (const c of l) {
        wiersze[wiersze.length - 1] += c;
        if (czeka && c !== " ") {
          ton(1500, 0.012, 8e-3);
          czeka = await czekajKlik(ms);
        }
      }
    }
  }
  async function wpisz(polecenie) {
    let czeka = true;
    for (const c of polecenie) {
      wiersze[wiersze.length - 1] += c;
      if (!czeka) continue;
      ton(420 + Math.random() * 160, 0.03, 0.025);
      czeka = await czekajKlik(70 + Math.random() * 60);
    }
    await czekajKlik(250);
  }
  var zacheta = () => {
    if (wiersze[wiersze.length - 1]) wiersze.push("");
    wiersze[wiersze.length - 1] = "> ";
  };
  async function stacja(ile = 7) {
    for (let i = 0; i < ile; i++) {
      ton(i % 3 ? 95 : 140, 0.07, 0.05, "sawtooth", 70);
      if (!await czekajKlik(110)) return;
    }
  }
  async function przejscie(ms, f) {
    const t0 = performance.now();
    for (; ; ) {
      const u = RUCH ? Math.min(1, (performance.now() - t0) / ms) : 1;
      f(u);
      if (u === 1 || !await czekajKlik(16)) break;
    }
    f(1);
  }
  async function zapal() {
    wyczysc();
    klatka = 0;
    ton(130, 0.07, 0.09, "square", 60);
    blysk = 0;
    await czekajKlik(220);
    ton(900, 0.7, 0.012, "sine", 5200);
    await przejscie(420, (u) => blysk = u);
    F().ekran = 1;
    blysk = null;
  }
  async function zgas() {
    ton(130, 0.07, 0.09, "square", 50);
    ton(3200, 0.35, 0.012, "sine", 300);
    F().ekran = 0;
    await przejscie(320, (u) => blysk = 1 - u);
    blysk = null;
  }
  var najedz = () => przejscie(900, (u) => klatka = Math.round(u * (NAJAZD - 1)));
  var odjedz = () => przejscie(700, (u) => klatka = Math.round((1 - u) * (NAJAZD - 1)));

  // gra/src/sceny/statki.ts
  var N = 8;
  var POLE2 = 13;
  var Y = 49;
  var MOJA_X = 49;
  var WROGA_X = 169;
  var FLOTA = [4, 3, 3, 2, 2];
  var losowy = (l) => l[Math.floor(Math.random() * l.length)];
  var POLA = Array.from({ length: N * N }, (_, i) => i);
  var nazwa = (p) => "ABCDEFGH"[p % N] + (Math.floor(p / N) + 1);
  var obok = (p) => POLA.filter((q) => q !== p && Math.abs(q % N - p % N) < 2 && Math.abs(Math.floor(q / N) - Math.floor(p / N)) < 2);
  var zatopiony = (b, s) => s.every((p) => b.strzaly.has(p));
  var koniecFloty = (b) => b.statki.every((s) => zatopiony(b, s));
  function rozstaw() {
    for (; ; ) {
      const statki2 = [], zajete2 = /* @__PURE__ */ new Set();
      for (const dl of FLOTA) {
        const mozliwe = POLA.flatMap((p) => [1, N].map((k) => Array.from({ length: dl }, (_, i) => p + i * k))).filter((s2) => s2[dl - 1] < N * N && (s2[1] - s2[0] === N || s2[0] % N + dl <= N) && !s2.some((p) => zajete2.has(p)));
        if (!mozliwe.length) break;
        const s = losowy(mozliwe);
        statki2.push(s);
        s.forEach((p) => [p, ...obok(p)].forEach((q) => zajete2.add(q)));
      }
      if (statki2.length === FLOTA.length) return { statki: statki2, strzaly: /* @__PURE__ */ new Set() };
    }
  }
  function strzel(b, p) {
    b.strzaly.add(p);
    const s = b.statki.find((s2) => s2.includes(p));
    if (!s) return "pudlo";
    if (!zatopiony(b, s)) return "trafiony";
    s.forEach((q) => obok(q).forEach((r) => b.strzaly.add(r)));
    return "zatopiony";
  }
  function celuj(b) {
    const wolne = POLA.filter((p) => !b.strzaly.has(p)), ranny = (b.statki.find((s) => !zatopiony(b, s) && s.some((p) => b.strzaly.has(p))) || []).filter((p) => b.strzaly.has(p)), wzdluz = (p, q) => ranny.length < 2 ? p % N === q % N || Math.floor(p / N) === Math.floor(q / N) : ranny[1] - ranny[0] < N && Math.floor(ranny[0] / N) === Math.floor(q / N) || ranny[0] % N === q % N && ranny[0] % N === ranny[1] % N, dobij = wolne.filter((q) => ranny.some((p) => obok(p).includes(q) && wzdluz(p, q)));
    return losowy(dobij.length ? dobij : wolne);
  }
  var moja = rozstaw();
  var wroga = rozstaw();
  var stan = "";
  var odkryte = false;
  var cel2 = null;
  var ramkaPola = (x0, p) => [x0 + p % N * POLE2, Y + Math.floor(p / N) * POLE2, POLE2, POLE2];
  function plansza(b, x0, tytul, widac) {
    const r = (x, y, w, h, a) => {
      g.fillStyle = `rgba(125,255,166,${a})`;
      g.fillRect(x, y, w, h);
    };
    napisz(tytul, x0 + Math.round((N * POLE2 - tytul.length * 6) / 2), Y - 22);
    for (let i = 0; i < N; i++) {
      napisz("ABCDEFGH"[i], x0 + i * POLE2 + 4, Y - 10);
      napisz(String(i + 1), x0 - 8, Y + i * POLE2 + 3);
    }
    for (let i = 0; i <= N; i++) {
      r(x0 + i * POLE2, Y, 1, N * POLE2 + 1, 0.22);
      r(x0, Y + i * POLE2, N * POLE2, 1, 0.22);
    }
    for (const p of POLA) {
      const [x, y] = ramkaPola(x0, p), s = b.statki.find((s2) => s2.includes(p)), bity = b.strzaly.has(p), wrak = s && zatopiony(b, s);
      if (s && (widac || wrak)) r(x + 2, y + 2, 10, 10, wrak ? 0.3 : 0.6);
      if (bity && !s) r(x + 6, y + 6, 2, 2, 0.7);
      if (bity && s) for (let i = 0; i < 8; i++) {
        g.fillStyle = widac && !wrak ? "#06200f" : "#c9ffd9";
        g.fillRect(x + 3 + i, y + 3 + i, 1, 1);
        g.fillRect(x + 10 - i, y + 3 + i, 1, 1);
        g.fillRect(x + 3 + i, y + 2 + i, 1, 1);
        g.fillRect(x + 10 - i, y + 2 + i, 1, 1);
      }
      if (cel2 && cel2[0] === x0 && cel2[1] === p || x0 === WROGA_X && wskazana() === nazwa(p)) {
        r(x, y, POLE2 + 1, 1, 1);
        r(x, y + POLE2, POLE2 + 1, 1, 1);
        r(x, y, 1, POLE2, 1);
        r(x + POLE2, y, 1, POLE2, 1);
      }
    }
  }
  function rysuj2() {
    plansza(moja, MOJA_X, "YOUR FLEET", true);
    plansza(wroga, WROGA_X, "ENEMY WATERS", odkryte);
    napisz(stan, Math.round(160 - stan.length * 3.5), Y + N * POLE2 + 7, true);
  }
  var NAPIS = { pudlo: "MISS", trafiony: "HIT", zatopiony: "SUNK" };
  async function salwa(b, x0, p, kto) {
    cel2 = [x0, p];
    stan = `${kto}: ${nazwa(p)}...`;
    ton(1400, 0.3, 0.02, "sine", 300);
    await czekajKlik(x0 === MOJA_X ? 550 : 320);
    const w = strzel(b, p);
    cel2 = null;
    stan = `${kto}: ${nazwa(p)} ${NAPIS[w]}`;
    if (w === "pudlo") ton(190, 0.12, 0.03, "sine", 90);
    else ton(150, w === "zatopiony" ? 0.6 : 0.25, 0.09, "sawtooth", 40);
    await czekajKlik(w === "zatopiony" ? 650 : 380);
    return w;
  }
  var ZATOPILEM = ["Jeden mniej. Papierów do wypełnienia: zero.", "Na dno. Jak moje oszczędności.", "Zatopiony. Wreszcie coś domknąłem."];
  var STRACILEM = ["To był mój ulubiony. Znałem go trzy minuty.", "Tonę. Dla odmiany nie w długach.", "Ten złom umie celować. Nie podoba mi się to."];
  async function partia() {
    wroga = rozstaw();
    odkryte = false;
    for (; ; ) {
      moja = rozstaw();
      stan = "FLEET READY";
      const w = await wybierz(["Zaczynaj bitwę", "Losuj flotę jeszcze raz", "Wyjdź z programu"]);
      if (w === 2) return null;
      if (w === 0) break;
      ton(700, 0.05, 0.03);
    }
    let gadal = 0;
    const skomentuj = async (l) => {
      if (--gadal < 0) {
        gadal = 1;
        await ja(losowy(l));
      }
    };
    stan = "YOUR SHOT";
    for (; ; ) {
      for (; ; ) {
        const pola = POLA.filter((p) => !wroga.strzaly.has(p)), w = await wybierz(["Poddaj partię", "Wyjdź z programu"], pola.map((p) => ({ l: nazwa(p), r: ramkaPola(WROGA_X, p) })));
        if (w === 0) return false;
        if (w === 1) return null;
        const s = await salwa(wroga, WROGA_X, pola[w - 2], "YOU");
        if (koniecFloty(wroga)) return true;
        if (s === "zatopiony") await skomentuj(ZATOPILEM);
        if (s === "pudlo") break;
      }
      for (; ; ) {
        const s = await salwa(moja, MOJA_X, celuj(moja), "CPU");
        if (koniecFloty(moja)) return false;
        if (s === "zatopiony") await skomentuj(STRACILEM);
        if (s === "pudlo") break;
      }
      stan += ". YOUR SHOT";
    }
  }
  async function statki() {
    moja = rozstaw();
    stan = "";
    await najedz();
    pokazObraz(rysuj2);
    trzymajOpcje(true);
    try {
      for (; ; ) {
        const w = await partia();
        if (w === null) break;
        odkryte = true;
        stan = w ? "YOU WIN" : "YOU LOSE";
        (w ? [523, 659, 784, 1047] : [392, 330, 262, 196]).forEach((f, i) => setTimeout(() => ton(f, 0.16, 0.04), i * 130));
        await ja(w ? "Wygrałem z komputerem. Szkoda, że nie da się tego wpisać do CV." : "Pokonał mnie sprzęt, któremu brakuje połowy pamięci.");
        if (await wybierz(["Jeszcze jedna partia", "Wyjdź z programu"])) break;
      }
    } finally {
      pokazObraz(null);
      trzymajOpcje(false);
    }
    await odjedz();
  }

  // gra/src/sceny/programy.ts
  async function przelacz() {
    if (F().ekran) return zgas();
    await zapal();
    await wypisz(["SYSTEM 2.7"]);
    await wypisz(["64K MEMORY OK", "32K MISSING"]);
    await stacja(5);
    await wypisz(["NO DISK", "READY."]);
    ton(880, 0.12, 0.03);
    zacheta();
  }
  async function linia() {
    if (!F().ekran) return ja("Najpierw prąd. Ten czerwony guzik wygląda na kogoś decyzyjnego.");
    for (let pomoc = false; ; ) {
      const w = await wybierz(["Uruchom notatnik (NOTES)", "Zagraj w statki (BATTLESHIP)", pomoc ? "Poproś o pomoc (HELP)" : "Pokaż pliki (DIR)", "Zostaw komputer"]);
      if (w === 0) {
        await wpisz("NOTES");
        await wypisz(["LOADING..."]);
        await stacja();
        await notatnik();
      }
      if (w === 1) {
        await wpisz("BATTLESHIP.EXE");
        await wypisz(["LOADING..."]);
        await stacja();
        wyczysc();
        await statki();
        await wypisz(["READY."]);
      }
      if (w === 2) {
        if (pomoc) {
          await wpisz("HELP");
          await wypisz(["NONE IS COMING"]);
          await ja("Szczery. Lubię to w maszynach.");
        } else {
          await wpisz("DIR");
          await stacja(3);
          await wypisz(["NOTES       4K", "BATTLESHIP 12K", "HELP        0K"]);
        }
        pomoc = !pomoc;
      }
      if (w === 3) return;
      zacheta();
    }
  }
  var KRESKA = "-".repeat(31);
  var NOTATKI = [
    { l: "Notatka: klient", t: ["CLIENT", KRESKA, "NO FACE. ONLY A QUESTION MARK.", "SAYS HE IS TEMPORARY.", "AREN'T WE ALL."], mowi: "Pisałem to na trzeźwo. Widać po interpunkcji." },
    { l: "Notatka: rachunki", t: ["BILLS", KRESKA, "RENT ................... LATE", "POWER ................. LATER", "WHISKEY ................ PAID"], mowi: "Priorytety. Każdy śledczy musi je mieć." },
    { l: "Notatka: do zrobienia", t: ["TO DO", KRESKA, "[X] BUY A COMPUTER", "[X] TURN IT ON", "[ ] SOLVE SOMETHING"], mowi: "Dwa z trzech. Statystycznie jestem geniuszem." }
  ];
  async function notatnik() {
    wyczysc();
    await najedz();
    await wypisz(["NOTES 1.0", KRESKA, "3 NOTES FOUND.", "0 OF THEM HELPFUL."]);
    for (; ; ) {
      const w = await wybierz([...NOTATKI.map((n2) => n2.l), "Wyjdź z programu"]), n = NOTATKI[w];
      wyczysc();
      if (!n) break;
      await wypisz(n.t);
      await ja(n.mowi);
    }
    await odjedz();
    await wypisz(["READY."]);
  }

  // gra/src/sceny/komputer.ts
  async function wchodzi3() {
    await zmienScene("komputer");
    if (!F().komputer) {
      F().komputer = 1;
      await ja("Mój komputer. Ma więcej lat niż dowodów.");
    }
  }
  var wysun = () => {
    ton(180, 0.09, 0.06, "square", 90);
    return ja("Pstryk. Wysunęło się samo powietrze. Świeższe niż w biurze.");
  };
  var komputer = {
    wchodzi: wchodzi3,
    glos: [160, 214],
    tlo: rysujKomputer,
    miejsca: {
      "ekran": { uzyj: linia, obejrzyj: () => ja(F().ekran ? "Kursor mruga. Jedyny w tym biurze, który na mnie czeka." : "Widzę w nim zmęczonego faceta w kapeluszu. Wolałem, jak był włączony.") },
      "guzik": { pchnij: przelacz, uzyj: przelacz },
      "wysuwanie": { pchnij: wysun, uzyj: wysun },
      "klawiatura": { uzyj: linia }
    }
  };

  // gra/src/sceny/lombard.ts
  var dzyn = () => {
    ton(1568, 0.35, 0.04, "sine");
    ton(2093, 0.5, 0.025, "sine");
  };
  async function wchodzi4() {
    await zmienScene("lombard");
    dzyn();
    if (!F().lombard) {
      F().lombard = 1;
      await ja("Dzwonek nad drzwiami. Ostrzega go przede mną.");
      await powiedz("lombard", "Słyszę detektywa. Pieniądze brzmią inaczej.");
    }
  }
  async function sprzedajChip() {
    await ja("Chip wojskowy. Jeden właściciel.");
    await powiedz("lombard", "Spalony.");
    await ja("Bo był intensywnie kochany.");
    await powiedz("lombard", "Jeden żeton. Za bezczelność.");
    zabierz("chip");
    daj("zeton");
  }
  async function gogle() {
    await ja("Ma pan coś nowego?");
    await powiedz("lombard", "Arabskie gogle.");
    await ja("A co to?");
    await powiedz("lombard", "Nowy system noktowizyjny Iranu.");
    await powiedz("lombard", "Z tego co wiem to game changer do nocnych walk.");
    nagranie("wowSuper");
    await ja("WOW, Super!");
    await ja("...");
    await ja("Chyba jednak nie będą mi potrzebne.");
    await powiedz("lombard", "Spokojnie, na biedę noktowizora nie trzeba. Widać ją z daleka.");
  }
  async function rozmowa2() {
    let nowosci = true;
    await powiedz("lombard", "Kupuję, sprzedaję, nie pytam. Cennik i życiorys mam na razie zastępcze.");
    for (; ; ) {
      const chip = ma("chip");
      const w = await wybierz([chip ? "Mam chip. Prawie działa." : "Mam charakter. Ile pan da?", nowosci ? "Ma pan coś nowego?" : "Skąd te katany?", "Czyj to kask?", "Tylko się rozglądam."]);
      if (w === 0 && chip) {
        await ja("Mam chip. Prawie działa.");
        await powiedz("lombard", "No to dawaj ten chip.");
        await sprzedajChip();
      } else if (w === 0) {
        await ja("Mam charakter. Ile pan da?");
        await powiedz("lombard", F().skrzynia ? "Tego nie skupujemy. Mamy pełny magazyn." : "Tego nie skupujemy. Przeszukaj skrzynię na ulicy, jak wszyscy.");
      }
      if (w === 1 && nowosci) {
        nowosci = false;
        await gogle();
      } else if (w === 1) {
        nowosci = true;
        await ja("Skąd te katany?");
        await powiedz("lombard", "Od trzech klientów. Każdy mówił, że to ta z filmu.");
        await ja("I która to?");
        await powiedz("lombard", "Ta, którą pan akurat kupuje.");
      }
      if (w === 2) {
        await ja("Czyj to kask?");
        await powiedz("lombard", "Zeda.");
        await ja("A gdzie Zed?");
        await powiedz("lombard", "Zed nie żyje, skarbie. Zed nie żyje.");
      }
      if (w === 3) {
        await ja("Tylko się rozglądam.");
        return powiedz("lombard", "Za rozglądanie jeszcze nie liczę. Jeszcze.");
      }
    }
  }
  var dzwonek = async () => {
    ton(1760, 0.5, 0.05, "sine");
    await ja("Zadzwoniłem.");
    await powiedz("lombard", "Stoję tu. Cały czas tu stoję.");
  };
  var waga = async () => {
    S.kier = "tyl";
    ton(300, 0.08, 0.04);
    await ja("Położyłem rękę. Pokazuje mniej, niż powinna.");
    await powiedz("lombard", "Bardzo lojalna waga.");
  };
  var radio = async () => {
    for (const f of [196, 233, 262, 277, 262, 233]) {
      ton(f, 0.22, 0.035, "triangle");
      await czekaj(190);
    }
    await ja("Blues. Jedyna stacja, która tu dochodzi, i jedyna, której trzeba.");
  };
  var nieDotykac = () => powiedz("lombard", "Najpierw żetony, potem macanie. Mam kamerę.");
  var DIODY = [[260, 90, "#ff5a4a", 0], [249, 91, "#7dff9a", 2], [283, 98, "#ffb45a", 1], [297, 96, "#ff5a4a", 4], [252, 107, "#7dff9a", 3], [259, 108, "#ffb45a", 5], [258, 121, "#ff7a4a", 2.6]];
  var lombard = {
    wchodzi: wchodzi4,
    tlo(t) {
      g.drawImage(img.lombard, 0, 0);
      if (jest("lombardzista")) {
        const mowi = mowa?.kto === "lombard", k = mowi ? [2, 0, 3, 2, 0][Math.floor(t * 7) % 5] : RUCH && t % 5.1 < 0.16 ? 1 : 0;
        g.drawImage(img.lombardzista, k * 54, 0, 54, 57, 103, 80, 54, 57);
      }
      if (!RUCH) return;
      for (const [x, y, kolor, f] of DIODY) if (Math.sin(t * (1.5 + f * 0.4) + f * 2) > 0.5) {
        g.fillStyle = kolor;
        g.fillRect(x, y, 1, 1);
      }
      g.fillStyle = `rgba(255,214,110,${0.12 + 0.1 * Math.sin(t * 6) * Math.sin(t * 2.3)})`;
      g.fillRect(269, 147, 11, 7);
      if (t % 2 < 0.2) {
        g.fillStyle = "#ff4a5a";
        g.fillRect(352, 36, 1, 1);
      }
      if (Math.sin(t * 0.8) + Math.sin(t * 2.1 + 1) > 1.6 && Math.sin(t * 42) > 0) {
        g.fillStyle = "rgba(16,6,30,.6)";
        g.fillRect(245, 44, 50, 5);
      }
    },
    miejsca: {
      "polki-za-krata": { wez: nieDotykac },
      "lombardzista": { mow: rozmowa2, pchnij: () => powiedz("lombard", "Krata jest po to, żeby pan tego nie robił."), rzecz: {
        chip: sprzedajChip,
        lupa: () => powiedz("lombard", "Lup mam czterdzieści. Detektywów przyszło czterdziestu jeden."),
        zeton: () => powiedz("lombard", "Za żeton? Mogę panu życzyć miłego dnia. Połowę."),
        zapalniczka: () => powiedz("lombard", "Bez papierosa to tylko pół kompletu."),
        kubek: () => powiedz("lombard", "Antyk. Kubek też stary."),
        makaron: () => powiedz("lombard", "Nie biorę rzeczy, które na mnie patrzą."),
        przepustka: () => powiedz("lombard", "Tego nie widziałem, a pan mi tego nie pokazywał.")
      } },
      "dzwonek": { uzyj: dzwonek, pchnij: dzwonek, wez: nieDotykac },
      "waga": { uzyj: waga, pchnij: waga, wez: nieDotykac },
      "gablota": { otworz: nieDotykac, wez: nieDotykac },
      "katany": { wez: async () => {
        await powiedz("lombard", "Katana zostaje na ścianie.");
        await ja("A gdybym musiał kogoś ratować?");
        await powiedz("lombard", "To wtedy z kaucją.");
      } },
      "giwery": { wez: async () => {
        await powiedz("lombard", "Ma pan pozwolenie?");
        await ja("Mam lupę.");
      } },
      "gitara": { uzyj: async () => {
        for (const f of [165, 196, 247, 330]) {
          ton(f, 0.7, 0.04, "triangle");
          await czekaj(110);
        }
        await powiedz("lombard", "Za granie też się płaci. Zwykle płacę ja, żeby przestali.");
      }, wez: nieDotykac },
      "kij": { wez: nieDotykac },
      "pila": { wez: nieDotykac },
      "radio": { uzyj: radio, pchnij: radio, wez: nieDotykac },
      "kask": { wez: async () => {
        await powiedz("lombard", "To kask Zeda.");
        await ja("Zed nie będzie miał nic przeciwko?");
        await powiedz("lombard", "Zed od dawna nie ma nic. Ani przeciwko, ani w ogóle.");
      } },
      "szafka": { otworz: () => powiedz("lombard", "Zamknięte. I tak ma być.") }
    }
  };

  // gra/src/sceny/plac.ts
  async function wchodzi5() {
    const pierwszy2 = !F().plac;
    await zmienScene("plac", -32, 190, "prawo", pierwszy2 ? 1 : 0);
    if (pierwszy2) {
      F().plac = 1;
      await zjazd();
    }
    await idz(...wejscieSceny());
    if (pierwszy2) await ja("Brama. Jedyne drzwi w okolicy, których nie otwiera się kopniakiem.");
  }
  var dotknij = async () => {
    ton(1400, 0.12, 0.05, "sawtooth", 90);
    await ja("Au. Pole siłowe działa. Zapiszę to w rubryce „dowody”.");
  };
  var przepustka = async () => {
    ton(180, 0.3, 0.05, "sawtooth");
    await ja(F().skan ? "Pole mrugnęło, zastanowiło się i zostało. Finału jeszcze nie napisano." : "Nieaktywna. Pole nawet nie udaje, że się zastanawia.");
  };
  var okienko = () => ja("Halo? Światło się pali, nikogo nie ma. Wzorowa obsługa klienta.");
  var automat = async () => {
    ton(240, 0.2, 0.05);
    await ja("„Out of paper”. Bez numerka nie ma kolejki. Bez kolejki nie ma nadziei.");
  };
  var plac = {
    wchodzi: wchodzi5,
    tlo(t) {
      g.drawImage(img.plac, 0, SH - img.plac.naturalHeight);
      if (!RUCH) return;
      const pas = 128 - Math.floor(t * 22) % 88;
      g.fillStyle = "rgba(150,255,245,.22)";
      g.fillRect(240, pas, 74, 3);
      g.fillStyle = "rgba(200,255,250,.3)";
      g.fillRect(240, pas + 1, 74, 1);
      for (let i = 0; i < 4; i++) {
        const n = Math.floor(t * 9 + i * 2.3), los = (k) => {
          const v = Math.sin(n * 12.9 + i * 78.2 + k * 37.7) * 43758.5;
          return v - Math.floor(v);
        };
        if (los(0) < 0.55) continue;
        let x = 246 + Math.floor(los(1) * 56), y = 46 + Math.floor(los(2) * 72);
        g.fillStyle = "#dffffb";
        for (let j = 0; j < 7; j++) {
          g.fillRect(x, y, 1, 1);
          x += 1;
          y += los(j + 3) > 0.5 ? 1 : -1;
        }
      }
      for (let i = 0; i < 6; i++) {
        const w = 3 + Math.round(3 * Math.sin(t * (7 + i) + i * 2));
        g.fillStyle = i % 2 ? "#ffb43c" : "#ff6a2a";
        g.fillRect(135 + i * 2, 134 - w, 1, Math.max(1, w));
      }
      if (Math.sin(t * 11) + Math.sin(t * 5.3) > 0.7) {
        g.fillStyle = "rgba(255,170,70,.12)";
        g.fillRect(126, 98, 24, 54);
        g.fillRect(136, 162, 10, 36);
      }
      if (t % 1.6 < 0.5) {
        g.fillStyle = "#ff5a4a";
        g.fillRect(491, 38, 3, 3);
      }
    },
    miejsca: {
      "ogien-w-beczce": { rzecz: { zapalniczka: () => ja("Już się pali. Spóźniłem się o jedną beczkę."), notatka: () => ja("Dowodów nie palę. Przynajmniej nie przy świadkach.") } },
      "brama": { otworz: dotknij, uzyj: dotknij, pchnij: dotknij, ciagnij: dotknij, wez: dotknij, rzecz: { przepustka, chip: () => ja("Ten chip nie otworzy nawet tostera."), kubek: () => ja("Kawa i prąd. Tak giną amatorzy.") } },
      "okienko": { mow: okienko, uzyj: okienko, pchnij: okienko, rzecz: { przepustka: () => ja("Nie ma komu pokazać. Przepustka czuje się niezręcznie."), zeton: () => ja("Łapówka bez odbiorcy to zwykła zguba.") } },
      "automat-z-numerkami": { uzyj: automat, rzecz: { zeton: () => ja("Szkoda żetonu. Makaron przynajmniej smuci się razem ze mną.") } }
    }
  };

  // gra/src/sceny/recepcja.ts
  async function wchodzi6() {
    await zmienScene("recepcja");
    if (!F().recepcja) {
      F().recepcja = 1;
      await ja("Szyld mówi: klinika. Neon mówi co innego. Wierzę neonowi, jest droższy.");
    }
  }
  var doSali = async () => {
    if (F().wpuszczony) return przejdz("klinika");
    ton(120, 0.25, 0.06, "sawtooth");
    await ja("Zamknięte. Ktoś tam śmieje się przez sen. Nieładnie.");
    await powiedz("recepcjonista", "Najpierw do okienka. Potem w przeszłość.");
  };
  async function rozmowa3() {
    await powiedz("recepcjonista", F().wpuszczony ? "Drzwi otwarte. Dialog nadal zastępczy." : "Witamy w „Memory Dive”. Obsługuje pana dialog zastępczy.");
    for (; ; ) {
      const w = await wybierz([F().wpuszczony ? "Drzwi dalej otwarte?" : "Chcę wejść do sali.", "Co tu właściwie sprzedajecie?", "Na szyldzie jest klinika.", "Tylko się rozglądam."]);
      if (w === 0 && F().wpuszczony) {
        await ja("Drzwi dalej otwarte?");
        await powiedz("recepcjonista", "Otwarte. Zamykamy dopiero, gdy ktoś napisze po co.");
      } else if (w === 0) {
        await ja("Chcę wejść do sali.");
        await powiedz("recepcjonista", "Warunku wejścia jeszcze nie ustalono.");
        await ja("Czyli go spełniam.");
        await powiedz("recepcjonista", "Trudno się z tym kłócić. Proszę.");
        ton(95, 0.5, 0.08, "sawtooth");
        await czekaj(520);
        ton(420, 0.06);
        F().wpuszczony = 1;
        return ja("Brzęczyk. Jedyny dźwięk w tej dzielnicy, który mówi „tak”.");
      }
      if (w === 1) {
        await ja("Co tu właściwie sprzedajecie?");
        await powiedz("recepcjonista", "Przeszłość. Na godziny.");
        await ja("Swoją oddałbym za darmo.");
        await powiedz("recepcjonista", "Wszyscy tak mówią. Dlatego nie skupujemy.");
      }
      if (w === 2) {
        await ja("Na szyldzie jest klinika.");
        await powiedz("recepcjonista", "Szyld był w cenie lokalu.");
      }
      if (w === 3) return ja("Tylko się rozglądam.");
    }
  }
  var dzwonek2 = async () => {
    ton(1760, 0.5, 0.05, "sine");
    await ja("Zadzwoniłem.");
    await powiedz("recepcjonista", "Siedzę metr od pana.");
  };
  var LICZNIK = "IN THE PAST: 03";
  var recepcja = {
    wchodzi: wchodzi6,
    tlo(t) {
      g.drawImage(img.recepcja, 0, 0);
      if (jest("recepcjonista")) {
        const mowi = mowa?.kto === "recepcjonista", k = mowi ? [2, 0, 3, 2, 0][Math.floor(t * 7) % 5] : RUCH && t % 4.3 < 0.16 ? 1 : 0;
        g.drawImage(img.recepcjonista, k * 50, 0, 50, 46, 99, 72, 50, 46);
      }
      g.save();
      g.beginPath();
      g.rect(139, 34, 41, 17);
      g.clip();
      const w = szer(LICZNIK) + 24, x = RUCH ? 139 - Math.floor(t * 14) % w : 137 - w + 24 + 41;
      for (const i of [0, 1]) pisz(LICZNIK, x + i * w, 34, "#ffb45a");
      g.restore();
      if (!RUCH) return;
      for (const [x2, y, f] of [[145, 89, 0], [159, 92, 2], [150, 105, 4], [168, 108, 1], [164, 99, 5]]) if (Math.sin(t * (3 + f) + f * 2) > 0.3) {
        g.fillStyle = f % 2 ? "#ff5aa8" : "#c8fff0";
        g.fillRect(x2, y, 2, 1);
      }
      if (Math.sin(t * 0.9) + Math.sin(t * 2.3 + 1) > 1.6 && Math.sin(t * 40) > 0) {
        g.fillStyle = "rgba(16,6,30,.55)";
        g.fillRect(67, 30, 65, 25);
      }
    },
    miejsca: {
      "drzwi-do-sali": { wyjscie: doSali, otworz: doSali, uzyj: doSali, obejrzyj: () => ja(F().wpuszczony ? "Otwarte. To zawsze moment, w którym warto się zastanowić." : "Ciężkie drzwi do sali. Klamka tylko udaje, że coś ode mnie zależy."), pchnij: () => F().wpuszczony ? doSali() : ja("Pcham. Drzwi mają większe doświadczenie.") },
      "szyba": { pchnij: () => powiedz("recepcjonista", "Świeżo myta. Dwa lata temu.") },
      "czlowiek-za-szyba": { mow: rozmowa3, rzecz: { zeton: () => powiedz("recepcjonista", "Cennika też jeszcze nie ustalono. Proszę schować."), kubek: () => powiedz("recepcjonista", "Kawa z podłogi sali? Tam ją zostawiłem. Podłoga była cieplejsza.") } },
      "oswiadczenia": { wez: () => powiedz("recepcjonista", "Proszę zostawić. To jedyny komplet.") },
      "dzwonek": { uzyj: dzwonek2, pchnij: dzwonek2 },
      "regal-z-kasetami": { wez: () => powiedz("recepcjonista", "Cudze wspomnienia tylko na miejscu.") }
    }
  };

  // gra/src/sceny/ulica.ts
  async function wstep() {
    if (RUCH) await czekaj(600);
    if (await intro()) {
      S.x = -32;
      S.y = 206;
      S.kier = "prawo";
      await idz(150, 202);
      S.kier = "przod";
      await czekaj(300);
    }
    await ja("Pada. Tu zawsze pada. Podobno to woda.");
    await ja("Klientka miała czekać na ulicy. Podejdźmy.");
  }
  var NEONY = [[41, 37, 34, 16, 0], [208, 83, 21, 7, 3.1], [185, 66, 7, 20, 5.2], [260, 78, 23, 14, 7.7]];
  var patrzWGore = async (t) => {
    S.kier = "tyl";
    await jedz(1);
    await powiedz("ja", t, [160, 96 - uniesienie()]);
    await jedz(0);
  };
  var czlowiek = (kl, x, y, faza) => ({ y, rys() {
    g.fillStyle = "rgba(12,7,26,.5)";
    g.fillRect(x - 8, y - 1, 17, 2);
    g.fillRect(x - 5, y + 1, 11, 1);
    if (jest("ludzie")) g.drawImage(img.ludzie, (kl * 2 + (RUCH && Math.sin(performance.now() / 900 + faza) > 0 ? 1 : 0)) * 20, 0, 20, 46, x - 10, y - 45, 20, 46);
  } });
  var KADRY = [[0.71, 0.6623, 46.4236, 76.5804], [0.7106, 0.6629, 46.3301, 76.4388], [0.7123, 0.6648, 46.0562, 76.0242], [0.7151, 0.6679, 45.6118, 75.3501], [0.7189, 0.6722, 45.0058, 74.4288], [0.7236, 0.6775, 44.2467, 73.2714], [0.7293, 0.6839, 43.3429, 71.8882], [0.7358, 0.6913, 42.3023, 70.2889], [0.7431, 0.6995, 41.1327, 68.483], [0.7511, 0.7087, 39.842, 66.4799], [0.7599, 0.7186, 38.4383, 64.2891], [0.7693, 0.7294, 36.9297, 61.9209], [0.7793, 0.7408, 35.3247, 59.3858], [0.7899, 0.7529, 33.6321, 56.6955], [0.801, 0.7656, 31.8612, 53.8623], [0.8125, 0.7789, 30.0219, 50.9001], [0.8243, 0.7926, 28.1246, 47.824], [0.8365, 0.8066, 26.1804, 44.6505], [0.8488, 0.821, 24.2011, 41.3981], [0.8613, 0.8356, 22.199, 38.0865], [0.8739, 0.8503, 20.1876, 34.7377], [0.8864, 0.865, 18.1809, 31.3753], [0.8988, 0.8796, 16.1937, 28.025], [0.911, 0.8939, 14.2415, 24.7142], [0.9229, 0.908, 12.3408, 21.4722], [0.9344, 0.9215, 10.5085, 18.3301], [0.9453, 0.9345, 8.7624, 15.3204], [0.9555, 0.9467, 7.1205, 12.477], [0.965, 0.958, 5.6016, 9.8352], [0.9736, 0.9683, 4.2245, 7.4307], [0.9812, 0.9774, 3.0084, 5.3], [0.9877, 0.9852, 1.9724, 3.4794], [0.9929, 0.9915, 1.1353, 2.005], [0.9968, 0.9961, 0.5158, 0.9116], [0.9992, 0.999, 0.1317, 0.2328], [1, 1, 0, 0]];
  var ulica = {
    kadry: KADRY,
    tlo(t) {
      g.drawImage(img.ulica, 0, SH - img.ulica.naturalHeight);
      if (RUCH) for (const [x, y, w, h, f] of NEONY) {
        const s = Math.sin(t * 0.9 + f) + Math.sin(t * 2.3 + f * 2);
        if (s > 1.6 && Math.sin(t * 40) > 0) {
          g.fillStyle = "rgba(12,8,26,.6)";
          g.fillRect(x, y, w, h);
        }
      }
    },
    obiekty: (t) => [czlowiek(1, 114, 153, 0), czlowiek(0, 189, 152, 2), { y: 159, rys() {
      const k = RUCH && Math.sin(t * (F().karmiony ? 9 : 2)) > 0 ? 1 : 0;
      if (jest("pies")) g.drawImage(img.pies, k * 32, 0, 32, 22, 203, 138, 32, 22);
    } }],
    miejsca: {
      "mur": { obejrzyj: () => patrzWGore("Mur. Po tamtej stronie mają windy, trawniki i ludzi, którzy nie odbierają ode mnie telefonów.") },
      "lombard": { pchnij: () => przejdz("lombard") },
      "bar-sad-noodle": { mow: kucharz, otworz: () => powiedz("kucharz", "Zamawiamy przez okienko. W środku jest gorzej."), rzecz: { zeton: zaplac, kubek: () => powiedz("kucharz", "Swojej kawy nie wnosimy. Moja jest gorsza i kosztuje.") } },
      "skrzynia": { otworz: skrzynia, wez: skrzynia, uzyj: skrzynia },
      "typ-z-plecakiem": { mow: typ, pchnij: () => powiedz("typ", "Ej. Nic nie poczułem."), rzecz: { kubek: async () => {
        await ja("Kawa. Zimna, z podłogi.");
        await powiedz("typ", "Jak w domu.");
        zabierz("kubek");
        await powiedz("typ", "Kod do skrzynki w klinice to 0000.");
        await ja("Cztery zera?");
        await powiedz("typ", "Mieli 1234, ale ktoś się włamał.");
        daj("notatka");
        F().kod = 1;
      } } },
      "klientka": { mow: klientka, rzecz: { przepustka: final } },
      "pies": { obejrzyj: () => ja(F().karmiony ? "Pies. Najedzony. Jeden z nas." : "Pies. Albo bardzo pewny siebie szczur. Ma coś przy obroży."), mow: async () => {
        await powiedz("pies", F().karmiony ? "Hau." : "Wrrr.");
        await ja(F().karmiony ? "I wzajemnie." : "Głodny. Znam ten ton.");
      }, wez: async () => {
        await powiedz("pies", "Wrrr!");
        await ja("Negocjacje siłowe odpadają.");
      }, pchnij: () => powiedz("pies", "Wrrr."), ciagnij: () => powiedz("pies", "Wrrr."), rzecz: { makaron: async () => {
        if (!F().zlecenie) return ja("Najpierw niech mi ktoś za to zapłaci. Porozmawiam z klientką.");
        zabierz("makaron");
        F().karmiony = 1;
        await powiedz("pies", "Mlask.");
        await ja("Dobry pies. A co my tu mamy przy obroży?");
        daj("przepustka");
        await ja("Przepustka za mur. Nieaktywna, najpierw trzeba zeskanować posiadacza.");
        await ja("Proste zlecenie właśnie przestało być proste.");
      }, kubek: () => ja("Pies na kofeinie. Miasto nie jest gotowe.") } }
    }
  };
  async function skrzynia() {
    if (F().skrzynia) return ja("Drugi raz tam nie sięgam. Coś mi uścisnęło rękę.");
    F().skrzynia = 1;
    await ja("Fuj. Fuj. O, spalony chip!");
    daj("chip");
  }
  async function klientka() {
    if (ma("przepustka")) {
      await powiedz("pani", "Ma pan obrożę?");
      if (F().skan) return ja("Mam coś lepszego. Wystarczy, że to oddam.");
      await ja("Mam przepustkę. Nieaktywną.");
      return powiedz("pani", "Skaner jest w klinice. Proszę wrócić, kiedy będzie działać.");
    }
    if (F().zlecenie) {
      await powiedz("pani", "Znalazł go pan?");
      return ja("Jest tam. Negocjujemy.");
    }
    await powiedz("pani", "Pan jest tym detektywem? Zginął mi pies.");
    for (; ; ) {
      const w = await wybierz(["Stoi trzy metry za panią.", "Jak się wabi?", "Biorę sprawę. Ile pani płaci?"]);
      if (w === 0) {
        await ja("Stoi trzy metry za panią.");
        await powiedz("pani", "Niemożliwe. Mój przychodzi, kiedy go wołam.");
        await ja("A wołała go pani?");
        await powiedz("pani", "Nie. Nie chciałam mu przeszkadzać.");
      }
      if (w === 1) {
        await ja("Jak się wabi?");
        await powiedz("pani", "Faktura.");
        await ja("To wyjaśnia, czemu nikt go nie szuka.");
      }
      if (w === 2) {
        await ja("Biorę sprawę. Ile pani płaci?");
        await powiedz("pani", "Połowę teraz, połowę później.");
        await ja("A teraz to kiedy?");
        await powiedz("pani", "Później. Interesuje mnie tylko jego obroża.");
        F().zlecenie = 1;
        return ja("Obroża. Nie pies. Zanotowałem.");
      }
    }
  }
  async function typ() {
    if (F().kod) {
      await powiedz("typ", "Dobra kawa. Nuta linoleum.");
      return;
    }
    await powiedz("typ", "Nic nie widziałem.");
    const w = await wybierz(["O nic nie pytałem.", "Czyj to pies?", "Znasz tę klinikę?"]);
    if (w === 0) {
      await ja("O nic nie pytałem.");
      await powiedz("typ", "To dobrze. Bo nic nie widziałem.");
    }
    if (w === 1) {
      await ja("Czyj to pies?");
      await powiedz("typ", "Niczyj. Przyszedł wczoraj od strony bramy. Sam.");
      await ja("Przez bramę nie przechodzą nawet ludzie.");
      await powiedz("typ", "Może miał papiery. Daj mu makaronu, to się dowiesz.");
    }
    if (w === 2) {
      await ja("Znasz tę klinikę?");
      await powiedz("typ", "Montowałem tam skrzynkę z prądem. Kod pamiętam tylko po kawie.");
      await ja("Rozumiem to lepiej, niż bym chciał.");
    }
  }
  async function zaplac() {
    if (F().karmiony || ma("makaron")) return powiedz("kucharz", "Jeden wystarczy. Mówię to z troski.");
    await ja("Jeden smutny makaron.");
    await powiedz("kucharz", "Na miejscu czy na później żałować?");
    zabierz("zeton");
    F().kupiony = 1;
    daj("makaron");
    await ja("Na wynos. Żałować będę w domu.");
  }
  async function kucharz() {
    if (F().karmiony || ma("makaron")) return powiedz("kucharz", "Jeden wystarczy. Mówię to z troski.");
    await powiedz("kucharz", "Makaron kosztuje żeton. Zapach gratis.");
    const op = [];
    if (ma("zeton")) op.push(["Zapłać żetonem.", zaplac]);
    op.push(["[Perswazja, 58%] Jestem z kontroli sanitarnej.", async () => {
      await ja("Jestem z kontroli sanitarnej.");
      if (await test("Perswazja", 3, 10)) {
        F().blef = 1;
        await powiedz("kucharz", "Proszę, na koszt firmy. Tego szczura pan nie widział.");
        daj("makaron");
        await ja("Jakiego szczura?");
        await powiedz("kucharz", "Profesjonalista.");
      } else {
        F().zmywak = 1;
        await powiedz("kucharz", "Świetnie! Kontrola zmywa naczynia. Zapraszam.");
        zaslon(1);
        await czekaj(900);
        zaslon(0);
        await ja("Dwie godziny później mam czyste ręce i nowe spojrzenie na karierę.");
        await powiedz("kucharz", "Makaron za robotę. I tak pan lepszy niż poprzedni inspektor.");
        daj("makaron");
      }
    }]);
    op.push(["Tylko się rozglądam.", () => ja("Tylko się rozglądam.")]);
    await op[await wybierz(op.map((o) => o[0]))][1]();
  }
  async function final() {
    if (!F().skan) {
      await powiedz("pani", "Nieaktywna. Skaner jest w klinice.");
      return ja("Oczywiście, że jest.");
    }
    await powiedz("pani", "Aktywna. Proszę mi ją oddać.");
    const w = await wybierz(["Oddaj przepustkę.", "Zatrzymaj ją i skłam."]);
    if (w === 0) {
      await ja("Proszę. Razem z pytaniem, po co psu przepustka.");
      await powiedz("pani", "Za pytania nie płacę.");
      zabierz("przepustka");
    } else {
      await ja("To? To karnet na siłownię.");
      await powiedz("pani", "Szkoda. Kłamie pan prawie tak dobrze jak dawniej.");
      await ja("Jak dawniej?");
    }
    koniec(`${F().kupiony ? "Makaron kupiłeś uczciwie, co na Przedmurzu budzi podejrzenia." : F().blef ? "Makaron wyłudziłeś jako sanepid." : "Na makaron zapracowałeś na zmywaku."} Przepustkę ${w ? "masz w kieszeni, a klientka o tym wie." : "oddałeś, a pytania zostały."} System nadal uważa cię za psa.`);
  }

  // gra/src/sceny/index.ts
  var KOD = { ulica, biuro, komputer, lombard, recepcja, klinika, plac };

  // gra/src/zloz.ts
  function wzrostNa({ glab: [y1, a], przod: [y2, b] }, y) {
    return y1 === y2 ? b : a + (b - a) * Math.max(0, Math.min(1, (y - y1) / (y2 - y1)));
  }
  function zlozScene(id, d, kod = {}) {
    for (const m of Object.keys(kod.miejsca || {})) if (!d.miejsca.some((x) => x.id === m)) console.warn(`Kod sceny „${id}” zna miejsce „${m}”, którego nie ma w dane.js.`);
    const miejsca = d.miejsca.map((m) => {
      const akcje = {}, w = m.wyjscie;
      if (w) akcje.wyjscie = akcje.otworz = akcje.uzyj = () => przejdz(w.scena, w.przy, w.kier);
      for (const [cz, t] of Object.entries(m.teksty || {})) if (t) akcje[cz] = () => ja(t);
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
      skala: (y) => wzrostNa(d.wzrost, y) / WZROST,
      miejsca
    };
  }
  var zloz = (dane, kod) => Object.fromEntries(Object.entries(dane.sceny).map(([id, d]) => [id, zlozScene(id, d, Object.keys(kod).includes(id) ? kod[id] : void 0)]));

  // gra/src/gra.ts
  function start(stan2, dane = window.DANE, obrazy = {}) {
    if (!dane) {
      document.body.textContent = "Nie widzę pliku gra/dane.js. Jeśli gra jest w archiwum ZIP, najpierw wypakuj cały folder.";
      return;
    }
    wczytajTla(dane, obrazy);
    uruchom({ SCENY: zloz(dane, KOD), RZECZY, OSOBY, LACZENIA, ODMOWY, wstep }, stan2);
  }
  if (location.hash === "#edytor" && parent !== window) {
    addEventListener(
      "message",
      function odbierz(e) {
        if (e.source !== parent || e.data?.typ !== "graj") return;
        removeEventListener("message", odbierz);
        const { dane, obrazy, scena, x, y, kier, odWejscia } = e.data;
        start({ scena, x, y, kier, gra: true }, dane, obrazy);
        if (odWejscia) zacznijOd(scena);
      }
    );
    parent.postMessage({ typ: "gotowe" }, "*");
  } else {
    const hot = window.claude?.hot;
    hot?.snapshot?.(() => S);
    if (hot?.ready) hot.ready(start);
    else start(hot?.data);
  }
})();
