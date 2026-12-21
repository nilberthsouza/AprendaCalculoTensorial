import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-intro');

/** Convenção do curso: pontos sobre as letras são derivadas no tempo (ẋ = dx/dt); g = 10 m/s² nas contas de cabeça. */
export const maIntro: Unit = {
  id: 'ma-intro',
  title: 'Visão geral: da força à energia',
  summary: 'Um passeio pelos temas do curso: vínculos, princípio de Hamilton, Lagrange, Hamilton, espaço de fase, corpos rígidos e oscilações.',
  prerequisites: [],
  objectives: ['Dizer o que a mecânica analítica faz de diferente da newtoniana.', 'Reconhecer Lagrangiana, Hamiltoniano e equações de movimento.', 'Saber qual ferramenta matemática cada ilha do curso usa.'],
  lessons: [
    (() => {
      const c = card(1);
      return lesson('ma-intro-1', 'Duas maneiras de descrever o movimento', 'Newton com forças, a mecânica analítica com energias.', [
        c(
          'O jeito de Newton',
          r`Na mecânica newtoniana descrevemos o movimento com **forças**: para cada partícula escrevemos $m\,\ddot{\vec r}=\vec F$, onde $\ddot{\vec r}$ é a aceleração (o ponto duplo indica derivada segunda no tempo). Forças e acelerações são **vetores**. Para um sistema com vários corpos ligados entre si, é preciso incluir também as forças de ligação (tensões, reações de apoio), que muitas vezes nem queremos calcular.`,
        ),
        ch('naming', 1, ['newton-vs-analytic'], r`Na formulação de Newton, qual grandeza vetorial é o ponto de partida para escrever a equação de movimento?`, ['A força sobre cada partícula', 'A energia total', 'A ação', 'O espaço de fase'], r`Newton parte de $m\ddot{\vec r}=\vec F$: a força (vetor) sobre cada corpo. A mecânica analítica parte de grandezas **escalares**, como a energia.`),
        c(
          'O jeito analítico',
          r`A **mecânica analítica** reescreve as mesmas leis usando **grandezas escalares** (energia cinética $T$, energia potencial $V$) e **coordenadas livres para escolher**. Em vez de forças de ligação, o movimento é restringido “de fábrica” pela escolha das coordenadas. Ela **não** descobre física nova: a Lagrangiana e a Hamiltoniana dão as mesmas trajetórias que Newton, mas com contas mais limpas e com estrutura que vai muito além (simetrias, quantização, mecânica estatística).`,
        ),
        ch('pattern', 2, ['newton-vs-analytic'], r`Qual afirmação descreve corretamente a relação entre a mecânica analítica e a newtoniana?`, ['As duas dão as mesmas trajetórias; muda a forma de obter as equações.', 'A analítica corrige erros da newtoniana para corpos lentos.', 'A analítica só vale para sistemas sem vínculos.', 'A analítica substitui a energia por forças.'], r`É uma **reformulação**: para sistemas clássicos as previsões coincidem. O ganho é prático (escolha livre de coordenadas, sem forças de vínculo) e estrutural (simetrias, espaço de fase).`),
        c(
          'Um exemplo para sentir a diferença',
          r`Uma conta de pêndulo simples mostra o ganho. Newton: decompor o peso e a tensão, projetar na direção do movimento. Analítica: a posição é dada por **um único ângulo** $\theta$, a energia cinética é $T=\tfrac12 m l^2\dot\theta^2$ e a potencial é $V=-mgl\cos\theta$. A tensão do fio **não aparece**: ela não realiza trabalho, e o fio já está embutido na escolha de $\theta$.`,
        ),
        ch('error', 3, ['newton-vs-analytic', 'generalized-coordinates'], r`Um aluno diz: “na mecânica analítica não existem forças de vínculo, então a tensão do fio deixou de existir.” Qual é o erro?`, [r`A tensão continua existindo; apenas não precisa ser calculada para obter o movimento (pode ser recuperada depois).`, r`Está certo: a tensão é uma ilusão newtoniana.`, r`A tensão só existe quando o pêndulo está parado.`, r`A tensão é igual ao peso em todo instante.`], r`As forças de vínculo existem fisicamente. A formulação analítica as **elimina da equação de movimento** (vínculos ideais não realizam trabalho virtual), mas elas podem ser recuperadas depois, por exemplo com multiplicadores de Lagrange.`),
        mt(2, ['newton-vs-analytic'], 'Associe cada formulação ao seu ponto de partida.', [
          ['Newton', r`$m\ddot{\vec r}=\vec F$`],
          ['Lagrange', r`$L=T-V$`],
          ['Hamilton', r`$H(q,p)$ e $\dot q=\partial H/\partial p$`],
        ], r`Newton parte de forças; Lagrange, de uma função escalar das coordenadas e velocidades; Hamilton, de uma função de coordenadas e **momentos**.`),
        asm(2, ['newton-vs-analytic'], r`Monte a segunda lei de Newton para uma partícula.`, [r`$m\,\ddot{\vec r}$`, r`$=$`, r`$\vec F$`], [r`$m\,\dot{\vec r}$`, r`$\vec p$`], r`Massa vezes aceleração é igual à força resultante.`),
      ]);
    })(),
    (() => {
      const c = card(2);
      return lesson('ma-intro-2', 'Lagrange e Hamilton em uma página', 'As duas funções centrais e as equações que elas geram.', [
        c(
          'Coordenadas generalizadas',
          r`Chamamos de **coordenadas generalizadas** $q_1,\dots,q_n$ quaisquer parâmetros que descrevam a configuração do sistema: ângulos, comprimentos, posições. Suas derivadas $\dot q_j$ são as **velocidades generalizadas**. O número $n$ de coordenadas independentes é o número de **graus de liberdade**. Um pêndulo plano tem $n=1$ ($q=\theta$); um pêndulo duplo plano tem $n=2$ ($q_1=\theta_1,\ q_2=\theta_2$).`,
        ),
        ch('naming', 1, ['generalized-coordinates'], r`Como se chamam os parâmetros independentes $q_1,\dots,q_n$ que fixam a configuração de um sistema?`, ['Coordenadas generalizadas', 'Momentos canônicos', 'Constantes do movimento', 'Multiplicadores de Lagrange'], r`São as **coordenadas generalizadas**. Os momentos canônicos $p_j$ aparecem só na formulação hamiltoniana.`),
        c(
          'A Lagrangiana',
          r`A **Lagrangiana** é a função $L(q,\dot q,t)=T-V$: energia cinética menos energia potencial. As equações de movimento saem das **equações de Euler–Lagrange**, uma por coordenada. Para a lei de Newton em uma dimensão com $L=\tfrac12 m\dot x^2-V(x)$ elas reproduzem $m\ddot x=-V'(x)$.`,
          { math: [r`\frac{d}{dt}\frac{\partial L}{\partial \dot q_j}-\frac{\partial L}{\partial q_j}=0`] },
        ),
        ch('complete', 2, ['lagrangian', 'euler-lagrange'], r`Complete a equação de Euler–Lagrange da coordenada $q_j$:`, [r`\dfrac{\partial L}{\partial q_j}`, r`\dfrac{\partial L}{\partial p_j}`, r`\dfrac{\partial H}{\partial q_j}`, r`L`], r`A equação é $\dfrac{d}{dt}\dfrac{\partial L}{\partial\dot q_j}-\dfrac{\partial L}{\partial q_j}=0$. O termo que falta é a derivada de $L$ em relação a $q_j$ (a própria coordenada).`, { math: r`\dfrac{d}{dt}\dfrac{\partial L}{\partial \dot q_j}-${BLANK}=0` }),
        c(
          'O Hamiltoniano',
          r`Na formulação de Hamilton trocamos as velocidades $\dot q_j$ pelos **momentos generalizados** $p_j=\partial L/\partial\dot q_j$. O **Hamiltoniano** $H(q,p,t)$ é, em muitos casos, a energia total $T+V$ escrita em função de $(q,p)$. Cada equação de segunda ordem de Lagrange vira **duas** de primeira ordem, as equações canônicas.`,
          { math: [r`\dot q_j=\frac{\partial H}{\partial p_j},\qquad \dot p_j=-\frac{\partial H}{\partial q_j}`] },
        ),
        mt(2, ['lagrangian', 'hamiltonian'], 'Associe a função à sua definição.', [
          [r`Lagrangiana $L$`, r`$T-V$, função de $(q,\dot q,t)$`],
          [r`Hamiltoniano $H$`, r`em geral $T+V$, função de $(q,p,t)$`],
          [r`Momento $p_j$`, r`$\partial L/\partial\dot q_j$`],
        ], r`$L$ usa velocidades; $H$ usa momentos. O momento generalizado liga os dois mundos.`),
        c(
          'Espaço de fase',
          r`O **espaço de fase** tem como pontos os pares $(q,p)$. Cada estado do sistema é um ponto, e o movimento é uma curva nesse espaço. Como as equações canônicas são de primeira ordem, **por cada ponto passa uma única trajetória**: curvas de fase nunca se cruzam. No oscilador harmônico elas são elipses.`,
        ),
        od(3, ['lagrangian', 'euler-lagrange'], 'Ordene o roteiro padrão para obter a equação de movimento pela Lagrangiana.', [
          'Escolher as coordenadas generalizadas $q_j$.',
          'Escrever $T$ e $V$ em função de $q_j$ e $\\dot q_j$.',
          'Formar $L=T-V$.',
          'Aplicar a equação de Euler–Lagrange a cada $q_j$.',
          'Resolver as equações diferenciais obtidas.',
        ], r`Primeiro as coordenadas, depois as energias, só então a Lagrangiana e as equações de movimento.`, [r`Calcular o Hamiltoniano antes de conhecer $T$ e $V$.`]),
      ]);
    })(),
    (() => {
      const c = card(3);
      return lesson('ma-intro-3', 'O mapa do curso e as ferramentas', 'O que cada ilha estuda e qual matemática ela usa.', [
        c(
          'Primeiro exemplo completo: o oscilador',
          r`Uma massa $m$ presa a uma mola de constante $k$: $T=\tfrac12 m\dot x^2$, $V=\tfrac12 kx^2$, logo $L=\tfrac12 m\dot x^2-\tfrac12 kx^2$. Euler–Lagrange: $\dfrac{d}{dt}(m\dot x)-(-kx)=0$, isto é, $m\ddot x=-kx$, a lei de Hooke. A frequência angular é $\omega=\sqrt{k/m}$.`,
        ),
        num('mental', 2, ['lagrangian', 'euler-lagrange'], r`Oscilador com $m=2$ e $k=8$ (unidades SI). Quanto vale $\omega=\sqrt{k/m}$?`, 2, r`$\omega^2=k/m=8/2=4$, logo $\omega=2$ rad/s.`),
        c(
          'O caminho das ilhas',
          r`O curso segue este caminho: **(1)** fundamentos: Newton, vínculos, coordenadas generalizadas, trabalhos virtuais; **(2)** cálculo variacional: funcionais e princípio de Hamilton; **(3)** mecânica lagrangiana; **(4)** mecânica hamiltoniana; **(5)** espaço de fase, parênteses de Poisson, transformações canônicas; **(6)** corpos rígidos e sistemas de partículas; **(7)** pequenas oscilações.`,
        ),
        mt(2, ['mechanics-roadmap'], 'Associe cada ilha ao seu tema central.', [
          ['Cálculo variacional', r`ação estacionária, $\delta S=0$`],
          ['Mecânica hamiltoniana', r`momentos $p_j$ e equações canônicas`],
          ['Corpos rígidos', r`tensor de inércia e equações de Euler`],
          ['Pequenas oscilações', r`modos normais e frequências`],
        ], r`Cada ilha acrescenta uma peça: o princípio variacional gera Lagrange, a transformada de Legendre leva a Hamilton, e a linearização dá os modos normais.`),
        c(
          'As ferramentas matemáticas',
          r`Usaremos **cálculo diferencial e integral** (derivadas, integrais); **cálculo multivariável** (derivadas parciais $\partial/\partial q$, gradiente); **equações diferenciais ordinárias** (as equações de movimento são EDOs); **álgebra linear** (matrizes, autovalores e autovetores nos modos normais e no tensor de inércia); e **cálculo variacional** (extremizar funcionais, base do princípio de Hamilton). Cada uma será lembrada no momento em que aparecer.`,
        ),
        mt(3, ['mechanics-roadmap'], 'Associe a ferramenta matemática ao ponto do curso em que ela é essencial.', [
          ['Autovalores e autovetores', 'modos normais e eixos principais de inércia'],
          ['Derivadas parciais', r`momentos $p_j=\partial L/\partial\dot q_j$`],
          ['Cálculo variacional', 'equações de Euler–Lagrange'],
          ['Equações diferenciais ordinárias', 'resolver o movimento a partir das equações canônicas'],
        ], r`A álgebra linear aparece nos problemas lineares (oscilações, inércia); as derivadas parciais, em toda definição de momento e de força generalizada.`),
        ch('pattern', 3, ['mechanics-roadmap', 'phase-space'], r`Qual par (ilha, grandeza típica) está correto?`, [r`Espaço de fase: pontos $(q,p)$`, r`Lagrangiana: pontos $(q,p)$`, r`Corpos rígidos: apenas partículas isoladas`, r`Oscilações: $H$ sempre nula`], r`O espaço de fase é o espaço dos pares $(q,p)$. A Lagrangiana depende de $(q,\dot q,t)$.`),
        asm(2, ['lagrangian'], r`Monte a frequência angular do oscilador massa-mola.`, [r`$\omega$`, r`$=$`, r`$\sqrt{k/m}$`], [r`$\sqrt{m/k}$`, r`$k/m$`], r`$\omega^2=k/m$: mola mais dura aumenta $\omega$; massa maior diminui.`),
      ]);
    })(),
  ],
};
