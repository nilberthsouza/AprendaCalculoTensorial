/** Calculadora do rascunho: analisador próprio, sem eval. */
import { describe, expect, it } from 'vitest';
import { calculate, formatResult } from '@/math/calc';

describe('calculate', () => {
  it.each([
    ['1+2*3', 7],
    ['(1+2)*3', 9],
    ['2^3^2', 512], // potência associa à direita
    ['-2^2', -4],
    ['2*-3', -6],
    ['10/4', 2.5],
    ['1,5+1,5', 3],
    ['2(3+4)', 14],
    ['√(9+16)', 5],
    ['sqrt(2)*sqrt(2)', 2],
    ['3×4−5÷5', 11],
    ['2pi', 2 * Math.PI],
    ['(1+2i)', null],
    ['', null],
    ['1/0', null],
    ['2+', null],
    ['(1+2', null],
    ['1+2)', null],
    ['alert(1)', null],
    ['2 + 3', 5],
  ] as [string, number | null][])('%s', (src, want) => {
    const got = calculate(src);
    if (want === null) expect(got).toBeNull();
    else expect(got).toBeCloseTo(want, 10);
  });

  it('formata com vírgula decimal e sem ruído de ponto flutuante', () => {
    expect(formatResult(0.1 + 0.2)).toBe('0,3');
    expect(formatResult(14)).toBe('14');
    expect(formatResult(-2.5)).toBe('-2,5');
  });

  it('confere contas que aparecem nos exercícios', () => {
    expect(calculate('3^2+4^2')).toBe(25);
    expect(calculate('2*1-(-1)*2')).toBe(4); // parte real de (2−i)(1+2i)
    expect(calculate('1/√2')).toBeCloseTo(Math.SQRT1_2, 12);
  });
});
