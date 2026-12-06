'use client';
import { useState } from 'react';
import type { Vec } from '@/math/linalg';
import { Tex } from '../math/Tex';
import { COLORS, Readout, fmt } from './svg';

/** Modelo de área: altura da linha ∝ |vⁱ|, largura da coluna ∝ |wʲ|; a área da célula é vⁱwʲ. */
export function TensorGrid({ v: v0 = [2, 1], w: w0 = [1, 3], interactive = true }: { v?: Vec; w?: Vec; interactive?: boolean }) {
  const [v, setV] = useState<Vec>(v0);
  const [w, setW] = useState<Vec>(w0);
  const W = 360;
  const pad = 56;
  const unit = Math.min((W - pad - 10) / (w.reduce((s, x) => s + Math.abs(x), 0) || 1), (W - pad - 10) / (v.reduce((s, x) => s + Math.abs(x), 0) || 1), 60);
  const colX: number[] = [];
  let x = pad;
  for (const wj of w) {
    colX.push(x);
    x += Math.max(Math.abs(wj), 0.35) * unit;
  }
  const rowY: number[] = [];
  let y = pad;
  for (const vi of v) {
    rowY.push(y);
    y += Math.max(Math.abs(vi), 0.35) * unit;
  }
  const H = Math.max(y + 10, 160);
  const Wd = Math.max(x + 10, 200);
  const palette = [COLORS.blue, COLORS.orange, COLORS.green, COLORS.purple];
  const set = (arr: Vec, i: number, val: number, setter: (v: Vec) => void) => setter(arr.map((q, k) => (k === i ? val : q)));
  return (
    <figure className="viz">
      <svg viewBox={`0 0 ${Wd} ${H}`} role="img" aria-label={`Grade do produto tensorial de ${v.join(',')} com ${w.join(',')}`} className="viz-plane" style={{ maxWidth: 420 }}>
        <rect width={Wd} height={H} rx={16} fill="var(--viz-bg)" />
        {w.map((wj, j) => (
          <text key={`w${j}`} x={colX[j]! + (Math.max(Math.abs(wj), 0.35) * unit) / 2} y={pad - 12} textAnchor="middle" fontWeight={800} fontSize={14} fill={COLORS.text} fontFamily="var(--font-mono)">
            w{j + 1}={fmt(wj)}
          </text>
        ))}
        {v.map((vi, i) => (
          <text key={`v${i}`} x={pad - 8} y={rowY[i]! + (Math.max(Math.abs(vi), 0.35) * unit) / 2 + 5} textAnchor="end" fontWeight={800} fontSize={14} fill={COLORS.text} fontFamily="var(--font-mono)">
            v{i + 1}={fmt(vi)}
          </text>
        ))}
        {v.map((vi, i) =>
          w.map((wj, j) => {
            const cw = Math.max(Math.abs(wj), 0.35) * unit;
            const ch = Math.max(Math.abs(vi), 0.35) * unit;
            const neg = vi * wj < 0;
            return (
              <g key={`${i}-${j}`}>
                <rect x={colX[j]} y={rowY[i]} width={cw} height={ch} fill={palette[(i * 2 + j) % 4]} opacity={neg ? 0.35 : 0.8} stroke="var(--surface)" strokeWidth={3} rx={6} />
                <text x={colX[j]! + cw / 2} y={rowY[i]! + ch / 2 + 6} textAnchor="middle" fontWeight={900} fontSize={18} fill="#fff" fontFamily="var(--font-mono)">
                  {fmt(vi * wj)}
                </text>
              </g>
            );
          }),
        )}
      </svg>
      {interactive && (
        <div className="viz-sliders">
          {[...v.map((x, i) => ({ k: `v${i}`, label: `v${i + 1}`, val: x, set: (n: number) => set(v, i, n, setV) })), ...w.map((x, j) => ({ k: `w${j}`, label: `w${j + 1}`, val: x, set: (n: number) => set(w, j, n, setW) }))].map((s) => (
            <label key={s.k}>
              {s.label} = {s.val}
              <input type="range" min={-4} max={4} step={1} value={s.val} onChange={(e) => s.set(Number(e.target.value))} aria-label={`Componente ${s.label}`} />
            </label>
          ))}
        </div>
      )}
      <Readout>
        <Tex tex={String.raw`(\vec v\otimes\vec w)^{ij} = v^i w^j`} />
        <span>Área da célula (i, j) = vⁱ·wʲ. Cores claras indicam sinal negativo.</span>
      </Readout>
    </figure>
  );
}
