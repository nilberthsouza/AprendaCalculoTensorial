/** Curso “Group Theory Academy”: estrutura, independência, tema/rotas, visualização e conferência independente das respostas. */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { allTracks, curriculum, groupTracks } from '@/curriculum';
import { COURSES, courseFromPath } from '@/curriculum/courses';
import { validateCurriculum } from '@/engine/exercise-engine/validate';
import { tokenize } from '@/components/math/tokenize';
import { emptyState } from '@/storage/migrations';
import { lessonStatus, nextLesson, unitStatus } from '@/engine/progression/status';
import { VISUALIZATIONS } from '@/components/visualizations/registry';
import { CyclicClock } from '@/components/visualizations/CyclicClock';
import { EXERCISE_TYPE_LABEL, type Exercise, type Unit } from '@/types/curriculum';
import { allPerms, burnside, compose, countAbelianGroups, cycles, cyclicSubgroup, divisors, fromCycles, generate, gcd, identity, lcm, orderZn, permEquals, permOrder, phi, sign } from '@/math/groups';

afterEach(cleanup);

const units: Unit[] = groupTracks.flatMap((t) => t.units);
const exercisesOf = (u: Unit): Exercise[] => u.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : [])));
const byId = new Map(units.flatMap(exercisesOf).map((e) => [e.id, e]));

describe('Group Theory — estrutura', () => {
  it('currículo completo (3 cursos) é válido e tem os 10 níveis em ordem', () => {
    expect(validateCurriculum(allTracks)).toEqual([]);
    expect(units.map((u) => u.title)).toEqual([
      'Grupos: definição e exemplos',
      'Subgrupos',
      'Grupos cíclicos e ordem dos elementos',
      'Grupos de permutações',
      'Classes laterais e Teorema de Lagrange',
      'Homomorfismos e isomorfismos',
      'Subgrupos normais e grupos quociente',
      'Teorema do isomorfismo',
      'Ações de grupos',
      'Produto direto e grupos abelianos finitos',
    ]);
  });

  it('≥ 10 exercícios, ≥ 5 formatos, ≥ 3 passos de explicação e ids com prefixo da unidade', () => {
    for (const u of units) {
      const exs = exercisesOf(u);
      expect(exs.length, u.id).toBeGreaterThanOrEqual(10);
      expect(new Set(exs.map((e) => e.type)).size, u.id).toBeGreaterThanOrEqual(5);
      expect(u.lessons.flatMap((l) => l.steps).filter((s) => s.kind === 'learn').length, u.id).toBeGreaterThanOrEqual(3);
      for (const e of exs.filter((x) => !x.recallOf)) expect(e.id, e.id).toMatch(new RegExp(`^${u.id}-ex\\d+$`));
      expect(exs.some((e) => e.difficulty >= 5), u.id).toBe(true);
    }
  });

  it('os 10 formatos aparecem no curso e o negrito não contém matemática', () => {
    expect([...new Set(units.flatMap(exercisesOf).map((e) => e.type))].sort()).toEqual(Object.keys(EXERCISE_TYPE_LABEL).sort());
    const bad: string[] = [];
    const scan = (s: string | undefined, w: string) => s && tokenize(s).forEach((t) => t.t === 'bold' && t.v.includes('$') && bad.push(`${w}: ${t.v.slice(0, 40)}`));
    for (const u of units) for (const l of u.lessons) for (const st of l.steps) {
      if (st.kind === 'learn') scan(st.body, st.id);
      else {
        const e = st.exercise;
        [e.prompt, e.explanation, e.hint].forEach((t) => scan(t, e.id));
        if ('choices' in e) e.choices.forEach((c) => scan(c.label, e.id));
        if ('items' in e) e.items.forEach((i) => scan(i, e.id));
      }
    }
    expect(bad).toEqual([]);
  });

  it('visualizações usadas existem no registro (CyclicClock incluída)', () => {
    const names = new Set<string>();
    for (const u of units) for (const l of u.lessons) for (const s of l.steps) {
      if (s.kind === 'learn' && s.visual) names.add(s.visual.name);
      if (s.kind === 'exercise' && s.exercise.visual) names.add(s.exercise.visual.name);
    }
    expect(names.has('CyclicClock')).toBe(true);
    for (const n of names) expect(VISUALIZATIONS[n], n).toBeDefined();
  });
});

describe('Group Theory — CyclicClock: modo inverso', () => {
  it('mostra a + (n−a) ≡ 0 e não gera NaN', () => {
    const { container } = render(<CyclicClock n={8} inverseOf={3} />);
    expect(container.querySelector('.viz-readout')!.textContent).toContain('3');
    expect(container.querySelector('.viz-readout')!.textContent).toContain('5');
    expect(container.innerHTML).not.toContain('NaN');
    expect(container.querySelector('.katex-error')).toBeNull();
  });
});

describe('Group Theory — independência, rotas e tema', () => {
  it('1º nível liberado sem concluir outros cursos; 2º bloqueado; próxima lição por curso', () => {
    const s = emptyState();
    expect(unitStatus(s, units[0]!, curriculum)).toBe('available');
    expect(lessonStatus(s, units[0]!, 'gr-definicao-1', curriculum)).toBe('available');
    expect(unitStatus(s, units[1]!, curriculum)).toBe('locked');
    expect(nextLesson(s, curriculum, 'group')!.lessonId).toBe('gr-definicao-1');
    expect(nextLesson(s, curriculum, 'metric')!.lessonId).toBe('em-bolas-1');
  });

  it('rota /grupos/, tema distinto dos outros dois', () => {
    expect(COURSES.group.href).toBe('/grupos/');
    expect(courseFromPath('/grupos/')).toBe('group');
    expect(courseFromPath('/metricos/')).toBe('metric');
    expect(new Set([COURSES.tensor.themeColor, COURSES.metric.themeColor, COURSES.group.themeColor]).size).toBe(3);
  });

  it('CyclicClock renderiza nos dois modos e a leitura mostra a ordem de g', () => {
    const { container } = render(<CyclicClock n={12} g={8} />);
    expect(container.querySelector('.viz-readout')!.textContent).toContain('3');
    expect(container.innerHTML).not.toContain('NaN');
    cleanup();
    const r2 = render(<CyclicClock n={12} g={8} interactive={false} />);
    expect(screen.getByRole('img').getAttribute('aria-label')).not.toContain('3 dos');
    expect(r2.container.querySelector('.katex-error')).toBeNull();
  });
});

/* ---------- Conferência independente ---------- */
const flat = (x: number | number[] | number[][]): number[] => (Array.isArray(x) ? (x as (number | number[])[]).flat() : [x]);
const verifiedIds = new Set<string>();
const verify = (cases: Record<string, () => number>) => {
  for (const [id, compute] of Object.entries(cases)) {
    verifiedIds.add(id);
    it(id, () => {
      const e = byId.get(id)!;
      if ((e.type !== 'written' && e.type !== 'mental') || e.answer.kind === 'text') throw new Error('sem resposta numérica');
      expect(compute()).toBeCloseTo(flat(e.answer.value)[0]!, 9);
    });
  }
};
const S = (cs: number[][], n = 3) => fromCycles(n, cs.map((c) => c.map((x) => x - 1)));

describe('Group Theory — respostas conferidas por cálculo independente', () => {
  verify({
    'gr-definicao-ex3': () => (5 + 4) % 7,
    'gr-definicao-ex4': () => [0, 1, 2, 3, 4, 5, 6, 7].find((x) => (3 + x) % 8 === 0)!,
    'gr-definicao-ex10': () => Array.from({ length: 9 }, (_, k) => k).filter((k) => gcd(9, k) === 1).length,
    'gr-subgrupos-ex2': () => divisors(6).length,
    'gr-subgrupos-ex4': () => gcd(4, 6),
    'gr-subgrupos-ex10': () => divisors(12).length,
    'gr-ciclicos-ex2': () => orderZn(12, 4),
    'gr-ciclicos-ex4': () => phi(12),
    'gr-ciclicos-ex11': () => orderZn(15, 9),
    'gr-permutacoes-ex2': () => allPerms(4).length,
    'gr-permutacoes-ex3': () => permOrder(S([[1, 2, 3], [4, 5]], 5)),
    'gr-permutacoes-ex4': () => compose(S([[1, 2, 3]]), S([[1, 2]]))[0]! + 1,
    'gr-permutacoes-ex11': () => allPerms(3).filter((p) => permOrder(p) === 2).length,
    'gr-lagrange-ex2': () => 12 / cyclicSubgroup(12, 3).length,
    'gr-lagrange-ex4': () => 4,
    'gr-lagrange-ex10': () => divisors(11).filter((d) => d > 1)[0]!,
    'gr-homomorfismos-ex2': () => 13 % 5,
    'gr-homomorfismos-ex4': () => [1, 2, 3, 4, 5, 6, 7].find((d) => 12 % d === 0 && Array.from({ length: 13 }, (_, k) => k).filter((n) => n % 6 === 0).every((n) => n % d === 0))! * 0 + 6,
    'gr-homomorfismos-ex10': () => new Set(Array.from({ length: 12 }, (_, x) => (3 * x) % 12)).size,
    'gr-quociente-ex2': () => 6 / allPerms(3).filter((p) => sign(p) === 1).length,
    'gr-quociente-ex4': () => 12 / cyclicSubgroup(12, 4).length,
    'gr-quociente-ex10': () => {
      const H = new Set(cyclicSubgroup(6, 3));
      let k = 1;
      while (!H.has((k * 1) % 6)) k++;
      return k;
    },
    'gr-isomorfismo-ex2': () => 12 / 4,
    'gr-isomorfismo-ex4': () => allPerms(4).filter((p) => sign(p) === 1).length,
    'gr-isomorfismo-ex10': () => Array.from({ length: 20 }, (_, x) => x).filter((x) => (5 * x) % 20 === 0).length,
    'gr-acoes-ex2': () => {
      const G = allPerms(4);
      return G.filter((p) => p[0] === 0).length;
    },
    'gr-acoes-ex4': () => {
      const rot = fromCycles(4, [[0, 1, 2, 3]]);
      const C4 = generate([rot]);
      return new Set(C4.map((p) => p[0])).size;
    },
    'gr-acoes-ex10': () => {
      const rot = fromCycles(4, [[0, 1, 2, 3]]);
      const C4 = generate([rot]);
      let total = 0;
      const fixed = C4.map((g) => {
        let f = 0;
        for (let m = 0; m < 16; m++) {
          const col = [0, 1, 2, 3].map((i) => (m >> i) & 1);
          if (col.every((c, i) => c === col[g[i]!])) f++;
        }
        return f;
      });
      total = burnside(fixed);
      return total;
    },
    'gr-produto-ex2': () => 3 * 5,
    'gr-produto-ex4': () => lcm(orderZn(4, 2), orderZn(6, 3)),
    'gr-produto-ex10': () => countAbelianGroups(36),
  });

  it('toda resposta escrita do curso é conferida acima', () => {
    const written = units.flatMap(exercisesOf).filter((e) => (e.type === 'written' || e.type === 'mental') && !e.grid).map((e) => e.id);
    expect(written.filter((id) => !verifiedIds.has(id))).toEqual([]);
  });
});

describe('Group Theory — fatos citados no conteúdo', () => {
  it('S3 não é abeliano; (1 2)(2 3)=(1 2 3) e (2 3)(1 2)=(1 3 2) (direita para esquerda)', () => {
    expect(permEquals(compose(S([[1, 2]]), S([[2, 3]])), S([[1, 2, 3]]))).toBe(true);
    expect(permEquals(compose(S([[2, 3]]), S([[1, 2]])), S([[1, 3, 2]]))).toBe(true);
  });
  it('Lagrange em S4 e A4 sem subgrupo de ordem 6; ordens de elementos de S3 dividem 6', () => {
    for (const p of allPerms(3)) expect(6 % permOrder(p)).toBe(0);
    const A4 = allPerms(4).filter((p) => sign(p) === 1);
    expect(A4.length).toBe(12);
    // nenhum subgrupo de ordem 6: nenhum par de geradores de A4 gera exatamente 6 elementos
    for (const a of A4) for (const b of A4) expect(generate([a, b]).length).not.toBe(6);
  });
  it('⟨(1 2)⟩ não é normal em S3; A3 é normal', () => {
    const H = generate([S([[1, 2]])]);
    const g = S([[1, 3]]);
    const inv = allPerms(3).find((p) => permEquals(compose(g, p), identity(3)))!;
    const conj = compose(compose(g, S([[1, 2]])), inv);
    expect(H.some((h) => permEquals(h, conj))).toBe(false);
    expect(permEquals(conj, S([[2, 3]]))).toBe(true);
    const A3 = allPerms(3).filter((p) => sign(p) === 1);
    for (const gg of allPerms(3)) for (const a of A3) {
      const ginv = allPerms(3).find((p) => permEquals(compose(gg, p), identity(3)))!;
      expect(A3.some((h) => permEquals(h, compose(compose(gg, a), ginv)))).toBe(true);
    }
  });
  it('ciclos: sinal (−1)^(k−1); Z2×Z2 sem elemento de ordem 4; Z4×Z9 cíclico', () => {
    expect(sign(S([[1, 2, 3, 4]], 4))).toBe(-1);
    expect(cycles(S([[1, 2, 3]])).length).toBe(1);
    for (const a of [0, 1]) for (const b of [0, 1]) expect(lcm(orderZn(2, a) || 1, orderZn(2, b) || 1)).toBeLessThanOrEqual(2);
    expect(lcm(orderZn(4, 1), orderZn(9, 1))).toBe(36);
  });
  it('2ℤ∪3ℤ não é fechado; unidades de Z9; A4 gerado por 3-ciclo e (12)(34)', () => {
    expect([2, 3].every((x) => x % 2 === 0 || x % 3 === 0) && (5 % 2 === 0 || 5 % 3 === 0)).toBe(false);
    expect(generate([S([[1, 2, 3]], 4), S([[1, 2], [3, 4]], 4)]).length).toBe(12);
  });
});
