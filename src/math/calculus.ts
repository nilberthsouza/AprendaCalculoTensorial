/**
 * Cálculo em R² (derivadas numéricas, coordenadas polares, jacobiano, curvas de nível e integral de linha).
 * Funções puras, usadas pelas visualizações das Trilhas 2–9 e para conferir as respostas do conteúdo.
 */
import type { Mat, Vec } from './linalg';

export type Point = [number, number];
export type ScalarField = (x: number, y: number) => number;
export type PlaneMap = (u: number, v: number) => Point;
/** Componentes (α_x, α_y) de um campo de covetores no ponto. */
export type CovectorFieldFn = (x: number, y: number) => Point;
export type Curve = (t: number) => Point;

const H = 1e-5;

/** (∂f/∂x, ∂f/∂y) por diferença central. */
export function partials(f: ScalarField, [x, y]: Point): Point {
  return [(f(x + H, y) - f(x - H, y)) / (2 * H), (f(x, y + H) - f(x, y - H)) / (2 * H)];
}

/** v(f) = vⁱ ∂ᵢf. O vetor não é normalizado: dobrar v dobra o resultado. */
export function directionalDerivative(f: ScalarField, p: Point, v: Point): number {
  const [fx, fy] = partials(f, p);
  return v[0] * fx + v[1] * fy;
}

/** Jacobiano J^i_j = ∂x^i/∂u^j: linha = componente da saída, coluna = variável. */
export function jacobian(map: PlaneMap, [u, v]: Point): Mat {
  const du = [0, 1].map((i) => (map(u + H, v)[i]! - map(u - H, v)[i]!) / (2 * H));
  const dv = [0, 1].map((i) => (map(u, v + H)[i]! - map(u, v - H)[i]!) / (2 * H));
  return [
    [du[0]!, dv[0]!],
    [du[1]!, dv[1]!],
  ];
}

export const polarToCartesian: PlaneMap = (r, theta) => [r * Math.cos(theta), r * Math.sin(theta)];

/** (r, θ) com θ em (−π, π]. Na origem θ não é definido: devolve null. */
export function cartesianToPolar([x, y]: Point): Point | null {
  const r = Math.hypot(x, y);
  return r < 1e-9 ? null : [r, Math.atan2(y, x)];
}

/** Base coordenada polar (não normalizada), escrita em (e_x, e_y): |e_r| = 1 e |e_θ| = r. */
export function polarBasis(r: number, theta: number): { er: Point; etheta: Point } {
  return { er: [Math.cos(theta), Math.sin(theta)], etheta: [-r * Math.sin(theta), r * Math.cos(theta)] };
}

/** (v^r, v^θ) = J⁻¹ (v^x, v^y). */
export function toPolarComponents([vx, vy]: Point, r: number, theta: number): Point {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return [c * vx + s * vy, (-s * vx + c * vy) / r];
}

/** α̃_j = (∂x^i/∂x̃^j) α_i, ou seja, α̃ = Jᵀα. */
export function pullbackComponents(J: Mat, alpha: Vec): Point {
  return [J[0]![0]! * alpha[0]! + J[1]![0]! * alpha[1]!, J[0]![1]! * alpha[0]! + J[1]![1]! * alpha[1]!];
}

/** ∫ α = ∫ α_i(x(t)) ẋ^i(t) dt, regra do ponto médio com velocidade numérica. */
export function lineIntegral(alpha: CovectorFieldFn, curve: Curve, t0: number, t1: number, steps = 400): number {
  const dt = (t1 - t0) / steps;
  let sum = 0;
  for (let k = 0; k < steps; k++) {
    const a = curve(t0 + k * dt);
    const b = curve(t0 + (k + 1) * dt);
    const m = curve(t0 + (k + 0.5) * dt);
    const [ax, ay] = alpha(m[0], m[1]);
    sum += ax * (b[0] - a[0]) + ay * (b[1] - a[1]);
  }
  return sum;
}

/** Segmentos [x1, y1, x2, y2] da curva de nível f = level em [−R, R]², por "marching squares". */
export function levelSegments(f: ScalarField, level: number, R: number, n = 48): [number, number, number, number][] {
  const h = (2 * R) / n;
  const out: [number, number, number, number][] = [];
  // Deslocamento mínimo evita que o nível passe exatamente por um vértice da malha.
  const g = (x: number, y: number) => f(x, y) - level - 1e-9;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = -R + i * h;
      const y = -R + j * h;
      const corners: Point[] = [
        [x, y],
        [x + h, y],
        [x + h, y + h],
        [x, y + h],
      ];
      const vals = corners.map(([cx, cy]) => g(cx, cy));
      const cuts: Point[] = [];
      for (let k = 0; k < 4; k++) {
        const a = vals[k]!;
        const b = vals[(k + 1) % 4]!;
        if (a > 0 === b > 0) continue;
        const s = a / (a - b);
        const [ax, ay] = corners[k]!;
        const [bx, by] = corners[(k + 1) % 4]!;
        cuts.push([ax + s * (bx - ax), ay + s * (by - ay)]);
      }
      for (let k = 0; k + 1 < cuts.length; k += 2) out.push([cuts[k]![0], cuts[k]![1], cuts[k + 1]![0], cuts[k + 1]![1]]);
    }
  }
  return out;
}
