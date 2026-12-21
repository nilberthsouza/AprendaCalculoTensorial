import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-variacional');

/** Convenção: $\delta$ denota variação com $t$ (ou $x$) fixo; os extremos do caminho são sempre mantidos fixos. */
export const maVariacional: Unit = {
  id: 'ma-variacional',
  title: 'Cálculo variacional',
  summary: 'Funcionais, o princípio de Hamilton (ação estacionária) e as equações de Euler–Lagrange.',
  prerequisites: ['ma-fundamentos'],
  objectives: ['Distinguir função de funcional e calcular funcionais simples.', 'Enunciar o princípio de Hamilton.', 'Deduzir e aplicar a equação de Euler–Lagrange.', 'Reconhecer coordenadas cíclicas.'],
  lessons: [
    (() => {
      const c = card(1);
      return lesson('ma-variacional-1', 'Funcionais', 'Funções de funções: associam um número a uma curva inteira.', [
        c(
          'Função e funcional',
          r`Uma **função** recebe um número e devolve um número: $f(x)=x^2$. Um **funcional** recebe uma **função inteira** (uma curva) e devolve um número. Exemplo: $J[y]=\displaystyle\int_0^1y(x)\,dx$ é a área sob a curva $y$. Os colchetes lembram que o argumento é uma função. O resultado é um número: a variável $x$ foi “consumida” pela integral.`,
        ),
        ch('pattern', 1, ['functional'], r`Qual destes objetos é um **funcional**?`, [r`$J[y]=\displaystyle\int_0^1y(x)^2\,dx$`, r`$f(x)=x^2+1$`, r`$g(a,b)=a+b$`, r`$h(t)=\sin t$`], r`Só $J$ recebe uma função $y$ como argumento e devolve um número. Os demais recebem números.`),
        num('mental', 2, ['functional'], r`Para $J[y]=\int_0^1y(x)\,dx$, qual é $J$ avaliado em $y(x)=2x$?`, 1, r`$\int_0^12x\,dx=[x^2]_0^1=1$.`),
        c(
          'O funcional típico',
          r`Em mecânica e geometria aparecem funcionais da forma $J[y]=\displaystyle\int_a^bF\big(x,y(x),y'(x)\big)\,dx$, onde $F$ é uma função dada de três variáveis e $y'=dy/dx$. Para cada curva $y$ obtemos um número. O **cálculo variacional** procura as curvas que tornam $J$ um extremo (em geral, mínimo).`,
          { math: [r`J[y]=\int_a^bF\big(x,y,y'\big)\,dx`] },
        ),
        num('written', 2, ['functional'], r`Para $J[y]=\int_0^1(y')^2\,dx$, calcule $J$ na curva $y=3x$.`, 9, r`$y'=3$, então $J=\int_0^19\,dx=9$.`),
        num('written', 3, ['functional'], r`O comprimento da curva $y(x)$ entre $x=a$ e $x=b$ é o funcional $J[y]=\int_a^b\sqrt{1+y'^2}\,dx$. Qual o comprimento do segmento $y=\tfrac34x$ de $x=0$ até $x=4$?`, 5, r`$y'=\tfrac34$, $\sqrt{1+\tfrac9{16}}=\tfrac54$, e $J=4\cdot\tfrac54=5$ (triângulo $3$–$4$–$5$).`),
        c(
          'Problemas clássicos',
          r`Alguns problemas históricos: a **geodésica** (curva de menor comprimento entre dois pontos), a **braquistócrona** (curva de descida mais rápida sob gravidade, entre dois pontos), o **princípio de Fermat** (a luz segue o caminho de tempo estacionário) e a **superfície mínima** (película de sabão). Todos pedem a curva ou superfície que extremiza um funcional.`,
        ),
        mt(2, ['functional'], 'Associe o problema clássico à grandeza extremizada.', [
          ['Geodésica', 'comprimento da curva'],
          ['Braquistócrona', 'tempo de descida'],
          ['Princípio de Fermat', 'tempo de percurso da luz'],
          ['Película de sabão', 'área da superfície'],
        ], r`Cada um é um funcional diferente de uma curva (ou superfície).`),
        ch('error', 3, ['functional'], r`“Como $J[y]=\int_0^1y\,dx$ tem $x$ dentro da integral, o resultado depende de $x$.” Qual é o erro?`, [r`$x$ é variável de integração e some no resultado: $J$ depende só da curva $y$, é um número.`, r`O resultado é uma função de $x$ sempre.`, r`A integral nunca existe.`, r`$J$ depende do ponto $x=1/2$.`], r`Integrar sobre $x$ de $0$ a $1$ elimina $x$: o valor depende da forma de $y$ inteira, não de um $x$ particular.`),
        asm(3, ['functional'], r`Monte o funcional comprimento de arco.`, [r`$J[y]$`, r`$=$`, r`$\int_a^b$`, r`$\sqrt{1+y'^2}\,dx$`], [r`$\sqrt{1+y^2}\,dx$`, r`$y'^2\,dx$`], r`O elemento de comprimento é $\sqrt{dx^2+dy^2}=\sqrt{1+y'^2}\,dx$.`),
      ]);
    })(),
    (() => {
      const c = card(2);
      return lesson('ma-variacional-2', 'Princípio de Hamilton', 'A ação e o caminho de ação estacionária.', [
        c(
          'A ação',
          r`Dada a Lagrangiana $L(q,\dot q,t)=T-V$, definimos a **ação** de um caminho $q(t)$, entre os instantes $t_1$ e $t_2$, como $S[q]=\displaystyle\int_{t_1}^{t_2}L\big(q(t),\dot q(t),t\big)\,dt$. A ação é um funcional do caminho $q(t)$: cada curva possível tem sua ação, medida em joule·segundo.`,
          { math: [r`S[q]=\int_{t_1}^{t_2}L(q,\dot q,t)\,dt`] },
        ),
        ch('naming', 1, ['hamilton-principle'], r`Como se chama o funcional $S[q]=\int_{t_1}^{t_2}L\,dt$?`, ['Ação', 'Energia', 'Momento', 'Hamiltoniano'], r`É a **ação**. A energia é um número em cada instante; a ação é uma integral sobre o caminho todo.`),
        num('written', 2, ['hamilton-principle'], r`Uma partícula de $1$ kg fica em repouso a $2$ m de altura ($V=mgh=20$ J, $T=0$, $g=10$). Qual a ação durante $3$ s, em J·s?`, -60, r`$L=T-V=-20$ (constante), então $S=-20\cdot3=-60$ J·s.`),
        c(
          'O princípio de Hamilton',
          r`O **princípio de Hamilton** afirma: entre duas configurações fixas, $q(t_1)$ e $q(t_2)$, o movimento real é aquele para o qual a ação é **estacionária**, $\delta S=0$, ou seja, a variação de primeira ordem de $S$ se anula para qualquer variação do caminho $\delta q(t)$ com $\delta q(t_1)=\delta q(t_2)=0$. “Estacionária” **não** garante mínimo: para tempos curtos costuma ser mínimo, mas pode ser sela.`,
          { math: [r`\delta S=\delta\int_{t_1}^{t_2}L\,dt=0,\qquad \delta q(t_1)=\delta q(t_2)=0`] },
        ),
        ch('error', 3, ['hamilton-principle'], r`“O princípio de Hamilton diz que a trajetória real sempre minimiza a ação.” Qual é o erro?`, [r`Ele só exige que a ação seja **estacionária** ($\delta S=0$); pode ser mínimo, máximo ou ponto de sela.`, r`Na verdade ele diz que a ação é sempre máxima.`, r`Na verdade ele exige $S=0$ para a trajetória real.`, r`Na verdade ele vale só sem forças.`], r`$\delta S=0$ significa que um pequeno desvio não muda $S$ em primeira ordem, o que não implica mínimo.`),
        ch('complete', 2, ['hamilton-principle'], r`Complete o princípio de Hamilton para o movimento real:`, [r`0`, r`S`, r`T+V`, r`\infty`], r`A ação é estacionária: $\delta S=0$.`, { math: r`\delta\int_{t_1}^{t_2}L\,dt=${BLANK}` }),
        ch('geometric', 3, ['hamilton-principle'], r`Em um gráfico $q\times t$, várias curvas ligam $(t_1,q_1)$ a $(t_2,q_2)$; uma delas é a real. Em quais instantes a variação $\delta q(t)$ vale **zero**?`, [r`Apenas nos extremos $t_1$ e $t_2$`, r`Em todos os instantes`, r`Apenas no instante médio`, r`Em nenhum instante`], r`Todas as curvas comparadas têm os mesmos extremos; entre eles elas se afastam, então $\delta q\neq0$ no interior.`),
        c(
          'Por que o princípio importa',
          r`O princípio de Hamilton é uma afirmação sobre o caminho inteiro, sem mencionar coordenadas: vale em qualquer sistema de coordenadas, e as equações de movimento resultantes têm a mesma forma em todas. Também generaliza-se para campos, relatividade e teoria quântica. Na próxima lição derivamos as equações de Euler–Lagrange a partir de $\delta S=0$.`,
        ),
        num('written', 3, ['hamilton-principle'], r`Partícula livre ($L=\tfrac12m\dot x^2$) com $m=2$ kg, que vai de $x=0$ em $t=0$ a $x=6$ m em $t=2$ s com velocidade constante $v=3$ m/s. Calcule a ação, em J·s.`, 18, r`$L=\tfrac12\cdot2\cdot9=9$ J (constante), $S=9\cdot2=18$ J·s.`),
        asm(3, ['hamilton-principle'], r`Monte a ação de um caminho $q(t)$.`, [r`$S[q]$`, r`$=$`, r`$\int_{t_1}^{t_2}$`, r`$L(q,\dot q,t)\,dt$`], [r`$H(q,p,t)\,dt$`, r`$L\,dq$`], r`A ação é a integral da Lagrangiana no tempo.`),
      ]);
    })(),
    (() => {
      const c = card(3);
      return lesson('ma-variacional-3', 'Equações de Euler–Lagrange', 'De δS = 0 às equações de movimento.', [
        c(
          'O resultado',
          r`Para $J[y]=\int_a^bF(x,y,y')\,dx$ com extremos fixos, uma curva extremal obedece à **equação de Euler–Lagrange**. Na mecânica, $x\to t$, $y\to q$, $F\to L$: obtemos uma equação por coordenada generalizada.`,
          { math: [r`\frac{d}{dx}\frac{\partial F}{\partial y'}-\frac{\partial F}{\partial y}=0\qquad\Longleftrightarrow\qquad \frac{d}{dt}\frac{\partial L}{\partial\dot q_j}-\frac{\partial L}{\partial q_j}=0`] },
        ),
        ch('complete', 2, ['euler-lagrange'], r`Complete a equação de Euler–Lagrange para $F(x,y,y')$:`, [r`\dfrac{\partial F}{\partial y}`, r`\dfrac{\partial F}{\partial y'}`, r`\dfrac{\partial F}{\partial x}`, r`F`], r`O segundo termo é $\partial F/\partial y$ (derivada em relação a $y$, mantendo $y'$ fixo).`, { math: r`\dfrac{d}{dx}\dfrac{\partial F}{\partial y'}-${BLANK}=0` }),
        c(
          'Dedução em passos',
          r`Seja $y_\varepsilon(x)=y(x)+\varepsilon\eta(x)$, com $\eta(a)=\eta(b)=0$ (extremos fixos). Então $J(\varepsilon)=J[y_\varepsilon]$ é uma função comum de $\varepsilon$, e $y$ é extremal quando $J'(0)=0$. Derivando sob a integral, $J'(0)=\int_a^b\big(F_y\eta+F_{y'}\eta'\big)dx$. Integrando por partes o segundo termo, o termo de fronteira $F_{y'}\eta\big|_a^b$ some (pois $\eta$ se anula nos extremos), e sobra $\int_a^b\big(F_y-\tfrac{d}{dx}F_{y'}\big)\eta\,dx=0$ para todo $\eta$.`,
        ),
        od(4, ['euler-lagrange', 'fundamental-lemma'], 'Ordene a dedução da equação de Euler–Lagrange.', [
          r`Comparar $y_\varepsilon=y+\varepsilon\eta$ com $\eta(a)=\eta(b)=0$.`,
          r`Exigir $\dfrac{dJ}{d\varepsilon}\Big|_{\varepsilon=0}=0$ e derivar sob a integral: $\int(F_y\eta+F_{y'}\eta')\,dx$.`,
          r`Integrar por partes o termo com $\eta'$; o termo de fronteira se anula.`,
          r`Obter $\int\big(F_y-\tfrac{d}{dx}F_{y'}\big)\eta\,dx=0$ para todo $\eta$.`,
          r`Pelo lema fundamental, $\dfrac{d}{dx}F_{y'}-F_y=0$.`,
        ], r`O lema fundamental do cálculo variacional diz que, se $\int g\,\eta\,dx=0$ para todo $\eta$ suave nulo nos extremos, então $g\equiv0$.`, [r`Impor $\eta\equiv0$ em todo o intervalo.`]),
        c(
          'Exemplos: reta e Newton',
          r`**Reta:** para $F=\sqrt{1+y'^2}$, $F_y=0$ e $F_{y'}=y'/\sqrt{1+y'^2}$. A equação diz que $F_{y'}$ é constante, logo $y'$ é constante: $y$ é uma reta. **Newton:** para $L=\tfrac12m\dot x^2-V(x)$, $\partial L/\partial\dot x=m\dot x$ e $\partial L/\partial x=-V'(x)$, de modo que a equação de Euler–Lagrange dá $m\ddot x=-V'(x)$, a 2ª lei de Newton para força conservativa.`,
        ),
        mt(3, ['euler-lagrange'], 'Associe cada $F$ à equação diferencial de Euler–Lagrange resultante.', [
          [r`$F=\sqrt{1+y'^2}$`, r`$y''=0$`],
          [r`$F=\tfrac12y'^2+y$`, r`$y''=1$`],
          [r`$F=\tfrac12y'^2-\tfrac12y^2$`, r`$y''+y=0$`],
        ], r`Segundo: $\tfrac{d}{dx}(y')-1=0$. Terceiro: $\tfrac{d}{dx}(y')-(-y)=0$.`),
        num('mental', 3, ['euler-lagrange'], r`Para $L=\tfrac12m\dot x^2-mgx$ ($x$ para cima), a equação de Euler–Lagrange dá $\ddot x=c$. Qual é $c$ com $g=10$?`, -10, r`$m\ddot x-(-mg)=0$, ou seja, $\ddot x=-g=-10$ m/s².`),
        num('written', 3, ['euler-lagrange'], r`Para $L=\tfrac12m\dot x^2-\tfrac12kx^2$, a equação é $\ddot x=-c\,x$. Calcule $c$ com $m=3$ e $k=12$.`, 4, r`$m\ddot x+kx=0\Rightarrow\ddot x=-(k/m)x$, então $c=12/3=4$ (e $\omega=2$).`),
        num('written', 3, ['euler-lagrange', 'functional'], r`A extremal de $J=\int_0^1(y')^2dx$ com $y(0)=0$ e $y(1)=2$ vale $y(1/2)=$ ?`, 1, r`$F=y'^2$ dá $\tfrac{d}{dx}(2y')=0$, logo $y''=0$ e $y=2x$. Então $y(1/2)=1$.`),
        c(
          'Coordenada cíclica',
          r`Se $L$ **não depende** de uma coordenada $q_k$ (só de $\dot q_k$), $q_k$ é **cíclica** (ou ignorável). Então $\partial L/\partial q_k=0$ e a equação de Euler–Lagrange diz $\dfrac{d}{dt}\dfrac{\partial L}{\partial\dot q_k}=0$: o momento $p_k=\partial L/\partial\dot q_k$ é **constante**. Uma simetria (invariância sob mudar $q_k$) gera uma lei de conservação.`,
        ),
        ch('pattern', 3, ['cyclic-coordinate'], r`Qual Lagrangiana tem $x$ como coordenada cíclica?`, [r`$L=\tfrac12m\dot x^2$`, r`$L=\tfrac12m\dot x^2-\tfrac12kx^2$`, r`$L=\tfrac12m\dot x^2-mgx$`, r`$L=\tfrac12m\dot x^2+x^2$`], r`Só a partícula livre não depende de $x$; nela $p=m\dot x$ é constante.`),
        ch('error', 4, ['euler-lagrange'], r`Um aluno escreve a equação de Euler–Lagrange como $\dfrac{d}{dt}\dfrac{\partial L}{\partial q}-\dfrac{\partial L}{\partial\dot q}=0$. Qual é o erro?`, [r`Trocou os papéis: o termo com $d/dt$ leva $\partial L/\partial\dot q$ e o outro leva $\partial L/\partial q$.`, r`Está correto.`, r`Falta multiplicar tudo por $m$.`, r`Deveria ser $\partial^2L/\partial q^2=0$.`], r`Com a ordem trocada, para $L=\tfrac12m\dot x^2$ daria $0-m\dot x=0$ (absurdo). A forma correta é $\tfrac{d}{dt}\partial L/\partial\dot q-\partial L/\partial q=0$.`),
      ]);
    })(),
  ],
};
