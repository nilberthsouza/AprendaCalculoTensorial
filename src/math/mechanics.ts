/** Mecânica analítica concreta (sem UI): conferência independente das respostas do curso “Mecânica Analítica Academy”. */

/** Graus de liberdade de N partículas em `dim` dimensões com k vínculos holônomos independentes. */
export const dof = (particles: number, constraints: number, dim = 3): number => dim * particles - constraints;

/** Aceleração da máquina de Atwood (polia ideal): a = (m1 − m2) g / (m1 + m2). */
export const atwood = (m1: number, m2: number, g = 10): number => ((m1 - m2) * g) / (m1 + m2);

/** Aceleração de um corpo que rola sem deslizar num plano inclinado: a = g sinα / (1 + I/(mR²)). */
export const rollingAcc = (sinAlpha: number, inertiaFactor: number, g = 10): number => (g * sinAlpha) / (1 + inertiaFactor);

/** Parêntese de Poisson {f, g} = Σ (∂f/∂qᵢ ∂g/∂pᵢ − ∂f/∂pᵢ ∂g/∂qᵢ), por diferenças centrais. */
export function poisson(f: (q: number[], p: number[]) => number, g: (q: number[], p: number[]) => number, q: number[], p: number[], h = 1e-5): number {
  const d = (fn: (q: number[], p: number[]) => number, i: number, wrt: 'q' | 'p'): number => {
    const a = { q: [...q], p: [...p] };
    const b = { q: [...q], p: [...p] };
    a[wrt][i]! += h;
    b[wrt][i]! -= h;
    return (fn(a.q, a.p) - fn(b.q, b.p)) / (2 * h);
  };
  let s = 0;
  for (let i = 0; i < q.length; i++) s += d(f, i, 'q') * d(g, i, 'p') - d(f, i, 'p') * d(g, i, 'q');
  return s;
}

/** Autovalores de uma matriz 2×2 (reais, ordem crescente). */
export function eig2(a: number, b: number, c: number, d: number): [number, number] {
  const tr = a + d;
  const det = a * d - b * c;
  const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det));
  return [tr / 2 - disc, tr / 2 + disc];
}

/** ω² dos modos normais de M q̈ + K q = 0 (2×2): autovalores de M⁻¹K, em ordem crescente. */
export function normalModes2(M: number[][], K: number[][]): [number, number] {
  const det = M[0]![0]! * M[1]![1]! - M[0]![1]! * M[1]![0]!;
  const inv = [
    [M[1]![1]! / det, -M[0]![1]! / det],
    [-M[1]![0]! / det, M[0]![0]! / det],
  ];
  const A = [
    [inv[0]![0]! * K[0]![0]! + inv[0]![1]! * K[1]![0]!, inv[0]![0]! * K[0]![1]! + inv[0]![1]! * K[1]![1]!],
    [inv[1]![0]! * K[0]![0]! + inv[1]![1]! * K[1]![0]!, inv[1]![0]! * K[0]![1]! + inv[1]![1]! * K[1]![1]!],
  ];
  return eig2(A[0]![0]!, A[0]![1]!, A[1]![0]!, A[1]![1]!);
}

/** Tensor de inércia de massas pontuais: Iᵢⱼ = Σ m (r² δᵢⱼ − xᵢ xⱼ). */
export function inertiaTensor(bodies: { m: number; r: [number, number, number] }[]): number[][] {
  const I = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (const { m, r } of bodies) {
    const r2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) I[i]![j]! += m * ((i === j ? r2 : 0) - r[i]! * r[j]!);
  }
  return I;
}

/** Centro de massa (1D) de massas pontuais. */
export const centerOfMass1D = (bodies: { m: number; x: number }[]): number => bodies.reduce((s, b) => s + b.m * b.x, 0) / bodies.reduce((s, b) => s + b.m, 0);

/** Integração numérica (regra do ponto médio) — para conferir momentos de inércia contínuos e funcionais. */
export function integrate(f: (x: number) => number, a: number, b: number, n = 20000): number {
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h);
  return s * h;
}

/** Transformada de Legendre de f no ponto x: g(s) = s x − f(x), com s = f′(x). Devolve [s, g]. */
export function legendre(f: (x: number) => number, x: number, h = 1e-6): [number, number] {
  const s = (f(x + h) - f(x - h)) / (2 * h);
  return [s, s * x - f(x)];
}

/** Integra θ̈ = −(g/l) sin θ (RK4) e devolve [θ, θ̇] após `t` segundos — para testar a energia e a aproximação linear. */
export function pendulumFlow(theta0: number, omega0: number, gOverL: number, t: number, steps = 4000): [number, number] {
  let th = theta0;
  let w = omega0;
  const dt = t / steps;
  const acc = (x: number) => -gOverL * Math.sin(x);
  for (let i = 0; i < steps; i++) {
    const k1t = w, k1w = acc(th);
    const k2t = w + (dt / 2) * k1w, k2w = acc(th + (dt / 2) * k1t);
    const k3t = w + (dt / 2) * k2w, k3w = acc(th + (dt / 2) * k2t);
    const k4t = w + dt * k3w, k4w = acc(th + dt * k3t);
    th += (dt / 6) * (k1t + 2 * k2t + 2 * k3t + k4t);
    w += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
  }
  return [th, w];
}
