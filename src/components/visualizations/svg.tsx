'use client';
import { useRef, type ReactNode, type PointerEvent } from 'react';

export const COLORS = {
  grid: 'var(--viz-grid)',
  axis: 'var(--viz-axis)',
  old: 'var(--viz-old)',
  blue: 'var(--blue)',
  orange: 'var(--orange)',
  green: 'var(--green)',
  purple: 'var(--purple)',
  red: 'var(--red)',
  text: 'var(--text)',
};

export interface Frame {
  /** mundo → tela */
  X: (x: number) => number;
  Y: (y: number) => number;
  /** metade do lado do domínio visível */
  R: number;
  size: number;
}

/** Plano cartesiano com grade, eixos e arraste opcional (coordenadas de mundo, encaixadas em `snap`). */
export function Plane({
  R = 4,
  size = 360,
  label,
  onDrag,
  snap = 0.5,
  grid = true,
  children,
}: {
  R?: number;
  size?: number;
  label: string;
  onDrag?: (x: number, y: number) => void;
  snap?: number;
  grid?: boolean;
  children: (f: Frame) => ReactNode;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const k = size / (2 * R);
  const f: Frame = { X: (x) => size / 2 + x * k, Y: (y) => size / 2 - y * k, R, size };

  const toWorld = (e: PointerEvent<SVGSVGElement>) => {
    const rect = ref.current!.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * size;
    const py = ((e.clientY - rect.top) / rect.height) * size;
    const wx = (px - size / 2) / k;
    const wy = -(py - size / 2) / k;
    const s = (n: number) => Math.max(-R, Math.min(R, Math.round(n / snap) * snap));
    return [s(wx), s(wy)] as const;
  };
  const handlers = onDrag
    ? {
        onPointerDown: (e: PointerEvent<SVGSVGElement>) => {
          dragging.current = true;
          (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
          onDrag(...toWorld(e));
        },
        onPointerMove: (e: PointerEvent<SVGSVGElement>) => {
          if (dragging.current) onDrag(...toWorld(e));
        },
        onPointerUp: () => {
          dragging.current = false;
        },
        onPointerCancel: () => {
          dragging.current = false;
        },
      }
    : {};

  const ticks = Array.from({ length: 2 * R + 1 }, (_, i) => i - R);
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      className="viz-plane"
      style={{ touchAction: onDrag ? 'none' : 'auto', cursor: onDrag ? 'crosshair' : 'default' }}
      {...handlers}
    >
      <rect x={0} y={0} width={size} height={size} rx={16} fill="var(--viz-bg)" />
      {grid &&
        ticks.map((t) => (
          <g key={t}>
            <line x1={f.X(t)} y1={0} x2={f.X(t)} y2={size} stroke={COLORS.grid} strokeWidth={1} />
            <line x1={0} y1={f.Y(t)} x2={size} y2={f.Y(t)} stroke={COLORS.grid} strokeWidth={1} />
          </g>
        ))}
      <line x1={0} y1={f.Y(0)} x2={size} y2={f.Y(0)} stroke={COLORS.axis} strokeWidth={1.5} />
      <line x1={f.X(0)} y1={0} x2={f.X(0)} y2={size} stroke={COLORS.axis} strokeWidth={1.5} />
      {children(f)}
    </svg>
  );
}

/** Seta com ponta triangular, em coordenadas de tela. */
export function Arrow({
  x1,
  y1,
  x2,
  y2,
  color,
  width = 3,
  dashed,
  label,
  labelDx = 8,
  labelDy = -8,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width?: number;
  dashed?: boolean;
  label?: string;
  labelDx?: number;
  labelDy?: number;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return <circle cx={x1} cy={y1} r={3} fill={color} />;
  const ux = dx / len;
  const uy = dy / len;
  const h = Math.min(11, len * 0.45);
  const bx = x2 - ux * h;
  const by = y2 - uy * h;
  const p = `${x2},${y2} ${bx - uy * h * 0.5},${by + ux * h * 0.5} ${bx + uy * h * 0.5},${by - ux * h * 0.5}`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '6 5' : undefined} />
      <polygon points={p} fill={color} />
      {label && (
        <text x={x2 + labelDx} y={y2 + labelDy} fill={color} fontSize={13} fontWeight={800} fontFamily="var(--font-mono)">
          {label}
        </text>
      )}
    </g>
  );
}

/** Leitura numérica sob a figura (anunciada por leitores de tela). */
export function Readout({ children }: { children: ReactNode }) {
  return (
    <div className="viz-readout" aria-live="polite">
      {children}
    </div>
  );
}

export function Presets<T>({ items, current, onPick, label }: { items: { name: string; value: T }[]; current: (v: T) => boolean; onPick: (v: T) => void; label: string }) {
  return (
    <div className="viz-presets" role="group" aria-label={label}>
      {items.map((it) => (
        <button key={it.name} type="button" className={`chip ${current(it.value) ? 'chip-on' : ''}`} aria-pressed={current(it.value)} onClick={() => onPick(it.value)}>
          {it.name}
        </button>
      ))}
    </div>
  );
}

export const fmt = (n: number): string => {
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
};
export const fmtVec = (v: number[]): string => `(${v.map(fmt).join(', ')})`;
