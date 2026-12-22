// Przedmioty: i = numer ikony w ikony.png, n = nazwa, f = odmiana, opis = co mówi detektyw.
import { F, ja } from './silnik';
import { f4 } from './odmiana';
import type { Rzecz, Tresc } from './typy';

export const RZECZY = {
  notatka: { i: 0, n: 'Notatka', f: f4('notatkę', 'notatki', 'notatce', 'z notatką'), opis: '„Kod do skrzynki w klinice: 0000”. Zapisałem, żeby nie zapomnieć.' },
  lupa: { i: 1, n: 'Lupa', f: f4('lupę', 'lupy', 'lupie', 'z lupą'), opis: 'Lupa. Powiększa problemy.' },
  przepustka: { i: 2, n: 'Przepustka', f: f4('przepustkę', 'przepustki', 'przepustce', 'z przepustką'), get opis(): string { return F().skan ? 'Aktywna. Według systemu jestem psem, rasa mieszana.' : 'Przepustka za mur. „NOT ACTIVE. SCAN HOLDER.” Czyli najpierw skan.'; } },
  zapalniczka: { i: 3, n: 'Zapalniczka', f: f4('zapalniczkę', 'zapalniczki', 'zapalniczce', 'z zapalniczką'), opis: 'Zapalniczka. Rzuciłem palenie. Ona o tym nie wie.' },
  kubek: { i: 5, n: 'Kubek kawy', f: f4('kubek kawy', 'kubka kawy', 'kubkowi kawy', 'z kubkiem kawy'), opis: 'Zimna kawa z podłogi kliniki. Piłem gorszą.' },
  chip: { i: 6, n: 'Spalony chip', f: f4('spalony chip', 'spalonego chipu', 'spalonemu chipowi', 'ze spalonym chipem'), opis: 'Pachnie jak tost i czyjeś zmarnowane marzenia.' },
  zeton: { i: 7, n: 'Żeton', f: f4('żeton', 'żetonu', 'żetonowi', 'z żetonem'), opis: 'Waluta Przedmurza. Nic niewarta, ale wszyscy się zgadzają, że ile.' },
  makaron: { i: 8, n: 'Smutny makaron', f: f4('smutny makaron', 'smutnego makaronu', 'smutnemu makaronowi', 'ze smutnym makaronem'), opis: 'Jedna kluska leży twarzą w dół.' }
} satisfies Record<string, Rzecz>;
export type IdRzeczy = keyof typeof RZECZY;

// Łączenie dwóch przedmiotów z ekwipunku. Kolejność nazw nie ma znaczenia.
export const LACZENIA: Tresc['LACZENIA'] = {
  'zapalniczka+notatka': () => ja('Palenie dowodów. Wróciłyby dawne czasy.'),
  'zapalniczka+kubek': () => ja('Podgrzana smakowałaby bardziej jak podłoga.'),
  'zapalniczka+makaron': () => ja('On już swoje wycierpiał.'),
  'lupa+chip': () => ja('W powiększeniu jest spalony jeszcze bardziej.'),
  'lupa+przepustka': () => ja('Drobny druk: „Holder must be alive”. Zawsze jakiś haczyk.')
};
