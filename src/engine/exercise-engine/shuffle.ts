/** Embaralhamento determinístico (semente = id do exercício) para testes e SSG estáveis. */
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const rnd = mulberry32(hash(seed));
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Embaralha, garantindo que o resultado difere da ordem original (quando possível). */
export function shuffleDifferent<T>(items: readonly T[], seed: string): T[] {
  if (items.length < 2) return [...items];
  let out = seededShuffle(items, seed);
  let n = 0;
  while (out.every((x, i) => x === items[i]) && n++ < 8) out = seededShuffle(items, seed + '#' + n);
  return out;
}
