import type { Track } from '@/types/curriculum';
import { grDefinicao } from './u01-definicao';
import { grSubgrupos } from './u02-subgrupos';
import { grCiclicos } from './u03-ciclicos';
import { grPermutacoes } from './u04-permutacoes';
import { grLagrange } from './u05-lagrange';
import { grHomomorfismos } from './u06-homomorfismos';
import { grQuociente } from './u07-quociente';
import { grIsomorfismo } from './u08-isomorfismo';
import { grAcoes } from './u09-acoes';
import { grProduto } from './u10-produto';

/** Curso “Group Theory Academy”: independente dos outros cursos, encadeado internamente. */
export const groupTheoryTrack: Track = {
  id: 'group-theory',
  course: 'group',
  number: 1,
  title: 'Teoria de Grupos',
  color: '#c026d3',
  units: [grDefinicao, grSubgrupos, grCiclicos, grPermutacoes, grLagrange, grHomomorfismos, grQuociente, grIsomorfismo, grAcoes, grProduto],
};
