'use client';
import { useState } from 'react';
import { cartesianToPolar, polarToCartesian, toPolarComponents, type Point } from '@/math/calculus';
import { geodesic, polarMetric, sphereBasis, spherePoint, sphereMetric, type Vec3 } from '@/math/geometry';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt, fmtVec } from './svg';
import { SphereArrow, SphereCurve, SphereDot, SphereView } from './sphere';

export type Surface = 'plane' | 'sphere';
const R = 4;
const rad = (d: number) => (d * Math.PI) / 180;

/**
 * Geodésicas obtidas integrando ẍ^i + Γ^i_{jk} ẋ^j ẋ^k = 0: no plano em coordenadas polares e na esfera.
 * A direção é um ângulo medido a partir de e_x (plano) ou do leste, e_φ (esfera).
 */
export function Geodesics({ surface: surface0 = 'plane', angle: angle0 = 90, start: start0 = [2, 0], theta: theta0 = 90, interactive = true }: { surface?: Surface; angle?: number; start?: Point; theta?: number; interactive?: boolean }) {
  const [surface, setSurface] = useState<Surface>(surface0);
  const [angle, setAngle] = useState(angle0);
  const [start, setStart] = useState<Point>(start0);
  const [theta, setTheta] = useState(theta0);

  const sliders = (
    <div className="viz-sliders">
      <label>
        direção = {angle}°
        <input type="range" min={0} max={360} step={15} value={angle} onChange={(e) => setAngle(Number(e.target.value))} aria-label="Direção inicial da geodésica" />
      </label>
      {surface === 'sphere' && (
        <label>
          θ inicial = {theta}°
          <input type="range" min={20} max={160} step={10} value={theta} onChange={(e) => setTheta(Number(e.target.value))} aria-label="Ângulo θ do ponto inicial" />
        </label>
      )}
    </div>
  );
  const presets = (
    <Presets<Surface>
      label="Escolher superfície"
      items={[
        { name: 'plano (polares)', value: 'plane' },
        { name: 'esfera', value: 'sphere' },
      ]}
      current={(s) => s === surface}
      onPick={setSurface}
    />
  );

  if (surface === 'sphere') {
    const t0 = rad(theta);
    const v: Point = [-Math.sin(rad(angle)), Math.cos(rad(angle)) / Math.sin(t0)];
    const path = geodesic(sphereMetric(), [t0, 0], v, 2 * Math.PI, ([t]) => Math.sin(t) > 0.04, 300);
    const p = spherePoint(t0, 0);
    const { etheta, ephi } = sphereBasis(t0, 0);
    const east: Vec3 = [ephi[0] / Math.sin(t0), ephi[1] / Math.sin(t0), 0];
    const tangent = east.map((e, i) => Math.cos(rad(angle)) * e - Math.sin(rad(angle)) * etheta[i]!) as Vec3;
    const complete = path.length === 301;
    return (
      <figure className="viz">
        <SphereView label={`Geodésica na esfera partindo de θ = ${theta} graus na direção ${angle} graus em relação ao leste; o paralelo inicial aparece em roxo`}>
          <SphereCurve points={Array.from({ length: 73 }, (_, i) => spherePoint(t0, (2 * Math.PI * i) / 72))} color={COLORS.purple} width={2.5} />
          <SphereCurve points={path.map((q) => spherePoint(...q))} color={COLORS.green} width={5} />
          <SphereArrow p={p} v={tangent} color={COLORS.orange} label="ẋ" />
          <SphereDot p={p} color={COLORS.blue} />
        </SphereView>
        {interactive && (
          <>
            {presets}
            {sliders}
          </>
        )}
        <Readout>
          <Tex tex={String.raw`\ddot x^i + \Gamma^i{}_{jk}\,\dot x^j\dot x^k = 0`} />
          {interactive && (
            <>
              <Tex tex={String.raw`\Gamma^\theta{}_{\varphi\varphi} = -\sin\theta\cos\theta = ${fmt(-Math.sin(t0) * Math.cos(t0))},\qquad \Gamma^\varphi{}_{\theta\varphi} = \cot\theta = ${fmt(1 / Math.tan(t0))}`} />
              <span>{complete ? 'A geodésica é um círculo máximo; o paralelo (roxo) só é geodésica no equador.' : 'A curva chega a um polo, onde as coordenadas (θ, φ) falham; o desenho para ali.'}</span>
            </>
          )}
        </Readout>
        <figcaption>Verde: geodésica. Roxo: paralelo que passa pelo ponto inicial.</figcaption>
      </figure>
    );
  }

  const polar = cartesianToPolar(start);
  const direction: Point = [Math.cos(rad(angle)), Math.sin(rad(angle))];
  const velocity = polar ? toPolarComponents(direction, ...polar) : null;
  const path = polar && velocity ? geodesic(polarMetric, polar, velocity, 6, ([r]) => r > 0.25, 300).map((q) => polarToCartesian(...q)) : [];
  return (
    <figure className="viz">
      <Plane R={R} grid={false} label={`Geodésica do plano calculada em coordenadas polares, a partir de ${fmtVec(start)} na direção ${angle} graus`} onDrag={interactive ? (x, y) => setStart([x, y]) : undefined}>
        {(f) => (
          <>
            {[1, 2, 3, 4].map((r) => (
              <circle key={r} cx={f.X(0)} cy={f.Y(0)} r={f.X(r) - f.X(0)} fill="none" stroke={COLORS.old} strokeWidth={1} />
            ))}
            {path.length > 1 && <polyline points={path.map(([x, y]) => `${f.X(x)},${f.Y(y)}`).join(' ')} fill="none" stroke={COLORS.green} strokeWidth={5} strokeLinecap="round" />}
            <Arrow x1={f.X(start[0])} y1={f.Y(start[1])} x2={f.X(start[0] + direction[0])} y2={f.Y(start[1] + direction[1])} color={COLORS.orange} label="ẋ" />
            <circle cx={f.X(start[0])} cy={f.Y(start[1])} r={6} fill={COLORS.blue} />
          </>
        )}
      </Plane>
      {interactive && (
        <>
          {presets}
          {sliders}
        </>
      )}
      <Readout>
        <Tex tex={String.raw`\ddot x^i + \Gamma^i{}_{jk}\,\dot x^j\dot x^k = 0`} />
        {interactive &&
          (polar && velocity ? (
            <>
              <Tex tex={String.raw`(r,\theta) = (${fmt(polar[0])},\,${fmt(polar[1])}),\qquad (\dot r,\dot\theta) = (${fmt(velocity[0])},\,${fmt(velocity[1])})`} />
              <Tex tex={String.raw`\Gamma^r{}_{\theta\theta} = -r = ${fmt(-polar[0])},\qquad \Gamma^\theta{}_{r\theta} = 1/r = ${fmt(1 / polar[0])}`} />
              <span>r(t) e θ(t) variam de forma não linear, mas o caminho é uma reta.</span>
            </>
          ) : (
            <span>Na origem θ não é definido: arraste o ponto para fora dela.</span>
          ))}
      </Readout>
      <figcaption>Arraste o ponto inicial. O desenho para perto da origem, onde as coordenadas polares falham.</figcaption>
    </figure>
  );
}
