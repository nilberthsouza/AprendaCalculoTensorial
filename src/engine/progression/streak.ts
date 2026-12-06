import { dayDiff } from '@/utils/dates';
import type { ProgressState } from '@/types/progress';

/** Registra estudo em `today`. Mesmo dia: inalterado; dia seguinte: +1; lacuna: recomeça em 1. */
export function registerStudyDay(streak: ProgressState['streak'], today: string): ProgressState['streak'] {
  const last = streak.lastStudyDate;
  let current: number;
  if (last === null) current = 1;
  else {
    const d = dayDiff(last, today);
    if (d <= 0) current = Math.max(1, streak.current);
    else if (d === 1) current = streak.current + 1;
    else current = 1;
  }
  return { current, longest: Math.max(streak.longest, current), lastStudyDate: today };
}

/** Sequência efetivamente "viva" em `today` (se passou mais de 1 dia sem estudar, é 0). */
export function liveStreak(streak: ProgressState['streak'], today: string): number {
  if (!streak.lastStudyDate) return 0;
  return dayDiff(streak.lastStudyDate, today) <= 1 ? streak.current : 0;
}
