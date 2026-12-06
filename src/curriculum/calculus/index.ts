import type { Unit } from '@/types/curriculum';
import { mvReview } from './t02-multivariable';
import { coordCartesianPolar } from './t03-coordinates';
import { jacobianUnit } from './t04-jacobian';
import { derivAreVectors } from './t05-derivatives-vectors';
import { derivTransform } from './t06-derivative-transformation';

/** Milestone 3 — Trilhas 2–6. A posição na ordem oficial é definida em planned.ts pelo id. */
export const calculusUnits: Unit[] = [mvReview, coordCartesianPolar, jacobianUnit, derivAreVectors, derivTransform];
