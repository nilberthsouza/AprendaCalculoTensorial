import type { Unit } from '@/types/curriculum';
import { metricFlat } from './t10-metric-flat';
import { metricCurved } from './t11-metric-curved';
import { gradientVsD } from './t12a-gradient-d';
import { gradientExplained } from './t12b-gradient-examples';

/** Milestone 5 — Trilhas 10–12. A posição na ordem oficial é definida em planned.ts pelo id. */
export const metricUnits: Unit[] = [metricFlat, metricCurved, gradientVsD, gradientExplained];
