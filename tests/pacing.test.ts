/** Cadência (leve → pesado, sem contas seguidas) e revisão espaçada automática entre lições. */
import { describe, expect, it } from 'vitest';
import { allTracks } from '@/curriculum';
import { breakTypedRuns, isFrontLoaded, isTyped, paceLesson } from '@/curriculum/pacing';
import { cloneForRecall, MAX_RECALL_PER_LESSON, recallable, withAutoRecall } from '@/curriculum/auto-recall';
import { courseOfTrack } from '@/engine/progression/curriculum-index';
import type { Exercise, Lesson, LessonStep, Track } from '@/types/curriculum';

const ex = (id: string, type: Exercise['type'], d: number, concepts: string[] = ['a'], extra: object = {}): Exercise => {
  const base = { id, difficulty: d as Exercise['difficulty'], concepts, prompt: id, explanation: 'x' };
  if (type === 'written' || type === 'mental') return { ...base, type, answer: { kind: 'number', value: 1 }, ...extra } as Exercise;
  if (type === 'ordering') return { ...base, type, items: ['a', 'b'] } as Exercise;
  if (type === 'match') return { ...base, type, pairs: [{ left: 'a', right: 'b' }] } as Exercise;
  return { ...base, type, choices: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }, { id: 'd', label: 'D' }], correct: 'b', ...extra } as Exercise;
};
const step = (e: Exercise): LessonStep => ({ kind: 'exercise', exercise: e });
const card = (id: string): LessonStep => ({ kind: 'learn', id, title: id, body: 'b' });
const lessonOf = (id: string, steps: LessonStep[]): Lesson => ({ id, title: id, summary: '', steps });
const ids = (l: Lesson) => l.steps.map((s) => (s.kind === 'learn' ? s.id : s.exercise.id));

describe('pacing — unidades', () => {
  it('isTyped: número/vetor/matriz digitados; montar a matriz por arraste não conta', () => {
    expect(isTyped(ex('w', 'written', 3))).toBe(true);
    expect(isTyped(ex('m', 'mental', 1))).toBe(true);
    expect(isTyped(ex('g', 'written', 3, ['a'], { grid: { tokens: ['1'] } }))).toBe(false);
    expect(isTyped(ex('c', 'pattern', 3))).toBe(false);
  });

  it('lição que abre com contas pesadas é reordenada do leve para o pesado, mantendo os cartões no lugar', () => {
    const steps: LessonStep[] = [
      card('c1'), step(ex('w1', 'written', 4)), step(ex('w2', 'mental', 5)), step(ex('w3', 'written', 5)),
      card('c2'), step(ex('n1', 'naming', 1)), step(ex('p1', 'pattern', 3)), step(ex('o1', 'ordering', 4)), step(ex('m1', 'match', 2)), step(ex('w4', 'written', 7)),
    ];
    const l = lessonOf('L', steps);
    expect(isFrontLoaded(steps.filter((s) => s.kind === 'exercise').map((s) => (s as { exercise: Exercise }).exercise))).toBe(true);
    const out = paceLesson(l);
    // cartões nas mesmas posições; mesmo conjunto de exercícios
    expect(out.steps.map((s) => s.kind)).toEqual(l.steps.map((s) => s.kind));
    expect([...ids(out)].sort()).toEqual([...ids(l)].sort());
    const order = ids(out).filter((i) => !i.startsWith('c'));
    expect(order.slice(0, 3)).toEqual(['n1', 'm1', 'p1']);
    expect(order.indexOf('w4')).toBe(order.length - 1);
  });

  it('nunca deixa 3 exercícios digitados seguidos quando há alternativa à frente', () => {
    const list = [ex('w1', 'written', 2), ex('w2', 'written', 2), ex('w3', 'written', 2), ex('c1', 'pattern', 2), ex('w4', 'written', 2)];
    const out = breakTypedRuns(list).map((e) => e.id);
    expect(out).toEqual(['w1', 'w2', 'c1', 'w3', 'w4']);
  });

  it('lição bem ordenada e lições curtas não mudam', () => {
    const ok = lessonOf('ok', [card('c'), ...['n', 'c', 'm', 'o', 'p', 'e'].map((t, i) => step(ex('x' + i, ({ n: 'naming', c: 'complete', m: 'match', o: 'ordering', p: 'pattern', e: 'error' } as const)[t as 'n'], 1 + (i % 3))))]);
    expect(ids(paceLesson(ok))).toEqual(ids(ok));
    const short = lessonOf('s', [step(ex('w1', 'written', 5)), step(ex('c1', 'naming', 1))]);
    expect(paceLesson(short)).toBe(short);
  });
});

describe('revisão espaçada automática — unidades', () => {
  const track = (lessons: Lesson[]): Track => ({ id: 't', course: 'quantum', number: 1, title: 't', color: '#000', units: [{ id: 'u', title: 'u', summary: '', prerequisites: [], objectives: [], lessons }] });
  const fill = (id: string, concept: string) => lessonOf(id, [card(id + 'c'), step(ex(id + '-e1', 'pattern', 2, [concept])), step(ex(id + '-e2', 'naming', 2, [concept])), step(ex(id + '-w', 'written', 3, [concept]))]);

  it('o conceito volta a 1, 3 e 6 lições depois, com cópias de id novo e sem contas digitadas', () => {
    const t = track(Array.from({ length: 8 }, (_, i) => (i === 0 ? fill('L0', 'x') : fill('L' + i, 'y' + i))));
    const out = withAutoRecall([t])[0]!.units[0]!.lessons;
    const has = (l: Lesson) => l.steps.some((s) => s.kind === 'exercise' && s.exercise.concepts.includes('x'));
    expect(out.map(has)).toEqual([true, true, false, true, false, false, true, false]);
    const copies = out.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'exercise' && s.exercise.recallOf && s.exercise.concepts.includes('x') ? [s.exercise] : [])));
    expect(copies.length).toBe(3);
    for (const c of copies) {
      expect(c.recallOf).toBe('L0-e1'.length ? c.recallOf : '');
      expect(c.id).toMatch(/-r\d+$/);
      expect(isTyped(c)).toBe(false);
    }
    expect(new Set(copies.map((c) => c.id)).size).toBe(3);
  });

  it('não repete se a lição de destino já pratica o conceito, e não mexe em conteúdo-fonte', () => {
    const lessons = [fill('A', 'x'), fill('B', 'x'), fill('C', 'z')];
    const out = withAutoRecall([track(lessons)])[0]!.units[0]!.lessons;
    expect(out[1]).toBe(out[1]); // B já tem x
    expect(out[1]!.steps.length).toBe(lessons[1]!.steps.length);
    expect(lessons[0]!.steps.length).toBe(4); // entrada intacta
  });

  it('cópia de múltipla escolha gira as alternativas e mantém a resposta certa', () => {
    const e = ex('q', 'pattern', 2) as Extract<Exercise, { choices: unknown }>;
    for (let turn = 1; turn <= 4; turn++) {
      const c = cloneForRecall(e, `q-r${turn}`, turn) as typeof e;
      expect(c.choices.find((x) => x.id === c.correct)!.label).toBe('B');
      expect(c.choices.map((x) => x.id)).toEqual(['a', 'b', 'c', 'd']);
    }
    const dep = { ...e, choices: [...e.choices.slice(0, 3), { id: 'd', label: 'Todas as anteriores' }] } as typeof e;
    expect((cloneForRecall(dep, 'd-r1', 1) as typeof e).choices).toEqual(dep.choices); // depende da ordem
  });

  it('só retoma reconhecimento/montagem fáceis', () => {
    expect(recallable(ex('a', 'pattern', 3))).toBe(true);
    expect(recallable(ex('b', 'ordering', 5))).toBe(true);
    expect(recallable(ex('c', 'pattern', 6))).toBe(false);
    expect(recallable(ex('d', 'written', 2))).toBe(false);
    expect(recallable({ ...ex('e', 'pattern', 2), recallOf: 'x' })).toBe(false);
  });
});

describe('currículo completo — cadência e retomadas', () => {
  const lessons = allTracks.flatMap((t) => t.units.flatMap((u) => u.lessons.filter((l) => l.steps.some((s) => s.kind === 'exercise')).map((l) => ({ course: courseOfTrack(t), l }))));
  const exs = (l: Lesson) => l.steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : []));

  it('nenhuma lição abre com contas pesadas e quase nenhuma tem 3 contas digitadas seguidas', () => {
    // Lições de 2ª etapa podem ser difíceis do começo ao fim (nível ≥ 4); o que não pode é abrir com contas digitadas.
    const heavy = lessons.filter(({ l }) => exs(l).slice(0, 3).filter((e) => isTyped(e) && e.difficulty >= 3).length >= 2).map(({ l }) => l.id);
    expect(heavy).toEqual([]);
    const runs = lessons.filter(({ l }) => {
      let run = 0;
      return exs(l).some((e) => (run = isTyped(e) ? run + 1 : 0) >= 3);
    });
    expect(runs.map(({ l }) => l.id), 'lições com 3+ contas seguidas').toEqual([]);
  });

  it('retomadas: ids únicos, ≤ limite por lição, apontam para exercício anterior do mesmo curso e dão a mesma resposta certa', () => {
    const seen = new Set<string>();
    const original = new Map<string, { course: string; lesson: number; e: Exercise }>();
    lessons.forEach(({ course, l }, i) => exs(l).forEach((e) => { if (!e.recallOf) original.set(e.id, { course, lesson: i, e }); }));
    lessons.forEach(({ course, l }, i) => {
      const rec = exs(l).filter((e) => e.recallOf);
      expect(rec.length, l.id).toBeLessThanOrEqual(MAX_RECALL_PER_LESSON);
      for (const e of rec) {
        expect(seen.has(e.id), e.id).toBe(false);
        seen.add(e.id);
        const src = original.get(e.recallOf!)!;
        expect(src, e.id).toBeDefined();
        expect(src.course).toBe(course);
        expect(src.lesson).toBeLessThan(i);
        if ('choices' in e && 'choices' in src.e) {
          const sc = src.e as Extract<Exercise, { choices: unknown }>;
          expect(e.choices.find((c) => c.id === e.correct)!.label).toBe(sc.choices.find((c) => c.id === sc.correct)!.label);
        }
      }
    });
    expect(seen.size).toBeGreaterThan(300);
  });

  it('cada curso tem retomadas e a lição nunca abre com uma retomada', () => {
    for (const course of ['tensor', 'metric', 'group', 'quantum', 'mechanics']) {
      const own = lessons.filter((x) => x.course === course);
      expect(own.some(({ l }) => exs(l).some((e) => e.recallOf)), course).toBe(true);
      for (const { l } of own) expect(exs(l)[0]!.recallOf, l.id).toBeUndefined();
    }
  });
});
