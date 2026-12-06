/**
 * Álgebra linear/tensorial mínima, independente de UI.
 *
 * Convenções (Álgebra Tensorial, Trilha 1):
 *  - Base antiga B = {e_1, e_2, ...}; nova base B~ = {e~_1, e~_2, ...}.
 *  - Matriz FORWARD F:   e~_j = Σ_i F[i][j] e_i   (coluna j = componentes de e~_j na base antiga).
 *  - Matriz BACKWARD:    F⁻¹,   e_j = Σ_i (F⁻¹)[i][j] e~_i.
 *  - Componentes de vetor (contravariantes):  v~ = F⁻¹ v   e   v = F v~.
 *  - Componentes de covetor (covariantes):    α~_j = Σ_i F[i][j] α_i   (α~ = Fᵀ α).
 *  - Métrica: g_ij = e_i · e_j;  g~ = Fᵀ g F.
 *  Matrizes são number[][] em ordem de linhas: m[i][j] = linha i, coluna j.
 */

export type Vec = number[];
export type Mat = number[][];

export const EPS = 1e-9;

export const approx = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));

export const vecApprox = (a: Vec, b: Vec, eps = 1e-9): boolean => a.length === b.length && a.every((x, i) => approx(x, b[i]!, eps));

export const matApprox = (a: Mat, b: Mat, eps = 1e-9): boolean =>
  a.length === b.length && a.every((row, i) => vecApprox(row, b[i]!, eps));

export const identity = (n: number): Mat => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));

export const transpose = (m: Mat): Mat => (m[0] ?? []).map((_, j) => m.map((row) => row[j]!));

export function matMul(a: Mat, b: Mat): Mat {
  const cols = b[0]?.length ?? 0;
  if ((a[0]?.length ?? 0) !== b.length) throw new Error('matMul: dimensões incompatíveis');
  return a.map((row) => Array.from({ length: cols }, (_, j) => row.reduce((s, x, k) => s + x * b[k]![j]!, 0)));
}

export const matVec = (m: Mat, v: Vec): Vec => {
  if ((m[0]?.length ?? 0) !== v.length) throw new Error('matVec: dimensões incompatíveis');
  return m.map((row) => row.reduce((s, x, k) => s + x * v[k]!, 0));
};

export const dot = (a: Vec, b: Vec): number => a.reduce((s, x, i) => s + x * b[i]!, 0);

export function det(m: Mat): number {
  const n = m.length;
  const a = m.map((r) => [...r]);
  let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r]![c]!) > Math.abs(a[p]![c]!)) p = r;
    if (Math.abs(a[p]![c]!) < EPS) return 0;
    if (p !== c) {
      [a[p], a[c]] = [a[c]!, a[p]!];
      d = -d;
    }
    d *= a[c]![c]!;
    for (let r = c + 1; r < n; r++) {
      const f = a[r]![c]! / a[c]![c]!;
      for (let k = c; k < n; k++) a[r]![k]! -= f * a[c]![k]!;
    }
  }
  return d;
}

/** Inversa por Gauss-Jordan. Lança erro se singular. */
export function inverse(m: Mat): Mat {
  const n = m.length;
  const a = m.map((r, i) => [...r, ...identity(n)[i]!]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r]![c]!) > Math.abs(a[p]![c]!)) p = r;
    if (Math.abs(a[p]![c]!) < EPS) throw new Error('inverse: matriz singular');
    [a[p], a[c]] = [a[c]!, a[p]!];
    const piv = a[c]![c]!;
    for (let k = 0; k < 2 * n; k++) a[c]![k]! /= piv;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = a[r]![c]!;
      if (f === 0) continue;
      for (let k = 0; k < 2 * n; k++) a[r]![k]! -= f * a[c]![k]!;
    }
  }
  return a.map((r) => r.slice(n));
}

// ---------- Troca de base ----------

/** Componentes contravariantes na nova base: v~ = F⁻¹ v. */
export const vectorToNewBasis = (F: Mat, v: Vec): Vec => matVec(inverse(F), v);
/** Componentes contravariantes na base antiga: v = F v~. */
export const vectorToOldBasis = (F: Mat, vNew: Vec): Vec => matVec(F, vNew);
/** Componentes covariantes na nova base: α~_j = Σ_i F[i][j] α_i. */
export const covectorToNewBasis = (F: Mat, alpha: Vec): Vec => matVec(transpose(F), alpha);
/** Componentes covariantes na base antiga: α = F⁻ᵀ α~. */
export const covectorToOldBasis = (F: Mat, alphaNew: Vec): Vec => matVec(transpose(inverse(F)), alphaNew);
/** Métrica na nova base: g~ = Fᵀ g F. */
export const metricToNewBasis = (F: Mat, g: Mat): Mat => matMul(transpose(F), matMul(g, F));
/** Representação de uma transformação linear T (matriz A na base antiga) na nova base: A~ = F⁻¹ A F. */
export const linearMapToNewBasis = (F: Mat, A: Mat): Mat => matMul(inverse(F), matMul(A, F));

// ---------- Tensores ----------

/** Aplica o covetor α (componentes) ao vetor v (componentes): α(v) = α_i v^i. */
export const applyCovector = (alpha: Vec, v: Vec): number => dot(alpha, v);

/** Forma bilinear B(u, w) = u^i B_ij w^j. */
export const bilinear = (B: Mat, u: Vec, w: Vec): number => dot(u, matVec(B, w));

/** Produto tensorial (externo) de v e w: (v ⊗ w)^{ij} = v^i w^j. */
export const outer = (v: Vec, w: Vec): Mat => v.map((x) => w.map((y) => x * y));

/** Produto de Kronecker de matrizes A ⊗ B. */
export function kronecker(A: Mat, B: Mat): Mat {
  const [ra, ca] = [A.length, A[0]!.length];
  const [rb, cb] = [B.length, B[0]!.length];
  const out: Mat = Array.from({ length: ra * rb }, () => Array<number>(ca * cb).fill(0));
  for (let i = 0; i < ra; i++)
    for (let j = 0; j < ca; j++)
      for (let k = 0; k < rb; k++)
        for (let l = 0; l < cb; l++) out[i * rb + k]![j * cb + l] = A[i]![j]! * B[k]![l]!;
  return out;
}

/** Descer índice (flat ♭): v_i = g_ij v^j. */
export const lowerIndex = (g: Mat, v: Vec): Vec => matVec(g, v);
/** Subir índice (sharp ♯): α^i = g^{ij} α_j, com g^{ij} a inversa de g_ij. */
export const raiseIndex = (g: Mat, alpha: Vec): Vec => matVec(inverse(g), alpha);

/** Comprimento ‖v‖ = sqrt(g_ij v^i v^j). */
export const length = (g: Mat, v: Vec): number => Math.sqrt(bilinear(g, v, v));

/** Base dual em coordenadas: linhas da inversa da matriz cujas colunas são os vetores da base. */
export const dualBasis = (basisAsColumns: Mat): Mat => inverse(basisAsColumns);

/** Mapa linear como soma de pares vetor-covetor: A = Σ_k v_k ⊗ α_k  (A^i_j = Σ v_k^i α_k,j). */
export function fromVectorCovectorPairs(pairs: { v: Vec; alpha: Vec }[]): Mat {
  const n = pairs[0]!.v.length;
  const m = pairs[0]!.alpha.length;
  const out: Mat = Array.from({ length: n }, () => Array<number>(m).fill(0));
  for (const { v, alpha } of pairs) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) out[i]![j]! += v[i]! * alpha[j]!;
  return out;
}

/** Posto (rank) por eliminação gaussiana; posto 1 ⇔ par vetor-covetor "puro". */
export function rank(m: Mat): number {
  const a = m.map((r) => [...r]);
  let r = 0;
  for (let c = 0; c < (a[0]?.length ?? 0) && r < a.length; c++) {
    let p = r;
    for (let i = r + 1; i < a.length; i++) if (Math.abs(a[i]![c]!) > Math.abs(a[p]![c]!)) p = i;
    if (Math.abs(a[p]![c]!) < EPS) continue;
    [a[p], a[r]] = [a[r]!, a[p]!];
    for (let i = r + 1; i < a.length; i++) {
      const f = a[i]![c]! / a[r]![c]!;
      for (let k = c; k < a[0]!.length; k++) a[i]![k]! -= f * a[r]![k]!;
    }
    r++;
  }
  return r;
}

export const trace = (m: Mat): number => m.reduce((s, row, i) => s + row[i]!, 0);
