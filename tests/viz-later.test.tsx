import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { VISUALIZATIONS } from '@/components/visualizations/registry';
import { CoordinateSystems } from '@/components/visualizations/CoordinateSystems';
import { JacobianGrid } from '@/components/visualizations/JacobianGrid';
import { LevelCurves } from '@/components/visualizations/LevelCurves';
import { CovectorField } from '@/components/visualizations/CovectorField';
import { CURVES, FORMS } from '@/math/fields';
import { lineIntegral, partials } from '@/math/calculus';

afterEach(cleanup);

const text = (c: HTMLElement) => c.querySelector('.viz-readout')!.textContent ?? '';
const label = () => screen.getByRole('img').getAttribute('aria-label')!;

describe.each(['LevelCurves', 'CoordinateSystems', 'JacobianGrid', 'CovectorField'])('%s (#38, #39, #46)', (name) => {
  it.each([true, false])('renderiza com interactive=%s, com aria-label e leitura em KaTeX', (interactive) => {
    const C = VISUALIZATIONS[name]!;
    const { container } = render(<C interactive={interactive} />);
    expect(label().length).toBeGreaterThan(20);
    expect(container.querySelector('.viz-readout .katex')).not.toBeNull();
    expect(container.querySelector('.katex-error')).toBeNull();
    expect(container.innerHTML).not.toContain('NaN');
  });
});

describe('figuras estáticas não entregam a resposta', () => {
  it('LevelCurves estática não mostra gradiente nem derivada', () => {
    const { container } = render(<LevelCurves fn="circle" p={[1, 1]} interactive={false} />);
    expect(label()).not.toContain('gradiente');
    expect(container.textContent).not.toContain('∇f');
    expect(text(container)).not.toContain('∂');
  });
  it('CoordinateSystems estática não desenha a base', () => {
    const { container } = render(<CoordinateSystems p={[0, 2]} v={[0, 0]} interactive={false} />);
    expect(container.textContent).not.toContain('e_θ');
  });
  it('JacobianGrid estática não escreve det J', () => {
    const { container } = render(<JacobianGrid map="polar" at={[2, 0.5]} interactive={false} />);
    expect(label()).not.toContain('determinante');
    expect(text(container)).not.toContain('det');
  });
});

describe('CovectorField (#46)', () => {
  it('estática não escreve o valor da integral', () => {
    const { container } = render(<CovectorField form="dx" curve="segment" interactive={false} />);
    expect(label()).not.toContain('integral');
    expect(text(container)).not.toContain('∫');
  });
  it('interativa: integral de dx na reta é 3 e acompanha t e a forma', () => {
    render(<CovectorField form="dx" curve="segment" />);
    expect(label()).toContain('integral até aqui 3');
    fireEvent.change(screen.getByLabelText('Quanto da curva já foi percorrido'), { target: { value: '0.5' } });
    expect(label()).toContain('integral até aqui 1.5');
    fireEvent.click(screen.getByRole('button', { name: 'd(x² + y²)' }));
    expect(label()).toContain('integral até aqui 3.25');
  });
  it('cada forma exata é o diferencial do seu potencial e a integral é Δf em qualquer curva', () => {
    for (const form of Object.values(FORMS)) {
      if (!form.potential) continue;
      const [ax, ay] = form.alpha(1.3, -0.7);
      const [fx, fy] = partials(form.potential, [1.3, -0.7]);
      expect([ax, ay]).toEqual([expect.closeTo(fx, 5), expect.closeTo(fy, 5)]);
      for (const { curve } of Object.values(CURVES))
        expect(lineIntegral(form.alpha, curve, 0, 1)).toBeCloseTo(form.potential(...curve(1)) - form.potential(...curve(0)), 3);
    }
  });
});

describe('interação atualiza figura e leitura', () => {
  it('LevelCurves: trocar a função muda o aria-label', () => {
    render(<LevelCurves />);
    expect(label()).toContain('o gradiente é (2, 2)');
    fireEvent.click(screen.getByRole('button', { name: 'x·y' }));
    expect(label()).toContain('o gradiente é (1, 1)');
  });
  it('CoordinateSystems: na origem não há base polar', () => {
    const { container } = render(<CoordinateSystems p={[0, 0]} />);
    expect(text(container)).toContain('θ não é definido');
  });
  it('JacobianGrid: o mapa (v, u) tem determinante −1', () => {
    render(<JacobianGrid />);
    fireEvent.click(screen.getByRole('button', { name: '(v, u)' }));
    expect(label()).toContain('determinante -1');
  });
});
