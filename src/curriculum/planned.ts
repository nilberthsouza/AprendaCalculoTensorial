import type { Track, Unit } from '@/types/curriculum';

/**
 * Trilhas 2–20 da ordem oficial do currículo. Uma unidade com conteúdo é passada em `content` e ocupa, pelo id,
 * o lugar da entrada planejada; as demais continuam sem lições até o milestone indicado.
 * A ordem não pode ser alterada; ver Features.md e os milestones do GitHub.
 */
function planned(id: string, title: string, milestone: number, prevId: string, summary: string): Unit {
  return { id, title, summary, prerequisites: [prevId], objectives: [], lessons: [], plannedMilestone: milestone };
}

type Spec = { number: number; id: string; title: string; color: string; milestone: number; units: [string, string][] };

const SPECS: Spec[] = [
  { number: 2, id: 'multivariable-calculus', title: 'Cálculo Multivariável (revisão)', color: '#58cc02', milestone: 3, units: [['mv-review', 'Multi-variable calculus review']] },
  { number: 3, id: 'coordinates', title: 'Coordenadas e Bases', color: '#ff9600', milestone: 3, units: [['coord-cartesian-polar', 'Cartesian and Polar Coordinates and Basis Vectors']] },
  { number: 4, id: 'jacobian', title: 'Jacobiano', color: '#ce82ff', milestone: 3, units: [['jacobian', 'The Jacobian']] },
  { number: 5, id: 'derivatives', title: 'Derivadas como Vetores', color: '#ff4b4b', milestone: 3, units: [['deriv-are-vectors', 'Derivatives are Vectors']] },
  { number: 6, id: 'derivative-transformation', title: 'Transformação de Derivadas', color: '#00cd9c', milestone: 3, units: [['deriv-transform-contravariance', 'Derivative Transformation Rules (Contravariance)']] },
  { number: 7, id: 'differential-forms', title: 'Formas Diferenciais', color: '#1cb0f6', milestone: 4, units: [['forms-are-covectors', 'Differential Forms are Covectors']] },
  { number: 8, id: 'covector-fields', title: 'Campos de Covetores', color: '#58cc02', milestone: 4, units: [['covfield-components', 'Covector Field Components'], ['covfield-covariance', 'Covector Field Transformation Rules (Covariance)']] },
  { number: 9, id: 'integration-forms', title: 'Integração com Formas Diferenciais', color: '#ff9600', milestone: 4, units: [['integration-forms', 'Integration with Differential Forms'], ['integration-forms-examples', 'Integration with Differential Forms — Examples']] },
  { number: 10, id: 'metric-flat', title: 'Tensor Métrico e Espaço Plano', color: '#ce82ff', milestone: 5, units: [['metric-flat-arclength', 'Tensor Metric and Arc Length (Flat Space)']] },
  { number: 11, id: 'metric-curved', title: 'Métrica em Espaços Curvos', color: '#ff4b4b', milestone: 5, units: [['metric-curved-arclength', 'The Metric Tensor in Curved Spaces for Measuring Arc Length']] },
  { number: 12, id: 'gradient-d', title: 'Gradiente e Operador Diferencial', color: '#00cd9c', milestone: 5, units: [['gradient-vs-d', 'Gradient vs d Operator (Exterior Derivative / Differential)'], ['gradient-explained', 'Gradient Explanation + Examples']] },
  { number: 13, id: 'geodesics', title: 'Geodésicas e Símbolos de Christoffel', color: '#1cb0f6', milestone: 6, units: [['geodesics-christoffel', 'Geodesics and Christoffel Symbols (Extrinsic Geometry)'], ['geodesic-examples', 'Geodesic Examples on Plane and Sphere']] },
  { number: 14, id: 'cov-derivative-flat', title: 'Derivada Covariante em Espaço Plano', color: '#58cc02', milestone: 6, units: [['covd-flat', 'The Covariant Derivative (Flat Space)']] },
  { number: 15, id: 'cov-derivative-components', title: 'Derivada Covariante em Componentes', color: '#ff9600', milestone: 6, units: [['covd-components', 'Covariant Derivative (Component Definition)']] },
  { number: 16, id: 'parallel-transport', title: 'Derivada Covariante e Transporte Paralelo', color: '#ce82ff', milestone: 6, units: [['covd-parallel-transport', 'Covariant Derivative (Extrinsic) and Parallel Transport'], ['covd-geodesics', 'Covariant Derivative and Geodesics']] },
  { number: 17, id: 'levi-civita', title: 'Conexão de Levi-Civita', color: '#ff4b4b', milestone: 6, units: [['levi-civita', 'The Abstract Covariant Derivative (Levi-Civita Connection)']] },
  { number: 18, id: 'lie-torsion', title: 'Colchete de Lie e Torção', color: '#00cd9c', milestone: 7, units: [['lie-bracket', 'Lie Bracket'], ['flow', 'Flow'], ['torsion', 'Torsion Tensor']] },
  { number: 19, id: 'riemann', title: 'Tensor de Curvatura de Riemann', color: '#1cb0f6', milestone: 7, units: [['riemann-meaning', 'Riemann Curvature Tensor Geometric Meaning (Holonomy + Geodesic Deviation)'], ['riemann-components', 'Riemann Curvature Tensor Components and Symmetries']] },
  { number: 20, id: 'ricci', title: 'Tensor de Ricci', color: '#58cc02', milestone: 7, units: [['ricci-meaning', 'Ricci Tensor Geometric Meaning (Sectional Curvature)'], ['ricci-volume', 'Meaning of Ricci Tensor / Scalar (Volume Form)'], ['ricci-properties', 'Ricci Tensor / Scalar Properties']] },
];

export function buildLaterTracks(previousUnitId: string, content: Unit[] = []): Track[] {
  let prev = previousUnitId;
  const byId = new Map(content.map((u) => [u.id, u]));
  const known = new Set(SPECS.flatMap((s) => s.units.map(([id]) => id)));
  const stray = content.find((u) => !known.has(u.id));
  if (stray) throw new Error(`Unidade fora da ordem oficial: ${stray.id}`);
  return SPECS.map((s) => ({
    id: s.id,
    number: s.number,
    title: s.title,
    color: s.color,
    units: s.units.map(([id, title]) => {
      const real = byId.get(id);
      const u = real ? { ...real, prerequisites: [prev] } : planned(id, title, s.milestone, prev, `Em breve — Milestone ${s.milestone}.`);
      prev = id;
      return u;
    }),
  }));
}
