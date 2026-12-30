# Ui_specs.md — Identidade visual, componentes e comportamento

## 1. Identidade
Inspiração de **experiência** (não de marca): progressão e feedback imediato (Duolingo), raciocínio visual (Brilliant), experimentação (Arduino), organização didática (Khan Academy). Identidade própria: marca “Tᵢʲ” (tensor com índices) em verde, botões “chunky” com sombra inferior, cantos arredondados (16 px), paleta de cores por trilha.

- **Tom:** claro, lúdico, minimalista; nunca um livro convertido em HTML. Textos curtos, matemática sempre renderizada (KaTeX), nunca imagem.
- **Cores (tokens em `globals.css`):** verde `--green` (ação/acerto), azul `--blue` (seleção), laranja `--orange` (em andamento/sequência), roxo `--purple` (covetores/tipo), vermelho `--red` (erro), dourado `--gold` (XP/domínio). Modo escuro automático via `prefers-color-scheme`.
- **Tipografia:** pilha do sistema (Nunito se instalada, senão Segoe UI/system-ui). Matemática: KaTeX (fontes empacotadas localmente, sem CDN).
- **Sem** vidas, paywalls, contadores de tempo, popups promocionais ou anúncios.

### Cursos e marcas
A barra superior mostra duas marcas lado a lado: **Tensor Academy** (Tᵢʲ, verde) e **Espaços Métricos Academy** (bola aberta B(x,r), índigo). A do curso ativo fica em destaque; a outra é link para o outro curso. O tema é `html[data-course]`: `--accent` (botões primários, hero, marca, foco), fundos e bordas tintados; verde segue reservado a acerto. Rotas: `/` (Tensor) e `/metricos/`. Páginas compartilhadas usam o tema Tensor.

## 2. Navegação
| Rota | Conteúdo |
|---|---|
| `/` | Mapa de aprendizagem: CTA “Começar / Continuar de onde parou / Próxima lição”, 20 trilhas, unidades como nós numa trilha em ziguezague, painel expansível por unidade |
| `/lesson/<id>/` | Player de lição em tela cheia (sem menu): barra de progresso, XP da lição, sair (✕) sem perda |
| `/review/` | Revisão espaçada + conceitos com dificuldade |
| `/progress/` | XP, nível, sequência, taxa de acerto, XP dos últimos 14 dias, estado por unidade, domínio por conceito |
| `/settings/` | Som e acessibilidade, backup/importação, apagar progresso |

Mobile (< 900 px): barra de navegação inferior fixa. Desktop: navegação lateral à esquerda. Barra superior sempre mostra 🔥 sequência, ⚡ XP, 🏅 nível.

## 3. Mapa
- Cada unidade é um **nó circular** (78 px) com ícone de estado: 🔒 Bloqueada · ★ Disponível (pulsa) · ▶ Em andamento (laranja) · ✓ Concluída (verde) · 👑 Dominada (dourado). Trilhas futuras: nós cinza e cabeçalho tracejado “Em breve · Milestone N”.
- Clicar no nó abre o painel: resumo, barra de progresso, objetivos, lista de lições com Começar/Continuar/Refazer.
- A unidade recomendada abre expandida por padrão.
- Cor da trilha vem de `Track.color`.

## 4. Lição
Passos `learn` (“Conceito”): título, texto curto, fórmulas em destaque, visualização, botão “Entendi, continuar”.
Passos `exercise`: rótulo do formato + nível, enunciado, fórmula opcional, visualização opcional, área de resposta, dica opcional, **Verificar**.

### Componentes de resposta
- **Escolha** (A, D, E, G, H, J): botões grandes `role="radio"` numerados; seleção azul; após verificar, correta em verde e errada em vermelho.
- **Escrita** (B, I): campo monoespaçado, Enter envia, placeholder com exemplo de formato, ajuda sob o campo.
- **Associação** (C): duas colunas; toque no item da esquerda e depois no da direita; pares coloridos; tocar de novo desfaz.
- **Ordenação** (F): banco de itens + sequência numerada; tocar coloca; tocar no colocado devolve.

### Feedback (painel inferior fixo)
- ✓ **Correto!** (verde) + explicação. ✗ **Resposta incorreta** (vermelho) + “Resposta correta: …” + explicação + “Vamos praticar este conceito de novo mais adiante.” Botão Continuar/Concluir. O foco vai para o painel e ele é `role="status"`.
- Toast “+N XP” flutuante após acerto.

### Conclusão de lição
Troféu, XP (respostas + bônus), % de acertos de primeira, sequência, barra de nível, aviso “concluir ≠ dominar”, botões Próxima lição / Voltar ao mapa.

### Efeitos sonoros
Sons ao abrir a lição, acertar, errar e concluir lição ou revisão (`utils/sounds.ts`, arquivos em `public/sounds/`). Ligados por padrão, desligáveis em Ajustes. Um som interrompe o anterior. Nunca são a única pista: o feedback visual e textual não muda. Ao abrir a lição direto pela URL, o navegador pode bloquear o som inicial.

## 5. Visualizações (`src/components/visualizations`)
Todas SVG, em reticulado cartesiano, com leitura numérica em KaTeX (`aria-live="polite"`) e `aria-label` descritivo.

| Nome | Conceito | Interação |
|---|---|---|
| `BasisChange` | troca de base, componentes contravariantes | arrastar vetor (encaixe 0,5); presets de matriz F |
| `CovectorStack` | covetor como pilha de linhas, α(v) | arrastar vetor; presets de α |
| `LinearMap` | mapas lineares, determinante, posto | presets de matriz |
| `TensorGrid` | produto tensorial (modelo de área) | sliders de componentes |
| `KroneckerBlocks` | Kronecker em blocos | estática |
| `MetricBalls` (EM) | bolas B(c,r) em d₁, d₂, d∞; modo `compare` sobrepõe as três | arrastar ponto de teste; presets de métrica; slider de raio |
| `MetricLength` | métrica e comprimento (elipse unitária) | arrastar vetor; presets de g |
| `RaiseLower` | descer/subir índices, ♭ e ♯ | arrastar vetor; presets de g |
| `DualBasis` (M2) | vetor (seta) e covetor (pilha) lado a lado; base dual | arrastar vetor; presets de F |
| `LinearMapLab` (M2) | autovetores reais, determinante (área) e composição A∘B | presets de A; liga/desliga B |
| `TensorSpaceDiagram` (M2) | V⊗W: coeficientes Tⁱʲ, soma de pares, pureza por posto | presets e sliders de Tⁱʲ |
| `MetricCompare` (M2) | v♭ com g = I × g não ortogonal, e ♯♭ = id | arrastar vetor; presets de g |
| `LevelCurves` (M3) | curvas de nível, gradiente cartesiano, derivada direcional | arrastar ponto; presets de f e de v |
| `CoordinateSystems` (M3) | grades cartesiana e polar, base coordenada, vetor fixo nos dois sistemas | arrastar ponto; escolher base mostrada |
| `JacobianGrid` (M3) | grade transformada, colunas de J, razão de áreas | presets de mapa; sliders u, v |
| `CovectorField` (M4) | campo de covetores (níveis se exato, pilhas locais se não) e integral de linha | presets de forma e curva; slider t |
| `SphereMetric` (M5) | esfera em projeção ortográfica, base coordenada, métrica induzida e comprimento de curva | sliders θ, φ; presets de curva |
| `GradientVsD` (M5) | curvas de nível de df (fixas) e seta ∇f (muda com a métrica) | arrastar v; presets de df e de g |
| `Geodesics` (M6) | geodésicas integradas pela equação: plano em polares e esfera | arrastar início (plano); sliders de direção e θ; presets de superfície |
| `ParallelTransport` (M6) | transporte paralelo no triângulo geodésico polo–equador–polo | sliders de percurso e de abertura |

Na esfera, a face oculta aparece tracejada. As geodésicas param antes dos pontos singulares das coordenadas (origem em polares, polos).
Fórmulas longas das explicações são divididas em linhas para caber em 375 px.

**Figuras estáticas em exercícios** (`interactive: false`, M3 em diante) não mostram nem descrevem no `aria-label` o valor que o exercício pergunta (gradiente, base polar, det J, integral).

Figuras com dois planos (`DualBasis`, `MetricCompare`) usam `.viz-pair`: lado a lado em telas largas, empilhadas em < 520 px.

Novas visualizações: criar o componente, registrá-lo em `registry.tsx` e referenciá-lo por `VisualSpec.name`. Não usar ilustrações decorativas.

## 6. Estados e tratamento de bordas
- Antes da hidratação, o mapa mostra o estado “novo usuário”; assim que o localStorage é lido, atualiza. O player mostra “Carregando seu progresso…”.
- Lição bloqueada: mensagem + link para o mapa. Lição inexistente: mensagem.
- Revisão vazia: orientação para fazer a primeira lição; sem pendências: mensagem positiva.

## 7. Responsividade
- A coluna da lição usa `minmax(0, 1fr)`: uma fórmula longa rola no próprio bloco, sem alargar a página.
- Layout fluido, coluna única de até 760 px; grids de estatísticas com `auto-fit`.
- Associação passa a uma coluna em < 520 px. Fórmulas largas rolam horizontalmente dentro do bloco (nunca quebram o layout).
- Alvos de toque ≥ 46 px. Barra de ação fixa com `safe-area-inset-bottom`.

## 8. Acessibilidade
- Link “Pular para o conteúdo”, landmarks (`header`, `nav`, `main`), `lang="pt-BR"`.
- Foco visível em todos os controles; navegação por teclado completa (Tab/Enter/Espaço).
- Cor nunca é a única pista (ícones e texto nos estados; ✓/✗ no feedback).
- Barras de progresso com `role="progressbar"` e `aria-valuenow`. Visualizações com `aria-label`.
- Ajustes persistentes: **reduzir movimento**, **alto contraste**, **texto grande** (atributos `data-*` no `<html>`); também respeita `prefers-reduced-motion`.
- Fórmulas KaTeX emitem MathML além do HTML.

### Group Theory Academy
Terceira marca no topo (triângulo com seta de rotação), tema fúcsia `html[data-course='group']`; verde segue reservado a acertos. Visualização `CyclicClock` (relógio de ℤₙ, controles de n e do salto g, leitura da ordem n/mdc(n,g)).

### Montar e arrastar
- **Montar a fórmula** (`ordering` com `distractors`): banco de peças (corretas + erradas) e casas numeradas; arrastar para a casa, ou tocar (vai para a próxima casa livre). Tocar numa peça colocada devolve-a; soltar no banco também.
- **Montar a matriz** (`written` com `grid`): grade com colchetes e banco de números; mesmo comportamento. O envio só habilita com todas as casas preenchidas.
- **Associar**: arrastar um item da esquerda até o da direita, ou tocar um e depois o outro.
- Alvo ao arrastar recebe contorno na cor do curso (`.drop-over`). Rótulos: “Montar a fórmula” / “Montar a matriz”.

### Mecânica Analítica Academy
Marca no topo (pêndulo com arco de oscilação), tema laranja `html[data-course='mechanics']`. Rota `/mecanica/`. Visualização `PhasePortrait` (oscilador e pêndulo; controle da energia E; separatriz tracejada). Cada lição abre com um cartão e **intercala** cartões e exercícios (no máximo 2 cartões seguidos), nunca despeja a teoria toda no início.

### Quantum Academy
Marca no topo (esfera com ket), tema ciano `html[data-course='quantum']`; verde segue reservado a acertos. Rota `/quantica/`. Visualização `BlochSphere`: esfera de Bloch em projeção oblíqua com eixos x, y e |0⟩/|1⟩, controles de θ e φ (passo de 15°) e leitura das coordenadas (x, y, z) e de P(0); no modo `interactive={false}` é só figura.

## Lição (zoom e destaque)
- Enquanto o player está aberto, a fonte raiz é 112% (130% a partir de 900px).
- `LearnStep.key` aparece num quadro destacado “Guarde”.

### Quadro de rascunho
Botão flutuante “✏️ Rascunho” durante um exercício (lição e revisão). Modos Desenhar (caneta, borracha, desfazer; mouse, caneta ou toque) e Digitar; Limpar; fecha com ✕ ou Esc. Fechar mantém o conteúdo; passar para outra questão apaga. Em telas ≥ 900 px é uma coluna à direita e a página cede espaço; em telas estreitas é um painel inferior e a questão rola para cima dele. Fica abaixo do painel de correção.

## Retomada e calculadora (2026-12-23)
- Exercício de retomada mostra “Retomada · ” antes do formato no cabeçalho.
- Rascunho ganhou a aba “Calculadora”: campo de expressão, resultado ao vivo (“= 5” ou “expressão incompleta”) e teclado de 20 teclas + apagar; a expressão sobrevive a fechar/reabrir e zera ao trocar de questão.

## Cálculo mental `/calculo/` (2026-12-30)
Marca “Cálculo Mental Academy” (ícone de soroban, cor ouro) na barra superior, ao lado das demais; ao entrar, o tema do curso muda para ouro e a navegação lateral mostra Mapa (= `/calculo/`), Revisão, Progresso e Ajustes. Cinco abas (`role=tablist`): Treino veloz, Técnicas, Soroban, KenKen, Memória. Escolhas por `radiogroup` de chips. Treino: operação, nível inicial, Começar → barra de tempo, problema grande, campo de resposta (Enter confirma), Pular, feedback da última conta com técnica quando errou → resumo. Soroban e KenKen operáveis por teclado (KenKen: setas, 1–n, Backspace); células e contas têm `aria-label`. Cores usam as variáveis do tema (claro/escuro).

## Deep Learning Academy (2026-12-30)
Marca “Deep Learning Academy” (rede 3→2→1) na barra, rota `/deeplearning/`, tema rosa (claro e escuro) pelo atributo `data-course='deeplearning'`. Visualizações: `RegressionFit` (sliders de w e b, resíduos tracejados, MSE ao vivo) e `ConvSlide` (janela 2×2 deslizando numa imagem 4×4, sliders de linha/coluna, saída calculada).
