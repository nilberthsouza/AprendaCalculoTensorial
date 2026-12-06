import { describe, expect, it } from 'vitest';
import { evaluate, describeCorrect } from '@/engine/exercise-engine/evaluate';
import { parseMatrix, parseNumber, parseVector, normalizeText } from '@/engine/exercise-engine/parse';
import { seededShuffle, shuffleDifferent } from '@/engine/exercise-engine/shuffle';
import { validateExercise, validateLesson } from '@/engine/exercise-engine/validate';
import { choice, written, match, ordering, lesson, learn } from '@/curriculum/helpers';
import type { Exercise } from '@/types/curriculum';

const ex = (s: { kind: string; exercise?: Exercise }) => (s as { exercise: Exercise }).exercise;

describe('parse de respostas', () => {
  it('números, frações e decimais', () => {
    expect(parseNumber('7')).toBe(7);
    expect(parseNumber(' -3/4 ')).toBe(-0.75);
    expect(parseNumber('0,5')).toBe(0.5);
    expect(parseNumber('1/0')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
  });
  it('vetores em vários formatos', () => {
    expect(parseVector('(2, 3)')).toEqual([2, 3]);
    expect(parseVector('[1/2 , 3]')).toEqual([0.5, 3]);
    expect(parseVector('2 3')).toEqual([2, 3]);
    expect(parseVector('2;3')).toEqual([2, 3]);
    expect(parseVector('2,x')).toBeNull();
  });
  it('matrizes em vários formatos', () => {
    expect(parseMatrix('1 2; 3 4')).toEqual([[1, 2], [3, 4]]);
    expect(parseMatrix('[[1,2],[3,4]]')).toEqual([[1, 2], [3, 4]]);
    expect(parseMatrix('1/2 0; 0 1')).toEqual([[0.5, 0], [0, 1]]);
    expect(parseMatrix('(1 2)(3 4)')).toEqual([[1, 2], [3, 4]]);
    expect(parseMatrix('1 2; 3')).toBeNull();
  });
  it('normaliza texto', () => {
    expect(normalizeText('  Matriz  Forward! ')).toBe('matriz forward');
  });
});

describe('avaliação de respostas', () => {
  const c = ex(choice('naming', { id: 'c1', d: 1, concepts: ['x'], prompt: 'p', choices: ['A', 'B', 'C'], correct: 1, explanation: 'e' }));
  const wv = ex(written('mental', { id: 'w1', d: 1, concepts: ['x'], prompt: 'p', answer: { kind: 'vector', value: [2, 1] }, explanation: 'e' }));
  const wm = ex(written('written', { id: 'w2', d: 1, concepts: ['x'], prompt: 'p', answer: { kind: 'matrix', value: [[0.5, 0], [0, 1]] }, explanation: 'e' }));
  const wn = ex(written('mental', { id: 'w3', d: 1, concepts: ['x'], prompt: 'p', answer: { kind: 'number', value: -5 }, explanation: 'e' }));
  const wt = ex(written('written', { id: 'w4', d: 1, concepts: ['x'], prompt: 'p', answer: { kind: 'text', accepted: ['contravariante'] }, explanation: 'e' }));
  const m = ex(match({ id: 'm1', d: 1, concepts: ['x'], prompt: 'p', pairs: [['a', '1'], ['b', '2']], explanation: 'e' }));
  const o = ex(ordering({ id: 'o1', d: 1, concepts: ['x'], prompt: 'p', items: ['x', 'y', 'z'], explanation: 'e' }));

  it('múltipla escolha', () => {
    expect(evaluate(c, { kind: 'choice', choice: 'b' }).correct).toBe(true);
    expect(evaluate(c, { kind: 'choice', choice: 'a' }).correct).toBe(false);
    expect(describeCorrect(c)).toBe('B');
  });
  it('vetor/matriz/número/texto', () => {
    expect(evaluate(wv, { kind: 'text', text: '(2,1)' }).correct).toBe(true);
    expect(evaluate(wv, { kind: 'text', text: '(1,2)' }).correct).toBe(false);
    expect(evaluate(wv, { kind: 'text', text: '(2,1,0)' }).correct).toBe(false);
    expect(evaluate(wm, { kind: 'text', text: '1/2 0; 0 1' }).correct).toBe(true);
    expect(evaluate(wm, { kind: 'text', text: '0.5 0; 0 2' }).correct).toBe(false);
    expect(evaluate(wn, { kind: 'text', text: '-5' }).correct).toBe(true);
    expect(evaluate(wt, { kind: 'text', text: ' Contravariante ' }).correct).toBe(true);
  });
  it('formato inválido não conta como erro', () => {
    expect(evaluate(wv, { kind: 'text', text: 'banana' }).invalid).toBe(true);
    expect(evaluate(wn, { kind: 'text', text: '' }).invalid).toBe(true);
    expect(evaluate(wn, { kind: 'choice', choice: 'a' }).invalid).toBe(true);
  });
  it('associação e ordenação', () => {
    expect(evaluate(m, { kind: 'match', pairs: { a: '1', b: '2' } }).correct).toBe(true);
    expect(evaluate(m, { kind: 'match', pairs: { a: '2', b: '1' } }).correct).toBe(false);
    expect(evaluate(m, { kind: 'match', pairs: { a: '1' } }).invalid).toBe(true);
    expect(evaluate(o, { kind: 'order', order: ['x', 'y', 'z'] }).correct).toBe(true);
    expect(evaluate(o, { kind: 'order', order: ['y', 'x', 'z'] }).correct).toBe(false);
  });
});

describe('embaralhamento e validação', () => {
  it('é determinístico e preserva elementos', () => {
    const a = seededShuffle([1, 2, 3, 4, 5], 'x');
    expect(a).toEqual(seededShuffle([1, 2, 3, 4, 5], 'x'));
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5]);
  });
  it('shuffleDifferent não devolve a ordem original', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) expect(shuffleDifferent(['p', 'q', 'r'], seed)).not.toEqual(['p', 'q', 'r']);
  });
  it('detecta exercícios inválidos', () => {
    const bad = ex(choice('naming', { id: 'b1', d: 1, concepts: [], prompt: '', choices: ['A', 'A'], correct: 0, explanation: '' }));
    const errs = validateExercise(bad);
    expect(errs.join('|')).toMatch(/enunciado vazio/);
    expect(errs.join('|')).toMatch(/explicação vazia/);
    expect(errs.join('|')).toMatch(/sem conceitos/);
    expect(errs.join('|')).toMatch(/rótulo repetido/);
    const l = lesson('l', 't', 's', [learn('s1', 'T', 'corpo')]);
    expect(validateLesson(l).join('|')).toMatch(/sem exercícios/);
  });
});
