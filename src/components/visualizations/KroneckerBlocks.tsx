import type { Mat } from '@/math/linalg';
import { kronecker } from '@/math/linalg';
import { Tex } from '../math/Tex';
import { COLORS, Readout, fmt } from './svg';

export function KroneckerBlocks({ A = [[1, 2], [0, 1]], B = [[1, 0], [1, 1]] }: { A?: Mat; B?: Mat }) {
  const K = kronecker(A, B);
  const rb = B.length;
  const cb = B[0]!.length;
  const cell = 44;
  const W = K[0]!.length * cell;
  const H = K.length * cell;
  const palette = [COLORS.blue, COLORS.orange, COLORS.green, COLORS.purple];
  return (
    <figure className="viz">
      <svg viewBox={`-6 -6 ${W + 12} ${H + 12}`} role="img" aria-label={`Produto de Kronecker ${K.length} por ${K[0]!.length}, em blocos`} className="viz-plane" style={{ maxWidth: 380 }}>
        {K.map((row, i) =>
          row.map((x, j) => {
            const bi = Math.floor(i / rb);
            const bj = Math.floor(j / cb);
            const zero = A[bi]![bj] === 0;
            return (
              <g key={`${i}-${j}`}>
                <rect x={j * cell} y={i * cell} width={cell} height={cell} fill={palette[(bi * A[0]!.length + bj) % 4]} opacity={zero ? 0.12 : 0.55 + 0.1 * (x !== 0 ? 1 : 0)} stroke="var(--surface)" strokeWidth={1.5} />
                <text x={j * cell + cell / 2} y={i * cell + cell / 2 + 6} textAnchor="middle" fontWeight={800} fontSize={17} fill="var(--text)" fontFamily="var(--font-mono)">
                  {fmt(x)}
                </text>
              </g>
            );
          }),
        )}
        {A.map((_, bi) =>
          A[0]!.map((__, bj) => <rect key={`b${bi}${bj}`} x={bj * cb * cell} y={bi * rb * cell} width={cb * cell} height={rb * cell} fill="none" stroke="var(--text)" strokeWidth={2.5} rx={4} />),
        )}
      </svg>
      <Readout>
        <Tex tex={String.raw`A = \begin{pmatrix}${A.map((r) => r.join('&')).join(String.raw`\\`)}\end{pmatrix},\; B = \begin{pmatrix}${B.map((r) => r.join('&')).join(String.raw`\\`)}\end{pmatrix}`} />
        <span>Cada bloco (i, j) é aᵢⱼ·B. Blocos de aᵢⱼ = 0 ficam apagados.</span>
      </Readout>
    </figure>
  );
}
