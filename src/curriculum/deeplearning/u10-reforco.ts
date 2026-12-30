import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od } = unitKit('dl-reforco');
const x = unitKit('dl-reforco', 100);

/**
 * Convenção: retorno $G_t=\sum_{k\ge0}\gamma^kr_{t+k}$; $V^\pi(s)=\mathbb E[G_t\mid s_t=s]$; $Q^\pi(s,a)$ idem dado $a_t=a$;
 * Q-learning: $Q\leftarrow Q+\alpha\,(r+\gamma\max_{a'}Q(s',a')-Q)$; ε-greedy sorteia a ação aleatória entre TODAS as ações (inclusive a gulosa).
 */
export const dlReforco: Unit = {
  id: 'dl-reforco',
  title: 'Aprendizado por reforço',
  summary: 'Agente, ambiente, recompensa, retorno descontado, valor, equação de Bellman, Q-learning, exploração e gradiente de política.',
  prerequisites: ['dl-semrotulo'],
  objectives: ['Calcular um retorno descontado.', 'Aplicar a equação de Bellman e uma atualização do Q-learning.', 'Explicar exploração × explotação (ε-greedy).', 'Descrever o gradiente de política e o DQN.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-reforco-1', 'Recompensa, retorno e valor', 'O vocabulário do aprendizado por reforço.', [
        c('Agente e ambiente', r`Em cada instante o **agente** observa um **estado** $s$, escolhe uma **ação** $a$ segundo uma **política** $\pi(a\mid s)$ e recebe uma **recompensa** $r$ e um novo estado. É um **processo de decisão de Markov**: o futuro depende só do estado e da ação atuais.`, { key: r`Estado → ação (política) → recompensa + novo estado.` }),
        c('Retorno descontado', r`O agente quer maximizar o **retorno** $G=r_0+\gamma r_1+\gamma^2r_2+\cdots$, com **fator de desconto** $\gamma\in[0,1]$: recompensa próxima vale mais que recompensa distante. Com $\gamma=0$ o agente é míope; com $\gamma$ perto de $1$ ele pensa a longo prazo.`, { key: r`$G=\sum_k\gamma^kr_k$`, math: [r`G=\sum_{k=0}^{\infty}\gamma^k\,r_k`] }),
        c('Valor e Bellman', r`O **valor** $V^\pi(s)$ é o retorno esperado partindo de $s$ seguindo $\pi$; $Q^\pi(s,a)$ é o mesmo, forçando a primeira ação $a$. A **equação de Bellman** liga o valor ao seguinte: $V(s)=r+\gamma V(s')$ (num passo determinístico).`, { key: r`$V(s)=r+\gamma V(s')$`, math: [r`V(s)=r+\gamma\,V(s')`] }),
        num('mental', 2, ['return', 'discount'], r`Recompensas $1,1,1$ nos três primeiros passos e $\gamma=0{,}5$. Qual é o retorno $G=1+\gamma+\gamma^2$?`, 1.75, r`$1+0{,}5+0{,}25=1{,}75$.`),
        num('mental', 2, ['return', 'discount'], r`Recompensas $0,0,8$ com $\gamma=0{,}5$. Qual é o retorno?`, 2, r`$0+0+0{,}25\cdot8=2$: a recompensa de $8$ chega tarde e vale só $2$ hoje.`),
        num('mental', 2, ['bellman'], r`Num passo determinístico, $r=1$, $\gamma=0{,}9$ e o valor do próximo estado é $V(s')=10$. Quanto vale $V(s)=r+\gamma V(s')$?`, 10, r`$1+0{,}9\cdot10=10$.`),
        ch('pattern', 2, ['discount'], r`Com $\gamma=0$, o agente se importa com:`, [r`Só a recompensa imediata`, r`Todas as recompensas futuras igualmente`, r`Apenas a última recompensa do episódio`, r`Nenhuma recompensa`], r`$G=r_0+0\cdot r_1+\cdots=r_0$: miopia total.`),
        ch('naming', 1, ['policy'], r`Como se chama a regra que diz qual ação tomar em cada estado, $\pi(a\mid s)$?`, [r`Política`, r`Recompensa`, r`Retorno`, r`Gradiente`], r`A política é o que o agente aprende.`),
        ch('error', 3, ['reinforcement-learning', 'supervised-learning'], r`“No aprendizado por reforço, o agente recebe, a cada passo, a ação correta como rótulo.” Qual é o erro?`, [r`Ele recebe só uma recompensa (possivelmente atrasada), não a ação correta`, r`Não há erro`, r`Recebe a ação correta mas ignora-a`, r`Não recebe recompensa alguma`], r`É o que o distingue do supervisionado: o sinal é avaliativo, não instrutivo.`),
        mt(2, ['reinforcement-learning', 'policy', 'return', 'bellman'], 'Associe cada termo ao seu papel.', [['Estado', 'situação observada pelo agente'], ['Política', 'regra que escolhe a ação'], ['Retorno', 'soma descontada de recompensas'], ['Bellman', 'liga o valor de um estado ao do seguinte']], r`O vocabulário básico, em quatro palavras.`),
        ch('complete', 2, ['return'], r`Complete a definição do retorno descontado:`, [r`\sum_k\gamma^k\,r_k`, r`\sum_kr_k^{\gamma}`, r`\gamma\sum_kr_k`, r`\prod_k\gamma\,r_k`], r`Cada recompensa é multiplicada por $\gamma$ elevado ao seu atraso.`, { math: r`G=${BLANK}` }),
        x.od(2, ['return', 'discount'], 'Monte o retorno descontado das três primeiras recompensas.', [r`$G$`, r`$=$`, r`$r_0+\gamma r_1+\gamma^2r_2$`], r`Cada recompensa é multiplicada por $\gamma$ elevado ao seu atraso.`, [r`$r_0+r_1+r_2$`]),
      ]),
      lesson('dl-reforco-2', 'Q-learning, exploração e política', 'Aprender valores e aprender diretamente a política.', [
        c2('Q-learning', r`Guardamos uma tabela $Q(s,a)$ e, a cada transição $(s,a,r,s')$, a movemos em direção ao **alvo** $r+\gamma\max_{a'}Q(s',a')$: $Q\leftarrow Q+\alpha\,(\text{alvo}-Q)$. A política gulosa $\arg\max_aQ(s,a)$ é aprendida mesmo enquanto o agente explora (**fora da política**).`, { key: r`$Q\leftarrow Q+\alpha\,(r+\gamma\max Q'-Q)$`, math: [r`Q(s,a)\leftarrow Q(s,a)+\alpha\Big(r+\gamma\max_{a'}Q(s',a')-Q(s,a)\Big)`] }),
        c2('Exploração × explotação', r`Se só **explora** o que já parece bom (**explotação**), o agente nunca descobre melhores opções; se só testa ao acaso, não aproveita o que sabe. A estratégia **ε-greedy** age ao acaso com probabilidade $\varepsilon$ e de forma gulosa com $1-\varepsilon$.`, { key: r`ε-greedy: acaso com probabilidade $\varepsilon$.` }),
        c2('Política e redes profundas', r`O **gradiente de política** (REINFORCE) ajusta $\pi_\theta$ para aumentar a probabilidade de ações que levaram a bom retorno: $\nabla J=\mathbb E[G\,\nabla\ln\pi_\theta(a\mid s)]$. O **DQN** substitui a tabela $Q$ por uma rede neural e estabiliza o treino com um **buffer de repetição** e uma **rede-alvo**.`, { key: r`REINFORCE: $\nabla J=\mathbb E[G\,\nabla\ln\pi_\theta]$.` }),
        num('mental', 3, ['q-learning'], r`$Q(s,a)=2$, $r=1$, $\gamma=0{,}5$, $\max_{a'}Q(s',a')=4$ e $\alpha=0{,}5$. Qual é o novo $Q$? (alvo $=r+\gamma\max Q'$)`, 2.5, r`Alvo $=1+0{,}5\cdot4=3$ e $Q\leftarrow2+0{,}5\,(3-2)=2{,}5$.`),
        num('mental', 3, ['epsilon-greedy'], r`ε-greedy com $\varepsilon=0{,}2$ e $4$ ações (a ação aleatória é sorteada entre as $4$, inclusive a gulosa). Qual é a probabilidade de escolher a ação **gulosa**, $1-\varepsilon+\varepsilon/4$?`, 0.85, r`$0{,}8+0{,}05=0{,}85$.`),
        num('mental', 3, ['bandit', 'incremental-mean'], r`Um braço de caça-níqueis tem estimativa $Q=0{,}5$ após $2$ puxadas; a 3ª recompensa é $1$. Com a média incremental $Q\leftarrow Q+\tfrac1n(r-Q)$, $n=3$, quanto vale o novo $Q$ ($=2/3$)?`, 0.666666666667, r`$0{,}5+\tfrac13(1-0{,}5)=0{,}5+\tfrac16=\tfrac23$ — a média de $(0{,}5\cdot2+1)/3$.`, { placeholder: 'Ex.: 2/3' }),
        ch('pattern', 2, ['exploration'], r`Um agente que **nunca** explora (sempre escolhe o melhor valor atual) pode:`, [r`Ficar preso numa opção ruim por nunca testar as outras`, r`Aprender sempre a política ótima`, r`Ter retorno infinito`, r`Aprender sem recompensas`], r`Estimativas iniciais ruins nunca são corrigidas sem exploração.`),
        ch('pattern', 3, ['policy-gradient'], r`Qual é a ideia do gradiente de política?`, [r`Aumentar a probabilidade de ações seguidas de retorno alto`, r`Decorar a tabela $Q$ inteira`, r`Minimizar o erro de classificação nos rótulos`, r`Reduzir $\gamma$ a zero`], r`$G\,\nabla\ln\pi$: retornos bons empurram a probabilidade da ação para cima.`),
        ch('error', 3, ['q-learning'], r`“O Q-learning exige que o agente siga a política gulosa durante o treino.” Qual é o erro?`, [r`Ele é fora da política: aprende a política gulosa mesmo explorando com ε-greedy`, r`Não há erro`, r`Ele não usa recompensas`, r`Ele exige conhecer o modelo do ambiente`], r`O alvo usa $\max Q'$, independentemente da ação que será de fato tomada depois.`),
        ch('naming', 3, ['dqn'], r`Qual técnica do DQN guarda transições passadas e as sorteia para treinar, quebrando a correlação entre amostras consecutivas?`, [r`Buffer de repetição (replay buffer)`, r`Dropout`, r`Softmax`, r`Pooling`], r`Treinar em lotes embaralhados de experiências antigas estabiliza o aprendizado.`),
        ch('geometric', 3, ['discount', 'return'], r`Quanto maior o $\gamma$ (próximo de $1$), mais o agente:`, [r`Valoriza recompensas distantes`, r`Ignora o futuro`, r`Evita qualquer recompensa`, r`Prefere sempre a ação aleatória`], r`$\gamma^k$ decai devagar, então o futuro continua a pesar.`),
        od(3, ['q-learning'], 'Ordene um passo do Q-learning.', ['Observar o estado $s$ e escolher $a$ (ε-greedy)', 'Executar $a$ e observar $r$ e $s\'$', 'Calcular o alvo $r+\\gamma\\max_{a\'}Q(s\',a\')$', 'Atualizar $Q(s,a)$ na direção do alvo'], r`Agir, observar, montar o alvo e corrigir $Q$.`, ['Atualizar $Q$ antes de agir']),
      ]),
    ];
  })(),
};
