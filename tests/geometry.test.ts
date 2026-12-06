import { describe, expect, it } from 'vitest';
import {
  arcLength,
  christoffel,
  covariantCovector,
  covariantVector,
  cross,
  dot,
  dot3,
  geodesic,
  gradientComponents,
  parallelTransport,
  polarMetric,
  spherePoint,
  sphereBasis,
  sphereMetric,
  transportTriangle,
  type Vec3,
} from '@/math/geometry';
import { polarToCartesian, type Point } from '@/math/calculus';

const close = (got: number[], want: number[], digits = 4) => {
  expect(got).toHaveLength(want.length);
  got.forEach((x, i) => expect(x).toBeCloseTo(want[i]!, digits));
};

describe('métrica, comprimento e gradiente', () => {
  it('o círculo de raio 2 mede 4π em polares; o paralelo θ₀ mede 2π sin θ₀', () => {
    expect(arcLength(polarMetric, (t) => [2, t], 0, 2 * Math.PI)).toBeCloseTo(4 * Math.PI, 5);
    expect(arcLength(sphereMetric(3), (t) => [Math.PI / 6, t], 0, 2 * Math.PI)).toBeCloseTo(3 * Math.PI, 5);
  });
  it('gradiente em polares divide a componente θ por r²', () => {
    close(gradientComponents(polarMetric([2, 0]), [3, 8]), [3, 2]);
  });
});

describe('símbolos de Christoffel', () => {
  it('polares: Γʳ_θθ = −r e Γθ_rθ = Γθ_θr = 1/r; os demais são zero', () => {
    const G = christoffel(polarMetric, [2, 0.7]);
    close(G.flat(2), [0, 0, 0, -2, 0, 0.5, 0.5, 0]);
  });
  it('esfera: Γθ_φφ = −sin θ cos θ e Γφ_θφ = cot θ, para qualquer raio', () => {
    const t = 1.1;
    const G = christoffel(sphereMetric(5), [t, 0.3]);
    close(G.flat(2), [0, 0, 0, -Math.sin(t) * Math.cos(t), 0, 1 / Math.tan(t), 1 / Math.tan(t), 0]);
  });
  it('coincidem com as componentes tangentes de ∂ₖ eⱼ na esfera (visão extrínseca)', () => {
    const [t, p, h] = [1.1, 0.4, 1e-5];
    const { etheta, ephi } = sphereBasis(t, p);
    const d = (sphereBasis(t, p + h).ephi.map((x, i) => (x - sphereBasis(t, p - h).ephi[i]!) / (2 * h))) as Vec3;
    const G = christoffel(sphereMetric(), [t, p]);
    expect(dot3(d, etheta)).toBeCloseTo(G[0]![1]![1]!, 5);
    expect(dot3(d, ephi) / dot3(ephi, ephi)).toBeCloseTo(G[1]![1]![1]!, 5);
    expect(dot3(d, spherePoint(t, p))).toBeCloseTo(-(Math.sin(t) ** 2), 5);
  });
});

describe('derivada covariante', () => {
  it('o campo constante e_x escrito em polares tem ∇v = 0', () => {
    const ex = ([r, t]: Point): Point => [Math.cos(t), -Math.sin(t) / r];
    close(covariantVector(polarMetric, ex, [2, 0.8]).flat(), [0, 0, 0, 0]);
  });
  it('a 1-forma dx escrita em polares tem ∇α = 0', () => {
    const dx = ([r, t]: Point): Point => [Math.cos(t), -r * Math.sin(t)];
    close(covariantCovector(polarMetric, dx, [2, 0.8]).flat(), [0, 0, 0, 0]);
  });
  it('compatibilidade: ∇ comuta com baixar índice', () => {
    const v = ([r, t]: Point): Point => [r * r, Math.sin(t)];
    const lowered = (p: Point): Point => [v(p)[0], p[0] ** 2 * v(p)[1]];
    const p: Point = [1.5, 0.6];
    const dv = covariantVector(polarMetric, v, p);
    const da = covariantCovector(polarMetric, lowered, p);
    close(da.flat(), [dv[0]!, [p[0] ** 2 * dv[1]![0]!, p[0] ** 2 * dv[1]![1]!]].flat(), 3);
  });
});

describe('geodésicas e transporte paralelo', () => {
  it('no plano em polares a geodésica é uma reta', () => {
    const path = geodesic(polarMetric, [2, 0], [0, 0.5], 3);
    for (const q of path) expect(polarToCartesian(...q)[0]).toBeCloseTo(2, 5);
  });
  it('na esfera a geodésica fica num plano pelo centro e mantém a velocidade', () => {
    const path = geodesic(sphereMetric(), [Math.PI / 2, 0], [-0.6, 0.8], 2);
    const normal = cross(spherePoint(...path[0]!), spherePoint(...path[50]!));
    for (const q of path) expect(dot3(normal, spherePoint(...q))).toBeCloseTo(0, 5);
    expect(arcLength(sphereMetric(), (t) => path[Math.round(t)]!, 0, path.length - 1, path.length - 1)).toBeCloseTo(2, 3);
  });
  it('para antes do ponto singular quando pedido', () => {
    const path = geodesic(polarMetric, [1, 0], [-1, 0], 3, ([r]) => r > 0.2);
    expect(path.at(-1)![0]).toBeGreaterThan(0.2);
    expect(path.length).toBeLessThan(400);
  });
  it('transporte preserva o comprimento e, na volta do paralelo θ₀, gira de 2π cos θ₀', () => {
    const t0 = Math.PI / 3;
    const loop = (t: number): Point => [t0, t];
    const end = parallelTransport(sphereMetric(), loop, [1, 0], 0, 2 * Math.PI);
    expect(dot(sphereMetric(), [t0, 0], end, end)).toBeCloseTo(1, 6);
    // Componentes ortonormais (v^θ, sin θ v^φ): ângulo −2π cos θ₀ = −π, o vetor volta invertido.
    close([end[0], Math.sin(t0) * end[1]], [-1, 0], 5);
  });
  it('no triângulo com abertura Δ o vetor volta girado de Δ', () => {
    const v0: Vec3 = [1, 0, 0];
    for (const delta of [Math.PI / 6, Math.PI / 2, (3 * Math.PI) / 4]) {
      const end = transportTriangle(delta, v0, 3);
      close(end.point, [0, 0, 1], 8);
      close(end.vector, [Math.cos(delta), Math.sin(delta), 0], 8);
    }
  });
});
