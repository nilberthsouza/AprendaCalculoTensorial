# Features.md — Estado das funcionalidades

Estados: **Planned** · **In Progress** · **Implemented** (código pronto) · **Validated** (testes passando, critérios de `Acceptance_tests.md` cumpridos).
Última atualização: 2026-12-18 (curso Espaços Métricos Academy).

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
| Trilha 1 — Álgebra Tensorial (13 unidades; 267 exercícios após o M2) | Implemented | estrutura/KaTeX/formatos validados; autorrevisão matemática feita em 2026-12-06 (ver Log.md); **auditoria independente pendente (#21, M9)** |
| Biblioteca de visualizações SVG (7 componentes interativos no MVP; 11 após o M2) | Validated | `tests/components.test.tsx` (visualizações) |
| Testes automatizados | Validated | `npm test` |
| Documentação de instalação/execução | Implemented | `README.md` |
| Licença PolyForm Noncommercial 1.0.0 | Implemented | `LICENSE` (texto oficial) |
| Milestones, issues, labels e Project no GitHub | Validated | 87 issues e 87 itens no Project, conferidos com `gh` (ver `Log.md`) |

## Milestone 2 — Expansão da Álgebra Tensorial
| Funcionalidade | Issue | Estado | Evidência |
|---|---|---|---|
| Visualização `DualBasis`: vetor e covetor lado a lado, base dual | #27 | Implemented | `tests/viz-math.test.ts`, `tests/components.test.tsx`; 375 px verificado manualmente |
| Visualização `LinearMapLab`: autovetores, determinante e composição | #28 | Implemented | idem |
| Visualização `TensorSpaceDiagram`: V⊗W, soma de pares, pureza (posto) | #29 | Implemented | idem |
| Visualização `MetricCompare`: ♭/♯ com métrica não ortogonal | #30 | Implemented | idem |
| Exercícios de troca de base (composição, 3D, base não ortogonal): 11 + 11 + 11 | #26 | Implemented | respostas conferidas por cálculo em `tests/linalg.test.ts` |
| ≥ 2 exercícios de notação (J) novos por unidade; livre × mudo; notação de Newton | #31 | Implemented | `tests/curriculum.test.ts` |
| Segunda lição em cada uma das 13 unidades (128 exercícios novos, níveis 3–7) | #32 | Implemented | `tests/curriculum.test.ts`; **auditoria matemática independente pendente (#21, M9)** |

Publicado e verificado em 2026-12-06 (commit 19715dc; issues #26–#32 fechadas). Itens do M2 só passam a *Validated* após a auditoria matemática (#21) e a verificação manual AC-M2-07 completa.

## Milestone 3 — Cálculo multivariável e coordenadas
| Funcionalidade | Issue | Estado | Evidência |
|---|---|---|---|
| Trilha 2 — revisão de cálculo multivariável (12 exercícios) | #33 | Implemented | `tests/later-tracks.test.ts` |
| Trilha 3 — coordenadas cartesianas e polares (12) | #34 | Implemented | idem |
| Trilha 4 — jacobiano (13) | #35 | Implemented | idem |
| Trilha 5 — derivadas como vetores (13) | #36 | Implemented | idem |
| Trilha 6 — transformação de derivadas, contravariância (13) | #37 | Implemented | idem |
| Visualização `CoordinateSystems` | #38 | Implemented | `tests/calculus.test.ts`, `tests/viz-later.test.tsx`; no site: arraste com mouse e com toque simulado; aparelho real não testado |
| Visualização `JacobianGrid` | #39 | Implemented | idem |
| Visualização `LevelCurves` (Trilhas 2 e 5) | #33 | Implemented | idem |
| Integração na ordem oficial e desbloqueio | #40 | Implemented | `tests/later-tracks.test.ts`, `tests/curriculum.test.ts` |

## Milestone 4 — Formas diferenciais e integração
| Funcionalidade | Issue | Estado | Evidência |
|---|---|---|---|
| Trilha 7 — formas diferenciais como covetores (12 exercícios) | #41 | Implemented | `tests/later-tracks.test.ts` |
| Trilha 8 (1/2) — componentes de campos de covetores (12) | #42 | Implemented | idem |
| Trilha 8 (2/2) — covariância (12) | #43 | Implemented | idem |
| Trilha 9 (1/2) — integração de 1-formas (13) | #44 | Implemented | idem |
| Trilha 9 (2/2) — exemplos (13) | #45 | Implemented | idem |
| Visualização `CovectorField` | #46 | Implemented | `tests/viz-later.test.tsx`; vista em 375 px |
| ≥ 10 exercícios por unidade, os 10 formatos | #47 | Implemented | `tests/later-tracks.test.ts` |

Publicado e verificado em 2026-12-06 (commit 9e9453f; issues #33–#47 fechadas). Itens de M3 e M4 só passam a *Validated* após a **revisão matemática independente** e o teste de toque em aparelho real (AC-M3-06).

## Milestone 5 — Métricas e geometria
| Funcionalidade | Issue | Estado | Evidência |
|---|---|---|---|
| Trilha 10 — métrica e comprimento no plano (14 exercícios) | #48 | Implemented | `tests/later-tracks.test.ts` |
| Trilha 11 — métrica em superfícies (13) | #49 | Implemented | idem |
| Trilha 12 (1/2) — gradiente × operador d (13) | #50 | Implemented | idem |
| Trilha 12 (2/2) — gradiente, exemplos (14) | #51 | Implemented | idem |
| Visualização `SphereMetric` | #52 | Implemented | `tests/viz-geometry.test.tsx`, `tests/geometry.test.ts`; vista em 375 px; toque não testado |
| Visualização `GradientVsD` | #53 | Implemented | idem; arraste com mouse conferido |
| Integração na ordem oficial e desbloqueio | #54 | Implemented | `tests/later-tracks.test.ts` |

## Milestone 6 — Geodésicas e derivadas covariantes
| Funcionalidade | Issue | Estado | Evidência |
|---|---|---|---|
| Trilha 13 (1/2) — Christoffel e geodésicas, visão extrínseca (14 exercícios) | #55 | Implemented | `tests/later-tracks.test.ts` |
| Trilha 13 (2/2) — plano e esfera (13) | #56 | Implemented | idem |
| Trilha 14 — derivada covariante no plano (14) | #57 | Implemented | idem |
| Trilha 15 — derivada covariante em componentes (13) | #58 | Implemented | idem |
| Trilha 16 (1/2) — transporte paralelo (14) | #59 | Implemented | idem |
| Trilha 16 (2/2) — geodésicas como autoparalelas (13) | #60 | Implemented | idem |
| Trilha 17 — conexão de Levi-Civita (13) | #61 | Implemented | idem |
| Visualização `Geodesics` (plano em polares e esfera) | #62 | Implemented | `tests/viz-geometry.test.tsx`, `tests/geometry.test.ts`; arraste com mouse conferido; toque não testado |
| Visualização `ParallelTransport` | #63 | Implemented | idem; vista em 375 px |

Publicado e verificado em 2026-12-06 (commit 6aa82bf; issues #48–#63 fechadas). Itens de M5 e M6 só passam a *Validated* após a **revisão matemática independente** e o teste de toque em aparelho real.

## Efeitos sonoros
| Funcionalidade | Estado | Evidência |
|---|---|---|
| Sons de início, acerto, erro e conclusão, com opção de desligar | Implemented | `tests/sounds.test.tsx`; AC-SOM-02 [M] pendente |

## Milestone 7 — Curvatura e geometria avançada
| Funcionalidade | Issue | Estado | Evidência |
|---|---|---|---|
| Trilha 18 (1/3) — colchete de Lie (13 exercícios) | #64 | Implemented | `tests/later-tracks.test.ts` |
| Trilha 18 (2/3) — fluxo (13) | #65 | Implemented | idem |
| Trilha 18 (3/3) — tensor de torção (13) | #66 | Implemented | idem |
| Trilha 19 (1/2) — Riemann: holonomia e desvio geodésico (13) | #67 | Implemented | idem; reaproveita `ParallelTransport` |
| Trilha 19 (2/2) — componentes e simetrias de Riemann (13) | #68 | Implemented | idem |
| Trilha 20 (1/3) — Ricci e curvatura seccional (13) | #69 | Implemented | idem |
| Trilha 20 (2/3) — forma de volume e bolas geodésicas (13) | #70 | Implemented | idem |
| Trilha 20 (3/3) — propriedades de Ric, R e Einstein (13) | #71 | Implemented | idem |
| Matemática pura de Lie, fluxo, Riemann, Ricci (`src/math/curvature.ts`) | #64–#71 | Implemented | `tests/later-tracks.test.ts` (50 respostas + 13 afirmações conferidas numericamente) |
| Visualização de holonomia e desvio geodésico | #72 | **Planned** | não feita; as lições reutilizam `ParallelTransport` e `SphereMetric` |
| Visualização de curvatura seccional/Ricci e forma de volume | #73 | **Planned** | não feita |

Conteúdo em 2026-12-15/16, **ainda não publicado**; issues #64–#71 continuam abertas até a publicação e a revisão matemática independente. No navegador local em 375 px, as 8 lições percorridas por script não rolam a página na horizontal e não mostram `katex-error` (5 até o 13º exercício; `lie-bracket-1`, `torsion-1` e `ricci-properties-1` pararam em 12, 11 e 11 por limite de passos).

## Milestones 8–9
| Milestone | Estado |
|---|---|
| M8 Aprendizagem adaptativa | Planned |
| M9 Polimento e consolidação | Planned |

## Curso Espaços Métricos Academy
| Funcionalidade | Estado | Evidência |
|---|---|---|
| Segunda marca ao lado da Tensor Academy, rota `/metricos/` e tema índigo próprio | Validated | `tests/metric-spaces.test.tsx`; conferido no navegador |
| Desbloqueio independente por curso (`courseOfUnit`, `nextLesson(course)`) | Validated | `tests/metric-spaces.test.tsx` |
| 10 níveis: Bolas e Esferas · Funções contínuas · Métricas equivalentes · Conjuntos fechados · Conexidade · Propriedades dos conexos · Sequências · Completos · Compacidade · Conexidade por caminhos (10 lições, 111 exercícios) | Implemented | estrutura/KaTeX/formatos validados; respostas conferidas por cálculo; **revisão matemática independente pendente** |
| Visualização `MetricBalls` (bolas em d₁, d₂, d∞) | Validated | `tests/metric-spaces.test.tsx` |

- **Group Theory Academy** (curso `group`, `/grupos/`): 10 níveis, 10 lições, 103 exercícios, visualização `CyclicClock`, tema fúcsia — Implemented/Validated (testes + exportação estática).

- **Exercícios de montar e arrastar** (montar fórmula com peças distratoras, montar matriz numa grade, associar arrastando) em todas as 75 lições dos 3 cursos — Implemented/Validated (testes + exportação estática).

- **Mecânica Analítica Academy** (curso `mechanics`, `/mecanica/`): módulo introdutório + 7 ilhas (fundamentos, cálculo variacional, Lagrange, Hamilton, transformações canônicas, corpos rígidos, pequenas oscilações), 8 unidades, 40 lições (inclui revisões e lições-ponte em Lagrange, Hamilton, Canônicas, Corpos Rígidos e Oscilações), 190+ exercícios, 92 cartões (múltipla escolha, lacunas, ordenação/montagem, associação, identificação de erros, cálculo), cartões de explicação intercalados com a prática, visualização `PhasePortrait` (retrato de fase), tema laranja. Revisão espaçada e adaptativa herdadas do motor global — Implemented/Validated (testes + conferência independente das respostas numéricas).

- **Quantum Academy** (curso `quantum`, `/quantica/`): computação quântica em 8 módulos distribuídos em 12 níveis (complexos e ℂⁿ; bases/operadores/hermitianas/unitárias; notação de Dirac, Born e projetores; qubit e esfera de Bloch; vários qubits, Kronecker, separáveis/emaranhados; portas de 1 qubit; CNOT/CZ/SWAP/Toffoli; circuitos e simulação matricial; Deutsch-Jozsa, Bernstein-Vazirani e Grover; QFT, Shor e teletransporte; matriz densidade, estados mistos e traço parcial; decoerência, ruído e correção de erros), 12 lições, 178 exercícios, 73 cartões, visualização `BlochSphere`, tema ciano — Implemented/Validated (testes + exportação estática). Revisão matemática humana pendente.

## Ajustes de uso (2026-12-22) — Validated
- Lição com mais zoom; cartões curtos com quadro “Guarde”; pêndulo comparativo Newton × Lagrange.
- Igualdade montada aceita nos dois sentidos; repetição espaçada dentro do curso de Mecânica.

- **Quadro de rascunho** nos exercícios (lições e revisão): desenhar ou digitar contas, sem salvar nada — Implemented/Validated (testes + conferência no navegador em desktop e 375 px).

## Cadência, repetição e entrada gradual (2026-12-23) — Validated
- **Cadência por lição** (`curriculum/pacing.ts`): lição que abria com contas digitadas pesadas passa a ir do leve (reconhecer, escolher, associar, montar) ao pesado; nunca 3 exercícios digitados seguidos. Todos os cursos.
- **Revisão espaçada automática dentro do curso** (`curriculum/auto-recall.ts`): cada conceito volta a +2/+5/+10/+20 lições (cursos curtos: +1/+3/+6) em cópias de exercícios já conferidos (reconhecimento/escolha/associação/montagem, nível ≤ 5), com selo “Retomada”. Até 6 por lição. ~420 retomadas nos 5 cursos.
- **Números complexos passo a passo** (Quantum, `qc-complexos-2` e `-3`, ~40 exercícios): $i$, partes real/imaginária, plano, soma/subtração, conjugado, módulo, multiplicação por real/$i$/distributiva/conjugado — quase tudo escolher, associar e montar; 4 contas digitadas no fim.
- **Calculadora no rascunho** (aba “Calculadora”, expressões e teclado, sem `eval`).

## Cálculo mental (2026-12-30) — Validated (testes; verificado no navegador: abas, soroban, KenKen)
Rota `/calculo/` com **marca própria na barra superior** (“Cálculo Mental Academy”, `CourseId` `mental`, tema ouro), separada do Tensor Academy; não gera XP, SRS nem progresso de lições.
- **Treino veloz** (`SpeedDrill`, `math/mental.ts`): rodadas de 60 s por operação (soma, subtração, multiplicação, divisão não inteira, raiz, logaritmo) ou misto; 5 níveis com subida/descida adaptativa; pontos por nível + bônus de rapidez; recordes; resumo com tempo médio e “para rever” com a técnica. Respostas aceitam `1,75`, `1.75` e `7/4`.
- **Técnicas** (`curriculum/mental-techniques.ts`, 27 técnicas, exemplos conferidos por teste): multiplicação (distributiva, ×11, ×5/25/125, ×9/99, dobro-metade, quadrado de n5, diferença de quadrados, perto de 100, quadrado perto de 50); divisão não inteira (inverso, metade repetida, decimais decorados, divisão longa, quebrar o dividendo, critérios); raiz (quadrados e último dígito, a + k/2a, Heron, pares de dígitos, escala); logaritmos (log 2/3/5/7, característica e mantissa, 2¹⁰ ≈ 10³, mudança de base, regra do 72); conferência (noves, estimativa).
- **Soroban** (`SorobanGame`, `math/soroban.ts`): ábaco clicável de 5 hastes (teclado também); modos Livre, Montar o número e Somar no soroban (com a técnica haste a haste: direta, complemento de 5, complemento de 10). Recomendação exibida: soroban (1+4 contas) em vez do suanpan para treinar anzan.
- **KenKen infinito** (`KenKenGame`, `math/kenken.ts`): 3×3 a 6×6, gerador com solução única garantida por contagem, Conferir/Dica/Novo; o tamanho sobe a cada 3 resolvidos.
- **Memória numérica** (`MemoryGames`, `math/memory.ts`): sequência de dígitos (+1/−1), pares conta ↔ resultado (4/6/8 pares, melhor tempo), soma relâmpago (anzan: 350 ms–1,4 s por número, com subtrações).
- Recordes em `localStorage` (`tensor-academy:mental`, schema 1, sanitizado por `migrateMental`).
- Limites: o treino não gera XP; sem som; a “técnica por haste” do soroban cobre só a soma.

## Deep Learning Academy (2026-12-30) — Validated (testes; verificado no navegador: mapa, tema e player)
Rota `/deeplearning/`, `CourseId = 'deeplearning'`, tema rosa `#e11d48`, `COURSE_RANK.deeplearning = 5`. 14 níveis, 27 lições, ~230 exercícios, todos os 10 formatos (A–J).
- **Fundamentos:** aprender com dados (paradigmas), regressão linear + descida do gradiente, tipos de erro e métricas (MAE/MSE/RMSE, precisão, revocação, F1, viés×variância, validação), regressão logística/softmax/entropia cruzada.
- **Redes:** neurônios e camadas (ReLU, MLP, XOR), backpropagation (regra da cadeia, soma de caminhos, gradiente como covetor, gradientes que somem), otimização e regularização (SGD, momento, Adam, L2, dropout, normalização, recorte).
- **Arquiteturas:** convoluções e CNNs (1D/2D, passo, preenchimento, pooling, campo receptivo), sequências (embeddings, RNN, LSTM).
- **Outros paradigmas:** sem rótulos e generativos (k-means, PCA, autoencoder, GAN, VAE, difusão, ajuste fino), aprendizado por reforço (retorno, Bellman, Q-learning, ε-greedy, gradiente de política, DQN).
- **Transformers e LLMs:** atenção, transformers (multi-cabeça, residual, LayerNorm, FFN, famílias), LLMs (tokens, perplexidade, temperatura, top-k/p, RLHF, escala, cache KV, LoRA, quantização, alucinação).
- Código: `src/curriculum/deeplearning/` (`kit.ts` reaproveita o do Quantum), `src/math/deeplearning.ts`, visualizações `RegressionFit` e `ConvSlide`, marca `DeepLearningMark`.
- Testes: `tests/deeplearning.test.tsx` (estrutura, TeX, visualizações, rota/tema e as ~120 respostas escritas recalculadas por `math/deeplearning.ts`).
