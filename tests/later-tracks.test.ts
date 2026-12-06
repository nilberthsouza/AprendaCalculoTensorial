/** Trilhas 2–17 (M3 a M6): estrutura, ordem, desbloqueio e conferência independente de cada resposta escrita. */
import { describe, expect, it } from 'vitest';
import { curriculum, tracks } from '@/curriculum';
import { calculusUnits } from '@/curriculum/calculus';
import { formsUnits } from '@/curriculum/forms';
import { metricUnits } from '@/curriculum/metric';
import { covariantUnits } from '@/curriculum/covariant';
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
import { det, inverse, matVec } from '@/math/linalg';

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
