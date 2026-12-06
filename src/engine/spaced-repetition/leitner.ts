import type { ExerciseRecord } from '@/types/progress';

/** Intervalos (dias) por caixa de Leitner. Caixa 0 = devido imediatamente. */
export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const;
export const MAX_BOX = INTERVAL_DAYS.length - 1;

const DAY_MS = 86_400_000;

export function nextReview(prev: ExerciseRecord | undefined, correct: boolean, now: Date): Pick<ExerciseRecord, 'box' | 'dueAt'> {
  const prevBox = prev?.box ?? 0;
  const box = correct ? Math.min(MAX_BOX, prevBox + 1) : 0;
  return { box, dueAt: new Date(now.getTime() + INTERVAL_DAYS[box]! * DAY_MS).toISOString() };
}

export function isDue(rec: ExerciseRecord, now: Date): boolean {
  return Date.parse(rec.dueAt) <= now.getTime();
}

/** Prioridade de revisão: mais atrasado, caixa mais baixa e menor taxa de acerto primeiro. Maior = mais urgente. */
export function reviewPriority(rec: ExerciseRecord, now: Date): number {
  const overdueDays = Math.max(0, (now.getTime() - Date.parse(rec.dueAt)) / DAY_MS);
  const acc = rec.attempts ? rec.correct / rec.attempts : 0;
  return (rec.lastWrong ? 10 : 0) + (MAX_BOX - rec.box) * 2 + (1 - acc) * 5 + Math.min(overdueDays, 30) * 0.2;
}
