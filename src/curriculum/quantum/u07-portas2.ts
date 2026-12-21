import type { Unit } from '@/types/curriculum';
import { lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, vc, mx, mt, od } = unitKit('qc-portas2');

/** Convenção: em CNOT e CZ o primeiro qubit é o controle; ordem da base $|00\rangle,|01\rangle,|10\rangle,|11\rangle$. */
export const qcPortas2: Unit = {
  id: 'qc-portas2',
  title: 'Portas de dois e três qubits',
  summary: 'CNOT, CZ, SWAP e Toffoli: portas controladas, emaranhamento e lógica reversível.',
  prerequisites: ['qc-portas1'],
  objectives: ['Escrever e aplicar CNOT, CZ, SWAP e Toffoli.', 'Criar um estado de Bell com $H$ e CNOT.', 'Entender por que portas controladas criam emaranhamento.'],
  lessons: (() => {
    const c = card(1);
    return [
      lesson('qc-portas2-1', 'Portas controladas e Toffoli', 'Como um qubit controla o outro — e de onde vem o emaranhamento.', [
        c('CNOT', r`A **CNOT** (NOT controlado) tem um qubit de **controle** e um **alvo**: se o controle é $1$, inverte o alvo; se é $0$, não faz nada. Na base: $|00\rangle\to|00\rangle$, $|01\rangle\to|01\rangle$, $|10\rangle\to|11\rangle$, $|11\rangle\to|10\rangle$. Matriz: $\mathrm{CNOT}=|0\rangle\langle0|\otimes I+|1\rangle\langle1|\otimes X=\begin{pmatrix}1&0&0&0\\0&1&0&0\\0&0&0&1\\0&0&1&0\end{pmatrix}$.`),
        c('Controle em superposição', r`Se o controle está em superposição, a CNOT aplica as duas possibilidades de uma vez: $\mathrm{CNOT}\big(\tfrac1{\sqrt2}(|0\rangle+|1\rangle)\otimes|0\rangle\big)=\tfrac1{\sqrt2}(|00\rangle+|11\rangle)=|\Phi^+\rangle$. Este é o **circuito de Bell**: $H$ no primeiro qubit, depois CNOT. A CNOT só cria emaranhamento quando o controle está em superposição; com controle $|0\rangle$ ou $|1\rangle$ o resultado continua separável.`),
        c('CZ', r`A **CZ** (Z controlado) aplica $Z$ ao alvo se o controle é $1$: $\mathrm{CZ}=\mathrm{diag}(1,1,1,-1)$, ou seja, só inverte o sinal de $|11\rangle$. É **simétrica** (controle e alvo são intercambiáveis) e relaciona-se com a CNOT por $\mathrm{CNOT}=(I\otimes H)\,\mathrm{CZ}\,(I\otimes H)$. Exemplo: $\mathrm{CZ}|{+}{+}\rangle=\tfrac12(|00\rangle+|01\rangle+|10\rangle-|11\rangle)$, que é emaranhado.`),
        c('SWAP', r`A **SWAP** troca os estados dos dois qubits: $|01\rangle\leftrightarrow|10\rangle$ e fixa $|00\rangle,|11\rangle$. Matriz: $\begin{pmatrix}1&0&0&0\\0&0&1&0\\0&1&0&0\\0&0&0&1\end{pmatrix}$. Vale $\mathrm{SWAP}(|\varphi\rangle\otimes|\chi\rangle)=|\chi\rangle\otimes|\varphi\rangle$. Pode ser feita com três CNOTs alternando controle e alvo.`),
        c('Toffoli (CCNOT)', r`A **Toffoli** tem **dois controles** e um alvo (3 qubits, matriz $8\times8$): inverte o alvo apenas se **ambos** os controles valem $1$. Na base, só troca $|110\rangle\leftrightarrow|111\rangle$. Com alvo inicial $0$, o alvo vira $c_1\wedge c_2$ (o AND): a Toffoli permite computar qualquer função booleana de forma **reversível**. É sua própria inversa.`),
        c('Reversibilidade', r`Toda porta é unitária, portanto **reversível**: a saída determina a entrada. O AND clássico $(a,b)\mapsto a\wedge b$ é irreversível (perde informação), mas a Toffoli o embute guardando os controles: $(a,b,0)\mapsto(a,b,a\wedge b)$. Essa é a ponte entre computação clássica e quântica.`),
        vc('written', 2, ['cnot'], r`Aplique a CNOT (controle = primeiro qubit) a $|10\rangle$. Dê o vetor de $4$ componentes.`, [0, 0, 0, 1], r`Controle $=1$ inverte o alvo: $|10\rangle\to|11\rangle=(0,0,0,1)$.`, { placeholder: 'Ex.: (0, 0, 0, 1)' }),
        mt(2, ['cnot'], 'Associe cada entrada à saída da CNOT (controle = primeiro qubit).', [[r`$|00\rangle$`, r`$|00\rangle$`], [r`$|01\rangle$`, r`$|01\rangle$`], [r`$|10\rangle$`, r`$|11\rangle$`], [r`$|11\rangle$`, r`$|10\rangle$`]], r`Só os estados com primeiro qubit $=1$ têm o segundo invertido.`),
        mx(3, ['cnot'], r`Escreva a matriz $4\times4$ da CNOT com controle no primeiro qubit.`, [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]], r`As colunas são as imagens $|00\rangle,|01\rangle,|10\rangle\to|11\rangle,|11\rangle\to|10\rangle$: identidade em cima, $X$ no bloco inferior.`, { placeholder: 'Matriz 4×4' }),
        ch('complete', 4, ['cnot', 'entanglement'], r`Calcule $\mathrm{CNOT}\big(|+\rangle\otimes|0\rangle\big)$.`, [r`\tfrac{1}{\sqrt2}(|00\rangle+|11\rangle)`, r`\tfrac{1}{\sqrt2}(|00\rangle+|10\rangle)`, r`\tfrac{1}{\sqrt2}(|01\rangle+|10\rangle)`, r`|+\rangle\otimes|1\rangle`], r`$|+\rangle|0\rangle=\tfrac1{\sqrt2}(|00\rangle+|10\rangle)$. A CNOT inverte o alvo nos termos com controle $1$: $|10\rangle\to|11\rangle$.`),
        ch('error', 4, ['cnot', 'entanglement'], r`“A CNOT sempre produz um estado emaranhado, qualquer que seja a entrada.” Qual é o contraexemplo?`, [r`$\mathrm{CNOT}|10\rangle=|11\rangle$, que é separável ($|1\rangle\otimes|1\rangle$)`, r`$\mathrm{CNOT}|00\rangle=|11\rangle$`, r`Não há contraexemplo`, r`$\mathrm{CNOT}|11\rangle=|11\rangle$ é emaranhado`], r`Estados da base computacional não têm superposição; a CNOT apenas permuta a base e mantém o resultado separável. É preciso controle em superposição.`),
        mt(2, ['cz', 'swap', 'toffoli'], 'Associe cada porta à sua descrição.', [[r`CNOT`, 'inverte o alvo se o controle é $1$'], [r`CZ`, 'inverte só o sinal de $|11\\rangle$'], [r`SWAP`, 'troca os estados dos dois qubits'], [r`Toffoli`, 'inverte o alvo se os dois controles são $1$']], r`Quatro portas fundamentais: três de dois qubits e uma de três.`),
        num('mental', 2, ['toffoli'], r`Qual é a dimensão (nº de linhas) da matriz da Toffoli?`, 8, r`$3$ qubits ⇒ $2^3=8$.`),
        num('mental', 3, ['toffoli'], r`A Toffoli é aplicada a $|111\rangle$ (controles $1,1$; alvo $1$). Qual é o valor do alvo na saída?`, 0, r`Ambos os controles são $1$: o alvo inverte, de $1$ para $0$ ($|111\rangle\to|110\rangle$).`),
        ch('naming', 3, ['toffoli'], r`Qual porta permite calcular o AND de dois bits de forma reversível (com alvo inicial $0$)?`, ['Toffoli (CCNOT)', 'Hadamard', 'SWAP', 'Porta $T$'], r`Com alvo $0$, a Toffoli devolve $c_1\wedge c_2$ no terceiro qubit e preserva os controles.`),
        ch('complete', 4, ['swap'], r`Calcule $\mathrm{SWAP}\big(|+\rangle\otimes|0\rangle\big)$.`, [r`|0\rangle\otimes|+\rangle`, r`|+\rangle\otimes|0\rangle`, r`\tfrac{1}{\sqrt2}(|00\rangle+|11\rangle)`, r`|1\rangle\otimes|+\rangle`], r`SWAP troca os fatores: $|\varphi\rangle|\chi\rangle\mapsto|\chi\rangle|\varphi\rangle$.`),
        num('written', 5, ['cz', 'entanglement'], r`Calcule $\mathrm{CZ}\,|{+}{+}\rangle$. Qual é a amplitude de $|11\rangle$? (Dê o número.)`, -0.5, r`$|{+}{+}\rangle=\tfrac12\sum|ij\rangle$ e CZ inverte o sinal de $|11\rangle$: amplitude $-\tfrac12$.`),
        ch('pattern', 5, ['toffoli'], r`Qual propriedade vale para a Toffoli $T_f$?`, [r`$T_f^2=I$ (é sua própria inversa)`, r`$T_f^2=Z$`, r`$T_f$ não é unitária`, r`$T_f$ preserva só $|000\rangle$`], r`Ela é uma permutação da base que apenas troca dois vetores, $|110\rangle\leftrightarrow|111\rangle$; trocar duas vezes volta ao início.`),
        od(5, ['cnot', 'hadamard', 'entanglement'], 'Monte o circuito que cria o estado de Bell $\\Phi^+$ a partir de $|00\\rangle$.', ['Preparar $|00\\rangle$', 'Aplicar $H$ ao primeiro qubit: $\\tfrac1{\\sqrt2}(|00\\rangle+|10\\rangle)$', 'Aplicar CNOT (controle = primeiro, alvo = segundo)', 'Obter $\\tfrac1{\\sqrt2}(|00\\rangle+|11\\rangle)$'], r`$H$ cria a superposição no controle; a CNOT a transfere ao alvo, correlacionando os dois.`, ['Aplicar $X$ ao primeiro qubit', 'Aplicar CNOT antes de $H$']),
      ]),
    ];
  })(),
};
