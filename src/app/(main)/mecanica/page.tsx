import type { Metadata } from 'next';
import { LearningMap } from '@/components/map/LearningMap';

export const metadata: Metadata = {
  title: 'Mecânica Analítica Academy — Lagrange, Hamilton, espaço de fase e oscilações, passo a passo',
  description: 'Aprenda mecânica analítica com exercícios curtos: vínculos, princípio de Hamilton, equações de Lagrange e de Hamilton, parênteses de Poisson, corpos rígidos e pequenas oscilações.',
};

export default function MechanicsHome() {
  return <LearningMap course="mechanics" />;
}
