'use client';
import { useState } from 'react';
import type { Vec } from '@/math/linalg';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt, fmtVec, type Frame } from './svg';

/** Linhas de nível {x : α·x = k}, k inteiro. */
export function StackLines({ f, alpha, color = COLORS.purple }: { f: Frame; alpha: Vec; color?: string }) {
  const [a, b] = alpha as [number, number];
  const n2 = a * a + b * b;
  if (n2 < 1e-12) return null;
  const maxK = Math.ceil(Math.hypot(f.R, f.R) * Math.sqrt(n2));
  const lines = [];
  for (let k = -maxK; k <= maxK; k++) {
    const cx = (k * a) / n2;
    const cy = (k * b) / n2;
    const t = 3 * f.R;
    lines.push(
      <line
        key={k}
        x1={f.X(cx - b * t)}
        y1={f.Y(cy + a * t)}
        x2={f.X(cx + b * t)}
        y2={f.Y(cy - a * t)}
        stroke={color}
        strokeWidth={k === 0 ? 2.5 : 1.5}
        opacity={k === 0 ? 0.9 : 0.55}
      />,
    );
  }
  return <>{lines}</>;
}

const ALPHAS: { name: string; value: Vec }[] = [
  { name: 'α = (1, 0)', value: [1, 0] },
  { name: 'α = (0, 1)', value: [0, 1] },
  { name: 'α = (1, 1)', value: [1, 1] },
  { name: 'α = (2, 1)', value: [2, 1] },
];

export function CovectorStack({ alpha: a0 = [1, 0], v: v0 = [3, 2], interactive = true }: { alpha?: Vec; v?: Vec; interactive?: boolean }) {
  const [alpha, setAlpha] = useState<Vec>(a0);
  const [v, setV] = useState<Vec>(v0);
  const val = alpha[0]! * v[0]! + alpha[1]! * v[1]!;
  return (
    <figure className="viz">
      <Plane R={4} label={`Covetor com componentes ${fmtVec(alpha)} aplicado ao vetor ${fmtVec(v)}: valor ${fmt(val)}`} onDrag={interactive ? (x, y) => setV([x, y]) : undefined}>
        {(f) => (
          <>
            <StackLines f={f} alpha={alpha} />
            <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(v[0]!)} y2={f.Y(v[1]!)} color={COLORS.green} width={5} label="v" />
          </>
        )}
      </Plane>
      {interactive && <Presets label="Escolher covetor" items={ALPHAS} current={(m) => m[0] === alpha[0] && m[1] === alpha[1]} onPick={setAlpha} />}
      <Readout>
        <Tex tex={String.raw`\alpha(\vec v)=\alpha_i v^i = ${fmt(alpha[0]!)}\cdot ${fmt(v[0]!)} + ${fmt(alpha[1]!)}\cdot ${fmt(v[1]!)} = ${fmt(val)}`} />
        <span>= número de linhas atravessadas pela seta</span>
      </Readout>
      {interactive && <figcaption>Arraste a ponta do vetor. Cada linha roxa é um nível α = k.</figcaption>}
    </figure>
  );
}
