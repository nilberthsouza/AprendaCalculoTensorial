'use client';
import { useState } from 'react';
import { inverse, length, transpose, type Mat, type Vec } from '@/math/linalg';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt, fmtVec } from './svg';

const METRICS: { name: string; value: Mat }[] = [
  { name: 'g = I', value: [[1, 0], [0, 1]] },
  { name: 'g = diag(4, 1)', value: [[4, 0], [0, 1]] },
  { name: 'g = diag(1, 4)', value: [[1, 0], [0, 4]] },
  { name: 'g = [[2,1],[1,1]]', value: [[2, 1], [1, 1]] },
];
const same = (a: Mat, b: Mat) => a.every((r, i) => r.every((x, j) => x === b[i]![j]));

/** Pontos do "círculo unitário" da métrica: {x : gᵢⱼ xⁱ xʲ = 1}, via Cholesky g = C Cᵀ. */
export function unitCirclePoints(g: Mat, n = 96): [number, number][] {
  const c11 = Math.sqrt(g[0]![0]!);
  const c21 = g[1]![0]! / c11;
  const c22 = Math.sqrt(Math.max(g[1]![1]! - c21 * c21, 1e-12));
  const Ct: Mat = transpose([[c11, 0], [c21, c22]]); // Cᵀ
  const inv = inverse(Ct);
  return Array.from({ length: n }, (_, k) => {
    const t = (2 * Math.PI * k) / n;
    const u = [Math.cos(t), Math.sin(t)];
    return [inv[0]![0]! * u[0]! + inv[0]![1]! * u[1]!, inv[1]![0]! * u[0]! + inv[1]![1]! * u[1]!] as [number, number];
  });
}

export function MetricLength({ g: g0 = [[1, 0], [0, 1]], v: v0 = [3, 4], interactive = true }: { g?: Mat; v?: Vec; interactive?: boolean }) {
  const [g, setG] = useState<Mat>(g0);
  const [v, setV] = useState<Vec>(v0);
  const L = length(g, v);
  const R = 5;
  return (
    <figure className="viz">
      <Plane R={R} label={`Vetor ${fmtVec(v)} com métrica g; comprimento ${fmt(L)}`} onDrag={interactive ? (x, y) => setV([x, y]) : undefined}>
        {(f) => (
          <>
            <polygon points={unitCirclePoints(g).map(([x, y]) => `${f.X(x)},${f.Y(y)}`).join(' ')} fill={COLORS.purple} opacity={0.18} stroke={COLORS.purple} strokeWidth={2.5} />
            <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(v[0]!)} y2={f.Y(v[1]!)} color={COLORS.green} width={5} label="v" />
          </>
        )}
      </Plane>
      {interactive && <Presets label="Escolher métrica" items={METRICS} current={(m) => same(m, g)} onPick={setG} />}
      <Readout>
        <Tex tex={String.raw`\|\vec v\|^2 = g_{ij}v^iv^j = ${fmt(L * L)} \;\Rightarrow\; \|\vec v\| = ${fmt(L)}`} />
        <span>A elipse roxa reúne os vetores de comprimento 1 segundo g.</span>
      </Readout>
    </figure>
  );
}
