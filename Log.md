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
- Publicação do M2 e verificação na URL.
