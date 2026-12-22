// Typy całej gry. Nazwy scen, przedmiotów, osób i grafik biorą się z list w plikach treści,
// więc po dopisaniu czegoś do listy nazwa od razu działa wszędzie, a literówka jest błędem.
import type { IdGrafiki } from './grafiki';
import type { Flaga } from './flagi';
import type { IdOsoby } from './osoby';
import type { IdRzeczy } from './rzeczy';
import type { IdSceny as IdScenyKodu } from './sceny';

/** Nazwa sceny z edytora. Znana dopiero w trakcie gry, więc w kodzie takiej nie wpiszesz z palca: literówka ma zatrzymać budowanie. */
export type IdNowej = string & { readonly nowa: unique symbol };
export type IdSceny = IdScenyKodu | IdNowej;
export type { Flaga, IdGrafiki, IdOsoby, IdRzeczy };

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
  /** stała nazwa, po której miejsce znajduje kod i wyjścia z innych scen */
  id: string;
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

// ---------- dane.js: to, co ustawia się w edytorze ----------
export type Wyjscie = {
  scena: IdSceny;
  /** id miejsca w tamtej scenie, przy którym staje detektyw; bez tego: punkt wejścia sceny */
  przy?: string;
  kier?: Kierunek;
};
export type DaneMiejsca = Pick<Miejsce, 'id' | 'n' | 'f' | 'r' | 'stan' | 'kier' | 'domysl' | 'osoba'> & {
  /** co mówi detektyw po danej czynności */
  teksty?: Partial<Record<Czasownik, string>>;
  wyjscie?: Wyjscie;
};
export type DaneSceny = Pick<Scena, 'podloga' | 'przeszkody' | 'szer' | 'deszcz' | 'bezPostaci' | 'dzwiek' | 'wejscie' | 'zjazd'> & {
  nazwa: string;
  /** plik w gra/a/; bez tego: grafika o nazwie sceny z grafiki.ts */
  tlo?: string;
  /** wzrost detektywa w pikselach na dwóch wysokościach sceny: [y, wzrost] */
  wzrost: { glab: Punkt; przod: Punkt };
  miejsca: DaneMiejsca[];
};
export type Dane = { sceny: Record<string, DaneSceny> };

// ---------- kod sceny: to, czego edytor nie umie ----------
type KodMiejsca = Pick<Miejsce, 'gdy' | 'wyjscie' | 'rzecz' | Czasownik>;
export type KodSceny = Partial<Pick<Scena, 'tlo' | 'obiekty' | 'glos' | 'rysowana' | 'kadry' | 'wchodzi'>> & {
  /** reakcje pod nazwą (id) miejsca z dane.js */
  miejsca?: Record<string, KodMiejsca>;
};

// ---------- rozmowa edytora z grą w ramce ----------
export type OdGry = { typ: 'gotowe' };
export type OdEdytora = { typ: 'graj'; dane: Dane; obrazy: Record<string, string>; scena: IdSceny; x: number; y: number; kier: Kierunek; odWejscia: boolean };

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
  /** wielokąty na podłodze, które trzeba obejść */
  przeszkody?: Punkt[][];
  /** gdzie staje i jak patrzy ktoś, kto wchodzi do sceny */
  wejscie: { p: Punkt; kier: Kierunek };
  /** co się dzieje przy wejściu; bez tego: detektyw staje w punkcie wejścia, a za pierwszym razem jest zjazd kamery */
  wchodzi?: Czynnosc;
  /** zjazd kamery po tle wyższym niż ekran: postój na górze i czas jazdy, w sekundach */
  zjazd?: { postoj: number; czas: number };
  /** szerokość tła, gdy jest szersze niż ekran */
  szer?: number;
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
  /** sceny, w których detektyw już był */
  byl: string[];
};

export type Tresc = {
  SCENY: Record<string, Scena>;
  RZECZY: Record<IdRzeczy, Rzecz>;
  OSOBY: Record<IdOsoby, Osoba>;
  LACZENIA: Partial<Record<`${IdRzeczy}+${IdRzeczy}`, Czynnosc>>;
  ODMOWY: Record<Czasownik | 'osoba', string[]>;
  wstep: Czynnosc;
};

/** Opcja dialogowa na liście wyboru. */
export type Opcja = { l: string; wybor: () => void; /** pole do klikania w scenie zamiast wiersza w panelu */ r?: Prostokat };
/** To, co jest pod kursorem: miejsce, przedmiot albo opcja dialogowa. */
export type Wskazane = { f?: Odmiana; id?: string; domysl?: Czasownik; l?: string };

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
    /** gra/dane.js */
    DANE?: Dane;
    webkitAudioContext: typeof AudioContext;
    /** Podgląd na żywo w Claude; poza nim nie istnieje. */
    claude?: { hot?: { data?: Partial<Stan>; snapshot?: (f: () => Stan) => void; ready?: (f: (dane?: Partial<Stan>) => void) => void } };
  }
}
