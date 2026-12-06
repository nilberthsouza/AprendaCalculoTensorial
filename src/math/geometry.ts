/**
 * Geometria de superfícies em coordenadas (x¹, x²): métrica, comprimento, gradiente, símbolos de Christoffel,
 * derivada covariante, geodésicas e transporte paralelo. Funções puras usadas pelas Trilhas 10–17.
 *
 * Convenções: Γ[i][j][k] = Γ^i_{jk}, com ∇_{∂j} ∂k = Γ^i_{jk} ∂i (conexão de Levi-Civita, simétrica em jk).
 * Esfera: (θ, φ), com θ medido a partir do polo norte (colatitude).
 */
import { inverse, matVec, type Mat } from './linalg';
import type { Point } from './calculus';

export type Metric = (p: Point) => Mat;
export type Christoffel = number[][][];
export type Vec3 = [number, number, number];

const H = 1e-5;
const I = [0, 1] as const;
/** Soma sobre o índice mudo i = 1, 2. */
const sum = (term: (i: 0 | 1) => number): number => term(0) + term(1);

export const flatMetric: Metric = () => [
  [1, 0],
  [0, 1],
];
export const polarMetric: Metric = ([r]) => [
  [1, 0],
  [0, r * r],
];
export const sphereMetric =
  (radius = 1): Metric =>
  ([theta]) => [
    [radius * radius, 0],
    [0, (radius * Math.sin(theta)) ** 2],
  ];

export const shift = ([a, b]: Point, i: number, h: number): Point => (i === 0 ? [a + h, b] : [a, b + h]);

/** g(u, w) = g_ij u^i w^j no ponto p. */
export function dot(metric: Metric, p: Point, u: Point, w: Point): number {
  const g = metric(p);
  return sum((i) => sum((j) => g[i]![j]! * u[i] * w[j]));
}

/** L = ∫ √(g_ij ẋ^i ẋ^j) dt, por segmentos curtos avaliados no ponto médio. */
export function arcLength(metric: Metric, curve: (t: number) => Point, t0: number, t1: number, steps = 600): number {
  const dt = (t1 - t0) / steps;
  let sum = 0;
  for (let k = 0; k < steps; k++) {
    const a = curve(t0 + k * dt);
    const b = curve(t0 + (k + 1) * dt);
    const d: Point = [b[0] - a[0], b[1] - a[1]];
    sum += Math.sqrt(dot(metric, curve(t0 + (k + 0.5) * dt), d, d));
  }
  return sum;
}

/** (∇f)^i = g^ij ∂_j f. */
export function gradientComponents(g: Mat, df: Point): Point {
  const [a, b] = matVec(inverse(g), df);
  return [a!, b!];
}

/** Γ^i_{jk} = ½ g^{il} (∂_j g_{lk} + ∂_k g_{lj} − ∂_l g_{jk}), com derivadas numéricas. */
export function christoffel(metric: Metric, p: Point): Christoffel {
  const inv = inverse(metric(p));
  const dg = I.map((l) => {
    const plus = metric(shift(p, l, H));
    const minus = metric(shift(p, l, -H));
    return I.map((i) => I.map((j) => (plus[i]![j]! - minus[i]![j]!) / (2 * H)));
  });
  return I.map((i) =>
    I.map((j) => I.map((k) => sum((l) => 0.5 * inv[i]![l]! * (dg[j]![l]![k]! + dg[k]![l]![j]! - dg[l]![j]![k]!)))),
  );
}

/** ∇_j v^i = ∂_j v^i + Γ^i_{jk} v^k, devolvido como matriz [i][j]. */
export function covariantVector(metric: Metric, v: (p: Point) => Point, p: Point): Mat {
  const G = christoffel(metric, p);
  const here = v(p);
  return I.map((i) => I.map((j) => (v(shift(p, j, H))[i] - v(shift(p, j, -H))[i]) / (2 * H) + sum((k) => G[i]![j]![k]! * here[k])));
}

/** ∇_j α_i = ∂_j α_i − Γ^k_{ij} α_k, devolvido como matriz [i][j]. */
export function covariantCovector(metric: Metric, alpha: (p: Point) => Point, p: Point): Mat {
  const G = christoffel(metric, p);
  const here = alpha(p);
  return I.map((i) => I.map((j) => (alpha(shift(p, j, H))[i] - alpha(shift(p, j, -H))[i]) / (2 * H) - sum((k) => G[k]![i]![j]! * here[k])));
}

/** Γ^i_{jk} a^j b^k. */
export function contract(G: Christoffel, a: Point, b: Point): Point {
  const at = (i: number) => sum((j) => sum((k) => G[i]![j]![k]! * a[j] * b[k]));
  return [at(0), at(1)];
}

/** Um passo de Runge–Kutta de 4ª ordem para y' = f(t, y). */
function rk4(f: (t: number, y: number[]) => number[], t: number, y: number[], h: number): number[] {
  const add = (a: number[], b: number[], s: number) => a.map((x, i) => x + s * b[i]!);
  const k1 = f(t, y);
  const k2 = f(t + h / 2, add(y, k1, h / 2));
  const k3 = f(t + h / 2, add(y, k2, h / 2));
  const k4 = f(t + h, add(y, k3, h));
  return y.map((x, i) => x + (h / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!));
}

/**
 * Integra ẍ^i + Γ^i_{jk} ẋ^j ẋ^k = 0. Para antes do tempo pedido se `valid` falhar
 * (as coordenadas polares e esféricas têm pontos singulares).
 */
export function geodesic(metric: Metric, p0: Point, v0: Point, length: number, valid: (p: Point) => boolean = () => true, steps = 400): Point[] {
  const f = (_t: number, y: number[]) => {
    const v: Point = [y[2]!, y[3]!];
    const a = contract(christoffel(metric, [y[0]!, y[1]!]), v, v);
    return [v[0], v[1], -a[0], -a[1]];
  };
  const h = length / steps;
  let y = [...p0, ...v0];
  const out: Point[] = [p0];
  for (let k = 0; k < steps; k++) {
    y = rk4(f, k * h, y, h);
    const p: Point = [y[0]!, y[1]!];
    if (!valid(p)) break;
    out.push(p);
  }
  return out;
}

/** Resolve dv^i/dt + Γ^i_{jk} ẋ^j v^k = 0 ao longo da curva e devolve v no fim. */
export function parallelTransport(metric: Metric, curve: (t: number) => Point, v0: Point, t0: number, t1: number, steps = 800): Point {
  const f = (t: number, v: number[]) => {
    const a = curve(t + H);
    const b = curve(t - H);
    const velocity: Point = [(a[0] - b[0]) / (2 * H), (a[1] - b[1]) / (2 * H)];
    const c = contract(christoffel(metric, curve(t)), velocity, [v[0]!, v[1]!]);
    return [-c[0], -c[1]];
  };
  const h = (t1 - t0) / steps;
  let v: number[] = [...v0];
  for (let k = 0; k < steps; k++) v = rk4(f, t0 + k * h, v, h);
  return [v[0]!, v[1]!];
}

// ---------- Esfera unitária vista no espaço (visão extrínseca) ----------

export const spherePoint = (theta: number, phi: number): Vec3 => [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta)];

/** Vetores de base ∂r/∂θ e ∂r/∂φ da esfera unitária. */
export function sphereBasis(theta: number, phi: number): { etheta: Vec3; ephi: Vec3 } {
  return {
    etheta: [Math.cos(theta) * Math.cos(phi), Math.cos(theta) * Math.sin(phi), -Math.sin(theta)],
    ephi: [-Math.sin(theta) * Math.sin(phi), Math.sin(theta) * Math.cos(phi), 0],
  };
}

export const dot3 = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Rotação de v em torno do eixo unitário n (fórmula de Rodrigues). */
export function rotate(v: Vec3, n: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const nv = cross(n, v);
  const d = dot3(n, v) * (1 - c);
  return [v[0] * c + nv[0] * s + n[0] * d, v[1] * c + nv[1] * s + n[1] * d, v[2] * c + nv[2] * s + n[2] * d];
}

/**
 * Ponto e vetor depois de percorrer a fração s do arco de círculo máximo de a até b (menor que π).
 * Sobre um círculo máximo, o transporte paralelo é a própria rotação que leva a em b.
 */
export function transportOnArc(a: Vec3, b: Vec3, v: Vec3, s = 1): { point: Vec3; vector: Vec3 } {
  const c = cross(a, b);
  const norm = Math.hypot(...c);
  const n: Vec3 = [c[0] / norm, c[1] / norm, c[2] / norm];
  const angle = s * Math.atan2(norm, dot3(a, b));
  return { point: rotate(a, n, angle), vector: rotate(v, n, angle) };
}

/**
 * Transporte ao longo do triângulo geodésico polo norte → equador (φ = 0) → equador (φ = delta) → polo norte.
 * `s` em [0, 3] percorre os três lados.
 */
export function transportTriangle(delta: number, v0: Vec3, s: number): { point: Vec3; vector: Vec3 } {
  const corners: Vec3[] = [[0, 0, 1], spherePoint(Math.PI / 2, 0), spherePoint(Math.PI / 2, delta), [0, 0, 1]];
  let state = { point: corners[0]!, vector: v0 };
  for (let side = 0; side < 3 && s > side; side++) {
    state = transportOnArc(corners[side]!, corners[side + 1]!, state.vector, Math.min(1, s - side));
  }
  return state;
}
