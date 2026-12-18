import type { CourseId, Unit } from '@/types/curriculum';
import type { ProgressState } from '@/types/progress';
import type { CurriculumIndex } from './curriculum-index';
import { isConceptMastered } from './mastery';

export type UnitStatus = 'locked' | 'available' | 'in-progress' | 'completed' | 'mastered';
export type LessonStatus = 'locked' | 'available' | 'in-progress' | 'completed';

export const UNIT_STATUS_LABEL: Record<UnitStatus, string> = {
  locked: 'Bloqueada',
  available: 'Disponível',
  'in-progress': 'Em andamento',
  completed: 'Concluída',
  mastered: 'Dominada',
};

export function completedLessonCount(state: ProgressState, unit: Unit): number {
  return unit.lessons.filter((l) => state.lessons[l.id]).length;
}

export function isUnitCompleted(state: ProgressState, unit: Unit): boolean {
  return unit.lessons.length > 0 && completedLessonCount(state, unit) === unit.lessons.length;
}

/** Uma unidade só é liberada quando a anterior (ordem oficial) está concluída e ela própria tem conteúdo. */
export function isUnitUnlocked(state: ProgressState, unit: Unit, idx: CurriculumIndex): boolean {
  if (unit.lessons.length === 0) return false;
  const i = idx.unitIndex.get(unit.id);
  if (i === undefined) return false;
  if (i === 0) return true;
  // O primeiro nível de cada curso está sempre liberado: os cursos são independentes entre si.
  if (idx.courseOfUnit.get(idx.units[i - 1]!.id) !== idx.courseOfUnit.get(unit.id)) return true;
  return isUnitCompleted(state, idx.units[i - 1]!);
}

export function isUnitMastered(state: ProgressState, unit: Unit, idx: CurriculumIndex): boolean {
  if (!isUnitCompleted(state, unit)) return false;
  const concepts = idx.conceptsOfUnit.get(unit.id);
  if (!concepts || concepts.size === 0) return false;
  return [...concepts].every((c) => isConceptMastered(state, c, idx));
}

export function unitStatus(state: ProgressState, unit: Unit, idx: CurriculumIndex): UnitStatus {
  if (!isUnitUnlocked(state, unit, idx)) return 'locked';
  if (isUnitMastered(state, unit, idx)) return 'mastered';
  if (isUnitCompleted(state, unit)) return 'completed';
  const started = completedLessonCount(state, unit) > 0 || (state.session && unit.lessons.some((l) => l.id === state.session!.lessonId));
  return started ? 'in-progress' : 'available';
}

export function unitProgress(state: ProgressState, unit: Unit): number {
  return unit.lessons.length ? completedLessonCount(state, unit) / unit.lessons.length : 0;
}

export function lessonStatus(state: ProgressState, unit: Unit, lessonId: string, idx: CurriculumIndex): LessonStatus {
  if (!isUnitUnlocked(state, unit, idx)) return 'locked';
  const i = unit.lessons.findIndex((l) => l.id === lessonId);
  if (i < 0) return 'locked';
  if (state.lessons[lessonId]) return 'completed';
  if (i > 0 && !state.lessons[unit.lessons[i - 1]!.id]) return 'locked';
  return state.session?.lessonId === lessonId ? 'in-progress' : 'available';
}

/**
 * Próxima lição recomendada (primeira não concluída desbloqueada), ou null.
 * Com `course`, só considera aquele curso (a sessão em andamento só conta se for dele).
 */
export function nextLesson(state: ProgressState, idx: CurriculumIndex, course?: CourseId): { unit: Unit; lessonId: string } | null {
  if (state.session && idx.lessonsById.has(state.session.lessonId)) {
    const u = idx.unitOfLesson.get(state.session.lessonId)!;
    if (!course || idx.courseOfUnit.get(u.id) === course) return { unit: u, lessonId: state.session.lessonId };
  }
  for (const u of idx.units) {
    if (course && idx.courseOfUnit.get(u.id) !== course) continue;
    for (const l of u.lessons) {
      const st = lessonStatus(state, u, l.id, idx);
      if (st === 'available' || st === 'in-progress') return { unit: u, lessonId: l.id };
    }
  }
  return null;
}
