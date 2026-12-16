import type { Unit } from '@/types/curriculum';
import { lieBracket } from './t18a-lie-bracket';
import { flowUnit } from './t18b-flow';
import { torsionUnit } from './t18c-torsion';
import { riemannMeaning } from './t19a-riemann-meaning';
import { riemannComponents } from './t19b-riemann-components';
import { ricciMeaning } from './t20a-ricci-meaning';
import { ricciVolume } from './t20b-ricci-volume';
import { ricciProperties } from './t20c-ricci-properties';

/** Milestone 7 — Trilhas 18–20. A posição na ordem oficial é definida em planned.ts pelo id. */
export const curvatureUnits: Unit[] = [lieBracket, flowUnit, torsionUnit, riemannMeaning, riemannComponents, ricciMeaning, ricciVolume, ricciProperties];
