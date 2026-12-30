import type { CourseId } from '@/types/curriculum';

/** Metadados dos cursos (marcas). O conteúdo de cada um vive em sua própria pasta de `curriculum/`. */
export interface Course {
  id: CourseId;
  /** Nome da marca exibido na barra superior. */
  name: string;
  /** Rota do mapa do curso (com barra final: `trailingSlash`). */
  href: string;
  headline: string;
  tagline: string;
  /** Cor da barra do navegador (`<meta name="theme-color">`) quando se está no curso. */
  themeColor: string;
}

export const COURSES: Record<CourseId, Course> = {
  tensor: {
    id: 'tensor',
    name: 'Tensor Academy',
    href: '/',
    headline: 'Aprenda tensores por pequenas descobertas',
    tagline: 'Exercícios curtos, visuais e sem pressa. Sem conta, sem anúncios, sem vidas: erre à vontade e tente de novo.',
    themeColor: '#58cc02',
  },
  metric: {
    id: 'metric',
    name: 'Espaços Métricos Academy',
    href: '/metricos/',
    headline: 'Aprenda espaços métricos pela intuição de distância',
    tagline: 'Bolas, continuidade, conexidade, sequências, completude e compacidade — cada ideia nasce de uma figura e de contas pequenas.',
    themeColor: '#5b5bd6',
  },
  group: {
    id: 'group',
    name: 'Group Theory Academy',
    href: '/grupos/',
    headline: 'Aprenda teoria de grupos pela ideia de simetria',
    tagline: 'Grupos, subgrupos, permutações, Lagrange, homomorfismos, quocientes e ações — com exemplos pequenos que cabem na cabeça.',
    themeColor: '#c026d3',
  },
  quantum: {
    id: 'quantum',
    name: 'Quantum Academy',
    href: '/quantica/',
    headline: 'Aprenda computação quântica pela álgebra linear',
    tagline: 'Qubits, portas, circuitos e algoritmos como contas com vetores e matrizes — de cabeça, passo a passo, sem física pesada.',
    themeColor: '#0891b2',
  },
  mechanics: {
    id: 'mechanics',
    name: 'Mecânica Analítica Academy',
    href: '/mecanica/',
    headline: 'Aprenda mecânica analítica pela ideia de energia e simetria',
    tagline: 'Vínculos, princípio de Hamilton, Lagrange, Hamilton, espaço de fase, corpos rígidos e pequenas oscilações — um passo de cada vez.',
    themeColor: '#ea580c',
  },
  deeplearning: {
    id: 'deeplearning',
    name: 'Deep Learning Academy',
    href: '/deeplearning/',
    headline: 'Aprenda deep learning da regressão linear aos LLMs',
    tagline: 'Erro, gradiente, camadas, convoluções, reforço, atenção e transformers — cada ideia com contas pequenas que cabem na cabeça.',
    themeColor: '#e11d48',
  },
  mental: {
    id: 'mental',
    name: 'Cálculo Mental Academy',
    href: '/calculo/',
    headline: 'Treine cálculo mental até virar reflexo',
    tagline: 'Treino veloz, técnicas, soroban, KenKen infinito e memória numérica — recordes só neste navegador.',
    themeColor: '#a16207',
  },
};

export const COURSE_ORDER: CourseId[] = ['tensor', 'metric', 'group', 'quantum', 'mechanics', 'deeplearning'];

/** Curso a que uma rota pertence (apenas para o tema; páginas compartilhadas usam o curso padrão). */
export function courseFromPath(path: string): CourseId {
  if (/^\/metricos(\/|$)/.test(path)) return 'metric';
  if (/^\/grupos(\/|$)/.test(path)) return 'group';
  if (/^\/quantica(\/|$)/.test(path)) return 'quantum';
  if (/^\/mecanica(\/|$)/.test(path)) return 'mechanics';
  if (/^\/deeplearning(\/|$)/.test(path)) return 'deeplearning';
  if (/^\/calculo(\/|$)/.test(path)) return 'mental';
  return 'tensor';
}
