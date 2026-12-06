'use client';
import { useState } from 'react';
import { arcLength, sphereBasis, spherePoint, sphereMetric } from '@/math/geometry';
import type { Point } from '@/math/calculus';
import { Tex } from '../math/Tex';
import { COLORS, Presets, Readout, fmt } from './svg';
import { SphereArrow, SphereCurve, SphereDot, SphereView } from './sphere';

export type SphereCurveName = 'parallel' | 'meridian' | 'diagonal';
const rad = (d: number) => (d * Math.PI) / 180;

/** As três curvas terminam no ponto escolhido (θ, φ). */
const CURVES: Record<SphereCurveName, { label: string; curve: (theta: number, phi: number) => (t: number) => Point }> = {
  parallel: { label: 'ao longo do paralelo', curve: (theta, phi) => (t) => [theta, t * phi] },
  meridian: { label: 'ao longo do meridiano', curve: (theta, phi) => (t) => [t * theta, phi] },
  diagonal: { label: 'variando θ e φ juntos', curve: (theta, phi) => (t) => [t * theta, t * phi] },
};
const NAMES = Object.keys(CURVES) as SphereCurveName[];

/**
 * Esfera unitária: base coordenada no ponto, métrica induzida e comprimento de uma curva.
 * No modo estático (exercícios) a métrica e o comprimento não são escritos.
 */
export function SphereMetric({ theta: theta0 = 60, phi: phi0 = 60, curve: curve0 = 'parallel', interactive = true }: { theta?: number; phi?: number; curve?: SphereCurveName; interactive?: boolean }) {
  const [theta, setTheta] = useState(theta0);
  const [phi, setPhi] = useState(phi0);
  const [name, setName] = useState<SphereCurveName>(curve0);
  const curve = CURVES[name].curve(rad(theta), rad(phi));
  const length = arcLength(sphereMetric(), curve, 0, 1);
  const p = spherePoint(rad(theta), rad(phi));
  const { etheta, ephi } = sphereBasis(rad(theta), rad(phi));
  const points = Array.from({ length: 65 }, (_, i) => spherePoint(...curve(i / 64)));
  const s2 = Math.sin(rad(theta)) ** 2;
  return (
    <figure className="viz">
      <SphereView label={`Esfera unitária com o ponto θ = ${theta} graus, φ = ${phi} graus e uma curva ${CURVES[name].label}${interactive ? `, de comprimento ${fmt(length)}` : ''}`}>
        <SphereCurve points={points} color={COLORS.green} width={5} />
        <SphereArrow p={p} v={etheta} color={COLORS.orange} label="e_θ" />
        <SphereArrow p={p} v={ephi} color={COLORS.purple} label="e_φ" />
        <SphereDot p={p} color={COLORS.blue} />
      </SphereView>
      {interactive && (
        <>
          <Presets label="Escolher curva" items={NAMES.map((n) => ({ name: CURVES[n].label, value: n }))} current={(n) => n === name} onPick={setName} />
          <div className="viz-sliders">
            <label>
              θ = {theta}°
              <input type="range" min={10} max={170} step={10} value={theta} onChange={(e) => setTheta(Number(e.target.value))} aria-label="Ângulo θ medido a partir do polo norte" />
            </label>
            <label>
              φ = {phi}°
              <input type="range" min={0} max={180} step={10} value={phi} onChange={(e) => setPhi(Number(e.target.value))} aria-label="Ângulo φ em torno do eixo" />
            </label>
          </div>
        </>
      )}
      <Readout>
        <Tex tex={String.raw`(\theta,\varphi) = (${theta}^\circ,\,${phi}^\circ)`} />
        {interactive && (
          <>
            <Tex tex={String.raw`g = \begin{pmatrix}1 & 0\\ 0 & ${fmt(s2)}\end{pmatrix},\qquad \lVert\vec e_\varphi\rVert = \sin\theta = ${fmt(Math.sin(rad(theta)))}`} />
            <Tex tex={String.raw`L = \int\sqrt{\dot\theta^2 + \sin^2\theta\,\dot\varphi^2}\,dt = ${fmt(length)}`} />
          </>
        )}
      </Readout>
      <figcaption>Raio 1. θ é medido a partir do polo norte; a curva verde termina no ponto azul.</figcaption>
    </figure>
  );
}
