import type { Unit } from '@/types/curriculum';
import { BLANK, choice, learn, lesson, match, ordering, pm, pv, r, written, $ } from '../helpers';

const F1 = [[2, 0], [0, 1]];
const F2 = [[1, 1], [0, 1]];

export const unit01: Unit = {
  id: 'ta-forward',
  title: 'Matriz forward',
  summary: 'Como escrever uma nova base em função da base antiga.',
  prerequisites: [],
  objectives: [
    'Distinguir vetor, base e componentes.',
    'Montar a matriz forward F a partir de duas bases.',
    'Ler as colunas de F como componentes dos novos vetores de base.',
  ],
  lessons: [
    lesson('ta-forward-1', 'A matriz que constrói a nova base', 'Bases, componentes e a matriz forward F.', [
      learn(
        'ta-forward-1-l1',
        'Vetores, bases e componentes',
        r`Um **vetor** é uma seta no espaço: existe independentemente de qualquer sistema de coordenadas. Para descrevê-lo com números escolhemos uma **base**. Aqui, uma base é um conjunto ordenado $B = \{\vec{e}_1, \vec{e}_2\}$, e os **componentes** de $\vec{v}$ são os números $v^1, v^2$ tais que:`,
        {
          math: [r`\vec{v} = v^1\vec{e}_1 + v^2\vec{e}_2 = \sum_{i=1}^{2} v^i\,\vec{e}_i = v^i\vec{e}_i`],
          visual: { name: 'BasisChange', props: { F: F1, v: [2, 1], interactive: false }, caption: 'O mesmo vetor, descrito em duas bases (cinza: base antiga; colorida: nova base).' },
        },
      ),
      learn(
        'ta-forward-1-l2',
        'A matriz forward F',
        r`Uma **nova base** $\tilde{B} = \{\tilde{\vec{e}}_1, \tilde{\vec{e}}_2\}$ é escrita como combinação da base antiga. Os coeficientes formam a **matriz forward** $F$: a coluna $j$ de $F$ contém os componentes de $\tilde{\vec{e}}_j$ na base antiga. Neste curso, $F^i{}_j$ tem $i$ = linha e $j$ = coluna.`,
        {
          math: [
            r`\tilde{\vec{e}}_j = \sum_i F^i{}_j\,\vec{e}_i`,
            r`\tilde{\vec{e}}_1 = 2\vec{e}_1 + 0\vec{e}_2,\quad \tilde{\vec{e}}_2 = 0\vec{e}_1 + 1\vec{e}_2 \;\Longrightarrow\; F = ${pm(F1)}`,
          ],
        },
      ),
      choice('complete', {
        id: 'ta-forward-ex1',
        d: 1,
        concepts: ['forward-matrix', 'basis'],
        prompt: 'Complete a definição da matriz forward.',
        math: r`\tilde{\vec{e}}_j = \sum_i F^i{}_j\,${BLANK}`,
        choices: [r`\vec{e}_i`, r`\tilde{\vec{e}}_i`, r`v^i`, r`\alpha_i`],
        correct: 0,
        explanation: r`A nova base é escrita como combinação dos vetores da base **antiga** $\vec{e}_i$, com coeficientes $F^i{}_j$.`,
      }),
      choice('naming', {
        id: 'ta-forward-ex2',
        d: 2,
        concepts: ['forward-matrix'],
        prompt: 'Como se chama a matriz cujas colunas são os componentes da nova base escritos na base antiga?',
        choices: ['Matriz forward', 'Matriz backward', 'Matriz métrica', 'Matriz identidade'],
        correct: 0,
        explanation: 'A matriz forward F leva a base antiga à nova. A matriz backward (inversa de F) faz o caminho de volta.',
      }),
      match({
        id: 'ta-forward-ex3',
        d: 3,
        concepts: ['forward-matrix', 'basis'],
        prompt: 'Associe cada elemento ao seu significado.',
        pairs: [
          [r`$F$`, 'Escreve a nova base na base antiga'],
          [r`$j$-ésima coluna de $F$`, r`Componentes de $\tilde{\vec{e}}_j$ na base antiga`],
          [r`$B = \{\vec{e}_1, \vec{e}_2\}$`, 'Base antiga'],
          [r`$\tilde{B} = \{\tilde{\vec{e}}_1, \tilde{\vec{e}}_2\}$`, 'Nova base'],
        ],
        explanation: 'F guarda, coluna a coluna, como cada novo vetor de base é construído a partir dos antigos.',
      }),
      choice('geometric', {
        id: 'ta-forward-ex4',
        d: 4,
        concepts: ['forward-matrix', 'basis'],
        prompt: r`Na figura, a nova base é $\tilde{\vec{e}}_1 = \vec{e}_1$ e $\tilde{\vec{e}}_2 = \vec{e}_1 + \vec{e}_2$ (um cisalhamento). Qual é a matriz forward?`,
        visual: { name: 'BasisChange', props: { F: F2, v: [3, 2], interactive: false } },
        choices: [$(pm(F2)), $(pm([[1, 0], [1, 1]])), $(pm([[1, 1], [1, 0]])), $(pm([[0, 1], [1, 1]]))],
        correct: 0,
        explanation: r`Coluna 1 = $(1,0)$ (componentes de $\tilde{\vec{e}}_1$) e coluna 2 = $(1,1)$ (componentes de $\tilde{\vec{e}}_2$). Cuidado: as colunas, não as linhas.`,
      }),
      written('written', {
        id: 'ta-forward-ex5',
        d: 5,
        concepts: ['forward-matrix'],
        prompt: r`Se $\tilde{\vec{e}}_1 = 2\vec{e}_1 + 1\vec{e}_2$ e $\tilde{\vec{e}}_2 = 0\vec{e}_1 + 3\vec{e}_2$, escreva a matriz forward $F$.`,
        answer: { kind: 'matrix', value: [[2, 0], [1, 3]] },
        placeholder: 'Ex.: 1 2; 3 4  (linhas separadas por ;)',
        hint: 'A primeira coluna de F são os componentes de e~1.',
        explanation: r`Colunas: $(2,1)$ e $(0,3)$, logo $F = ${pm([[2, 0], [1, 3]])}$.`,
      }),
      choice('error', {
        id: 'ta-forward-ex6',
        d: 4,
        concepts: ['forward-matrix'],
        prompt: 'Qual afirmação contém um erro conceitual?',
        choices: [
          r`As **linhas** de $F$ são os componentes dos novos vetores de base.`,
          r`As **colunas** de $F$ são os componentes dos novos vetores de base.`,
          r`Se $\tilde{\vec{e}}_j = \vec{e}_j$ para todo $j$, então $F$ é a identidade.`,
          r`$F$ tem tantas colunas quanto vetores na nova base.`,
        ],
        correct: 0,
        explanation: 'São as colunas — a j-ésima coluna descreve o j-ésimo vetor da nova base. Trocar linhas por colunas transpõe F e muda tudo.',
      }),
      written('mental', {
        id: 'ta-forward-ex7',
        d: 5,
        concepts: ['forward-matrix', 'vector-components'],
        prompt: r`Com $F = ${pm(F1)}$, um vetor tem componentes $(1,1)$ na **nova** base (isto é, $\vec{v} = \tilde{\vec{e}}_1 + \tilde{\vec{e}}_2$). Quais são seus componentes na base **antiga**? Dica: $\vec v = \tilde{\vec e}_1 + \tilde{\vec e}_2$.`,
        answer: { kind: 'vector', value: [2, 1] },
        placeholder: 'Ex.: (2, 1)',
        explanation: r`$\vec{v} = \tilde{\vec{e}}_1 + \tilde{\vec{e}}_2 = 2\vec{e}_1 + \vec{e}_2$. Em geral $v^i = F^i{}_j\,\tilde v^j$, isto é, $\vec v$ (antigo) $= F\,\tilde{\vec v}$.`,
      }),
      choice('notation', {
        id: 'ta-forward-ex8',
        d: 5,
        concepts: ['forward-matrix', 'index-notation'],
        prompt: r`Escreva $v^i = F^i{}_j\,\tilde v^j$ (convenção de Einstein) com o somatório explícito, em duas dimensões, para $i = 1$.`,
        choices: [
          r`$v^1 = F^1{}_1\,\tilde v^1 + F^1{}_2\,\tilde v^2$`,
          r`$v^1 = F^1{}_1\,\tilde v^1 + F^2{}_1\,\tilde v^2$`,
          r`$v^1 = F^1{}_1\,\tilde v^1 \cdot F^1{}_2\,\tilde v^2$`,
          r`$v^1 = F^1{}_1 + F^1{}_2$`,
        ],
        correct: 0,
        explanation: r`O índice repetido $j$ (um em cima, outro embaixo) é **mudo** e soma de 1 a 2. O índice $i$ é **livre**: fixa a equação.`,
      }),
      ordering({
        id: 'ta-forward-ex9',
        d: 6,
        concepts: ['forward-matrix'],
        prompt: 'Organize as etapas para encontrar F a partir de duas bases.',
        items: [
          r`Escrever $\tilde{\vec{e}}_1$ como combinação de $\vec{e}_1$ e $\vec{e}_2$`,
          'Colocar esses coeficientes como a 1ª coluna de F',
          r`Escrever $\tilde{\vec{e}}_2$ e colocar seus coeficientes como a 2ª coluna`,
          r`Conferir: $F$ aplicada aos componentes novos devolve os antigos`,
        ],
        explanation: 'Cada vetor da nova base produz uma coluna. A conferência final liga F à mudança de componentes.',
      }),
      written('mental', {
        id: 'ta-forward-ex10',
        d: 7,
        concepts: ['forward-matrix', 'vector-components'],
        prompt: r`Com $F = ${pm(F2)}$ e componentes novos $\tilde{\vec{v}} = ${pv([1, 2])}$, calcule os componentes antigos $\vec{v} = F\tilde{\vec{v}}$.`,
        answer: { kind: 'vector', value: [3, 2] },
        placeholder: 'Ex.: (3, 2)',
        explanation: r`$v^1 = 1\cdot 1 + 1\cdot 2 = 3$ e $v^2 = 0\cdot 1 + 1\cdot 2 = 2$. Confira: $1\,\tilde{\vec e}_1 + 2\,\tilde{\vec e}_2 = \vec e_1 + 2(\vec e_1 + \vec e_2) = 3\vec e_1 + 2\vec e_2$.`,
      }),
    ]),
  ],
};
