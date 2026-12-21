import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-oscilacoes');

/** Convenção: desvios $\eta_j=q_j-q_{j}^{(0)}$ do equilíbrio; $T=\tfrac12\dot\eta^TM\dot\eta$, $V=V_0+\tfrac12\eta^TK\eta$; $\omega_k^2$ = autovalores de $M^{-1}K$. */
export const maOscilacoes: Unit = {
  id: 'ma-oscilacoes',
  title: 'Pequenas oscilações',
  summary: 'Linearização perto de um equilíbrio, modos normais e frequências naturais.',
  prerequisites: ['ma-corpos-rigidos'],
  objectives: ['Linearizar em torno de um equilíbrio e classificar a estabilidade.', 'Obter modos normais de um sistema acoplado.', 'Calcular frequências naturais (autovalores).', 'Reconhecer modos de translação (ω = 0).'],
  lessons: [
    (() => {
      const c = card(1);
      return lesson('ma-oscilacoes-1', 'Linearização de sistemas', 'Perto de um equilíbrio estável, tudo é um oscilador harmônico.', [
        c(
          'Equilíbrio e estabilidade',
          r`Um **equilíbrio** é uma configuração $q_0$ em que a força generalizada se anula: $V'(q_0)=0$ (ponto crítico do potencial). Se $V''(q_0)>0$ (mínimo local) o equilíbrio é **estável**: um pequeno desvio faz o sistema oscilar de volta. Se $V''(q_0)<0$ (máximo local) é **instável**: o desvio cresce exponencialmente.`,
        ),
        num('mental', 2, ['stable-equilibrium'], r`Para $V(x)=x^3-3x$, os equilíbrios são $x=\pm1$ (pois $V'=3x^2-3$). Em qual $x$ o equilíbrio é **estável** ($V''=6x>0$)? Digite o valor de $x$.`, 1, r`$V''(1)=6>0$: mínimo, estável. Em $x=-1$, $V''=-6<0$: máximo, instável.`),
        ch('pattern', 2, ['stable-equilibrium'], r`Qual condição caracteriza um equilíbrio estável em $q_0$?`, [r`$V'(q_0)=0$ e $V''(q_0)>0$`, r`$V'(q_0)=0$ e $V''(q_0)<0$`, r`$V'(q_0)>0$`, r`$V(q_0)=0$`], r`Estável = mínimo do potencial: derivada nula e curvatura positiva.`),
        c(
          'A aproximação harmônica',
          r`Seja $\eta=q-q_0$ o pequeno desvio. Expandindo, $V(q)\approx V(q_0)+\tfrac12V''(q_0)\eta^2$ (o termo linear some, pois $V'(q_0)=0$). A energia cinética, $T=\tfrac12m(q)\dot q^2$, fica $\tfrac12m(q_0)\dot\eta^2$ em ordem mais baixa. A Lagrangiana é a de um oscilador, $m\ddot\eta=-V''(q_0)\eta$, com $\omega^2=V''(q_0)/m$.`,
          { math: [r`m\ddot\eta=-V''(q_0)\,\eta,\qquad \omega^2=\frac{V''(q_0)}{m}`] },
        ),
        ch('complete', 2, ['linearization'], r`Complete a frequência das pequenas oscilações:`, [r`m`, r`V'(q_0)`, r`k`, r`\eta`], r`$\omega^2=V''(q_0)/m$; para a mola, $V''=k$ e $\omega^2=k/m$.`, { math: r`\omega^2=\dfrac{V''(q_0)}{${BLANK}}` }),
        num('written', 3, ['linearization'], r`Perto de $q_0$, $V\approx V_0+6\eta^2$ e a massa efetiva é $m=3$. Quanto vale $\omega$, com $\omega^2=V''/m$?`, 2, r`$V''=12$ (pois $V=\tfrac12V''\eta^2=6\eta^2$), então $\omega^2=12/3=4$ e $\omega=2$ rad/s.`),
        c(
          'O pêndulo linearizado',
          r`Para o pêndulo, $V=-mgl\cos\theta$, $V'=mgl\sin\theta$, $V''=mgl\cos\theta$. Em $\theta=0$: $V''=mgl>0$ (estável) e, com $T=\tfrac12ml^2\dot\theta^2$ (massa efetiva $ml^2$), $\omega^2=\dfrac{mgl}{ml^2}=\dfrac gl$. É a aproximação $\sin\theta\approx\theta$ na equação $\ddot\theta=-\tfrac gl\sin\theta$. Em $\theta=\pi$: $V''=-mgl<0$, instável (o pêndulo invertido).`,
        ),
        num('mental', 2, ['linearization', 'pendulum'], r`Pêndulo de comprimento $l=2{,}5$ m com $g=10$ m/s². Qual a frequência angular das pequenas oscilações $\omega=\sqrt{g/l}$, em rad/s?`, 2, r`$\omega^2=10/2{,}5=4$, logo $\omega=2$ rad/s.`),
        ch('geometric', 2, ['stable-equilibrium'], r`No gráfico de $V(\theta)=-mgl\cos\theta$, o ponto $\theta=\pi$ é:`, [r`Um máximo local: equilíbrio instável`, r`Um mínimo local: equilíbrio estável`, r`Um ponto onde $V'\neq0$`, r`Um ponto de inflexão sem força`], r`Em $\theta=\pi$, $V=mgl$ (máximo), com $V'=0$: equilíbrio instável (o pêndulo invertido).`),
        ch('error', 3, ['linearization'], r`“A aproximação harmônica vale para qualquer amplitude.” Qual é o erro?`, [r`Só vale para desvios **pequenos**, em que $\sin\theta\approx\theta$ etc.; em grandes amplitudes o período depende da amplitude.`, r`Está correto.`, r`Só vale para amplitudes enormes.`, r`Vale só em equilíbrio instável.`], r`A linearização descarta termos de ordem $\eta^3$ e superiores. Para o pêndulo, o período real cresce com a amplitude.`),
        od(3, ['linearization'], 'Ordene o roteiro das pequenas oscilações.', [
          r`Achar o equilíbrio: $V'(q_0)=0$.`,
          r`Checar a estabilidade: $V''(q_0)>0$.`,
          r`Expandir $T$ e $V$ em torno de $q_0$ até a 2ª ordem em $\eta=q-q_0$.`,
          r`Escrever a Lagrangiana quadrática e a equação $m\ddot\eta=-V''\eta$.`,
          r`Ler a frequência $\omega=\sqrt{V''/m}$.`,
        ], r`Esse roteiro é o ponto de partida para os modos normais.`, [r`Pular a checagem de estabilidade.`]),
      ]);
    })(),
    (() => {
      const c = card(2);
      return lesson('ma-oscilacoes-2', 'Modos normais', 'Quando todas as partes oscilam juntas, na mesma frequência.', [
        c(
          'Várias coordenadas',
          r`Com $n$ graus de liberdade e desvios $\eta=(\eta_1,\dots,\eta_n)$, a aproximação de 2ª ordem dá $T=\tfrac12\dot\eta^TM\dot\eta$ e $V=V_0+\tfrac12\eta^TK\eta$, com $M$ (massa) e $K$ (rigidez) matrizes simétricas. As equações de Lagrange viram um sistema linear: $M\ddot\eta+K\eta=0$.`,
          { math: [r`M\ddot\eta+K\eta=0`] },
        ),
        c(
          'Procurando os modos',
          r`Um **modo normal** é uma solução em que todas as coordenadas oscilam com a mesma frequência e fase: $\eta(t)=\vec a\cos(\omega t-\varphi)$. Substituindo, $(K-\omega^2M)\vec a=\vec0$. Soluções não triviais exigem $\det(K-\omega^2M)=0$ (**equação característica**), cujas raízes $\omega_k^2$ são os autovalores de $M^{-1}K$, e os vetores $\vec a_k$ são as **formas dos modos**.`,
          { math: [r`\det\big(K-\omega^2M\big)=0`] },
        ),
        ch('complete', 3, ['normal-modes'], r`Complete a equação característica dos modos normais:`, [r`M`, r`K`, r`\omega`, r`I\,\eta`], r`$\det(K-\omega^2M)=0$: a matriz de massa multiplica $\omega^2$.`, { math: r`\det\big(K-\omega^2\,${BLANK}\big)=0` }),
        od(3, ['normal-modes'], 'Ordene o cálculo dos modos normais.', [
          r`Escrever $T=\tfrac12\dot\eta^TM\dot\eta$ e $V=\tfrac12\eta^TK\eta$ (aproximação quadrática).`,
          r`Obter $M\ddot\eta+K\eta=0$.`,
          r`Supor $\eta=\vec a\cos(\omega t-\varphi)$ e chegar a $(K-\omega^2M)\vec a=\vec0$.`,
          r`Resolver $\det(K-\omega^2M)=0$ para $\omega_k^2$.`,
          r`Para cada $\omega_k^2$, achar o vetor $\vec a_k$ (forma do modo).`,
        ], r`Equivale a um problema de autovalores generalizado.`, [r`Resolver $\det(K+\omega^2M)=0$.`]),
        c(
          'Dois blocos acoplados',
          r`Duas massas iguais $m$ entre duas paredes: molas $k$ nas paredes e $k_c$ entre as massas. Então $M=mI$ e $K=\begin{pmatrix}k+k_c&-k_c\\-k_c&k+k_c\end{pmatrix}$. Modo **simétrico** $\vec a=(1,1)$: a mola do meio não estica, $\omega^2=k/m$. Modo **antissimétrico** $\vec a=(1,-1)$: a mola do meio estica o dobro, $\omega^2=\dfrac{k+2k_c}m$. As combinações $\eta_\pm=(x_1\pm x_2)/\sqrt2$ são coordenadas normais, que se desacoplam.`,
        ),
        num('mental', 2, ['normal-modes', 'coupled-oscillators'], r`Com $m=1$, $k=2$ e $k_c=7$, quanto vale $\omega^2$ do modo **simétrico**, $\omega^2=k/m$?`, 2, r`$\omega^2=2/1=2$.`),
        num('written', 3, ['normal-modes', 'coupled-oscillators'], r`Com $m=1$, $k=2$ e $k_c=7$, qual a frequência $\omega$ do modo **antissimétrico**, $\omega^2=(k+2k_c)/m$?`, 4, r`$\omega^2=(2+14)/1=16$, logo $\omega=4$ rad/s.`),
        mt(3, ['normal-modes'], 'Associe cada modo à sua descrição (blocos iguais, mola central).', [
          [r`$\vec a=(1,1)$`, r`em fase; a mola central não deforma`],
          [r`$\vec a=(1,-1)$`, r`em oposição; a mola central é a mais deformada`],
          [r`$\det(K-\omega^2M)=0$`, 'dá as frequências'],
        ], r`A forma do modo diz como as partes se movem; a equação característica dá as frequências.`),
        ch('pattern', 3, ['normal-modes'], r`Para $k_c>0$, qual dos modos dos dois blocos tem **maior** frequência?`, ['O antissimétrico (em oposição)', 'O simétrico (em fase)', 'Os dois têm a mesma', 'Nenhum oscila'], r`$\omega_{\text{anti}}^2=(k+2k_c)/m>k/m=\omega_{\text{sim}}^2$ quando $k_c>0$: a mola central é distendida e reforça a restauração.`),
        num('written', 3, ['normal-modes'], r`Para $M=I$ e $K=\begin{pmatrix}2&-1\\-1&2\end{pmatrix}$, os valores de $\omega^2$ são as raízes de $(2-\lambda)^2-1=0$. Qual é a **maior**?`, 3, r`$(2-\lambda)^2=1\Rightarrow\lambda=1$ ou $\lambda=3$. A maior é $3$.`),
        ch('error', 3, ['normal-modes'], r`“Num modo normal, cada massa oscila com uma frequência diferente.” Qual é o erro?`, [r`Num modo normal **todas** oscilam com a **mesma** frequência $\omega_k$ (e fase); movimentos gerais misturam vários modos.`, r`Está correto.`, r`Num modo normal só uma massa se move.`, r`Num modo normal a frequência é zero.`], r`A definição de modo exige $\eta(t)=\vec a\cos(\omega t-\varphi)$ com um único $\omega$.`),
      ]);
    })(),
    (() => {
      const c = card(3);
      return lesson('ma-oscilacoes-3', 'Frequências naturais', 'Autovalores, movimento geral e o modo zero.', [
        c(
          'Frequências e movimento geral',
          r`As **frequências naturais** são $\omega_k=\sqrt{\lambda_k}$, com $\lambda_k$ os autovalores de $M^{-1}K$. O movimento geral é a **superposição** dos modos: $\eta(t)=\sum_k\vec a_k\,C_k\cos(\omega_kt-\varphi_k)$, com $2n$ constantes ($C_k,\varphi_k$) fixadas pelas condições iniciais. Se $K$ é positiva definida, todos os $\lambda_k>0$ (equilíbrio estável); se algum $\lambda_k<0$, há uma direção de instabilidade.`,
        ),
        ch('error', 3, ['natural-frequencies', 'stable-equilibrium'], r`“Se um dos $\omega^2$ é negativo, a oscilação naquele modo é muito rápida.” Qual é o erro?`, [r`$\omega^2<0$ significa que o modo não oscila: cresce ou decai exponencialmente (equilíbrio instável).`, r`Está correto.`, r`$\omega^2<0$ significa frequência zero.`, r`$\omega^2<0$ significa amortecimento.`], r`A solução $e^{\pm\sqrt{-\omega^2}\,t}$ é exponencial real, não oscilatória.`),
        c(
          'O pêndulo duplo',
          r`Para o pêndulo duplo com $m_1=m_2=m$ e $l_1=l_2=l$, a aproximação de pequenos ângulos dá $M=ml^2\begin{pmatrix}2&1\\1&1\end{pmatrix}$ e $K=mgl\begin{pmatrix}2&0\\0&1\end{pmatrix}$. Com $\lambda=\omega^2l/g$, $\det(K-\omega^2M)=0$ leva a $\lambda^2-4\lambda+2=0$, ou seja, $\omega^2=(2\pm\sqrt2)\,\dfrac gl$. O modo lento tem os dois pêndulos do mesmo lado; o rápido, em oposição.`,
          { math: [r`\omega_\pm^2=\left(2\pm\sqrt2\right)\frac gl`] },
        ),
        num('mental', 3, ['natural-frequencies', 'coupled-oscillators'], r`Na equação $\lambda^2-4\lambda+2=0$ do pêndulo duplo, quanto vale a **soma** das duas raízes $\lambda_1+\lambda_2$ (isto é, $(\omega_1^2+\omega_2^2)\,l/g$)?`, 4, r`A soma das raízes de $\lambda^2+b\lambda+c$ é $-b=4$. Confira: $(2+\sqrt2)+(2-\sqrt2)=4$.`),
        num('mental', 3, ['natural-frequencies', 'coupled-oscillators'], r`Na mesma equação, quanto vale o **produto** das raízes $\lambda_1\lambda_2$?`, 2, r`O produto das raízes de $\lambda^2+b\lambda+c$ é $c=2$. Confira: $(2+\sqrt2)(2-\sqrt2)=4-2=2$.`),
        c(
          'O modo de frequência zero',
          r`Se o sistema tem uma simetria contínua, aparece um modo com $\omega=0$. Duas massas $m$ ligadas por uma mola $k$, livres no espaço: $M=mI$, $K=k\begin{pmatrix}1&-1\\-1&1\end{pmatrix}$, e $\det(K-\omega^2M)=0$ dá $\omega^2=0$ (translação do conjunto, $\vec a=(1,1)$, sem deformar a mola) e $\omega^2=2k/m$ (vibração, $\vec a=(1,-1)$). O modo zero não é instabilidade: é movimento livre, associado ao momento total conservado.`,
        ),
        num('written', 3, ['natural-frequencies', 'normal-modes'], r`Para duas massas $m=2$ ligadas por uma mola $k=4$, a frequência de vibração é $\omega=\sqrt{2k/m}$. Quanto vale, em rad/s?`, 2, r`$\omega^2=2\cdot4/2=4$, logo $\omega=2$.`),
        ch('pattern', 3, ['natural-frequencies'], r`Um modo normal com $\omega=0$ num sistema livre (sem paredes) corresponde a:`, ['Translação do sistema inteiro, sem deformação', 'Instabilidade exponencial', 'Oscilação muito rápida', 'Um erro de cálculo'], r`Com simetria translacional, $K$ tem autovalor zero com autovetor de translação: sem restauração e sem instabilidade, só deslocamento (relacionado ao momento total).`),
        mt(3, ['natural-frequencies'], 'Associe cada sistema à sua frequência (ou ao seu $\\omega^2$).', [
          ['Massa em mola', r`$\omega^2=k/m$`],
          ['Pêndulo simples', r`$\omega^2=g/l$`],
          ['Duas massas ligadas por mola (vibração)', r`$\omega^2=2k/m$`],
          ['Pêndulo duplo ($m$, $l$ iguais)', r`$\omega^2=(2\pm\sqrt2)\,g/l$`],
        ], r`Todos vêm de $\det(K-\omega^2M)=0$ com a respectiva $K$ e $M$.`),
        num('mental', 2, ['normal-modes'], r`Um sistema linear com $n=3$ graus de liberdade (três massas em cadeia) tem quantos modos normais?`, 3, r`Um modo para cada grau de liberdade: $n=3$.`),
        ch('naming', 1, ['normal-modes'], r`Como se chamam as combinações lineares das coordenadas que se desacoplam em osciladores independentes?`, ['Coordenadas normais', 'Coordenadas cíclicas', 'Momentos conjugados', 'Multiplicadores de Lagrange'], r`**Coordenadas normais:** cada uma oscila com uma só frequência $\omega_k$.`),
        asm(4, ['natural-frequencies'], r`Monte as frequências do pêndulo duplo (massas e comprimentos iguais).`, [r`$\omega^2$`, r`$=$`, r`$(2\pm\sqrt2)$`, r`$\dfrac gl$`], [r`$(2\pm\sqrt3)$`, r`$\dfrac lg$`], r`As raízes de $\lambda^2-4\lambda+2=0$ são $2\pm\sqrt2$.`),
      ]);
    })(),
  ],
};
