import type { Difficulty, ExerciseStep, LearnStep, VisualSpec } from '@/types/curriculum';
import { choice, learn, match, ordering, r, written } from '../helpers';

export { r };

type Extra = { math?: string; hint?: string; visual?: VisualSpec };
type ChoiceKind = 'complete' | 'pattern' | 'naming' | 'geometric' | 'error' | 'notation';

/**
 * Atalhos de autoria do curso de Mecânica Analítica. Cada unidade chama `unitKit('ma-x')` e recebe
 * numeração automática de exercícios (`ma-x-ex1…`) e de cartões (`ma-x-<lição>-l1…`), de modo que a
 * ordem escrita no arquivo é a ordem dos ids. As alternativas são escritas com a CORRETA primeiro;
 * a posição final é rotacionada de forma determinística para a resposta não ser sempre a “A”.
 */
export function unitKit(prefix: string, start = 0) {
  let n = start;
  let m = start + 100; // exercícios de “montar a fórmula” usam ids 101+ para não renumerar os demais
  const nextId = () => `${prefix}-ex${++n}`;

  /** Cartão de explicação da lição `lessonNo`. */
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
    written(kind, { id: nextId(), d, concepts, prompt, answer: { kind: 'number', value }, placeholder: x.placeholder ?? 'Um número', explanation, math: x.math, hint: x.hint, visual: x.visual });

  const mt = (d: Difficulty, concepts: string[], prompt: string, pairs: [string, string][], explanation: string, x: Extra = {}): ExerciseStep =>
    match({ id: nextId(), d, concepts, prompt, pairs, explanation, ...x });

  const od = (d: Difficulty, concepts: string[], prompt: string, items: string[], explanation: string, distractors?: string[], x: Extra = {}): ExerciseStep =>
    ordering({ id: nextId(), d, concepts, prompt, items, explanation, distractors, ...x });

  /** “Montar a fórmula”: arrastar peças na ordem certa; as peças distratoras (erros típicos) ficam no banco. */
  const asm = (d: Difficulty, concepts: string[], prompt: string, items: string[], distractors: string[], explanation: string): ExerciseStep =>
    ordering({ id: `${prefix}-ex${++m}`, d, concepts, prompt, items, distractors, explanation });

  return { card, ch, num, mt, od, asm, id: nextId };
}
