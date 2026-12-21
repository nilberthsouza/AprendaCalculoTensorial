import type { Metadata } from 'next';
import { LearningMap } from '@/components/map/LearningMap';

export const metadata: Metadata = {
  title: 'Quantum Academy — computação quântica: qubits, portas, circuitos e algoritmos, passo a passo',
  description: 'Aprenda computação quântica pela álgebra linear, com exercícios curtos e visuais: números complexos, qubits, portas, circuitos, algoritmos e correção de erros.',
};

export default function QuantumHome() {
  return <LearningMap course="quantum" />;
}
