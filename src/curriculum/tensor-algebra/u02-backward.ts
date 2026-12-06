import type { Unit } from '@/types/curriculum';
import { BLANK, choice, learn, lesson, match, ordering, pm, pv, r, written, $ } from '../helpers';

const F = [[1, 1], [0, 1]];
const Finv = [[1, -1], [0, 1]];

export const unit02: Unit = {
  id: 'ta-backward',
  title: 'Matriz backward',
  summary: 'O caminho de volta: a inversa de F e a nova descrição dos componentes.',
  prerequisites: ['ta-forward'],
  objectives: [
    'Reconhecer a matriz backward como a inversa da forward.',
    'Calcular componentes na nova base usando F⁻¹.',
    'Explicar por que F e F⁻¹ não são conceitos independentes.',
  ],
  lessons: [
    lesson('ta-backward-1', 'Ir e voltar entre bases', 'A backward é a inversa da forward.', [
      learn(
        'ta-backward-1-l1',
        'A volta: matriz backward',
        r`Se $F$ escreve a nova base na antiga, existe um caminho de volta: escrever a **base antiga** em função da nova. Esses coeficientes formam a **matriz backward**. Como desfazer uma troca de base é exatamente inverter $F$, a matriz backward é $F^{-1}$ — não é um objeto independente.`,
        {
          math: [
            r`\vec{e}_j = \sum_i (F^{-1})^i{}_j\,\tilde{\vec{e}}_i`,
            r`F\,F^{-1} = F^{-1}F = I`,
          ],
          visual: { name: 'BasisChange', props: { F, v: [3, 2], interactive: false } },
        },
      ),
      learn(
        'ta-backward-1-l2',
        'Componentes na nova base',
        r`Como $\vec v = v^i\vec e_i$ e cada $\vec e_i$ se reescreve com $F^{-1}$, os componentes **na nova base** são obtidos com a backward. Em notação de índices e em matrizes:`,
        {
          math: [r`\tilde v^i = (F^{-1})^i{}_j\,v^j \qquad\Longleftrightarrow\qquad \tilde{\vec v} = F^{-1}\vec v`, r`${pm(Finv)}${pv([3, 2])} = ${pv([1, 2])}`],
        },
      ),
      choice('complete', {
        id: 'ta-backward-ex1',
        d: 1,
        concepts: ['backward-matrix', 'component-transform'],
        prompt: 'Complete: como obter os componentes na nova base?',
        math: r`\tilde{\vec{v}} = ${BLANK}\,\vec{v}`,
        choices: [r`F^{-1}`, r`F`, r`F^{T}`, r`I`],
        correct: 0,
        explanation: r`Os componentes na nova base usam a inversa de $F$ (a backward).`,
      }),
      choice('pattern', {
        id: 'ta-backward-ex2',
        d: 2,
        concepts: ['backward-matrix', 'inverse-relation'],
        prompt: 'Qual expressão relaciona a matriz forward e a backward?',
        choices: [r`$F\,F^{-1} = I$`, r`$F\,F^{-1} = F$`, r`$F + F^{-1} = I$`, r`$F^{-1} = F^{T}$ sempre`],
        correct: 0,
        explanation: 'A backward desfaz a forward: o produto é a identidade. (F⁻¹ = Fᵀ vale só em casos especiais, como rotações.)',
      }),
      choice('naming', {
        id: 'ta-backward-ex3',
        d: 2,
        concepts: ['backward-matrix'],
        prompt: r`Como se chama $F^{-1}$ no contexto de troca de base?`,
        choices: ['Matriz backward', 'Matriz forward', 'Tensor métrico', 'Covetor'],
        correct: 0,
        explanation: 'F⁻¹ é a matriz backward.',
      }),
      written('mental', {
        id: 'ta-backward-ex4',
        d: 5,
        concepts: ['backward-matrix', 'inverse-relation'],
        prompt: r`Calcule a matriz backward de $F = ${pm([[2, 0], [0, 1]])}$ (a nova base tem o primeiro vetor com o dobro do comprimento).`,
        answer: { kind: 'matrix', value: [[0.5, 0], [0, 1]] },
        placeholder: 'Ex.: 1/2 0; 0 1',
        explanation: r`Inverter uma matriz diagonal inverte cada entrada: $F^{-1} = ${pm([[r`\tfrac12`, 0], [0, 1]])}$.`,
      }),
      written('mental', {
        id: 'ta-backward-ex5',
        d: 5,
        concepts: ['backward-matrix', 'component-transform'],
        prompt: r`Com $F = ${pm(F)}$ (portanto $F^{-1} = ${pm(Finv)}$) e $\vec{v} = ${pv([3, 2])}$ na base antiga, quais são os componentes $\tilde{\vec{v}}$ na nova base?`,
        answer: { kind: 'vector', value: [1, 2] },
        placeholder: 'Ex.: (1, 2)',
        explanation: r`$\tilde v^1 = 1\cdot 3 + (-1)\cdot 2 = 1$ e $\tilde v^2 = 0\cdot 3 + 1\cdot 2 = 2$. Confira: $\tilde{\vec e}_1 + 2\tilde{\vec e}_2 = \vec e_1 + 2(\vec e_1+\vec e_2) = 3\vec e_1 + 2\vec e_2$ ✓.`,
      }),
      choice('error', {
        id: 'ta-backward-ex6',
        d: 4,
        concepts: ['backward-matrix', 'component-transform'],
        prompt: 'Qual equação contém um erro?',
        choices: [
          r`$\tilde{\vec v} = F\,\vec v$  (componentes antigos → novos)`,
          r`$\vec v = F\,\tilde{\vec v}$  (componentes novos → antigos)`,
          r`$\tilde{\vec v} = F^{-1}\vec v$`,
          r`$F^{-1}F = I$`,
        ],
        correct: 0,
        explanation: r`Para ir dos componentes antigos aos novos usa-se $F^{-1}$, não $F$. A forma correta é $\tilde{\vec v} = F^{-1}\vec v$.`,
      }),
      choice('geometric', {
        id: 'ta-backward-ex7',
        d: 4,
        concepts: ['backward-matrix', 'component-transform'],
        prompt: r`Na figura, os vetores da nova base são o **dobro** dos antigos ($F = 2I$). O vetor $\vec{v}$ (fixo no plano) tem componentes $(2,2)$ na base antiga. Quais são os componentes na nova base?`,
        visual: { name: 'BasisChange', props: { F: [[2, 0], [0, 2]], v: [2, 2], interactive: false } },
        choices: [r`$(1,1)$`, r`$(4,4)$`, r`$(2,2)$`, r`$(0,0)$`],
        correct: 0,
        explanation: 'Régua maior → menos réguas para cobrir o mesmo vetor: os componentes encolhem pela metade (F⁻¹ = ½ I).',
      }),
      match({
        id: 'ta-backward-ex8',
        d: 3,
        concepts: ['backward-matrix', 'forward-matrix', 'component-transform'],
        prompt: 'Associe cada relação à sua fórmula.',
        pairs: [
          [r`Nova base em função da antiga`, r`$\tilde{\vec e}_j = F^i{}_j\,\vec e_i$`],
          [r`Base antiga em função da nova`, r`$\vec e_j = (F^{-1})^i{}_j\,\tilde{\vec e}_i$`],
          [r`Componentes antigos → novos`, r`$\tilde v^i = (F^{-1})^i{}_j\,v^j$`],
          [r`Componentes novos → antigos`, r`$v^i = F^i{}_j\,\tilde v^j$`],
        ],
        explanation: 'A base e os componentes transformam em sentidos opostos — por isso usam F e F⁻¹ de forma “cruzada”.',
      }),
      ordering({
        id: 'ta-backward-ex9',
        d: 6,
        concepts: ['backward-matrix', 'component-transform'],
        prompt: 'Organize as etapas para obter componentes na nova base.',
        items: [r`Escrever $F$ (colunas = nova base na antiga)`, r`Calcular $F^{-1}$`, r`Multiplicar $F^{-1}$ pelo vetor de componentes antigos`, r`Conferir reconstruindo: $F\,\tilde{\vec v}$ deve dar $\vec v$`],
        explanation: 'A conferência usa a relação F F⁻¹ = I.',
      }),
      choice('notation', {
        id: 'ta-backward-ex10',
        d: 5,
        concepts: ['backward-matrix', 'index-notation', 'component-transform'],
        prompt: r`Qual é a forma com somatório explícito de $\tilde v^i = (F^{-1})^i{}_j\,v^j$?`,
        choices: [
          r`$\tilde v^i = \sum_j (F^{-1})^i{}_j\,v^j$`,
          r`$\tilde v^i = \sum_i (F^{-1})^i{}_j\,v^j$`,
          r`$\tilde v^i = \sum_j F^i{}_j\,v^j$`,
          r`$\tilde v^i = (F^{-1})^i{}_j + v^j$`,
        ],
        correct: 0,
        explanation: r`A soma é sobre o índice **mudo** $j$ (repetido, um em cima e um embaixo). $i$ é livre.`,
      }),
    ]),
  ],
};
