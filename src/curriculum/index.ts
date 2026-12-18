import type { Track } from '@/types/curriculum';
import { buildIndex } from '@/engine/progression/curriculum-index';
import { tensorAlgebraTrack } from './tensor-algebra';
import { calculusUnits } from './calculus';
import { formsUnits } from './forms';
import { metricUnits } from './metric';
import { covariantUnits } from './covariant';
import { curvatureUnits } from './curvature';
import { metricSpacesTrack } from './metric-spaces';
import { groupTheoryTrack } from './group-theory';
import { buildLaterTracks } from './planned';

const last = tensorAlgebraTrack.units[tensorAlgebraTrack.units.length - 1]!.id;

/** Currículo completo na ordem oficial: Trilha 1 + Trilhas 2–20 (com conteúdo ou ainda planejadas). */
export const tracks: Track[] = [tensorAlgebraTrack, ...buildLaterTracks(last, [...calculusUnits, ...formsUnits, ...metricUnits, ...covariantUnits, ...curvatureUnits])];

/** Curso Espaços Métricos Academy (independente do currículo tensorial acima). */
export const metricTracks: Track[] = [metricSpacesTrack];

/** Todos os cursos, na ordem usada pelo índice: Tensor Academy, depois Espaços Métricos. */
/** Curso Group Theory Academy. */
export const groupTracks: Track[] = [groupTheoryTrack];

export const allTracks: Track[] = [...tracks, ...metricTracks, ...groupTracks];

export const curriculum = buildIndex(allTracks);
