/** Jogos de memória numérica: sequência de dígitos e pares conta ↔ resultado. Puro e determinístico por semente. */
import { randInt, shuffle, type Rng } from './mental';

export function digitSequence(rng: Rng, length: number): string {
  let s = '';
  for (let i = 0; i < length; i++) s += randInt(rng, 0, 9);
  return s;
}

/** Quantos dígitos, da esquerda, coincidem em posição — para dar crédito parcial e mostrar onde errou. */
export function digitMatches(target: string, typed: string): boolean[] {
  return [...target].map((d, i) => typed[i] === d);
}

/** Tempo de exibição (ms) por dígito; diminui com o nível, mínimo 250 ms. */
export const digitShowMs = (level: number): number => Math.max(250, 900 - 100 * level);

export interface MemoryCard {
  id: number;
  /** Mesmo `pair` = par correto. */
  pair: number;
  text: string;
}

/** `pairs` pares (conta, resultado); embaralhados. Contas variam entre produto, quadrado e raiz. */
export function makePairs(rng: Rng, pairs: number): MemoryCard[] {
  const used = new Set<number>();
  const cards: MemoryCard[] = [];
  let p = 0;
  while (p < pairs) {
    const a = randInt(rng, 3, 12), b = randInt(rng, 3, 12);
    const kind = randInt(rng, 0, 2);
    const [q, ans] = kind === 0 ? [`${a} × ${b}`, a * b] : kind === 1 ? [`${a}²`, a * a] : [`√${a * a}`, a];
    // Resultados distintos evitam pares ambíguos (duas contas com a mesma resposta visível).
    if (used.has(ans)) continue;
    used.add(ans);
    cards.push({ id: 2 * p, pair: p, text: q }, { id: 2 * p + 1, pair: p, text: String(ans) });
    p++;
  }
  return shuffle(rng, cards);
}
