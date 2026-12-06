export const XP_FIRST_TRY = 10;
export const XP_RETRY = 5;
export const XP_REVIEW = 8;
export const XP_LESSON_BONUS = 20;
export const XP_PERFECT_BONUS = 10;

export function xpForCorrect(opts: { firstTry: boolean; review?: boolean }): number {
  if (opts.review) return XP_REVIEW;
  return opts.firstTry ? XP_FIRST_TRY : XP_RETRY;
}

export function lessonBonus(accuracy: number): number {
  return XP_LESSON_BONUS + (accuracy >= 1 ? XP_PERFECT_BONUS : 0);
}

/** Nível n é atingido com 40·(n−1)² XP. Nível 1: 0; 2: 40; 3: 160; 4: 360 … */
export function levelFromXp(xp: number): number {
  return 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 40));
}

export function xpForLevel(level: number): number {
  return 40 * (level - 1) ** 2;
}

export function levelProgress(xp: number): { level: number; into: number; needed: number; fraction: number } {
  const level = levelFromXp(xp);
  const base = xpForLevel(level);
  const needed = xpForLevel(level + 1) - base;
  const into = xp - base;
  return { level, into, needed, fraction: needed ? into / needed : 0 };
}
