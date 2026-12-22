// Ulica: startowa scena. Fabuła, klientka i typ z plecakiem są zastępczy.
import { F, S, czekaj, daj, idz, intro, ja, jedz, koniec, ma, powiedz, test, uniesienie, wybierz, zabierz, zaslon } from '../silnik';
import { RUCH, SH, g, img, jest } from '../plotno';
import { f4 } from '../odmiana';
import type { Czynnosc, Obiekt, Scena } from '../typy';
import { doBiura } from './biuro';
import { doLombardu } from './lombard';
import { doPlacu } from './plac';
import { doRecepcji } from './recepcja';

export async function wstep() {
  if (RUCH) await czekaj(600);
  if (await intro()) { S.x = -32; S.y = 206; S.kier = 'prawo'; await idz(150, 202); S.kier = 'przod'; await czekaj(300); }
  await ja('Pada. Tu zawsze pada. Podobno to woda.');
  await ja('Klientka miała czekać na ulicy. Podejdźmy.');
}

const NEONY = [[41, 37, 34, 16, 0], [208, 83, 21, 7, 3.1], [185, 66, 7, 20, 5.2], [260, 78, 23, 14, 7.7]];
const patrzWGore = async (t: string) => { S.kier = 'tyl'; await jedz(1); await powiedz('ja', t, [160, 96 - uniesienie()]); await jedz(0); };
const czlowiek = (kl: number, x: number, y: number, faza: number): Obiekt => ({ y, rys() { g.fillStyle = 'rgba(12,7,26,.5)'; g.fillRect(x - 8, y - 1, 17, 2); g.fillRect(x - 5, y + 1, 11, 1); if (jest('ludzie')) g.drawImage(img.ludzie, (kl * 2 + (RUCH && Math.sin(performance.now() / 900 + faza) > 0 ? 1 : 0)) * 20, 0, 20, 46, x - 10, y - 45, 20, 46); } });
// Położenie sceny w kolejnych klatkach najazdu: x' = a*x + e, y' = d*y + f (wylicza gra/zrodla/intro-ulicy.py)
const KADRY: Scena['kadry'] = [[0.71,0.6623,46.4236,76.5804],[0.7106,0.6629,46.3301,76.4388],[0.7123,0.6648,46.0562,76.0242],[0.7151,0.6679,45.6118,75.3501],[0.7189,0.6722,45.0058,74.4288],[0.7236,0.6775,44.2467,73.2714],[0.7293,0.6839,43.3429,71.8882],[0.7358,0.6913,42.3023,70.2889],[0.7431,0.6995,41.1327,68.483],[0.7511,0.7087,39.842,66.4799],[0.7599,0.7186,38.4383,64.2891],[0.7693,0.7294,36.9297,61.9209],[0.7793,0.7408,35.3247,59.3858],[0.7899,0.7529,33.6321,56.6955],[0.801,0.7656,31.8612,53.8623],[0.8125,0.7789,30.0219,50.9001],[0.8243,0.7926,28.1246,47.824],[0.8365,0.8066,26.1804,44.6505],[0.8488,0.821,24.2011,41.3981],[0.8613,0.8356,22.199,38.0865],[0.8739,0.8503,20.1876,34.7377],[0.8864,0.865,18.1809,31.3753],[0.8988,0.8796,16.1937,28.025],[0.911,0.8939,14.2415,24.7142],[0.9229,0.908,12.3408,21.4722],[0.9344,0.9215,10.5085,18.3301],[0.9453,0.9345,8.7624,15.3204],[0.9555,0.9467,7.1205,12.477],[0.965,0.958,5.6016,9.8352],[0.9736,0.9683,4.2245,7.4307],[0.9812,0.9774,3.0084,5.3],[0.9877,0.9852,1.9724,3.4794],[0.9929,0.9915,1.1353,2.005],[0.9968,0.9961,0.5158,0.9116],[0.9992,0.999,0.1317,0.2328],[1.0,1.0,0.0,0.0]];
export const ulica: Scena = {
  kadry: KADRY,
  podloga: [[138, 133], [174, 133], [212, 144], [246, 156], [266, 158], [252, 170], [282, 182], [312, 200], [312, 212], [8, 212], [8, 194], [34, 180], [62, 172], [58, 158], [86, 146], [112, 137]],
  skala: y => Math.max(.2, (y - 111) / 106), deszcz: true,
  tlo(t) { g.drawImage(img.ulica, 0, SH - img.ulica.naturalHeight); if (RUCH) for (const [x, y, w, h, f] of NEONY) { const s = Math.sin(t * .9 + f) + Math.sin(t * 2.3 + f * 2); if (s > 1.6 && Math.sin(t * 40) > 0) { g.fillStyle = 'rgba(12,8,26,.6)'; g.fillRect(x, y, w, h); } } },
  obiekty: t => [czlowiek(1, 114, 153, 0), czlowiek(0, 189, 152, 2), { y: 159, rys() { const k = RUCH && Math.sin(t * (F().karmiony ? 9 : 2)) > 0 ? 1 : 0; if (jest('pies')) g.drawImage(img.pies, k * 32, 0, 32, 22, 203, 138, 32, 22); } }],
  miejsca: [
    { n: 'Mur', f: f4('mur', 'muru', 'murowi', 'z murem'), r: [132, 0, 48, 58], stan: [158, 146], kier: 'tyl', obejrzyj: () => patrzWGore('Mur. Po tamtej stronie mają windy, trawniki i ludzi, którzy nie odbierają ode mnie telefonów.'), pchnij: () => ja('Wielu próbowało. Stoi.'), mow: () => ja('Mówić do ściany. Czyli jak w urzędzie.') },
    { n: 'Drzwi kliniki', f: f4('drzwi kliniki', 'drzwi kliniki', 'drzwiom kliniki', 'z drzwiami kliniki'), r: [76, 98, 18, 42], stan: [88, 147], kier: 'tyl', domysl: 'otworz', wyjscie: doRecepcji, otworz: doRecepcji, uzyj: doRecepcji, obejrzyj: () => ja('Wejście do kliniki. Dzwonek działa. Personel niekoniecznie.') },
    { n: 'Szyld kliniki', f: f4('szyld „Street Clinic”', 'szyldu „Street Clinic”', 'szyldowi', 'z szyldem'), r: [40, 36, 36, 18], stan: [80, 164], kier: 'lewo', obejrzyj: () => ja('„Street Clinic”. Uliczna klinika. Drzwi są kawałek dalej, pod lampą.') },
    { n: 'Szyld napraw', f: f4('szyld „Cyber Repairs”', 'szyldu „Cyber Repairs”', 'szyldowi', 'z szyldem'), r: [226, 40, 34, 18], stan: [240, 178], kier: 'tyl', obejrzyj: () => ja('Naprawiają protezy. Gwarancja do rogu ulicy. Ortografii nie obejmuje.') },
    { n: 'Drzwi do biura', f: f4('drzwi do biura', 'drzwi do biura', 'drzwiom do biura', 'z drzwiami do biura'), r: [201, 96, 15, 40], stan: [204, 147], kier: 'tyl', domysl: 'otworz', wyjscie: doBiura, otworz: doBiura, uzyj: doBiura, obejrzyj: () => ja('Moje biuro. Pod szyldem motelu, więc klienci mylą się w obie strony.') },
    { n: 'Motel', f: f4('motel', 'motelu', 'motelowi', 'z motelem'), r: [206, 67, 24, 23], stan: [212, 158], kier: 'tyl', obejrzyj: () => ja('Pokoje na godziny. Karaluchy na stałe.') },
    { n: 'Lombard', f: f4('lombard', 'lombardu', 'lombardowi', 'z lombardem'), r: [22, 78, 30, 77], stan: [60, 160], kier: 'lewo', domysl: 'otworz', wyjscie: doLombardu, otworz: doLombardu, uzyj: doLombardu, obejrzyj: () => ja('Lombard. Moja odznaka spędziła tu więcej czasu niż ja w pracy.'), pchnij: doLombardu, mow: () => ja('Przez drzwi nikt się jeszcze nie wytargował. Wejdę.') },
    { n: 'Bar Sad Noodle', f: f4('bar „Sad Noodle”', 'kucharza z „Sad Noodle”', 'kucharzowi', 'z kucharzem'), r: [259, 76, 30, 66], stan: [256, 168], kier: 'prawo', osoba: 1, domysl: 'mow', obejrzyj: () => ja('„Sad Noodle”. Smutny makaron. Nazwa jest ostrzeżeniem.'), mow: kucharz, otworz: () => powiedz('kucharz', 'Zamawiamy przez okienko. W środku jest gorzej.'), rzecz: { zeton: zaplac, kubek: () => powiedz('kucharz', 'Swojej kawy nie wnosimy. Moja jest gorsza i kosztuje.') } },
    { n: 'Skrzynia', f: f4('skrzynię', 'skrzyni', 'skrzyni', 'ze skrzynią'), r: [0, 140, 32, 34], stan: [44, 188], kier: 'lewo', domysl: 'otworz', obejrzyj: () => ja('Skrzynia na odpady. W tej dzielnicy: centrum handlowe.'), otworz: skrzynia, wez: skrzynia, uzyj: skrzynia, zamknij: () => ja('Zostawię otwartą. Niech się wietrzy.'), pchnij: () => ja('W środku coś odepchnęło.') },
    { n: 'Typ z plecakiem', f: f4('typa z plecakiem', 'typa z plecakiem', 'typowi z plecakiem', 'z typem z plecakiem'), r: [105, 108, 19, 46], stan: [134, 156], kier: 'lewo', osoba: 1, domysl: 'mow', obejrzyj: () => ja('Stoi tu od rana. Albo na kogoś czeka, albo to bardzo oszczędny napad.'), mow: typ, pchnij: () => powiedz('typ', 'Ej. Nic nie poczułem.'),
      rzecz: { kubek: async () => { await ja('Kawa. Zimna, z podłogi.'); await powiedz('typ', 'Jak w domu.'); zabierz('kubek'); await powiedz('typ', 'Kod do skrzynki w klinice to 0000.'); await ja('Cztery zera?'); await powiedz('typ', 'Mieli 1234, ale ktoś się włamał.'); daj('notatka'); F().kod = 1; } } },
    { n: 'Klientka', f: f4('klientkę', 'klientki', 'klientce', 'z klientką'), r: [180, 107, 19, 46], stan: [170, 157], kier: 'prawo', osoba: 1, domysl: 'mow', obejrzyj: () => ja('Płaszcz bez łat, buty bez błota. Nie jest stąd.'), mow: klientka, rzecz: { przepustka: final } },
    { n: 'Pies', f: f4('psa', 'psa', 'psu', 'z psem'), r: [203, 138, 32, 22], stan: [196, 164], kier: 'prawo', osoba: 1, domysl: 'obejrzyj', obejrzyj: () => ja(F().karmiony ? 'Pies. Najedzony. Jeden z nas.' : 'Pies. Albo bardzo pewny siebie szczur. Ma coś przy obroży.'),
      mow: async () => { await powiedz('pies', F().karmiony ? 'Hau.' : 'Wrrr.'); await ja(F().karmiony ? 'I wzajemnie.' : 'Głodny. Znam ten ton.'); }, wez: async () => { await powiedz('pies', 'Wrrr!'); await ja('Negocjacje siłowe odpadają.'); }, pchnij: () => powiedz('pies', 'Wrrr.'), ciagnij: () => powiedz('pies', 'Wrrr.'),
      rzecz: { makaron: async () => { if (!F().zlecenie) return ja('Najpierw niech mi ktoś za to zapłaci. Porozmawiam z klientką.'); zabierz('makaron'); F().karmiony = 1; await powiedz('pies', 'Mlask.'); await ja('Dobry pies. A co my tu mamy przy obroży?'); daj('przepustka'); await ja('Przepustka za mur. Nieaktywna, najpierw trzeba zeskanować posiadacza.'); await ja('Proste zlecenie właśnie przestało być proste.'); }, kubek: () => ja('Pies na kofeinie. Miasto nie jest gotowe.') } },
    { n: 'Opony', f: f4('opony', 'opon', 'oponom', 'z oponami'), r: [278, 143, 42, 34], stan: [272, 192], kier: 'prawo', obejrzyj: () => ja('Opony. Zimowe. Optymista.'), wez: () => ja('Nie mam nawet auta, do którego nie pasują.') },
    { n: 'Przejście pod bramę', f: f4('przejście pod bramę', 'przejścia pod bramę', 'przejściu', 'z przejściem'), r: [134, 104, 44, 30], stan: [157, 134], kier: 'tyl', domysl: 'uzyj', wyjscie: doPlacu, uzyj: doPlacu, otworz: doPlacu, obejrzyj: () => ja('Koniec ulicy, a za nim mur i brama. Ruch w obie strony, wpuszczają w jedną.') }
  ]
};
async function skrzynia() { if (F().skrzynia) return ja('Drugi raz tam nie sięgam. Coś mi uścisnęło rękę.'); F().skrzynia = 1; await ja('Fuj. Fuj. O, spalony chip!'); daj('chip'); }
async function klientka() {
  if (ma('przepustka')) { await powiedz('pani', 'Ma pan obrożę?'); if (F().skan) return ja('Mam coś lepszego. Wystarczy, że to oddam.'); await ja('Mam przepustkę. Nieaktywną.'); return powiedz('pani', 'Skaner jest w klinice. Proszę wrócić, kiedy będzie działać.'); }
  if (F().zlecenie) { await powiedz('pani', 'Znalazł go pan?'); return ja('Jest tam. Negocjujemy.'); }
  await powiedz('pani', 'Pan jest tym detektywem? Zginął mi pies.');
  for (;;) {
    const w = await wybierz(['Stoi trzy metry za panią.', 'Jak się wabi?', 'Biorę sprawę. Ile pani płaci?']);
    if (w === 0) { await ja('Stoi trzy metry za panią.'); await powiedz('pani', 'Niemożliwe. Mój przychodzi, kiedy go wołam.'); await ja('A wołała go pani?'); await powiedz('pani', 'Nie. Nie chciałam mu przeszkadzać.'); }
    if (w === 1) { await ja('Jak się wabi?'); await powiedz('pani', 'Faktura.'); await ja('To wyjaśnia, czemu nikt go nie szuka.'); }
    if (w === 2) { await ja('Biorę sprawę. Ile pani płaci?'); await powiedz('pani', 'Połowę teraz, połowę później.'); await ja('A teraz to kiedy?'); await powiedz('pani', 'Później. Interesuje mnie tylko jego obroża.'); F().zlecenie = 1; return ja('Obroża. Nie pies. Zanotowałem.'); }
  }
}
async function typ() {
  if (F().kod) { await powiedz('typ', 'Dobra kawa. Nuta linoleum.'); return; }
  await powiedz('typ', 'Nic nie widziałem.');
  const w = await wybierz(['O nic nie pytałem.', 'Czyj to pies?', 'Znasz tę klinikę?']);
  if (w === 0) { await ja('O nic nie pytałem.'); await powiedz('typ', 'To dobrze. Bo nic nie widziałem.'); }
  if (w === 1) { await ja('Czyj to pies?'); await powiedz('typ', 'Niczyj. Przyszedł wczoraj od strony bramy. Sam.'); await ja('Przez bramę nie przechodzą nawet ludzie.'); await powiedz('typ', 'Może miał papiery. Daj mu makaronu, to się dowiesz.'); }
  if (w === 2) { await ja('Znasz tę klinikę?'); await powiedz('typ', 'Montowałem tam skrzynkę z prądem. Kod pamiętam tylko po kawie.'); await ja('Rozumiem to lepiej, niż bym chciał.'); }
}
async function zaplac() { if (F().karmiony || ma('makaron')) return powiedz('kucharz', 'Jeden wystarczy. Mówię to z troski.'); await ja('Jeden smutny makaron.'); await powiedz('kucharz', 'Na miejscu czy na później żałować?'); zabierz('zeton'); F().kupiony = 1; daj('makaron'); await ja('Na wynos. Żałować będę w domu.'); }
async function kucharz() {
  if (F().karmiony || ma('makaron')) return powiedz('kucharz', 'Jeden wystarczy. Mówię to z troski.');
  await powiedz('kucharz', 'Makaron kosztuje żeton. Zapach gratis.');
  const op: [string, Czynnosc][] = []; if (ma('zeton')) op.push(['Zapłać żetonem.', zaplac]);
  op.push(['[Perswazja, 58%] Jestem z kontroli sanitarnej.', async () => {
    await ja('Jestem z kontroli sanitarnej.');
    if (await test('Perswazja', 3, 10)) { F().blef = 1; await powiedz('kucharz', 'Proszę, na koszt firmy. Tego szczura pan nie widział.'); daj('makaron'); await ja('Jakiego szczura?'); await powiedz('kucharz', 'Profesjonalista.'); }
    else { F().zmywak = 1; await powiedz('kucharz', 'Świetnie! Kontrola zmywa naczynia. Zapraszam.'); zaslon(1); await czekaj(900); zaslon(0); await ja('Dwie godziny później mam czyste ręce i nowe spojrzenie na karierę.'); await powiedz('kucharz', 'Makaron za robotę. I tak pan lepszy niż poprzedni inspektor.'); daj('makaron'); } }]);
  op.push(['Tylko się rozglądam.', () => ja('Tylko się rozglądam.')]);
  await op[await wybierz(op.map(o => o[0]))][1]();
}
async function final() {
  if (!F().skan) { await powiedz('pani', 'Nieaktywna. Skaner jest w klinice.'); return ja('Oczywiście, że jest.'); }
  await powiedz('pani', 'Aktywna. Proszę mi ją oddać.');
  const w = await wybierz(['Oddaj przepustkę.', 'Zatrzymaj ją i skłam.']);
  if (w === 0) { await ja('Proszę. Razem z pytaniem, po co psu przepustka.'); await powiedz('pani', 'Za pytania nie płacę.'); zabierz('przepustka'); }
  else { await ja('To? To karnet na siłownię.'); await powiedz('pani', 'Szkoda. Kłamie pan prawie tak dobrze jak dawniej.'); await ja('Jak dawniej?'); }
  koniec(`${F().kupiony ? 'Makaron kupiłeś uczciwie, co na Przedmurzu budzi podejrzenia.' : F().blef ? 'Makaron wyłudziłeś jako sanepid.' : 'Na makaron zapracowałeś na zmywaku.'} Przepustkę ${w ? 'masz w kieszeni, a klientka o tym wie.' : 'oddałeś, a pytania zostały.'} System nadal uważa cię za psa.`);
}
