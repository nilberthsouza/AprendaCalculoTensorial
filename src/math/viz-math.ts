/**
 * Matemática pura das visualizações do Milestone 2 (sem UI, testada em tests/viz-math.test.ts).
 * Convenções do curso: F tem como colunas a nova base escrita na antiga; ṽ = F⁻¹v; α̃ = Fᵀα.
 */
import { det, dot, inverse, lowerIndex, matMul, matVec, outer, rank, raiseIndex, transpose, type Mat, type Vec } from './linalg';

/* ---------- Autovalores e autovetores reais de uma matriz 2×2 ---------- */

export interface Eigen {
  value: number;
  /** autovetor unitário (sinal normalizado: primeira componente não nula positiva) */
  vector: Vec;
}

const unit = (v: Vec): Vec => {
  const n = Math.hypot(v[0]!, v[1]!);
  const u = v.map((x) => x / n);
  const first = u.find((x) => Math.abs(x) > 1e-12) ?? 1;
  return first < 0 ? u.map((x) => -x) : u;
};

/** Autovalores reais (ordem decrescente); lista vazia se forem complexos. Repetidos aparecem uma vez. */
export function eigenvalues2(A: Mat): number[] {
  const tr = A[0]![0]! + A[1]![1]!;
  const d = det(A);
  const disc = tr * tr - 4 * d;
  if (disc < -1e-12) return [];
  if (Math.abs(disc) <= 1e-12) return [tr / 2];
  const s = Math.sqrt(disc);
  return [(tr + s) / 2, (tr - s) / 2];
}

/** Autovetores reais (um por autovalor; para A = λI, os dois eixos). */
export function eigenvectors2(A: Mat): Eigen[] {
  const [[a, b], [c, d]] = A as [[number, number], [number, number]];
  const out: Eigen[] = [];
  for (const value of eigenvalues2(A)) {
    let v: Vec;
    if (Math.abs(b) > 1e-12) v = [b, value - a];
    else if (Math.abs(c) > 1e-12) v = [value - d, c];
    else v = Math.abs(value - a) < 1e-12 ? [1, 0] : [0, 1];
    out.push({ value, vector: unit(v) });
  }
  // A = λI: toda direção é autovetor; mostramos os eixos
  if (out.length === 1 && Math.abs(b) < 1e-12 && Math.abs(c) < 1e-12 && Math.abs(a - d) < 1e-12) out.push({ value: out[0]!.value, vector: [0, 1] });
  return out;
}

/** Composição "A depois de B": (A∘B)(x) = A(Bx), matriz AB. */
export const compose = (A: Mat, B: Mat): Mat => matMul(A, B);

/** Razão de áreas (com sinal) = determinante. */
export const areaRatio = (A: Mat): number => det(A);

/* ---------- Vetores e covetores lado a lado: base dual ---------- */

export interface DualReading {
  /** componentes contravariantes de v na base (colunas de F): vⁱ = εⁱ(v) */
  vComponents: Vec;
  /** componentes covariantes de α na base: αᵢ = α(ẽᵢ) */
  alphaComponents: Vec;
  /** base dual: linhas de F⁻¹ (cada linha é o covetor εⁱ em componentes antigos) */
  dual: Mat;
  /** α(v) calculado nas duas bases (devem coincidir) */
  pairingOld: number;
  pairingNew: number;
}

export function dualReading(F: Mat, v: Vec, alpha: Vec): DualReading {
  const Finv = inverse(F);
  const vComponents = matVec(Finv, v);
  const alphaComponents = matVec(transpose(F), alpha);
  return { vComponents, alphaComponents, dual: Finv, pairingOld: dot(alpha, v), pairingNew: dot(alphaComponents, vComponents) };
}

/* ---------- Produto tensorial V⊗W: coeficientes na base eᵢ⊗fⱼ ---------- */

/** Soma de produtos tensoriais Σ vₖ⊗wₖ como matriz de coeficientes Tⁱʲ. */
export function tensorSum(pairs: { v: Vec; w: Vec }[]): Mat {
  const [first, ...rest] = pairs;
  if (!first) return [];
  return rest.reduce((T, p) => {
    const o = outer(p.v, p.w);
    return T.map((row, i) => row.map((x, j) => x + o[i]![j]!));
  }, outer(first.v, first.w));
}

/** Um tensor de V⊗W é "puro" (decomponível v⊗w) se, e somente se, o posto de Tⁱʲ é 1. */
export const isPureTensor = (T: Mat): boolean => rank(T) === 1;

/** Se puro, devolve fatores (v, w) com T = v⊗w (v = coluna não nula de T; w = linha normalizada). */
export function factorPure(T: Mat): { v: Vec; w: Vec } | null {
  if (!isPureTensor(T)) return null;
  let iRow = 0;
  let jCol = 0;
  let best = 0;
  T.forEach((row, i) => row.forEach((x, j) => {
    if (Math.abs(x) > best) {
      best = Math.abs(x);
      iRow = i;
      jCol = j;
    }
  }));
  const pivot = T[iRow]![jCol]!;
  const v = T.map((row) => row[jCol]!);
  const w = T[iRow]!.map((x) => x / pivot);
  return { v, w };
}

/* ---------- ♭ e ♯ com métrica não ortogonal ---------- */

export interface FlatReading {
  /** v♭ com a métrica euclidiana: vᵢ = vⁱ */
  euclid: Vec;
  /** v♭ com a métrica g: vᵢ = gᵢⱼvʲ */
  metric: Vec;
  /** (v♭)♯ com g — deve devolver v */
  roundTrip: Vec;
  /** g(v, v) = vᵢvⁱ = ⟨v♭, v⟩ */
  normSquared: number;
  /** a base é ortogonal para g (g diagonal)? */
  orthogonal: boolean;
}

export function flatReading(g: Mat, v: Vec): FlatReading {
  const metric = lowerIndex(g, v);
  return {
    euclid: [...v],
    metric,
    roundTrip: raiseIndex(g, metric),
    normSquared: dot(metric, v),
    orthogonal: Math.abs(g[0]![1]!) < 1e-12 && Math.abs(g[1]![0]!) < 1e-12,
  };
}
