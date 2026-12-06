import type { Lesson } from '@/types/curriculum';
import { BLANK, choice, learn, lesson, pm, r, written } from '../../helpers';

const G = [[2, 1], [1, 1]];
const GINV = [[1, -1], [-1, 2]];

/** Milestone 2 (#30, #31, #32): subir e descer índices com métrica não ortogonal. */
export const lesson12b: Lesson = lesson('ta-raise-lower-2', 'Subir e descer com métrica não ortogonal', 'Quando vⁱ e vᵢ deixam de coincidir numericamente.', [
  learn(
    'ta-raise-lower-2-l1',
    'Mesma seta, métricas diferentes',
    r`Com $g = I$, descer o índice não muda os números: $v_i = v^i$. Com uma métrica **não diagonal**, $v_i = g_{ij}v^j$ mistura os componentes. Veja o covetor $\vec v^\flat$ para as duas métricas lado a lado, com a métrica abaixo e a sua inversa.`,
    {
      math: [
        r`g = ${pm(G)},\qquad g^{-1} = ${pm(GINV)}`,
        r`v_i = g_{ij}\,v^j,\qquad \alpha^i = g^{ij}\,\alpha_j`,
        r`g^{ik}g_{kj} = \delta^i{}_j`,
      ],
      visual: { name: 'MetricCompare', props: { g: G, v: [1, 1], interactive: true }, caption: 'Arraste v na figura da esquerda. A pilha roxa é v♭ para a métrica g.' },
    },
  ),
  choice('geometric', {
    id: 'ta-rl-ex12',
    d: 4,
    concepts: ['lowering-index', 'metric-tensor'],
    prompt: r`Na figura, $\vec v = (1,1)$. Com $g = ${pm(G)}$, os componentes de $\vec v^\flat$ são:`,
    visual: { name: 'MetricCompare', props: { g: G, v: [1, 1], interactive: false } },
    choices: [r`$(3,2)$, diferentes de $(1,1)$`, r`$(1,1)$, iguais aos de $\vec v$`, r`$(2,1)$`, r`$(1,-1)$`],
    correct: 0,
    explanation: r`$v_1 = 2\cdot1 + 1\cdot1 = 3$ e $v_2 = 1\cdot1 + 1\cdot1 = 2$. Com $g = I$ seriam $(1,1)$: a pilha roxa muda com a métrica.`,
  }),
  written('mental', {
    id: 'ta-rl-ex13',
    d: 4,
    concepts: ['lowering-index'],
    prompt: r`Com $g = ${pm(G)}$, calcule os componentes de $\vec v^\flat$ para $\vec v = (1,0)$.`,
    answer: { kind: 'vector', value: [2, 1] },
    placeholder: 'Ex.: (2, 1)',
    explanation: r`$v_i = g_{ij}v^j$ com $\vec v = \vec e_1$ é a **primeira coluna** de $g$: $(2,1)$.`,
  }),
  written('written', {
    id: 'ta-rl-ex14',
    d: 5,
    concepts: ['raising-index', 'metric-tensor'],
    prompt: r`Calcule a métrica inversa $g^{-1}$ para $g = ${pm(G)}$ (dica: $\det g = 1$).`,
    answer: { kind: 'matrix', value: GINV },
    placeholder: 'Ex.: 1 0; 0 1',
    explanation: r`Para $\begin{pmatrix}a&b\\c&d\end{pmatrix}$ a inversa é $\frac1{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$. Com $\det g = 2-1 = 1$: $g^{-1} = ${pm(GINV)}$. Confira: $g\,g^{-1} = I$.`,
  }),
  written('mental', {
    id: 'ta-rl-ex15',
    d: 5,
    concepts: ['raising-index'],
    prompt: r`Com $g^{-1} = ${pm(GINV)}$, suba o índice do covetor $\alpha = (1,0)$: calcule $\alpha^i = g^{ij}\alpha_j$.`,
    answer: { kind: 'vector', value: [1, -1] },
    placeholder: 'Ex.: (1, -1)',
    explanation: r`Com $\alpha = \varepsilon^1$, $\alpha^i$ é a primeira coluna de $g^{-1}$: $(1,-1)$. Confira descendo: $g(1,-1) = (2-1,\,1-1) = (1,0)$.`,
  }),
  choice('error', {
    id: 'ta-rl-ex16',
    d: 5,
    concepts: ['lowering-index', 'metric-tensor'],
    prompt: 'Qual afirmação contém um erro?',
    choices: [
      r`Qualquer que seja a métrica, $v_i = v^i$ numericamente.`,
      r`Com $g = I$, $v_i = v^i$ numericamente.`,
      r`Descer e depois subir o índice devolve o vetor original.`,
      r`$v_iv^i = g_{ij}v^iv^j$.`,
    ],
    correct: 0,
    explanation: r`A igualdade numérica só vale para $g = I$ (base ortonormal). Em geral $v_i = g_{ij}v^j$ mistura os componentes, e mesmo assim $v^\flat$ e $\vec v$ continuam objetos de espaços diferentes.`,
  }),
  written('mental', {
    id: 'ta-rl-ex17',
    d: 5,
    concepts: ['lowering-index', 'arc-length'],
    prompt: r`Com $g = ${pm(G)}$ e $\vec v = (1,1)$, calcule $v_iv^i = g(\vec v,\vec v)$.`,
    answer: { kind: 'number', value: 5 },
    placeholder: 'Ex.: 5',
    explanation: r`$v_i = (3,2)$ e $v_iv^i = 3\cdot1 + 2\cdot1 = 5$, o comprimento ao quadrado.`,
  }),
  choice('notation', {
    id: 'ta-rl-ex18',
    d: 5,
    concepts: ['lowering-index', 'index-notation'],
    prompt: r`Expanda $v_1 = g_{1j}\,v^j$ em 2D.`,
    choices: [r`$v_1 = g_{11}v^1 + g_{12}v^2$`, r`$v_1 = g_{11}v^1 + g_{22}v^2$`, r`$v_1 = g_{11}v^1\cdot g_{12}v^2$`, r`$v_1 = g_{11}v^1 + g_{21}v^2\cdot v^1$`],
    correct: 0,
    explanation: r`$1$ é fixo (livre) e $j$ é mudo: soma sobre $j = 1,2$. É a primeira linha de $g$ vezes $\vec v$.`,
  }),
  choice('notation', {
    id: 'ta-rl-ex19',
    d: 5,
    concepts: ['raising-index', 'index-notation'],
    prompt: r`Em $\alpha^i = g^{ij}\,\alpha_j$, qual é o índice mudo e qual é o livre? Quais posições ele ocupa?`,
    choices: [
      r`$j$ é mudo (repetido, somado); $i$ é livre.`,
      r`$i$ é mudo; $j$ é livre.`,
      r`Ambos mudos.`,
      r`Ambos livres.`,
    ],
    correct: 0,
    explanation: r`$j$ aparece duas vezes ($g^{ij}$ e $\alpha_j$) e é somado; $i$ aparece uma vez em cada lado da igualdade e é livre. O resultado $\alpha^i$ é um vetor.`,
  }),
  choice('complete', {
    id: 'ta-rl-ex20',
    d: 4,
    concepts: ['raising-index', 'lowering-index'],
    prompt: 'Complete a relação entre a métrica e sua inversa.',
    math: r`g^{ik}\,g_{kj} = ${BLANK}`,
    choices: [r`\delta^i{}_j`, r`g^{ij}`, r`g_{ij}`, r`0`],
    correct: 0,
    explanation: r`É a versão em índices de $g^{-1}g = I$: descer e subir se desfazem.`,
  }),
]);
