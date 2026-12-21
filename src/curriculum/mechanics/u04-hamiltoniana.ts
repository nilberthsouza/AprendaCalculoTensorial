import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-hamiltoniana');

/** Convenção: $p_j=\partial L/\partial\dot q_j$ (momento canônico); $H=\sum_jp_j\dot q_j-L$ expresso em $(q,p,t)$. */
export const maHamiltoniana: Unit = {
  id: 'ma-hamiltoniana',
  title: 'Mecânica Hamiltoniana',
  summary: 'Momentos generalizados, transformação de Legendre, Hamiltoniano e equações canônicas.',
  prerequisites: ['ma-lagrangiana'],
  objectives: ['Calcular momentos generalizados.', 'Aplicar a transformação de Legendre.', 'Construir H(q, p) a partir de L.', 'Escrever e usar as equações canônicas de Hamilton.'],
  lessons: [
    (() => {
      const c = card(1);
      return lesson('ma-hamiltoniana-1', 'Coordenadas e momentos generalizados', 'O momento conjugado a cada coordenada.', [
        c(
          'O momento conjugado',
          r`A cada coordenada generalizada $q_j$ associamos o **momento generalizado** (ou **conjugado**) $p_j=\dfrac{\partial L}{\partial\dot q_j}$. Para $L=\tfrac12m\dot x^2-V(x)$, $p=m\dot x$: o momento linear de sempre. Mas o conceito é mais geral: a dimensão de $p_j$ depende de $q_j$, de modo que o produto $p_jq_j$ sempre tem dimensão de **ação** (energia·tempo).`,
          { math: [r`p_j=\frac{\partial L}{\partial\dot q_j}`] },
        ),
        ch('naming', 1, ['generalized-momentum'], r`Como se chama $p_j=\partial L/\partial\dot q_j$?`, ['Momento generalizado (conjugado a $q_j$)', 'Força generalizada', 'Energia cinética', 'Velocidade generalizada'], r`É o momento canônico ou conjugado. A força generalizada é $Q_j$ e a velocidade é $\dot q_j$.`),
        c(
          'Exemplos: momento angular e linear',
          r`No pêndulo, $L=\tfrac12ml^2\dot\theta^2+mgl\cos\theta$ dá $p_\theta=ml^2\dot\theta$: é o **momento angular** em torno do pivô. Em polares, $L=\tfrac12m(\dot r^2+r^2\dot\theta^2)-V(r)$ dá $p_r=m\dot r$ (linear) e $p_\theta=mr^2\dot\theta$ (angular). Portanto $p_j$ **nem sempre** é “massa vezes velocidade”.`,
        ),
        num('mental', 2, ['generalized-momentum'], r`Pêndulo com $m=2$ kg, $l=1$ m e $\dot\theta=3$ rad/s. Quanto vale $p_\theta=ml^2\dot\theta$?`, 6, r`$p_\theta=2\cdot1\cdot3=6$ kg·m²/s.`),
        num('mental', 2, ['generalized-momentum'], r`Em polares, com $m=3$ kg e $\dot r=4$ m/s, quanto vale $p_r$?`, 12, r`$p_r=\partial L/\partial\dot r=m\dot r=12$ kg·m/s.`),
        ch('error', 3, ['generalized-momentum'], r`“O momento generalizado é sempre $p_j=m\dot q_j$.” Qual é o erro?`, [r`Para $q_j=\theta$ em polares, $p_\theta=mr^2\dot\theta\neq m\dot\theta$; $p_j$ é sempre $\partial L/\partial\dot q_j$.`, r`Está correto.`, r`$p_j$ é sempre igual à energia.`, r`$p_j=\partial L/\partial q_j$.`], r`O fator $r^2$ vem da geometria. A definição correta é a derivada de $L$ em relação a $\dot q_j$.`),
        c(
          'Invertendo velocidades e momentos',
          r`Para passar da descrição $(q,\dot q)$ para $(q,p)$ precisamos poder **resolver** $p_j=\partial L/\partial\dot q_j$ para $\dot q_j$. Isso é possível quando a matriz $\partial^2L/\partial\dot q_j\partial\dot q_k$ é invertível; em sistemas usuais ela é a matriz de massa, positiva. No oscilador, $p=m\dot x\Rightarrow\dot x=p/m$.`,
        ),
        ch('complete', 2, ['generalized-momentum'], r`Complete a definição do momento generalizado:`, [r`\dot q_j`, r`q_j`, r`t`, r`p_j`], r`O momento é a derivada de $L$ em relação à **velocidade** generalizada $\dot q_j$.`, { math: r`p_j=\dfrac{\partial L}{\partial\,${BLANK}}` }),
        num('mental', 3, ['generalized-momentum'], r`Em polares, $p_\theta=mr^2\dot\theta$. Com $m=2$, $r=1$ e $p_\theta=8$, quanto vale $\dot\theta$?`, 4, r`$\dot\theta=p_\theta/(mr^2)=8/2=4$ rad/s.`),
        asm(2, ['generalized-momentum'], r`Monte a definição do momento generalizado.`, [r`$p_j$`, r`$=$`, r`$\dfrac{\partial L}{\partial\dot q_j}$`], [r`$\dfrac{\partial L}{\partial q_j}$`, r`$m\dot q_j^2$`], r`O momento é a derivada de $L$ em relação à velocidade generalizada.`),
      ]);
    })(),
    (() => {
      const c = card(2);
      return lesson('ma-hamiltoniana-2', 'Transformação de Legendre', 'Trocar uma variável pela sua derivada sem perder informação.', [
        c(
          'A ideia',
          r`Dada uma função $f(x)$, queremos usar a **inclinação** $s=f'(x)$ como nova variável, sem perder informação. Se $f''(x)\neq0$ (por exemplo $f$ convexa), $s=f'(x)$ é invertível e podemos escrever $x=x(s)$. A **transformada de Legendre** é $g(s)=s\,x(s)-f\big(x(s)\big)$. Em termos de $f(x)=\tfrac12ax^2$: $s=ax$, $x=s/a$ e $g(s)=\dfrac{s^2}{2a}$.`,
          { math: [r`g(s)=s\,x-f(x),\qquad s=f'(x)`] },
        ),
        num('mental', 3, ['legendre-transform'], r`Para $f(x)=\tfrac12\cdot4x^2$, calcule $g(s)=s^2/(2a)$ em $s=8$ (aqui $a=4$).`, 8, r`$g(8)=\dfrac{64}{2\cdot4}=8$.`),
        ch('complete', 3, ['legendre-transform'], r`Complete a definição da transformada de Legendre:`, [r`f(x)`, r`f'(x)`, r`x`, r`s`], r`$g(s)=s\,x-f(x)$, com $x$ escrito como função de $s=f'(x)$.`, { math: r`g(s)=s\,x-${BLANK}` }),
        c(
          'Interpretação geométrica',
          r`A reta tangente a $f$ em $x$ tem inclinação $s$ e corta o eixo vertical em $f(x)-s\,x=-g(s)$. Portanto $g(s)$ é **menos o intercepto** da tangente de inclinação $s$: a curva $f$ pode ser descrita igualmente pela família de suas tangentes. Por exemplo, para $f=x^2$ em $x=1$: inclinação $s=2$, intercepto $f(1)-2\cdot1=-1$, e então $g(2)=1$ (de fato $g(s)=s^2/4$).`,
        ),
        num('written', 3, ['legendre-transform'], r`Para $f(x)=x^2$, a transformada é $g(s)=s^2/4$. Quanto vale $g(6)$?`, 9, r`$g(6)=36/4=9$. Verificação: $s=2x=6\Rightarrow x=3$ e $g=sx-f=18-9=9$.`),
        od(3, ['legendre-transform'], 'Ordene o cálculo da transformada de Legendre de $f(x)=x^2$.', [
          r`Definir $s=f'(x)=2x$.`,
          r`Inverter: $x=s/2$.`,
          r`Montar $g=s\,x-f(x)$ com $x=s/2$.`,
          r`Simplificar: $g(s)=\dfrac{s^2}{2}-\dfrac{s^2}{4}=\dfrac{s^2}{4}$.`,
        ], r`O passo crítico é escrever tudo em função de $s$; sobrar $x$ no resultado é erro.`, [r`Deixar $g=s\,x-x^2$ com $x$ no resultado.`]),
        ch('pattern', 3, ['legendre-transform'], r`Para qual $f$ a inclinação $s=f'(x)$ é invertível (transformada bem definida)?`, [r`$f(x)=e^x$`, r`$f(x)=5x+1$`, r`$f(x)=7$`, r`$f(x)=0$`], r`Para $e^x$, $f''=e^x>0$ e $s=e^x$ é invertível. Nos outros três $f'$ é constante: $x$ não pode ser recuperado de $s$.`),
        ch('error', 3, ['legendre-transform'], r`Um aluno calcula $g(s)=s\,x-x^2$ para $f=x^2$ e deixa $x$ no resultado. Qual é o erro?`, [r`A transformada deve ser função de $s$ apenas: falta substituir $x=s/2$.`, r`Está correto: $g$ depende de $x$.`, r`O sinal de $f$ deveria ser $+$.`, r`Deveria derivar $g$ em relação a $x$.`], r`Em $g(s)$, a variável é a inclinação. Com $x=s/2$: $g=s^2/2-s^2/4=s^2/4$.`),
        c(
          'Aplicação à mecânica',
          r`Fixando $q$ e $t$, tratamos $L$ como função de $\dot q$ e fazemos a transformada de Legendre com $p=\partial L/\partial\dot q$: $H(q,p,t)=p\,\dot q-L$, com $\dot q$ escrito em função de $(q,p,t)$. Como o roteiro anterior, $\dot q$ é a “variável velha”, $p$ é a “inclinação” e $H$ é a função “nova”. Por isso o Hamiltoniano é a transformada de Legendre da Lagrangiana na velocidade.`,
        ),
      ]);
    })(),
    (() => {
      const c = card(3);
      return lesson('ma-hamiltoniana-3', 'O Hamiltoniano', 'Construir H(q, p) a partir de L.', [
        c(
          'Definição',
          r`O **Hamiltoniano** é $H(q,p,t)=\displaystyle\sum_jp_j\dot q_j-L$, com todos os $\dot q_j$ eliminados em favor dos $p_j$. Exemplo: $L=\tfrac12m\dot x^2-V(x)$ dá $p=m\dot x$, logo $p\dot x-L=m\dot x^2-\tfrac12m\dot x^2+V=\tfrac12m\dot x^2+V=\dfrac{p^2}{2m}+V(x)$.`,
          { math: [r`H=\sum_jp_j\dot q_j-L,\qquad H=\frac{p^2}{2m}+V(x)`] },
        ),
        ch('complete', 2, ['hamiltonian'], r`Complete o Hamiltoniano de uma partícula numa dimensão:`, [r`V(x)`, r`-V(x)`, r`\dot x`, r`m\dot x`], r`$H=T+V=\dfrac{p^2}{2m}+V(x)$.`, { math: r`H=\dfrac{p^2}{2m}+${BLANK}` }),
        od(3, ['hamiltonian', 'generalized-momentum'], 'Ordene a construção do Hamiltoniano.', [
          r`Escrever $L(q,\dot q,t)=T-V$.`,
          r`Calcular $p_j=\partial L/\partial\dot q_j$.`,
          r`Inverter: obter $\dot q_j(q,p,t)$.`,
          r`Montar $H=\sum_jp_j\dot q_j-L$.`,
          r`Substituir $\dot q_j(q,p,t)$ para ter $H$ só em $(q,p,t)$.`,
        ], r`A inversão de $p_j$ para $\dot q_j$ é o que impede deixar velocidades no resultado.`, [r`Deixar as velocidades $\dot q_j$ em $H$.`]),
        c(
          'Oscilador e pêndulo',
          r`Oscilador: $H=\dfrac{p^2}{2m}+\tfrac12kq^2$. Pêndulo: $p_\theta=ml^2\dot\theta$, então $H=\dfrac{p_\theta^2}{2ml^2}-mgl\cos\theta$. Campo central em polares: $H=\dfrac{p_r^2}{2m}+\dfrac{p_\theta^2}{2mr^2}+V(r)$. Em todos, a cinética é uma forma quadrática nos momentos, e a potencial permanece função das coordenadas.`,
        ),
        num('mental', 2, ['hamiltonian'], r`Oscilador com $m=2$ e $k=8$, em $q=1$ e $p=4$. Quanto vale $H=\dfrac{p^2}{2m}+\tfrac12kq^2$?`, 8, r`$\dfrac{16}{4}+\tfrac12\cdot8\cdot1=4+4=8$.`),
        num('written', 3, ['hamiltonian'], r`Pêndulo com $m=1$, $l=1$, $g=10$, em $\theta=0$ e $p_\theta=2$. Quanto vale $H=\dfrac{p_\theta^2}{2ml^2}-mgl\cos\theta$?`, -8, r`$\dfrac42-10\cdot1=2-10=-8$ J.`),
        mt(3, ['hamiltonian'], 'Associe cada sistema ao seu Hamiltoniano.', [
          ['Oscilador harmônico', r`$\dfrac{p^2}{2m}+\tfrac12kq^2$`],
          ['Queda livre', r`$\dfrac{p^2}{2m}+mgq$`],
          ['Pêndulo simples', r`$\dfrac{p_\theta^2}{2ml^2}-mgl\cos\theta$`],
          ['Partícula livre', r`$\dfrac{p^2}{2m}$`],
        ], r`Cada $H$ é a energia total: cinética nos momentos mais a potencial nas coordenadas.`),
        c(
          'H nem sempre é T + V',
          r`$H=T+V$ vale quando os vínculos são escleronômicos (não dependem de $t$) e $T$ é quadrática nas velocidades. Caso contrário, $H$ continua sendo bem definido, mas **não** é a energia. Na conta na argola girante, $H=\dfrac{p_\theta^2}{2mR^2}-\tfrac12mR^2\Omega^2\sin^2\theta-mgR\cos\theta$, e o termo $-\tfrac12mR^2\Omega^2\sin^2\theta$ não faz parte de $T+V$.`,
        ),
        ch('error', 4, ['hamiltonian'], r`“O Hamiltoniano é sempre igual à energia mecânica total $T+V$.” Qual é o erro?`, [r`Só vale para vínculos independentes do tempo e $T$ quadrática nas velocidades; em geral $H\neq T+V$ (por exemplo, argola girante).`, r`Está correto sem restrições.`, r`$H$ é sempre igual a $T-V$.`, r`$H$ é sempre nulo.`], r`$H=\sum p_j\dot q_j-L$ é a definição; $T+V$ é uma identificação válida em casos usuais.`),
      ]);
    })(),
    (() => {
      const c = card(4);
      return lesson('ma-hamiltoniana-4', 'Equações canônicas de Hamilton', 'Duas equações de primeira ordem por grau de liberdade.', [
        c(
          'As equações canônicas',
          r`Em termos de $H(q,p,t)$, o movimento obedece às **equações canônicas de Hamilton**: $\dot q_j=\dfrac{\partial H}{\partial p_j}$ e $\dot p_j=-\dfrac{\partial H}{\partial q_j}$. Cada grau de liberdade gera **duas** equações de **primeira ordem** (no lugar de uma de segunda ordem de Lagrange): ao todo, $2n$ equações para $n$ graus de liberdade.`,
          { math: [r`\dot q_j=\frac{\partial H}{\partial p_j},\qquad \dot p_j=-\frac{\partial H}{\partial q_j}`] },
        ),
        ch('complete', 2, ['canonical-equations'], r`Complete a segunda equação canônica:`, [r`q_j`, r`p_j`, r`t`, r`\dot q_j`], r`$\dot p_j=-\partial H/\partial q_j$: a força generalizada é a derivada de $H$ em relação à **coordenada**.`, { math: r`\dot p_j=-\dfrac{\partial H}{\partial\,${BLANK}}` }),
        c(
          'Oscilador: voltando a Newton',
          r`Com $H=\dfrac{p^2}{2m}+\tfrac12kq^2$: $\dot q=\dfrac pm$ e $\dot p=-kq$. Derivando a primeira, $\ddot q=\dot p/m=-\dfrac kmq$: a equação de Newton do oscilador. As duas equações de primeira ordem equivalem à de segunda ordem, e as soluções $(q(t),p(t))$ são as curvas de fase.`,
        ),
        num('mental', 2, ['canonical-equations'], r`Para $H=\dfrac{p^2}{2m}+V(q)$ com $m=2$ e $p=6$, quanto vale $\dot q=\partial H/\partial p$?`, 3, r`$\dot q=p/m=6/2=3$.`),
        num('written', 3, ['canonical-equations'], r`Para $H=\dfrac{p^2}{2}+\dfrac{q^4}{4}$, calcule $\dot p$ em $q=2$.`, -8, r`$\dot p=-\partial H/\partial q=-q^3=-8$.`),
        num('mental', 3, ['canonical-equations'], r`Queda livre com $H=\dfrac{p^2}{2m}+mgq$, $m=3$ e $g=10$. Quanto vale $\dot p$?`, -30, r`$\dot p=-\partial H/\partial q=-mg=-30$ (o peso, com $q$ para cima).`),
        od(3, ['canonical-equations', 'hamiltonian'], 'Ordene o caminho de $L$ às equações canônicas para o oscilador.', [
          r`$L=\tfrac12m\dot x^2-\tfrac12kx^2$.`,
          r`$p=\partial L/\partial\dot x=m\dot x$.`,
          r`$H=p\dot x-L=\dfrac{p^2}{2m}+\tfrac12kx^2$.`,
          r`$\dot x=\partial H/\partial p=p/m$.`,
          r`$\dot p=-\partial H/\partial x=-kx$.`,
        ], r`Duas equações de primeira ordem; combinadas, $m\ddot x=-kx$.`, [r`$\dot p=+\partial H/\partial x=kx$.`]),
        ch('error', 3, ['canonical-equations'], r`Um aluno escreve $\dot p_j=+\partial H/\partial q_j$. Qual é o erro?`, [r`Falta o sinal: $\dot p_j=-\partial H/\partial q_j$ (a força é menos o gradiente da energia).`, r`Está correto.`, r`Deveria ser $\dot q_j=-\partial H/\partial p_j$.`, r`Deveria ser $\dot p_j=\partial H/\partial p_j$.`], r`Para $H=p^2/2m+\tfrac12kq^2$, o sinal $+$ daria $\dot p=+kq$, repulsão em vez de mola.`),
        c(
          'Constantes e a evolução de H',
          r`Se $H$ **não depende** de uma coordenada $q_k$, então $\dot p_k=-\partial H/\partial q_k=0$ e $p_k$ é constante (a mesma coordenada cíclica de antes). Se $H$ **não depende explicitamente do tempo**, então $H$ é constante ao longo da trajetória: $\dfrac{dH}{dt}=\dfrac{\partial H}{\partial t}=0$. De fato, $\dot H=\sum_j\big(\tfrac{\partial H}{\partial q_j}\dot q_j+\tfrac{\partial H}{\partial p_j}\dot p_j\big)+\tfrac{\partial H}{\partial t}$, e os dois primeiros termos se cancelam pelas equações canônicas.`,
        ),
        mt(3, ['canonical-equations'], 'Associe cada expressão ao seu significado.', [
          [r`$\partial H/\partial p_j$`, r`velocidade generalizada $\dot q_j$`],
          [r`$-\partial H/\partial q_j$`, r`taxa de variação do momento $\dot p_j$`],
          [r`$\partial H/\partial t=0$`, r`$H$ constante no movimento`],
        ], r`As duas primeiras são as equações canônicas; a terceira é a conservação de $H$.`),
        num('mental', 2, ['canonical-equations', 'degrees-of-freedom'], r`Um sistema com $n=3$ graus de liberdade. Quantas equações canônicas de primeira ordem há no total?`, 6, r`$2n=6$: três para $\dot q_j$ e três para $\dot p_j$.`),
        ch('pattern', 3, ['canonical-equations', 'cyclic-coordinate'], r`$H(q_1,q_2,p_1,p_2)=\dfrac{p_1^2}{2m}+\dfrac{p_2^2}{2m}+\tfrac12kq_1^2$. Qual grandeza é conservada **por causa** da ausência de $q_2$?`, [r`$p_2$`, r`$p_1$`, r`$q_1$`, r`$q_2$`], r`$\dot p_2=-\partial H/\partial q_2=0$: o momento conjugado a $q_2$ é constante.`),
      ]);
    })(),
  ],
};
