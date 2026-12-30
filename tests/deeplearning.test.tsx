/** Curso “Deep Learning Academy”: estrutura, TeX, visualizações, rotas/tema e conferência independente das respostas. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { deepLearningTrack } from '@/curriculum/deeplearning';
import { allTracks, deepLearningTracks } from '@/curriculum';
import { COURSES, courseFromPath } from '@/curriculum/courses';
import { conceptLabel } from '@/curriculum/concepts';
import { validateCurriculum } from '@/engine/exercise-engine/validate';
import { evaluate } from '@/engine/exercise-engine/evaluate';
import { buildIndex } from '@/engine/progression/curriculum-index';
import { lessonStatus, nextLesson, unitStatus } from '@/engine/progression/status';
import { emptyState } from '@/storage/migrations';
import { RichText } from '@/components/math/RichText';
import { tokenize } from '@/components/math/tokenize';
import { VISUALIZATIONS } from '@/components/visualizations/registry';
import { RegressionFit } from '@/components/visualizations/RegressionFit';
import { ConvSlide } from '@/components/visualizations/ConvSlide';
import { EXERCISE_TYPE_LABEL, type Exercise, type Unit } from '@/types/curriculum';
import * as dl from '@/math/deeplearning';

afterEach(cleanup);

const units: Unit[] = deepLearningTrack.units;
const index = buildIndex([deepLearningTrack]);
const exercisesOf = (u: Unit): Exercise[] => u.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : [])));
const byId = new Map(units.flatMap(exercisesOf).map((e) => [e.id, e]));

describe('Deep Learning — estrutura', () => {
  it('é válido e tem 14 níveis na ordem pedida, com pré-requisitos encadeados', () => {
    expect(validateCurriculum([deepLearningTrack])).toEqual([]);
    expect(validateCurriculum(allTracks)).toEqual([]);
    expect(units.map((u) => u.id)).toEqual(['dl-mapa', 'dl-regressao', 'dl-erros', 'dl-classificacao', 'dl-neuronio', 'dl-backprop', 'dl-otimizacao', 'dl-convolucoes', 'dl-sequencias', 'dl-semrotulo', 'dl-reforco', 'dl-atencao', 'dl-transformers', 'dl-llm']);
    units.slice(1).forEach((u, i) => expect(u.prerequisites, u.id).toEqual([units[i]!.id]));
  });

  it('≥ 10 exercícios, ≥ 5 formatos, ≥ 3 cartões, ids com o prefixo, objetivos em texto puro', () => {
    for (const u of units) {
      const exs = exercisesOf(u);
      expect(exs.length, u.id).toBeGreaterThanOrEqual(10);
      expect(new Set(exs.map((e) => e.type)).size, u.id).toBeGreaterThanOrEqual(5);
      expect(u.lessons.flatMap((l) => l.steps).filter((s) => s.kind === 'learn').length, u.id).toBeGreaterThanOrEqual(3);
      for (const o of u.objectives) expect(o, u.id).not.toContain('$');
      for (const e of exs) if (!e.recallOf) expect(e.id, e.id).toMatch(new RegExp(`^${u.id}-ex\\d+$`));
    }
  });

  it('os 10 formatos A–J aparecem no curso', () => {
    expect([...new Set(units.flatMap(exercisesOf).map((e) => e.type))].sort()).toEqual(Object.keys(EXERCISE_TYPE_LABEL).sort());
  });

  it('cada lição abre com cartão, nunca tem 3 cartões seguidos e traz ≥ 4 exercícios', () => {
    for (const u of units)
      for (const l of u.lessons) {
        const kinds = l.steps.map((s) => s.kind);
        expect(kinds[0], l.id).toBe('learn');
        expect(/learn,learn,learn/.test(kinds.join(',')), l.id).toBe(false);
        expect(kinds.filter((k) => k === 'exercise').length, l.id).toBeGreaterThanOrEqual(4);
      }
  });

  it('todo conceito tem rótulo e todo TeX renderiza sem erro', () => {
    const concepts = new Set(units.flatMap(exercisesOf).flatMap((e) => e.concepts));
    for (const c of concepts) expect(conceptLabel(c), c).not.toBe(c.replace(/-/g, ' '));
    const bad: string[] = [];
    const check = (s: string | undefined) => {
      if (!s) return;
      if (renderToStaticMarkup(<RichText text={s} />).includes('katex-error')) bad.push(s.slice(0, 80));
      tokenize(s).forEach((t) => t.t === 'bold' && t.v.includes('$') && bad.push(`negrito com matemática: ${t.v.slice(0, 40)}`));
    };
    for (const u of units)
      for (const l of u.lessons)
        for (const st of l.steps) {
          if (st.kind === 'learn') {
            check(st.body);
            check(st.key);
            st.math?.forEach((m) => check(`$$${m}$$`));
          } else {
            const e = st.exercise;
            [e.prompt, e.explanation, e.hint].forEach(check);
            if (e.math) check(`$$${e.math}$$`);
            if ('choices' in e) e.choices.forEach((c) => check(c.label));
            if ('items' in e) e.items.forEach(check);
            if ('distractors' in e) e.distractors?.forEach(check);
            if ('pairs' in e) e.pairs.forEach((p) => (check(p.left), check(p.right)));
          }
        }
    expect(bad).toEqual([]);
  });

  it('visualizações usadas existem no registro e as duas novas são usadas', () => {
    const names = new Set<string>();
    for (const u of units) for (const l of u.lessons) for (const s of l.steps) {
      if (s.kind === 'learn' && s.visual) names.add(s.visual.name);
      if (s.kind === 'exercise' && s.exercise.visual) names.add(s.exercise.visual.name);
    }
    expect(names.has('RegressionFit') && names.has('ConvSlide')).toBe(true);
    for (const n of names) expect(VISUALIZATIONS[n], n).toBeDefined();
  });

  it('há retomadas espaçadas no curso e nenhuma lição abre com uma', () => {
    const all = deepLearningTracks.flatMap((t) => t.units.flatMap((u) => u.lessons));
    const ex = (l: (typeof all)[number]) => l.steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : []));
    expect(all.flatMap(ex).filter((e) => e.recallOf).length).toBeGreaterThan(20);
    for (const l of all) expect(ex(l)[0]!.recallOf, l.id).toBeUndefined();
  });
});

describe('Deep Learning — independência, rotas e tema', () => {
  it('1ª unidade liberada sem outros cursos; 2ª bloqueada; próxima lição', () => {
    const s = emptyState();
    expect(unitStatus(s, units[0]!, index)).toBe('available');
    expect(lessonStatus(s, units[0]!, 'dl-mapa-1', index)).toBe('available');
    expect(unitStatus(s, units[1]!, index)).toBe('locked');
    expect(nextLesson(s, index, 'deeplearning')!.lessonId).toBe('dl-mapa-1');
  });

  it('rota /deeplearning/ e tema distinto dos outros cursos', () => {
    expect(COURSES.deeplearning.href).toBe('/deeplearning/');
    expect(courseFromPath('/deeplearning/')).toBe('deeplearning');
    expect(courseFromPath('/quantica/')).toBe('quantum');
    expect(new Set(Object.values(COURSES).map((c) => c.themeColor)).size).toBe(Object.keys(COURSES).length);
  });
});

describe('Deep Learning — visualizações', () => {
  it('RegressionFit: MSE 0 em w=2, b=1 e 3,5 em w=1, b=1; reage aos controles', () => {
    const { container } = render(<RegressionFit w={2} b={1} />);
    expect(container.innerHTML).not.toContain('NaN');
    expect(container.querySelector('.katex-error')).toBeNull();
    expect(container.querySelector('.viz-readout')!.textContent).toContain('MSE=0');
    cleanup();
    render(<RegressionFit w={1} b={1} />);
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('3.5');
    fireEvent.change(screen.getByLabelText('Peso w'), { target: { value: '2' } });
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('erro quadrático médio 0');
  });

  it('ConvSlide: saída 5 na janela (1,2) e 2 na (1,1); sem NaN', () => {
    const { container } = render(<ConvSlide i={0} j={1} />);
    expect(container.querySelector('.viz-readout')!.textContent).toContain('=5');
    expect(container.innerHTML).not.toContain('NaN');
    fireEvent.change(screen.getByLabelText('Coluna da janela'), { target: { value: '0' } });
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('saída 2');
  });
});

/* ---------- Conferência independente ---------- */
const verifiedIds = new Set<string>();
const verify = (cases: Record<string, () => number | number[]>) => {
  for (const [id, compute] of Object.entries(cases)) {
    verifiedIds.add(id);
    it(id, () => {
      const e = byId.get(id)!;
      if (e.type !== 'written' && e.type !== 'mental') throw new Error('sem resposta escrita');
      const got = compute();
      if (e.answer.kind === 'number') expect(got as number).toBeCloseTo(e.answer.value, 9);
      else if (e.answer.kind === 'vector') (got as number[]).forEach((x, i) => expect(x).toBeCloseTo((e.answer as { value: number[] }).value[i]!, 9));
      else throw new Error('tipo não tratado');
      // e o motor aceita a resposta certa
      const input = e.answer.kind === 'number' ? { kind: 'text' as const, text: String(got) } : { kind: 'text' as const, text: (got as number[]).join(', ') };
      expect(evaluate(e, input).correct).toBe(true);
    });
  }
};

describe('Deep Learning — respostas conferidas por cálculo independente', () => {
  const X = [0, 1, 2, 3];
  const Y = [1, 3, 5, 7];
  const cm = { tp: 6, fp: 2, fn: 6, tn: 86 };
  const g = (w: number, b: number) => dl.gradLine(w, b, [1, 3], [2, 4]);
  const net = () => { const x = 1, w1 = 2, w2 = 3, y = 4; const h = dl.relu(w1 * x); const yh = w2 * h; return { h, yh, dy: yh - y, w2g: (yh - y) * h, w1g: (yh - y) * w2 * (w1 * x > 0 ? 1 : 0) * x }; };
  const toks = (k: number[]) => k;
  void toks;

  verify({
    'dl-mapa-ex14': () => 50 / 1000,
    'dl-regressao-ex1': () => dl.predictLine(2, 1, 3),
    'dl-regressao-ex2': () => dl.dot([2, -1], [4, 5]) + 3,
    'dl-regressao-ex4': () => dl.mean([1, -2, 3, 0].map((e) => e * e)),
    'dl-regressao-ex7': () => dl.mse(X.map((x) => x + 1), Y),
    'dl-regressao-ex9': () => dl.fitLine([0, 1, 2], [0, 1, 5]).w,
    'dl-regressao-ex10': () => dl.fitLine([0, 1, 2], [0, 1, 5]).b,
    'dl-regressao-ex13': () => dl.numGrad((w) => (w - 3) ** 2, 5),
    'dl-regressao-ex14': () => dl.gdStep(5, 4, 0.25),
    'dl-regressao-ex17': () => dl.gradLine(1, 0, [2], [4])[0],
    'dl-regressao-ex18': () => dl.gdStep(1, -8, 0.1),
    'dl-regressao-ex19': () => g(0, 0)[1],
    'dl-regressao-ex20': () => g(0, 0)[0],
    'dl-erros-ex1': () => dl.mae([1, -1, 2, -2], [0, 0, 0, 0]),
    'dl-erros-ex2': () => dl.mse([1, 1, 1, 9], [0, 0, 0, 0]),
    'dl-erros-ex3': () => dl.rmse([3, -3], [0, 0]),
    'dl-erros-ex5': () => dl.precision(cm),
    'dl-erros-ex6': () => dl.recall(cm),
    'dl-erros-ex7': () => dl.f1(cm),
    'dl-erros-ex8': () => dl.accuracy({ tp: 0, fp: 0, fn: 1, tn: 99 }),
    'dl-erros-ex14': () => 100 / 5,
    'dl-erros-ex15': () => 0.7 * 2000,
    'dl-classificacao-ex1': () => dl.sigmoid(0),
    'dl-classificacao-ex2': () => dl.sigmoid(-Math.log(0.8 / 0.2)),
    'dl-classificacao-ex4': () => dl.dot([1, 1], [1, 2]) - 3,
    'dl-classificacao-ex6': () => 0.75 / 0.25,
    'dl-classificacao-ex10': () => dl.softmax([0, 0, 0, 0])[0]!,
    'dl-classificacao-ex11': () => dl.softmax([Math.log(3), 0])[0]!,
    'dl-classificacao-ex12': () => dl.softmax([Math.log(2), 0, 0]),
    'dl-classificacao-ex14': () => dl.crossEntropy([Math.exp(-3), 1 - Math.exp(-3)], 0),
    'dl-classificacao-ex16': () => 0.8 - 1,
    'dl-classificacao-ex17': () => 0.3 - 0,
    'dl-neuronio-ex1': () => dl.dot([2, -1], [3, 4]) + 1,
    'dl-neuronio-ex2': () => dl.relu(3),
    'dl-neuronio-ex3': () => dl.relu(dl.dot([2, -1], [0, 4]) + 1),
    'dl-neuronio-ex10': () => dl.dense([[1, 2], [0, 1]], [-4, 0], [1, 1]),
    'dl-neuronio-ex12': () => dl.denseParams(3, 4) + dl.denseParams(4, 2),
    'dl-neuronio-ex13': () => dl.denseParams(10, 5),
    'dl-neuronio-ex15': () => { const s = 2; return dl.relu(s) - 2 * dl.relu(s - 1); },
    'dl-neuronio-ex16': () => { const s = 1; return dl.relu(s) - 2 * dl.relu(s - 1); },
    'dl-backprop-ex1': () => dl.numGrad((a) => (a - 1) ** 2, 3 * 2),
    'dl-backprop-ex2': () => dl.numGrad((w) => (w * 2 - 1) ** 2, 3),
    'dl-backprop-ex3': () => net().dy,
    'dl-backprop-ex4': () => dl.numGrad((w2) => 0.5 * (w2 * 2 - 4) ** 2, 3),
    'dl-backprop-ex5': () => dl.numGrad((w1) => 0.5 * (3 * dl.relu(w1 * 1) - 4) ** 2, 2),
    'dl-backprop-ex6': () => dl.numGrad((x) => x * (x + 1), 2),
    'dl-backprop-ex10': () => dl.dot([2, -1], [1, 3]),
    'dl-backprop-ex11': () => -0.1 * dl.dot([2, -1], [2, -1]),
    'dl-backprop-ex13': () => dl.numGrad((x) => x * x, 3, 1),
    'dl-backprop-ex14': () => 0.25 ** 3,
    'dl-otimizacao-ex1': () => dl.stepsPerEpoch(1000, 100),
    'dl-otimizacao-ex2': () => dl.stepsPerEpoch(1000, 100) * 5,
    'dl-otimizacao-ex4': () => dl.momentumStep(2, 4, 0.5),
    'dl-otimizacao-ex5': () => dl.gdStep(10, 5, 0.1),
    'dl-otimizacao-ex6': () => dl.adamFirstStep(4, 0.01),
    'dl-otimizacao-ex10': () => 0.1 * 5,
    'dl-otimizacao-ex11': () => dl.gdStep(5, 1 + 0.1 * 5, 0.2),
    'dl-otimizacao-ex12': () => 1 / (1 - 0.5),
    'dl-otimizacao-ex13': () => dl.layerNorm([1, 3])[1]!,
    'dl-otimizacao-ex14': () => dl.clipByNorm([3, 4], 1),
    'dl-convolucoes-ex1': () => dl.conv1d([1, 2, 3, 4, 5], [1, 0, -1]),
    'dl-convolucoes-ex2': () => dl.conv1d([1, 3, 2, 4], [1, 1]),
    'dl-convolucoes-ex3': () => dl.conv2d([[1, 2, 0, 1], [0, 1, 3, 0], [2, 0, 1, 2], [1, 1, 0, 3]], [[1, 0], [0, 1]])[0]![1]!,
    'dl-convolucoes-ex10': () => dl.convOut(7, 3),
    'dl-convolucoes-ex11': () => dl.convOut(7, 3, 1, 2),
    'dl-convolucoes-ex12': () => (5 - 1) / 2,
    'dl-convolucoes-ex13': () => dl.convParams(3, 3, 8),
    'dl-convolucoes-ex14': () => dl.denseParams(100, 100),
    'dl-convolucoes-ex16': () => dl.receptiveField(2, 3),
    'dl-sequencias-ex2': () => 1000 * 100,
    'dl-sequencias-ex3': () => dl.cosine([3, 4], [4, 3]),
    'dl-sequencias-ex4': () => dl.cosine([1, 0], [0, 1]),
    'dl-sequencias-ex5': () => dl.rnnRelu(0.5, [2, 2, -4]),
    'dl-sequencias-ex6': () => dl.rnnParams(3, 2),
    'dl-sequencias-ex7': () => 0.5 ** 3,
    'dl-sequencias-ex11': () => dl.lstmCell(0.5, 0.5, 2, 4),
    'dl-sequencias-ex12': () => dl.lstmCell(1, 0, 123, 7),
    'dl-semrotulo-ex1': () => dl.mean([9, 10]),
    'dl-semrotulo-ex2': () => dl.mean([1, 2]),
    'dl-semrotulo-ex3': () => dl.mean([-2, -1, 1, 2].map((x) => x * x)),
    'dl-semrotulo-ex5': () => 100 / 10,
    'dl-semrotulo-ex10': () => Math.sqrt(0.64) * 5 + Math.sqrt(1 - 0.64) * -1,
    'dl-semrotulo-ex11': () => 20,
    'dl-reforco-ex1': () => dl.discountedReturn([1, 1, 1], 0.5),
    'dl-reforco-ex2': () => dl.discountedReturn([0, 0, 8], 0.5),
    'dl-reforco-ex3': () => 1 + 0.9 * 10,
    'dl-reforco-ex9': () => dl.qUpdate(2, 1, 0.5, 4, 0.5),
    'dl-reforco-ex10': () => dl.epsGreedyProb(0.2, 4),
    'dl-reforco-ex11': () => dl.runningMean(0.5, 3, 1),
    'dl-atencao-ex1': () => 6 / Math.sqrt(4),
    'dl-atencao-ex2': () => dl.softmax([5, 5, 5])[0]!,
    'dl-atencao-ex3': () => dl.attention([[1, 1]], [[1, 0], [0, 1]], [[2, 0], [0, 4]]).out[0]!,
    'dl-atencao-ex4': () => dl.matMul([[0.25, 0.75]], [[4, 0], [0, 4]])[0]!,
    'dl-atencao-ex5': () => { const d = 16; return d * 1; },
    'dl-atencao-ex11': () => 4 * 4,
    'dl-atencao-ex12': () => dl.attention(Array(4).fill([1]), Array(4).fill([1]), Array(4).fill([1]), true).weights.flat().filter((x) => x > 0).length,
    'dl-atencao-ex13': () => dl.attention([[1], [2]], [[1], [1]], [[1], [1]], true).weights[0]![0]!,
    'dl-atencao-ex14': () => 3 * 4 * 4,
    'dl-atencao-ex15': () => (2 * 7) ** 2 / 7 ** 2,
    'dl-atencao-ex16': () => Math.cos(0),
    'dl-transformers-ex1': () => 512 / 8,
    'dl-transformers-ex2': () => 4 * 512,
    'dl-transformers-ex3': () => 1 + dl.numGrad((x) => 0.25 * x, 3),
    'dl-transformers-ex4': () => dl.layerNorm([1, 3])[0]!,
    'dl-transformers-ex5': () => dl.transformerLayerParams(4, 16),
    'dl-transformers-ex11': () => 2 * dl.transformerLayerParams(4, 16),
    'dl-transformers-ex12': () => dl.transformerLayerParams(10, 40),
    'dl-llm-ex1': () => 'aaaa'.replace(/aa/g, 'X').length,
    'dl-llm-ex2': () => 0.5 * 0.5 * 0.25,
    'dl-llm-ex3': () => dl.perplexity(Math.log(4)),
    'dl-llm-ex4': () => dl.perplexity(Math.log(8)),
    'dl-llm-ex5': () => dl.softmaxT([Math.log(4), 0], 1)[0]!,
    'dl-llm-ex6': () => dl.softmaxT([Math.log(4), 0], 2)[0]!,
    'dl-llm-ex7': () => dl.topK([0.5, 0.3, 0.1, 0.1], 2)[0]!,
    'dl-llm-ex8': () => dl.topPCount([0.5, 0.3, 0.1, 0.1], 0.9),
    'dl-llm-ex13': () => 1 * 20,
    'dl-llm-ex14': () => 2 * 4 * 2,
    'dl-llm-ex15': () => 16 * 10,
    'dl-llm-ex16': () => dl.loraParams(1000, 8),
    'dl-llm-ex17': () => 7 * 2,
  });

  it('todas as respostas escritas (não de montar a grade) foram conferidas', () => {
    const written = [...byId.values()].filter((e) => (e.type === 'written' || e.type === 'mental') && !('grid' in e && e.grid)).map((e) => e.id);
    const matrices = new Set(['dl-convolucoes-ex4', 'dl-convolucoes-ex15']);
    expect(written.filter((id) => !verifiedIds.has(id) && !matrices.has(id))).toEqual([]);
  });

  it('matrizes: convolução 2D e max-pooling', () => {
    expect(dl.conv2d([[1, 2, 0], [0, 1, 3], [2, 0, 1]], [[1, 0], [0, 1]])).toEqual((byId.get('dl-convolucoes-ex4') as { answer: { value: number[][] } }).answer.value);
    expect(dl.maxPool2([[1, 2, 0, 1], [3, 4, 1, 0], [0, 1, 5, 2], [2, 0, 1, 3]])).toEqual((byId.get('dl-convolucoes-ex15') as { answer: { value: number[][] } }).answer.value);
  });

  it('identidades: gradiente p − y da softmax + entropia cruzada e XOR da MLP', () => {
    const z = [0.3, -1, 2];
    const L = (zz: number[]) => dl.crossEntropy(dl.softmax(zz), 2);
    const p = dl.softmax(z);
    z.forEach((_, i) => expect(dl.numGrad((t) => L(z.map((v, j) => (j === i ? t : v))), z[i]!)).toBeCloseTo(p[i]! - (i === 2 ? 1 : 0), 6));
    const xor = (a: number, b: number) => dl.relu(a + b) - 2 * dl.relu(a + b - 1);
    expect([xor(0, 0), xor(1, 0), xor(0, 1), xor(1, 1)]).toEqual([0, 1, 1, 0]);
  });

  it('a regra de atualização leva o MSE ao mínimo na reta y = 2x + 1', () => {
    let w = 0, b = 0;
    for (let i = 0; i < 5000; i++) { const [gw, gb] = dl.gradLine(w, b, X, Y); w = dl.gdStep(w, gw, 0.05); b = dl.gdStep(b, gb, 0.05); }
    expect(w).toBeCloseTo(2, 3);
    expect(b).toBeCloseTo(1, 3);
  });
});
