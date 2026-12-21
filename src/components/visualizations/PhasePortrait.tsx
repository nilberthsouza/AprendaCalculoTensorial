'use client';
import { useState } from 'react';
import { Tex } from '../math/Tex';
import { COLORS, Readout, fmt } from './svg';

const W = 360;
const H = 260;
const PAD = 30;

/** Pêndulo em unidades m = l = 1 e g = 10: H = p²/2 − 10 cos θ; a separatriz é E = 10. */
const G = 10;

/**
 * Retrato de fase (q, p). Oscilador (m = k = 1): H = (p² + q²)/2, curvas de nível circulares/elípticas.
 * Pêndulo (m = l = 1, g = 10): libração (E < 10), separatriz (E = 10) e rotação (E > 10).
 * O controle escolhe a energia E e destaca a curva correspondente.
 */
export function PhasePortrait({ system = 'oscillator', energy }: { system?: 'oscillator' | 'pendulum'; energy?: number }) {
  const osc = system === 'oscillator';
  const [E, setE] = useState(energy ?? (osc ? 2 : 5));
  const qMax = osc ? 4 : Math.PI;
  const pMax = osc ? 4 : 8;
  const X = (q: number) => W / 2 + (q * (W / 2 - PAD)) / qMax;
  const Y = (p: number) => H / 2 - (p * (H / 2 - PAD)) / pMax;
  const pt = (q: number, p: number) => `${X(q).toFixed(1)},${Y(p).toFixed(1)}`;

  /** Ramos superior e inferior (p = ±√(2(E − V(q)))) nos q em que E ≥ V(q). */
  const branch = (e: number, sign: 1 | -1): string => {
    const pts: string[] = [];
    const N = 240;
    for (let i = 0; i <= N; i++) {
      const q = -qMax + (2 * qMax * i) / N;
      const k = 2 * (e - (osc ? (q * q) / 2 : -G * Math.cos(q)));
      if (k >= 0) pts.push(pt(q, sign * Math.sqrt(k)));
    }
    return pts.join(' ');
  };
  const curve = (e: number, color: string, w: number, dash?: string, op = 1) =>
    osc ? (
      <ellipse key={`${e}-${color}`} cx={X(0)} cy={Y(0)} rx={Math.abs(X(Math.sqrt(2 * e)) - X(0))} ry={Math.abs(Y(Math.sqrt(2 * e)) - Y(0))} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} opacity={op} />
    ) : (
      <g key={`${e}-${color}`} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} opacity={op}>
        <polyline points={branch(e, 1)} />
        <polyline points={branch(e, -1)} />
      </g>
    );

  const levels = osc ? [0.5, 2, 4.5, 8] : [-6, -2, 4, 10, 16, 24];
  const minE = osc ? 0.5 : -G + 1;
  const maxE = osc ? 8 : 24;
  const kind = osc ? 'oscilação' : E < G - 1e-9 ? 'libração' : Math.abs(E - G) < 1e-9 ? 'separatriz' : 'rotação';

  return (
    <figure className="viz">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={osc ? `Retrato de fase do oscilador harmônico: elipse de energia ${fmt(E)}` : `Retrato de fase do pêndulo: energia ${fmt(E)} (${kind})`} className="viz-plane">
        <rect width={W} height={H} rx={16} fill="var(--viz-bg)" />
        <line x1={PAD / 2} y1={Y(0)} x2={W - PAD / 2} y2={Y(0)} stroke={COLORS.axis} />
        <line x1={X(0)} y1={PAD / 2} x2={X(0)} y2={H - PAD / 2} stroke={COLORS.axis} />
        <text x={W - PAD / 2 - 4} y={Y(0) - 6} fontSize={13} fill={COLORS.text} textAnchor="end" fontStyle="italic">{osc ? 'q' : 'θ'}</text>
        <text x={X(0) + 6} y={PAD / 2 + 8} fontSize={13} fill={COLORS.text} fontStyle="italic">{osc ? 'p' : 'p_θ'}</text>
        {!osc && (
          <>
            <text x={X(Math.PI)} y={Y(0) + 15} fontSize={11} fill={COLORS.text} textAnchor="end">π</text>
            <text x={X(-Math.PI)} y={Y(0) + 15} fontSize={11} fill={COLORS.text}>−π</text>
          </>
        )}
        {levels.map((l) => curve(l, COLORS.grid, 1.4, undefined, 0.9))}
        {!osc && curve(G, COLORS.red, 1.8, '6 4')}
        {curve(E, COLORS.blue, 3)}
        <circle cx={X(0)} cy={Y(0)} r={3} fill={COLORS.text} />
      </svg>
      <div className="viz-sliders">
        <label>
          E = {fmt(E)}
          <input type="range" min={minE} max={maxE} step={0.5} value={E} onChange={(e) => setE(Number(e.target.value))} aria-label="Energia E" />
        </label>
      </div>
      <Readout>
        {osc ? (
          <>
            <Tex tex={String.raw`H=\tfrac12p^2+\tfrac12q^2=${fmt(E)}`} />
            <Tex tex={String.raw`q_{\max}=p_{\max}=\sqrt{2E}=${fmt(Math.sqrt(2 * E))}`} />
          </>
        ) : (
          <>
            <Tex tex={String.raw`H=\tfrac12p_\theta^2-10\cos\theta=${fmt(E)}`} />
            <span>{kind}</span>
          </>
        )}
      </Readout>
      <figcaption>{osc ? 'Oscilador: cada energia é uma elipse (aqui, circunferência com m = k = 1).' : 'Pêndulo (m = l = 1, g = 10): a curva tracejada vermelha é a separatriz, E = mgl = 10.'}</figcaption>
    </figure>
  );
}
