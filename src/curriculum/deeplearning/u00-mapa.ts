import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od } = unitKit('dl-mapa');

/**
 * Convenção do curso: vetores são colunas, $\vec{x}$ é a entrada, $\vec{w}$ são pesos, $b$ é o viés, $\hat y$ é a
 * predição do modelo e $y$ é o valor verdadeiro (rótulo). $W$ tem forma (saída × entrada).
 */
export const dlMapa: Unit = {
  id: 'dl-mapa',
  title: 'Aprender com dados',
  summary: 'O que é aprender a partir de exemplos: modelo, parâmetros, perda e os grandes paradigmas (supervisionado, não supervisionado, por reforço).',
  prerequisites: [],
  objectives: ['Dizer o que é um modelo, um parâmetro e uma função de perda.', 'Distinguir regressão de classificação.', 'Distinguir aprendizado supervisionado, não supervisionado, autossupervisionado e por reforço.', 'Conhecer o mapa do curso, da regressão linear aos LLMs.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-mapa-1', 'O que significa aprender', 'Um modelo com parâmetros ajustados para que o erro nos exemplos diminua.', [
        c('Modelo, parâmetros e dados', r`Um **modelo** é uma função $\hat y=f_\theta(\vec x)$ com **parâmetros** $\theta$ (números ajustáveis). Os **dados** são exemplos $(\vec x,y)$. **Aprender** é escolher $\theta$ para que as predições $\hat y$ fiquem perto dos valores verdadeiros $y$.`, { key: r`Aprender = ajustar $\theta$ para o modelo errar menos.` }),
        c('Perda: medir o erro', r`Uma **função de perda** $J(\theta)$ resume o erro em **um número**: quanto menor, melhor. Treinar é **minimizar** $J$, dando passos nos parâmetros no sentido em que $J$ desce (isso é o tema das próximas unidades).`, { key: r`Treinar = minimizar a perda $J(\theta)$.` }),
        c('Regressão e classificação', r`Se $y$ é um **número** (preço, temperatura), a tarefa é de **regressão**. Se $y$ é uma **categoria** (gato ou cão, spam ou não), é **classificação**. O modelo e a perda mudam, mas a receita (modelo + perda + ajuste) é a mesma.`, { key: r`Número ⇒ regressão. Categoria ⇒ classificação.` }),
        ch('naming', 1, ['model-parameters'], r`Num modelo $\hat y=wx+b$, quais são os **parâmetros** que o treinamento ajusta?`, [r`$w$ e $b$`, r`$x$ e $y$`, r`$\hat y$ apenas`, r`Nenhum: o modelo é fixo`], r`$x$ é a entrada e $y$ o rótulo (dados). O que o treino altera são $w$ e $b$.`),
        ch('pattern', 1, ['regression-vs-classification'], r`Prever o **preço** de uma casa a partir da área é um problema de:`, [r`Regressão`, r`Classificação`, r`Agrupamento`, r`Reforço`], r`O alvo é um número contínuo.`),
        ch('pattern', 1, ['regression-vs-classification'], r`Decidir se um e-mail é **spam** ou **não spam** é um problema de:`, [r`Classificação`, r`Regressão`, r`Compressão`, r`Otimização sem dados`], r`O alvo é uma categoria (duas classes).`),
        ch('complete', 2, ['loss-function'], r`Treinar um modelo é escolher $\theta$ que torna a perda $J(\theta)$:`, [r`\text{pequena}`, r`\text{grande}`, r`\text{nula em todo o espaço}`, r`\text{negativa}`], r`Queremos o menor erro possível nos exemplos (a perda mais baixa).`, { math: r`\text{treinar}\;\Longrightarrow\;J(\theta)\ \text{fica}${BLANK}` }),
        mt(2, ['model-parameters', 'loss-function'], 'Associe cada objeto ao seu papel.', [[r`$\theta$`, 'parâmetros ajustados no treino'], [r`$(\vec x,y)$`, 'um exemplo do conjunto de dados'], [r`$J(\theta)$`, 'perda: um número que mede o erro'], [r`$\hat y$`, 'predição do modelo']], r`Dados são fixos; parâmetros mudam; a perda diz se mudar ajudou.`),
        ch('error', 2, ['loss-function'], r`“Quanto **maior** a perda, melhor o modelo.” Qual é o erro?`, [r`A perda mede o erro; um modelo melhor tem perda **menor**`, r`Não há erro`, r`A perda só vale para classificação`, r`A perda mede acertos, não erros`], r`Minimizamos a perda.`),
        od(2, ['training-loop', 'loss-function'], 'Ordene o ciclo básico de treinamento.', ['Calcular as predições $\\hat y$ do modelo', 'Medir o erro com a função de perda $J$', 'Ajustar os parâmetros para reduzir $J$', 'Repetir com os parâmetros novos'], r`Prever, medir, ajustar e repetir: é o laço de treinamento.`, ['Apagar os dados de treino', 'Escolher os rótulos pelo palpite do modelo']),
      ]),
      lesson('dl-mapa-2', 'Os grandes paradigmas', 'Com rótulos, sem rótulos, por conta própria e por recompensa.', [
        c2('Aprendizado supervisionado', r`Cada exemplo vem com o **rótulo** correto: $(\vec x,y)$. O modelo aprende a mapear $\vec x\mapsto y$. Exemplos: prever preço (regressão), reconhecer dígitos (classificação).`, { key: r`Supervisionado: há rótulos $y$ para aprender.` }),
        c2('Sem rótulos e autossupervisionado', r`**Não supervisionado**: só há $\vec x$; busca-se estrutura (grupos, compressão). **Autossupervisionado**: o rótulo sai do próprio dado, como esconder uma palavra e pedir que o modelo a preveja. É assim que se treinam os LLMs.`, { key: r`Autossupervisionado: o dado fornece o próprio alvo.` }),
        c2('Aprendizado por reforço', r`Um **agente** age num ambiente e recebe **recompensas**; aprende uma política que maximiza a recompensa acumulada. Não há rótulo “certo” para cada passo, só um sinal de quão bom foi o resultado.`, { key: r`Reforço: aprender por recompensa, não por rótulo.` }),
        ch('pattern', 1, ['supervised-learning'], r`Você tem milhares de fotos **já rotuladas** como “gato” ou “cão” e quer treinar um classificador. Isso é:`, [r`Aprendizado supervisionado`, r`Aprendizado não supervisionado`, r`Aprendizado por reforço`, r`Nenhum: não há como treinar`], r`Há rótulo para cada exemplo.`),
        ch('pattern', 1, ['unsupervised-learning'], r`Agrupar clientes parecidos **sem** ninguém ter dito quais são os grupos é:`, [r`Aprendizado não supervisionado`, r`Aprendizado supervisionado`, r`Regressão linear`, r`Aprendizado por reforço`], r`Só temos os atributos $\vec x$; o algoritmo procura estrutura.`),
        ch('pattern', 2, ['reinforcement-learning'], r`Um robô aprende a andar recebendo pontos por avançar e perdendo pontos ao cair. Isso é:`, [r`Aprendizado por reforço`, r`Aprendizado supervisionado`, r`Aprendizado não supervisionado`, r`Regressão`], r`Há ação, ambiente e recompensa.`),
        ch('naming', 2, ['self-supervised-learning'], r`Esconder a próxima palavra de um texto e treinar o modelo a prevê-la é aprendizado:`, [r`Autossupervisionado`, r`Por reforço`, r`Supervisionado com rótulos humanos obrigatórios`, r`Não aplicável a texto`], r`O próprio texto fornece o alvo, sem anotação manual.`),
        mt(2, ['supervised-learning', 'unsupervised-learning', 'reinforcement-learning', 'self-supervised-learning'], 'Associe o paradigma à sua marca.', [['Supervisionado', r`pares $(\vec x,y)$ rotulados`], ['Não supervisionado', r`só $\vec x$; busca estrutura`], ['Por reforço', 'ação, ambiente e recompensa'], ['Autossupervisionado', 'o alvo sai do próprio dado']], r`Cada paradigma se define pelo tipo de sinal de aprendizado.`),
        ch('error', 3, ['supervised-learning'], r`“Aprendizado supervisionado só serve para classificação.” Qual é o erro?`, [r`Também serve para regressão, com rótulo numérico (preço, temperatura)`, r`Não há erro`, r`Serve só para regressão`, r`Serve só para imagens`], r`“Supervisionado” fala de ter rótulos, não do tipo do rótulo.`),
        num('mental', 1, ['supervised-learning'], r`Um conjunto tem $1000$ exemplos e só $50$ têm rótulo. Qual a fração rotulada (em decimal)?`, 0.05, r`$50/1000=0{,}05$. Com poucos rótulos usa-se aprendizado semissupervisionado ou autossupervisionado.`),
      ]),
    ];
  })(),
};
