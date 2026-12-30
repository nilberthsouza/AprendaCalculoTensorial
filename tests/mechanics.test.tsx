import { evaluate } from '@/engine/exercise-engine/evaluate';
import { PendulumCompare } from '@/components/visualizations/PendulumCompare';
/** Curso “Mecânica Analítica Academy”: estrutura, diluição das explicações, independência, tema/rotas, visualização e conferência independente das respostas. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { mechanicsTrack } from '@/curriculum/mechanics';
import { COURSES, courseFromPath } from '@/curriculum/courses';
import { conceptLabel } from '@/curriculum/concepts';
import { validateCurriculum } from '@/engine/exercise-engine/validate';
import { buildIndex } from '@/engine/progression/curriculum-index';
import { lessonStatus, nextLesson, unitStatus } from '@/engine/progression/status';
import { emptyState } from '@/storage/migrations';
import { RichText } from '@/components/math/RichText';
import { tokenize } from '@/components/math/tokenize';
import { VISUALIZATIONS } from '@/components/visualizations/registry';
import { PhasePortrait } from '@/components/visualizations/PhasePortrait';
import { EXERCISE_TYPE_LABEL, type Exercise, type Unit } from '@/types/curriculum';
import { atwood, centerOfMass1D, dof, eig2, inertiaTensor, integrate, legendre, normalModes2, pendulumFlow, poisson, rollingAcc } from '@/math/mechanics';

afterEach(cleanup);

const units: Unit[] = mechanicsTrack.units;
const index = buildIndex([mechanicsTrack]);
const exercisesOf = (u: Unit): Exercise[] => u.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : [])));
const byId = new Map(units.flatMap(exercisesOf).map((e) => [e.id, e]));

describe('Mecânica Analítica — estrutura', () => {
  it('é válido e tem a introdução + as 7 ilhas, na ordem pedida', () => {
    expect(validateCurriculum([mechanicsTrack])).toEqual([]);
    expect(units.map((u) => u.id)).toEqual(['ma-intro', 'ma-fundamentos', 'ma-variacional', 'ma-lagrangiana', 'ma-hamiltoniana', 'ma-canonicas', 'ma-corpos-rigidos', 'ma-oscilacoes']);
    expect(units.map((u) => u.title)).toEqual([
      'Visão geral: da força à energia',
      'Fundamentos da mecânica clássica',
      'Cálculo variacional',
      'Mecânica Lagrangiana',
      'Mecânica Hamiltoniana',
      'Transformações canônicas',
      'Corpos rígidos e sistemas de partículas',
      'Pequenas oscilações',
    ]);
  });

  it('as lições seguem os tópicos pedidos para cada ilha', () => {
    const titles = (id: string) => units.find((u) => u.id === id)!.lessons.map((l) => l.title);
    expect(titles('ma-fundamentos')).toEqual(['Leis de Newton', 'Vínculos e graus de liberdade', 'Coordenadas generalizadas', 'Princípio dos trabalhos virtuais']);
    expect(titles('ma-variacional')).toEqual(['Funcionais', 'Princípio de Hamilton', 'Equações de Euler–Lagrange']);
    expect(titles('ma-lagrangiana')).toEqual(['Revisão: ação e Euler–Lagrange', 'A Lagrangiana: energia cinética menos potencial', 'Energia cinética em coordenadas curvas', 'Equações de Lagrange de primeira e segunda espécie', 'Sistemas conservativos e não conservativos', 'Aplicações: pêndulos, massas e corpos rígidos']);
    expect(titles('ma-hamiltoniana')).toEqual(['Revisão: Lagrangiana e Euler–Lagrange', 'Coordenadas e momentos generalizados', 'Transformação de Legendre', 'Energia cinética em função do momento', 'O Hamiltoniano', 'Equações canônicas de Hamilton']);
    expect(titles('ma-canonicas')).toEqual(['Revisão: Hamiltoniano e equações canônicas', 'Espaço de fase', 'Derivadas parciais em (q, p)', 'Parênteses de Poisson', 'Invariantes e constantes do movimento']);
    expect(titles('ma-corpos-rigidos')).toEqual(['Revisão: momento, momento angular e energia de uma partícula', 'Movimento do centro de massa', 'Momento angular', 'Matrizes 3×3 agindo em vetores', 'Tensor de inércia', 'Equações de Euler para corpos rígidos']);
    expect(titles('ma-oscilacoes')).toEqual(['Revisão: força, potencial e oscilador', 'Linearização de sistemas', 'Autovalores de matrizes 2×2', 'Modos normais', 'Frequências naturais']);
  });

  it('≥ 10 exercícios, ≥ 5 formatos, ≥ 3 cartões e ids com o prefixo da unidade', () => {
    for (const u of units) {
      const exs = exercisesOf(u);
      expect(exs.length, u.id).toBeGreaterThanOrEqual(10);
      expect(new Set(exs.map((e) => e.type)).size, u.id).toBeGreaterThanOrEqual(5);
      expect(u.lessons.flatMap((l) => l.steps).filter((s) => s.kind === 'learn').length, u.id).toBeGreaterThanOrEqual(3);
      for (const e of exs) expect(e.id, e.id).toMatch(new RegExp(`^${u.id}-ex\\d+$`));
      for (const l of u.lessons) for (const s of l.steps) if (s.kind === 'learn') expect(s.id, s.id).toMatch(new RegExp(`^${u.id}-\\d+-l\\d+$`));
    }
  });

  it('cada ilha traz questões de múltipla escolha, lacunas, ordenação e identificação de erros', () => {
    for (const u of units) {
      const types = new Set(exercisesOf(u).map((e) => e.type));
      expect(types.has('complete'), `${u.id} complete`).toBe(true);
      expect(types.has('error'), `${u.id} error`).toBe(true);
      expect(types.has('ordering') || types.has('match'), `${u.id} ordering/match`).toBe(true);
      expect([...types].some((t) => ['pattern', 'naming', 'geometric', 'notation'].includes(t)), `${u.id} escolha`).toBe(true);
    }
    expect(units.flatMap(exercisesOf).some((e) => e.type === 'ordering')).toBe(true);
  });

  it('os 10 formatos A–J aparecem no curso', () => {
    expect([...new Set(units.flatMap(exercisesOf).map((e) => e.type))].sort()).toEqual(Object.keys(EXERCISE_TYPE_LABEL).sort());
  });

  it('as explicações são diluídas: abrem a lição, no máx. 2 cartões seguidos e há prática antes do último cartão', () => {
    for (const u of units)
      for (const l of u.lessons) {
        const kinds = l.steps.map((s) => s.kind);
        expect(kinds[0], l.id).toBe('learn');
        expect(/learn,learn,learn/.test(kinds.join(',')), `${l.id} 3 cartões seguidos`).toBe(false);
        const lastLearn = kinds.lastIndexOf('learn');
        expect(kinds.slice(0, lastLearn).includes('exercise'), `${l.id} exercício antes do último cartão`).toBe(true);
        expect(kinds.filter((k) => k === 'exercise').length, l.id).toBeGreaterThanOrEqual(4);
      }
  });

  it('todo conceito tem rótulo legível e todo TeX renderiza sem erro', () => {
    const concepts = new Set(units.flatMap(exercisesOf).flatMap((e) => e.concepts));
    for (const c of concepts) expect(conceptLabel(c), c).not.toBe(c.replace(/-/g, ' '));
    const bad: string[] = [];
    const check = (s: string | undefined) => {
      if (!s) return;
      const html = renderToStaticMarkup(<RichText text={s} />);
      if (html.includes('katex-error')) bad.push(s.slice(0, 80));
      tokenize(s).forEach((t) => t.t === 'bold' && t.v.includes('$') && bad.push(`negrito com matemática: ${t.v.slice(0, 40)}`));
    };
    for (const u of units)
      for (const l of u.lessons)
        for (const st of l.steps) {
          if (st.kind === 'learn') {
            check(st.body);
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

  it('visualizações usadas existem no registro (PhasePortrait incluída)', () => {
    const names = new Set<string>();
    for (const u of units) for (const l of u.lessons) for (const s of l.steps) {
      if (s.kind === 'learn' && s.visual) names.add(s.visual.name);
      if (s.kind === 'exercise' && s.exercise.visual) names.add(s.exercise.visual.name);
    }
    expect(names.has('PhasePortrait')).toBe(true);
    for (const n of names) expect(VISUALIZATIONS[n], n).toBeDefined();
  });
});

describe('Mecânica Analítica — independência, rotas e tema', () => {
  it('1ª ilha liberada sem concluir outros cursos; 2ª bloqueada; próxima lição do curso', () => {
    const s = emptyState();
    expect(unitStatus(s, units[0]!, index)).toBe('available');
    expect(lessonStatus(s, units[0]!, 'ma-intro-1', index)).toBe('available');
    expect(lessonStatus(s, units[0]!, 'ma-intro-2', index)).toBe('locked');
    expect(unitStatus(s, units[1]!, index)).toBe('locked');
    expect(nextLesson(s, index, 'mechanics')!.lessonId).toBe('ma-intro-1');
  });

  it('concluir a introdução libera a ilha seguinte', () => {
    const s = emptyState();
    for (const l of units[0]!.lessons) s.lessons[l.id] = { completedAt: '2026-12-21T10:00:00.000Z', xp: 10, accuracy: 1, attempts: 1 } as never;
    expect(unitStatus(s, units[1]!, index)).toBe('available');
  });

  it('rota /mecanica/ e tema distintos dos demais cursos', () => {
    expect(COURSES.mechanics.href).toBe('/mecanica/');
    expect(courseFromPath('/mecanica/')).toBe('mechanics');
    expect(courseFromPath('/grupos/')).toBe('group');
    expect(new Set(Object.values(COURSES).map((c) => c.themeColor)).size).toBe(Object.keys(COURSES).length);
  });
});

describe('Mecânica Analítica — PhasePortrait', () => {
  it('renderiza oscilador e pêndulo sem NaN nem erro do KaTeX', () => {
    for (const system of ['oscillator', 'pendulum'] as const) {
      const { container } = render(<PhasePortrait system={system} />);
      expect(container.innerHTML).not.toContain('NaN');
      expect(container.querySelector('.katex-error')).toBeNull();
      expect(container.querySelector('.viz-readout .katex')).not.toBeNull();
      cleanup();
    }
  });

  it('o pêndulo em E = 10 é a separatriz; abaixo, libração; acima, rotação', () => {
    const { container } = render(<PhasePortrait system="pendulum" energy={10} />);
    expect(container.querySelector('.viz-readout')!.textContent).toContain('separatriz');
    cleanup();
    expect(render(<PhasePortrait system="pendulum" energy={5} />).container.querySelector('.viz-readout')!.textContent).toContain('libração');
    cleanup();
    expect(render(<PhasePortrait system="pendulum" energy={16} />).container.querySelector('.viz-readout')!.textContent).toContain('rotação');
    cleanup();
    render(<PhasePortrait system="oscillator" energy={2} />);
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('oscilador');
  });
});

/* ---------- Conferência independente ---------- */
const verifiedIds = new Set<string>();
const verify = (cases: Record<string, () => number>) => {
  for (const [id, compute] of Object.entries(cases)) {
    verifiedIds.add(id);
    it(id, () => {
      const e = byId.get(id)!;
      if ((e.type !== 'written' && e.type !== 'mental') || e.answer.kind !== 'number') throw new Error('sem resposta numérica');
      expect(compute()).toBeCloseTo(e.answer.value, 6);
    });
  }
};

describe('Mecânica Analítica — respostas conferidas por cálculo independente', () => {
  const Hosc = (m: number, k: number) => (q: number[], p: number[]) => (p[0]! ** 2) / (2 * m) + 0.5 * k * q[0]! ** 2;
  const sphereInertia = (M: number, R: number) => {
    // Esfera maciça por discos: dI = ½ dm ρ² com dm = ρ0 π (R²−z²) dz e ρ² = R²−z².
    const rho0 = M / ((4 / 3) * Math.PI * R ** 3);
    return integrate((z) => 0.5 * rho0 * Math.PI * (R * R - z * z) ** 2, -R, R);
  };

  verify({
    // Visão geral
    'ma-intro-ex304': () => (2 * 3 ** 2) / 2, // T = ½·2·3²
    'ma-intro-ex306': () => (-10 / 1) * Math.sin(Math.PI / 6),
    'ma-intro-ex310': () => 9 - 4,
    'ma-intro-ex311': () => 2 * 3,
    'ma-intro-ex312': () => 9 + 4,
    'ma-intro-ex315': () => Math.sqrt(8 / 2),
    // Fundamentos
    'ma-fundamentos-ex2': () => 12 / 3,
    'ma-fundamentos-ex5': () => (2 * 3 + 4 * 0) / (2 + 4),
    'ma-fundamentos-ex10': () => dof(2, 1),
    'ma-fundamentos-ex11': () => dof(1, 1),
    'ma-fundamentos-ex12': () => dof(2, 2, 2),
    'ma-fundamentos-ex17': () => 0.5 * 1 * 2 ** 2 * 3 ** 2,
    'ma-fundamentos-ex19': () => 0.5 * 2 * (3 ** 2 + 4 ** 2 * 1 ** 2),
    'ma-fundamentos-ex24': () => (6 * 2) / 4,
    'ma-fundamentos-ex25': () => -1 * 10 * 1 * Math.sin(Math.PI / 6),
    // Cálculo variacional
    'ma-variacional-ex2': () => integrate((x) => 2 * x, 0, 1),
    'ma-variacional-ex3': () => integrate(() => 3 ** 2, 0, 1),
    'ma-variacional-ex4': () => integrate(() => Math.sqrt(1 + (3 / 4) ** 2), 0, 4),
    'ma-variacional-ex8': () => (0 - 1 * 10 * 2) * 3,
    'ma-variacional-ex12': () => integrate(() => 0.5 * 2 * 3 ** 2, 0, 2),
    'ma-variacional-ex16': () => -10,
    'ma-variacional-ex17': () => 12 / 3,
    'ma-variacional-ex18': () => (2 * 1) / 2,
    // Lagrangiana
    'ma-lagrangiana-ex3': () => atwood(3, 1),
    'ma-lagrangiana-ex4': () => 10 * Math.sin(Math.PI / 6),
    'ma-lagrangiana-ex8': () => dof(2, 1),
    'ma-lagrangiana-ex9': () => {
      const [m, g, l] = [2, 10, 1];
      const lambda = -(m * g) / (2 * l); // do equilíbrio ÿ = 0 em y = −l
      return 2 * lambda * -l; // componente vertical da força de vínculo, 2λy
    },
    'ma-lagrangiana-ex12': () => 3 * 2 + 1,
    'ma-lagrangiana-ex14': () => 1 * 2 ** 2 * 3,
    'ma-lagrangiana-ex17': () => 4 / 2,
    'ma-lagrangiana-ex18': () => -3 * 2 ** 2,
    'ma-lagrangiana-ex22': () => (1 / 1) * (-2 * 1 + 3 * (2 - 1)), // m ẍ₁ = −k x₁ + k_c (x₂ − x₁)
    'ma-lagrangiana-ex24': () => rollingAcc(3 / 5, 1 / 2),
    'ma-lagrangiana-ex25': () => rollingAcc(3 / 5, 1),
    'ma-lagrangiana-ex27': () => (Math.acos(10 / (1 * 20)) * 180) / Math.PI,
    // Hamiltoniana
    'ma-hamiltoniana-ex2': () => 2 * 1 ** 2 * 3,
    'ma-hamiltoniana-ex3': () => 3 * 4,
    'ma-hamiltoniana-ex6': () => 8 / (2 * 1 ** 2),
    'ma-hamiltoniana-ex7': () => legendre((x) => 0.5 * 4 * x * x, 2)[1], // s = 4x = 8 → x = 2
    'ma-hamiltoniana-ex9': () => legendre((x) => x * x, 3)[1], // s = 2x = 6 → x = 3
    'ma-hamiltoniana-ex15': () => Hosc(2, 8)([1], [4]),
    'ma-hamiltoniana-ex16': () => 2 ** 2 / (2 * 1 * 1 ** 2) - 1 * 10 * 1 * Math.cos(0),
    'ma-hamiltoniana-ex20': () => 6 / 2,
    'ma-hamiltoniana-ex21': () => poisson((_q, p) => p[0]!, (q, p) => p[0]! ** 2 / 2 + q[0]! ** 4 / 4, [2], [0]), // ṗ = {p, H}
    'ma-hamiltoniana-ex22': () => poisson((_q, p) => p[0]!, (q, p) => p[0]! ** 2 / (2 * 3) + 3 * 10 * q[0]!, [1], [1]),
    'ma-hamiltoniana-ex26': () => 2 * 3,
    // lições de revisão e de ponte acrescentadas (ids 401+)
    'ma-lagrangiana-ex401': () => 3 * 2,
    'ma-lagrangiana-ex403': () => -10,
    'ma-lagrangiana-ex406': () => -(4 * 2) / 2,
    'ma-lagrangiana-ex407': () => 0.5 * 2 * (0 + 3 ** 2 * 2 ** 2),
    'ma-lagrangiana-ex408': () => 0.5 * 1 * (4 ** 2 + 2 ** 2 * 1),
    'ma-lagrangiana-ex412': () => 2 * 1 ** 2 * 4,
    'ma-canonicas-ex401': () => 10 / 5,
    'ma-canonicas-ex402': () => -(3 ** 2),
    'ma-canonicas-ex406': () => 4 ** 2 / (2 * 2) + 0.5 * 4 * 1 ** 2,
    'ma-canonicas-ex407': () => 2 * 2 * 3,
    'ma-canonicas-ex408': () => 2 ** 2,
    'ma-canonicas-ex412': () => 6 / 2,
    'ma-corpos-rigidos-ex401': () => 2 * (1 * 3 - 0 * 0),
    'ma-corpos-rigidos-ex402': () => 3 * 2 ** 2 * 1,
    'ma-corpos-rigidos-ex404': () => (3 * 0 + 1 * 8) / 4,
    'ma-corpos-rigidos-ex407': () => 0.5 * 2 * (3 ** 2 + 4 ** 2),
    'ma-corpos-rigidos-ex408': () => 3 * 4,
    'ma-corpos-rigidos-ex409': () => 2 * 2 + -1 * 1 + 0 * 0,
    'ma-corpos-rigidos-ex413': () => 2 * (1 ** 2 + 2 ** 2),
    'ma-oscilacoes-ex401': () => Math.sqrt(8 / 2),
    'ma-oscilacoes-ex402': () => -(6 * 2),
    'ma-oscilacoes-ex404': () => 4 / 2,
    'ma-oscilacoes-ex407': () => 2 * 1,
    'ma-oscilacoes-ex408': () => 2 * 2 - -1 * -1,
    'ma-oscilacoes-ex409': () => (2 - 1) * (2 - 1) - -1 * -1,
    'ma-oscilacoes-ex411': () => 2 + 2,
    'ma-oscilacoes-ex412': () => 3 + 1,
    // lições de revisão (5) e T = p²/2m (6)
    'ma-hamiltoniana-ex401': () => 0.5 * 2 * 3 ** 2 - 0.5 * 8 * 1 ** 2,
    'ma-hamiltoniana-ex403': () => 2 * 5,
    'ma-hamiltoniana-ex407': () => -2 * 10,
    'ma-hamiltoniana-ex408': () => 6 ** 2 / (2 * 2),
    'ma-hamiltoniana-ex410': () => (4 * 3) ** 2 / (2 * 4),
    'ma-hamiltoniana-ex412': () => 8 ** 2 / (2 * 1 * 2 ** 2),
    // Canônicas
    'ma-canonicas-ex2': () => Math.sqrt((2 * 8) / 4),
    'ma-canonicas-ex3': () => Math.sqrt(2 * 2 * 9),
    'ma-canonicas-ex5': () => -1 * 10 * 1 * Math.cos(Math.PI), // H(π, 0) = −mgl cos π = mgl
    'ma-canonicas-ex8': () => poisson((q) => q[0]! ** 2, (_q, p) => p[0]!, [3], [1]),
    'ma-canonicas-ex9': () => poisson((q, p) => q[0]! * p[0]!, (q) => q[0]!, [5], [1]),
    'ma-canonicas-ex10': () => poisson((q, p) => q[0]! ** 2 * p[0]!, (_q, p) => p[0]!, [2], [3]),
    'ma-canonicas-ex14': () => poisson((_q, p) => p[0]!, (q, p) => p[0]! ** 2 / 2 + 0.5 * 5 * q[0]! ** 2, [2], [1]),
    'ma-canonicas-ex18': () => 1 / poisson((q) => 3 * q[0]!, (_q, p) => p[0]!, [0], [0]), // {Q, kP'} = 3k = 1
    // Corpos rígidos
    'ma-corpos-rigidos-ex1': () => centerOfMass1D([{ m: 1, x: 0 }, { m: 3, x: 4 }]),
    'ma-corpos-rigidos-ex3': () => 20 / 5,
    'ma-corpos-rigidos-ex6': () => 0.5 * 4 * 3 ** 2,
    'ma-corpos-rigidos-ex8': () => 2 * (3 * 2 - 0 * 0),
    'ma-corpos-rigidos-ex10': () => inertiaTensor([{ m: 1, r: [2, 0, 0] }, { m: 1, r: [0, 2, 0] }])[2]![2]!, // duas massas a 2 m do eixo z
    'ma-corpos-rigidos-ex11': () => 10 / 5,
    'ma-corpos-rigidos-ex12': () => (4 * 3) / 2,
    'ma-corpos-rigidos-ex16': () => inertiaTensor([{ m: 3, r: [1, 2, 0] }])[0]![1]!,
    'ma-corpos-rigidos-ex17': () => inertiaTensor([{ m: 3, r: [1, 2, 0] }])[2]![2]!,
    'ma-corpos-rigidos-ex18': () => 0.5 * (1 * 4 + 2 * 1 + 3 * 0),
    'ma-corpos-rigidos-ex21': () => sphereInertia(5, 2),
    'ma-corpos-rigidos-ex22': () => (3 / 2) * integrate((x) => x * x, 0, 2), // M/L ∫ x² dx de 0 a L
    'ma-corpos-rigidos-ex23': () => 2 + 3 * 2 ** 2,
    'ma-corpos-rigidos-ex26': () => ((2 - 1) * 2 * 3) / 2,
    'ma-corpos-rigidos-ex27': () => 0,
    'ma-corpos-rigidos-ex28': () => ((4 - 2) * 3) / 2,
    // Pequenas oscilações
    'ma-oscilacoes-ex1': () => [-1, 1].find((x) => 6 * x > 0)!,
    'ma-oscilacoes-ex4': () => Math.sqrt(12 / 3),
    'ma-oscilacoes-ex5': () => Math.sqrt(10 / 2.5),
    'ma-oscilacoes-ex11': () => normalModes2([[1, 0], [0, 1]], [[2 + 7, -7], [-7, 2 + 7]])[0],
    'ma-oscilacoes-ex12': () => Math.sqrt(normalModes2([[1, 0], [0, 1]], [[2 + 7, -7], [-7, 2 + 7]])[1]),
    'ma-oscilacoes-ex15': () => normalModes2([[1, 0], [0, 1]], [[2, -1], [-1, 2]])[1],
    'ma-oscilacoes-ex18': () => normalModes2([[2, 1], [1, 1]], [[2, 0], [0, 1]]).reduce((a, b) => a + b, 0),
    'ma-oscilacoes-ex19': () => normalModes2([[2, 1], [1, 1]], [[2, 0], [0, 1]]).reduce((a, b) => a * b, 1),
    'ma-oscilacoes-ex20': () => Math.sqrt(normalModes2([[2, 0], [0, 2]], [[4, -4], [-4, 4]])[1]),
    'ma-oscilacoes-ex23': () => 3,
  });

  it('todas as respostas numéricas do curso foram conferidas', () => {
    const numeric = [...byId.values()].filter((e) => (e.type === 'written' || e.type === 'mental') && e.answer.kind === 'number').map((e) => e.id);
    expect(numeric.filter((id) => !verifiedIds.has(id))).toEqual([]);
  });

  it('o ω² do duplo pêndulo é (2 ± √2) g/l', () => {
    const [a, b] = normalModes2([[2, 1], [1, 1]], [[2, 0], [0, 1]]);
    expect(a).toBeCloseTo(2 - Math.SQRT2, 12);
    expect(b).toBeCloseTo(2 + Math.SQRT2, 12);
  });

  it('o tensor de inércia da massa em (1,1,0) tem autovalores 0, 2m, 2m (como no texto)', () => {
    const I = inertiaTensor([{ m: 1, r: [1, 1, 0] }]);
    expect(I).toEqual([[1, -1, 0], [-1, 1, 0], [0, 0, 2]]);
    const [l1, l2] = eig2(I[0]![0]!, I[0]![1]!, I[1]![0]!, I[1]![1]!);
    expect([l1, l2]).toEqual([0, 2]);
  });

  it('pequenas oscilações do pêndulo: o período numérico coincide com 2π/ω no limite linear (ω² = g/l = 4)', () => {
    const [th, w] = pendulumFlow(0.01, 0, 4, Math.PI / 2); // meio período = π/ω
    expect(th).toBeCloseTo(-0.01, 5);
    expect(w).toBeCloseTo(0, 4);
  });

  it('a energia do pêndulo se conserva no fluxo numérico (g/l = 10)', () => {
    const E = (th: number, w: number) => 0.5 * w * w - 10 * Math.cos(th);
    const [th, w] = pendulumFlow(1, 0.5, 10, 5);
    expect(E(th, w)).toBeCloseTo(E(1, 0.5), 8);
  });

  it('o momento angular de um pião simétrico livre mantém ω₃ constante e o módulo de ω₁,₂ (equações de Euler, RK4)', () => {
    const I = [2, 2, 4];
    const f = (w: number[]) => [((I[1]! - I[2]!) * w[1]! * w[2]!) / I[0]!, ((I[2]! - I[0]!) * w[2]! * w[0]!) / I[1]!, ((I[0]! - I[1]!) * w[0]! * w[1]!) / I[2]!];
    let w = [0.1, 0, 3];
    const dt = 1e-3;
    const add = (a: number[], b: number[], s: number) => a.map((x, i) => x + s * b[i]!);
    const T = (v: number[]) => 0.5 * v.reduce((s, x, i) => s + I[i]! * x * x, 0);
    const T0 = T(w);
    for (let i = 0; i < 2000; i++) {
      const k1 = f(w), k2 = f(add(w, k1, dt / 2)), k3 = f(add(w, k2, dt / 2)), k4 = f(add(w, k3, dt));
      w = w.map((x, j) => x + (dt / 6) * (k1[j]! + 2 * k2[j]! + 2 * k3[j]! + k4[j]!));
    }
    expect(w[2]).toBeCloseTo(3, 9);
    expect(Math.hypot(w[0]!, w[1]!)).toBeCloseTo(0.1, 9);
    expect(T(w)).toBeCloseTo(T0, 9);
    // frequência de precessão Ω = (I3 − I1) ω3 / I1 = 3: ω₁(t) = 0,1 cos(Ωt), em t = 2
    expect(w[0]).toBeCloseTo(0.1 * Math.cos(3 * 2), 6);
  });
});

describe('pontos levantados no uso do curso', () => {
  const steps = mechanicsTrack.units.flatMap((u) => u.lessons.flatMap((l) => l.steps));
  const exercises = steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : []));

  it('aceita a igualdade montada nos dois sentidos, mas não peças soltas', () => {
    const builds = exercises.filter((e) => e.type === 'ordering' && e.items.includes('$=$'));
    expect(builds.length).toBeGreaterThan(5);
    for (const e of builds) {
      if (e.type !== 'ordering') continue;
      const eq = e.items.indexOf('$=$');
      const flipped = [...e.items.slice(eq + 1), '$=$', ...e.items.slice(0, eq)];
      expect(evaluate(e, { kind: 'order', order: e.items }).correct).toBe(true);
      expect(evaluate(e, { kind: 'order', order: flipped }).correct).toBe(true);
      expect(evaluate(e, { kind: 'order', order: [...e.items].reverse().slice(1) }).correct).toBe(false);
    }
  });

  it('todo cartão é curto e destaca a ideia a guardar', () => {
    for (const s of steps) {
      if (s.kind !== 'learn') continue;
      expect(s.key, s.id).toBeTruthy();
      expect(s.body.length, s.id).toBeLessThan(260);
    }
  });

  it('repete ideias-chave em lições posteriores (repetição espaçada dentro do curso)', () => {
    const recall = exercises.filter((e) => /-ex2\d\d$/.test(e.id));
    expect(recall.length).toBeGreaterThanOrEqual(24);
  });

  it('o pêndulo comparativo dá a mesma aceleração nos dois lados e reage aos controles', () => {
    render(<PendulumCompare />);
    expect(screen.getByRole('figure').textContent).toContain('Newton');
    fireEvent.change(screen.getByLabelText('Ângulo do pêndulo'), { target: { value: '90' } });
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('90 graus');
  });
});
