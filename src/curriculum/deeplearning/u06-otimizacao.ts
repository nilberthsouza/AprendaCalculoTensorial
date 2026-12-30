import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, vc, mt, od } = unitKit('dl-otimizacao');

/** Convenção: $\eta$ taxa de aprendizado; $g$ gradiente do lote; momento $v\leftarrow\beta v+g$, $w\leftarrow w-\eta v$; regularização L2: $J+\tfrac\lambda2\|w\|^2$. */
export const dlOtimizacao: Unit = {
  id: 'dl-otimizacao',
  title: 'Otimização e regularização',
  summary: 'SGD e mini-lotes, momento, Adam, agendas de taxa, L2, dropout, normalização e recorte de gradiente.',
  prerequisites: ['dl-backprop'],
  objectives: ['Distinguir lote, mini-lote e época.', 'Aplicar um passo de momento e entender o Adam.', 'Usar L2, dropout e normalização.', 'Recortar um gradiente pela norma.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-otimizacao-1', 'SGD, momento e Adam', 'Como andar na paisagem da perda com gradientes ruidosos.', [
        c('Gradiente estocástico', r`Calcular o gradiente sobre **todos** os $n$ exemplos é caro. O **SGD em mini-lotes** estima o gradiente com $B$ exemplos por passo. Uma **época** é uma passada completa pelos dados: $\lceil n/B\rceil$ passos.`, { key: r`Passos por época $=\lceil n/B\rceil$.` }),
        c('Momento', r`O **momento** acumula uma média das direções passadas: $v\leftarrow\beta v+g$ e $w\leftarrow w-\eta v$. Isso suaviza o ruído e acelera em vales longos; com $\beta=0$ volta ao SGD simples.`, { key: r`$v\leftarrow\beta v+g,\quad w\leftarrow w-\eta v$`, math: [r`v\leftarrow\beta v+g,\qquad w\leftarrow w-\eta\,v`] }),
        c('Adam e agendas', r`O **Adam** guarda médias do gradiente ($m$) e do seu quadrado ($v$) e usa $\hat m/(\sqrt{\hat v}+\varepsilon)$: cada parâmetro tem passo adaptado. No 1º passo, o tamanho é $\approx\eta$ para qualquer escala de $g$. A taxa $\eta$ costuma **decair** (agenda) ao longo do treino.`, { key: r`Adam: passo $\approx\eta$ por parâmetro, independente da escala de $g$.` }),
        num('mental', 1, ['minibatch', 'epoch'], r`Há $1000$ exemplos e lotes de $100$. Quantos passos tem uma época?`, 10, r`$\lceil1000/100\rceil=10$.`),
        num('mental', 2, ['minibatch', 'epoch'], r`Com $1000$ exemplos, lotes de $100$ e $5$ épocas, quantos passos de atualização acontecem no total?`, 50, r`$10\cdot5=50$.`),
        ch('pattern', 2, ['sgd'], r`Qual é a principal vantagem do SGD em mini-lotes sobre o gradiente em todos os dados?`, [r`Cada passo é muito mais barato, embora o gradiente seja ruidoso`, r`O gradiente é exato`, r`Não precisa de taxa de aprendizado`, r`Sempre converge em um passo`], r`Troca-se exatidão por velocidade; o ruído até ajuda a escapar de regiões ruins.`),
        num('mental', 3, ['momentum'], r`Momento com $\beta=0{,}5$, $v=2$ e novo gradiente $g=4$. Quanto vale o novo $v=\beta v+g$?`, 5, r`$0{,}5\cdot2+4=5$.`),
        num('mental', 3, ['momentum'], r`Com $v=5$, $w=10$ e $\eta=0{,}1$, qual é o novo $w=w-\eta v$?`, 9.5, r`$10-0{,}1\cdot5=9{,}5$.`),
        num('mental', 4, ['adam'], r`No 1º passo do Adam ($\varepsilon\approx0$), o gradiente é $g=4$ e $\eta=0{,}01$. Qual é o tamanho do passo $|\Delta w|$? (lembre: $\hat m=g$ e $\hat v=g^2$)`, 0.01, r`$\eta\,\hat m/\sqrt{\hat v}=\eta\,g/|g|=\eta=0{,}01$, seja $g=4$ ou $g=400$.`),
        ch('error', 3, ['learning-rate'], r`“A taxa de aprendizado deve ficar fixa e alta o treino inteiro.” Qual é a ressalva?`, [r`Perto do mínimo, passos grandes fazem a perda oscilar; por isso se usa decaimento da taxa`, r`Não há ressalva`, r`A taxa deve crescer sempre`, r`Taxa de aprendizado não afeta a convergência`], r`Agendas (decaimento em degraus, cosseno) assentam o treino no fim.`),
        ch('naming', 1, ['adam'], r`Qual otimizador mantém médias do gradiente e do gradiente ao quadrado para adaptar o passo de cada parâmetro?`, [r`Adam`, r`SGD puro`, r`Validação cruzada`, r`Softmax`], r`Adam combina momento com escala adaptativa por parâmetro.`),
        od(3, ['momentum'], 'Ordene um passo de SGD com momento.', ['Calcular o gradiente $g$ do mini-lote', 'Atualizar $v\\leftarrow\\beta v+g$', 'Atualizar $w\\leftarrow w-\\eta v$', 'Passar ao próximo mini-lote'], r`O momento é atualizado antes de mover os pesos.`, ['Atualizar $w$ antes de calcular $g$']),
      ]),
      lesson('dl-otimizacao-2', 'Regularização e normalização', 'Conter o overfitting e estabilizar o treino.', [
        c2('Regularização L2', r`Somamos à perda a penalidade $\dfrac\lambda2\|w\|^2$. O gradiente ganha o termo $\lambda w$, então cada passo **encolhe** os pesos: $w\leftarrow w-\eta(g+\lambda w)$. Pesos menores dão modelos mais suaves, menos propensos a decorar.`, { key: r`L2 acrescenta $\lambda w$ ao gradiente (weight decay).`, math: [r`J_{\text{reg}}=J+\frac\lambda2\|w\|^2\ \Rightarrow\ \nabla J_{\text{reg}}=\nabla J+\lambda w`] }),
        c2('Dropout e parada antecipada', r`**Dropout**: no treino, desliga cada neurônio com probabilidade $p$ (e multiplica os restantes por $\tfrac1{1-p}$, o “dropout invertido”) para que a rede não dependa de poucos neurônios. **Parada antecipada**: pare quando a perda de validação deixa de melhorar.`, { key: r`Dropout invertido: escala $1/(1-p)$ no treino.` }),
        c2('Normalização e recorte', r`**Normalizar** ativações: subtrair a média e dividir pelo desvio, $\hat x=(x-\mu)/\sqrt{\sigma^2+\varepsilon}$ (BatchNorm sobre o lote, LayerNorm sobre as features de um exemplo), estabiliza o treino. **Recortar** o gradiente pela norma evita passos explosivos: $g\leftarrow g\cdot\min(1,c/\|g\|)$.`, { key: r`Recorte: $g\leftarrow g\min(1,c/\|g\|)$.` }),
        num('mental', 2, ['l2-regularization'], r`Com $\lambda=0{,}1$ e $w=5$, qual é o termo extra de gradiente $\lambda w$ da regularização L2?`, 0.5, r`$0{,}1\cdot5=0{,}5$.`),
        num('mental', 3, ['l2-regularization', 'gradient-descent'], r`Com $g=1$, $\lambda=0{,}1$, $w=5$ e $\eta=0{,}2$, qual é o novo $w=w-\eta(g+\lambda w)$?`, 4.7, r`$g+\lambda w=1+0{,}5=1{,}5$ e $5-0{,}2\cdot1{,}5=4{,}7$.`),
        num('mental', 2, ['dropout'], r`Com dropout de probabilidade $p=0{,}5$, por qual fator se multiplicam os neurônios mantidos (dropout invertido), $1/(1-p)$?`, 2, r`$1/(1-0{,}5)=2$, mantendo o valor esperado da ativação.`),
        num('mental', 3, ['activation-normalization'], r`Um lote tem os valores $(1,\,3)$. Com média $\mu=2$ e variância $\sigma^2=1$ ($\varepsilon\approx0$), qual é o valor normalizado de $3$?`, 1, r`$(3-2)/\sqrt1=1$ (e o outro vira $-1$).`),
        vc('mental', 3, ['gradient-clipping'], r`O gradiente é $g=(3,4)$, de norma $5$. Recortado para norma máxima $c=1$, qual vira $g$?`, [0.6, 0.8], r`Multiplica-se por $c/\|g\|=1/5$: $(0{,}6;\,0{,}8)$, de norma $1$ e mesma direção.`, { placeholder: 'Ex.: (0.6, 0.8)' }),
        ch('pattern', 2, ['l2-regularization', 'overfitting'], r`Aumentar bastante $\lambda$ na regularização L2 tende a:`, [r`Diminuir os pesos e reduzir o overfitting (até causar underfitting, se exagerar)`, r`Aumentar sempre o overfitting`, r`Não ter efeito nos pesos`, r`Zerar a perda de treino`], r`$\lambda$ alto força pesos pequenos: modelo mais simples.`),
        ch('error', 3, ['dropout'], r`“No momento da **inferência**, o dropout continua desligando neurônios aleatoriamente.” Qual é o erro?`, [r`Na inferência usa-se a rede completa; o dropout só é aplicado no treino`, r`Não há erro`, r`Na inferência desliga-se mais ainda`, r`Dropout só existe na inferência`], r`Predições deterministas pedem a rede inteira (e com o dropout invertido nenhuma reescala é necessária).`),
        ch('complete', 3, ['l2-regularization'], r`A perda com regularização L2 é:`, [r`J+\tfrac\lambda2\|w\|^2`, r`J-\tfrac\lambda2\|w\|^2`, r`J\cdot\lambda\|w\|`, r`\lambda J+\|w\|^{-2}`], r`A soma da penalidade em $\|w\|^2$ pune pesos grandes.`, { math: r`J_{\text{reg}}=${BLANK}` }),
        ch('naming', 2, ['activation-normalization'], r`Qual técnica normaliza as ativações de **cada exemplo** ao longo das suas features (usada nos transformers)?`, [r`LayerNorm`, r`BatchNorm`, r`Dropout`, r`Softmax`], r`BatchNorm usa estatísticas do lote; LayerNorm, as do próprio exemplo, por isso não depende do tamanho do lote.`),
        mt(3, ['l2-regularization', 'dropout', 'activation-normalization', 'gradient-clipping'], 'Associe cada técnica ao problema que ataca.', [['L2', 'pesos grandes e overfitting'], ['Dropout', 'dependência de poucos neurônios'], ['Normalização', 'ativações com escala instável'], ['Recorte do gradiente', 'passos explosivos']], r`Cada ferramenta tem um alvo.`),
      ]),
    ];
  })(),
};
