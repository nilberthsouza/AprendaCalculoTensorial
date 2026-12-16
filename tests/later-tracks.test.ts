/** Trilhas 2–20 (M3 a M7): estrutura, ordem, desbloqueio e conferência independente de cada resposta escrita. */
import { describe, expect, it } from 'vitest';
import { curriculum, tracks } from '@/curriculum';
import { calculusUnits } from '@/curriculum/calculus';
import { formsUnits } from '@/curriculum/forms';
import { metricUnits } from '@/curriculum/metric';
import { covariantUnits } from '@/curriculum/covariant';
import { curvatureUnits } from '@/curriculum/curvature';
import { flow, gaussianCurvature, lieBracket, lowerRiemann, ricci, riemann, scalarCurvature, torsionComponents, volumeDensity, type Field } from '@/math/curvature';
import {
  arcLength,
  christoffel,
  contract,
  covariantCovector,
  covariantVector,
  dot as metricDot,
  dot3,
  flatMetric,
  geodesic,
  gradientComponents,
  parallelTransport,
  polarMetric,
  sphereBasis,
  sphereMetric,
  spherePoint,
  transportTriangle,
  type Metric,
  type Vec3,
} from '@/math/geometry';
import { emptyState } from '@/storage/migrations';
import { unitStatus } from '@/engine/progression/status';
import { EXERCISE_TYPE_LABEL, type Exercise, type Unit } from '@/types/curriculum';
import { directionalDerivative, jacobian, partials, polarBasis, polarToCartesian, toPolarComponents, lineIntegral, pullbackComponents, type CovectorFieldFn, type Curve, type PlaneMap, type Point } from '@/math/calculus';
import { det, inverse, matMul, matVec, transpose } from '@/math/linalg';

const exercisesOf = (u: Unit): Exercise[] => u.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : [])));
const exerciseById = new Map(tracks.flatMap((t) => t.units.flatMap(exercisesOf)).map((e) => [e.id, e]));

const flat = (x: number | number[] | number[][]): number[] => (Array.isArray(x) ? (x as (number | number[])[]).flat() : [x]);
function answer(id: string): number[] {
  const e = exerciseById.get(id);
  if (!e || (e.type !== 'written' && e.type !== 'mental') || e.answer.kind === 'text') throw new Error(`sem resposta numérica: ${id}`);
  return flat(e.answer.value);
}

const verify = (cases: Record<string, () => number | number[] | number[][]>) => {
  for (const [id, compute] of Object.entries(cases)) {
    it(id, () => {
      const got = flat(compute());
      const want = answer(id);
      expect(got).toHaveLength(want.length);
      got.forEach((x, i) => expect(x).toBeCloseTo(want[i]!, 4));
    });
  }
};

/** Vetor velocidade numérico de uma curva. */
const velocity = (curve: (t: number) => Point, t: number): Point => [0, 1].map((i) => (curve(t + 1e-5)[i]! - curve(t - 1e-5)[i]!) / 2e-5) as Point;
const inverseAt = (map: PlaneMap, p: Point) => inverse(jacobian(map, p));

const M3_CASES: Record<string, () => number | number[] | number[][]> = {
  'mv-ex2': () => partials((x, y) => x * x * y, [2, 3])[0],
  'mv-ex3': () => partials((x, y) => x * x + 3 * x * y, [1, 2]),
  'mv-ex11': () => directionalDerivative((x, y) => x * x + y * y, [1, 2], velocity((t) => [t, 2 * t], 1)),
  'mv-ex12': () => 2 + 3 * (1.5 - 1) + 1 * (2 - 1),
  'coord-ex1': () => polarToCartesian(2, Math.PI / 2),
  'coord-ex2': () => Math.hypot(...polarBasis(3, 0.9).etheta),
  'coord-ex3': () => polarBasis(2, Math.PI / 2).etheta,
  'coord-ex12': () => toPolarComponents([3, 4], 2, 0),
  'jac-ex1': () => jacobian((u, v) => [u + v, u - v], [0.3, 0.7]),
  'jac-ex2': () => jacobian((u, v) => [u * u, u * v], [1, 2]),
  'jac-ex3': () => det([[2, 0], [2, 1]]),
  'jac-ex4': () => jacobian(polarToCartesian, [2, 0]),
  'jac-ex12': () => inverse([[1, 0], [0, 2]]),
  'jac-ex13': () => det(jacobian((u, v) => [2 * u, 3 * v], [0.5, 0.5])),
  'dvec-ex1': () => directionalDerivative((x, y) => x * y, [1, 3], [2, 1]),
  'dvec-ex2': () => velocity((l) => [l * l, 3 * l], 1),
  'dvec-ex3': () => directionalDerivative((x, y) => x + y * y, [1, 3], velocity((l) => [l * l, 3 * l], 1)),
  'dvec-ex12': () => directionalDerivative((x) => 5 * x, [0, 0], [3, 0]),
  'dvec-ex13': () => {
    const J = jacobian(polarToCartesian, [Math.hypot(1, 2), Math.atan2(2, 1)]);
    return [J[0]![1]!, J[1]![1]!];
  },
  'dtr-ex3': () => matVec(inverseAt((u, v) => [2 * u, v], [1, 1]), [4, 3]),
  'dtr-ex4': () => matVec(inverseAt((u, v) => [u + v, v], [1, 1]), [5, 2]),
  'dtr-ex5': () => {
    const J = jacobian((u, v) => [u + v, u - v], [1, 1]);
    return [J[0]![0]!, J[1]![0]!];
  },
  'dtr-ex12': () => matVec(jacobian((x, y) => [100 * x, y], [1, 1]), [3, 0])[0]!,
  'dtr-ex13': () => matVec(inverseAt(polarToCartesian, [2, Math.PI / 2]), [4, 6]),
};

const written = (units: Unit[]) =>
  units.flatMap(exercisesOf).filter((e) => e.type === 'written' || e.type === 'mental').map((e) => e.id).sort();

function milestoneStructure(name: string, units: Unit[], cases: Record<string, unknown>, minExercises: number) {
  describe(`${name} — estrutura`, () => {
    it('cada unidade tem lição, ≥ 5 formatos, objetivos e explicações antes dos exercícios', () => {
      for (const u of units) {
        const exs = exercisesOf(u);
        expect(u.objectives.length, u.id).toBeGreaterThan(0);
        expect(u.lessons[0]!.steps[0]!.kind, u.id).toBe('learn');
        expect(exs.length, u.id).toBeGreaterThanOrEqual(minExercises);
        expect(new Set(exs.map((e) => e.type)).size, u.id).toBeGreaterThanOrEqual(5);
        expect(exs.some((e) => e.difficulty >= 6), u.id).toBe(true);
        expect(exs.filter((e) => e.type === 'notation').length, u.id).toBeGreaterThanOrEqual(1);
      }
    });
    it('os 10 formatos aparecem no milestone', () => {
      expect([...new Set(units.flatMap(exercisesOf).map((e) => e.type))].sort()).toEqual(Object.keys(EXERCISE_TYPE_LABEL).sort());
    });
    it('toda resposta escrita tem uma conferência independente', () => {
      expect(Object.keys(cases).sort()).toEqual(written(units));
    });
    it('unidades ficam na ordem oficial e desbloqueiam depois da anterior', () => {
      for (const u of units) {
        const i = curriculum.units.findIndex((x) => x.id === u.id);
        const placed = curriculum.units[i]!;
        const previous = curriculum.units[i - 1]!;
        expect(placed.prerequisites, u.id).toEqual([previous.id]);
        expect(unitStatus(emptyState(), placed, curriculum), u.id).toBe('locked');
        const done = { completedAt: '2026-12-06T00:00:00.000Z', timesCompleted: 1, bestAccuracy: 1 };
        const state = { ...emptyState(), lessons: Object.fromEntries(previous.lessons.map((l) => [l.id, done])) };
        expect(unitStatus(state, placed, curriculum), u.id).toBe('available');
      }
    });
  });
}

milestoneStructure('Milestone 3 (#33–#37, #40)', calculusUnits, M3_CASES, 10);
describe('Milestone 3 — respostas conferidas', () => verify(M3_CASES));

/** Segmento de reta de a até b, t em [0, 1]. */
const segment = (a: Point, b: Point): Curve => (t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
const along = (alpha: CovectorFieldFn, curve: Curve, t0 = 0, t1 = 1) => lineIntegral(alpha, curve, t0, t1, 2000);
const circle = (radius: number): Curve => (t) => [radius * Math.cos(t), radius * Math.sin(t)];
const gradientOf = (f: (x: number, y: number) => number): CovectorFieldFn => (x, y) => partials(f, [x, y]);
const dot = (a: number[], v: number[]) => a.reduce((s, x, i) => s + x * v[i]!, 0);
const rot: CovectorFieldFn = (x, y) => [-y, x];

const M4_CASES: Record<string, () => number | number[]> = {
  'form-ex2': () => dot([1, 0], [3, 5]),
  'form-ex3': () => partials((x, y) => x * x * y, [1, 2]),
  'form-ex4': () => dot([4, 1], [1, 3]),
  'form-ex12': () => dot([3, -1], [2, 1]),
  'cfc-ex1': () => ((x: number, y: number) => [x * y, x * x])(2, 1),
  'cfc-ex2': () => dot([3 + 1, 3], [0, 1]),
  'cfc-ex3': () => dot([2, 1], [3, 1]),
  'cfc-ex4': () => pullbackComponents(jacobian(polarToCartesian, [3, 0.8]), partials((x, y) => x * x + y * y, polarToCartesian(3, 0.8))),
  'cfv-ex2': () => pullbackComponents(jacobian((u, v) => [2 * u, v], [1, 1]), [3, 4]),
  'cfv-ex3': () => pullbackComponents(jacobian((u, v) => [u + v, v], [1, 1]), [2, 3]),
  'cfv-ex4': () => {
    const J = jacobian((u, v) => [u + v, v], [1, 1]);
    const value = dot(pullbackComponents(J, [2, 3]), matVec(inverse(J), [5, 2]));
    expect(value).toBeCloseTo(dot([2, 3], [5, 2]), 4);
    return value;
  },
  'cfv-ex5': () => pullbackComponents(jacobian(polarToCartesian, [2, Math.PI / 2]), [1, 0]),
  'int-ex2': () => along(() => [2, 3], segment([0, 0], [1, 2])),
  'int-ex3': () => along((_x, y) => [y, 0], (t) => [t, t], 0, 2),
  'int-ex4': () => along((x) => [0, x], (t) => [t, t * t]),
  'int-ex12': () => along(() => [5, 0], segment([1, 0], [0, 0])),
  'int-ex13': () => along((x, y) => [x, y], segment([0, 0], [2, 0])),
  'intx-ex1': () => along(gradientOf((x, y) => x * x + y), segment([0, 0], [2, 3])),
  'intx-ex2': () => along(gradientOf((x, y) => x * x + y ** 3), circle(1.5), 0, 2 * Math.PI),
  'intx-ex3': () => along((x, y) => [y, x], segment([1, 1], [2, 3])),
  'intx-ex5': () => along(rot, circle(2), 0, 2 * Math.PI) / Math.PI,
  'intx-ex13': () => along((x, y) => [2 * x, 2 * y], segment([1, 0], [0, 3])),
};

milestoneStructure('Milestone 4 (#41–#45, #47)', formsUnits, M4_CASES, 10);
describe('Milestone 4 — respostas conferidas', () => verify(M4_CASES));

describe('Milestone 4 — afirmações das alternativas', () => {
  const loop = (alpha: CovectorFieldFn) => along(alpha, circle(1), 0, 2 * Math.PI);
  const dtheta: CovectorFieldFn = (x, y) => [-y / (x * x + y * y), x / (x * x + y * y)];

  it('volta no círculo unitário: dθ = 2π, x dy = π, y dx = −π, dr = 0, x dy − y dx = 2π', () => {
    expect(loop(dtheta)).toBeCloseTo(2 * Math.PI, 3);
    expect(loop((x) => [0, x])).toBeCloseTo(Math.PI, 3);
    expect(loop((_x, y) => [y, 0])).toBeCloseTo(-Math.PI, 3);
    expect(loop((x, y) => [x / Math.hypot(x, y), y / Math.hypot(x, y)])).toBeCloseTo(0, 3);
    expect(loop(rot)).toBeCloseTo(2 * Math.PI, 3);
  });

  it('só 2xy dx + x² dy passa na condição de exatidão (cfc-ex9)', () => {
    const closed = (alpha: CovectorFieldFn) => {
      const p: Point = [0.7, 1.3];
      return Math.abs(partials((x, y) => alpha(x, y)[0], p)[1] - partials((x, y) => alpha(x, y)[1], p)[0]) < 1e-6;
    };
    expect(closed((x, y) => [2 * x * y, x * x])).toBe(true);
    expect([closed((x, y) => [y, -x]), closed((x) => [0, x]), closed((_x, y) => [y * y, 0])]).toEqual([false, false, false]);
  });

  it('o potencial de intx-ex11 deriva a forma pedida', () => {
    const [fx, fy] = partials((x, y) => x * x * y + y, [1.5, 2]);
    expect([fx, fy]).toEqual([expect.closeTo(2 * 1.5 * 2, 5), expect.closeTo(1.5 ** 2 + 1, 5)]);
  });
});

// ---------- Milestones 5 e 6 ----------

const unitMetric: Metric = flatMetric;
const halfPlane: Metric = (p) => [
  [1 / p[1] ** 2, 0],
  [0, 1 / p[1] ** 2],
];
const xFour: Metric = ([x]) => [
  [1, 0],
  [0, x ** 4],
];
/** g̃ = Jᵀ J: métrica do plano escrita nas coordenadas (u, v). */
const inducedByMap = (map: PlaneMap, p: Point) => {
  const J = jacobian(map, p);
  return [0, 1].map((i) => [0, 1].map((j) => J[0]![i]! * J[0]![j]! + J[1]![i]! * J[1]![j]!));
};
const G = (metric: Metric, p: Point) => christoffel(metric, p);
const column = (m: number[][], j: number) => m.map((row) => row[j]!);
const radial = ([r]: Point): Point => [r, 0];
const eTheta = (): Point => [0, 1];
const norm = (metric: Metric, p: Point, v: Point) => Math.sqrt(metricDot(metric, p, v, v));
const second = (f: (t: number) => number, t: number) => (f(t + 1e-4) - 2 * f(t) + f(t - 1e-4)) / 1e-8;

const M5_CASES: Record<string, () => number | number[] | number[][]> = {
  'mflat-ex1': () => inducedByMap(polarToCartesian, [3, 0.7]),
  'mflat-ex2': () => Math.hypot(...polarBasis(5, 0.4).etheta),
  'mflat-ex3': () => metricDot(polarMetric, [2, 0], [1, 2], [1, 2]),
  'mflat-ex4': () => arcLength(polarMetric, (t) => [4, t], 0, Math.PI / 2) / Math.PI,
  'mflat-ex5': () => arcLength(unitMetric, (t) => [3 * t, 4 * t], 0, 2),
  'mflat-ex8': () => inducedByMap((u, v) => [u + v, v], [0.3, 0.2]),
  'mcurv-ex1': () => sphereMetric()([Math.PI / 6, 0]),
  'mcurv-ex2': () => arcLength(sphereMetric(4), (t) => [t, 0], 0, Math.PI / 2) / Math.PI,
  'mcurv-ex3': () => arcLength(sphereMetric(6), (t) => [Math.PI / 6, t], 0, 2 * Math.PI) / Math.PI,
  'mcurv-ex4': () => sphereMetric(3)([Math.PI / 2, 0])[1]![1]!,
  'mcurv-ex8': () => arcLength(halfPlane, (t) => [6 * t, 2], 0, 1),
  'grad-ex1': () => gradientComponents([[4, 0], [0, 1]], [8, 3]),
  'grad-ex2': () => gradientComponents([[2, 1], [1, 2]], [2, 1]),
  'grad-ex3': () => directionalDerivative((x, y) => 3 * x + y, [0, 0], [1, 2]),
  'grad-ex4': () => matVec([[3, 0], [0, 5]], [2, 1]),
  'grad-ex5': () => partials((_x, y) => _x, [1, 1])[0] - partials((x, y) => -y, [1, 1])[1],
  'gradx-ex1': () => gradientComponents(polarMetric([2, 1]), partials((r, t) => r * r * t, [2, 1])),
  'gradx-ex2': () => gradientComponents(polarMetric([2, 0]), [0, 1]),
  'gradx-ex3': () => norm(polarMetric, [2, 0], gradientComponents(polarMetric([2, 0]), [0, 1])),
  'gradx-ex4': () => norm(unitMetric, [0, 0], gradientComponents(unitMetric([0, 0]), partials((x, y) => 3 * x + 4 * y, [0, 0]))),
  'gradx-ex5': () => partials((r) => r * r, [3, 0])[0],
  'gradx-ex13': () => norm(polarMetric, [2, 0], gradientComponents(polarMetric([2, 0]), [3, 8])),
};

const M6_CASES: Record<string, () => number | number[] | number[][]> = {
  'geo-ex1': () => G(polarMetric, [3, 0])[0]![1]![1]!,
  'geo-ex2': () => G(polarMetric, [4, 0])[1]![0]![1]!,
  'geo-ex3': () => {
    const [t, p, h] = [1.2, 0.5, 1e-5];
    const d = sphereBasis(t + h, p).etheta.map((x, i) => (x - sphereBasis(t - h, p).etheta[i]!) / (2 * h)) as Vec3;
    const { etheta, ephi } = sphereBasis(t, p);
    return [dot3(d, etheta), dot3(d, ephi) / dot3(ephi, ephi), dot3(d, spherePoint(t, p))];
  },
  'geo-ex4': () => G(flatMetric, [1, 1]).flat(2).filter((x) => Math.abs(x) > 1e-6).length,
  'geo-ex5': () => 2 * new Set(['11', '12', '21', '22'].map((s) => [...s].sort().join(''))).size,
  'geo-ex13': () => -contract(G(polarMetric, [2, 0]), [0, 3], [0, 3])[0],
  'geox-ex1': () => -contract(G(polarMetric, [2, 0]), [1, 3], [1, 3])[1],
  'geox-ex2': () => -contract(G(polarMetric, [4, 0]), [0, 0.5], [0, 0.5])[0],
  'geox-ex3': () => -contract(G(sphereMetric(), [Math.PI / 4, 0]), [0, 2], [0, 2])[0],
  'geox-ex4': () => -contract(G(sphereMetric(), [Math.PI / 4, 0]), [1, 3], [1, 3])[1],
  'geox-ex5': () => contract(G(sphereMetric(), [Math.PI / 2, 0]), [0, 1], [0, 1]),
  'cdf-ex1': () => column(covariantVector(polarMetric, eTheta, [3, 0.4]), 1),
  'cdf-ex2': () => column(covariantVector(polarMetric, eTheta, [2, 0.4]), 0),
  'cdf-ex3': () => covariantVector(polarMetric, ([r]) => [r * r, 0], [3, 0])[0]![0]!,
  'cdf-ex4': () => covariantVector(polarMetric, radial, [5, 0])[1]![1]!,
  'cdf-ex5': () => {
    const d = covariantVector(polarMetric, radial, [1.7, 0.3]);
    return d[0]![0]! + d[1]![1]!;
  },
  'cdf-ex13': () => covariantVector(polarMetric, eTheta, [2, 0.4]),
  'cdc-ex1': () => covariantCovector(polarMetric, () => [1, 0], [3, 0])[1]![1]!,
  'cdc-ex2': () => covariantCovector(polarMetric, () => [0, 1], [2, 0])[1]![0]!,
  'cdc-ex3': () => covariantVector(polarMetric, () => [0, 2], [4, 0])[0]![1]!,
  'cdc-ex4': () => column(covariantVector(polarMetric, radial, [2, 0]), 1),
  'cdc-ex5': () => partials((r) => r * r, [7, 0])[0] - 2 * G(polarMetric, [7, 0])[1]![1]![0]! * polarMetric([7, 0])[1]![1]!,
  'ptr-ex1': () => (Math.acos(dot3(transportTriangle(Math.PI / 2, [1, 0, 0], 3).vector, [1, 0, 0])) * 180) / Math.PI,
  'ptr-ex2': () => {
    const n = 400;
    const h = Math.PI / 2 / n;
    let area = 0;
    for (let k = 0; k < n; k++) area += Math.sin((k + 0.5) * h) * h * (Math.PI / 2);
    return area / Math.PI;
  },
  'ptr-ex3': () => -contract(G(polarMetric, [2, 0]), [0, 1], [0, 3])[0],
  'ptr-ex4': () => -contract(G(polarMetric, [2, 0]), [0, 1], [4, 0])[1],
  'ptr-ex5': () => parallelTransport(flatMetric, (t) => [5 * t, 5 * t + Math.sin(2 * Math.PI * t)], [3, 4], 0, 1),
  'ptr-ex6': () => {
    const path = (t: number): Point => [1 + 0.5 * t, 2 * t];
    const start: Point = [3, 4 / Math.sin(1)];
    return norm(sphereMetric(), path(1), parallelTransport(sphereMetric(), path, start, 0, 1));
  },
  'cgeo-ex1': () => {
    const path = geodesic(sphereMetric(), [Math.PI / 2, 0], [-3, 4], 1, undefined, 1000);
    const [a, b] = [path.at(-2)!, path.at(-1)!];
    return norm(sphereMetric(), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [(b[0] - a[0]) * 1000, (b[1] - a[1]) * 1000]);
  },
  'cgeo-ex2': () => {
    const a = (40 * Math.PI) / 180;
    // Equador: θ = 90°, e (θ, φ) é ortonormal ali.
    const v = parallelTransport(sphereMetric(), (t) => [Math.PI / 2, t], [Math.sin(a), Math.cos(a)], 0, 2);
    return (Math.atan2(v[0], v[1]) * 180) / Math.PI;
  },
  'cgeo-ex3': () => matVec([[1, 2], [0, 3]], [1, 1]),
  'cgeo-ex4': () => second((t) => t * t, 1.5),
  'cgeo-ex5': () => contract(G(polarMetric, [2, 0]), [0, 1], [0, 1]),
  'lc-ex1': () => G(polarMetric, [6, 0])[0]![1]![1]!,
  'lc-ex2': () => G(xFour, [1, 0])[1]![0]![1]!,
  'lc-ex3': () => G(xFour, [1, 0])[0]![1]![1]!,
  'lc-ex4': () => G(() => [[2, 1], [1, 2]], [1, 1]).flat(2).filter((x) => Math.abs(x) > 1e-6).length,
  'lc-ex5': () => G(halfPlane, [0, 2])[1]![0]![0]!,
};

milestoneStructure('Milestone 5 (#48–#51, #54)', metricUnits, M5_CASES, 10);
describe('Milestone 5 — respostas conferidas', () => verify(M5_CASES));
milestoneStructure('Milestone 6 (#55–#61)', covariantUnits, M6_CASES, 10);
describe('Milestone 6 — respostas conferidas', () => verify(M6_CASES));

describe('Milestones 5 e 6 — afirmações das alternativas', () => {
  it('os quatro ds² de mflat-ex7 vêm do mapa indicado', () => {
    const at: Point = [1.3, 0.4];
    const same = (got: number[][], want: number[][]) => got.flat().forEach((x, i) => expect(x).toBeCloseTo(want.flat()[i]!, 4));
    same(inducedByMap(polarToCartesian, at), [[1, 0], [0, 1.69]]);
    same(inducedByMap((u, v) => [2 * u, v], at), [[4, 0], [0, 1]]);
    same(inducedByMap((u, v) => [u + v, v], at), [[1, 1], [1, 2]]);
  });
  it('só y dx + x dy tem dα = 0 (grad-ex13)', () => {
    const curl = (alpha: CovectorFieldFn) => partials((x, y) => alpha(x, y)[1], [0.7, 1.3])[0] - partials((x, y) => alpha(x, y)[0], [0.7, 1.3])[1];
    expect(curl((x, y) => [y, x])).toBeCloseTo(0, 5);
    for (const alpha of [(x: number) => [0, x], (x: number, y: number) => [-y, x], (_x: number, y: number) => [y * y, 0]] as CovectorFieldFn[])
      expect(Math.abs(curl(alpha))).toBeGreaterThan(0.5);
  });
  it('de θ = 60° a θ = 60° oposto, o caminho pelo polo é mais curto (mcurv-ex13)', () => {
    const parallel = arcLength(sphereMetric(), (t) => [Math.PI / 3, t], 0, Math.PI);
    expect(parallel).toBeCloseTo(2.72, 2);
    expect(arcLength(sphereMetric(), (t) => [t, 0], -Math.PI / 3, Math.PI / 3)).toBeCloseTo((2 * Math.PI) / 3, 5);
  });
  it('dobrar o raio da esfera não muda os Γ (lc-ex13)', () => {
    const [a, b] = [G(sphereMetric(1), [1, 0]).flat(2), G(sphereMetric(2), [1, 0]).flat(2)];
    a.forEach((x, i) => expect(x).toBeCloseTo(b[i]!, 5));
  });
});

// ---------- Milestone 7 (Trilhas 18–20) ----------

const rotation: Field = ([x, y]) => [-y, x];
const euler: Field = ([x, y]) => [x, y];
/** Diferença entre seguir u e depois v, e seguir v e depois u. */
const flowGap = (u: Field, v: Field, p: Point, s: number, t: number): Point => {
  const a = flow(v, flow(u, p, s), t);
  const b = flow(u, flow(v, p, t), s);
  return [a[0] - b[0], a[1] - b[1]];
};
const sphereUnit = sphereMetric(1);
const sphere2 = sphereMetric(2);
/** Coeficiente c em A = A_plano (1 − c ε² + …), a partir de uma fórmula exata e ε pequeno. */
const shrink = (exactOverFlat: (eps: number) => number, eps: number) => (1 - exactOverFlat(eps)) / (eps * eps);
const connectionXY = (): number[][][] => {
  const G = [0, 1].map(() => [0, 1].map(() => [0, 0]));
  G[0]![0]![1] = 1;
  G[0]![1]![0] = 0;
  G[1]![0]![1] = 0;
  G[1]![1]![0] = 3;
  return G;
};
/** ∬ √det g dθ dφ; o integrando não depende de φ, então o laço em φ vale 2π. */
const areaSphere = (a: number, n = 20000) => {
  let sum = 0;
  for (let i = 0; i < n; i++) sum += volumeDensity(sphereMetric(a), [(i + 0.5) * (Math.PI / n), 0]) * (Math.PI / n);
  return 2 * Math.PI * sum;
};

const M7_CASES: Record<string, () => number | number[] | number[][]> = {
  'lie-ex1': () => lieBracket(() => [1, 0], ([x]) => [0, x * x], [3, 1]),
  'lie-ex2': () => lieBracket(([x]) => [x, 0], () => [1, 0], [1, 0])[0],
  'lie-ex3': () => lieBracket(([, y]) => [y, 0], ([x]) => [0, x], [2, 3]),
  'lie-ex4': () => lieBracket(() => [1, 0], ([r]) => [0, 1 / r], [2, 0])[1],
  // [∂x, (x, 2x)] = (1, 2); o colchete invertido troca o sinal.
  'lie-ex5': () => lieBracket(([x]) => [x, 2 * x], () => [1, 0], [0.7, 0.2]),
  'flow-ex1': () => flow(() => [1, 0], [1, 2], 3),
  'flow-ex2': () => flow(([x]) => [x, 0], [2, 0], Math.log(3))[0],
  'flow-ex3': () => flow(rotation, [2, 0], Math.PI / 2),
  'flow-ex4': () => flow(([, y]) => [y, 0], [1, 3], 2),
  'flow-ex5': () => flowGap(() => [1, 0], ([x]) => [0, x], [1, 0], 2, 3),
  'flow-ex13': () => flow(rotation, flow(euler, [1, 0], Math.log(2)), Math.PI / 2),
  'tor-ex1': () => torsionComponents(connectionXYWith(3, 1))[0]![0]![1]!,
  'tor-ex2': () => torsionComponents(connectionXYWith(3, 1))[0]![1]![0]!,
  'tor-ex3': () => 2 * ((2 * (2 - 1)) / 2),
  'tor-ex4': () => [0, 1].map((i) => torsionComponents(connectionXY())[i]![0]![1]!),
  'tor-ex5': () => [4 - 1 - 0, 1 - 3 - 0],
  'tor-ex6': () => [2 - 0 - 2, 0 - 1 - -1],
  'tor-ex13': () => torsionComponents(G(polarMetric, [2, 0]))[1]![0]![1]!,
  'rmean-ex1': () => gaussianCurvature(sphere2, [1, 0]),
  'rmean-ex2': () => (gaussianCurvature(sphereMetric(3), [1, 0]) * 3 * Math.PI) / Math.PI,
  'rmean-ex3': () => arcLength(sphereUnit, (t) => [Math.PI / 6, t], 0, 0.4),
  'rmean-ex4': () => Math.PI / (2 * Math.sqrt(gaussianCurvature(sphere2, [1, 0]))) / Math.PI,
  // A antissimetria em (u, v) é conferida numericamente em "afirmações das alternativas".
  'rmean-ex5': () => [-1, -2],
  'rcomp-ex1': () => (9 * 8) / 12,
  'rcomp-ex2': () => (16 * 15) / 12,
  'rcomp-ex3': () => 2 * 2 * ((2 * (2 - 1)) / 2),
  'rcomp-ex4': () => (lowerRiemann(sphereUnit, [1, 0])[1]![0]![1]![0]! / lowerRiemann(sphereUnit, [1, 0])[0]![1]![0]![1]!) * 3,
  'rcomp-ex5': () => lowerRiemann(sphereUnit, [Math.PI / 6, 0])[0]![1]![0]![1]!,
  'rcomp-ex6': () => lowerRiemann(sphere2, [Math.PI / 2, 0])[0]![1]![0]![1]!,
  'rcomp-ex13': () => riemann(polarMetric, [2, 0])[0]![1]![0]![1]!,
  'ricm-ex1': () => ricci(sphere2, [Math.PI / 6, 0])[0]![0]!,
  'ricm-ex2': () => ricci(sphere2, [Math.PI / 6, 0])[1]![1]!,
  'ricm-ex3': () => scalarCurvature(sphere2, [1, 0]),
  'ricm-ex4': () => 1 + 2 + 3,
  'ricm-ex5': () => (3 - 1) * gaussianCurvature(sphere2, [1, 0]),
  'ricm-ex6': () => 2 * 5,
  'ricv-ex1': () => volumeDensity(polarMetric, [3, 0]),
  'ricv-ex2': () => volumeDensity(sphere2, [Math.PI / 6, 0]),
  'ricv-ex3': () => areaSphere(3) / Math.PI,
  'ricv-ex4': () => shrink((e) => (4 * Math.PI * 4 * Math.sin(e / 4) ** 2) / (Math.PI * e * e), 1e-3),
  'ricv-ex5': () => shrink((e) => (2 * Math.sin(e / 2)) / e, 1e-3),
  'ricv-ex6': () => shrink((e) => (2 * Math.PI * (e - Math.sin(e) * Math.cos(e))) / ((4 / 3) * Math.PI * e ** 3), 1e-2),
  'ricv-ex13': () => Math.sqrt(det(matMul(transpose([[2, 0], [1, 3]]), [[2, 0], [1, 3]]))),
  'ricp-ex1': () => (4 * 5) / 2,
  'ricp-ex2': () => ricci(halfPlane, [0, 2])[0]![0]!,
  'ricp-ex3': () => scalarCurvature(halfPlane, [0, 2]),
  'ricp-ex4': () => 3 * (3 - 1) * gaussianCurvature(sphereUnit, [1, 0]),
  'ricp-ex5': () => ricci(halfPlane, [0, 2])[0]![0]! - 0.5 * scalarCurvature(halfPlane, [0, 2]) * halfPlane([0, 2])[0]![0]!,
  'ricp-ex6': () => (1 - 4 / 2) * 3,
  'ricp-ex13': () => matMul(transpose([[2, 0], [0, 3]]), matMul([[1, 0], [0, 1]], [[2, 0], [0, 3]])),
};

/** Γ^x_{xy} = a, Γ^x_{yx} = b (demais nulos). */
function connectionXYWith(a: number, b: number): number[][][] {
  const G = [0, 1].map(() => [0, 1].map(() => [0, 0]));
  G[0]![0]![1] = a;
  G[0]![1]![0] = b;
  return G;
}
/** R(u, v)w e R(v, u)w pelo tensor de Riemann da esfera no ponto p. */
function riemannApplied(p: Point, u: Point, v: Point, w: Point) {
  const R = riemann(sphereUnit, p);
  const apply = (a: Point, b: Point) => [0, 1].map((i) => [0, 1].reduce((s, j) => s + [0, 1].reduce((t, k) => t + [0, 1].reduce((q, l) => q + R[i]![j]![k]![l]! * w[j]! * a[k]! * b[l]!, 0), 0), 0));
  return { direct: apply(u, v), swapped: apply(v, u) };
}

milestoneStructure('Milestone 7 (Trilhas 18–20)', curvatureUnits, M7_CASES, 10);
describe('Milestone 7 — respostas conferidas', () => verify(M7_CASES));

describe('Milestone 7 — afirmações das alternativas', () => {
  const points: Point[] = [[0.9, 0.3], [1.4, 0.8]];
  const metrics: [string, Metric][] = [['esfera', sphereUnit], ['semiplano', (p) => halfPlane([p[0], p[1] + 1])], ['x⁴', xFour]];

  it('R(u,v)w é antissimétrico em u, v (rmean-ex5)', () => {
    const { direct, swapped } = riemannApplied([0.9, 0.3], [1, 0.4], [0.2, 1], [1, -0.7]);
    direct.forEach((x, i) => expect(swapped[i]).toBeCloseTo(-x, 4));
  });

  it('simetrias de R_ijkl e primeira identidade de Bianchi (rcomp-ex8, ex10)', () => {
    for (const [name, m] of metrics)
      for (const p of points) {
        const L = lowerRiemann(m, p);
        const R = riemann(m, p);
        for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) for (const l of [0, 1]) {
          expect(L[i]![j]![k]![l]!, name).toBeCloseTo(-L[j]![i]![k]![l]!, 3);
          expect(L[i]![j]![k]![l]!, name).toBeCloseTo(-L[i]![j]![l]![k]!, 3);
          expect(L[i]![j]![k]![l]!, name).toBeCloseTo(L[k]![l]![i]![j]!, 3);
          expect(R[i]![j]![k]![l]! + R[i]![k]![l]![j]! + R[i]![l]![j]![k]!, name).toBeCloseTo(0, 3);
        }
      }
  });

  it('em 2D, Ric = K g, R = 2K e G = 0 (ricm-ex6, ricp-ex5)', () => {
    for (const [name, m] of metrics)
      for (const p of points) {
        const [K, g, Ric, R] = [gaussianCurvature(m, p), m(p), ricci(m, p), scalarCurvature(m, p)];
        expect(R, name).toBeCloseTo(2 * K, 3);
        for (const i of [0, 1]) for (const j of [0, 1]) {
          expect(Ric[i]![j]!, name).toBeCloseTo(K * g[i]![j]!, 3);
          expect(Ric[i]![j]! - 0.5 * R * g[i]![j]!, name).toBeCloseTo(0, 3);
          expect(Ric[i]![j]!, name).toBeCloseTo(Ric[j]![i]!, 3);
        }
      }
  });

  it('K da esfera é 1/a², do semiplano é −1 e de dx² + x⁴dy² é −2/x² (rmean, ricp)', () => {
    expect(gaussianCurvature(sphereMetric(3), [1, 0])).toBeCloseTo(1 / 9, 4);
    expect(gaussianCurvature(halfPlane, [0, 2])).toBeCloseTo(-1, 3);
    expect(gaussianCurvature(xFour, [1.5, 0])).toBeCloseTo(-2 / 1.5 ** 2, 3);
  });

  it('o plano em polares tem R = 0 mesmo com Γ ≠ 0 (rcomp-ex13)', () => {
    expect(Math.abs(christoffel(polarMetric, [2, 0])[0]![1]![1]!)).toBeGreaterThan(1);
    riemann(polarMetric, [2, 0]).flat(3).forEach((x) => expect(x).toBeCloseTo(0, 4));
  });

  it('dobrar o raio mantém Ric_θθ = 1 e divide R por 4 (ricm-ex13)', () => {
    expect(ricci(sphereUnit, [1, 0])[0]![0]!).toBeCloseTo(1, 4);
    expect(ricci(sphere2, [1, 0])[0]![0]!).toBeCloseTo(1, 4);
    expect(scalarCurvature(sphere2, [1, 0])).toBeCloseTo(scalarCurvature(sphereUnit, [1, 0]) / 4, 4);
  });

  it('colchete não nulo: ∂r e ∂θ/r não comutam; [E, R] = 0 e os fluxos comutam (lie-ex13, flow-ex12)', () => {
    expect(lieBracket(() => [1, 0], ([r]) => [0, 1 / r], [2, 0])[1]).toBeCloseTo(-0.25, 5);
    lieBracket(euler, rotation, [1.3, 0.7]).forEach((x) => expect(x).toBeCloseTo(0, 5));
    const [dx, dy] = flowGap(euler, rotation, [1.3, 0.7], 0.8, 1.1);
    expect(Math.hypot(dx, dy)).toBeLessThan(1e-6);
  });

  it('padrão de lie-ex12: [∂x, xⁿ∂y] = n xⁿ⁻¹ ∂y', () => {
    for (const n of [1, 2, 3, 4]) expect(lieBracket(() => [1, 0], ([x]) => [0, x ** n], [2, 0])[1]).toBeCloseTo(n * 2 ** (n - 1), 3);
  });

  it('a diferença dos fluxos é st[u,v] em primeira ordem (flow-ex10)', () => {
    const [dx, dy] = flowGap(() => [1, 0], ([x]) => [0, x * x], [1, 1], 1e-3, 1e-3);
    expect(dx / 1e-6).toBeCloseTo(0, 1);
    expect(dy / 1e-6).toBeCloseTo(2, 1);
  });

  it('o fluxo de x²∂x explode em t = 1/x0 (flow-ex9)', () => {
    expect(flow(([x]) => [x * x, 0], [1, 0], 0.9, 2000)[0]).toBeCloseTo(10, 1);
  });

  it('√det g transforma com |det F| (ricv-ex12)', () => {
    const F = [[2, 1], [0.5, 3]];
    const g = [[2, 1], [1, 3]];
    const gTilde = matMul(transpose(F), matMul(g, F));
    expect(Math.sqrt(det(gTilde))).toBeCloseTo(Math.abs(det(F)) * Math.sqrt(det(g)), 8);
  });

  it('R é invariante: tr(g̃⁻¹ Ric~) = tr(g⁻¹ Ric) (ricp-ex13)', () => {
    const F = [[2, 0], [0, 3]];
    const [g, Ric] = [[[1, 0], [0, 1]], [[1, 0], [0, 1]]];
    const [gT, RT] = [matMul(transpose(F), matMul(g, F)), matMul(transpose(F), matMul(Ric, F))];
    const trace = (m: number[][]) => m[0]![0]! + m[1]![1]!;
    expect(trace(matMul(inverse(gT), RT))).toBeCloseTo(trace(matMul(inverse(g), Ric)), 8);
  });

  it('desvio geodésico na esfera: separação ξ0 cos(s) entre meridianos (rmean-ex3, ex13)', () => {
    const sep = (s: number) => arcLength(sphereUnit, (t) => [Math.PI / 2 - s, t], 0, 0.4);
    for (const s of [0.3, 1, 1.4]) expect(sep(s)).toBeCloseTo(0.4 * Math.cos(s), 5);
  });
});
