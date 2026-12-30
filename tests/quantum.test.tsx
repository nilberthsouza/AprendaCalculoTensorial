/** Curso “Quantum Academy”: estrutura, independência, tema/rotas, visualização e conferência independente (src/math/quantum.ts) de TODAS as respostas escritas. */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { allTracks, curriculum, quantumTracks } from '@/curriculum';
import { COURSES, courseFromPath } from '@/curriculum/courses';
import { CONCEPT_LABELS } from '@/curriculum/concepts';
import { validateCurriculum } from '@/engine/exercise-engine/validate';
import { tokenize } from '@/components/math/tokenize';
import { emptyState } from '@/storage/migrations';
import { lessonStatus, nextLesson, unitStatus } from '@/engine/progression/status';
import { VISUALIZATIONS } from '@/components/visualizations/registry';
import { BlochSphere } from '@/components/visualizations/BlochSphere';
import { EXERCISE_TYPE_LABEL, type Exercise, type Unit } from '@/types/curriculum';
import * as Q from '@/math/quantum';

afterEach(cleanup);

const units: Unit[] = quantumTracks.flatMap((t) => t.units);
const exercisesOf = (u: Unit): Exercise[] => u.lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'exercise' ? [s.exercise] : [])));
const byId = new Map(units.flatMap(exercisesOf).map((e) => [e.id, e]));

describe('Quantum Academy — estrutura', () => {
  it('currículo completo (4 cursos) é válido e tem os 12 níveis em ordem', () => {
    expect(validateCurriculum(allTracks)).toEqual([]);
    expect(units.map((u) => u.id)).toEqual(['qc-complexos', 'qc-operadores', 'qc-dirac', 'qc-qubit', 'qc-multiqubit', 'qc-portas1', 'qc-portas2', 'qc-circuitos', 'qc-algoritmos1', 'qc-algoritmos2', 'qc-densidade', 'qc-erros']);
  });

  it('cobre os temas dos 8 módulos pedidos (aparecem no texto das unidades)', () => {
    const text = JSON.stringify(units).toLowerCase();
    const must = ['complex', 'norma', 'bra', 'ortogonal', 'autovalor', 'unitária', 'hermitian', 'dirac', 'born', 'projeção', 'bloch', 'tensorial', 'separáve', 'emaranhad', 'pauli', 'hadamard', 'toffoli', 'swap', 'cnot', 'simulação matricial', 'deutsch', 'bernstein', 'grover', 'fourier', 'shor', 'teletransporte', 'matriz densidade', 'mistos', 'traço parcial', 'decoerência', 'ruído', 'correção de erros'];
    for (const m of must) expect(text, m).toContain(m);
  });

  it('≥ 10 exercícios, ≥ 5 formatos, ≥ 3 cartões, ids com prefixo da unidade e nível ≥ 5', () => {
    for (const u of units) {
      const exs = exercisesOf(u);
      expect(exs.length, u.id).toBeGreaterThanOrEqual(10);
      expect(new Set(exs.map((e) => e.type)).size, u.id).toBeGreaterThanOrEqual(5);
      expect(u.lessons.flatMap((l) => l.steps).filter((s) => s.kind === 'learn').length, u.id).toBeGreaterThanOrEqual(3);
      for (const e of exs.filter((x) => !x.recallOf)) expect(e.id, e.id).toMatch(new RegExp(`^${u.id}-ex\\d+$`));
      expect(exs.some((e) => e.difficulty >= 5), u.id).toBe(true);
    }
  });

  it('os 10 formatos aparecem no curso; negrito sem matemática; todo conceito tem rótulo', () => {
    expect([...new Set(units.flatMap(exercisesOf).map((e) => e.type))].sort()).toEqual(Object.keys(EXERCISE_TYPE_LABEL).sort());
    const bad: string[] = [];
    const scan = (s: string | undefined, w: string) => s && tokenize(s).forEach((t) => t.t === 'bold' && t.v.includes('$') && bad.push(`${w}: ${t.v.slice(0, 40)}`));
    for (const u of units) for (const l of u.lessons) for (const st of l.steps) {
      if (st.kind === 'learn') scan(st.body, st.id);
      else {
        const e = st.exercise;
        [e.prompt, e.explanation, e.hint].forEach((t) => scan(t, e.id));
        if ('choices' in e) e.choices.forEach((c) => scan(c.label, e.id));
        if ('items' in e) e.items.forEach((i) => scan(i, e.id));
      }
    }
    expect(bad).toEqual([]);
    for (const e of units.flatMap(exercisesOf)) for (const k of e.concepts) expect(CONCEPT_LABELS[k], `${e.id}: ${k}`).toBeDefined();
  });

  it('visualizações usadas existem no registro (BlochSphere incluída)', () => {
    const names = new Set<string>();
    for (const u of units) for (const l of u.lessons) for (const s of l.steps) {
      if (s.kind === 'learn' && s.visual) names.add(s.visual.name);
      if (s.kind === 'exercise' && s.exercise.visual) names.add(s.exercise.visual.name);
    }
    expect(names.has('BlochSphere')).toBe(true);
    for (const n of names) expect(VISUALIZATIONS[n], n).toBeDefined();
  });
});

describe('Quantum Academy — BlochSphere', () => {
  it('renderiza sem NaN, com leitura das coordenadas, nos dois modos', () => {
    const { container } = render(<BlochSphere theta={Math.PI / 2} phi={0} />);
    expect(container.querySelector('.viz-readout')!.textContent).toContain('1');
    expect(container.innerHTML).not.toContain('NaN');
    expect(container.querySelector('.katex-error')).toBeNull();
    cleanup();
    const r2 = render(<BlochSphere theta={0} phi={0} interactive={false} />);
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('θ = 0°');
    expect(r2.container.querySelectorAll('input').length).toBe(0);
  });
});

describe('Quantum Academy — independência, rotas e tema', () => {
  it('1º nível liberado sem concluir outros cursos; 2º bloqueado; próxima lição por curso', () => {
    const s = emptyState();
    expect(unitStatus(s, units[0]!, curriculum)).toBe('available');
    expect(lessonStatus(s, units[0]!, 'qc-complexos-2', curriculum)).toBe('available');
    expect(unitStatus(s, units[1]!, curriculum)).toBe('locked');
    expect(nextLesson(s, curriculum, 'quantum')!.lessonId).toBe('qc-complexos-2');
    expect(nextLesson(s, curriculum, 'group')!.lessonId).toBe('gr-definicao-1');
  });

  it('rota /quantica/, tema distinto dos outros três', () => {
    expect(COURSES.quantum.href).toBe('/quantica/');
    expect(courseFromPath('/quantica/')).toBe('quantum');
    expect(courseFromPath('/grupos/')).toBe('group');
    expect(new Set(Object.values(COURSES).map((c) => c.themeColor)).size).toBe(Object.keys(COURSES).length);
  });
});

/* ---------- Auxiliares de verificação ---------- */
const { c, vec, mat } = Q;
const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;
const ket = (s: string) => Q.basis(s);
const plus = Q.KET.plus;
const G = Q.GATES;
const step = (gate: string, ...targets: number[]): Q.Step => ({ gate, targets });
const bell = (): Q.Vec => Q.runCircuit(ket('00'), [step('H', 0), step('CNOT', 0, 1)]);
const pOf = (v: Q.Vec, i: number) => Q.cAbs2(v[i]!);
const re = (m: Q.Mat) => m.map((row) => row.map((x) => x.re));
const dephase = (rho: Q.Mat): Q.Mat => rho.map((row, i) => row.map((x, j) => (i === j ? x : Q.ZERO)));
const conj = (P: Q.Mat, rho: Q.Mat) => Q.matMul(P, Q.matMul(rho, P));
const bitFlip = (rho: Q.Mat, p: number): Q.Mat => Q.mAdd(Q.mScale(rho, c(1 - p)), Q.mScale(conj(G.X!, rho), c(p)));
const phaseFlip = (rho: Q.Mat, p: number): Q.Mat => Q.mAdd(Q.mScale(rho, c(1 - p)), Q.mScale(conj(G.Z!, rho), c(p)));
const popcount = (x: number) => [...x.toString(2)].filter((b) => b === '1').length;

/** Teletransporte: qubit 0 = ψ, qubits 1–2 = par de Bell (o 2 é de Bob). */
function teleportOutcomes(psi: Q.Vec = vec(0.6, [0, 0.8])) {
  const after = Q.runCircuit(Q.kronV(psi, bell()), [step('CNOT', 0, 1), step('H', 0)]);
  const bob = (m1: number, m2: number): Q.Vec => [after[(m1 * 2 + m2) * 2]!, after[(m1 * 2 + m2) * 2 + 1]!];
  return { prob: (m1: number, m2: number) => Q.norm2(bob(m1, m2)), state: (m1: number, m2: number) => Q.normalize(bob(m1, m2)), psi };
}

/** Executa o esquema H^{⊗n}–oráculo–H^{⊗n} (auxiliar em |1⟩) e devolve P(entradas medidas = x). */
function dj(n: number, f: (x: number) => number, x: number): number {
  const dim = 2 ** (n + 1);
  const U: Q.Mat = Array.from({ length: dim }, () => Array.from({ length: dim }, () => Q.ZERO));
  for (let a = 0; a < 2 ** n; a++) for (let y = 0; y < 2; y++) U[(a << 1) | (y ^ f(a))]![(a << 1) | y] = Q.ONE;
  let st = Q.basis('0'.repeat(n) + '1');
  for (let q = 0; q <= n; q++) st = Q.applyGate(st, G.H!, [q]);
  st = Q.matVec(U, st);
  for (let q = 0; q < n; q++) st = Q.applyGate(st, G.H!, [q]);
  return pOf(st, x << 1) + pOf(st, (x << 1) | 1);
}

describe('math/quantum — identidades da biblioteca', () => {
  it('portas são unitárias; Pauli, H, CNOT, CZ, SWAP e Toffoli são hermitianas; S e T não', () => {
    for (const [n, g] of Object.entries(G)) expect(Q.isUnitary(g), n).toBe(true);
    for (const n of ['I', 'X', 'Y', 'Z', 'H', 'CNOT', 'CZ', 'SWAP', 'TOFFOLI']) expect(Q.isHermitian(G[n]!), n).toBe(true);
    expect(Q.isHermitian(G.S!)).toBe(false);
    for (const t of [0.3, 1, 2.5]) for (const R of [Q.Rx, Q.Ry, Q.Rz]) expect(Q.isUnitary(R(t))).toBe(true);
  });
  it('X²=Y²=Z²=H²=I, XY=iZ, S²=Z, T²=S, T⁴=Z, HZH=X, HXH=Z', () => {
    const sq = (m: Q.Mat) => Q.matMul(m, m);
    for (const n of ['X', 'Y', 'Z', 'H']) expect(Q.mEq(sq(G[n]!), Q.identity(2)), n).toBe(true);
    expect(Q.mEq(Q.matMul(G.X!, G.Y!), Q.mScale(G.Z!, Q.I))).toBe(true);
    expect(Q.mEq(sq(G.S!), G.Z!)).toBe(true);
    expect(Q.mEq(sq(G.T!), G.S!)).toBe(true);
    expect(Q.mEq(sq(sq(G.T!)), G.Z!)).toBe(true);
    expect(Q.mEq(conj(G.H!, G.Z!), G.X!)).toBe(true);
    expect(Q.mEq(conj(G.H!, G.X!), G.Z!)).toBe(true);
  });
  it('CNOT=(I⊗H)CZ(I⊗H); SWAP=CNOT·CNOT·CNOT; Toffoli involução; Rx(π)=−iX; Rz = fase global · diag(1,e^{iθ})', () => {
    const IH = Q.kronM(G.I!, G.H!);
    expect(Q.mEq(conj(IH, G.CZ!), G.CNOT!)).toBe(true);
    expect(Q.mEq(Q.circuitMatrix(2, [step('CNOT', 0, 1), step('CNOT', 1, 0), step('CNOT', 0, 1)]), G.SWAP!)).toBe(true);
    expect(Q.mEq(Q.matMul(G.TOFFOLI!, G.TOFFOLI!), Q.identity(8))).toBe(true);
    expect(Q.mEq(Q.Rx(Math.PI), Q.mScale(G.X!, c(0, -1)))).toBe(true);
    expect(Q.mEq(Q.Rz(0.7), Q.mScale(Q.phaseGate(0.7), Q.cExp(-0.35)))).toBe(true);
  });
  it('applyGate coincide com Kronecker e o controle da CNOT é o qubit 0', () => {
    expect(Q.mEq(Q.circuitMatrix(2, [step('X', 0)]), Q.kronM(G.X!, G.I!))).toBe(true);
    expect(Q.mEq(Q.circuitMatrix(2, [step('X', 1)]), Q.kronM(G.I!, G.X!))).toBe(true);
    expect(Q.mEq(Q.circuitMatrix(2, [step('CNOT', 0, 1)]), G.CNOT!)).toBe(true);
    expect(Q.mEq(Q.circuitMatrix(3, [step('TOFFOLI', 0, 1, 2)]), G.TOFFOLI!)).toBe(true);
  });
});

/* ---------- Conferência de TODAS as respostas escritas ---------- */
const flat = (x: number | number[] | number[][]): number[] => (Array.isArray(x) ? (x as (number | number[])[]).flat() : [x]);
const verifiedIds = new Set<string>();
const verify = (cases: Record<string, () => number | number[] | number[][]>) => {
  for (const [id, compute] of Object.entries(cases)) {
    verifiedIds.add(id);
    it(id, () => {
      const e = byId.get(id)!;
      expect(e, `exercício ${id} não existe`).toBeDefined();
      const ans = (e as { answer: { value: number | number[] | number[][] } }).answer.value;
      const got = flat(compute());
      const want = flat(ans);
      expect(got.length, 'tamanho').toBe(want.length);
      got.forEach((g, i) => expect(near(g, want[i]!, 1e-9), `${id}: calculado ${g}, gabarito ${want[i]}`).toBe(true));
    });
  }
};

describe('Quantum — conferência independente das respostas', () => {
  const S = Math.SQRT1_2;
  verify({
    // M1 — complexos e operadores
    'qc-complexos-ex2': () => Q.cAdd(c(3, 2), c(1, -1)).im,
    // lições de entrada (qc-complexos-2 e -3)
    'qc-complexos-ex121': () => c(7, -3).re,
    'qc-complexos-ex122': () => Q.cMul(Q.cMul(Q.I, Q.I), Q.cMul(Q.I, Q.I)).re,
    'qc-complexos-ex139': () => Q.cMul(c(1, 1), c(2, 1)).re,
    'qc-complexos-ex140': () => Q.cMul(c(2, -1), c(1, 2)).im,
    'qc-complexos-ex3': () => Q.cAbs(c(3, 4)),
    'qc-complexos-ex7': () => Q.cAbs(Q.cExp(Math.PI / 3)),
    'qc-complexos-ex9': () => Q.norm(vec(1, [0, 1], [-1, 1])),
    'qc-complexos-ex10': () => Q.normalize(vec(3, 4)).map((x) => x.re),
    'qc-complexos-ex11': () => Q.inner(vec(1, [0, 1]), vec([0, 1], 1)).re,
    'qc-operadores-ex2': () => Q.inner(Q.KET.plus, Q.KET.minus).re,
    'qc-operadores-ex3': () => [Q.inner(vec(0.6, 0.8), vec(1, 0)).re, Q.inner(vec(-0.8, 0.6), vec(1, 0)).re],
    'qc-operadores-ex4': () => re(G.X!),
    'qc-operadores-ex5': () => Q.matVec(mat([[1, 2], [0, 1]]), vec(1, 1)).map((x) => x.re),
    'qc-operadores-ex6': () => re(Q.dagger(mat([[1, 3], [2, 4]]))),
    'qc-operadores-ex8': () => Q.matVec(G.Z!, Q.KET.one)[1]!.re,
    'qc-operadores-ex9': () => Math.max(...Q.eig2(mat([[2, 1], [1, 2]])).map((x) => x.re)),
    'qc-operadores-ex14': () => Q.norm(Q.matVec(G.H!, Q.normalize(vec(3, 4)))),
    'qc-operadores-ex17': () => re(G.Z!),
    // M2 — Dirac
    'qc-dirac-ex2': () => Q.inner(Q.KET.zero, Q.KET.one).re,
    'qc-dirac-ex4': () => Q.inner(Q.KET.zero, vec(0.6, [0, 0.8])).re,
    'qc-dirac-ex5': () => re(Q.outer(Q.KET.zero, Q.KET.one)),
    'qc-dirac-ex6': () => re(Q.outer(Q.KET.one, Q.KET.one)),
    'qc-dirac-ex8': () => Q.probs(vec(0.6, 0.8))[1]!,
    'qc-dirac-ex9': () => Q.probs(vec(S, [0, S]))[1]!,
    'qc-dirac-ex11': () => Q.probAgainst(plus, Q.KET.zero),
    'qc-dirac-ex12': () => Math.cos(Math.PI / 3) ** 2,
    'qc-dirac-ex13': () => re(Q.outer(plus, plus)),
    'qc-dirac-ex15': () => Q.expectation(Q.outer(Q.KET.zero, Q.KET.zero), vec(0.6, 0.8)),
    // M3 — qubit
    'qc-qubit-ex3': () => Q.bloch(Q.fromBloch(1, 1)).length - 1,
    'qc-qubit-ex4': () => Q.probs(Q.fromBloch(Math.PI / 2, 1.234))[0]!,
    'qc-qubit-ex7': () => Q.probAgainst(plus, plus),
    'qc-qubit-ex8': () => (1 + 0.5) / 2,
    'qc-qubit-ex9': () => Q.probAgainst(plus, Q.KET.plusI),
    'qc-qubit-ex11': () => Q.bloch(Q.KET.minusI),
    'qc-qubit-ex12': () => (Math.acos(Math.sqrt(3) / 2) * 2 * 180) / Math.PI,
    // M4 — vários qubits
    'qc-multiqubit-ex1': () => Q.kronV(vec(1, 1), vec(1, -1)).map((x) => x.re),
    'qc-multiqubit-ex3': () => Q.basis('000').length,
    'qc-multiqubit-ex4': () => pOf(bell(), 0),
    'qc-multiqubit-ex6': () => re(Q.kronM(G.Z!, G.I!)),
    'qc-multiqubit-ex7': () => re(Q.kronM(G.X!, G.I!)),
    'qc-multiqubit-ex10': () => Q.det2(Q.coeffMatrix2(bell())).re,
    // M5 — portas
    'qc-portas1-ex2': () => Q.matVec(G.Z!, vec(0.6, 0.8)).map((x) => x.re),
    'qc-portas1-ex3': () => Q.matVec(G.H!, Q.matVec(G.H!, Q.KET.zero)).map((x) => x.re),
    'qc-portas1-ex8': () => Q.matMul(G.S!, G.S!)[1]![1]!.re,
    'qc-portas1-ex11': () => [0, 90, 180, 270].find((deg) => Q.equalUpToPhase(Q.matVec(Q.Ry((deg * Math.PI) / 180), Q.KET.zero), Q.KET.one))!,
    'qc-portas1-ex12': () => Q.probs(Q.matVec(Q.Rz(Math.PI / 3), Q.KET.zero))[0]!,
    'qc-portas1-ex16': () => re(Q.mScale(G.H!, c(Math.SQRT2))),
    'qc-portas2-ex1': () => Q.matVec(G.CNOT!, ket('10')).map((x) => x.re),
    'qc-portas2-ex3': () => re(G.CNOT!),
    'qc-portas2-ex7': () => G.TOFFOLI!.length,
    'qc-portas2-ex8': () => Q.matVec(G.TOFFOLI!, ket('111')).findIndex((x) => x.re === 1) % 2,
    'qc-portas2-ex11': () => Q.runCircuit(ket('00'), [step('H', 0), step('H', 1), step('CZ', 0, 1)])[3]!.re,
    // M6 — circuitos
    'qc-circuitos-ex1': () => re(Q.matMul(G.Z!, G.X!)),
    'qc-circuitos-ex5': () => Q.runCircuit(ket('00'), [step('X', 0)]).map((x) => x.re),
    'qc-circuitos-ex6': () => re(Q.kronM(G.X!, G.Z!)),
    'qc-circuitos-ex9': () => pOf(Q.runCircuit(ket('00'), [step('H', 0), step('H', 1)]), 3),
    'qc-circuitos-ex10': () => pOf(bell(), 1),
    'qc-circuitos-ex11': () => 1000 * pOf(bell(), 0),
    'qc-circuitos-ex12': () => Q.probs(Q.runCircuit(Q.KET.zero, [step('H', 0), step('S', 0), step('H', 0)]))[1]!,
    // M7 — algoritmos
    'qc-algoritmos1-ex2': () => 2 ** (3 - 1) + 1,
    'qc-algoritmos1-ex5': () => [4, 2, 1].map((x) => popcount(x & 0b101) % 2),
    'qc-algoritmos1-ex6': () => Array.from({ length: 8 }, (_, i) => 1 << i).length, // consultas com x = e_i, uma por bit
    'qc-algoritmos1-ex8': () => Q.matVec(Q.phaseOracle(2, 3), Q.uniform(2))[3]!.re,
    'qc-algoritmos1-ex9': () => Q.matVec(Q.phaseOracle(2, 3), Q.uniform(2)).reduce((s, x) => s + x.re, 0) / 4,
    'qc-algoritmos1-ex10': () => Q.groverStep(Q.uniform(2), 2, 3)[3]!.re,
    'qc-algoritmos1-ex11': () => Q.groverIterations(4),
    'qc-algoritmos2-ex2': () => Q.probs(Q.matVec(Q.qft(4), ket('00')))[3]!,
    'qc-algoritmos2-ex3': () => Q.cMul(c(0, 1), c(0, 1)).re,
    'qc-algoritmos2-ex4': () => Q.qft(4)[1]![2]!.re,
    'qc-algoritmos2-ex5': () => Q.probs(Q.matVec(Q.qft(4), vec(S, 0, S, 0)))[1]!,
    'qc-algoritmos2-ex7': () => Q.modOrder(2, 7),
    'qc-algoritmos2-ex8': () => Q.gcdInt(2 ** (Q.modOrder(2, 15) / 2) - 1, 15),
    'qc-algoritmos2-ex12': () => Math.log2(teleportOutcomes().psi.length * 2),
    'qc-algoritmos2-ex13': () => teleportOutcomes().prob(1, 1),
    // M8 — densidade e erros
    'qc-densidade-ex1': () => re(Q.density(Q.KET.zero)),
    'qc-densidade-ex2': () => re(Q.mixture([[0.5, Q.KET.zero], [0.5, Q.KET.one]])),
    'qc-densidade-ex3': () => Q.trace(Q.mixture([[0.3, Q.KET.zero], [0.7, plus]])).re,
    'qc-densidade-ex4': () => Q.mixture([[0.75, Q.KET.zero], [0.25, Q.KET.one]])[0]![0]!.re,
    'qc-densidade-ex5': () => Q.purity(Q.mixture([[0.5, Q.KET.zero], [0.5, Q.KET.one]])),
    'qc-densidade-ex6': () => Q.purity(Q.density(Q.fromBloch(1.1, 0.4))),
    'qc-densidade-ex11': () => Q.purity(Q.partialTrace2(Q.density(bell()), 1)),
    'qc-densidade-ex12': () => re(Q.partialTrace2(Q.density(Q.normalize(vec(1, 1, 0, 0))), 1)),
    'qc-densidade-ex14': () => Math.hypot(...Q.bloch2(Q.mixture([[0.5, Q.KET.zero], [0.5, Q.KET.one]]))),
    'qc-erros-ex2': () => re(dephase(Q.density(plus))),
    'qc-erros-ex3': () => bitFlip(Q.density(Q.KET.zero), 0.25)[1]![1]!.re,
    'qc-erros-ex4': () => Q.purity(phaseFlip(Q.density(plus), 0.5)),
    'qc-erros-ex10': () => 3 * 0.1 ** 2 * 0.9 + 0.1 ** 3,
    'qc-erros-ex13': () => Math.floor((5 - 1) / 2),
    'qc-erros-ex14': () => 3 * 3,
  });

  it('toda resposta escrita (número/vetor/matriz) do curso tem conferência independente acima', () => {
    const missing = [...byId.values()].filter((e) => 'answer' in e && !verifiedIds.has(e.id)).map((e) => e.id);
    expect(missing).toEqual([]);
  });
});

describe('Quantum — fatos citados nos cartões e explicações', () => {
  it('Bell, Born e correlações', () => {
    const b = bell();
    expect(Q.vEq(b, vec(Q.S2, 0, 0, Q.S2))).toBe(true);
    expect(Q.isSeparable2(b)).toBe(false);
    expect(near(Q.concurrence(b), 1)).toBe(true);
    expect(near(Q.probQubit(b, 0, 1), 0.5)).toBe(true);
  });
  it('separabilidade: exercício de associação e o estado com sinal −', () => {
    expect(Q.isSeparable2(Q.normalize(vec(1, 1, 0, 0)))).toBe(true);
    expect(Q.isSeparable2(vec(0.5, 0.5, 0.5, 0.5))).toBe(true);
    expect(Q.isSeparable2(Q.normalize(vec(0, 1, 1, 0)))).toBe(false);
    expect(Q.isSeparable2(vec(0.5, 0.5, 0.5, -0.5))).toBe(false);
    expect(near(Q.det2(Q.coeffMatrix2(vec(0.5, 0.5, 0.5, -0.5))).re, -0.5)).toBe(true);
    expect(near(Q.det2(Q.coeffMatrix2(Q.normalize(vec(0, 1, 1, 0)))).re, -0.5)).toBe(true);
    expect(Q.vEq(Q.runCircuit(ket('00'), [step('H', 0), step('H', 1), step('CZ', 0, 1)]), vec(0.5, 0.5, 0.5, -0.5))).toBe(true);
  });
  it('CNOT em superposição cria Bell; com entrada da base não emaranha; SWAP; Toffoli computa o AND', () => {
    expect(Q.vEq(Q.matVec(G.CNOT!, Q.kronV(plus, Q.KET.zero)), bell())).toBe(true);
    expect(Q.isSeparable2(Q.matVec(G.CNOT!, ket('10')))).toBe(true);
    expect(Q.vEq(Q.matVec(G.SWAP!, Q.kronV(plus, Q.KET.zero)), Q.kronV(Q.KET.zero, plus))).toBe(true);
    for (const a of [0, 1]) for (const b of [0, 1]) expect(Q.matVec(G.TOFFOLI!, ket(`${a}${b}0`)).findIndex((x) => x.re === 1) & 1, `AND ${a}${b}`).toBe(a & b);
  });
  it('porta a porta: Z|+⟩=|−⟩, H|0⟩=|+⟩, XH vs HX, Y|0⟩=i|1⟩, HZH|0⟩=|1⟩, S|+⟩=|+i⟩', () => {
    expect(Q.vEq(Q.matVec(G.Z!, plus), Q.KET.minus)).toBe(true);
    expect(Q.vEq(Q.matVec(G.H!, Q.KET.zero), plus)).toBe(true);
    expect(Q.vEq(Q.runCircuit(Q.KET.zero, [step('X', 0), step('H', 0)]), Q.KET.minus)).toBe(true); // “X depois H” = HX
    expect(Q.vEq(Q.runCircuit(Q.KET.zero, [step('H', 0), step('X', 0)]), plus)).toBe(true); // “H depois X” = XH
    expect(Q.vEq(Q.matVec(G.Y!, Q.KET.zero), vec(0, [0, 1]))).toBe(true);
    expect(Q.vEq(Q.runCircuit(Q.KET.zero, [step('H', 0), step('Z', 0), step('H', 0)]), Q.KET.one)).toBe(true);
    expect(Q.vEq(Q.matVec(G.S!, plus), Q.KET.plusI)).toBe(true);
    expect(Q.vEq(Q.matVec(G.H!, Q.KET.one), Q.KET.minus)).toBe(true);
  });
  it('Bloch: estados notáveis nos eixos; P(0)=(1+z)/2; P(+)=(1+x)/2; ortogonais = antípodas', () => {
    const axes: [Q.Vec, number[]][] = [[Q.KET.zero, [0, 0, 1]], [Q.KET.one, [0, 0, -1]], [Q.KET.plus, [1, 0, 0]], [Q.KET.minus, [-1, 0, 0]], [Q.KET.plusI, [0, 1, 0]], [Q.KET.minusI, [0, -1, 0]]];
    for (const [k, p] of axes) Q.bloch(k).forEach((x, i) => expect(near(x, p[i]!), 'eixo').toBe(true));
    const psi = Q.fromBloch(1.1, 0.7);
    const [x, , z] = Q.bloch(psi);
    expect(near(Q.probs(psi)[0]!, (1 + z) / 2)).toBe(true);
    expect(near(Q.probAgainst(plus, psi), (1 + x) / 2)).toBe(true);
    expect(near(Q.inner(Q.KET.plus, Q.KET.minus).re, 0)).toBe(true);
  });
  it('fase global não muda probabilidades; fase relativa distingue |+⟩ de |−⟩ na base X', () => {
    const phased = Q.vScale(plus, Q.cExp(0.9));
    expect(Q.probs(phased).every((p, i) => near(p, Q.probs(plus)[i]!))).toBe(true);
    expect(Q.equalUpToPhase(phased, plus)).toBe(true);
    expect(Q.equalUpToPhase(Q.KET.minus, plus)).toBe(false);
    expect(near(Q.probs(Q.KET.minus)[0]!, Q.probs(plus)[0]!)).toBe(true);
    expect(near(Q.probAgainst(plus, Q.KET.minus), 0)).toBe(true);
  });
  it('hermitiana/unitária: exercício de associação, adjunto, autovalores', () => {
    const cases: [Q.Mat, boolean, boolean][] = [[G.X!, true, true], [mat([[1, 0], [0, 2]]), true, false], [mat([[0, -1], [1, 0]]), false, true], [mat([[1, 1], [0, 1]]), false, false]];
    for (const [m, h, u] of cases) {
      expect(Q.isHermitian(m)).toBe(h);
      expect(Q.isUnitary(m)).toBe(u);
    }
    expect(Q.det2(mat([[1, 1], [0, 1]])).re).toBe(1);
    expect(Q.eig2(G.X!).map((x) => x.re).sort((a, b) => a - b)).toEqual([-1, 1]);
    expect(Q.mEq(Q.dagger(mat([[1, [0, 1]], [2, 3]])), mat([[1, 2], [[0, -1], 3]]))).toBe(true);
    for (const lam of Q.eig2(Q.matMul(G.S!, G.H!))) expect(near(Q.cAbs(lam), 1)).toBe(true);
    for (const lam of Q.eig2(G.Y!)) expect(near(lam.im, 0)).toBe(true);
  });
  it('base ortonormal rotacionada (3/5, 4/5) e produto interno com conjugação', () => {
    const e1 = vec(0.6, 0.8);
    const e2 = vec(-0.8, 0.6);
    expect(near(Q.inner(e1, e2).re, 0) && near(Q.norm(e1), 1) && near(Q.norm(e2), 1)).toBe(true);
    expect(Q.vEq(Q.vAdd(Q.vScale(e1, c(0.6)), Q.vScale(e2, c(-0.8))), vec(1, 0))).toBe(true);
    expect(near(Q.inner(vec(1, [0, 1]), vec(1, [0, 1])).re, 2)).toBe(true);
  });
  it('Euler e fase: e^{iπ}=−1, e^{iπ/2}=i; (1+i)(2−i)=3+i; |1+i|²=2; (1+i)²=2i', () => {
    expect(Q.cEq(Q.cExp(Math.PI), c(-1))).toBe(true);
    expect(Q.cEq(Q.cExp(Math.PI / 2), c(0, 1))).toBe(true);
    expect(Q.cEq(Q.cMul(c(1, 1), c(2, -1)), c(3, 1))).toBe(true);
    expect(near(Q.cAbs2(c(1, 1)), 2)).toBe(true);
    expect(Q.cEq(Q.cMul(c(1, 1), c(1, 1)), c(0, 2))).toBe(true);
  });
  it('complexos passo a passo: potências de i, soma/subtração, módulos, produtos e giro por i', () => {
    const I = Q.I;
    expect(Q.cEq(Q.cMul(I, I), c(-1))).toBe(true);
    expect(Q.cEq(Q.cMul(Q.cMul(I, I), I), c(0, -1))).toBe(true);
    expect(Q.cEq(Q.cAdd(c(2, 3), c(1, -5)), c(3, -2))).toBe(true);
    expect(Q.cEq(Q.cSub(c(2, 3), c(1, -5)), c(1, 8))).toBe(true);
    expect(Q.cEq(Q.cAdd(c(4, 1), c(2, 3)), c(6, 4))).toBe(true);
    expect(Q.cEq(Q.cSub(c(5, -2), c(3, 4)), c(2, -6))).toBe(true);
    expect(near(Q.cAbs(c(6, 8)), 10) && near(Q.cAbs(c(3, -4)), 5) && near(Q.cAbs(c(-6, 8)), 10) && near(Q.cAbs(c(0, -2)), 2) && near(Q.cAbs(c(1, 1)), Math.SQRT2)).toBe(true);
    expect(near(Q.cAbs(c(4, -3)), Q.cAbs(c(3, 4)))).toBe(true);
    for (const [a, b] of [[c(1, 1), c(2, 2)], [c(3, 1), c(3, 2)], [c(2, 0), c(0, 3)]] as const) expect(near(Q.cAbs(a), Q.cAbs(b))).toBe(false);
    expect(Q.cEq(Q.cMul(c(2, 0), c(3, 1)), c(6, 2))).toBe(true);
    expect(Q.cEq(Q.cMul(I, c(3, 4)), c(-4, 3))).toBe(true); // (3,4) -> (-4,3): giro de 90° anti-horário
    expect(Q.cEq(Q.cMul(I, c(2, 3)), c(-3, 2))).toBe(true);
    expect(Q.cEq(Q.cMul(c(1, 2), c(3, 1)), c(1, 7))).toBe(true);
    expect(Q.cEq(Q.cMul(c(1, 1), c(2, 1)), c(1, 3))).toBe(true);
    expect(Q.cEq(Q.cMul(c(2, -1), c(1, 2)), c(4, 3))).toBe(true);
    expect(Q.cEq(Q.cMul(c(3, 4), c(3, -4)), c(25))).toBe(true);
    expect(Q.cEq(Q.cMul(c(1, 1), c(1, -1)), c(2))).toBe(true);
    expect(Q.cEq(Q.cMul(c(1, 1), c(1, 1)), c(0, 2)) && Q.cEq(Q.cMul(c(1, -1), c(1, -1)), c(0, -2))).toBe(true);
    expect(Q.cEq(Q.cMul(I, c(0, -1)), c(1))).toBe(true);
    expect(Q.cEq(Q.cMul(c(-1), c(3, 2)), c(-3, -2))).toBe(true); // × (−1) = giro de 180°
    // fórmula geral (ac−bd) + (ad+bc)i e |zw| = |z||w|
    for (const [a, b, cc, d] of [[1, 2, 3, 1], [2, -1, 1, 2], [-3, 5, 4, -2]] as const) {
      expect(Q.cEq(Q.cMul(c(a, b), c(cc, d)), c(a * cc - b * d, a * d + b * cc))).toBe(true);
      expect(near(Q.cAbs(Q.cMul(c(a, b), c(cc, d))), Q.cAbs(c(a, b)) * Q.cAbs(c(cc, d)))).toBe(true);
    }
    expect(near(Q.cAbs(c(1, 7)), Math.sqrt(5) * Math.sqrt(10))).toBe(true);
    expect(Q.cMul(c(1, 1), c(1, 1)).im).not.toBe(0); // z·z nem sempre é real
    // as duas lições de entrada vêm antes da consolidação
    expect(units[0]!.lessons.map((l) => l.id).slice(0, 3)).toEqual(['qc-complexos-2', 'qc-complexos-3', 'qc-complexos-1']);
  });
  it('rotações: Ry(θ)|0⟩=cos(θ/2)|0⟩+sin(θ/2)|1⟩; Rz só gira φ; 60° ↔ (√3/2, 1/2)', () => {
    expect(Q.vEq(Q.matVec(Q.Ry(1.3), Q.KET.zero), vec(Math.cos(0.65), Math.sin(0.65)))).toBe(true);
    const psi = Q.fromBloch(1.0, 0.5);
    const after = Q.bloch(Q.matVec(Q.Rz(0.8), psi));
    expect(near(after[2]!, Q.bloch(psi)[2]!)).toBe(true);
    expect(near(Math.atan2(after[1]!, after[0]!), 0.5 + 0.8)).toBe(true);
    expect(Q.vEq(Q.fromBloch(Math.PI / 3, 0), vec(Math.sqrt(3) / 2, 0.5))).toBe(true);
  });
  it('Deutsch-Jozsa (n=1,2,3): constante ⇒ 0…0; balanceada ⇒ nunca 0…0', () => {
    for (const n of [1, 2, 3]) {
      expect(near(dj(n, () => 0, 0), 1)).toBe(true);
      expect(near(dj(n, () => 1, 0), 1)).toBe(true);
      expect(near(dj(n, (x) => x & 1, 0), 0)).toBe(true);
      expect(near(dj(n, (x) => (x >> (n - 1)) & 1, 0), 0)).toBe(true);
    }
  });
  it('Bernstein-Vazirani (n=3, s=101): a medição devolve s com probabilidade 1', () => {
    const s = 0b101;
    expect(near(dj(3, (x) => popcount(x & s) % 2, s), 1)).toBe(true);
  });
  it('Grover: N=4 resolve em 1 passo para qualquer marcado; N=16: 3 passos ótimos (P>0,96); passar do ponto reduz P', () => {
    for (let w = 0; w < 4; w++) expect(near(pOf(Q.groverStep(Q.uniform(2), 2, w), w), 1)).toBe(true);
    let st = Q.uniform(4);
    const p: number[] = [];
    for (let k = 1; k <= 6; k++) {
      st = Q.groverStep(st, 4, 5);
      p.push(pOf(st, 5));
    }
    expect(p[2]!).toBeGreaterThan(0.96);
    expect(p[2]!).toBeGreaterThan(p[1]!);
    expect(p[5]!).toBeLessThan(p[2]!);
    for (let k = 1; k <= 6; k++) expect(near(p[k - 1]!, Math.sin((2 * k + 1) * Math.asin(0.25)) ** 2)).toBe(true);
    expect(Q.groverIterations(6)).toBe(6);
    expect(Q.vEq(Q.matVec(Q.phaseOracle(2, 3), Q.uniform(2)), vec(0.5, 0.5, 0.5, -0.5))).toBe(true);
  });
  it('QFT: F₂=H; F₄ unitária com ω=i; F₄|0⟩ uniforme; período 2 ⇒ picos em 0 e 2', () => {
    expect(Q.mEq(Q.qft(2), G.H!)).toBe(true);
    expect(Q.isUnitary(Q.qft(4))).toBe(true);
    expect(Q.isUnitary(Q.qft(8))).toBe(true);
    expect(Q.cEq(Q.qft(4)[1]![1]!, c(0, 0.5))).toBe(true);
    expect(Q.vEq(Q.matVec(Q.qft(4), ket('00')), vec(0.5, 0.5, 0.5, 0.5))).toBe(true);
    expect(Q.vEq(Q.matVec(Q.qft(4), vec(Math.SQRT1_2, 0, Math.SQRT1_2, 0)), vec(Math.SQRT1_2, 0, Math.SQRT1_2, 0))).toBe(true);
  });
  it('Shor: ordem de 2 mod 15 é 4 e fatora 15; ordem de 2 mod 7 é 3', () => {
    expect(Q.modOrder(2, 15)).toBe(4);
    expect(Q.modOrder(2, 7)).toBe(3);
    expect(Q.gcdInt(3, 15)).toBe(3);
    expect(Q.gcdInt(5, 15)).toBe(5);
  });
  it('Teletransporte: 4 resultados equiprováveis; Bob tem X^{m2} Z^{m1}|ψ⟩; corrigir (X depois Z) recupera ψ', () => {
    const t = teleportOutcomes();
    for (const m1 of [0, 1]) for (const m2 of [0, 1]) {
      expect(near(t.prob(m1, m2), 0.25), `p(${m1}${m2})`).toBe(true);
      const bobState = t.state(m1, m2);
      let expected = t.psi;
      if (m1) expected = Q.matVec(G.Z!, expected);
      if (m2) expected = Q.matVec(G.X!, expected);
      expect(Q.equalUpToPhase(bobState, expected), `Bob ${m1}${m2}`).toBe(true);
      let fixed = bobState;
      if (m2) fixed = Q.matVec(G.X!, fixed);
      if (m1) fixed = Q.matVec(G.Z!, fixed);
      expect(Q.equalUpToPhase(fixed, t.psi), `correção ${m1}${m2}`).toBe(true);
    }
    expect(Q.equalUpToPhase(Q.matVec(G.Z!, t.state(1, 0)), t.psi)).toBe(true);
  });
  it('matriz densidade: |+⟩⟨+|, ½I ≡ ½|+⟩⟨+|+½|−⟩⟨−|, pureza, Bloch ρ=½(I+r·σ), medir em X separa puro e mistura', () => {
    expect(Q.mEq(Q.density(plus), mat([[0.5, 0.5], [0.5, 0.5]]))).toBe(true);
    const half = Q.mixture([[0.5, Q.KET.zero], [0.5, Q.KET.one]]);
    expect(Q.mEq(half, Q.mixture([[0.5, Q.KET.plus], [0.5, Q.KET.minus]]))).toBe(true);
    expect(Q.mEq(half, mat([[0.5, 0], [0, 0.5]]))).toBe(true);
    expect(near(Q.purity(half), 0.5)).toBe(true);
    const rho = Q.mixture([[0.75, Q.KET.zero], [0.25, Q.KET.one]]);
    expect(near(Q.purity(rho), 5 / 8)).toBe(true);
    const [x, y, z] = Q.bloch2(rho);
    expect([x, y].map(Math.abs)).toEqual([0, 0]);
    expect(near(z, 0.5)).toBe(true);
    expect(near(Q.purity(rho), 0.5 * (1 + z * z))).toBe(true);
    expect(near(Q.expectation(G.X!, plus), 1)).toBe(true);
    expect(near(Q.trace(Q.matMul(half, G.X!)).re, 0)).toBe(true);
  });
  it('traço parcial: Bell → ½I; produto → puro; estados globais puros emaranhados dão ρ_A misto', () => {
    expect(Q.mEq(Q.partialTrace2(Q.density(bell()), 1), mat([[0.5, 0], [0, 0.5]]))).toBe(true);
    expect(Q.mEq(Q.partialTrace2(Q.density(bell()), 0), mat([[0.5, 0], [0, 0.5]]))).toBe(true);
    const prod = Q.kronV(Q.KET.zero, plus);
    expect(near(Q.purity(Q.partialTrace2(Q.density(prod), 1)), 1)).toBe(true);
    expect(Q.mEq(Q.partialTrace2(Q.density(prod), 0), Q.density(plus))).toBe(true);
    for (const v of [vec(0.5, 0.5, 0.5, -0.5), Q.normalize(vec(0, 1, 1, 0))]) expect(Q.purity(Q.partialTrace2(Q.density(v), 1))).toBeLessThan(1 - 1e-9);
  });
  it('ruído e código de repetição: síndrome, correção, falha lógica 0,028, código de fase', () => {
    expect(Q.mEq(bitFlip(Q.density(Q.KET.zero), 0.25), mat([[0.75, 0], [0, 0.25]]))).toBe(true);
    expect(Q.mEq(phaseFlip(Q.density(plus), 0.5), mat([[0.5, 0], [0, 0.5]]))).toBe(true);
    expect(Q.mEq(dephase(Q.density(plus)), mat([[0.5, 0], [0, 0.5]]))).toBe(true);
    const enc = (): Q.Vec => {
      const v = Q.basis('000').map(() => Q.ZERO);
      v[0] = c(0.6);
      v[7] = c(0, 0.8);
      return v;
    };
    const ZZ = (a: number, b: number): Q.Mat => Q.matMul(Q.applyGateMat(3, G.Z!, [a]), Q.applyGateMat(3, G.Z!, [b]));
    const table: Record<string, [number, number]> = { none: [1, 1], '0': [-1, 1], '1': [-1, -1], '2': [1, -1] };
    for (const [err, syn] of Object.entries(table)) {
      const st = err === 'none' ? enc() : Q.applyGate(enc(), G.X!, [Number(err)]);
      expect(near(Q.expectation(ZZ(0, 1), st), syn[0]), `Z1Z2 erro ${err}`).toBe(true);
      expect(near(Q.expectation(ZZ(1, 2), st), syn[1]), `Z2Z3 erro ${err}`).toBe(true);
      expect(Q.vEq(err === 'none' ? st : Q.applyGate(st, G.X!, [Number(err)]), enc())).toBe(true);
    }
    expect(near(3 * 0.01 * 0.9 + 0.001, 0.028)).toBe(true);
    expect(Q.vEq(Q.applyGate(Q.uniform(3), G.Z!, [1]), Q.kronV(Q.kronV(plus, Q.KET.minus), plus))).toBe(true);
  });
});
