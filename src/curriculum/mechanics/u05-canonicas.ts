import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-canonicas');
// Lições 4 e 5 (revisão e derivadas parciais) acrescentadas depois: ids 401+/501+ para não renumerar o histórico.
const rev = unitKit('ma-canonicas', 400);

/** Convenção: $\{f,g\}=\sum_j\big(\partial_{q_j}f\,\partial_{p_j}g-\partial_{p_j}f\,\partial_{q_j}g\big)$, de modo que $\{q_j,p_k\}=\delta_{jk}$. */
export const maCanonicas: Unit = {
  id: 'ma-canonicas',
  title: 'Transformações canônicas',
  summary: 'Espaço de fase, parênteses de Poisson, constantes do movimento e transformações que preservam a estrutura de Hamilton.',
  prerequisites: ['ma-hamiltoniana'],
  objectives: ['Ler retratos de fase do oscilador e do pêndulo.', 'Calcular parênteses de Poisson básicos.', 'Usar {f, H} = 0 para achar constantes do movimento.', 'Reconhecer transformações canônicas simples.'],
  lessons: [
    (() => {
      const { card: c, ch, num, mt, asm } = rev;
      const c4 = c(4);
      return lesson('ma-canonicas-4', 'Revisão: Hamiltoniano e equações canônicas', 'Aquecimento antes do espaço de fase.', [
        c4(
          'Antes de seguir: H e as equações canônicas',
          r`O espaço de fase é o palco de $(q,p)$. Para pisar nele, reative: $H=\dfrac{p^2}{2m}+V(q)$ e as duas equações de primeira ordem.`,
          { key: r`$\dot q=\dfrac{\partial H}{\partial p},\quad \dot p=-\dfrac{\partial H}{\partial q}$`, math: [r`H=\frac{p^2}{2m}+V(q),\qquad \dot q=\frac{\partial H}{\partial p},\quad \dot p=-\frac{\partial H}{\partial q}`] },
        ),
        num('mental', 2, ['canonical-equations'], r`Para $H=\dfrac{p^2}{2m}+V(q)$ com $m=5$ e $p=10$, quanto vale $\dot q$?`, 2, r`$\dot q=\partial H/\partial p=p/m=10/5=2$.`),
        num('mental', 2, ['canonical-equations'], r`Para $H=\dfrac{p^2}{2}+\dfrac{q^3}{3}$, quanto vale $\dot p$ em $q=3$?`, -9, r`$\dot p=-\partial H/\partial q=-q^2=-9$.`),
        ch('pattern', 2, ['canonical-equations', 'hamiltonian'], r`Queda livre, $H=\dfrac{p^2}{2m}+mgq$. Quanto vale $\dot p$?`, [r`$-mg$ (constante)`, r`$+mg$`, r`$p/m$`, r`$0$`], r`$\dot p=-\partial H/\partial q=-mg$: o peso, com $q$ para cima.`),
        c4(
          'O que não aparece em H',
          r`Sem $q$ em $H$, $\dot p=0$: o momento é constante. Sem $t$ em $H$, a própria energia $H$ é constante.`, { key: r`Ausência em $H$ $\Rightarrow$ **conservação**.` },
        ),
        ch('pattern', 3, ['canonical-equations', 'hamiltonian'], r`Partícula livre, $H=\dfrac{p^2}{2m}$. Qual grandeza é constante?`, [r`$p$ (não há $q$ em $H$)`, r`$q$`, r`$\dot p$ diferente de zero`, r`Nenhuma`], r`$\dot p=-\partial H/\partial q=0$.`),
        mt(2, ['canonical-equations', 'generalized-momentum', 'hamiltonian'], 'Associe cada objeto à sua fórmula.', [
          [r`$\dot q$`, r`$\partial H/\partial p$`],
          [r`$\dot p$`, r`$-\partial H/\partial q$`],
          [r`$p$`, r`$\partial L/\partial\dot q$`],
          [r`$H$`, r`$p\dot q-L$`],
        ], r`O caminho todo: $L\to p\to H\to$ equações canônicas.`),
        num('mental', 3, ['hamiltonian'], r`Oscilador com $m=2$ e $k=4$, em $q=1$ e $p=4$. Quanto vale $H=\dfrac{p^2}{2m}+\tfrac12kq^2$?`, 6, r`$16/4+\tfrac12\cdot4\cdot1=4+2=6$.`),
        asm(2, ['canonical-equations'], r`Monte a primeira equação canônica.`, [r`$\dot q$`, r`$=$`, r`$\dfrac{\partial H}{\partial p}$`], [r`$-\dfrac{\partial H}{\partial q}$`, r`$\dfrac{\partial H}{\partial q}$`], r`A velocidade vem da derivada em $p$, sem sinal de menos.`),
      ]);
    })(),
    (() => {
      const c = card(1);
      return lesson('ma-canonicas-1', 'Espaço de fase', 'O estado como ponto de (q, p) e o movimento como curva.', [
        c(
          'O espaço de fase',
          r`Cada ponto $(q,p)$ é um estado; o movimento é uma curva. Um estado fixa todo o futuro.`, { key: r`Trajetórias de fase **não se cruzam**.` },
        ),
        ch('error', 2, ['phase-space'], r`“Duas trajetórias distintas podem se cruzar num ponto do espaço de fase.” Qual é o erro?`, [r`O ponto de cruzamento seria um mesmo estado com dois futuros; as equações canônicas (de 1ª ordem) dão um futuro único.`, r`Está correto: cruzam-se sempre.`, r`Elas só se cruzam em $q=0$.`, r`Elas se cruzam apenas quando $H=0$.`], r`Unicidade da solução do problema de valor inicial: um estado, um futuro.`),
        c(
          'O oscilador harmônico',
          r`Energia constante: $\dfrac{p^2}{2m}+\tfrac12kq^2=E$, percorrida no sentido horário.`,
          { key: r`No oscilador, as curvas são **elipses**.`, visual: { name: 'PhasePortrait', props: { system: 'oscillator', energy: 2 }, caption: 'Oscilador: curvas de nível de H são elipses; mude E para ver a trajetória.' } },
        ),
        num('mental', 2, ['phase-space'], r`Oscilador com $k=4$ e energia $E=8$. Qual a amplitude $q_{\max}=\sqrt{2E/k}$?`, 2, r`$q_{\max}=\sqrt{16/4}=2$.`),
        num('mental', 3, ['phase-space'], r`Oscilador com $m=2$ e $E=9$. Qual o momento máximo $p_{\max}=\sqrt{2mE}$?`, 6, r`$p_{\max}=\sqrt{2\cdot2\cdot9}=\sqrt{36}=6$.`),
        c(
          'O pêndulo e a separatriz',
          r`$E<mgl$: vai e volta (**libração**). $E>mgl$: dá voltas (**rotação**).`,
          { key: r`$E=mgl$ é a **separatriz**.`, visual: { name: 'PhasePortrait', props: { system: 'pendulum', energy: 5 }, caption: 'Pêndulo: libração, separatriz (E = mgl = 10) e rotação.' } },
        ),
        mt(3, ['phase-space'], 'Associe cada elemento do retrato de fase do pêndulo ao seu significado.', [
          ['Curva fechada em torno de $(0,0)$', 'oscilação (libração)'],
          ['Ponto $(0,0)$', 'equilíbrio estável'],
          [r`Ponto $(\pi,0)$`, 'equilíbrio instável'],
          ['Curva ondulada aberta', 'rotação contínua'],
        ], r`Um equilíbrio é um ponto de fase com $\dot q=\dot p=0$. A separatriz une libração e rotação.`),
        num('written', 3, ['phase-space'], r`Pêndulo com $m=1$, $l=1$, $g=10$. Qual a energia $E$ da separatriz, $E=mgl$ (em joules)?`, 10, r`No ponto $(\pi,0)$: $E=0-mgl\cos\pi=mgl=10$ J.`),
        ch('naming', 2, ['phase-space', 'liouville'], r`Qual teorema afirma que o fluxo hamiltoniano preserva o volume (a área, se $n=1$) no espaço de fase?`, ['Teorema de Liouville', 'Teorema de Lagrange', 'Teorema de Noether', 'Teorema de Euler'], r`É o **teorema de Liouville**: uma região do espaço de fase pode deformar-se, mas mantém seu volume.`),
        od(3, ['phase-space'], 'Ordene o traçado da curva de fase de energia $E$ para um sistema com $H=\\frac{p^2}{2m}+V(q)$.', [
          r`Fixar a energia $E$.`,
          r`Resolver $p=\pm\sqrt{2m\big(E-V(q)\big)}$.`,
          r`Desenhar o par de ramos $\pm$ nos $q$ onde $E\ge V(q)$.`,
          r`Fechar a curva nos pontos de retorno, onde $p=0$.`,
        ], r`Os pontos de retorno são as soluções de $V(q)=E$.`, [r`Desenhar só o ramo $p>0$ e parar.`]),
      ]);
    })(),
    (() => {
      const { card: c, ch, num, mt, asm } = rev;
      const c5 = c(5);
      return lesson('ma-canonicas-5', 'Derivadas parciais em (q, p)', 'Treino de ∂/∂q e ∂/∂p antes dos parênteses de Poisson.', [
        c5(
          'Uma variável de cada vez',
          r`Ao derivar em $q$, trate $p$ como constante; ao derivar em $p$, trate $q$ como constante. Os parênteses de Poisson usam só isso.`,
          { key: r`$f=q^2p\ \Rightarrow\ f_q=2qp,\ \ f_p=q^2$`, math: [r`f=q^2p:\qquad \frac{\partial f}{\partial q}=2qp,\quad \frac{\partial f}{\partial p}=q^2`] },
        ),
        num('mental', 2, ['partial-derivative', 'poisson-bracket'], r`Para $f=q^2p$, quanto vale $\partial f/\partial q$ em $q=2$, $p=3$?`, 12, r`$f_q=2qp=2\cdot2\cdot3=12$.`),
        num('mental', 2, ['partial-derivative', 'poisson-bracket'], r`Para $f=q^2p$, quanto vale $\partial f/\partial p$ em $q=2$?`, 4, r`$f_p=q^2=4$.`),
        ch('pattern', 2, ['partial-derivative', 'poisson-bracket'], r`Para $H=\dfrac{p^2}{2m}+\tfrac12kq^2$, quanto vale $\partial H/\partial p$?`, [r`$p/m$`, r`$kq$`, r`$p^2/m$`, r`$p/2m$`], r`Só o termo com $p$ sobra: $\dfrac{2p}{2m}=\dfrac pm$.`),
        ch('error', 3, ['partial-derivative'], r`Um aluno calcula $\dfrac{\partial(qp)}{\partial q}=p+q$. Qual é o erro?`, [r`Ao derivar em $q$, $p$ é constante: o resultado é só $p$.`, r`Está correto.`, r`O resultado é $q$.`, r`O resultado é $qp$.`], r`$p$ não depende de $q$ aqui; não se deriva $p$.`),
        c5(
          'Preparando o parêntese',
          r`O parêntese $\{f,g\}=f_qg_p-f_pg_q$ cruza as derivadas de $f$ e $g$. Com $f=q$: $f_q=1$ e $f_p=0$.`, { key: r`$\{q,H\}=\dfrac{\partial H}{\partial p}$, que é $\dot q$.` },
        ),
        mt(2, ['partial-derivative'], 'Associe cada função à sua derivada em $q$.', [
          [r`$qp$`, r`$p$`],
          [r`$q^2$`, r`$2q$`],
          [r`$p^2$`, r`$0$`],
          [r`$q^2p$`, r`$2qp$`],
        ], r`Derivar em $q$ ignora o que só depende de $p$.`),
        num('mental', 3, ['poisson-bracket', 'canonical-equations'], r`Com $H=\dfrac{p^2}{2m}+V(q)$, $m=2$ e $p=6$, calcule $\{q,H\}=H_p$.`, 3, r`$\{q,H\}=1\cdot H_p-0=p/m=3$, que é $\dot q$.`),
        asm(2, ['poisson-bracket'], r`Monte a definição do parêntese de Poisson em 1D.`, [r`$\{f,g\}$`, r`$=$`, r`$f_q\,g_p$`, r`$-f_p\,g_q$`], [r`$+f_p\,g_q$`, r`$-f_q\,g_p$`], r`Derivada em $q$ de $f$ com $p$ de $g$, menos o cruzamento oposto.`),
      ]);
    })(),
    (() => {
      const c = card(2);
      return lesson('ma-canonicas-2', 'Parênteses de Poisson', 'Uma operação que reescreve a dinâmica.', [
        c(
          'Definição',
          r`Convenção do curso, em 1D: derive $f$ em $q$ primeiro.`,
          { key: r`$\{f,g\}=f_q\,g_p-f_p\,g_q$`, math: [r`\{f,g\}=\sum_j\left(\frac{\partial f}{\partial q_j}\frac{\partial g}{\partial p_j}-\frac{\partial f}{\partial p_j}\frac{\partial g}{\partial q_j}\right)`] },
        ),
        num('mental', 2, ['poisson-bracket'], r`Em 1D, calcule $\{q^2,p\}$ em $q=3$.`, 6, r`$f=q^2,\ g=p$: $f_q=2q$, $g_p=1$, $f_p=0$. $\{f,g\}=2q\cdot1=6$.`),
        num('mental', 3, ['poisson-bracket'], r`Em 1D, calcule $\{qp,\,q\}$ em $q=5$.`, -5, r`$f=qp$, $g=q$: $f_q=p$, $g_p=0$, $f_p=q$, $g_q=1$. $\{f,g\}=p\cdot0-q\cdot1=-q=-5$.`),
        num('written', 3, ['poisson-bracket'], r`Em 1D, calcule $\{q^2p,\,p\}$ em $q=2$, $p=3$.`, 12, r`$f=q^2p$: $f_q=2qp$; $g=p$: $g_p=1$, $g_q=0$. $\{f,g\}=2qp\cdot1-f_p\cdot0=2\cdot2\cdot3=12$.`),
        c(
          'Propriedades e relações básicas',
          r`É **antissimétrico**: trocar a ordem troca o sinal. Logo $\{f,f\}=0$.`, { key: r`$\{q,p\}=1$ e $\{p,q\}=-1$` },
        ),
        mt(2, ['poisson-bracket'], 'Associe cada parêntese ao seu valor.', [
          [r`$\{q,p\}$`, r`$1$`],
          [r`$\{p,q\}$`, r`$-1$`],
          [r`$\{q_1,p_2\}$`, r`$0$`],
        ], r`$\{q_j,p_k\}=\delta_{jk}$: vale $1$ só para o mesmo índice; trocar a ordem inverte o sinal.`),
        ch('error', 3, ['poisson-bracket'], r`“$\{f,g\}=\{g,f\}$, o parêntese de Poisson é simétrico.” Qual é o erro?`, [r`É antissimétrico: $\{f,g\}=-\{g,f\}$; por exemplo $\{q,p\}=1$ mas $\{p,q\}=-1$.`, r`Está correto.`, r`É nulo sempre.`, r`É simétrico só para $n=1$.`], r`A troca de $f$ e $g$ troca o sinal dos dois termos da definição.`),
        c(
          'A evolução temporal pelos parênteses',
          r`Vale para qualquer $f(q,p,t)$. $H$ é quem “empurra” o sistema no tempo.`,
          { key: r`$\dot f=\{f,H\}+\dfrac{\partial f}{\partial t}$`, math: [r`\frac{df}{dt}=\{f,H\}+\frac{\partial f}{\partial t}`] },
        ),
        ch('complete', 2, ['poisson-bracket'], r`Complete a evolução temporal de uma função $f(q,p)$ sem dependência explícita de $t$:`, [r`H`, r`L`, r`p`, r`q`], r`$\dot f=\{f,H\}$: o Hamiltoniano gera o movimento.`, { math: r`\dot f=\{f,${BLANK}\}` }),
        num('mental', 3, ['poisson-bracket'], r`Oscilador $H=\dfrac{p^2}{2m}+\tfrac12kq^2$ com $k=5$. Quanto vale $\{p,H\}$ em $q=2$?`, -10, r`$\{p,H\}=-\partial H/\partial q=-kq=-10$ (é $\dot p$).`),
        asm(3, ['poisson-bracket'], r`Monte a evolução temporal de $f(q,p)$ pelo parêntese de Poisson.`, [r`$\dot f$`, r`$=$`, r`$\{f,H\}$`], [r`$\{H,f\}$`, r`$\{f,L\}$`], r`$\{H,f\}=-\{f,H\}$ teria o sinal trocado.`),
      ]);
    })(),
    (() => {
      const c = card(3);
      return lesson('ma-canonicas-3', 'Invariantes e constantes do movimento', 'Quando {f, H} = 0 e quais mudanças de variáveis são canônicas.', [
        c(
          'Constantes do movimento',
          r`Para $f$ sem $t$ explícito. Exemplos: $H$, ou $p_k$ quando $H$ não tem $q_k$.`, { key: r`$f$ é constante quando $\{f,H\}=0$.` },
        ),
        od(3, ['constants-of-motion', 'poisson-bracket'], 'Ordene a prova de que $f(q,p)$ é constante se $\\{f,H\\}=0$.', [
          r`Escrever $\dfrac{df}{dt}=\{f,H\}+\dfrac{\partial f}{\partial t}$.`,
          r`Como $f$ não depende de $t$, $\partial f/\partial t=0$.`,
          r`Por hipótese $\{f,H\}=0$.`,
          r`Logo $\dfrac{df}{dt}=0$: $f$ é constante.`,
        ], r`A condição $\{f,H\}=0$ é a versão algébrica da conservação de $f$.`, [r`Concluir que $f=0$.`]),
        ch('pattern', 3, ['constants-of-motion'], r`$H=\dfrac{p_1^2}{2m}+\dfrac{p_2^2}{2m}+\tfrac12kq_1^2$. Qual grandeza é uma constante do movimento **além** de $H$?`, [r`$p_2$`, r`$p_1$`, r`$q_1$`, r`$q_1p_1$`], r`$\{p_2,H\}=-\partial H/\partial q_2=0$. Já $\dot p_1=-kq_1\neq0$.`),
        c(
          'Simetrias e conservações',
          r`Translação no espaço: momento. Rotação: momento angular. Translação no tempo: energia.`, { key: r`Cada **simetria** dá uma **conservação**.` },
        ),
        mt(2, ['symmetry-conservation'], 'Associe cada simetria à grandeza conservada.', [
          ['Translação no espaço', 'momento linear'],
          ['Rotação em torno de um eixo', 'momento angular'],
          ['Translação no tempo', 'energia (Hamiltoniano)'],
        ], r`A invariância sob uma operação gera a constante correspondente.`),
        c(
          'Transformações canônicas',
          r`Exemplos: $Q=p,\ P=-q$; ou $Q=\lambda q,\ P=p/\lambda$. Já $Q=2q,\ P=p$ não serve.`,
          { key: r`Canônica: $\{Q,P\}=1$.`, math: [r`\{Q,P\}=1`] },
        ),
        num('written', 3, ['canonical-transformation'], r`A transformação $Q=3q$, $P=kp$ é canônica para qual valor de $k$? (Use $\{Q,P\}=3k$.)`, 1 / 3, r`Exige $3k=1$, logo $k=\tfrac13$.`, { placeholder: 'Uma fração, por exemplo 1/5' }),
        ch('pattern', 3, ['canonical-transformation'], r`Qual das mudanças de variáveis é canônica?`, [r`$Q=p,\ P=-q$`, r`$Q=2q,\ P=p$`, r`$Q=q,\ P=2p$`, r`$Q=q^2,\ P=p$`], r`Para a primeira, $\{Q,P\}=\{p,-q\}=1$. Na segunda, $2$; na terceira, $2$; na quarta, $2q\neq1$.`),
        ch('error', 4, ['canonical-transformation'], r`“A mudança $Q=2q$, $P=p$ é canônica porque é só um reescalonamento.” Qual é o erro?`, [r`$\{Q,P\}=2\neq1$: um reescalonamento só é canônico se compensar em $P$ (por exemplo $P=p/2$).`, r`Está correto: todo reescalonamento é canônico.`, r`Nenhuma transformação linear é canônica.`, r`$\{Q,P\}$ deve ser $0$.`], r`O produto dos fatores de escala em $Q$ e $P$ deve ser $1$ para preservar a estrutura simplética.`),
        ch('naming', 1, ['symmetry-conservation'], r`Qual teorema liga cada simetria contínua de um sistema a uma grandeza conservada?`, ['Teorema de Noether', 'Teorema de Pitágoras', 'Teorema de Liouville apenas', 'Teorema de Lagrange (grupos)'], r`É o **teorema de Noether**, que a mecânica analítica torna natural.`),
      ]);
    })(),
  ],
};
