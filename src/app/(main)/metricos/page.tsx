import type { Metadata } from 'next';
import { LearningMap } from '@/components/map/LearningMap';

export const metadata: Metadata = {
  title: 'Espaços Métricos Academy — bolas, continuidade, conexidade e compacidade, passo a passo',
  description: 'Aprenda espaços métricos com exercícios curtos e visuais: bolas, funções contínuas, conjuntos fechados, conexidade, sequências, completude e compacidade.',
};

export default function MetricSpacesHome() {
  return <LearningMap course="metric" />;
}
