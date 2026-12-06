'use client';
import { useState } from 'react';
import { spherePoint, transportOnArc, transportTriangle, type Vec3 } from '@/math/geometry';
import { Tex } from '../math/Tex';
import { COLORS, Readout, fmt } from './svg';
import { SphereArrow, SphereCurve, SphereDot, SphereView } from './sphere';

const rad = (d: number) => (d * Math.PI) / 180;
const V0: Vec3 = [1, 0, 0];

/**
 * Transporte paralelo no triângulo geodésico polo norte → equador → equador → polo norte.
 * No modo estático (exercícios) o ângulo final não é escrito.
 */
export function ParallelTransport({ delta: delta0 = 90, s: s0 = 3, interactive = true }: { delta?: number; s?: number; interactive?: boolean }) {
  const [delta, setDelta] = useState(delta0);
  const [s, setS] = useState(s0);
  const corners: Vec3[] = [[0, 0, 1], spherePoint(Math.PI / 2, 0), spherePoint(Math.PI / 2, rad(delta)), [0, 0, 1]];
  const side = (i: number) => Array.from({ length: 33 }, (_, k) => transportOnArc(corners[i]!, corners[i + 1]!, V0, k / 32).point);
  const here = transportTriangle(rad(delta), V0, s);
  const done = s >= 3;
  return (
    <figure className="viz">
      <SphereView
        label={`Triângulo geodésico na esfera com abertura de ${delta} graus e um vetor transportado paralelamente; ${fmt(s)} de 3 lados percorridos${interactive && done ? `; na volta o vetor está girado de ${delta} graus` : ''}`}
      >
        {[0, 1, 2].map((i) => (
          <SphereCurve key={i} points={side(i)} color={s > i ? COLORS.green : COLORS.axis} width={s > i ? 5 : 3} />
        ))}
        <SphereArrow p={[0, 0, 1]} v={V0} color={COLORS.blue} label="início" scale={0.75} dashed />
        <SphereArrow p={here.point} v={here.vector} color={COLORS.orange} label="v" scale={0.75} />
        <SphereDot p={here.point} color={COLORS.orange} />
      </SphereView>
      {interactive && (
        <div className="viz-sliders">
          <label>
            lados percorridos = {fmt(s)}
            <input type="range" min={0} max={3} step={0.1} value={s} onChange={(e) => setS(Number(e.target.value))} aria-label="Quanto do triângulo já foi percorrido" />
          </label>
          <label>
            abertura Δ = {delta}°
            <input type="range" min={30} max={150} step={15} value={delta} onChange={(e) => setDelta(Number(e.target.value))} aria-label="Ângulo entre os dois meridianos" />
          </label>
        </div>
      )}
      <Readout>
        <Tex tex={String.raw`\dfrac{Dv^i}{dt} = \dfrac{dv^i}{dt} + \Gamma^i{}_{jk}\,\dot x^j v^k = 0`} />
        {interactive && done && <Tex tex={String.raw`\text{ângulo entre o vetor final e o inicial} = ${delta}^\circ = \text{área} / R^2`} />}
      </Readout>
      <figcaption>Em cada lado (arco de círculo máximo) o vetor mantém o mesmo ângulo com o caminho.</figcaption>
    </figure>
  );
}
