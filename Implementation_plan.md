# Implementation_plan.md — Arquitetura e plano de implementação

## 1. Arquitetura
Aplicação **100% estática** (Next.js `output: 'export'`) que roda no navegador. Sem servidor, backend, banco, autenticação ou API externa. Persistência em `localStorage`. Hospedagem: GitHub Pages; deploy por GitHub Actions.

```
src/
  app/                    rotas (App Router) — só montam componentes
    (main)/               layout com navegação: mapa, revisão, progresso, ajustes
    lesson/[lessonId]/    player (generateStaticParams a partir do currículo)
  components/
    layout/ exercises/ progress/ lessons/ map/
    math/                 KaTeX (Tex, RichText, tokenize)
    visualizations/       biblioteca SVG reutilizável + registry
  curriculum/             CONTEÚDO declarativo (independente da UI)
    helpers.ts            construtores tipados (choice, written, match, ordering, learn, lesson)
    tensor-algebra/       Trilha 1 (13 unidades)   planned.ts  ordem das Trilhas 2–20
    calculus/             Trilhas 2–6 (M3)         forms/      Trilhas 7–9 (M4)
    metric/               Trilhas 10–12 (M5)       covariant/  Trilhas 13–17 (M6)
    curvature/            Trilhas 18–20 (M7)
    metric-spaces/        Curso Espaços Métricos Academy (10 níveis); courses.ts: marcas/rotas
  engine/
    exercise-engine/      parse, evaluate, shuffle, validate
    progression/          xp, streak, mastery, status, reducers, curriculum-index
    spaced-repetition/    leitner, review
  storage/                adapter, repository, migrations, progress-store
  math/                   álgebra linear/tensorial pura (sem UI)
  types/ hooks/ utils/
tests/                    Vitest (+ Testing Library)
scripts/check-export.mjs  verificação da exportação estática
.github/workflows/        ci.yml (testes+build), deploy.yml (Pages)
```

### Camadas e dependências (setas = “pode importar”)
`types` ← `math` ← `engine` ← `storage`/`hooks` ← `components` ← `app`. O **conteúdo** (`curriculum`) depende só de `types` e `helpers`; o **motor** (`engine`) nunca importa `components`. Visualizações importam `math`, nunca `engine`.

### Decisões-chave
1. **Conteúdo é dado.** Lições são objetos TypeScript tipados + `validateCurriculum`. Adicionar centenas de lições = adicionar arquivos em `curriculum/` e registrar a unidade; nenhuma alteração em UI/motor.
2. **Reducers puros** (`engine/progression/reducers.ts`): `(state, input) → state`. O store só aplica e persiste. Facilita testes sem UI.
3. **Sessão de lição persistida** (fila de passos): permite retomar após fechar o navegador.
4. **KaTeX no servidor (SSG) e no cliente** via `katex.renderToString`; fontes empacotadas pelo bundler.
5. **Rotas estáticas:** `trailingSlash: true`, `basePath` por `NEXT_PUBLIC_BASE_PATH`, `images.unoptimized`, `public/.nojekyll`.
6. **Notação** fixa e verificada por teste (`\vec`, `\tilde{\vec{e}}`).

## 2. Sequência de implementação e validação
Cada etapa só termina com os testes indicados passando (`npm test`) e, quando aplicável, `npm run build && npm run test:export`.

| # | Etapa | Entrega | Validação |
|---|---|---|---|
| 1 | Harness e repositório | docs, LICENSE, issues/milestones/projeto | revisão manual; `gh` lista tudo |
| 2 | Scaffold Next estático | `next.config.ts`, tsconfig, CI/deploy | `npm run build` gera `out/` |
| 3 | Matemática pura | `src/math/linalg.ts` | `tests/linalg.test.ts` |
| 4 | Tipos e motor de exercícios | `types/`, `exercise-engine/` | `tests/engine.test.ts` |
| 5 | Persistência | adapter, migrations, repository, store | `tests/storage.test.ts` |
| 6 | Progressão, XP, domínio, SRS | `engine/progression`, `spaced-repetition` | `tests/progression.test.ts` |
| 7 | Renderização matemática | `components/math` | `tests/components.test.tsx` (KaTeX) |
| 8 | Biblioteca de visualizações | 7 componentes SVG | `tests/components.test.tsx` (visualizações) |
| 9 | UI de exercícios + player | `ExerciseView`, `LessonPlayer`, `ReviewSession` | fluxo completo em `components.test.tsx` |
| 10 | Mapa, progresso, ajustes | `LearningMap`, `ProgressDashboard`, `SettingsPanel` | testes de navegação/estados |
| 11 | Conteúdo da Trilha 1 | 13 unidades, 13 lições (M1) + 13 lições de extensão (M2, `tensor-algebra/extension/`) | `tests/curriculum.test.ts` + auditoria matemática |
| 12 | Exportação e deploy | Pages | `check-export.mjs`, verificação da URL publicada |

## 3. Dependências entre milestones
M1 (MVP) → M2 (expande Trilha 1) → M3 (calc/coordenadas) → M4 (formas) → M5 (métricas) → M6 (geodésicas/derivada covariante) → M7 (curvatura) → M8 (adaptativo; usa dados de M1–M7) → M9 (polimento/auditorias). A ordem curricular oficial é preservada em M3–M7.

## 4. Como crescer sem tocar na estrutura
- Nova lição: adicionar `lesson(...)` à `lessons` de uma unidade (ver README).
- Nova unidade: criar `curriculum/<trilha>/uNN-*.ts`, exportar `Unit` e incluí-la na lista passada a `buildLaterTracks` em `curriculum/index.ts`. O `id` deve ser o da entrada em `planned.ts`, que continua sendo a única fonte da ordem e dos pré-requisitos (um id desconhecido gera erro).
- Novo exercício: usar os construtores de `helpers.ts`; o validador e os testes cobrem automaticamente.
- Nova visualização: componente + `registry.tsx`.

## 5. Riscos conhecidos
- Auditoria matemática manual é necessária a cada unidade (testes verificam consistência numérica dos exemplos centrais em `tests/linalg.test.ts`, mas não substituem revisão).
- Mastery usa janela curta (8 respostas); pode ser calibrado no Milestone 8.
- Lições refeitas dão XP novamente (prática livre).

- Group Theory Academy: `src/curriculum/group-theory/`, `src/math/groups.ts`, `CyclicClock`, rota `/grupos/`, `COURSE_RANK.group = 2`.

- Interatividade: `ExerciseView` (OrderAnswer/GridAnswer/MatchAnswer com DnD), `src/curriculum/interactive/{apply,tensor,courses}.ts` (`withInteractive` acrescenta exercícios às lições por id), helper `matrixBuild`.

- Mecânica Analítica Academy: `src/curriculum/mechanics/` (`kit.ts` com numeração automática de ids e posição rotacionada da alternativa correta), `src/math/mechanics.ts`, `PhasePortrait`, rota `/mecanica/`, `COURSE_RANK.mechanics = 4`.

- Quantum Academy: `src/curriculum/quantum/` (`kit.ts`, `u01…u12`), `src/math/quantum.ts`, `BlochSphere`, rota `/quantica/`, `COURSE_RANK.quantum = 3`.

- Deep Learning Academy: `src/curriculum/deeplearning/` (`kit.ts` reaproveita o do Quantum, `u00…u13`), `src/math/deeplearning.ts`, `RegressionFit`, `ConvSlide`, rota `/deeplearning/`, `COURSE_RANK.deeplearning = 5`.
