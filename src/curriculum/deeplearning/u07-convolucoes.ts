import type { Unit } from '@/types/curriculum';
import { lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, vc, mx, mt, mb, od } = unitKit('dl-convolucoes');

/**
 * Convenção: “convolução” em deep learning é a **correlação cruzada** (o núcleo não é invertido):
 * $y_i=\sum_ax_{i+a}k_a$. Sem preenchimento (valid), passo $s$, preenchimento $p$: tamanho $\lfloor(n+2p-k)/s\rfloor+1$.
 */
export const dlConvolucoes: Unit = {
  id: 'dl-convolucoes',
  title: 'Convoluções e CNNs',
  summary: 'Núcleos que deslizam, convolução 1D e 2D, passo e preenchimento, tamanho de saída, pooling, parâmetros e campo receptivo.',
  prerequisites: ['dl-otimizacao'],
  objectives: ['Calcular convoluções 1D e 2D pequenas.', 'Calcular o tamanho de saída com passo e preenchimento.', 'Contar parâmetros de uma camada convolucional.', 'Aplicar max-pooling e calcular o campo receptivo.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-convolucoes-1', 'O núcleo que desliza', 'Convolução 1D e 2D como produtos escalares locais.', [
        c('A ideia da convolução', r`Um **núcleo** (kernel) pequeno **desliza** pela entrada; em cada posição calcula-se o **produto escalar** com a janela: $y_i=\sum_ax_{i+a}k_a$. O **mesmo** núcleo (mesmos pesos) é usado em todas as posições: **compartilhamento de parâmetros**.`, { key: r`Em cada posição: produto escalar do núcleo com a janela.`, math: [r`y_i=\sum_{a}x_{i+a}\,k_a`] }),
        c('Convolução 2D', r`Em imagens o núcleo é uma pequena matriz. A saída em $(i,j)$ soma os produtos elemento a elemento entre o núcleo e a janela da imagem. Um núcleo de bordas, por exemplo, responde onde a intensidade muda. A rede **aprende** os valores do núcleo.`, { key: r`Saída $(i,j)=\sum_{a,b}\text{img}_{i+a,j+b}\,k_{a,b}$.`, visual: { name: 'ConvSlide', props: { i: 0, j: 0 } } }),
        c('Convolução × correlação', r`Em matemática, a convolução **inverte** o núcleo; em deep learning quase sempre **não** se inverte (é correlação cruzada). Como o núcleo é aprendido, a diferença é só de convenção: a rede aprende o núcleo invertido sem custo.`, { key: r`Em DL, “convolução” = correlação cruzada.` }),
        vc('mental', 2, ['convolution-1d'], r`Entrada $\vec x=(1,2,3,4,5)$ e núcleo $\vec k=(1,0,-1)$ (sem preenchimento, passo $1$). Escreva a saída $\vec y$.`, [-2, -2, -2], r`$y_i=x_i-x_{i+2}$: $1-3$, $2-4$, $3-5$, todos $-2$. Esse núcleo mede a variação (uma derivada discreta).`, { placeholder: 'Ex.: (-2, -2, -2)' }),
        vc('mental', 2, ['convolution-1d'], r`Entrada $\vec x=(1,3,2,4)$ e núcleo $\vec k=(1,1)$ (soma de vizinhos). Escreva a saída.`, [4, 5, 6], r`$1+3$, $3+2$, $2+4$.`, { placeholder: 'Ex.: (4, 5, 6)' }),
        num('mental', 3, ['convolution-2d'], r`Na figura, a janela $2\times2$ está na linha $1$, coluna $2$ da imagem; o núcleo soma o canto superior esquerdo e o inferior direito. Quanto vale a saída ali ($2+3$)?`, 5, r`Janela $\begin{pmatrix}2&0\\1&3\end{pmatrix}$ com núcleo $\begin{pmatrix}1&0\\0&1\end{pmatrix}$: $2\cdot1+3\cdot1=5$.`, { visual: { name: 'ConvSlide', props: { i: 0, j: 1 } } }),
        mx(4, ['convolution-2d'], r`Imagem $\begin{pmatrix}1&2&0\\0&1&3\\2&0&1\end{pmatrix}$ e núcleo $\begin{pmatrix}1&0\\0&1\end{pmatrix}$ (sem preenchimento, passo $1$). Escreva a matriz de saída $2\times2$.`, [[2, 5], [0, 2]], r`$y_{ij}=\text{img}_{ij}+\text{img}_{i+1,j+1}$: $1+1,\ 2+3,\ 0+0,\ 1+1$.`, { placeholder: 'Ex.: 2 5; 0 2' }),
        ch('pattern', 2, ['parameter-sharing'], r`Qual é a grande vantagem de usar o mesmo núcleo em todas as posições?`, [r`Poucos parâmetros e detecção do mesmo padrão em qualquer lugar da imagem`, r`A saída fica sempre igual à entrada`, r`Não é preciso treinar`, r`O núcleo cresce com a imagem`], r`É o compartilhamento de parâmetros, que dá equivariância a translações.`),
        ch('geometric', 3, ['convolution-2d', 'edge-detection'], r`Um núcleo $\begin{pmatrix}1&-1\end{pmatrix}$ aplicado em linhas de pixels responde mais forte onde:`, [r`A intensidade muda bruscamente (uma borda vertical)`, r`A imagem é perfeitamente uniforme`, r`Há pixels pretos`, r`Nunca responde`], r`Em regiões uniformes $a-a=0$; numa borda $a-b\neq0$.`),
        ch('error', 3, ['convolution-2d'], r`“Cada posição da imagem tem seu próprio núcleo, aprendido separadamente.” Qual é o erro?`, [r`O núcleo é compartilhado por todas as posições`, r`Não há erro`, r`Há um núcleo por pixel, mas todos zeros`, r`O núcleo muda a cada época sem treino`], r`Compartilhar pesos é a marca da camada convolucional.`),
        mb(2, ['convolution-2d'], r`Monte o núcleo $2\times2$ que **soma** o canto superior esquerdo e o inferior direito da janela (zero nos outros).`, [[1, 0], [0, 1]], [1, 0, 0, 1, 2], r`Só as posições da diagonal principal recebem $1$.`),
        mt(3, ['convolution-1d', 'conv-kernel'], 'Associe cada núcleo 1D ao que ele calcula.', [[r`$(1,1)$`, 'soma de vizinhos'], [r`$(1,-1)$`, 'diferença entre vizinhos'], [r`$(1,0,-1)$`, 'derivada discreta centrada'], [r`$(\tfrac13,\tfrac13,\tfrac13)$`, 'média móvel de 3 pontos']], r`Núcleos fixos clássicos; a CNN aprende os seus.`),
      ]),
      lesson('dl-convolucoes-2', 'Passo, preenchimento, pooling e CNNs', 'Tamanhos, parâmetros e campo receptivo.', [
        c2('Tamanho da saída', r`Com entrada $n$, núcleo $k$, preenchimento $p$ (zeros nas bordas) e passo $s$, a saída tem $\left\lfloor\dfrac{n+2p-k}{s}\right\rfloor+1$ posições. Para $k$ ímpar e $s=1$, $p=\tfrac{k-1}2$ **mantém** o tamanho (“same”).`, { key: r`Saída $=\lfloor(n+2p-k)/s\rfloor+1$`, math: [r`n_{\text{saída}}=\left\lfloor\frac{n+2p-k}{s}\right\rfloor+1`] }),
        c2('Canais e parâmetros', r`Uma camada convolucional com núcleo $k\times k$, $C_{\text{ent}}$ canais de entrada e $C_{\text{sai}}$ filtros tem $k^2C_{\text{ent}}C_{\text{sai}}+C_{\text{sai}}$ parâmetros — **independentes** do tamanho da imagem. Já uma camada densa depende dele.`, { key: r`Parâmetros: $k^2C_{\text{ent}}C_{\text{sai}}+C_{\text{sai}}$.` }),
        c2('Pooling e campo receptivo', r`O **max-pooling** $2\times2$ guarda o máximo de cada bloco e reduz a imagem à metade, dando robustez a pequenas translações. O **campo receptivo** é a região da entrada que influencia um neurônio; $L$ convoluções $k\times k$ (passo $1$) empilhadas cobrem $1+L(k-1)$ pixels.`, { key: r`Campo receptivo de $L$ camadas $k\times k$: $1+L(k-1)$.` }),
        num('mental', 2, ['output-size'], r`Entrada de tamanho $7$, núcleo $3$, sem preenchimento e passo $1$. Qual o tamanho da saída?`, 5, r`$(7+0-3)/1+1=5$.`),
        num('mental', 3, ['output-size', 'stride', 'padding'], r`Entrada $7$, núcleo $3$, preenchimento $p=1$ e passo $s=2$. Qual o tamanho da saída?`, 4, r`$\lfloor(7+2-3)/2\rfloor+1=3+1=4$.`),
        num('mental', 2, ['padding'], r`Para manter o tamanho (passo $1$) com núcleo $5\times5$, de quanto deve ser o preenchimento $p=(k-1)/2$?`, 2, r`$(5-1)/2=2$ pixels em cada lado.`),
        num('mental', 3, ['parameter-count', 'convolution-2d'], r`Uma camada convolucional tem núcleos $3\times3$, $3$ canais de entrada e $8$ filtros (com viés). Quantos parâmetros?`, 224, r`$3\cdot3\cdot3\cdot8+8=216+8=224$.`),
        num('mental', 3, ['parameter-count', 'parameter-sharing'], r`Uma camada densa de $10\times10$ pixels para $10\times10$ saídas (com viés) tem $100\cdot100+100$ parâmetros. Quantos?`, 10100, r`$10000+100=10100$. Uma convolução $3\times3$ (1 canal) teria só $9+1=10$.`),
        mx(3, ['max-pooling'], r`Aplique max-pooling $2\times2$ (passo $2$) em $\begin{pmatrix}1&2&0&1\\3&4&1&0\\0&1&5&2\\2&0&1&3\end{pmatrix}$. Escreva a saída $2\times2$.`, [[4, 1], [2, 5]], r`Blocos: $\max(1,2,3,4)=4$; $\max(0,1,1,0)=1$; $\max(0,1,2,0)=2$; $\max(5,2,1,3)=5$.`, { placeholder: 'Ex.: 4 1; 2 5' }),
        num('mental', 3, ['receptive-field'], r`Duas convoluções $3\times3$ empilhadas (passo $1$). Qual é o lado do campo receptivo, $1+L(k-1)$?`, 5, r`$1+2\cdot2=5$: duas $3\times3$ veem o mesmo que uma $5\times5$, com menos parâmetros.`),
        ch('pattern', 3, ['max-pooling'], r`Qual é o efeito principal do max-pooling?`, [r`Reduz a resolução e dá robustez a pequenas translações`, r`Aumenta a resolução`, r`Cria novos canais de cor`, r`Aprende o núcleo`], r`Mantém só o sinal mais forte de cada bloco.`),
        ch('error', 4, ['parameter-count'], r`“Se a imagem dobra de lado, uma camada convolucional $3\times3$ passa a ter mais parâmetros.” Qual é o erro?`, [r`Os parâmetros dependem do núcleo e dos canais, não do tamanho da imagem`, r`Não há erro`, r`Os parâmetros diminuem à metade`, r`Os parâmetros viram zero`], r`Só a **saída** cresce; o núcleo (e seus pesos) é o mesmo.`),
        od(3, ['cnn'], 'Ordene o fluxo típico de uma pequena CNN para classificar imagens.', ['Convolução com vários filtros', 'Ativação ReLU', 'Max-pooling para reduzir a resolução', 'Camada densa final com softmax'], r`Extrai padrões locais, reduz a resolução e classifica ao final.`, ['Softmax antes da primeira convolução']),
      ]),
    ];
  })(),
};
