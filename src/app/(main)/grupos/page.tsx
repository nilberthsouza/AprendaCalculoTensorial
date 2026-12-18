import type { Metadata } from 'next';
import { LearningMap } from '@/components/map/LearningMap';

export const metadata: Metadata = {
  title: 'Group Theory Academy — grupos, subgrupos, Lagrange, homomorfismos e ações, passo a passo',
  description: 'Aprenda teoria de grupos com exercícios curtos e visuais: subgrupos, permutações, teorema de Lagrange, homomorfismos, quocientes e ações.',
};

export default function GroupTheoryHome() {
  return <LearningMap course="group" />;
}
