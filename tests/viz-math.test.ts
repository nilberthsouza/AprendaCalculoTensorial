import { describe, expect, it } from 'vitest';
import { det, matMul, matVec, vecApprox, approx, rank, inverse, matApprox } from '@/math/linalg';
import { areaRatio, compose, dualReading, eigenvalues2, eigenvectors2, factorPure, flatReading, isPureTensor, tensorSum } from '@/math/viz-math';

describe('autovalores e autovetores 2×2 (Milestone 2, #28)', () => {
  it('matriz triangular [[2,1],[0,3]]: λ = 3 e 2, com A v = λ v', () => {
    const A = [[2, 1], [0, 3]];
    expect(eigenvalues2(A)).toEqual([3, 2]);
    for (const e of eigenvectors2(A)) expect(vecApprox(matVec(A, e.vector), e.vector.map((x) => x * e.value))).toBe(true);
  });
  it('simetria [[0,1],[1,0]]: λ = 1 e −1, autovetores (1,1) e (1,−1) normalizados', () => {
    const es = eigenvectors2([[0, 1], [1, 0]]);
    expect(es.map((e) => e.value)).toEqual([1, -1]);
    expect(approx(es[0]!.vector[0]!, Math.SQRT1_2)).toBe(true);
    expect(approx(es[1]!.vector[1]!, -Math.SQRT1_2)).toBe(true);
  });
  it('rotação de 90° não tem autovalores reais; cisalhamento tem λ = 1 repetido', () => {
    expect(eigenvalues2([[0, -1], [1, 0]])).toEqual([]);
    expect(eigenvalues2([[1, 1], [0, 1]])).toEqual([1]);
    expect(eigenvectors2([[1, 1], [0, 1]])).toHaveLength(1);
  });
  it('identidade escalada: λ repetido com os dois eixos', () => {
    expect(eigenvectors2([[2, 0], [0, 2]]).map((e) => e.vector)).toEqual([[1, 0], [0, 1]]);
  });
  it('soma dos autovalores = traço e produto = determinante', () => {
    const A = [[4, 1], [2, 3]];
    const [l1, l2] = eigenvalues2(A) as [number, number];
    expect(l1 + l2).toBeCloseTo(7);
    expect(l1 * l2).toBeCloseTo(det(A));
  });
});

describe('composição e razão de áreas', () => {
  it('(A∘B)x = A(Bx) e det(AB) = det A · det B', () => {
    const A = [[2, 0], [0, 1]];
    const B = [[1, 1], [0, 1]];
    const x = [1, 2];
    expect(matVec(compose(A, B), x)).toEqual(matVec(A, matVec(B, x)));
    expect(areaRatio(compose(A, B))).toBeCloseTo(areaRatio(A) * areaRatio(B));
    expect(compose(A, B)).not.toEqual(compose(B, A)); // não comutam
  });
});

describe('base dual (#27)', () => {
  const F = [[1, 1], [0, 1]];
  it('componentes contravariantes e covariantes e α(v) invariante', () => {
    const r = dualReading(F, [3, 2], [1, 1]);
    expect(r.vComponents).toEqual([1, 2]);
    expect(r.alphaComponents).toEqual([1, 2]);
    expect(r.pairingOld).toBe(5);
    expect(r.pairingNew).toBe(5);
  });
  it('as linhas de F⁻¹ formam a base dual: εⁱ(ẽⱼ) = δⁱⱼ', () => {
    const r = dualReading(F, [0, 0], [0, 0]);
    expect(matApprox(matMul(r.dual, F), [[1, 0], [0, 1]])).toBe(true);
  });
  it('invariância para uma base não ortogonal 2,1 / 1,1', () => {
    const G = [[2, 1], [1, 1]];
    const r = dualReading(G, [4, 3], [2, -1]);
    expect(r.pairingNew).toBeCloseTo(r.pairingOld);
    expect(matApprox(r.dual, inverse(G))).toBe(true);
  });
});

describe('espaço V⊗W (#29)', () => {
  it('v⊗w tem posto 1 e é fatorável', () => {
    const T = tensorSum([{ v: [1, 2], w: [3, 1] }]);
    expect(T).toEqual([[3, 1], [6, 2]]);
    expect(isPureTensor(T)).toBe(true);
    const f = factorPure(T)!;
    expect(tensorSum([f])).toEqual(T);
  });
  it('e1⊗f1 + e2⊗f2 tem posto 2 e não é puro', () => {
    const T = tensorSum([{ v: [1, 0], w: [1, 0] }, { v: [0, 1], w: [0, 1] }]);
    expect(rank(T)).toBe(2);
    expect(isPureTensor(T)).toBe(false);
    expect(factorPure(T)).toBeNull();
  });
  it('a soma de dois puros com o mesmo primeiro fator continua pura', () => {
    const T = tensorSum([{ v: [1, 0], w: [1, 2] }, { v: [2, 0], w: [0, 1] }]);
    expect(T).toEqual([[1, 4], [0, 0]]);
    expect(isPureTensor(T)).toBe(true);
  });
  it('lista vazia e tensor nulo', () => {
    expect(tensorSum([])).toEqual([]);
    expect(isPureTensor([[0, 0], [0, 0]])).toBe(false);
  });
});

describe('♭ e ♯ com métrica não ortogonal (#30)', () => {
  it('g=[[2,1],[1,1]], v=(1,1): v♭=(3,2), (v♭)♯=v, g(v,v)=5', () => {
    const r = flatReading([[2, 1], [1, 1]], [1, 1]);
    expect(r.metric).toEqual([3, 2]);
    expect(r.euclid).toEqual([1, 1]);
    expect(vecApprox(r.roundTrip, [1, 1])).toBe(true);
    expect(r.normSquared).toBe(5);
    expect(r.orthogonal).toBe(false);
  });
  it('g diagonal é ortogonal; ♯♭ = id para várias métricas', () => {
    expect(flatReading([[3, 0], [0, 1]], [1, 2]).orthogonal).toBe(true);
    for (const g of [[[1, 1], [1, 2]], [[1, 2], [2, 5]]]) expect(vecApprox(flatReading(g, [3, -2]).roundTrip, [3, -2])).toBe(true);
  });
});
