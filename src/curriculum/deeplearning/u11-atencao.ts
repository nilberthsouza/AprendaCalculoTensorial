import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, vc, mt, od } = unitKit('dl-atencao');
const x = unitKit('dl-atencao', 100);

/**
 * Convenção: as LINHAS de $Q,K,V$ são tokens; $\mathrm{Attention}(Q,K,V)=\mathrm{softmax}\!\big(QK^{T}/\sqrt{d_k}\big)V$
 * com softmax aplicada a cada linha. Em índices: $\text{saída}_i=\sum_j\alpha_{ij}v_j$, $\alpha_{ij}=\mathrm{softmax}_j(q_i\cdot k_j/\sqrt{d_k})$.
 */
export const dlAtencao: Unit = {
  id: 'dl-atencao',
  title: 'Atenção',
  summary: 'Consulta, chave e valor; produto escalar escalado; softmax; auto-atenção, máscara causal e posição.',
  prerequisites: ['dl-reforco'],
  objectives: ['Calcular pesos de atenção e a saída como média ponderada.', 'Explicar o papel de Q, K, V e da divisão pela raiz de d_k.', 'Aplicar uma máscara causal.', 'Contar parâmetros e custo da atenção.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-atencao-1', 'Atenção como busca suave', 'Consulta, chaves, valores e a média ponderada.', [
        c('Consulta, chave e valor', r`Pense numa busca: a **consulta** $q$ é o que procuramos; cada item tem uma **chave** $k_j$ (para comparar) e um **valor** $v_j$ (o conteúdo). A nota de cada item é a similaridade $s_j=q\cdot k_j$.`, { key: r`Nota $s_j=q\cdot k_j$; o conteúdo vem de $v_j$.` }),
        c('Softmax e média ponderada', r`As notas viram **pesos** pela softmax: $\alpha_j=\mathrm{softmax}_j(s_j)$ ($\alpha_j>0$, soma $1$). A saída é a **média ponderada** dos valores: $\sum_j\alpha_jv_j$. É uma busca “suave”: em vez de escolher um item, mistura todos.`, { key: r`Saída $=\sum_j\alpha_jv_j$, com $\sum_j\alpha_j=1$.`, math: [r`\alpha_j=\frac{e^{s_j}}{\sum_ie^{s_i}},\qquad \text{saída}=\sum_j\alpha_j\,v_j`] }),
        c('Por que dividir por √d_k', r`Se as componentes de $q$ e $k$ são independentes de variância $1$, o produto $q\cdot k$ tem variância $d_k$ (desvio $\sqrt{d_k}$). Notas grandes saturam a softmax e matam o gradiente; dividir por $\sqrt{d_k}$ devolve variância $1$.`, { key: r`Notas $=q\cdot k/\sqrt{d_k}$: variância $1$.`, math: [r`\mathrm{Attention}(Q,K,V)=\mathrm{softmax}\!\Big(\frac{QK^{T}}{\sqrt{d_k}}\Big)V`] }),
        num('mental', 2, ['attention-scores'], r`Com $d_k=4$, o produto escalar é $q\cdot k=6$. Qual é a nota escalada $q\cdot k/\sqrt{d_k}$?`, 3, r`$\sqrt4=2$ e $6/2=3$.`),
        num('mental', 2, ['attention-weights'], r`Três itens têm a mesma nota. Qual é o peso de atenção de cada um?`, 0.333333333333, r`Notas iguais dão pesos iguais: $1/3$ cada.`, { placeholder: 'Ex.: 1/3' }),
        vc('mental', 3, ['attention-output'], r`Pesos $\alpha=(\tfrac12,\tfrac12)$ e valores $v_1=(2,0)$, $v_2=(0,4)$. Escreva a saída $\sum_j\alpha_jv_j$.`, [1, 2], r`$\tfrac12(2,0)+\tfrac12(0,4)=(1,0)+(0,2)=(1,2)$.`, { placeholder: 'Ex.: (1, 2)' }),
        vc('mental', 3, ['attention-output'], r`Pesos $\alpha=(0{,}25;\,0{,}75)$ e valores $v_1=(4,0)$, $v_2=(0,4)$. Escreva a saída.`, [1, 3], r`$0{,}25(4,0)+0{,}75(0,4)=(1,0)+(0,3)=(1,3)$.`, { placeholder: 'Ex.: (1, 3)' }),
        num('mental', 3, ['attention-scores', 'scaling'], r`Se $q$ e $k$ têm $d_k=16$ componentes independentes de variância $1$, qual é a variância de $q\cdot k$?`, 16, r`Soma de $16$ termos de variância $1$: variância $16$ (desvio $4$). Dividir por $\sqrt{16}=4$ devolve variância $1$.`),
        ch('geometric', 2, ['attention-weights'], r`Se a nota do item $2$ é muito maior que as demais, os pesos de atenção ficam:`, [r`Quase todos concentrados no item $2$`, r`Iguais para todos`, r`Todos zero`, r`Negativos para os itens menores`], r`A softmax amplifica diferenças: o maior vira quase $1$ e os outros, quase $0$.`),
        ch('error', 3, ['attention-weights'], r`“Os pesos de atenção de uma consulta podem somar mais que $1$ se houver muitos itens.” Qual é o erro?`, [r`A softmax normaliza: os pesos são positivos e somam sempre $1$`, r`Não há erro`, r`Os pesos somam $0$`, r`Os pesos somam o número de itens`], r`Por isso a saída é uma **média** ponderada.`),
        ch('naming', 1, ['attention'], r`Em atenção, qual objeto guarda o **conteúdo** que será misturado na saída?`, [r`Valor ($V$)`, r`Chave ($K$)`, r`Consulta ($Q$)`, r`Máscara`], r`Consultas e chaves decidem **quanto** de cada item; os valores trazem **o quê**.`),
        ch('complete', 3, ['attention'], r`Complete a atenção por produto escalar escalado:`, [r`\mathrm{softmax}\!\Big(\dfrac{QK^{T}}{\sqrt{d_k}}\Big)V`, r`\mathrm{softmax}\!\big(QK\big)\sqrt{d_k}`, r`\dfrac{QV^{T}}{\sqrt{d_k}}K`, r`\mathrm{softmax}(V)\,QK^{T}`], r`Compara consultas com chaves, normaliza por linha e mistura os valores.`, { math: r`\mathrm{Attention}(Q,K,V)=${BLANK}` }),
        mt(3, ['attention', 'attention-scores', 'attention-weights', 'attention-output'], 'Associe cada etapa ao que ela produz.', [[r`$QK^{T}/\sqrt{d_k}$`, 'notas de similaridade'], ['softmax por linha', 'pesos que somam $1$'], [r`pesos $\times\,V$`, 'média ponderada dos valores'], [r`divisão por $\sqrt{d_k}$`, 'variância das notas $\approx1$']], r`O fluxo completo, de nota a saída.`),
        x.od(2, ['attention', 'attention-weights'], 'Ordene as etapas de uma consulta de atenção.', ['Comparar $q$ com cada chave $k_j$ (notas)', 'Dividir as notas por $\\sqrt{d_k}$', 'Aplicar a softmax para obter os pesos', 'Somar os valores $v_j$ ponderados pelos pesos'], r`Notas, escala, pesos e mistura dos valores.`, ['Somar os valores sem usar pesos']),
      ]),
      lesson('dl-atencao-2', 'Auto-atenção, máscara causal e posição', 'Cada token olha para todos os outros.', [
        c2('Auto-atenção', r`Na **auto-atenção**, $Q$, $K$ e $V$ vêm da **mesma** sequência por três projeções aprendidas: $Q=XW_Q$, $K=XW_K$, $V=XW_V$. A matriz de pesos é $n\times n$ (cada token vs. cada token) e a saída de cada token é uma mistura dos valores de todos. Custo $O(n^2d)$.`, { key: r`$Q=XW_Q,\ K=XW_K,\ V=XW_V$; pesos $n\times n$.`, math: [r`Q=XW_Q,\quad K=XW_K,\quad V=XW_V`] }),
        c2('Máscara causal', r`Num modelo que gera texto da esquerda para a direita, o token $i$ **não pode ver** os tokens $j>i$. Soma-se $-\infty$ às notas com $j>i$ antes da softmax: esses pesos viram $0$. O 1º token só enxerga a si mesmo (peso $1$).`, { key: r`Máscara causal: $j>i\Rightarrow$ nota $-\infty$, peso $0$.` }),
        c2('Posição', r`A atenção, sozinha, **não sabe a ordem**: embaralhar os tokens só embaralha as saídas. Por isso soma-se aos embeddings uma **codificação de posição** (senoidal, aprendida ou rotatória). Na versão senoidal, em $\text{pos}=0$: $\sin0=0$ e $\cos0=1$.`, { key: r`Sem codificação de posição, a atenção ignora a ordem.` }),
        num('mental', 2, ['self-attention', 'attention-cost'], r`Para uma sequência de $n=4$ tokens, quantas entradas tem a matriz de pesos de atenção?`, 16, r`$n\times n=4\cdot4=16$.`),
        num('mental', 3, ['causal-mask'], r`Com máscara causal e $n=4$ tokens, quantos pesos são **diferentes de zero** (triângulo inferior com a diagonal, $n(n+1)/2$)?`, 10, r`$1+2+3+4=10$.`),
        num('mental', 2, ['causal-mask'], r`Com máscara causal, qual é o peso de atenção do **primeiro** token sobre si mesmo?`, 1, r`É o único visível: a softmax sobre um só item dá $1$.`),
        num('mental', 3, ['self-attention', 'parameter-count'], r`Com $d_{\text{model}}=4$, as projeções $W_Q$, $W_K$, $W_V$ são matrizes $4\times4$. Quantos parâmetros no total (sem viés)?`, 48, r`$3\cdot4\cdot4=48$.`),
        num('mental', 3, ['attention-cost'], r`O custo da atenção cresce como $n^2$. Se o comprimento da sequência **dobra**, por quanto o custo é multiplicado?`, 4, r`$(2n)^2=4n^2$: quatro vezes.`),
        num('mental', 3, ['positional-encoding'], r`Na codificação senoidal, a posição $0$ tem componentes $\sin0$ e $\cos0$ alternadas. Quanto vale a componente $\cos(0)$?`, 1, r`$\cos0=1$ (e $\sin0=0$): o vetor de posição $0$ é $(0,1,0,1,\dots)$.`),
        ch('pattern', 3, ['causal-mask'], r`Por que um modelo gerador de texto usa máscara causal no treino?`, [r`Para que a previsão do token $i$ não “espie” os tokens futuros que deveria prever`, r`Para reduzir o vocabulário`, r`Para zerar os embeddings`, r`Para aumentar o custo da atenção`], r`Sem a máscara, o modelo copiaria a resposta que está logo adiante.`),
        ch('error', 3, ['positional-encoding'], r`“A atenção já conhece a ordem das palavras, sem qualquer codificação de posição.” Qual é o erro?`, [r`Sem posição, a atenção é equivariante a permutações: não distingue “A vê B” de “B vê A”`, r`Não há erro`, r`A ordem só importa em imagens`, r`A posição é sempre a mesma para todos os tokens`], r`Embaralhar a entrada apenas embaralha a saída: é preciso injetar a posição.`),
        ch('naming', 2, ['cross-attention'], r`Como se chama a atenção em que as consultas vêm de uma sequência e as chaves e valores vêm de **outra** (por exemplo, tradução)?`, [r`Atenção cruzada`, r`Auto-atenção`, r`Atenção causal`, r`Pooling`], r`No decodificador de um modelo encoder–decoder, as chaves/valores vêm do codificador.`),
        od(3, ['self-attention'], 'Ordene o cálculo da auto-atenção.', ['Projetar $X$ em $Q$, $K$ e $V$', 'Calcular as notas $QK^{T}/\\sqrt{d_k}$ (e aplicar a máscara, se houver)', 'Aplicar a softmax em cada linha', 'Multiplicar os pesos por $V$'], r`Projeção, notas, pesos e mistura dos valores.`, ['Aplicar a softmax a $V$ antes das notas']),
      ]),
    ];
  })(),
};
