/**
 * KenKen infinito: gera um quadrado latino aleatório, divide em gaiolas com operação e alvo, e garante
 * solução ÚNICA por contagem com um resolvedor de retrocesso. Puro e determinístico por semente.
 */
import { pick, randInt, shuffle, type Rng } from './mental';

export type CageOp = '' | '+' | '−' | '×' | '÷';
export interface Cage {
  /** Índices `linha·n + coluna`. */
  cells: number[];
  op: CageOp;
  target: number;
}
export interface Puzzle {
  n: number;
  cages: Cage[];
  /** Solução (índice `linha·n + coluna` → 1..n). */
  solution: number[];
}

/** A gaiola é satisfeita pelos valores (na ordem das células)? */
export function cageOk(op: CageOp, target: number, vals: number[]): boolean {
  switch (op) {
    case '':
      return vals.length === 1 && vals[0] === target;
    case '+':
      return vals.reduce((a, b) => a + b, 0) === target;
    case '×':
      return vals.reduce((a, b) => a * b, 1) === target;
    case '−':
      return vals.length === 2 && Math.abs(vals[0]! - vals[1]!) === target;
    case '÷': {
      if (vals.length !== 2) return false;
      const hi = Math.max(...vals), lo = Math.min(...vals);
      return hi === target * lo;
    }
  }
}

function latin(n: number, rng: Rng): number[] {
  const rows = shuffle(rng, [...Array(n).keys()]);
  const cols = shuffle(rng, [...Array(n).keys()]);
  const sym = shuffle(rng, [...Array(n).keys()].map((i) => i + 1));
  const out: number[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out.push(sym[(rows[r]! + cols[c]!) % n]!);
  return out;
}

function neighbors(i: number, n: number): number[] {
  const r = Math.floor(i / n), c = i % n;
  const o: number[] = [];
  if (r > 0) o.push(i - n);
  if (r < n - 1) o.push(i + n);
  if (c > 0) o.push(i - 1);
  if (c < n - 1) o.push(i + 1);
  return o;
}

function makeCages(n: number, sol: number[], rng: Rng): Cage[] {
  const owner = new Array<number>(n * n).fill(-1);
  const groups: number[][] = [];
  for (const start of shuffle(rng, [...Array(n * n).keys()])) {
    if (owner[start] !== -1) continue;
    const roll = rng();
    const want = roll < 0.15 ? 1 : roll < 0.65 ? 2 : roll < 0.93 || n < 5 ? 3 : 4;
    const g = [start];
    owner[start] = groups.length;
    while (g.length < want) {
      const free = shuffle(rng, g.flatMap((x) => neighbors(x, n)).filter((x) => owner[x] === -1));
      if (!free.length) break;
      g.push(free[0]!);
      owner[free[0]!] = groups.length;
    }
    groups.push(g);
  }
  return groups.map((g) => {
    const cells = [...g].sort((a, b) => a - b);
    const v = cells.map((i) => sol[i]!);
    if (cells.length === 1) return { cells, op: '' as const, target: v[0]! };
    const ops: CageOp[] = cells.length === 2 ? ['+', '−', '×'] : ['+', '×'];
    if (cells.length === 2 && Math.max(...v) % Math.min(...v) === 0) ops.push('÷', '÷');
    const op = pick(rng, ops);
    const target = op === '+' ? v.reduce((a, b) => a + b, 0) : op === '×' ? v.reduce((a, b) => a * b, 1) : op === '−' ? Math.abs(v[0]! - v[1]!) : Math.max(...v) / Math.min(...v);
    return { cells, op, target };
  });
}

/** Conta soluções (até `limit`) respeitando linhas, colunas e gaiolas. */
export function countSolutions(n: number, cages: Cage[], limit = 2): number {
  const cageOf = new Array<number>(n * n);
  cages.forEach((c, k) => c.cells.forEach((i) => (cageOf[i] = k)));
  const grid = new Array<number>(n * n).fill(0);
  let count = 0;
  const rec = (i: number): void => {
    if (count >= limit) return;
    if (i === n * n) {
      count++;
      return;
    }
    const r = Math.floor(i / n), c = i % n;
    for (let v = 1; v <= n; v++) {
      let clash = false;
      for (let k = 0; k < c && !clash; k++) if (grid[r * n + k] === v) clash = true;
      for (let k = 0; k < r && !clash; k++) if (grid[k * n + c] === v) clash = true;
      if (clash) continue;
      grid[i] = v;
      const cg = cages[cageOf[i]!]!;
      const vals = cg.cells.map((x) => grid[x]!);
      const done = vals.every((x) => x > 0);
      const partial = vals.filter((x) => x > 0);
      const ok = done
        ? cageOk(cg.op, cg.target, vals)
        : cg.op === '+' ? partial.reduce((a, b) => a + b, 0) < cg.target : cg.op === '×' ? cg.target % partial.reduce((a, b) => a * b, 1) === 0 : true;
      if (ok) rec(i + 1);
      grid[i] = 0;
    }
  };
  rec(0);
  return count;
}

/** Gera um quebra-cabeça n×n (3 ≤ n ≤ 6) com solução única. */
export function generatePuzzle(n: number, rng: Rng): Puzzle {
  const size = Math.max(3, Math.min(6, Math.round(n)));
  const solution = latin(size, rng);
  let cages = makeCages(size, solution, rng);
  for (let t = 0; t < 60 && countSolutions(size, cages) !== 1; t++) cages = makeCages(size, solution, rng);
  // Garantia: se ainda ambíguo, revela células (gaiolas de 1) até a solução ser única — termina sempre.
  while (countSolutions(size, cages) !== 1) {
    const k = cages.findIndex((c) => c.cells.length > 1);
    if (k < 0) break;
    const c = cages[k]!;
    cages = [...cages.slice(0, k), ...cages.slice(k + 1), ...c.cells.map((i) => ({ cells: [i], op: '' as const, target: solution[i]! }))];
  }
  return { n: size, cages, solution };
}

/** Conflitos de linha/coluna e gaiolas violadas na grade do jogador (0 = vazio). */
export function findErrors(p: Puzzle, grid: number[]): { cells: Set<number>; cages: Set<number> } {
  const cells = new Set<number>();
  const n = p.n;
  for (let i = 0; i < n * n; i++) {
    const v = grid[i]!;
    if (!v) continue;
    const r = Math.floor(i / n), c = i % n;
    for (let k = 0; k < n; k++) {
      if (k !== c && grid[r * n + k] === v) cells.add(i);
      if (k !== r && grid[k * n + c] === v) cells.add(i);
    }
  }
  const bad = new Set<number>();
  p.cages.forEach((cg, k) => {
    const vals = cg.cells.map((i) => grid[i]!);
    if (vals.every((x) => x > 0) && !cageOk(cg.op, cg.target, vals)) bad.add(k);
  });
  return { cells, cages: bad };
}

export function isSolved(p: Puzzle, grid: number[]): boolean {
  const e = findErrors(p, grid);
  return grid.every((v) => v > 0) && e.cells.size === 0 && e.cages.size === 0;
}

/** Tamanho recomendado pela quantidade de quebra-cabeças já resolvidos (3 → 6). */
export function sizeForSolved(solved: number): number {
  return Math.min(6, 3 + Math.floor(solved / 3));
}
export { randInt };
