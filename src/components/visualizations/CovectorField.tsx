'use client';
import { useState } from 'react';
import { levelSegments, lineIntegral } from '@/math/calculus';
import { CURVES, FORMS, type CurveName, type FormName } from '@/math/fields';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt, fmtVec, type Frame } from './svg';

const R = 4;
const FORM_NAMES = Object.keys(FORMS) as FormName[];
const CURVE_NAMES = Object.keys(CURVES) as CurveName[];
const LATTICE = [-3, -1.5, 0, 1.5, 3];

/** Níveis múltiplos de `step` que aparecem dentro do quadrado visível. */
function visibleLevels(f: (x: number, y: number) => number, step: number): number[] {
  const values: number[] = [];
  for (let x = -R; x <= R; x += 0.5) for (let y = -R; y <= R; y += 0.5) values.push(f(x, y));
  const first = Math.ceil(Math.min(...values) / step);
  const last = Math.floor(Math.max(...values) / step);
  return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * step);
}

/** Pilha local: linhas perpendiculares a (a, b), tanto mais próximas quanto maior o módulo. */
function LocalStack({ f, x, y, a, b }: { f: Frame; x: number; y: number; a: number; b: number }) {
  const m = Math.hypot(a, b);
  if (m < 1e-9) return <circle cx={f.X(x)} cy={f.Y(y)} r={3} fill={COLORS.purple} />;
  const n: [number, number] = [a / m, b / m];
  const spacing = 0.8 / m;
  // Meia largura de 0,65: ao menos 3 linhas a partir de |α| = 1,5, sem invadir a pilha vizinha.
  const count = Math.floor(0.65 / spacing);
  return (
    <g>
      {Array.from({ length: 2 * count + 1 }, (_, i) => (i - count) * spacing).map((d) => (
        <line
          key={d}
          x1={f.X(x + d * n[0] - 0.5 * n[1])}
          y1={f.Y(y + d * n[1] + 0.5 * n[0])}
          x2={f.X(x + d * n[0] + 0.5 * n[1])}
          y2={f.Y(y + d * n[1] - 0.5 * n[0])}
          stroke={COLORS.purple}
          strokeWidth={1.5}
        />
      ))}
      <Arrow x1={f.X(x)} y1={f.Y(y)} x2={f.X(x + 0.45 * n[0])} y2={f.Y(y + 0.45 * n[1])} color={COLORS.orange} width={2} />
    </g>
  );
}

/**
 * Campo de covetores no plano e integral ao longo de uma curva.
 * Formas exatas aparecem como curvas de nível do potencial; as demais, como pilhas locais.
 * No modo estático (exercícios) o valor da integral não é escrito.
 */
export function CovectorField({ form: form0 = 'dr2', curve: curve0, interactive = true }: { form?: FormName; curve?: CurveName; interactive?: boolean }) {
  const [formName, setForm] = useState<FormName>(form0);
  const [curveName, setCurve] = useState<CurveName | undefined>(curve0 ?? (interactive ? 'segment' : undefined));
  const [t, setT] = useState(1);
  const form = FORMS[formName];
  const curve = curveName ? CURVES[curveName] : null;
  const points = curve ? Array.from({ length: 65 }, (_, i) => curve.curve((i / 64) * t)) : [];
  const end = curve ? curve.curve(t) : null;
  const integral = curve ? lineIntegral(form.alpha, curve.curve, 0, t) : 0;
  const label = `Campo de covetores ${form.label}${curve ? ` com a curva: ${curve.label}` : ''}${interactive && curve ? `; integral até aqui ${fmt(integral)}` : ''}`;
  return (
    <figure className="viz">
      <Plane R={R} label={label} grid={false}>
        {(f) => (
          <>
            {form.potential
              ? visibleLevels(form.potential, form.step).flatMap((c) =>
                  levelSegments(form.potential!, c, R).map(([x1, y1, x2, y2], i) => (
                    <line key={`${c}-${i}`} x1={f.X(x1)} y1={f.Y(y1)} x2={f.X(x2)} y2={f.Y(y2)} stroke={COLORS.purple} strokeWidth={1.3} opacity={0.8} />
                  )),
                )
              : LATTICE.flatMap((x) =>
                  LATTICE.map((y) => {
                    const [a, b] = form.alpha(x, y);
                    return <LocalStack key={`${x},${y}`} f={f} x={x} y={y} a={a} b={b} />;
                  }),
                )}
            {curve && end && (
              <>
                <polyline points={points.map(([x, y]) => `${f.X(x)},${f.Y(y)}`).join(' ')} fill="none" stroke={COLORS.green} strokeWidth={5} strokeLinecap="round" />
                <circle cx={f.X(curve.curve(0)[0])} cy={f.Y(curve.curve(0)[1])} r={6} fill={COLORS.blue} />
                <circle cx={f.X(end[0])} cy={f.Y(end[1])} r={6} fill={COLORS.green} />
              </>
            )}
          </>
        )}
      </Plane>
      {interactive && (
        <>
          <Presets label="Escolher forma" items={FORM_NAMES.map((n) => ({ name: FORMS[n].label, value: n }))} current={(n) => n === formName} onPick={setForm} />
          <Presets label="Escolher curva" items={CURVE_NAMES.map((n) => ({ name: CURVES[n].label, value: n }))} current={(n) => n === curveName} onPick={setCurve} />
          <div className="viz-sliders">
            <label>
              t = {fmt(t)}
              <input type="range" min={0} max={1} step={0.05} value={t} onChange={(e) => setT(Number(e.target.value))} aria-label="Quanto da curva já foi percorrido" />
            </label>
          </div>
        </>
      )}
      <Readout>
        <Tex tex={String.raw`\alpha = ${form.tex}`} />
        {interactive && curve && end && (
          <>
            <Tex tex={String.raw`\int_{\gamma}\alpha = ${fmt(integral)}`} />
            {form.potential ? (
              <Tex tex={String.raw`f(\gamma(t)) - f(\gamma(0)) = ${fmt(form.potential(end[0], end[1]) - form.potential(...curve.curve(0)))}`} />
            ) : (
              <span>Esta forma não é o diferencial de uma função: o valor depende do caminho.</span>
            )}
            <span>Ponto atual: {fmtVec(end)}</span>
          </>
        )}
      </Readout>
      <figcaption>
        {form.potential
          ? `Linhas: valores de f espaçados de ${form.step}. A integral é o número de linhas cruzadas (com sinal) vezes ${form.step}.`
          : 'Pilhas locais: linhas mais próximas = covetor maior; a seta laranja aponta para onde ele conta positivo.'}
      </figcaption>
    </figure>
  );
}
