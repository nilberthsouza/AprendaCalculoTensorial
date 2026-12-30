/**
 * Tipos declarativos do currículo. O conteúdo pedagógico é DADO, independente da UI.
 * Texto (`prompt`, `body`, `explanation`, rótulos) aceita Markdown mínimo e matemática
 * KaTeX com `$...$` (inline) e `$$...$$` (display). Ver src/components/math/RichText.tsx.
 */

export type ExerciseType =
  | 'complete' // A — complete a expressão
  | 'written' // B — resposta escrita
  | 'match' // C — associação
  | 'pattern' // D — identificação de padrões
  | 'naming' // E — nomeação
  | 'ordering' // F — ordenação
  | 'geometric' // G — interpretação geométrica
  | 'error' // H — identificação de erros
  | 'mental' // I — cálculo mental
  | 'notation'; // J — conversão de notação

export const EXERCISE_TYPE_LABEL: Record<ExerciseType, string> = {
  complete: 'Complete a expressão',
  written: 'Resposta escrita',
  match: 'Associação',
  pattern: 'Identificação de padrões',
  naming: 'Nomeação',
  ordering: 'Ordenação',
  geometric: 'Interpretação geométrica',
  error: 'Identificação de erros',
  mental: 'Cálculo mental',
  notation: 'Conversão de notação',
};

/** 1 Reconhecimento visual … 7 Integração com conceitos anteriores (seção 4.2). */
export type Difficulty = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface VisualSpec {
  /** Nome registrado em src/components/visualizations/registry.tsx */
  name: string;
  props?: Record<string, unknown>;
  caption?: string;
}

export interface Choice {
  id: string;
  /** Texto com $...$ opcional */
  label: string;
}

interface ExerciseBase {
  id: string;
  type: ExerciseType;
  difficulty: Difficulty;
  /** Conceitos praticados (usados em domínio e revisão espaçada). */
  concepts: string[];
  prompt: string;
  /** Expressão em KaTeX (modo display) exibida abaixo do enunciado. */
  math?: string;
  visual?: VisualSpec;
  explanation: string;
  /** Dica opcional exibida sob demanda (não penaliza). */
  hint?: string;
  /** Id do exercício de origem quando este é uma retomada espaçada de uma lição anterior (ver `curriculum/auto-recall.ts`). */
  recallOf?: string;
}

export interface ChoiceExercise extends ExerciseBase {
  type: 'complete' | 'pattern' | 'naming' | 'geometric' | 'error' | 'notation';
  choices: Choice[];
  correct: string;
}

/** Respostas aceitas para exercícios escritos. */
export type AnswerSpec =
  | { kind: 'number'; value: number }
  | { kind: 'vector'; value: number[] }
  | { kind: 'matrix'; value: number[][] }
  | { kind: 'text'; accepted: string[] };

export interface WrittenExercise extends ExerciseBase {
  type: 'written' | 'mental';
  answer: AnswerSpec;
  /** Texto que indica o formato esperado, ex.: "Escreva como (a, b)". */
  placeholder?: string;
  /**
   * Modo “montar a matriz”: em vez de digitar, o aluno arrasta (ou toca) números de um banco para as
   * células de uma grade. Exige `answer.kind === 'matrix'`. `tokens` = números necessários + distratores.
   */
  grid?: { tokens: string[] };
}

export interface MatchExercise extends ExerciseBase {
  type: 'match';
  /** Pares corretos: left[i] ↔ right[i]. A UI embaralha a coluna da direita. */
  pairs: { left: string; right: string }[];
}

export interface OrderingExercise extends ExerciseBase {
  type: 'ordering';
  /** Itens na ordem correta. A UI embaralha. */
  items: string[];
  /** Peças erradas misturadas ao banco (estilo “montar a frase”); nunca fazem parte da resposta. */
  distractors?: string[];
}

export type Exercise = ChoiceExercise | WrittenExercise | MatchExercise | OrderingExercise;

export interface LearnStep {
  kind: 'learn';
  id: string;
  title: string;
  body: string;
  /** A frase que precisa ficar: aparece destacada no quadro “Guarde”. */
  key?: string;
  math?: string[];
  visual?: VisualSpec;
}

export interface ExerciseStep {
  kind: 'exercise';
  exercise: Exercise;
}

export type LessonStep = LearnStep | ExerciseStep;

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  steps: LessonStep[];
}

export interface Unit {
  id: string;
  title: string;
  summary: string;
  prerequisites: string[]; // ids de unidades
  objectives: string[];
  /** Vazio = unidade planejada (ainda sem conteúdo). */
  lessons: Lesson[];
  /** Milestone onde o conteúdo será entregue, para unidades planejadas. */
  plannedMilestone?: number;
}

/** Curso (marca) a que uma trilha pertence. Ausente = 'tensor' (Tensor Academy). */
export type CourseId = 'tensor' | 'metric' | 'group' | 'quantum' | 'mechanics' | 'deeplearning' | 'mental';

export interface Track {
  id: string;
  /** Curso da trilha; define a marca, o tema de cores e o encadeamento do desbloqueio. */
  course?: CourseId;
  number: number;
  title: string;
  color: string;
  units: Unit[];
}
