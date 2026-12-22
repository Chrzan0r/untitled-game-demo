// Start: podaje silnikowi treść gry.
import { LACZENIA, RZECZY } from './rzeczy';
import { ODMOWY } from './odmowy';
import { OSOBY } from './osoby';
import { SCENY } from './sceny';
import { S, uruchom } from './silnik';
import type { Stan } from './typy';
import { wstep } from './sceny/ulica';

const start = (dane?: Partial<Stan>) => uruchom({ SCENY, RZECZY, OSOBY, LACZENIA, ODMOWY, wstep }, dane);
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
if (hot?.ready) hot.ready(start);
else start(hot?.data);
