import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od } = unitKit('dl-regressao');

/** Convenção: $\hat y=wx+b$; resíduo $e=\hat y-y$; $\mathrm{MSE}=J=\tfrac1n\sum e_i^2$. Dados do curso: $(0,1),(1,3),(2,5),(3,7)$. */
export const dlRegressao: Unit = {
  id: 'dl-regressao',
  title: 'Regressão linear',
  summary: 'Reta ajustada a pontos, resíduos, erro quadrático médio, mínimos quadrados e descida do gradiente.',
  prerequisites: ['dl-mapa'],
  objectives: ['Calcular predições e resíduos de uma reta.', 'Calcular o MSE.', 'Obter a reta de mínimos quadrados em casos pequenos.', 'Dar um passo de descida do gradiente.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-regressao-1', 'A reta que melhor ajusta', 'Predição, resíduo e erro quadrático médio.', [
        c('O modelo linear', r`Com uma entrada, o modelo é uma reta: $\hat y=wx+b$. O **peso** $w$ é a inclinação e o **viés** $b$ é onde a reta corta o eixo $y$. Com várias entradas: $\hat y=\sum_jw_jx_j+b=\vec w\cdot\vec x+b$.`, { key: r`$\hat y=wx+b$: dois parâmetros, $w$ e $b$.`, math: [r`\hat y=w_1x_1+w_2x_2+b`] }),
        c('Resíduo e MSE', r`O **resíduo** de um ponto é $e_i=\hat y_i-y_i$. Elevar ao quadrado evita que erros positivos e negativos se cancelem e pune erros grandes. A perda é a média: $\mathrm{MSE}=\dfrac1n\sum_ie_i^2$.`, { key: r`$\mathrm{MSE}=\dfrac1n\sum_i(\hat y_i-y_i)^2\ge0$`, math: [r`\mathrm{MSE}=\frac1n\sum_{i=1}^n(\hat y_i-y_i)^2`] }),
        c('Mínimos quadrados', r`A reta que minimiza o MSE tem forma fechada: $w=\dfrac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^2}$ e $b=\bar y-w\bar x$. A reta passa pelo ponto das médias $(\bar x,\bar y)$.`, { key: r`$b=\bar y-w\bar x$: a reta passa por $(\bar x,\bar y)$.` }),
        num('mental', 1, ['linear-model'], r`Com $w=2$ e $b=1$, qual é a predição $\hat y$ para $x=3$?`, 7, r`$\hat y=2\cdot3+1=7$.`),
        num('mental', 1, ['linear-model', 'multi-feature'], r`$\hat y=w_1x_1+w_2x_2+b$ com $w=(2,-1)$, $b=3$ e $\vec x=(4,5)$. Quanto vale $\hat y$?`, 6, r`$2\cdot4-1\cdot5+3=8-5+3=6$.`),
        ch('naming', 1, ['linear-model'], r`Em $\hat y=wx+b$, como se chama o número $b$?`, [r`Viés (bias)`, r`Peso`, r`Resíduo`, r`Taxa de aprendizado`], r`$w$ é o peso (inclinação); $b$ é o viés (valor de $\hat y$ quando $x=0$).`),
        num('mental', 2, ['mse', 'residual'], r`Os resíduos de quatro pontos são $1,\,-2,\,3,\,0$. Qual é o MSE?`, 3.5, r`$(1+4+9+0)/4=14/4=3{,}5$.`),
        ch('complete', 2, ['mse'], r`Complete a definição do erro quadrático médio:`, [r`2`, r`1`, r`n`, r`\tfrac12`], r`O expoente $2$ evita cancelamento entre erros de sinais opostos e dá mais peso a erros grandes.`, { math: r`\mathrm{MSE}=\frac1n\sum_i(\hat y_i-y_i)^{${BLANK}}` }),
        ch('geometric', 2, ['mse', 'residual'], r`Para os pontos $(0,1),(1,3),(2,5),(3,7)$ e a reta $\hat y=2x+1$, qual é o MSE?`, [r`$0$: a reta passa por todos os pontos`, r`$1$`, r`$3{,}5$`, r`$14$`], r`$\hat y=1,3,5,7$ coincide com $y$: todos os resíduos são $0$.`, { visual: { name: 'RegressionFit', props: { w: 2, b: 1 }, caption: 'Mexa em w e b e acompanhe os resíduos.' } }),
        num('written', 3, ['mse', 'residual'], r`Para os pontos $(0,1),(1,3),(2,5),(3,7)$ e a reta $\hat y=x+1$, calcule o MSE. (Resíduos: $\hat y=1,2,3,4$ menos $y=1,3,5,7$.)`, 3.5, r`$e=(0,-1,-2,-3)$, $\sum e^2=0+1+4+9=14$ e $14/4=3{,}5$.`, { visual: { name: 'RegressionFit', props: { w: 1, b: 1 } } }),
        ch('error', 2, ['mse'], r`“O MSE pode ser negativo quando o modelo subestima os valores.” Qual é o erro?`, [r`O MSE é média de quadrados, logo nunca é negativo`, r`Não há erro`, r`O MSE só é negativo para $b<0$`, r`O MSE é a soma dos resíduos, sem quadrado`], r`Cada termo $e_i^2\ge0$, então $\mathrm{MSE}\ge0$; vale $0$ só se todos os resíduos forem $0$.`),
        num('written', 4, ['least-squares'], r`Pontos $(0,0),(1,1),(2,5)$: $\bar x=1$ e $\bar y=2$. Pelos mínimos quadrados, quanto vale $w$? (use $\sum(x-\bar x)(y-\bar y)$ e $\sum(x-\bar x)^2$)`, 2.5, r`$\sum(x-\bar x)(y-\bar y)=(-1)(-2)+0\cdot(-1)+(1)(3)=5$ e $\sum(x-\bar x)^2=2$, logo $w=5/2=2{,}5$.`),
        num('written', 4, ['least-squares'], r`Continuando: com $w=2{,}5$, $\bar x=1$ e $\bar y=2$, quanto vale $b=\bar y-w\bar x$?`, -0.5, r`$b=2-2{,}5\cdot1=-0{,}5$.`),
        od(2, ['training-loop', 'mse'], 'Ordene as etapas de ajustar uma reta aos dados.', ['Escolher o modelo $\\hat y=wx+b$', 'Calcular as predições $\\hat y_i$', 'Medir o erro com o MSE', 'Ajustar $w$ e $b$ para reduzir o MSE'], r`Modelo, predição, perda e ajuste.`, ['Ajustar os dados $y_i$ para combinar com a reta']),
        mt(2, ['linear-model', 'mse'], 'Associe cada símbolo ao seu significado.', [[r`$w$`, 'peso (inclinação)'], [r`$b$`, 'viés (intercepto)'], [r`$e_i=\hat y_i-y_i$`, 'resíduo'], [r`$\mathrm{MSE}$`, 'média dos resíduos ao quadrado']], r`Os quatro aparecem em toda regressão.`),
      ]),
      lesson('dl-regressao-2', 'Descida do gradiente', 'Dar passos contra a derivada da perda.', [
        c2('A perda como paisagem', r`Fixados os dados, $J(w)$ é uma curva (ou superfície, com vários parâmetros). A **derivada** $\dfrac{dJ}{dw}$ diz como $J$ muda com $w$: se for positiva, aumentar $w$ aumenta $J$; então devemos **diminuir** $w$.`, { key: r`Derivada $>0$: $J$ sobe com $w$ ⇒ desça diminuindo $w$.` }),
        c2('A regra de atualização', r`**Descida do gradiente**: $w\leftarrow w-\eta\,\dfrac{\partial J}{\partial w}$, com **taxa de aprendizado** $\eta>0$. O sinal de menos é o que faz $J$ cair. Para a reta, com $e_i=\hat y_i-y_i$: $\dfrac{\partial J}{\partial w}=\dfrac2n\sum e_ix_i$ e $\dfrac{\partial J}{\partial b}=\dfrac2n\sum e_i$.`, { key: r`$w\leftarrow w-\eta\,\partial J/\partial w$`, math: [r`w\leftarrow w-\eta\frac{\partial J}{\partial w},\qquad b\leftarrow b-\eta\frac{\partial J}{\partial b}`] }),
        c2('Escolhendo η', r`Se $\eta$ é **pequeno demais**, o treino é lento. Se é **grande demais**, os passos ultrapassam o mínimo e a perda oscila ou **diverge**. Em geral ajusta-se $\eta$ por tentativa, observando a curva da perda.`, { key: r`$\eta$ pequeno: lento. $\eta$ grande: diverge.` }),
        num('mental', 2, ['gradient-descent'], r`Seja $J(w)=(w-3)^2$. Quanto vale $dJ/dw$ em $w=5$?`, 4, r`$dJ/dw=2(w-3)=2\cdot2=4$ (positivo: devemos diminuir $w$).`),
        num('mental', 2, ['gradient-descent', 'learning-rate'], r`Com $J(w)=(w-3)^2$, $w=5$ e $\eta=0{,}25$, qual é o novo $w$ após um passo?`, 4, r`$w\leftarrow5-0{,}25\cdot4=4$: aproximou-se do mínimo em $w=3$.`),
        ch('error', 2, ['gradient-descent'], r`“O gradiente aponta para o mínimo da perda.” Qual é o erro?`, [r`O gradiente aponta para onde a perda **cresce** mais rápido; por isso andamos no sentido oposto`, r`Não há erro`, r`O gradiente é sempre zero fora do mínimo`, r`O gradiente aponta para o ponto dos dados mais próximo`], r`Por isso a regra tem o sinal de menos: $w\leftarrow w-\eta\,\partial J/\partial w$.`),
        ch('pattern', 3, ['learning-rate'], r`Com $\eta$ **muito grande**, o que tende a acontecer com a perda?`, [r`Oscila ou diverge, ultrapassando o mínimo a cada passo`, r`Cai suavemente até zero`, r`Fica sempre igual`, r`Cai mais devagar do que com $\eta$ pequeno, mas converge`], r`O passo ultrapassa o vale e pode até aumentar $J$ a cada iteração.`),
        num('mental', 3, ['gradient-descent', 'partial-derivatives-loss'], r`Um ponto $(x,y)=(2,4)$, modelo $\hat y=wx$ (sem viés) e $w=1$. Com $n=1$, qual é $\partial J/\partial w=2\,e\,x$? ($e=\hat y-y$)`, -8, r`$\hat y=2$, $e=2-4=-2$ e $\partial J/\partial w=2\cdot(-2)\cdot2=-8$ (negativo: aumentar $w$).`),
        num('mental', 3, ['gradient-descent', 'learning-rate'], r`Com $w=1$, $\partial J/\partial w=-8$ e $\eta=0{,}1$, qual é o novo $w$?`, 1.8, r`$w\leftarrow1-0{,}1\cdot(-8)=1{,}8$: subiu em direção a $w=2$ (que acerta o ponto).`),
        num('written', 4, ['partial-derivatives-loss'], r`Pontos $(1,2),(3,4)$, modelo $\hat y=wx+b$ com $w=0$ e $b=0$. Quanto vale $\partial J/\partial b=\frac2n\sum e_i$?`, -6, r`$e=(0-2,0-4)=(-2,-4)$ e $\frac22\,(-2-4)=-6$.`),
        num('written', 4, ['partial-derivatives-loss'], r`Mesmos pontos e parâmetros ($w=b=0$). Quanto vale $\partial J/\partial w=\frac2n\sum e_ix_i$?`, -14, r`$\frac22\,[(-2)(1)+(-4)(3)]=-2-12=-14$.`),
        mt(3, ['learning-rate', 'gradient-descent'], 'Associe cada situação ao efeito.', [[r`$\eta$ muito pequeno`, 'treino lento'], [r`$\eta$ muito grande`, 'oscilação ou divergência'], [r`$\partial J/\partial w>0$`, r`diminuir $w$ reduz $J$`], [r`$\partial J/\partial w=0$`, 'ponto estacionário (possível mínimo)']], r`A taxa controla o tamanho do passo; o sinal da derivada, o sentido.`),
        od(2, ['gradient-descent'], 'Monte a regra de atualização de $w$.', [r`$w$`, r`$\leftarrow$`, r`$w-\eta\,\dfrac{\partial J}{\partial w}$`], r`Atualiza-se $w$ subtraindo $\eta$ vezes a derivada.`, [r`$w+\eta\,\dfrac{\partial J}{\partial w}$`]),
        ch('geometric', 3, ['gradient-descent', 'mse'], r`Na figura, mudar $w$ de $1$ para $2$ (com $b=1$) leva o MSE de $3{,}5$ para:`, [r`$0$`, r`$14$`, r`$3{,}5$ (não muda)`, r`um valor negativo`], r`Com $w=2$ e $b=1$ a reta passa por todos os pontos: o mínimo da perda (zero).`, { visual: { name: 'RegressionFit', props: { w: 1, b: 1 } } }),
      ]),
    ];
  })(),
};
