import type { Track } from '@/types/curriculum';
import { dlMapa } from './u00-mapa';
import { dlRegressao } from './u01-regressao';
import { dlErros } from './u02-erros';
import { dlClassificacao } from './u03-classificacao';
import { dlNeuronio } from './u04-neuronio';
import { dlBackprop } from './u05-backprop';
import { dlOtimizacao } from './u06-otimizacao';
import { dlConvolucoes } from './u07-convolucoes';
import { dlSequencias } from './u08-sequencias';
import { dlSemRotulo } from './u09-semrotulo';
import { dlReforco } from './u10-reforco';
import { dlAtencao } from './u11-atencao';
import { dlTransformers } from './u12-transformers';
import { dlLlm } from './u13-llm';

/**
 * Curso “Deep Learning Academy”, em 14 níveis:
 * Fundamentos = u00–u03 (paradigmas, regressão, erros e métricas, classificação) · Redes = u04–u06 (neurônios, backprop, otimização) ·
 * Arquiteturas = u07–u08 (convoluções, sequências) · Outros paradigmas = u09–u10 (sem rótulos/generativos, reforço) ·
 * Transformers e LLMs = u11–u13 (atenção, transformers, modelos de linguagem).
 */
export const deepLearningTrack: Track = {
  id: 'deep-learning',
  course: 'deeplearning',
  number: 1,
  title: 'Deep Learning',
  color: '#e11d48',
  units: [dlMapa, dlRegressao, dlErros, dlClassificacao, dlNeuronio, dlBackprop, dlOtimizacao, dlConvolucoes, dlSequencias, dlSemRotulo, dlReforco, dlAtencao, dlTransformers, dlLlm],
};
