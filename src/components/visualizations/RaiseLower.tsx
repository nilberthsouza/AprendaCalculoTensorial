'use client';
import { useState } from 'react';
import { inverse, lowerIndex, raiseIndex, type Mat, type Vec } from '@/math/linalg';
import { Tex } from '../math/Tex';
import { StackLines } from './CovectorStack';
import { Arrow, COLORS, Plane, Presets, Readout, fmt } from './svg';

const METRICS: { name: string; value: Mat }[] = [
  { name: 'g = I', value: [[1, 0], [0, 1]] },
  { name: 'g = diag(3, 1)', value: [[3, 0], [0, 1]] },
  { name: 'g = [[2,1],[1,1]]', value: [[2, 1], [1, 1]] },
];
const same = (a: Mat, b: Mat) => a.every((r, i) => r.every((x, j) => x === b[i]![j]));

export function RaiseLower({ g: g0 = [[1, 0], [0, 1]], v: v0 = [1, 2], interactive = true }: { g?: Mat; v?: Vec; interactive?: boolean }) {
  const [g, setG] = useState<Mat>(g0);
  const [v, setV] = useState<Vec>(v0);
  const low = lowerIndex(g, v);
  const back = raiseIndex(g, low);
  const ginv = inverse(g);
  return (
    <figure className="viz">
      <Plane R={4} label={`Vetor ${v.join(',')} e o covetor associado v♭ com componentes ${low.map(fmt).join(',')}`} onDrag={interactive ? (x, y) => setV([x, y]) : undefined}>
        {(f) => (
          <>
            <StackLines f={f} alpha={low} />
            <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(v[0]!)} y2={f.Y(v[1]!)} color={COLORS.green} width={5} label="v" />
          </>
        )}
      </Plane>
      {interactive && <Presets label="Escolher métrica" items={METRICS} current={(m) => same(m, g)} onPick={setG} />}
      <Readout>
        <Tex tex={String.raw`v^i = (${fmt(v[0]!)},\,${fmt(v[1]!)}) \;\xrightarrow{\;\flat\;}\; v_i = g_{ij}v^j = (${fmt(low[0]!)},\,${fmt(low[1]!)})`} />
        <Tex tex={String.raw`g^{ij} = \begin{pmatrix}${fmt(ginv[0]![0]!)}&${fmt(ginv[0]![1]!)}\\${fmt(ginv[1]![0]!)}&${fmt(ginv[1]![1]!)}\end{pmatrix},\quad (v_i)^\sharp = (${fmt(back[0]!)},\,${fmt(back[1]!)})`} />
        <span>As linhas roxas são o covetor v♭ (níveis v♭ = k); subir o índice recupera v.</span>
      </Readout>
    </figure>
  );
}
