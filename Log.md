# Log.md — Decisões, problemas e correções

## 2026-12-06 — Início e Milestone 1
**Decisões**
- Repositório `nilberthsouza/AprendaCalculoTensorial` criado (público: GitHub Pages gratuito exige repositório público). O diretório local estava vazio e não havia repositório existente com esse propósito.
- Stack: Next.js 16 (App Router, `output: 'export'`), React 19, TypeScript, KaTeX, Vitest + Testing Library. Sem dependência de runtime além de Next/React/KaTeX.
- Convenção da Trilha 1: matriz **forward** `F` com colunas = nova base na antiga; **backward** = `F⁻¹`. Componentes de vetor com `F⁻¹` (contravariantes), de covetor com `Fᵀ` (covariantes), métrica `FᵀgF`. A letra `B` fica reservada a bases (a backward não é chamada `B` para evitar conflito com a notação do enunciado).
- Conteúdo como dado tipado (`src/curriculum`), motor e reducers puros, store mínimo com `useSyncExternalStore`.
- Sessão de lição persistida como fila de passos: permite retomar e re-enfileirar exercícios errados.
- “Domínio” exige ≥ 3 formatos (limitado aos disponíveis), ≥ 80% das últimas respostas (mín. 4) **e acertos em ≥ 2 dias distintos**, para que concluir uma lição nunca equivalha a dominar.
- Planejadas as Trilhas 2–20 como unidades vazias (“Em breve — Milestone N”), preservando a ordem oficial; ficam sempre bloqueadas.

**Problemas encontrados e correções (todos com teste de regressão)**
1. Parser de matrizes tratava `/` como separador de linhas, quebrando frações (`1/2 0; 0 1`). Corrigido: separadores são `;` ou quebra de linha. (`tests/engine.test.ts`)
2. `LocalStorageAdapter.get` ignorava o fallback em memória quando o `setItem` falhava (cota/modo privado) — o dado gravado no fallback nunca era lido. Corrigido. (`tests/storage.test.ts`)
3. Critério de domínio permitia dominar um conceito numa única sessão (contradizia a regra “concluir ≠ dominar”). Adicionado `correctDays`. (`tests/progression.test.ts`)
4. `ReviewSession` trocava de exercício imediatamente ao enviar a resposta (o feedback desaparecia). Corrigido separando `current` da fila. (`tests/components.test.tsx`)
5. Alternativas de “complete a expressão” apareciam como TeX cru (`\vec{e}_i`) por falta de `$…$` — detectado na verificação visual em 375 px. Corrigido no construtor `choice` e adicionado teste que impede TeX fora de `$…$`.
6. Ambiente: em Git Bash, `NEXT_PUBLIC_BASE_PATH=/repo` é convertido para caminho do Windows; usar `MSYS_NO_PATHCONV=1` ao testar o build com `basePath` localmente (não afeta o GitHub Actions).

**Pendências conhecidas**
- Auditoria matemática independente da Trilha 1 e auditoria de acessibilidade com leitor de tela (Milestone 9).
- Verificação da aplicação publicada (ver entrada de deploy abaixo, quando concluída).

## 2026-12-06 — Publicação do Milestone 1
- Criados no GitHub: 16 labels, 9 milestones, Project público “Tensor Academy — Development Roadmap” (campo “Type” é reservado pelo GitHub; usado “Work type”) e 87 issues (M1: 25) com contexto, critérios, dependências, testes e milestone; dependências nativas (blocked by) quando a API aceitou.
- Pages habilitado (`build_type=workflow`); push de `main`; workflow de deploy verde (test → build com base path → deploy).
- Verificado em https://nilberthsouza.github.io/AprendaCalculoTensorial/ : mapa carrega (20 trilhas), lição abre por URL direta, KaTeX sem `katex-error`, exercício respondido com feedback “Correto!”, XP gravado em localStorage, mapa mostra “Continuar de onde parou” após recarregar, zero requisições a hosts externos.
- Não verificado nesta etapa: auditoria matemática independente, auditoria de acessibilidade com leitor de tela, arraste por toque (permanecem abertos).

## 2026-12-06 — Milestone 2 (Expansão da Álgebra Tensorial)
**Entregue**
- 4 visualizações novas (`DualBasis`, `LinearMapLab`, `TensorSpaceDiagram`, `MetricCompare`) com a matemática em `src/math/viz-math.ts` (autovalores/autovetores 2×2, composição, base dual, soma de produtos tensoriais e pureza por posto, ♭/♯ com g não ortogonal), testada sem UI.
- Segunda lição em cada unidade da Trilha 1 (13 lições, 128 exercícios, 9–11 por lição, ≥ 5 formatos, ≥ 2 exercícios J, níveis 3–7), em `src/curriculum/tensor-algebra/extension/`. Composição `F = F₁F₂` e inversa `F₂⁻¹F₁⁻¹`, 3D de cabeça, base não ortogonal, índices livres × mudos, notação de Newton (`ẋ^i = A^i_j x^j`) em Linear maps.
- Novos conceitos: composição, base não ortogonal, 3D, autovetor, determinante. As lições novas são sequenciais: a unidade só conclui com as duas e a seguinte só libera então (testes de progressão atualizados).

**Decisões**
- `LinearMapLab` é componente novo em vez de estender `LinearMap` (mantém a figura simples do MVP intacta).
- Ids das lições novas seguem o prefixo da lição 1 de cada unidade (`ta-pairs-2`, `ta-flat-2`, …).
- Encadeamento de duas trocas usa `B′` e `B″` apenas dentro da lição, explicitado no texto; a notação oficial (`\tilde`) permanece para uma troca.

**Problemas encontrados e correções (com teste de regressão)**
1. **Bug herdado do MVP:** o helper `pm()` separava linhas com `\ ` (barra + espaço) em vez de `\\`, então toda matriz TeX do currículo era mostrada como uma única fileira de números (ex.: “(1 1 0 1)”). Corrigido; teste conta as linhas `<mtr>` da matriz renderizada.
2. Uma string comum com `\vec` virou tabulação vertical + “ec” (barra perdida). Novo teste impede caracteres de controle em qualquer texto do currículo.
3. `index-notation` ficava impossível de dominar na unidade 1 (só havia um formato lá, e a regra conta formatos globais). Marcados exercícios de outros formatos com o conceito.
4. Uma unidade de 2 lições quebrou testes que assumiam 1 lição por unidade; atualizados para o novo fluxo.
5. `next build` e `next dev` compartilham `.next`: após build, o dev server serviu 404 nas lições; apagar `.next` e reiniciar.

**Pendências**
- Auditoria matemática independente (#21) e de acessibilidade (#17) seguem abertas.
- ~~Publicação do M2 e verificação na URL.~~ Feita no mesmo dia (ver abaixo).

## 2026-12-06 — Publicação do Milestone 2
- Commit 19715dc em `main`; workflow de deploy verde; issues #26–#32 fechadas pelo `Closes #n` e marcadas como Done no Project, com comentário de evidência.
- Verificado na URL publicada: `lesson/ta-forward-2/` abre por link direto, matrizes com linhas separadas, zero `katex-error`, exercício respondido com “Correto!”, nenhuma requisição externa.
- AC-M2-07 parcial: em 375 px, verificadas sem rolagem horizontal as figuras `DualBasis`, `TensorSpaceDiagram` e `MetricCompare` (servidor local); `LinearMapLab` foi vista apenas em desktop.

## 2026-12-06 — Revisão matemática da Trilha 1 (preparação para #21)
Leitura de enunciados, alternativas, respostas, explicações e textos das 13 unidades (26 lições, 267 exercícios). É uma **autorrevisão** de quem escreveu o conteúdo; **não** substitui a auditoria independente pedida em #21, que segue aberta. O interior das visualizações não foi auditado nesta passagem.

**Correções**
- `ta-backward-ex12`: explicação errada sobre como `F` age na base. Agora parte de `ẽ₁ = e₁ + e₂`.
- Lição “Backward em 3D”: a regra “o termo fora da diagonal troca de sinal” só vale com um único termo fora de uma diagonal de 1s.
- `ta-backward-ex8` (associação): dois pares de rótulos matematicamente iguais (`F` e `F (forward)`), e o acerto podia ser marcado como erro. Rótulos trocados pelas quatro fórmulas.
- `ta-metric-ex8`: base descrita como ortonormal com `g = diag(4,1)`; é ortogonal, não ortonormal.
- Ordenação com passos permutáveis (resposta válida marcada como erro): `ta-cov-ex10`, `ta-metric-ex10`, `ta-bil-ex10`, `ta-pairs-ex11`, `ta-tp-ex10`, `ta-ts-ex10`, `ta-flat-ex10`; `ta-kr-ex20` com último passo reescrito.
- `ta-backward-ex13` e `ta-kr-ex14` citavam matrizes de outro exercício (“acima”), o que quebra na revisão espaçada.
- Linear maps: o índice `j` de `L^i_j` era descrito como “covetor”; é o índice covariante que contrai com o vetor de entrada.
- Precisão e notação: “simétrica e positiva definida”; `α(v)` conta linhas com sinal; `v_♭` substituído por `(v_i) = g (v^j)`; base dual sempre `\varepsilon`; `ta-ts-ex3` declara `T ∈ V⊗V`; removida dica repetida em `ta-forward-ex7`; explicação de `ta-metric-ex12`.

**Testes de regressão** (`tests/curriculum.test.ts`): rótulos de associação distintos; enunciados sem “acima”; grafia única da base dual. Falharam antes das correções e passam depois. A permutabilidade de passos em ordenações não é detectável por teste e depende de revisão humana.

**Verificação:** `tsc` sem erros; 159 testes; build e `test:export` OK (26 lições); `ta-backward-ex8` visto em 375 px no servidor local, sem corte nem rolagem horizontal.

## 2026-12-06 — Milestones 3 e 4 (Trilhas 2–9)
**Entregue**
- 10 unidades novas, uma lição cada (125 exercícios), em `curriculum/calculus/` e `curriculum/forms/`.
- 4 visualizações: `LevelCurves`, `CoordinateSystems`, `JacobianGrid`, `CovectorField`; matemática pura em `math/calculus.ts` e presets em `math/fields.ts`.

**Decisões**
- `planned.ts` continua sendo a única fonte da ordem; o conteúdo entra pelo `id` (`buildLaterTracks`).
- Convenções declaradas no conteúdo: base coordenada não normalizada (‖e_θ‖ = r); `J = ∂x/∂x̃` no papel de F; gradiente apresentado só em cartesianas até a Trilha 12.
- Figuras estáticas não mostram o valor perguntado.
- Uma lição por unidade (o M2 deu duas à Trilha 1); uma segunda lição não faz parte das issues de M3/M4.

**Problemas encontrados e correções**
- **Layout (já existia antes do M3):** fórmulas longas alargavam a coluna da lição e a página rolava na horizontal em 375 px (até 266 px). `.lesson-shell` passou a usar `minmax(0, 1fr)`; teste em `tests/layout.test.ts`.
- Antes de publicar: vetor nulo escrito na figura de `coord-ex5`; pilhas de uma só linha em `cfc-ex7`; jacobiano estático sem indicar u = r.

**Verificação:** `tsc` sem erros; 244 testes; build e `test:export` (36 lições). No navegador local em 375 px: as 10 lições novas percorridas sem `katex-error`, `NaN` ou rolagem horizontal; as 4 figuras novas vistas. Não testados: arraste por toque, leitor de tela.

**Pendências**
- Revisão matemática independente (o conteúdo foi escrito e conferido pelo mesmo autor; os testes conferem as respostas numéricas, não as afirmações conceituais).
- Publicação e verificação na URL.

## 2026-12-06 — Publicação de M3 e M4
- Commit 9e9453f; workflow de deploy verde (run 47710295895).
- No site publicado: as 10 URLs de lição respondem 200; em 375 px, 155 telas sem `katex-error`, `NaN`, rolagem horizontal ou requisição externa. Arraste com mouse conferido em `CoordinateSystems`; toque apenas com eventos simulados; sliders e presets de `JacobianGrid` e `CovectorField` atualizam a leitura.
- Os erros de `setPointerCapture` vistos no console vieram dos eventos simulados (sem ponteiro ativo); o arraste real não gera erro.
- Issues #33–#47 fechadas e marcadas como *Done* no Project #3.
- **Continuam pendentes:** revisão matemática independente de M3/M4 (e a da Trilha 1, #21); toque em aparelho real; leitor de tela.

## 2026-12-06 — Milestones 5 e 6 (Trilhas 10–17)
**Entregue**
- 11 unidades novas, uma lição cada (148 exercícios), em `curriculum/metric/` e `curriculum/covariant/`.
- 4 visualizações: `SphereMetric`, `GradientVsD`, `Geodesics`, `ParallelTransport`; matemática pura em `math/geometry.ts`.

**Convenções declaradas no conteúdo**
- θ é a colatitude; base coordenada não normalizada.
- ∂ₖeⱼ = Γⁱⱼₖ eᵢ + L n, com normal para fora na esfera; ∇ⱼvⁱ = ∂ⱼvⁱ + Γⁱⱼₖvᵏ; ∇ⱼαᵢ = ∂ⱼαᵢ − Γᵏᵢⱼαₖ.
- dx∧dy = dx⊗dy − dy⊗dx. Torção e colchete de Lie só são citados (Trilha 18).

**Problemas encontrados e correções**
- Um conceito de domínio da primeira unidade (`non-orthogonal-basis`) ganhou um formato novo em outra trilha e passou a ser impossível dominar a unidade só com os exercícios dela; o rótulo foi retirado do exercício novo. A regra de domínio continua sensível a conceitos compartilhados entre trilhas.
- Fórmulas das explicações mais largas que 375 px divididas em linhas (sobra uma com 7 px de rolagem no próprio bloco, em `levi-civita-1`).

**Verificação:** `tsc` sem erros; testes, build e `test:export` (47 lições). No navegador local em 375 px: 181 telas das 11 lições sem `katex-error`, `NaN` ou rolagem horizontal da página; arraste com mouse em `GradientVsD` e `Geodesics`. Não testados: toque em aparelho real, leitor de tela.

**Pendências**
- Revisão matemática independente (os testes conferem as respostas numéricas e algumas afirmações, não todo o texto).
- Publicação e verificação na URL.

## 2026-12-06 — Publicação de M5 e M6
- Commit 6aa82bf; workflow de deploy verde (run 47714602924).
- No site publicado: as 11 URLs de lição respondem 200; em 375 px, 181 telas sem `katex-error`, `NaN`, rolagem horizontal da página ou requisição externa. Sliders e presets das figuras novas atualizam a leitura; arraste com mouse conferido em `GradientVsD`.
- Issues #48–#63 fechadas e marcadas como *Done* no Project #3.
- **Continuam pendentes:** revisão matemática independente (Trilhas 1–17; #21 para a Trilha 1); toque em aparelho real; leitor de tela.

## 2026-12-12 — Efeitos sonoros
- Quatro arquivos fornecidos pelo autor em `public/sounds/`. O quinto, "Lost a Life", ficou de fora: não há vidas no projeto.
- Schema de progresso v2 (`settings.soundEffects`, padrão ligado) com migração da v1.
- **Licença pendente:** os arquivos vêm de um pacote de sons do Duolingo, que pertencem a ele. Não há permissão registrada para redistribuí-los neste repositório público. Resolver antes de publicar (permissão ou sons próprios/livres).
- Verificação: 356 testes (um worker) e `tsc` sem erros. Build e `test:export` passaram (com e sem `basePath`; as primeiras tentativas caíram por falta de memória). No navegador local, `play()` dos quatro sons resolveu sem bloqueio. Pendentes: ouvir, revisão no navegador e site publicado.

## 2026-12-16 — Milestone 7 (Trilhas 18–20), conteúdo
**Entregue**
- 8 unidades, uma lição cada (104 exercícios; unidade `curvature/`): colchete de Lie, fluxo, torção, Riemann (significado; componentes e simetrias), Ricci (significado; forma de volume; propriedades). Total do currículo: 55 lições.
- `src/math/curvature.ts`: colchete, fluxo (RK4), torção, Riemann/Ricci/escalar/gaussiana por diferenças finitas sobre os Γ de Levi-Civita.

**Convenções declaradas no conteúdo**
- ∇_{∂j}∂k = Γⁱⱼₖ∂ᵢ; R(u,v)w = ∇ᵤ∇ᵥw − ∇ᵥ∇ᵤw − ∇_{[u,v]}w; R(∂ₖ,∂ₗ)∂ⱼ = Rⁱⱼₖₗ∂ᵢ; Ricⱼₗ = Rⁱⱼᵢₗ; R = gʲˡRicⱼₗ; esfera com curvatura positiva; T(u,v) = ∇ᵤv − ∇ᵥu − [u,v].
- Holonomia e sinais de orientação ficam descritos como "proporcional a s·t·R(u,v)w" (sem fixar o sentido do laço).

**Decisões**
- **Sem visualizações novas.** As lições reutilizam `ParallelTransport`, `SphereMetric` e `CoordinateSystems`. As issues #72 (holonomia/desvio geodésico) e #73 (curvatura e volume) continuam abertas.
- Todas as unidades da ordem oficial agora têm conteúdo, então o teste de "unidade planejada" passou a construir uma trilha sem conteúdo com `buildLaterTracks`, e o teste do mapa checa "Bloqueada" em vez de "Em breve". O painel "Em breve — Milestone N" do `LearningMap` não é mais alcançável no produto (código mantido).
- Teste de renderização de todo o TeX ganhou limite de 30 s (o currículo cresceu e passou de 5 s).

**Problemas encontrados e correções**
- Associação `lie-ex7` tinha duas respostas iguais (`−∂ₓ`); trocado um par.
- `**derivadas dos $\Gamma$**` (negrito envolvendo `$…$`) vazava TeX cru; negrito reduzido à palavra.
- A conferência numérica dos coeficientes de volume precisou de ε adequado (cancelamento em ε − sinε·cosε).

**Verificação:** `tsc` sem erros; 423 testes; `build` e `test:export` (55 lições). No navegador local em 375 px, as 8 lições percorridas por script (respostas de teste, com exercícios errados reenfileirados): 0 `katex-error`, 0 `NaN`, 0 rolagem horizontal da página. Cinco chegaram ao 13º exercício; `lie-bracket-1`, `torsion-1` e `ricci-properties-1` pararam em 12, 11 e 11 (limite de passos do roteiro). Não testados: toque em aparelho real, leitor de tela.

**Pendências**
- Visualizações #72 e #73.
- Revisão matemática independente das Trilhas 1–20 (os testes conferem as respostas numéricas e algumas afirmações, não todo o texto). Pontos que merecem olhar humano: sinal e orientação da holonomia, afirmação sobre bolas geodésicas V(ε) e o enunciado de que Ric = 0 não implica plano para n ≥ 4.
- Commit, publicação e verificação na URL; fechar #64–#71 só depois.
- README ("Estado") ainda descreve M1–M6; atualizar na publicação.

## 2026-12-16 — Publicação do conteúdo de M7
- Commits 8e0b983 (conteúdo) e c2d0a73 (README); workflow de deploy verde (run 49707657231).
- No site publicado: as 8 URLs de lição (`lie-bracket-1` … `ricci-properties-1`) respondem 200. Não repeti a conferência em 375 px no site publicado (feita só no servidor local).
- Antes do push, a árvore commitada (sem o trabalho de som, ainda não commitado) passou em `tsc` e nos 417 testes.
- Issues #64–#71 continuam abertas; #72 e #73 (visualizações) não foram feitas.
- **Continuam pendentes:** visualizações #72 e #73; revisão matemática independente (Trilhas 1–20); toque em aparelho real; leitor de tela; licença dos sons.


## 2026-12-18 — Curso "Espaços Métricos Academy" (segunda marca)
- **Arquitetura:** `Track.course` (`'tensor'` por padrão | `'metric'`); `curriculum/courses.ts`; `buildIndex` ordena por curso e expõe `courseOfUnit`. O desbloqueio em cadeia vale só dentro de um curso (o 1º nível de cada curso está sempre liberado); `nextLesson(state, idx, course?)`. `tracks` continua sendo só o curso tensorial; `allTracks`/`curriculum` incluem os dois.
- **UI:** duas marcas lado a lado na barra superior (a do curso ativo em destaque); rota `/metricos/`; tema por `html[data-course]` (variável `--accent`, índigo), aplicado também no player de lição. Páginas compartilhadas (`/review/`, `/progress/`, `/settings/`) usam o tema do curso tensorial.
- **Conteúdo:** 10 níveis (`curriculum/metric-spaces/u01…u10`), 1 lição cada, ≥ 11 exercícios, ids `em-<slug>-ex<n>`. Visualização nova `MetricBalls`; módulo `math/metric-spaces.ts` para conferência.
- **Decisão:** "conexidade por caminho e sequências" foi lido como conexidade por caminhos, com sequências tratadas dentro do nível (seno do topologista). Confirmar com o autor.
- **Problema/correção:** `**…$x$…**` (matemática dentro de negrito) aparece como texto cru; novo teste cobre o curso inteiro e 6 trechos foram corrigidos.
- **Ambiente:** na máquina local `next build` e `vitest` caem com 9 workers (código 0xC0000409); funcionam com `experimental.cpus: 2` / `--maxWorkers=2 --no-file-parallelism`.
- **Verificação:** `tsc` limpo; 484 testes; `build` + `test:export` (65 lições); mapa e lição conferidos no navegador local. **Pendente:** revisão matemática humana do curso novo, 375 px, leitor de tela, commit/publicação.

## 2026-12-18 — Group Theory Academy (3º curso)
- Novo curso `group` (`/grupos/`), tema fúcsia (#c026d3), terceira marca no topo (`GroupMark`), mesma arquitetura multi-curso dos Espaços Métricos (rank de curso, desbloqueio independente).
- Sem ementa fornecida pelo usuário: assumi 10 níveis introdutórios (definição, subgrupos, cíclicos, permutações, Lagrange, homomorfismos, quociente, teorema do isomorfismo, ações/Burnside, produto direto/abelianos finitos), ids `gr-*`.
- `src/math/groups.ts` + `CyclicClock` (relógio de ℤₙ). `tests/group-theory.test.tsx`: estrutura, independência, tema, e conferência independente de todas as respostas numéricas e de fatos citados (A₄ sem subgrupo de ordem 6, ⟨(1 2)⟩ não normal em S₃, Burnside = 6…).
- Verificação: tsc limpo; 529 testes (16 arquivos); build + `check-export` OK (75 lições). Revisão matemática humana pendente.

## 2026-12-18 — Group Theory: cards introdutórios diluídos
- Feedback: os primeiros cards assumiam notação (mod, ℤ, ∈, mdc…). Níveis 1–4 reescritos em cards curtos: u01 passou de 3 para 18 cards (conjuntos, símbolos lógicos, operação, “mod”, ℤₙ, uma regra por card, inverso aditivo no relógio, outros inversos, leitura da notação); u02 (6 cards), u03 (7, com mdc/φ explicados) e u04 (6, com permutação/fatorial/mmc).
- `CyclicClock` ganhou o modo `inverseOf` (a e n−a espelhados). Exercício do inverso em ℤ₈ reformulado (“o x com 3+x≡0 (mod 8)”) e posto depois dos cards.
- Níveis 5–10 receberam o mesmo tratamento (u05: 8 cards, u06: 9, u07: 7, u08: 5, u09: 8, u10: 7).
- Verificação: tsc limpo, 530 testes.

## 2026-12-18 — Exercícios de montar e arrastar (3 cursos, 75 lições)
- Pedido: atividades “estilo Duolingo” (arrastar para montar frase/matriz, associar colunas, reconhecer) em todos os cursos e níveis.
- Já existiam ordenação e associação, só por toque. Novo: **arrastar de verdade** (HTML5 drag-and-drop, com toque como alternativa) em ordenação, associação e grade; **peças distratoras** em `ordering` (`distractors`) = “montar a fórmula”; **grade de matriz** em `written` (`grid.tokens`) = “montar a matriz”, avaliada pelo mesmo motor de matrizes digitadas. Continuam os 10 formatos A–J (são variantes de `ordering` e `written`).
- Conteúdo: `src/curriculum/interactive/` acrescenta 2–3 exercícios ao fim de cada uma das 75 lições (ids `…-ex31…ex34`), sem mexer nos arquivos das unidades. Conceitos herdados da própria lição, preferindo um que já tenha o formato, para não elevar o critério de domínio de conceitos compartilhados.
- Convenções do curso respeitadas (F = colunas da nova base; ∂ₖeⱼ = Γⁱⱼₖeᵢ). Fórmulas montadas evitam ambiguidade de fatores comutativos (peças agrupadas).
- Verificação: tsc limpo; 605 testes (18 arquivos), incluindo conferência independente de todas as matrizes (`tests/interactive-content.test.tsx`) e interação por toque/arraste (`tests/interactive.test.tsx`); build + `check-export` OK (75 lições). Conferido no navegador: ordenação com distratores e grade 2×2. Não testado: arraste em tela de toque real (iOS/Android), leitor de tela.

## 2026-12-21 — Explicações diluídas no meio das perguntas (todas as lições)
- Feedback: em todos os cursos os cartões de explicação vinham juntos no início (ex.: `gr-definicao-1` tinha 18 seguidos antes do 1º exercício), o que cansa.
- Solução: `lesson()` agora chama `spreadExplanations`: o 1º cartão abre a lição e o k-ésimo de m cartões entra antes do exercício ⌊(k−1)·n/m⌋ — teoria no meio da prática, ordem relativa preservada. Vale para as 75 lições sem mexer em cada arquivo; os exercícios interativos continuam no fim.
- `gr-definicao-1` ganhou ordem explícita (`order`): cada cartão vem antes do exercício que o usa (ex.: neutro → “nomear o neutro”). Três exercícios curtos novos (`gr-definicao-ex12…14`: ler ∀, fechamento falha em (ℕ,−), subtração não associativa) quebram a sequência inicial; agora no máximo 3 cartões seguidos.
- Teste `components.test.tsx` (fluxo da lição) deixou de supor “2 cartões e depois exercícios”. Novos testes em `curriculum.test.ts`: abre com cartão, ≤ 3 cartões seguidos, exercício antes do último cartão, propriedades de `spreadExplanations`.
- Verificação: tsc limpo; 608 testes (use `--maxWorkers=3` se o Windows falhar com `spawn UNKNOWN`); build + `check-export` OK (75 lições). Não revisado cartão a cartão: nas demais lições a posição é proporcional, não semântica — se algum exercício inicial depender de um cartão posterior, ajustar com `order`.

## 2026-12-21 — Mecânica Analítica Academy (curso `mechanics`)
- Pedido: nova aba de mecânica analítica, com módulo introdutório, 7 ilhas (fundamentos; cálculo variacional; Lagrange; Hamilton; transformações canônicas; corpos rígidos; pequenas oscilações), exercícios de múltipla escolha, lacunas, ordenação e identificação de erros, revisão espaçada/adaptativa e **explicações diluídas** (não acumuladas no início).
- Estrutura: 8 unidades (introdução + 7), 28 lições (uma por tópico pedido), ids `ma-*`. Cartões de explicação escritos **intercalados** com os exercícios que os usam (a ordem dos passos é a do arquivo; `spreadExplanations` não precisa agir). Revisão espaçada e adaptativa vêm do motor global (conceitos por exercício), sem código novo.
- Arquitetura: novo `CourseId = 'mechanics'`, rota `/mecanica/`, marca (pêndulo) e tema laranja; `COURSE_RANK.mechanics = 4`. `unitKit` (`curriculum/mechanics/kit.ts`) numera ids automaticamente e rotaciona a posição da alternativa correta.
- Matemática: convenções declaradas (L=T−V, p=∂L/∂q̇, H=Σpq̇−L, {q,p}=1, θ do pêndulo da vertical para baixo, g=10). `src/math/mechanics.ts` + `tests/mechanics.test.tsx` conferem **todas** as respostas numéricas por cálculo independente (integração numérica, Poisson por diferenças centrais, autovalores 2×2, tensor de inércia, RK4 do pêndulo e das equações de Euler).
- Visualização nova: `PhasePortrait` (oscilador e pêndulo, controle de E, separatriz).
- Decisão: sem ementa de exercícios fornecida, assumi 3–4 lições por ilha, uma por tópico listado. Revisão matemática humana pendente.
- Ambiente: outra sessão adicionava o curso Quantum nos mesmos arquivos compartilhados (`courses.ts`, `index.ts`, `AppShell.tsx`, `globals.css`, `check-export.mjs`); as mudanças foram aditivas e coexistem (`COURSE_RANK` quantum=3, mechanics=4).

## 2026-12-21 — Quantum Academy (curso `quantum`, computação quântica)
- Pedido: módulo sobre computação quântica com 8 módulos (fundamentos matemáticos; formalismo; qubit; vários qubits; portas; circuitos; algoritmos; tópicos avançados).
- Estrutura: os 8 módulos viraram 12 níveis em `src/curriculum/quantum/` (u01–u12, ids `qc-*`, exercícios `qc-<slug>-ex<n>`), um nível por tema coeso: M1 = u01 (complexos, ℂⁿ, norma, produto interno) e u02 (bases, operadores, autovalores, hermitianas/unitárias); M2 = u03; M3 = u04; M4 = u05; M5 = u06 (1 qubit) e u07 (CNOT, CZ, SWAP, Toffoli); M6 = u08; M7 = u09 (Deutsch-Jozsa, Bernstein-Vazirani, Grover) e u10 (QFT, Shor, teletransporte); M8 = u11 (matriz densidade, mistos, traço parcial) e u12 (decoerência, ruído, correção de erros). Uma lição por nível, 12–17 exercícios, 6–7 cartões intercalados pelo `lesson()`.
- Arquitetura: `CourseId = 'quantum'`, rota `/quantica/`, marca (esfera de Bloch com ket), tema ciano; `COURSE_RANK.quantum = 3`. Kit próprio `curriculum/quantum/kit.ts` (numeração automática de ids; alternativa correta rotacionada). Visualização nova `BlochSphere` (θ e φ, coordenadas e P(0) na leitura).
- Convenções declaradas no curso: ⟨u|v⟩ conjuga o 1º argumento; |0⟩=(1,0)ᵀ; qubit 0 é o mais à esquerda em |q₀q₁⟩ e o controle da CNOT/CZ; circuito lido da esquerda para a direita, matriz U = Uₙ⋯U₁; Rₐ(θ)=e^{−iθσₐ/2}; esfera de Bloch com θ polar a partir de |0⟩; teletransporte com Bob aplicando X^{m₂} e depois Z^{m₁}. O conceito `tensor-product` já existia no curso tensorial; aqui o id é `qubit-tensor-product` para não misturar o domínio dos dois cursos.
- Matemática: `src/math/quantum.ts` (álgebra linear complexa, portas, simulador de circuitos, matriz densidade/traço parcial, QFT, Grover, ordem modular) e `tests/quantum.test.tsx` conferem **todas** as respostas escritas por cálculo independente (teste falha se uma resposta numérica/vetorial/matricial não tiver conferência) e os fatos citados nos cartões: identidades das portas (HZH=X, S²=Z, T²=S, CNOT=(I⊗H)CZ(I⊗H), SWAP=3 CNOTs…), Bell, separabilidade por determinante, Deutsch-Jozsa para n=1–3, Bernstein-Vazirani, Grover (N=4 em 1 passo; N=16 com P≈0,96 em 3 passos), QFT, Shor (ordem de 2 mod 15), os 4 resultados do teletransporte e suas correções, síndrome do código de 3 qubits e falha lógica 0,028.
- Problema/correção: um negrito contendo `$…$` (“**traço $1$**”) aparece cru; corrigido (o teste de higiene do curso pega). Objetivos e resumos das unidades aparecem como texto puro no mapa, então não usam `$…$`.
- Ambiente: o commit `e93582d` da sessão de Mecânica incluiu o trabalho em andamento do Quantum; o que foi feito depois (objetivos em texto puro, conferência das 2 grades `qc-*` em `interactive-content.test.tsx`, correção do negrito, docs) está sem commit.
- Verificação: tsc limpo; 823 testes passam (21 arquivos); `build` + `test:export` OK (115 lições; `quantica/index.html` existe). Conferido no navegador: mapa `/quantica/` e a 1ª lição com o tema ciano. Não conferido visualmente: `BlochSphere` dentro da lição (nível bloqueado no meu navegador; renderização coberta por teste), 375 px, leitor de tela. **Pendente:** revisão matemática humana do curso novo.

## 2026-12-22 — Mecânica Analítica: ajustes após o primeiro uso
- Problemas relatados: texto denso, letras (L, H, q, p) cobradas antes de apresentadas, `F = ma` recusado, lição pequena na tela, pouca repetição.
- Introdução reescrita em 4 lições (ids `ma-intro-ex301+`; os antigos não são reutilizados) e todos os cartões encurtados, com o quadro “Guarde” (`LearnStep.key`).
- `ordering` com uma peça `$=$` aceita os dois lados trocados.
- Zoom da lição (fonte raiz ampliada no player, todos os cursos); visualização `PendulumCompare`.
- `mechanics/recall.ts`: 24 revisões (`ma-*-ex2NN`) voltam 2 e 6 lições depois da ideia.
- `startSession` reinicia sessão salva cuja fila aponta para passos que não existem mais.

## 2026-12-22 — Quadro de rascunho
- Pedido: há questões com contas difíceis de fazer só de cabeça.
- `components/lessons/Scratchpad.tsx` (canvas + texto), usado em `LessonPlayer` e `ReviewSession`; conteúdo só em memória.
- Verificação: tsc limpo; 837 testes; conferido no navegador (desktop e 375 px). Não testado: toque/caneta em aparelho real.

## 2026-12-22 — Hamiltoniana mais gradual; cores da associação
- Feedback: $p^2/2m$ nunca foi apresentado e o Hamiltoniano chegou rápido, com pouca repetição dos temas anteriores.
- `ma-hamiltoniana` ganhou a lição 5 (revisão de $L$ e Euler–Lagrange, no início) e a lição 6 ($T=p^2/2m$, após Legendre, ligando à transformada de $\tfrac12 m v^2$). Ids novos 401+/501+ e cartões `-5-`/`-6-`, sem renumerar o histórico. Conceito `kinetic-from-momentum` e 2 revisões espaçadas em `recall.ts`.
- Exercícios de associação (todos os cursos): fundos dos pares a 42 % de cor + sombra colorida, em `globals.css`.
- Verificação: 843 testes passando. Cores não conferidas visualmente no navegador.
- Mesma abordagem estendida: `ma-lagrangiana` ganhou as lições 5 (revisão: ação e Euler–Lagrange) e 6 ($T$ em polares/pêndulo, antes da 2ª espécie); `ma-canonicas` ganhou 4 (revisão: $H$ e equações canônicas) e 5 (derivadas parciais em $(q,p)$, antes de Poisson). Ids 401+/501+. 855 testes passando.
- Estendido a `ma-corpos-rigidos` (lição 5: revisão de partícula; 6: matrizes 3×3 agindo em vetores, antes do tensor de inércia) e `ma-oscilacoes` (4: revisão força/potencial/oscilador; 5: determinante e autovalores 2×2, antes dos modos normais). Ids 401+/501+. 870 testes passando.
- `recall.ts`: 5 revisões espaçadas novas (ação, T em polares, derivadas parciais/Poisson, L = Iω, autovalores 2×2). Cores da associação conferidas no navegador (pares azul/laranja/verde bem distintos, texto legível). 870 testes passando.

## 2026-12-23 — Pente fino: cadência, repetição e dificuldade (todos os cursos)
- Pedido: revisar tudo; contas de complexos (somar/multiplicar de cabeça) eram pesadas; assuntos apareciam 1–2 vezes e sumiam; mais exercícios de marcar/associar/ordenar antes das contas exatas; contas resolvíveis no material (rascunho/calculadora).
- Diagnóstico (script sobre o currículo montado): (1) lições do Tensor de “cálculo” em diante abriam com 4–5 contas digitadas seguidas de nível 3–7 (ex.: `covd-flat-1`, `geodesics-christoffel-1`), pois os arquivos listam por formato; (2) 37 de 80 conceitos do Tensor, 45/48 dos Métricos, 25/27 de Grupos, 23/56 do Quantum e 34/53 da Mecânica tinham < 5 exercícios ou < 3 lições; (3) Quantum começava em complexos com 1 lição (6 contas digitadas) e sem escada; (4) não havia calculadora.
- Solução sistêmica sem tocar nos arquivos de conteúdo: `paceTracks` (reordena só os exercícios, cartões ficam; quebra sequências de 3+ digitados) e `withAutoRecall` (retomadas espaçadas com cópias de exercícios existentes, id `<id>-r<k>`, alternativas giradas, campo `recallOf`), ambos aplicados em `curriculum/index.ts` a cada curso. A revisão manual de Mecânica (`recall.ts`) continua; a automática só acrescenta onde o conceito não aparece na lição de destino.
- Conteúdo: `qc-complexos-2` e `-3` ficam antes de `qc-complexos-1` (que vira consolidação); ids dos exercícios 101–140 (os antigos não mudam). Conceitos novos `complex-plane`, `complex-multiplication`. Teste confere todas as contas citadas (potências de $i$, produtos, módulos, giro por $i$).
- Calculadora: `math/calc.ts` (analisador próprio) + aba no `Scratchpad`.
- Testes ajustados: ids com prefixo da unidade valem só para exercícios não-retomada; 1ª lição do Quantum agora é `qc-complexos-2`.
- Verificação: tsc limpo; 910 testes passando; build + `check-export` OK (parar o `next dev` antes do build: com o servidor aberto o worker de export cai no Windows). Conferido no navegador: lição `qc-complexos-2` (cartão com “Guarde”, associação) e calculadora (√(3^2+4^2) = 5). Não conferido visualmente: selo “Retomada”, 375 px da calculadora.
- Limites conhecidos: as retomadas reaproveitam exercícios existentes (não são perguntas novas) e os últimos conceitos de cada curso não têm lições à frente para voltar; as demais lições de entrada (ex.: operadores, Dirac) ainda não ganharam a escada de múltipla escolha que os complexos ganharam; revisão matemática humana das lições novas pendente.

## 2026-12-30 — Trilha de cálculo mental (`/calculo/`)
- Pedido: pesquisar técnicas de cálculo rápido (divisão não inteira, raiz, log, multiplicação) e criar um jogo de velocidade (soma → divisão), treino de ábaco, KenKen infinito e memória numérica. Pesquisa na web (busca padrão) trouxe bom material para divisão e raiz, pouco para logaritmos; as técnicas de log vêm de conhecimento padrão (log 2/3/5/7, 2¹⁰ ≈ 10³, mudança de base, regra do 72) e cada exemplo é conferido por teste contra `Math.log`.
- Decisão: **soroban** como ábaco recomendado (1 conta no céu + 4 na terra; é a base do anzan); suanpan descartado por tornar o treino mental mais lento.
- Decisão de arquitetura: módulo autônomo (rota, componentes, `math/{mental,kenken,soroban,memory}.ts`, `storage/mental-store.ts`) para não mexer em `CourseId`/progresso enquanto o curso Deep Learning estava sendo montado em paralelo na mesma árvore. Só toquei `AppShell` (1 item de navegação), `check-export.mjs` e `globals.css` (bloco `.mm-*`/`.kk-*`/`.sb-*` no fim).
- KenKen: solução única verificada por resolvedor de retrocesso; se 60 sorteios de gaiolas não resolvem a ambiguidade, células viram “dadas” até ficar única (sempre termina).
- Problemas: o runner do vitest morreu por falta de memória do Windows (commit livre ~90 MB) — falsos “heap out of memory” que sumiram ao liberar memória; teste de divisão assumia ≤ 3 casas decimais, mas ÷ 32 tem 5 (corrigido o teste, não o gerador).
- Verificação: `tsc` limpo; `tests/mental.test.ts` + `tests/mental-ui.test.tsx` (50 testes) passam; build + `check-export` OK. Falhas fora do escopo na suíte completa: 2 testes de `interactive-content` ligados ao curso Deep Learning em construção por outra sessão.

- 2026-12-30 (ajuste): a trilha deixou de ser item de navegação do Tensor e virou curso próprio (`CourseId` `mental`, marca e tema ouro na barra superior; cor #a16207 para contraste com texto branco). Tocados: `types/curriculum.ts`, `courses.ts`, `curriculum-index.ts` (rank), `AppShell.tsx`, `globals.css`.

## 2026-12-30 — Curso Deep Learning Academy
- Pedido: módulo de deep learning da regressão linear (erros, convoluções, camadas, reforço, supervisionado…) até transformers e LLMs.
- Decisões: curso próprio (`deeplearning`) em vez de trilha do Tensor, para manter o desbloqueio independente. Ordem: paradigmas → regressão → erros → classificação → neurônios → backprop → otimização → convoluções → sequências → sem rótulos/generativos → reforço → atenção → transformers → LLMs. Gradiente tratado como covetor (liga ao curso de tensores). Convenções declaradas por unidade (W de forma saída×entrada; linhas de Q,K,V são tokens; “convolução” = correlação cruzada; variância populacional; ε-greedy sorteia entre todas as ações).
- Conceitos que já existiam em outros cursos (`chain-rule`, `kernel`, `normalization`) foram renomeados no curso (`chain-rule-graph`, `conv-kernel`, `activation-normalization`) para não misturar o domínio entre cursos.
- Problemas: (1) o Windows ficou sem memória (errno 1455) e `tsc`/vitest/node não rodavam; retomado após liberar memória. (2) `interactive-content.test` exige uma montagem (ordenação com distratores) por lição e a conferência de cada grade: 6 lições ganharam `ordering` com distratores (ids 101+, kit separado para não renumerar) e as 3 grades entraram no mapa de conferência. (3) `match` com lado direito repetido e negrito contendo `$` apontados pelos testes e corrigidos.
- Verificação: `tsc` limpo; suíte completa 1100 testes passando; `npm run build` + `test:export` OK (156 lições); mapa, tema e player conferidos no navegador.
