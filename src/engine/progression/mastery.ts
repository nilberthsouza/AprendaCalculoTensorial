import type { ProgressState } from '@/types/progress';
import type { CurriculumIndex } from './curriculum-index';

export const MASTERY_MIN_TYPES = 3;
export const MASTERY_MIN_ACCURACY = 0.8;
export const MASTERY_MIN_RECENT = 4;
export const MASTERY_MIN_DAYS = 2;

/**
 * Domínio de um conceito (≠ conclusão de lição):
 *  - acertos em pelo menos min(3, nº de formatos disponíveis para o conceito) formatos diferentes, e
 *  - taxa de acerto ≥ 80% nas últimas respostas, com pelo menos 4 respostas registradas, e
 *  - acertos em pelo menos 2 dias diferentes (repetição espaçada: uma única sessão nunca basta).
 */
export function isConceptMastered(state: ProgressState, concept: string, idx: CurriculumIndex): boolean {
  const rec = state.concepts[concept];
  if (!rec) return false;
  const available = idx.conceptTypes.get(concept)?.size ?? 0;
  if (available === 0) return false;
  const need = Math.min(MASTERY_MIN_TYPES, available);
  const typesCorrect = Object.values(rec.types).filter((t) => t && t.correct > 0).length;
  if (typesCorrect < need) return false;
  if (rec.recent.length < MASTERY_MIN_RECENT) return false;
  if (rec.correctDays.length < MASTERY_MIN_DAYS) return false;
  const acc = rec.recent.filter(Boolean).length / rec.recent.length;
  return acc >= MASTERY_MIN_ACCURACY;
}

export function conceptAccuracy(state: ProgressState, concept: string): number | null {
  const rec = state.concepts[concept];
  if (!rec || rec.recent.length === 0) return null;
  return rec.recent.filter(Boolean).length / rec.recent.length;
}
