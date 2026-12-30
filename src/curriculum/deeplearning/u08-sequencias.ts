import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, vc, mt, mb, od } = unitKit('dl-sequencias');

/** Convenção: RNN $h_t=\phi(W_hh_{t-1}+W_xx_t+b)$; nos exemplos de cabeça, $h_t=\mathrm{ReLU}(a\,h_{t-1}+x_t)$ com $h_0=0$. Embedding: tabela $E$ de forma (vocabulário × dimensão); a linha $i$ é o vetor do token $i$. */
export const dlSequencias: Unit = {
  id: 'dl-sequencias',
  title: 'Sequências: embeddings, RNN e LSTM',
  summary: 'Tokens e embeddings, estado escondido de uma RNN, retropropagação no tempo, portas da LSTM e GRU.',
  prerequisites: ['dl-convolucoes'],
  objectives: ['Representar tokens por embeddings.', 'Simular alguns passos de uma RNN.', 'Explicar por que o gradiente some no tempo.', 'Interpretar as portas da LSTM.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-sequencias-1', 'Embeddings e RNNs', 'Do símbolo ao vetor e do vetor ao estado que carrega a memória.', [
        c('Embeddings', r`Texto é discreto; redes trabalham com vetores. Um **embedding** é uma tabela $E$ (vocabulário × dimensão): o token $i$ vira a linha $i$ (equivale a multiplicar um vetor **one-hot** por $E$). Os vetores são **aprendidos**; palavras de usos parecidos ficam próximas, o que se mede por **similaridade do cosseno**.`, { key: r`Embedding = linha $i$ da tabela $E$ (one-hot × $E$).` }),
        c('A RNN', r`Uma **rede recorrente** lê a sequência passo a passo e mantém um **estado escondido** $h_t=\phi(W_hh_{t-1}+W_xx_t+b)$ que resume o passado. Os **mesmos** pesos são usados em todos os instantes (como o núcleo compartilhado da CNN).`, { key: r`$h_t=\phi(W_hh_{t-1}+W_xx_t+b)$, pesos compartilhados no tempo.`, math: [r`h_t=\phi\big(W_hh_{t-1}+W_xx_t+b\big)`] }),
        c('Retropropagação no tempo', r`Treina-se desdobrando a RNN no tempo e aplicando o backpropagation (**BPTT**). O gradiente atravessa $T$ passos multiplicando o mesmo fator: se ele vale $a$, o gradiente escala como $a^T$ — **some** se $|a|<1$ e **explode** se $|a|>1$. Por isso RNNs simples esquecem o passado distante.`, { key: r`Gradiente no tempo $\sim a^T$: some ou explode.` }),
        mb(2, ['embedding'], r`Selecione a linha $2$ de $E=\begin{pmatrix}1&2\\3&4\\5&6\end{pmatrix}$ montando o resultado de $(0,1,0)\,E$.`, [[3, 4]], [3, 4, 1, 2, 5, 6], r`Um vetor one-hot escolhe a linha: aqui, a linha $2$ de $E$, que é $(3,4)$.`),
        num('mental', 2, ['embedding', 'parameter-count'], r`Um vocabulário de $1000$ tokens com vetores de dimensão $100$ tem uma tabela de embeddings com quantos números? (mil vezes cem)`, 100000, r`$1000\cdot100=10^5$.`),
        num('mental', 3, ['cosine-similarity'], r`Qual é o cosseno entre $(3,4)$ e $(4,3)$, $\dfrac{\vec a\cdot\vec b}{\|\vec a\|\,\|\vec b\|}$?`, 0.96, r`$\vec a\cdot\vec b=24$ e $\|\vec a\|=\|\vec b\|=5$: $24/25=0{,}96$.`),
        num('mental', 2, ['cosine-similarity'], r`Qual é o cosseno entre os vetores perpendiculares $(1,0)$ e $(0,1)$?`, 0, r`$\vec a\cdot\vec b=0$: nenhuma similaridade.`),
        vc('mental', 3, ['rnn'], r`RNN escalar $h_t=\mathrm{ReLU}(0{,}5\,h_{t-1}+x_t)$ com $h_0=0$ e entradas $x=(2,2,-4)$. Escreva $(h_1,h_2,h_3)$.`, [2, 3, 0], r`$h_1=2$; $h_2=\mathrm{ReLU}(1+2)=3$; $h_3=\mathrm{ReLU}(1{,}5-4)=\mathrm{ReLU}(-2{,}5)=0$.`, { placeholder: 'Ex.: (2, 3, 0)' }),
        num('mental', 3, ['rnn', 'parameter-count'], r`Uma RNN com estado de dimensão $3$ e entrada de dimensão $2$ tem $W_h$ ($3\times3$), $W_x$ ($3\times2$) e $b$ ($3$). Quantos parâmetros?`, 18, r`$9+6+3=18$ — o mesmo número para qualquer comprimento de sequência.`),
        num('mental', 3, ['vanishing-gradient', 'bptt'], r`Se o fator do gradiente por passo é $a=0{,}5$, quanto vale $a^T$ para $T=3$ passos?`, 0.125, r`$0{,}5^3=0{,}125$; em $T=10$ já seria $\approx0{,}001$.`),
        ch('error', 3, ['rnn'], r`“Uma RNN usa pesos diferentes em cada instante de tempo.” Qual é o erro?`, [r`Os pesos são os mesmos em todos os instantes (compartilhados)`, r`Não há erro`, r`RNNs não têm pesos`, r`Os pesos mudam a cada palavra lida na inferência`], r`Por isso o número de parâmetros não cresce com o comprimento da sequência.`),
        ch('naming', 2, ['bptt'], r`Como se chama o backpropagation aplicado a uma RNN desdobrada no tempo?`, [r`BPTT (retropropagação no tempo)`, r`Dropout`, r`Pooling`, r`Embedding`], r`O grafo desdobrado tem uma cópia da célula por instante.`),
        mt(3, ['rnn', 'embedding', 'bptt', 'cosine-similarity'], 'Associe cada conceito à sua descrição.', [['Embedding', 'vetor aprendido para cada token'], ['Estado escondido $h_t$', 'resumo do passado até o instante $t$'], ['BPTT', 'backprop no grafo desdobrado no tempo'], ['Cosseno', 'similaridade entre dois vetores']], r`Peças básicas para modelar sequências.`),
      ]),
      lesson('dl-sequencias-2', 'Memória com portas: LSTM e GRU', 'Decidir o que esquecer, o que escrever e o que mostrar.', [
        c2('A célula LSTM', r`A **LSTM** acrescenta uma **célula** $c_t$ com atualização quase aditiva: $c_t=f\odot c_{t-1}+i\odot g$. A **porta de esquecimento** $f$ e a **porta de entrada** $i$ ficam em $(0,1)$ (sigmoide); $g$ é o conteúdo novo. A porta de saída $o$ decide o que a célula mostra: $h_t=o\odot\tanh(c_t)$.`, { key: r`$c_t=f\odot c_{t-1}+i\odot g$`, math: [r`c_t=f\odot c_{t-1}+i\odot g,\qquad h_t=o\odot\tanh(c_t)`] }),
        c2('Por que ajuda', r`Como $c_t$ é atualizada por **soma** e multiplicação por $f\approx1$, o gradiente atravessa muitos passos sem encolher: a LSTM aguenta dependências longas. A **GRU** funde as portas em duas e dispensa $c_t$, com desempenho parecido e menos parâmetros.`, { key: r`Atualização aditiva: o gradiente não some tão rápido.` }),
        c2('Limites das recorrentes', r`RNNs processam **um passo por vez**: não paralelizam bem no treino e ainda comprimem todo o passado num vetor fixo. Essas limitações motivam a **atenção** e o **transformer** (próximas unidades).`, { key: r`Sequencial e com memória de tamanho fixo.` }),
        num('mental', 3, ['lstm'], r`Numa LSTM: $c_{t-1}=4$, $f=0{,}5$, $i=0{,}5$ e $g=2$. Quanto vale $c_t=f\,c_{t-1}+i\,g$?`, 3, r`$0{,}5\cdot4+0{,}5\cdot2=2+1=3$.`),
        num('mental', 3, ['lstm'], r`Com a porta de esquecimento $f=1$ e a porta de entrada $i=0$, qual é $c_t$ se $c_{t-1}=7$?`, 7, r`$1\cdot7+0=7$: a célula **guarda** o valor sem alteração (memória longa).`),
        ch('pattern', 2, ['lstm', 'gates'], r`Qual é o intervalo de valores de uma porta (saída da sigmoide) numa LSTM?`, [r`Entre $0$ e $1$`, r`Entre $-1$ e $1$`, r`Qualquer real`, r`Só $0$ ou $1$`], r`A porta multiplica um sinal: $0$ bloqueia e $1$ deixa passar.`),
        ch('geometric', 3, ['lstm', 'gates'], r`Uma porta de esquecimento com valor próximo de $0$ faz a célula:`, [r`Apagar a memória anterior $c_{t-1}$`, r`Guardar toda a memória anterior`, r`Dobrar a memória anterior`, r`Ignorar a entrada atual para sempre`], r`$f\approx0$ zera $f\odot c_{t-1}$.`),
        ch('error', 3, ['lstm', 'vanishing-gradient'], r`“A LSTM resolve o problema do gradiente apenas usando mais neurônios.” Qual é o erro?`, [r`O ganho vem do caminho aditivo da célula com portas, não do número de neurônios`, r`Não há erro`, r`A LSTM não resolve nada`, r`A LSTM não usa gradiente`], r`O gradiente flui por $c_t$ via $f$ (próximo de $1$), sem multiplicações sucessivas por pesos pequenos.`),
        ch('complete', 3, ['lstm'], r`Complete a atualização da célula da LSTM:`, [r`f\odot c_{t-1}+i\odot g`, r`f\odot g+i\odot c_{t-1}`, r`(f+i)\odot g`, r`c_{t-1}\odot c_{t-1}`], r`Esquece uma fração da memória antiga e soma uma fração do conteúdo novo.`, { math: r`c_t=${BLANK}` }),
        ch('pattern', 3, ['rnn', 'attention-motivation'], r`Qual é uma limitação das RNNs que motivou a atenção?`, [r`Processam passo a passo e comprimem o passado num único vetor`, r`Não aceitam texto`, r`Só funcionam com imagens`, r`Não têm parâmetros treináveis`], r`Dependências muito distantes e falta de paralelismo no treino.`),
        ch('notation', 3, ['rnn'], r`Qual expressão é uma RNN simples?`, [r`$h_t=\phi(W_hh_{t-1}+W_xx_t+b)$`, r`$h_t=\phi(W_hx_t)\,h_{t+1}$`, r`$h_t=W_xh_{t-1}x_t$`, r`$h_t=\phi(b)$`], r`O estado novo depende do estado anterior e da entrada atual.`),
        od(3, ['lstm'], 'Ordene os passos de uma célula LSTM.', ['Calcular as portas $f$, $i$, $o$ a partir de $x_t$ e $h_{t-1}$', 'Atualizar a célula $c_t=f\\odot c_{t-1}+i\\odot g$', 'Calcular a saída $h_t=o\\odot\\tanh(c_t)$', 'Passar $(h_t,c_t)$ ao instante seguinte'], r`Portas, memória, saída e propagação adiante.`, ['Calcular $h_t$ antes das portas']),
      ]),
    ];
  })(),
};
