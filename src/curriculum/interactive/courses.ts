import type { ExerciseStep } from '@/types/curriculum';
import { choice, match, matrixBuild, ordering, r } from '../helpers';

/** Exercícios de montar/arrastar/associar dos cursos Espaços Métricos e Teoria de Grupos (ids ex31/ex32 por unidade). */
type D = 1 | 2 | 3 | 4 | 5 | 6 | 7;
const O = (id: string, d: D, prompt: string, items: string[], distractors: string[], explanation: string): ExerciseStep => ordering({ id, d, concepts: [], prompt, items, distractors, explanation });
const M = (id: string, d: D, prompt: string, matrix: number[][], tokens: (number | string)[], explanation: string): ExerciseStep => matrixBuild({ id, d, concepts: [], prompt, matrix, tokens, explanation });
const X = (id: string, d: D, prompt: string, pairs: [string, string][], explanation: string): ExerciseStep => match({ id, d, concepts: [], prompt, pairs, explanation });
/** A alternativa certa é escrita primeiro e movida para a posição `at`, para a resposta não ser sempre a “A”. */
const C = (id: string, d: D, prompt: string, choices: string[], explanation: string, at: number): ExerciseStep => {
  const arr = [...choices];
  const [ok] = arr.splice(0, 1);
  arr.splice(at, 0, ok!);
  return choice('pattern', { id, d, concepts: [], prompt, choices: arr, correct: at, explanation });
};

export const metricInteractive: Record<string, ExerciseStep[]> = {
  'em-bolas-1': [
    O('em-bolas-ex31', 2, 'Monte a definição da bola aberta.', [r`$B(x,r)$`, '$=$', r`$\{y\in X:$`, r`$d(x,y)<r\}$`], [r`$d(x,y)\le r\}$`, r`$d(y,y)<r\}$`], r`A bola aberta tem os pontos a distância **estritamente menor** que $r$ do centro $x$.`),
    M('em-bolas-ex32', 3, r`Os pontos $0$, $1$ e $3$ da reta, com $d(x,y)=|x-y|$. Monte a matriz $\big(d(p_i,p_j)\big)$ (linhas e colunas na ordem $0,1,3$).`, [[0, 1, 3], [1, 0, 2], [3, 2, 0]], [0, 1, 3, 1, 0, 2, 3, 2, 0, 4], r`$d(0,1)=1$, $d(0,3)=3$, $d(1,3)=2$; a diagonal é $0$ e a matriz é simétrica.`),
  ],
  'em-continuas-1': [
    O('em-continuas-ex31', 4, r`Monte a continuidade de $f:(X,d)\to(Y,d')$ em $x$ (definição $\varepsilon$–$\delta$).`, [r`$\forall\varepsilon>0\ \exists\delta>0$`, r`$d(x,y)<\delta$`, r`$\Rightarrow$`, r`$d'(f(x),f(y))<\varepsilon$`], [r`$\exists\varepsilon>0\ \forall\delta>0$`, r`$d'(x,y)<\varepsilon$`], r`Para todo erro $\varepsilon$ no destino existe uma tolerância $\delta$ na origem.`),
    X('em-continuas-ex32', 3, 'Associe cada conceito à sua caracterização.', [
      ['contínua', r`a pré-imagem de aberto é aberto`],
      ['isometria', 'preserva distâncias'],
      ['homeomorfismo', 'bijeção contínua com inversa contínua'],
    ], r`Continuidade é topológica; isometria é métrica; homeomorfismo é o “mesmo espaço” topologicamente.`),
  ],
  'em-equivalentes-1': [
    O('em-equivalentes-ex31', 4, r`Monte a equivalência de duas métricas (com constantes $m,M>0$).`, [r`$m\,d_1(x,y)$`, r`$\le d_2(x,y)\le$`, r`$M\,d_1(x,y)$`], [r`$d_1(x,y)^2$`, r`$M\,d_2(x,y)^{-1}$`], r`Duas métricas comparáveis por constantes geram a mesma topologia.`),
    X('em-equivalentes-ex32', 3, r`Associe cada métrica de $\mathbb R^2$ à sua fórmula.`, [
      [r`$d_1$`, r`$|x_1-y_1|+|x_2-y_2|$`],
      [r`$d_2$`, r`$\sqrt{(x_1-y_1)^2+(x_2-y_2)^2}$`],
      [r`$d_\infty$`, r`$\max(|x_1-y_1|,|x_2-y_2|)$`],
    ], r`Soma, raiz da soma dos quadrados e máximo: as três são equivalentes em $\mathbb R^2$.`),
  ],
  'em-fechados-1': [
    O('em-fechados-ex31', 3, 'Monte o fecho de um conjunto.', [r`$\overline{A}$`, '$=$', r`$A\cup\partial A$`], [r`$A\cap\partial A$`, r`$A\setminus\partial A$`], r`O fecho é o conjunto mais a sua fronteira.`),
    X('em-fechados-ex32', 3, 'Associe cada afirmação à sua definição equivalente.', [
      [r`$A$ é fechado`, r`$\overline A=A$`],
      [r`$A$ é aberto`, r`$X\setminus A$ é fechado`],
      [r`$\partial A$`, r`$\overline A\setminus\operatorname{int}A$`],
    ], r`Fechado = contém todos os seus pontos de aderência; aberto = complementar de fechado.`),
  ],
  'em-conexidade-1': [
    O('em-conexidade-ex31', 4, r`Monte a definição de conexo (por negação).`, [r`$X$ é conexo`, r`$\iff$`, r`não existem abertos não vazios disjuntos $U,V$`, r`com $U\cup V=X$`], [r`com $U\cap V=X$`, r`com $U\subset V$`], r`Conexo = não se parte em dois abertos disjuntos e não vazios.`),
    X('em-conexidade-ex32', 3, 'Associe cada conjunto à sua conexidade.', [
      [r`$[0,1]$`, 'conexo'],
      [r`$[0,1]\cup[2,3]$`, 'desconexo (duas componentes)'],
      [r`$\mathbb Q$`, 'totalmente desconexo'],
    ], r`Intervalos são os conexos de $\mathbb R$.`),
  ],
  'em-conexos-prop-1': [
    O('em-conexos-prop-ex31', 4, 'Monte a imagem contínua de um conexo.', [r`$f$ contínua e $X$ conexo`, r`$\Rightarrow$`, r`$f(X)$ é conexo`], [r`$f^{-1}(X)$ é conexo`, r`$\Leftarrow$`], r`A continuidade preserva a conexidade (a imagem de um conexo é conexa).`),
    C('em-conexos-prop-ex32', 3, r`Qual destes subconjuntos é **conexo**?`, [r`$\mathbb R^2\setminus\{(0,0)\}$`, r`$\mathbb R\setminus\{0\}$`, r`$\mathbb Z$`, r`$[0,1]\cup[2,3]$`], r`Tirar um ponto de $\mathbb R^2$ não o separa; tirar um ponto da reta separa em duas semirretas.`, 1),
  ],
  'em-sequencias-1': [
    O('em-sequencias-ex31', 3, 'Monte a convergência em espaço métrico.', [r`$x_n\to x$`, r`$\iff$`, r`$d(x_n,x)\to0$`], [r`$d(x_n,x_{n+1})\to0$`, r`$(x_n)$ é limitada`], r`Convergir é a distância ao limite tender a zero (e não apenas termos consecutivos se aproximarem).`),
    C('em-sequencias-ex32', 2, r`Qual sequência converge em $\mathbb R$ com $|\cdot|$?`, [r`$(1/n)$`, r`$((-1)^n)$`, r`$(n)$`, r`$(\sin n)$`], r`$1/n\to0$. As outras oscilam ou divergem.`, 2),
  ],
  'em-completos-1': [
    O('em-completos-ex31', 4, 'Monte a definição de sequência de Cauchy.', [r`$\forall\varepsilon>0\ \exists N$`, r`$m,n\ge N$`, r`$\Rightarrow$`, r`$d(x_m,x_n)<\varepsilon$`], [r`$d(x_n,x)<\varepsilon$`, r`$\exists\varepsilon>0$`], r`Cauchy: os termos ficam arbitrariamente próximos **entre si**, sem mencionar limite.`),
    X('em-completos-ex32', 3, 'Associe cada espaço à sua completude.', [
      [r`$\mathbb R$`, 'completo'],
      [r`$\mathbb Q$`, r`não completo: falta $\sqrt2$`],
      [r`$(0,1)$ com $|\cdot|$`, r`não completo: falta o $0$`],
    ], r`Em $\mathbb Q$, uma sequência de racionais que tende a $\sqrt2$ é de Cauchy sem limite em $\mathbb Q$; em $(0,1)$, $1/n$ é de Cauchy sem limite em $(0,1)$.`),
  ],
  'em-compacidade-1': [
    O('em-compacidade-ex31', 4, 'Monte a definição de compacto.', [r`$K$ é compacto`, r`$\iff$`, r`toda cobertura aberta`, r`tem subcobertura finita`], [r`tem subcobertura enumerável`, r`é limitado`], r`Compacto: de qualquer cobertura por abertos dá para escolher finitos que ainda cobrem.`),
    C('em-compacidade-ex32', 3, r`Em $\mathbb R$ com $|\cdot|$, qual é **compacto**?`, [r`$[0,1]$`, r`$(0,1)$`, r`$\mathbb R$`, r`$\mathbb Z$`], r`Em $\mathbb R^n$, compacto = fechado e limitado (Heine–Borel). Só $[0,1]$ cumpre.`, 3),
  ],
  'em-caminhos-1': [
    O('em-caminhos-ex31', 3, 'Monte a definição de caminho de $x$ a $y$.', [r`$\gamma:[0,1]\to X$ contínua`, r`$\gamma(0)=x\ \text{e}\ \gamma(1)=y$`], [r`$\gamma:X\to[0,1]$ contínua`, r`$\gamma(0)=y\ \text{e}\ \gamma(1)=x$`], r`Um caminho é uma função contínua do intervalo $[0,1]$ em $X$, com os extremos dados.`),
    X('em-caminhos-ex32', 4, 'Associe cada situação ao resultado.', [
      [r`conexo por caminhos`, r`implica conexo`],
      [r`curva do seno do topologista`, r`conexa, mas não conexa por caminhos`],
      [r`$\mathbb R^n$`, r`conexo por caminhos`],
    ], r`A volta falha: o seno do topologista é conexo sem ligar todos os pontos por caminhos.`),
  ],
};

export const groupInteractive: Record<string, ExerciseStep[]> = {
  'gr-definicao-1': [
    O('gr-definicao-ex31', 2, 'Monte o inverso de um produto.', [r`$(ab)^{-1}$`, '$=$', r`$b^{-1}a^{-1}$`], [r`$a^{-1}b^{-1}$`, r`$ab$`], r`Sapatos e meias: desfaz-se na ordem inversa.`),
    M('gr-definicao-ex32', 3, r`Monte a tabela de somas de $\mathbb Z_3$ (linha $a$, coluna $b$, entrada $a+b$), para $a,b=0,1,2$.`, [[0, 1, 2], [1, 2, 0], [2, 0, 1]], [0, 1, 2, 1, 2, 0, 2, 0, 1, 3], r`Cada linha é a anterior deslocada: $2+1=3\equiv0$, $2+2=4\equiv1$.`),
    X('gr-definicao-ex33', 3, 'Associe cada grupo ao seu elemento neutro e à operação.', [
      [r`$(\mathbb Z,+)$`, r`neutro $0$`],
      [r`$(\mathbb Q\setminus\{0\},\cdot)$`, r`neutro $1$`],
      [r`$(\mathbb Z_n,+)$`, r`neutro: a classe do $0$`],
      [r`$S_3$ com composição`, 'neutro: a permutação identidade'],
    ], r`O neutro é o elemento que não altera nada, para a operação do grupo.`),
  ],
  'gr-subgrupos-1': [
    O('gr-subgrupos-ex31', 3, 'Monte o critério do subgrupo.', [r`$H\le G$`, r`$\iff$`, r`$H\neq\varnothing$`, r`$a,b\in H\Rightarrow ab^{-1}\in H$`], [r`$a,b\in H\Rightarrow a+b\in G$`, r`$H=G$`], r`Basta não ser vazio e ser fechado por $ab^{-1}$ (em soma, por diferenças).`),
    M('gr-subgrupos-ex32', 3, r`O subgrupo $H=\{0,2\}$ de $\mathbb Z_4$. Monte sua tabela de somas (linhas e colunas $0,2$).`, [[0, 2], [2, 0]], [0, 2, 2, 0, 1, 3], r`$2+2=4\equiv0$. $H$ é fechado para a soma.`),
  ],
  'gr-ciclicos-1': [
    O('gr-ciclicos-ex31', 3, 'Monte a fórmula da ordem de $k$ em $\\mathbb Z_n$.', [r`$\operatorname{ord}(k)$`, '$=$', r`$\dfrac{n}{\gcd(n,k)}$`], [r`$\gcd(n,k)$`, r`$\dfrac{k}{\gcd(n,k)}$`], r`Os múltiplos de $k$ repetem-se após $n/\gcd(n,k)$ passos.`),
    M('gr-ciclicos-ex32', 3, r`Monte os três primeiros múltiplos de $4$ em $\mathbb Z_{12}$: $(1\cdot4,\ 2\cdot4,\ 3\cdot4)$ (linha).`, [[4, 8, 0]], [4, 8, 0, 12, 1, 6], r`$4,\ 8,\ 12\equiv0$: depois repete. A ordem de $4$ é $3$.`),
  ],
  'gr-permutacoes-1': [
    O('gr-permutacoes-ex31', 3, 'Monte a ordem de uma permutação a partir dos seus ciclos disjuntos.', [r`$\operatorname{ord}(\sigma)$`, '$=$', r`$\operatorname{mmc}$`, r`dos comprimentos dos ciclos`], ['a soma', 'o produto'], r`Cada ciclo volta ao início após seu comprimento; todos voltam juntos no mínimo múltiplo comum.`),
    M('gr-permutacoes-ex32', 3, r`Escreva $\sigma=(1\ 2\ 3)$ em duas linhas: linha de cima $1\ 2\ 3$ e linha de baixo $\sigma(1)\ \sigma(2)\ \sigma(3)$.`, [[1, 2, 3], [2, 3, 1]], [1, 2, 3, 2, 3, 1, 4], r`$1\mapsto2$, $2\mapsto3$, $3\mapsto1$.`),
  ],
  'gr-lagrange-1': [
    O('gr-lagrange-ex31', 3, 'Monte o teorema de Lagrange.', [r`$|G|$`, '$=$', r`$|H|$`, r`$\cdot\,[G:H]$`], [r`$+\,[G:H]$`, r`$/\,|H|$`], r`$G$ é dividido em $[G:H]$ classes, cada uma com $|H|$ elementos.`),
    M('gr-lagrange-ex32', 4, r`Monte as classes laterais de $H=\{0,3,6,9\}$ em $\mathbb Z_{12}$: uma classe por linha ($H$, $1+H$, $2+H$), em ordem crescente.`, [[0, 3, 6, 9], [1, 4, 7, 10], [2, 5, 8, 11]], [0, 3, 6, 9, 1, 4, 7, 10, 2, 5, 8, 11, 12, -1], r`As três classes têm $4$ elementos e particionam $\mathbb Z_{12}$.`),
  ],
  'gr-homomorfismos-1': [
    O('gr-homomorfismos-ex31', 3, 'Monte a condição de homomorfismo.', [r`$\varphi(ab)$`, '$=$', r`$\varphi(a)\varphi(b)$`], [r`$\varphi(a)+b$`, r`$\varphi(a)^{-1}$`], r`Operar antes ou depois de aplicar $\varphi$ dá o mesmo resultado.`),
    M('gr-homomorfismos-ex32', 3, r`Para $\varphi:\mathbb Z_{12}\to\mathbb Z_{12}$, $\varphi(x)=3x$, monte $(\varphi(0),\ \varphi(1),\ \varphi(2),\ \varphi(3))$ (linha).`, [[0, 3, 6, 9]], [0, 3, 6, 9, 12, 1], r`$3\cdot0,3\cdot1,3\cdot2,3\cdot3$.`),
    X('gr-homomorfismos-ex33', 3, 'Associe cada homomorfismo ao seu núcleo.', [
      [r`$n\mapsto n\bmod6$ (de $\mathbb Z$ em $\mathbb Z_6$)`, r`$6\mathbb Z$`],
      [r`$\operatorname{sgn}:S_n\to\{\pm1\}$`, r`$A_n$`],
      [r`$\det:GL_n(\mathbb R)\to\mathbb R^\times$`, r`$SL_n(\mathbb R)$`],
    ], r`Núcleo = os elementos levados ao neutro: resto $0$, sinal $+1$, determinante $1$.`),
  ],
  'gr-quociente-1': [
    O('gr-quociente-ex31', 3, r`Monte a operação em $G/N$ (com $N\lhd G$).`, [r`$(aN)(bN)$`, '$=$', r`$abN$`], [r`$aN\cap bN$`, r`$a\,b\,N^2$`], r`Multiplicam-se os representantes; a normalidade garante que não depende da escolha.`),
    M('gr-quociente-ex32', 3, r`Monte as classes de $N=\{0,3\}$ em $\mathbb Z_6$, uma por linha ($N$, $1+N$, $2+N$), em ordem crescente.`, [[0, 3], [1, 4], [2, 5]], [0, 3, 1, 4, 2, 5, 6], r`$\mathbb Z_6/\langle3\rangle$ tem $3$ elementos, e é $\cong\mathbb Z_3$.`),
  ],
  'gr-isomorfismo-1': [
    O('gr-isomorfismo-ex31', 3, 'Monte o primeiro teorema do isomorfismo.', [r`$G/\ker\varphi$`, r`$\cong$`, r`$\operatorname{im}\varphi$`], [r`$\ker\varphi$`, r`$G\times\operatorname{im}\varphi$`], r`Colando o núcleo em um ponto, sobra exatamente a imagem.`),
    M('gr-isomorfismo-ex32', 3, r`Para $\varphi(x)=3x$ em $\mathbb Z_{12}$, monte o núcleo $\ker\varphi$ em ordem crescente (linha).`, [[0, 4, 8]], [0, 4, 8, 3, 6, 9], r`$3x\equiv0\pmod{12}\iff4\mid x$: $\{0,4,8\}$, com $3$ elementos.`),
  ],
  'gr-acoes-1': [
    O('gr-acoes-ex31', 3, 'Monte a fórmula órbita–estabilizador.', [r`$|\operatorname{Orb}(x)|$`, '$=$', r`$\dfrac{|G|}{|\operatorname{Stab}(x)|}$`], [r`$|G|\cdot|\operatorname{Stab}(x)|$`, r`$\dfrac{|\operatorname{Stab}(x)|}{|G|}$`], r`Cada ponto da órbita corresponde a uma classe lateral do estabilizador.`),
    M('gr-acoes-ex32', 4, r`Para as rotações do quadrado ($C_4$) agindo nas colorações de $4$ vértices com $2$ cores, monte os pontos fixos de $e,\ r,\ r^2,\ r^3$ (linha).`, [[16, 2, 4, 2]], [16, 2, 4, 2, 8, 6], r`Identidade: $2^4=16$; $90^\circ$ e $270^\circ$: só as monocromáticas ($2$); $180^\circ$: vértices opostos iguais ($2\cdot2=4$). Média: $(16+2+4+2)/4=6$.`),
    X('gr-acoes-ex33', 3, 'Associe cada termo à sua definição.', [
      [r`$\operatorname{Orb}(x)$`, r`$\{g\cdot x:g\in G\}$`],
      [r`$\operatorname{Stab}(x)$`, r`$\{g\in G:g\cdot x=x\}$`],
      [r`$\operatorname{Fix}(g)$`, r`$\{x\in X:g\cdot x=x\}$`],
    ], r`Órbita: aonde $x$ vai; estabilizador: quem deixa $x$ parado; pontos fixos: o que $g$ deixa parado.`),
  ],
  'gr-produto-1': [
    O('gr-produto-ex31', 3, 'Monte a ordem de um elemento do produto direto.', [r`$\operatorname{ord}(g,h)$`, '$=$', r`$\operatorname{mmc}(\operatorname{ord}g,\operatorname{ord}h)$`], [r`$\operatorname{ord}g\cdot\operatorname{ord}h$`, r`$\operatorname{mdc}(\operatorname{ord}g,\operatorname{ord}h)$`], r`As duas coordenadas só voltam ao neutro juntas no mínimo múltiplo comum.`),
    M('gr-produto-ex32', 3, r`No grupo de Klein $\mathbb Z_2\times\mathbb Z_2$, monte as ordens de $(0,0),(1,0),(0,1),(1,1)$ (linha).`, [[1, 2, 2, 2]], [1, 2, 2, 2, 4, 3], r`O neutro tem ordem $1$; os outros três têm ordem $2$. Não há elemento de ordem $4$.`),
    X('gr-produto-ex33', 3, 'Associe cada produto ao veredito.', [
      [r`$\mathbb Z_2\times\mathbb Z_3$`, r`cíclico, $\cong\mathbb Z_6$`],
      [r`$\mathbb Z_2\times\mathbb Z_2$`, 'não cíclico (grupo de Klein)'],
      [r`$\mathbb Z_4\times\mathbb Z_9$`, r`cíclico, $\cong\mathbb Z_{36}$`],
    ], r`Cíclico exatamente quando os fatores têm ordens coprimas.`),
  ],
};
