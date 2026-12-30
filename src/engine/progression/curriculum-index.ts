import type { CourseId, Exercise, ExerciseType, Lesson, Track, Unit } from '@/types/curriculum';

/** Ordem dos cursos no índice global (os testes e a navegação assumem Tensor primeiro). */
const COURSE_RANK: Record<CourseId, number> = { tensor: 0, metric: 1, group: 2, quantum: 3, mechanics: 4, deeplearning: 5, mental: 6 };
export const courseOfTrack = (t: Track): CourseId => t.course ?? 'tensor';

export interface CurriculumIndex {
  tracks: Track[];
  /** Todas as unidades na ordem oficial do currículo. */
  units: Unit[];
  unitIndex: Map<string, number>;
  trackOfUnit: Map<string, Track>;
  /** Curso de cada unidade: o desbloqueio em cadeia vale dentro de um curso, nunca entre cursos. */
  courseOfUnit: Map<string, CourseId>;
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
  const courseOfUnit = new Map<string, CourseId>();
  const lessonsById = new Map<string, Lesson>();
  const unitOfLesson = new Map<string, Unit>();
  const exercisesById = new Map<string, { exercise: Exercise; lessonId: string }>();
  const conceptTypes = new Map<string, Set<ExerciseType>>();
  const conceptsOfUnit = new Map<string, Set<string>>();

  for (const t of [...tracks].sort((a, b) => COURSE_RANK[courseOfTrack(a)] - COURSE_RANK[courseOfTrack(b)] || a.number - b.number)) {
    for (const u of t.units) {
      unitIndex.set(u.id, units.length);
      units.push(u);
      trackOfUnit.set(u.id, t);
      courseOfUnit.set(u.id, courseOfTrack(t));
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
  return { tracks, units, unitIndex, trackOfUnit, courseOfUnit, lessonsById, unitOfLesson, exercisesById, conceptTypes, conceptsOfUnit };
}
