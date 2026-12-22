// Lista scen. Nowa scena: plik w tym folderze, wpis tutaj i tło o tej samej nazwie w grafiki.ts.
import type { IdGrafiki } from '../grafiki';
import type { Scena } from '../typy';
import { biuro } from './biuro';
import { klinika } from './klinika';
import { komputer } from './komputer';
import { lombard } from './lombard';
import { plac } from './plac';
import { recepcja } from './recepcja';
import { ulica } from './ulica';

export const SCENY = { ulica, biuro, komputer, lombard, recepcja, klinika, plac } satisfies Partial<Record<IdGrafiki, Scena>>;
export type IdSceny = keyof typeof SCENY;
