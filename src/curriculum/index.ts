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
import { quantumTrack } from './quantum';
import { mechanicsTrack } from './mechanics';
import { deepLearningTrack } from './deeplearning';
import { buildLaterTracks } from './planned';
import { paceTracks } from './pacing';
import { withAutoRecall } from './auto-recall';

/**
 * Pós-processamento comum a todos os cursos, nesta ordem: cadência (leve → pesado, sem contas seguidas) e
 * revisão espaçada automática entre lições. Os arquivos de conteúdo não mudam.
 */
const finish = (ts: Track[]): Track[] => withAutoRecall(paceTracks(ts));
import { withInteractive } from './interactive/apply';
import { tensorInteractive } from './interactive/tensor';
import { groupInteractive, metricInteractive } from './interactive/courses';

const last = tensorAlgebraTrack.units[tensorAlgebraTrack.units.length - 1]!.id;

/** Currículo completo na ordem oficial: Trilha 1 + Trilhas 2–20 (com conteúdo ou ainda planejadas). */
export const tracks: Track[] = finish(withInteractive([tensorAlgebraTrack, ...buildLaterTracks(last, [...calculusUnits, ...formsUnits, ...metricUnits, ...covariantUnits, ...curvatureUnits])], tensorInteractive));

/** Curso Espaços Métricos Academy (independente do currículo tensorial acima). */
export const metricTracks: Track[] = finish(withInteractive([metricSpacesTrack], metricInteractive));

/** Todos os cursos, na ordem usada pelo índice: Tensor Academy, depois Espaços Métricos. */
/** Curso Group Theory Academy. */
export const groupTracks: Track[] = finish(withInteractive([groupTheoryTrack], groupInteractive));

/** Curso Quantum Academy (computação quântica). */
export const quantumTracks: Track[] = finish([quantumTrack]);

/** Curso Mecânica Analítica Academy. */
export const mechanicsTracks: Track[] = finish([mechanicsTrack]);

/** Curso Deep Learning Academy (da regressão linear aos LLMs). */
export const deepLearningTracks: Track[] = finish([deepLearningTrack]);

export const allTracks: Track[] = [...tracks, ...metricTracks, ...groupTracks, ...quantumTracks, ...mechanicsTracks, ...deepLearningTracks];

export const curriculum = buildIndex(allTracks);
