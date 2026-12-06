'use client';
import type { ReactNode } from 'react';
import { dot3, spherePoint, type Vec3 } from '@/math/geometry';
import { Arrow, COLORS } from './svg';

const SIZE = 360;
const RADIUS = 150;
const AZ = (35 * Math.PI) / 180;
const EL = (28 * Math.PI) / 180;
/** Base da câmera: direita, cima e direção para o observador (projeção ortográfica). */
const RIGHT: Vec3 = [-Math.sin(AZ), Math.cos(AZ), 0];
const UP: Vec3 = [-Math.sin(EL) * Math.cos(AZ), -Math.sin(EL) * Math.sin(AZ), Math.cos(EL)];
const EYE: Vec3 = [Math.cos(EL) * Math.cos(AZ), Math.cos(EL) * Math.sin(AZ), Math.sin(EL)];

const project = (p: Vec3) => ({ x: SIZE / 2 + RADIUS * dot3(p, RIGHT), y: SIZE / 2 - RADIUS * dot3(p, UP), front: dot3(p, EYE) >= -1e-9 });

/** Curva sobre a esfera: contínua na face visível, tracejada na face oculta. */
export function SphereCurve({ points, color, width = 3 }: { points: Vec3[]; color: string; width?: number }) {
  const runs: { front: boolean; at: string[] }[] = [];
  for (const p of points) {
    const q = project(p);
    const at = `${q.x},${q.y}`;
    const last = runs[runs.length - 1];
    if (last && last.front === q.front) last.at.push(at);
    else runs.push({ front: q.front, at: last ? [last.at[last.at.length - 1]!, at] : [at] });
  }
  return (
    <>
      {runs.map((run, i) => (
        <polyline
          key={i}
          points={run.at.join(' ')}
          fill="none"
          stroke={color}
          strokeWidth={run.front ? width : Math.max(1, width - 1.5)}
          strokeDasharray={run.front ? undefined : '4 5'}
          opacity={run.front ? 1 : 0.45}
        />
      ))}
    </>
  );
}

/** Seta tangente de comprimento `scale`·|v| presa no ponto p da esfera. */
export function SphereArrow({ p, v, color, scale = 0.5, label, dashed }: { p: Vec3; v: Vec3; color: string; scale?: number; label?: string; dashed?: boolean }) {
  const a = project(p);
  const b = project([p[0] + scale * v[0], p[1] + scale * v[1], p[2] + scale * v[2]]);
  return <Arrow x1={a.x} y1={a.y} x2={b.x} y2={b.y} color={color} label={label} dashed={dashed} width={3.5} />;
}

export function SphereDot({ p, color }: { p: Vec3; color: string }) {
  const q = project(p);
  return <circle cx={q.x} cy={q.y} r={6} fill={color} opacity={q.front ? 1 : 0.4} />;
}

const samples = Array.from({ length: 73 }, (_, i) => i / 72);

/** Esfera unitária com paralelos e meridianos de 30 em 30 graus. */
export function SphereView({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label} className="viz-plane">
      <rect x={0} y={0} width={SIZE} height={SIZE} rx={16} fill="var(--viz-bg)" />
      <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke={COLORS.axis} strokeWidth={1.5} />
      {[30, 60, 90, 120, 150].map((t) => (
        <SphereCurve key={`t${t}`} points={samples.map((s) => spherePoint((t * Math.PI) / 180, 2 * Math.PI * s))} color={COLORS.old} width={t === 90 ? 2 : 1.2} />
      ))}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((f) => (
        <SphereCurve key={`f${f}`} points={samples.map((s) => spherePoint(Math.PI * s, (f * Math.PI) / 180))} color={COLORS.old} width={1.2} />
      ))}
      {children}
    </svg>
  );
}
