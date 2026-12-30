import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-hamiltoniana');
// Lições 5 e 6 (revisão e T = p²/2m) foram acrescentadas depois: ids 401+/501+ para não renumerar o histórico do aluno.
const rev = unitKit('ma-hamiltoniana', 400);

/** Convenção: $p_j=\partial L/\partial\dot q_j$ (momento canônico); $H=\sum_jp_j\dot q_j-L$ expresso em $(q,p,t)$. */
export const maHamiltoniana: Unit = {
  id: 'ma-hamiltoniana',
  title: 'Mecânica Hamiltoniana',
  summary: 'Momentos generalizados, transformação de Legendre, Hamiltoniano e equações canônicas.',
  prerequisites: ['ma-lagrangiana'],
  objectives: ['Calcular momentos generalizados.', 'Aplicar a transformação de Legendre.', 'Construir H(q, p) a partir de L.', 'Escrever e usar as equações canônicas de Hamilton.'],
  lessons: [
    (() => {
      const { card: c, ch, num, mt, asm } = rev;
      const c5 = c(5);
      return lesson('ma-hamiltoniana-5', 'Revisão: Lagrangiana e Euler–Lagrange', 'Aquecimento antes de trocar velocidades por momentos.', [
        c5(
          'Antes de seguir: L e Euler–Lagrange',
          r`O Hamiltoniano nasce da Lagrangiana. Vamos reativar o que já vimos: $L=T-V$ e a equação de Euler–Lagrange.`,
          { key: r`$\dfrac{d}{dt}\dfrac{\partial L}{\partial\dot q}=\dfrac{\partial L}{\partial q}$`, math: [r`L=T-V,\qquad \frac{d}{dt}\frac{\partial L}{\partial\dot q}-\frac{\partial L}{\partial q}=0`] },
        ),
        num('mental', 2, ['lagrangian'], r`Oscilador com $m=2$ e $k=8$, em $x=1$ com $\dot x=3$. Quanto vale $L=\tfrac12m\dot x^2-\tfrac12kx^2$?`, 5, r`$L=\tfrac12\cdot2\cdot9-\tfrac12\cdot8\cdot1=9-4=5$.`),
        ch('pattern', 2, ['euler-lagrange'], r`Para $L=\tfrac12m\dot x^2-\tfrac12kx^2$, a equação de Euler–Lagrange dá:`, [r`$m\ddot x=-kx$`, r`$m\ddot x=+kx$`, r`$m\dot x=-kx$`, r`$\ddot x=-k\,x^2$`], r`$\dfrac{d}{dt}(m\dot x)=-kx$, ou seja, $m\ddot x=-kx$: Newton de novo.`),
        c5(
          'Olhe para ∂L/∂ẋ',
          r`Na equação de Euler–Lagrange aparece a derivada $\partial L/\partial\dot x$. Para $L=\tfrac12m\dot x^2-V(x)$ ela vale $m\dot x$.`,
          { key: r`$\dfrac{\partial L}{\partial\dot x}=m\dot x$: guarde esta quantidade.` },
        ),
        num('mental', 2, ['lagrangian', 'euler-lagrange'], r`Para $L=\tfrac12m\dot x^2-V(x)$ com $m=2$ e $\dot x=5$, quanto vale $\partial L/\partial\dot x$?`, 10, r`$\partial L/\partial\dot x=m\dot x=10$. No próximo passo isso ganha nome: momento.`),
        ch('error', 2, ['euler-lagrange'], r`Um aluno escreve $\dfrac{d}{dt}\dfrac{\partial L}{\partial q}=\dfrac{\partial L}{\partial\dot q}$. Qual é o erro?`, [r`Trocou $q$ e $\dot q$: o correto é $\dfrac{d}{dt}\dfrac{\partial L}{\partial\dot q}=\dfrac{\partial L}{\partial q}$.`, r`Está correto.`, r`Falta um fator $m$.`, r`$L$ deveria ser $T+V$.`], r`O $d/dt$ age sobre a derivada em relação à **velocidade**.`),
        mt(2, ['lagrangian', 'euler-lagrange'], 'Associe cada objeto ao que ele é.', [
          [r`$T$`, 'energia cinética'],
          [r`$V$`, 'energia potencial'],
          [r`$L$`, r`$T-V$`],
          [r`$\partial L/\partial\dot x$`, r`$m\dot x$ (no caso de uma partícula)`],
        ], r`São as peças que vamos reutilizar a seguir.`),
        c5(
          'Coordenada cíclica',
          r`Se $L$ não depende de $q$, então $\partial L/\partial q=0$ e a quantidade $\partial L/\partial\dot q$ não muda no tempo.`,
          { key: r`Sem $q$ em $L$, $\partial L/\partial\dot q$ é **constante**.` },
        ),
        ch('pattern', 3, ['cyclic-coordinate', 'euler-lagrange'], r`$L=\tfrac12m(\dot x^2+\dot y^2)-mgy$. Qual coordenada é cíclica e o que se conserva?`, [r`$x$ é cíclica; $\partial L/\partial\dot x=m\dot x$ é constante`, r`$y$ é cíclica; $m\dot y$ é constante`, r`Nenhuma é cíclica`, r`$x$ é cíclica; $mgy$ é constante`], r`$L$ não contém $x$ (só $\dot x$), logo $m\dot x$ se conserva. Já $y$ aparece em $-mgy$.`),
        num('mental', 3, ['euler-lagrange'], r`Com $L=\tfrac12m(\dot x^2+\dot y^2)-mgy$, $m=2$ e $g=10$, quanto vale $\partial L/\partial y$?`, -20, r`$\partial L/\partial y=-mg=-20$ (o peso).`),
        asm(2, ['euler-lagrange'], r`Monte a equação de Euler–Lagrange.`, [r`$\dfrac{d}{dt}\dfrac{\partial L}{\partial\dot q}$`, r`$=$`, r`$\dfrac{\partial L}{\partial q}$`], [r`$\dfrac{d}{dt}\dfrac{\partial L}{\partial q}$`, r`$\dfrac{\partial L}{\partial\dot q}$`], r`O $d/dt$ fica com a derivada em $\dot q$.`),
      ]);
    })(),
    (() => {
      const c = card(1);
      return lesson('ma-hamiltoniana-1', 'Coordenadas e momentos generalizados', 'O momento conjugado a cada coordenada.', [
        c(
          'O momento conjugado',
          r`Cada coordenada $q_j$ tem seu momento. Em linha reta, é o conhecido $m\dot x$.`,
          { key: r`$p_j=\dfrac{\partial L}{\partial\dot q_j}$`, math: [r`p_j=\frac{\partial L}{\partial\dot q_j}`] },
        ),
        ch('naming', 1, ['generalized-momentum'], r`Como se chama $p_j=\partial L/\partial\dot q_j$?`, ['Momento generalizado (conjugado a $q_j$)', 'Força generalizada', 'Energia cinética', 'Velocidade generalizada'], r`É o momento canônico ou conjugado. A força generalizada é $Q_j$ e a velocidade é $\dot q_j$.`),
        c(
          'Exemplos: momento angular e linear',
          r`No pêndulo, $p_\theta=ml^2\dot\theta$ (angular). Em polares, $p_r=m\dot r$ e $p_\theta=mr^2\dot\theta$.`, { key: r`$p$ **nem sempre** é massa vezes velocidade.` },
        ),
        num('mental', 2, ['generalized-momentum'], r`Pêndulo com $m=2$ kg, $l=1$ m e $\dot\theta=3$ rad/s. Quanto vale $p_\theta=ml^2\dot\theta$?`, 6, r`$p_\theta=2\cdot1\cdot3=6$ kg·m²/s.`),
        num('mental', 2, ['generalized-momentum'], r`Em polares, com $m=3$ kg e $\dot r=4$ m/s, quanto vale $p_r$?`, 12, r`$p_r=\partial L/\partial\dot r=m\dot r=12$ kg·m/s.`),
        ch('error', 3, ['generalized-momentum'], r`“O momento generalizado é sempre $p_j=m\dot q_j$.” Qual é o erro?`, [r`Para $q_j=\theta$ em polares, $p_\theta=mr^2\dot\theta\neq m\dot\theta$; $p_j$ é sempre $\partial L/\partial\dot q_j$.`, r`Está correto.`, r`$p_j$ é sempre igual à energia.`, r`$p_j=\partial L/\partial q_j$.`], r`O fator $r^2$ vem da geometria. A definição correta é a derivada de $L$ em relação a $\dot q_j$.`),
        c(
          'Invertendo velocidades e momentos',
          r`Para trocar $\dot q$ por $p$, é preciso isolar $\dot q$ na definição de $p$.`, { key: r`Oscilador: $p=m\dot x$, logo $\dot x=p/m$.` },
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
          r`Queremos trocar a variável $x$ pela inclinação $s=f'(x)$, sem perder informação.`,
          { key: r`**Legendre:** $g(s)=s\,x-f(x)$`, math: [r`g(s)=s\,x-f(x),\qquad s=f'(x)`] },
        ),
        num('mental', 3, ['legendre-transform'], r`Para $f(x)=\tfrac12\cdot4x^2$, calcule $g(s)=s^2/(2a)$ em $s=8$ (aqui $a=4$).`, 8, r`$g(8)=\dfrac{64}{2\cdot4}=8$.`),
        ch('complete', 3, ['legendre-transform'], r`Complete a definição da transformada de Legendre:`, [r`f(x)`, r`f'(x)`, r`x`, r`s`], r`$g(s)=s\,x-f(x)$, com $x$ escrito como função de $s=f'(x)$.`, { math: r`g(s)=s\,x-${BLANK}` }),
        c(
          'Interpretação geométrica',
          r`A tangente de inclinação $s$ corta o eixo vertical em $-g(s)$. Com $f=x^2$: $g(s)=s^2/4$.`, { key: r`$g(s)$ é **menos o intercepto** da tangente.` },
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
          r`É a mesma receita: a variável velha é $\dot q$, a inclinação é $p$, a função nova é $H$.`, { key: r`$H=p\,\dot q-L$` },
        ),
      ]);
    })(),
    (() => {
      const { card: c, ch, num, mt, asm } = rev;
      const c6 = c(6);
      return lesson('ma-hamiltoniana-6', 'Energia cinética em função do momento', 'T = p²/2m: a peça que faltava para o Hamiltoniano.', [
        c6(
          'De ẋ para p',
          r`Como $p=m\dot x$, temos $\dot x=p/m$. Trocando na energia cinética: $T=\tfrac12m\dot x^2=\tfrac12m\left(\tfrac pm\right)^2$.`,
          { key: r`$T=\dfrac{p^2}{2m}$`, math: [r`p=m\dot x\ \Rightarrow\ T=\tfrac12m\dot x^2=\frac{p^2}{2m}`] },
        ),
        num('mental', 2, ['kinetic-from-momentum'], r`Partícula com $m=2$ kg e momento $p=6$ kg·m/s. Quanto vale $T=p^2/(2m)$?`, 9, r`$T=36/4=9$ J. Conferindo: $\dot x=3$ e $\tfrac12\cdot2\cdot9=9$.`),
        ch('complete', 2, ['kinetic-from-momentum'], r`Complete a energia cinética escrita com o momento:`, [r`2m`, r`m`, r`2`, r`m^2`], r`$T=\dfrac{p^2}{2m}$: é $\tfrac12m\dot x^2$ com $\dot x=p/m$.`, { math: r`T=\dfrac{p^2}{${BLANK}}` }),
        num('written', 3, ['kinetic-from-momentum', 'generalized-momentum'], r`Partícula com $m=4$ kg e $\dot x=3$ m/s. Calcule $p=m\dot x$ e depois $T=p^2/(2m)$. Quanto vale $T$?`, 18, r`$p=12$ e $T=144/8=18$ J. O mesmo que $\tfrac12\cdot4\cdot9=18$.`),
        c6(
          'Isto é Legendre',
          r`Lembra de $f(x)=\tfrac12ax^2\mapsto g(s)=s^2/(2a)$? Aqui $f(\dot x)=\tfrac12m\dot x^2$, a inclinação é $p$, e a transformada é $p^2/(2m)$.`,
          { key: r`$\tfrac12m\dot x^2\ \longmapsto\ \dfrac{p^2}{2m}$ (Legendre da parte cinética).` },
        ),
        ch('pattern', 3, ['kinetic-from-momentum', 'legendre-transform'], r`Qual é a transformada de Legendre de $f(v)=\tfrac12mv^2$ (com $p=f'(v)$)?`, [r`$g(p)=\dfrac{p^2}{2m}$`, r`$g(p)=\dfrac{p^2}{m}$`, r`$g(p)=\tfrac12mp^2$`, r`$g(p)=mp$`], r`$p=mv\Rightarrow v=p/m$ e $g=pv-f=\dfrac{p^2}{m}-\dfrac{p^2}{2m}=\dfrac{p^2}{2m}$.`),
        c6(
          'Em coordenadas angulares',
          r`No pêndulo, $p_\theta=ml^2\dot\theta$ e $T=\tfrac12ml^2\dot\theta^2$. O mesmo passo dá o resultado análogo.`,
          { key: r`$T=\dfrac{p_\theta^2}{2ml^2}$` },
        ),
        num('mental', 3, ['kinetic-from-momentum'], r`Pêndulo com $m=1$ kg, $l=2$ m e $p_\theta=8$. Quanto vale $T=p_\theta^2/(2ml^2)$?`, 8, r`$T=64/(2\cdot1\cdot4)=8$ J.`),
        ch('error', 3, ['kinetic-from-momentum'], r`Um aluno escreve $T=\dfrac{p^2}{m}$. Qual é o erro?`, [r`Falta o fator $\tfrac12$: o correto é $T=\dfrac{p^2}{2m}$.`, r`Está correto.`, r`Deveria ser $T=\tfrac12mp^2$.`, r`Deveria ser $T=p/(2m)$.`], r`Substituindo $\dot x=p/m$ em $\tfrac12m\dot x^2$ sobra $\tfrac{p^2}{2m}$.`),
        mt(3, ['kinetic-from-momentum'], r`Associe cada energia cinética em velocidades à sua forma em momentos.`, [
          [r`$\tfrac12m\dot x^2$`, r`$\dfrac{p^2}{2m}$`],
          [r`$\tfrac12ml^2\dot\theta^2$`, r`$\dfrac{p_\theta^2}{2ml^2}$`],
          [r`$\tfrac12m\dot r^2$`, r`$\dfrac{p_r^2}{2m}$`],
          [r`$\tfrac12mr^2\dot\theta^2$`, r`$\dfrac{p_\theta^2}{2mr^2}$`],
        ], r`Em todos: o momento ao quadrado dividido por **duas vezes** o coeficiente inercial.`),
        asm(2, ['kinetic-from-momentum'], r`Monte a energia cinética em função do momento.`, [r`$T$`, r`$=$`, r`$\dfrac{p^2}{2m}$`], [r`$\dfrac{p^2}{m}$`, r`$\tfrac12mp^2$`], r`$T=p^2/(2m)$.`),
      ]);
    })(),
    (() => {
      const c = card(3);
      return lesson('ma-hamiltoniana-3', 'O Hamiltoniano', 'Construir H(q, p) a partir de L.', [
        c(
          'Definição',
          r`Depois de montar, troque todo $\dot q$ por $p$. Para $L=\tfrac12m\dot x^2-V$:`,
          { key: r`$H=\sum p\,\dot q-L=\dfrac{p^2}{2m}+V(x)$`, math: [r`H=\sum_jp_j\dot q_j-L,\qquad H=\frac{p^2}{2m}+V(x)`] },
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
          r`Oscilador: $\dfrac{p^2}{2m}+\tfrac12kq^2$. Pêndulo: $\dfrac{p_\theta^2}{2ml^2}-mgl\cos\theta$.`, { key: r`Cinética com **momentos**, potencial com **coordenadas**.` },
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
          r`Vale $T+V$ se os vínculos não dependem do tempo. Na argola girante sobra um termo extra.`, { key: r`$H$ sempre existe, mas **nem sempre** é a energia.` },
        ),
        ch('error', 4, ['hamiltonian'], r`“O Hamiltoniano é sempre igual à energia mecânica total $T+V$.” Qual é o erro?`, [r`Só vale para vínculos independentes do tempo e $T$ quadrática nas velocidades; em geral $H\neq T+V$ (por exemplo, argola girante).`, r`Está correto sem restrições.`, r`$H$ é sempre igual a $T-V$.`, r`$H$ é sempre nulo.`], r`$H=\sum p_j\dot q_j-L$ é a definição; $T+V$ é uma identificação válida em casos usuais.`),
      ]);
    })(),
    (() => {
      const c = card(4);
      return lesson('ma-hamiltoniana-4', 'Equações canônicas de Hamilton', 'Duas equações de primeira ordem por grau de liberdade.', [
        c(
          'As equações canônicas',
          r`Cada grau de liberdade dá **duas** equações de primeira ordem.`,
          { key: r`$\dot q=\dfrac{\partial H}{\partial p}$ e $\dot p=-\dfrac{\partial H}{\partial q}$`, math: [r`\dot q_j=\frac{\partial H}{\partial p_j},\qquad \dot p_j=-\frac{\partial H}{\partial q_j}`] },
        ),
        ch('complete', 2, ['canonical-equations'], r`Complete a segunda equação canônica:`, [r`q_j`, r`p_j`, r`t`, r`\dot q_j`], r`$\dot p_j=-\partial H/\partial q_j$: a força generalizada é a derivada de $H$ em relação à **coordenada**.`, { math: r`\dot p_j=-\dfrac{\partial H}{\partial\,${BLANK}}` }),
        c(
          'Oscilador: voltando a Newton',
          r`$H=\dfrac{p^2}{2m}+\tfrac12kq^2$ dá $\dot q=p/m$ e $\dot p=-kq$.`, { key: r`Juntando: $m\ddot q=-kq$, Newton de volta.` },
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
          r`Sem $q_k$ em $H$, $p_k$ é constante. Sem $t$ em $H$, o próprio $H$ é constante.`, { key: r`O que **não aparece** em $H$ gera conservação.` },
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
