import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, vc, mt, mb, od } = unitKit('dl-neuronio');

/** Convenção: camada $\vec h=\phi(W\vec x+\vec b)$ com $W$ de forma (saída × entrada); $\mathrm{ReLU}(z)=\max(0,z)$. Em índices: $h_i=\phi\big(\sum_jW_{ij}x_j+b_i\big)$. */
export const dlNeuronio: Unit = {
  id: 'dl-neuronio',
  title: 'Neurônios e camadas',
  summary: 'O neurônio artificial, funções de ativação, camadas densas, MLPs, o papel da não linearidade e o XOR.',
  prerequisites: ['dl-classificacao'],
  objectives: ['Calcular a saída de um neurônio e de uma camada.', 'Usar ReLU, sigmoide e tanh.', 'Contar parâmetros de uma MLP.', 'Explicar por que a ativação precisa ser não linear.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-neuronio-1', 'O neurônio artificial', 'Soma ponderada seguida de uma não linearidade.', [
        c('Um neurônio', r`Um neurônio calcula $z=\vec w\cdot\vec x+b$ e aplica uma **ativação** $\phi$: $a=\phi(z)$. A regressão logística é um neurônio com $\phi=\sigma$. O neurônio é a peça; as redes são muitos neurônios ligados.`, { key: r`$a=\phi(\vec w\cdot\vec x+b)$` }),
        c('Funções de ativação', r`**ReLU**: $\max(0,z)$, barata e muito usada. **Sigmoide**: $\sigma(z)\in(0,1)$. **Tanh**: $\tanh(z)\in(-1,1)$, centrada em $0$. A derivada da ReLU é $1$ se $z>0$ e $0$ se $z<0$.`, { key: r`ReLU: $\max(0,z)$; tanh centrada em $0$; sigmoide em $(0,1)$.` }),
        c('Por que não linear?', r`Sem ativação, empilhar camadas **não** acrescenta poder: $W_2(W_1\vec x)=(W_2W_1)\vec x$ é só uma camada linear. A não linearidade entre as camadas é o que permite representar fronteiras curvas e funções complexas.`, { key: r`Linear ∘ linear = linear: a ativação quebra isso.`, math: [r`W_2(W_1\vec x)=(W_2W_1)\vec x`] }),
        num('mental', 1, ['neuron'], r`Um neurônio tem $\vec w=(2,-1)$, $b=1$ e entrada $\vec x=(3,4)$. Quanto vale o logit $z=\vec w\cdot\vec x+b$?`, 3, r`$z=2\cdot3-1\cdot4+1=3$.`),
        num('mental', 1, ['relu'], r`Para esse neurônio com ReLU e $z=3$, qual é a saída $a$?`, 3, r`$\mathrm{ReLU}(3)=\max(0,3)=3$.`),
        num('mental', 1, ['relu'], r`Com $\vec x=(0,4)$ o logit é $z=2\cdot0-1\cdot4+1=-3$. Qual é a saída com ReLU?`, 0, r`$\max(0,-3)=0$: o neurônio “desligou”.`),
        ch('naming', 1, ['activation'], r`Qual ativação é definida por $\phi(z)=\max(0,z)$?`, [r`ReLU`, r`Sigmoide`, r`Tanh`, r`Softmax`], r`ReLU é a “unidade linear retificada”.`),
        ch('pattern', 2, ['activation'], r`Qual ativação tem saídas em $(-1,1)$ e vale $0$ em $z=0$?`, [r`$\tanh$`, r`Sigmoide`, r`ReLU`, r`Softmax`], r`$\tanh(0)=0$ e $\tanh$ satura em $\pm1$. A sigmoide vale $\tfrac12$ em $0$.`),
        ch('error', 3, ['nonlinearity', 'activation'], r`“Posso empilhar $10$ camadas **sem ativação** e a rede ficará bem mais expressiva que uma só.” Qual é o erro?`, [r`Sem ativação, as $10$ camadas colapsam em **uma** transformação linear $W_{10}\cdots W_1$`, r`Não há erro`, r`Sem ativação a rede nem calcula nada`, r`Ela fica menos expressiva que uma camada, não igual`], r`O produto de matrizes é uma matriz: o poder representacional não cresce.`),
        ch('geometric', 3, ['relu', 'activation'], r`O gráfico de $\mathrm{ReLU}(z)$ é:`, [r`Zero para $z<0$ e uma reta de inclinação $1$ para $z>0$`, r`Uma curva em S entre $0$ e $1$`, r`Uma parábola`, r`Uma reta passando pela origem em todo $z$`], r`É linear por partes, com “quebra” em $z=0$.`),
        ch('notation', 2, ['neuron'], r`Qual expressão é a saída de um neurônio com ativação $\phi$?`, [r`$a=\phi\big(\sum_jw_jx_j+b\big)$`, r`$a=\sum_j\phi(w_j)x_j$`, r`$a=\phi(b)\prod_jx_j$`, r`$a=\phi(\vec w)+\vec x$`], r`Soma ponderada das entradas, mais viés, e então a ativação.`),
        mt(2, ['activation', 'relu', 'neuron'], 'Associe cada função à sua saída.', [[r`$\mathrm{ReLU}(-5)$`, r`$0$`], [r`$\sigma(0)$`, r`$\tfrac12$`], [r`$\tanh(0)$`, r`$0$ (saída centrada)`], [r`$\mathrm{ReLU}(2)$`, r`$2$`]], r`Valores de referência que vale decorar.`),
      ]),
      lesson('dl-neuronio-2', 'Camadas, MLPs e o XOR', 'Matrizes de pesos, contagem de parâmetros e a primeira não linearidade útil.', [
        c2('Uma camada densa', r`Uma camada com $n_{\text{ent}}$ entradas e $n_{\text{sai}}$ neurônios usa uma matriz $W$ de forma $(n_{\text{sai}}\times n_{\text{ent}})$: $\vec h=\phi(W\vec x+\vec b)$. Cada **linha** de $W$ é um neurônio. Parâmetros: $n_{\text{sai}}\,n_{\text{ent}}+n_{\text{sai}}$.`, { key: r`Parâmetros de uma densa: $n_{\text{sai}}n_{\text{ent}}+n_{\text{sai}}$.`, math: [r`h_i=\phi\Big(\sum_jW_{ij}x_j+b_i\Big)`] }),
        c2('MLP: camadas em sequência', r`Um **perceptron multicamadas** compõe camadas densas: $\vec x\to\vec h_1\to\vec h_2\to\hat y$. As camadas do meio são **escondidas**. O teorema da aproximação universal diz que uma escondida suficientemente larga, com ativação não linear, aproxima qualquer função contínua num compacto.`, { key: r`MLP = densa ∘ ativação ∘ densa ∘ …` }),
        c2('O problema do XOR', r`O XOR vale $1$ só quando as entradas diferem. Nenhuma reta separa $\{(0,1),(1,0)\}$ de $\{(0,0),(1,1)\}$, então um neurônio sozinho falha. Com **uma camada escondida** e ReLU, funciona: $h_1=\mathrm{ReLU}(x_1+x_2)$, $h_2=\mathrm{ReLU}(x_1+x_2-1)$ e $\hat y=h_1-2h_2$.`, { key: r`XOR exige uma camada escondida não linear.` }),
        vc('mental', 2, ['dense-layer', 'relu'], r`Camada com $W=\begin{pmatrix}1&2\\0&1\end{pmatrix}$, $\vec b=(-4,0)$, ReLU e entrada $\vec x=(1,1)$. Qual é a saída $\vec h$?`, [0, 1], r`$W\vec x=(1+2,\ 0+1)=(3,1)$; somando $\vec b$: $(-1,1)$; ReLU: $(0,1)$.`, { placeholder: 'Ex.: (0, 1)' }),
        mb(2, ['dense-layer'], r`Monte a matriz $W$ de uma camada que devolve a **soma** $x_1+x_2$ na 1ª saída e a **diferença** $x_1-x_2$ na 2ª.`, [[1, 1], [1, -1]], [1, 1, 1, -1, 0], r`Cada linha de $W$ é um neurônio: $(1,1)$ soma e $(1,-1)$ subtrai.`),
        num('mental', 2, ['parameter-count'], r`Uma MLP tem entrada $3$, uma escondida de $4$ neurônios e saída $2$ (camadas densas com viés). Quantos parâmetros no total?`, 26, r`Primeira camada: $3\cdot4+4=16$. Segunda: $4\cdot2+2=10$. Total $26$.`),
        num('mental', 2, ['parameter-count'], r`Quantos parâmetros tem uma camada densa de $10$ entradas e $5$ saídas, com viés?`, 55, r`$10\cdot5+5=55$.`),
        ch('pattern', 3, ['dense-layer'], r`Se $W$ tem forma $(4\times3)$, a camada recebe e devolve vetores de que tamanhos?`, [r`Recebe $3$ números e devolve $4$`, r`Recebe $4$ e devolve $3$`, r`Recebe e devolve $12$`, r`Recebe $3$ e devolve $3$`], r`$W\vec x$ exige $\vec x$ com tantos componentes quanto colunas ($3$) e produz tantos quantos linhas ($4$).`),
        num('mental', 3, ['xor', 'nonlinearity'], r`Na rede do XOR ($h_1=\mathrm{ReLU}(x_1+x_2)$, $h_2=\mathrm{ReLU}(x_1+x_2-1)$, $\hat y=h_1-2h_2$), qual é $\hat y$ para $\vec x=(1,1)$?`, 0, r`$h_1=2$, $h_2=1$ e $\hat y=2-2=0$: XOR de $(1,1)$ é $0$.`),
        num('mental', 3, ['xor', 'nonlinearity'], r`Na mesma rede, qual é $\hat y$ para $\vec x=(1,0)$?`, 1, r`$h_1=1$, $h_2=\mathrm{ReLU}(0)=0$ e $\hat y=1$: XOR de $(1,0)$ é $1$.`),
        ch('error', 3, ['xor', 'nonlinearity'], r`“Um único neurônio com sigmoide resolve o XOR, bastando escolher bem $\vec w$ e $b$.” Qual é o erro?`, [r`A fronteira de um neurônio é uma reta e nenhuma reta separa as classes do XOR`, r`Não há erro`, r`Falta usar a ReLU`, r`O XOR só tem uma entrada`], r`Os pontos $(0,1),(1,0)$ e $(0,0),(1,1)$ são “cruzados”: não linearmente separáveis.`),
        ch('complete', 3, ['dense-layer'], r`Complete a expressão de uma camada densa:`, [r`\phi(W\vec x+\vec b)`, r`W\phi(\vec x)+\vec b`, r`\phi(W)\vec x+\vec b`, r`\vec x\,\phi(W+\vec b)`], r`Primeiro a transformação afim $W\vec x+\vec b$ e só então a ativação, elemento a elemento.`, { math: r`\vec h=${BLANK}` }),
        od(3, ['mlp'], 'Ordene a passagem de um dado por uma MLP de uma escondida.', ['Receber a entrada $\\vec x$', 'Calcular $W_1\\vec x+\\vec b_1$ e aplicar a ativação', 'Calcular $W_2\\vec h+\\vec b_2$', 'Aplicar softmax (ou nada) e devolver $\\hat y$'], r`Afim, ativação, afim e saída: é o passo direto (forward).`, ['Aplicar a ativação antes de multiplicar por $W_1$']),
      ]),
    ];
  })(),
};
