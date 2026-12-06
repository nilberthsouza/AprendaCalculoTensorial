import type { Exercise, ExerciseType, Lesson, Track, Unit } from '@/types/curriculum';

export interface CurriculumIndex {
  tracks: Track[];
  /** Todas as unidades na ordem oficial do currículo. */
  units: Unit[];
  unitIndex: Map<string, number>;
  trackOfUnit: Map<string, Track>;
  lessonsById: Map<string, Lesson>;
  unitOfLesson: Map<string, Unit>;
  exercisesById: Map<string, { exercise: Exercise; lessonId: string }>;
  /** Tipos de exercício disponíveis por conceito (para o critério de domínio). */
  conceptTypes: Map<string, Set<ExerciseType>>;
  conceptsOfUnit: Map<string, Set<string>>;
}

export function buildIndex(tracks: Track[]): CurriculumIndex {
  const units: Unit[] = [];
  const unitIndex = new Map<string, number>();
  const trackOfUnit = new Map<string, Track>();
  const lessonsById = new Map<string, Lesson>();
  const unitOfLesson = new Map<string, Unit>();
  const exercisesById = new Map<string, { exercise: Exercise; lessonId: string }>();
  const conceptTypes = new Map<string, Set<ExerciseType>>();
  const conceptsOfUnit = new Map<string, Set<string>>();

  for (const t of [...tracks].sort((a, b) => a.number - b.number)) {
    for (const u of t.units) {
      unitIndex.set(u.id, units.length);
      units.push(u);
      trackOfUnit.set(u.id, t);
      const cs = new Set<string>();
      conceptsOfUnit.set(u.id, cs);
      for (const l of u.lessons) {
        lessonsById.set(l.id, l);
        unitOfLesson.set(l.id, u);
        for (const s of l.steps) {
          if (s.kind !== 'exercise') continue;
          exercisesById.set(s.exercise.id, { exercise: s.exercise, lessonId: l.id });
          for (const c of s.exercise.concepts) {
            cs.add(c);
            if (!conceptTypes.has(c)) conceptTypes.set(c, new Set());
            conceptTypes.get(c)!.add(s.exercise.type);
          }
        }
      }
    }
  }
  return { tracks, units, unitIndex, trackOfUnit, lessonsById, unitOfLesson, exercisesById, conceptTypes, conceptsOfUnit };
}
