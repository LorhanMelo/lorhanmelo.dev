// Every model the stage can show, by id. The ids are what src/data/site.ts refers to.

import type { Model } from './common';
import { snake, dachshund, crocodile, shark, orca } from './animals';
import { guitar, amp, pedal, ozzy } from './music';
import { pipe, books, bust } from './art';
import { crest, dinamite, freeKick, letter } from './vasco';

export const MODELS = {
  snake,
  dachshund,
  crocodile,
  shark,
  orca,
  guitar,
  amp,
  pedal,
  ozzy,
  pipe,
  books,
  bust,
  crest,
  dinamite,
  freeKick,
  letter,
} satisfies Record<string, () => Model>;

export type ModelId = keyof typeof MODELS;
