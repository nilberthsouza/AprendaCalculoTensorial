import { describe, expect, it } from 'vitest';
import {
  cartesianToPolar,
  directionalDerivative,
  jacobian,
  levelSegments,
  lineIntegral,
  partials,
  polarBasis,
  polarToCartesian,
  pullbackComponents,
  toPolarComponents,
} from '@/math/calculus';

const close = (a: number[], b: number[], digits = 4) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i]!, digits));

describe('cálculo em R² (#38, #39, #46)', () => {
  it('derivadas parciais e direcional', () => {
    close(partials((x, y) => x * x * y, [2, 3]), [12, 4]);
    expect(directionalDerivative((x, y) => x * y, [1, 3], [2, 1])).toBeCloseTo(7);
  });

  it('jacobiano polar tem determinante r e colunas iguais à base polar', () => {
    const J = jacobian(polarToCartesian, [2, 0.7]);
    expect(J[0]![0]! * J[1]![1]! - J[0]![1]! * J[1]![0]!).toBeCloseTo(2);
    const b = polarBasis(2, 0.7);
    close([J[0]![0]!, J[1]![0]!], b.er);
    close([J[0]![1]!, J[1]![1]!], b.etheta);
    expect(Math.hypot(...b.etheta)).toBeCloseTo(2);
  });

  it('conversões polares, incluindo a origem', () => {
    close(cartesianToPolar([0, 2])!, [2, Math.PI / 2]);
    expect(cartesianToPolar([0, 0])).toBeNull();
    close(toPolarComponents([3, 4], 2, 0), [3, 2]);
  });

  it('α_i v^i é invariante: α̃ = Jᵀα e ṽ = J⁻¹v', () => {
    const J = jacobian(polarToCartesian, [3, 1.1]);
    const a = pullbackComponents(J, [2, -1]);
    const v = toPolarComponents([1, 5], 3, 1.1);
    expect(a[0] * v[0] + a[1] * v[1]).toBeCloseTo(2 * 1 - 1 * 5);
  });

  it('integral de linha: independe da parametrização crescente e troca de sinal ao inverter', () => {
    const alpha = (x: number, y: number): [number, number] => [-y, x];
    const circle = (t: number): [number, number] => [Math.cos(t), Math.sin(t)];
    expect(lineIntegral(alpha, circle, 0, 2 * Math.PI)).toBeCloseTo(2 * Math.PI, 3);
    expect(lineIntegral(alpha, (s) => circle(2 * Math.PI * s * s), 0, 1)).toBeCloseTo(2 * Math.PI, 2);
    expect(lineIntegral(alpha, circle, 2 * Math.PI, 0)).toBeCloseTo(-2 * Math.PI, 3);
  });

  it('curvas de nível ficam sobre o nível pedido', () => {
    const f = (x: number, y: number) => x * x + y * y;
    const segs = levelSegments(f, 4, 4);
    expect(segs.length).toBeGreaterThan(20);
    for (const [x, y] of segs) expect(f(x, y)).toBeCloseTo(4, 1);
  });
});
