import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-corpos-rigidos');

/** Convenção: $I_{ij}=\sum m(r^2\delta_{ij}-x_ix_j)$, $\vec L=I\vec\omega$, $T_{rot}=\tfrac12\vec\omega\cdot I\vec\omega$; eixos principais fixos no corpo. */
export const maCorposRigidos: Unit = {
  id: 'ma-corpos-rigidos',
  title: 'Corpos rígidos e sistemas de partículas',
  summary: 'Centro de massa, momento angular, tensor de inércia e as equações de Euler para a rotação.',
  prerequisites: ['ma-canonicas'],
  objectives: ['Usar o centro de massa e o teorema de König.', 'Relacionar torque e momento angular.', 'Calcular componentes do tensor de inércia e momentos principais.', 'Aplicar as equações de Euler.'],
  lessons: [
    (() => {
      const c = card(1);
      return lesson('ma-corpos-rigidos-1', 'Movimento do centro de massa', 'O sistema todo se comporta como uma partícula efetiva.', [
        c(
          'Centro de massa e momento total',
          r`Para partículas de massas $m_i$ e posições $\vec r_i$, o **centro de massa** é $\vec R=\dfrac1M\sum_im_i\vec r_i$, com $M=\sum_im_i$. O momento total é $\vec P=\sum_i m_i\dot{\vec r}_i=M\dot{\vec R}$. Em uma dimensão, duas massas: $R=\dfrac{m_1x_1+m_2x_2}{m_1+m_2}$.`,
          { math: [r`\vec R=\frac1M\sum_im_i\vec r_i,\qquad \vec P=M\dot{\vec R}`] },
        ),
        num('mental', 2, ['center-of-mass'], r`Massa de $1$ kg em $x=0$ e massa de $3$ kg em $x=4$ m. Onde está o centro de massa, em metros?`, 3, r`$R=\dfrac{1\cdot0+3\cdot4}{1+3}=\dfrac{12}4=3$ m (mais perto da massa maior).`),
        c(
          'Só as forças externas movem o centro de massa',
          r`Para cada partícula, $m_i\ddot{\vec r}_i=\vec F_i^{\text{ext}}+\sum_{j\neq i}\vec F_{ij}$. Somando sobre $i$, as forças internas se cancelam aos pares, pela 3ª lei ($\vec F_{ij}=-\vec F_{ji}$), e sobra $M\ddot{\vec R}=\vec F^{\text{ext}}$ (soma das forças externas). Portanto o centro de massa se move como se toda a massa estivesse ali e só as forças externas agissem. Um projétil que explode em voo continua com o centro de massa na mesma parábola.`,
          { math: [r`M\ddot{\vec R}=\vec F^{\text{ext}}`] },
        ),
        ch('complete', 2, ['center-of-mass'], r`Complete a equação do movimento do centro de massa:`, [r`\vec F^{\text{ext}}`, r`\sum_i\vec F_{ij}`, r`\vec P`, r`\vec 0`], r`Só a resultante das forças **externas** acelera o centro de massa; as internas cancelam.`, { math: r`M\ddot{\vec R}=${BLANK}` }),
        num('mental', 2, ['center-of-mass'], r`Um sistema de massa total $M=5$ kg sofre força externa resultante de $20$ N. Qual a aceleração do centro de massa, em m/s²?`, 4, r`$\ddot R=F^{\text{ext}}/M=20/5=4$.`),
        ch('error', 3, ['center-of-mass'], r`“Num sistema, as forças internas entre as partículas mudam a aceleração do centro de massa.” Qual é o erro?`, [r`Elas se cancelam aos pares (3ª lei); só as forças externas aparecem em $M\ddot{\vec R}$.`, r`Está correto.`, r`As forças internas dobram a aceleração.`, r`As forças internas só atuam quando $M=0$.`], r`Uma explosão em voo é um exemplo clássico de forças internas gigantes que não alteram o movimento do centro de massa.`),
        od(3, ['center-of-mass', 'momentum-conservation'], 'Ordene a dedução de $\\dot{\\vec P}=\\vec F^{\\text{ext}}$.', [
          r`Escrever $\dot{\vec p}_i=\vec F_i^{\text{ext}}+\sum_{j\neq i}\vec F_{ij}$ para cada partícula.`,
          r`Somar sobre todas as partículas $i$.`,
          r`Usar $\vec F_{ij}=-\vec F_{ji}$: a soma das forças internas é nula.`,
          r`Concluir $\dot{\vec P}=\sum_i\vec F_i^{\text{ext}}=\vec F^{\text{ext}}$.`,
        ], r`Vale para qualquer número de partículas: isso justifica tratar corpos extensos como pontos nas translações.`, [r`Usar $\vec F_{12}=\vec F_{21}$ para somar as internas.`]),
        c(
          'Teorema de König',
          r`A energia cinética se separa em translação do centro de massa e movimento **relativo** a ele: $T=\tfrac12MV^2+T_{\text{rel}}$, com $V=|\dot{\vec R}|$. Para um corpo rígido, $T_{\text{rel}}$ é a energia de rotação em torno do centro de massa. Por isso, no cilindro rolante da ilha 3, $T=\tfrac12m\dot x^2+\tfrac12I\omega^2$.`,
        ),
        num('mental', 2, ['center-of-mass', 'konig'], r`Um corpo de $M=4$ kg tem velocidade do centro de massa $V=3$ m/s. Quanto vale $\tfrac12MV^2$ (translação), em joules?`, 18, r`$\tfrac12\cdot4\cdot9=18$ J.`),
        mt(2, ['center-of-mass'], 'Associe cada grandeza à sua expressão.', [
          [r`Centro de massa $\vec R$`, r`$\dfrac1M\sum_im_i\vec r_i$`],
          [r`Momento total $\vec P$`, r`$M\dot{\vec R}$`],
          [r`$\dot{\vec P}$`, r`$\vec F^{\text{ext}}$`],
        ], r`As três juntas dizem: o centro de massa é uma partícula efetiva de massa $M$ sob as forças externas.`),
      ]);
    })(),
    (() => {
      const c = card(2);
      return lesson('ma-corpos-rigidos-2', 'Momento angular', 'Torque, conservação e rotação em torno de um eixo.', [
        c(
          'Definição e torque',
          r`Em relação a um ponto, o **momento angular** de um sistema é $\vec L=\sum_i\vec r_i\times\vec p_i$. Para uma partícula no plano $xy$, $L_z=m(x\dot y-y\dot x)$. Derivando, $\dot{\vec L}=\sum_i\vec r_i\times\vec F_i^{\text{ext}}=\vec N^{\text{ext}}$: a taxa de variação do momento angular é o **torque** externo, desde que as forças internas sejam centrais (ao longo da reta que une o par), o que as faz se cancelar.`,
          { math: [r`\dot{\vec L}=\vec N^{\text{ext}}=\sum_i\vec r_i\times\vec F_i^{\text{ext}}`] },
        ),
        num('mental', 2, ['angular-momentum'], r`Partícula de $m=2$ kg em $(3,0)$ m com velocidade $(0,2)$ m/s. Quanto vale $L_z=m(x\dot y-y\dot x)$?`, 12, r`$L_z=2\,(3\cdot2-0\cdot0)=12$ kg·m²/s.`),
        ch('complete', 2, ['angular-momentum'], r`Complete a relação entre momento angular e torque:`, [r`\vec N^{\text{ext}}`, r`\vec F^{\text{ext}}`, r`\vec P`, r`\vec\omega`], r`O análogo rotacional de $\dot{\vec P}=\vec F^{\text{ext}}$ é $\dot{\vec L}=\vec N^{\text{ext}}$.`, { math: r`\dot{\vec L}=${BLANK}` }),
        c(
          'Decomposição e eixo fixo',
          r`O momento angular se divide em $\vec L=\vec R\times\vec P+\vec L_{\text{cm}}$ (órbita do centro de massa mais spin em torno dele). Para rotação em torno de um **eixo fixo** com velocidade angular $\omega$: $L=I\omega$ com $I=\sum_im_ir_{\perp i}^2$ (soma das massas vezes o quadrado da distância ao eixo), e $\tau=I\alpha$ com $\alpha=\dot\omega$.`,
          { math: [r`L=I\omega,\qquad I=\sum_im_ir_{\perp i}^2`] },
        ),
        num('mental', 2, ['angular-momentum', 'inertia-tensor'], r`Duas massas de $1$ kg estão a $2$ m do eixo. Quanto vale $I=\sum m_ir_{\perp i}^2$, em kg·m²?`, 8, r`$I=1\cdot4+1\cdot4=8$.`),
        num('mental', 2, ['angular-momentum'], r`Torque de $10$ N·m sobre um corpo de $I=5$ kg·m². Qual a aceleração angular $\alpha=\tau/I$, em rad/s²?`, 2, r`$\alpha=10/5=2$ rad/s².`),
        c(
          'Conservação do momento angular',
          r`Se o torque externo é zero, $\vec L$ é constante. Uma patinadora que encolhe os braços diminui $I$ e, para manter $L=I\omega$, **aumenta** $\omega$. Num potencial central o torque em torno do centro é nulo, e $\vec L$ se conserva: é a conservação de $p_\theta$ que vimos pela coordenada cíclica $\theta$.`,
        ),
        num('written', 3, ['angular-momentum'], r`Uma patinadora gira com $I_1=4$ kg·m² e $\omega_1=3$ rad/s; ao encolher os braços, $I_2=2$ kg·m². Qual a nova $\omega_2$, em rad/s?`, 6, r`$I_1\omega_1=I_2\omega_2\Rightarrow\omega_2=4\cdot3/2=6$ rad/s.`),
        ch('pattern', 3, ['angular-momentum'], r`Em qual situação o momento angular em torno da origem **se conserva**?`, ['Partícula sob força central (dirigida à origem)', 'Partícula sob força constante e uniforme', 'Partícula sob atrito de contato', 'Pêndulo com o apoio sendo agitado'], r`Em força central, $\vec r\times\vec F=\vec0$: torque nulo. Nos outros casos, o torque externo não se anula em geral.`),
        ch('error', 3, ['angular-momentum'], r`Um aluno escreve $\dot{\vec L}=\vec F^{\text{ext}}$. Qual é o erro?`, [r`O correto é $\dot{\vec L}=\vec N^{\text{ext}}$, o **torque** (força vezes braço); $\dot{\vec P}=\vec F^{\text{ext}}$ é a equação da força.`, r`Está correto.`, r`O correto é $\dot{\vec L}=\vec P$.`, r`O correto é $\vec L=\vec F$.`], r`Dimensões: $[L]=$ kg·m²/s, $[F]=$ N. Só o torque ($\vec r\times\vec F$) tem dimensão de $\dot L$.`),
        asm(3, ['angular-momentum'], r`Monte a relação entre o momento angular e o torque externo.`, [r`$\dot{\vec L}$`, r`$=$`, r`$\sum_i\vec r_i\times\vec F_i^{\text{ext}}$`], [r`$\sum_i\vec F_i^{\text{ext}}$`, r`$\vec r\cdot\vec F^{\text{ext}}$`], r`O torque é o produto vetorial $\vec r\times\vec F$, não a soma das forças nem o produto escalar.`),
      ]);
    })(),
    (() => {
      const c = card(3);
      return lesson('ma-corpos-rigidos-3', 'Tensor de inércia', 'A inércia rotacional em matriz.', [
        c(
          'Definição',
          r`Para rotação em torno de um eixo qualquer, o momento angular nem sempre é paralelo a $\vec\omega$. A relação é linear, $\vec L=I\vec\omega$, com o **tensor de inércia** $I_{ij}=\sum_am_a\big(r_a^2\delta_{ij}-x_{a,i}x_{a,j}\big)$, uma matriz $3\times3$ **simétrica**. A energia cinética de rotação é $T=\tfrac12\vec\omega\cdot I\vec\omega=\tfrac12\sum_{ij}I_{ij}\omega_i\omega_j$. Os elementos da diagonal são momentos de inércia em torno dos eixos; os fora da diagonal, **produtos de inércia**.`,
          { math: [r`I_{ij}=\sum_am_a\left(r_a^2\delta_{ij}-x_{a,i}x_{a,j}\right),\qquad L_i=\sum_jI_{ij}\omega_j`] },
        ),
        ch('complete', 2, ['inertia-tensor'], r`Complete a relação entre o momento angular e a velocidade angular:`, [r`\omega_j`, r`\dot\omega_j`, r`x_j`, r`p_j`], r`$L_i=\sum_jI_{ij}\omega_j$: o tensor de inércia liga $\vec\omega$ a $\vec L$.`, { math: r`L_i=\sum_jI_{ij}\,${BLANK}` }),
        num('mental', 3, ['inertia-tensor'], r`Massa $m=3$ em $(1,2,0)$. Calcule o produto de inércia $I_{xy}=-m\,xy$.`, -6, r`$I_{xy}=-3\cdot1\cdot2=-6$.`),
        num('mental', 3, ['inertia-tensor'], r`Massa $m=3$ em $(1,2,0)$. Calcule $I_{zz}=m(r^2-z^2)=m(x^2+y^2)$.`, 15, r`$I_{zz}=3(1+4)=15$.`),
        c(
          'Eixos principais',
          r`Como $I$ é simétrica real, seus **autovalores** $I_1,I_2,I_3$ (momentos principais) são reais e seus autovetores são **ortogonais**: os **eixos principais**. Nessa base $I=\operatorname{diag}(I_1,I_2,I_3)$, $L_i=I_i\omega_i$ e $T=\tfrac12\sum_iI_i\omega_i^2$. Exemplo: uma massa $m$ em $(1,1,0)$ tem $I=m\begin{pmatrix}1&-1&0\\-1&1&0\\0&0&2\end{pmatrix}$, de autovalores $0,\,2m,\,2m$ (zero em torno do eixo que passa pela massa).`,
        ),
        num('mental', 3, ['inertia-tensor', 'principal-axes'], r`Num corpo com momentos principais $(I_1,I_2,I_3)=(1,2,3)$ e $\vec\omega=(2,1,0)$ nos eixos principais, quanto vale $T=\tfrac12\sum I_i\omega_i^2$?`, 3, r`$T=\tfrac12(1\cdot4+2\cdot1+3\cdot0)=3$.`),
        ch('geometric', 3, ['inertia-tensor'], r`Uma única massa pontual está sobre o eixo $x$, em $(a,0,0)$. Quanto vale $I_{xx}$?`, [r`$0$`, r`$ma^2$`, r`$2ma^2$`, r`$ma$`], r`$I_{xx}=m(r^2-x^2)=m(a^2-a^2)=0$: a massa está sobre o eixo, a distância zero dele.`),
        c(
          'Momentos de inércia usuais e eixos paralelos',
          r`Para massa $M$: **haste** de comprimento $L$ pelo centro: $\tfrac1{12}ML^2$; pela extremidade: $\tfrac13ML^2$. **Disco ou cilindro maciço** em torno do eixo de simetria: $\tfrac12MR^2$. **Esfera maciça**: $\tfrac25MR^2$. O **teorema dos eixos paralelos** diz que, para um eixo a distância $d$ do paralelo que passa pelo centro de massa, $I=I_{\text{cm}}+Md^2$. Confira: haste, $\tfrac1{12}ML^2+M\big(\tfrac L2\big)^2=\tfrac13ML^2$.`,
          { math: [r`I=I_{\text{cm}}+Md^2`] },
        ),
        mt(3, ['inertia-tensor'], 'Associe cada corpo ao seu momento de inércia.', [
          ['Haste, eixo pelo centro', r`$\tfrac1{12}ML^2$`],
          ['Haste, eixo pela extremidade', r`$\tfrac13ML^2$`],
          ['Cilindro maciço, eixo de simetria', r`$\tfrac12MR^2$`],
          ['Esfera maciça, eixo pelo centro', r`$\tfrac25MR^2$`],
        ], r`A haste pela extremidade é $4$ vezes a do centro, por causa de $Md^2$ com $d=L/2$.`),
        num('written', 3, ['inertia-tensor'], r`Esfera maciça com $M=5$ kg e $R=2$ m. Quanto vale $I=\tfrac25MR^2$, em kg·m²?`, 8, r`$I=\tfrac25\cdot5\cdot4=8$.`),
        num('written', 3, ['inertia-tensor'], r`Haste de $M=3$ kg e $L=2$ m girando em torno da extremidade. Calcule $I=\tfrac13ML^2$.`, 4, r`$I=\tfrac13\cdot3\cdot4=4$ kg·m² (ou $I_{\text{cm}}=1$ mais $Md^2=3$).`),
        num('written', 3, ['inertia-tensor'], r`Corpo com $I_{\text{cm}}=2$ kg·m², $M=3$ kg, girando em torno de um eixo paralelo a $d=2$ m do centro. Quanto vale $I=I_{\text{cm}}+Md^2$?`, 14, r`$I=2+3\cdot4=14$ kg·m².`),
        ch('error', 3, ['inertia-tensor'], r`“O momento de inércia de um corpo é um único número, qualquer que seja o eixo de rotação.” Qual é o erro?`, [r`Depende do eixo (e em geral é um tensor $3\times3$); só para a esfera maciça é igual em todos os eixos pelo centro.`, r`Está correto.`, r`Depende só da cor do corpo.`, r`É sempre zero.`], r`Uma haste é fácil de girar em torno do seu comprimento (inércia pequena) e difícil em torno de um eixo perpendicular.`),
        asm(4, ['inertia-tensor'], r`Monte o tensor de inércia de massas pontuais.`, [r`$I_{ij}$`, r`$=$`, r`$\sum_am_a$`, r`$\left(r_a^2\delta_{ij}-x_{a,i}x_{a,j}\right)$`], [r`$\left(r_a^2\delta_{ij}+x_{a,i}x_{a,j}\right)$`, r`$\left(\delta_{ij}-x_{a,i}x_{a,j}\right)$`], r`O sinal de menos nos produtos de inércia vem de $r^2\delta_{ij}-x_ix_j$.`),
      ]);
    })(),
    (() => {
      const c = card(4);
      return lesson('ma-corpos-rigidos-4', 'Equações de Euler para corpos rígidos', 'A dinâmica da rotação nos eixos principais.', [
        c(
          'As equações de Euler',
          r`No referencial do corpo, com eixos principais, $\dot{\vec L}=\vec N$ escreve-se (devido à rotação dos eixos) como as **equações de Euler**: $I_1\dot\omega_1-(I_2-I_3)\omega_2\omega_3=N_1$, e as outras duas por permutação cíclica dos índices. Sem torque, $N_i=0$: $I_1\dot\omega_1=(I_2-I_3)\omega_2\omega_3$, $I_2\dot\omega_2=(I_3-I_1)\omega_3\omega_1$, $I_3\dot\omega_3=(I_1-I_2)\omega_1\omega_2$.`,
          { math: [r`I_1\dot\omega_1-(I_2-I_3)\omega_2\omega_3=N_1`] },
        ),
        ch('complete', 3, ['euler-equations'], r`Complete a 3ª equação de Euler sem torque:`, [r`(I_1-I_2)`, r`(I_2-I_3)`, r`(I_3-I_1)`, r`(I_1+I_2)`], r`Permutação cíclica $1\to2\to3\to1$: $I_3\dot\omega_3=(I_1-I_2)\omega_1\omega_2$.`, { math: r`I_3\dot\omega_3=${BLANK}\,\omega_1\omega_2` }),
        num('written', 3, ['euler-equations'], r`Sem torque, $I_1=I_2=2$, $I_3=1$, $\omega_2=2$, $\omega_3=3$. Quanto vale $\dot\omega_1=\dfrac{(I_2-I_3)\omega_2\omega_3}{I_1}$?`, 3, r`$\dot\omega_1=\dfrac{(2-1)\cdot2\cdot3}{2}=3$ rad/s².`),
        c(
          'Corpo esférico e corpo simétrico',
          r`Se $I_1=I_2=I_3$ (**pião esférico**), todos os parênteses se anulam e $\dot{\vec\omega}=\vec0$ sem torque: $\vec\omega$ é constante. Se $I_1=I_2\neq I_3$ (**pião simétrico**), $I_3\dot\omega_3=0$ e $\omega_3$ é constante; as componentes $(\omega_1,\omega_2)$ giram com frequência $|\Omega|$, $\Omega=\dfrac{(I_3-I_1)\omega_3}{I_1}$: é a **precessão livre**.`,
        ),
        num('mental', 2, ['euler-equations'], r`Pião esférico livre ($I_1=I_2=I_3$). Quanto vale $\dot\omega_1$?`, 0, r`Os fatores $(I_2-I_3)$ etc. são nulos: $\dot{\vec\omega}=\vec0$.`),
        num('written', 4, ['euler-equations'], r`Pião simétrico livre com $I_1=I_2=2$, $I_3=4$ e $\omega_3=3$. Qual a frequência de precessão $\Omega=(I_3-I_1)\omega_3/I_1$, em rad/s?`, 3, r`$\Omega=\dfrac{(4-2)\cdot3}{2}=3$ rad/s.`),
        od(4, ['euler-equations'], 'Ordene a análise do pião simétrico livre ($I_1=I_2$).', [
          r`Escrever as três equações de Euler com $N_i=0$.`,
          r`Na 3ª, $(I_1-I_2)=0$: $\dot\omega_3=0$ e $\omega_3$ é constante.`,
          r`Nas duas primeiras, $\dot\omega_1=-\Omega\,\omega_2$ e $\dot\omega_2=\Omega\,\omega_1$, com $\Omega=\dfrac{(I_3-I_1)\omega_3}{I_1}$.`,
          r`Concluir: $(\omega_1,\omega_2)$ gira com frequência $\Omega$ (precessão livre).`,
        ], r`A solução é $\omega_1=A\cos\Omega t$, $\omega_2=A\sin\Omega t$.`, [r`Concluir que $\omega_3$ oscila com frequência $\Omega$.`]),
        c(
          'Constantes e estabilidade',
          r`Sem torque, duas grandezas se conservam: a energia $T=\tfrac12\sum I_i\omega_i^2$ e o módulo $|\vec L|$ (com $L_i=I_i\omega_i$). A estabilidade da rotação em torno de um eixo principal depende de $I$: é **estável** em torno dos eixos de **menor** e de **maior** momento principal, e **instável** em torno do eixo **intermediário**. Jogue uma raquete de tênis ou um livro amarrado e veja.`,
        ),
        ch('pattern', 3, ['euler-equations', 'principal-axes'], r`Um corpo livre tem $I_1<I_2<I_3$. Em torno de qual eixo principal a rotação é **instável**?`, [r`O eixo $2$ (intermediário)`, r`O eixo $1$ (menor $I$)`, r`O eixo $3$ (maior $I$)`, r`Nenhum: todos são instáveis`], r`O teorema do eixo intermediário: perturbações crescem exponencialmente em torno do eixo de $I_2$.`),
        ch('error', 4, ['euler-equations'], r`“Num corpo rígido assimétrico livre, $\vec\omega$ é sempre constante, como no pião esférico.” Qual é o erro?`, [r`Só é constante se os $I_i$ forem iguais, ou se $\vec\omega$ estiver ao longo de um eixo principal; em geral $\vec\omega$ varia (embora $\vec L$ e $T$ se conservem).`, r`Está correto.`, r`$\vec\omega$ é sempre nulo.`, r`$\vec L$ varia, mas $\vec\omega$ não.`], r`Livre de torque, $\vec L$ é constante no referencial inercial. Já $\vec\omega$ depende de $I$ e muda no referencial do corpo.`),
        mt(3, ['euler-equations'], 'Associe cada condição ao comportamento sem torque.', [
          [r`$I_1=I_2=I_3$`, r`$\vec\omega$ constante`],
          [r`$I_1=I_2\neq I_3$`, r`$\omega_3$ constante e precessão de $(\omega_1,\omega_2)$`],
          [r`$I_1<I_2<I_3$, giro em torno do eixo $2$`, r`rotação instável`],
        ], r`Quanto mais simetria, mais simples a rotação livre.`),
      ]);
    })(),
  ],
};
