import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

/** Ids a partir de 301 (e 401 nos de montar): a introdução foi reescrita e ids antigos não são reutilizados. */
const { card, ch, num, mt, asm } = unitKit('ma-intro', 300);

/**
 * Regra desta unidade: nenhuma letra é cobrada antes de ser apresentada num cartão
 * (vetor e pontos → energia → q → L → p → H). g = 10 m/s² nas contas de cabeça.
 */
export const maIntro: Unit = {
  id: 'ma-intro',
  title: 'Visão geral: da força à energia',
  summary: 'Forças e vetores, os pontinhos das derivadas, energia, e as letras q, L, p e H, uma de cada vez.',
  prerequisites: [],
  objectives: ['Distinguir vetor de escalar.', 'Ler os pontos como derivadas no tempo.', 'Saber o que são q, T, V, L, p e H.'],
  lessons: [
    (() => {
      const c = card(1);
      return lesson('ma-intro-1', 'Newton: forças, vetores e pontinhos', 'O ponto de partida que você já conhece.', [
        c('O jeito de Newton', r`Newton escreve uma equação para cada partícula. $\vec F$ é a **força** e $\ddot{\vec r}$ é a **aceleração**.`, {
          key: r`Força e aceleração são **vetores**: têm tamanho **e** direção. A setinha em cima avisa isso.`,
          math: [r`m\,\ddot{\vec r}=\vec F`],
        }),
        ch('pattern', 1, ['newton-vs-analytic'], r`Qual destas grandezas é um **vetor**?`, ['A força', 'A massa', 'A energia', 'A temperatura'], r`A força tem tamanho e direção. Massa, energia e temperatura são só um número.`),
        c('Os pontinhos', r`Um ponto em cima de uma letra quer dizer **derivada no tempo**: quão rápido aquilo muda. Se $\vec r$ é a posição, $\dot{\vec r}$ é a velocidade.`, {
          key: r`Um ponto: velocidade $\dot{\vec r}$. **Dois pontos**: aceleração $\ddot{\vec r}$.`,
        }),
        mt(1, ['newton-vs-analytic'], 'Associe cada símbolo ao que ele significa.', [
          [r`$\vec r$`, 'posição'],
          [r`$\dot{\vec r}$`, 'velocidade'],
          [r`$\ddot{\vec r}$`, 'aceleração'],
        ], r`Cada ponto é uma derivada no tempo a mais.`),
        asm(2, ['newton-vs-analytic'], r`Monte a segunda lei de Newton.`, [r`$m\,\ddot{\vec r}$`, r`$=$`, r`$\vec F$`], [r`$m\,\dot{\vec r}$`, r`$m\,\vec r$`], r`Massa vezes aceleração (dois pontos) é igual à força. Escrever $\vec F=m\,\ddot{\vec r}$ é a mesma coisa.`),
        ch('error', 2, ['newton-vs-analytic'], r`Um aluno escreve $m\,\dot{\vec r}=\vec F$. Qual é o erro?`, [r`Um ponto é velocidade; a lei usa a aceleração, com **dois** pontos.`, r`A força não é um vetor.`, r`A massa deveria dividir a força dos dois lados.`, r`Não há erro.`], r`A força muda a velocidade: ela fixa a **aceleração** $\ddot{\vec r}$.`),
      ]);
    })(),
    (() => {
      const c = card(2);
      return lesson('ma-intro-2', 'O pêndulo: forças ou energias', 'O mesmo movimento visto de dois jeitos.', [
        c('Energia é só um número', r`A energia de **movimento** é a cinética, $T=\tfrac12mv^2$. A energia guardada pela **posição** é a potencial, $V$ (perto do chão, $V=mgh$).`, {
          key: r`Força é vetor. Energia é **escalar**: um número só, sem direção.`,
        }),
        num('mental', 1, ['lagrangian'], r`Uma massa de $2$ kg anda a $3$ m/s. Quanto vale $T=\tfrac12mv^2$, em joules?`, 9, r`$T=\tfrac12\cdot2\cdot9=9$ J.`),
        ch('pattern', 1, ['newton-vs-analytic'], r`Qual destas grandezas é um **escalar**?`, ['A energia cinética', 'A força peso', 'A aceleração', 'A velocidade'], r`Energia é um número. Força, aceleração e velocidade têm direção.`),
        c('Veja os dois jeitos lado a lado', r`Mexa no ângulo $\theta$. À esquerda aparecem as **forças** (Newton). À direita, as **energias** (Lagrange).`, {
          key: r`Um só número, o ângulo $\theta$, diz onde a massa está. O resultado é o mesmo dos dois lados.`,
          visual: { name: 'PendulumCompare' },
        }),
        num('mental', 2, ['pendulum'], r`No pêndulo acima, $\ddot\theta=-\dfrac gl\sin\theta$ com $g=10$ e $l=1$. Quanto vale $\ddot\theta$ em $\theta=30^\circ$? ($\sin30^\circ=0{,}5$)`, -5, r`$\ddot\theta=-10\cdot0{,}5=-5$ rad/s². O sinal negativo puxa de volta para o centro.`),
        mt(2, ['newton-vs-analytic'], 'Associe cada item ao jeito de resolver.', [
          ['Peso e tensão', 'Newton (forças)'],
          [r`$T$ e $V$`, 'jeito analítico (energias)'],
        ], r`Newton soma forças; o jeito analítico compara energias.`),
        asm(2, ['lagrangian'], r`Monte a energia cinética.`, [r`$T$`, r`$=$`, r`$\tfrac12mv^2$`], [r`$mgh$`, r`$mv$`], r`$T$ é a energia de movimento; $mgh$ é potencial e $mv$ é o momento.`),
        ch('error', 3, ['newton-vs-analytic'], r`“No jeito analítico a tensão do fio deixa de existir.” Qual é o erro?`, ['Ela existe; só não precisa ser calculada para achar o movimento.', 'Está certo: a tensão é uma ilusão.', 'Ela só existe com o pêndulo parado.', 'Ela é sempre igual ao peso.'], r`A força continua lá. Ao usar o ângulo $\theta$, o fio já está “embutido” e a tensão não entra na conta.`),
      ]);
    })(),
    (() => {
      const c = card(3);
      return lesson('ma-intro-3', 'As letras: q, L, p e H', 'Uma letra de cada vez.', [
        c('q: onde o sistema está', r`Chamamos de $q$ o número que diz onde o sistema está. Pode ser uma posição $x$ ou um ângulo $\theta$. O nome é **coordenada generalizada**.`, {
          key: r`$q$ diz **onde**. $\dot q$ (um ponto) diz **quão rápido** $q$ muda.`,
        }),
        ch('naming', 1, ['generalized-coordinates'], r`No pêndulo, qual é a escolha natural para $q$?`, [r`O ângulo $\theta$`, r`A massa $m$`, r`O peso $mg$`, r`A tensão do fio`], r`$q$ é o que muda e localiza o sistema: o ângulo.`),
        c('L: a Lagrangiana', r`Com $T$ e $V$ montamos uma função chamada **Lagrangiana**.`, {
          key: r`$L=T-V$: cinética **menos** potencial.`,
          math: [r`L=T-V`],
        }),
        num('mental', 1, ['lagrangian'], r`Se $T=9$ J e $V=4$ J, quanto vale $L$?`, 5, r`$L=T-V=9-4=5$ J.`),
        asm(1, ['lagrangian'], r`Monte a Lagrangiana.`, [r`$L$`, r`$=$`, r`$T-V$`], [r`$T+V$`, r`$V-T$`], r`A Lagrangiana é a diferença, nessa ordem: $T-V$.`),
        c('p: o momento', r`Para uma partícula, o **momento** é massa vezes velocidade. Ele se chama $p$.`, {
          key: r`$p=m\,\dot q$ para uma partícula que se move em linha reta.`,
        }),
        num('mental', 1, ['generalized-momentum'], r`Massa de $2$ kg com $\dot q=3$ m/s. Quanto vale $p$?`, 6, r`$p=m\dot q=2\cdot3=6$ kg·m/s.`),
        c('H: o Hamiltoniano', r`A terceira função é o **Hamiltoniano** $H$. Nos casos deste começo, é a energia total, escrita com $q$ e $p$.`, {
          key: r`$H=T+V$. Compare: $L=T-V$.`,
          math: [r`H=\frac{p^2}{2m}+V(q)`],
        }),
        num('mental', 2, ['hamiltonian'], r`Se $T=9$ J e $V=4$ J, quanto vale $H$?`, 13, r`$H=T+V=9+4=13$ J.`),
        mt(2, ['lagrangian', 'hamiltonian'], 'Agora que você conhece as letras, associe.', [
          ['Newton', r`$m\,\ddot{\vec r}=\vec F$`],
          ['Lagrange', r`$L=T-V$`],
          ['Hamilton', r`$H=T+V$, com $q$ e $p$`],
        ], r`Três formas de descrever o mesmo movimento.`),
        ch('complete', 2, ['lagrangian'], r`Complete:`, [r`T-V`, r`T+V`, r`m\dot q`, r`V-T`], r`$L$ é a diferença $T-V$; a soma é $H$.`, { math: r`L=${BLANK}` }),
      ]);
    })(),
    (() => {
      const c = card(4);
      return lesson('ma-intro-4', 'Uma conta completa e o mapa', 'Juntando as peças.', [
        c('A mola', r`Massa numa mola: $T=\tfrac12m\dot x^2$ e $V=\tfrac12kx^2$, onde $k$ é a rigidez da mola. A receita que transforma $L$ em equação você verá na ilha 2; o resultado é $m\ddot x=-kx$.`, {
          key: r`A massa vai e volta com frequência $\omega=\sqrt{k/m}$.`,
        }),
        num('mental', 2, ['lagrangian'], r`Com $m=2$ e $k=8$, quanto vale $\omega=\sqrt{k/m}$?`, 2, r`$\omega=\sqrt{8/2}=2$ rad/s.`),
        asm(2, ['lagrangian'], r`Monte a Lagrangiana da mola.`, [r`$L$`, r`$=$`, r`$\tfrac12m\dot x^2$`, r`$-\tfrac12kx^2$`], [r`$+\tfrac12kx^2$`, r`$\tfrac12m\ddot x^2$`], r`$L=T-V$, com um ponto só em $T$: é velocidade.`),
        c('O mapa das ilhas', r`Primeiro os **fundamentos** (vínculos e coordenadas), depois a ideia do **melhor caminho**, então **Lagrange** e **Hamilton**. No fim, **corpos que giram** e **coisas que oscilam**.`, {
          key: r`Tudo parte de energias ($T$ e $V$) e de boas coordenadas ($q$).`,
        }),
        mt(2, ['mechanics-roadmap'], 'Associe cada ilha à pergunta que ela responde.', [
          ['Fundamentos', 'Quantos números descrevem o sistema?'],
          ['Cálculo variacional', 'Qual caminho a natureza escolhe?'],
          ['Corpos rígidos', 'Como um objeto gira?'],
          ['Pequenas oscilações', 'Como ele vibra perto do repouso?'],
        ], r`Cada ilha responde a uma pergunta sobre o movimento.`),
        ch('error', 2, ['lagrangian'], r`“Para a mola, $L=\tfrac12m\dot x^2+\tfrac12kx^2$.” Qual é o erro?`, [r`Essa soma é $H$; em $L$ a potencial entra com sinal de menos.`, r`Falta um segundo ponto em $x$.`, r`A mola não tem energia potencial.`, r`Não há erro.`], r`$L=T-V$ e $H=T+V$.`),
      ]);
    })(),
  ],
};
