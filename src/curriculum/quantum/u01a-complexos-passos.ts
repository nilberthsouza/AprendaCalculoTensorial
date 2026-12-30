import type { Lesson } from '@/types/curriculum';
import { lesson } from '../helpers';
import { r, unitKit } from './kit';

/**
 * Duas lições de entrada para o nível “Números complexos”, ANTES da lição `qc-complexos-1` (que ficou como
 * consolidação). Pensadas para quem nunca viu complexos: quase tudo é reconhecer, escolher, associar e montar;
 * as poucas contas digitadas vêm no fim e cabem no rascunho/calculadora. Ids de exercício a partir de 101
 * (os antigos 1–14 não mudam, para não apagar histórico).
 */
const { card, ch, num, mt, od } = unitKit('qc-complexos', 100);

export const complexosPassos: Lesson[] = [
  (() => {
    const c = card(2);
    return lesson('qc-complexos-2', 'O número i e o plano complexo', 'O que é i, parte real e imaginária, o plano, somar, conjugar e medir.', [
      c('Um número novo: o i', r`Nenhum número real elevado ao quadrado dá $-1$. Então inventamos um: $i$, definido por $i^2=-1$. As potências repetem de 4 em 4: $i^1=i$, $i^2=-1$, $i^3=-i$, $i^4=1$, e depois recomeça.`, { key: r`A única regra nova: $i^2=-1$.` }),
      c('Parte real e parte imaginária', r`Um complexo é $z=a+bi$. A **parte real** é $a$; a **parte imaginária** é $b$ (só o número, sem o $i$). Em $3+2i$: real $3$, imaginária $2$. Em $5-4i$: real $5$, imaginária $-4$. Um real como $5$ é o complexo $5+0i$.`, { key: r`Parte imaginária é o número que multiplica $i$, com o sinal.` }),
      c('O plano complexo', r`Desenhamos $a+bi$ como o ponto $(a,b)$: eixo horizontal para a parte real, vertical para a imaginária. Assim $3+2i$ é o ponto $(3,2)$ e $-2i$ é o ponto $(0,-2)$. Somar complexos é somar as setas, componente a componente.`),
      c('Somar e subtrair', r`Soma-se parte com parte: $(2+3i)+(1-5i)=3-2i$. Na subtração, o sinal de menos vale para **os dois** termos do segundo: $(2+3i)-(1-5i)=1+8i$, porque $-(-5i)=+5i$.`, { key: r`Subtrair $(1-5i)$ é tirar $1$ e somar $5i$.` }),
      c('Conjugado e módulo', r`O **conjugado** de $a+bi$ é $a-bi$: reflexo no eixo real. O **módulo** $|z|$ é a distância do ponto à origem, por Pitágoras: $|a+bi|=\sqrt{a^2+b^2}$. Por exemplo $|3+4i|=\sqrt{9+16}=5$.`),
      ch('naming', 1, ['complex-numbers'], r`Qual propriedade define o número $i$?`, [r`$i^2=-1$`, r`$i=-1$`, r`$i^2=1$`, r`$i=0$`], r`$i$ é o número cujo quadrado é $-1$. Ele **não** é igual a $-1$.`),
      ch('complete', 1, ['complex-numbers'], r`Quanto vale $i^2$?`, ['$-1$', '$1$', '$i$', '$-i$'], r`Por definição, $i^2=-1$.`),
      ch('pattern', 1, ['complex-numbers'], r`Qual é a **parte real** de $3+2i$?`, ['$3$', '$2$', '$2i$', '$5$'], r`Em $a+bi$ a parte real é $a$: aqui, $3$.`),
      ch('pattern', 1, ['complex-numbers'], r`Qual é a **parte imaginária** de $5-4i$?`, ['$-4$', '$4$', '$-4i$', '$5$'], r`É o número que multiplica $i$, com o sinal: $-4$.`),
      mt(2, ['complex-plane'], r`Associe cada número ao ponto do plano complexo.`, [[r`$2+3i$`, r`$(2,3)$`], [r`$-1+4i$`, r`$(-1,4)$`], [r`$5$`, r`$(5,0)$`], [r`$-2i$`, r`$(0,-2)$`]], r`A parte real vira a coordenada horizontal e a imaginária a vertical. Um real puro fica no eixo horizontal; um imaginário puro, no vertical.`),
      ch('geometric', 2, ['complex-plane'], r`Onde fica o ponto $-3+2i$ no plano complexo?`, ['À esquerda do eixo vertical e acima do eixo horizontal', 'À direita do eixo vertical e acima do eixo horizontal', 'À esquerda do eixo vertical e abaixo do eixo horizontal', 'À direita do eixo vertical e abaixo do eixo horizontal'], r`Parte real $-3<0$: esquerda. Parte imaginária $2>0$: acima.`),
      ch('complete', 2, ['complex-numbers'], r`Quanto vale $i^3=i^2\cdot i$?`, ['$-i$', '$i$', '$-1$', '$1$'], r`$i^3=i^2\cdot i=(-1)\cdot i=-i$.`),
      od(2, ['complex-numbers'], r`Monte a soma $(2+3i)+(1-5i)$.`, [r`Somar as partes reais: $2+1=3$`, r`Somar as partes imaginárias: $3+(-5)=-2$`, r`Juntar: $3-2i$`], r`Parte real com parte real, imaginária com imaginária, e depois juntar.`, [r`Multiplicar as partes reais: $2\cdot1=2$`, r`Resultado: $3+8i$`]),
      ch('pattern', 2, ['complex-numbers'], r`Quanto vale $(4+i)+(2+3i)$?`, ['$6+4i$', '$6+3i$', '$8+4i$', '$5+4i$'], r`Reais: $4+2=6$. Imaginárias: $1+3=4$. Resultado $6+4i$.`),
      ch('geometric', 3, ['complex-plane'], r`No plano complexo, somar dois números corresponde a…`, ['somar as duas setas, componente a componente', 'multiplicar os comprimentos das setas', 'girar uma seta em torno da outra', 'refletir uma seta no eixo real'], r`A soma é a diagonal do paralelogramo: real com real, imaginária com imaginária.`),
      ch('error', 3, ['complex-numbers'], r`Um aluno calculou $(2+3i)-(1-5i)=1-2i$. Qual é o erro?`, [r`Esqueceu que o menos vale para os dois termos: $-(-5i)=+5i$, e o certo é $1+8i$.`, r`Subtração de complexos não existe; só a soma.`, r`Devia ter multiplicado as partes reais.`, r`Não há erro: $1-2i$ está certo.`], r`$(2+3i)-(1-5i)=(2-1)+(3+5)i=1+8i$.`),
      ch('complete', 3, ['complex-numbers'], r`Calcule $(5-2i)-(3+4i)$.`, ['$2-6i$', '$2+2i$', '$8+2i$', '$2-2i$'], r`Reais: $5-3=2$. Imaginárias: $-2-4=-6$. Resultado $2-6i$.`),
      ch('pattern', 2, ['complex-conjugate'], r`Qual é o conjugado de $4-3i$?`, ['$4+3i$', '$-4+3i$', '$-4-3i$', '$3-4i$'], r`Conjugar troca só o sinal da parte imaginária.`),
      ch('geometric', 2, ['complex-conjugate', 'complex-plane'], r`Geometricamente, conjugar um número é…`, ['refletir o ponto no eixo real (horizontal)', 'refletir o ponto no eixo imaginário (vertical)', 'girar o ponto $90^\\circ$', 'dobrar a distância à origem'], r`$(a,b)\mapsto(a,-b)$: o ponto vai para o lado oposto do eixo horizontal.`),
      ch('pattern', 2, ['complex-modulus'], r`Qual é o módulo de $6+8i$?`, ['$10$', '$14$', '$100$', r`$\sqrt{14}$`], r`$\sqrt{6^2+8^2}=\sqrt{36+64}=\sqrt{100}=10$.`),
      mt(3, ['complex-modulus'], r`Associe cada número ao seu módulo.`, [[r`$3+4i$`, r`$5$`], [r`$-2i$`, r`$2$`], [r`$-6+8i$`, r`$10$`], [r`$1+i$`, r`$\sqrt2$`]], r`$|a+bi|=\sqrt{a^2+b^2}$: $\sqrt{25}$, $\sqrt4$, $\sqrt{100}$ e $\sqrt2$. O sinal das partes não importa, pois elas são elevadas ao quadrado.`),
      od(3, ['complex-modulus'], r`Ordene os passos para achar $|3-4i|$.`, [r`Elevar a parte real ao quadrado: $3^2=9$`, r`Elevar a parte imaginária ao quadrado: $(-4)^2=16$`, r`Somar: $9+16=25$`, r`Tirar a raiz: $\sqrt{25}=5$`], r`Soma dos quadrados e raiz — nessa ordem.`, [r`Somar sem elevar: $3-4=-1$`, r`Subtrair os quadrados: $9-16=-7$`]),
      ch('error', 3, ['complex-modulus'], r`Um aluno calculou $|3+4i|=3+4=7$. Qual é o erro?`, [r`O módulo é $\sqrt{3^2+4^2}=5$: faltou elevar ao quadrado e tirar a raiz.`, r`O módulo é $3\cdot4=12$.`, r`O módulo é a parte imaginária, $4$.`, r`Não há erro.`], r`Módulo é distância à origem (Pitágoras), não a soma das partes.`),
      ch('pattern', 4, ['complex-modulus'], r`Qual par de números complexos tem o **mesmo** módulo?`, [r`$3+4i$ e $4-3i$`, r`$1+i$ e $2+2i$`, r`$3+i$ e $3+2i$`, r`$2$ e $3i$`], r`$|3+4i|=|4-3i|=5$. Nos outros pares os módulos são $\sqrt2$ e $2\sqrt2$; $\sqrt{10}$ e $\sqrt{13}$; $2$ e $3$.`),
      ch('pattern', 3, ['complex-numbers'], r`O número real $5$, visto como complexo, é…`, ['$5+0i$', '$0+5i$', '$5i$', '$5-i$'], r`Um real não tem parte imaginária: $5=5+0i$, um ponto do eixo horizontal.`),
      num('mental', 1, ['complex-numbers'], r`Qual é a parte real de $7-3i$?`, 7, r`Em $a+bi$ é $a=7$.`),
      num('mental', 2, ['complex-numbers'], r`Quanto vale $i^4$?`, 1, r`$i^4=(i^2)^2=(-1)^2=1$.`),
    ]);
  })(),
  (() => {
    const c = card(3);
    return lesson('qc-complexos-3', 'Multiplicar complexos, passo a passo', 'Multiplicar por real e por i, a distributiva em quatro termos, o conjugado e o módulo do produto.', [
      c('Por um real e por i', r`Multiplicar por um real estica as duas partes: $2(3+4i)=6+8i$. Multiplicar por $i$ usa $i^2=-1$: $i(3+4i)=3i+4i^2=-4+3i$. No plano, o ponto $(3,4)$ foi para $(-4,3)$: **girou** $90^\circ$ no sentido anti-horário.`, { key: r`Multiplicar por $i$ gira o ponto $90^\circ$.` }),
      c('Distributiva: quatro termos', r`Multiplicar dois complexos é distribuir cada termo com cada termo e, no fim, trocar $i^2$ por $-1$. Exemplo: $(1+2i)(3+i)=3+i+6i+2i^2=3+7i-2=1+7i$. Escreva os quatro termos antes de simplificar: é nesse passo que se erra.`, { math: [r`(a+bi)(c+di)=(ac-bd)+(ad+bc)i`] }),
      c('O conjugado devolve um real', r`Multiplicar $z$ pelo seu conjugado cancela as partes imaginárias: $(3+4i)(3-4i)=9-12i+12i-16i^2=9+16=25$. Em geral $z\bar z=a^2+b^2=|z|^2$: real e não negativo.`, { key: r`$z\,\bar z=|z|^2$.` }),
      c('Conferir pelo módulo', r`O módulo do produto é o produto dos módulos: $|zw|=|z||w|$. Com $z=1+2i$ e $w=3+i$: $|z|=\sqrt5$, $|w|=\sqrt{10}$, e $|1+7i|=\sqrt{50}=\sqrt5\cdot\sqrt{10}$. Serve para conferir uma conta.`),
      ch('pattern', 1, ['complex-multiplication'], r`Quanto vale $2(3+i)$?`, ['$6+2i$', '$6+i$', '$5+2i$', '$6+3i$'], r`O fator $2$ multiplica as duas partes: $6+2i$.`),
      ch('complete', 1, ['complex-multiplication'], r`Quanto vale $i\cdot i$?`, ['$-1$', '$1$', '$i$', '$2i$'], r`$i\cdot i=i^2=-1$.`),
      mt(2, ['complex-multiplication'], r`Associe cada produto ao resultado.`, [[r`$i\cdot i$`, r`$-1$`], [r`$i\cdot(-i)$`, r`$1$`], [r`$i^3$`, r`$-i$`], [r`$i\cdot1$`, r`$i$`]], r`$i^2=-1$; $-i^2=1$; $i^3=i^2\cdot i=-i$; e multiplicar por $1$ não muda nada.`),
      ch('pattern', 2, ['complex-multiplication'], r`Quanto vale $i(2+3i)$?`, ['$-3+2i$', '$3+2i$', '$-2+3i$', '$2-3i$'], r`$i(2+3i)=2i+3i^2=2i-3=-3+2i$.`),
      ch('geometric', 3, ['complex-multiplication', 'complex-plane'], r`No plano, multiplicar um número por $i$…`, [r`gira o ponto $90^\circ$ no sentido anti-horário`, r`gira o ponto $90^\circ$ no sentido horário`, r`gira o ponto $180^\circ$`, r`reflete o ponto no eixo real`], r`$(a,b)\mapsto(-b,a)$: é uma rotação de $90^\circ$ anti-horária.`),
      od(2, ['complex-multiplication'], r`Monte a conta $(1+i)(2+i)$.`, [r`Distribuir: $1\cdot2+1\cdot i+i\cdot2+i\cdot i$`, r`Simplificar: $2+i+2i+i^2$`, r`Trocar $i^2$ por $-1$: $2+3i-1$`, r`Juntar: $1+3i$`], r`Quatro termos, depois $i^2=-1$, depois juntar reais e imaginários.`, [r`Trocar $i^2$ por $+1$: $2+3i+1$`, r`Resultado: $3+3i$`]),
      ch('error', 3, ['complex-multiplication'], r`Um aluno calculou $(1+i)(1-i)=1-i^2=1-1=0$. Qual é o erro?`, [r`Usou $i^2=1$; como $i^2=-1$, vem $1-i^2=1+1=2$.`, r`Devia ter somado: $(1+i)+(1-i)=2$.`, r`O produto de complexos é sempre imaginário puro.`, r`Não há erro.`], r`$(1+i)(1-i)=1-i+i-i^2=1+1=2$.`),
      ch('complete', 3, ['complex-multiplication'], r`Calcule $(2-i)(1+2i)$.`, ['$4+3i$', '$2+3i$', '$4+5i$', r`$3i$`], r`$2+4i-i-2i^2=2+3i+2=4+3i$.`),
      ch('pattern', 3, ['complex-conjugate', 'complex-multiplication'], r`Quanto vale $(3+4i)(3-4i)$?`, ['$25$', '$-7$', '$18+8i$', '$0$'], r`$9-12i+12i-16i^2=9+16=25=|3+4i|^2$.`),
      ch('naming', 3, ['complex-conjugate', 'complex-modulus'], r`O produto $z\,\bar z$ é igual a…`, [r`$|z|^2$`, r`$z^2$`, r`$|z|$`, r`$2a$ (o dobro da parte real)`], r`$(a+bi)(a-bi)=a^2+b^2=|z|^2$.`),
      ch('pattern', 4, ['complex-conjugate', 'complex-multiplication'], r`Qual destes produtos é **sempre** um número real?`, [r`$z\,\bar z$`, r`$z\cdot i$`, r`$z\cdot z$`, r`$z+i$`], r`$z\bar z=|z|^2$ é real para todo $z$. Por exemplo, $z\cdot z$ com $z=i$ dá $-1$ (real), mas com $z=1+i$ dá $2i$ (não real).`),
      ch('pattern', 3, ['complex-multiplication'], r`Quanto vale $(1+i)^2$?`, ['$2i$', '$2$', '$0$', '$1+2i$'], r`$(1+i)(1+i)=1+i+i+i^2=2i$.`),
      mt(3, ['complex-multiplication'], r`Associe cada potência ao resultado.`, [[r`$(1+i)^2$`, r`$2i$`], [r`$(1-i)^2$`, r`$-2i$`], [r`$(1+i)(1-i)$`, r`$2$`], [r`$i^2$`, r`$-1$`]], r`$(1+i)^2=2i$; $(1-i)^2=1-2i+i^2=-2i$; $(1+i)(1-i)=2$; $i^2=-1$.`),
      ch('error', 4, ['complex-modulus', 'complex-multiplication'], r`Um aluno afirma $|zw|=|z|+|w|$. Qual é o erro?`, [r`O módulo do produto é o **produto** dos módulos: por exemplo $|i\cdot i|=|-1|=1$, e não $1+1=2$.`, r`O correto é $|zw|=|z|-|w|$.`, r`O módulo do produto é sempre $0$.`, r`Não há erro.`], r`$|zw|=|z||w|$. A soma dos módulos só aparece na desigualdade triangular, $|z+w|\le|z|+|w|$.`),
      od(4, ['complex-multiplication'], r`Monte a fórmula do produto de dois complexos.`, [r`$(a+bi)(c+di)$`, r`$=ac+adi+bci+bdi^2$`, r`$=(ac-bd)+(ad+bc)i$`], r`Quatro termos; $bdi^2=-bd$ vai para a parte real.`, [r`$=(ac+bd)+(ad-bc)i$`]),
      ch('geometric', 4, ['complex-multiplication', 'complex-plane'], r`Qual multiplicação gira qualquer ponto $180^\circ$ em torno da origem?`, [r`Multiplicar por $-1$`, r`Multiplicar por $i$`, r`Multiplicar por $-i$`, r`Multiplicar por $1$`], r`$-1\cdot(a+bi)=-a-bi$: o ponto vai para o lado oposto. (Por $i$ gira $90^\circ$; por $-i$, $90^\circ$ no sentido horário.)`),
      num('mental', 3, ['complex-multiplication'], r`Qual é a parte real de $(1+i)(2+i)$?`, 1, r`$(1+i)(2+i)=2+3i+i^2=1+3i$; a parte real é $1$.`),
      num('written', 4, ['complex-multiplication'], r`Qual é a parte imaginária de $(2-i)(1+2i)$?`, 3, r`$(2-i)(1+2i)=4+3i$ (conta acima); a parte imaginária é $3$.`),
    ]);
  })(),
];
