/**
 * Soroban (ábaco japonês): cada haste tem 1 conta do céu (vale 5) e 4 contas da terra (valem 1 cada).
 * Uma haste vale `5·céu + terra` (0–9); a haste mais à esquerda é a mais significativa.
 * Modelo puro para treino; a UI só desenha e chama `toggleBead`.
 */
import { randInt, type Rng } from './mental';

export interface Rod {
  /** 1 = conta do céu encostada na barra (vale 5). */
  heaven: 0 | 1;
  /** Quantas contas da terra encostam na barra (0–4). */
  earth: 0 | 1 | 2 | 3 | 4;
}
export type Soroban = Rod[];

export const rodValue = (r: Rod): number => 5 * r.heaven + r.earth;
export const sorobanValue = (s: Soroban): number => s.reduce((v, r) => v * 10 + rodValue(r), 0);

export function emptySoroban(rods: number): Soroban {
  return Array.from({ length: rods }, () => ({ heaven: 0, earth: 0 }) as Rod);
}

/** Representa `n` (0 ≤ n < 10^rods) nas hastes; fora do intervalo devolve `null`. */
export function sorobanFromNumber(n: number, rods: number): Soroban | null {
  if (!Number.isInteger(n) || n < 0 || n >= 10 ** rods) return null;
  const digits = String(n).padStart(rods, '0').split('').map(Number);
  return digits.map((d) => ({ heaven: (d >= 5 ? 1 : 0) as 0 | 1, earth: (d % 5) as Rod['earth'] }));
}

/**
 * Clique numa conta. Céu: alterna. Terra (índice 0 = a mais perto da barra): se a conta já está
 * encostada, ela e as de baixo se afastam; senão, ela e as de cima encostam.
 */
export function toggleBead(s: Soroban, rod: number, kind: 'heaven' | 'earth', index = 0): Soroban {
  return s.map((r, i) => {
    if (i !== rod) return r;
    if (kind === 'heaven') return { ...r, heaven: (r.heaven ? 0 : 1) as 0 | 1 };
    const earth = index < r.earth ? index : index + 1;
    return { ...r, earth: earth as Rod['earth'] };
  });
}

export type AddKind = 'direta' | 'complemento de 5' | 'complemento de 10';

/** Como somar o dígito `d` a uma haste que mostra `cur`: direto, pelo complemento de 5 ou pelo de 10 (vai-um). */
export function addDigitKind(cur: number, d: number): AddKind {
  if (d === 0) return 'direta';
  if (cur + d > 9) return 'complemento de 10';
  if (cur % 5 + d % 5 > 4 && d % 5 !== 0 && cur < 5) return 'complemento de 5';
  return 'direta';
}

/** Texto da jogada de uma haste: ex.: somar 4 a 3 → “+5 −1”. */
export function addDigitMove(cur: number, d: number): string {
  const k = addDigitKind(cur, d);
  if (k === 'complemento de 10') return `−${10 - d} nesta haste e +1 na haste à esquerda`;
  if (k === 'complemento de 5') return `+5 −${5 - d}`;
  return `+${d}`;
}

/** Sequência para “soroban relâmpago” (anzan): `count` parcelas de `digits` dígitos; soma sempre ≥ 0 com subtrações. */
export function flashSequence(rng: Rng, count: number, digits: number, withSub = false): number[] {
  const out: number[] = [];
  let sum = 0;
  for (let i = 0; i < count; i++) {
    let v = randInt(rng, 10 ** (digits - 1), 10 ** digits - 1);
    if (digits === 1) v = randInt(rng, 1, 9);
    if (withSub && i > 0 && rng() < 0.4 && sum - v >= 0) v = -v;
    sum += v;
    out.push(v);
  }
  return out;
}
