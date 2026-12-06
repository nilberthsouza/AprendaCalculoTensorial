'use client';
import { useState } from 'react';
import type { Mat, Vec } from '@/math/linalg';
import { flatReading } from '@/math/viz-math';
import { Tex } from '../math/Tex';
import { StackLines } from './CovectorStack';
import { Arrow, COLORS, Plane, Presets, Readout, fmt } from './svg';

const METRICS: { name: string; value: Mat }[] = [
  { name: 'g = [[2,1],[1,1]]', value: [[2, 1], [1, 1]] },
  { name: 'g = [[1,1],[1,2]]', value: [[1, 1], [1, 2]] },
  { name: 'g = [[1,2],[2,5]]', value: [[1, 2], [2, 5]] },
  { name: 'g = diag(3,1)', value: [[3, 0], [0, 1]] },
];
const same = (a: Mat, b: Mat) => a.every((r, i) => r.every((x, j) => x === b[i]![j]));

/** v♭ com a métrica euclidiana × v♭ com uma métrica g não ortogonal, e o caminho de volta ♯. */
export function MetricCompare({ g: g0 = [[2, 1], [1, 1]], v: v0 = [1, 1], interactive = true }: { g?: Mat; v?: Vec; interactive?: boolean }) {
  const [g, setG] = useState<Mat>(g0);
  const [v, setV] = useState<Vec>(v0);
  const r = flatReading(g, v);
  return (
    <figure className="viz">
      <div className="viz-pair">
        <div>
          <p className="viz-sub">Métrica euclidiana (g = I)</p>
          <Plane R={4} size={300} label={`Covetor v♭ com a métrica euclidiana: componentes ${r.euclid.map(fmt).join(',')}`} onDrag={interactive ? (x, y) => setV([x, y]) : undefined}>
            {(f) => (
              <>
                <StackLines f={f} alpha={r.euclid} color={COLORS.blue} />
                <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(v[0]!)} y2={f.Y(v[1]!)} color={COLORS.green} width={5} label="v" />
              </>
            )}
          </Plane>
        </div>
        <div>
          <p className="viz-sub">Sua métrica g (base não ortogonal)</p>
          <Plane R={4} size={300} label={`Covetor v♭ com a métrica g: componentes ${r.metric.map(fmt).join(',')}`}>
            {(f) => (
              <>
                <StackLines f={f} alpha={r.metric} color={COLORS.purple} />
                <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(v[0]!)} y2={f.Y(v[1]!)} color={COLORS.green} width={5} label="v" />
              </>
            )}
          </Plane>
        </div>
      </div>
      {interactive && <Presets label="Escolher métrica" items={METRICS} current={(m) => same(m, g)} onPick={setG} />}
      <Readout>
        <Tex tex={String.raw`v_i = g_{ij}v^j:\quad I\mapsto (${r.euclid.map(fmt).join(',\\,')}),\qquad g\mapsto (${r.metric.map(fmt).join(',\\,')})`} />
        <Tex tex={String.raw`(v^\flat)^\sharp = g^{ij}v_j = (${r.roundTrip.map(fmt).join(',\\,')}) = \vec v,\qquad v_iv^i = g(\vec v,\vec v) = ${fmt(r.normSquared)}`} />
        <span>{r.orthogonal ? 'g diagonal: os eixos são ortogonais, mas as escalas diferem.' : 'g não diagonal: os vetores da base não são ortogonais; v♭ deixa de ter os mesmos números de v.'}</span>
      </Readout>
      {interactive && <figcaption>Arraste v no plano da esquerda. A pilha roxa é v♭ para a métrica g.</figcaption>}
    </figure>
  );
}
