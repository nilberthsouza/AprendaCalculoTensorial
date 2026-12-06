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
