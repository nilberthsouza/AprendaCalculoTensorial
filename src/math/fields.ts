/** Funções, mapas, campos e curvas oferecidos como presets pelas visualizações das Trilhas 2–9. */
import type { CovectorFieldFn, Curve, PlaneMap, ScalarField } from './calculus';

export type ScalarName = 'circle' | 'saddle' | 'product' | 'linear';
export const SCALAR_FIELDS: Record<ScalarName, { label: string; tex: string; f: ScalarField; levels: number[] }> = {
  circle: { label: 'x² + y²', tex: 'x^2+y^2', f: (x, y) => x * x + y * y, levels: [1, 4, 9, 16] },
  saddle: { label: 'x² − y²', tex: 'x^2-y^2', f: (x, y) => x * x - y * y, levels: [-9, -4, -1, 1, 4, 9] },
  product: { label: 'x·y', tex: 'xy', f: (x, y) => x * y, levels: [-8, -4, -2, 2, 4, 8] },
  linear: { label: '2x + y', tex: '2x+y', f: (x, y) => 2 * x + y, levels: [-8, -6, -4, -2, 0, 2, 4, 6, 8] },
};

export type MapName = 'polar' | 'shear' | 'scale' | 'swap' | 'parabolic';
export const PLANE_MAPS: Record<MapName, { label: string; map: PlaneMap; u: [number, number]; v: [number, number]; du: number; dv: number }> = {
  polar: { label: 'polares (r, θ)', map: (r, t) => [r * Math.cos(t), r * Math.sin(t)], u: [0.5, 3.5], v: [0, Math.PI], du: 0.5, dv: Math.PI / 8 },
  shear: { label: '(u + v, v)', map: (u, v) => [u + v, v], u: [-2, 2], v: [-2, 2], du: 1, dv: 1 },
  scale: { label: '(2u, v)', map: (u, v) => [2 * u, v], u: [-2, 2], v: [-2, 2], du: 1, dv: 1 },
  swap: { label: '(v, u)', map: (u, v) => [v, u], u: [-2, 2], v: [-2, 2], du: 1, dv: 1 },
  parabolic: { label: '(u, v + u²/4)', map: (u, v) => [u, v + (u * u) / 4], u: [-3, 3], v: [-2, 2], du: 1, dv: 1 },
};

export type FormName = 'dx' | 'dy' | 'dr2' | 'dxy' | 'rot';
export const FORMS: Record<FormName, { label: string; tex: string; alpha: CovectorFieldFn; potential?: ScalarField; step: number }> = {
  dx: { label: 'dx', tex: 'dx', alpha: () => [1, 0], potential: (x) => x, step: 1 },
  dy: { label: 'dy', tex: 'dy', alpha: () => [0, 1], potential: (_x, y) => y, step: 1 },
  dr2: { label: 'd(x² + y²)', tex: String.raw`d(x^2+y^2)`, alpha: (x, y) => [2 * x, 2 * y], potential: (x, y) => x * x + y * y, step: 2 },
  dxy: { label: 'd(xy)', tex: 'd(xy)', alpha: (x, y) => [y, x], potential: (x, y) => x * y, step: 1 },
  rot: { label: 'x dy − y dx', tex: String.raw`x\,dy-y\,dx`, alpha: (x, y) => [-y, x], step: 1 },
};

export type CurveName = 'segment' | 'quarter' | 'circle' | 'parabola';
export const CURVES: Record<CurveName, { label: string; curve: Curve }> = {
  segment: { label: 'reta (0,0) → (3,2)', curve: (t) => [3 * t, 2 * t] },
  quarter: { label: 'quarto de círculo r = 2', curve: (t) => [2 * Math.cos((t * Math.PI) / 2), 2 * Math.sin((t * Math.PI) / 2)] },
  circle: { label: 'círculo r = 2', curve: (t) => [2 * Math.cos(2 * Math.PI * t), 2 * Math.sin(2 * Math.PI * t)] },
  parabola: { label: 'parábola (0,0) → (2,2)', curve: (t) => [2 * t, 2 * t * t] },
};
