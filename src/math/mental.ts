/**
 * Cálculo mental: geradores de problemas, conferência de respostas e regras de pontuação.
 * Funções puras (o acaso entra por um `Rng` injetado), independentes de UI, para serem testadas por semente.
 */
export type Rng = () => number;

/** Gerador pseudoaleatório determinístico (mulberry32): mesma semente, mesma sequência. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Inteiro uniforme em [a, b]. */
export function randInt(rng: Rng, a: number, b: number): number {
  return a + Math.floor(rng() * (b - a + 1));
}
export function pick<T>(rng: Rng, xs: readonly T[]): T {
  return xs[Math.floor(rng() * xs.length)]!;
}
export function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export type Op = 'add' | 'sub' | 'mul' | 'div' | 'sqrt' | 'log';
export const OPS: readonly Op[] = ['add', 'sub', 'mul', 'div', 'sqrt', 'log'];
export const OP_LABEL: Record<Op, string> = { add: 'Soma', sub: 'Subtração', mul: 'Multiplicação', div: 'Divisão', sqrt: 'Raiz quadrada', log: 'Logaritmo' };
export const MAX_LEVEL = 5;

export interface Problem {
  op: Op;
  level: number;
  /** Enunciado em texto puro (ex.: `47 × 53`). */
  text: string;
  answer: number;
  /** Erro absoluto aceito (0 = exato). */
  tolerance: number;
  /** Técnica que resolve rápido — mostrada após a resposta. */
  hint: string;
}

/** Formata com vírgula decimal e sem ruído de ponto flutuante. */
export function fmt(v: number): string {
  const r = Math.round(v * 1e6) / 1e6;
  return String(r).replace('.', ',').replace('-', '−');
}

const n2 = (rng: Rng, digits: number) => randInt(rng, 10 ** (digits - 1), 10 ** digits - 1);

function addSub(op: 'add' | 'sub', level: number, rng: Rng): Problem {
  const [da, db] = ([[2, 1], [2, 2], [3, 2], [3, 3], [4, 3]] as const)[level - 1]!;
  let a = n2(rng, da);
  let b = n2(rng, db);
  if (op === 'sub' && b > a) [a, b] = [b, a];
  const hint = op === 'add' ? 'Some da esquerda para a direita, por partes: 47 + 38 = 47 + 40 − 2.' : 'Subtraia por complemento: 83 − 38 = 83 − 40 + 2.';
  return { op, level, text: `${a} ${op === 'add' ? '+' : '−'} ${b}`, answer: op === 'add' ? a + b : a - b, tolerance: 0, hint };
}

function mul(level: number, rng: Rng): Problem {
  let a: number, b: number, hint: string;
  if (level === 1) {
    a = randInt(rng, 2, 9);
    b = randInt(rng, 6, 9);
    hint = 'Tabuada: use o “vizinho” conhecido (7 × 8 = 7 × 7 + 7).';
  } else if (level === 2) {
    a = randInt(rng, 12, 99);
    b = randInt(rng, 3, 9);
    hint = 'Distributiva: 47 × 6 = 40 × 6 + 7 × 6.';
  } else if (level === 3) {
    const k = randInt(rng, 0, 4);
    if (k === 0) {
      a = randInt(rng, 12, 99);
      b = 11;
      hint = '× 11: abra o número e some os vizinhos (47 × 11 → 4 (4+7) 7).';
    } else if (k === 1) {
      const t = randInt(rng, 1, 9);
      a = t * 10 + 5;
      b = a;
      hint = 'Quadrado de número terminado em 5: t × (t+1), depois 25.';
    } else if (k === 2) {
      a = randInt(rng, 91, 99);
      b = randInt(rng, 91, 99);
      hint = 'Perto de 100: (100 − x)(100 − y) = (100 − x − y) e depois x·y com 2 dígitos.';
    } else if (k === 3) {
      const m = randInt(rng, 3, 9) * 10;
      const d = randInt(rng, 1, 9);
      a = m - d;
      b = m + d;
      hint = 'Diferença de quadrados: (m − d)(m + d) = m² − d².';
    } else {
      a = randInt(rng, 12, 99);
      b = 5;
      hint = '× 5 = metade do número × 10.';
    }
  } else if (level === 4) {
    a = randInt(rng, 12, 99);
    b = randInt(rng, 12, 99);
    hint = 'Quebre um fator: 47 × 53 = 47 × 50 + 47 × 3. Ou ache o meio: 50² − 3².';
  } else {
    a = randInt(rng, 101, 999);
    b = randInt(rng, 12, 99);
    hint = 'Quebre em centenas, dezenas e unidades e some da esquerda para a direita.';
  }
  return { op: 'mul', level, text: `${a} × ${b}`, answer: a * b, tolerance: 0, hint };
}

/** Divisão não inteira: até o nível 4 o resultado é decimal exato (divisores 2^a·5^b); no 5, dízima arredondada. */
function div(level: number, rng: Rng): Problem {
  const divisors = [[2, 4, 5], [2, 4, 5, 8, 20, 25], [4, 8, 16, 20, 25, 40, 50], [8, 16, 25, 32, 40, 125]][Math.min(level, 4) - 1]!;
  if (level === 5) {
    const d = pick(rng, [3, 6, 7, 9, 11, 12]);
    const a = randInt(rng, 10, 99);
    const exact = a / d;
    const ans = Math.round(exact * 100) / 100;
    return { op: 'div', level, text: `${a} ÷ ${d}  (2 casas decimais)`, answer: ans, tolerance: 0.0051, hint: 'Divisão longa: continue o resto com zeros. 1/7 = 0,142857…; 1/9 = 0,111…; 1/11 = 0,0909…' };
  }
  const d = pick(rng, divisors);
  let a: number;
  do a = randInt(rng, level === 1 ? 5 : 11, level * 40 + 20);
  while (a % d === 0);
  const hint =
    d === 5 || d === 25 || d === 125 || d === 20 || d === 50 || d === 40
      ? 'Multiplique pelo inverso: ÷ 5 = × 2 ÷ 10; ÷ 25 = × 4 ÷ 100; ÷ 125 = × 8 ÷ 1000.'
      : 'Divida pela metade repetidamente: ÷ 4 = meio do meio; ÷ 8 = meio do meio do meio.';
  return { op: 'div', level, text: `${a} ÷ ${d}`, answer: a / d, tolerance: 1e-9, hint };
}

function sqrtP(level: number, rng: Rng): Problem {
  if (level <= 3) {
    const max = [12, 30, 60][level - 1]!;
    const r = randInt(rng, level === 1 ? 2 : 11, max);
    return { op: 'sqrt', level, text: `√${r * r}`, answer: r, tolerance: 0, hint: 'Último dígito do quadrado limita a raiz (…4 → raiz termina em 2 ou 8); localize entre dois quadrados de dezenas.' };
  }
  if (level === 4) {
    if (rng() < 0.5) {
      const r = randInt(rng, 11, 29);
      const x = r / 10;
      return { op: 'sqrt', level, text: `√${fmt(x * x)}`, answer: x, tolerance: 1e-9, hint: 'Decimais: conte as casas — √(2,25) = 1,5 porque 1,5² = 2,25.' };
    }
    const m = randInt(rng, 5, 15);
    const k = randInt(rng, 1, 2 * m);
    return { op: 'sqrt', level, text: `√${m * m + k}  (erro até 0,1)`, answer: Math.sqrt(m * m + k), tolerance: 0.1, hint: `Aproxime: √(a² + k) ≈ a + k/(2a), com a = ${m}.` };
  }
  const m = randInt(rng, 6, 25);
  const k = randInt(rng, 1, 2 * m);
  return { op: 'sqrt', level, text: `√${m * m + k}  (erro até 0,05)`, answer: Math.sqrt(m * m + k), tolerance: 0.05, hint: `√(a² + k) ≈ a + k/(2a); para refinar, um passo de Heron: média entre a estimativa e N ÷ estimativa.` };
}

function logP(level: number, rng: Rng): Problem {
  const b0 = ' Lembre: log_b(b^k) = k.';
  if (level === 1) {
    if (rng() < 0.5) {
      const k = randInt(rng, 1, 6);
      return { op: 'log', level, text: `log₁₀(${10 ** k})`, answer: k, tolerance: 0, hint: 'Conte os zeros.' };
    }
    const k = randInt(rng, 1, 10);
    return { op: 'log', level, text: `log₂(${2 ** k})`, answer: k, tolerance: 0, hint: `Quantas vezes dobrar a partir de 1?${b0}` };
  }
  if (level === 2) {
    if (rng() < 0.4) {
      const e = randInt(rng, 1, 4);
      return { op: 'log', level, text: `log₁₀(${fmt(10 ** -e)})`, answer: -e, tolerance: 0, hint: 'Inverso troca o sinal: log(1/10^k) = −k.' };
    }
    const b = pick(rng, [2, 3, 5, 10]);
    const k = randInt(rng, 0, 4);
    return { op: 'log', level, text: `log${sub(b)}(${b ** k})`, answer: k, tolerance: 0, hint: b0.trim() };
  }
  if (level === 3) {
    const base = [
      { t: 'log₁₀(2000)', a: 3.301, h: 'log 2 ≈ 0,301; log 2000 = log 2 + 3.' },
      { t: 'log₁₀(8)', a: 0.903, h: 'log 8 = 3 · log 2 ≈ 0,903.' },
      { t: 'log₁₀(5)', a: 0.699, h: 'log 5 = log 10 − log 2 = 1 − 0,301.' },
      { t: 'log₁₀(6)', a: 0.778, h: 'log 6 = log 2 + log 3 ≈ 0,301 + 0,477.' },
      { t: 'log₁₀(9)', a: 0.954, h: 'log 9 = 2 · log 3 ≈ 0,954.' },
      { t: 'log₁₀(40)', a: 1.602, h: 'log 40 = log 4 + 1 = 2 · 0,301 + 1.' },
      { t: 'log₁₀(300)', a: 2.477, h: 'log 300 = log 3 + 2 ≈ 0,477 + 2.' },
    ];
    const c = pick(rng, base);
    return { op: 'log', level, text: `${c.t}  (log 2 ≈ 0,301; log 3 ≈ 0,477)`, answer: c.a, tolerance: 0.01, hint: c.h };
  }
  if (level === 4) {
    const c = pick(rng, [
      { t: 'log₄(64)', a: 3, h: '4³ = 64.' },
      { t: 'log₈(2)', a: 1 / 3, h: '8^(1/3) = 2; aceita 1/3 ou 0,33.' },
      { t: 'log₂(1/8)', a: -3, h: 'log₂(2⁻³) = −3.' },
      { t: 'log₉(3)', a: 0.5, h: '9^(1/2) = 3.' },
      { t: 'log₂(32) + log₂(2)', a: 6, h: 'Soma de logs = log do produto: log₂(64) = 6.' },
      { t: 'log₃(81) − log₃(3)', a: 3, h: 'Diferença = log do quociente: log₃(27) = 3.' },
      { t: 'log₅(125)', a: 3, h: '5³ = 125.' },
      { t: 'log₂(16)·log₄(2)', a: 2, h: 'log₄(2) = 1/2, log₂(16) = 4.' },
    ]);
    return { op: 'log', level, text: c.t, answer: c.a, tolerance: Math.abs(c.a % 1) > 1e-9 ? 0.01 : 0, hint: c.h };
  }
  const c = pick(rng, [
    { t: 'log₂(1000)  (erro até 0,05)', a: 9.966, tol: 0.05, h: '2¹⁰ ≈ 10³, logo log₂(1000) ≈ 10 (um pouco menos).' },
    { t: 'ln(20)  (erro até 0,05)', a: 2.996, tol: 0.05, h: 'ln 20 = ln 2 + ln 10 ≈ 0,693 + 2,303.' },
    { t: 'log₁₀(5000)  (erro até 0,02)', a: 3.699, tol: 0.02, h: 'log 5000 = log 5 + 3 = 0,699 + 3.' },
    { t: 'log₁₀(7)  (erro até 0,02)', a: 0.845, tol: 0.02, h: '7 ≈ 50/7,1… use 49 ≈ 50: log 7 = ½ log 49 ≈ ½ (2 − 0,301) = 0,849.' },
    { t: 'log₂(10)  (erro até 0,05)', a: 3.322, tol: 0.05, h: '2¹⁰ ≈ 10³ ⇒ log₂10 ≈ 10/3.' },
    { t: 'ln(8)  (erro até 0,05)', a: 2.079, tol: 0.05, h: 'ln 8 = 3 ln 2 ≈ 3 · 0,693.' },
  ]);
  return { op: 'log', level, text: c.t, answer: c.a, tolerance: c.tol, hint: c.h };
}
const sub = (n: number) => '₀₁₂₃₄₅₆₇₈₉'.split('').reduce((s, d, i) => s.replaceAll(String(i), d), String(n));

export function makeProblem(op: Op, level: number, rng: Rng): Problem {
  const L = Math.max(1, Math.min(MAX_LEVEL, Math.round(level)));
  switch (op) {
    case 'add':
    case 'sub':
      return addSub(op, L, rng);
    case 'mul':
      return mul(L, rng);
    case 'div':
      return div(L, rng);
    case 'sqrt':
      return sqrtP(L, rng);
    case 'log':
      return logP(L, rng);
  }
}

/** Lê “1,75”, “1.75”, “−3”, “7/4”; devolve `null` se não for um número. */
export function parseAnswer(input: string): number | null {
  const s = input.trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(',', '.');
  if (/^-?\d+\/\d+$/.test(s)) {
    const [p, q] = s.split('/').map(Number) as [number, number];
    return q === 0 ? null : p / q;
  }
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

export function checkAnswer(p: Problem, input: string): boolean {
  const v = parseAnswer(input);
  return v !== null && Math.abs(v - p.answer) <= p.tolerance + 1e-9;
}

/** Nível adaptativo: 3 acertos seguidos sobem, 2 erros seguidos descem (limites 1 e `cap`). */
export function nextLevel(level: number, correctRun: number, wrongRun: number, cap = MAX_LEVEL): number {
  if (correctRun >= 3) return Math.min(cap, level + 1);
  if (wrongRun >= 2) return Math.max(1, level - 1);
  return level;
}

/** Pontos de uma resposta: base 10·nível; bônus de rapidez se abaixo do tempo-alvo (4 s + 2 s por nível). */
export function pointsFor(level: number, correct: boolean, seconds: number): number {
  if (!correct) return 0;
  const par = 4 + 2 * level;
  return 10 * level + (seconds <= par ? 5 * level : 0);
}

export interface RoundStats {
  correct: number;
  wrong: number;
  score: number;
  bestStreak: number;
}
