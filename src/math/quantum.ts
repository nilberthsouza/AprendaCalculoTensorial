/**
 * Álgebra linear complexa para computação quântica (sem UI). Serve de verificação independente do
 * curso “Quantum Academy”: os testes recalculam aqui as respostas dos exercícios.
 *
 * Convenções (as mesmas do curso): ket = vetor coluna; ⟨a|b⟩ = Σ conj(aᵢ)·bᵢ (conjuga o 1º argumento);
 * base computacional |0⟩=(1,0), |1⟩=(0,1); n qubits → índice binário com o qubit 0 mais à ESQUERDA
 * (|q₀q₁…⟩), logo |01⟩ é o índice 1 e A⊗B age com A no primeiro qubit.
 */

export interface C {
  re: number;
  im: number;
}
export type Vec = C[];
export type Mat = C[][];

export const c = (re: number, im = 0): C => ({ re, im });
export const cAdd = (a: C, b: C): C => c(a.re + b.re, a.im + b.im);
export const cSub = (a: C, b: C): C => c(a.re - b.re, a.im - b.im);
export const cMul = (a: C, b: C): C => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const cConj = (a: C): C => c(a.re, -a.im);
export const cScale = (a: C, k: number): C => c(a.re * k, a.im * k);
export const cAbs2 = (a: C): number => a.re * a.re + a.im * a.im;
export const cAbs = (a: C): number => Math.sqrt(cAbs2(a));
export const cArg = (a: C): number => Math.atan2(a.im, a.re);
export const cExp = (theta: number): C => c(Math.cos(theta), Math.sin(theta)); // e^{iθ}
export const cEq = (a: C, b: C, eps = 1e-9): boolean => Math.abs(a.re - b.re) < eps && Math.abs(a.im - b.im) < eps;
export const cInv = (a: C): C => {
  const d = cAbs2(a);
  return c(a.re / d, -a.im / d);
};

export const ZERO = c(0);
export const ONE = c(1);
export const I = c(0, 1);

/** Vetor a partir de números reais ou pares [re, im]. */
export const vec = (...xs: (number | [number, number])[]): Vec => xs.map((x) => (typeof x === 'number' ? c(x) : c(x[0], x[1])));
export const mat = (rows: (number | [number, number])[][]): Mat => rows.map((r) => vec(...r));

export const S2 = Math.SQRT1_2; // 1/√2

/** |0…0⟩ … |1…1⟩ com n qubits; `bits` é a string binária (ex.: '01'). */
export function basis(bits: string): Vec {
  const n = bits.length;
  const v: Vec = Array.from({ length: 2 ** n }, () => ZERO);
  v[parseInt(bits, 2)] = ONE;
  return v;
}

export const vAdd = (a: Vec, b: Vec): Vec => a.map((x, i) => cAdd(x, b[i]!));
export const vScale = (a: Vec, k: C): Vec => a.map((x) => cMul(k, x));
/** ⟨a|b⟩ — conjuga o primeiro argumento. */
export const inner = (a: Vec, b: Vec): C => a.reduce((s, x, i) => cAdd(s, cMul(cConj(x), b[i]!)), ZERO);
export const norm2 = (a: Vec): number => a.reduce((s, x) => s + cAbs2(x), 0);
export const norm = (a: Vec): number => Math.sqrt(norm2(a));
export const normalize = (a: Vec): Vec => vScale(a, c(1 / norm(a)));
export const vEq = (a: Vec, b: Vec, eps = 1e-9): boolean => a.length === b.length && a.every((x, i) => cEq(x, b[i]!, eps));
/** Igualdade a menos de fase global (|ψ⟩ ≡ e^{iφ}|ψ⟩). */
export function equalUpToPhase(a: Vec, b: Vec, eps = 1e-9): boolean {
  const ip = inner(a, b);
  return Math.abs(cAbs(ip) - Math.sqrt(norm2(a) * norm2(b))) < eps;
}

export const matVec = (m: Mat, v: Vec): Vec => m.map((row) => row.reduce((s, x, j) => cAdd(s, cMul(x, v[j]!)), ZERO));
export const matMul = (a: Mat, b: Mat): Mat => a.map((row) => b[0]!.map((_, j) => row.reduce((s, x, k) => cAdd(s, cMul(x, b[k]![j]!)), ZERO)));
export const dagger = (m: Mat): Mat => m[0]!.map((_, j) => m.map((row) => cConj(row[j]!)));
export const transpose = (m: Mat): Mat => m[0]!.map((_, j) => m.map((row) => row[j]!));
export const mAdd = (a: Mat, b: Mat): Mat => a.map((row, i) => row.map((x, j) => cAdd(x, b[i]![j]!)));
export const mScale = (a: Mat, k: C): Mat => a.map((row) => row.map((x) => cMul(k, x)));
export const identity = (n: number): Mat => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO)));
export const mEq = (a: Mat, b: Mat, eps = 1e-9): boolean => a.length === b.length && a.every((row, i) => row.every((x, j) => cEq(x, b[i]![j]!, eps)));
export const trace = (m: Mat): C => m.reduce((s, row, i) => cAdd(s, row[i]!), ZERO);
export const commutator = (a: Mat, b: Mat): Mat => mAdd(matMul(a, b), mScale(matMul(b, a), c(-1)));
export const isHermitian = (m: Mat): boolean => mEq(m, dagger(m));
export const isUnitary = (m: Mat): boolean => mEq(matMul(dagger(m), m), identity(m.length));
/** Produto externo |a⟩⟨b|. */
export const outer = (a: Vec, b: Vec): Mat => a.map((x) => b.map((y) => cMul(x, cConj(y))));

/** Produto de Kronecker (tensorial) de vetores e de matrizes. */
export const kronV = (a: Vec, b: Vec): Vec => a.flatMap((x) => b.map((y) => cMul(x, y)));
export const kronM = (a: Mat, b: Mat): Mat => a.flatMap((ra) => b.map((rb) => ra.flatMap((x) => rb.map((y) => cMul(x, y)))));

/** det de matriz 2×2. */
export const det2 = (m: Mat): C => cSub(cMul(m[0]![0]!, m[1]![1]!), cMul(m[0]![1]!, m[1]![0]!));

/** Autovalores de matriz 2×2 (fórmula quadrática; complexos em geral). */
export function eig2(m: Mat): [C, C] {
  const tr = trace(m);
  const d = det2(m);
  const disc = cSub(cMul(tr, tr), cScale(d, 4));
  const root = csqrt(disc);
  return [cScale(cAdd(tr, root), 0.5), cScale(cSub(tr, root), 0.5)];
}
function csqrt(z: C): C {
  const r = cAbs(z);
  const re = Math.sqrt((r + z.re) / 2);
  const im = Math.sign(z.im || 1) * Math.sqrt(Math.max(0, (r - z.re) / 2));
  return c(re, im);
}

/* ---------- Portas ---------- */
const h = S2;
export const GATES: Record<string, Mat> = {
  I: mat([[1, 0], [0, 1]]),
  X: mat([[0, 1], [1, 0]]),
  Y: mat([[0, [0, -1]], [[0, 1], 0]]),
  Z: mat([[1, 0], [0, -1]]),
  H: mat([[h, h], [h, -h]]),
  S: mat([[1, 0], [0, [0, 1]]]),
  T: mat([[1, 0], [0, [Math.SQRT1_2, Math.SQRT1_2]]]),
  CNOT: mat([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]),
  CZ: mat([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, -1]]),
  SWAP: mat([[1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0], [0, 0, 0, 1]]),
  TOFFOLI: ((): Mat => {
    const m = identity(8);
    m[6] = identity(8)[7]!;
    m[7] = identity(8)[6]!;
    return m;
  })(),
};
export const Rx = (t: number): Mat => mat([[Math.cos(t / 2), [0, -Math.sin(t / 2)]], [[0, -Math.sin(t / 2)], Math.cos(t / 2)]]);
export const Ry = (t: number): Mat => mat([[Math.cos(t / 2), -Math.sin(t / 2)], [Math.sin(t / 2), Math.cos(t / 2)]]);
export const Rz = (t: number): Mat => [[cExp(-t / 2), ZERO], [ZERO, cExp(t / 2)]];
export const phaseGate = (phi: number): Mat => [[ONE, ZERO], [ZERO, cExp(phi)]];

/** Estados notáveis de 1 qubit. */
export const KET = {
  zero: vec(1, 0),
  one: vec(0, 1),
  plus: vec(S2, S2),
  minus: vec(S2, -S2),
  plusI: vec(S2, [0, S2]),
  minusI: vec(S2, [0, -S2]),
};

/** Aplica a porta `g` (k qubits) aos qubits `targets` (índices, qubit 0 = mais à esquerda) de um registro de n qubits. */
export function applyGate(state: Vec, g: Mat, targets: number[]): Vec {
  const n = Math.log2(state.length);
  const k = targets.length;
  const out: Vec = state.map(() => ZERO);
  for (let i = 0; i < state.length; i++) {
    const bit = (x: number, q: number) => (x >> (n - 1 - q)) & 1;
    const col = targets.reduce((s, q) => (s << 1) | bit(i, q), 0);
    for (let row = 0; row < 2 ** k; row++) {
      const amp = g[row]![col]!;
      if (amp.re === 0 && amp.im === 0) continue;
      let j = i;
      targets.forEach((q, t) => {
        const b = (row >> (k - 1 - t)) & 1;
        j = (j & ~(1 << (n - 1 - q))) | (b << (n - 1 - q));
      });
      out[j] = cAdd(out[j]!, cMul(amp, state[i]!));
    }
  }
  return out;
}

export interface Step {
  gate: string | Mat;
  targets: number[];
}
const gateMat = (g: string | Mat): Mat => (typeof g === 'string' ? GATES[g]! : g);
/** Executa um circuito (lista de passos em ordem temporal) sobre `state`. */
export const runCircuit = (state: Vec, steps: Step[]): Vec => steps.reduce((s, st) => applyGate(s, gateMat(st.gate), st.targets), state);
/** Matriz unitária total de um circuito em n qubits. */
export function circuitMatrix(n: number, steps: Step[]): Mat {
  const dim = 2 ** n;
  const cols = Array.from({ length: dim }, (_, j) => runCircuit(basis(j.toString(2).padStart(n, '0')), steps));
  return Array.from({ length: dim }, (_, i) => cols.map((col) => col[i]!));
}

/* ---------- Medição ---------- */
/** Probabilidades na base computacional (regra de Born). */
export const probs = (v: Vec): number[] => v.map(cAbs2);
/** P(resultado do qubit q = b). */
export function probQubit(v: Vec, q: number, b: 0 | 1): number {
  const n = Math.log2(v.length);
  return v.reduce((s, x, i) => (((i >> (n - 1 - q)) & 1) === b ? s + cAbs2(x) : s), 0);
}
/** Probabilidade de medir |φ⟩ em |ψ⟩: |⟨φ|ψ⟩|². */
export const probAgainst = (phi: Vec, psi: Vec): number => cAbs2(inner(phi, psi));
/** Valor esperado ⟨ψ|A|ψ⟩ (parte real; A hermitiana). */
export const expectation = (a: Mat, psi: Vec): number => inner(psi, matVec(a, psi)).re;

/** Coordenadas na esfera de Bloch (x, y, z) de um qubit puro: ⟨X⟩, ⟨Y⟩, ⟨Z⟩. */
export const bloch = (psi: Vec): [number, number, number] => [expectation(GATES.X!, psi), expectation(GATES.Y!, psi), expectation(GATES.Z!, psi)];
/** Estado a partir dos ângulos de Bloch: cos(θ/2)|0⟩ + e^{iφ} sen(θ/2)|1⟩. */
export const fromBloch = (theta: number, phi: number): Vec => [c(Math.cos(theta / 2)), cScale(cExp(phi), Math.sin(theta / 2))];

/** Matriz (2ⁿ × 2ⁿ) de uma porta atuando nos qubits `targets` de um registro de n qubits. */
export function applyGateMat(n: number, g: Mat, targets: number[]): Mat {
  const dim = 2 ** n;
  const cols = Array.from({ length: dim }, (_, j) => applyGate(basis(j.toString(2).padStart(n, '0')), g, targets));
  return Array.from({ length: dim }, (_, i) => cols.map((col) => col[i]!));
}

/** Coordenadas de Bloch (tr ρX, tr ρY, tr ρZ) de um qubit, puro ou misto. */
export const bloch2 = (rho: Mat): [number, number, number] => [trace(matMul(rho, GATES.X!)).re, trace(matMul(rho, GATES.Y!)).re, trace(matMul(rho, GATES.Z!)).re];

/* ---------- Emaranhamento, matriz densidade ---------- */
/** Matriz de coeficientes 2×2 de um estado de 2 qubits: C[i][j] = amplitude de |ij⟩. Separável ⇔ det = 0. */
export const coeffMatrix2 = (v: Vec): Mat => [[v[0]!, v[1]!], [v[2]!, v[3]!]];
export const isSeparable2 = (v: Vec, eps = 1e-9): boolean => cAbs(det2(coeffMatrix2(v))) < eps;
/** Concurrence de um estado puro de 2 qubits: 2|det C| (0 = separável, 1 = máximo emaranhamento). */
export const concurrence = (v: Vec): number => 2 * cAbs(det2(coeffMatrix2(v)));

export const density = (psi: Vec): Mat => outer(psi, psi);
export const purity = (rho: Mat): number => trace(matMul(rho, rho)).re;
/** Mistura estatística Σ pᵢ |ψᵢ⟩⟨ψᵢ|. */
export const mixture = (parts: [number, Vec][]): Mat => parts.map(([p, v]) => mScale(density(v), c(p))).reduce((a, b) => mAdd(a, b));
/** Traço parcial de ρ (2 qubits) sobre o qubit `traced` (0 ou 1); devolve ρ 2×2 do qubit que sobra. */
export function partialTrace2(rho: Mat, traced: 0 | 1): Mat {
  const out: Mat = [[ZERO, ZERO], [ZERO, ZERO]];
  for (let a = 0; a < 2; a++)
    for (let b = 0; b < 2; b++)
      for (let t = 0; t < 2; t++) {
        const i = traced === 1 ? a * 2 + t : t * 2 + a;
        const j = traced === 1 ? b * 2 + t : t * 2 + b;
        out[a]![b] = cAdd(out[a]![b]!, rho[i]![j]!);
      }
  return out;
}

/* ---------- Algoritmos ---------- */
/** Transformada de Fourier quântica de dimensão N: F_jk = ω^{jk}/√N, ω = e^{2πi/N}. */
export const qft = (N: number): Mat => Array.from({ length: N }, (_, j) => Array.from({ length: N }, (_, k) => cScale(cExp((2 * Math.PI * j * k) / N), 1 / Math.sqrt(N))));
/** Oráculo de fase de Grover: inverte o sinal de |marked⟩. */
export const phaseOracle = (n: number, marked: number): Mat => identity(2 ** n).map((row, i) => row.map((x) => (i === marked ? cScale(x, -1) : x)));
/** Difusor de Grover: 2|s⟩⟨s| − I, com |s⟩ a superposição uniforme. */
export function diffuser(n: number): Mat {
  const N = 2 ** n;
  return Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => c((i === j ? -1 : 0) + 2 / N)));
}
export const uniform = (n: number): Vec => Array.from({ length: 2 ** n }, () => c(1 / Math.sqrt(2 ** n)));
/** Uma iteração de Grover. */
export const groverStep = (state: Vec, n: number, marked: number): Vec => matVec(diffuser(n), matVec(phaseOracle(n, marked), state));
/** Número ótimo de iterações ≈ ⌊π/4·√N⌋. */
export const groverIterations = (n: number): number => Math.floor((Math.PI / 4) * Math.sqrt(2 ** n));

/** Ordem de a módulo N (menor r>0 com a^r ≡ 1), para Shor. */
export function modOrder(a: number, N: number): number {
  let x = a % N;
  for (let r = 1; r <= N; r++) {
    if (x === 1) return r;
    x = (x * a) % N;
  }
  return 0;
}
export const gcdInt = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcdInt(b, a % b));
