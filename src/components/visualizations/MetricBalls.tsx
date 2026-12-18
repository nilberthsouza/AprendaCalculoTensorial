'use client';
import { useState } from 'react';
import { METRIC_FUNCTIONS, inOpenBall, type PlaneMetricName } from '@/math/metric-spaces';
import { Tex } from '../math/Tex';
import { COLORS, Plane, Presets, Readout, fmt, type Frame } from './svg';

const LABEL: Record<PlaneMetricName, string> = { euclid: 'Euclidiana d₂', taxi: 'Táxi d₁', max: 'Máximo d∞' };
const TEX: Record<PlaneMetricName, string> = {
  euclid: String.raw`d_2(x,y)=\sqrt{(x_1-y_1)^2+(x_2-y_2)^2}`,
  taxi: String.raw`d_1(x,y)=|x_1-y_1|+|x_2-y_2|`,
  max: String.raw`d_\infty(x,y)=\max\{|x_1-y_1|,\,|x_2-y_2|\}`,
};
const COLOR: Record<PlaneMetricName, string> = { euclid: COLORS.blue, taxi: COLORS.orange, max: COLORS.purple };

/** Contorno da bola de centro c e raio r (em coordenadas de mundo) para a métrica escolhida, como elemento SVG. */
function BallShape({ f, metric, c, r, color, filled = true, dashed }: { f: Frame; metric: PlaneMetricName; c: [number, number]; r: number; color: string; filled?: boolean; dashed?: boolean }) {
  const common = { fill: filled ? color : 'none', fillOpacity: filled ? 0.16 : 0, stroke: color, strokeWidth: 2.5, strokeDasharray: dashed ? '7 5' : undefined };
  const [cx, cy] = [f.X(c[0]), f.Y(c[1])];
  const k = f.X(1) - f.X(0);
  if (metric === 'euclid') return <circle cx={cx} cy={cy} r={r * k} {...common} />;
  if (metric === 'taxi') return <polygon points={`${cx + r * k},${cy} ${cx},${cy - r * k} ${cx - r * k},${cy} ${cx},${cy + r * k}`} {...common} />;
  return <rect x={cx - r * k} y={cy - r * k} width={2 * r * k} height={2 * r * k} {...common} />;
}

/**
 * Bolas no plano ℝ² para três métricas. Modo `compare` sobrepõe as três bolas de mesmo raio
 * (d₁ ⊂ d₂ ⊂ d∞); o modo normal permite arrastar o ponto de teste e ver se está na bola aberta.
 * Em `interactive={false}` só se desenha a figura (sem a leitura de pertencimento).
 */
export function MetricBalls({
  metric: m0 = 'euclid',
  r: r0 = 2,
  c = [0, 0],
  p: p0 = [1, 1],
  compare = false,
  interactive = true,
}: {
  metric?: PlaneMetricName;
  r?: number;
  c?: [number, number];
  p?: [number, number];
  compare?: boolean;
  interactive?: boolean;
}) {
  const [metric, setMetric] = useState<PlaneMetricName>(m0);
  const [r, setR] = useState(r0);
  const [p, setP] = useState<[number, number]>(p0);
  const d = METRIC_FUNCTIONS[metric];
  const dist = d(c, p);
  const inside = inOpenBall(d, c, r, p);
  const names = Object.keys(LABEL) as PlaneMetricName[];

  const label = compare
    ? `Bolas de raio ${fmt(r)} centradas em (${fmt(c[0])}, ${fmt(c[1])}) nas três métricas: o losango d₁ dentro do círculo d₂ dentro do quadrado d∞`
    : `Bola aberta de raio ${fmt(r)} centrada em (${fmt(c[0])}, ${fmt(c[1])}) na métrica ${LABEL[metric]}${interactive ? '; arraste o ponto de teste' : ''}`;

  return (
    <figure className="viz">
      <Plane R={4} size={360} label={label} onDrag={interactive && !compare ? (x, y) => setP([x, y]) : undefined}>
        {(f) => (
          <>
            {compare ? (
              <>
                <BallShape f={f} metric="max" c={c} r={r} color={COLOR.max} />
                <BallShape f={f} metric="euclid" c={c} r={r} color={COLOR.euclid} />
                <BallShape f={f} metric="taxi" c={c} r={r} color={COLOR.taxi} />
              </>
            ) : (
              <BallShape f={f} metric={metric} c={c} r={r} color={COLOR[metric]} />
            )}
            <circle cx={f.X(c[0])} cy={f.Y(c[1])} r={5} fill={COLORS.text} />
            <text x={f.X(c[0]) + 8} y={f.Y(c[1]) + 18} fontSize={13} fontWeight={800} fill={COLORS.text} fontFamily="var(--font-mono)">
              c
            </text>
            {interactive && !compare && (
              <>
                <circle cx={f.X(p[0])} cy={f.Y(p[1])} r={7} fill={inside ? COLORS.green : COLORS.red} stroke="var(--surface)" strokeWidth={2} />
                <text x={f.X(p[0]) + 10} y={f.Y(p[1]) - 8} fontSize={13} fontWeight={800} fill={COLORS.text} fontFamily="var(--font-mono)">
                  p
                </text>
              </>
            )}
          </>
        )}
      </Plane>
      {interactive && !compare && <Presets label="Escolher métrica" items={names.map((n) => ({ name: LABEL[n], value: n }))} current={(n) => n === metric} onPick={setMetric} />}
      {interactive && (
        <div className="viz-sliders">
          <label>
            raio r = {fmt(r)}
            <input type="range" min={0.5} max={3.5} step={0.5} value={r} onChange={(e) => setR(Number(e.target.value))} aria-label="Raio da bola" />
          </label>
        </div>
      )}
      <Readout>
        {compare ? (
          <>
            <Tex tex={String.raw`B_1(c,r)\subset B_2(c,r)\subset B_\infty(c,r)`} />
            <span>Mesmo raio r = {fmt(r)}: o losango, o círculo e o quadrado.</span>
          </>
        ) : interactive ? (
          <>
            <Tex tex={TEX[metric]} />
            <Tex tex={String.raw`d(c,p)=${fmt(dist)}\ ${inside ? '<' : '\\ge'}\ r=${fmt(r)}\ \Rightarrow\ p\ ${inside ? '\\in' : '\\notin'}\ B(c,r)`} />
          </>
        ) : (
          <Tex tex={TEX[metric]} />
        )}
      </Readout>
      {interactive && !compare && <figcaption>Arraste o ponto p. Verde = dentro da bola aberta; vermelho = fora (a borda não pertence à bola aberta).</figcaption>}
    </figure>
  );
}
