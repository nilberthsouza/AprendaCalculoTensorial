'use client';
import { useState } from 'react';
import { levelSegments, type Point } from '@/math/calculus';
import { dot, gradientComponents } from '@/math/geometry';
import type { Mat } from '@/math/linalg';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt, fmtVec } from './svg';

export type GradientMetricName = 'euclid' | 'stretch' | 'skew';
const METRICS: Record<GradientMetricName, { label: string; g: Mat }> = {
  euclid: {
    label: 'g = I',
    g: [
      [1, 0],
      [0, 1],
    ],
  },
  stretch: {
    label: 'g = diag(4, 1)',
    g: [
      [4, 0],
      [0, 1],
    ],
  },
  skew: {
    label: 'g = [[2,1],[1,2]]',
    g: [
      [2, 1],
      [1, 2],
    ],
  },
};
const NAMES = Object.keys(METRICS) as GradientMetricName[];
const FORMS: Point[] = [
  [2, 1],
  [1, 1],
  [0, 2],
];
const R = 4;

/**
 * O mesmo df (curvas de nível de f = a x + b y) e o vetor ∇f, que muda com a métrica.
 * No modo estático (exercícios) o gradiente não é desenhado.
 */
export function GradientVsD({ df: df0 = [2, 1], metric: metric0 = 'euclid', v: v0 = [1, 1], interactive = true }: { df?: Point; metric?: GradientMetricName; v?: Point; interactive?: boolean }) {
  const [df, setDf] = useState<Point>(df0);
  const [name, setName] = useState<GradientMetricName>(metric0);
  const [v, setV] = useState<Point>(v0);
  const g = METRICS[name].g;
  const grad = gradientComponents(g, df);
  const dfv = df[0] * v[0] + df[1] * v[1];
  const f = (x: number, y: number) => df[0] * x + df[1] * y;
  const levels = Array.from({ length: 25 }, (_, i) => (i - 12) * 2);
  const label = `Curvas de nível de f = ${df[0]}x + ${df[1]}y e o vetor v = ${fmtVec(v)}${interactive ? `; gradiente ${fmtVec(grad)} na métrica ${METRICS[name].label}` : ''}`;
  return (
    <figure className="viz">
      <Plane R={R} label={label} onDrag={interactive ? (x, y) => setV([x, y]) : undefined}>
        {(fr) => (
          <>
            {levels.flatMap((c) =>
              levelSegments(f, c, R, 24).map(([x1, y1, x2, y2], i) => (
                <line key={`${c}-${i}`} x1={fr.X(x1)} y1={fr.Y(y1)} x2={fr.X(x2)} y2={fr.Y(y2)} stroke={COLORS.purple} strokeWidth={c === 0 ? 2.4 : 1.2} opacity={0.75} />
              )),
            )}
            <Arrow x1={fr.X(0)} y1={fr.Y(0)} x2={fr.X(v[0])} y2={fr.Y(v[1])} color={COLORS.green} label="v" />
            {interactive && <Arrow x1={fr.X(0)} y1={fr.Y(0)} x2={fr.X(grad[0])} y2={fr.Y(grad[1])} color={COLORS.orange} width={4} label="∇f" labelDy={16} />}
          </>
        )}
      </Plane>
      {interactive && (
        <>
          <Presets
            label="Escolher df"
            items={FORMS.map((w) => ({ name: `df = ${fmtVec(w)}`, value: w }))}
            current={(w) => w[0] === df[0] && w[1] === df[1]}
            onPick={setDf}
          />
          <Presets label="Escolher métrica" items={NAMES.map((n) => ({ name: METRICS[n].label, value: n }))} current={(n) => n === name} onPick={setName} />
        </>
      )}
      <Readout>
        <Tex tex={String.raw`df = ${df[0]}\,dx + ${df[1]}\,dy`} />
        {interactive && (
          <>
            <Tex tex={String.raw`(\nabla f)^i = g^{ij}\partial_j f = ${fmtVec(grad)}`} />
            <Tex tex={String.raw`df(\vec v) = ${fmt(dfv)},\qquad g(\nabla f, \vec v) = ${fmt(dot(() => g, [0, 0], grad, v))}`} />
          </>
        )}
      </Readout>
      <figcaption>As linhas (df) não dependem da métrica; a seta ∇f depende. Eixos = componentes (x, y).</figcaption>
    </figure>
  );
}
