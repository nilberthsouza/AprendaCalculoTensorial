/** Quadro de rascunho: abre/fecha sem perder as contas, apaga ao trocar de questão. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Scratchpad } from '@/components/lessons/Scratchpad';

vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
afterEach(cleanup);

const toggle = () => screen.getByRole('button', { name: /^Rascunho$|✏️ Rascunho/ });
const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement;
const type = (value: string) => {
  fireEvent.click(button('Digitar'));
  fireEvent.change(screen.getByRole('textbox', { name: 'Rascunho digitado' }), { target: { value } });
};
const typed = () => (screen.getByRole('textbox', { name: 'Rascunho digitado' }) as HTMLTextAreaElement).value;

describe('Scratchpad', () => {
  it('começa fechado e abre/fecha pelo botão, pelo ✕ e por Esc', () => {
    render(<Scratchpad resetKey="a" />);
    expect(screen.queryByRole('region', { name: 'Quadro de rascunho' })).toBeNull();
    fireEvent.click(toggle());
    expect(screen.getByRole('region', { name: 'Quadro de rascunho' })).toBeDefined();
    fireEvent.click(button('Fechar rascunho'));
    expect(screen.queryByRole('region')).toBeNull();
    fireEvent.click(toggle());
    fireEvent.keyDown(screen.getByRole('region'), { key: 'Escape' });
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('mantém o texto ao fechar e reabrir; apaga com Limpar e ao mudar de questão', () => {
    const view = render(<Scratchpad resetKey="a" />);
    fireEvent.click(toggle());
    type('2 + 2 = 4');
    fireEvent.click(toggle());
    fireEvent.click(toggle());
    expect(typed()).toBe('2 + 2 = 4');
    fireEvent.click(button('Limpar'));
    expect(typed()).toBe('');
    type('conta');
    view.rerender(<Scratchpad resetKey="b" />);
    fireEvent.click(button('Digitar'));
    expect(typed()).toBe('');
    expect(screen.getByRole('region', { name: 'Quadro de rascunho' })).toBeDefined(); // continua aberto
  });

  it('um traço habilita Desfazer e Limpar', () => {
    render(<Scratchpad resetKey="a" />);
    fireEvent.click(toggle());
    expect(button('Desfazer').disabled).toBe(true);
    const canvas = screen.getByRole('img', { name: /Área de desenho/ });
    fireEvent.pointerDown(canvas, { button: 0, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(canvas, { clientX: 40, clientY: 30 });
    fireEvent.pointerUp(canvas);
    expect(button('Desfazer').disabled).toBe(false);
    fireEvent.click(button('Desfazer'));
    expect(button('Limpar').disabled).toBe(true);
  });
});
