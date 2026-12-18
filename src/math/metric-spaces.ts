/**
 * Espaços métricos concretos em ℝⁿ (e alguns casos discretos), sem UI.
 * Serve de verificação independente para o conteúdo do curso “Espaços Métricos Academy”.
 */

export type Pt = number[];
export type Dist = (x: Pt, y: Pt) => number;

const diff = (x: Pt, y: Pt): number[] => x.map((xi, i) => xi - y[i]!);

/** d₂: métrica euclidiana. */
export const dEuclid: Dist = (x, y) => Math.hypot(...diff(x, y));
/** d₁: métrica do táxi (soma dos módulos). */
export const dTaxi: Dist = (x, y) => diff(x, y).reduce((s, t) => s + Math.abs(t), 0);
/** d∞: métrica do máximo. */
export const dMax: Dist = (x, y) => Math.max(...diff(x, y).map(Math.abs));
/** Métrica discreta: 0 se iguais, 1 caso contrário. */
export const dDiscrete: Dist = (x, y) => (x.every((xi, i) => xi === y[i]) ? 0 : 1);
/** Métrica usual da reta: |x − y| (pontos como [x]). */
export const dLine: Dist = (x, y) => Math.abs(x[0]! - y[0]!);

export const METRIC_FUNCTIONS = { euclid: dEuclid, taxi: dTaxi, max: dMax } as const;
export type PlaneMetricName = keyof typeof METRIC_FUNCTIONS;

/** Bola aberta B(c, r) = { x : d(c, x) < r }. */
export const inOpenBall = (d: Dist, c: Pt, r: number, x: Pt): boolean => d(c, x) < r;
/** Bola fechada B[c, r] = { x : d(c, x) ≤ r }. */
export const inClosedBall = (d: Dist, c: Pt, r: number, x: Pt): boolean => d(c, x) <= r;

/** Verifica os axiomas de métrica em uma amostra finita (retorna a lista de violações; vazia = nenhuma encontrada). */
export function metricAxiomViolations(d: Dist, sample: Pt[], tol = 1e-9): string[] {
  const bad: string[] = [];
  for (const x of sample) {
    if (Math.abs(d(x, x)) > tol) bad.push(`d(x,x)≠0 em ${JSON.stringify(x)}`);
    for (const y of sample) {
      if (d(x, y) < -tol) bad.push('d negativa');
      if (Math.abs(d(x, y) - d(y, x)) > tol) bad.push('assimetria');
      if (d(x, y) <= tol && x.some((xi, i) => xi !== y[i]!)) bad.push(`d(x,y)=0 com x≠y: ${JSON.stringify([x, y])}`);
      for (const z of sample) if (d(x, z) > d(x, y) + d(y, z) + tol) bad.push(`triangular falha: ${JSON.stringify([x, y, z])}`);
    }
  }
  return bad;
}

/**
 * Menor N ≥ 1 tal que |a(n) − L| < ε para todo n ≥ N, verificando n até `limit`
 * (útil para sequências monótonas em módulo, onde o primeiro N que satisfaz vale dali em diante).
 */
export function smallestN(a: (n: number) => number, L: number, eps: number, limit = 100000): number | null {
  let last = 0;
  for (let n = 1; n <= limit; n++) if (!(Math.abs(a(n) - L) < eps)) last = n;
  return last >= limit ? null : last + 1;
}

/** Distância de um ponto a um conjunto finito: min d(x, a). */
export const distToSet = (d: Dist, x: Pt, A: Pt[]): number => Math.min(...A.map((a) => d(x, a)));

/** Diâmetro de um conjunto finito: max d(a, b). */
export const diameter = (d: Dist, A: Pt[]): number => Math.max(...A.flatMap((a) => A.map((b) => d(a, b))));

/** Componentes conexas de um grafo finito (lista de arestas); usado para ilustrar conexidade por caminhos em espaços discretos. */
export function graphComponents(n: number, edges: [number, number][]): number[][] {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
  for (const [a, b] of edges) parent[find(a)] = find(b);
  const groups = new Map<number, number[]>();
  for (let i = 0; i < n; i++) (groups.get(find(i)) ?? groups.set(find(i), []).get(find(i))!).push(i);
  return [...groups.values()];
}
