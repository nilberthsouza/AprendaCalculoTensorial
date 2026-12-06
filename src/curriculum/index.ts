import type { Track } from '@/types/curriculum';
import { buildIndex } from '@/engine/progression/curriculum-index';
import { tensorAlgebraTrack } from './tensor-algebra';
import { buildPlannedTracks } from './planned';

const last = tensorAlgebraTrack.units[tensorAlgebraTrack.units.length - 1]!.id;

/** Currículo completo na ordem oficial: Trilha 1 com conteúdo + Trilhas 2–20 planejadas. */
export const tracks: Track[] = [tensorAlgebraTrack, ...buildPlannedTracks(last)];

export const curriculum = buildIndex(tracks);
