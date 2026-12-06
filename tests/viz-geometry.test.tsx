import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { VISUALIZATIONS } from '@/components/visualizations/registry';
import { SphereMetric } from '@/components/visualizations/SphereMetric';
import { GradientVsD } from '@/components/visualizations/GradientVsD';
import { Geodesics } from '@/components/visualizations/Geodesics';
import { ParallelTransport } from '@/components/visualizations/ParallelTransport';

afterEach(cleanup);

const text = (c: HTMLElement) => c.querySelector('.viz-readout')!.textContent ?? '';
const label = () => screen.getByRole('img').getAttribute('aria-label')!;

describe.each(['SphereMetric', 'GradientVsD', 'Geodesics', 'ParallelTransport'])('%s (#52, #53, #62, #63)', (name) => {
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
  it('SphereMetric estática não escreve a métrica nem o comprimento', () => {
    const { container } = render(<SphereMetric interactive={false} />);
    expect(label()).not.toContain('comprimento');
    expect(text(container)).not.toContain('sin');
  });
  it('GradientVsD estática não desenha nem escreve o gradiente', () => {
    const { container } = render(<GradientVsD metric="stretch" interactive={false} />);
    expect(label()).not.toContain('gradiente');
    expect(container.textContent).not.toContain('∇f = ');
    expect(text(container)).not.toContain('∇');
  });
  it('Geodesics estática não escreve Christoffel', () => {
    const { container } = render(<Geodesics surface="sphere" interactive={false} />);
    expect(text(container)).not.toContain('cot');
  });
  it('ParallelTransport estática não escreve o ângulo final', () => {
    const { container } = render(<ParallelTransport interactive={false} />);
    expect(label()).not.toContain('girado');
    expect(text(container)).not.toContain('90');
  });
});

describe('interação atualiza figura e leitura', () => {
  it('SphereMetric: o paralelo θ = 60° até φ = 60° mede (π/3)·sin 60°; o meridiano mede π/3', () => {
    render(<SphereMetric />);
    expect(label()).toContain('comprimento 0.91');
    fireEvent.click(screen.getByRole('button', { name: 'ao longo do meridiano' }));
    expect(label()).toContain('comprimento 1.05');
  });
  it('GradientVsD: trocar a métrica muda ∇f e não muda df', () => {
    render(<GradientVsD />);
    expect(label()).toContain('gradiente (2, 1)');
    fireEvent.click(screen.getByRole('button', { name: 'g = diag(4, 1)' }));
    expect(label()).toContain('f = 2x + 1y');
    expect(label()).toContain('gradiente (0.5, 1)');
  });
  it('Geodesics: troca de superfície e aviso na origem', () => {
    const { container } = render(<Geodesics start={[0, 0]} />);
    expect(text(container)).toContain('θ não é definido');
    fireEvent.click(screen.getByRole('button', { name: 'esfera' }));
    expect(label()).toContain('Geodésica na esfera');
  });
  it('Geodesics: rumo ao norte a partir do equador para no polo', () => {
    const { container } = render(<Geodesics surface="sphere" />);
    expect(text(container)).toContain('chega a um polo');
    expect(container.innerHTML).not.toContain('NaN');
  });
  it('ParallelTransport: o ângulo só aparece ao fechar o triângulo', () => {
    render(<ParallelTransport />);
    expect(label()).toContain('girado de 90 graus');
    fireEvent.change(screen.getByLabelText('Quanto do triângulo já foi percorrido'), { target: { value: '1.5' } });
    expect(label()).not.toContain('girado');
  });
});
