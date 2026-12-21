import type { Unit } from '@/types/curriculum';
import { lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, vc, mx, mt, od } = unitKit('qc-circuitos');

/** Convenção: o circuito lê-se da esquerda para a direita (tempo); a matriz total é o produto na ordem inversa, $U=U_n\cdots U_2U_1$. */
export const qcCircuitos: Unit = {
  id: 'qc-circuitos',
  title: 'Circuitos quânticos',
  summary: 'Composição de portas, ordem das operações, simulação matricial e resultados probabilísticos de medição.',
  prerequisites: ['qc-portas2'],
  objectives: ['Converter um circuito na matriz $U_n\\cdots U_1$.', 'Aplicar portas a qubits específicos com $A\\otimes I$.', 'Simular um circuito de 2 qubits com vetores.', 'Prever a distribuição de resultados de medição.'],
  lessons: (() => {
    const c = card(1);
    return [
      lesson('qc-circuitos-1', 'De diagramas a matrizes', 'Ler um circuito, calcular sua matriz e prever o que se mede.', [
        c('Composição de operadores', r`Aplicar $U_1$ e depois $U_2$ é multiplicar matrizes: $U_2U_1|\psi\rangle$. O circuito é desenhado em **fios** (um por qubit) com o tempo da esquerda para a direita, mas na fórmula a **primeira porta fica à direita**. A composição de unitárias é unitária. Exemplo: “$X$ e depois $Z$” tem matriz $ZX=\begin{pmatrix}1&0\\0&-1\end{pmatrix}\begin{pmatrix}0&1\\1&0\end{pmatrix}=\begin{pmatrix}0&1\\-1&0\end{pmatrix}$.`),
        c('Circuitos de um qubit', r`Num fio só, a ordem importa porque matrizes em geral **não comutam**: $HX\ne XH$. Com $|0\rangle$ na entrada, “$X$ depois $H$” dá $H X|0\rangle=H|1\rangle=|-\rangle$, enquanto “$H$ depois $X$” dá $XH|0\rangle=X|+\rangle=|+\rangle$. Identidades úteis: $HZH=X$, $HXH=Z$, $SS=Z$, $XX=I$.`),
        c('Vários qubits: A⊗I', r`Uma porta de um qubit no **primeiro** fio de um circuito de dois qubits é $A\otimes I$; no **segundo**, $I\otimes A$. Portas em fios diferentes, executadas “ao mesmo tempo”, formam $A\otimes B$. Elas **comutam**: $(A\otimes I)(I\otimes B)=A\otimes B=(I\otimes B)(A\otimes I)$. Exemplo: $H\otimes H$ aplicada a $|00\rangle$ dá $|{+}{+}\rangle=\tfrac12(1,1,1,1)$.`),
        c('Ordem das operações', r`Portas em **fios diferentes** comutam; portas no **mesmo fio** (ou que compartilham qubits) em geral não. Exemplo: $\mathrm{CNOT}\,(H\otimes I)\ne(H\otimes I)\,\mathrm{CNOT}$. Para ler o circuito “$H$ no qubit $0$, depois CNOT” escrevemos $U=\mathrm{CNOT}\cdot(H\otimes I)$.`),
        c('Simulação matricial', r`Para simular, guardamos o vetor de estado com $2^n$ amplitudes e multiplicamos portas, uma de cada vez. Bell: $(1,0,0,0)\xrightarrow{H\otimes I}\tfrac1{\sqrt2}(1,0,1,0)\xrightarrow{\mathrm{CNOT}}\tfrac1{\sqrt2}(1,0,0,1)$. Cada passo é uma multiplicação de matriz por vetor. O custo cresce como $2^n$ — por isso computadores clássicos não simulam bem dezenas de qubits.`),
        c('Medição e resultados probabilísticos', r`No fim, medimos e obtemos uma sequência de bits com probabilidades $|c_k|^2$ (regra de Born). Cada execução (um **shot**) dá **um** resultado; repetindo muitas vezes, as frequências aproximam as probabilidades. No estado de Bell: $P(00)=P(11)=\tfrac12$ e $P(01)=P(10)=0$. Em $1000$ execuções esperamos cerca de $500$ vezes $00$ e $500$ vezes $11$ — nunca $01$ ou $10$.`),
        mx(3, ['circuit-composition'], r`Um circuito aplica primeiro $X$ e depois $Z$ no mesmo qubit. Qual é a matriz total $U$?`, [[0, 1], [-1, 0]], r`$U=ZX$ (a primeira porta fica à direita): $\begin{pmatrix}1&0\\0&-1\end{pmatrix}\begin{pmatrix}0&1\\1&0\end{pmatrix}=\begin{pmatrix}0&1\\-1&0\end{pmatrix}$.`),
        ch('error', 3, ['circuit-composition'], r`Um circuito aplica $H$ e depois $Z$ no mesmo qubit. Um aluno escreveu $U=HZ$. Qual é o erro?`, [r`A ordem está invertida: a primeira porta fica à direita, então $U=ZH$`, r`Falta uma porta $X$`, r`Deveria ser $U=H+Z$`, r`Nada: $HZ=ZH$`], r`$U=Z\cdot H$. E $HZ\ne ZH$: $HZH=X$, mas $ZHH=Z$.`),
        ch('complete', 2, ['circuit-composition'], r`Duas portas $S$ em sequência no mesmo qubit equivalem a qual porta?`, [r`Z`, r`X`, r`H`, r`T`], r`$S^2=\mathrm{diag}(1,i^2)=\mathrm{diag}(1,-1)=Z$.`),
        ch('pattern', 4, ['circuit-composition', 'pauli-gates'], r`Aplicamos “$X$ depois $H$” e “$H$ depois $X$” a $|0\rangle$. Os estados finais são iguais?`, [r`Não: $HX|0\rangle=|-\rangle$ e $XH|0\rangle=|+\rangle$`, r`Sim: ambos dão $|+\rangle$`, r`Sim: ambos dão $|-\rangle$`, r`Sim, pois $HX=XH$`], r`$X$ não comuta com $H$. “$X$ depois $H$” é $HX$, que dá $H|1\rangle=|-\rangle$.`),
        vc('mental', 3, ['multi-qubit-gates'], r`Aplica-se $X$ ao **primeiro** qubit de $|00\rangle$ (isto é, $(X\otimes I)|00\rangle$). Dê o vetor de $4$ componentes.`, [0, 0, 1, 0], r`Primeiro qubit $0\to1$: $|00\rangle\to|10\rangle=(0,0,1,0)$.`, { placeholder: 'Ex.: (0, 0, 1, 0)' }),
        mx(5, ['multi-qubit-gates', 'kronecker-matrix'], r`Calcule $X\otimes Z$ (primeiro qubit $X$, segundo $Z$), com $X=\begin{pmatrix}0&1\\1&0\end{pmatrix}$ e $Z=\mathrm{diag}(1,-1)$.`, [[0, 0, 1, 0], [0, 0, 0, -1], [1, 0, 0, 0], [0, -1, 0, 0]], r`Blocos $X_{ij}Z$: os blocos fora da diagonal são $Z$, os da diagonal são $0$.`, { placeholder: 'Matriz 4×4' }),
        ch('pattern', 4, ['circuit-composition'], r`Quais pares de portas **sempre** comutam?`, [r`Portas que agem em fios diferentes, como $A\otimes I$ e $I\otimes B$`, r`$H$ e $X$ no mesmo fio`, r`CNOT e $H$ no controle`, r`Nenhum par comuta`], r`$(A\otimes I)(I\otimes B)=A\otimes B=(I\otimes B)(A\otimes I)$.`),
        ch('notation', 4, ['circuit-composition', 'multi-qubit-gates'], r`Qual expressão é a matriz do circuito “$H$ no qubit $0$, depois CNOT (controle qubit $0$)”?`, [r`$\mathrm{CNOT}\cdot(H\otimes I)$`, r`$(H\otimes I)\cdot\mathrm{CNOT}$`, r`$\mathrm{CNOT}\otimes H$`, r`$H\cdot\mathrm{CNOT}$`], r`Primeira porta à direita: $U=\mathrm{CNOT}\,(H\otimes I)$. Dimensões: $4\times4$ em ambos os fatores.`),
        num('written', 4, ['multi-qubit-gates', 'born-rule'], r`Aplicamos $H$ aos dois qubits de $|00\rangle$ (circuito $H\otimes H$) e medimos. Qual é a probabilidade de obter $11$?`, 0.25, r`$H\otimes H|00\rangle=\tfrac12(|00\rangle+|01\rangle+|10\rangle+|11\rangle)$: cada resultado com $\tfrac14$.`),
        num('mental', 3, ['measurement', 'entanglement'], r`No circuito de Bell ($H$ no qubit $0$, CNOT), qual é a probabilidade de medir $01$?`, 0, r`O estado final é $\tfrac1{\sqrt2}(|00\rangle+|11\rangle)$: a amplitude de $|01\rangle$ é $0$.`),
        num('written', 3, ['measurement'], r`Executamos o circuito de Bell $1000$ vezes. Quantas vezes, em média, esperamos o resultado $00$?`, 500, r`$P(00)=\tfrac12$, então a média é $1000\cdot\tfrac12=500$. Cada execução individual dá $00$ ou $11$ ao acaso.`),
        num('written', 5, ['circuit-composition', 'phase-gates'], r`Circuito $H\to S\to H$ aplicado a $|0\rangle$. Qual é a probabilidade de medir $1$? (calcule $HSH|0\rangle$)`, 0.5, r`$H|0\rangle=|+\rangle$; $S|+\rangle=\tfrac1{\sqrt2}(|0\rangle+i|1\rangle)$; $H$ dá amplitude de $|1\rangle$ igual a $\tfrac12(1-i)$, com $\left|\tfrac{1-i}2\right|^2=\tfrac12$.`),
        mt(4, ['circuit-composition'], 'Associe cada circuito (na ordem de aplicação) à porta equivalente.', [[r`$H$, $Z$, $H$`, 'X (inverte o bit)'], [r`$H$, $X$, $H$`, 'Z (inverte a fase)'], [r`$S$, $S$, $S$, $S$`, 'I (não faz nada)'], [r`$T$, $T$`, 'S (porta de fase)']], r`$HZH=X$; $HXH=Z$; $S^4=\mathrm{diag}(1,i^4)=I$; $T^2=\mathrm{diag}(1,e^{i\pi/2})=S$.`),
        od(5, ['circuit-composition', 'measurement', 'entanglement'], 'Monte a simulação do circuito de Bell com vetores.', ['Começar em $(1,0,0,0)$', 'Aplicar $H\\otimes I$: $\\tfrac1{\\sqrt2}(1,0,1,0)$', 'Aplicar CNOT: $\\tfrac1{\\sqrt2}(1,0,0,1)$', 'Probabilidades $|c_k|^2$: $(\\tfrac12,0,0,\\tfrac12)$'], r`A cada passo multiplicamos a matriz da porta pelo vetor; no fim aplicamos a regra de Born.`, ['Multiplicar CNOT antes de $H\\otimes I$', 'Somar as amplitudes']),
      ]),
    ];
  })(),
};
