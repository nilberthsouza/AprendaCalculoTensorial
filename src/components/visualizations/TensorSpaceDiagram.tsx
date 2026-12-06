'use client';
import { useState } from 'react';
import { rank, type Mat } from '@/math/linalg';
import { factorPure, isPureTensor, tensorSum } from '@/math/viz-math';
import { Tex } from '../math/Tex';
import { COLORS, Presets, Readout, fmt } from './svg';

const PRESETS: { name: string; value: Mat }[] = [
  { name: 'v⊗w (puro)', value: tensorSum([{ v: [1, 2], w: [3, 1] }]) },
  { name: 'e₁⊗f₁ + e₂⊗f₂ (não puro)', value: [[1, 0], [0, 1]] },
  { name: 'Soma de dois puros', value: tensorSum([{ v: [1, 0], w: [1, 1] }, { v: [0, 1], w: [1, -1] }]) },
  { name: 'Soma que ainda é pura', value: tensorSum([{ v: [1, 0], w: [1, 2] }, { v: [2, 0], w: [0, 1] }]) },
];
const same = (a: Mat, b: Mat) => a.every((r, i) => r.every((x, j) => x === b[i]![j]));

/** V⊗W em 2×2: coeficientes Tⁱʲ na base eᵢ⊗fⱼ, soma de pares e teste de pureza (posto). */
export function TensorSpaceDiagram({ T: T0 = [[3, 1], [6, 2]], interactive = true }: { T?: Mat; interactive?: boolean }) {
  const [T, setT] = useState<Mat>(T0);
  const rk = rank(T);
  const pure = isPureTensor(T);
  const fac = factorPure(T);
  const W = 300;
  const cell = 110;
  const pad = 56;
  const palette = [COLORS.blue, COLORS.orange, COLORS.purple, COLORS.green];
  const setCell = (i: number, j: number, val: number) => setT(T.map((row, a) => row.map((x, b) => (a === i && b === j ? val : x))));
  return (
    <figure className="viz">
      <svg viewBox={`0 0 ${W} ${W - 40}`} role="img" aria-label={`Coeficientes do tensor na base e_i⊗f_j: ${T.map((r) => r.map(fmt).join(', ')).join(' / ')}; posto ${rk}, ${pure ? 'tensor puro' : 'tensor não puro'}`} className="viz-plane" style={{ maxWidth: 360 }}>
        <rect width={W} height={W - 40} rx={16} fill="var(--viz-bg)" />
        {[0, 1].map((j) => (
          <text key={`f${j}`} x={pad + j * cell + cell / 2 - 20} y={pad - 16} fill={COLORS.text} fontSize={14} fontWeight={800} fontFamily="var(--font-mono)">
            f{j + 1}
          </text>
        ))}
        {[0, 1].map((i) => (
          <text key={`e${i}`} x={14} y={pad + i * cell + cell / 2 + 5} fill={COLORS.text} fontSize={14} fontWeight={800} fontFamily="var(--font-mono)">
            e{i + 1}
          </text>
        ))}
        {T.map((row, i) =>
          row.map((x, j) => (
            <g key={`${i}${j}`}>
              <rect x={pad + j * cell + 2} y={pad + i * cell + 2} width={cell - 4} height={cell - 4} rx={10} fill={palette[i * 2 + j]} opacity={x === 0 ? 0.12 : Math.min(0.9, 0.3 + Math.abs(x) / 8)} />
              <text x={pad + j * cell + cell / 2} y={pad + i * cell + cell / 2 + 4} textAnchor="middle" fontSize={24} fontWeight={900} fill="#fff" fontFamily="var(--font-mono)">
                {fmt(x)}
              </text>
              <text x={pad + j * cell + cell / 2} y={pad + i * cell + cell / 2 + 26} textAnchor="middle" fontSize={11} fill="#fff" fontFamily="var(--font-mono)">
                e{i + 1}⊗f{j + 1}
              </text>
            </g>
          )),
        )}
      </svg>
      {interactive && (
        <>
          <Presets label="Escolher tensor" items={PRESETS} current={(m) => same(m, T)} onPick={setT} />
          <div className="viz-sliders">
            {T.flatMap((row, i) =>
              row.map((x, j) => (
                <label key={`${i}${j}`}>
                  T{i + 1}{j + 1} = {x}
                  <input type="range" min={-4} max={6} step={1} value={x} onChange={(e) => setCell(i, j, Number(e.target.value))} aria-label={`Coeficiente T${i + 1}${j + 1}`} />
                </label>
              )),
            )}
          </div>
        </>
      )}
      <Readout>
        <Tex tex={String.raw`T = T^{ij}\,\vec e_i\otimes\vec f_j,\quad \operatorname{posto}(T^{ij}) = ${rk}`} />
        {pure && fac ? (
          <Tex tex={String.raw`\text{puro: } T = \vec v\otimes\vec w,\ \vec v = (${fac.v.map(fmt).join(',\\,')}),\ \vec w = (${fac.w.map(fmt).join(',\\,')})`} />
        ) : (
          <span>{rk === 0 ? 'Tensor nulo.' : 'Posto 2: não existe v⊗w igual a T (tensor emaranhado). São necessários dois termos.'}</span>
        )}
      </Readout>
    </figure>
  );
}
