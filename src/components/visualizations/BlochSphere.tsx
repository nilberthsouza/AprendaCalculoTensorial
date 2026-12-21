'use client';
import { useState } from 'react';
import { Tex } from '../math/Tex';
import { COLORS, Readout } from './svg';

/** Esfera de Bloch (projeção oblíqua): um estado puro de qubit com ângulos θ (polar) e φ (azimutal), eixos x, y, z e os polos |0⟩, |1⟩. */
export function BlochSphere({ theta: t0 = Math.PI / 3, phi: p0 = Math.PI / 4, interactive = true }: { theta?: number; phi?: number; interactive?: boolean }) {
  const [thD, setThD] = useState(Math.round((t0 * 180) / Math.PI));
  const [phD, setPhD] = useState(Math.round((p0 * 180) / Math.PI));
  const th = (thD * Math.PI) / 180;
  const ph = (phD * Math.PI) / 180;
  const S = 300;
  const R = 105;
  const C = S / 2;
  // x aponta para o observador (esquerda/baixo), y para a direita, z para cima.
  const P = (x: number, y: number, z: number) => [C + R * (y - 0.38 * x), C - R * (0.95 * z - 0.26 * x)] as const;
  const x = Math.sin(th) * Math.cos(ph);
  const y = Math.sin(th) * Math.sin(ph);
  const z = Math.cos(th);
  const [px, py] = P(x, y, z);
  const [fx, fy] = P(x, y, 0);
  const equator = Array.from({ length: 73 }, (_, k) => P(Math.cos((k * Math.PI) / 36), Math.sin((k * Math.PI) / 36), 0).join(',')).join(' ');
  const axis = (a: [number, number, number], label: string) => {
    const [ax, ay] = P(...a);
    const [lx, ly] = P(a[0] * 1.2, a[1] * 1.2, a[2] * 1.2);
    return (
      <g key={label}>
        <line x1={C} y1={C} x2={ax} y2={ay} stroke={COLORS.axis} strokeWidth={1.2} />
        <text x={lx} y={ly + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={COLORS.text}>
          {label}
        </text>
      </g>
    );
  };
  const r2 = (v: number) => (Math.abs(v) < 5e-4 ? 0 : Math.round(v * 100) / 100);
  return (
    <figure className="viz">
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`Esfera de Bloch com o estado em θ = ${thD}°, φ = ${phD}°: coordenadas (${r2(x)}, ${r2(y)}, ${r2(z)})`} className="viz-plane">
        <rect width={S} height={S} rx={16} fill="var(--viz-bg)" />
        <circle cx={C} cy={C} r={R} fill="none" stroke={COLORS.axis} strokeWidth={1.6} />
        <polyline points={equator} fill="none" stroke={COLORS.grid} strokeWidth={1.4} strokeDasharray="4 3" />
        {axis([1, 0, 0], 'x')}
        {axis([0, 1, 0], 'y')}
        {axis([0, 0, 1], '|0⟩')}
        <text x={C} y={C + R + 18} textAnchor="middle" fontSize={12} fontWeight={700} fill={COLORS.text}>
          |1⟩
        </text>
        <line x1={C} y1={C} x2={fx} y2={fy} stroke={COLORS.grid} strokeWidth={1.4} strokeDasharray="3 3" />
        <line x1={fx} y1={fy} x2={px} y2={py} stroke={COLORS.grid} strokeWidth={1.4} strokeDasharray="3 3" />
        <line x1={C} y1={C} x2={px} y2={py} stroke={COLORS.orange} strokeWidth={3} strokeLinecap="round" />
        <circle cx={px} cy={py} r={6} fill={COLORS.orange} />
      </svg>
      {interactive && (
        <div className="viz-sliders">
          <label>
            θ = {thD}°
            <input type="range" min={0} max={180} step={15} value={thD} onChange={(e) => setThD(Number(e.target.value))} aria-label="Ângulo polar theta" />
          </label>
          <label>
            φ = {phD}°
            <input type="range" min={0} max={345} step={15} value={phD} onChange={(e) => setPhD(Number(e.target.value))} aria-label="Ângulo azimutal phi" />
          </label>
        </div>
      )}
      <Readout>
        <Tex tex={String.raw`(x,y,z)=(${r2(x)},\ ${r2(y)},\ ${r2(z)})`} />
        <Tex tex={String.raw`P(0)=\cos^2\tfrac{\theta}{2}=${r2(Math.cos(th / 2) ** 2)}`} />
      </Readout>
      {interactive && <figcaption>θ desce do polo |0⟩ (norte) ao |1⟩ (sul); φ gira em torno do eixo vertical.</figcaption>}
    </figure>
  );
}
