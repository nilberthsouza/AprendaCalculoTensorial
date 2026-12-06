'use client';
import { useState } from 'react';
import { det, inverse, matVec, type Mat, type Vec } from '@/math/linalg';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt, fmtVec } from './svg';

const PRESETS: { name: string; value: Mat }[] = [
  { name: 'Mesma base', value: [[1, 0], [0, 1]] },
  { name: 'Estica e₁', value: [[2, 0], [0, 1]] },
  { name: 'Dobra tudo', value: [[2, 0], [0, 2]] },
  { name: 'Cisalha', value: [[1, 1], [0, 1]] },
  { name: 'Gira 90°', value: [[0, -1], [1, 0]] },
];

const same = (a: Mat, b: Mat) => a.every((r, i) => r.every((x, j) => x === b[i]![j]));

export function BasisChange({ F: F0 = [[1, 0], [0, 1]], v: v0 = [2, 1], interactive = true }: { F?: Mat; v?: Vec; interactive?: boolean }) {
  const [F, setF] = useState<Mat>(F0);
  const [v, setV] = useState<Vec>(v0);
  const ok = Math.abs(det(F)) > 1e-9;
  const vNew = ok ? matVec(inverse(F), v) : [NaN, NaN];
  const e1 = [F[0]![0]!, F[1]![0]!];
  const e2 = [F[0]![1]!, F[1]![1]!];
  return (
    <figure className="viz">
      <Plane R={4} label={`Vetor v com componentes ${fmtVec(v)} na base antiga e ${fmtVec(vNew)} na nova base`} onDrag={interactive ? (x, y) => setV([x, y]) : undefined}>
        {(f) => (
          <>
            {/* linhas da nova base (grade da nova base) */}
            {ok &&
              [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((t) => (
                <g key={t} opacity={0.35}>
                  <line x1={f.X(t * e1[0]! - 8 * e2[0]!)} y1={f.Y(t * e1[1]! - 8 * e2[1]!)} x2={f.X(t * e1[0]! + 8 * e2[0]!)} y2={f.Y(t * e1[1]! + 8 * e2[1]!)} stroke={COLORS.blue} strokeWidth={1} />
                  <line x1={f.X(t * e2[0]! - 8 * e1[0]!)} y1={f.Y(t * e2[1]! - 8 * e1[1]!)} x2={f.X(t * e2[0]! + 8 * e1[0]!)} y2={f.Y(t * e2[1]! + 8 * e1[1]!)} stroke={COLORS.orange} strokeWidth={1} />
                </g>
              ))}
            <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(1)} y2={f.Y(0)} color={COLORS.old} width={3} label="e₁" />
            <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(0)} y2={f.Y(1)} color={COLORS.old} width={3} label="e₂" />
            <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(e1[0]!)} y2={f.Y(e1[1]!)} color={COLORS.blue} width={4} label="ẽ₁" labelDy={14} />
            <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(e2[0]!)} y2={f.Y(e2[1]!)} color={COLORS.orange} width={4} label="ẽ₂" labelDy={14} />
            <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(v[0]!)} y2={f.Y(v[1]!)} color={COLORS.green} width={5} label="v" />
            {interactive && <circle cx={f.X(v[0]!)} cy={f.Y(v[1]!)} r={9} fill={COLORS.green} opacity={0.25} />}
          </>
        )}
      </Plane>
      {interactive && <Presets label="Escolher nova base" items={PRESETS} current={(m) => same(m, F)} onPick={setF} />}
      <Readout>
        <Tex tex={String.raw`\vec{v} = ${fmt(v[0]!)}\,\vec{e}_1 + ${fmt(v[1]!)}\,\vec{e}_2`} />
        {ok ? (
          <Tex tex={String.raw`\vec{v} = ${fmt(vNew[0]!)}\,\tilde{\vec{e}}_1 + ${fmt(vNew[1]!)}\,\tilde{\vec{e}}_2`} />
        ) : (
          <span className="warn">Esta matriz não é invertível: ẽ₁ e ẽ₂ não formam uma base.</span>
        )}
      </Readout>
      {interactive && <figcaption>Arraste a ponta verde. Cinza: base antiga. Azul/laranja: nova base e sua grade.</figcaption>}
    </figure>
  );
}
