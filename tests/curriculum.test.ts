import { describe, expect, it } from 'vitest';
import { tracks, curriculum } from '@/curriculum';
import { validateCurriculum } from '@/engine/exercise-engine/validate';
import { EXERCISE_TYPE_LABEL, type ExerciseType } from '@/types/curriculum';

describe('currículo', () => {
  it('é estruturalmente válido', () => {
    expect(validateCurriculum(tracks)).toEqual([]);
  });

  it('preserva a ordem oficial: Trilha 1 com 13 tópicos e trilhas 2–20 em sequência', () => {
    expect(tracks.map((t) => t.number)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(tracks[0]!.units.map((u) => u.title)).toEqual([
      'Matriz forward',
      'Matriz backward',
      'Troca de base',
      'Covetores',
      'Linear maps',
      'Tensor métrico',
      'Forma bilinear',
      'Mapas lineares como pares vetor-covetor (puro e impuro)',
      'Produto tensorial',
      'Kronecker product',
      'Tensor product spaces',
      'Raising and lowering indexes',
      'Flat operators',
    ]);
    // O curso Espaços Métricos vem depois, num índice à parte da ordem tensorial.
    expect(tracks.at(-1)!.units.at(-1)!.id).toBe('ricci-properties');
  });

  it('cada unidade da trilha 1 tem lições e todos os 10 tipos de exercício aparecem na trilha', () => {
    const used = new Set<ExerciseType>();
    for (const u of tracks[0]!.units) {
      expect(u.lessons.length).toBeGreaterThan(0);
      for (const l of u.lessons) for (const s of l.steps) if (s.kind === 'exercise') used.add(s.exercise.type);
    }
    expect([...used].sort()).toEqual(Object.keys(EXERCISE_TYPE_LABEL).sort());
  });

  it('cada unidade da trilha 1 usa pelo menos 5 tipos de exercício diferentes (formatos não concentrados)', () => {
    for (const u of tracks[0]!.units) {
      const types = new Set<string>();
      for (const l of u.lessons) for (const s of l.steps) if (s.kind === 'exercise') types.add(s.exercise.type);
      expect(types.size, u.id).toBeGreaterThanOrEqual(5);
    }
  });

  it('usa a notação de vetores com seta (\\vec) e nunca a barra', () => {
    const json = JSON.stringify(tracks[0]);
    expect(json).not.toMatch(/\\\\mathbf\{v\}/);
    expect(json).toContain('\\\\vec{v}');
    expect(json).toContain('\\\\tilde{\\\\vec{e}}');
  });
});

/* ---------- Milestone 2 (#26, #27–#30, #31, #32) ---------- */
import { VISUALIZATIONS } from '@/components/visualizations/registry';
import type { Exercise } from '@/types/curriculum';

const exercisesOfLesson = (l: { steps: { kind: string }[] }) => l.steps.filter((s) => s.kind === 'exercise').map((s) => (s as unknown as { exercise: Exercise }).exercise);

describe('Milestone 2 — segunda lição por unidade da Trilha 1', () => {
  const units = tracks[0]!.units;

  it('cada uma das 13 unidades tem 2 lições, com ids estáveis <prefixo>-1 e <prefixo>-2 (mesmo prefixo da lição do MVP)', () => {
    for (const u of units) {
      const prefix = u.lessons[0]!.id.replace(/-1$/, '');
      expect(u.lessons.map((l) => l.id), u.id).toEqual([prefix + '-1', prefix + '-2']);
    }
  });

  it('cada nova lição tem ≥ 8 exercícios em ≥ 5 formatos e ids <unidade-curta>-ex<n> sem repetição', () => {
    for (const u of units) {
      const l2 = u.lessons[1]!;
      const exs = exercisesOfLesson(l2);
      expect(exs.length, l2.id).toBeGreaterThanOrEqual(8);
      expect(new Set(exs.map((e) => e.type)).size, l2.id).toBeGreaterThanOrEqual(5);
      for (const e of exs.filter((x) => !x.recallOf)) expect(e.id, e.id).toMatch(/^ta-[a-z]+-ex\d+$/);
      for (const s of l2.steps.filter((x) => x.kind === 'learn')) expect((s as { id: string }).id).toMatch(new RegExp(`^${l2.id}-l\\d+$`));
    }
  });

  it('cada lição nova revisa conceitos de unidades anteriores ou integra conceitos distintos (≥ 2 conceitos diferentes)', () => {
    for (const u of units) {
      const concepts = new Set(exercisesOfLesson(u.lessons[1]!).flatMap((e) => e.concepts));
      expect(concepts.size, u.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('níveis 5–7 aparecem em toda lição nova (extensão e integração)', () => {
    for (const u of units) expect(exercisesOfLesson(u.lessons[1]!).some((e) => e.difficulty >= 5), u.id).toBe(true);
  });
});

describe('Milestone 2 — notação (#31)', () => {
  const units = tracks[0]!.units;
  it('≥ 2 exercícios de conversão de notação (J) novos por unidade', () => {
    for (const u of units) {
      const n = exercisesOfLesson(u.lessons[1]!).filter((e) => e.type === 'notation').length;
      expect(n, u.id).toBeGreaterThanOrEqual(2);
    }
  });
  it('a diferença entre índice livre e mudo é explicitada em ≥ 4 unidades', () => {
    let units4 = 0;
    for (const u of units) {
      const text = JSON.stringify(u.lessons[1]);
      if (/livre/.test(text) && /mudo/.test(text)) units4++;
    }
    expect(units4).toBeGreaterThanOrEqual(4);
  });
  it('a notação de Newton aparece onde é aplicável (derivada temporal em componentes)', () => {
    expect(JSON.stringify(tracks[0])).toContain('\\\\dot x^i');
  });
});

describe('Milestone 2 — visualizações novas (#27–#30)', () => {
  const used = new Set<string>();
  for (const u of tracks[0]!.units)
    for (const l of u.lessons)
      for (const s of l.steps) {
        if (s.kind === 'learn' && s.visual) used.add(s.visual.name);
        if (s.kind === 'exercise' && s.exercise.visual) used.add(s.exercise.visual.name);
      }
  it.each(['DualBasis', 'LinearMapLab', 'TensorSpaceDiagram', 'MetricCompare'])('%s está registrada e é usada em lições', (name) => {
    expect(VISUALIZATIONS[name]).toBeDefined();
    expect(used.has(name)).toBe(true);
  });
  it('toda visualização referenciada no currículo existe no registro', () => {
    for (const name of used) expect(VISUALIZATIONS[name], name).toBeDefined();
  });
});

describe('Milestone 2 — higiene dos textos', () => {
  it('nenhum texto do currículo contém caracteres de controle (barra invertida perdida em strings comuns)', () => {
    // Regressão: escrever TeX em string comum faz a sequência barra+v virar tabulação vertical (e barra+f, barra+t etc.).
    // Todo TeX deve usar String.raw (helper r).
    const bad: string[] = [];
    JSON.stringify(tracks, (_k, v) => {
      if (typeof v === 'string' && /[\x00-\x09\x0b-\x1f]/.test(v)) bad.push(v.slice(0, 60));
      return v;
    });
    expect(bad).toEqual([]);
  });
});

describe('Revisão matemática (#21) — regressões', () => {
  const all = tracks.flatMap((t) => t.units.flatMap((u) => u.lessons.flatMap(exercisesOfLesson)));

  it('em exercícios de associação, os rótulos da direita são distintos mesmo sem os parênteses', () => {
    // A correção é por par: "F (forward)" e "F" são o mesmo objeto e o acerto podia ser marcado como erro.
    for (const e of all) {
      if (e.type !== 'match') continue;
      const labels = e.pairs.map((p) => p.right.replace(/\([a-zç ]+\)/gi, '').trim());
      expect(new Set(labels).size, e.id).toBe(labels.length);
    }
  });

  it('nenhum enunciado depende de outro exercício (a revisão espaçada mostra cada um isolado)', () => {
    const dependent = all.filter((e) => /\bacima\b/i.test(e.prompt)).map((e) => e.id);
    expect(dependent).toEqual([]);
  });

  it('usa uma única grafia para a base dual (varepsilon)', () => {
    expect(JSON.stringify(tracks)).not.toMatch(/\\epsilon/);
  });
});

describe('explicações diluídas entre as perguntas', () => {
  const lessons = [...curriculum.lessonsById.values()];

  it('a lição abre com um cartão e nunca tem mais de 3 cartões de explicação seguidos', () => {
    for (const l of lessons) {
      if (!l.steps.some((s) => s.kind === 'learn')) continue;
      expect(l.steps[0]!.kind, l.id).toBe('learn');
      let run = 0;
      for (const s of l.steps) {
        run = s.kind === 'learn' ? run + 1 : 0;
        expect(run, `${l.id}: cartões demais seguidos`).toBeLessThanOrEqual(3);
      }
    }
  });

  it('lições com 2+ cartões têm exercício antes do último cartão (teoria no meio da prática)', () => {
    for (const l of lessons) {
      const idx = l.steps.map((s, i) => (s.kind === 'learn' ? i : -1)).filter((i) => i >= 0);
      if (idx.length < 2) continue;
      expect(l.steps.slice(0, idx.at(-1)).some((s) => s.kind === 'exercise'), l.id).toBe(true);
    }
  });

  it('spreadExplanations preserva a ordem relativa e o conjunto de passos', async () => {
    const { spreadExplanations, learn, choice } = await import('@/curriculum/helpers');
    const L = [1, 2, 3, 4].map((i) => learn(`x-l${i}`, 't', 'b'));
    const E = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => choice('naming', { id: `x-ex${i}`, d: 1, concepts: ['c'], prompt: 'p', choices: ['a', 'b'], correct: 0, explanation: 'e' }));
    const out = spreadExplanations([...L, ...E]);
    expect(out).toHaveLength(12);
    expect(out.filter((s) => s.kind === 'learn')).toEqual(L);
    expect(out.filter((s) => s.kind === 'exercise')).toEqual(E);
    expect(out.map((s) => (s.kind === 'learn' ? 'L' : 'E')).join('')).toBe('LEELEELEELEE');
  });
});
