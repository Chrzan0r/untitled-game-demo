// Typy całej gry. Nazwy scen, przedmiotów, osób i grafik biorą się z list w plikach treści,
// więc po dopisaniu czegoś do listy nazwa od razu działa wszędzie, a literówka jest błędem.
import type { IdGrafiki } from './grafiki';
import type { Flaga } from './flagi';
import type { IdOsoby } from './osoby';
import type { IdRzeczy } from './rzeczy';
import type { IdSceny } from './sceny';

export type { Flaga, IdGrafiki, IdOsoby, IdRzeczy, IdSceny };

export type Punkt = [x: number, y: number];
export type Prostokat = [x: number, y: number, szer: number, wys: number];
export type Kierunek = 'przod' | 'tyl' | 'lewo' | 'prawo';
export type Czasownik = 'daj' | 'wez' | 'uzyj' | 'otworz' | 'obejrzyj' | 'pchnij' | 'zamknij' | 'mow' | 'ciagnij';

/** b = kogo/co, d = kogo/czego, c = komu/czemu, n = z kim/z czym */
export type Odmiana = { b: string; d: string; c: string; n: string };

export type Czynnosc = () => void | Promise<void>;
/** Użycie albo danie przedmiotu; zwrócenie false oznacza zwykłą odmowę. */
export type CzynnoscRzecza = (czasownik: Czasownik) => void | false | Promise<void | false>;

export type Miejsce = {
  /** nazwa przycisku */
  n: string;
  f: Odmiana;
  /** obszar klikania w pikselach gry */
  r: Prostokat;
  /** gdzie staje detektyw; bez tego: środek dolnej krawędzi obszaru */
  stan?: Punkt;
  /** w którą stronę patrzy po dojściu */
  kier?: Kierunek;
  /** czynność pod prawym przyciskiem; bez tego: obejrzyj */
  domysl?: Czasownik;
  /** miejsce istnieje tylko wtedy, gdy to prawda */
  gdy?: () => boolean;
  /** co się dzieje po zwykłym kliknięciu, bez czasownika */
  wyjscie?: Czynnosc;
  /** z tym da się rozmawiać, więc odmowy brzmią inaczej */
  osoba?: 1;
  /** reakcje na przedmioty z ekwipunku */
  rzecz?: Partial<Record<IdRzeczy, CzynnoscRzecza>>;
} & Partial<Record<Czasownik, Czynnosc>>;

/** Coś rysowanego w scenie; y decyduje, czy jest przed detektywem, czy za nim. */
export type Obiekt = { y: number; rys: () => void };

export type Scena = {
  /** wielokąt, po którym wolno chodzić */
  podloga: Punkt[];
  /** wielkość detektywa na danej wysokości sceny */
  skala: (y: number) => number;
  /** rysuje tło; t to czas w sekundach */
  tlo: (t: number) => void;
  miejsca: Miejsce[];
  obiekty?: (t: number) => Obiekt[];
  /** punkty pośrednie trasy, gdy prosta droga prowadzi przez przeszkodę */
  droga?: (skad: Punkt, dokad: Punkt) => Punkt[];
  /** szerokość tła, gdy jest szersze niż ekran */
  szer?: number;
  /** arkusz detektywa narysowany od razu w skali sceny */
  arkusz?: IdGrafiki;
  /** skąd dobiega głos detektywa, gdy siedzi albo go nie widać */
  glos?: Punkt;
  deszcz?: boolean;
  /** zbliżenie, na którym detektywa nie widać */
  bezPostaci?: boolean;
  /** scena umie się narysować bez pliku z tłem */
  rysowana?: boolean;
  /** dźwięk tła z innej sceny; bez tego: nazwa tej sceny */
  dzwiek?: IdSceny;
  /** położenie sceny w kolejnych klatkach intra: x' = a*x + e, y' = d*y + f */
  kadry?: [a: number, d: number, e: number, f: number][];
};

export type Rzecz = {
  /** numer ikony w ikony.png */
  i: number;
  n: string;
  f: Odmiana;
  opis: string;
};

export type Osoba = { kolor: string; p?: Punkt };

export type Stan = {
  scena: IdSceny;
  x: number;
  y: number;
  kier: Kierunek;
  rzeczy: IdRzeczy[];
  flagi: Partial<Record<Flaga, 0 | 1>>;
  gra: boolean;
  siedzi?: 0 | 1;
};

export type Tresc = {
  SCENY: Record<IdSceny, Scena>;
  RZECZY: Record<IdRzeczy, Rzecz>;
  OSOBY: Record<IdOsoby, Osoba>;
  LACZENIA: Partial<Record<`${IdRzeczy}+${IdRzeczy}`, Czynnosc>>;
  ODMOWY: Record<Czasownik | 'osoba', string[]>;
  wstep: Czynnosc;
};

/** Opcja dialogowa na liście wyboru. */
export type Opcja = { l: string; wybor: () => void };
/** To, co jest pod kursorem: miejsce, przedmiot albo opcja dialogowa. */
export type Wskazane = { f?: Odmiana; id?: IdRzeczy; domysl?: Czasownik; l?: string };

/** Podgląd stanu gry dla testów: window.gra */
type Podglad = {
  /** kolejne rzuty kośćmi, na przykład gra.kosci.push(6, 6) */
  kosci: number[];
  readonly stan: Stan;
  readonly zajete: boolean;
  readonly kamera: number;
  readonly bok: number;
  readonly przelot: number | null;
  readonly mowa: string | null;
  readonly zdanie: string;
};

declare global {
  interface Window {
    gra: Podglad;
    webkitAudioContext: typeof AudioContext;
    /** Podgląd na żywo w Claude; poza nim nie istnieje. */
    claude?: { hot?: { data?: Partial<Stan>; snapshot?: (f: () => Stan) => void; ready?: (f: (dane?: Partial<Stan>) => void) => void } };
  }
}
