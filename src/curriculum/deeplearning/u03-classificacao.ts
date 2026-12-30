import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, vc, mt, od } = unitKit('dl-classificacao');

/** Convenção: $z=\vec w\cdot\vec x+b$ (logit); $\sigma(z)=1/(1+e^{-z})$; $\mathrm{softmax}(\vec z)_i=e^{z_i}/\sum_je^{z_j}$; perda $=-\ln p_{\text{classe certa}}$ (logaritmo natural). */
export const dlClassificacao: Unit = {
  id: 'dl-classificacao',
  title: 'Regressão logística, softmax e entropia cruzada',
  summary: 'Da reta à probabilidade: sigmoide, fronteira de decisão, softmax e entropia cruzada.',
  prerequisites: ['dl-erros'],
  objectives: ['Calcular a sigmoide e interpretar o logit.', 'Achar a fronteira de decisão de um classificador linear.', 'Calcular softmax e entropia cruzada.', 'Usar o gradiente p menos y no logit.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-classificacao-1', 'Regressão logística', 'Uma reta, comprimida numa probabilidade.', [
        c('Do logit à probabilidade', r`Calculamos o **logit** $z=\vec w\cdot\vec x+b$ (pode ser qualquer real) e o comprimimos em $(0,1)$ pela **sigmoide** $\sigma(z)=\dfrac1{1+e^{-z}}$. Então $p=\sigma(z)$ é a probabilidade da classe $1$. Note $\sigma(0)=\tfrac12$ e $\sigma(-z)=1-\sigma(z)$.`, { key: r`$p=\sigma(\vec w\cdot\vec x+b)\in(0,1)$`, math: [r`\sigma(z)=\frac{1}{1+e^{-z}}`] }),
        c('A fronteira de decisão', r`Prever a classe $1$ quando $p>\tfrac12$ equivale a $z>0$. A **fronteira de decisão** é $\vec w\cdot\vec x+b=0$: uma reta (em 2D) ou um hiperplano. O vetor $\vec w$ é perpendicular a ela e aponta para o lado “classe $1$”.`, { key: r`Fronteira: $\vec w\cdot\vec x+b=0$ (ali, $p=\tfrac12$).` }),
        c('Odds e logit', r`As **odds** são $\dfrac{p}{1-p}$ e o logit é o logaritmo delas: $z=\ln\dfrac p{1-p}$. Por isso a sigmoide é a inversa do logit: logit alto ⇒ probabilidade perto de $1$; logit muito negativo ⇒ perto de $0$.`, { key: r`$z=\ln\dfrac{p}{1-p}$ (a sigmoide inverte isso).` }),
        num('mental', 1, ['sigmoid'], r`Quanto vale $\sigma(0)$?`, 0.5, r`$\sigma(0)=1/(1+e^0)=1/2$.`),
        num('mental', 2, ['sigmoid'], r`Se $\sigma(z)=0{,}8$, qual é $\sigma(-z)$?`, 0.2, r`$\sigma(-z)=1-\sigma(z)=0{,}2$.`),
        ch('pattern', 1, ['sigmoid'], r`Qual é o conjunto de valores que a sigmoide pode assumir?`, [r`O intervalo aberto $(0,1)$`, r`Qualquer número real`, r`Só $\{0,1\}$`, r`O intervalo $[-1,1]$`], r`A sigmoide comprime os reais em probabilidades; os extremos só são atingidos no limite.`),
        num('mental', 2, ['decision-boundary', 'logistic-regression'], r`$\vec w=(1,1)$, $b=-3$ e $\vec x=(1,2)$. Quanto vale o logit $z$?`, 0, r`$z=1+2-3=0$: o ponto está **na fronteira** e $p=\sigma(0)=\tfrac12$.`),
        ch('geometric', 3, ['decision-boundary'], r`Com $\vec w=(1,1)$ e $b=-3$, em qual lado da fronteira fica $\vec x=(3,3)$?`, [r`No lado da classe $1$ ($z=3>0$)`, r`No lado da classe $0$ ($z<0$)`, r`Exatamente na fronteira`, r`Fora do espaço de entrada`], r`$z=3+3-3=3>0$, logo $p=\sigma(3)>\tfrac12$.`),
        num('mental', 3, ['logit', 'sigmoid'], r`Se $p=0{,}75$, quanto valem as odds $p/(1-p)$?`, 3, r`$0{,}75/0{,}25=3$. O logit é $\ln3\approx1{,}1$.`),
        ch('error', 3, ['logistic-regression'], r`“A regressão logística é um algoritmo de regressão, pois devolve um número entre $0$ e $1$.” Qual é a objeção correta?`, [r`Apesar do nome, ela **classifica**: o número é uma probabilidade e a decisão usa um limiar`, r`Não há objeção`, r`Ela só devolve $0$ ou $1$, nunca probabilidades`, r`Ela só funciona com uma variável`], r`O nome é histórico; o alvo é uma classe.`),
        ch('notation', 3, ['logistic-regression', 'sigmoid'], r`Qual expressão escreve a probabilidade da classe $1$ na regressão logística?`, [r`$p=\sigma(\vec w\cdot\vec x+b)$`, r`$p=\vec w\cdot\vec x+b$`, r`$p=\ln(\vec w\cdot\vec x+b)$`, r`$p=\sigma(p)$`], r`Aplica-se a sigmoide ao logit; sem a sigmoide, o valor não ficaria em $(0,1)$.`),
        mt(3, ['logistic-regression', 'decision-boundary', 'sigmoid', 'logit'], 'Associe cada objeto à sua descrição.', [[r`$z=\vec w\cdot\vec x+b$`, 'logit (qualquer real)'], [r`$\sigma(z)$`, 'probabilidade em $(0,1)$'], [r`$z=0$`, 'fronteira de decisão'], [r`$p/(1-p)$`, 'odds']], r`O logit é o “placar bruto” e a sigmoide o transforma em probabilidade.`),
      ]),
      lesson('dl-classificacao-2', 'Softmax e entropia cruzada', 'Várias classes e a perda da probabilidade da resposta certa.', [
        c2('Softmax', r`Para $K$ classes há um logit por classe, $\vec z=(z_1,\dots,z_K)$. A **softmax** o transforma numa distribuição: $p_i=\dfrac{e^{z_i}}{\sum_je^{z_j}}$. Todos os $p_i>0$ e somam $1$. Adicionar a mesma constante a todos os logits não muda o resultado.`, { key: r`$p_i=e^{z_i}\big/\sum_je^{z_j}$; soma $1$.`, math: [r`p_i=\frac{e^{z_i}}{\sum_{j=1}^Ke^{z_j}}`] }),
        c2('Entropia cruzada', r`Se a classe certa é $c$ (alvo one-hot), a perda é $-\ln p_c$. No caso binário, $-[y\ln p+(1-y)\ln(1-p)]$. A perda é $0$ quando $p_c=1$ e **explode** quando $p_c\to0$: punir a confiança errada é o ponto.`, { key: r`Perda $=-\ln p_{\text{classe certa}}$`, math: [r`L=-\ln p_c`] }),
        c2('O gradiente limpo', r`Com softmax (ou sigmoide) e entropia cruzada, a derivada da perda em relação ao logit é simplesmente $\dfrac{\partial L}{\partial z_i}=p_i-y_i$ (probabilidade prevista menos alvo). Se $p_c=0{,}8$, o logit da classe certa recebe $-0{,}2$.`, { key: r`$\partial L/\partial z_i=p_i-y_i$` }),
        num('mental', 1, ['softmax'], r`Os logits são $(0,0,0,0)$. Qual é a probabilidade de cada classe?`, 0.25, r`Todas as exponenciais valem $1$; cada uma recebe $1/4$.`),
        num('mental', 3, ['softmax'], r`Os logits são $(\ln3,\,0)$. Qual é a probabilidade da primeira classe?`, 0.75, r`$e^{\ln3}=3$ e $e^0=1$: $p_1=3/(3+1)=0{,}75$.`),
        vc('mental', 3, ['softmax'], r`Os logits são $(\ln 2,\,0,\,0)$. Escreva o vetor de probabilidades $(p_1,p_2,p_3)$ em frações ou decimais.`, [0.5, 0.25, 0.25], r`As exponenciais são $2,1,1$, de soma $4$: $(2/4,1/4,1/4)$.`, { placeholder: 'Ex.: (0.5, 0.25, 0.25)' }),
        ch('error', 3, ['softmax'], r`“Se os logits são $(2,1)$, a softmax dá $(2,1)$.” Qual é o erro?`, [r`A softmax exponencia e **normaliza** para somar $1$; o resultado é $(e^2,e^1)/(e^2+e^1)$`, r`Não há erro`, r`A softmax devolve apenas o índice do maior`, r`A softmax devolve $(1,0)$ sempre`], r`Saídas de softmax são probabilidades positivas que somam $1$.`),
        num('mental', 3, ['cross-entropy'], r`A rede deu à classe certa a probabilidade $p=e^{-3}$. Qual é a perda $-\ln p$?`, 3, r`$-\ln e^{-3}=3$.`),
        ch('pattern', 3, ['cross-entropy'], r`Duas redes erram o mesmo exemplo: uma dá $p_c=0{,}4$ e a outra $p_c=0{,}01$ à classe certa. Qual tem perda **maior**?`, [r`A segunda, que estava muito confiante no erro`, r`A primeira`, r`As duas têm a mesma perda`, r`Nenhuma: perda é zero se errar`], r`$-\ln0{,}01\approx4{,}6$ é maior que $-\ln0{,}4\approx0{,}9$.`),
        num('mental', 3, ['cross-entropy', 'gradient-logit'], r`Com softmax e entropia cruzada, $p_c=0{,}8$ para a classe certa ($y_c=1$). Quanto vale $\partial L/\partial z_c=p_c-y_c$?`, -0.2, r`$0{,}8-1=-0{,}2$: o gradiente empurra o logit certo para cima ($z\leftarrow z-\eta(-0{,}2)$).`),
        num('mental', 3, ['cross-entropy', 'gradient-logit'], r`Para uma classe **errada** com $p=0{,}3$ e alvo $y=0$, quanto vale $\partial L/\partial z=p-y$?`, 0.3, r`$0{,}3-0=0{,}3$: o gradiente empurra esse logit para baixo.`),
        ch('complete', 3, ['cross-entropy'], r`Complete a perda de entropia cruzada para a classe certa $c$:`, [r`-\ln p_c`, r`\ln p_c`, r`p_c`, r`1-p_c^2`], r`$-\ln p_c\ge0$, é $0$ quando $p_c=1$ e cresce sem limite quando $p_c\to0$.`, { math: r`L=${BLANK}` }),
        od(3, ['softmax', 'cross-entropy'], 'Ordene o cálculo da perda de uma classificação em $K$ classes.', ['Calcular os logits $z_i$', 'Aplicar a softmax para obter $p_i$', 'Pegar $p_c$ da classe certa', 'Calcular $L=-\\ln p_c$'], r`Logits, probabilidades, probabilidade da resposta certa e perda.`, ['Aplicar a sigmoide à perda']),
      ]),
    ];
  })(),
};
