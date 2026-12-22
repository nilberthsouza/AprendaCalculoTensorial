import type { Exercise } from '@/types/curriculum';
import { approx } from '@/math/linalg';
import { normalizeText, parseMatrix, parseNumber, parseVector } from './parse';

export type Response =
  | { kind: 'choice'; choice: string }
  | { kind: 'text'; text: string }
  | { kind: 'match'; pairs: Record<string, string> } // left -> right
  | { kind: 'order'; order: string[] };

export interface Evaluation {
  correct: boolean;
  /** Resposta correta legível (para mostrar após erro). */
  correctAnswer: string;
  /** Resposta inválida de formato (não conta como tentativa). */
  invalid?: boolean;
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 1e6) / 1e6);
}

export function describeCorrect(ex: Exercise): string {
  switch (ex.type) {
    case 'written':
    case 'mental': {
      const a = ex.answer;
      if (a.kind === 'number') return fmt(a.value);
      if (a.kind === 'vector') return `(${a.value.map(fmt).join(', ')})`;
      if (a.kind === 'matrix') return `[${a.value.map((r) => `[${r.map(fmt).join(', ')}]`).join(', ')}]`;
      return a.accepted[0] ?? '';
    }
    case 'match':
      return ex.pairs.map((p) => `${p.left} → ${p.right}`).join('; ');
    case 'ordering':
      return ex.items.map((x, i) => `${i + 1}. ${x}`).join(' · ');
    default:
      return ex.choices.find((c) => c.id === ex.correct)?.label ?? '';
  }
}

/** Uma igualdade montada vale dos dois jeitos: `ma = F` e `F = ma`. */
function acceptedOrders(items: string[]): string[][] {
  const eq = items.indexOf('$=$');
  if (eq < 1 || eq !== items.lastIndexOf('$=$') || eq === items.length - 1) return [items];
  return [items, [...items.slice(eq + 1), '$=$', ...items.slice(0, eq)]];
}

export function evaluate(ex: Exercise, res: Response): Evaluation {
  const correctAnswer = describeCorrect(ex);
  switch (ex.type) {
    case 'written':
    case 'mental': {
      if (res.kind !== 'text') return { correct: false, correctAnswer, invalid: true };
      const a = ex.answer;
      if (a.kind === 'number') {
        const n = parseNumber(res.text);
        if (n === null) return { correct: false, correctAnswer, invalid: true };
        return { correct: approx(n, a.value, 1e-6), correctAnswer };
      }
      if (a.kind === 'vector') {
        const v = parseVector(res.text);
        if (!v) return { correct: false, correctAnswer, invalid: true };
        return { correct: v.length === a.value.length && v.every((x, i) => approx(x, a.value[i]!, 1e-6)), correctAnswer };
      }
      if (a.kind === 'matrix') {
        const m = parseMatrix(res.text);
        if (!m) return { correct: false, correctAnswer, invalid: true };
        const ok = m.length === a.value.length && m.every((r, i) => r.length === a.value[i]!.length && r.every((x, j) => approx(x, a.value[i]![j]!, 1e-6)));
        return { correct: ok, correctAnswer };
      }
      const t = normalizeText(res.text);
      if (!t) return { correct: false, correctAnswer, invalid: true };
      return { correct: a.accepted.some((x) => normalizeText(x) === t), correctAnswer };
    }
    case 'match': {
      if (res.kind !== 'match') return { correct: false, correctAnswer, invalid: true };
      if (Object.keys(res.pairs).length < ex.pairs.length) return { correct: false, correctAnswer, invalid: true };
      return { correct: ex.pairs.every((p) => res.pairs[p.left] === p.right), correctAnswer };
    }
    case 'ordering': {
      if (res.kind !== 'order') return { correct: false, correctAnswer, invalid: true };
      const ok = acceptedOrders(ex.items).some((o) => res.order.length === o.length && res.order.every((x, i) => x === o[i]));
      return { correct: ok, correctAnswer };
    }
    default: {
      if (res.kind !== 'choice') return { correct: false, correctAnswer, invalid: true };
      return { correct: res.choice === ex.correct, correctAnswer };
    }
  }
}
