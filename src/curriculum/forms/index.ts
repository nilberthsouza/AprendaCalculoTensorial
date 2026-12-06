import type { Unit } from '@/types/curriculum';
import { formsAreCovectors } from './t07-forms-covectors';
import { covfieldComponents } from './t08a-field-components';
import { covfieldCovariance } from './t08b-field-covariance';
import { integrationForms } from './t09a-integration';
import { integrationExamples } from './t09b-integration-examples';

/** Milestone 4 — Trilhas 7–9. A posição na ordem oficial é definida em planned.ts pelo id. */
export const formsUnits: Unit[] = [formsAreCovectors, covfieldComponents, covfieldCovariance, integrationForms, integrationExamples];
