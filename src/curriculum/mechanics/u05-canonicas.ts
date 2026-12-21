import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-canonicas');

/** Convenção: $\{f,g\}=\sum_j\big(\partial_{q_j}f\,\partial_{p_j}g-\partial_{p_j}f\,\partial_{q_j}g\big)$, de modo que $\{q_j,p_k\}=\delta_{jk}$. */
export const maCanonicas: Unit = {
  id: 'ma-canonicas',
  title: 'Transformações canônicas',
  summary: 'Espaço de fase, parênteses de Poisson, constantes do movimento e transformações que preservam a estrutura de Hamilton.',
  prerequisites: ['ma-hamiltoniana'],
  objectives: ['Ler retratos de fase do oscilador e do pêndulo.', 'Calcular parênteses de Poisson básicos.', 'Usar {f, H} = 0 para achar constantes do movimento.', 'Reconhecer transformações canônicas simples.'],
  lessons: [
    (() => {
      const c = card(1);
      return lesson('ma-canonicas-1', 'Espaço de fase', 'O estado como ponto de (q, p) e o movimento como curva.', [
        c(
          'O espaço de fase',
          r`O **espaço de fase** de um sistema com $n$ graus de liberdade tem dimensão $2n$ e coordenadas $(q_1,\dots,q_n,p_1,\dots,p_n)$. Um **ponto** é um estado completo do sistema; o movimento é uma **curva** (trajetória de fase). Como as equações canônicas são de primeira ordem, o estado inicial determina o futuro **de modo único**: por cada ponto passa uma só trajetória, e duas trajetórias distintas **nunca se cruzam**.`,
        ),
        ch('error', 2, ['phase-space'], r`“Duas trajetórias distintas podem se cruzar num ponto do espaço de fase.” Qual é o erro?`, [r`O ponto de cruzamento seria um mesmo estado com dois futuros; as equações canônicas (de 1ª ordem) dão um futuro único.`, r`Está correto: cruzam-se sempre.`, r`Elas só se cruzam em $q=0$.`, r`Elas se cruzam apenas quando $H=0$.`], r`Unicidade da solução do problema de valor inicial: um estado, um futuro.`),
        c(
          'O oscilador harmônico',
          r`Com $H=\dfrac{p^2}{2m}+\tfrac12kq^2=E$, as trajetórias são **elipses** centradas na origem, de semieixos $q_{\max}=\sqrt{2E/k}$ (no ponto em que $p=0$) e $p_{\max}=\sqrt{2mE}$ (no ponto em que $q=0$). Cada valor de $E$ dá uma elipse; a origem é o equilíbrio estável. O sentido de percurso é horário.`,
          { visual: { name: 'PhasePortrait', props: { system: 'oscillator', energy: 2 }, caption: 'Oscilador: curvas de nível de H são elipses; mude E para ver a trajetória.' } },
        ),
        num('mental', 2, ['phase-space'], r`Oscilador com $k=4$ e energia $E=8$. Qual a amplitude $q_{\max}=\sqrt{2E/k}$?`, 2, r`$q_{\max}=\sqrt{16/4}=2$.`),
        num('mental', 3, ['phase-space'], r`Oscilador com $m=2$ e $E=9$. Qual o momento máximo $p_{\max}=\sqrt{2mE}$?`, 6, r`$p_{\max}=\sqrt{2\cdot2\cdot9}=\sqrt{36}=6$.`),
        c(
          'O pêndulo e a separatriz',
          r`No pêndulo, $H=\dfrac{p_\theta^2}{2ml^2}-mgl\cos\theta$. Para $E<mgl$ as curvas são fechadas (**libração**: oscila em torno de $\theta=0$). Para $E>mgl$ elas não se fecham em $\theta$ (**rotação**: dá voltas). A curva $E=mgl$ é a **separatriz**, que passa pelo equilíbrio instável $(\theta,p_\theta)=(\pi,0)$.`,
          { visual: { name: 'PhasePortrait', props: { system: 'pendulum', energy: 5 }, caption: 'Pêndulo: libração, separatriz (E = mgl = 10) e rotação.' } },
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
      const c = card(2);
      return lesson('ma-canonicas-2', 'Parênteses de Poisson', 'Uma operação que reescreve a dinâmica.', [
        c(
          'Definição',
          r`Para duas funções $f(q,p)$ e $g(q,p)$, o **parêntese de Poisson** é $\{f,g\}=\displaystyle\sum_j\left(\frac{\partial f}{\partial q_j}\frac{\partial g}{\partial p_j}-\frac{\partial f}{\partial p_j}\frac{\partial g}{\partial q_j}\right)$. **Convenção do curso:** é esta ordem, o primeiro termo com $\partial_q f$ e $\partial_p g$. Em 1D: $\{f,g\}=f_q\,g_p-f_p\,g_q$.`,
          { math: [r`\{f,g\}=\sum_j\left(\frac{\partial f}{\partial q_j}\frac{\partial g}{\partial p_j}-\frac{\partial f}{\partial p_j}\frac{\partial g}{\partial q_j}\right)`] },
        ),
        num('mental', 2, ['poisson-bracket'], r`Em 1D, calcule $\{q^2,p\}$ em $q=3$.`, 6, r`$f=q^2,\ g=p$: $f_q=2q$, $g_p=1$, $f_p=0$. $\{f,g\}=2q\cdot1=6$.`),
        num('mental', 3, ['poisson-bracket'], r`Em 1D, calcule $\{qp,\,q\}$ em $q=5$.`, -5, r`$f=qp$, $g=q$: $f_q=p$, $g_p=0$, $f_p=q$, $g_q=1$. $\{f,g\}=p\cdot0-q\cdot1=-q=-5$.`),
        num('written', 3, ['poisson-bracket'], r`Em 1D, calcule $\{q^2p,\,p\}$ em $q=2$, $p=3$.`, 12, r`$f=q^2p$: $f_q=2qp$; $g=p$: $g_p=1$, $g_q=0$. $\{f,g\}=2qp\cdot1-f_p\cdot0=2\cdot2\cdot3=12$.`),
        c(
          'Propriedades e relações básicas',
          r`O parêntese é **bilinear** e **antissimétrico**: $\{f,g\}=-\{g,f\}$ (logo $\{f,f\}=0$). Vale a **regra de Leibniz**, $\{fg,h\}=f\{g,h\}+\{f,h\}g$, e a **identidade de Jacobi**. As **relações fundamentais** são $\{q_j,p_k\}=\delta_{jk}$ e $\{q_j,q_k\}=\{p_j,p_k\}=0$. Por exemplo $\{q,p\}=1$ e $\{p,q\}=-1$.`,
        ),
        mt(2, ['poisson-bracket'], 'Associe cada parêntese ao seu valor.', [
          [r`$\{q,p\}$`, r`$1$`],
          [r`$\{p,q\}$`, r`$-1$`],
          [r`$\{q_1,p_2\}$`, r`$0$`],
        ], r`$\{q_j,p_k\}=\delta_{jk}$: vale $1$ só para o mesmo índice; trocar a ordem inverte o sinal.`),
        ch('error', 3, ['poisson-bracket'], r`“$\{f,g\}=\{g,f\}$, o parêntese de Poisson é simétrico.” Qual é o erro?`, [r`É antissimétrico: $\{f,g\}=-\{g,f\}$; por exemplo $\{q,p\}=1$ mas $\{p,q\}=-1$.`, r`Está correto.`, r`É nulo sempre.`, r`É simétrico só para $n=1$.`], r`A troca de $f$ e $g$ troca o sinal dos dois termos da definição.`),
        c(
          'A evolução temporal pelos parênteses',
          r`Para qualquer função $f(q,p,t)$ ao longo do movimento: $\dfrac{df}{dt}=\{f,H\}+\dfrac{\partial f}{\partial t}$. Em particular, as equações canônicas se escrevem $\dot q_j=\{q_j,H\}$ e $\dot p_j=\{p_j,H\}$. O Hamiltoniano é, assim, o gerador da evolução no tempo.`,
          { math: [r`\frac{df}{dt}=\{f,H\}+\frac{\partial f}{\partial t}`] },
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
          r`Se $f$ não depende explicitamente de $t$, $\dot f=\{f,H\}$. Logo $f$ é **constante do movimento** exatamente quando $\{f,H\}=0$. Exemplos: $H$ ($\{H,H\}=0$); $p_k$ se $H$ não depende de $q_k$ (pois $\{p_k,H\}=-\partial H/\partial q_k=0$); o momento angular $L_z$ num potencial central. **Teorema de Poisson:** o parêntese de duas constantes do movimento também é constante.`,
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
          r`A regra geral é: cada simetria do sistema corresponde a uma grandeza conservada. **Translação no espaço** ($H$ invariante) $\leftrightarrow$ momento linear. **Rotação** $\leftrightarrow$ momento angular. **Translação no tempo** ($H$ sem $t$ explícito) $\leftrightarrow$ energia. Esse é o conteúdo do teorema de Noether, visto aqui pela via dos parênteses.`,
        ),
        mt(2, ['symmetry-conservation'], 'Associe cada simetria à grandeza conservada.', [
          ['Translação no espaço', 'momento linear'],
          ['Rotação em torno de um eixo', 'momento angular'],
          ['Translação no tempo', 'energia (Hamiltoniano)'],
        ], r`A invariância sob uma operação gera a constante correspondente.`),
        c(
          'Transformações canônicas',
          r`Uma mudança de variáveis $(q,p)\to(Q,P)$ é **canônica** se preserva a estrutura de Hamilton, isto é, as novas variáveis ainda obedecem a $\{Q,P\}=1$ (parêntese calculado nas variáveis antigas). Exemplos: trocar $Q=p$, $P=-q$ (pois $\{p,-q\}=-\{p,q\}=1$); escalonar $Q=\lambda q$, $P=p/\lambda$ (pois $\{Q,P\}=\lambda\cdot\tfrac1\lambda=1$). Não é canônica $Q=2q$, $P=p$, que dá $\{Q,P\}=2$.`,
          { math: [r`\{Q,P\}=1`] },
        ),
        num('written', 3, ['canonical-transformation'], r`A transformação $Q=3q$, $P=kp$ é canônica para qual valor de $k$? (Use $\{Q,P\}=3k$.)`, 1 / 3, r`Exige $3k=1$, logo $k=\tfrac13$.`, { placeholder: 'Uma fração, por exemplo 1/5' }),
        ch('pattern', 3, ['canonical-transformation'], r`Qual das mudanças de variáveis é canônica?`, [r`$Q=p,\ P=-q$`, r`$Q=2q,\ P=p$`, r`$Q=q,\ P=2p$`, r`$Q=q^2,\ P=p$`], r`Para a primeira, $\{Q,P\}=\{p,-q\}=1$. Na segunda, $2$; na terceira, $2$; na quarta, $2q\neq1$.`),
        ch('error', 4, ['canonical-transformation'], r`“A mudança $Q=2q$, $P=p$ é canônica porque é só um reescalonamento.” Qual é o erro?`, [r`$\{Q,P\}=2\neq1$: um reescalonamento só é canônico se compensar em $P$ (por exemplo $P=p/2$).`, r`Está correto: todo reescalonamento é canônico.`, r`Nenhuma transformação linear é canônica.`, r`$\{Q,P\}$ deve ser $0$.`], r`O produto dos fatores de escala em $Q$ e $P$ deve ser $1$ para preservar a estrutura simplética.`),
        ch('naming', 1, ['symmetry-conservation'], r`Qual teorema liga cada simetria contínua de um sistema a uma grandeza conservada?`, ['Teorema de Noether', 'Teorema de Pitágoras', 'Teorema de Liouville apenas', 'Teorema de Lagrange (grupos)'], r`É o **teorema de Noether**, que a mecânica analítica torna natural.`),
      ]);
    })(),
  ],
};
