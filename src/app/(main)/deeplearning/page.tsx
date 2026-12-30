import type { Metadata } from 'next';
import { LearningMap } from '@/components/map/LearningMap';

export const metadata: Metadata = {
  title: 'Deep Learning Academy — da regressão linear aos transformers e LLMs, passo a passo',
  description: 'Aprenda deep learning com exercícios curtos: regressão, erros e métricas, redes neurais, backpropagation, convoluções, aprendizado por reforço, atenção, transformers e modelos de linguagem.',
};

export default function DeepLearningHome() {
  return <LearningMap course="deeplearning" />;
}
