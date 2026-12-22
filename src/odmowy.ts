// Co mówi detektyw, gdy dana czynność nie ma sensu. Kwestia jest losowana.
import type { Tresc } from './typy';

export const ODMOWY: Tresc['ODMOWY'] = {
  daj: ['Nie chce. Rozumiem to.', 'Zachowam to dla kogoś, kto doceni.'],
  wez: ['Nie zmieści się pod płaszczem.', 'To już czyjeś. Chyba nawet przykręcone.'],
  uzyj: ['To nie zadziała.', 'Nie. I dobrze wiesz, że nie.', 'Nawet w tym mieście obowiązują jakieś prawa fizyki.'],
  otworz: ['Tego się nie otwiera.', 'Zamknięte. Jak większość spraw w tym mieście.'],
  obejrzyj: ['Widziałem już gorsze.'],
  pchnij: ['Pcham. Ono się nie przejmuje.', 'Mój kręgosłup złożył sprzeciw.'],
  zamknij: ['Już jest zamknięte. Miło, choć raz.', 'Nie ma czego zamykać.'],
  mow: ['Rozmawiałem już z gorszymi słuchaczami.', 'Milczy. Typowy świadek.'],
  osoba: ['Nie mamy o czym rozmawiać.'],
  ciagnij: ['Ciągnę. Nic. Jak moja kariera.', 'Nie puszcza.']
};
