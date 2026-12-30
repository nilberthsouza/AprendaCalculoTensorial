import type { Exercise, Lesson, LessonStep, Track } from '@/types/curriculum';
import { courseOfTrack } from '@/engine/progression/curriculum-index';
import { isTyped } from './pacing';

/**
 * Revisão espaçada DENTRO do curso. Cada conceito volta em lições posteriores (a distâncias crescentes
 * da lição que o apresentou), com exercícios que já existem e já foram conferidos — copiados com id novo
 * (`<id>-r<k>`) e, nas de múltipla escolha, com as alternativas giradas para a resposta mudar de lugar.
 * Só entram formatos de reconhecimento/escolha/associação/montagem (nada de conta digitada) e dificuldade ≤ 5:
 * retomar é lembrar, não refazer a conta. Se a lição de destino já pratica o conceito, nada é acrescentado.
 */
const GAPS_LONG = [2, 5, 10, 20];
const GAPS_SHORT = [1, 3, 6];
const LONG_COURSE = 30;
/** No máximo tantas retomadas por lição, para não inchar nem substituir o conteúdo novo. */
export const MAX_RECALL_PER_LESSON = 6;
const MAX_DIFFICULTY = 5;

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const NO_ROTATE = /anterior|acima|nenhuma d|todas as|ambas|nenhum dos/i;

export const recallable = (e: Exercise): boolean => !e.recallOf && !isTyped(e) && e.difficulty <= MAX_DIFFICULTY && !('grid' in e && e.grid);

/** Cópia para retomada: id novo e, em escolha, alternativas giradas (a menos que dependam da ordem). */
export function cloneForRecall(e: Exercise, id: string, turn: number): Exercise {
  const base = { ...e, id, recallOf: e.recallOf ?? e.id };
  if (!('choices' in base) || base.choices.some((c) => NO_ROTATE.test(c.label))) return base;
  const n = base.choices.length;
  const by = turn % n;
  const rotated = base.choices.map((_, i) => base.choices[(i + by) % n]!);
  const choices = rotated.map((c, i) => ({ id: 'abcdef'[i]!, label: c.label }));
  const correct = 'abcdef'[rotated.findIndex((c) => c.id === base.correct)]!;
  return { ...base, choices, correct };
}

interface Ref { lesson: Lesson; at: [number, number, number] }

export function withAutoRecall(tracks: Track[]): Track[] {
  const out = tracks.map((t) => ({ ...t, units: t.units.map((u) => ({ ...u, lessons: [...u.lessons] })) }));
  const courses = new Map<string, Ref[]>();
  out.forEach((t, ti) => t.units.forEach((u, ui) => u.lessons.forEach((lesson, li) => {
    if (!lesson.steps.some((s) => s.kind === 'exercise')) return;
    const c = courseOfTrack(t);
    courses.set(c, [...(courses.get(c) ?? []), { lesson, at: [ti, ui, li] }]);
  })));

  for (const refs of courses.values()) {
    const n = refs.length;
    const gaps = n >= LONG_COURSE ? GAPS_LONG : GAPS_SHORT;
    const exercisesOf = (r: Ref) => r.lesson.steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : []));
    const conceptsAt = refs.map((r) => new Set(exercisesOf(r).flatMap((e) => e.concepts)));
    const first = new Map<string, number>();
    const total = new Map<string, number>();
    refs.forEach((r, i) => exercisesOf(r).forEach((e) => e.concepts.forEach((c) => { if (!first.has(c)) first.set(c, i); total.set(c, (total.get(c) ?? 0) + 1); })));
    const used = new Map<string, number>();
    const added: Exercise[][] = refs.map(() => []);

    for (let t = 1; t < n; t++) {
      const due: string[] = [];
      for (const [c, f] of first) {
        if (f >= t || conceptsAt[t]!.has(c)) continue;
        const targets = new Set(gaps.map((g) => Math.min(f + g, n - 1)).filter((x) => x > f));
        if (targets.has(t)) due.push(c);
      }
      if (!due.length) continue;
      due.sort((a, b) => (total.get(a)! - total.get(b)!) || (first.get(a)! - first.get(b)!) || (a < b ? -1 : 1));
      const pool = refs.slice(0, t).flatMap((r) => exercisesOf(r)).filter(recallable);
      const pending = new Set(due);
      const picked: Exercise[] = [];
      for (const c of due) {
        if (!pending.has(c) || picked.length >= MAX_RECALL_PER_LESSON) continue;
        const cands = pool.filter((e) => e.concepts.includes(c));
        if (!cands.length) continue;
        const score = (e: Exercise) => e.concepts.filter((x) => pending.has(x)).length * 10 - (used.get(e.id) ?? 0) * 4 - Math.abs(e.difficulty - 3);
        const best = cands.reduce((b, e) => (score(e) > score(b) || (score(e) === score(b) && hash(e.id + t) < hash(b.id + t)) ? e : b));
        const k = (used.get(best.id) ?? 0) + 1;
        used.set(best.id, k);
        picked.push(cloneForRecall(best, `${best.id}-r${k}`, k + t));
        best.concepts.forEach((x) => { pending.delete(x); conceptsAt[t]!.add(x); total.set(x, (total.get(x) ?? 0) + 1); });
      }
      added[t] = picked;
    }

    refs.forEach((r, i) => {
      const add = added[i]!;
      if (!add.length) return;
      const steps: LessonStep[] = [...r.lesson.steps];
      // Entram depois de um exercício, espalhadas pela lição (nunca no começo).
      add.forEach((e, k) => {
        let pos = Math.floor((steps.length * (k + 1)) / (add.length + 1)) + k;
        while (pos < steps.length && steps[pos - 1]?.kind !== 'exercise') pos++;
        steps.splice(Math.max(pos, 2), 0, { kind: 'exercise', exercise: e });
      });
      const [ti, ui, li] = r.at;
      out[ti]!.units[ui]!.lessons[li] = { ...r.lesson, steps };
    });
  }
  return out;
}
