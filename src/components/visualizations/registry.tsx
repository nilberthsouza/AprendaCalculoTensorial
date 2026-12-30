import type { ComponentType } from 'react';
import type { VisualSpec } from '@/types/curriculum';
import { BasisChange } from './BasisChange';
import { CovectorStack } from './CovectorStack';
import { KroneckerBlocks } from './KroneckerBlocks';
import { LinearMap } from './LinearMap';
import { MetricLength } from './MetricLength';
import { RaiseLower } from './RaiseLower';
import { TensorGrid } from './TensorGrid';
import { DualBasis } from './DualBasis';
import { LinearMapLab } from './LinearMapLab';
import { MetricCompare } from './MetricCompare';
import { TensorSpaceDiagram } from './TensorSpaceDiagram';

import { LevelCurves } from './LevelCurves';
import { CoordinateSystems } from './CoordinateSystems';
import { JacobianGrid } from './JacobianGrid';
import { CovectorField } from './CovectorField';
import { SphereMetric } from './SphereMetric';
import { GradientVsD } from './GradientVsD';
import { Geodesics } from './Geodesics';
import { ParallelTransport } from './ParallelTransport';
import { MetricBalls } from './MetricBalls';
import { CyclicClock } from './CyclicClock';
import { BlochSphere } from './BlochSphere';
import { PhasePortrait } from './PhasePortrait';
import { PendulumCompare } from './PendulumCompare';
import { RegressionFit } from './RegressionFit';
import { ConvSlide } from './ConvSlide';

/** Registro das visualizações disponíveis para o conteúdo declarativo (VisualSpec.name). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const VISUALIZATIONS: Record<string, ComponentType<any>> = {
  BasisChange,
  CovectorStack,
  LinearMap,
  TensorGrid,
  KroneckerBlocks,
  MetricLength,
  RaiseLower,
  DualBasis,
  LinearMapLab,
  MetricCompare,
  TensorSpaceDiagram,
  LevelCurves,
  CoordinateSystems,
  JacobianGrid,
  CovectorField,
  SphereMetric,
  GradientVsD,
  Geodesics,
  ParallelTransport,
  MetricBalls,
  CyclicClock,
  BlochSphere,
  PhasePortrait,
  PendulumCompare,
  RegressionFit,
  ConvSlide,
};

export function Visual({ spec }: { spec: VisualSpec }) {
  const C = VISUALIZATIONS[spec.name];
  if (!C) return <p className="warn">Visualização desconhecida: {spec.name}</p>;
  return (
    <div className="visual-wrap">
      <C {...(spec.props ?? {})} />
      {spec.caption && <p className="viz-caption">{spec.caption}</p>}
    </div>
  );
}
