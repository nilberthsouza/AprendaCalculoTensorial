import type { Exercise } from '@/types/curriculum';
import type { ProgressState } from '@/types/progress';
import type { CurriculumIndex } from '../progression/curriculum-index';
import { conceptAccuracy } from '../progression/mastery';
import { isDue, reviewPriority } from './leitner';

export interface ReviewItem {
  exercise: Exercise;
  priority: number;
}

/** Exercícios já respondidos e atualmente devidos, do mais urgente ao menos. */
export function dueReviewItems(state: ProgressState, idx: CurriculumIndex, now: Date): ReviewItem[] {
  const out: ReviewItem[] = [];
  for (const [id, rec] of Object.entries(state.exercises)) {
    const ref = idx.exercisesById.get(id);
    if (!ref) continue; // exercício removido do currículo
    if (!isDue(rec, now)) continue;
    out.push({ exercise: ref.exercise, priority: reviewPriority(rec, now) });
  }
  return out.sort((a, b) => b.priority - a.priority || a.exercise.id.localeCompare(b.exercise.id));
}

export function buildReviewSession(state: ProgressState, idx: CurriculumIndex, now: Date, size = 8): Exercise[] {
  return dueReviewItems(state, idx, now).slice(0, size).map((i) => i.exercise);
}

export interface WeakConcept {
  concept: string;
  accuracy: number;
  attempts: number;
}

/** Conceitos com menor taxa de acerto recente (mínimo 2 respostas), do pior para o melhor. */
export function weakConcepts(state: ProgressState, limit = 5): WeakConcept[] {
  return Object.entries(state.concepts)
    .map(([concept, rec]) => ({ concept, accuracy: conceptAccuracy(state, concept) ?? 1, attempts: rec.attempts }))
    .filter((c) => c.attempts >= 2 && c.accuracy < 0.8)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
    .slice(0, limit);
}
