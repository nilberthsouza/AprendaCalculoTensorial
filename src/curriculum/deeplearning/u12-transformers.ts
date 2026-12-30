import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od } = unitKit('dl-transformers');
const x = unitKit('dl-transformers', 100);

/** Convenção: bloco “pós-norma” do transformer original: $x\leftarrow\mathrm{LN}(x+\mathrm{Attn}(x))$, $x\leftarrow\mathrm{LN}(x+\mathrm{FFN}(x))$; $d_{\text{ff}}=4\,d_{\text{model}}$; contagem de parâmetros sem vieses e sem embeddings: atenção $4d^2$, FFN $2\,d\,d_{\text{ff}}$. */
export const dlTransformers: Unit = {
  id: 'dl-transformers',
  title: 'Transformers',
  summary: 'Múltiplas cabeças, residuais, LayerNorm, rede feed-forward, o bloco do transformer, contagem de parâmetros e variantes.',
  prerequisites: ['dl-atencao'],
  objectives: ['Descrever o bloco do transformer.', 'Explicar multi-cabeça, residual e LayerNorm.', 'Contar parâmetros de uma camada.', 'Distinguir encoder-only, decoder-only e encoder–decoder.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-transformers-1', 'O bloco do transformer', 'Atenção, residual, normalização e rede feed-forward.', [
        c('Várias cabeças', r`Em vez de uma só atenção, usam-se $h$ **cabeças** em paralelo, cada uma com suas projeções e dimensão $d_{\text{cabeça}}=d_{\text{model}}/h$. Cada cabeça pode olhar para um tipo de relação. As saídas são **concatenadas** e projetadas por $W_O$.`, { key: r`$d_{\text{cabeça}}=d_{\text{model}}/h$; concatena e projeta.` }),
        c('Residual e LayerNorm', r`Cada sub-bloco usa uma **conexão residual**: $y=x+F(x)$, com $\dfrac{\partial y}{\partial x}=1+F'(x)$ — o “$1$” deixa o gradiente passar sem encolher. A **LayerNorm** normaliza cada token ao longo das suas $d$ componentes, estabilizando o treino.`, { key: r`$y=x+F(x)\Rightarrow\partial y/\partial x=1+F'(x)$` }),
        c('Rede feed-forward (FFN)', r`Depois da atenção, uma MLP **aplicada a cada token separadamente**: $d\to d_{\text{ff}}\to d$, com $d_{\text{ff}}=4d$ e uma não linearidade (GELU/ReLU). A atenção mistura informação **entre** tokens; a FFN transforma **cada** token.`, { key: r`Atenção mistura tokens; a FFN processa cada token.` }),
        num('mental', 2, ['multi-head'], r`Com $d_{\text{model}}=512$ e $h=8$ cabeças, qual é a dimensão de cada cabeça?`, 64, r`$512/8=64$.`),
        num('mental', 2, ['ffn'], r`Com $d_{\text{model}}=512$ e $d_{\text{ff}}=4d_{\text{model}}$, qual é $d_{\text{ff}}$?`, 2048, r`$4\cdot512=2048$.`),
        num('mental', 3, ['residual'], r`Num sub-bloco residual $y=x+F(x)$ com $F'(x)=0{,}25$, quanto vale $\partial y/\partial x$?`, 1.25, r`$1+0{,}25=1{,}25$: mesmo que $F'$ seja pequeno, o gradiente não some.`),
        num('mental', 3, ['layer-norm'], r`Um token tem componentes $(1,\,3)$. Qual é a componente $1$ depois da LayerNorm (média $2$, variância $1$, $\varepsilon\approx0$)?`, -1, r`$(1-2)/\sqrt1=-1$ (e a outra vira $+1$).`),
        num('mental', 3, ['parameter-count', 'transformer'], r`Uma camada com $d=4$ e $d_{\text{ff}}=16$ (sem vieses): atenção $4d^2$ e FFN $2\,d\,d_{\text{ff}}$. Quantos parâmetros no total?`, 192, r`$4\cdot16=64$ e $2\cdot4\cdot16=128$; $64+128=192=12d^2$.`),
        ch('pattern', 2, ['multi-head'], r`Qual é a motivação das múltiplas cabeças de atenção?`, [r`Cada cabeça pode captar um tipo diferente de relação entre tokens`, r`Reduzir o número de parâmetros a zero`, r`Substituir a softmax`, r`Eliminar a necessidade de embeddings`], r`Subespaços diferentes das projeções permitem relações diversas (sintaxe, referência, posição…).`),
        ch('error', 3, ['ffn'], r`“A rede feed-forward do transformer mistura informação entre os tokens.” Qual é o erro?`, [r`A FFN age em cada token **separadamente**; quem mistura tokens é a atenção`, r`Não há erro`, r`A FFN só mistura tokens vizinhos`, r`A FFN é a própria atenção`], r`Os mesmos pesos são aplicados a cada posição de forma independente.`),
        ch('notation', 3, ['residual', 'layer-norm'], r`Qual expressão escreve um sub-bloco pós-norma com residual?`, [r`$x\leftarrow\mathrm{LN}\big(x+F(x)\big)$`, r`$x\leftarrow F\big(\mathrm{LN}(x)\big)\cdot x$`, r`$x\leftarrow F(x)-x$`, r`$x\leftarrow\mathrm{LN}(F(x))^{2}$`], r`Soma a entrada à saída do sub-bloco e normaliza. (Versões “pré-norma” aplicam a LN antes de $F$.)`),
        mt(3, ['transformer', 'multi-head', 'ffn', 'residual'], 'Associe cada peça à sua função.', [['Multi-cabeça', 'várias atenções em paralelo'], ['Residual', 'atalho que preserva o gradiente'], ['FFN', 'MLP aplicada a cada token'], ['LayerNorm', 'normaliza cada token']], r`As quatro peças de um bloco.`),
        od(3, ['transformer'], 'Ordene um bloco (pós-norma) do transformer.', ['Auto-atenção multi-cabeça sobre $x$', 'Somar o residual e aplicar a LayerNorm', 'FFN em cada token', 'Somar o residual e aplicar a LayerNorm novamente'], r`Dois sub-blocos, cada um com residual e normalização.`, ['Aplicar a FFN antes de ter qualquer entrada']),
      ]),
      lesson('dl-transformers-2', 'Empilhando blocos: variantes e escala', 'Encoder, decoder e como o modelo cresce.', [
        c2('Empilhando', r`Um transformer empilha $L$ blocos iguais (com pesos diferentes por camada). No início, cada token vira embedding mais posição; no fim, uma camada linear + softmax devolve probabilidades sobre o vocabulário. O comprimento da sequência não altera o número de parâmetros.`, { key: r`$L$ blocos + embeddings no começo + softmax no fim.` }),
        c2('Três famílias', r`**Encoder-only** (BERT): atenção bidirecional, bom para entender e classificar. **Decoder-only** (GPT, Llama): atenção causal, gera texto. **Encoder–decoder** (T5, o transformer original): o codificador lê a entrada e o decodificador gera, com atenção cruzada.`, { key: r`BERT: encoder. GPT: decoder. T5: ambos.` }),
        c2('Por que escalou', r`Diferente das RNNs, todas as posições são calculadas **em paralelo** no treino (sem laço no tempo), o que aproveita bem GPUs. O preço é a atenção $O(n^2)$ em memória e tempo; por isso há muitos trabalhos sobre atenção eficiente e contextos longos.`, { key: r`Paralelismo no treino; custo quadrático em $n$.` }),
        num('mental', 3, ['parameter-count', 'transformer'], r`Cada camada tem $192$ parâmetros (exemplo anterior). Para $L=2$ camadas empilhadas, quantos parâmetros nos blocos?`, 384, r`$2\cdot192=384$.`),
        num('mental', 3, ['parameter-count', 'transformer'], r`Em uma camada com $d$ qualquer e $d_{\text{ff}}=4d$, os parâmetros são $4d^2+2d(4d)=12d^2$. Para $d=10$, quanto vale?`, 1200, r`$12\cdot100=1200$.`),
        ch('pattern', 2, ['transformer', 'decoder-only'], r`Qual família usa **atenção causal** e é a base dos LLMs de geração de texto (GPT, Llama)?`, [r`Decoder-only`, r`Encoder-only`, r`Convolucional`, r`Apenas RNN`], r`A atenção causal permite prever o próximo token sem ver o futuro.`),
        ch('pattern', 2, ['transformer', 'encoder-only'], r`O BERT, que olha o contexto dos dois lados de cada palavra, é um modelo:`, [r`Encoder-only`, r`Decoder-only`, r`Encoder–decoder`, r`Por reforço`], r`Sem máscara causal, a atenção é bidirecional.`),
        ch('naming', 2, ['transformer'], r`Qual modelo original (“Attention Is All You Need”) tem codificador e decodificador?`, [r`O transformer encoder–decoder`, r`A CNN`, r`O k-means`, r`O autoencoder linear`], r`Foi proposto para tradução, com atenção cruzada entre decodificador e codificador.`),
        ch('error', 3, ['transformer', 'parameter-count'], r`“Num transformer, dobrar o comprimento da sequência dobra o número de parâmetros.” Qual é o erro?`, [r`Os pesos não dependem de $n$; o que cresce é o custo da atenção ($n^2$)`, r`Não há erro`, r`O número de parâmetros cai pela metade`, r`Os parâmetros viram $n$ vezes maiores`], r`Os mesmos pesos processam qualquer comprimento (até o limite de posições).`),
        ch('geometric', 3, ['transformer', 'parallelism'], r`Por que o treino de transformers aproveita melhor as GPUs que o de RNNs?`, [r`Todas as posições são calculadas em paralelo, sem laço sequencial no tempo`, r`Eles têm menos camadas`, r`Eles não usam multiplicação de matrizes`, r`Eles não têm gradientes`], r`RNNs precisam do estado do passo anterior; transformers calculam todas as posições de uma vez (com máscara).`),
        ch('complete', 3, ['residual'], r`Complete a derivada de um sub-bloco residual $y=x+F(x)$:`, [r`1+F'(x)`, r`F'(x)`, r`F'(x)^2`, r`1-F'(x)^2`], r`O atalho contribui com $1$ e o ramo $F$ contribui com $F'(x)$.`, { math: r`\frac{\partial y}{\partial x}=${BLANK}` }),
        mt(3, ['transformer', 'encoder-only', 'decoder-only'], 'Associe cada modelo ou peça à sua família.', [['BERT', 'encoder-only'], ['GPT', 'decoder-only'], ['T5', 'encoder–decoder'], ['Atenção cruzada', 'liga o decodificador ao codificador']], r`A família define a máscara e o uso típico.`),
        x.od(3, ['transformer', 'decoder-only'], 'Ordene o fluxo de um transformer decoder-only gerando texto.', ['Tokenizar e somar embedding e posição', 'Passar por $L$ blocos com atenção causal', 'Camada linear e softmax sobre o vocabulário', 'Sortear o próximo token'], r`Entrada, blocos, distribuição sobre o vocabulário e amostragem.`, ['Aplicar a softmax antes dos embeddings']),
      ]),
    ];
  })(),
};
