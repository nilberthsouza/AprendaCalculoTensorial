import type { Lesson } from '@/types/curriculum';
import { BLANK, choice, learn, lesson, ordering, pm, r, written } from '../../helpers';

const A = [[1, 1], [0, 1]];
const B = [[1, 0], [0, 2]];

/** Milestone 2 (#31, #32): Kronecker em contas de cabeça, traço, regra mista e achatamento de índices. */
export const lesson10b: Lesson = lesson('ta-kronecker-2', 'Kronecker: contas e achatamento', 'Blocos, traço, regra mista e a numeração dos índices.', [
  learn(
    'ta-kronecker-2-l1',
    'Kronecker em índices',
    r`Em índices, $(A\otimes B)^{ik}{}_{jl} = A^i{}_j\,B^k{}_l$: nenhum índice é mudo, todos são livres (dois em cima, dois embaixo). Para virar uma matriz achatamos os pares: a linha é o par $(i,k)$ e a coluna o par $(j,l)$, na ordem $(1,1),(1,2),(2,1),(2,2)$. Por isso o bloco $(i,j)$ da matriz é $A^i{}_j B$.`,
    { math: [r`A = ${pm(A)},\; B = ${pm(B)} \;\Longrightarrow\; A\otimes B = ${pm([[1, 0, 1, 0], [0, 2, 0, 2], [0, 0, 1, 0], [0, 0, 0, 2]])}`] },
  ),
  written('written', {
    id: 'ta-kr-ex12',
    d: 4,
    concepts: ['kronecker'],
    prompt: r`Calcule $A\otimes B$ para $A = ${pm(A)}$ e $B = ${pm(B)}$ (matriz $4\times4$).`,
    answer: { kind: 'matrix', value: [[1, 0, 1, 0], [0, 2, 0, 2], [0, 0, 1, 0], [0, 0, 0, 2]] },
    placeholder: 'Ex.: 1 0 0 0; 0 1 0 0; 0 0 1 0; 0 0 0 1',
    explanation: r`Blocos: $a_{11}B = B$, $a_{12}B = B$, $a_{21}B = 0$, $a_{22}B = B$. Logo $A\otimes B = ${pm([[1, 0, 1, 0], [0, 2, 0, 2], [0, 0, 1, 0], [0, 0, 0, 2]])}$.`,
  }),
  written('mental', {
    id: 'ta-kr-ex13',
    d: 3,
    concepts: ['kronecker'],
    prompt: r`$A$ é $2\times3$ e $B$ é $3\times2$. Quantas linhas tem $A\otimes B$?`,
    answer: { kind: 'number', value: 6 },
    placeholder: 'Ex.: 6',
    explanation: r`$m\times n$ com $p\times q$ dá $mp\times nq$: aqui $(2\cdot3)\times(3\cdot2) = 6\times6$.`,
  }),
  written('mental', {
    id: 'ta-kr-ex14',
    d: 5,
    concepts: ['kronecker'],
    prompt: r`Para $A = \begin{pmatrix}1 & 1 \\ 0 & 1\end{pmatrix}$ e $B = \begin{pmatrix}1 & 0 \\ 0 & 2\end{pmatrix}$, quanto vale o traço de $A\otimes B$? (dica: $\operatorname{tr}(A\otimes B) = \operatorname{tr}A\cdot\operatorname{tr}B$)`,
    answer: { kind: 'number', value: 6 },
    placeholder: 'Ex.: 6',
    explanation: r`$\operatorname{tr}A = 2$, $\operatorname{tr}B = 3$, logo $6$. Direto: a diagonal de $A\otimes B$ é $(1,2,1,2)$, soma $6$.`,
  }),
  choice('error', {
    id: 'ta-kr-ex15',
    d: 4,
    concepts: ['kronecker'],
    prompt: 'Qual afirmação contém um erro?',
    choices: [
      r`$A\otimes B = B\otimes A$ sempre.`,
      r`$A\otimes B$ tem $mp$ linhas e $nq$ colunas.`,
      r`Cada bloco de $A\otimes B$ é um múltiplo de $B$.`,
      r`$A\otimes B$ e $B\otimes A$ têm as mesmas entradas, em posições diferentes.`,
    ],
    correct: 0,
    explanation: r`Em geral $A\otimes B \neq B\otimes A$ (diferem por uma permutação de linhas e colunas). Compare os blocos: em $B\otimes A$ eles seriam múltiplos de $A$.`,
  }),
  choice('complete', {
    id: 'ta-kr-ex16',
    d: 4,
    concepts: ['kronecker', 'tensor-product'],
    prompt: 'Complete a regra do produto misto.',
    math: r`(A\otimes B)(\vec v\otimes\vec w) = ${BLANK}`,
    choices: [r`(A\vec v)\otimes(B\vec w)`, r`(B\vec v)\otimes(A\vec w)`, r`(A\vec w)\otimes(B\vec v)`, r`A\vec v + B\vec w`],
    correct: 0,
    explanation: r`Cada fator age no seu vetor: $A$ em $\vec v$ e $B$ em $\vec w$, preservando a ordem.`,
  }),
  written('mental', {
    id: 'ta-kr-ex17',
    d: 6,
    concepts: ['kronecker', 'tensor-product'],
    prompt: r`Seja $A = \operatorname{diag}(2,1)$, $B = \operatorname{diag}(1,3)$ e $\vec v = \vec w = (1,1)$. Calcule $(A\otimes B)(\vec v\otimes\vec w)$ como vetor achatado, na ordem $(1,1),(1,2),(2,1),(2,2)$.`,
    answer: { kind: 'vector', value: [2, 6, 1, 3] },
    placeholder: 'Ex.: (2, 6, 1, 3)',
    explanation: r`$A\vec v = (2,1)$ e $B\vec w = (1,3)$. Achatado: $(2\cdot1,\ 2\cdot3,\ 1\cdot1,\ 1\cdot3) = (2,6,1,3)$.`,
  }),
  choice('notation', {
    id: 'ta-kr-ex18',
    d: 5,
    concepts: ['kronecker', 'index-notation'],
    prompt: r`Qual é a entrada de $A\otimes B$ em índices?`,
    choices: [
      r`$(A\otimes B)^{ik}{}_{jl} = A^i{}_j\,B^k{}_l$`,
      r`$(A\otimes B)^{ik}{}_{jl} = A^i{}_k\,B^k{}_l$`,
      r`$(A\otimes B)^{ik}{}_{jl} = A^i{}_l\,B^k{}_j$`,
      r`$(A\otimes B)^{i}{}_{j} = A^i{}_k\,B^k{}_j$`,
    ],
    correct: 0,
    explanation: r`Os quatro índices são livres (nenhuma soma). A última opção, com $k$ repetido, é o **produto de matrizes** $AB$, outra operação.`,
  }),
  choice('notation', {
    id: 'ta-kr-ex19',
    d: 5,
    concepts: ['kronecker', 'index-notation'],
    prompt: r`Ao achatar os índices de $A\otimes B$ (ambos $2\times2$), em qual **linha** da matriz $4\times4$ cai o par $(i,k) = (2,1)$? (ordem: $(1,1),(1,2),(2,1),(2,2)$)`,
    choices: ['Linha 1', 'Linha 2', 'Linha 3', 'Linha 4'],
    correct: 2,
    explanation: r`A ordem é $(1,1)\to1$, $(1,2)\to2$, $(2,1)\to3$, $(2,2)\to4$. A fórmula é linha $= 2(i-1) + k$: $2\cdot1 + 1 = 3$.`,
  }),
  ordering({
    id: 'ta-kr-ex20',
    d: 5,
    concepts: ['kronecker'],
    prompt: r`Organize os passos para montar $A\otimes B$.`,
    items: [
      r`Tomar a entrada $a_{11}$ de $A$ e formar o bloco $a_{11}B$`,
      r`Colocar o bloco na posição $(1,1)$ da grade de blocos`,
      r`Repetir para cada entrada $a_{ij}$, no bloco $(i,j)$`,
      r`Conferir que a matriz montada ficou $mp\times nq$`,
    ],
    explanation: r`A grade de blocos tem o formato de $A$; cada bloco tem o formato de $B$.`,
  }),
]);
