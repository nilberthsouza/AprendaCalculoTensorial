/**
 * Recordes do treino de cálculo mental. Chave própria e versionada (`SCHEMA`); `migrateMental` sanitiza
 * qualquer coisa vinda do disco, então um valor corrompido nunca quebra a tela.
 */
import { OPS, type Op } from '@/math/mental';
import type { StorageAdapter } from './local-storage/adapter';

export const MENTAL_KEY = 'tensor-academy:mental';
export const MENTAL_SCHEMA = 1;

export interface MentalState {
  schema: number;
  /** Melhor pontuação de uma rodada de 60 s, por operação (e `mix`). */
  best: Record<string, number>;
  /** Maior nível alcançado por operação. */
  level: Record<string, number>;
  rounds: number;
  /** KenKens resolvidos por tamanho (3–6). */
  kenken: Record<string, number>;
  /** Maior sequência de dígitos lembrada. */
  digits: number;
  /** Maior soma relâmpago acertada (nº de parcelas). */
  flash: number;
  /** Melhor tempo (s) por nº de pares no jogo de pares. */
  pairs: Record<string, number>;
  sorobanSolved: number;
}

export const EMPTY_MENTAL: MentalState = { schema: MENTAL_SCHEMA, best: {}, level: {}, rounds: 0, kenken: {}, digits: 0, flash: 0, pairs: {}, sorobanSolved: 0 };

const KEYS: string[] = [...OPS, 'mix'];
const num = (x: unknown, max = 1e9): number => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.min(Math.floor(x), max) : 0);

function numMap(x: unknown, allowed: readonly string[], max = 1e9, float = false): Record<string, number> {
  const out: Record<string, number> = {};
  if (x && typeof x === 'object' && !Array.isArray(x)) {
    for (const k of allowed) {
      const v = (x as Record<string, unknown>)[k];
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) out[k] = float ? Math.min(v, max) : Math.min(Math.floor(v), max);
    }
  }
  return out;
}

export function migrateMental(raw: unknown): MentalState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...EMPTY_MENTAL, best: {}, level: {}, kenken: {}, pairs: {} };
  const r = raw as Record<string, unknown>;
  const level = numMap(r.level, KEYS, 5);
  return {
    schema: MENTAL_SCHEMA,
    best: numMap(r.best, KEYS, 1e6),
    level,
    rounds: num(r.rounds),
    kenken: numMap(r.kenken, ['3', '4', '5', '6']),
    digits: num(r.digits, 50),
    flash: num(r.flash, 50),
    pairs: numMap(r.pairs, ['4', '6', '8', '10'], 1e5, true),
    sorobanSolved: num(r.sorobanSolved),
  };
}

export function loadMental(a: StorageAdapter): MentalState {
  try {
    const s = a.get(MENTAL_KEY);
    return migrateMental(s ? JSON.parse(s) : null);
  } catch {
    return migrateMental(null);
  }
}
export function saveMental(a: StorageAdapter, s: MentalState): void {
  a.set(MENTAL_KEY, JSON.stringify(s));
}

/** Registra o fim de uma rodada; devolve novo estado (puro). */
export function recordRound(s: MentalState, key: Op | 'mix', score: number, level: number): MentalState {
  return {
    ...s,
    rounds: s.rounds + 1,
    best: { ...s.best, [key]: Math.max(s.best[key] ?? 0, score) },
    level: { ...s.level, [key]: Math.max(s.level[key] ?? 1, level) },
  };
}
