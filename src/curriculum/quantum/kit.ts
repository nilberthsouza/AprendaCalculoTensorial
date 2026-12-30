import type { Difficulty, ExerciseStep, LearnStep, VisualSpec } from '@/types/curriculum';
import { choice, learn, match, matrixBuild, ordering, r, written } from '../helpers';

export { r };

type Extra = { math?: string; hint?: string; visual?: VisualSpec };
type ChoiceKind = 'complete' | 'pattern' | 'naming' | 'geometric' | 'error' | 'notation';

/**
 * Atalhos de autoria do curso Quantum Academy. Cada unidade chama `unitKit('qc-x')` e recebe numeração
 * automática de exercícios (`qc-x-ex1…`) e de cartões (`qc-x-<lição>-l1…`). Nas alternativas a CORRETA é
 * a primeira; a posição final é rotacionada de forma determinística para a resposta não ser sempre “A”.
 */
export function unitKit(prefix: string, start = 0) {
  let n = start;
  const nextId = () => `${prefix}-ex${++n}`;

  const card = (lessonNo: number) => {
    let k = 0;
    return (title: string, body: string, o: { key?: string; math?: string[]; visual?: VisualSpec } = {}): LearnStep => learn(`${prefix}-${lessonNo}-l${++k}`, title, body, o);
  };

  const ch = (type: ChoiceKind, d: Difficulty, concepts: string[], prompt: string, opts: string[], explanation: string, x: Extra = {}): ExerciseStep => {
    const id = nextId();
    const at = (n * 5 + 2) % opts.length;
    const arr = [...opts];
    const [ok] = arr.splice(0, 1);
    arr.splice(at, 0, ok!);
    return choice(type, { id, d, concepts, prompt, choices: arr, correct: at, explanation, ...x });
  };

  const num = (kind: 'written' | 'mental', d: Difficulty, concepts: string[], prompt: string, value: number, explanation: string, x: Extra & { placeholder?: string } = {}): ExerciseStep =>
    written(kind, { id: nextId(), d, concepts, prompt, answer: { kind: 'number', value }, placeholder: x.placeholder ?? 'Um número (ex.: 1/2)', explanation, math: x.math, hint: x.hint, visual: x.visual });

  const vc = (kind: 'written' | 'mental', d: Difficulty, concepts: string[], prompt: string, value: number[], explanation: string, x: Extra & { placeholder?: string } = {}): ExerciseStep =>
    written(kind, { id: nextId(), d, concepts, prompt, answer: { kind: 'vector', value }, placeholder: x.placeholder ?? 'Ex.: (1, 0, 0, 1)', explanation, math: x.math, hint: x.hint, visual: x.visual });

  const mx = (d: Difficulty, concepts: string[], prompt: string, value: number[][], explanation: string, x: Extra & { placeholder?: string } = {}): ExerciseStep =>
    written('written', { id: nextId(), d, concepts, prompt, answer: { kind: 'matrix', value }, placeholder: x.placeholder ?? 'Ex.: 1 0; 0 -1', explanation, math: x.math, hint: x.hint, visual: x.visual });

  const mb = (d: Difficulty, concepts: string[], prompt: string, matrix: number[][], tokens: (number | string)[], explanation: string, x: Extra = {}): ExerciseStep =>
    matrixBuild({ id: nextId(), d, concepts, prompt, matrix, tokens, explanation, ...x });

  const mt = (d: Difficulty, concepts: string[], prompt: string, pairs: [string, string][], explanation: string, x: Extra = {}): ExerciseStep =>
    match({ id: nextId(), d, concepts, prompt, pairs, explanation, ...x });

  const od = (d: Difficulty, concepts: string[], prompt: string, items: string[], explanation: string, distractors?: string[], x: Extra = {}): ExerciseStep =>
    ordering({ id: nextId(), d, concepts, prompt, items, explanation, distractors, ...x });

  return { card, ch, num, vc, mx, mb, mt, od };
}
