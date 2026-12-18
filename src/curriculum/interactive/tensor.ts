import type { ExerciseStep } from '@/types/curriculum';
import { choice, match, matrixBuild, ordering, pm, r } from '../helpers';

/**
 * Exercícios de montar/arrastar/associar do curso Tensor Academy, um conjunto por lição.
 * Convenções (ver CLAUDE.md): F = colunas da nova base escritas na antiga; ∂_k e_j = Γ^i_{jk} e_i.
 * Cada resposta é conferida em tests/interactive-content.test.tsx.
 * Ids: <unidade>-ex31/32 (lição 1) e ex33/34 (lição 2 das unidades ta-*).
 */
type D = 1 | 2 | 3 | 4 | 5 | 6 | 7;
const O = (id: string, d: D, prompt: string, items: string[], distractors: string[], explanation: string): ExerciseStep => ordering({ id, d, concepts: [], prompt, items, distractors, explanation });
const M = (id: string, d: D, prompt: string, matrix: number[][], tokens: (number | string)[], explanation: string): ExerciseStep => matrixBuild({ id, d, concepts: [], prompt, matrix, tokens, explanation });
const X = (id: string, d: D, prompt: string, pairs: [string, string][], explanation: string): ExerciseStep => match({ id, d, concepts: [], prompt, pairs, explanation });

export const tensorInteractive: Record<string, ExerciseStep[]> = {
  /* ---------- Trilha 1: Álgebra tensorial ---------- */
  'ta-forward-1': [
    O('ta-forward-ex31', 2, 'Monte a fórmula que escreve a nova base na antiga (soma sobre $i$).', [r`$\tilde{\vec e}_j$`, '$=$', r`$\sum_i$`, r`$F^i{}_j\,\vec e_i$`], [r`$F^j{}_i\,\vec e_i$`, r`$(F^{-1})^i{}_j\,\vec e_i$`], r`Cada vetor da nova base é combinação dos antigos, com coeficientes na coluna $j$ de $F$: $\tilde{\vec e}_j=\sum_iF^i{}_j\vec e_i$.`),
    M('ta-forward-ex32', 3, r`Dadas $\tilde{\vec e}_1=\vec e_1+2\vec e_2$ e $\tilde{\vec e}_2=3\vec e_2$, monte $F$ (as **colunas** são a nova base escrita na antiga).`, [[1, 0], [2, 3]], [1, 0, 2, 3, 4, -1], r`Coluna 1: $(1,2)$; coluna 2: $(0,3)$. Logo $F=\begin{pmatrix}1&0\\2&3\end{pmatrix}$.`),
  ],
  'ta-forward-2': [
    M('ta-forward-ex33', 3, r`Com $F=\begin{pmatrix}1&1\\0&1\end{pmatrix}$ e $G=\begin{pmatrix}2&0\\0&1\end{pmatrix}$, monte o produto $FG$.`, [[2, 1], [0, 1]], [2, 1, 0, 1, 3, -1], r`Linha 1 de $F$ vezes as colunas de $G$: $(2,\,1)$; linha 2: $(0,\,1)$.`),
    X('ta-forward-ex34', 3, 'Associe cada objeto ao seu significado.', [
      [r`$F$`, 'colunas: a nova base escrita na antiga'],
      [r`$F^{-1}$`, 'colunas: a base antiga escrita na nova'],
      [r`$F^i{}_j$`, r`entrada da linha $i$, coluna $j$ de $F$`],
      [r`$\tilde v^i=(F^{-1})^i{}_jv^j$`, 'componentes do vetor na nova base'],
    ], r`$F$ constrói a nova base; $F^{-1}$ desfaz; as componentes do vetor mudam com $F^{-1}$.`),
  ],
  'ta-backward-1': [
    O('ta-backward-ex31', 2, 'Monte a regra que dá as componentes novas do vetor.', [r`$\tilde v^i$`, '$=$', r`$\sum_j$`, r`$(F^{-1})^i{}_j\,v^j$`], [r`$F^i{}_j\,v^j$`, r`$\sum_i$`], r`As componentes do vetor mudam com a **inversa**: $\tilde v^i=(F^{-1})^i{}_jv^j$.`),
    M('ta-backward-ex32', 4, r`Para $F=\begin{pmatrix}2&1\\1&1\end{pmatrix}$ (determinante $1$), monte $F^{-1}$.`, [[1, -1], [-1, 2]], [1, -1, -1, 2, 0, 3], r`Troca-se a diagonal e mudam-se os sinais da outra: $F^{-1}=\begin{pmatrix}1&-1\\-1&2\end{pmatrix}$. Confira: $FF^{-1}=I$.`),
  ],
  'ta-backward-2': [
    M('ta-backward-ex33', 5, r`Para $F=\begin{pmatrix}1&1&0\\0&1&1\\0&0&1\end{pmatrix}$, monte $F^{-1}$.`, [[1, -1, 1], [0, 1, -1], [0, 0, 1]], [1, -1, 1, 0, 1, -1, 0, 0, 1, 2, -2], r`Resolve-se $FX=I$ de baixo para cima. Confira multiplicando: $FF^{-1}=I$.`),
    O('ta-backward-ex34', 4, r`Monte a inversa de um produto de matrizes.`, [r`$(FG)^{-1}$`, '$=$', r`$G^{-1}$`, r`$F^{-1}$`], [r`$F^{-1}G^{-1}$`, r`$FG$`], r`Sapatos e meias: desfaz-se na ordem inversa. $(FG)^{-1}=G^{-1}F^{-1}$.`),
  ],
  'ta-change-of-basis-1': [
    O('ta-cob-ex31', 3, r`Monte: o mesmo vetor escrito na base antiga e na base nova (primeiro a antiga, depois a nova).`, [r`$\vec v$`, '$=$', r`$v^i\,\vec e_i$`, r`$=\,$`, r`$\tilde v^j\,\tilde{\vec e}_j$`], [r`$\tilde v^j\,\vec e_j$`, r`$v^i\,\tilde{\vec e}_i$`], r`O vetor não muda; mudam as componentes e a base ao mesmo tempo: $\vec v=v^i\vec e_i=\tilde v^j\tilde{\vec e}_j$.`),
    M('ta-cob-ex32', 4, r`$\tilde{\vec e}_1=\vec e_1$, $\tilde{\vec e}_2=\vec e_1+\vec e_2$ e $\vec v=3\vec e_1+2\vec e_2$. Monte as componentes novas $\tilde v$ (coluna).`, [[1], [2]], [1, 2, 3, -1], r`$F=\begin{pmatrix}1&1\\0&1\end{pmatrix}$, $F^{-1}=\begin{pmatrix}1&-1\\0&1\end{pmatrix}$ e $\tilde v=F^{-1}(3,2)=(1,2)$. Confira: $1\cdot\tilde{\vec e}_1+2\tilde{\vec e}_2=3\vec e_1+2\vec e_2$.`),
  ],
  'ta-change-of-basis-2': [
    O('ta-cob-ex33', 3, 'Monte a regra que recupera as componentes antigas a partir das novas.', [r`$v^i$`, '$=$', r`$\sum_j$`, r`$F^i{}_j\,\tilde v^j$`], [r`$(F^{-1})^i{}_j\,\tilde v^j$`, r`$\sum_i$`], r`Volta-se com $F$: $v^i=F^i{}_j\tilde v^j$ (a inversa de $\tilde v=F^{-1}v$).`),
    M('ta-cob-ex34', 4, r`Com $F=\begin{pmatrix}1&1\\0&1\end{pmatrix}$ e componentes novas $\tilde v=(2,1)$, monte as componentes antigas $v$ (coluna).`, [[3], [1]], [3, 1, 2, -1, 0], r`$v=F\tilde v=(2+1,\,1)=(3,1)$.`),
  ],
  'ta-covectors-1': [
    M('ta-cov-ex31', 2, r`Um covetor $\alpha$ leva $\vec e_1\mapsto2$ e $\vec e_2\mapsto-1$. Monte a matriz **linha** $(\alpha_1\ \alpha_2)$.`, [[2, -1]], [2, -1, 1, 0], r`Covetores são linhas: $\alpha_i=\alpha(\vec e_i)$, logo $(2\ \ -1)$.`),
    O('ta-cov-ex32', 3, r`Monte a avaliação de um covetor em um vetor.`, [r`$\alpha(\vec v)$`, '$=$', r`$\sum_i$`, r`$\alpha_i\,v^i$`], [r`$\alpha_i\,v_i$`, r`$\sum_j$`], r`Cada componente (embaixo) multiplica a componente do vetor (em cima): $\alpha(\vec v)=\alpha_iv^i$.`),
  ],
  'ta-covectors-2': [
    O('ta-cov-ex33', 4, 'Monte a regra de transformação das componentes de um covetor.', [r`$\tilde\alpha_j$`, '$=$', r`$\sum_i$`, r`$F^i{}_j\,\alpha_i$`], [r`$(F^{-1})^i{}_j\,\alpha_i$`, r`$\sum_j$`], r`Covetores transformam com $F$ (o contrário dos vetores): $\tilde\alpha_j=F^i{}_j\alpha_i$.`),
    M('ta-cov-ex34', 5, r`Com $F=\begin{pmatrix}1&1\\0&1\end{pmatrix}$ e $\alpha=(2\ \ 3)$, monte $\tilde\alpha$ (linha).`, [[2, 5]], [2, 5, 3, 1], r`$\tilde\alpha_1=\alpha(\tilde{\vec e}_1)=\alpha(\vec e_1)=2$ e $\tilde\alpha_2=\alpha(\vec e_1+\vec e_2)=2+3=5$.`),
  ],
  'ta-linear-maps-1': [
    M('ta-lm-ex31', 3, r`Um mapa linear $L$ tem $L(\vec e_1)=2\vec e_1+\vec e_2$ e $L(\vec e_2)=-\vec e_1+3\vec e_2$. Monte a matriz de $L$ (colunas = imagens da base).`, [[2, -1], [1, 3]], [2, -1, 1, 3, 0, 4], r`Coluna 1: $(2,1)$; coluna 2: $(-1,3)$.`),
    O('ta-lm-ex32', 3, 'Monte a aplicação de $L$ a um vetor, em componentes.', [r`$L(\vec v)$`, '$=$', r`$\sum_{i,j}$`, r`$L^i{}_j\,v^j\,\vec e_i$`], [r`$L^i{}_j\,v^i\,\vec e_j$`, r`$\sum_i$`], r`$L(v^j\vec e_j)=v^jL(\vec e_j)=v^jL^i{}_j\vec e_i$.`),
  ],
  'ta-linear-maps-2': [
    O('ta-lm-ex33', 4, r`Monte como a matriz de $L$ muda quando a base muda (convenção $\tilde L=F^{-1}LF$).`, [r`$\tilde L$`, '$=$', r`$F^{-1}$`, r`$L$`, r`$F$`], [r`$F^{T}$`, r`$LF^{-1}$`], r`Traduz-se da base nova para a antiga ($F$), aplica-se $L$ e volta-se ($F^{-1}$): $\tilde L=F^{-1}LF$.`),
    M('ta-lm-ex34', 5, r`Para $L=\begin{pmatrix}2&0\\0&3\end{pmatrix}$ e $F=\begin{pmatrix}1&1\\0&1\end{pmatrix}$, monte $\tilde L=F^{-1}LF$.`, [[2, -1], [0, 3]], [2, -1, 0, 3, 1, -2], r`$LF=\begin{pmatrix}2&2\\0&3\end{pmatrix}$ e $F^{-1}(LF)=\begin{pmatrix}2&-1\\0&3\end{pmatrix}$. Os autovalores $2$ e $3$ se mantêm.`),
  ],
  'ta-metric-1': [
    M('ta-metric-ex31', 3, r`No plano euclidiano, $\vec e_1=(1,0)$ e $\vec e_2=(1,1)$. Monte $g_{ij}=\vec e_i\cdot\vec e_j$.`, [[1, 1], [1, 2]], [1, 1, 1, 2, 0, 3], r`$g_{11}=1$, $g_{12}=g_{21}=1$, $g_{22}=2$.`),
    O('ta-metric-ex32', 3, 'Monte o quadrado do comprimento de um vetor.', [r`$|\vec v|^2$`, '$=$', r`$\sum_{i,j}$`, r`$g_{ij}\,v^iv^j$`], [r`$g_{ij}\,v^i$`, r`$\sum_i$`], r`$|\vec v|^2=g(\vec v,\vec v)=g_{ij}v^iv^j$.`),
  ],
  'ta-metric-2': [
    O('ta-metric-ex33', 4, 'Monte como a métrica muda com a base.', [r`$\tilde g$`, '$=$', r`$F^{T}$`, r`$g$`, r`$F$`], [r`$F^{-1}$`, r`$gF^{T}$`], r`$\tilde g_{jk}=g(\tilde{\vec e}_j,\tilde{\vec e}_k)=F^i{}_jF^l{}_kg_{il}$, isto é, $\tilde g=F^{T}gF$.`),
    M('ta-metric-ex34', 5, r`Com $g=I$ e $F=\begin{pmatrix}1&0\\1&1\end{pmatrix}$, monte $\tilde g=F^{T}gF$.`, [[2, 1], [1, 1]], [2, 1, 1, 1, 0, 3], r`$F^{T}F=\begin{pmatrix}1&1\\0&1\end{pmatrix}\begin{pmatrix}1&0\\1&1\end{pmatrix}=\begin{pmatrix}2&1\\1&1\end{pmatrix}$. Os vetores da nova base não são ortogonais.`),
  ],
  'ta-bilinear-1': [
    M('ta-bil-ex31', 3, r`$B(\vec x,\vec y)=x^1y^1+2x^1y^2-x^2y^2$. Monte $B_{ij}=B(\vec e_i,\vec e_j)$.`, [[1, 2], [0, -1]], [1, 2, 0, -1, 3, 4], r`$B_{11}=1$, $B_{12}=2$, $B_{21}=0$ (não há termo $x^2y^1$), $B_{22}=-1$.`),
    O('ta-bil-ex32', 3, 'Monte a avaliação de uma forma bilinear em dois vetores.', [r`$B(\vec u,\vec v)$`, '$=$', r`$\sum_{i,j}$`, r`$B_{ij}\,u^iv^j$`], [r`$B^{ij}\,u^iv^j$`, r`$\sum_i$`], r`A forma é linear em cada entrada: $B(u^i\vec e_i,v^j\vec e_j)=u^iv^jB_{ij}$.`),
  ],
  'ta-bilinear-2': [
    O('ta-bil-ex33', 4, 'Monte a troca de base de uma forma bilinear.', [r`$\tilde B$`, '$=$', r`$F^{T}$`, r`$B$`, r`$F$`], [r`$F^{-1}BF$`, r`$FBF^{T}$`], r`$\tilde B_{jk}=B(\tilde{\vec e}_j,\tilde{\vec e}_k)=F^i{}_jF^l{}_kB_{il}$, isto é, $\tilde B=F^{T}BF$ (diferente de $F^{-1}LF$ dos mapas lineares).`),
    M('ta-bil-ex34', 5, r`Com $B=\begin{pmatrix}1&2\\0&-1\end{pmatrix}$ e $F=\begin{pmatrix}1&1\\0&1\end{pmatrix}$, monte $\tilde B=F^{T}BF$.`, [[1, 3], [1, 2]], [1, 3, 1, 2, 0, -1], r`$\tilde B_{12}=B(\vec e_1,\vec e_1+\vec e_2)=1+2=3$; $\tilde B_{21}=B(\vec e_1+\vec e_2,\vec e_1)=1+0=1$; $\tilde B_{22}=1+2+0-1=2$.`),
  ],
  'ta-pairs-1': [
    M('ta-pairs-ex31', 3, r`Para $\vec v=(2,1)$ e $\alpha=(3\ \ -1)$, monte as componentes $(\vec v\otimes\alpha)^i{}_j=v^i\alpha_j$.`, [[6, -2], [3, -1]], [6, -2, 3, -1, 1, 2], r`Linha $i$ = $v^i\cdot\alpha$: $2\cdot(3,-1)$ e $1\cdot(3,-1)$.`),
    O('ta-pairs-ex32', 3, r`Monte a definição das componentes de $\vec v\otimes\alpha$.`, [r`$(\vec v\otimes\alpha)^i{}_j$`, '$=$', r`$v^i\alpha_j$`], [r`$v_i\alpha^j$`, r`$v^j\alpha_i$`], r`O índice de cima vem do vetor e o de baixo, do covetor.`),
  ],
  'ta-pairs-2': [
    M('ta-pairs-ex33', 4, r`Para $\vec v=(1,2)$ e $\alpha=(2\ \ 1)$, monte $v^i\alpha_j$. (Tem posto $1$ e traço $\alpha(\vec v)$.)`, [[2, 1], [4, 2]], [2, 1, 4, 2, 0, 3], r`Linhas: $1\cdot(2,1)$ e $2\cdot(2,1)$. Traço $=2+2=4=\alpha(\vec v)=2\cdot1+1\cdot2$.`),
    O('ta-pairs-ex34', 4, 'Monte a relação entre traço e avaliação.', [r`$\operatorname{tr}(\vec v\otimes\alpha)$`, '$=$', r`$\alpha(\vec v)$`], [r`$\alpha\otimes\vec v$`, '$0$'], r`$\operatorname{tr}(v^i\alpha_j)=v^i\alpha_i=\alpha(\vec v)$.`),
  ],
  'ta-tensor-product-1': [
    M('ta-tp-ex31', 3, r`Para $\vec u=(1,2)$ e $\vec v=(3,-1)$, monte $(\vec u\otimes\vec v)^{ij}=u^iv^j$.`, [[3, -1], [6, -2]], [3, -1, 6, -2, 1, 2], r`Linha 1: $1\cdot(3,-1)$; linha 2: $2\cdot(3,-1)$.`),
    O('ta-tp-ex32', 2, 'Monte a definição das componentes do produto tensorial.', [r`$(\vec u\otimes\vec v)^{ij}$`, '$=$', r`$u^iv^j$`], [r`$u^j+v^i$`, r`$u^iv^i$`], r`Multiplicam-se as componentes, e os índices ficam em lista: $(i,j)$.`),
  ],
  'ta-tensor-product-2': [
    M('ta-tp-ex33', 4, r`Para $\vec u=(1,2)$ e $\vec v=(3,-1)$, monte $(\vec v\otimes\vec u)^{ij}=v^iu^j$.`, [[3, 6], [-1, -2]], [3, 6, -1, -2, 1, 2], r`Linhas: $3\cdot(1,2)$ e $-1\cdot(1,2)$. É a transposta de $\vec u\otimes\vec v$.`),
    O('ta-tp-ex34', 4, 'Monte a relação entre as duas ordens do produto.', [r`$(\vec v\otimes\vec u)^{ij}$`, '$=$', r`$(\vec u\otimes\vec v)^{ji}$`], [r`$(\vec u\otimes\vec v)^{ij}$`, r`$-(\vec u\otimes\vec v)^{ij}$`], r`$v^iu^j=u^jv^i=(\vec u\otimes\vec v)^{ji}$: o produto tensorial **não** comuta.`),
  ],
  'ta-kronecker-1': [
    M('ta-kr-ex31', 4, r`Monte $A\otimes B$ para $A=(1\ \ 2)$ e $B=\begin{pmatrix}1&1\\0&1\end{pmatrix}$ (blocos $a_{1k}B$ lado a lado).`, [[1, 1, 2, 2], [0, 1, 0, 2]], [1, 1, 2, 2, 0, 1, 0, 2, 3, -1], r`Bloco 1: $1\cdot B$; bloco 2: $2\cdot B$.`),
    O('ta-kr-ex32', 3, 'Monte a definição do produto de Kronecker.', [r`$A\otimes B$`, '$=$', r`$\begin{pmatrix}a_{11}B&a_{12}B\\a_{21}B&a_{22}B\end{pmatrix}$`], [r`$\begin{pmatrix}a_{11}B&a_{21}B\\a_{12}B&a_{22}B\end{pmatrix}$`, '$A+B$'], r`Cada entrada $a_{ij}$ de $A$ é substituída pelo bloco $a_{ij}B$.`),
  ],
  'ta-kronecker-2': [
    M('ta-kr-ex33', 5, r`Monte $A\otimes B$ para $A=\begin{pmatrix}1&0\\0&2\end{pmatrix}$ e $B=(1\ \ 1)$.`, [[1, 1, 0, 0], [0, 0, 2, 2]], [1, 1, 0, 0, 0, 0, 2, 2, 3], r`Blocos: $\begin{pmatrix}1\cdot B&0\cdot B\\0\cdot B&2\cdot B\end{pmatrix}$.`),
    O('ta-kr-ex34', 3, r`Monte a dimensão do produto tensorial de $\mathbb R^m$ e $\mathbb R^n$.`, [r`$\dim(\mathbb R^m\otimes\mathbb R^n)$`, '$=$', r`$m\,n$`], [r`$m+n$`, r`$m^n$`], r`Há uma base $\vec e_i\otimes\vec f_j$ para cada par $(i,j)$: $m\cdot n$ elementos.`),
  ],
  'ta-tensor-spaces-1': [
    O('ta-ts-ex31', 2, r`Monte a dimensão de $V\otimes W$.`, [r`$\dim(V\otimes W)$`, '$=$', r`$\dim V\cdot\dim W$`], [r`$\dim V+\dim W$`, r`$\dim V^{\dim W}$`], r`Os produtos $\vec e_i\otimes\vec f_j$ formam uma base.`),
    M('ta-ts-ex32', 3, r`$T=\vec e_1\otimes\vec e_2+2\,\vec e_2\otimes\vec e_1$. Monte $T^{ij}$.`, [[0, 1], [2, 0]], [0, 1, 2, 0, 3, -1], r`O coeficiente de $\vec e_i\otimes\vec e_j$ é $T^{ij}$: $T^{12}=1$, $T^{21}=2$.`),
  ],
  'ta-tensor-spaces-2': [
    M('ta-ts-ex33', 4, r`Para $\vec u=(2,1)$ e $\vec v=(1,2)$, monte o tensor puro $\vec u\otimes\vec v$.`, [[2, 4], [1, 2]], [2, 4, 1, 2, 0, 3], r`Linhas $2\cdot(1,2)$ e $1\cdot(1,2)$; o determinante é $0$ (posto $1$).`),
    choice('pattern', { id: 'ta-ts-ex34', d: 4, concepts: [], prompt: r`Qual destas matrizes $2\times2$ é um tensor **puro** $\vec u\otimes\vec v$ (posto $1$)?`, choices: [pm([[1, 2], [3, 4]]), pm([[1, 0], [0, 1]]), pm([[1, 2], [2, 4]]), pm([[0, 1], [1, 0]])].map((m) => '$' + m + '$'), correct: 2, explanation: r`Só a primeira tem determinante $1\cdot4-2\cdot2=0$ (linhas proporcionais). As outras têm posto $2$.` }),
  ],
  'ta-raise-lower-1': [
    M('ta-rl-ex31', 3, r`Com $g=\begin{pmatrix}2&1\\1&1\end{pmatrix}$ e $\vec v=(1,2)$, monte as componentes de $v_i=g_{ij}v^j$ (linha).`, [[4, 3]], [4, 3, 2, 1, 5], r`$v_1=2\cdot1+1\cdot2=4$ e $v_2=1\cdot1+1\cdot2=3$.`),
    O('ta-rl-ex32', 3, 'Monte a descida de um índice.', [r`$v_i$`, '$=$', r`$\sum_j$`, r`$g_{ij}\,v^j$`], [r`$g^{ij}\,v^j$`, r`$\sum_i$`], r`A métrica $g_{ij}$ (índices embaixo) baixa o índice.`),
  ],
  'ta-raise-lower-2': [
    M('ta-rl-ex33', 5, r`Com $g=\begin{pmatrix}2&1\\1&1\end{pmatrix}$ (e $g^{-1}=\begin{pmatrix}1&-1\\-1&2\end{pmatrix}$) e $\alpha=(4\ \ 3)$, monte $\alpha^i=g^{ij}\alpha_j$ (coluna).`, [[1], [2]], [1, 2, 3, -1, 4], r`$\alpha^1=1\cdot4-1\cdot3=1$ e $\alpha^2=-1\cdot4+2\cdot3=2$.`),
    O('ta-rl-ex34', 3, 'Monte a subida de um índice.', [r`$\alpha^i$`, '$=$', r`$\sum_j$`, r`$g^{ij}\,\alpha_j$`], [r`$g_{ij}\,\alpha_j$`, r`$\sum_i$`], r`A inversa da métrica, $g^{ij}$, sobe o índice.`),
  ],
  'ta-flat-1': [
    X('ta-flat-ex31', 3, 'Associe cada operador musical ao que ele faz.', [
      [r`$\flat$ (flat)`, 'baixa o índice: vetor → covetor'],
      [r`$\sharp$ (sharp)`, 'sobe o índice: covetor → vetor'],
      [r`$\vec v^\flat$`, r`o covetor $g(\vec v,\cdot)$`],
    ], r`$\flat$ usa $g_{ij}$; $\sharp$ usa $g^{ij}$.`),
    M('ta-flat-ex32', 3, r`Com $g=\begin{pmatrix}1&0\\0&4\end{pmatrix}$ e $\vec v=(3,1)$, monte $\vec v^\flat$ (linha).`, [[3, 4]], [3, 4, 1, 0, 12], r`$v_1=1\cdot3=3$ e $v_2=4\cdot1=4$.`),
  ],
  'ta-flat-2': [
    M('ta-flat-ex33', 5, r`Com $\vec v=(2,1)$ e $g=\begin{pmatrix}1&0\\0&3\end{pmatrix}$, monte $\vec v^\flat$ (linha). (Com outra métrica o resultado muda.)`, [[2, 3]], [2, 3, 1, 6, 0], r`$v_1=2$ e $v_2=3\cdot1=3$. Com $g=\operatorname{diag}(1,2)$ seria $(2,2)$.`),
    O('ta-flat-ex34', 3, 'Monte: subir depois de descer devolve o vetor.', [r`$(\vec v^\flat)^\sharp$`, '$=$', r`$\vec v$`], [r`$(\vec v^\sharp)^\flat$`, '$0$'], r`$g^{ij}g_{jk}v^k=v^i$.`),
  ],

  /* ---------- Trilhas 2–9: cálculo, formas, integração ---------- */
  'mv-review-1': [
    O('mv-ex31', 3, 'Monte a definição da derivada parcial em $x$.', [r`$\dfrac{\partial f}{\partial x}$`, '$=$', r`$\displaystyle\lim_{h\to0}$`, r`$\dfrac{f(x+h,y)-f(x,y)}{h}$`], [r`$\dfrac{f(x,y+h)-f(x,y)}{h}$`, r`$\displaystyle\lim_{h\to\infty}$`], r`Varia-se só $x$ e mantém-se $y$ fixo.`),
    M('mv-ex32', 3, r`Para $f(x,y)=x^2y$ em $(1,2)$, monte $\left(\dfrac{\partial f}{\partial x},\ \dfrac{\partial f}{\partial y}\right)$.`, [[4, 1]], [4, 1, 2, 0, 3], r`$\partial_xf=2xy=4$ e $\partial_yf=x^2=1$.`),
  ],
  'coord-cartesian-polar-1': [
    O('coord-ex31', 3, 'Monte a relação entre a tangente do ângulo e as coordenadas cartesianas ($x\\ne0$).', [r`$\tan\theta$`, '$=$', r`$\dfrac{y}{x}$`], [r`$\dfrac{x}{y}$`, r`$\dfrac{r}{x}$`], r`$y/x=(r\sin\theta)/(r\cos\theta)=\tan\theta$.`),
    M('coord-ex32', 2, r`Para $r=2$ e $\theta=\pi$, monte $(x,y)=(r\cos\theta,\ r\sin\theta)$.`, [[-2, 0]], [-2, 0, 2, 1, -1], r`$\cos\pi=-1$ e $\sin\pi=0$: $(-2,0)$.`),
  ],
  'jacobian-1': [
    O('jac-ex31', 3, r`Monte as entradas da matriz $F$ ao passar de $(x,y)$ para $(r,\theta)$.`, [r`$F^i{}_j$`, '$=$', r`$\dfrac{\partial x^i}{\partial\tilde x^j}$`], [r`$\dfrac{\partial\tilde x^j}{\partial x^i}$`, r`$\dfrac{\partial x^j}{\partial\tilde x^i}$`], r`Coluna $j$ = como a coordenada antiga $x^i$ varia quando se varia a nova $\tilde x^j$.`),
    M('jac-ex32', 4, r`Em polares, $F=\begin{pmatrix}\cos\theta&-r\sin\theta\\\sin\theta&r\cos\theta\end{pmatrix}$. Monte $F$ em $r=2$, $\theta=\pi/2$.`, [[0, -2], [1, 0]], [0, -2, 1, 0, 2, -1], r`$\cos\frac\pi2=0$, $\sin\frac\pi2=1$: $\begin{pmatrix}0&-2\\1&0\end{pmatrix}$.`),
  ],
  'deriv-are-vectors-1': [
    O('dvec-ex31', 3, 'Monte a ação de um vetor sobre uma função.', [r`$\vec v[f]$`, '$=$', r`$\sum_i$`, r`$v^i\,\dfrac{\partial f}{\partial x^i}$`], [r`$v_i\,\dfrac{\partial f}{\partial x_i}$`, r`$\sum_j$`], r`A derivada direcional: soma das componentes vezes as derivadas parciais.`),
    M('dvec-ex32', 3, r`Para $f=x^2+3y$ em $(2,1)$, monte $(\partial_xf,\ \partial_yf)$.`, [[4, 3]], [4, 3, 2, 1, 6], r`$\partial_xf=2x=4$ e $\partial_yf=3$.`),
  ],
  'deriv-transform-contravariance-1': [
    O('dtr-ex31', 4, 'Monte a regra da cadeia como troca de base.', [r`$\dfrac{\partial}{\partial\tilde x^j}$`, '$=$', r`$\sum_i$`, r`$\dfrac{\partial x^i}{\partial\tilde x^j}\,\dfrac{\partial}{\partial x^i}$`], [r`$\dfrac{\partial\tilde x^j}{\partial x^i}\,\dfrac{\partial}{\partial x^i}$`, r`$\sum_j$`], r`$\tilde\partial_j=F^i{}_j\partial_i$: os operadores $\partial_i$ transformam como vetores da base.`),
    M('dtr-ex32', 4, r`Em polares com $r=3$ e $\theta=0$, escreva $\partial_\theta=-r\sin\theta\,\partial_x+r\cos\theta\,\partial_y$. Monte as componentes (coluna).`, [[0], [3]], [0, 3, 1, -3], r`$-3\sin0=0$ e $3\cos0=3$.`),
  ],
  'forms-are-covectors-1': [
    O('form-ex31', 3, r`Monte a ação de $dx^i$ sobre a base de derivadas.`, [r`$dx^i(\partial_j)$`, '$=$', r`$\delta^i{}_j$`], ['$0$', r`$\partial_i\,x^j$`], r`$dx^i(\partial_j)=\partial_jx^i$, que vale $1$ se $i=j$ e $0$ caso contrário.`),
    M('form-ex32', 4, r`Para $f=xy+y^2$ em $(1,2)$, monte $df=(\partial_xf\ \ \partial_yf)$ (linha).`, [[2, 5]], [2, 5, 1, 3, 4], r`$\partial_xf=y=2$ e $\partial_yf=x+2y=5$.`),
  ],
  'covfield-components-1': [
    O('cfc-ex31', 3, 'Monte a expansão de uma 1-forma em componentes.', [r`$\alpha$`, '$=$', r`$\alpha_i\,dx^i$`], [r`$\alpha^i\,dx_i$`, r`$\alpha_i\,\partial_i$`], r`Os $dx^i$ formam a base dos covetores; as componentes ficam embaixo.`),
    M('cfc-ex32', 3, r`Para $\alpha=x\,dx+y\,dy$ em $(3,-1)$, monte $(\alpha_1\ \ \alpha_2)$ (linha).`, [[3, -1]], [3, -1, 1, 0, 2], r`$\alpha_1=x=3$ e $\alpha_2=y=-1$.`),
  ],
  'covfield-covariance-1': [
    O('cfv-ex31', 4, 'Monte a regra de transformação das componentes de uma 1-forma.', [r`$\tilde\alpha_j$`, '$=$', r`$\sum_i$`, r`$\dfrac{\partial x^i}{\partial\tilde x^j}\,\alpha_i$`], [r`$\dfrac{\partial\tilde x^j}{\partial x^i}\,\alpha_i$`, r`$\sum_j$`], r`Mesma regra de $\tilde\alpha_j=F^i{}_j\alpha_i$, com $F^i{}_j=\partial x^i/\partial\tilde x^j$.`),
    M('cfv-ex32', 5, r`A 1-forma $\alpha=x\,dx+y\,dy$ vale $r\,dr$ em polares. Monte $(\alpha_r\ \ \alpha_\theta)$ em $r=2$ (linha).`, [[2, 0]], [2, 0, 1, -2, 4], r`$\alpha=r\,dr$: $\alpha_r=r=2$ e $\alpha_\theta=0$. (Confira: $\alpha_\theta=x(-r\sin\theta)+y(r\cos\theta)=0$.)`),
  ],
  'integration-forms-1': [
    O('int-ex31', 4, 'Monte a integral de uma 1-forma ao longo de uma curva.', [r`$\displaystyle\int_\gamma\alpha$`, '$=$', r`$\displaystyle\int_a^b$`, r`$\alpha_i(\gamma(t))\,\dot\gamma^i(t)\,dt$`], [r`$\alpha^i\,\dot\gamma_i\,dt$`, r`$\displaystyle\int_a^b dt$`], r`Avalia-se $\alpha$ na velocidade $\dot\gamma$ e soma-se ao longo de $t$.`),
    M('int-ex32', 3, r`Para $\gamma(t)=(t,\,t^2)$, monte a velocidade $\dot\gamma$ em $t=1$ (coluna).`, [[1], [2]], [1, 2, 0, -1, 3], r`$\dot\gamma=(1,\,2t)=(1,2)$.`),
  ],
  'integration-forms-examples-1': [
    O('intx-ex31', 4, r`Monte a forma $x\,dy-y\,dx$ em coordenadas polares.`, [r`$x\,dy-y\,dx$`, '$=$', r`$r^2\,d\theta$`], [r`$r\,d\theta$`, r`$r^2\,dr$`], r`Com $x=r\cos\theta$, $y=r\sin\theta$: $x\,dy-y\,dx=r^2\,d\theta$.`),
    M('intx-ex32', 3, r`Para o círculo $\gamma(t)=(\cos t,\sin t)$, monte a velocidade em $t=0$ (coluna).`, [[0], [1]], [0, 1, -1, 2, 3], r`$\dot\gamma=(-\sin t,\cos t)=(0,1)$ em $t=0$.`),
  ],

  /* ---------- Trilhas 10–12: métrica e gradiente ---------- */
  'metric-flat-arclength-1': [
    O('mflat-ex31', 3, 'Monte o comprimento de uma curva.', [r`$L$`, '$=$', r`$\displaystyle\int_a^b$`, r`$\sqrt{g_{ij}\,\dot x^i\dot x^j}\;dt$`], [r`$g_{ij}\,\dot x^i\dot x^j\,dt$`, r`$\displaystyle\int_a^b dt$`], r`O comprimento acumula $|\dot x|=\sqrt{g(\dot x,\dot x)}$.`),
    M('mflat-ex32', 3, r`Em polares, $g=\operatorname{diag}(1,r^2)$. Monte $g$ em $r=3$.`, [[1, 0], [0, 9]], [1, 0, 0, 9, 3, -1], r`$g_{rr}=1$ e $g_{\theta\theta}=r^2=9$.`),
  ],
  'metric-curved-arclength-1': [
    O('mcurv-ex31', 3, r`Monte $ds^2$ na esfera de raio $1$ ($\theta$ = colatitude).`, [r`$ds^2$`, '$=$', r`$d\theta^2$`, r`$+\sin^2\theta\,d\varphi^2$`], [r`$+\cos^2\theta\,d\varphi^2$`, r`$+d\varphi^2$`], r`Os paralelos encolhem com $\sin\theta$.`),
    M('mcurv-ex32', 4, r`Na esfera unitária, $g=\operatorname{diag}(1,\sin^2\theta)$. Monte $g$ em $\theta=\pi/6$.`, [[1, 0], [0, 0.25]], [1, 0, 0, '1/4', 2, -1], r`$\sin\frac\pi6=\frac12$, então $\sin^2=\frac14$.`),
  ],
  'gradient-vs-d-1': [
    X('grad-ex31', 3, 'Associe cada objeto à sua natureza.', [
      [r`$df$`, r`covetor, componentes $\partial_if$`],
      [r`$\nabla f$`, r`vetor, componentes $g^{ij}\partial_jf$`],
      [r`$\vec v[f]$`, r`derivada direcional $df(\vec v)$`],
    ], r`$df$ não depende da métrica; $\nabla f=(df)^\sharp$ depende.`),
    M('grad-ex32', 5, r`Com $g=\operatorname{diag}(1,4)$ e $df=(2\ \ 4)$, monte $\nabla f=g^{-1}df$ (coluna).`, [[2], [1]], [2, 1, 4, 8, 0], r`$g^{-1}=\operatorname{diag}(1,\tfrac14)$: $(2,\ 4/4)=(2,1)$.`),
  ],
  'gradient-explained-1': [
    O('gradx-ex31', 4, 'Monte as componentes do gradiente.', [r`$(\nabla f)^i$`, '$=$', r`$\sum_j$`, r`$g^{ij}\,\partial_jf$`], [r`$g_{ij}\,\partial_jf$`, r`$\sum_i$`], r`Sobe-se o índice da diferencial com $g^{ij}$.`),
    M('gradx-ex32', 4, r`Em polares ($g=\operatorname{diag}(1,r^2)$), $f=r^2$. Monte $\nabla f$ em $r=3$ (coluna).`, [[6], [0]], [6, 0, 3, 9, 2], r`$df=(2r\ \ 0)=(6\ \ 0)$ e $g^{rr}=1$: $\nabla f=(6,0)$.`),
  ],

  /* ---------- Trilhas 13–17: conexão e derivada covariante ---------- */
  'geodesics-christoffel-1': [
    O('geo-ex31', 4, r`Monte a derivada da base de coordenadas (convenção do curso: $\partial_k\vec e_j=\Gamma^i{}_{jk}\vec e_i$ em superfícies planas ou, na tangente, o mesmo).`, [r`$\partial_k\vec e_j$`, '$=$', r`$\sum_i$`, r`$\Gamma^i{}_{jk}\,\vec e_i$`], [r`$\Gamma^k{}_{ij}\,\vec e_i$`, r`$\sum_k$`], r`Os símbolos de Christoffel são as componentes da derivada da base na própria base.`),
    M('geo-ex32', 4, r`Em polares, $\Gamma^r{}_{\theta\theta}=-r$ e os outros $\Gamma^r{}_{jk}$ são nulos. Monte $\Gamma^r{}_{jk}$ (linhas $j$, colunas $k$) em $r=2$.`, [[0, 0], [0, -2]], [0, 0, 0, -2, 2, 1], r`Só a entrada $(\theta,\theta)$ é não nula: $-r=-2$.`),
  ],
  'geodesic-examples-1': [
    O('geox-ex31', 4, 'Monte a equação da geodésica.', [r`$\ddot x^i$`, r`$+\Gamma^i{}_{jk}\dot x^j\dot x^k$`, '$=$', '$0$'], [r`$+\Gamma^i{}_{jk}\ddot x^j\dot x^k$`, r`$-\Gamma^i{}_{jk}\dot x^j\dot x^k$`], r`A aceleração coordenada é corrigida pelo termo de Christoffel; o total é nulo.`),
    X('geox-ex32', 3, 'Associe cada superfície às suas geodésicas.', [
      ['plano', 'retas'],
      ['esfera', 'círculos máximos'],
      ['cilindro', 'hélices (incluindo retas e círculos)'],
    ], r`Plano: retas. Esfera: círculos máximos. Cilindro: planificando, retas viram hélices.`),
  ],
  'covd-flat-1': [
    O('cdf-ex31', 4, 'Monte a derivada covariante de um vetor.', [r`$\nabla_jv^i$`, '$=$', r`$\partial_jv^i$`, r`$+\Gamma^i{}_{jk}v^k$`], [r`$-\Gamma^i{}_{jk}v^k$`, r`$+\Gamma^k{}_{ij}v^k$`], r`Derivam-se as componentes **e** a base: $\partial_j\vec v=(\partial_jv^i+\Gamma^i{}_{jk}v^k)\vec e_i$.`),
    M('cdf-ex32', 3, r`Em coordenadas cartesianas ($\Gamma=0$), $\vec v=(x^2,\,xy)$. Monte $\nabla_x\vec v=\partial_x\vec v$ em $(1,3)$ (coluna).`, [[2], [3]], [2, 3, 1, 0, 6], r`$\partial_x(x^2,xy)=(2x,\ y)=(2,3)$.`),
  ],
  'covd-components-1': [
    O('cdc-ex31', 4, 'Monte a derivada covariante de um covetor.', [r`$\nabla_j\alpha_i$`, '$=$', r`$\partial_j\alpha_i$`, r`$-\Gamma^k{}_{ij}\,\alpha_k$`], [r`$+\Gamma^k{}_{ij}\,\alpha_k$`, r`$-\Gamma^i{}_{jk}\,\alpha_k$`], r`Covetores têm sinal **menos** (o oposto dos vetores).`),
    M('cdc-ex32', 4, r`Em polares ($r=2$), $\Gamma^\theta{}_{r\theta}=\Gamma^\theta{}_{\theta r}=\tfrac1r$ e os demais $\Gamma^\theta{}_{jk}$ são nulos. Monte $\Gamma^\theta{}_{jk}$.`, [[0, 0.5], [0.5, 0]], [0, '1/2', '1/2', 0, 2, 1], r`$\tfrac1r=\tfrac12$ nas posições $(r,\theta)$ e $(\theta,r)$.`),
  ],
  'covd-parallel-transport-1': [
    O('ptr-ex31', 4, 'Monte a derivada covariante de $v^i$ ao longo da curva.', [r`$\dfrac{Dv^i}{dt}$`, '$=$', r`$\dot v^i$`, r`$+\Gamma^i{}_{jk}\dot x^jv^k$`], [r`$-\Gamma^i{}_{jk}\dot x^jv^k$`, r`$+\Gamma^k{}_{ij}\dot x^jv^k$`], r`Transporte paralelo é $\dfrac{Dv^i}{dt}=0$.`),
    M('ptr-ex32', 3, r`No plano, em coordenadas cartesianas ($\Gamma=0$), transportar paralelamente $\vec v=(1,2)$ por qualquer caminho deixa as componentes iguais. Monte o resultado (coluna).`, [[1], [2]], [1, 2, 0, -1, 3], r`Com $\Gamma=0$, $\dot v^i=0$: as componentes não mudam.`),
  ],
  'covd-geodesics-1': [
    O('cgeo-ex31', 3, 'Monte a equação da geodésica de forma covariante.', [r`$\nabla_{\dot\gamma}\dot\gamma$`, '$=$', '$0$'], [r`$\nabla_{\gamma}\dot\gamma$`, r`$\dot\gamma$`], r`A velocidade é transportada paralelamente: a aceleração covariante é nula.`),
    X('cgeo-ex32', 3, 'Associe cada condição ao seu significado.', [
      [r`$\nabla_{\dot\gamma}\dot\gamma=0$`, 'geodésica'],
      [r`$\dfrac{Dv}{dt}=0$`, r`transporte paralelo de $v$`],
      [r`$\Gamma=0$ (cartesianas)`, 'derivada covariante = parcial'],
    ], r`Geodésica = autotransporte paralelo da velocidade.`),
  ],
  'levi-civita-1': [
    O('lc-ex31', 5, 'Monte o símbolo de Christoffel de Levi-Civita.', [r`$\Gamma^i{}_{jk}$`, '$=$', r`$\tfrac12\,g^{il}$`, r`$(\partial_jg_{lk}+\partial_kg_{lj}-\partial_lg_{jk})$`], [r`$\tfrac12\,g_{il}$`, r`$(\partial_jg_{lk}+\partial_kg_{lj}+\partial_lg_{jk})$`], r`Só a métrica entra; o sinal do último termo é $-$.`),
    M('lc-ex32', 5, r`Para $g=\operatorname{diag}(1,r^2)$ em $r=2$, monte $\Gamma^\theta{}_{jk}$ pela fórmula de Levi-Civita.`, [[0, 0.5], [0.5, 0]], [0, '1/2', '1/2', 0, 2, 1], r`$\Gamma^\theta{}_{r\theta}=\tfrac12g^{\theta\theta}\partial_rg_{\theta\theta}=\tfrac12\cdot\tfrac1{r^2}\cdot2r=\tfrac1r=\tfrac12$; os outros são $0$.`),
  ],

  /* ---------- Trilhas 18–20: Lie, torção, Riemann, Ricci ---------- */
  'lie-bracket-1': [
    O('lie-ex31', 5, 'Monte as componentes do colchete de Lie.', [r`$[X,Y]^i$`, '$=$', r`$X^j\partial_jY^i$`, r`$-\,Y^j\partial_jX^i$`], [r`$+\,Y^j\partial_jX^i$`, r`$-\,X^i\partial_jY^j$`], r`$[X,Y]f=X(Yf)-Y(Xf)$: as derivadas segundas se cancelam.`),
    M('lie-ex32', 4, r`Para $X=\partial_x=(1,0)$ e $Y=x\,\partial_y=(0,x)$, monte $[X,Y]$ (coluna).`, [[0], [1]], [0, 1, 2, -1], r`$X^j\partial_jY=\partial_x(0,x)=(0,1)$ e $Y^j\partial_jX=0$. Assim $[\partial_x,x\partial_y]=\partial_y$.`),
  ],
  'flow-1': [
    O('flow-ex31', 4, 'Monte a equação que define o fluxo.', [r`$\dfrac{d}{dt}\varphi_t(p)$`, '$=$', r`$X(\varphi_t(p))$`], [r`$\varphi_t(X(p))$`, r`$X(p)$`], r`O ponto se move com velocidade igual ao campo **onde ele está agora**.`),
    M('flow-ex32', 3, r`Para o campo constante $X=(1,2)$, monte $\varphi_3(0,0)$ (coluna).`, [[3], [6]], [3, 6, 1, 2, 0], r`$\varphi_t(p)=p+t\,(1,2)$; em $t=3$: $(3,6)$.`),
  ],
  'torsion-1': [
    O('tor-ex31', 4, 'Monte a torção em componentes.', [r`$T^i{}_{jk}$`, '$=$', r`$\Gamma^i{}_{jk}$`, r`$-\Gamma^i{}_{kj}$`], [r`$+\Gamma^i{}_{kj}$`, r`$-\Gamma^k{}_{ij}$`], r`É a parte **antissimétrica** de $\Gamma$ nos índices de baixo.`),
    M('tor-ex32', 4, r`Se $\Gamma^1{}_{jk}=\begin{pmatrix}0&1\\0&0\end{pmatrix}$, monte $T^1{}_{jk}=\Gamma^1{}_{jk}-\Gamma^1{}_{kj}$.`, [[0, 1], [-1, 0]], [0, 1, -1, 0, 2], r`$T_{12}=1-0=1$ e $T_{21}=0-1=-1$; a matriz é antissimétrica.`),
  ],
  'riemann-meaning-1': [
    O('rmean-ex31', 5, 'Monte o tensor de curvatura de Riemann.', [r`$R(\vec u,\vec v)\vec w$`, '$=$', r`$\nabla_{\vec u}\nabla_{\vec v}\vec w-\nabla_{\vec v}\nabla_{\vec u}\vec w$`, r`$-\nabla_{[\vec u,\vec v]}\vec w$`], [r`$+\nabla_{[\vec u,\vec v]}\vec w$`, r`$-\nabla_{\vec u}\nabla_{\vec u}\vec w$`], r`Mede o quanto derivar em ordens diferentes dá resultados diferentes, descontada a não comutação dos campos.`),
    X('rmean-ex32', 3, 'Associe cada superfície à sua curvatura.', [
      ['plano', 'curvatura nula'],
      ['esfera', 'curvatura gaussiana positiva'],
      ['sela', 'curvatura gaussiana negativa'],
    ], r`Triângulos: soma dos ângulos $=\pi$ (plano), $>\pi$ (esfera), $<\pi$ (sela).`),
  ],
  'riemann-components-1': [
    O('rcomp-ex31', 6, 'Monte as componentes de Riemann.', [r`$R^i{}_{jkl}$`, '$=$', r`$\partial_k\Gamma^i{}_{lj}-\partial_l\Gamma^i{}_{kj}$`, r`$+\Gamma^i{}_{km}\Gamma^m{}_{lj}-\Gamma^i{}_{lm}\Gamma^m{}_{kj}$`], [r`$\partial_k\Gamma^i{}_{lj}+\partial_l\Gamma^i{}_{kj}$`, r`$-\Gamma^i{}_{km}\Gamma^m{}_{lj}+\Gamma^i{}_{lm}\Gamma^m{}_{kj}$`], r`Duas derivadas de $\Gamma$ (antissimétricas em $k,l$) e dois produtos de $\Gamma$.`),
    M('rcomp-ex32', 4, r`Antissimetria: se $R_{1212}=2$, monte $\begin{pmatrix}R_{1212}&R_{1221}\\R_{2112}&R_{2121}\end{pmatrix}$ usando $R_{ijkl}=-R_{jikl}=-R_{ijlk}$.`, [[2, -2], [-2, 2]], [2, -2, -2, 2, 0, 1], r`Trocar $i,j$ ou $k,l$ troca o sinal; trocar os dois não muda: $R_{2121}=R_{1212}$.`),
  ],
  'ricci-meaning-1': [
    O('ricm-ex31', 4, 'Monte o tensor de Ricci como um traço de Riemann.', [r`$\mathrm{Ric}_{jl}$`, '$=$', r`$R^i{}_{jil}$`], [r`$R^i{}_{ijl}$`, r`$R_{jlii}$`], r`Contrai-se o primeiro índice (de cima) com o terceiro.`),
    M('ricm-ex32', 4, r`Numa superfície, $\mathrm{Ric}=K\,g$. Na esfera unitária, no equador ($g=I$), monte $\mathrm{Ric}$.`, [[1, 0], [0, 1]], [1, 0, 0, 1, 2, -1], r`$K=1$ e $g=I$ ⇒ $\mathrm{Ric}=I$.`),
  ],
  'ricci-volume-1': [
    O('ricv-ex31', 4, 'Monte o elemento de volume.', [r`$dV$`, '$=$', r`$\sqrt{|\det g|}$`, r`$dx^1\wedge\dots\wedge dx^n$`], [r`$\det g$`, r`$|\det g|^2$`], r`A raiz do determinante é o fator que corrige o volume da base.`),
    M('ricv-ex32', 3, r`Em polares ($r=2$), monte $g=\operatorname{diag}(1,r^2)$.`, [[1, 0], [0, 4]], [1, 0, 0, 4, 2, -1], r`$\sqrt{\det g}=r=2$ é o fator de área $r\,dr\,d\theta$.`),
  ],
  'ricci-properties-1': [
    O('ricp-ex31', 4, 'Monte a curvatura escalar.', [r`$R$`, '$=$', r`$g^{jl}$`, r`$\mathrm{Ric}_{jl}$`], [r`$g_{jl}$`, r`$R^i{}_{jil}$`], r`O escalar é o traço de Ricci com a métrica inversa.`),
    M('ricp-ex32', 5, r`$\mathrm{Ric}=2I$ e $F=\begin{pmatrix}1&1\\0&1\end{pmatrix}$. Monte $\widetilde{\mathrm{Ric}}=F^{T}\,\mathrm{Ric}\,F$.`, [[2, 2], [2, 4]], [2, 2, 2, 4, 0, 1], r`$2F^{T}F=2\begin{pmatrix}1&1\\1&2\end{pmatrix}$.`),
  ],
};
