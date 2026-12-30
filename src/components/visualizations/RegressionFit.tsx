'use client';
import { useState } from 'react';
import { Tex } from '../math/Tex';
import { COLORS, Readout, fmt } from './svg';
import { mse, residuals } from '@/math/deeplearning';

/** Conjunto de dados do curso: y = 2x + 1 exato (x = 0, 1, 2, 3). */
export const FIT_DATA = { x: [0, 1, 2, 3], y: [1, 3, 5, 7] };

const W = 320;
const H = 240;
const PAD = 34;

/**
 * Reta ŷ = w x + b sobre quatro pontos. Os controles mudam w e b; os resíduos (segmentos verticais) e o MSE
 * se atualizam. Com w = 2 e b = 1 a reta passa por todos os pontos e o MSE é 0.
 */
export function RegressionFit({ w: w0 = 1, b: b0 = 1 }: { w?: number; b?: number }) {
  const [w, setW] = useState(w0);
  const [b, setB] = useState(b0);
  const { x, y } = FIT_DATA;
  const yhat = x.map((xi) => w * xi + b);
  const loss = mse(yhat, y);
  const e = residuals(yhat, y);
  const X = (v: number) => PAD + (v * (W - 2 * PAD)) / 3;
  const Y = (v: number) => H - PAD - (Math.max(-2, Math.min(10, v)) + 2) * ((H - 2 * PAD) / 12);
  return (
    <figure className="viz">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Quatro pontos e a reta com w = ${fmt(w)} e b = ${fmt(b)}; erro quadrático médio ${fmt(loss)}`} className="viz-plane">
        <rect width={W} height={H} rx={16} fill="var(--viz-bg)" />
        <line x1={PAD} y1={Y(0)} x2={W - PAD / 2} y2={Y(0)} stroke={COLORS.axis} />
        <line x1={X(0)} y1={PAD / 2} x2={X(0)} y2={H - PAD / 2} stroke={COLORS.axis} />
        <line x1={X(-0.3)} y1={Y(w * -0.3 + b)} x2={X(3.3)} y2={Y(w * 3.3 + b)} stroke={COLORS.blue} strokeWidth={3} />
        {x.map((xi, i) => (
          <g key={xi}>
            <line x1={X(xi)} y1={Y(y[i]!)} x2={X(xi)} y2={Y(yhat[i]!)} stroke={COLORS.red} strokeWidth={2.5} strokeDasharray="4 3" />
            <circle cx={X(xi)} cy={Y(y[i]!)} r={6} fill={COLORS.orange} />
          </g>
        ))}
        <text x={W - 70} y={24} fontSize={13} fontWeight={800} fill={COLORS.blue}>ŷ = wx + b</text>
      </svg>
      <div className="viz-sliders">
        <label>
          w = {fmt(w)}
          <input type="range" min={-1} max={4} step={0.5} value={w} onChange={(ev) => setW(Number(ev.target.value))} aria-label="Peso w" />
        </label>
        <label>
          b = {fmt(b)}
          <input type="range" min={-2} max={4} step={0.5} value={b} onChange={(ev) => setB(Number(ev.target.value))} aria-label="Viés b" />
        </label>
      </div>
      <Readout>
        <Tex tex={String.raw`e=\hat y-y=(${e.map(fmt).join(',\\ ')})`} />
        <Tex tex={String.raw`\mathrm{MSE}=${fmt(loss)}`} />
      </Readout>
      <figcaption>Os traços vermelhos são os resíduos; o MSE é a média dos seus quadrados.</figcaption>
    </figure>
  );
}
