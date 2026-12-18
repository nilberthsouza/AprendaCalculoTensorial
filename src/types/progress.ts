import type { ExerciseType } from './curriculum';

export const SCHEMA_VERSION = 2;

export interface ExerciseRecord {
  attempts: number;
  correct: number;
  firstTryCorrect: number;
  /** Caixa de Leitner 0..5 */
  box: number;
  /** ISO — quando o exercício volta a ser devido para revisão */
  dueAt: string;
  lastAnsweredAt: string;
  /** Último resultado foi erro? */
  lastWrong: boolean;
}

export interface ConceptRecord {
  attempts: number;
  correct: number;
  /** Últimos resultados (mais novo por último), máx. 8 */
  recent: boolean[];
  /** Dias (YYYY-MM-DD) em que houve acerto — domínio exige acertos em dias distintos. Máx. 5. */
  correctDays: string[];
  types: Partial<Record<ExerciseType, { attempts: number; correct: number }>>;
}

export interface LessonRecord {
  completedAt: string;
  timesCompleted: number;
  bestAccuracy: number; // 0..1 (acerto na primeira tentativa)
}

export interface LessonSession {
  lessonId: string;
  /** Índices de passos (steps) ainda pendentes, na ordem de apresentação. */
  queue: number[];
  total: number;
  answered: number;
  firstTryCorrect: number;
  firstTryAnswered: number;
  xpEarned: number;
  /** índices de exercícios que já foram respondidos errado ao menos uma vez nesta sessão */
  failed: number[];
  startedAt: string;
}

export interface Settings {
  reducedMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
  soundEffects: boolean;
}

export interface DailyRecord {
  xp: number;
  answered: number;
  correct: number;
}

export interface ProgressState {
  version: typeof SCHEMA_VERSION;
  xp: number;
  streak: { current: number; longest: number; lastStudyDate: string | null };
  lessons: Record<string, LessonRecord>;
  exercises: Record<string, ExerciseRecord>;
  concepts: Record<string, ConceptRecord>;
  daily: Record<string, DailyRecord>;
  session: LessonSession | null;
  settings: Settings;
}
