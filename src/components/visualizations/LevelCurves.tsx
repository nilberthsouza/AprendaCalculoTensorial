'use client';
import { useState } from 'react';
import { directionalDerivative, levelSegments, partials, type Point } from '@/math/calculus';
import { SCALAR_FIELDS, type ScalarName } from '@/math/fields';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt, fmtVec } from './svg';

const DIRECTIONS: { name: string; value: Point }[] = [
  { name: 'v = (1, 0)', value: [1, 0] },
  { name: 'v = (0, 1)', value: [0, 1] },
  { name: 'v = (1, 1)', value: [1, 1] },
  { name: 'v = (−1, 1)', value: [-1, 1] },
];
const NAMES = Object.keys(SCALAR_FIELDS) as ScalarName[];
const R = 4;

/**
 * Curvas de nível de f, gradiente (cartesianas) e derivada ao longo de v.
 * No modo estático (exercícios) o gradiente e os valores não aparecem, para não entregar a resposta.
 */
export function LevelCurves({ fn: fn0 = 'circle', p: p0 = [1, 1], v: v0, interactive = true }: { fn?: ScalarName; p?: Point; v?: Point; interactive?: boolean }) {
  const [fn, setFn] = useState<ScalarName>(fn0);
  const [p, setP] = useState<Point>(p0);
  const [v, setV] = useState<Point | undefined>(v0 ?? (interactive ? [1, 0] : undefined));
  const field = SCALAR_FIELDS[fn];
  const grad = partials(field.f, p);
  const label = interactive
    ? `Curvas de nível de ${field.label}; no ponto ${fmtVec(p)} o gradiente é ${fmtVec(grad)}`
    : `Curvas de nível de ${field.label} com o ponto ${fmtVec(p)}`;
  return (
    <figure className="viz">
      <Plane R={R} label={label} onDrag={interactive ? (x, y) => setP([x, y]) : undefined}>
        {(f) => (
          <>
            {field.levels.flatMap((c) =>
              levelSegments(field.f, c, R).map(([x1, y1, x2, y2], i) => (
                <line key={`${c}-${i}`} x1={f.X(x1)} y1={f.Y(y1)} x2={f.X(x2)} y2={f.Y(y2)} stroke={COLORS.purple} strokeWidth={1.6} />
              )),
            )}
            {interactive && <Arrow x1={f.X(p[0])} y1={f.Y(p[1])} x2={f.X(p[0] + grad[0] / 4)} y2={f.Y(p[1] + grad[1] / 4)} color={COLORS.orange} width={4} label="∇f" />}
            {v && <Arrow x1={f.X(p[0])} y1={f.Y(p[1])} x2={f.X(p[0] + v[0])} y2={f.Y(p[1] + v[1])} color={COLORS.green} width={4} label="v" />}
            <circle cx={f.X(p[0])} cy={f.Y(p[1])} r={6} fill={COLORS.blue} />
          </>
        )}
      </Plane>
      {interactive && <Presets label="Escolher função" items={NAMES.map((n) => ({ name: SCALAR_FIELDS[n].label, value: n }))} current={(n) => n === fn} onPick={setFn} />}
      {interactive && <Presets label="Escolher direção" items={DIRECTIONS} current={(d) => !!v && d[0] === v[0] && d[1] === v[1]} onPick={setV} />}
      <Readout>
        <Tex tex={String.raw`f = ${field.tex},\qquad p = (${fmt(p[0])},\,${fmt(p[1])})`} />
        {interactive && v && (
          <>
            <Tex tex={String.raw`\partial_x f = ${fmt(grad[0])},\quad \partial_y f = ${fmt(grad[1])}`} />
            <Tex tex={String.raw`v^i\,\partial_i f = ${fmt(directionalDerivative(field.f, p, v))}`} />
          </>
        )}
      </Readout>
      {interactive && <figcaption>Arraste o ponto. O gradiente (laranja, desenhado com 1/4 do tamanho) é perpendicular à curva de nível.</figcaption>}
    </figure>
  );
}
