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
