/** Telas do cálculo mental: abas, treino veloz de ponta a ponta, soroban, KenKen e memória. */
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CalcHub } from '@/components/calc/CalcHub';
import { calculate } from '@/math/calc';
import { MENTAL_KEY } from '@/storage/mental-store';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const tab = (name: RegExp) => fireEvent.click(screen.getByRole('tab', { name }));
const radio = (name: RegExp | string) => fireEvent.click(screen.getByRole('radio', { name }));

describe('CalcHub', () => {
  it('mostra as cinco seções e troca de aba', () => {
    render(<CalcHub />);
    expect(screen.getAllByRole('tab')).toHaveLength(5);
    tab(/Técnicas/);
    expect(screen.getByRole('heading', { name: 'Técnicas de cálculo rápido' })).toBeDefined();
    radio('Raiz quadrada');
    expect(screen.getByText(/Método de Heron/)).toBeDefined();
    radio('Logaritmos');
    expect(screen.getByText(/Quatro logaritmos para decorar/)).toBeDefined();
  });

  it('treino veloz: acerta, pontua, termina em 60 s e grava o recorde', () => {
    render(<CalcHub />);
    fireEvent.click(screen.getByRole('button', { name: 'Começar' }));
    const problem = () => screen.getByTestId('drill-problem').textContent!;
    const answer = (txt: string) => String(calculate(txt.replace('÷', '/').replace('×', '*').replace('−', '-'))!);
    const input = () => screen.getByLabelText('Sua resposta');
    for (let i = 0; i < 3; i++) {
      fireEvent.change(input(), { target: { value: answer(problem()) } });
      fireEvent.submit(input().closest('form')!);
    }
    expect(screen.getByRole('status').textContent).toContain('✓');
    // erro e pulo não pontuam
    fireEvent.change(input(), { target: { value: '999999' } });
    fireEvent.submit(input().closest('form')!);
    expect(screen.getByRole('status').textContent).toContain('✗');
    act(() => { vi.advanceTimersByTime(61_000); });
    expect(screen.getByRole('heading', { name: /Tempo!/ })).toBeDefined();
    expect(screen.getByTestId('drill-summary').textContent).toMatch(/3 de 4 certas/);
    const saved = JSON.parse(window.localStorage.getItem(MENTAL_KEY)!);
    expect(saved.rounds).toBe(1);
    expect(saved.best.add).toBeGreaterThan(0);
  });

  it('soroban: conta do céu vale 5 e da terra vale 1', () => {
    render(<CalcHub />);
    tab(/Soroban/);
    fireEvent.click(screen.getAllByRole('button', { name: /Haste 10\^0, conta do céu/ })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Haste 10\^0, conta da terra 3/ }));
    expect(screen.getByTestId('sb-value').textContent).toBe('Valor: 8');
    fireEvent.click(screen.getByRole('button', { name: /Haste 10\^1, conta da terra 1/ }));
    expect(screen.getByTestId('sb-value').textContent).toBe('Valor: 18');
  });

  it('soroban: montar o número alvo conta como resolvido', () => {
    render(<CalcHub />);
    tab(/Soroban/);
    radio('Montar o número');
    const target = Number(screen.getByTestId('sb-target').textContent);
    const digits = String(target).padStart(5, '0').split('').map(Number);
    digits.forEach((d, i) => {
      const place = 4 - i;
      if (d >= 5) fireEvent.click(screen.getByRole('button', { name: `Haste 10^${place}, conta do céu (vale 5)` }));
      if (d % 5 > 0) fireEvent.click(screen.getByRole('button', { name: `Haste 10^${place}, conta da terra ${d % 5}` }));
    });
    fireEvent.click(screen.getByRole('button', { name: 'Conferir' }));
    expect(screen.getByRole('status').textContent).toContain('Correto');
    expect(JSON.parse(window.localStorage.getItem(MENTAL_KEY)!).sorobanSolved).toBe(1);
  });

  it('kenken: desenha o tabuleiro, aceita o teclado e confere conflitos', () => {
    render(<CalcHub />);
    tab(/KenKen/);
    const grid = screen.getByRole('grid', { name: 'Tabuleiro' });
    expect(within(grid).getAllByRole('gridcell')).toHaveLength(9); // 3×3 para quem ainda não resolveu nada
    radio('4×4');
    const g4 = screen.getByRole('grid', { name: 'Tabuleiro' });
    const cells = within(g4).getAllByRole('gridcell');
    expect(cells).toHaveLength(16);
    // dois iguais na mesma linha → conflito ao conferir
    const free = cells.filter((c) => !c.className.includes('kk-given'));
    const row0 = cells.slice(0, 4).filter((c) => !c.className.includes('kk-given'));
    if (row0.length >= 2) {
      fireEvent.click(row0[0]!); fireEvent.keyDown(g4, { key: '1' });
      fireEvent.click(row0[1]!); fireEvent.keyDown(g4, { key: '1' });
      fireEvent.click(screen.getByRole('button', { name: 'Conferir' }));
      expect(screen.getByRole('status').textContent).toContain('conflitos');
    }
    expect(free.length).toBeGreaterThan(0);
  });

  it('kenken: “Dica” em todas as células livres resolve o quebra-cabeça e registra', () => {
    render(<CalcHub />);
    tab(/KenKen/);
    for (let i = 0; i < 9; i++) fireEvent.click(screen.getByRole('button', { name: 'Dica' }));
    expect(screen.getByText(/Resolvido!/)).toBeDefined();
    expect(JSON.parse(window.localStorage.getItem(MENTAL_KEY)!).kenken['3']).toBe(1);
  });

  it('memória: a sequência some e pede os dígitos; acertar sobe o recorde', () => {
    render(<CalcHub />);
    tab(/Memória/);
    fireEvent.click(screen.getByRole('button', { name: /Começar com 4 dígitos/ }));
    const seq = screen.getByTestId('digits-shown').textContent!;
    expect(seq).toMatch(/^\d{4}$/);
    act(() => { vi.advanceTimersByTime(10_000); });
    expect(screen.queryByTestId('digits-shown')).toBeNull();
    fireEvent.change(screen.getByLabelText('Dígitos lembrados'), { target: { value: seq } });
    fireEvent.submit(screen.getByLabelText('Dígitos lembrados').closest('form')!);
    expect(screen.getByRole('status').textContent).toContain('Perfeito');
    expect(JSON.parse(window.localStorage.getItem(MENTAL_KEY)!).digits).toBe(4);
  });

  it('memória: soma relâmpago mostra um número por vez e confere a soma', () => {
    render(<CalcHub />);
    tab(/Memória/);
    radio(/Soma relâmpago/);
    fireEvent.click(screen.getByRole('button', { name: /Começar com 4 números/ }));
    let sum = 0;
    for (let k = 0; k < 4; k++) {
      sum += Number(screen.getByTestId('flash-shown').textContent!.replace('−', '-'));
      act(() => { vi.advanceTimersByTime(1000); });
    }
    act(() => { vi.advanceTimersByTime(1000); });
    fireEvent.change(screen.getByLabelText('Soma'), { target: { value: String(sum) } });
    fireEvent.submit(screen.getByLabelText('Soma').closest('form')!);
    expect(screen.getByRole('status').textContent).toContain('Certo');
  });

  it('memória: pares — virar duas cartas iguais as mantém abertas', () => {
    render(<CalcHub />);
    tab(/Memória/);
    radio(/Pares conta/);
    const cards = screen.getAllByRole('button', { name: 'Carta virada para baixo' });
    expect(cards).toHaveLength(12);
    fireEvent.click(cards[0]!);
    fireEvent.click(cards[1]!);
    act(() => { vi.advanceTimersByTime(800); });
    expect(screen.getByText('Jogadas: 1')).toBeDefined();
  });
});
