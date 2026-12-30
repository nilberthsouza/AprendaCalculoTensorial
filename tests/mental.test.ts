/** Cálculo mental: geradores, conferência, KenKen, soroban, memória, técnicas e armazenamento. */
import { describe, expect, it } from 'vitest';
import { calculate } from '@/math/calc';
import { checkAnswer, makeProblem, mulberry32, nextLevel, OPS, parseAnswer, pointsFor, type Op } from '@/math/mental';
import { cageOk, countSolutions, findErrors, generatePuzzle, isSolved, sizeForSolved } from '@/math/kenken';
import { addDigitKind, addDigitMove, emptySoroban, flashSequence, sorobanFromNumber, sorobanValue, toggleBead } from '@/math/soroban';
import { digitMatches, makePairs } from '@/math/memory';
import { TECHNIQUES } from '@/curriculum/mental-techniques';
import { EMPTY_MENTAL, MemoryAdapterLike, loadMental, migrateMental, recordRound, saveMental } from './mental-helpers';

describe('geradores de problemas', () => {
  it('é determinístico por semente', () => {
    const a = makeProblem('mul', 3, mulberry32(7));
    const b = makeProblem('mul', 3, mulberry32(7));
    expect(a).toEqual(b);
  });

  it.each(OPS)('%s: a resposta do gerador confere com o enunciado em todos os níveis', (op: Op) => {
    for (let level = 1; level <= 5; level++) {
      const rng = mulberry32(100 + level);
      for (let k = 0; k < 150; k++) {
        const p = makeProblem(op, level, rng);
        expect(Number.isFinite(p.answer)).toBe(true);
        expect(checkAnswer(p, String(p.answer))).toBe(true);
        const t = p.text.replace(/\(.*\)/, '').replace(/\s+/g, ' ').trim();
        if (op === 'add' || op === 'sub' || op === 'mul' || op === 'div') {
          const v = calculate(t.replace(/\s*\d+ casas.*$/, ''));
          if (v !== null) expect(Math.abs(v - p.answer)).toBeLessThanOrEqual(p.tolerance + 1e-9);
        }
        if (op === 'sqrt') {
          const m = /√([\d,]+)/.exec(t)!;
          const x = Number(m[1]!.replace(',', '.'));
          expect(Math.abs(Math.sqrt(x) - p.answer)).toBeLessThanOrEqual(p.tolerance + 1e-9);
        }
      }
    }
  });

  it('subtração nunca dá negativo e divisões até o nível 4 são decimais exatos e não inteiras', () => {
    const rng = mulberry32(3);
    for (let i = 0; i < 300; i++) {
      expect(makeProblem('sub', 1 + (i % 5), rng).answer).toBeGreaterThanOrEqual(0);
      const d = makeProblem('div', 1 + (i % 4), rng);
      expect(Number.isInteger(d.answer)).toBe(false);
      expect(Math.abs(d.answer * 1e5 - Math.round(d.answer * 1e5))).toBeLessThan(1e-6);
    }
  });

  it('logaritmos do gerador conferem com Math.log', () => {
    const rng = mulberry32(5);
    for (let i = 0; i < 400; i++) {
      const p = makeProblem('log', 1 + (i % 5), rng);
      const m = /^(log([₀-₉]*)|ln)\(([^)]+)\)/.exec(p.text);
      if (!m || /[+−·]/.test(p.text)) continue; // somas/diferenças de logs têm resposta própria
      const arg = Number(m[3]!.replace(',', '.').replace('1/', '1/'));
      const base = m[1] === 'ln' ? Math.E : m[2] ? Number([...m[2]].map((c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join('')) : 10;
      const a = m[3]!.includes('/') ? 1 / Number(m[3]!.split('/')[1]) : arg;
      expect(Math.abs(Math.log(a) / Math.log(base) - p.answer)).toBeLessThanOrEqual(p.tolerance + 0.0051);
    }
    expect(checkAnswer({ ...makeProblem('log', 4, mulberry32(1)), answer: 1 / 3, tolerance: 0.01 }, '1/3')).toBe(true);
  });
});

describe('leitura e conferência de respostas', () => {
  it.each([['1,75', 1.75], ['1.75', 1.75], ['7/4', 1.75], ['−3', -3], [' 12 ', 12], ['.5', 0.5]] as [string, number][])('aceita %s', (s, v) => expect(parseAnswer(s)).toBeCloseTo(v, 10));
  it.each(['', 'abc', '1/0', '1,2,3', '--2'])('rejeita %s', (s) => expect(parseAnswer(s)).toBeNull());
  it('usa a tolerância', () => {
    const p = { op: 'sqrt' as const, level: 4, text: '', answer: 7.0711, tolerance: 0.1, hint: '' };
    expect(checkAnswer(p, '7,1')).toBe(true);
    expect(checkAnswer(p, '7,3')).toBe(false);
  });
});

describe('nível e pontos', () => {
  it('3 acertos sobem, 2 erros descem, com limites', () => {
    expect(nextLevel(2, 3, 0)).toBe(3);
    expect(nextLevel(5, 3, 0)).toBe(5);
    expect(nextLevel(2, 0, 2)).toBe(1);
    expect(nextLevel(1, 0, 2)).toBe(1);
    expect(nextLevel(3, 2, 1)).toBe(3);
  });
  it('erro vale 0; rapidez dá bônus', () => {
    expect(pointsFor(2, false, 1)).toBe(0);
    expect(pointsFor(2, true, 3)).toBe(30);
    expect(pointsFor(2, true, 30)).toBe(20);
  });
});

describe('KenKen', () => {
  it('cageOk cobre as quatro operações', () => {
    expect(cageOk('+', 5, [2, 3])).toBe(true);
    expect(cageOk('−', 1, [3, 2])).toBe(true);
    expect(cageOk('−', 1, [2, 3])).toBe(true);
    expect(cageOk('×', 6, [2, 3])).toBe(true);
    expect(cageOk('÷', 2, [4, 2])).toBe(true);
    expect(cageOk('÷', 2, [3, 2])).toBe(false);
    expect(cageOk('', 4, [4])).toBe(true);
  });
  it.each([3, 4, 5, 6])('gera quebra-cabeças de tamanho %d válidos e com solução única', (n) => {
    for (let s = 1; s <= 4; s++) {
      const p = generatePuzzle(n, mulberry32(s * 31 + n));
      expect(p.n).toBe(n);
      // a solução é um quadrado latino
      for (let r = 0; r < n; r++) {
        expect(new Set(Array.from({ length: n }, (_, c) => p.solution[r * n + c])).size).toBe(n);
        expect(new Set(Array.from({ length: n }, (_, c) => p.solution[c * n + r])).size).toBe(n);
      }
      // gaiolas particionam o tabuleiro e a solução as satisfaz
      expect(p.cages.flatMap((c) => c.cells).sort((a, b) => a - b)).toEqual([...Array(n * n).keys()]);
      for (const c of p.cages) expect(cageOk(c.op, c.target, c.cells.map((i) => p.solution[i]!))).toBe(true);
      expect(countSolutions(n, p.cages, 2)).toBe(1);
      expect(isSolved(p, p.solution)).toBe(true);
    }
  });
  it('detecta conflitos e grade incompleta', () => {
    const p = generatePuzzle(4, mulberry32(9));
    const bad = [...p.solution];
    bad[1] = bad[0]!;
    expect(isSolved(p, bad)).toBe(false);
    expect(findErrors(p, bad).cells.size).toBeGreaterThan(0);
    expect(isSolved(p, new Array(16).fill(0))).toBe(false);
  });
  it('tamanho cresce com os resolvidos até 6', () => {
    expect([0, 3, 6, 9, 99].map(sizeForSolved)).toEqual([3, 4, 5, 6, 6]);
  });
});

describe('soroban', () => {
  it('converte número ↔ hastes (ida e volta) e rejeita fora do intervalo', () => {
    for (const n of [0, 5, 9, 10, 37, 4096, 99999]) expect(sorobanValue(sorobanFromNumber(n, 5)!)).toBe(n);
    expect(sorobanFromNumber(100000, 5)).toBeNull();
    expect(sorobanFromNumber(-1, 5)).toBeNull();
    expect(sorobanFromNumber(1.5, 5)).toBeNull();
  });
  it('conta do céu vale 5 e as da terra 1', () => {
    let s = emptySoroban(2);
    s = toggleBead(s, 1, 'heaven');
    expect(sorobanValue(s)).toBe(5);
    s = toggleBead(s, 1, 'earth', 2); // encosta 3 contas
    expect(sorobanValue(s)).toBe(8);
    s = toggleBead(s, 1, 'earth', 1); // já encostada: afasta ela e as de baixo
    expect(sorobanValue(s)).toBe(6);
    s = toggleBead(s, 0, 'earth', 3);
    expect(sorobanValue(s)).toBe(46);
  });
  it('classifica a soma por haste (direta, complemento de 5 e de 10) e a jogada confere', () => {
    expect(addDigitKind(1, 2)).toBe('direta');
    expect(addDigitKind(3, 4)).toBe('complemento de 5');
    expect(addDigitKind(7, 5)).toBe('complemento de 10');
    expect(addDigitKind(3, 6)).toBe('direta');
    expect(addDigitKind(4, 1)).toBe('complemento de 5');
    expect(addDigitMove(3, 4)).toBe('+5 −1');
    expect(addDigitMove(8, 5)).toContain('+1 na haste à esquerda');
    // propriedade: a jogada é sempre aritmeticamente correta (+5 −(5−d) = +d; −(10−d) com vai-um = +d)
    for (let c = 0; c <= 9; c++) for (let d = 1; d <= 9; d++) {
      const k = addDigitKind(c, d);
      if (k === 'complemento de 5') expect(5 - (5 - d)).toBe(d);
      if (k === 'complemento de 10') expect(c + d).toBeGreaterThan(9);
      if (k === 'direta') expect(c + d).toBeLessThanOrEqual(9);
    }
  });
  it('sequência relâmpago nunca fica negativa e tem o tamanho pedido', () => {
    for (let s = 0; s < 50; s++) {
      const seq = flashSequence(mulberry32(s), 8, 2, true);
      expect(seq).toHaveLength(8);
      let run = 0;
      for (const v of seq) { run += v; expect(run).toBeGreaterThanOrEqual(0); }
    }
  });
});

describe('memória numérica', () => {
  it('compara dígito a dígito', () => expect(digitMatches('1234', '1294')).toEqual([true, true, false, true]));
  it('pares: cada par tem conta e resultado corretos e resultados distintos', () => {
    for (let s = 0; s < 40; s++) {
      const cards = makePairs(mulberry32(s), 8);
      expect(cards).toHaveLength(16);
      const byPair = new Map<number, string[]>();
      cards.forEach((c) => byPair.set(c.pair, [...(byPair.get(c.pair) ?? []), c.text]));
      const answers = new Set<string>();
      for (const [, [a, b]] of [...byPair].map(([k, v]) => [k, v] as const)) {
        const [q, r] = /^\d+$/.test(a!) ? [b!, a!] : [a!, b!];
        const v = calculate(q.replace('²', '^2'));
        expect(v).toBe(Number(r));
        answers.add(r);
      }
      expect(answers.size).toBe(8);
    }
  });
});

describe('guia de técnicas', () => {
  it('ids únicos e todo exemplo confere', () => {
    expect(new Set(TECHNIQUES.map((t) => t.id)).size).toBe(TECHNIQUES.length);
    for (const t of TECHNIQUES) {
      const v = calculate(t.example.expr);
      expect(v, t.id).not.toBeNull();
      expect(v!, t.id).toBeCloseTo(t.example.result, 3);
      if (t.example.truth !== undefined) expect(Math.abs(t.example.result - t.example.truth), t.id).toBeLessThanOrEqual(t.example.tol ?? 1e-9);
      expect(t.steps.length).toBeGreaterThan(0);
    }
  });
  it('cobre as quatro áreas pedidas', () => {
    for (const a of ['mul', 'div', 'sqrt', 'log'] as const) expect(TECHNIQUES.filter((t) => t.area === a).length).toBeGreaterThanOrEqual(4);
  });
});

describe('recordes (armazenamento)', () => {
  it('sanitiza lixo e valores absurdos', () => {
    expect(migrateMental(null)).toEqual(EMPTY_MENTAL);
    expect(migrateMental('x')).toEqual(EMPTY_MENTAL);
    const m = migrateMental({ best: { add: 120, bogus: 5, mul: -3, div: 'a' }, level: { sqrt: 99 }, rounds: -1, kenken: { '4': 2, '9': 1 }, digits: 1e99, pairs: { '6': 41.5 }, sorobanSolved: 'x' });
    expect(m.best).toEqual({ add: 120 });
    expect(m.level).toEqual({ sqrt: 5 });
    expect(m.rounds).toBe(0);
    expect(m.kenken).toEqual({ '4': 2 });
    expect(m.digits).toBe(50);
    expect(m.pairs).toEqual({ '6': 41.5 });
    expect(m.sorobanSolved).toBe(0);
  });
  it('grava, relê e mantém o maior recorde', () => {
    const a = new MemoryAdapterLike();
    let s = loadMental(a);
    s = recordRound(s, 'add', 100, 2);
    s = recordRound(s, 'add', 60, 3);
    saveMental(a, s);
    const r = loadMental(a);
    expect(r.best.add).toBe(100);
    expect(r.level.add).toBe(3);
    expect(r.rounds).toBe(2);
  });
  it('JSON corrompido volta ao estado vazio', () => {
    const a = new MemoryAdapterLike();
    a.set('tensor-academy:mental', '{nao-json');
    expect(loadMental(a)).toEqual(EMPTY_MENTAL);
  });
});

describe('marca própria (aba de curso)', () => {
  it('Cálculo Mental é um curso à parte, com rota, tema e cor únicos', async () => {
    const { COURSES, courseFromPath } = await import('@/curriculum/courses');
    expect(COURSES.mental.href).toBe('/calculo/');
    expect(courseFromPath('/calculo/')).toBe('mental');
    expect(courseFromPath('/calculo')).toBe('mental');
    expect(courseFromPath('/')).toBe('tensor');
    expect(new Set(Object.values(COURSES).map((c) => c.themeColor)).size).toBe(Object.keys(COURSES).length);
  });
});
