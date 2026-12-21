import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-fundamentos');

/** Convenção: forças ativas $\vec F_i$ são as que não são de vínculo; $\delta\vec r$ é deslocamento virtual (tempo congelado); $g=10$ m/s². */
export const maFundamentos: Unit = {
  id: 'ma-fundamentos',
  title: 'Fundamentos da mecânica clássica',
  summary: 'Leis de Newton, vínculos e graus de liberdade, coordenadas generalizadas e o princípio dos trabalhos virtuais.',
  prerequisites: ['ma-intro'],
  objectives: ['Enunciar as leis de Newton e a conservação do momento.', 'Contar graus de liberdade e classificar vínculos.', 'Escolher coordenadas generalizadas e escrever T.', 'Aplicar trabalhos virtuais e o princípio de d’Alembert.'],
  lessons: [
    (() => {
      const c = card(1);
      return lesson('ma-fundamentos-1', 'Leis de Newton', 'As três leis, o momento linear e os referenciais inerciais.', [
        c(
          'As três leis',
          r`**1ª lei (inércia):** um corpo sem força resultante mantém velocidade constante (em repouso ou em movimento retilíneo uniforme). **2ª lei:** a força resultante é a taxa de variação do momento, $\vec F=\dfrac{d\vec p}{dt}$, com $\vec p=m\vec v$; para massa constante, $\vec F=m\vec a$. **3ª lei (ação e reação):** se $A$ exerce $\vec F_{AB}$ sobre $B$, então $B$ exerce $\vec F_{BA}=-\vec F_{AB}$ sobre $A$.`,
        ),
        ch('naming', 1, ['newton-laws'], r`Qual lei afirma que um corpo sem força resultante mantém sua velocidade constante?`, ['Primeira lei (inércia)', 'Segunda lei', 'Terceira lei', 'Lei da gravitação'], r`É a **primeira lei de Newton**. A segunda relaciona força e aceleração; a terceira, pares de forças entre corpos.`),
        num('mental', 1, ['newton-laws'], r`Uma força resultante de $12$ N atua sobre um corpo de $3$ kg. Qual é a aceleração, em m/s²?`, 4, r`$a=F/m=12/3=4$ m/s².`),
        ch('error', 3, ['newton-laws'], r`Um aluno afirma: “pela 3ª lei, ação e reação se anulam, então um corpo empurrado nunca acelera.” Qual é o erro?`, [r`As duas forças atuam em corpos **diferentes**; só forças sobre o mesmo corpo se somam para dar a resultante.`, r`A 3ª lei vale só para corpos em repouso.`, r`Ação e reação têm módulos diferentes.`, r`A resultante é sempre zero em qualquer situação.`], r`Cancelar exige forças **no mesmo corpo**. Ação e reação estão em corpos distintos, então não se anulam na resultante de nenhum deles.`),
        c(
          'Momento linear e conservação',
          r`Para duas partículas que interagem apenas entre si, a 2ª e a 3ª leis dão: $\dot{\vec p}_1=\vec F_{12}$ e $\dot{\vec p}_2=\vec F_{21}=-\vec F_{12}$. Somando, $\dfrac{d}{dt}(\vec p_1+\vec p_2)=\vec 0$: o **momento total é conservado** num sistema isolado. Esse é o primeiro exemplo de uma lei de conservação, tema central do curso.`,
        ),
        od(3, ['momentum-conservation'], 'Ordene a dedução da conservação do momento de duas partículas isoladas.', [
          r`Pela 2ª lei: $\dot{\vec p}_1=\vec F_{12}$ e $\dot{\vec p}_2=\vec F_{21}$.`,
          r`Pela 3ª lei: $\vec F_{21}=-\vec F_{12}$.`,
          r`Somando: $\dfrac{d}{dt}(\vec p_1+\vec p_2)=\vec F_{12}+\vec F_{21}$.`,
          r`Logo $\dfrac{d}{dt}(\vec p_1+\vec p_2)=\vec 0$ e $\vec P$ é constante.`,
        ], r`A 3ª lei faz as forças internas se cancelarem no momento total.`, [r`Pela 3ª lei: $\vec F_{21}=\vec F_{12}$.`]),
        num('written', 3, ['momentum-conservation'], r`Um corpo de $2$ kg a $3$ m/s colide e fica colado a um corpo de $4$ kg em repouso (sem forças externas). Qual a velocidade final do conjunto, em m/s?`, 1, r`Momento total: $2\cdot3+4\cdot0=6$. Depois: $(2+4)v=6$, logo $v=1$ m/s.`),
        c(
          'Referenciais inerciais e o limite de Newton',
          r`As leis valem em **referenciais inerciais**, aqueles em que a 1ª lei vale (um laboratório na Terra serve, para experimentos curtos). Num referencial que gira ou acelera aparecem “forças fictícias”. Há ainda um problema prático: ao descrever o sistema por componentes cartesianas, as forças de vínculo (tensões, reações) entram nas equações como incógnitas extras. As próximas ilhas mostram como contornar isso.`,
        ),
        ch('pattern', 2, ['inertial-frames'], r`Qual dos referenciais é bem aproximado por um referencial inercial para experimentos de curta duração?`, ['Um laboratório parado no chão', 'Um carrossel girando', 'Um elevador em queda acelerada', 'Um carro freando bruscamente'], r`Os demais são acelerados ou girantes: neles a 1ª lei não vale sem forças fictícias.`),
      ]);
    })(),
    (() => {
      const c = card(2);
      return lesson('ma-fundamentos-2', 'Vínculos e graus de liberdade', 'Restrições ao movimento e quantos números descrevem o sistema.', [
        c(
          'O que é um vínculo',
          r`Um **vínculo** é uma restrição à posição ou velocidade das partículas, imposta pelo próprio sistema. Uma conta num arame, um pêndulo de haste rígida, duas bolas ligadas por uma barra: em todos os casos o movimento não é livre. A força que mantém o vínculo (tensão, reação normal) é a **força de vínculo**.`,
        ),
        ch('geometric', 1, ['constraints'], r`O pêndulo plano de haste rígida de comprimento $l$ fixa a ponta em $x^2+y^2=l^2$. Que curva descreve as posições possíveis da massa?`, ['Uma circunferência de raio $l$', 'Uma reta', 'Uma parábola', 'Um disco cheio'], r`$x^2+y^2=l^2$ é a circunferência de raio $l$: um conjunto de dimensão $1$, por isso um só parâmetro (o ângulo) basta.`),
        c(
          'Vínculos holônomos',
          r`Um vínculo **holônomo** pode ser escrito como uma equação entre as coordenadas (e possivelmente o tempo): $f(\vec r_1,\dots,\vec r_N,t)=0$. Se $t$ não aparece, é **escleronômico**; se aparece, **reônomo**. Exemplos: $x^2+y^2-l^2=0$ (escleronômico) e $x^2+y^2-(l_0+vt)^2=0$ (fio sendo puxado com velocidade $v$: reônomo).`,
          { math: [r`f(\vec r_1,\dots,\vec r_N,t)=0`] },
        ),
        ch('pattern', 2, ['holonomic'], r`Qual vínculo é **reônomo** (depende explicitamente do tempo)?`, [r`$x^2+y^2=(l_0+vt)^2$`, r`$x^2+y^2=l^2$`, r`$z=0$`, r`$x+y=1$`], r`Só o primeiro contém $t$ explicitamente: o comprimento do fio varia no tempo.`),
        c(
          'Vínculos não holônomos',
          r`Se o vínculo não pode ser escrito como uma equação entre coordenadas, ele é **não holônomo**. Dois casos: (i) **desigualdades**, como uma partícula num recipiente, $x^2+y^2+z^2\le R^2$; (ii) relações entre **velocidades** que não são integráveis, como um disco que rola sem deslizar sobre o plano. Neste curso, a maior parte da teoria assume vínculos holônomos.`,
        ),
        mt(3, ['holonomic', 'constraints'], 'Associe cada situação ao tipo de vínculo.', [
          ['Pêndulo de haste rígida', 'holônomo escleronômico'],
          ['Fio puxado com velocidade constante', 'holônomo reônomo'],
          ['Partícula dentro de uma caixa', 'desigualdade (não holônomo)'],
          ['Disco rolando sem deslizar no plano', 'relação de velocidades não integrável'],
        ], r`Equação entre posições sem $t$: escleronômico; com $t$: reônomo. Desigualdades e velocidades não integráveis fogem do caso holônomo.`),
        c(
          'Graus de liberdade',
          r`O número de **graus de liberdade** é o número mínimo de coordenadas independentes que fixam a configuração. Para $N$ partículas no espaço com $k$ vínculos holônomos independentes: $n=3N-k$. No plano, $n=2N-k$. Um corpo rígido (partículas ligadas rigidamente, não alinhadas) tem $n=6$: três translações e três rotações.`,
          { math: [r`n=3N-k`] },
        ),
        num('mental', 2, ['degrees-of-freedom'], r`Duas partículas no espaço, ligadas por uma haste rígida (um vínculo). Quantos graus de liberdade?`, 5, r`$n=3\cdot2-1=5$.`),
        num('mental', 2, ['degrees-of-freedom'], r`Uma partícula presa à superfície de uma esfera (vínculo $x^2+y^2+z^2=R^2$). Quantos graus de liberdade?`, 2, r`$n=3\cdot1-1=2$: duas coordenadas na esfera (por exemplo, latitude e longitude).`),
        num('written', 3, ['degrees-of-freedom'], r`Pêndulo duplo plano: duas massas, cada uma ligada por haste rígida (a 1ª ao ponto fixo, a 2ª à 1ª). Contando no plano ($2N-k$), quantos graus de liberdade?`, 2, r`$N=2$ partículas no plano: $2\cdot2=4$ coordenadas, com $k=2$ vínculos (comprimento de cada haste): $n=4-2=2$.`),
        ch('error', 3, ['degrees-of-freedom'], r`“Uma conta num arame circular no espaço tem $3$ graus de liberdade, porque o espaço tem $3$ dimensões.” Qual é o erro?`, [r`O arame impõe $2$ vínculos independentes; sobra $n=3-2=1$ grau de liberdade.`, r`O correto seria $6$.`, r`O correto seria $0$.`, r`Não há erro: vínculos não reduzem graus de liberdade.`], r`Um arame é uma curva: $2$ equações independentes de vínculo em $3$D deixam $1$ parâmetro livre (o ângulo).`),
        asm(2, ['degrees-of-freedom'], r`Monte o número de graus de liberdade de $N$ partículas com $k$ vínculos.`, [r`$n$`, r`$=$`, r`$3N-k$`], [r`$3N+k$`, r`$N-3k$`], r`Cada vínculo holônomo independente retira um grau de liberdade das $3N$ coordenadas.`),
      ]);
    })(),
    (() => {
      const c = card(3);
      return lesson('ma-fundamentos-3', 'Coordenadas generalizadas', 'Escolher parâmetros que respeitam os vínculos e escrever a energia cinética.', [
        c(
          'Equações de transformação',
          r`Em vez de usar as posições cartesianas, escolhemos $n$ **coordenadas generalizadas** $q_1,\dots,q_n$ que já satisfazem os vínculos, e escrevemos as posições em função delas: $\vec r_i=\vec r_i(q_1,\dots,q_n,t)$. No pêndulo plano com $q=\theta$ (medido a partir da vertical para baixo): $x=l\sin\theta$ e $y=-l\cos\theta$. A equação do vínculo $x^2+y^2=l^2$ é satisfeita automaticamente.`,
          { math: [r`\vec r_i=\vec r_i(q_1,\dots,q_n,t)`] },
        ),
        mt(2, ['generalized-coordinates'], 'Associe cada sistema às coordenadas generalizadas naturais.', [
          ['Pêndulo plano', r`o ângulo $\theta$`],
          ['Partícula numa força central (plano)', r`$(r,\theta)$`],
          ['Partícula sobre uma esfera', r`$(\theta,\varphi)$`],
          ['Massa em mola vertical', r`o deslocamento $x$`],
        ], r`A boa escolha explora a simetria e já satisfaz os vínculos.`),
        ch('error', 2, ['generalized-coordinates'], r`“Coordenadas generalizadas devem ter dimensão de comprimento.” Qual é o erro?`, [r`Podem ter qualquer dimensão: ângulos, áreas, comprimentos etc.`, r`O correto é que devem ser adimensionais.`, r`Devem ser sempre cartesianas.`, r`Devem ser sempre ângulos.`], r`“Generalizada” significa exatamente isso: qualquer parâmetro que descreva a configuração. Ângulos são muito comuns.`),
        c(
          'Velocidades e energia cinética',
          r`Derivando no tempo, $\dot{\vec r}_i=\sum_j\dfrac{\partial\vec r_i}{\partial q_j}\dot q_j+\dfrac{\partial\vec r_i}{\partial t}$. Se os vínculos não dependem de $t$, o último termo some e $T=\tfrac12\sum_i m_i|\dot{\vec r}_i|^2$ fica uma função **quadrática** das velocidades generalizadas $\dot q_j$. Exemplo (pêndulo): $\dot x=l\cos\theta\,\dot\theta$, $\dot y=l\sin\theta\,\dot\theta$, logo $v^2=l^2\dot\theta^2$ e $T=\tfrac12ml^2\dot\theta^2$.`,
        ),
        od(3, ['kinetic-energy-gen', 'generalized-coordinates'], 'Ordene o cálculo de $T$ para o pêndulo plano.', [
          r`Posição: $x=l\sin\theta,\ y=-l\cos\theta$.`,
          r`Velocidade: $\dot x=l\cos\theta\,\dot\theta,\ \dot y=l\sin\theta\,\dot\theta$.`,
          r`$v^2=\dot x^2+\dot y^2=l^2\dot\theta^2(\cos^2\theta+\sin^2\theta)=l^2\dot\theta^2$.`,
          r`$T=\tfrac12 m v^2=\tfrac12ml^2\dot\theta^2$.`,
        ], r`O vínculo foi absorvido na escolha de $\theta$: a energia cinética só depende de $\dot\theta$.`, [r`$v^2=\dot x^2-\dot y^2=l^2\dot\theta^2\cos2\theta$.`]),
        num('mental', 3, ['kinetic-energy-gen'], r`Pêndulo com $m=1$ kg, $l=2$ m e $\dot\theta=3$ rad/s. Quanto vale $T=\tfrac12ml^2\dot\theta^2$, em joules?`, 18, r`$T=\tfrac12\cdot1\cdot4\cdot9=18$ J.`),
        c(
          'Coordenadas polares',
          r`Para uma partícula no plano em coordenadas polares $(r,\theta)$: $x=r\cos\theta$, $y=r\sin\theta$, e a velocidade ao quadrado é $v^2=\dot r^2+r^2\dot\theta^2$. Daí $T=\tfrac12m(\dot r^2+r^2\dot\theta^2)$. Note que o fator $r^2$ vem da geometria: um mesmo $\dot\theta$ dá velocidade tangencial $r\dot\theta$ maior quanto mais longe do centro.`,
        ),
        ch('complete', 3, ['kinetic-energy-gen'], r`Complete a energia cinética de uma partícula em coordenadas polares:`, [r`r^2\dot\theta^2`, r`\dot\theta^2`, r`r\dot\theta`, r`\dot r\,\dot\theta`], r`$v^2=\dot r^2+r^2\dot\theta^2$: a componente tangencial da velocidade é $r\dot\theta$.`, { math: r`T=\tfrac12m\left(\dot r^2+${BLANK}\right)` }),
        num('written', 4, ['kinetic-energy-gen'], r`Partícula de $m=2$ kg em polares com $r=4$ m, $\dot r=3$ m/s e $\dot\theta=1$ rad/s. Quanto vale $T$, em joules?`, 25, r`$T=\tfrac12\cdot2\,(3^2+4^2\cdot1^2)=9+16=25$ J.`),
        ch('notation', 2, ['generalized-coordinates'], r`Como se lê $\dot q_j$ no vocabulário da mecânica analítica?`, ['Velocidade generalizada associada a $q_j$', 'Momento generalizado de $q_j$', 'Força generalizada de $q_j$', 'Aceleração de $q_j$'], r`$\dot q_j=dq_j/dt$ é a velocidade generalizada. A aceleração é $\ddot q_j$ e o momento é $p_j=\partial L/\partial\dot q_j$.`),
      ]);
    })(),
    (() => {
      const c = card(4);
      return lesson('ma-fundamentos-4', 'Princípio dos trabalhos virtuais', 'Equilíbrio sem forças de vínculo; o princípio de d’Alembert.', [
        c(
          'Deslocamento virtual',
          r`Um **deslocamento virtual** $\delta\vec r_i$ é uma variação infinitesimal da configuração que (i) é **instantânea**, com o tempo congelado, e (ii) é **compatível com os vínculos** naquele instante. Ele **não** é o deslocamento real $d\vec r$ que ocorre em um intervalo $dt$: é um teste imaginário feito para investigar as forças. Usamos $\delta$ (em vez de $d$) justamente para marcar essa diferença.`,
        ),
        ch('naming', 1, ['virtual-work'], r`Qual símbolo indica uma variação virtual (instantânea e compatível com os vínculos)?`, [r`$\delta\vec r$`, r`$d\vec r$`, r`$\Delta t$`, r`$\partial\vec r$`], r`$\delta\vec r$ é o deslocamento virtual. $d\vec r$ é o deslocamento real ao longo do tempo.`),
        ch('error', 3, ['virtual-work'], r`“Um deslocamento virtual é o que a partícula realmente percorre no intervalo $dt$.” Qual é o erro?`, [r`O virtual é imaginário e instantâneo (tempo congelado); o real acontece em $dt$ e pode incluir a dependência explícita do vínculo no tempo.`, r`Os dois são sempre idênticos.`, r`O virtual não é compatível com os vínculos.`, r`O virtual só vale em equilíbrio.`], r`Se os vínculos dependem do tempo, o deslocamento real inclui o movimento do vínculo, o virtual não: com $t$ fixo ele só respeita a forma instantânea do vínculo.`),
        c(
          'Vínculos ideais e o princípio',
          r`Um vínculo é **ideal** se suas forças não realizam trabalho em nenhum deslocamento virtual: a reação normal de uma superfície lisa é perpendicular a $\delta\vec r$ (tangente à superfície), e a tensão de um fio inextensível não trabalha. Para um sistema em **equilíbrio**, o trabalho virtual total das forças ativas $\vec F_i$ (as que não são de vínculo) é nulo para todo deslocamento virtual compatível:`,
          { math: [r`\delta W=\sum_i\vec F_i\cdot\delta\vec r_i=0`] },
        ),
        ch('pattern', 2, ['virtual-work'], r`Qual das forças **não** realiza trabalho virtual (vínculo ideal)?`, ['A reação normal de uma superfície lisa fixa', 'O peso de um corpo que desce', 'A força elástica de uma mola esticada', 'O atrito cinético que freia um bloco'], r`A normal é perpendicular ao deslocamento permitido ($\vec N\cdot\delta\vec r=0$). Peso, mola e atrito são forças ativas que podem trabalhar.`),
        c(
          'Exemplo: a alavanca',
          r`Uma alavanca gira em torno de um pivô. A massa $m_1$ está a distância $d_1$ de um lado e $m_2$ a distância $d_2$ do outro. Um giro virtual $\delta\varphi$ sobe uma massa $d_2\,\delta\varphi$ e desce a outra $d_1\,\delta\varphi$ (ou o contrário). O trabalho virtual é $\delta W=(m_1gd_1-m_2gd_2)\,\delta\varphi$. Como $\delta\varphi$ é arbitrário, o equilíbrio exige $m_1d_1=m_2d_2$, sem nenhuma menção à força do pivô.`,
          { math: [r`m_1d_1=m_2d_2`] },
        ),
        num('mental', 3, ['virtual-work'], r`Alavanca em equilíbrio: $m_1=6$ kg a $d_1=2$ m do pivô e $m_2$ a $d_2=4$ m do outro lado. Quanto vale $m_2$, em kg?`, 3, r`$m_1d_1=m_2d_2\Rightarrow 6\cdot2=m_2\cdot4\Rightarrow m_2=3$ kg.`),
        c(
          'Força generalizada',
          r`Em coordenadas generalizadas, $\delta\vec r_i=\sum_j\dfrac{\partial\vec r_i}{\partial q_j}\delta q_j$, e o trabalho virtual vira $\delta W=\sum_jQ_j\,\delta q_j$ com a **força generalizada** $Q_j=\sum_i\vec F_i\cdot\dfrac{\partial\vec r_i}{\partial q_j}$. Como os $\delta q_j$ são independentes, o equilíbrio é simplesmente $Q_j=0$ para todo $j$. Note que $Q_j$ tem dimensão de força **ou** de torque, conforme $q_j$ seja um comprimento ou um ângulo.`,
          { math: [r`Q_j=\sum_i\vec F_i\cdot\frac{\partial\vec r_i}{\partial q_j}`] },
        ),
        num('written', 4, ['generalized-force'], r`Pêndulo com $m=1$ kg, $l=1$ m, $g=10$ m/s², $\vec F=(0,-mg)$ e $\vec r=(l\sin\theta,-l\cos\theta)$. Calcule $Q_\theta=\vec F\cdot\partial\vec r/\partial\theta$ em $\theta=30^\circ$.`, -5, r`$\partial\vec r/\partial\theta=(l\cos\theta,\ l\sin\theta)$. Logo $Q_\theta=-mg\,l\sin\theta=-10\cdot\tfrac12=-5$ N·m (torque restaurador).`, { hint: r`$\sin30^\circ=\tfrac12$.` }),
        c(
          'Princípio de d’Alembert',
          r`Para a **dinâmica**, o truque de d’Alembert é tratar $-m_i\ddot{\vec r}_i$ como uma “força de inércia” e impor o equilíbrio virtual: $\sum_i(\vec F_i-m_i\ddot{\vec r}_i)\cdot\delta\vec r_i=0$. As forças de vínculo ideais continuam ausentes. Esse é o ponto de partida da dedução das equações de Lagrange (ilha 3).`,
          { math: [r`\sum_i\left(\vec F_i-m_i\ddot{\vec r}_i\right)\cdot\delta\vec r_i=0`] },
        ),
        ch('complete', 3, ['dalembert'], r`Complete o princípio de d’Alembert:`, [r`m_i\ddot{\vec r}_i`, r`m_i\dot{\vec r}_i`, r`\vec F_i`, r`m_i\vec r_i`], r`A “força de inércia” é $-m_i\ddot{\vec r}_i$: massa vezes aceleração.`, { math: r`\sum_i\left(\vec F_i-${BLANK}\right)\cdot\delta\vec r_i=0` }),
        od(3, ['virtual-work', 'generalized-force'], 'Ordene o uso do princípio dos trabalhos virtuais para achar o equilíbrio.', [
          'Escolher coordenadas generalizadas que respeitam os vínculos.',
          r`Escrever $\delta W=\sum_i\vec F_i\cdot\delta\vec r_i$ só com forças ativas.`,
          r`Exprimir $\delta W=\sum_jQ_j\delta q_j$.`,
          r`Como os $\delta q_j$ são independentes, impor $Q_j=0$ para cada $j$.`,
        ], r`Sem forças de vínculo e sem precisar do equilíbrio de cada corpo isolado.`, [r`Incluir as forças de vínculo em $\delta W$.`]),
      ]);
    })(),
  ],
};
