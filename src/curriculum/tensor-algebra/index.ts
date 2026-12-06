import type { Lesson, Track, Unit } from '@/types/curriculum';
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
import { lesson01b } from './extension/l01-forward';
import { lesson02b } from './extension/l02-backward';
import { lesson03b } from './extension/l03-change-of-basis';
import { lesson04b } from './extension/l04-covectors';
import { lesson05b } from './extension/l05-linear-maps';
import { lesson06b } from './extension/l06-metric';
import { lesson07b } from './extension/l07-bilinear';
import { lesson08b } from './extension/l08-pairs';
import { lesson09b } from './extension/l09-tensor-product';
import { lesson10b } from './extension/l10-kronecker';
import { lesson11b } from './extension/l11-tensor-spaces';
import { lesson12b } from './extension/l12-raise-lower';
import { lesson13b } from './extension/l13-flat';

/** Milestone 2: cada unidade ganha uma segunda lição (extensão e integração), depois da lição do MVP. */
const withExtension = (u: Unit, extra: Lesson): Unit => ({ ...u, lessons: [...u.lessons, extra] });

export const tensorAlgebraTrack: Track = {
  id: 'tensor-algebra',
  number: 1,
  title: 'Álgebra Tensorial',
  color: '#1cb0f6',
  units: [
    withExtension(unit01, lesson01b),
    withExtension(unit02, lesson02b),
    withExtension(unit03, lesson03b),
    withExtension(unit04, lesson04b),
    withExtension(unit05, lesson05b),
    withExtension(unit06, lesson06b),
    withExtension(unit07, lesson07b),
    withExtension(unit08, lesson08b),
    withExtension(unit09, lesson09b),
    withExtension(unit10, lesson10b),
    withExtension(unit11, lesson11b),
    withExtension(unit12, lesson12b),
    withExtension(unit13, lesson13b),
  ],
};
