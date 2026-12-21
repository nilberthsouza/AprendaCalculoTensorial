import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-lagrangiana');

/** Convenção: $\theta$ medido a partir da vertical para baixo; $x$ de plano inclinado medido para baixo; $g=10$ m/s². */
export const maLagrangiana: Unit = {
  id: 'ma-lagrangiana',
  title: 'Mecânica Lagrangiana',
  summary: 'L = T − V, equações de Lagrange de 1ª e 2ª espécie, sistemas conservativos e dissipativos, e aplicações clássicas.',
  prerequisites: ['ma-variacional'],
  objectives: ['Montar L e obter as equações de movimento.', 'Distinguir as equações de Lagrange de 1ª e 2ª espécie.', 'Tratar dissipação com a função de Rayleigh.', 'Resolver pêndulos, massas com molas e corpos rolantes.'],
  lessons: [
    (() => {
      const c = card(1);
      return lesson('ma-lagrangiana-1', 'A Lagrangiana: energia cinética menos potencial', 'Montar L e extrair as equações de movimento.', [
        c(
          'L = T − V',
          r`Para um sistema com forças conservativas, a **Lagrangiana** é $L=T-V$, com $T$ a energia cinética e $V$ a energia potencial. **Atenção ao sinal:** é uma **diferença**, não a energia total. Exemplos: partícula livre, $L=\tfrac12m\dot x^2$; oscilador, $L=\tfrac12m\dot x^2-\tfrac12kx^2$; queda livre, $L=\tfrac12m\dot x^2-mgx$.`,
        ),
        ch('error', 2, ['lagrangian'], r`Um aluno escreve $L=T+V$ para um oscilador. Qual é o erro?`, [r`A Lagrangiana é $T-V$; $T+V$ é a energia total, que dá outro objeto (o Hamiltoniano).`, r`Está correto: $L$ é a energia total.`, r`Deveria ser $L=T\cdot V$.`, r`Deveria ser $L=V-T$ sempre.`], r`Com $T+V$ as equações de Euler–Lagrange dariam o sinal errado da força. A forma certa é $L=T-V$.`),
        c(
          'Pêndulo simples',
          r`Com $\theta$ medido da vertical para baixo, $T=\tfrac12ml^2\dot\theta^2$ e $V=-mgl\cos\theta$ (zero no nível do pivô). Logo $L=\tfrac12ml^2\dot\theta^2+mgl\cos\theta$. Euler–Lagrange: $\dfrac{d}{dt}(ml^2\dot\theta)-(-mgl\sin\theta)=0$, isto é, $\ddot\theta=-\dfrac gl\sin\theta$. A tensão do fio não aparece.`,
          { math: [r`\ddot\theta=-\frac gl\sin\theta`] },
        ),
        ch('complete', 2, ['lagrangian', 'pendulum'], r`Complete a equação de movimento do pêndulo simples:`, [r`\sin\theta`, r`\cos\theta`, r`\theta^2`, r`\dot\theta`], r`$\partial L/\partial\theta=-mgl\sin\theta$ e $\tfrac{d}{dt}\partial L/\partial\dot\theta=ml^2\ddot\theta$, logo $\ddot\theta=-(g/l)\sin\theta$.`, { math: r`\ddot\theta=-\dfrac gl\,${BLANK}` }),
        c(
          'Máquina de Atwood',
          r`Duas massas $m_1$ e $m_2$ unidas por um fio sobre uma polia ideal. Com $x$ a descida de $m_1$ (e subida de $m_2$): $T=\tfrac12(m_1+m_2)\dot x^2$, $V=-m_1gx+m_2gx$. $L=\tfrac12(m_1+m_2)\dot x^2+(m_1-m_2)gx$. Euler–Lagrange: $(m_1+m_2)\ddot x=(m_1-m_2)g$. Um só grau de liberdade: o fio inextensível e a polia ideal entram só na escolha de $x$.`,
          { math: [r`\ddot x=\frac{m_1-m_2}{m_1+m_2}\,g`] },
        ),
        num('mental', 2, ['lagrangian', 'atwood'], r`Atwood com $m_1=3$ kg, $m_2=1$ kg e $g=10$ m/s². Qual a aceleração, em m/s²?`, 5, r`$a=\dfrac{3-1}{3+1}\cdot10=\dfrac24\cdot10=5$.`),
        num('mental', 2, ['lagrangian'], r`Bloco num plano inclinado liso de ângulo $\alpha=30^\circ$, com $x$ medido para baixo: $L=\tfrac12m\dot x^2+mgx\sin\alpha$. Qual a aceleração $\ddot x$ com $g=10$?`, 5, r`$m\ddot x=mg\sin\alpha\Rightarrow\ddot x=10\cdot\tfrac12=5$ m/s².`),
        od(3, ['lagrangian', 'atwood'], 'Ordene a obtenção da aceleração da máquina de Atwood.', [
          r`Escolher uma coordenada: $x$ = descida de $m_1$ (a subida de $m_2$ também é $x$).`,
          r`$T=\tfrac12(m_1+m_2)\dot x^2$ e $V=-(m_1-m_2)gx$.`,
          r`$L=\tfrac12(m_1+m_2)\dot x^2+(m_1-m_2)gx$.`,
          r`Euler–Lagrange: $(m_1+m_2)\ddot x-(m_1-m_2)g=0$.`,
          r`Isolar $\ddot x=\dfrac{m_1-m_2}{m_1+m_2}g$.`,
        ], r`Uma única equação, sem tensão e sem desenhar diagramas de corpo livre.`, [r`Incluir a tensão do fio como incógnita extra.`]),
        c(
          'A Lagrangiana não é única',
          r`Duas Lagrangianas que diferem por uma derivada total no tempo, $L'=L+\dfrac{dF(q,t)}{dt}$, dão **as mesmas** equações de movimento, porque a ação só muda por termos de fronteira, que a variação ignora. Também podemos multiplicar $L$ por uma constante. Por isso falamos “uma” Lagrangiana do sistema, não “a” Lagrangiana.`,
        ),
        ch('pattern', 3, ['lagrangian'], r`Qual alteração em $L$ **não** muda as equações de movimento?`, [r`Somar $\dfrac{dF(q,t)}{dt}$`, r`Trocar o sinal de $V$ apenas`, r`Dobrar só o termo $T$`, r`Somar $q^2$ (sem derivada)`], r`Somar uma derivada total de $F(q,t)$ só altera a ação por termos de fronteira. As outras alterações mudam a dinâmica.`),
      ]);
    })(),
    (() => {
      const c = card(2);
      return lesson('ma-lagrangiana-2', 'Equações de Lagrange de primeira e segunda espécie', 'Coordenadas independentes versus multiplicadores.', [
        c(
          'Segunda espécie',
          r`Quando as coordenadas $q_1,\dots,q_n$ são **independentes** (já respeitam os vínculos), vale, para cada $j$: $\dfrac{d}{dt}\dfrac{\partial T}{\partial\dot q_j}-\dfrac{\partial T}{\partial q_j}=Q_j$, onde $Q_j$ é a força generalizada das forças ativas. Se elas vêm de um potencial $V(q)$, $Q_j=-\partial V/\partial q_j$ e a equação se reduz a Euler–Lagrange com $L=T-V$. É a forma usada na maioria dos problemas.`,
          { math: [r`\frac{d}{dt}\frac{\partial T}{\partial\dot q_j}-\frac{\partial T}{\partial q_j}=Q_j`] },
        ),
        ch('complete', 2, ['lagrange-second-kind'], r`Complete a equação de Lagrange de 2ª espécie:`, [r`Q_j`, r`p_j`, r`L`, r`0`], r`O lado direito é a força generalizada $Q_j$ (se for conservativa, $Q_j=-\partial V/\partial q_j$).`, { math: r`\dfrac{d}{dt}\dfrac{\partial T}{\partial\dot q_j}-\dfrac{\partial T}{\partial q_j}=${BLANK}` }),
        num('mental', 2, ['lagrange-second-kind', 'degrees-of-freedom'], r`Quantas equações de Lagrange de 2ª espécie há para $N=2$ partículas no espaço com $k=1$ vínculo holônomo?`, 5, r`Uma por coordenada independente: $n=3N-k=6-1=5$.`),
        c(
          'Primeira espécie e multiplicadores',
          r`Às vezes queremos **manter** todas as coordenadas cartesianas e **as forças de vínculo**. Para vínculos $f_k(\vec r_1,\dots,\vec r_N,t)=0$, $k=1,\dots,K$, as equações de Lagrange de **1ª espécie** são $m_i\ddot{\vec r}_i=\vec F_i+\sum_k\lambda_k\,\nabla_if_k$, junto com as próprias equações $f_k=0$. As incógnitas extras $\lambda_k$ são os **multiplicadores de Lagrange**; o termo $\lambda_k\nabla_if_k$ é a força de vínculo sobre a partícula $i$.`,
          { math: [r`m_i\ddot{\vec r}_i=\vec F_i+\sum_{k=1}^K\lambda_k\,\nabla_if_k`] },
        ),
        c(
          'Exemplo: tensão do pêndulo',
          r`Pêndulo plano com $f=x^2+y^2-l^2=0$. Então $\nabla f=(2x,2y)$ e as equações são $m\ddot x=2\lambda x$, $m\ddot y=-mg+2\lambda y$. A força de vínculo $(2\lambda x,2\lambda y)$ aponta ao longo do raio: é a tensão. No ponto mais baixo em repouso ($x=0$, $y=-l$, $\ddot y=0$): $0=-mg-2\lambda l$, logo $\lambda=-\dfrac{mg}{2l}$, e a força de vínculo vertical é $2\lambda y=mg$.`,
        ),
        num('written', 3, ['lagrange-first-kind'], r`No pêndulo em repouso no ponto mais baixo, $\lambda=-mg/(2l)$ e $y=-l$. Para $m=2$ kg e $g=10$, qual é o valor de $2\lambda y$ (a tensão), em newtons?`, 20, r`$2\lambda y=2\cdot\big(-\tfrac{mg}{2l}\big)(-l)=mg=2\cdot10=20$ N.`),
        mt(2, ['lagrange-first-kind', 'lagrange-second-kind'], 'Associe cada descrição ao método.', [
          [r`$n=3N-k$ coordenadas independentes`, 'segunda espécie'],
          [r`$3N$ coordenadas cartesianas e multiplicadores $\lambda_k$`, 'primeira espécie'],
          [r`$\lambda_k\nabla_if_k$ é a força de vínculo`, 'multiplicador de Lagrange'],
        ], r`A 2ª espécie elimina os vínculos pela escolha de coordenadas; a 1ª os mantém por meio dos multiplicadores, que dão as forças de vínculo.`),
        ch('error', 3, ['lagrange-second-kind'], r`“Para usar as equações de Lagrange de 2ª espécie é preciso primeiro calcular todas as forças de vínculo.” Qual é o erro?`, [r`As forças de vínculo ideais não realizam trabalho virtual e **não aparecem** em $Q_j$; não precisam ser calculadas.`, r`Está correto: sem as forças de vínculo não há equação.`, r`As forças de vínculo aparecem como $\partial T/\partial q_j$.`, r`Elas são sempre iguais a $mg$.`], r`Esse é o grande ganho da 2ª espécie: só as forças ativas entram, via $Q_j$.`),
        c(
          'Quando usar cada uma',
          r`**2ª espécie:** menos equações ($3N-k$), sem incógnitas de vínculo; ideal para obter o movimento. **1ª espécie:** mais equações ($3N$ de movimento $+\,K$ vínculos) e incógnitas extras $\lambda_k$, mas entrega as forças de vínculo (tensão, reação normal), úteis para saber, por exemplo, quando um fio afrouxa ou um corpo descola da superfície. Para $N=2$, $K=1$ em 3D: $7$ incógnitas na 1ª espécie ($6$ coordenadas $+\,\lambda$) contra $5$ na 2ª.`,
        ),
        num('mental', 3, ['lagrange-first-kind'], r`Na 1ª espécie, para $N=2$ partículas no espaço e $K=1$ vínculo, quantas incógnitas há (coordenadas cartesianas mais multiplicadores)?`, 7, r`$3N+K=6+1=7$.`),
        asm(3, ['lagrange-second-kind'], r`Monte a equação de Lagrange de 2ª espécie.`, [r`$\dfrac{d}{dt}\dfrac{\partial T}{\partial\dot q_j}$`, r`$-\dfrac{\partial T}{\partial q_j}$`, r`$=Q_j$`], [r`$-\dfrac{\partial T}{\partial\dot q_j}$`, r`$+\dfrac{\partial T}{\partial q_j}$`], r`A ordem das derivadas e o sinal importam: $d/dt$ vai com $\partial/\partial\dot q_j$.`),
      ]);
    })(),
    (() => {
      const c = card(3);
      return lesson('ma-lagrangiana-3', 'Sistemas conservativos e não conservativos', 'Energia, simetrias e dissipação.', [
        c(
          'Conservação da energia',
          r`Num sistema **conservativo** as forças vêm de um potencial, $\vec F=-\nabla V$. Se $L$ **não depende explicitamente do tempo**, a quantidade $h=\sum_j\dot q_j\dfrac{\partial L}{\partial\dot q_j}-L$ é constante. Quando os vínculos são escleronômicos e $V$ não depende das velocidades, $h=T+V$: a **energia mecânica** se conserva. O pêndulo ideal e o oscilador ideal são exemplos.`,
          { math: [r`h=\sum_j\dot q_j\frac{\partial L}{\partial\dot q_j}-L,\qquad \frac{\partial L}{\partial t}=0\ \Rightarrow\ \frac{dh}{dt}=0`] },
        ),
        ch('pattern', 2, ['energy-conservation', 'conservative-system'], r`Qual sistema conserva a energia mecânica $T+V$?`, ['Pêndulo ideal sem atrito', 'Oscilador com atrito viscoso', 'Pêndulo cujo ponto de apoio sobe e desce com $y_0(t)$ dado', 'Bloco freado por atrito cinético'], r`O pêndulo ideal tem $L$ sem $t$ explícito e força conservativa. Atrito dissipa; apoio móvel dá $\partial L/\partial t\neq0$.`),
        c(
          'Coordenadas cíclicas e momento conservado',
          r`Em polares, para uma partícula em campo central $V(r)$: $L=\tfrac12m(\dot r^2+r^2\dot\theta^2)-V(r)$. Como $\theta$ não aparece, é cíclica: $p_\theta=\partial L/\partial\dot\theta=mr^2\dot\theta$ é constante. Esse é o **momento angular** $\ell$. Simetria rotacional implica conservação do momento angular.`,
          { math: [r`p_\theta=mr^2\dot\theta=\text{constante}`] },
        ),
        num('mental', 2, ['cyclic-coordinate'], r`Partícula de $m=1$ kg em campo central, com $r=2$ m e $\dot\theta=3$ rad/s. Quanto vale $p_\theta=mr^2\dot\theta$?`, 12, r`$p_\theta=1\cdot4\cdot3=12$ kg·m²/s.`),
        c(
          'Forças não conservativas e a função de Rayleigh',
          r`O atrito viscoso, $F=-b\dot x$, depende da velocidade e **não** vem de um potencial $V(q)$. Para esse tipo de força definimos a **função de dissipação de Rayleigh** $\mathcal R=\tfrac12b\dot x^2$ e escrevemos $\dfrac{d}{dt}\dfrac{\partial L}{\partial\dot x}-\dfrac{\partial L}{\partial x}=-\dfrac{\partial\mathcal R}{\partial\dot x}$. Para o oscilador com $L=\tfrac12m\dot x^2-\tfrac12kx^2$ isso dá $m\ddot x+b\dot x+kx=0$.`,
          { math: [r`\frac{d}{dt}\frac{\partial L}{\partial\dot q_j}-\frac{\partial L}{\partial q_j}=-\frac{\partial\mathcal R}{\partial\dot q_j}`] },
        ),
        od(3, ['rayleigh-dissipation', 'non-conservative'], 'Ordene o tratamento do oscilador amortecido pela função de Rayleigh.', [
          r`Escrever $L=\tfrac12m\dot x^2-\tfrac12kx^2$ para as forças conservativas.`,
          r`Escrever $\mathcal R=\tfrac12b\dot x^2$ para o atrito viscoso.`,
          r`Aplicar $\dfrac{d}{dt}\dfrac{\partial L}{\partial\dot x}-\dfrac{\partial L}{\partial x}=-\dfrac{\partial\mathcal R}{\partial\dot x}$.`,
          r`Obter $m\ddot x+kx=-b\dot x$, isto é, $m\ddot x+b\dot x+kx=0$.`,
        ], r`A dissipação é incorporada sem destruir a estrutura variacional dos termos conservativos.`, [r`Escrever $L=\tfrac12m\dot x^2+\tfrac12kx^2$.`]),
        ch('complete', 2, ['rayleigh-dissipation'], r`Complete a equação do oscilador amortecido:`, [r`b\dot x`, r`b\ddot x`, r`bx`, r`b\dot x^2`], r`O atrito viscoso contribui com o termo $b\dot x$ (proporcional à velocidade).`, { math: r`m\ddot x+${BLANK}+kx=0` }),
        num('written', 3, ['rayleigh-dissipation'], r`No oscilador amortecido com $m=2$, $b=4$ e $k=8$, dividindo por $m$ a equação fica $\ddot x+\gamma\dot x+\omega_0^2x=0$. Quanto vale $\gamma$?`, 2, r`$\gamma=b/m=4/2=2$ (e $\omega_0^2=k/m=4$).`),
        num('written', 3, ['non-conservative', 'energy-conservation'], r`Com atrito viscoso, a energia $E=T+V$ varia segundo $dE/dt=-b\dot x^2$. Para $b=3$ e $\dot x=2$, quanto vale $dE/dt$ (em W)?`, -12, r`$dE/dt=-3\cdot4=-12$: a energia diminui.`),
        mt(3, ['energy-conservation', 'cyclic-coordinate', 'rayleigh-dissipation'], 'Associe a propriedade da Lagrangiana à sua consequência.', [
          [r`$L$ não depende de $t$`, r`$h=\sum\dot q_jp_j-L$ é constante`],
          [r`$L$ não depende de $q_k$`, r`$p_k$ é constante`],
          [r`atrito viscoso $-b\dot q$`, r`entra via $-\partial\mathcal R/\partial\dot q$`],
        ], r`Simetria no tempo dá a energia; simetria em $q_k$ dá o momento $p_k$; forças dissipativas exigem o termo extra de Rayleigh.`),
        ch('error', 3, ['non-conservative', 'energy-conservation'], r`“No oscilador com atrito viscoso, a energia $T+V$ se conserva porque $L$ ainda é $T-V$.” Qual é o erro?`, [r`O atrito é uma força não conservativa fora de $L$; ela retira energia: $dE/dt=-b\dot x^2<0$.`, r`Está correto.`, r`A energia aumenta com o atrito.`, r`O atrito só altera a massa.`], r`A conservação de $T+V$ vale quando todas as forças são conservativas. O atrito dissipa energia mecânica em calor.`),
      ]);
    })(),
    (() => {
      const c = card(4);
      return lesson('ma-lagrangiana-4', 'Aplicações: pêndulos, massas e corpos rígidos', 'Quatro sistemas clássicos resolvidos pelo método.', [
        c(
          'Pêndulo duplo',
          r`Dois pêndulos em cadeia, com massas $m_1,m_2$, comprimentos $l_1,l_2$ e ângulos $\theta_1,\theta_2$ medidos da vertical. A posição da 2ª massa depende de ambos os ângulos, e a energia cinética ganha um termo cruzado. São $2$ graus de liberdade e portanto $2$ equações de Lagrange acopladas.`,
          { math: [r`T=\tfrac12(m_1+m_2)l_1^2\dot\theta_1^2+\tfrac12m_2l_2^2\dot\theta_2^2+m_2l_1l_2\dot\theta_1\dot\theta_2\cos(\theta_1-\theta_2)`, r`V=-(m_1+m_2)gl_1\cos\theta_1-m_2gl_2\cos\theta_2`] },
        ),
        ch('geometric', 2, ['coupled-systems', 'degrees-of-freedom'], r`Quais coordenadas generalizadas descrevem o pêndulo duplo plano?`, [r`Os dois ângulos $\theta_1$ e $\theta_2$`, r`Apenas $\theta_1$`, r`As quatro coordenadas cartesianas $x_1,y_1,x_2,y_2$ como independentes`, r`Os comprimentos $l_1$ e $l_2$`], r`As hastes têm comprimento fixo; só os dois ângulos variam, logo são as coordenadas independentes.`),
        c(
          'Massas e molas acopladas',
          r`Duas massas $m$ entre duas paredes, ligadas à parede por molas $k$ e entre si por uma mola $k_c$. Com $x_1$ e $x_2$ os deslocamentos: $L=\tfrac12m(\dot x_1^2+\dot x_2^2)-\tfrac12kx_1^2-\tfrac12k_c(x_2-x_1)^2-\tfrac12kx_2^2$. Daí $m\ddot x_1=-kx_1+k_c(x_2-x_1)$ e $m\ddot x_2=-kx_2-k_c(x_2-x_1)$. É a porta de entrada dos modos normais (ilha 7).`,
        ),
        num('written', 3, ['coupled-systems'], r`No sistema acima, com $m=1$, $k=2$, $k_c=3$, em um instante em que $x_1=1$ e $x_2=2$, quanto vale $\ddot x_1$?`, 1, r`$\ddot x_1=-kx_1+k_c(x_2-x_1)=-2\cdot1+3\cdot(2-1)=1$.`),
        c(
          'Corpo rígido que rola',
          r`Um cilindro de massa $m$, raio $R$ e momento de inércia $I$ rola sem deslizar num plano inclinado (ângulo $\alpha$). Coordenada: $x$ para baixo. O vínculo de rolamento dá $\omega=\dot x/R$. A energia cinética soma translação e rotação, $T=\tfrac12m\dot x^2+\tfrac12I\omega^2=\tfrac12\big(m+\tfrac I{R^2}\big)\dot x^2$, e $V=-mgx\sin\alpha$. Então $\big(m+\tfrac I{R^2}\big)\ddot x=mg\sin\alpha$, ou seja, $a=\dfrac{g\sin\alpha}{1+I/(mR^2)}$.`,
          { math: [r`a=\frac{g\sin\alpha}{1+I/(mR^2)}`] },
        ),
        ch('complete', 3, ['rolling-body'], r`O vínculo de rolamento sem deslizar relaciona a velocidade angular à velocidade do centro:`, [r`\dot x/R`, r`\dot xR`, r`R/\dot x`, r`\dot x`], r`Se o ponto de contato não desliza, a velocidade do centro vale $\omega R$, logo $\omega=\dot x/R$.`, { math: r`\omega=${BLANK}` }),
        num('written', 4, ['rolling-body'], r`Cilindro maciço ($I=\tfrac12mR^2$) num plano com $\sin\alpha=3/5$ e $g=10$. Qual a aceleração do centro, em m/s²?`, 4, r`$a=\dfrac{10\cdot3/5}{1+1/2}=\dfrac6{3/2}=4$ m/s².`),
        num('written', 4, ['rolling-body'], r`Aro fino ($I=mR^2$) no mesmo plano ($\sin\alpha=3/5$, $g=10$). Qual a aceleração, em m/s²?`, 3, r`$a=\dfrac{6}{1+1}=3$ m/s²: o aro, com mais inércia rotacional, é mais lento.`),
        ch('error', 4, ['rolling-body'], r`“Para o cilindro rolante, $T=\tfrac12m\dot x^2$ basta.” Qual é o erro?`, [r`Falta a energia de rotação $\tfrac12I\omega^2$; o corpo também gira.`, r`Está correto: rolar não gasta energia.`, r`Falta apenas $mgx$.`, r`$T$ deve ser negativa.`], r`Parte da energia potencial vira rotação, por isso o cilindro desce mais devagar do que um bloco que desliza sem atrito.`),
        c(
          'Conta numa argola girante',
          r`Uma conta de massa $m$ desliza sem atrito numa argola de raio $R$ que gira com velocidade angular constante $\Omega$ em torno de um diâmetro vertical. Com $\theta$ medido do ponto mais baixo: $L=\tfrac12mR^2(\dot\theta^2+\Omega^2\sin^2\theta)+mgR\cos\theta$. Euler–Lagrange: $mR^2\ddot\theta=mR\sin\theta(R\Omega^2\cos\theta-g)$. Os equilíbrios são $\sin\theta=0$ e, se $R\Omega^2>g$, $\cos\theta=\dfrac g{R\Omega^2}$. Este é um vínculo reônomo (a argola gira), mas $h$ continua constante.`,
        ),
        num('written', 4, ['coupled-systems', 'lagrangian'], r`Conta numa argola com $R=1$ m, $\Omega^2=20$ s⁻² e $g=10$. Em qual ângulo (em graus) está o equilíbrio fora do eixo, $\cos\theta=g/(R\Omega^2)$?`, 60, r`$\cos\theta=10/20=\tfrac12\Rightarrow\theta=60^\circ$.`),
        asm(4, ['rolling-body'], r`Monte a aceleração do cilindro que rola sem deslizar.`, [r`$a$`, r`$=$`, r`$\dfrac{g\sin\alpha}{1+I/(mR^2)}$`], [r`$\dfrac{g\sin\alpha}{1-I/(mR^2)}$`, r`$g\cos\alpha$`], r`A inércia rotacional entra somando no denominador e reduz a aceleração.`),
      ]);
    })(),
  ],
};
