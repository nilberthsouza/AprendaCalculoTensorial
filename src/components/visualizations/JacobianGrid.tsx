'use client';
import { useState } from 'react';
import { jacobian, type Point } from '@/math/calculus';
import { PLANE_MAPS, type MapName } from '@/math/fields';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt, fmtVec } from './svg';

const NAMES = Object.keys(PLANE_MAPS) as MapName[];
const range = (a: number, b: number, step: number) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + i * step);

/**
 * Imagem da grade (u, v) por um mapa do plano: colunas do jacobiano como tangentes e razão de áreas det J.
 * No modo estático (exercícios) J e det J não são escritos.
 */
export function JacobianGrid({ map: map0 = 'polar', at, interactive = true }: { map?: MapName; at?: Point; interactive?: boolean }) {
  const [name, setName] = useState<MapName>(map0);
  const [point, setPoint] = useState<Point | null>(at ?? null);
  const m = PLANE_MAPS[name];
  // Ponto padrão: uma célula no meio do domínio.
  const [u, v] = point ?? [m.u[0] + m.du * 2, m.v[0] + m.dv * 2];
  const J = jacobian(m.map, [u, v]);
  const det = J[0]![0]! * J[1]![1]! - J[0]![1]! * J[1]![0]!;
  const image = m.map(u, v);
  const samples = (a: number, b: number) => range(a, b, (b - a) / 32);
  const lines: Point[][] = [
    ...range(m.u[0], m.u[1], m.du).map((cu) => samples(m.v[0], m.v[1]).map((cv) => m.map(cu, cv))),
    ...range(m.v[0], m.v[1], m.dv).map((cv) => samples(m.u[0], m.u[1]).map((cu) => m.map(cu, cv))),
  ];
  // Contorno da célula [u, u+du] × [v, v+dv] transportado pelo mapa.
  const edge = range(0, 1, 0.125);
  const cell: Point[] = [
    ...edge.map((s) => m.map(u + s * m.du, v)),
    ...edge.map((s) => m.map(u + m.du, v + s * m.dv)),
    ...edge.map((s) => m.map(u + (1 - s) * m.du, v + m.dv)),
    ...edge.map((s) => m.map(u, v + (1 - s) * m.dv)),
  ];
  const slider = (label: string, value: number, [a, b]: [number, number], step: number, set: (n: number) => void) => (
    <label>
      {label} = {fmt(value)}
      <input type="range" min={a} max={b - step} step={step / 2} value={value} onChange={(e) => set(Number(e.target.value))} aria-label={`Coordenada ${label} da célula`} />
    </label>
  );
  return (
    <figure className="viz">
      <Plane R={4} label={`Grade transformada pelo mapa ${m.label}, célula destacada no ponto ${fmtVec(image)}${interactive ? `, determinante ${fmt(det)}` : ''}`} grid={false}>
        {(f) => (
          <>
            {lines.map((line, i) => (
              <polyline key={i} points={line.map(([x, y]) => `${f.X(x)},${f.Y(y)}`).join(' ')} fill="none" stroke={COLORS.blue} strokeWidth={1.2} opacity={0.7} />
            ))}
            <polygon points={cell.map(([x, y]) => `${f.X(x)},${f.Y(y)}`).join(' ')} fill={COLORS.orange} opacity={0.45} />
            <Arrow x1={f.X(image[0])} y1={f.Y(image[1])} x2={f.X(image[0] + J[0]![0]!)} y2={f.Y(image[1] + J[1]![0]!)} color={COLORS.green} width={3.5} label="∂/∂u" />
            <Arrow x1={f.X(image[0])} y1={f.Y(image[1])} x2={f.X(image[0] + J[0]![1]!)} y2={f.Y(image[1] + J[1]![1]!)} color={COLORS.purple} width={3.5} label="∂/∂v" />
          </>
        )}
      </Plane>
      {interactive && (
        <>
          <Presets label="Escolher mapa" items={NAMES.map((n) => ({ name: PLANE_MAPS[n].label, value: n }))} current={(n) => n === name} onPick={(n) => { setName(n); setPoint(null); }} />
          <div className="viz-sliders">
            {slider('u', u, m.u, m.du, (n) => setPoint([n, v]))}
            {slider('v', v, m.v, m.dv, (n) => setPoint([u, n]))}
          </div>
        </>
      )}
      <Readout>
        <Tex tex={String.raw`(u, v) = (${fmt(u)},\,${fmt(v)})\;\mapsto\;(x, y) = (${fmt(image[0])},\,${fmt(image[1])})`} />
        {interactive && (
          <>
            <Tex tex={String.raw`J = \begin{pmatrix}${fmt(J[0]![0]!)} & ${fmt(J[0]![1]!)}\\ ${fmt(J[1]![0]!)} & ${fmt(J[1]![1]!)}\end{pmatrix},\qquad \det J = ${fmt(det)}`} />
            <span>{det < 0 ? 'det J < 0: o mapa inverte a orientação; as áreas são multiplicadas por |det J|.' : 'Áreas pequenas em torno do ponto são multiplicadas por det J.'}</span>
          </>
        )}
      </Readout>
      <figcaption>{name === 'polar' ? 'Aqui u = r e v = θ. ' : ''}As setas são as colunas de J: as tangentes às curvas coordenadas.</figcaption>
    </figure>
  );
}
