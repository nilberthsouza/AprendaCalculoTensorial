'use client';
import { useState } from 'react';
import { det, matVec, type Mat } from '@/math/linalg';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt } from './svg';

const PRESETS: { name: string; value: Mat }[] = [
  { name: 'Identidade', value: [[1, 0], [0, 1]] },
  { name: 'Cisalhamento', value: [[1, 1], [0, 1]] },
  { name: 'Escala', value: [[2, 0], [0, 1]] },
  { name: 'Rotação 90°', value: [[0, -1], [1, 0]] },
  { name: 'Projeção', value: [[1, 0], [0, 0]] },
];
const same = (a: Mat, b: Mat) => a.every((r, i) => r.every((x, j) => x === b[i]![j]));

export function LinearMap({ A: A0 = [[1, 1], [0, 1]], interactive = true }: { A?: Mat; interactive?: boolean }) {
  const [A, setA] = useState<Mat>(A0);
  const R = 5;
  const d = det(A);
  const ticks = [-3, -2, -1, 0, 1, 2, 3];
  const img = (x: number, y: number) => matVec(A, [x, y]) as [number, number];
  return (
    <figure className="viz">
      <Plane R={R} grid={false} label={`Grade unitária transformada pela matriz com colunas L(e1)=(${A[0]![0]},${A[1]![0]}) e L(e2)=(${A[0]![1]},${A[1]![1]}); determinante ${fmt(d)}`}>
        {(f) => (
          <>
            {ticks.map((t) => {
              const [a1, a2] = img(t, -3);
              const [b1, b2] = img(t, 3);
              const [c1, c2] = img(-3, t);
              const [d1, d2] = img(3, t);
              return (
                <g key={t}>
                  <line x1={f.X(a1)} y1={f.Y(a2)} x2={f.X(b1)} y2={f.Y(b2)} stroke={COLORS.blue} strokeWidth={1.2} opacity={0.5} />
                  <line x1={f.X(c1)} y1={f.Y(c2)} x2={f.X(d1)} y2={f.Y(d2)} stroke={COLORS.orange} strokeWidth={1.2} opacity={0.5} />
                </g>
              );
            })}
            <polygon
              points={[img(0, 0), img(1, 0), img(1, 1), img(0, 1)].map(([x, y]) => `${f.X(x)},${f.Y(y)}`).join(' ')}
              fill={COLORS.green}
              opacity={0.25}
              stroke={COLORS.green}
              strokeWidth={2}
            />
            <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(A[0]![0]!)} y2={f.Y(A[1]![0]!)} color={COLORS.blue} width={4} label="L(e₁)" labelDy={14} />
            <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(A[0]![1]!)} y2={f.Y(A[1]![1]!)} color={COLORS.orange} width={4} label="L(e₂)" labelDy={14} />
          </>
        )}
      </Plane>
      {interactive && <Presets label="Escolher mapa linear" items={PRESETS} current={(m) => same(m, A)} onPick={setA} />}
      <Readout>
        <Tex tex={String.raw`L = \begin{pmatrix}${fmt(A[0]![0]!)} & ${fmt(A[0]![1]!)}\\ ${fmt(A[1]![0]!)} & ${fmt(A[1]![1]!)}\end{pmatrix},\quad \det L = ${fmt(d)}`} />
        {Math.abs(d) < 1e-9 && <span className="warn">det = 0: o plano é esmagado (posto &lt; 2).</span>}
      </Readout>
      <figcaption>Quadrado verde = imagem do quadrado unitário. As colunas da matriz são L(e₁) e L(e₂).</figcaption>
    </figure>
  );
}
