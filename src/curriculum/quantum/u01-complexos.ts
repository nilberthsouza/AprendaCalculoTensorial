import type { Unit } from '@/types/curriculum';
import { lesson } from '../helpers';
import { r, unitKit } from './kit';
import { complexosPassos } from './u01a-complexos-passos';

const { card, ch, num, vc, mt, od } = unitKit('qc-complexos');

/** Convenção do curso: $\langle u|v\rangle=\sum_i \overline{u_i}\,v_i$ (conjuga o primeiro argumento); $i^2=-1$. */
export const qcComplexos: Unit = {
  id: 'qc-complexos',
  title: 'Números complexos e vetores em ℂⁿ',
  summary: 'Complexos, conjugado, módulo e fase; vetores com entradas complexas, norma, normalização e produto interno.',
  prerequisites: [],
  objectives: ['Somar, multiplicar e conjugar números complexos.', 'Calcular o módulo e usar a forma polar e^{iθ} (fase).', 'Calcular a norma e normalizar vetores de ℂⁿ.', 'Calcular o produto interno conjugando o primeiro vetor.'],
  // As duas lições de entrada vêm antes; `qc-complexos-1` (a primeira escrita) fica como consolidação.
  lessons: (() => {
    const c = card(1);
    return [
      ...complexosPassos,
      lesson('qc-complexos-1', 'Complexos, vetores e produto interno', 'A matemática de números e vetores que descreve os estados quânticos.', [
        c('Números complexos', r`Um **número complexo** é $z=a+bi$, com $a,b$ reais e $i^2=-1$. Chamamos $a$ de parte real e $b$ de parte imaginária. Somamos parte com parte: $(3+2i)+(1-i)=4+i$. Multiplicamos distribuindo e usando $i^2=-1$: $(1+i)(2-i)=2-i+2i-i^2=2+i+1=3+i$. Todo estado quântico terá componentes desse tipo.`),
        c('Conjugado e módulo', r`O **conjugado** de $z=a+bi$ é $\bar z=a-bi$ (troca o sinal de $i$). O produto $z\bar z=a^2+b^2$ é real e não negativo; seu valor é o **módulo ao quadrado**, $|z|^2$. Assim $|3+4i|^2=9+16=25$ e $|3+4i|=5$. Cuidado: $|z|^2$ **não** é $z^2$ (por exemplo $(1+i)^2=2i$, mas $|1+i|^2=2$).`),
        c('Forma polar e fase', r`Todo complexo escreve-se $z=|z|\,e^{i\theta}$, onde $e^{i\theta}=\cos\theta+i\sin\theta$ (fórmula de Euler) e $\theta$ é a **fase**. Alguns valores: $e^{i0}=1$, $e^{i\pi/2}=i$, $e^{i\pi}=-1$, $e^{i3\pi/2}=-i$. Sempre $|e^{i\theta}|=1$. Multiplicar dois desses soma as fases: $e^{ia}e^{ib}=e^{i(a+b)}$. Geometricamente, multiplicar por $e^{i\theta}$ **gira** o ponto do plano por $\theta$ sem mudar sua distância à origem.`),
        c('Vetores em ℂⁿ e norma', r`Um vetor de $\mathbb C^n$ é uma lista de $n$ complexos, como $v=(1,\,i)$. Somamos e multiplicamos por escalares componente a componente. A **norma** é $\|v\|=\sqrt{\sum_i |v_i|^2}$. Para $v=(1,i)$: $\|v\|^2=|1|^2+|i|^2=2$. Em computação quântica, estados válidos têm **norma 1**.`),
        c('Normalização', r`Para **normalizar** um vetor não nulo $v$ dividimos por sua norma: $\hat v=v/\|v\|$. Exemplo: $v=(3,4)$ tem $\|v\|=5$, logo $\hat v=(3/5,\,4/5)$, que tem norma $\sqrt{9/25+16/25}=1$. Dividir por um escalar positivo não muda a direção, só o comprimento.`),
        c('Produto interno', r`O **produto interno** de $u,v\in\mathbb C^n$ é $\langle u|v\rangle=\sum_i \overline{u_i}\,v_i$ — **conjugamos o primeiro**. Então $\langle v|v\rangle=\sum|v_i|^2=\|v\|^2\ge0$ é sempre real. Dois vetores são **ortogonais** quando $\langle u|v\rangle=0$. Exemplo: $u=(1,i)$, $v=(i,1)$ dão $\overline1\cdot i+\bar i\cdot1=i-i=0$.`),
        ch('complete', 1, ['complex-numbers'], r`Calcule o produto $(1+i)(2-i)$.`, ['$3+i$', '$3-i$', '$2+i$', '$1+i$'], r`$(1+i)(2-i)=2-i+2i-i^2=2+i+1=3+i$, pois $i^2=-1$.`),
        num('mental', 1, ['complex-numbers'], r`Qual é a parte imaginária de $(3+2i)+(1-i)$?`, 1, r`Somando as partes imaginárias: $2+(-1)=1$. O resultado é $4+i$.`),
        num('mental', 1, ['complex-modulus'], r`Qual é o módulo $|3+4i|$?`, 5, r`$|z|^2=3^2+4^2=25$, logo $|z|=5$.`),
        ch('error', 3, ['complex-modulus'], r`Um aluno calculou $|1+i|^2$ como $1^2+i^2=1-1=0$. Qual é o erro?`, [r`O módulo ao quadrado é $a^2+b^2$ com $b$ real: $1^2+1^2=2$, não $z^2$.`, r`Faltou conjugar o número depois de elevar ao quadrado.`, r`O correto é $|1+i|^2=1+i$.`, r`Não há erro: $|1+i|^2=0$.`], r`$|z|^2=z\bar z=(1+i)(1-i)=1-i^2=2$. Usar $i^2=-1$ dentro do módulo é confundir $|z|^2$ com $z^2$.`),
        mt(2, ['complex-conjugate'], 'Associe cada número ao seu conjugado.', [[r`$2+3i$`, r`$2-3i$`], [r`$i$`, r`$-i$`], [r`$5$`, r`$5$ (real)`], [r`$-1+i$`, r`$-1-i$`]], r`Conjugar troca o sinal da parte imaginária; números reais não mudam.`),
        ch('notation', 2, ['euler-formula'], r`Quanto vale $e^{i\pi}$?`, ['$-1$', '$1$', '$i$', '$-i$'], r`$e^{i\pi}=\cos\pi+i\sin\pi=-1+0i=-1$.`),
        num('mental', 2, ['euler-formula', 'complex-modulus'], r`Qual é o módulo de $e^{i\pi/3}$?`, 1, r`$|e^{i\theta}|=\sqrt{\cos^2\theta+\sin^2\theta}=1$ para qualquer fase $\theta$.`),
        ch('geometric', 3, ['euler-formula'], r`No plano complexo, o que faz multiplicar um número $z$ por $e^{i\theta}$?`, ['Gira $z$ por um ângulo $\\theta$, mantendo $|z|$', 'Estica $z$ por um fator $\\theta$', 'Reflete $z$ no eixo real', 'Soma $\\theta$ à parte real de $z$'], r`$|z\,e^{i\theta}|=|z|$ e a fase soma $\theta$: é uma rotação em torno da origem.`),
        num('written', 2, ['norm'], r`Calcule a norma de $v=(1,\,i,\,-1+i)$.`, 2, r`$\|v\|^2=|1|^2+|i|^2+|-1+i|^2=1+1+2=4$, logo $\|v\|=2$.`),
        vc('written', 3, ['normalization'], r`Normalize $v=(3,4)$. Escreva o vetor resultante.`, [0.6, 0.8], r`$\|v\|=5$; dividimos cada componente: $(3/5,\,4/5)$.`, { placeholder: 'Ex.: (3/5, 4/5)' }),
        num('written', 3, ['inner-product'], r`Calcule $\langle u|v\rangle$ para $u=(1,i)$ e $v=(i,1)$ (conjugue o primeiro).`, 0, r`$\bar1\cdot i+\bar i\cdot 1=i+(-i)=0$: os vetores são ortogonais.`),
        ch('pattern', 4, ['inner-product', 'norm'], r`Para qualquer vetor $v\in\mathbb C^n$, o que se pode dizer de $\langle v|v\rangle$?`, ['É real e não negativo, igual a $\\|v\\|^2$', 'Pode ser um complexo qualquer', 'É sempre 1', 'É sempre 0'], r`$\langle v|v\rangle=\sum\overline{v_i}v_i=\sum|v_i|^2$. Por isso conjugamos o primeiro vetor: sem isso, $\langle v|v\rangle$ não seria uma “distância ao quadrado”.`),
        od(5, ['normalization'], 'Monte o procedimento para normalizar um vetor.', ['Calcular $\\|v\\|^2=\\sum_i|v_i|^2$', 'Tirar a raiz para obter $\\|v\\|$', 'Dividir cada componente por $\\|v\\|$', 'Conferir que a nova norma é $1$'], r`Soma dos módulos ao quadrado, raiz, divisão componente a componente, e teste final.`, ['Somar as componentes sem módulo', 'Multiplicar cada componente por $\\|v\\|$']),
        ch('complete', 5, ['normalization'], r`Para que valor de $a>0$ o vetor $(a,a)$ tem norma 1?`, [r`$\frac{1}{\sqrt2}$`, r`$\frac12$`, r`$\sqrt2$`, r`$1$`], r`$\|(a,a)\|^2=2a^2=1\Rightarrow a=1/\sqrt2$. Este vetor reaparecerá como o estado $|+\rangle$.`),
      ]),
    ];
  })(),
};
