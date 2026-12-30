# Acceptance_tests.md — Critérios de aceitação

Legenda: **[A]** automatizado (arquivo de teste) · **[M]** manual/pós-deploy. Uma funcionalidade só vai a *Validated* em `Features.md` quando todos os seus critérios passam.

## Milestone 1 — MVP

### AC-01 Exportação estática e Pages
- [A] `npm run build` termina sem erro e gera `out/` com `index.html`, `review/`, `progress/`, `settings/`, `404.html`, `.nojekyll`, ≥ 13 páginas `lesson/*` (`scripts/check-export.mjs`).
- [A] Com `NEXT_PUBLIC_BASE_PATH=/<repo>`, os assets do `index.html` usam o prefixo `/<repo>/_next/`.
- [A] Nenhum `<script>`/`<link>`/`url()` aponta para host externo (sem CDN, sem fontes externas).
- [A] Fontes KaTeX presentes em `out/`.
- [M] A URL publicada abre o mapa, uma lição abre diretamente por URL, KaTeX renderiza, um exercício pode ser respondido.

### AC-02 Currículo (`tests/curriculum.test.ts`)
- [A] `validateCurriculum` sem erros.
- [A] Ordem oficial: 20 trilhas em sequência; Trilha 1 com os 13 tópicos nos títulos e ordem especificados; última unidade `ricci-properties`.
- [A] Todos os 10 tipos de exercício aparecem na Trilha 1; cada unidade usa ≥ 5 formatos.
- [A] Notação: `\vec{v}` e `\tilde{\vec{e}}` presentes; nunca `\mathbf{v}` para vetores.

### AC-03 Motor de exercícios (`tests/engine.test.ts`)
- [A] Interpreta números, frações, vetores e matrizes em múltiplos formatos; rejeita lixo.
- [A] Avalia os 10 tipos corretamente (certo, errado, formato inválido).
- [A] Embaralhamento determinístico e diferente da ordem original.
- [A] Validador detecta exercícios malformados.

### AC-04 Matemática (`tests/linalg.test.ts`)
- [A] F·F⁻¹ = I; ṽ = F⁻¹v; v = Fṽ; α̃ = Fᵀα; g̃ = FᵀgF; L̃ = F⁻¹LF.
- [A] Invariantes: o vetor reconstruído é o mesmo; α(v) e ‖v‖ não mudam com a base.
- [A] Produto tensorial, par vetor-covetor (posto), Kronecker (inclusive produto misto), subir/descer índices; descer comuta com troca de base.

### AC-05 Feedback e fluxo (`tests/components.test.tsx`)
- [A] Erro: mostra “Resposta incorreta”, “Resposta correta: …”, explicação e nova oportunidade; **nada é revelado antes de verificar**.
- [A] Acerto: “Correto!” + explicação + Continuar.
- [A] Resposta escrita inválida não é contada.
- [A] Cada tipo (match, ordering, written, mental, geometric, error, notation, naming) aceita sua resposta correta pela UI.

### AC-06 Progressão, XP e domínio (`tests/progression.test.ts`)
- [A] XP: 10 / 5 / 8; bônus 20 (+10 perfeita); níveis `40(n−1)²`.
- [A] Sessão: erro re-enfileira; fila vazia conclui; retomar não reinicia.
- [A] Desbloqueio sequencial; unidades planejadas bloqueadas.
- [A] Estados Bloqueada/Disponível/Em andamento/Concluída/Dominada.
- [A] Concluir ≠ dominar (um único dia nunca domina; exige ≥ 3 formatos, ≥ 80%, ≥ 2 dias).

### AC-07 Sequência (`tests/progression.test.ts`)
- [A] Mesmo dia mantém; dia seguinte soma; lacuna reinicia; virada de mês/ano; `liveStreak`.

### AC-08 Repetição espaçada (`tests/progression.test.ts`)
- [A] Caixas e intervalos 1/3/7/14/30; erro volta à caixa 0 e fica devido; ordenação por prioridade; ignora exercícios removidos; conceitos fracos.
- [A] Sessão de revisão: errar devolve ao fim; concluir atualiza caixas.

### AC-09 Persistência (`tests/storage.test.ts`)
- [A] Round-trip; ausência/JSON quebrado/tipos errados/campos inválidos toleráveis; migração de versão antiga/futura; fallback de memória; backup export/import; **apagar** limpa tudo.
- [A] Fluxo real: responder, “fechar”, reler do localStorage e continuar do mesmo ponto (`components.test.tsx`).

### AC-10 Navegação e estados do mapa (`tests/components.test.tsx`)
- [A] Mapa lista 20 trilhas; CTA “Começar”; futuras “Em breve”; bloqueadas rotuladas; após concluir a lição 1, “Próxima lição” aponta para a lição 2.
- [A] Lição bloqueada/inexistente mostram mensagem; revisão vazia orienta o usuário.

### AC-11 Renderização matemática
- [A] Todo TeX do currículo renderiza sem `katex-error`; nenhum comando TeX vaza fora de `$…$`.
- [A] `\tilde{\vec{e}}` gera til sobre seta sobre `e`.

### AC-12 Visualizações
- [A] As 7 visualizações renderizam (interativas e estáticas) com leitura em KaTeX; `BasisChange` e `CovectorStack` calculam valores corretos; presets atualizam a leitura.
- [M] Arrastar o vetor atualiza a figura em desktop e toque.

### AC-13 Acessibilidade e responsividade
- [A] Ajustes persistem e aplicam `data-*` ao `<html>`.
- [M] Navegação por teclado completa; foco visível; leitor de tela anuncia feedback; layout funcional em 375 px e 1280 px.

### AC-14 Critério final de sucesso (manual, na URL publicada)
1. Acessar sem conta. 2. Iniciar a Trilha 1. 3. Ver uma explicação visual. 4. Resolver exercícios de formatos diferentes. 5. Receber feedback imediato. 6. Ver o progresso. 7. Acumular XP. 8. Fechar o navegador. 9. Voltar. 10. Continuar exatamente de onde parou.

## Milestone 2 — Expansão da Álgebra Tensorial
- **AC-M2-01** [A] Cada uma das 13 unidades tem 2 lições; a nova tem ≥ 8 exercícios em ≥ 5 formatos, ids estáveis, nível ≥ 5 presente (`tests/curriculum.test.ts`).
- **AC-M2-02** [A] ≥ 2 exercícios J novos por unidade; livre × mudo explicitado em ≥ 4 unidades; notação de Newton presente.
- **AC-M2-03** [A] Todas as respostas numéricas dos exercícios novos conferem com o cálculo independente (`tests/linalg.test.ts`, `tests/viz-math.test.ts`).
- **AC-M2-04** [A] As 4 visualizações novas estão registradas, são usadas em lições, renderizam (interativas e estáticas), têm `aria-label` com os valores e leitura em KaTeX; a matemática tem teste unitário.
- **AC-M2-05** [A] Nenhum caractere de controle em textos do currículo; `pm()` gera uma linha por linha da matriz.
- **AC-M2-06** [A] Unidade só conclui com as duas lições; a seguinte libera depois (`tests/progression.test.ts`).
- **AC-M2-07** [M] Em 375 px as figuras cabem sem rolagem horizontal da página; arrastar/escolher preset atualiza figura e leitura.
- **AC-M2-08** [M] Publicado e verificado na URL do Pages.

## Milestone 3 — Cálculo multivariável e coordenadas
- **AC-M3-01** [A] Cada unidade das Trilhas 2–6 começa por uma explicação, tem ≥ 10 exercícios em ≥ 5 formatos, nível ≥ 6 e ≥ 1 exercício de notação; os 10 formatos aparecem no milestone (`tests/later-tracks.test.ts`).
- **AC-M3-02** [A] Toda resposta escrita é conferida por um cálculo independente; um exercício novo sem conferência falha o teste.
- **AC-M3-03** [A] Ordem das 20 trilhas inalterada; cada unidade desbloqueia após a anterior.
- **AC-M3-04** [A] `LevelCurves`, `CoordinateSystems` e `JacobianGrid` renderizam (interativas e estáticas), com `aria-label`, KaTeX e sem entregar a resposta no modo estático (`tests/viz-later.test.tsx`, `tests/calculus.test.ts`).
- **AC-M3-05** [A+M] Em 375 px nenhuma lição rola a página na horizontal (`tests/layout.test.ts` fixa a causa; medir no navegador).
- **AC-M3-06** [M] Arrastar ponto atualiza figura e leitura em desktop e toque.
- **AC-M3-07** [M] Publicado e verificado na URL do Pages.

## Milestone 4 — Formas diferenciais e integração
- **AC-M4-01** [A] Mesmos requisitos de estrutura e conferência de AC-M3-01/02 para as Trilhas 7–9, com ≥ 10 exercícios por unidade.
- **AC-M4-02** [A] As integrais citadas nas alternativas (voltas no círculo unitário) e a condição de exatidão conferem numericamente.
- **AC-M4-03** [A] `CovectorField`: formas exatas são o diferencial do potencial desenhado; a integral acompanha o slider; estática não mostra o valor.
- **AC-M4-04** [M] Publicado e verificado na URL do Pages.

## Milestone 5 — Métricas e geometria
- **AC-M5-01** [A] Mesmos requisitos de estrutura e conferência de AC-M3-01/02 para as Trilhas 10–12.
- **AC-M5-02** [A] Os ds² da associação, a condição dα = 0 e a comparação de caminhos na esfera conferem numericamente.
- **AC-M5-03** [A] `SphereMetric` e `GradientVsD`: renderizam (interativas e estáticas) sem entregar a resposta no modo estático; a matemática tem teste unitário (`tests/geometry.test.ts`).
- **AC-M5-04** [M] Em 375 px nenhuma lição rola a página na horizontal; interação em desktop e toque.
- **AC-M5-05** [M] Publicado e verificado na URL do Pages.

## Milestone 6 — Geodésicas e derivadas covariantes
- **AC-M6-01** [A] Mesmos requisitos de estrutura e conferência de AC-M3-01/02 para as Trilhas 13–17.
- **AC-M6-02** [A] Os Γ do plano polar e da esfera, a projeção tangente, as geodésicas (retas, círculos máximos) e o transporte paralelo conferem numericamente.
- **AC-M6-03** [A] `Geodesics` e `ParallelTransport`: mesmos requisitos de AC-M5-03.
- **AC-M6-04** [M] Em 375 px nenhuma lição rola a página na horizontal; interação em desktop e toque.
- **AC-M6-05** [M] Publicado e verificado na URL do Pages.

## Efeitos sonoros
- **AC-SOM-01** [A] Os arquivos existem; toca ao abrir a lição, no acerto e no erro; nada toca com o ajuste desligado; autoplay bloqueado não gera erro; progresso da v1 migra com som ligado (`tests/sounds.test.tsx`).
- **AC-SOM-02** [M] No navegador, os quatro sons são audíveis, inclusive na revisão e com o `basePath` do Pages.

## Milestone 7 — Curvatura e geometria avançada
- **AC-M7-01** [A] Mesmos requisitos de estrutura e conferência de AC-M3-01/02 para as Trilhas 18–20 (≥ 10 exercícios por unidade, ≥ 5 formatos, os 10 formatos no milestone, cada resposta escrita com conferência independente).
- **AC-M7-02** [A] O colchete, o fluxo, a torção a partir de Γ, R^i_{jkl}, Ric, R, K e √det g conferem numericamente (`src/math/curvature.ts`); as simetrias de R_{ijkl}, a primeira identidade de Bianchi e Ric = K g em 2D valem em três métricas.
- **AC-M7-03** [A] Os coeficientes de bolas geodésicas (K/12, K/6, R/(6(n+2))) conferem com fórmulas exatas da esfera.
- **AC-M7-04** [A] Visualizações novas de holonomia/desvio e curvatura/volume (#72, #73): **pendentes**.
- **AC-M7-05** [M] Em 375 px nenhuma lição rola a página na horizontal; interação em desktop e toque.
- **AC-M7-06** [M] Publicado e verificado na URL do Pages.

## Milestones 8–9
Critérios detalhados em cada issue do GitHub (seção “Critérios de aceitação”) e acrescentados a este arquivo quando o milestone for iniciado.

## Curso Espaços Métricos Academy
- **AC-EM-01** O mapa em `/metricos/` mostra os 10 níveis na ordem pedida, com o 1º liberado sem concluir nada do curso tensorial. [A: `tests/metric-spaces.test.tsx`]
- **AC-EM-02** Concluir o curso tensorial não é pré-requisito do métrico, nem o inverso. [A]
- **AC-EM-03** Todas as respostas escritas do curso têm conferência numérica independente; os 10 formatos aparecem no curso; nenhum `$…$` dentro de negrito. [A]
- **AC-EM-04** A exportação contém `metricos/index.html`, as 10 lições e a marca ao lado da Tensor Academy. [A: `check-export.mjs`]
- **AC-EM-05** Revisão matemática independente do conteúdo. [M] pendente.

- AC-GR-01: 10 níveis `gr-*` válidos, ≥10 exercícios e ≥5 formatos por unidade; os 10 formatos aparecem no curso.
- AC-GR-02: 1ª unidade liberada sem concluir outros cursos; rota `/grupos/` e tema distintos.
- AC-GR-03: toda resposta numérica escrita/mental é conferida por cálculo independente (`src/math/groups.ts`).
- AC-GR-04: `CyclicClock` renderiza sem NaN/erro KaTeX; exportação contém `grupos/index.html` e lições `gr-*`.

- AC-MT-01: montar fórmula com distratores: só habilita Verificar com todas as casas preenchidas; usar distrator erra (toque e arraste).
- AC-MT-02: montar matriz: toque e arraste preenchem a grade; tocar numa casa devolve o número; avaliação idêntica à matriz digitada.
- AC-MT-03: toda lição dos 3 cursos tem ≥ 1 exercício de montar (fórmula ou matriz); cada curso tem as três interações; toda matriz montada é conferida por cálculo independente.

- AC-MA-01: 1ª ilha (introdução) liberada sem concluir outros cursos; rota `/mecanica/` e tema distintos; concluir a introdução libera a ilha seguinte.
- AC-MA-02: as 7 ilhas e suas lições seguem os tópicos pedidos; cada ilha tem lacunas (`complete`), identificação de erros (`error`), ordenação/associação e múltipla escolha; os 10 formatos A–J aparecem no curso.
- AC-MA-03: cartões de explicação diluídos: cada lição abre com cartão, no máximo 2 seguidos e com exercício antes do último cartão.
- AC-MA-04: toda resposta numérica escrita/mental é conferida por cálculo independente (`src/math/mechanics.ts`); `PhasePortrait` renderiza sem NaN/erro KaTeX; a exportação contém `mecanica/index.html` e as lições `ma-*`.

- AC-QC-01: 1ª unidade (`qc-complexos`) liberada sem concluir outros cursos; rota `/quantica/` e tema distintos; 12 níveis em ordem.
- AC-QC-02: os temas dos 8 módulos pedidos aparecem no conteúdo; cada nível tem ≥ 10 exercícios em ≥ 5 formatos, ≥ 3 cartões e exercício de nível ≥ 5; os 10 formatos A–J aparecem no curso; todo conceito tem rótulo.
- AC-QC-03: toda resposta escrita (número, vetor, matriz) é conferida por cálculo independente (`src/math/quantum.ts`); o teste falha se uma resposta nova ficar sem conferência; fatos dos cartões (identidades das portas, algoritmos, teletransporte, síndrome) são verificados por simulação.
- AC-QC-04: `BlochSphere` renderiza sem NaN/erro KaTeX nos dois modos; a exportação contém `quantica/index.html` e as lições `qc-*`.

## AC-MA-05 — Ajustes de uso
- `F = ma` e `ma = F` são aceitos; cartões curtos com “Guarde”; revisões presentes; pêndulo reage aos controles (`tests/mechanics.test.tsx`).

- AC-RS-01: o rascunho abre e fecha (botão, ✕, Esc) sem perder o conteúdo; muda de questão e ele é apagado.
- AC-RS-02: um traço habilita Desfazer e Limpar; nada é gravado em `localStorage`.

## AC-CAD — Cadência, retomadas e calculadora (2026-12-23)
- Nenhuma lição abre com 2+ contas digitadas de nível ≥ 3 e nenhuma tem 3+ digitadas seguidas (`tests/pacing.test.ts`).
- Retomadas: ids únicos, ≤ 6 por lição, origem em lição anterior do mesmo curso, mesma resposta certa, nunca na 1ª posição; cada curso tem retomadas.
- Quantum: `qc-complexos-2` e `-3` abrem o curso; contas conferidas por `math/quantum.ts`.
- Calculadora: `tests/calc.test.ts` (precedência, potência à direita, multiplicação implícita, √, vírgula decimal, entradas inválidas → `null`, sem `eval`) e `tests/scratchpad.test.tsx`.

## AC-CM — Cálculo mental (2026-12-30)
- Geradores: determinísticos por semente; resposta do gerador confere com o enunciado (add/sub/mul/div/sqrt/log, 5 níveis); subtração ≥ 0; divisão níveis 1–4 decimal exata não inteira (`tests/mental.test.ts`).
- Respostas: `1,75`, `1.75`, `7/4`, `−3` aceitas; lixo e `1/0` rejeitados; tolerância respeitada.
- KenKen 3–6: quadrado latino, gaiolas particionam e são satisfeitas, solução única, conflitos detectados.
- Soroban: número ↔ hastes (ida e volta), valores das contas, classificação direta/5/10.
- Memória: pares com conta e resultado corretos e distintos; soma relâmpago nunca negativa.
- Técnicas: ids únicos, todo exemplo confere (`calculate`) e aproximações dentro da tolerância do valor exato.
- Recordes: `migrateMental` sanitiza lixo; JSON corrompido → estado vazio; mantém o maior recorde.
- UI (`tests/mental-ui.test.tsx`): abas; rodada completa até 60 s grava recorde; soroban montar/somar; KenKen Dica resolve e registra; memória (dígitos, relâmpago, pares).
- Export: `calculo/index.html` em `scripts/check-export.mjs`.

## Deep Learning Academy
- Estrutura: 14 unidades na ordem pedida, pré-requisitos encadeados, ≥ 10 exercícios, ≥ 5 formatos e ≥ 3 cartões por unidade, os 10 formatos no curso, objetivos sem `$`, todo conceito com rótulo, todo TeX renderiza.
- Rotas e tema: `/deeplearning/`, `courseFromPath`, cor de tema distinta; 1ª unidade liberada, 2ª bloqueada; export contém `deeplearning/index.html` e as lições `dl-mapa-1` e `dl-llm-1`.
- Visualizações: `RegressionFit` (MSE 0 em w=2, b=1; 3,5 em w=1, b=1) e `ConvSlide` (saída 5 em (1,2) e 2 em (1,1)), sem NaN.
- Matemática: cada resposta escrita conferida por `src/math/deeplearning.ts` (ids no teste), incluindo gradiente p−y por diferença central, XOR da MLP e descida do gradiente convergindo para y=2x+1.
