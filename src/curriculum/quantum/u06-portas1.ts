import type { Unit } from '@/types/curriculum';
import { lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, vc, mt, mb, od } = unitKit('qc-portas1');

/** Convenção: $R_a(\theta)=e^{-i\theta\sigma_a/2}$ (rotação de $\theta$ em torno do eixo $a$ da esfera de Bloch); $S=\mathrm{diag}(1,i)$, $T=\mathrm{diag}(1,e^{i\pi/4})$. */
export const qcPortas1: Unit = {
  id: 'qc-portas1',
  title: 'Portas de um qubit',
  summary: 'Identidade, Pauli X, Y e Z, Hadamard, S, T e rotações $R_x,R_y,R_z$ como unitárias e como rotações da esfera de Bloch.',
  prerequisites: ['qc-multiqubit'],
  objectives: ['Aplicar I, X, Y, Z, H, S, T a estados.', 'Usar as relações $H^2=I$, $S^2=Z$, $T^2=S$, $HZH=X$.', 'Interpretar portas como rotações da esfera de Bloch.'],
  lessons: (() => {
    const c = card(1);
    return [
      lesson('qc-portas1-1', 'Portas de um qubit', 'Matrizes unitárias 2×2 que giram o estado na esfera de Bloch.', [
        c('Portas são unitárias', r`Uma **porta quântica** é uma matriz **unitária** ($U^\dagger U=I$): preserva a norma e é **reversível** — $U^\dagger$ desfaz $U$. A mais simples é a identidade $I$. Aplicar uma porta é multiplicar: $|\psi\rangle\mapsto U|\psi\rangle$. Em circuitos, o tempo corre da esquerda para a direita, mas na conta a **primeira** porta fica **mais à direita**: $U_2U_1|\psi\rangle$.`),
        c('Pauli X, Y, Z', r`$X=\begin{pmatrix}0&1\\1&0\end{pmatrix}$ é o “NOT”: $X|0\rangle=|1\rangle$, $X|1\rangle=|0\rangle$. $Z=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$ deixa $|0\rangle$ e troca o sinal de $|1\rangle$: $Z|1\rangle=-|1\rangle$ (inverte a **fase**). $Y=\begin{pmatrix}0&-i\\i&0\end{pmatrix}$ faz $Y|0\rangle=i|1\rangle$ e $Y|1\rangle=-i|0\rangle$. Relações: $X^2=Y^2=Z^2=I$ e $XY=iZ$.`),
        c('Hadamard', r`$H=\tfrac1{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}$ cria superposições: $H|0\rangle=|+\rangle$ e $H|1\rangle=|-\rangle$. Ela troca a base $Z$ pela base $X$ e é sua própria inversa, $H^2=I$ (logo $H|+\rangle=|0\rangle$). Também troca $X$ e $Z$ por conjugação: $HZH=X$ e $HXH=Z$.`),
        c('Portas de fase: S e T', r`$S=\begin{pmatrix}1&0\\0&i\end{pmatrix}$ e $T=\begin{pmatrix}1&0\\0&e^{i\pi/4}\end{pmatrix}$ só mudam a fase de $|1\rangle$: não alteram probabilidades na base $Z$. Valem $T^2=S$, $S^2=Z$ e $T^4=Z$ (cada uma é “meia” da seguinte). $S$ leva $|+\rangle$ a $|{+i}\rangle$.`),
        c('Rotações Rx, Ry, Rz', r`Giram a esfera de Bloch por um ângulo $\theta$ em torno de um eixo: $R_x(\theta)=\begin{pmatrix}\cos\frac\theta2&-i\sin\frac\theta2\\-i\sin\frac\theta2&\cos\frac\theta2\end{pmatrix}$, $R_y(\theta)=\begin{pmatrix}\cos\frac\theta2&-\sin\frac\theta2\\\sin\frac\theta2&\cos\frac\theta2\end{pmatrix}$, $R_z(\theta)=\mathrm{diag}(e^{-i\theta/2},e^{i\theta/2})$. Exemplo: $R_y(\theta)|0\rangle=\cos\tfrac\theta2|0\rangle+\sin\tfrac\theta2|1\rangle$. Com $\theta=\pi$ obtemos $X,Y,Z$ a menos de fase global (por exemplo $R_x(\pi)=-iX$).`),
        c('Tudo na esfera de Bloch', r`Toda porta de um qubit é uma **rotação** da esfera de Bloch (a menos de fase global). $X,Y,Z$ são rotações de $\pi$ em torno dos eixos $x,y,z$. $H$ é uma rotação de $\pi$ em torno do eixo $(x+z)/\sqrt2$: leva $+z$ a $+x$. $S$ e $T$ são rotações em torno de $z$ por $\pi/2$ e $\pi/4$.`, { visual: { name: 'BlochSphere', props: { theta: 1.5708, phi: 0 }, caption: 'Rz muda só φ; Ry muda θ. O polo (|0⟩) não se move com Rz.' } }),
        mt(2, ['pauli-gates', 'hadamard'], 'Associe cada porta ao resultado de aplicá-la a $|0\\rangle$.', [[r`$X$`, r`$|1\rangle$`], [r`$Z$`, r`$|0\rangle$ (sem mudança)`], [r`$H$`, r`$|+\rangle$`], [r`$Y$`, r`$i|1\rangle$`]], r`$Z|0\rangle=|0\rangle$ (só inverte a fase de $|1\rangle$); $Y|0\rangle=i|1\rangle$: coluna $1$ de $Y$ é $(0,i)$.`),
        vc('written', 2, ['pauli-gates'], r`Aplique $Z$ ao estado $\tfrac35|0\rangle+\tfrac45|1\rangle$ e dê as componentes.`, [0.6, -0.8], r`$Z=\mathrm{diag}(1,-1)$: a segunda componente troca de sinal.`, { placeholder: 'Ex.: (3/5, -4/5)' }),
        vc('mental', 3, ['hadamard'], r`Calcule $H\,H\,|0\rangle$ (dê o vetor).`, [1, 0], r`$H^2=I$, então $HH|0\rangle=|0\rangle=(1,0)$.`, { placeholder: 'Ex.: (1, 0)' }),
        ch('error', 3, ['pauli-gates'], r`“A porta $Z$ leva $|0\rangle$ em $|1\rangle$, como um NOT.” Qual é a correção?`, [r`$Z$ deixa $|0\rangle$ e só inverte o sinal de $|1\rangle$; o NOT é a porta $X$`, r`$Z$ leva $|0\rangle$ em $-|0\rangle$`, r`$Z$ leva $|0\rangle$ em $|+\rangle$`, r`Não há erro`], r`$Z=\mathrm{diag}(1,-1)$. Mas $Z$ **troca** $|+\rangle\leftrightarrow|-\rangle$: um NOT na base $X$.`),
        ch('complete', 3, ['pauli-gates', 'hadamard'], r`Calcule $Z|+\rangle$.`, [r`|-\rangle`, r`|+\rangle`, r`|0\rangle`, r`|1\rangle`], r`$Z\tfrac1{\sqrt2}(|0\rangle+|1\rangle)=\tfrac1{\sqrt2}(|0\rangle-|1\rangle)=|-\rangle$.`),
        ch('pattern', 3, ['hadamard'], r`Qual par de transformações a porta de Hadamard realiza?`, [r`$|0\rangle\mapsto|+\rangle$ e $|1\rangle\mapsto|-\rangle$ (e vice-versa)`, r`$|0\rangle\mapsto|1\rangle$ e $|1\rangle\mapsto|0\rangle$`, r`$|0\rangle\mapsto|0\rangle$ e $|1\rangle\mapsto-|1\rangle$`, r`$|0\rangle\mapsto i|0\rangle$ e $|1\rangle\mapsto i|1\rangle$`], r`$H$ liga a base $Z$ à base $X$.`),
        ch('notation', 3, ['pauli-gates'], r`Qual é a matriz da porta $Y$?`, [r`$\begin{pmatrix}0&-i\\i&0\end{pmatrix}$`, r`$\begin{pmatrix}0&1\\1&0\end{pmatrix}$`, r`$\begin{pmatrix}1&0\\0&i\end{pmatrix}$`, r`$\begin{pmatrix}0&i\\i&0\end{pmatrix}$`], r`$Y=iXZ$: tem $-i$ no canto superior direito e $i$ no inferior esquerdo (hermitiana e unitária).`),
        num('written', 3, ['phase-gates'], r`Qual é a entrada (linha $2$, coluna $2$) da matriz $S^2$?`, -1, r`$S=\mathrm{diag}(1,i)$ e $i^2=-1$: $S^2=\mathrm{diag}(1,-1)=Z$.`),
        ch('complete', 4, ['phase-gates'], r`$T^4$ é igual a qual porta? ($T=\mathrm{diag}(1,e^{i\pi/4})$)`, [r`Z`, r`S`, r`X`, r`I`], r`$(e^{i\pi/4})^4=e^{i\pi}=-1$: $T^4=\mathrm{diag}(1,-1)=Z$.`),
        ch('geometric', 3, ['rotation-gates'], r`Na esfera de Bloch, o que faz $R_z(\theta)$?`, [r`Gira o ponto por $\theta$ em torno do eixo $z$`, r`Gira o ponto por $\theta$ em torno do eixo $x$`, r`Leva o ponto para o polo norte`, r`Reflete o ponto no plano $xy$`], r`$R_z(\theta)$ só altera a fase relativa $\varphi\mapsto\varphi+\theta$. Os polos $|0\rangle,|1\rangle$ ficam fixos.`),
        num('written', 4, ['rotation-gates'], r`Para qual ângulo $\theta$ (em graus, entre $0$ e $360$) $R_y(\theta)|0\rangle=|1\rangle$? Lembre: $R_y(\theta)|0\rangle=\cos\tfrac\theta2|0\rangle+\sin\tfrac\theta2|1\rangle$.`, 180, r`Queremos $\cos\tfrac\theta2=0$ e $\sin\tfrac\theta2=1$: $\theta/2=90^\circ$, logo $\theta=180^\circ=\pi$.`),
        num('mental', 4, ['rotation-gates'], r`Aplicamos $R_z(\pi/3)$ a $|0\rangle$ e medimos. Qual é a probabilidade de obter $0$?`, 1, r`$R_z(\theta)|0\rangle=e^{-i\theta/2}|0\rangle$: só uma fase global, probabilidades iguais a $|0\rangle$.`),
        ch('error', 5, ['rotation-gates', 'pauli-gates'], r`“$R_x(\pi)=-iX$ e $X$ são portas diferentes, logo agem de forma fisicamente distinta.” Qual é o erro?`, [r`Elas diferem só pelo fator global $-i$, que não altera nenhuma probabilidade de medição`, r`$R_x(\pi)=X$ exatamente, sem fator`, r`Elas são diferentes: $X$ faz uma rotação e $R_x(\pi)$ não`, r`O fator $-i$ muda a probabilidade de medir $1$`], r`Fase global não é observável: $-iX|\psi\rangle$ e $X|\psi\rangle$ dão as mesmas probabilidades em todas as medições.`),
        ch('complete', 5, ['hadamard', 'pauli-gates'], r`Calcule $H\,Z\,H\,|0\rangle$ (aplique $H$ primeiro).`, [r`|1\rangle`, r`|0\rangle`, r`|+\rangle`, r`|-\rangle`], r`$H|0\rangle=|+\rangle$, $Z|+\rangle=|-\rangle$, $H|-\rangle=|1\rangle$. Em geral $HZH=X$: $X|0\rangle=|1\rangle$.`),
        od(4, ['hadamard', 'pauli-gates'], 'Prepare $|-\\rangle$ a partir de $|0\\rangle$ usando duas portas, na ordem em que são aplicadas.', ['Começar em $|0\\rangle$', 'Aplicar $X$: estado $|1\\rangle$', 'Aplicar $H$: estado $|-\\rangle$'], r`$X|0\rangle=|1\rangle$ e $H|1\rangle=|-\rangle$. (Aplicar $Z$ primeiro não faria nada: $Z|0\rangle=|0\rangle$.)`, ['Aplicar $Z$ primeiro', 'Aplicar $S$ no fim']),
        mb(2, ['hadamard'], r`Monte a matriz $\sqrt2\,H$ (a Hadamard sem o fator $1/\sqrt2$).`, [[1, 1], [1, -1]], [1, 1, 1, -1, 0], r`$H=\tfrac1{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}$; multiplicar por $\sqrt2$ dá a matriz inteira.`),
      ]),
    ];
  })(),
};
