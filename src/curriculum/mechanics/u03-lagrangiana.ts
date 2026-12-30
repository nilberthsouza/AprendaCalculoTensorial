import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od, asm } = unitKit('ma-lagrangiana');
// Lições 5 e 6 (revisão e T em coordenadas curvas) acrescentadas depois: ids 401+/501+ para não renumerar o histórico.
const rev = unitKit('ma-lagrangiana', 400);

/** Convenção: $\theta$ medido a partir da vertical para baixo; $x$ de plano inclinado medido para baixo; $g=10$ m/s². */
export const maLagrangiana: Unit = {
  id: 'ma-lagrangiana',
  title: 'Mecânica Lagrangiana',
  summary: 'L = T − V, equações de Lagrange de 1ª e 2ª espécie, sistemas conservativos e dissipativos, e aplicações clássicas.',
  prerequisites: ['ma-variacional'],
  objectives: ['Montar L e obter as equações de movimento.', 'Distinguir as equações de Lagrange de 1ª e 2ª espécie.', 'Tratar dissipação com a função de Rayleigh.', 'Resolver pêndulos, massas com molas e corpos rolantes.'],
  lessons: [
    (() => {
      const { card: c, ch, num, mt, asm } = rev;
      const c5 = c(5);
      return lesson('ma-lagrangiana-5', 'Revisão: ação e Euler–Lagrange', 'Aquecimento antes de usar L nos sistemas.', [
        c5(
          'Antes de seguir: ação e Hamilton',
          r`A ação é $S=\int L\,dt$. O caminho real torna $S$ estacionária, e isso dá a equação de Euler–Lagrange.`,
          { key: r`$\delta S=0\ \Rightarrow\ \dfrac{d}{dt}\dfrac{\partial L}{\partial\dot q}=\dfrac{\partial L}{\partial q}$`, math: [r`S=\int_{t_1}^{t_2}L\,dt,\qquad \delta S=0`] },
        ),
        num('mental', 2, ['hamilton-principle'], r`Num trecho de $2$ s a Lagrangiana vale constantemente $L=3$ J. Quanto vale $S=\int L\,dt$, em J·s?`, 6, r`$S=3\cdot2=6$ J·s.`),
        ch('pattern', 2, ['hamilton-principle'], r`O que significa $\delta S=0$ no caminho real?`, [r`A ação é estacionária: pequenas variações do caminho não a alteram em primeira ordem`, r`A ação é sempre nula`, r`A energia é nula`, r`A velocidade é constante`], r`É o princípio de Hamilton: o caminho real é um ponto estacionário de $S$.`),
        num('mental', 2, ['euler-lagrange', 'lagrangian'], r`$L=\tfrac12m\dot x^2-mgx$ com $m=2$ e $g=10$. Pela equação de Euler–Lagrange, quanto vale $\ddot x$?`, -10, r`$\dfrac d{dt}(m\dot x)=-mg\Rightarrow\ddot x=-g=-10$.`),
        c5(
          'Cada derivada tem um nome',
          r`$\partial L/\partial\dot q$ é o momento; $\partial L/\partial q$ faz o papel da força generalizada.`, { key: r`Euler–Lagrange: $\dot p=\partial L/\partial q$.` },
        ),
        mt(2, ['hamilton-principle', 'euler-lagrange', 'lagrangian'], 'Associe cada objeto ao seu significado.', [
          [r`$S$`, r`$\int L\,dt$ (a ação)`],
          [r`$\delta S=0$`, 'princípio de Hamilton'],
          [r`$\partial L/\partial\dot q$`, 'momento'],
          [r`$L$`, r`$T-V$`],
        ], r`A ação é a integral de $L$; o caminho real a deixa estacionária.`),
        ch('error', 3, ['hamilton-principle'], r`“A ação $S$ é a derivada de $L$ em relação ao tempo.” Qual é o erro?`, [r`$S$ é a **integral** de $L$ no tempo, não a derivada.`, r`Está correto.`, r`$S=T+V$.`, r`$S=\partial L/\partial q$.`], r`$S=\int L\,dt$.`),
        num('mental', 3, ['euler-lagrange'], r`$L=\tfrac12m\dot x^2-\tfrac12kx^2$ com $m=2$ e $k=4$, em $x=2$. Quanto vale $\ddot x$?`, -4, r`$m\ddot x=-kx\Rightarrow\ddot x=-4\cdot2/2=-4$.`),
        asm(2, ['hamilton-principle'], r`Monte a definição da ação.`, [r`$S$`, r`$=$`, r`$\displaystyle\int L\,dt$`], [r`$\dfrac{dL}{dt}$`, r`$T+V$`], r`A ação soma $L$ ao longo do tempo.`),
      ]);
    })(),
    (() => {
      const c = card(1);
      return lesson('ma-lagrangiana-1', 'A Lagrangiana: energia cinética menos potencial', 'Montar L e extrair as equações de movimento.', [
        c(
          'L = T − V',
          r`Oscilador: $L=\tfrac12m\dot x^2-\tfrac12kx^2$. Queda livre: $L=\tfrac12m\dot x^2-mgx$.`, { key: r`$L=T-V$: é **diferença**, não soma.` },
        ),
        ch('error', 2, ['lagrangian'], r`Um aluno escreve $L=T+V$ para um oscilador. Qual é o erro?`, [r`A Lagrangiana é $T-V$; $T+V$ é a energia total, que dá outro objeto (o Hamiltoniano).`, r`Está correto: $L$ é a energia total.`, r`Deveria ser $L=T\cdot V$.`, r`Deveria ser $L=V-T$ sempre.`], r`Com $T+V$ as equações de Euler–Lagrange dariam o sinal errado da força. A forma certa é $L=T-V$.`),
        c(
          'Pêndulo simples',
          r`$T=\tfrac12ml^2\dot\theta^2$ e $V=-mgl\cos\theta$. Aplique Euler–Lagrange e a tensão nem aparece.`,
          { key: r`$\ddot\theta=-\dfrac gl\sin\theta$`, math: [r`\ddot\theta=-\frac gl\sin\theta`] },
        ),
        ch('complete', 2, ['lagrangian', 'pendulum'], r`Complete a equação de movimento do pêndulo simples:`, [r`\sin\theta`, r`\cos\theta`, r`\theta^2`, r`\dot\theta`], r`$\partial L/\partial\theta=-mgl\sin\theta$ e $\tfrac{d}{dt}\partial L/\partial\dot\theta=ml^2\ddot\theta$, logo $\ddot\theta=-(g/l)\sin\theta$.`, { math: r`\ddot\theta=-\dfrac gl\,${BLANK}` }),
        c(
          'Máquina de Atwood',
          r`Duas massas, um fio, uma polia. Uma coordenada $x$ basta: $L=\tfrac12(m_1+m_2)\dot x^2+(m_1-m_2)gx$.`,
          { key: r`$(m_1+m_2)\ddot x=(m_1-m_2)g$`, math: [r`\ddot x=\frac{m_1-m_2}{m_1+m_2}\,g`] },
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
          r`Somar a $L$ uma derivada total no tempo, ou multiplicar por constante, não muda o movimento.`, { key: r`$L'=L+\tfrac{dF}{dt}$ dá **as mesmas** equações.` },
        ),
        ch('pattern', 3, ['lagrangian'], r`Qual alteração em $L$ **não** muda as equações de movimento?`, [r`Somar $\dfrac{dF(q,t)}{dt}$`, r`Trocar o sinal de $V$ apenas`, r`Dobrar só o termo $T$`, r`Somar $q^2$ (sem derivada)`], r`Somar uma derivada total de $F(q,t)$ só altera a ação por termos de fronteira. As outras alterações mudam a dinâmica.`),
      ]);
    })(),
    (() => {
      const { card: c, ch, num, mt, asm } = rev;
      const c6 = c(6);
      return lesson('ma-lagrangiana-6', 'Energia cinética em coordenadas curvas', 'T em polares e no pêndulo, antes das equações de segunda espécie.', [
        c6(
          'Velocidade em polares',
          r`Em polares, a velocidade tem uma parte radial $\dot r$ e uma tangencial $r\dot\theta$, perpendiculares entre si.`,
          { key: r`$T=\tfrac12m\left(\dot r^2+r^2\dot\theta^2\right)$`, math: [r`v^2=\dot r^2+r^2\dot\theta^2`] },
        ),
        num('mental', 2, ['kinetic-energy-gen', 'polar-coordinates'], r`Em polares, com $m=2$, $r=3$, $\dot r=0$ e $\dot\theta=2$, quanto vale $T$?`, 36, r`$T=\tfrac12\cdot2\cdot(0+9\cdot4)=36$ J.`),
        num('mental', 2, ['kinetic-energy-gen', 'polar-coordinates'], r`Em polares, com $m=1$, $\dot r=4$, $r=2$ e $\dot\theta=1$, quanto vale $T$?`, 10, r`$T=\tfrac12(16+4)=10$ J.`),
        ch('pattern', 2, ['kinetic-energy-gen'], r`Num círculo de raio $r$ constante, a energia cinética em polares é:`, [r`$\tfrac12mr^2\dot\theta^2$`, r`$\tfrac12m\dot r^2$`, r`$\tfrac12mr\dot\theta$`, r`$mr^2\dot\theta^2$`], r`Com $\dot r=0$ sobra a parte tangencial: $\tfrac12m(r\dot\theta)^2$.`),
        c6(
          'Pêndulo: r fixo',
          r`No pêndulo $r=l$ é constante, então só $\theta$ varia e $T=\tfrac12ml^2\dot\theta^2$. O vínculo já foi usado na escolha da coordenada.`, { key: r`Uma coordenada, $\theta$, para um grau de liberdade.` },
        ),
        ch('error', 3, ['kinetic-energy-gen'], r`Um aluno escreve $T=\tfrac12m(\dot r+r\dot\theta)^2$. Qual é o erro?`, [r`As partes radial e tangencial são perpendiculares: somam-se os **quadrados**, $\dot r^2+r^2\dot\theta^2$, sem termo cruzado.`, r`Está correto.`, r`Falta um fator $2$.`, r`Deveria ser $T=m(\dot r+\dot\theta)$.`], r`Pitágoras: $v^2=v_r^2+v_\theta^2$.`),
        mt(3, ['kinetic-energy-gen', 'generalized-coordinates'], 'Associe cada situação à sua energia cinética.', [
          ['Partícula numa reta', r`$\tfrac12m\dot x^2$`],
          ['Partícula no plano (cartesianas)', r`$\tfrac12m(\dot x^2+\dot y^2)$`],
          ['Partícula no plano (polares)', r`$\tfrac12m(\dot r^2+r^2\dot\theta^2)$`],
          ['Pêndulo de comprimento $l$', r`$\tfrac12ml^2\dot\theta^2$`],
        ], r`A energia cinética muda de forma com as coordenadas, mas é sempre $\tfrac12mv^2$.`),
        num('mental', 3, ['kinetic-energy-gen', 'generalized-coordinates'], r`Com $L=\tfrac12mr^2\dot\theta^2$, $m=2$, $r=1$ e $\dot\theta=4$, quanto vale $\partial L/\partial\dot\theta$?`, 8, r`$\partial L/\partial\dot\theta=mr^2\dot\theta=2\cdot1\cdot4=8$ (o momento angular).`),
        asm(2, ['kinetic-energy-gen', 'polar-coordinates'], r`Monte a energia cinética em polares.`, [r`$T$`, r`$=$`, r`$\tfrac12m\left(\dot r^2+r^2\dot\theta^2\right)$`], [r`$\tfrac12m(\dot r+r\dot\theta)^2$`, r`$\tfrac12m\dot r^2$`], r`Duas parcelas quadráticas, radial e tangencial.`),
      ]);
    })(),
    (() => {
      const c = card(2);
      return lesson('ma-lagrangiana-2', 'Equações de Lagrange de primeira e segunda espécie', 'Coordenadas independentes versus multiplicadores.', [
        c(
          'Segunda espécie',
          r`Com coordenadas independentes (já respeitam os vínculos). Se há potencial, vira Euler–Lagrange com $L=T-V$.`,
          { key: r`$\dfrac{d}{dt}\dfrac{\partial T}{\partial\dot q_j}-\dfrac{\partial T}{\partial q_j}=Q_j$`, math: [r`\frac{d}{dt}\frac{\partial T}{\partial\dot q_j}-\frac{\partial T}{\partial q_j}=Q_j`] },
        ),
        ch('complete', 2, ['lagrange-second-kind'], r`Complete a equação de Lagrange de 2ª espécie:`, [r`Q_j`, r`p_j`, r`L`, r`0`], r`O lado direito é a força generalizada $Q_j$ (se for conservativa, $Q_j=-\partial V/\partial q_j$).`, { math: r`\dfrac{d}{dt}\dfrac{\partial T}{\partial\dot q_j}-\dfrac{\partial T}{\partial q_j}=${BLANK}` }),
        num('mental', 2, ['lagrange-second-kind', 'degrees-of-freedom'], r`Quantas equações de Lagrange de 2ª espécie há para $N=2$ partículas no espaço com $k=1$ vínculo holônomo?`, 5, r`Uma por coordenada independente: $n=3N-k=6-1=5$.`),
        c(
          'Primeira espécie e multiplicadores',
          r`Aqui ficam todas as coordenadas e os vínculos $f_k=0$. Cada vínculo ganha uma incógnita $\lambda_k$.`,
          { key: r`$\lambda_k\nabla f_k$ é a **força de vínculo**.`, math: [r`m_i\ddot{\vec r}_i=\vec F_i+\sum_{k=1}^K\lambda_k\,\nabla_if_k`] },
        ),
        c(
          'Exemplo: tensão do pêndulo',
          r`Vínculo $f=x^2+y^2-l^2$: a força $2\lambda(x,y)$ aponta ao longo do fio. Parado embaixo, $2\lambda y=mg$.`, { key: r`No pêndulo, $\lambda$ dá a **tensão**.` },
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
          r`**2ª espécie:** menos equações, ótima para o movimento. **1ª espécie:** mais equações.`, { key: r`Quer a **força de vínculo**? Use a 1ª espécie.` },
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
          r`Se $L$ não depende do tempo, $h=\sum\dot q\,\partial L/\partial\dot q-L$ é constante. Com vínculos fixos, $h=T+V$.`,
          { key: r`$L$ sem $t$: a **energia** se conserva.`, math: [r`h=\sum_j\dot q_j\frac{\partial L}{\partial\dot q_j}-L,\qquad \frac{\partial L}{\partial t}=0\ \Rightarrow\ \frac{dh}{dt}=0`] },
        ),
        ch('pattern', 2, ['energy-conservation', 'conservative-system'], r`Qual sistema conserva a energia mecânica $T+V$?`, ['Pêndulo ideal sem atrito', 'Oscilador com atrito viscoso', 'Pêndulo cujo ponto de apoio sobe e desce com $y_0(t)$ dado', 'Bloco freado por atrito cinético'], r`O pêndulo ideal tem $L$ sem $t$ explícito e força conservativa. Atrito dissipa; apoio móvel dá $\partial L/\partial t\neq0$.`),
        c(
          'Coordenadas cíclicas e momento conservado',
          r`Campo central: $\theta$ não aparece em $L$, então $p_\theta=mr^2\dot\theta$ não muda.`,
          { key: r`Simetria de rotação: **momento angular** constante.`, math: [r`p_\theta=mr^2\dot\theta=\text{constante}`] },
        ),
        num('mental', 2, ['cyclic-coordinate'], r`Partícula de $m=1$ kg em campo central, com $r=2$ m e $\dot\theta=3$ rad/s. Quanto vale $p_\theta=mr^2\dot\theta$?`, 12, r`$p_\theta=1\cdot4\cdot3=12$ kg·m²/s.`),
        c(
          'Forças não conservativas e a função de Rayleigh',
          r`O atrito $-b\dot x$ não vem de um potencial. Usamos a função de Rayleigh, $\mathcal R=\tfrac12b\dot x^2$.`,
          { key: r`$m\ddot x+b\dot x+kx=0$`, math: [r`\frac{d}{dt}\frac{\partial L}{\partial\dot q_j}-\frac{\partial L}{\partial q_j}=-\frac{\partial\mathcal R}{\partial\dot q_j}`] },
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
          r`Dois ângulos, $\theta_1$ e $\theta_2$. A segunda massa depende dos dois, e as equações ficam acopladas.`,
          { key: r`Pêndulo duplo: **2** graus de liberdade, **2** equações.`, math: [r`T=\tfrac12(m_1+m_2)l_1^2\dot\theta_1^2+\tfrac12m_2l_2^2\dot\theta_2^2+m_2l_1l_2\dot\theta_1\dot\theta_2\cos(\theta_1-\theta_2)`, r`V=-(m_1+m_2)gl_1\cos\theta_1-m_2gl_2\cos\theta_2`] },
        ),
        ch('geometric', 2, ['coupled-systems', 'degrees-of-freedom'], r`Quais coordenadas generalizadas descrevem o pêndulo duplo plano?`, [r`Os dois ângulos $\theta_1$ e $\theta_2$`, r`Apenas $\theta_1$`, r`As quatro coordenadas cartesianas $x_1,y_1,x_2,y_2$ como independentes`, r`Os comprimentos $l_1$ e $l_2$`], r`As hastes têm comprimento fixo; só os dois ângulos variam, logo são as coordenadas independentes.`),
        c(
          'Massas e molas acopladas',
          r`Duas massas, molas $k$ nas paredes e $k_c$ no meio. A mola do meio depende de $x_2-x_1$.`, { key: r`$m\ddot x_1=-kx_1+k_c(x_2-x_1)$` },
        ),
        num('written', 3, ['coupled-systems'], r`No sistema acima, com $m=1$, $k=2$, $k_c=3$, em um instante em que $x_1=1$ e $x_2=2$, quanto vale $\ddot x_1$?`, 1, r`$\ddot x_1=-kx_1+k_c(x_2-x_1)=-2\cdot1+3\cdot(2-1)=1$.`),
        c(
          'Corpo rígido que rola',
          r`Cilindro que rola sem deslizar: $\omega=\dot x/R$, e $T$ soma andar e girar.`,
          { key: r`$a=\dfrac{g\sin\alpha}{1+I/(mR^2)}$`, math: [r`a=\frac{g\sin\alpha}{1+I/(mR^2)}`] },
        ),
        ch('complete', 3, ['rolling-body'], r`O vínculo de rolamento sem deslizar relaciona a velocidade angular à velocidade do centro:`, [r`\dot x/R`, r`\dot xR`, r`R/\dot x`, r`\dot x`], r`Se o ponto de contato não desliza, a velocidade do centro vale $\omega R$, logo $\omega=\dot x/R$.`, { math: r`\omega=${BLANK}` }),
        num('written', 4, ['rolling-body'], r`Cilindro maciço ($I=\tfrac12mR^2$) num plano com $\sin\alpha=3/5$ e $g=10$. Qual a aceleração do centro, em m/s²?`, 4, r`$a=\dfrac{10\cdot3/5}{1+1/2}=\dfrac6{3/2}=4$ m/s².`),
        num('written', 4, ['rolling-body'], r`Aro fino ($I=mR^2$) no mesmo plano ($\sin\alpha=3/5$, $g=10$). Qual a aceleração, em m/s²?`, 3, r`$a=\dfrac{6}{1+1}=3$ m/s²: o aro, com mais inércia rotacional, é mais lento.`),
        ch('error', 4, ['rolling-body'], r`“Para o cilindro rolante, $T=\tfrac12m\dot x^2$ basta.” Qual é o erro?`, [r`Falta a energia de rotação $\tfrac12I\omega^2$; o corpo também gira.`, r`Está correto: rolar não gasta energia.`, r`Falta apenas $mgx$.`, r`$T$ deve ser negativa.`], r`Parte da energia potencial vira rotação, por isso o cilindro desce mais devagar do que um bloco que desliza sem atrito.`),
        c(
          'Conta numa argola girante',
          r`Argola girando com $\Omega$: $L=\tfrac12mR^2(\dot\theta^2+\Omega^2\sin^2\theta)+mgR\cos\theta$.`, { key: r`Se $R\Omega^2>g$, surge equilíbrio em $\cos\theta=g/(R\Omega^2)$.` },
        ),
        num('written', 4, ['coupled-systems', 'lagrangian'], r`Conta numa argola com $R=1$ m, $\Omega^2=20$ s⁻² e $g=10$. Em qual ângulo (em graus) está o equilíbrio fora do eixo, $\cos\theta=g/(R\Omega^2)$?`, 60, r`$\cos\theta=10/20=\tfrac12\Rightarrow\theta=60^\circ$.`),
        asm(4, ['rolling-body'], r`Monte a aceleração do cilindro que rola sem deslizar.`, [r`$a$`, r`$=$`, r`$\dfrac{g\sin\alpha}{1+I/(mR^2)}$`], [r`$\dfrac{g\sin\alpha}{1-I/(mR^2)}$`, r`$g\cos\alpha$`], r`A inércia rotacional entra somando no denominador e reduz a aceleração.`),
      ]);
    })(),
  ],
};
