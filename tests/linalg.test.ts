import { describe, expect, it } from 'vitest';
import {
  applyCovector, bilinear, covectorToNewBasis, covectorToOldBasis, det, dot, fromVectorCovectorPairs, identity, inverse, kronecker, length, linearMapToNewBasis,
  lowerIndex, matApprox, matMul, matVec, metricToNewBasis, outer, rank, raiseIndex, transpose, vecApprox, vectorToNewBasis, vectorToOldBasis,
} from '@/math/linalg';

const F = [[1, 1], [0, 1]];

describe('álgebra linear básica', () => {
  it('multiplica, transpõe e inverte', () => {
    expect(matMul([[1, 2], [3, 4]], [[0, 1], [1, 0]])).toEqual([[2, 1], [4, 3]]);
    expect(transpose([[1, 2, 3], [4, 5, 6]])).toEqual([[1, 4], [2, 5], [3, 6]]);
    expect(matApprox(matMul(F, inverse(F)), identity(2))).toBe(true);
    expect(det([[2, 0], [0, 3]])).toBeCloseTo(6);
    expect(() => inverse([[1, 2], [2, 4]])).toThrow();
  });
  it('inverte 3x3', () => {
    const A = [[2, 0, 1], [1, 3, 0], [0, 1, 1]];
    expect(matApprox(matMul(A, inverse(A)), identity(3))).toBe(true);
  });
});

describe('troca de base (forward/backward)', () => {
  it('backward é a inversa da forward', () => {
    expect(inverse(F)).toEqual([[1, -1], [0, 1]]);
  });
  it('v~ = F⁻¹ v e v = F v~ (exemplo do currículo)', () => {
    expect(vectorToNewBasis(F, [3, 2])).toEqual([1, 2]);
    expect(vectorToOldBasis(F, [1, 2])).toEqual([3, 2]);
  });
  it('o vetor geométrico é invariante: Σ ṽⁱ ẽᵢ = Σ vⁱ eᵢ', () => {
    const v = [3, 2];
    const vn = vectorToNewBasis(F, v);
    // colunas de F = ẽ_j em componentes antigos
    const rebuilt = [0, 1].map((i) => vn[0]! * F[i]![0]! + vn[1]! * F[i]![1]!);
    expect(vecApprox(rebuilt, v)).toBe(true);
  });
  it('componentes contravariantes encolhem quando a base dobra', () => {
    expect(vectorToNewBasis([[2, 0], [0, 2]], [6, 4])).toEqual([3, 2]);
  });
  it('covetores são covariantes: α~ = Fᵀ α', () => {
    expect(covectorToNewBasis([[2, 0], [0, 1]], [1, 1])).toEqual([2, 1]);
    expect(vecApprox(covectorToOldBasis(F, covectorToNewBasis(F, [3, -1])), [3, -1])).toBe(true);
  });
  it('α(v) é invariante sob troca de base', () => {
    const alpha = [2, 5];
    const v = [3, 1];
    const before = applyCovector(alpha, v);
    const after = applyCovector(covectorToNewBasis(F, alpha), vectorToNewBasis(F, v));
    expect(after).toBeCloseTo(before);
  });
  it('métrica: g~ = Fᵀ g F e comprimento invariante', () => {
    const g = identity(2);
    const Fs = [[2, 0], [0, 1]];
    expect(metricToNewBasis(Fs, g)).toEqual([[4, 0], [0, 1]]);
    const v = [2, 1];
    const vn = vectorToNewBasis(Fs, v);
    expect(length(metricToNewBasis(Fs, g), vn)).toBeCloseTo(length(g, v));
  });
  it('mapa linear: L~ = F⁻¹ L F', () => {
    expect(linearMapToNewBasis([[2, 0], [0, 1]], [[1, 1], [0, 1]])).toEqual([[1, 0.5], [0, 1]]);
  });
});

describe('tensores', () => {
  it('forma bilinear u^T B w', () => {
    expect(bilinear([[0, 1], [-1, 0]], [1, 2], [3, 1])).toBe(-5);
    expect(bilinear([[1, 0], [0, 1]], [1, 2], [3, 4])).toBe(dot([1, 2], [3, 4]));
  });
  it('produto externo e par vetor-covetor', () => {
    expect(outer([2, 1], [1, 3])).toEqual([[2, 6], [1, 3]]);
    const L = fromVectorCovectorPairs([{ v: [1, 2], alpha: [3, 1] }]);
    expect(L).toEqual([[3, 1], [6, 2]]);
    expect(matVec(L, [1, 1])).toEqual([4, 8]);
    expect(rank(L)).toBe(1);
  });
  it('identidade é soma de dois pares (posto 2)', () => {
    const I = fromVectorCovectorPairs([{ v: [1, 0], alpha: [1, 0] }, { v: [0, 1], alpha: [0, 1] }]);
    expect(I).toEqual(identity(2));
    expect(rank(I)).toBe(2);
  });
  it('Kronecker', () => {
    expect(kronecker([[1, 2]], [[3], [1]])).toEqual([[3, 6], [1, 2]]);
    expect(kronecker(identity(2), [[0, 1], [1, 0]])).toEqual([[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]);
    const A = [[1, 2], [3, 4]], B = [[0, 1], [1, 1]], C = [[2, 0], [1, 1]], D = [[1, 1], [0, 2]];
    expect(matApprox(matMul(kronecker(A, B), kronecker(C, D)), kronecker(matMul(A, C), matMul(B, D)))).toBe(true);
    expect(kronecker([[1, 2], [3, 4]], [[1, 0], [0, 1]]).length).toBe(4);
  });
  it('vetor ⊗ vetor como Kronecker de colunas é o achatamento da grade', () => {
    const v = [1, 2], w = [3, 1];
    const flat = kronecker(v.map((x) => [x]), w.map((x) => [x])).map((r) => r[0]);
    expect(flat).toEqual([3, 1, 6, 2]);
    expect(flat).toEqual(outer(v, w).flat());
  });
  it('subir e descer índices', () => {
    expect(lowerIndex([[2, 0], [0, 1]], [1, 3])).toEqual([2, 3]);
    expect(raiseIndex([[2, 0], [0, 1]], [4, 3])).toEqual([2, 3]);
    const g = [[2, 1], [1, 1]];
    expect(lowerIndex(g, [1, 1])).toEqual([3, 2]);
    expect(vecApprox(raiseIndex(g, lowerIndex(g, [5, -2])), [5, -2])).toBe(true);
  });
  it('descer índice comuta com troca de base (exercício de integração)', () => {
    const Fs = [[2, 0], [0, 1]];
    const g = identity(2);
    const v = [1, 1];
    const vn = vectorToNewBasis(Fs, v);
    const lowNew = lowerIndex(metricToNewBasis(Fs, g), vn);
    expect(vecApprox(lowNew, covectorToNewBasis(Fs, lowerIndex(g, v)))).toBe(true);
    expect(lowNew).toEqual([2, 1]);
  });
});

/* ---------- Milestone 2 (#26): respostas das lições extras de troca de base, verificadas por cálculo ---------- */
import { tracks } from '@/curriculum';
import type { Exercise } from '@/types/curriculum';

const exById = (id: string): Exercise => {
  for (const u of tracks[0]!.units) for (const l of u.lessons) for (const s of l.steps) if (s.kind === 'exercise' && s.exercise.id === id) return s.exercise;
  throw new Error(`exercício ${id} não existe`);
};
const answerOf = (id: string) => {
  const e = exById(id);
  if (e.type !== 'written' && e.type !== 'mental') throw new Error(`${id} não é escrito`);
  if (e.answer.kind === 'text') throw new Error('texto');
  return e.answer.value;
};

describe('M2 — composição de trocas de base (u1–u3)', () => {
  const F1 = [[2, 0], [0, 1]];
  const F2 = [[1, 1], [0, 1]];
  it('F = F1·F2 e F2·F1 (ta-forward-ex12/13), que não comutam', () => {
    expect(answerOf('ta-forward-ex12')).toEqual(matMul(F1, F2));
    expect(answerOf('ta-forward-ex13')).toEqual(matMul(F2, F1));
    expect(matMul(F1, F2)).not.toEqual(matMul(F2, F1));
  });
  it('a nova base composta: colunas de F1F2 são F1 aplicada às colunas de F2', () => {
    const F = matMul(F1, F2);
    expect(matVec(F1, [1, 0])).toEqual([F[0]![0], F[1]![0]]);
    expect(matVec(F1, [1, 1])).toEqual([F[0]![1], F[1]![1]]);
  });
  it('3D: v = F·ṽ e ṽ = F⁻¹v (ta-forward-ex16/17, ta-backward-ex12/13, ta-cob-ex15)', () => {
    expect(answerOf('ta-forward-ex16')).toEqual(vectorToOldBasis([[1, 0, 0], [0, 2, 0], [1, 0, 1]], [1, 1, 1]));
    expect(vecApprox(answerOf('ta-forward-ex17') as number[], vectorToNewBasis([[2, 0, 0], [0, 1, 0], [0, 0, 4]], [2, 3, 8]))).toBe(true);
    const F3 = [[1, 0, 0], [1, 1, 0], [0, 0, 1]];
    expect(matApprox(answerOf('ta-backward-ex12') as number[][], inverse(F3))).toBe(true);
    expect(vecApprox(answerOf('ta-backward-ex13') as number[], vectorToNewBasis(F3, [2, 3, 1]))).toBe(true);
    expect(vecApprox(answerOf('ta-cob-ex15') as number[], vectorToNewBasis([[1, 0, 1], [0, 1, 0], [0, 0, 1]], [3, 2, 1]))).toBe(true);
  });
  it('inversa da composta: (F1F2)⁻¹ = F2⁻¹F1⁻¹ ≠ F1⁻¹F2⁻¹; F1F2 invertível e backward correta', () => {
    const F = matMul(F1, F2);
    expect(matApprox(inverse(F), matMul(inverse(F2), inverse(F1)))).toBe(true);
    expect(matApprox(inverse(F), matMul(inverse(F1), inverse(F2)))).toBe(false);
    expect(matApprox(matMul(F, inverse(F)), identity(2))).toBe(true);
  });
  it('ta-backward-ex14 e ex21; ta-cob-ex12 e ex16', () => {
    expect(answerOf('ta-backward-ex14')).toEqual(vectorToNewBasis([[2, 0], [0, 2]], [4, 6]));
    const Fd = matMul([[2, 0], [0, 1]], [[1, 0], [0, 3]]);
    expect(vecApprox(answerOf('ta-backward-ex21') as number[], vectorToNewBasis(Fd, [2, 3]))).toBe(true);
    expect(vecApprox(answerOf('ta-cob-ex12') as number[], vectorToNewBasis(F2, [1, 1]))).toBe(true);
    const Fid = matMul(F2, inverse(F2));
    expect(matApprox(Fid, identity(2))).toBe(true);
    expect(vecApprox(answerOf('ta-cob-ex16') as number[], vectorToNewBasis(Fid, [5, 7]))).toBe(true);
  });
  it('base não ortogonal: ẽ₁·ẽ₂ ≠ 0 com g = I, det F ≠ 0 (ta-forward-ex15)', () => {
    expect(bilinear(identity(2), [1, 0], [1, 1])).toBe(1);
    expect(det(F2)).toBe(1);
  });
});

describe('M2 — respostas das demais lições extras', () => {
  it('covetores (u4): α̃ = Fᵀα, base dual = linhas de F⁻¹, α̃₂ e invariância de α(v)', () => {
    const F = [[1, 1], [0, 1]];
    expect(answerOf('ta-cov-ex13')).toEqual(covectorToNewBasis(F, [1, 1]));
    expect(answerOf('ta-cov-ex14')).toEqual(inverse(F)[0]);
    expect(dot([2, 1], [1, 1])).toBe(answerOf('ta-cov-ex17'));
    expect(dot(covectorToNewBasis(F, [1, 1]), vectorToNewBasis(F, [3, 2]))).toBe(5);
  });
  it('mapas lineares (u5): det, autovetor, det da composta', () => {
    const A = [[2, 1], [0, 3]];
    expect(det(A)).toBe(answerOf('ta-lm-ex12'));
    expect(matVec(A, answerOf('ta-lm-ex13') as number[])).toEqual([3, 3]);
    expect(det(matMul([[2, 0], [0, 1]], [[1, 1], [0, 1]]))).toBe(answerOf('ta-lm-ex14'));
  });
  it('métrica (u6): ‖(1,−1)‖², g̃ = FᵀF e g̃₁₁', () => {
    const g = [[2, 1], [1, 1]];
    expect(length(g, [1, -1]) ** 2).toBeCloseTo(answerOf('ta-metric-ex12') as number);
    expect(answerOf('ta-metric-ex13')).toEqual(metricToNewBasis([[1, 1], [0, 1]], identity(2)));
    expect(metricToNewBasis([[2, 0], [0, 1]], identity(2))[0]![0]).toBe(answerOf('ta-metric-ex16'));
  });
  it('forma bilinear (u7): B̃ = FᵀBF e entradas', () => {
    const B = [[1, 2], [3, 4]];
    expect(answerOf('ta-bil-ex14')).toEqual(metricToNewBasis([[2, 0], [0, 1]], B));
    expect(B[0]![1]).toBe(answerOf('ta-bil-ex19'));
    expect([[0, 1], [-1, 0]][1]![0]).toBe(answerOf('ta-bil-ex12'));
  });
  it('pares vetor-covetor (u8): v⊗α, posto, traço', () => {
    expect(answerOf('ta-pairs-ex12')).toEqual(outer([1, 2], [3, 1]));
    expect(rank(identity(2))).toBe(answerOf('ta-pairs-ex13'));
    expect(rank([[1, 2], [2, 4]])).toBe(1);
    expect(matVec(outer([2, 0].map((x, i) => (i === 0 ? 1 : 0)), [2, 0]), [1, 5])).toEqual(answerOf('ta-pairs-ex15'));
    const L = outer([1, 2], [3, 1]);
    expect(L[0]![0]! + L[1]![1]!).toBe(answerOf('ta-pairs-ex17'));
  });
  it('produto tensorial (u9): componentes, w⊗v, α⊗β', () => {
    expect(outer([1, 2], [3, 1])[1]![0]).toBe(answerOf('ta-tp-ex12'));
    expect(answerOf('ta-tp-ex13')).toEqual(outer([3, 1], [1, 2]));
    expect(outer([3, 1], [1, 2])).toEqual(transpose(outer([1, 2], [3, 1])));
    expect(dot([1, 2], [1, 1]) * dot([2, 0], [1, 5])).toBe(answerOf('ta-tp-ex15'));
  });
  it('Kronecker (u10): A⊗B, traço e regra mista', () => {
    const A = [[1, 1], [0, 1]];
    const B = [[1, 0], [0, 2]];
    expect(answerOf('ta-kr-ex12')).toEqual(kronecker(A, B));
    const K = kronecker(A, B);
    expect(K[0]![0]! + K[1]![1]! + K[2]![2]! + K[3]![3]!).toBe(answerOf('ta-kr-ex14'));
    const v = [1, 1];
    const Ad = [[2, 0], [0, 1]];
    const Bd = [[1, 0], [0, 3]];
    expect(matVec(kronecker(Ad, Bd), kronecker([[1], [1]], [[1], [1]]).map((r) => r[0]!))).toEqual(answerOf('ta-kr-ex17'));
    expect(matVec(Ad, v)).toEqual([2, 1]);
  });
  it('V⊗W (u11): puros têm posto 1; v⊗w reconstitui T', () => {
    expect(rank([[3, 1], [6, 2]])).toBe(1);
    expect(rank([[2, 4], [1, 2]])).toBe(1);
    expect(outer(answerOf('ta-ts-ex15') as number[], [1, 2])).toEqual([[2, 4], [1, 2]]);
    expect(rank(identity(2))).toBe(answerOf('ta-ts-ex17'));
  });
  it('subir/descer (u12) com g não ortogonal', () => {
    const g = [[2, 1], [1, 1]];
    expect(answerOf('ta-rl-ex13')).toEqual(lowerIndex(g, [1, 0]));
    expect(matApprox(answerOf('ta-rl-ex14') as number[][], inverse(g))).toBe(true);
    expect(vecApprox(answerOf('ta-rl-ex15') as number[], raiseIndex(g, [1, 0]))).toBe(true);
    expect(dot(lowerIndex(g, [1, 1]), [1, 1])).toBe(answerOf('ta-rl-ex17'));
    expect(vecApprox(raiseIndex(g, lowerIndex(g, [3, -2])), [3, -2])).toBe(true);
  });
  it('flat/sharp (u13): ṽ♭ = g̃ṽ = Fᵀ(gv); ♭ com diag(3,1); ♯ com diag(2,1)', () => {
    const F = [[1, 1], [0, 1]];
    const gt = metricToNewBasis(F, identity(2));
    const vt = vectorToNewBasis(F, [3, 2]);
    expect(answerOf('ta-flat-ex12')).toEqual(matVec(gt, vt));
    expect(matVec(gt, vt)).toEqual(covectorToNewBasis(F, lowerIndex(identity(2), [3, 2])));
    expect(answerOf('ta-flat-ex16')).toEqual(lowerIndex([[3, 0], [0, 1]], [1, 2]));
    expect(vecApprox(answerOf('ta-flat-ex17') as number[], raiseIndex([[2, 0], [0, 1]], [2, 2]))).toBe(true);
  });
});
