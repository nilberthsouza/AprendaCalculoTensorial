import type { Exercise, Lesson } from '@/types/curriculum';
import type { ConceptRecord, ProgressState } from '@/types/progress';
import { localDate } from '@/utils/dates';
import { nextReview } from '../spaced-repetition/leitner';
import { registerStudyDay } from './streak';
import { lessonBonus, xpForCorrect } from './xp';

/** Todas as funções são puras: recebem um estado e devolvem um novo. */

function touchDay(s: ProgressState, now: Date, delta: { xp?: number; answered?: number; correct?: number }): ProgressState {
  const day = localDate(now);
  const d = s.daily[day] ?? { xp: 0, answered: 0, correct: 0 };
  return {
    ...s,
    streak: registerStudyDay(s.streak, day),
    daily: { ...s.daily, [day]: { xp: d.xp + (delta.xp ?? 0), answered: d.answered + (delta.answered ?? 0), correct: d.correct + (delta.correct ?? 0) } },
  };
}

export interface AnswerResult {
  state: ProgressState;
  xpGained: number;
}

/** Registra uma resposta válida a um exercício (lição ou revisão). */
export function recordAnswer(
  state: ProgressState,
  exercise: Exercise,
  opts: { correct: boolean; firstTry: boolean; review?: boolean; now: Date },
): AnswerResult {
  const { correct, firstTry, now } = opts;
  const prev = state.exercises[exercise.id];
  const sr = nextReview(prev, correct, now);
  const exercises = {
    ...state.exercises,
    [exercise.id]: {
      attempts: (prev?.attempts ?? 0) + 1,
      correct: (prev?.correct ?? 0) + (correct ? 1 : 0),
      firstTryCorrect: (prev?.firstTryCorrect ?? 0) + (correct && firstTry ? 1 : 0),
      box: sr.box,
      dueAt: sr.dueAt,
      lastAnsweredAt: now.toISOString(),
      lastWrong: !correct,
    },
  };
  const concepts = { ...state.concepts };
  for (const c of exercise.concepts) {
    const p: ConceptRecord = concepts[c] ?? { attempts: 0, correct: 0, recent: [], correctDays: [], types: {} };
    const t = p.types[exercise.type] ?? { attempts: 0, correct: 0 };
    concepts[c] = {
      attempts: p.attempts + 1,
      correct: p.correct + (correct ? 1 : 0),
      recent: [...p.recent, correct].slice(-8),
      correctDays: correct && !p.correctDays.includes(localDate(now)) ? [...p.correctDays, localDate(now)].slice(-5) : p.correctDays,
      types: { ...p.types, [exercise.type]: { attempts: t.attempts + 1, correct: t.correct + (correct ? 1 : 0) } },
    };
  }
  const xpGained = correct ? xpForCorrect({ firstTry, review: opts.review }) : 0;
  const next = touchDay({ ...state, exercises, concepts, xp: state.xp + xpGained }, now, { xp: xpGained, answered: 1, correct: correct ? 1 : 0 });
  return { state: next, xpGained };
}

// ---------- Sessão de lição (persistida para retomar exatamente de onde parou) ----------

export function startSession(state: ProgressState, lesson: Lesson, now: Date): ProgressState {
  // retoma — a menos que o conteúdo tenha mudado e a fila aponte para passos que não existem mais
  if (state.session?.lessonId === lesson.id && state.session.queue.length > 0 && state.session.queue.every((i) => i < lesson.steps.length)) return state;
  const total = lesson.steps.filter((s) => s.kind === 'exercise').length;
  return {
    ...state,
    session: {
      lessonId: lesson.id,
      queue: lesson.steps.map((_, i) => i),
      total,
      answered: 0,
      firstTryCorrect: 0,
      firstTryAnswered: 0,
      xpEarned: 0,
      failed: [],
      startedAt: now.toISOString(),
    },
  };
}

export function abandonSession(state: ProgressState): ProgressState {
  return { ...state, session: null };
}

/** Avança um passo de explicação (sem exercício). */
export function advanceLearnStep(state: ProgressState): ProgressState {
  if (!state.session) return state;
  return { ...state, session: { ...state.session, queue: state.session.queue.slice(1) } };
}

/**
 * Submete o resultado do exercício que está na cabeça da fila.
 * Errou: o passo volta ao fim da fila (nova oportunidade). Acertou: sai da fila.
 */
export function submitSessionAnswer(state: ProgressState, exercise: Exercise, correct: boolean, now: Date): AnswerResult {
  const sess = state.session;
  if (!sess || sess.queue.length === 0) return { state, xpGained: 0 };
  const stepIdx = sess.queue[0]!;
  const firstTry = !sess.failed.includes(stepIdx);
  const rec = recordAnswer(state, exercise, { correct, firstTry, now });
  const rest = sess.queue.slice(1);
  const nextSess = {
    ...sess,
    queue: correct ? rest : [...rest, stepIdx],
    answered: sess.answered + 1,
    firstTryAnswered: sess.firstTryAnswered + (firstTry ? 1 : 0),
    firstTryCorrect: sess.firstTryCorrect + (firstTry && correct ? 1 : 0),
    xpEarned: sess.xpEarned + rec.xpGained,
    failed: !correct && firstTry ? [...sess.failed, stepIdx] : sess.failed,
  };
  return { state: { ...rec.state, session: nextSess }, xpGained: rec.xpGained };
}

export interface LessonSummary {
  lessonId: string;
  accuracy: number;
  xpFromAnswers: number;
  bonusXp: number;
  totalXp: number;
  total: number;
  firstTryCorrect: number;
  answered: number;
}

export function isSessionFinished(state: ProgressState): boolean {
  return !!state.session && state.session.queue.length === 0;
}

/** Conclui a lição (quando a fila esvazia): bônus de XP, registro de conclusão, limpa a sessão. */
export function completeLesson(state: ProgressState, now: Date): { state: ProgressState; summary: LessonSummary } | null {
  const sess = state.session;
  if (!sess || sess.queue.length > 0) return null;
  const accuracy = sess.firstTryAnswered ? sess.firstTryCorrect / sess.firstTryAnswered : 1;
  const bonus = lessonBonus(accuracy);
  const prev = state.lessons[sess.lessonId];
  const withBonus = touchDay({ ...state, xp: state.xp + bonus }, now, { xp: bonus });
  const next: ProgressState = {
    ...withBonus,
    session: null,
    lessons: {
      ...withBonus.lessons,
      [sess.lessonId]: {
        completedAt: prev?.completedAt ?? now.toISOString(),
        timesCompleted: (prev?.timesCompleted ?? 0) + 1,
        bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
      },
    },
  };
  return {
    state: next,
    summary: {
      lessonId: sess.lessonId,
      accuracy,
      xpFromAnswers: sess.xpEarned,
      bonusXp: bonus,
      totalXp: sess.xpEarned + bonus,
      total: sess.total,
      firstTryCorrect: sess.firstTryCorrect,
      answered: sess.firstTryAnswered,
    },
  };
}

export function updateSettings(state: ProgressState, patch: Partial<ProgressState['settings']>): ProgressState {
  return { ...state, settings: { ...state.settings, ...patch } };
}
