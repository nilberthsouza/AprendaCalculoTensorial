import type { Unit } from '@/types/curriculum';
import { geodesicsChristoffel } from './t13a-christoffel';
import { geodesicExamples } from './t13b-geodesic-examples';
import { covdFlat } from './t14-covd-flat';
import { covdComponents } from './t15-covd-components';
import { covdParallelTransport } from './t16a-parallel-transport';
import { covdGeodesics } from './t16b-covd-geodesics';
import { leviCivita } from './t17-levi-civita';

/** Milestone 6 — Trilhas 13–17. A posição na ordem oficial é definida em planned.ts pelo id. */
export const covariantUnits: Unit[] = [geodesicsChristoffel, geodesicExamples, covdFlat, covdComponents, covdParallelTransport, covdGeodesics, leviCivita];
