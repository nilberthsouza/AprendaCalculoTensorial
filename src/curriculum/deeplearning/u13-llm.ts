import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od } = unitKit('dl-llm');

/**
 * Convenção: um LLM é um transformer decoder-only que modela $P(x_1,\dots,x_n)=\prod_tP(x_t\mid x_{<t})$; a perda é a entropia cruzada média
 * (logaritmo natural) e a perplexidade é $\exp(\text{perda média})$. Temperatura: $p_i\propto e^{z_i/T}$.
 */
export const dlLlm: Unit = {
  id: 'dl-llm',
  title: 'Modelos de linguagem (LLMs)',
  summary: 'Tokens, previsão do próximo token, perplexidade, amostragem, pré-treino, ajuste por instruções, RLHF, escala, cache KV, LoRA e limitações.',
  prerequisites: ['dl-transformers'],
  objectives: ['Explicar tokenização e a previsão do próximo token.', 'Calcular perplexidade, temperatura, top-k e top-p.', 'Descrever pré-treino, ajuste fino e RLHF.', 'Entender escala, cache KV, LoRA, quantização e alucinação.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-llm-1', 'Do texto ao próximo token', 'Tokens, probabilidade da sequência, perplexidade e amostragem.', [
        c('Tokens', r`O modelo não lê letras nem palavras inteiras, e sim **tokens**: pedaços de texto de um vocabulário fixo. A **BPE** (byte-pair encoding) começa com caracteres e funde repetidamente o par mais frequente. Palavras raras viram vários tokens; comuns, um só.`, { key: r`Token = pedaço de texto de um vocabulário fixo (ex.: BPE).` }),
        c('Previsão do próximo token', r`Um LLM modela a sequência como $P(x_1,\dots,x_n)=\prod_tP(x_t\mid x_{<t})$. A saída é uma softmax sobre o vocabulário. O treino minimiza a entropia cruzada média $-\tfrac1n\sum_t\ln P(x_t\mid x_{<t})$; a **perplexidade** é $e^{\text{perda}}$: o “número efetivo de opções” a cada passo.`, { key: r`Perplexidade $=e^{\text{perda média}}$.`, math: [r`P(x_1,\dots,x_n)=\prod_{t=1}^nP(x_t\mid x_{<t}),\qquad \mathrm{PPL}=e^{L}`] }),
        c('Amostragem', r`Para gerar, sorteia-se o próximo token da distribuição. A **temperatura** $T$ reescala os logits: $p_i\propto e^{z_i/T}$ ($T\to0$: guloso; $T$ alto: quase uniforme). **Top-k** mantém os $k$ tokens mais prováveis; **top-p**, o menor conjunto cuja probabilidade soma $\ge p$. Depois renormaliza-se.`, { key: r`$p_i\propto e^{z_i/T}$; top-$k$ e top-$p$ cortam a cauda.`, math: [r`p_i=\frac{e^{z_i/T}}{\sum_je^{z_j/T}}`] }),
        num('mental', 2, ['tokenization', 'bpe'], r`Na BPE, o par $(a,a)$ foi fundido num novo token $X$. Quantos tokens tem “aaaa” depois da fusão?`, 2, r`“aaaa” vira $XX$: dois tokens.`),
        num('mental', 3, ['autoregressive'], r`Um modelo dá probabilidades $0{,}5$, $0{,}5$ e $0{,}25$ aos três tokens de uma sequência (cada um dado o anterior). Qual é a probabilidade da sequência?`, 0.0625, r`$0{,}5\cdot0{,}5\cdot0{,}25=0{,}0625=1/16$.`),
        num('mental', 3, ['perplexity'], r`Um modelo que dá probabilidade uniforme a $4$ tokens possíveis tem perda média $\ln4$. Qual é a perplexidade $e^{\ln4}$?`, 4, r`$e^{\ln4}=4$: é como escolher ao acaso entre $4$ opções.`),
        num('mental', 3, ['perplexity'], r`A perda média de um modelo é $\ln8$. Qual é a sua perplexidade?`, 8, r`$e^{\ln8}=8$.`),
        num('mental', 3, ['temperature'], r`Logits $(\ln4,\,0)$ com temperatura $T=1$. Qual é a probabilidade do 1º token?`, 0.8, r`$e^{\ln4}=4$ e $e^0=1$: $4/5=0{,}8$.`),
        num('mental', 4, ['temperature'], r`Os mesmos logits $(\ln4,\,0)$ com $T=2$ (logits viram $(\tfrac12\ln4,\,0)=(\ln2,\,0)$). Qual é agora a probabilidade do 1º token?`, 0.666666666667, r`$e^{\ln2}=2$ e $e^0=1$: $2/3$. Temperatura mais alta aproxima da uniforme ($0{,}5$).`, { placeholder: 'Ex.: 2/3' }),
        num('mental', 3, ['top-k'], r`Probabilidades $(0{,}5;\ 0{,}3;\ 0{,}1;\ 0{,}1)$ com top-$k$, $k=2$. Depois de renormalizar, qual é a probabilidade do 1º token?`, 0.625, r`Restam $0{,}5$ e $0{,}3$ (soma $0{,}8$): $0{,}5/0{,}8=0{,}625$.`),
        num('mental', 3, ['top-p'], r`Probabilidades ordenadas $(0{,}5;\ 0{,}3;\ 0{,}1;\ 0{,}1)$ e top-$p$ com $p=0{,}9$. Quantos tokens ficam no conjunto?`, 3, r`$0{,}5+0{,}3+0{,}1=0{,}9\ge0{,}9$: bastam $3$ tokens.`),
        ch('pattern', 2, ['temperature'], r`O que acontece com a saída do modelo quando $T\to0$?`, [r`Fica determinística: sempre o token mais provável`, r`Fica uniforme sobre o vocabulário`, r`O modelo para de gerar`, r`Os logits somam zero`], r`$e^{z_i/T}$ concentra toda a massa no maior logit.`),
        ch('error', 3, ['tokenization'], r`“Um token é sempre exatamente uma palavra.” Qual é o erro?`, [r`Tokens são pedaços de vocabulário: palavras raras viram vários, e há tokens de pontuação e de partes de palavra`, r`Não há erro`, r`Um token é sempre uma letra`, r`Um token é sempre uma frase`], r`A tokenização é um compromisso entre vocabulário pequeno e sequências curtas.`),
        ch('complete', 3, ['autoregressive'], r`Complete a fatoração autorregressiva da probabilidade de uma sequência:`, [r`\prod_tP(x_t\mid x_{<t})`, r`\sum_tP(x_t)`, r`P(x_n)\,P(x_1)`, r`\prod_tP(x_{>t}\mid x_t)`], r`Regra da cadeia da probabilidade: cada token condicionado aos anteriores.`, { math: r`P(x_1,\dots,x_n)=${BLANK}` }),
        mt(3, ['temperature', 'top-k', 'top-p', 'perplexity'], 'Associe cada ferramenta ao seu efeito.', [['Temperatura baixa', 'saída mais previsível'], ['Top-$k$', 'mantém só os $k$ tokens mais prováveis'], ['Top-$p$', 'mantém o menor conjunto com massa $\\ge p$'], ['Perplexidade', 'número efetivo de opções por token']], r`Controles de geração e de avaliação.`),
      ]),
      lesson('dl-llm-2', 'Treinando e usando um LLM', 'Pré-treino, alinhamento, escala e eficiência.', [
        c2('As etapas de treino', r`1) **Pré-treino**: previsão do próximo token em textos enormes (autossupervisionado). 2) **Ajuste por instruções** (SFT): exemplos de pedido e resposta. 3) **RLHF** ou preferências: um **modelo de recompensa** aprende com comparações humanas e a política maximiza essa recompensa, com uma penalidade KL para não se afastar do modelo base.`, { key: r`Pré-treino → SFT → alinhamento (RLHF/preferências).` }),
        c2('Leis de escala', r`A perda de teste cai como uma **lei de potência** com o número de parâmetros $N$, de tokens $D$ e de computação. Regra prática (Chinchilla): para uso ótimo da computação, treinar com cerca de $20$ tokens por parâmetro, em ordem de grandeza. Modelos maiores também exibem capacidades novas, como aprender no contexto (**in-context learning**).`, { key: r`Perda $\sim$ lei de potência em $N$, $D$ e computação.` }),
        c2('Eficiência e limites', r`Na geração, o **cache KV** guarda $K$ e $V$ já calculados para não recomputar o passado. **LoRA** ajusta $W+BA$ com $B,A$ de posto baixo $r$ (poucos parâmetros). **Quantização** usa menos bits por peso. Um LLM pode **alucinar**: texto fluente mas falso, pois prevê tokens prováveis, não verdades; a **RAG** reduz isso ao buscar fontes e colocá-las no contexto.`, { key: r`Cache KV, LoRA e quantização poupam memória; RAG reduz alucinação.` }),
        num('mental', 3, ['scaling-laws'], r`Pela regra prática de $\approx20$ tokens por parâmetro, para um modelo de $1$ bilhão de parâmetros, quantos bilhões de tokens de treino?`, 20, r`$1\cdot20=20$ bilhões de tokens (ordem de grandeza, não uma lei exata).`),
        num('mental', 3, ['kv-cache'], r`O cache KV guarda $K$ e $V$ de cada camada: $2\cdot d\cdot L$ números por token. Com $d=4$ e $L=2$, quantos números por token?`, 16, r`$2\cdot4\cdot2=16$.`),
        num('mental', 3, ['kv-cache'], r`Com $16$ números por token no cache KV, quantos números ocupa um contexto de $10$ tokens?`, 160, r`$16\cdot10=160$: o cache cresce linearmente com o comprimento.`),
        num('mental', 4, ['lora', 'parameter-count'], r`Uma matriz $W$ de $1000\times1000$ seria ajustada por LoRA com posto $r=8$: $W+BA$, com $B$ ($1000\times8$) e $A$ ($8\times1000$). Quantos parâmetros treináveis, $2\cdot1000\cdot8$?`, 16000, r`$16000$ contra $10^6$ de $W$: apenas $1{,}6\%$.`),
        num('mental', 3, ['quantization'], r`Um modelo de $7$ bilhões de parâmetros em fp16 (2 bytes por parâmetro) ocupa quantos GB? ($7\times10^9\cdot2$ bytes)`, 14, r`$14\times10^9$ bytes $=14$ GB. Em $4$ bits (0,5 byte) seriam $3{,}5$ GB.`),
        ch('pattern', 2, ['pretraining'], r`Qual é a tarefa do **pré-treino** de um LLM?`, [r`Prever o próximo token em muito texto, sem rótulos humanos`, r`Classificar sentimentos rotulados`, r`Jogar contra um adversário`, r`Comprimir imagens`], r`É autossupervisionado: o texto fornece o alvo.`),
        ch('pattern', 3, ['rlhf'], r`No RLHF, qual é o papel do **modelo de recompensa**?`, [r`Pontuar respostas segundo preferências humanas aprendidas de comparações`, r`Tokenizar o texto`, r`Calcular o cache KV`, r`Substituir a softmax`], r`A política é então otimizada para aumentar essa pontuação, sem se afastar demais do modelo base (penalidade KL).`),
        ch('error', 3, ['hallucination'], r`“Um LLM consulta uma base de fatos verificados antes de responder, logo não pode errar.” Qual é o erro?`, [r`Ele prevê tokens prováveis a partir dos padrões aprendidos e pode produzir falsidades fluentes (alucinação)`, r`Não há erro`, r`LLMs nunca produzem texto fluente`, r`LLMs só repetem o texto de treino letra a letra`], r`Sem recuperação de fontes (RAG) ou verificação, nada garante veracidade.`),
        ch('naming', 2, ['in-context-learning'], r`Como se chama aprender uma tarefa a partir de exemplos colocados no próprio prompt, sem atualizar os pesos?`, [r`Aprendizado no contexto (in-context learning)`, r`Retropropagação`, r`Pré-treino`, r`Quantização`], r`Os pesos ficam fixos; a “adaptação” acontece pela atenção sobre o contexto.`),
        ch('geometric', 3, ['kv-cache'], r`Por que o cache KV acelera a geração token a token?`, [r`Evita recalcular $K$ e $V$ de todos os tokens anteriores a cada novo token`, r`Torna a softmax desnecessária`, r`Reduz o vocabulário`, r`Elimina a atenção`], r`Cada passo novo calcula só o $Q,K,V$ do último token e reutiliza os anteriores.`),
        mt(3, ['pretraining', 'rlhf', 'lora', 'quantization'], 'Associe cada técnica ao seu objetivo.', [['Pré-treino', 'aprender a língua prevendo o próximo token'], ['RLHF', 'alinhar respostas às preferências humanas'], ['LoRA', 'adaptar o modelo com poucos parâmetros treináveis'], ['Quantização', 'reduzir a memória usando menos bits por peso']], r`Do conhecimento geral à adaptação eficiente.`),
        od(3, ['pretraining', 'rlhf'], 'Ordene as etapas típicas de construção de um assistente de IA.', ['Pré-treinar prevendo o próximo token em texto da web', 'Ajustar por instruções com exemplos de pedido e resposta', 'Treinar o modelo de recompensa com preferências humanas', 'Otimizar a política para maximizar a recompensa (com penalidade KL)'], r`Capacidade geral primeiro, depois comportamento útil e alinhado.`, ['Pular o pré-treino e começar do RLHF com pesos aleatórios']),
      ]),
    ];
  })(),
};
