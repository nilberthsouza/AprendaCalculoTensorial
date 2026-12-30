import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od } = unitKit('dl-semrotulo');
const x = unitKit('dl-semrotulo', 100);

/** Convenção: k-means com distância euclidiana; variância populacional (divisão por $n$); difusão direta $x_t=\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$ com $\varepsilon\sim\mathcal N(0,1)$. */
export const dlSemRotulo: Unit = {
  id: 'dl-semrotulo',
  title: 'Sem rótulos e modelos generativos',
  summary: 'K-means, PCA, autoencoders, GANs, VAEs, difusão e transferência de aprendizado (ajuste fino).',
  prerequisites: ['dl-sequencias'],
  objectives: ['Executar um passo de k-means.', 'Entender PCA como direção de maior variância.', 'Descrever autoencoders, GANs e difusão.', 'Usar transferência de aprendizado e ajuste fino.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-semrotulo-1', 'Encontrando estrutura sem rótulos', 'K-means, PCA e autoencoders.', [
        c('K-means', r`Agrupa pontos em $k$ clusters repetindo duas etapas: (1) **atribuir** cada ponto ao centro mais próximo; (2) **recalcular** cada centro como a **média** dos pontos atribuídos. A soma das distâncias ao quadrado nunca aumenta e o processo termina num mínimo local.`, { key: r`Atribuir ao centro mais próximo; centro := média.` }),
        c('PCA', r`A **análise de componentes principais** acha a direção de **maior variância** dos dados (o autovetor de maior autovalor da matriz de covariância) e projeta nela, reduzindo a dimensão com perda mínima de variância. Os dados devem ser centrados na média.`, { key: r`PC1 = direção de maior variância (autovetor da covariância).` }),
        c('Autoencoder', r`Um **autoencoder** tem um **codificador** $z=E(x)$ (de dimensão menor: o **gargalo**) e um **decodificador** $\hat x=D(z)$, treinados a minimizar o erro de reconstrução $\|x-\hat x\|^2$. Aprende uma representação comprimida sem rótulos; com ativações lineares, equivale ao PCA.`, { key: r`Perda: $\|x-D(E(x))\|^2$, com gargalo $z$ menor que $x$.` }),
        num('mental', 2, ['k-means'], r`Pontos (1D) $1,2,9,10$ e centros iniciais $0$ e $12$. Depois de atribuir cada ponto ao centro mais próximo, quanto vale o **novo centro** do 2º cluster (pontos $9$ e $10$)?`, 9.5, r`$9$ e $10$ estão mais perto de $12$; a média é $(9+10)/2=9{,}5$ (e o 1º centro vira $1{,}5$).`),
        num('mental', 2, ['k-means'], r`No mesmo exemplo, qual é o novo centro do 1º cluster (pontos $1$ e $2$)?`, 1.5, r`$(1+2)/2=1{,}5$.`),
        num('mental', 3, ['pca', 'variance'], r`Os pontos $(-2,0),(-1,0),(1,0),(2,0)$ têm média $0$. Qual é a variância da coordenada $x$ (divida por $n$)?`, 2.5, r`$(4+1+1+4)/4=2{,}5$. A coordenada $y$ tem variância $0$, então PC1 é o eixo $x$.`),
        ch('geometric', 3, ['pca'], r`Os pontos $(-2,0),(-1,0),(1,0),(2,0)$ têm toda a variância no eixo $x$. Qual é a 1ª componente principal?`, [r`O eixo $x$ (direção $(1,0)$)`, r`O eixo $y$ (direção $(0,1)$)`, r`A diagonal $(1,1)$`, r`Não existe`], r`PC1 é a direção de maior variância: aqui, $x$; projetar nela não perde nada.`),
        num('mental', 2, ['autoencoder', 'compression'], r`Um autoencoder comprime entradas de dimensão $100$ para um gargalo de dimensão $10$. Qual é a razão de compressão $100/10$?`, 10, r`$100/10=10$: cada $10$ números originais são resumidos em $1$.`),
        ch('pattern', 2, ['unsupervised-learning'], r`Qual destas tarefas é **não supervisionada**?`, [r`Agrupar documentos por assunto sem categorias prévias`, r`Prever o preço de uma casa`, r`Classificar spam com e-mails rotulados`, r`Treinar um robô com recompensas`], r`Só há $\vec x$; busca-se estrutura (clusters, compressão).`),
        ch('error', 3, ['k-means'], r`“O k-means descobre sozinho o número certo de clusters.” Qual é o erro?`, [r`O número $k$ é um hiperparâmetro escolhido de fora (por exemplo, pelo método do cotovelo)`, r`Não há erro`, r`O k-means não usa distância`, r`O k-means só funciona com $k=2$`], r`O algoritmo precisa de $k$ de antemão.`),
        ch('naming', 2, ['autoencoder'], r`Como se chama a camada estreita no meio de um autoencoder, que força a compressão?`, [r`Gargalo (bottleneck)`, r`Softmax`, r`Dropout`, r`Pooling`], r`É o espaço latente $z$.`),
        od(3, ['k-means'], 'Ordene uma iteração do k-means.', ['Escolher $k$ centros iniciais', 'Atribuir cada ponto ao centro mais próximo', 'Recalcular cada centro como a média do seu cluster', 'Repetir até as atribuições pararem de mudar'], r`Atribuir e recentrar, até estabilizar.`, ['Recalcular o centro como o ponto mais distante']),
      ]),
      lesson('dl-semrotulo-2', 'Gerar dados novos e reaproveitar modelos', 'GANs, VAEs, difusão e ajuste fino.', [
        c2('GAN', r`Uma **GAN** coloca duas redes em disputa: o **gerador** $G$ transforma ruído em amostras falsas e o **discriminador** $D$ tenta distinguir falsas de reais. $D$ aprende a acertar; $G$, a enganar $D$. No equilíbrio, as amostras de $G$ imitam os dados reais.`, { key: r`Gerador × discriminador: jogo de soma zero.` }),
        c2('VAE e difusão', r`O **VAE** é um autoencoder probabilístico: o codificador devolve uma distribuição sobre $z$ e uma perda extra mantém essa distribuição perto de $\mathcal N(0,I)$, permitindo **amostrar** $z$ e gerar. Na **difusão**, adiciona-se ruído aos poucos ($x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\,\varepsilon$) e a rede aprende a **remover** o ruído, passo a passo, para gerar.`, { key: r`Difusão: ruído gradual; a rede aprende a desfazê-lo.`, math: [r`x_t=\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\varepsilon`] }),
        c2('Transferência e ajuste fino', r`Treinar do zero exige muitos dados. Na **transferência de aprendizado** reaproveita-se uma rede pré-treinada: **congelam-se** as camadas iniciais (que detectam padrões gerais) e treina-se só uma **cabeça** nova. No **ajuste fino** (fine-tuning), liberam-se também outras camadas, com taxa pequena.`, { key: r`Pré-treinar uma vez, ajustar muitas.` }),
        num('mental', 3, ['diffusion'], r`Na difusão direta, $\bar\alpha_t=0{,}64$ (então $\sqrt{\bar\alpha_t}=0{,}8$ e $\sqrt{1-\bar\alpha_t}=0{,}6$), $x_0=5$ e o ruído sorteado é $\varepsilon=-1$. Quanto vale $x_t$?`, 3.4, r`$x_t=0{,}8\cdot5+0{,}6\cdot(-1)=4-0{,}6=3{,}4$.`),
        num('mental', 2, ['transfer-learning'], r`Uma rede pré-treinada tem $1000$ parâmetros no corpo (congelados) e uma cabeça nova com $20$. Quantos parâmetros são treinados?`, 20, r`Só os da cabeça: $20$ (o corpo congelado não recebe atualização).`),
        ch('pattern', 2, ['gan'], r`Numa GAN, qual é o papel do **discriminador**?`, [r`Distinguir amostras reais das geradas`, r`Gerar as amostras falsas`, r`Comprimir os dados em $z$`, r`Escolher a taxa de aprendizado`], r`O gerador produz; o discriminador julga.`),
        ch('geometric', 3, ['diffusion'], r`Na difusão, quando $t$ cresce e $\bar\alpha_t\to0$, o que acontece com $x_t$?`, [r`Fica quase só ruído gaussiano`, r`Fica igual a $x_0$`, r`Fica igual a zero`, r`Diverge para infinito`], r`$\sqrt{\bar\alpha_t}\to0$ apaga o dado e $\sqrt{1-\bar\alpha_t}\to1$ deixa só ruído $\varepsilon$.`),
        ch('error', 3, ['transfer-learning'], r`“Ao reaproveitar uma rede pré-treinada, é preciso reinicializar todos os pesos.” Qual é o erro?`, [r`O valor está justamente nos pesos pré-treinados, que se mantêm (congelados ou ajustados com taxa pequena)`, r`Não há erro`, r`Os pesos pré-treinados não servem para nada`, r`Só a última camada tem pesos`], r`Reinicializar jogaria fora o conhecimento aprendido.`),
        ch('complete', 3, ['autoencoder'], r`Qual é a perda de reconstrução de um autoencoder?`, [r`\|x-D(E(x))\|^2`, r`\|x-E(x)\|^2`, r`\|D(x)-E(x)\|^2`, r`\|z\|^2`], r`Mede a diferença entre a entrada e a sua reconstrução $D(E(x))$.`, { math: r`L=${BLANK}` }),
        ch('naming', 2, ['fine-tuning'], r`Como se chama liberar camadas de uma rede pré-treinada para treinar com poucos dados e taxa baixa?`, [r`Ajuste fino (fine-tuning)`, r`Dropout`, r`Normalização`, r`Quantização`], r`Adapta o conhecimento geral a uma tarefa específica.`),
        mt(3, ['gan', 'vae', 'diffusion', 'transfer-learning'], 'Associe cada ideia ao seu mecanismo.', [['GAN', 'gerador contra discriminador'], ['VAE', 'amostra $z$ de uma distribuição latente'], ['Difusão', 'aprende a remover ruído passo a passo'], ['Transferência', 'reaproveita pesos pré-treinados']], r`Quatro estratégias que dominam a geração e o reaproveitamento.`),
        x.od(3, ['fine-tuning', 'transfer-learning'], 'Ordene o ajuste fino de uma rede pré-treinada.', ['Carregar a rede pré-treinada', 'Trocar a cabeça pela da nova tarefa', 'Congelar o corpo e treinar só a cabeça', 'Liberar camadas finais e treinar com taxa baixa'], r`Primeiro a cabeça nova se acomoda; depois o corpo é ajustado com cuidado.`, ['Reinicializar todos os pesos antes de começar']),
      ]),
    ];
  })(),
};
