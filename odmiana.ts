import type { Odmiana } from './typy';

/** Odmiana nazwy: biernik (kogo/co), dopełniacz (kogo/czego), celownik (komu/czemu), narzędnik (z kim/z czym). */
export const f4 = (b: string, d: string, c: string, n: string): Odmiana => ({ b, d, c, n });
