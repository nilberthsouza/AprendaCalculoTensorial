# Features.md — Estado das funcionalidades

Estados: **Planned** · **In Progress** · **Implemented** (código pronto) · **Validated** (testes passando, critérios de `Acceptance_tests.md` cumpridos).
Última atualização: 2026-12-06.

## Milestone 1 — MVP
| Funcionalidade | Estado | Evidência |
|---|---|---|
| Next.js com exportação estática (`output: 'export'`, `basePath`, `trailingSlash`) | Validated | `npm run build` + `scripts/check-export.mjs` (inclui build com base path de Pages) |
| Deploy no GitHub Pages (GitHub Actions) | Validated | Workflow `deploy.yml` verde; URL publicada verificada (AC-01 [M], AC-14 parcial: mapa, deep link, KaTeX sem erros, resposta de exercício, XP e retomada após recarregar, nenhuma requisição externa) |
| Interface principal (shell, navegação responsiva) | Implemented | verificação manual desktop/mobile; AC-13 [M] pendente |
| Mapa de aprendizagem com 20 trilhas e 5 estados de unidade | Validated | `tests/components.test.tsx` (mapa), `tests/progression.test.ts` |
| Trilhas, unidades e lições (modelo declarativo + validação) | Validated | `tests/curriculum.test.ts` |
| Motor de exercícios (parse, avaliação, embaralhamento, validação) | Validated | `tests/engine.test.ts` |
| Os 10 tipos de exercício (A–J) na UI | Validated | `tests/components.test.tsx` (um teste por tipo) + `curriculum.test.ts` |
| Renderização matemática com KaTeX (SSG + cliente, sem CDN) | Validated | `tests/components.test.tsx` (todo o TeX do currículo) |
| Progresso local (lições, exercícios, acerto, progresso por unidade) | Validated | `tests/progression.test.ts`, `tests/storage.test.ts` |
| XP e nível | Validated | `tests/progression.test.ts` |
| Sequência de dias | Validated | `tests/progression.test.ts` |
| Persistência em localStorage (abstração, schema versionado, migração, tolerância, apagar, backup) | Validated | `tests/storage.test.ts` |
| Retomar exatamente de onde parou | Validated | `tests/components.test.tsx` (fluxo completo) |
| Revisão básica com repetição espaçada (Leitner) | Validated | `tests/progression.test.ts`, `tests/components.test.tsx` |
| Domínio ≠ conclusão (≥ 3 formatos, ≥ 80%, ≥ 2 dias) | Validated | `tests/progression.test.ts` |
| Responsividade | Implemented | verificação manual 375 px / desktop |
| Acessibilidade básica (teclado, landmarks, ARIA, ajustes de movimento/contraste/texto) | Implemented | ajustes testados; auditoria com leitor de tela pendente (M9) |
| Trilha 1 — Álgebra Tensorial (13 unidades, 13 lições, 139 exercícios) | Implemented | estrutura/KaTeX/formatos validados; **auditoria matemática completa pendente (M9)** |
| Biblioteca de visualizações SVG (7 componentes interativos) | Validated | `tests/components.test.tsx` (visualizações) |
| Testes automatizados | Validated | `npm test` |
| Documentação de instalação/execução | Implemented | `README.md` |
| Licença PolyForm Noncommercial 1.0.0 | Implemented | `LICENSE` (texto oficial) |
| Milestones, issues, labels e Project no GitHub | In Progress | ver `Log.md` |

## Milestones 2–9
| Milestone | Estado |
|---|---|
| M2 Expansão da Álgebra Tensorial | Planned |
| M3 Cálculo multivariável e coordenadas (Trilhas 2–6) | Planned |
| M4 Formas diferenciais e integração (Trilhas 7–9) | Planned |
| M5 Métricas e geometria (Trilhas 10–12) | Planned |
| M6 Geodésicas e derivadas covariantes (Trilhas 13–17) | Planned |
| M7 Curvatura e geometria avançada (Trilhas 18–20) | Planned |
| M8 Aprendizagem adaptativa | Planned |
| M9 Polimento e consolidação | Planned |
