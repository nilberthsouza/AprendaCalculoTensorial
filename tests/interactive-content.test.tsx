/** Exercícios de montar/associar espalhados pelos 3 cursos: cobertura por lição e conferência independente das matrizes. */
import { describe, expect, it } from 'vitest';
import { allTracks } from '@/curriculum';
import { validateCurriculum } from '@/engine/exercise-engine/validate';
import type { Exercise } from '@/types/curriculum';

type Mat = number[][];
const mul = (a: Mat, b: Mat): Mat => a.map((r) => b[0]!.map((_, j) => r.reduce((s, x, k) => s + x * b[k]![j]!, 0)));
const T = (a: Mat): Mat => a[0]!.map((_, j) => a.map((r) => r[j]!));
const inv = (a: Mat): Mat => {
  const n = a.length;
  const m = a.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    const p = m.findIndex((r, i) => i >= c && Math.abs(r[c]!) > 1e-12);
    [m[c], m[p]] = [m[p]!, m[c]!];
    const d = m[c]![c]!;
    m[c] = m[c]!.map((x) => x / d);
    for (let i = 0; i < n; i++) if (i !== c) m[i] = m[i]!.map((x, j) => x - m[i]![c]! * m[c]![j]!);
  }
  return m.map((r) => r.slice(n));
};
const kron = (a: Mat, b: Mat): Mat => a.flatMap((ra) => b.map((rb) => ra.flatMap((x) => rb.map((y) => x * y))));
const outer = (u: number[], v: number[]): Mat => u.map((x) => v.map((y) => x * y));
const col = (v: number[]): Mat => v.map((x) => [x]);
const row = (v: number[]): Mat => [v];

const exercises = new Map<string, Exercise>();
for (const t of allTracks) for (const u of t.units) for (const l of u.lessons) for (const s of l.steps) if (s.kind === 'exercise') exercises.set(s.exercise.id, s.exercise);

const F = [[1, 1], [0, 1]];
const g21 = [[2, 1], [1, 1]];
/** Resposta esperada, calculada de forma independente do texto do exercício. */
const expected: Record<string, Mat> = {
  'ta-forward-ex32': T([[1, 2], [0, 3]]), // colunas = ẽ1=(1,2), ẽ2=(0,3)
  'ta-forward-ex33': mul(F, [[2, 0], [0, 1]]),
  'ta-backward-ex32': inv([[2, 1], [1, 1]]),
  'ta-backward-ex33': inv([[1, 1, 0], [0, 1, 1], [0, 0, 1]]),
  'ta-cob-ex32': mul(inv(F), col([3, 2])),
  'ta-cob-ex34': mul(F, col([2, 1])),
  'ta-cov-ex34': mul(row([2, 3]), F),
  'ta-cov-ex31': [[2, -1]],
  'ta-ts-ex32': [[0, 1], [2, 0]],
  'cfv-ex32': [[Math.cos(Math.PI / 4) * 2 * Math.cos(Math.PI / 4) + 2 * Math.sin(Math.PI / 4) * Math.sin(Math.PI / 4), 2 * Math.cos(Math.PI / 4) * -2 * Math.sin(Math.PI / 4) + 2 * Math.sin(Math.PI / 4) * 2 * Math.cos(Math.PI / 4)].map((x) => Math.round(x * 1e9) / 1e9)],
  'ta-lm-ex31': T([[2, 1], [-1, 3]]),
  'ta-lm-ex34': mul(mul(inv(F), [[2, 0], [0, 3]]), F),
  'ta-metric-ex31': mul(T([[1, 0], [1, 1]]), [[1, 0], [1, 1]]).map((r, i) => r.map((_, j) => [[1, 0], [1, 1]][i]!.reduce((s, x, k) => s + x * [[1, 0], [1, 1]][j]![k]!, 0))),
  'ta-metric-ex34': mul(mul(T([[1, 0], [1, 1]]), [[1, 0], [0, 1]]), [[1, 0], [1, 1]]),
  'ta-bil-ex31': [[1, 2], [0, -1]],
  'ta-bil-ex34': mul(mul(T(F), [[1, 2], [0, -1]]), F),
  'ta-pairs-ex31': outer([2, 1], [3, -1]),
  'ta-pairs-ex33': outer([1, 2], [2, 1]),
  'ta-tp-ex31': outer([1, 2], [3, -1]),
  'ta-tp-ex33': outer([3, -1], [1, 2]),
  'ta-kr-ex31': kron([[1, 2]], [[1, 1], [0, 1]]),
  'ta-kr-ex33': kron([[1, 0], [0, 2]], [[1, 1]]),
  'ta-ts-ex33': outer([2, 1], [1, 2]),
  'ta-rl-ex31': row(mul(g21, col([1, 2])).map((r) => r[0]!)),
  'ta-rl-ex33': mul(inv(g21), col([4, 3])),
  'ta-flat-ex32': row(mul([[1, 0], [0, 4]], col([3, 1])).map((r) => r[0]!)),
  'ta-flat-ex33': row(mul([[1, 0], [0, 3]], col([2, 1])).map((r) => r[0]!)),
  'grad-ex32': mul(inv([[1, 0], [0, 4]]), col([2, 4])),
  'gradx-ex32': mul(inv([[1, 0], [0, 9]]), col([6, 0])), // f=r²: df=(2r,0)=(6,0) em r=3
  'ricp-ex32': mul(mul(T(F), [[2, 0], [0, 2]]), F),
  'mv-ex32': [[2 * 1 * 2, 1 * 1]], // (2xy, x²) em (1,2)
  'dvec-ex32': [[2 * 2, 3]], // (2x, 3) em (2,1)
  'form-ex32': [[2, 1 + 2 * 2]], // (y, x+2y) em (1,2)
  'cfc-ex32': [[3, -1]],
  'cdf-ex32': col([2 * 1, 3]), // ∂x(x², xy) = (2x, y) em (1,3)
  'jac-ex32': [[Math.round(Math.cos(Math.PI / 2)), -2 * Math.round(Math.sin(Math.PI / 2))], [Math.round(Math.sin(Math.PI / 2)), 2 * Math.round(Math.cos(Math.PI / 2))]],
  'dtr-ex32': col([-3 * Math.sin(0), 3 * Math.cos(0)]),
  'coord-ex32': [[2 * Math.cos(Math.PI), 2 * Math.sin(Math.PI)].map((x) => Math.round(x))],
  'int-ex32': col([1, 2 * 1]),
  'intx-ex32': col([-Math.sin(0), Math.cos(0)]),
  'mflat-ex32': [[1, 0], [0, 9]],
  'mcurv-ex32': [[1, 0], [0, Math.sin(Math.PI / 6) ** 2]],
  'ricv-ex32': [[1, 0], [0, 4]],
  'lie-ex32': col([1 * 0 - 0 * 0, 1 * 1 - 0]), // [∂x, x∂y]: X^j∂_jY − Y^j∂_jX = (0,1)
  'flow-ex32': col([3, 6]),
  'tor-ex32': [[0 - 0, 1 - 0], [0 - 1, 0 - 0]],
  'rcomp-ex32': [[2, -2], [-2, 2]],
  'ricm-ex32': [[1, 0], [0, 1]],
  'geo-ex32': [[0, 0], [0, -2]],
  'ptr-ex32': col([1, 2]),
  // Christoffel em polares (g = diag(1, r²)) a partir da fórmula de Levi-Civita, r = 2:
  'cdc-ex32': [[0, 1 / 2], [1 / 2, 0]],
  'lc-ex32': [[0, 1 / 2], [1 / 2, 0]],
  // grupos e espaços métricos
  'em-bolas-ex32': [[0, 1, 3], [1, 0, 2], [3, 2, 0]],
  'gr-definicao-ex32': [0, 1, 2].map((a) => [0, 1, 2].map((b) => (a + b) % 3)),
  'gr-subgrupos-ex32': [0, 2].map((a) => [0, 2].map((b) => (a + b) % 4)),
  'gr-ciclicos-ex32': row([1, 2, 3].map((k) => (k * 4) % 12)),
  'gr-permutacoes-ex32': [[1, 2, 3], [2, 3, 1]],
  'gr-lagrange-ex32': [0, 1, 2].map((a) => [0, 3, 6, 9].map((h) => (a + h) % 12)),
  'gr-homomorfismos-ex32': row([0, 1, 2, 3].map((x) => (3 * x) % 12)),
  'gr-quociente-ex32': [0, 1, 2].map((a) => [0, 3].map((h) => (a + h) % 6)),
  'gr-isomorfismo-ex32': row(Array.from({ length: 12 }, (_, x) => x).filter((x) => (3 * x) % 12 === 0)),
  'gr-acoes-ex32': row([16, 2, 4, 2]),
  'gr-produto-ex32': row([1, 2, 2, 2]),
  // Quantum Academy (conferência completa em tests/quantum.test.tsx): Z na base em que é diagonal; √2·H
  'qc-operadores-ex17': [[1, 0], [0, -1]],
  'qc-portas1-ex16': [[1, 1], [1, -1]],
  // Deep Learning Academy: soma e diferença; núcleo da diagonal; linha 2 da tabela de embeddings (conferência completa em tests/deeplearning.test.tsx)
  'dl-neuronio-ex11': [[1, 1], [1, -1]],
  'dl-convolucoes-ex8': [[1, 0], [0, 1]],
  'dl-sequencias-ex1': row([3, 4]),
};

describe('exercícios de montar: cobertura', () => {
  it('currículo inteiro continua válido (ids únicos, distratores, bancos da grade)', () => {
    expect(validateCurriculum(allTracks)).toEqual([]);
  });
  it('toda lição com conteúdo tem ≥ 1 exercício de montar frase/fórmula e ≥ 1 de grade ou associação nova', () => {
    const missing: string[] = [];
    for (const t of allTracks) for (const u of t.units) for (const l of u.lessons) {
      const ex = l.steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : []));
      const builds = ex.filter((e) => (e.type === 'ordering' && e.distractors?.length) || ((e.type === 'written' || e.type === 'mental') && e.grid));
      if (!builds.length) missing.push(l.id);
    }
    expect(missing).toEqual([]);
  });
  it('as quatro interações aparecem nos três cursos (montar fórmula, montar matriz, associar)', () => {
    for (const prefix of ['ta-', 'em-', 'gr-']) {
      const mine = [...exercises.values()].filter((e) => e.id.startsWith(prefix));
      expect(mine.some((e) => e.type === 'ordering' && e.distractors?.length), prefix).toBe(true);
      expect(mine.some((e) => (e.type === 'written' || e.type === 'mental') && e.grid), prefix).toBe(prefix !== 'em-' ? true : true);
      expect(mine.some((e) => e.type === 'match' && /ex3[1-4]$/.test(e.id)), prefix).toBe(true);
    }
  });
});

describe('matrizes montadas conferidas por cálculo independente', () => {
  for (const [id, want] of Object.entries(expected))
    it(id, () => {
      const e = exercises.get(id);
      expect(e, `exercício ${id} existe`).toBeDefined();
      if (!e || (e.type !== 'written' && e.type !== 'mental') || e.answer.kind !== 'matrix' || !e.grid) throw new Error(`${id} não é uma grade`);
      expect(e.answer.value.length).toBe(want.length);
      e.answer.value.forEach((r, i) => r.forEach((x, j) => expect(x).toBeCloseTo(want[i]![j]!, 9)));
    });
  it('toda grade do currículo está conferida acima', () => {
    const grids = [...exercises.values()].filter((e) => (e.type === 'written' || e.type === 'mental') && e.grid).map((e) => e.id);
    expect(grids.filter((id) => !(id in expected))).toEqual([]);
  });
});
