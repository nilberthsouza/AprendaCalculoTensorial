import type { Unit } from '@/types/curriculum';
import { BLANK, lesson } from '../helpers';
import { r, unitKit } from './kit';

const { card, ch, num, mt, od } = unitKit('dl-backprop');
const x = unitKit('dl-backprop', 100);

/**
 * Convenção: a derivada de $L$ em relação a um valor $u$ do grafo é o “gradiente de $u$”, escrito $\bar u=\partial L/\partial u$.
 * O gradiente $\nabla L$ tem componentes $\partial L/\partial w_i$ (um covetor: age sobre passos $\Delta w$ pela diferencial $dL=\sum_i\partial_iL\,\Delta w_i$).
 */
export const dlBackprop: Unit = {
  id: 'dl-backprop',
  title: 'Backpropagation',
  summary: 'Regra da cadeia em grafos, passo direto e passo reverso, soma de caminhos, gradiente como covetor e problemas de gradiente.',
  prerequisites: ['dl-neuronio'],
  objectives: ['Aplicar a regra da cadeia a um grafo computacional.', 'Fazer o passo reverso numa rede minúscula.', 'Somar os gradientes de caminhos múltiplos.', 'Interpretar o gradiente como covetor e verificar gradientes numericamente.'],
  lessons: (() => {
    const c = card(1);
    const c2 = card(2);
    return [
      lesson('dl-backprop-1', 'A regra da cadeia em grafos', 'Passo direto, passo reverso e soma de caminhos.', [
        c('Grafo computacional', r`Uma rede é uma cadeia de operações simples, um **grafo**. No **passo direto** (forward) calculamos cada valor até a perda $L$. No **passo reverso** (backward) propagamos $\dfrac{\partial L}{\partial u}$ para trás, nó a nó.`, { key: r`Forward calcula valores; backward calcula derivadas.` }),
        c('Regra da cadeia', r`Se $L$ depende de $a$ e $a$ depende de $w$, então $\dfrac{\partial L}{\partial w}=\dfrac{\partial L}{\partial a}\cdot\dfrac{\partial a}{\partial w}$. Cada nó multiplica o gradiente que **chega** pela sua derivada **local**. Exemplo: $a=wx$, $L=(a-y)^2$ dá $\dfrac{\partial L}{\partial w}=2(a-y)\cdot x$.`, { key: r`Gradiente que chega × derivada local.`, math: [r`\frac{\partial L}{\partial w}=\frac{\partial L}{\partial a}\,\frac{\partial a}{\partial w}`] }),
        c('Caminhos múltiplos somam', r`Se uma variável alimenta **dois** ramos que chegam a $L$, os gradientes dos ramos **se somam**. Exemplo: $L=a\,b$ com $a=x$ e $b=x+1$: $\dfrac{dL}{dx}=b\cdot1+a\cdot1=2x+1$.`, { key: r`Um nó usado duas vezes: some os gradientes.` }),
        num('mental', 2, ['chain-rule-graph'], r`$a=wx$ e $L=(a-y)^2$ com $x=2$, $y=1$ e $w=3$. Quanto vale $\partial L/\partial a=2(a-y)$?`, 10, r`$a=6$, então $2(6-1)=10$.`),
        num('mental', 2, ['chain-rule-graph', 'backpropagation'], r`Com os mesmos valores ($x=2$), quanto vale $\partial L/\partial w=\dfrac{\partial L}{\partial a}\cdot\dfrac{\partial a}{\partial w}$?`, 20, r`$\partial a/\partial w=x=2$, e $10\cdot2=20$.`),
        num('written', 3, ['backpropagation', 'chain-rule-graph'], r`Rede minúscula: $h=\mathrm{ReLU}(w_1x)$, $\hat y=w_2h$ e $L=\tfrac12(\hat y-y)^2$, com $x=1$, $w_1=2$, $w_2=3$, $y=4$. Quanto vale $\partial L/\partial\hat y=\hat y-y$? (calcule antes $h$ e $\hat y$)`, 2, r`$h=2$, $\hat y=6$ e $\partial L/\partial\hat y=6-4=2$.`),
        num('written', 3, ['backpropagation', 'chain-rule-graph'], r`Na mesma rede, quanto vale $\partial L/\partial w_2=\dfrac{\partial L}{\partial\hat y}\cdot h$?`, 4, r`$\partial\hat y/\partial w_2=h=2$, então $2\cdot2=4$.`),
        num('written', 4, ['backpropagation', 'chain-rule-graph', 'relu'], r`Na mesma rede, quanto vale $\partial L/\partial w_1$? (use $\partial L/\partial h=\partial L/\partial\hat y\cdot w_2$ e $\mathrm{ReLU}'(2)=1$)`, 6, r`$\partial L/\partial h=2\cdot3=6$; ReLU deixa passar ($z=2>0$) e $\partial(w_1x)/\partial w_1=x=1$. Logo $6\cdot1\cdot1=6$.`),
        num('mental', 3, ['path-sum'], r`$L=a\,b$ com $a=x$ e $b=x+1$. Quanto vale $dL/dx$ em $x=2$?`, 5, r`Dois caminhos: $b\cdot1+a\cdot1=3+2=5$ (confere com $L=x^2+x\Rightarrow 2x+1=5$).`),
        ch('error', 3, ['chain-rule-graph'], r`“Na regra da cadeia, o gradiente que chega a um nó é **somado** à derivada local.” Qual é o erro?`, [r`Multiplica-se pela derivada local; somam-se apenas gradientes de caminhos diferentes`, r`Não há erro`, r`Divide-se pela derivada local`, r`Ignora-se o gradiente que chega`], r`Cadeia: produto ao longo de um caminho; soma entre caminhos.`),
        ch('complete', 2, ['chain-rule-graph'], r`Complete a regra da cadeia para $L(a(w))$:`, [r`\dfrac{\partial L}{\partial a}\cdot\dfrac{\partial a}{\partial w}`, r`\dfrac{\partial L}{\partial a}+\dfrac{\partial a}{\partial w}`, r`\dfrac{\partial a}{\partial L}\cdot\dfrac{\partial a}{\partial w}`, r`\dfrac{\partial L}{\partial a}\big/\dfrac{\partial a}{\partial w}`], r`Produto das derivadas ao longo da cadeia $w\to a\to L$.`, { math: r`\dfrac{\partial L}{\partial w}=${BLANK}` }),
        od(3, ['backpropagation'], 'Ordene uma iteração de treinamento com backpropagation.', ['Passo direto: calcular as ativações e a perda $L$', 'Passo reverso: calcular $\\partial L/\\partial w$ de cada parâmetro', 'Atualizar $w\\leftarrow w-\\eta\\,\\partial L/\\partial w$', 'Zerar os gradientes e passar ao próximo lote'], r`Forward, backward, atualização e recomeço.`, ['Atualizar os pesos antes do passo direto']),
      ]),
      lesson('dl-backprop-2', 'Gradiente, covetor e armadilhas', 'O que o gradiente é de fato, como conferi-lo e quando ele some.', [
        c2('Gradiente e diferencial', r`Com muitos parâmetros, $\nabla L=(\partial L/\partial w_1,\dots)$ reúne as derivadas parciais. Ele é a **diferencial** $dL$ escrita em componentes: dado um passo $\Delta w$, a variação de primeira ordem é $dL(\Delta w)=\sum_i\dfrac{\partial L}{\partial w_i}\Delta w_i$. É um **covetor** que age sobre passos.`, { key: r`$dL(\Delta w)=\sum_i\partial_iL\,\Delta w_i$ (covetor × vetor).`, math: [r`dL(\Delta w)=\sum_i\frac{\partial L}{\partial w_i}\Delta w_i`] }),
        c2('Conferência numérica', r`Para checar uma derivada, compare com a **diferença central**: $\dfrac{f(x+h)-f(x-h)}{2h}$. Se a diferença for grande, há erro no passo reverso. Para $f=x^2$ em $x=3$ e $h=1$ dá $\dfrac{16-4}{2}=6=2x$.`, { key: r`Diferença central: $\dfrac{f(x+h)-f(x-h)}{2h}$.` }),
        c2('Gradientes que somem ou explodem', r`Em redes profundas o gradiente é um **produto** de muitos fatores. Se os fatores são $<1$ (a derivada da sigmoide vale no máximo $\tfrac14$), o produto **some**; se $>1$, **explode**. Remédios: ReLU, inicialização cuidadosa, normalização, conexões residuais e recorte do gradiente.`, { key: r`Muitos fatores $<1$: some. Muitos $>1$: explode.` }),
        num('mental', 2, ['gradient-covector'], r`O gradiente é $\nabla L=(2,-1)$ e o passo é $\Delta w=(1,3)$. Quanto vale a variação $dL(\Delta w)=\sum_i\partial_iL\,\Delta w_i$?`, -1, r`$2\cdot1+(-1)\cdot3=-1$: neste passo a perda cai (a primeira ordem).`),
        num('mental', 3, ['gradient-descent', 'gradient-covector'], r`Com $\nabla L=(2,-1)$, o passo da descida é $\Delta w=-\eta\,\nabla L$ com $\eta=0{,}1$. Quanto vale $dL(\Delta w)=-\eta\,\|\nabla L\|^2$?`, -0.5, r`$\|\nabla L\|^2=4+1=5$ e $-0{,}1\cdot5=-0{,}5$: a perda cai na primeira ordem.`),
        ch('pattern', 3, ['gradient-covector'], r`Qual é a melhor descrição do gradiente $\nabla L$ no contexto de otimização?`, [r`Um objeto que recebe um passo $\Delta w$ e devolve a variação de primeira ordem de $L$`, r`O próprio passo a ser dado, sem precisar do sinal de menos`, r`O valor mínimo da perda`, r`A matriz de pesos da última camada`], r`É a diferencial $dL$ em componentes; o passo da descida é $-\eta\,\nabla L$ (via a métrica usual).`),
        num('mental', 2, ['numerical-gradient'], r`Para $f(x)=x^2$, $x=3$ e $h=1$, quanto vale $\dfrac{f(x+h)-f(x-h)}{2h}$?`, 6, r`$(16-4)/2=6$, exatamente $f'(3)=2\cdot3$ (para parábolas a diferença central é exata).`),
        num('mental', 3, ['vanishing-gradient'], r`A derivada da sigmoide vale no máximo $\tfrac14$. Em $3$ camadas sigmoides em sequência, o fator do gradiente é no máximo:`, 0.015625, r`$(1/4)^3=1/64=0{,}015625$: o gradiente encolhe muito rápido.`),
        ch('pattern', 3, ['vanishing-gradient'], r`Qual destas medidas **ajuda** contra o gradiente que some em redes profundas?`, [r`Usar ReLU e conexões residuais`, r`Usar sigmoides em todas as camadas`, r`Diminuir a taxa de aprendizado a zero`, r`Remover o viés`], r`ReLU tem derivada $1$ onde está ativa; atalhos residuais dão um caminho sem encolhimento.`),
        ch('error', 3, ['exploding-gradient'], r`“Se o gradiente explode, a solução é aumentar a taxa de aprendizado.” Qual é o erro?`, [r`Aumentar $\eta$ piora; recorta-se a norma do gradiente e/ou reduz-se $\eta$`, r`Não há erro`, r`Gradiente que explode nunca ocorre`, r`A solução é remover a função de perda`], r`Passos maiores amplificam a explosão. Usa-se gradient clipping e taxas menores.`),
        ch('naming', 2, ['autodiff'], r`Como se chama a técnica que calcula derivadas exatas aplicando a regra da cadeia a um grafo computacional?`, [r`Diferenciação automática (autodiff)`, r`Diferenças finitas`, r`Derivação simbólica à mão`, r`Validação cruzada`], r`Frameworks (PyTorch, JAX) fazem isso; o modo reverso é o backpropagation.`),
        mt(3, ['backpropagation', 'autodiff', 'numerical-gradient', 'vanishing-gradient'], 'Associe cada termo à sua descrição.', [['Passo direto', 'calcula valores e a perda'], ['Passo reverso', 'propaga $\\partial L/\\partial u$ para trás'], ['Diferença central', 'confere um gradiente numericamente'], ['Gradiente que some', 'produto de fatores menores que $1$']], r`Quatro ideias que aparecem juntas no treinamento.`),
        x.od(3, ['numerical-gradient', 'backpropagation'], 'Ordene a conferência numérica de um gradiente.', ['Calcular o gradiente analítico pelo backprop', 'Escolher um passo pequeno $h$', 'Calcular $\\dfrac{f(x+h)-f(x-h)}{2h}$', 'Comparar os dois valores'], r`Se coincidirem (até o erro numérico), o passo reverso está correto.`, ['Usar um $h$ enorme para ser mais preciso']),
      ]),
    ];
  })(),
};
