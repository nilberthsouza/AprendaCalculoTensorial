import type { Track } from '@/types/curriculum';
import { unit01 } from './u01-forward';
import { unit02 } from './u02-backward';
import { unit03 } from './u03-change-of-basis';
import { unit04 } from './u04-covectors';
import { unit05 } from './u05-linear-maps';
import { unit06 } from './u06-metric';
import { unit07 } from './u07-bilinear';
import { unit08 } from './u08-vector-covector-pairs';
import { unit09 } from './u09-tensor-product';
import { unit10 } from './u10-kronecker';
import { unit11 } from './u11-tensor-spaces';
import { unit12 } from './u12-raise-lower';
import { unit13 } from './u13-flat-operators';

export const tensorAlgebraTrack: Track = {
  id: 'tensor-algebra',
  number: 1,
  title: 'Álgebra Tensorial',
  color: '#1cb0f6',
  units: [unit01, unit02, unit03, unit04, unit05, unit06, unit07, unit08, unit09, unit10, unit11, unit12, unit13],
};
