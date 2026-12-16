/**
 * Colchete de Lie, fluxos, curvatura de Riemann e de Ricci em superfícies (coordenadas x¹, x²).
 * Funções puras usadas para conferir o conteúdo das Trilhas 18–20 (Milestone 7).
 *
 * Convenções (declaradas no conteúdo):
 *   ∇_{∂j} ∂k = Γ^i_{jk} ∂i;  R(∂k, ∂l)∂j = R^i_{jkl} ∂i  com  R(u,v)w = ∇_u∇_v w − ∇_v∇_u w − ∇_{[u,v]} w;
 *   R^i_{jkl} = ∂k Γ^i_{lj} − ∂l Γ^i_{kj} + Γ^i_{km} Γ^m_{lj} − Γ^i_{lm} Γ^m_{kj};
 *   R_{ijkl} = g_{im} R^m_{jkl};  Ric_{jl} = R^i_{jil};  R = g^{jl} Ric_{jl}.  A esfera tem curvatura positiva.
 */
import { det, inverse, trace, type Mat } from './linalg';
import { christoffel, shift, type Metric } from './geometry';
import type { Point } from './calculus';

export type Field = (p: Point) => Point;
/** R[i][j][k][l] = R^i_{jkl}. */
export type Riemann = number[][][][];

const H = 1e-4;
const I = [0, 1] as const;
/** Soma sobre o índice mudo 0, 1. */
const sum = (term: (i: 0 | 1) => number): number => term(0) + term(1);

/** ∂_j u^i por diferença central: J[i][j]. */
function jac(u: Field, p: Point): Mat {
  return I.map((i) => I.map((j) => (u(shift(p, j, H))[i]! - u(shift(p, j, -H))[i]!) / (2 * H)));
}

/** [u, v]^i = u^j ∂_j v^i − v^j ∂_j u^i. */
export function lieBracket(u: Field, v: Field, p: Point): Point {
  const [Ju, Jv] = [jac(u, p), jac(v, p)];
  const [up, vp] = [u(p), v(p)];
  const comp = (i: 0 | 1) => sum((j) => up[j]! * Jv[i]![j]! - vp[j]! * Ju[i]![j]!);
  return [comp(0), comp(1)];
}

/** Fluxo φ_t(p) de um campo: curva integral por Runge–Kutta de 4ª ordem. */
export function flow(u: Field, p: Point, t: number, steps = 400): Point {
  const h = t / steps;
  const add = (a: Point, b: Point, c: number): Point => [a[0] + c * b[0], a[1] + c * b[1]];
  let x = p;
  for (let n = 0; n < steps; n++) {
    const k1 = u(x);
    const k2 = u(add(x, k1, h / 2));
    const k3 = u(add(x, k2, h / 2));
    const k4 = u(add(x, k3, h));
    x = [x[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), x[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
  }
  return x;
}

/** T^i_{jk} = Γ^i_{jk} − Γ^i_{kj} para símbolos dados (conexão qualquer). */
export const torsionComponents = (G: number[][][]): number[][][] =>
  I.map((i) => I.map((j) => I.map((k) => G[i]![j]![k]! - G[i]![k]![j]!)));

/** Riemann da conexão de Levi-Civita da métrica, no ponto p. */
export function riemann(metric: Metric, p: Point): Riemann {
  const h = 1e-3;
  const G = christoffel(metric, p);
  /** ∂_k Γ^i_{lj} */
  const dG = (i: number, l: number, j: number, k: number) =>
    (christoffel(metric, shift(p, k, h))[i]![l]![j]! - christoffel(metric, shift(p, k, -h))[i]![l]![j]!) / (2 * h);
  return I.map((i) =>
    I.map((j) =>
      I.map((k) =>
        I.map((l) => {
          const s = dG(i, l, j, k) - dG(i, k, j, l);
          return s + sum((m) => G[i]![k]![m]! * G[m]![l]![j]! - G[i]![l]![m]! * G[m]![k]![j]!);
        }),
      ),
    ),
  );
}

/** R_{ijkl} = g_{im} R^m_{jkl}. */
export function lowerRiemann(metric: Metric, p: Point): Riemann {
  const [g, R] = [metric(p), riemann(metric, p)];
  return I.map((i) => I.map((j) => I.map((k) => I.map((l) => sum((m) => g[i]![m]! * R[m]![j]![k]![l]!)))));
}

/** Ric_{jl} = R^i_{jil}. */
export function ricci(metric: Metric, p: Point): Mat {
  const R = riemann(metric, p);
  return I.map((j) => I.map((l) => sum((i) => R[i]![j]![i]![l]!)));
}

/** R = g^{jl} Ric_{jl}. */
export function scalarCurvature(metric: Metric, p: Point): number {
  const [gi, Ric] = [inverse(metric(p)), ricci(metric, p)];
  return sum((j) => sum((l) => gi[j]![l]! * Ric[j]![l]!));
}

/** K = R_{1212} / det g (superfícies). */
export function gaussianCurvature(metric: Metric, p: Point): number {
  return lowerRiemann(metric, p)[0]![1]![0]![1]! / det(metric(p));
}

/** √(det g): fator do elemento de área. */
export const volumeDensity = (metric: Metric, p: Point): number => Math.sqrt(det(metric(p)));

/** Traço de uma matriz 2×2 mista, por conveniência dos testes. */
export const matTrace = trace;
