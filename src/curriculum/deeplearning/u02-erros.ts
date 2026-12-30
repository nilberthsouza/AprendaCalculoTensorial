import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od } = unitKit('dl-erros');
const x = unitKit('dl-erros', 100);

/** Convenção: $e=\hat y-y$; $\mathrm{MAE}=\frac1n\sum|e|$; $\mathrm{RMSE}=\sqrt{\mathrm{MSE}}$; precisão $=TP/(TP+FP)$; revocação $=TP/(TP+FN)$; $F_1=2TP/(2TP+FP+FN)$. */
export const dlErros: Unit = {
  id: 'dl-erros',
  title: 'Tipos de erro e métricas',
  summary: 'MAE, MSE, RMSE, matriz de confusão, precisão, revocação e F1; viés, variância, overfitting e validação.',
  prerequisites: ['dl-regressao'],
  objectives: ['Calcular MAE, MSE e RMSE.', 'Ler uma matriz de confusão e calcular precisão, revocação e F1.', 'Diagnosticar overfitting e underfitting.', 'Separar treino, validação e teste.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-erros-1', 'Medindo o erro', 'Perdas de regressão e métricas de classificação.', [
        c('MAE, MSE e RMSE', r`O **MAE** $=\tfrac1n\sum|e_i|$ é a média dos erros em módulo e está na unidade de $y$. O **MSE** eleva ao quadrado e **pune muito os erros grandes** (outliers). O **RMSE** $=\sqrt{\mathrm{MSE}}$ volta à unidade de $y$.`, { key: r`MSE pune outliers; RMSE $=\sqrt{\text{MSE}}$ volta à unidade de $y$.` }),
        c('Matriz de confusão', r`Em classificação binária, cada previsão é **VP** (verdadeiro positivo), **FP** (falso positivo), **FN** (falso negativo) ou **VN** (verdadeiro negativo). **Acurácia** $=\dfrac{VP+VN}{\text{total}}$.`, { key: r`Acurácia $=(VP+VN)/\text{total}$.` }),
        c('Precisão, revocação e F1', r`**Precisão** $=\dfrac{VP}{VP+FP}$: dos que previ positivos, quantos eram. **Revocação** $=\dfrac{VP}{VP+FN}$: dos positivos reais, quantos achei. **F1** é a média harmônica: $F_1=\dfrac{2VP}{2VP+FP+FN}$.`, { key: r`Precisão: pureza dos alarmes. Revocação: cobertura dos casos reais.` }),
        num('mental', 1, ['mae'], r`Os resíduos são $1,-1,2,-2$. Qual é o MAE?`, 1.5, r`$(1+1+2+2)/4=6/4=1{,}5$.`),
        num('mental', 2, ['mse', 'outlier'], r`Os resíduos são $1,1,1,9$ (um outlier). Qual é o MSE?`, 21, r`$(1+1+1+81)/4=84/4=21$. O MAE seria só $12/4=3$: o MSE é dominado pelo outlier.`),
        num('mental', 2, ['rmse'], r`Se o $\mathrm{MSE}=9$, qual é o RMSE?`, 3, r`$\sqrt9=3$, na mesma unidade de $y$.`),
        ch('pattern', 2, ['mae', 'mse', 'outlier'], r`Seu conjunto tem alguns outliers enormes que **não** devem dominar o treino. Qual perda é mais robusta?`, [r`MAE`, r`MSE`, r`MSE ao cubo`, r`Todas se comportam igual`], r`O MAE cresce linearmente com o erro; o MSE, quadraticamente.`),
        num('written', 3, ['precision', 'recall'], r`Um classificador teve $VP=6$, $FP=2$, $FN=6$ e $VN=86$. Qual é a **precisão**?`, 0.75, r`$VP/(VP+FP)=6/8=0{,}75$.`),
        num('written', 3, ['recall'], r`Com os mesmos números ($VP=6$, $FP=2$, $FN=6$), qual é a **revocação**?`, 0.5, r`$VP/(VP+FN)=6/12=0{,}5$: achou só metade dos positivos reais.`),
        num('written', 4, ['f1-score'], r`Com $VP=6$, $FP=2$, $FN=6$, qual é o $F_1=2VP/(2VP+FP+FN)$?`, 0.6, r`$12/(12+2+6)=12/20=0{,}6$ (a média harmônica de $0{,}75$ e $0{,}5$).`),
        num('mental', 3, ['accuracy', 'class-imbalance'], r`Em $100$ casos, só $1$ é positivo. Um modelo que **sempre** responde “negativo” tem qual acurácia (em decimal)?`, 0.99, r`Acerta $99$ de $100$. A acurácia engana quando as classes são desbalanceadas; aqui a revocação é $0$.`),
        ch('error', 3, ['accuracy', 'class-imbalance'], r`“Um modelo com $99\%$ de acurácia é sempre excelente.” Qual é o erro?`, [r`Com classes desbalanceadas, prever sempre a classe majoritária já dá alta acurácia; veja precisão e revocação`, r`Não há erro`, r`A acurácia nunca passa de $90\%$`, r`$99\%$ de acurácia é impossível`], r`Acurácia ignora que tipo de erro foi cometido.`),
        ch('pattern', 3, ['precision', 'recall'], r`Num exame médico, perder um doente (FN) é gravíssimo. Qual métrica priorizar?`, [r`Revocação`, r`Precisão`, r`Acurácia apenas`, r`MSE`], r`Revocação alta significa deixar escapar poucos casos positivos.`),
        mt(3, ['precision', 'recall', 'accuracy', 'f1-score'], 'Associe cada métrica à sua fórmula.', [['Precisão', r`$\dfrac{VP}{VP+FP}$`], ['Revocação', r`$\dfrac{VP}{VP+FN}$`], ['Acurácia', r`$\dfrac{VP+VN}{\text{total}}$`], [r`$F_1$`, r`$\dfrac{2VP}{2VP+FP+FN}$`]], r`Cada uma responde a uma pergunta diferente sobre os erros.`),
        x.od(2, ['f1-score', 'precision', 'recall'], 'Ordene o cálculo do $F_1$ de um classificador.', ['Contar $VP$, $FP$ e $FN$', 'Calcular a precisão $VP/(VP+FP)$', 'Calcular a revocação $VP/(VP+FN)$', 'Combinar as duas na média harmônica $F_1$'], r`O $F_1$ depende da precisão e da revocação, que dependem das contagens.`, ['Somar precisão e revocação sem normalizar']),
      ]),
      lesson('dl-erros-2', 'Generalização: treino, validação e teste', 'Underfitting, overfitting e como medir honestamente.', [
        c2('Overfitting e underfitting', r`**Underfitting**: o modelo é simples demais; erro alto no treino **e** na validação (alto **viés**). **Overfitting**: o modelo decora o treino; erro baixo no treino e alto na validação (alta **variância**). O que importa é a **generalização**: erro em dados novos.`, { key: r`Overfitting: treino ótimo, validação ruim.` }),
        c2('Treino, validação e teste', r`Divide-se o conjunto: **treino** (ajusta os parâmetros), **validação** (escolhe hiperparâmetros e quando parar) e **teste** (nota final, usado uma vez). Olhar o teste para decidir transforma-o em validação e **vaza** informação.`, { key: r`O conjunto de teste não pode influenciar nenhuma decisão.` }),
        c2('Validação cruzada e regularização', r`Na **validação cruzada** em $k$ partes, o dado é dividido em $k$ blocos; cada bloco serve uma vez de validação e os outros $k-1$ de treino. **Regularização** (penalidade em $w$, dropout, parada antecipada) combate o overfitting.`, { key: r`$k$-fold: $k$ treinos, cada bloco valida uma vez.` }),
        ch('pattern', 2, ['overfitting'], r`Erro de treino $0{,}01$ e erro de validação $0{,}30$. O diagnóstico mais provável é:`, [r`Overfitting`, r`Underfitting`, r`Modelo perfeito`, r`Taxa de aprendizado pequena demais, apenas`], r`Grande diferença entre treino e validação indica decoreba do treino.`),
        ch('pattern', 2, ['underfitting'], r`Erro de treino $0{,}30$ e erro de validação $0{,}31$. O diagnóstico mais provável é:`, [r`Underfitting (alto viés)`, r`Overfitting`, r`Vazamento de dados`, r`Modelo ótimo`], r`O modelo nem acerta o treino: falta capacidade ou treino.`),
        num('mental', 2, ['cross-validation'], r`Num conjunto de $100$ exemplos com validação cruzada em $5$ partes, quantos exemplos há em cada **bloco de validação**?`, 20, r`$100/5=20$ (e $80$ de treino em cada rodada).`),
        num('mental', 2, ['train-val-test'], r`Divisão $70/15/15$ de $2000$ exemplos: quantos vão para **treino**?`, 1400, r`$0{,}70\cdot2000=1400$ (validação $300$, teste $300$).`),
        ch('error', 3, ['train-val-test'], r`“Para escolher a melhor taxa de aprendizado, testei várias no conjunto de **teste** e fiquei com a melhor.” Qual é o problema?`, [r`O teste passou a guiar uma decisão e deixou de medir generalização; use a validação`, r`Não há problema`, r`O teste é sempre pequeno demais`, r`Taxa de aprendizado não é hiperparâmetro`], r`Hiperparâmetros se escolhem na validação; o teste vem uma única vez, no fim.`),
        ch('complete', 3, ['bias-variance'], r`Complete a decomposição do erro esperado de predição:`, [r`\text{viés}^2+\text{variância}+\text{ruído}`, r`\text{viés}+\text{variância}`, r`\text{viés}\times\text{variância}`, r`\text{variância}-\text{ruído}`], r`O erro esperado soma o viés ao quadrado, a variância do modelo entre amostras de treino e o ruído irredutível dos dados.`, { math: r`\mathbb E[(\hat y-y)^2]=${BLANK}` }),
        ch('naming', 2, ['data-leakage'], r`Informação do conjunto de teste “vazando” para o treino, inflando a nota, chama-se:`, [r`Vazamento de dados (data leakage)`, r`Regularização`, r`Normalização`, r`Validação cruzada`], r`Qualquer pista do teste no treino invalida a avaliação.`),
        ch('geometric', 3, ['overfitting', 'bias-variance'], r`À medida que a capacidade do modelo cresce, o erro de **treino** só diminui, mas o de **validação** desce e depois sobe. A subida indica:`, [r`Começo do overfitting`, r`Começo do underfitting`, r`Erro de arredondamento`, r`Que o treino parou`], r`A curva em “U” da validação marca o ponto de equilíbrio entre viés e variância.`),
        mt(3, ['overfitting', 'underfitting', 'regularization', 'train-val-test'], 'Associe cada ideia ao seu papel.', [['Overfitting', 'treino ótimo, validação ruim'], ['Underfitting', 'treino e validação ruins'], ['Regularização', 'penaliza complexidade'], ['Conjunto de teste', 'nota final, usado uma vez']], r`Os quatro se encaixam no ciclo de treinar e avaliar.`),
        od(3, ['train-val-test'], 'Ordene um fluxo honesto de avaliação.', ['Separar treino, validação e teste', 'Treinar com o treino', 'Ajustar hiperparâmetros com a validação', 'Medir uma única vez no teste'], r`O teste só entra depois de todas as decisões estarem tomadas.`, ['Escolher hiperparâmetros olhando o teste']),
      ]),
    ];
  })(),
};
