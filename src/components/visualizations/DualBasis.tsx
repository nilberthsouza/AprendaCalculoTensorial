'use client';
import { useState } from 'react';
import type { Mat, Vec } from '@/math/linalg';
import { dualReading } from '@/math/viz-math';
import { Tex } from '../math/Tex';
import { StackLines } from './CovectorStack';
import { Arrow, COLORS, Plane, Presets, Readout, fmt, fmtVec } from './svg';

const BASES: { name: string; value: Mat }[] = [
  { name: 'F = I', value: [[1, 0], [0, 1]] },
  { name: 'F = diag(2, 1)', value: [[2, 0], [0, 1]] },
  { name: 'F = [[1,1],[0,1]]', value: [[1, 1], [0, 1]] },
];
const same = (a: Mat, b: Mat) => a.every((r, i) => r.every((x, j) => x === b[i]![j]));

/** O mesmo objeto nos dois mundos: vetor (seta + componentes vⁱ) e covetor (pilha + componentes αᵢ), com a base dual εⁱ. */
export function DualBasis({ F: F0 = [[1, 1], [0, 1]], v: v0 = [2, 1], alpha = [1, 1], interactive = true }: { F?: Mat; v?: Vec; alpha?: Vec; interactive?: boolean }) {
  const [F, setF] = useState<Mat>(F0);
  const [v, setV] = useState<Vec>(v0);
  const r = dualReading(F, v, alpha);
  const e1: Vec = [F[0]![0]!, F[1]![0]!];
  const e2: Vec = [F[0]![1]!, F[1]![1]!];
  const [c1, c2] = r.vComponents as [number, number];
  return (
    <figure className="viz">
      <div className="viz-pair">
        <div>
          <p className="viz-sub">Mundo dos vetores: seta</p>
          <Plane R={4} size={300} label={`Vetor ${fmtVec(v)} escrito na nova base com componentes ${fmtVec(r.vComponents)}`} onDrag={interactive ? (x, y) => setV([x, y]) : undefined}>
            {(f) => (
              <>
                <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(c1 * e1[0]!)} y2={f.Y(c1 * e1[1]!)} color={COLORS.blue} width={3} dashed />
                <Arrow x1={f.X(c1 * e1[0]!)} y1={f.Y(c1 * e1[1]!)} x2={f.X(v[0]!)} y2={f.Y(v[1]!)} color={COLORS.orange} width={3} dashed />
                <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(e1[0]!)} y2={f.Y(e1[1]!)} color={COLORS.blue} width={5} label="ẽ₁" labelDy={14} />
                <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(e2[0]!)} y2={f.Y(e2[1]!)} color={COLORS.orange} width={5} label="ẽ₂" labelDy={14} />
                <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(v[0]!)} y2={f.Y(v[1]!)} color={COLORS.green} width={4} label="v" />
              </>
            )}
          </Plane>
        </div>
        <div>
          <p className="viz-sub">Mundo dos covetores: pilha de linhas</p>
          <Plane R={4} size={300} label={`Covetor com componentes ${fmtVec(r.alphaComponents)} na nova base; α aplicado a v vale ${fmt(r.pairingOld)}`}>
            {(f) => (
              <>
                <StackLines f={f} alpha={alpha} />
                <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(v[0]!)} y2={f.Y(v[1]!)} color={COLORS.green} width={4} label="v" />
              </>
            )}
          </Plane>
        </div>
      </div>
      {interactive && <Presets label="Escolher a base" items={BASES} current={(m) => same(m, F)} onPick={setF} />}
      <Readout>
        <Tex tex={String.raw`\tilde v^i = \varepsilon^i(\vec v) = (${fmt(c1)},\,${fmt(c2)}),\qquad \tilde\alpha_i = \alpha(\tilde{\vec e}_i) = (${fmt(r.alphaComponents[0]!)},\,${fmt(r.alphaComponents[1]!)})`} />
        <Tex tex={String.raw`\alpha(\vec v) = \alpha_i v^i = \tilde\alpha_i\tilde v^i = ${fmt(r.pairingOld)}`} />
        <span>Base dual: as linhas de F⁻¹ são os covetores εⁱ, com εⁱ(ẽⱼ) = δⁱⱼ.</span>
      </Readout>
      {interactive && <figcaption>Arraste a ponta de v. A seta tem componentes vⁱ; a pilha tem componentes αᵢ.</figcaption>}
    </figure>
  );
}
