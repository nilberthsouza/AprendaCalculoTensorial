/**
 * Guia de técnicas de cálculo mental (dado declarativo, independente da UI).
 * Cada exemplo traz `expr` (avaliável por `calculate`) e `result`; os testes conferem as contas e,
 * quando há `truth`, que a aproximação está dentro de `tol` do valor exato.
 */
export type TechniqueArea = 'mul' | 'div' | 'sqrt' | 'log' | 'check';

export interface Technique {
  id: string;
  area: TechniqueArea;
  title: string;
  /** Quando usar. */
  when: string;
  /** Passos curtos. */
  steps: string[];
  example: { text: string; expr: string; result: number; truth?: number; tol?: number };
  /** Erro comum. */
  pitfall?: string;
}

export const AREA_LABEL: Record<TechniqueArea, string> = {
  mul: 'Multiplicação',
  div: 'Divisão não inteira',
  sqrt: 'Raiz quadrada',
  log: 'Logaritmos',
  check: 'Conferência',
};

export const TECHNIQUES: Technique[] = [
  { id: 'mul-distributiva', area: 'mul', title: 'Distributiva da esquerda para a direita', when: 'Qualquer multiplicação com um fator pequeno.', steps: ['Quebre o maior fator em dezenas e unidades.', 'Multiplique cada parte (começando pela maior) e some.'], example: { text: '47 × 6 = 40·6 + 7·6 = 240 + 42', expr: '240+42', result: 282 }, pitfall: 'Calcular da direita para a esquerda obriga a guardar “vai-um” na cabeça; comece pela parte grande.' },
  { id: 'mul-11', area: 'mul', title: '× 11', when: 'Número de 2 dígitos vezes 11.', steps: ['Escreva o primeiro dígito, a soma dos dois, o último dígito.', 'Se a soma passar de 9, “vai um” para o primeiro dígito.'], example: { text: '47 × 11: 4 | 4+7=11 | 7 → 4+1, 1, 7 = 517', expr: '47*11', result: 517 } },
  { id: 'mul-5-25', area: 'mul', title: '× 5, × 25, × 125', when: 'Fatores 5, 25 ou 125.', steps: ['× 5 = metade × 10.', '× 25 = dividir por 4 × 100.', '× 125 = dividir por 8 × 1000.'], example: { text: '44 × 25 = 44 ÷ 4 × 100 = 11 × 100', expr: '44/4*100', result: 1100 } },
  { id: 'mul-9-99', area: 'mul', title: '× 9, × 99', when: 'Fatores perto de uma potência de 10.', steps: ['× 9 = × 10 − o número.', '× 99 = × 100 − o número.'], example: { text: '37 × 9 = 370 − 37', expr: '370-37', result: 333 } },
  { id: 'mul-dobro-metade', area: 'mul', title: 'Dobrar e partir ao meio', when: 'Um fator par.', steps: ['Divida um fator por 2 e multiplique o outro por 2 (o produto não muda).', 'Repita até a conta ficar fácil.'], example: { text: '35 × 14 = 70 × 7', expr: '70*7', result: 490 } },
  { id: 'mul-quadrado-5', area: 'mul', title: 'Quadrado de número terminado em 5', when: 'n5 × n5.', steps: ['Pegue a dezena t, calcule t × (t + 1).', 'Cole 25 no fim.'], example: { text: '65² → 6 × 7 = 42 → 4225', expr: '65*65', result: 4225 }, pitfall: 'Só vale para números terminados em 5.' },
  { id: 'mul-dif-quadrados', area: 'mul', title: 'Diferença de quadrados', when: 'Dois números equidistantes de um “meio” redondo.', steps: ['Ache o meio m e a distância d.', '(m − d)(m + d) = m² − d².'], example: { text: '47 × 53 = 50² − 3² = 2500 − 9', expr: '2500-9', result: 2491 } },
  { id: 'mul-perto-100', area: 'mul', title: 'Perto de 100', when: 'Ambos os fatores logo abaixo de 100.', steps: ['Complementos: x = 100 − a, y = 100 − b.', 'Resultado: (100 − x − y) seguido de x·y com dois dígitos.'], example: { text: '96 × 97: x = 4, y = 3 → 100 − 7 = 93 | 12 → 9312', expr: '96*97', result: 9312 } },
  { id: 'mul-quadrado-50', area: 'mul', title: 'Quadrado perto de 50 (ou 100)', when: '(50 ± d)².', steps: ['(50 + d)² = 2500 + 100d + d².', '(50 − d)² = 2500 − 100d + d².'], example: { text: '53² = 2500 + 300 + 9', expr: '2500+300+9', result: 2809 } },
  { id: 'div-inverso', area: 'div', title: 'Dividir por 5, 25, 125 (decimal exato)', when: 'Divisor 5, 25, 125, 20, 50…', steps: ['÷ 5 = × 2 ÷ 10.', '÷ 25 = × 4 ÷ 100.', '÷ 125 = × 8 ÷ 1000.'], example: { text: '37 ÷ 25 = 37 × 4 ÷ 100 = 148 ÷ 100', expr: '148/100', result: 1.48 } },
  { id: 'div-metade', area: 'div', title: 'Metade repetida (÷ 2, 4, 8, 16)', when: 'Divisor potência de 2.', steps: ['Tome a metade e repita; cada metade é uma divisão por 2.', 'Decimais aparecem naturalmente: 0,5 → 0,25 → 0,125…'], example: { text: '15 ÷ 8: 7,5 → 3,75 → 1,875', expr: '15/8', result: 1.875 } },
  { id: 'div-fracoes', area: 'div', title: 'Decimais que valem decorar', when: 'Qualquer divisão por 3, 6, 7, 8, 9, 11.', steps: ['1/3 = 0,333…; 1/6 = 0,1666…; 1/7 = 0,142857…; 1/8 = 0,125; 1/9 = 0,111…; 1/11 = 0,0909…', 'Para n/d, multiplique n pela fração decorada.'], example: { text: '5 ÷ 8 = 5 × 0,125', expr: '5*0.125', result: 0.625 }, pitfall: '1/7 repete 142857 em ciclo; para 3/7 use o mesmo ciclo começando em 428571.' },
  { id: 'div-longa', area: 'div', title: 'Divisão longa de cabeça (resto com zeros)', when: 'Divisão que não fecha em inteiro.', steps: ['Divida a parte inteira e guarde o resto.', 'Acrescente um zero ao resto e divida de novo, dígito a dígito.', 'Pare quando o resto repetir (dízima) ou zerar (exata).'], example: { text: '17 ÷ 4: 4 (resto 1) → 10 ÷ 4 = 2 (resto 2) → 20 ÷ 4 = 5 → 4,25', expr: '17/4', result: 4.25 } },
  { id: 'div-partes', area: 'div', title: 'Quebrar o dividendo', when: 'Dividendo que é soma de múltiplos fáceis do divisor.', steps: ['Separe o dividendo em partes divisíveis.', 'Divida cada parte e some.'], example: { text: '312 ÷ 6 = 300÷6 + 12÷6 = 50 + 2', expr: '50+2', result: 52 } },
  { id: 'div-criterios', area: 'div', title: 'Critérios de divisibilidade', when: 'Saber se a divisão fecha antes de fazê-la.', steps: ['3 e 9: soma dos dígitos divisível por 3 e por 9.', '4: dois últimos dígitos divisíveis por 4. 8: três últimos por 8.', '11: soma alternada dos dígitos divisível por 11.'], example: { text: '2 7 5 → 2 − 7 + 5 = 0, logo 275 é divisível por 11', expr: '275/11', result: 25 } },
  { id: 'sqrt-quadrados', area: 'sqrt', title: 'Tabela de quadrados e o último dígito', when: 'Raiz exata.', steps: ['Decore 1² a 30².', 'Último dígito do quadrado indica o da raiz (…1 → 1 ou 9; …4 → 2 ou 8; …5 → 5; …6 → 4 ou 6; …9 → 3 ou 7; …0 → 0).', 'Localize a dezena entre dois quadrados de dezenas redondas.'], example: { text: '√1764: entre 40² = 1600 e 50² = 2500; termina em 4 → 42 (ou 48); 48² = 2304 > 1764 → 42', expr: '42*42', result: 1764 } },
  { id: 'sqrt-interpolacao', area: 'sqrt', title: 'Aproximação a + k/(2a)', when: 'Raiz não exata de N = a² + k, com k pequeno.', steps: ['Escolha o quadrado perfeito a² mais próximo.', 'Estimativa: √N ≈ a + k/(2a).'], example: { text: '√50 ≈ 7 + 1/14 ≈ 7,07', expr: '7+1/14', result: 7.0714285714, truth: Math.sqrt(50), tol: 0.001 }, pitfall: 'Piora quando k é grande perto de 2a; refine com Heron.' },
  { id: 'sqrt-heron', area: 'sqrt', title: 'Método de Heron (babilônico)', when: 'Precisão maior.', steps: ['Chute x₀ e calcule x₁ = (x₀ + N/x₀)/2.', 'Cada passo dobra, grosso modo, as casas corretas.'], example: { text: '√10, chute 3: (3 + 10/3)/2', expr: '(3+10/3)/2', result: 3.1666666667, truth: Math.sqrt(10), tol: 0.01 } },
  { id: 'sqrt-pares', area: 'sqrt', title: 'Algoritmo dos pares de dígitos', when: 'Raiz exata de número grande, sem tabela.', steps: ['Agrupe os dígitos de dois em dois a partir da direita.', 'Ache o maior dígito cujo quadrado cabe no primeiro grupo; subtraia.', 'Desça o próximo par; o novo dígito d satisfaz (20·raiz + d)·d ≤ resto.'], example: { text: '√5329: 53 → 7 (49), resto 4; desce 29 → 429; (20·7 + 3)·3 = 429 → 73', expr: '73*73', result: 5329 } },
  { id: 'sqrt-escala', area: 'sqrt', title: 'Escala de zeros e casas decimais', when: 'Radicando com zeros ou vírgula.', steps: ['Cada 2 zeros (ou 2 casas decimais) dão 1 zero (ou 1 casa) na raiz.', 'Reduza ao caso sem zeros e reponha a escala.'], example: { text: '√0,0049 = 0,07 porque 0,07² = 0,0049', expr: '0.07*0.07', result: 0.0049 } },
  { id: 'log-chaves', area: 'log', title: 'Quatro logaritmos para decorar', when: 'Todo log₁₀ de números pequenos.', steps: ['log 2 ≈ 0,301; log 3 ≈ 0,477; log 5 = 1 − log 2 ≈ 0,699; log 7 ≈ 0,845.', 'Fatore o número em 2, 3, 5, 7 e some os logs (log do produto = soma).'], example: { text: 'log 6000 = log 2 + log 3 + 3 = 0,301 + 0,477 + 3', expr: '0.301+0.477+3', result: 3.778, truth: Math.log10(6000), tol: 0.001 } },
  { id: 'log-caracteristica', area: 'log', title: 'Característica e mantissa', when: 'Saber a ordem de grandeza.', steps: ['Característica = número de dígitos da parte inteira − 1.', 'Mantissa = log₁₀ do número reescrito entre 1 e 10.'], example: { text: 'log 4500 = 3 + log 4,5 = 3 + 0,653', expr: '3+0.653', result: 3.653, truth: Math.log10(4500), tol: 0.001 } },
  { id: 'log-dois-dez', area: 'log', title: '2¹⁰ ≈ 10³', when: 'Converter entre bits e dígitos decimais.', steps: ['2¹⁰ = 1024 ≈ 1000, logo log₂ 10 ≈ 10/3 ≈ 3,32.', 'log₂ x ≈ 3,32 · log₁₀ x.'], example: { text: 'log₂ 1000 ≈ 3 · 3,32', expr: '3*3.32', result: 9.96, truth: Math.log2(1000), tol: 0.02 } },
  { id: 'log-mudanca-base', area: 'log', title: 'Mudança de base', when: 'Log numa base que você não decorou.', steps: ['log_b x = log x / log b (qualquer base comum).', 'Em ln: ln x = 2,303 · log₁₀ x; ln 2 ≈ 0,693.'], example: { text: 'log₅ 10 = 1 / 0,699', expr: '1/0.699', result: 1.4306, truth: Math.log(10) / Math.log(5), tol: 0.01 } },
  { id: 'log-regra-72', area: 'log', title: 'Regra do 72 (ln 2 ≈ 0,693)', when: 'Tempo para dobrar com crescimento de taxa r% por período.', steps: ['Tempo ≈ 72 / r períodos.', 'Vem de ln 2 / ln(1 + r) ≈ 0,693/r; 72 tem muitos divisores.'], example: { text: 'A 6% por período, dobra em 72 ÷ 6 = 12 períodos', expr: '72/6', result: 12, truth: Math.log(2) / Math.log(1.06), tol: 0.3 } },
  { id: 'chk-noves', area: 'check', title: 'Prova dos noves', when: 'Conferir soma, subtração e multiplicação.', steps: ['Troque cada número pela soma dos dígitos (repita até sobrar um dígito).', 'Faça a mesma operação com os restos e compare com o resto da resposta.'], example: { text: '47 × 53 = 2491: restos 2 × 8 = 16 → 7; 2+4+9+1 = 16 → 7 ✓', expr: '47*53', result: 2491 }, pitfall: 'Não detecta troca de dígitos de lugar, nem erros que sejam múltiplos de 9.' },
  { id: 'chk-estimativa', area: 'check', title: 'Estimar antes de calcular', when: 'Sempre.', steps: ['Arredonde os fatores e calcule a ordem de grandeza.', 'Compare com a resposta exata: uma diferença de 10× indica erro de zeros.'], example: { text: '47 × 53 ≈ 50 × 50 = 2500, perto de 2491', expr: '50*50', result: 2500, truth: 2491, tol: 20 } },
];
