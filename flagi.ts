// Co się już wydarzyło w grze. Nową flagę dopisz tutaj, dopiero wtedy da się jej użyć.
export type Flaga =
  // ulica
  | 'zlecenie' // klientka zleciła zdobycie obroży
  | 'karmiony' // pies zjadł makaron
  | 'skrzynia' // chip wyciągnięty
  | 'kod' // typ podał kod do skrzynki z prądem
  | 'kupiony' // makaron za żeton
  | 'blef' // makaron za udawanie sanepidu
  | 'zmywak' // makaron za zmywanie
  // biuro
  | 'biuro' // detektyw już tu był
  | 'klient' // klient się przedstawił
  | 'komputer' // detektyw już siedział przy komputerze
  | 'ekran' // komputer jest włączony
  // lombard
  | 'lombard' // detektyw już tu był
  // recepcja
  | 'recepcja' // detektyw już tu był
  | 'wpuszczony' // recepcjonista otworzył drzwi do sali
  // plac pod bramą
  | 'plac' // detektyw już tu był, więc bez zjazdu kamery
  // klinika
  | 'klinika' // detektyw już tu był
  | 'kubek' // kubek zabrany z podłogi
  | 'szafka' // szafka otwarta
  | 'prad' // prąd włączony
  | 'skan' // przepustka aktywna
  | 'skan2'; // skan skomentowany
