'use client';
import { useState } from 'react';
import { Tex } from '../math/Tex';
import { COLORS, Readout } from './svg';
import { conv2d } from '@/math/deeplearning';

/** Imagem 4×4 e núcleo 2×2 usados no curso. */
export const CONV_IMG = [
  [1, 2, 0, 1],
  [0, 1, 3, 0],
  [2, 0, 1, 2],
  [1, 1, 0, 3],
];
export const CONV_KERNEL = [
  [1, 0],
  [0, 1],
];

const CELL = 44;

/**
 * Um núcleo 2×2 (diagonal: soma o canto de cima à esquerda e o de baixo à direita) deslizando por uma imagem 4×4.
 * O controle escolhe a posição (i, j) da janela; a saída naquele ponto é o produto elemento a elemento somado.
 */
export function ConvSlide({ i: i0 = 0, j: j0 = 0 }: { i?: number; j?: number }) {
  const [i, setI] = useState(i0);
  const [j, setJ] = useState(j0);
  const out = conv2d(CONV_IMG, CONV_KERNEL);
  const win = [CONV_IMG[i]![j]!, CONV_IMG[i]![j + 1]!, CONV_IMG[i + 1]![j]!, CONV_IMG[i + 1]![j + 1]!];
  const v = out[i]![j]!;
  return (
    <figure className="viz">
      <svg viewBox={`0 0 ${CELL * 4 + 20} ${CELL * 4 + 20}`} role="img" aria-label={`Janela 2 por 2 na posição linha ${i + 1}, coluna ${j + 1}; saída ${v}`} className="viz-plane">
        <rect width={CELL * 4 + 20} height={CELL * 4 + 20} rx={16} fill="var(--viz-bg)" />
        {CONV_IMG.map((row, a) =>
          row.map((val, c) => (
            <g key={`${a}-${c}`}>
              <rect x={10 + c * CELL} y={10 + a * CELL} width={CELL} height={CELL} fill="none" stroke={COLORS.grid} />
              <text x={10 + c * CELL + CELL / 2} y={10 + a * CELL + CELL / 2 + 6} textAnchor="middle" fontSize={18} fontWeight={800} fill={COLORS.text}>{val}</text>
            </g>
          )),
        )}
        <rect x={10 + j * CELL} y={10 + i * CELL} width={CELL * 2} height={CELL * 2} fill={COLORS.orange} fillOpacity={0.18} stroke={COLORS.orange} strokeWidth={3} rx={6} />
      </svg>
      <div className="viz-sliders">
        <label>
          linha da janela = {i + 1}
          <input type="range" min={0} max={2} step={1} value={i} onChange={(ev) => setI(Number(ev.target.value))} aria-label="Linha da janela" />
        </label>
        <label>
          coluna da janela = {j + 1}
          <input type="range" min={0} max={2} step={1} value={j} onChange={(ev) => setJ(Number(ev.target.value))} aria-label="Coluna da janela" />
        </label>
      </div>
      <Readout>
        <Tex tex={String.raw`\text{núcleo}=\begin{pmatrix}1&0\\0&1\end{pmatrix},\quad \text{janela}=\begin{pmatrix}${win[0]}&${win[1]}\\${win[2]}&${win[3]}\end{pmatrix}`} />
        <Tex tex={String.raw`\text{saída}=${win[0]}\cdot1+${win[3]}\cdot1=${v}`} />
      </Readout>
      <figcaption>A saída em cada posição é a soma dos produtos entre a janela e o núcleo.</figcaption>
    </figure>
  );
}
