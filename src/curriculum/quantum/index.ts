import type { Track } from '@/types/curriculum';
import { qcComplexos } from './u01-complexos';
import { qcOperadores } from './u02-operadores';
import { qcDirac } from './u03-dirac';
import { qcQubit } from './u04-qubit';
import { qcMultiqubit } from './u05-multiqubit';
import { qcPortas1 } from './u06-portas1';
import { qcPortas2 } from './u07-portas2';
import { qcCircuitos } from './u08-circuitos';
import { qcAlgoritmos1 } from './u09-algoritmos1';
import { qcAlgoritmos2 } from './u10-algoritmos2';
import { qcDensidade } from './u11-densidade';
import { qcErros } from './u12-erros';

/**
 * Curso “Quantum Academy” (computação quântica), em 8 módulos distribuídos em 12 níveis:
 * M1 Fundamentos matemáticos = u01–u02 · M2 Formalismo = u03 · M3 Qubit = u04 · M4 Multiqubits = u05 ·
 * M5 Portas = u06–u07 · M6 Circuitos = u08 · M7 Algoritmos = u09–u10 · M8 Tópicos avançados = u11–u12.
 */
export const quantumTrack: Track = {
  id: 'quantum-computing',
  course: 'quantum',
  number: 1,
  title: 'Computação Quântica',
  color: '#0891b2',
  units: [qcComplexos, qcOperadores, qcDirac, qcQubit, qcMultiqubit, qcPortas1, qcPortas2, qcCircuitos, qcAlgoritmos1, qcAlgoritmos2, qcDensidade, qcErros],
};
