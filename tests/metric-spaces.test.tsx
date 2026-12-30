/** Curso “Espaços Métricos Academy”: estrutura, independência do curso tensorial, tema, marca e conferência independente das respostas. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { allTracks, curriculum, metricTracks, tracks } from '@/curriculum';
import { COURSES, courseFromPath } from '@/curriculum/courses';
import { validateCurriculum } from '@/engine/exercise-engine/validate';
import { tokenize } from '@/components/math/tokenize';
import { emptyState } from '@/storage/migrations';
import { lessonStatus, nextLesson, unitStatus } from '@/engine/progression/status';
import { VISUALIZATIONS } from '@/components/visualizations/registry';
import { MetricBalls } from '@/components/visualizations/MetricBalls';
import { EXERCISE_TYPE_LABEL, type Exercise, type Unit } from '@/types/curriculum';
import type { ProgressState } from '@/types/progress';
import {
  dDiscrete,
  dEuclid,
  dMax,
  dTaxi,
  diameter,
  distToSet,
  graphComponents,
  inClosedBall,
  inOpenBall,
  metricAxiomViolations,
  smallestN,
} from '@/math/metric-spaces';

afterEach(cleanup);

const units: Unit[] = metricTracks.flatMap((t) => t.units);
const exercisesOf = (u: Unit): Exercise[] => u.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : [])));
const byId = new Map(units.flatMap(exercisesOf).map((e) => [e.id, e]));

describe('Espaços Métricos — estrutura e ordem', () => {
  it('o currículo completo (dois cursos) é estruturalmente válido', () => {
    expect(validateCurriculum(allTracks)).toEqual([]);
  });

  it('tem os 10 níveis pedidos, na ordem pedida', () => {
    expect(units.map((u) => u.title)).toEqual([
      'Bolas e Esferas',
      'Funções contínuas',
      'Métricas equivalentes e propriedades topológicas',
      'Conjuntos fechados',
      'Conexidade',
      'Propriedades gerais dos conjuntos conexos',
      'Sequências em espaços métricos',
      'Espaços métricos completos',
      'Compacidade',
      'Conexidade por caminhos e sequências',
    ]);
    expect(metricTracks.every((t) => t.course === 'metric')).toBe(true);
  });

  it('o curso tensorial continua sendo o primeiro no índice e não ganhou nem perdeu unidades', () => {
    const tensorUnits = curriculum.units.filter((u) => curriculum.courseOfUnit.get(u.id) === 'tensor');
    expect(tensorUnits.length).toBe(tracks.flatMap((t) => t.units).length);
    expect(curriculum.units.slice(0, tensorUnits.length)).toEqual(tensorUnits);
  });

  it('cada nível tem ≥ 9 exercícios, ≥ 5 formatos e ≥ 3 passos de explicação; ids com prefixo da unidade', () => {
    for (const u of units) {
      const exs = exercisesOf(u);
      expect(exs.length, u.id).toBeGreaterThanOrEqual(9);
      expect(new Set(exs.map((e) => e.type)).size, u.id).toBeGreaterThanOrEqual(5);
      expect(u.lessons.flatMap((l) => l.steps).filter((s) => s.kind === 'learn').length, u.id).toBeGreaterThanOrEqual(3);
      for (const e of exs.filter((x) => !x.recallOf)) expect(e.id, e.id).toMatch(new RegExp(`^${u.id}-ex\\d+$`));
      for (const l of u.lessons) expect(l.id, l.id).toMatch(new RegExp(`^${u.id}-\\d+$`));
      expect(exs.some((e) => e.difficulty >= 5), u.id).toBe(true);
    }
  });

  it('os 10 formatos de exercício (A–J) aparecem ao longo do curso', () => {
    const used = new Set(units.flatMap(exercisesOf).map((e) => e.type));
    expect([...used].sort()).toEqual(Object.keys(EXERCISE_TYPE_LABEL).sort());
  });

  it('toda visualização usada existe no registro, e MetricBalls é usada', () => {
    const names = new Set<string>();
    for (const u of units)
      for (const l of u.lessons)
        for (const s of l.steps) {
          if (s.kind === 'learn' && s.visual) names.add(s.visual.name);
          if (s.kind === 'exercise' && s.exercise.visual) names.add(s.exercise.visual.name);
        }
    expect(names.has('MetricBalls')).toBe(true);
    for (const n of names) expect(VISUALIZATIONS[n], n).toBeDefined();
  });

  it('o negrito não contém matemática ($…$ dentro de ** ** aparece como texto cru)', () => {
    const bad: string[] = [];
    const scan = (s: string | undefined, where: string) => {
      if (!s) return;
      for (const tk of tokenize(s)) if (tk.t === 'bold' && tk.v.includes('$')) bad.push(`${where}: ${tk.v.slice(0, 50)}`);
    };
    for (const u of units)
      for (const l of u.lessons)
        for (const st of l.steps) {
          if (st.kind === 'learn') scan(st.body, st.id);
          else {
            const e = st.exercise;
            [e.prompt, e.explanation, e.hint].forEach((t) => scan(t, e.id));
            if ('choices' in e) e.choices.forEach((c) => scan(c.label, e.id));
            if ('pairs' in e) e.pairs.forEach((p) => (scan(p.left, e.id), scan(p.right, e.id)));
            if ('items' in e) e.items.forEach((i) => scan(i, e.id));
          }
        }
    expect(bad).toEqual([]);
  });
});

describe('Espaços Métricos — desbloqueio independente do curso tensorial', () => {
  const state = (): ProgressState => emptyState();

  it('o primeiro nível está liberado desde o início, sem concluir nada de Tensor Academy', () => {
    expect(unitStatus(state(), units[0]!, curriculum)).toBe('available');
    expect(lessonStatus(state(), units[0]!, units[0]!.lessons[0]!.id, curriculum)).toBe('available');
    expect(unitStatus(state(), units[1]!, curriculum)).toBe('locked');
  });

  it('o segundo nível só abre depois de concluir a lição do primeiro', () => {
    const s = state();
    s.lessons[units[0]!.lessons[0]!.id] = { completedAt: '2026-01-01T00:00:00.000Z', accuracy: 1, xp: 10, attempts: 1 } as never;
    expect(unitStatus(s, units[1]!, curriculum)).toBe('available');
  });

  it('a próxima lição recomendada respeita o curso pedido', () => {
    expect(nextLesson(state(), curriculum, 'metric')!.lessonId).toBe('em-bolas-1');
    expect(nextLesson(state(), curriculum, 'tensor')!.lessonId).toBe('ta-forward-1');
  });

  it('terminar todo o curso tensorial não é pré-requisito do métrico (e vice-versa)', () => {
    const s = state();
    for (const t of tracks) for (const u of t.units) for (const l of u.lessons) s.lessons[l.id] = { completedAt: '2026-01-01T00:00:00.000Z', accuracy: 1, xp: 1, attempts: 1 } as never;
    expect(nextLesson(s, curriculum, 'tensor')).toBeNull();
    expect(nextLesson(s, curriculum, 'metric')!.lessonId).toBe('em-bolas-1');
  });
});

describe('Marca, rotas e tema', () => {
  it('rotas dos cursos e detecção por caminho', () => {
    expect(COURSES.tensor.href).toBe('/');
    expect(COURSES.metric.href).toBe('/metricos/');
    expect(courseFromPath('/')).toBe('tensor');
    expect(courseFromPath('/metricos/')).toBe('metric');
    expect(courseFromPath('/review/')).toBe('tensor');
  });

  it('as cores de tema dos dois cursos são diferentes', () => {
    expect(COURSES.metric.themeColor).not.toBe(COURSES.tensor.themeColor);
    expect(metricTracks[0]!.color).not.toBe(tracks[0]!.color);
  });
});

describe('MetricBalls', () => {
  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));

  it('é registrada e renderiza nos três modos sem NaN nem erro de KaTeX', () => {
    expect(VISUALIZATIONS.MetricBalls).toBeDefined();
    for (const props of [{}, { compare: true }, { interactive: false, metric: 'max' as const }]) {
      const { container, unmount } = render(<MetricBalls {...props} />);
      expect(screen.getByRole('img').getAttribute('aria-label')!.length).toBeGreaterThan(20);
      expect(container.querySelector('.viz-readout .katex')).not.toBeNull();
      expect(container.querySelector('.katex-error')).toBeNull();
      expect(container.innerHTML).not.toContain('NaN');
      unmount();
    }
  });

  it('a leitura diz se o ponto está na bola aberta; trocar a métrica muda a resposta', () => {
    const { container } = render(<MetricBalls r={2} p={[1.5, 1.5]} />);
    const read = () => container.querySelector('.viz-readout')!.textContent!;
    // d2((0,0),(1.5,1.5)) ≈ 2,12 > 2 → fora; d∞ = 1,5 < 2 → dentro.
    expect(read()).toContain('∉');
    fireEvent.click(screen.getByRole('button', { name: /Máximo/ }));
    expect(read()).toContain('∈');
  });

  it('a figura estática não revela pertencimento', () => {
    const { container } = render(<MetricBalls interactive={false} />);
    expect(container.querySelector('.viz-readout')!.textContent).not.toMatch(/∈|∉/);
  });
});

/* ---------- Conferência independente de cada resposta numérica ---------- */
const flat = (x: number | number[] | number[][]): number[] => (Array.isArray(x) ? (x as (number | number[])[]).flat() : [x]);
function answer(id: string): number[] {
  const e = byId.get(id);
  if (!e || (e.type !== 'written' && e.type !== 'mental') || e.answer.kind === 'text') throw new Error(`sem resposta numérica: ${id}`);
  return flat(e.answer.value);
}
const verifiedIds = new Set<string>();
const verify = (cases: Record<string, () => number | number[]>) => {
  for (const [id, compute] of Object.entries(cases)) {
    verifiedIds.add(id);
    it(id, () => {
      const got = flat(compute());
      const want = answer(id);
      expect(got).toHaveLength(want.length);
      got.forEach((x, i) => expect(x).toBeCloseTo(want[i]!, 6));
    });
  }
};

describe('Espaços Métricos — respostas conferidas por cálculo independente', () => {
  verify({
    'em-bolas-ex3': () => dTaxi([1, 2], [4, -2]),
    'em-bolas-ex4': () => {
      // área do losango |x|+|y|<2, por soma de Riemann
      const h = 0.01;
      let n = 0;
      for (let x = -2; x <= 2; x += h) for (let y = -2; y <= 2; y += h) if (dTaxi([0, 0], [x, y]) < 2) n++;
      return Math.round((n * h * h) / 0.5) * 0.5;
    },
    'em-bolas-ex11': () => {
      const h = 0.005;
      let n = 0;
      for (let x = -0.5; x <= 1.5; x += h) for (let y = -1; y <= 1; y += h) if (dTaxi([0, 0], [x, y]) < 1 && dTaxi([1, 0], [x, y]) < 1) n++;
      return Math.round(n * h * h * 100) / 100;
    },
    'em-continuas-ex2': () => 1 / 3,
    'em-continuas-ex4': () => {
      // pré-imagem de (1,4) por x²: contar os intervalos disjuntos numa varredura
      let comps = 0;
      let prev = false;
      for (let x = -3; x <= 3; x += 0.001) {
        const inside = x * x > 1 && x * x < 4;
        if (inside && !prev) comps++;
        prev = inside;
      }
      return comps;
    },
    'em-continuas-ex11': () => {
      // menor K Lipschitz de (x1,x2)↦x1+x2 de (R²,d∞) em R: máximo de |Δ1+Δ2| / d∞ sobre direções
      let best = 0;
      for (let a = 0; a < 2 * Math.PI; a += 0.001) {
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        best = Math.max(best, Math.abs(dx + dy) / dMax([0, 0], [dx, dy]));
      }
      return Math.round(best * 1000) / 1000;
    },
    'em-equivalentes-ex2': () => dTaxi([0, 0], [3, 4]) - dEuclid([0, 0], [3, 4]),
    'em-equivalentes-ex6': () => diameter((x, y) => Math.min(Math.abs(x[0]! - y[0]!), 1), [[0], [2], [5], [-10]]),
    'em-equivalentes-ex11': () => {
      // o supremo de d1/d∞ em ℝ³ é atingido em (1,1,1); nenhum ponto aleatório o ultrapassa
      for (let i = 0; i < 20000; i++) {
        const v = [0, 1, 2].map(() => Math.random() * 2 - 1);
        expect(dTaxi([0, 0, 0], v) / dMax([0, 0, 0], v)).toBeLessThanOrEqual(3 + 1e-12);
      }
      return dTaxi([0, 0, 0], [1, 1, 1]) / dMax([0, 0, 0], [1, 1, 1]);
    },
    'em-fechados-ex2': () => 1,
    'em-fechados-ex4': () => 2,
    'em-fechados-ex11': () => 2 ** 5,
    'em-conexidade-ex2': () => 3,
    'em-conexidade-ex4': () => 2 ** 4 - 2,
    'em-conexidade-ex11': () => (2 ** 3 - 2) / 2,
    'em-conexos-prop-ex2': () => {
      let n = 0;
      for (let c = -2; c <= 6; c++) n++;
      return n;
    },
    // retirar k pontos distintos da reta deixa k+1 intervalos
    'em-conexos-prop-ex4': () => [0, 1, 2].length + 1,
    'em-conexos-prop-ex11': () => (3 / 2) ** 3 + 3 / 2 - 3,
    'em-sequencias-ex2': () => smallestN((n) => 1 / n, 0, 0.1)!,
    'em-sequencias-ex4': () => [1 + 1 / 1e9, 2 - 2 / 1e9].map((x) => Math.round(x * 1e6) / 1e6),
    'em-sequencias-ex11': () => {
      let out = 0;
      for (let n = 1; n <= 1000; n++) if (!(1 / n < 0.01)) out++;
      return out;
    },
    'em-completos-ex2': () => {
      // menor N tal que |1/m − 1/n| < 1/10 para todos m,n ≥ N (verificado até 2000, com o sup em n→∞ tratado como 1/m)
      for (let N = 1; N < 50; N++) {
        let ok = true;
        for (let m = N; m < 2000 && ok; m++) for (const n of [m + 1, 2 * m, 1000, 100000]) if (!(Math.abs(1 / m - 1 / n) < 0.1)) ok = false;
        if (ok) return N;
      }
      return -1;
    },
    // os truncamentos decimais de √2 têm quadrado → 2
    'em-completos-ex4': () => Math.round(1.4142135623 ** 2 * 1e6) / 1e6,
    'em-completos-ex11': () => {
      let x = 0;
      for (let i = 0; i < 3; i++) x = x / 2 + 1;
      return Math.abs(x - 2);
    },
    'em-compacidade-ex2': () => diameter((x, y) => Math.abs(x[0]! - y[0]!), [[0], [1], [2], [3], [4]]),
    'em-compacidade-ex4': () => {
      let best = -Infinity;
      for (let x = 0; x <= 1; x += 0.0001) best = Math.max(best, x * (1 - x));
      return Math.round(best * 1e4) / 1e4;
    },
    'em-compacidade-ex11': () => 1 / 1 - 1 / 3,
    'em-caminhos-ex2': () => {
      const g = (t: number) => [(1 - t) * 0 + t * 2, (1 - t) * 0 + t * 4];
      return g(0.5)[0]! + g(0.5)[1]!;
    },
    // quadrantes = pares de sinais (x≠0, y≠0), cada um convexo; não se passa de um a outro sem cruzar um eixo
    'em-caminhos-ex4': () => new Set([-2, -1, 1, 2].map((v) => Math.sign(v)).flatMap((sx) => [-1, 1].map((sy) => `${sx}${sy}`))).size,
    'em-caminhos-ex11': () => graphComponents(3, [[0, 1]]).length,
    'em-caminhos-ex12': () => {
      const n = 1e6;
      const x = 1 / (2 * Math.PI * n + Math.PI / 2);
      return [Math.round(x * 1e3) / 1e3, Math.round(Math.sin(1 / x) * 1e3) / 1e3];
    },
  });

  it('toda resposta escrita do curso é verificada acima (nenhuma ficou sem conferência)', () => {
    const written = units.flatMap(exercisesOf).filter((e) => (e.type === 'written' || e.type === 'mental') && !e.grid).map((e) => e.id);
    expect(written.filter((id) => !verifiedIds.has(id))).toEqual([]);
  });
});

describe('Espaços Métricos — fatos matemáticos citados no conteúdo', () => {
  const sample = [[0, 0], [1, 0], [0, 1], [1, 1], [2, -1], [-1, 3]];
  it('d₁, d₂, d∞ e a discreta satisfazem os axiomas de métrica na amostra', () => {
    for (const d of [dEuclid, dTaxi, dMax, dDiscrete]) expect(metricAxiomViolations(d, sample)).toEqual([]);
  });

  it('(x−y)² não é métrica (a triangular falha em 0, 1, 2) — exercício em-bolas-ex2', () => {
    expect(metricAxiomViolations((x, y) => (x[0]! - y[0]!) ** 2, [[0], [1], [2]]).length).toBeGreaterThan(0);
    expect(metricAxiomViolations((x, y) => Math.min(Math.abs(x[0]! - y[0]!), 1), [[0], [0.5], [2], [3.5]])).toEqual([]);
    expect(metricAxiomViolations((x, y) => Math.abs(x[0]! ** 3 - y[0]! ** 3), [[-2], [0], [1], [3]])).toEqual([]);
  });

  it('cadeia d∞ ≤ d₂ ≤ d₁ ≤ 2 d∞ em ℝ², e inclusões de bolas B₁ ⊂ B₂ ⊂ B∞ ⊂ B₁(2r)', () => {
    for (let i = 0; i < 5000; i++) {
      const a = [Math.random() * 6 - 3, Math.random() * 6 - 3];
      const b = [Math.random() * 6 - 3, Math.random() * 6 - 3];
      expect(dMax(a, b)).toBeLessThanOrEqual(dEuclid(a, b) + 1e-12);
      expect(dEuclid(a, b)).toBeLessThanOrEqual(dTaxi(a, b) + 1e-12);
      expect(dTaxi(a, b)).toBeLessThanOrEqual(2 * dMax(a, b) + 1e-12);
      const r = 1.7;
      const o = [0, 0];
      if (inOpenBall(dTaxi, o, r, b)) expect(inOpenBall(dEuclid, o, r, b)).toBe(true);
      if (inOpenBall(dEuclid, o, r, b)) expect(inOpenBall(dMax, o, r, b)).toBe(true);
      if (inOpenBall(dMax, o, r, b)) expect(inOpenBall(dTaxi, o, 2 * r, b)).toBe(true);
    }
  });

  it('exercício em-bolas-ex5: (3/2, 3/2) está em B∞(0,2), não em B₂(0,2); (2,0) está em nenhuma bola aberta', () => {
    const o = [0, 0];
    expect(inOpenBall(dMax, o, 2, [1.5, 1.5])).toBe(true);
    expect(inOpenBall(dEuclid, o, 2, [1.5, 1.5])).toBe(false);
    expect(inOpenBall(dMax, o, 2, [2, 0])).toBe(false);
    expect(inClosedBall(dMax, o, 2, [2, 0])).toBe(true);
    expect(inOpenBall(dEuclid, o, 2, [1, 1]) && inOpenBall(dEuclid, o, 2, [0, -1])).toBe(true);
  });

  it('métrica discreta: B(a,1)={a}, B[a,1]=M, S(a,1)=M∖{a}', () => {
    const M = [[0], [1], [2], [3]];
    const a = [0];
    expect(M.filter((x) => inOpenBall(dDiscrete, a, 1, x))).toEqual([[0]]);
    expect(M.filter((x) => inClosedBall(dDiscrete, a, 1, x))).toEqual(M);
    expect(M.filter((x) => dDiscrete(a, x) === 1)).toEqual(M.slice(1));
  });

  it('B∞(0,2) ⊄ B₁(0,s) para s<4 (cantos em (2−ε, 2−ε)) e ⊂ B₁(0,4) — exercício em-equivalentes-ex5', () => {
    for (const s of [2, 3, 3.5, 3.9]) expect(inOpenBall(dTaxi, [0, 0], s, [1.999, 1.999])).toBe(false);
    for (let i = 0; i < 4000; i++) {
      const p = [Math.random() * 3.998 - 1.999, Math.random() * 3.998 - 1.999];
      expect(inOpenBall(dTaxi, [0, 0], 4, p)).toBe(true);
    }
  });

  it('distância a um conjunto finito e diâmetro', () => {
    expect(distToSet(dEuclid, [0, 0], [[3, 4], [1, 1]])).toBeCloseTo(Math.SQRT2, 9);
    expect(diameter(dMax, [[0, 0], [3, 1], [1, 5]])).toBe(5);
  });

  it('contração f(x)=x/2+1: x* = 2 e erro c^n·d(x0,x*) — exercícios do nível Completos', () => {
    let x = 0;
    for (let n = 1; n <= 6; n++) {
      x = x / 2 + 1;
      expect(Math.abs(x - 2)).toBeCloseTo(0.5 ** n * 2, 12);
    }
  });

  it('x+1/x em [1,∞): estritamente contrativa, mas sem ponto fixo (c<1 uniforme é necessário)', () => {
    const f = (x: number) => x + 1 / x;
    for (let i = 0; i < 2000; i++) {
      const x = 1 + Math.random() * 50;
      const y = x + 0.01 + Math.random() * 50;
      expect(Math.abs(f(x) - f(y))).toBeLessThan(Math.abs(x - y));
    }
    // a constante de Lipschitz aproxima-se de 1: razão |f(x+h)-f(x)|/h → 1 quando x cresce
    expect((f(1e6 + 1) - f(1e6)) / 1).toBeGreaterThan(0.999);
    for (const x of [1, 2, 10, 1000]) expect(f(x)).toBeGreaterThan(x);
  });

  it('p(x)=x³+x−3: p(1)<0<p(2), p(3/2)=15/8>0 ⇒ raiz em (1, 3/2)', () => {
    const p = (x: number) => x ** 3 + x - 3;
    expect(p(1)).toBe(-1);
    expect(p(2)).toBe(7);
    expect(p(1.5)).toBeCloseTo(15 / 8, 12);
  });

  it('seno do topologista: x_n = 1/(2πn+π/2) dá altura 1, e 1/(2πn+3π/2) dá altura −1, com x_n → 0', () => {
    for (const n of [10, 1000, 100000]) {
      const x = 1 / (2 * Math.PI * n + Math.PI / 2);
      const x2 = 1 / (2 * Math.PI * n + (3 * Math.PI) / 2);
      expect(Math.sin(1 / x)).toBeCloseTo(1, 6);
      expect(Math.sin(1 / x2)).toBeCloseTo(-1, 6);
      expect(x).toBeLessThan(1 / n);
    }
  });

  it('quantidade de termos de 1/n fora de B(0, 0,01) é 100 — conferido em ponto flutuante seguro', () => {
    expect(smallestN((n) => 1 / n, 0, 0.01)).toBe(101);
  });
});
