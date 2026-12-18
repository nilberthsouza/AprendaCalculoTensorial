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
};

export const COURSE_ORDER: CourseId[] = ['tensor', 'metric', 'group'];

/** Curso a que uma rota pertence (apenas para o tema; páginas compartilhadas usam o curso padrão). */
export function courseFromPath(path: string): CourseId {
  if (/^\/metricos(\/|$)/.test(path)) return 'metric';
  if (/^\/grupos(\/|$)/.test(path)) return 'group';
  return 'tensor';
}
