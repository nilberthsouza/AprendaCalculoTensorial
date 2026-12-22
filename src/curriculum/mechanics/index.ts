import type { Track } from '@/types/curriculum';
import { maIntro } from './u00-intro';
import { maFundamentos } from './u01-fundamentos';
import { maVariacional } from './u02-variacional';
import { maLagrangiana } from './u03-lagrangiana';
import { maHamiltoniana } from './u04-hamiltoniana';
import { maCanonicas } from './u05-canonicas';
import { maCorposRigidos } from './u06-corpos-rigidos';
import { maOscilacoes } from './u07-oscilacoes';
import { withRecall } from './recall';

/** Curso “Mecânica Analítica Academy”: independente dos demais, encadeado internamente (introdução + 7 ilhas). */
export const mechanicsTrack: Track = {
  id: 'analytical-mechanics',
  course: 'mechanics',
  number: 1,
  title: 'Mecânica Analítica',
  color: '#ea580c',
  units: withRecall([maIntro, maFundamentos, maVariacional, maLagrangiana, maHamiltoniana, maCanonicas, maCorposRigidos, maOscilacoes]),
};
