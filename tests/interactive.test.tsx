/** Exercícios de montar (frase/matriz) e arrastar: validação, interação por toque e por arraste. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ExerciseView } from '@/components/exercises/ExerciseView';
import { validateExercise } from '@/engine/exercise-engine/validate';
import { evaluate } from '@/engine/exercise-engine/evaluate';
import { matrixBuild, ordering } from '@/curriculum/helpers';
import type { Exercise } from '@/types/curriculum';

afterEach(cleanup);

const ex = (s: { kind: 'exercise'; exercise: Exercise }) => s.exercise;
const sentence = ex(
  ordering({
    id: 't-ord',
    d: 2,
    concepts: ['x'],
    prompt: 'Monte a frase',
    items: ['um', 'dois', 'três'],
    distractors: ['quatro', 'cinco'],
    explanation: 'e',
  }),
);
const grid = ex(matrixBuild({ id: 't-grid', d: 2, concepts: ['x'], prompt: 'Monte F', matrix: [[1, 2], [0, 3]], tokens: [1, 2, 0, 3, 5], explanation: 'e' }));

const setup = (e: Exercise) => {
  const onSubmit = vi.fn();
  render(<ExerciseView exercise={e} onSubmit={onSubmit} onContinue={() => {}} />);
  return onSubmit;
};
const verify = () => fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));

describe('validação de exercícios de montar', () => {
  it('rejeita distrator igual a item e grade sem os números necessários', () => {
    expect(validateExercise({ ...(sentence as unknown as Record<string, unknown>), distractors: ['dois'] } as Exercise)).toEqual([expect.stringContaining('distrator')]);
    expect(validateExercise({ ...(grid as unknown as Record<string, unknown>), grid: { tokens: ['1', '2', '0'] } } as Exercise)[0]).toContain('não contém o número 3');
    expect(validateExercise(sentence)).toEqual([]);
    expect(validateExercise(grid)).toEqual([]);
  });
  it('avaliação da grade usa o mesmo motor das matrizes digitadas', () => {
    expect(evaluate(grid, { kind: 'text', text: '1 2; 0 3' }).correct).toBe(true);
    expect(evaluate(grid, { kind: 'text', text: '2 1; 0 3' }).correct).toBe(false);
  });
});

describe('montar a frase (distratores)', () => {
  it('mostra as peças extras e só habilita Verificar com a sequência completa; acerta por toque', () => {
    const submit = setup(sentence);
    expect(screen.getAllByRole('button').filter((b) => b.className.includes('order-chip'))).toHaveLength(5);
    expect((screen.getByRole('button', { name: 'Verificar' }) as HTMLButtonElement).disabled).toBe(true);
    for (const t of ['um', 'dois', 'três']) fireEvent.click(screen.getByRole('button', { name: t }));
    verify();
    expect(submit).toHaveBeenCalledWith(true);
  });
  it('erra se usar distrator', () => {
    const submit = setup(sentence);
    for (const t of ['um', 'quatro', 'três']) fireEvent.click(screen.getByRole('button', { name: t }));
    verify();
    expect(submit).toHaveBeenCalledWith(false);
  });
  it('arrastar e soltar posiciona a peça na casa escolhida e devolve ao banco', () => {
    const submit = setup(sentence);
    const slots = screen.getAllByRole('listitem');
    const drop = (tok: string, i: number) => {
      fireEvent.dragStart(screen.getByRole('button', { name: tok }));
      fireEvent.drop(slots[i]!);
    };
    drop('três', 2);
    drop('um', 0);
    drop('dois', 1);
    verify();
    expect(submit).toHaveBeenCalledWith(true);
  });
});

describe('montar a matriz', () => {
  it('toque: números vão para as casas livres, na ordem de leitura', () => {
    const submit = setup(grid);
    for (const t of ['1', '2', '0', '3']) fireEvent.click(screen.getAllByRole('button', { name: t })[0]!);
    verify();
    expect(submit).toHaveBeenCalledWith(true);
  });
  it('arrastar para casas específicas; distrator 5 faz errar', () => {
    const submit = setup(grid);
    const cells = screen.getByRole('group').children;
    const put = (tok: string, i: number) => {
      fireEvent.dragStart(screen.getAllByRole('button', { name: tok })[0]!);
      fireEvent.drop(cells[i]!);
    };
    put('3', 3);
    put('0', 2);
    put('5', 1);
    put('1', 0);
    verify();
    expect(submit).toHaveBeenCalledWith(false);
  });
  it('tocar numa casa preenchida devolve o número ao banco', () => {
    setup(grid);
    fireEvent.click(screen.getAllByRole('button', { name: '1' })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Linha 1, coluna 1: 1/ }));
    expect(screen.getAllByRole('button', { name: '1' })).toHaveLength(1);
  });
});
