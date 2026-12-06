'use client';
import { useState } from 'react';
import { det, matVec, type Mat } from '@/math/linalg';
import { compose, eigenvectors2 } from '@/math/viz-math';
import { Tex } from '../math/Tex';
import { Arrow, COLORS, Plane, Presets, Readout, fmt } from './svg';

const PRESETS: { name: string; value: Mat }[] = [
  { name: 'Escala (2, 1)', value: [[2, 0], [0, 1]] },
  { name: 'Cisalhamento', value: [[1, 1], [0, 1]] },
  { name: 'Simetria', value: [[0, 1], [1, 0]] },
  { name: 'Rotação 90°', value: [[0, -1], [1, 0]] },
  { name: 'Projeção', value: [[1, 0], [0, 0]] },
  { name: 'Autovetores 2 e 3', value: [[2, 1], [0, 3]] },
];
const same = (a: Mat, b: Mat) => a.every((r, i) => r.every((x, j) => x === b[i]![j]));
const tex = (m: Mat) => String.raw`\begin{pmatrix}${fmt(m[0]![0]!)}&${fmt(m[0]![1]!)}\\${fmt(m[1]![0]!)}&${fmt(m[1]![1]!)}\end{pmatrix}`;

/**
 * Laboratório de transformações lineares: autovetores reais (retas tracejadas), razão de áreas (determinante)
 * e composição de dois mapas (A depois de B).
 */
export function LinearMapLab({ A: A0 = [[2, 1], [0, 3]], B: B0 = null, interactive = true }: { A?: Mat; B?: Mat | null; interactive?: boolean }) {
  const [A, setA] = useState<Mat>(A0);
  const [B, setB] = useState<Mat | null>(B0);
  const total = B ? compose(A, B) : A;
  const eig = eigenvectors2(total);
  const poly = (M: Mat) => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => matVec(M, [x!, y!]) as [number, number]);
  const area = det(total);
  return (
    <figure className="viz">
      <Plane R={5} label={`Imagem do quadrado unitário pelo mapa ${B ? 'composto A∘B' : 'A'}; determinante ${fmt(area)}; ${eig.length ? `autovalores ${eig.map((e) => fmt(e.value)).join(' e ')}` : 'sem autovetores reais'}`}>
        {(f) => (
          <>
            {eig.map((e, k) => (
              <g key={k}>
                <line x1={f.X(-6 * e.vector[0]!)} y1={f.Y(-6 * e.vector[1]!)} x2={f.X(6 * e.vector[0]!)} y2={f.Y(6 * e.vector[1]!)} stroke={COLORS.purple} strokeWidth={2} strokeDasharray="7 5" opacity={0.8} />
                <Arrow x1={f.X(0)} y1={f.Y(0)} x2={f.X(e.value * e.vector[0]!)} y2={f.Y(e.value * e.vector[1]!)} color={COLORS.purple} width={3} label={`λ=${fmt(e.value)}`} labelDy={-10} />
              </g>
            ))}
            <polygon points={[[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => `${f.X(x!)},${f.Y(y!)}`).join(' ')} fill="none" stroke={COLORS.axis} strokeWidth={2} strokeDasharray="4 4" />
            {B && <polygon points={poly(B).map(([x, y]) => `${f.X(x)},${f.Y(y)}`).join(' ')} fill={COLORS.orange} opacity={0.22} stroke={COLORS.orange} strokeWidth={2} />}
            <polygon points={poly(total).map(([x, y]) => `${f.X(x)},${f.Y(y)}`).join(' ')} fill={COLORS.green} opacity={0.3} stroke={COLORS.green} strokeWidth={2.5} />
          </>
        )}
      </Plane>
      {interactive && (
        <>
          <Presets label="Escolher o mapa A" items={PRESETS} current={(m) => same(m, A)} onPick={setA} />
          <div className="viz-presets" role="group" aria-label="Composição">
            <button type="button" className={`chip ${B ? 'chip-on' : ''}`} aria-pressed={!!B} onClick={() => setB(B ? null : [[1, 1], [0, 1]])}>
              {B ? 'Composição ligada: A∘B (B = cisalhamento)' : 'Compor com B = cisalhamento'}
            </button>
          </div>
        </>
      )}
      <Readout>
        {B ? <Tex tex={String.raw`A\circ B = AB = ${tex(A)}${tex(B)} = ${tex(total)}`} /> : <Tex tex={String.raw`A = ${tex(A)}`} />}
        <Tex tex={String.raw`\det = ${fmt(area)}${B ? String.raw`= \det A\cdot\det B = ${fmt(det(A))}\cdot ${fmt(det(B))}` : ''}`} />
        <span>{eig.length ? `Autovalores reais: ${eig.map((e) => fmt(e.value)).join(' e ')} (retas tracejadas = direções preservadas).` : 'Sem autovetores reais: toda direção é girada.'}</span>
        <span>Área do quadrado unitário multiplicada por |det| = {fmt(Math.abs(area))}{area < 0 ? ' (orientação invertida)' : ''}.</span>
      </Readout>
      <figcaption>Tracejado: quadrado unitário. Verde: sua imagem. Roxo: direções de autovetores.</figcaption>
    </figure>
  );
}
