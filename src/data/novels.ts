import {ANTIGONE} from './antigone';
import {BOITE_MERVEILLES} from './boiteMerveilles';
import {DERNIER_JOUR} from './dernierJour';
import type {Novel, NovelId} from '../types';

export const HERO_LIBRARY_IMAGE = '/src/assets/images/hero_moroccan_library_1798678115903.jpg';

export const NOVELS: Novel[] = [BOITE_MERVEILLES, ANTIGONE, DERNIER_JOUR];

export const NOVEL_MAP: Record<NovelId, Novel> = {
  'boite-merveilles': BOITE_MERVEILLES,
  antigone: ANTIGONE,
  'dernier-jour': DERNIER_JOUR,
};

export const TOTAL_CHAPTERS = NOVELS.reduce((sum, n) => sum + n.chapters.length, 0);
