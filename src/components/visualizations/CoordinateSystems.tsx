'use client';
import { useState } from 'react';
import { cartesianToPolar, polarBasis, toPolarComponents, type Point } from '@/math/calculus';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt, fmtVec } from './svg';

const R = 5;
type Show = 'both' | 'cartesian' | 'polar';
const SHOW: { name: string; value: Show }[] = [
  { name: 'as duas bases', value: 'both' },
  { name: 'só cartesiana', value: 'cartesian' },
  { name: 'só polar', value: 'polar' },
];

/**
 * Grades cartesiana e polar sobrepostas, base coordenada no ponto e um vetor FIXO lido nos dois sistemas.
 * No modo estático (exercícios) aparecem só a grade, o ponto e o vetor.
 */
export function CoordinateSystems({ p: p0 = [2, 2], v = [1, 2], interactive = true }: { p?: Point; v?: Point; interactive?: boolean }) {
  const [p, setP] = useState<Point>(p0);
  const [show, setShow] = useState<Show>('both');
  const polar = cartesianToPolar(p);
  const basis = polar ? polarBasis(polar[0], polar[1]) : null;
  const comps = polar ? toPolarComponents(v, polar[0], polar[1]) : null;
  const hasVector = v[0] !== 0 || v[1] !== 0;
  const label = interactive
    ? `Ponto ${fmtVec(p)}${polar ? `, r = ${fmt(polar[0])}, θ = ${fmt(polar[1])} radianos` : ' (origem: θ indefinido)'}${hasVector ? `; vetor ${fmtVec(v)}` : ''}`
    : `Grade polar com o ponto ${fmtVec(p)}${hasVector ? ` e o vetor ${fmtVec(v)} em componentes cartesianos` : ''}`;
  return (
    <figure className="viz">
      <Plane R={R} label={label} onDrag={interactive ? (x, y) => setP([x, y]) : undefined}>
        {(f) => {
          const unit = f.X(1) - f.X(0);
          const arrow = (d: Point, color: string, name: string, dashed = false) => (
            <Arrow x1={f.X(p[0])} y1={f.Y(p[1])} x2={f.X(p[0] + d[0])} y2={f.Y(p[1] + d[1])} color={color} width={4} label={name} dashed={dashed} />
          );
          return (
            <>
              {[1, 2, 3, 4, 5].map((r) => (
                <circle key={r} cx={f.X(0)} cy={f.Y(0)} r={r * unit} fill="none" stroke={COLORS.axis} strokeWidth={1} opacity={0.55} />
              ))}
              {Array.from({ length: 12 }, (_, k) => (k * Math.PI) / 6).map((a) => (
                <line key={a} x1={f.X(0)} y1={f.Y(0)} x2={f.X(R * 1.5 * Math.cos(a))} y2={f.Y(R * 1.5 * Math.sin(a))} stroke={COLORS.axis} strokeWidth={1} opacity={0.35} />
              ))}
              {interactive && show !== 'polar' && (
                <>
                  {arrow([1, 0], COLORS.blue, 'e_x')}
                  {arrow([0, 1], COLORS.blue, 'e_y')}
                </>
              )}
              {interactive && show !== 'cartesian' && basis && (
                <>
                  {arrow(basis.er, COLORS.orange, 'e_r')}
                  {arrow(basis.etheta, COLORS.purple, 'e_θ')}
                </>
              )}
              {hasVector && arrow(v, COLORS.green, 'v')}
              <circle cx={f.X(p[0])} cy={f.Y(p[1])} r={6} fill={COLORS.text} />
            </>
          );
        }}
      </Plane>
      {interactive && <Presets label="Escolher base mostrada" items={SHOW} current={(s) => s === show} onPick={setShow} />}
      <Readout>
        <Tex tex={String.raw`(x, y) = (${fmt(p[0])},\,${fmt(p[1])})`} />
        {hasVector && <Tex tex={String.raw`\vec v = ${fmt(v[0])}\,\vec e_x + ${fmt(v[1])}\,\vec e_y`} />}
        {interactive &&
          (polar && comps ? (
            <>
              <Tex tex={String.raw`r = ${fmt(polar[0])},\quad \theta = ${fmt(polar[1])}\ \text{rad},\quad |\vec e_\theta| = r`} />
              <Tex tex={String.raw`\vec v = (${fmt(comps[0])})\,\vec e_r + (${fmt(comps[1])})\,\vec e_\theta`} />
            </>
          ) : (
            <span>Na origem θ não é definido: não há base polar neste ponto.</span>
          ))}
      </Readout>
      {interactive && <figcaption>Arraste o ponto. A seta v não muda; a base polar muda, e com ela os componentes polares.</figcaption>}
    </figure>
  );
}
