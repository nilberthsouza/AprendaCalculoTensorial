import type { Track } from '@/types/curriculum';
import { emBolas } from './u01-bolas';
import { emContinuas } from './u02-continuas';
import { emEquivalentes } from './u03-equivalentes';
import { emFechados } from './u04-fechados';
import { emConexidade } from './u05-conexidade';
import { emConexosProp } from './u06-conexos-prop';
import { emSequencias } from './u07-sequencias';
import { emCompletos } from './u08-completos';
import { emCompacidade } from './u09-compacidade';
import { emCaminhos } from './u10-caminhos';

/**
 * Curso “Espaços Métricos Academy”: independente da Tensor Academy (primeiro nível sempre liberado)
 * e encadeado internamente — cada nível exige o anterior, como na ordem de estudo.
 */
export const metricSpacesTrack: Track = {
  id: 'metric-spaces',
  course: 'metric',
  number: 1,
  title: 'Espaços Métricos',
  color: '#5b5bd6',
  units: [emBolas, emContinuas, emEquivalentes, emFechados, emConexidade, emConexosProp, emSequencias, emCompletos, emCompacidade, emCaminhos],
};
