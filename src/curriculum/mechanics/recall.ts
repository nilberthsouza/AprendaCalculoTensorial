import type { ExerciseStep, Unit } from '@/types/curriculum';
import { choice, match, ordering, r } from '../helpers';

/**
 * Repetição espaçada dentro do curso: cada ideia-chave volta algumas lições depois de apresentada,
 * e de novo mais adiante, em outro formato. (A Revisão global continua valendo para os erros.)
 */
type Variant = { prompt: string; why: string } & (
  | { kind: 'choice'; options: string[] } // a correta primeiro
  | { kind: 'match'; pairs: [string, string][] }
  | { kind: 'build'; items: string[]; wrong: string[] }
);
interface Fact {
  /** Lição que apresenta a ideia. */
  from: string;
  concept: string;
  variants: [Variant, Variant];
}

const FACTS: Fact[] = [
  { from: 'ma-intro-1', concept: 'newton-vs-analytic', variants: [
    { kind: 'choice', prompt: r`O que significam os **dois pontos** em $\ddot x$?`, options: ['Aceleração: derivar duas vezes no tempo', 'Velocidade', 'O quadrado de x', 'Um vetor'], why: r`Um ponto é velocidade; dois pontos, aceleração.` },
    { kind: 'choice', prompt: r`Força é vetor ou escalar?`, options: ['Vetor: tem tamanho e direção', 'Escalar: só um número', 'Depende da massa', 'Nenhum dos dois'], why: r`Força e aceleração são vetores.` },
  ] },
  { from: 'ma-intro-3', concept: 'lagrangian', variants: [
    { kind: 'build', prompt: 'Monte a Lagrangiana.', items: [r`$L$`, r`$=$`, r`$T-V$`], wrong: [r`$T+V$`, r`$mv$`], why: r`$L=T-V$.` },
    { kind: 'match', prompt: 'Associe cada letra ao que ela é.', pairs: [[r`$T$`, 'energia cinética'], [r`$V$`, 'energia potencial'], [r`$q$`, 'coordenada'], [r`$p$`, 'momento']], why: r`São as quatro letras básicas do curso.` },
  ] },
  { from: 'ma-fundamentos-2', concept: 'degrees-of-freedom', variants: [
    { kind: 'build', prompt: r`Monte o número de graus de liberdade ($N$ partículas, $k$ vínculos).`, items: [r`$n$`, r`$=$`, r`$3N-k$`], wrong: [r`$3N+k$`, r`$N-3k$`], why: r`Cada vínculo tira um grau de liberdade.` },
    { kind: 'choice', prompt: r`Quantos graus de liberdade tem um pêndulo plano de haste rígida?`, options: ['1', '2', '3', '0'], why: r`Basta o ângulo $\theta$.` },
  ] },
  { from: 'ma-fundamentos-4', concept: 'virtual-work', variants: [
    { kind: 'choice', prompt: r`Um deslocamento **virtual** $\delta\vec r$ é feito com o tempo…`, options: ['congelado', 'correndo normalmente', 'andando para trás', 'dobrado'], why: r`Ele é instantâneo e respeita os vínculos.` },
    { kind: 'choice', prompt: r`Num vínculo ideal, o trabalho virtual da força de vínculo é…`, options: ['zero', 'igual ao peso', 'sempre positivo', 'igual a T'], why: r`Por isso essas forças somem das equações.` },
  ] },
  { from: 'ma-variacional-2', concept: 'hamilton-principle', variants: [
    { kind: 'build', prompt: 'Monte o princípio de Hamilton.', items: [r`$\delta S$`, r`$=$`, r`$0$`], wrong: [r`$S$`, r`$T+V$`], why: r`No caminho real a ação é estacionária.` },
    { kind: 'choice', prompt: r`A ação $S$ é a integral no tempo de qual função?`, options: [r`$L=T-V$`, r`$H=T+V$`, r`$p=m\dot q$`, r`$\vec F$`], why: r`$S=\int L\,dt$.` },
  ] },
  { from: 'ma-variacional-3', concept: 'euler-lagrange', variants: [
    { kind: 'build', prompt: 'Monte a equação de Euler–Lagrange.', items: [r`$\dfrac{d}{dt}\dfrac{\partial L}{\partial\dot q}$`, r`$-\dfrac{\partial L}{\partial q}$`, r`$=$`, r`$0$`], wrong: [r`$-\dfrac{\partial L}{\partial\dot q}$`, r`$\dfrac{d}{dt}\dfrac{\partial L}{\partial q}$`], why: r`O $d/dt$ anda com $\dot q$.` },
    { kind: 'choice', prompt: r`Se $L$ não depende de $q$, o que se conserva?`, options: [r`O momento $p$`, r`A coordenada $q$`, r`A força`, r`Nada`], why: r`Coordenada cíclica: $p$ constante.` },
  ] },
  { from: 'ma-hamiltoniana-1', concept: 'generalized-momentum', variants: [
    { kind: 'build', prompt: 'Monte o momento generalizado.', items: [r`$p$`, r`$=$`, r`$\dfrac{\partial L}{\partial\dot q}$`], wrong: [r`$\dfrac{\partial L}{\partial q}$`, r`$\dfrac{\partial H}{\partial q}$`], why: r`$p$ é a derivada de $L$ na velocidade.` },
    { kind: 'choice', prompt: r`No pêndulo, o momento $p_\theta=ml^2\dot\theta$ é um momento…`, options: ['angular', 'linear', 'de inércia', 'de energia'], why: r`Coordenada angular dá momento angular.` },
  ] },
  { from: 'ma-hamiltoniana-6', concept: 'kinetic-from-momentum', variants: [
    { kind: 'build', prompt: 'Monte a energia cinética em função do momento.', items: [r`$T$`, r`$=$`, r`$\dfrac{p^2}{2m}$`], wrong: [r`$\dfrac{p^2}{m}$`, r`$\tfrac12mp^2$`], why: r`$T=\tfrac12m\dot x^2$ com $\dot x=p/m$.` },
    { kind: 'choice', prompt: r`Com $m=2$ e $p=4$, quanto vale $T=p^2/(2m)$?`, options: ['4', '8', '2', '16'], why: r`$16/4=4$.` },
  ] },
  { from: 'ma-lagrangiana-5', concept: 'hamilton-principle', variants: [
    { kind: 'choice', prompt: r`A ação é definida como…`, options: [r`$S=\int L\,dt$`, r`$S=dL/dt$`, r`$S=T+V$`, r`$S=\partial L/\partial q$`], why: r`A ação soma $L$ ao longo do tempo.` },
    { kind: 'match', prompt: 'Associe cada objeto ao que ele é.', pairs: [[r`$S$`, 'a ação'], [r`$\delta S=0$`, 'princípio de Hamilton'], [r`$\partial L/\partial\dot q$`, 'momento']], why: r`O caminho real deixa $S$ estacionária.` },
  ] },
  { from: 'ma-lagrangiana-6', concept: 'kinetic-energy-gen', variants: [
    { kind: 'build', prompt: 'Monte a energia cinética em polares.', items: [r`$T$`, r`$=$`, r`$\tfrac12m\left(\dot r^2+r^2\dot\theta^2\right)$`], wrong: [r`$\tfrac12m(\dot r+r\dot\theta)^2$`, r`$\tfrac12m\dot r^2$`], why: r`Parte radial e tangencial são perpendiculares: somam-se os quadrados.` },
    { kind: 'choice', prompt: r`Com $m=2$, $r=1$, $\dot r=0$ e $\dot\theta=3$, quanto vale $T$ em polares?`, options: ['9', '6', '18', '3'], why: r`$T=\tfrac12\cdot2\cdot(1\cdot9)=9$.` },
  ] },
  { from: 'ma-canonicas-5', concept: 'partial-derivative', variants: [
    { kind: 'choice', prompt: r`Para $f=q^2p$, quanto vale $\partial f/\partial p$?`, options: [r`$q^2$`, r`$2qp$`, r`$2q$`, r`$p$`], why: r`Ao derivar em $p$, $q$ fica constante.` },
    { kind: 'build', prompt: 'Monte o parêntese de Poisson em 1D.', items: [r`$\{f,g\}$`, r`$=$`, r`$f_q\,g_p$`, r`$-f_p\,g_q$`], wrong: [r`$+f_p\,g_q$`, r`$-f_q\,g_p$`], why: r`Derivada em $q$ de $f$ cruzada com $p$ de $g$, menos o oposto.` },
  ] },
  { from: 'ma-corpos-rigidos-6', concept: 'inertia-tensor', variants: [
    { kind: 'build', prompt: 'Monte a relação entre momento angular e velocidade angular.', items: [r`$L_i$`, r`$=$`, r`$\sum_jI_{ij}\,\omega_j$`], wrong: [r`$\sum_jI_{ij}\,\dot\omega_j$`, r`$\sum_iI_{ij}\,\omega_i^2$`], why: r`Soma sobre o segundo índice de $I$.` },
    { kind: 'choice', prompt: r`O tensor de inércia, como matriz, é…`, options: ['simétrico', 'antissimétrico', 'sempre diagonal', 'sempre nulo'], why: r`$I_{ij}=I_{ji}$.` },
  ] },
  { from: 'ma-oscilacoes-5', concept: 'normal-modes', variants: [
    { kind: 'choice', prompt: r`Para uma matriz $2\times2$, a soma dos autovalores é…`, options: ['o traço', 'o determinante', 'zero', 'o maior elemento'], why: r`Soma = traço; produto = determinante.` },
    { kind: 'match', prompt: 'Associe cada matriz aos seus autovalores.', pairs: [[r`$\begin{pmatrix}2&0\\0&5\end{pmatrix}$`, r`$2$ e $5$`], [r`$\begin{pmatrix}2&-1\\-1&2\end{pmatrix}$`, r`$1$ e $3$`]], why: r`Diagonal: a própria diagonal; senão, traço e determinante.` },
  ] },
  { from: 'ma-hamiltoniana-4', concept: 'canonical-equations', variants: [
    { kind: 'match', prompt: 'Associe cada equação canônica ao seu lado direito.', pairs: [[r`$\dot q$`, r`$\partial H/\partial p$`], [r`$\dot p$`, r`$-\partial H/\partial q$`]], why: r`O sinal de menos fica em $\dot p$.` },
    { kind: 'choice', prompt: r`Qual das equações canônicas leva o **sinal de menos**?`, options: [r`A de $\dot p$`, r`A de $\dot q$`, 'As duas', 'Nenhuma'], why: r`$\dot p=-\partial H/\partial q$.` },
  ] },
  { from: 'ma-canonicas-2', concept: 'poisson-bracket', variants: [
    { kind: 'choice', prompt: r`Quanto vale $\{q,p\}$?`, options: [r`$1$`, r`$-1$`, r`$0$`, r`$qp$`], why: r`Relação fundamental.` },
    { kind: 'choice', prompt: r`Quando $f(q,p)$ é constante do movimento?`, options: [r`Quando $\{f,H\}=0$`, r`Quando $\{f,q\}=0$`, r`Quando $f=H+1$ apenas`, 'Nunca'], why: r`$\dot f=\{f,H\}$.` },
  ] },
  { from: 'ma-corpos-rigidos-1', concept: 'center-of-mass', variants: [
    { kind: 'choice', prompt: r`Quais forças aceleram o centro de massa?`, options: ['Só as externas', 'Só as internas', 'As duas', 'Nenhuma'], why: r`As internas se cancelam aos pares.` },
    { kind: 'build', prompt: 'Monte o movimento do centro de massa.', items: [r`$M\ddot{\vec R}$`, r`$=$`, r`$\vec F^{\text{ext}}$`], wrong: [r`$M\dot{\vec R}$`, r`$\vec F^{\text{int}}$`], why: r`Dois pontos: aceleração.` },
  ] },
  { from: 'ma-corpos-rigidos-3', concept: 'inertia-tensor', variants: [
    { kind: 'build', prompt: 'Monte a relação do momento angular de um corpo rígido.', items: [r`$\vec L$`, r`$=$`, r`$I\,\vec\omega$`], wrong: [r`$I\,\dot{\vec\omega}$`, r`$m\,\vec v$`], why: r`$I$ é o tensor de inércia.` },
    { kind: 'choice', prompt: r`Os eixos principais de inércia são os … do tensor $I$.`, options: ['autovetores', 'determinantes', 'traços', 'zeros'], why: r`Nessa base $I$ é diagonal.` },
  ] },
  { from: 'ma-oscilacoes-2', concept: 'normal-modes', variants: [
    { kind: 'choice', prompt: r`Num modo normal, as massas oscilam…`, options: ['todas com a mesma frequência', 'cada uma com a sua', 'sem frequência', 'só uma por vez'], why: r`Um modo tem um único $\omega$.` },
    { kind: 'build', prompt: 'Monte a equação das frequências.', items: [r`$\det(K-\omega^2M)$`, r`$=$`, r`$0$`], wrong: [r`$\det(M-\omega K)$`, r`$K+M$`], why: r`Autovalores dão $\omega^2$.` },
  ] },
];

function toStep(v: Variant, id: string, concept: string): ExerciseStep {
  const base = { id, d: 2 as const, concepts: [concept], prompt: v.prompt, explanation: v.why };
  if (v.kind === 'match') return match({ ...base, pairs: v.pairs });
  if (v.kind === 'build') return ordering({ ...base, items: v.items, distractors: v.wrong });
  // Posição da correta varia com o id, de forma determinística.
  const at = [...id].reduce((s, ch) => s + ch.charCodeAt(0), 0) % v.options.length;
  const [ok, ...rest] = v.options;
  rest.splice(at, 0, ok!);
  return choice('pattern', { ...base, choices: rest, correct: at });
}

/**
 * Insere cada revisão 2 lições depois da apresentação (1ª variante) e 6 depois (2ª), no meio da lição.
 * As últimas ideias do curso, sem lições suficientes à frente, voltam na última lição. Ids `<unidade>-ex2NN`.
 */
export function withRecall(units: Unit[]): Unit[] {
  const order = units.flatMap((u) => u.lessons.map((l) => l.id));
  const plan = new Map<string, { fact: Fact; variant: 0 | 1 }[]>();
  for (const fact of FACTS) {
    const i = order.indexOf(fact.from);
    if (i < 0) throw new Error(`Revisão de lição inexistente: ${fact.from}`);
    ([2, 6] as const).forEach((gap, variant) => {
      const at = order[Math.min(i + gap, order.length - 1)]!;
      plan.set(at, [...(plan.get(at) ?? []), { fact, variant: variant as 0 | 1 }]);
    });
  }
  return units.map((u) => {
    let n = 200;
    return {
      ...u,
      lessons: u.lessons.map((l) => {
        const add = plan.get(l.id);
        if (!add) return l;
        const steps = [...l.steps];
        add.forEach(({ fact, variant }, k) => {
          // logo depois de um exercício, espalhadas ao longo da lição
          let pos = Math.floor((steps.length * (k + 1)) / (add.length + 1));
          while (pos < steps.length && steps[pos - 1]?.kind !== 'exercise') pos++;
          steps.splice(pos, 0, toStep(fact.variants[variant], `${u.id}-ex${++n}`, fact.concept));
        });
        return { ...l, steps };
      }),
    };
  });
}
