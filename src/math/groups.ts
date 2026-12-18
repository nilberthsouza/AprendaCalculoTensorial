/** Teoria de grupos concreta (ℤₙ, permutações, ações), sem UI. Verificação independente do curso “Group Theory Academy”. */

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a: number, b: number): number => (a === 0 || b === 0 ? 0 : Math.abs(a * b) / gcd(a, b));
export const mod = (a: number, n: number): number => ((a % n) + n) % n;

/** Subgrupo gerado por g em (ℤₙ, +), em ordem de aparição: 0, g, 2g, … */
export function cyclicSubgroup(n: number, g: number): number[] {
  const out: number[] = [];
  let x = 0;
  do {
    out.push(x);
    x = mod(x + g, n);
  } while (x !== 0);
  return out;
}
/** Ordem de g em (ℤₙ, +). */
export const orderZn = (n: number, g: number): number => cyclicSubgroup(n, g).length;
/** Totiente de Euler. */
export const phi = (n: number): number => Array.from({ length: n }, (_, i) => i + 1).filter((k) => gcd(n, k) === 1).length;
/** Divisores positivos de n. */
export const divisors = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);

/* ---- Permutações de {0,…,n−1}, como arranjos p[i] = imagem de i. Convenção: (σ∘τ)(x) = σ(τ(x)) ---- */
export type Perm = number[];
export const identity = (n: number): Perm => Array.from({ length: n }, (_, i) => i);
export const compose = (s: Perm, t: Perm): Perm => t.map((x) => s[x]!);
export const permEquals = (a: Perm, b: Perm): boolean => a.every((x, i) => x === b[i]);
export function cycles(p: Perm): number[][] {
  const seen = new Set<number>();
  const out: number[][] = [];
  for (let i = 0; i < p.length; i++) {
    if (seen.has(i)) continue;
    const c = [i];
    seen.add(i);
    for (let j = p[i]!; j !== i; j = p[j]!) (c.push(j), seen.add(j));
    out.push(c);
  }
  return out;
}
export const permOrder = (p: Perm): number => cycles(p).reduce((m, c) => lcm(m, c.length), 1);
/** Sinal: (−1)^(n − nº de ciclos, contando pontos fixos). */
export const sign = (p: Perm): 1 | -1 => ((p.length - cycles(p).length) % 2 === 0 ? 1 : -1);
export function allPerms(n: number): Perm[] {
  if (n === 0) return [[]];
  return allPerms(n - 1).flatMap((q) => Array.from({ length: n }, (_, k) => [...q.slice(0, k), n - 1, ...q.slice(k)]));
}
/** Constrói a permutação de {0..n−1} a partir de ciclos (índices base 0). */
export function fromCycles(n: number, cs: number[][]): Perm {
  const p = identity(n);
  for (const c of cs) c.forEach((x, i) => (p[x] = c[(i + 1) % c.length]!));
  return p;
}

/** Fecho de um conjunto de geradores sob composição (grupo gerado), para grupos pequenos. */
export function generate(gens: Perm[]): Perm[] {
  const n = gens[0]!.length;
  const key = (p: Perm) => p.join(',');
  const seen = new Map<string, Perm>([[key(identity(n)), identity(n)]]);
  const queue = [identity(n)];
  while (queue.length) {
    const x = queue.pop()!;
    for (const g of gens) {
      const y = compose(g, x);
      if (!seen.has(key(y))) (seen.set(key(y), y), queue.push(y));
    }
  }
  return [...seen.values()];
}

/** Lema de Burnside: nº de órbitas = média dos pontos fixos. */
export const burnside = (fixCounts: number[]): number => fixCounts.reduce((s, f) => s + f, 0) / fixCounts.length;

/** Nº de grupos abelianos finitos de ordem n, a menos de isomorfismo: produto, sobre os primos, do nº de partições do expoente. */
export function countAbelianGroups(n: number): number {
  const partitions = (k: number, max = k): number => (k === 0 ? 1 : Array.from({ length: Math.min(k, max) }, (_, i) => i + 1).reduce((s, m) => s + partitions(k - m, m), 0));
  let total = 1;
  for (let p = 2; p <= n; p++) {
    let e = 0;
    while (n % p === 0) (n /= p, e++);
    if (e) total *= partitions(e);
  }
  return total;
}
