import type {
  AnswerSpec,
  ChoiceExercise,
  Difficulty,
  ExerciseStep,
  LearnStep,
  Lesson,
  LessonStep,
  MatchExercise,
  OrderingExercise,
  VisualSpec,
  WrittenExercise,
} from '@/types/curriculum';

/** Texto bruto (sem escapar barras invertidas) — use para TeX. */
export const r = String.raw;

/** Matriz → TeX (pmatrix). */
export const pm = (m: (number | string)[][]): string => String.raw`\begin{pmatrix}${m.map((row) => row.join(' & ')).join(String.raw` \\ `)}\end{pmatrix}`;
/** Vetor coluna → TeX. */
export const pv = (v: (number | string)[]): string => pm(v.map((x) => [x]));
/** Envolve em $...$ (matemática inline). */
export const $ = (tex: string): string => `$${tex}$`;

const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];

interface Common {
  id: string;
  d: Difficulty;
  concepts: string[];
  prompt: string;
  math?: string;
  visual?: VisualSpec;
  explanation: string;
  hint?: string;
}

export function learn(id: string, title: string, body: string, opts: { key?: string; math?: string[]; visual?: VisualSpec } = {}): LearnStep {
  return { kind: 'learn', id, title, body, ...opts };
}

type ChoiceType = ChoiceExercise['type'];

export function choice(type: ChoiceType, c: Common & { choices: string[]; correct: number }): ExerciseStep {
  return {
    kind: 'exercise',
    exercise: {
      id: c.id,
      type,
      difficulty: c.d,
      concepts: c.concepts,
      prompt: c.prompt,
      math: c.math,
      visual: c.visual,
      explanation: c.explanation,
      hint: c.hint,
      // Em "complete a expressão" as alternativas são fórmulas: rótulos sem $...$ são envolvidos automaticamente.
      choices: c.choices.map((label, i) => ({ id: LETTERS[i]!, label: type === 'complete' && !label.includes('$') ? '$' + label + '$' : label })),
      correct: LETTERS[c.correct]!,
    },
  };
}

export function written(type: 'written' | 'mental', c: Common & { answer: AnswerSpec; placeholder?: string }): ExerciseStep {
  const ex: WrittenExercise = {
    id: c.id,
    type,
    difficulty: c.d,
    concepts: c.concepts,
    prompt: c.prompt,
    math: c.math,
    visual: c.visual,
    explanation: c.explanation,
    hint: c.hint,
    answer: c.answer,
    placeholder: c.placeholder,
  };
  return { kind: 'exercise', exercise: ex };
}

export function match(c: Common & { pairs: [string, string][] }): ExerciseStep {
  const ex: MatchExercise = {
    id: c.id,
    type: 'match',
    difficulty: c.d,
    concepts: c.concepts,
    prompt: c.prompt,
    math: c.math,
    visual: c.visual,
    explanation: c.explanation,
    hint: c.hint,
    pairs: c.pairs.map(([left, right]) => ({ left, right })),
  };
  return { kind: 'exercise', exercise: ex };
}

export function ordering(c: Common & { items: string[]; distractors?: string[] }): ExerciseStep {
  const ex: OrderingExercise = {
    id: c.id,
    type: 'ordering',
    difficulty: c.d,
    concepts: c.concepts,
    prompt: c.prompt,
    math: c.math,
    visual: c.visual,
    explanation: c.explanation,
    hint: c.hint,
    items: c.items,
    ...(c.distractors ? { distractors: c.distractors } : {}),
  };
  return { kind: 'exercise', exercise: ex };
}

/**
 * Intercala os cartões de explicação entre os exercícios. Autores escrevem "todos os cartões, depois
 * todos os exercícios"; despejar tudo no início cansa (vários cartões seguidos sem prática). Regra:
 * o 1º cartão abre a lição e o k-ésimo dos m cartões entra antes do exercício ⌊(k-1)·n/m⌋ — assim a
 * teoria aparece "no meio" da prática, perto do que será cobrado. Preserva a ordem relativa dos
 * cartões e a dos exercícios. Só age se os cartões forem todos contíguos no início.
 */
export function spreadExplanations(steps: LessonStep[]): LessonStep[] {
  const m = steps.findIndex((s) => s.kind !== 'learn');
  const learns = m < 0 ? steps.length : m;
  if (learns < 2 || steps.slice(learns).some((s) => s.kind === 'learn')) return steps;
  const exercises = steps.slice(learns);
  const n = exercises.length;
  const out: LessonStep[] = [];
  let next = 0;
  for (let e = 0; e <= n; e++) {
    while (next < learns && Math.floor((next * n) / learns) <= e) out.push(steps[next++]!);
    if (e < n) out.push(exercises[e]!);
  }
  return out;
}

/**
 * `order` (opcional) fixa a ordem final por índices dos `steps` como escritos — para lições em que
 * a teoria precisa vir exatamente antes de certos exercícios. Deve ser uma permutação completa.
 */
export function lesson(id: string, title: string, summary: string, steps: LessonStep[], order?: number[]): Lesson {
  if (order) {
    if (order.length !== steps.length || new Set(order).size !== steps.length || order.some((i) => !steps[i])) throw new Error(`Ordem inválida na lição ${id}`);
    return { id, title, summary, steps: order.map((i) => steps[i]!) };
  }
  return { id, title, summary, steps: spreadExplanations(steps) };
}

/** Lacuna visual em expressões "complete a expressão". */
export const BLANK = String.raw`\;\underline{\hspace{2em}}\;`;

/** “Montar a matriz”: arraste números para a grade. `tokens` = entradas corretas + distratores. */
export function matrixBuild(c: Common & { matrix: number[][]; tokens: (number | string)[] }): ExerciseStep {
  const ex: WrittenExercise = {
    id: c.id,
    type: 'written',
    difficulty: c.d,
    concepts: c.concepts,
    prompt: c.prompt,
    math: c.math,
    visual: c.visual,
    explanation: c.explanation,
    hint: c.hint,
    answer: { kind: 'matrix', value: c.matrix },
    grid: { tokens: c.tokens.map(String) },
  };
  return { kind: 'exercise', exercise: ex };
}
