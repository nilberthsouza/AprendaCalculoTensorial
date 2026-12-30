import type { Exercise, Lesson, LessonStep, Track } from '@/types/curriculum';

/**
 * Cadência dentro da lição. Duas regras, aplicadas depois que todo o conteúdo foi montado:
 *  1. Lição que abre “pesada” (os 3 primeiros exercícios têm ≥ 2 contas digitadas de nível ≥ 3, ou o
 *     primeiro já é de nível ≥ 4) é reordenada do mais leve para o mais pesado: reconhecer, escolher,
 *     associar e montar vêm antes; a conta exata fica para depois de a ideia estar firme.
 *  2. Nunca mais de 2 exercícios digitados (número, vetor ou matriz) seguidos: um exercício não digitado
 *     (o próximo à frente ou, no fim da lição, um anterior) entra antes do terceiro.
 * Só os exercícios mudam de lugar; os cartões de explicação ficam nas mesmas posições.
 */

/** Resposta digitada à mão (número, vetor ou matriz). “Montar a matriz” por arraste não conta. */
export function isTyped(e: Exercise): boolean {
  return (e.type === 'written' || e.type === 'mental') && !('grid' in e && e.grid);
}

const ease = (e: Exercise) => e.difficulty + (isTyped(e) ? 1 : 0);

export function isFrontLoaded(ex: Exercise[]): boolean {
  const head = ex.slice(0, 3);
  return head.filter((e) => isTyped(e) && e.difficulty >= 3).length >= 2 || (ex[0]?.difficulty ?? 0) >= 4;
}

/** Posições em que a sequência já tem 3+ exercícios digitados seguidos. */
function violations(ex: Exercise[]): number {
  let run = 0;
  let n = 0;
  for (const e of ex) {
    run = isTyped(e) ? run + 1 : 0;
    if (run >= 3) n++;
  }
  return n;
}

/**
 * Quebra sequências de 3+ exercícios digitados. Em cada passo olha o primeiro ponto com problema e testa trazer
 * um exercício não digitado (de até `reach` posições adiante ou, no fim da lição, de antes) para ele; fica com
 * a opção que deixa menos violações e para quando nenhuma melhora. Os demais mantêm a ordem relativa.
 */
export function breakTypedRuns(ex: Exercise[], reach = 8): Exercise[] {
  let out = [...ex];
  for (let guard = 0; guard < ex.length * 2 && violations(out) > 0; guard++) {
    let run = 0;
    let i = 0;
    for (; i < out.length; i++) {
      run = isTyped(out[i]!) ? run + 1 : 0;
      if (run >= 3) break;
    }
    let best = out;
    let bestV = violations(out);
    const tryMove = (from: number, to: number) => {
      const cand = [...out];
      const [moved] = cand.splice(from, 1);
      cand.splice(to, 0, moved!);
      const v = violations(cand);
      if (v < bestV) {
        best = cand;
        bestV = v;
      }
    };
    for (let k = i + 1; k < Math.min(out.length, i + 1 + reach); k++) if (!isTyped(out[k]!)) tryMove(k, i);
    for (let k = i - 1; k >= Math.max(0, i - reach); k--) if (!isTyped(out[k]!)) tryMove(k, i - 1);
    if (best === out) break;
    out = best;
  }
  return out;
}

export function paceLesson(l: Lesson): Lesson {
  const slots = l.steps.flatMap((s, i) => (s.kind === 'exercise' ? [i] : []));
  if (slots.length < 6) return l;
  let ex = slots.map((i) => (l.steps[i] as Extract<LessonStep, { kind: 'exercise' }>).exercise);
  if (isFrontLoaded(ex)) ex = ex.map((e, i) => ({ e, i })).sort((a, b) => ease(a.e) - ease(b.e) || a.i - b.i).map((x) => x.e);
  ex = breakTypedRuns(ex);
  const steps = [...l.steps];
  slots.forEach((at, k) => (steps[at] = { kind: 'exercise', exercise: ex[k]! }));
  return { ...l, steps };
}

export function paceTracks(tracks: Track[]): Track[] {
  return tracks.map((t) => ({ ...t, units: t.units.map((u) => ({ ...u, lessons: u.lessons.map(paceLesson) })) }));
}
