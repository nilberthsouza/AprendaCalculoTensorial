import { SCHEMA_VERSION, type ProgressState, type Settings } from '@/types/progress';

export const defaultSettings = (): Settings => ({ reducedMotion: false, highContrast: false, largeText: false, soundEffects: true });

export function emptyState(): ProgressState {
  return {
    version: SCHEMA_VERSION,
    xp: 0,
    streak: { current: 0, longest: 0, lastStudyDate: null },
    lessons: {},
    exercises: {},
    concepts: {},
    daily: {},
    session: null,
    settings: defaultSettings(),
  };
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown, d = 0): number => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : d);
const str = (x: unknown): string | null => (typeof x === 'string' ? x : null);
const bool = (x: unknown, d = false): boolean => (typeof x === 'boolean' ? x : d);
const isIso = (x: unknown): x is string => typeof x === 'string' && !Number.isNaN(Date.parse(x));

function mapRecord<T>(src: unknown, f: (v: Record<string, unknown>) => T | null): Record<string, T> {
  const out: Record<string, T> = {};
  if (!isObj(src)) return out;
  for (const [k, v] of Object.entries(src)) {
    if (!isObj(v)) continue;
    const r = f(v);
    if (r) out[k] = r;
  }
  return out;
}

/**
 * Converte qualquer valor lido do armazenamento em um estado válido.
 * Dados ausentes ou inválidos são descartados campo a campo (nunca lança erro).
 * Versões antigas passam pelas migrações em `MIGRATIONS` antes da sanitização.
 */
const MIGRATIONS: Record<number, (raw: Record<string, unknown>) => Record<string, unknown>> = {
  // Exemplo: 0: (raw) => ({ ...raw, version: 1 })  — v0 (sem campo version) tinha o mesmo formato.
  0: (raw) => ({ ...raw, version: 1 }),
  // v2 acrescentou os efeitos sonoros: quem já tinha progresso começa com som ligado.
  1: (raw) => ({ ...raw, version: 2, settings: { ...(isObj(raw.settings) ? raw.settings : {}), soundEffects: true } }),
};

export function migrate(raw: unknown): ProgressState {
  if (!isObj(raw)) return emptyState();
  let cur: Record<string, unknown> = raw;
  let v = typeof cur.version === 'number' ? cur.version : 0;
  if (v > SCHEMA_VERSION) v = SCHEMA_VERSION; // dados de versão futura: tenta ler o que for compatível
  while (v < SCHEMA_VERSION) {
    const step = MIGRATIONS[v];
    cur = step ? step(cur) : { ...cur, version: v + 1 };
    v += 1;
  }
  return sanitize(cur);
}

function sanitize(r: Record<string, unknown>): ProgressState {
  const s = emptyState();
  s.xp = Math.floor(num(r.xp));
  if (isObj(r.streak)) {
    s.streak.current = Math.floor(num(r.streak.current));
    s.streak.longest = Math.max(Math.floor(num(r.streak.longest)), s.streak.current);
    const d = str(r.streak.lastStudyDate);
    s.streak.lastStudyDate = d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
  }
  s.lessons = mapRecord(r.lessons, (v) =>
    isIso(v.completedAt)
      ? { completedAt: v.completedAt, timesCompleted: Math.max(1, Math.floor(num(v.timesCompleted, 1))), bestAccuracy: Math.min(1, num(v.bestAccuracy)) }
      : null,
  );
  s.exercises = mapRecord(r.exercises, (v) => {
    if (!isIso(v.dueAt) || !isIso(v.lastAnsweredAt)) return null;
    return {
      attempts: Math.floor(num(v.attempts)),
      correct: Math.floor(num(v.correct)),
      firstTryCorrect: Math.floor(num(v.firstTryCorrect)),
      box: Math.min(5, Math.floor(num(v.box))),
      dueAt: v.dueAt,
      lastAnsweredAt: v.lastAnsweredAt,
      lastWrong: bool(v.lastWrong),
    };
  });
  s.concepts = mapRecord(r.concepts, (v) => {
    const types: ProgressState['concepts'][string]['types'] = {};
    if (isObj(v.types))
      for (const [t, rec] of Object.entries(v.types))
        if (isObj(rec)) types[t as keyof typeof types] = { attempts: Math.floor(num(rec.attempts)), correct: Math.floor(num(rec.correct)) };
    return {
      attempts: Math.floor(num(v.attempts)),
      correct: Math.floor(num(v.correct)),
      correctDays: Array.isArray(v.correctDays) ? v.correctDays.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(-5) : [],
      recent: Array.isArray(v.recent) ? v.recent.filter((b): b is boolean => typeof b === 'boolean').slice(-8) : [],
      types,
    };
  });
  s.daily = mapRecord(r.daily, (v) => ({ xp: Math.floor(num(v.xp)), answered: Math.floor(num(v.answered)), correct: Math.floor(num(v.correct)) }));
  if (isObj(r.session) && typeof r.session.lessonId === 'string' && Array.isArray(r.session.queue) && isIso(r.session.startedAt)) {
    const ints = (a: unknown): number[] => (Array.isArray(a) ? a.filter((n): n is number => Number.isInteger(n) && n >= 0) : []);
    s.session = {
      lessonId: r.session.lessonId,
      queue: ints(r.session.queue),
      total: Math.floor(num(r.session.total)),
      answered: Math.floor(num(r.session.answered)),
      firstTryCorrect: Math.floor(num(r.session.firstTryCorrect)),
      firstTryAnswered: Math.floor(num(r.session.firstTryAnswered)),
      xpEarned: Math.floor(num(r.session.xpEarned)),
      failed: ints(r.session.failed),
      startedAt: r.session.startedAt,
    };
  }
  if (isObj(r.settings)) {
    s.settings = {
      reducedMotion: bool(r.settings.reducedMotion),
      highContrast: bool(r.settings.highContrast),
      largeText: bool(r.settings.largeText),
      soundEffects: bool(r.settings.soundEffects, true),
    };
  }
  return s;
}
