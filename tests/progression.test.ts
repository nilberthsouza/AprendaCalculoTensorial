import { describe, expect, it } from 'vitest';
import { curriculum } from '@/curriculum';
import { buildLaterTracks } from '@/curriculum/planned';
import { buildIndex } from '@/engine/progression/curriculum-index';
import { emptyState } from '@/storage/migrations';
import { levelFromXp, levelProgress, lessonBonus, xpForCorrect, xpForLevel } from '@/engine/progression/xp';
import { liveStreak, registerStudyDay } from '@/engine/progression/streak';
import { completeLesson, isSessionFinished, recordAnswer, startSession, submitSessionAnswer, advanceLearnStep } from '@/engine/progression/reducers';
import { isConceptMastered } from '@/engine/progression/mastery';
import { lessonStatus, nextLesson, unitProgress, unitStatus } from '@/engine/progression/status';
import { INTERVAL_DAYS, nextReview, reviewPriority } from '@/engine/spaced-repetition/leitner';
import { buildReviewSession, dueReviewItems, weakConcepts } from '@/engine/spaced-repetition/review';
import type { Exercise, Lesson } from '@/types/curriculum';
import type { ProgressState } from '@/types/progress';

const NOW = new Date(2026, 0, 10, 12, 0, 0);
const day = (n: number) => new Date(NOW.getTime() + n * 86_400_000);
const lesson1 = curriculum.lessonsById.get('ta-forward-1')!;
const lesson1b = curriculum.lessonsById.get('ta-forward-2')!;
const exercisesOf = (l: Lesson) => l.steps.filter((s) => s.kind === 'exercise').map((s) => (s as { exercise: Exercise }).exercise);

/** Joga a lição inteira acertando tudo na primeira tentativa. */
function playPerfect(s: ProgressState, l: Lesson, now: Date): ProgressState {
  s = startSession(s, l, now);
  while (s.session && s.session.queue.length) {
    const step = l.steps[s.session.queue[0]!]!;
    s = step.kind === 'learn' ? advanceLearnStep(s) : submitSessionAnswer(s, step.exercise, true, now).state;
  }
  return completeLesson(s, now)!.state;
}

describe('XP e nível', () => {
  it('concede XP por tipo de acerto', () => {
    expect(xpForCorrect({ firstTry: true })).toBe(10);
    expect(xpForCorrect({ firstTry: false })).toBe(5);
    expect(xpForCorrect({ firstTry: true, review: true })).toBe(8);
    expect(lessonBonus(1)).toBe(30);
    expect(lessonBonus(0.7)).toBe(20);
  });
  it('níveis crescem de forma monótona e coerente', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(39)).toBe(1);
    expect(levelFromXp(40)).toBe(2);
    expect(levelFromXp(160)).toBe(3);
    for (let lv = 1; lv < 10; lv++) expect(levelFromXp(xpForLevel(lv))).toBe(lv);
    const p = levelProgress(100);
    expect(p.level).toBe(2);
    expect(p.into).toBe(60);
    expect(p.needed).toBe(120);
  });
});

describe('sequência de dias', () => {
  const s0 = { current: 0, longest: 0, lastStudyDate: null as string | null };
  it('começa, mantém no mesmo dia, incrementa no dia seguinte e reinicia após lacuna', () => {
    const a = registerStudyDay(s0, '2026-01-10');
    expect(a.current).toBe(1);
    expect(registerStudyDay(a, '2026-01-10').current).toBe(1);
    const b = registerStudyDay(a, '2026-01-11');
    expect(b.current).toBe(2);
    const c = registerStudyDay(b, '2026-01-14');
    expect(c.current).toBe(1);
    expect(c.longest).toBe(2);
  });
  it('atravessa fim de mês e ano', () => {
    expect(registerStudyDay({ current: 3, longest: 3, lastStudyDate: '2026-12-31' }, '2027-01-01').current).toBe(4);
    expect(registerStudyDay({ current: 3, longest: 3, lastStudyDate: '2026-02-28' }, '2026-03-01').current).toBe(4);
  });
  it('liveStreak zera após 2+ dias sem estudar', () => {
    const st = { current: 5, longest: 5, lastStudyDate: '2026-01-10' };
    expect(liveStreak(st, '2026-01-10')).toBe(5);
    expect(liveStreak(st, '2026-01-11')).toBe(5);
    expect(liveStreak(st, '2026-01-12')).toBe(0);
  });
});

describe('sessão de lição', () => {
  it('erro devolve o exercício ao fim da fila e a lição só termina quando todos forem acertados', () => {
    let s = startSession(emptyState(), lesson1, NOW);
    const total = lesson1.steps.length;
    expect(s.session!.queue).toHaveLength(total);
    // avança até o primeiro exercício
    while (lesson1.steps[s.session!.queue[0]!]!.kind === 'learn') s = advanceLearnStep(s);
    const idx = s.session!.queue[0]!;
    const first = (lesson1.steps[idx] as { exercise: Exercise }).exercise;
    const wrong = submitSessionAnswer(s, first, false, NOW);
    expect(wrong.xpGained).toBe(0);
    expect(wrong.state.session!.queue.at(-1)).toBe(idx);
    expect(wrong.state.session!.failed).toContain(idx);
    expect(wrong.state.session!.firstTryCorrect).toBe(0);
    expect(isSessionFinished(wrong.state)).toBe(false);
    expect(completeLesson(wrong.state, NOW)).toBeNull(); // fila não vazia
  });

  it('lição perfeita: XP, bônus, conclusão e registro', () => {
    const exs = exercisesOf(lesson1).length;
    const s = playPerfect(emptyState(), lesson1, NOW);
    expect(s.xp).toBe(exs * 10 + 30);
    expect(s.lessons['ta-forward-1']!.bestAccuracy).toBe(1);
    expect(s.session).toBeNull();
    expect(s.streak.current).toBe(1);
    expect(Object.keys(s.exercises)).toHaveLength(exs);
  });

  it('acerto após erro vale XP de repetição e não conta como acerto de primeira', () => {
    let s = startSession(emptyState(), lesson1, NOW);
    while (lesson1.steps[s.session!.queue[0]!]!.kind === 'learn') s = advanceLearnStep(s);
    const idx = s.session!.queue[0]!;
    const ex = (lesson1.steps[idx] as { exercise: Exercise }).exercise;
    s = submitSessionAnswer(s, ex, false, NOW).state;
    // joga o resto acertando, até voltar ao mesmo exercício
    while (s.session!.queue[0] !== idx) {
      const step = lesson1.steps[s.session!.queue[0]!]!;
      s = step.kind === 'learn' ? advanceLearnStep(s) : submitSessionAnswer(s, step.exercise, true, NOW).state;
    }
    const r = submitSessionAnswer(s, ex, true, NOW);
    expect(r.xpGained).toBe(5);
    const done = completeLesson(r.state, NOW)!;
    const n = exercisesOf(lesson1).length;
    expect(done.summary.accuracy).toBeCloseTo((n - 1) / n);
    expect(done.state.lessons['ta-forward-1']!.bestAccuracy).toBeLessThan(1);
  });

  it('retomar: startSession com sessão ativa não reinicia', () => {
    let s = startSession(emptyState(), lesson1, NOW);
    s = advanceLearnStep(s);
    const again = startSession(s, lesson1, NOW);
    expect(again.session!.queue).toEqual(s.session!.queue);
  });
});

describe('estados de unidade e desbloqueio', () => {
  const [u1, u2, u3] = curriculum.units;
  it('somente a primeira unidade começa disponível; as demais bloqueadas', () => {
    const s = emptyState();
    expect(unitStatus(s, u1!, curriculum)).toBe('available');
    expect(unitStatus(s, u2!, curriculum)).toBe('locked');
    expect(unitStatus(s, u3!, curriculum)).toBe('locked');
    expect(lessonStatus(s, u2!, u2!.lessons[0]!.id, curriculum)).toBe('locked');
  });
  it('unidades planejadas (sem lições) ficam bloqueadas', () => {
    // Desde o M7 todas as unidades têm conteúdo; o mecanismo de unidade planejada continua válido e é testado sem conteúdo.
    const index = buildIndex(buildLaterTracks(curriculum.units[12]!.id));
    const planned = index.units.find((u) => u.id === 'lie-bracket')!;
    expect(planned.lessons).toHaveLength(0);
    expect(planned.plannedMilestone).toBe(7);
    expect(unitStatus(emptyState(), planned, index)).toBe('locked');
  });
  it('em andamento → concluída → desbloqueia a próxima', () => {
    let s = startSession(emptyState(), lesson1, NOW);
    expect(unitStatus(s, u1!, curriculum)).toBe('in-progress');
    expect(nextLesson(s, curriculum)!.lessonId).toBe('ta-forward-1');
    // Milestone 2: a unidade tem duas lições; concluir só a 1ª mantém a unidade em andamento e a 2ª recomendada
    s = playPerfect(emptyState(), lesson1, NOW);
    expect(unitStatus(s, u1!, curriculum)).toBe('in-progress');
    expect(unitStatus(s, u2!, curriculum)).toBe('locked');
    expect(unitProgress(s, u1!)).toBe(0.5);
    expect(lessonStatus(s, u1!, 'ta-forward-2', curriculum)).toBe('available');
    expect(nextLesson(s, curriculum)!.lessonId).toBe('ta-forward-2');
    s = playPerfect(s, lesson1b, NOW);
    expect(unitStatus(s, u1!, curriculum)).not.toBe('available');
    expect(['completed', 'mastered']).toContain(unitStatus(s, u1!, curriculum));
    expect(unitStatus(s, u2!, curriculum)).toBe('available');
    expect(unitProgress(s, u1!)).toBe(1);
    expect(nextLesson(s, curriculum)!.lessonId).toBe(u2!.lessons[0]!.id);
  });
});

describe('domínio ≠ conclusão', () => {
  it('concluir a lição uma vez NÃO domina todos os conceitos', () => {
    const s = playPerfect(playPerfect(emptyState(), lesson1, NOW), lesson1b, NOW);
    const u1 = curriculum.units[0]!;
    expect(unitStatus(s, u1, curriculum)).toBe('completed');
    // um conceito praticado em apenas uma resposta não está dominado
    expect(isConceptMastered(s, 'forward-matrix', curriculum)).toBe(false);
  });
  it('domínio exige acertos em ≥3 formatos e ≥80% recentes', () => {
    let s = emptyState();
    const forwardExs = exercisesOf(lesson1).filter((e) => e.concepts.includes('forward-matrix'));
    const types = new Set(forwardExs.map((e) => e.type));
    expect(types.size).toBeGreaterThanOrEqual(3);
    for (const e of forwardExs) s = recordAnswer(s, e, { correct: true, firstTry: true, now: NOW }).state;
    // tudo certo, mas em um único dia: ainda não é domínio
    expect(isConceptMastered(s, 'forward-matrix', curriculum)).toBe(false);
    for (const e of forwardExs.slice(0, 1)) s = recordAnswer(s, e, { correct: true, firstTry: true, review: true, now: day(1) }).state;
    expect(isConceptMastered(s, 'forward-matrix', curriculum)).toBe(true);
    // erros recentes derrubam o domínio
    const e0 = forwardExs[0]!;
    for (let i = 0; i < 4; i++) s = recordAnswer(s, e0, { correct: false, firstTry: false, now: NOW }).state;
    expect(isConceptMastered(s, 'forward-matrix', curriculum)).toBe(false);
  });
  it('unidade dominada só quando concluída E todos os conceitos dominados', () => {
    let s = playPerfect(playPerfect(emptyState(), lesson1, NOW), lesson1b, NOW);
    const u1 = curriculum.units[0]!;
    for (let round = 0; round < 3; round++)
      for (const e of [...exercisesOf(lesson1), ...exercisesOf(lesson1b)]) s = recordAnswer(s, e, { correct: true, firstTry: true, review: true, now: day(round + 1) }).state;
    expect(unitStatus(s, u1, curriculum)).toBe('mastered');
  });
});

describe('repetição espaçada (Leitner)', () => {
  const ex = exercisesOf(lesson1)[0]!;
  it('acertos sobem de caixa com intervalos crescentes; erro volta à caixa 0 e fica devido', () => {
    let s = emptyState();
    let rec;
    for (let i = 1; i <= 7; i++) {
      s = recordAnswer(s, ex, { correct: true, firstTry: true, now: NOW }).state;
      rec = s.exercises[ex.id]!;
      expect(rec.box).toBe(Math.min(i, INTERVAL_DAYS.length - 1));
    }
    expect(Date.parse(rec!.dueAt) - NOW.getTime()).toBe(30 * 86_400_000);
    s = recordAnswer(s, ex, { correct: false, firstTry: true, now: NOW }).state;
    expect(s.exercises[ex.id]!.box).toBe(0);
    expect(Date.parse(s.exercises[ex.id]!.dueAt)).toBe(NOW.getTime());
  });
  it('nextReview calcula a data pelo intervalo da caixa', () => {
    expect(Date.parse(nextReview(undefined, true, NOW).dueAt) - NOW.getTime()).toBe(1 * 86_400_000);
    expect(nextReview({ box: 2 } as never, true, NOW).box).toBe(3);
    expect(nextReview({ box: 4 } as never, false, NOW).box).toBe(0);
  });
  it('só lista exercícios devidos, priorizando os errados', () => {
    const [a, b, c] = exercisesOf(lesson1);
    let s = emptyState();
    s = recordAnswer(s, a!, { correct: true, firstTry: true, now: NOW }).state; // devido em 1 dia
    s = recordAnswer(s, b!, { correct: false, firstTry: true, now: NOW }).state; // devido agora
    s = recordAnswer(s, c!, { correct: true, firstTry: true, now: NOW }).state;
    expect(dueReviewItems(s, curriculum, NOW).map((i) => i.exercise.id)).toEqual([b!.id]);
    const later = dueReviewItems(s, curriculum, day(2)).map((i) => i.exercise.id);
    expect(later[0]).toBe(b!.id); // errado primeiro
    expect(later).toHaveLength(3);
    expect(buildReviewSession(s, curriculum, day(2), 2)).toHaveLength(2);
    expect(reviewPriority(s.exercises[b!.id]!, NOW)).toBeGreaterThan(reviewPriority(s.exercises[a!.id]!, NOW));
  });
  it('ignora exercícios que não existem mais no currículo', () => {
    const s = emptyState();
    s.exercises['removido'] = { attempts: 1, correct: 0, firstTryCorrect: 0, box: 0, dueAt: NOW.toISOString(), lastAnsweredAt: NOW.toISOString(), lastWrong: true };
    expect(dueReviewItems(s, curriculum, NOW)).toEqual([]);
  });
  it('identifica conceitos fracos', () => {
    let s = emptyState();
    const e = exercisesOf(lesson1)[0]!;
    for (let i = 0; i < 4; i++) s = recordAnswer(s, e, { correct: i === 0, firstTry: false, now: NOW }).state;
    const w = weakConcepts(s);
    expect(w[0]!.concept).toBe(e.concepts[0]);
    expect(w[0]!.accuracy).toBeLessThan(0.8);
  });
});
