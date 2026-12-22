// Kod scen: animacje, rozmowy i reakcje, które zależą od stanu gry. Układ sceny (podłoga, miejsca, wzrost postaci,
// proste kwestie i wyjścia) jest w gra/dane.js, który zapisuje edytor. Scena bez kodu nie potrzebuje tu wpisu.
import type { IdGrafiki } from '../grafiki';
import type { KodSceny } from '../typy';
import { biuro } from './biuro';
import { klinika } from './klinika';
import { komputer } from './komputer';
import { lombard } from './lombard';
import { plac } from './plac';
import { recepcja } from './recepcja';
import { ulica } from './ulica';

export const KOD = { ulica, biuro, komputer, lombard, recepcja, klinika, plac } satisfies Partial<Record<IdGrafiki, KodSceny>>;
export type IdSceny = keyof typeof KOD;
