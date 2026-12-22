'use client';
import { useState } from 'react';
import { Tex } from '../math/Tex';
import { COLORS, Arrow, fmt } from './svg';

const G = 10;
const two = (x: number) => fmt(Math.round(x * 100) / 100 + 0);

/**
 * O mesmo pêndulo (m = 1 kg, l = 1 m, g = 10) descrito por Newton (forças) e por Lagrange (energias).
 * O aluno muda o ângulo e a velocidade angular e vê os números dos dois lados — com a mesma aceleração.
 */
export function PendulumCompare({ angle = 30, speed = 2 }: { angle?: number; speed?: number }) {
  const [deg, setDeg] = useState(angle);
  const [w, setW] = useState(speed);
  const th = (deg * Math.PI) / 180;
  const sin = Math.sin(th);
  const cos = Math.cos(th);
  const acc = -G * sin;
  const S = 300;
  const L = 150;
  const O = [S / 2, 40] as const;
  const bob = [O[0] + L * sin, O[1] + L * cos] as const;

  return (
    <figure className="viz">
      <svg viewBox={`0 0 ${S} 270`} role="img" aria-label={`Pêndulo a ${deg} graus, com o peso e a tensão desenhados`} className="viz-plane">
        <rect width={S} height={270} rx={16} fill="var(--viz-bg)" />
        <line x1={O[0]} y1={O[1]} x2={O[0]} y2={O[1] + L + 10} stroke={COLORS.axis} strokeDasharray="4 4" />
        <line x1={O[0]} y1={O[1]} x2={bob[0]} y2={bob[1]} stroke={COLORS.text} strokeWidth={2.5} />
        <circle cx={O[0]} cy={O[1]} r={4} fill={COLORS.text} />
        <Arrow x1={bob[0]} y1={bob[1]} x2={bob[0]} y2={bob[1] + 55} color={COLORS.red} />
        <Arrow x1={bob[0]} y1={bob[1]} x2={bob[0] - 55 * sin} y2={bob[1] - 55 * cos} color={COLORS.blue} />
        <circle cx={bob[0]} cy={bob[1]} r={12} fill={COLORS.orange} />
        <text x={bob[0] + 8} y={bob[1] + 52} fontSize={13} fontWeight={800} fill={COLORS.red}>peso</text>
        <text x={bob[0] - 55 * sin + 8} y={bob[1] - 55 * cos} fontSize={13} fontWeight={800} fill={COLORS.blue}>tensão</text>
        <text x={O[0] + 8} y={O[1] + 40} fontSize={15} fontStyle="italic" fill={COLORS.text}>θ</text>
      </svg>
      <div className="viz-sliders">
        <label>
          ângulo θ = {deg}°
          <input type="range" min={-90} max={90} step={5} value={deg} onChange={(e) => setDeg(Number(e.target.value))} aria-label="Ângulo do pêndulo" />
        </label>
        <label>
          velocidade θ̇ = {two(w)} rad/s
          <input type="range" min={-4} max={4} step={0.5} value={w} onChange={(e) => setW(Number(e.target.value))} aria-label="Velocidade angular" />
        </label>
      </div>
      <div className="compare-cols">
        <section className="compare-col" aria-label="Newton">
          <h3>Newton: forças</h3>
          <Tex tex={String.raw`\text{peso}=mg=10\ \text{N}`} />
          <Tex tex={String.raw`\text{tensão}=mg\cos\theta+ml\dot\theta^2=${two(G * cos + w * w)}\ \text{N}`} />
          <Tex tex={String.raw`ml\ddot\theta=-mg\sin\theta`} />
        </section>
        <section className="compare-col" aria-label="Lagrange">
          <h3>Lagrange: energias</h3>
          <Tex tex={String.raw`T=\tfrac12ml^2\dot\theta^2=${two(0.5 * w * w)}\ \text{J}`} />
          <Tex tex={String.raw`V=-mgl\cos\theta=${two(-G * cos)}\ \text{J}`} />
          <Tex tex={String.raw`L=T-V=${two(0.5 * w * w + G * cos)}\ \text{J}`} />
        </section>
      </div>
      <p className="compare-same">
        <Tex tex={String.raw`\text{Os dois dão: }\ddot\theta=-\tfrac gl\sin\theta=${two(acc)}\ \text{rad/s}^2`} />
      </p>
      <figcaption>Mexa nos controles: a tensão só existe no lado de Newton, e a aceleração é a mesma nos dois.</figcaption>
    </figure>
  );
}
