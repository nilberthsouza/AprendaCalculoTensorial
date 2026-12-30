/**
 * Deep learning concreto (sem UI): conferência independente das respostas do curso “Deep Learning Academy”.
 * Convenções: vetores são colunas; `W` tem forma (saída × entrada); em atenção, as linhas de Q, K, V são tokens.
 */

export type Vec = number[];
export type Mat = number[][];

export const sum = (v: Vec): number => v.reduce((a, b) => a + b, 0);
export const mean = (v: Vec): number => sum(v) / v.length;
export const dot = (a: Vec, b: Vec): number => a.reduce((s, x, i) => s + x * b[i]!, 0);
export const norm = (a: Vec): number => Math.sqrt(dot(a, a));
export const matVec = (W: Mat, x: Vec): Vec => W.map((row) => dot(row, x));
export const matMul = (A: Mat, B: Mat): Mat => A.map((row) => B[0]!.map((_, j) => row.reduce((s, a, k) => s + a * B[k]![j]!, 0)));
export const transpose = (A: Mat): Mat => A[0]!.map((_, j) => A.map((row) => row[j]!));

/* ---------- Regressão e erros ---------- */
export const predictLine = (w: number, b: number, x: number): number => w * x + b;
export const residuals = (yhat: Vec, y: Vec): Vec => yhat.map((p, i) => p - y[i]!);
export const mse = (yhat: Vec, y: Vec): number => mean(residuals(yhat, y).map((e) => e * e));
export const mae = (yhat: Vec, y: Vec): number => mean(residuals(yhat, y).map(Math.abs));
export const rmse = (yhat: Vec, y: Vec): number => Math.sqrt(mse(yhat, y));

/** Mínimos quadrados de uma reta ŷ = w x + b (forma fechada: w = Cov(x,y)/Var(x), b = ȳ − w x̄). */
export function fitLine(x: Vec, y: Vec): { w: number; b: number } {
  const mx = mean(x);
  const my = mean(y);
  const w = sum(x.map((xi, i) => (xi - mx) * (y[i]! - my))) / sum(x.map((xi) => (xi - mx) ** 2));
  return { w, b: my - w * mx };
}

/** Gradiente do MSE da reta ŷ = w x + b: [∂J/∂w, ∂J/∂b] = [(2/n) Σ e x, (2/n) Σ e]. */
export function gradLine(w: number, b: number, x: Vec, y: Vec): [number, number] {
  const e = residuals(x.map((xi) => w * xi + b), y);
  const n = x.length;
  return [(2 / n) * sum(e.map((ei, i) => ei * x[i]!)), (2 / n) * sum(e)];
}

/** Um passo de descida do gradiente. */
export const gdStep = (param: number, grad: number, eta: number): number => param - eta * grad;

/** Gradiente numérico por diferenças centrais (para conferir derivadas escritas à mão). */
export const numGrad = (f: (x: number) => number, x: number, h = 1e-5): number => (f(x + h) - f(x - h)) / (2 * h);

export interface Confusion { tp: number; fp: number; fn: number; tn: number }
export const accuracy = (c: Confusion): number => (c.tp + c.tn) / (c.tp + c.fp + c.fn + c.tn);
export const precision = (c: Confusion): number => c.tp / (c.tp + c.fp);
export const recall = (c: Confusion): number => c.tp / (c.tp + c.fn);
export const f1 = (c: Confusion): number => (2 * precision(c) * recall(c)) / (precision(c) + recall(c));

/* ---------- Classificação ---------- */
export const sigmoid = (z: number): number => 1 / (1 + Math.exp(-z));
export const softmax = (z: Vec): Vec => {
  const m = Math.max(...z);
  const e = z.map((x) => Math.exp(x - m));
  const s = sum(e);
  return e.map((x) => x / s);
};
/** Entropia cruzada binária −[y ln p + (1−y) ln(1−p)]. */
export const bce = (p: number, y: number): number => -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
/** Entropia cruzada categórica com alvo one-hot: −ln p_classe. */
export const crossEntropy = (p: Vec, target: number): number => -Math.log(p[target]!);

/* ---------- Camadas ---------- */
export const relu = (z: number): number => Math.max(0, z);
export const dense = (W: Mat, b: Vec, x: Vec, act: (z: number) => number = relu): Vec => matVec(W, x).map((z, i) => act(z + b[i]!));
/** Parâmetros de uma camada densa (entrada → saída) com viés. */
export const denseParams = (nin: number, nout: number): number => nin * nout + nout;

/* ---------- Convoluções ---------- */
/** Correlação cruzada 1D (“convolução” de deep learning), sem preenchimento (valid), com passo s. */
export function conv1d(x: Vec, k: Vec, stride = 1): Vec {
  const out: Vec = [];
  for (let i = 0; i + k.length <= x.length; i += stride) out.push(dot(x.slice(i, i + k.length), k));
  return out;
}
/** Correlação cruzada 2D sem preenchimento, passo 1. */
export function conv2d(img: Mat, k: Mat): Mat {
  const kh = k.length;
  const kw = k[0]!.length;
  const out: Mat = [];
  for (let i = 0; i + kh <= img.length; i++) {
    const row: number[] = [];
    for (let j = 0; j + kw <= img[0]!.length; j++) {
      let s = 0;
      for (let a = 0; a < kh; a++) for (let b = 0; b < kw; b++) s += img[i + a]![j + b]! * k[a]![b]!;
      row.push(s);
    }
    out.push(row);
  }
  return out;
}
/** Tamanho da saída de uma convolução: ⌊(n + 2p − k)/s⌋ + 1. */
export const convOut = (n: number, k: number, p = 0, s = 1): number => Math.floor((n + 2 * p - k) / s) + 1;
export const convParams = (k: number, cin: number, cout: number): number => k * k * cin * cout + cout;
export function maxPool2(img: Mat): Mat {
  const out: Mat = [];
  for (let i = 0; i + 2 <= img.length; i += 2) {
    const row: number[] = [];
    for (let j = 0; j + 2 <= img[0]!.length; j += 2) row.push(Math.max(img[i]![j]!, img[i]![j + 1]!, img[i + 1]![j]!, img[i + 1]![j + 1]!));
    out.push(row);
  }
  return out;
}
/** Campo receptivo de `layers` convoluções k×k empilhadas com passo 1: 1 + L (k − 1). */
export const receptiveField = (layers: number, k: number): number => 1 + layers * (k - 1);

/* ---------- Otimização ---------- */
export const stepsPerEpoch = (n: number, batch: number): number => Math.ceil(n / batch);
export const momentumStep = (v: number, g: number, beta: number): number => beta * v + g;
export const clipByNorm = (g: Vec, maxNorm: number): Vec => {
  const n = norm(g);
  return n <= maxNorm ? g : g.map((x) => (x * maxNorm) / n);
};
export function layerNorm(x: Vec, eps = 0): Vec {
  const m = mean(x);
  const v = mean(x.map((a) => (a - m) ** 2));
  return x.map((a) => (a - m) / Math.sqrt(v + eps));
}
/** Primeiro passo do Adam (β₁, β₂ com correção de viés): η · m̂ / (√v̂ + ε). */
export function adamFirstStep(g: number, eta: number, b1 = 0.9, b2 = 0.999, eps = 0): number {
  const m = (1 - b1) * g;
  const v = (1 - b2) * g * g;
  return (eta * (m / (1 - b1))) / (Math.sqrt(v / (1 - b2)) + eps);
}

/* ---------- Sequências ---------- */
/** RNN escalar h_t = ReLU(a h_{t−1} + x_t). */
export function rnnRelu(a: number, xs: Vec, h0 = 0): Vec {
  const hs: Vec = [];
  let h = h0;
  for (const x of xs) {
    h = relu(a * h + x);
    hs.push(h);
  }
  return hs;
}
export const rnnParams = (nh: number, nx: number): number => nh * nh + nh * nx + nh;
export const lstmCell = (f: number, i: number, g: number, cPrev: number): number => f * cPrev + i * g;
export const cosine = (a: Vec, b: Vec): number => dot(a, b) / (norm(a) * norm(b));

/* ---------- Aprendizado por reforço ---------- */
export const discountedReturn = (rewards: Vec, gamma: number): number => rewards.reduce((s, r, t) => s + gamma ** t * r, 0);
export const qUpdate = (q: number, r: number, gamma: number, maxNext: number, alpha: number): number => q + alpha * (r + gamma * maxNext - q);
/** Probabilidade de escolher a ação gulosa com ε-greedy (a aleatória é sorteada entre todas, inclusive a gulosa). */
export const epsGreedyProb = (eps: number, nActions: number): number => 1 - eps + eps / nActions;
export const runningMean = (q: number, n: number, r: number): number => q + (r - q) / n;

/* ---------- Atenção e transformers ---------- */
export function attention(Q: Mat, K: Mat, V: Mat, causal = false): { weights: Mat; out: Mat } {
  const dk = K[0]!.length;
  const scores = matMul(Q, transpose(K)).map((row) => row.map((s) => s / Math.sqrt(dk)));
  const weights = scores.map((row, i) => softmax(row.map((s, j) => (causal && j > i ? -Infinity : s))));
  return { weights, out: matMul(weights, V) };
}
export const attentionParams = (d: number): number => 4 * d * d;
export const ffnParams = (d: number, dff: number): number => 2 * d * dff;
export const transformerLayerParams = (d: number, dff: number): number => attentionParams(d) + ffnParams(d, dff);

/* ---------- Linguagem ---------- */
export const softmaxT = (z: Vec, T: number): Vec => softmax(z.map((x) => x / T));
export const perplexity = (meanCE: number): number => Math.exp(meanCE);
export function topK(p: Vec, k: number): Vec {
  const keep = new Set(p.map((x, i) => ({ x, i })).sort((a, b) => b.x - a.x).slice(0, k).map((o) => o.i));
  const kept = p.map((x, i) => (keep.has(i) ? x : 0));
  const s = sum(kept);
  return kept.map((x) => x / s);
}
/** Quantos tokens (do mais provável ao menos) são necessários para somar pelo menos `p`. */
export function topPCount(probs: Vec, p: number): number {
  let acc = 0;
  let n = 0;
  for (const x of [...probs].sort((a, b) => b - a)) {
    acc += x;
    n++;
    if (acc >= p - 1e-12) break;
  }
  return n;
}
export const loraParams = (d: number, r: number): number => 2 * d * r;
