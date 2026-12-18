'use client';
import { useState } from 'react';
import { cyclicSubgroup, gcd } from '@/math/groups';
import { Tex } from '../math/Tex';
import { COLORS, Readout } from './svg';

/** Relógio de ℤₙ: os múltiplos de g formam o subgrupo ⟨g⟩, ligados na ordem em que são visitados. */
export function CyclicClock({ n: n0 = 12, g: g0 = 3, interactive = true }: { n?: number; g?: number; interactive?: boolean }) {
  const [n, setN] = useState(n0);
  const [g, setG] = useState(Math.min(g0, n0 - 1));
  const gg = Math.min(g, n - 1);
  const orbit = cyclicSubgroup(n, gg);
  const S = 300;
  const R = 110;
  const pos = (k: number) => [S / 2 + R * Math.sin((2 * Math.PI * k) / n), S / 2 - R * Math.cos((2 * Math.PI * k) / n)] as const;
  const inSub = new Set(orbit);
  const path = [...orbit, 0].map((k) => pos(k).join(',')).join(' ');
  return (
    <figure className="viz">
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`Relógio de Z_${n}: saltos de ${interactive ? gg : 'g'} visitam ${interactive ? orbit.length : 'alguns'} dos ${n} pontos`} className="viz-plane">
        <rect width={S} height={S} rx={16} fill="var(--viz-bg)" />
        {interactive && <polyline points={path} fill="none" stroke={COLORS.purple} strokeWidth={2.5} strokeLinejoin="round" opacity={0.7} />}
        {Array.from({ length: n }, (_, k) => {
          const [x, y] = pos(k);
          const on = interactive && inSub.has(k);
          return (
            <g key={k}>
              <circle cx={x} cy={y} r={14} fill={on ? COLORS.purple : 'var(--surface)'} stroke={on ? COLORS.purple : COLORS.axis} strokeWidth={2} />
              <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={800} fill={on ? '#fff' : COLORS.text} fontFamily="var(--font-mono)">
                {k}
              </text>
            </g>
          );
        })}
      </svg>
      {interactive && (
        <div className="viz-sliders">
          <label>
            n = {n}
            <input type="range" min={4} max={16} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Tamanho n do relógio" />
          </label>
          <label>
            g = {gg}
            <input type="range" min={1} max={n - 1} step={1} value={gg} onChange={(e) => setG(Number(e.target.value))} aria-label="Salto g" />
          </label>
        </div>
      )}
      <Readout>
        {interactive ? (
          <>
            <Tex tex={String.raw`\langle ${gg}\rangle=\{${orbit.join(',\\,')}\}\subset\mathbb Z_{${n}}`} />
            <Tex tex={String.raw`|\langle g\rangle|=\dfrac{n}{\gcd(n,g)}=\dfrac{${n}}{${gcd(n, gg)}}=${orbit.length}`} />
          </>
        ) : (
          <Tex tex={String.raw`\mathbb Z_{${n}}=\{0,1,\dots,${n - 1}\}\ \text{com soma módulo }${n}`} />
        )}
      </Readout>
      {interactive && <figcaption>Mude n e o salto g: o número de pontos roxos é a ordem de g.</figcaption>}
    </figure>
  );
}
