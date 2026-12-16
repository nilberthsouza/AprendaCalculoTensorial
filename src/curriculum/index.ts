import type { Track } from '@/types/curriculum';
import { buildIndex } from '@/engine/progression/curriculum-index';
import { tensorAlgebraTrack } from './tensor-algebra';
import { calculusUnits } from './calculus';
import { formsUnits } from './forms';
import { metricUnits } from './metric';
import { covariantUnits } from './covariant';
import { curvatureUnits } from './curvature';
import { buildLaterTracks } from './planned';

const last = tensorAlgebraTrack.units[tensorAlgebraTrack.units.length - 1]!.id;

/** Currículo completo na ordem oficial: Trilha 1 + Trilhas 2–20 (com conteúdo ou ainda planejadas). */
export const tracks: Track[] = [tensorAlgebraTrack, ...buildLaterTracks(last, [...calculusUnits, ...formsUnits, ...metricUnits, ...covariantUnits, ...curvatureUnits])];

export const curriculum = buildIndex(tracks);
